'use client';
import { createElement, useRef } from 'react';
import { gsap, prefersReducedMotion, SplitText } from '@/lib/gsap';
import { motion } from '@/lib/motion';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

type Props = {
  label: string;
  children: string;
  as?: 'p' | 'h2';
  id?: string;
  /** first-line indent in em of the paragraph's font (room for the label) */
  indent?: number;
  className?: string;
  /** muted label colour class */
  labelClassName?: string;
};

/**
 * A large serif statement whose first line starts after a small bold uppercase label sitting on
 * the same line and baseline (Lenval's hanging-indent intro). Lines reveal from their
 * masks once at top 85%.
 */
export function InlineLabelParagraph({ label, children, as = 'p', id, indent = 4.6, className = '', labelClassName = '' }: Props) {
  const text = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = text.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.from(el, { autoAlpha: 0, duration: 0.6, ease: 'none', scrollTrigger: { trigger: el, start: motion.trigger.start, toggleActions: 'play none none none' } });
        return;
      }
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'rt-line',
        aria: 'none',
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: motion.line.from,
            duration: motion.line.duration,
            stagger: motion.line.stagger,
            ease: motion.reveal,
            scrollTrigger: { trigger: el, start: motion.trigger.start, toggleActions: 'play none none none' },
          });
        },
      });
    }, el);
    return () => ctx.revert();
  }, [indent]);

  return (
    <div className={'relative ' + className}>
      <span className="sr-only">{label}: </span>
      {createElement(
        as,
        { ref: text, id },
        // Pass 3: the label sits INSIDE the first line as an inline-block exactly `indent` em wide
        // (em of the paragraph). An inline-block's baseline is its text's baseline, so the small
        // label shares the statement's first baseline at any size, font or line-height.
        // (text-indent can't be used: SplitText's word wrappers would each inherit it.)
        <span aria-hidden="true" className="inline-block whitespace-nowrap" style={{ width: indent + 'em' }}>
          <span className={'type-label align-baseline ' + labelClassName}>{label}</span>
        </span>,
        children,
      )}
    </div>
  );
}
