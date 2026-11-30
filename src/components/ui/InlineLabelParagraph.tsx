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
 * the same line (Lenval's hanging-indent intro). The label is absolutely placed in the indent;
 * the first line is pushed over by an inline spacer of the same width. Lines reveal from their
 * masks once at top 85%.
 */
export function InlineLabelParagraph({ label, children, as = 'p', id, indent = 4.6, className = '', labelClassName = '' }: Props) {
  const text = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = text.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.from(el, { autoAlpha: 0, duration: 0.6, ease: 'none', scrollTrigger: { trigger: el, start: motion.trigger.start, once: true } });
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
            ease: 'lux',
            scrollTrigger: { trigger: el, start: motion.trigger.start, once: true },
          });
        },
      });
    }, el);
    return () => ctx.revert();
  }, [indent]);

  return (
    <div className={'relative ' + className}>
      {/* a 1em-tall box in the paragraph's font size, so the label sits on the first line */}
      <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 flex h-[1em] items-end pb-[0.16em]">
        <span className={'type-label ' + labelClassName}>{label}</span>
      </span>
      <span className="sr-only">{label}: </span>
      {createElement(
        as,
        { ref: text, id },
        // an inline spacer instead of text-indent: SplitText's internal word wrappers would each
        // inherit text-indent and break every line far too early
        <span aria-hidden="true" className="inline-block" style={{ width: indent + 'em' }} />,
        children,
      )}
    </div>
  );
}
