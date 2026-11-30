'use client';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, isRendered } from '@/lib/gsap';
import { motion } from '@/lib/motion';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

/**
 * Inner media moves yPercent -8 → 8 with scrub. The inner layer is 120% tall (top -10%),
 * so ±8% of its height (±9.6% of the frame) never exposes an edge.
 * Parent must be `relative overflow-hidden` with a fixed aspect ratio.
 */
export function Parallax({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !isRendered(el)) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { yPercent: motion.parallax.from },
        { yPercent: motion.parallax.to, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <div ref={ref} className={'absolute inset-x-0 -top-[10%] h-[120%] ' + className}>
      {children}
    </div>
  );
}
