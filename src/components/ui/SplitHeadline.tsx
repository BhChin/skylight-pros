'use client';
import { createElement, useRef } from 'react';
import { usePreloader } from '@/components/preloader/PreloaderContext';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { motion } from '@/lib/motion';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

export type SplitLine = {
  text: string;
  /** 1-based column start on the 12-column desktop grid */
  colStart: number;
  /** extra left indent in em (kept, halved, on mobile) */
  indent?: number;
};

type Props = {
  lines: SplitLine[];
  as?: 'h1' | 'h2' | 'h3' | 'p';
  id?: string;
  className?: string;
  /** text alignment inside each line's span (desktop) */
  textAlign?: 'left' | 'right' | 'center';
  immediate?: boolean;
};

/**
 * A serif headline whose lines each start at their own grid column (Lenval's stepped headlines).
 * Each line sits in its own mask and reveals per line (yPercent 110 → 0, staggered), once at top 85%.
 * Mobile: lines stack from the left, indents kept at half size.
 */
export function SplitHeadline({ lines, as = 'h2', id, className = '', textAlign = 'left', immediate = false }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { done } = usePreloader();

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const inner = el.querySelectorAll<HTMLElement>('[data-sl]');
    const waiting = immediate && !done;
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        if (!waiting) gsap.from(el, { autoAlpha: 0, duration: 0.6, ease: 'none', scrollTrigger: immediate ? undefined : { trigger: el, start: motion.trigger.start, once: true } });
        return;
      }
      if (waiting) {
        gsap.set(inner, { yPercent: motion.line.from });
        return;
      }
      gsap.from(inner, {
        yPercent: motion.line.from,
        duration: motion.line.duration,
        stagger: motion.line.stagger,
        ease: 'lux',
        scrollTrigger: immediate ? undefined : { trigger: el, start: motion.trigger.start, once: true },
      });
    }, el);
    return () => ctx.revert();
  }, [immediate, done]);

  const align = textAlign === 'right' ? 'md:text-right' : textAlign === 'center' ? 'md:text-center' : '';
  return createElement(
    as,
    { ref, id, className: 'grid grid-cols-4 md:grid-cols-12 gap-x-grid ' + className },
    lines.map((l, i) => (
      <span
        key={i}
        className={'line-mask col-span-full block md:[grid-column:var(--cs)/-1] ' + align}
        style={{ ['--cs' as string]: l.colStart, ['--ind' as string]: (l.indent ?? 0) + 'em' }}
      >
        <span data-sl className="sl-line block">
          {l.text}
        </span>
        {i < lines.length - 1 && ' '}
      </span>
    )),
  );
}
