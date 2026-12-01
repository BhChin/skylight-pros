'use client';
import { createElement, useRef } from 'react';
import { gsap, prefersReducedMotion, SplitText, isRendered } from '@/lib/gsap';
import { motion } from '@/lib/motion';
import { whenPageReady } from '@/lib/pageReady';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

type Props = {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div' | 'blockquote';
  className?: string;
  children: React.ReactNode;
  /** start immediately on mount (above the fold) instead of on scroll */
  immediate?: boolean;
  delay?: number;
  id?: string;
  /** hero headlines: lines also sharpen from a 6px blur */
  blur?: boolean;
  /** override the line start offset (yPercent) and stagger, e.g. the post-preloader hero */
  lineFrom?: number;
  stagger?: number;
};

/**
 * Splits into lines (each in a mask) and slides them up from yPercent 110, staggered.
 * Fires once at `top 85%`. Reduced motion → simple fade, no splitting.
 */
export function RevealText({ as = 'h2', className, children, immediate = false, delay = 0, id, blur = false, lineFrom = motion.line.from, stagger = motion.line.stagger }: Props) {
  const ref = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || !isRendered(el)) return;
    let cancel = () => {};
    // entrance reveals (immediate) wait for the route-change wipe to uncover the page
    const hold = (t: gsap.core.Animation) => {
      if (!immediate) return t;
      t.pause();
      cancel = whenPageReady(() => t.play());
      return t;
    };
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        hold(gsap.from(el, { autoAlpha: 0, duration: 0.6, delay, ease: 'none', scrollTrigger: immediate ? undefined : { trigger: el, start: motion.trigger.start, toggleActions: 'play none none none' } }));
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
          return hold(
            gsap.from(self.lines, {
              yPercent: lineFrom,
              ...(blur ? { filter: 'blur(6px)', clearProps: 'filter' } : {}),
              duration: motion.line.duration,
              stagger,
              ease: motion.reveal,
              delay,
              scrollTrigger: immediate ? undefined : { trigger: el, start: motion.trigger.start, toggleActions: 'play none none none' },
            }),
          );
        },
      });
    }, el);
    return () => {
      cancel();
      ctx.revert();
    };
  }, [immediate, delay, blur, lineFrom, stagger]);

  return createElement(as, { ref, className, id }, children);
}
