'use client';
import { createElement, useRef } from 'react';
import { gsap, prefersReducedMotion, SplitText, isRendered } from '@/lib/gsap';
import { motion } from '@/lib/motion';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';
import { usePreloader } from '@/components/preloader/PreloaderContext';

type Props = {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div' | 'blockquote';
  className?: string;
  children: React.ReactNode;
  /** start immediately (after the preloader) instead of on scroll */
  immediate?: boolean;
  delay?: number;
  id?: string;
};

/**
 * Splits into lines (each in a mask) and slides them up from yPercent 110, staggered.
 * Fires once at `top 85%`. Reduced motion → simple fade, no splitting.
 */
export function RevealText({ as = 'h2', className, children, immediate = false, delay = 0, id }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { done } = usePreloader();

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || !isRendered(el)) return;
    const waiting = immediate && !done;
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        if (waiting) return;
        gsap.from(el, { autoAlpha: 0, duration: 0.6, delay, ease: 'none', scrollTrigger: immediate ? undefined : { trigger: el, start: motion.trigger.start, once: true } });
        return;
      }
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'rt-line',
        // line-only splits keep words intact, so the text reads naturally; 'auto' would put
        // aria-label on <p>/<div>, which is a prohibited ARIA attribute there
        aria: 'none',
        autoSplit: true,
        onSplit(self) {
          // under the preloader: park the lines below their masks so nothing shows through
          // the opening aperture; the effect re-runs (same commit, no flash) once it's done
          if (waiting) return gsap.set(self.lines, { yPercent: motion.line.from });
          return gsap.from(self.lines, {
            yPercent: motion.line.from,
            duration: motion.line.duration,
            stagger: motion.line.stagger,
            ease: 'lux',
            delay,
            scrollTrigger: immediate ? undefined : { trigger: el, start: motion.trigger.start, once: true },
          });
        },
      });
    }, el);
    return () => ctx.revert();
  }, [immediate, done, delay]);

  return createElement(as, { ref, className, id }, children);
}
