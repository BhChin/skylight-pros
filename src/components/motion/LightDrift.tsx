'use client';
import { useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

/**
 * Signature touch: a soft, blurred patch of warm "skylight sun" drifting across a cream
 * section as you scroll. Low opacity + multiply blend so text contrast never drops.
 * Place inside a `relative overflow-hidden` section, as the first child (behind content).
 */
export function LightDrift({ from = { x: '-15%', y: '10%' }, to = { x: '75%', y: '45%' }, opacity = 0.12 }: { from?: { x: string; y: string }; to?: { x: string; y: string }; opacity?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { left: from.x, top: from.y, rotate: -4 },
        { left: to.x, top: to.y, rotate: 3, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } },
      );
    }, el);
    return () => ctx.revert();
  }, []);
  return <div ref={ref} aria-hidden="true" className="light-drift" style={{ left: from.x, top: from.y, opacity }} />;
}
