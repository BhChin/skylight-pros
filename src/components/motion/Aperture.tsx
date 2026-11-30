'use client';
import { useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

/**
 * The skylight aperture motif: media is revealed through a centred rectangle that grows
 * to full-bleed as the section scrolls into view (scrubbed). Reduced motion → final state.
 * Children render inside the clipped layer; `overlay` renders above it, unclipped.
 */
export function Aperture({ children, overlay, className = '' }: { children: React.ReactNode; overlay?: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = root.current;
    const l = layer.current;
    if (!el || !l || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ mobile: '(max-width: 767px)', desktop: '(min-width: 768px)' }, (c) => {
        // a skylight-proportioned opening (3:2) in the centre of the frame
        const start = c.conditions?.mobile ? 'inset(36% 22% 36% 22%)' : 'inset(34% 38% 34% 38%)';
        gsap.fromTo(l, { clipPath: start }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top top', scrub: true } });
        gsap.fromTo(l.firstElementChild, { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top top', scrub: true } });
      });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <div ref={root} className={'relative overflow-hidden bg-ink ' + className}>
      <div ref={layer} className="absolute inset-0 overflow-hidden">
        <div className="h-full w-full">{children}</div>
      </div>
      {overlay}
    </div>
  );
}
