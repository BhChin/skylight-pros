'use client';
import { useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { motion } from '@/lib/motion';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

/** clip-path inset(100% 0 0 0) → inset(0) while the inner media scales 1.15 → 1. Fires once. */
export function RevealImage({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const inner = el.firstElementChild as HTMLElement | null;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay, scrollTrigger: { trigger: el, start: motion.trigger.start, once: true } });
      tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: motion.image.duration, ease: 'luxInOut' });
      if (inner) tl.fromTo(inner, { scale: motion.image.scaleFrom }, { scale: 1, duration: motion.image.duration + 0.4, ease: 'lux' }, 0);
    }, el);
    return () => ctx.revert();
  }, [delay]);
  return (
    <div ref={ref} className={'relative overflow-hidden ' + className}>
      <div className="h-full w-full origin-center">{children}</div>
    </div>
  );
}
