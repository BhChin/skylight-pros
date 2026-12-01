'use client';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, isRendered } from '@/lib/gsap';
import { motion } from '@/lib/motion';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

/**
 * clip-path inset(100% 0 0 0) → inset(0) while the inner media scales 1.15 → 1. Fires once.
 * `clip={false}` for above-the-fold (LCP) images: they keep only the scale-in, so they paint
 * straight from the HTML instead of waiting for JS to unclip them.
 */
export function RevealImage({ children, className = '', delay = 0, clip = true }: { children: React.ReactNode; className?: string; delay?: number; clip?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !isRendered(el)) return;
    const inner = el.firstElementChild as HTMLElement | null;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay, scrollTrigger: { trigger: el, start: motion.trigger.start, toggleActions: 'play none none none' } });
      if (clip) tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: motion.image.duration, ease: 'luxInOut' });
      if (inner) tl.fromTo(inner, { scale: motion.image.scaleFrom }, { scale: 1, duration: motion.image.duration + 0.4, ease: motion.reveal }, 0);
    }, el);
    return () => ctx.revert();
  }, [delay, clip]);
  return (
    <div ref={ref} className={'relative overflow-hidden ' + className}>
      <div className="h-full w-full origin-center">{children}</div>
    </div>
  );
}
