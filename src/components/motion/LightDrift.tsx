'use client';
import { useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

type Pt = { x: string; y: string };

/**
 * Signature touch: a soft, blurred patch of warm "skylight sun" drifting across a cream
 * section as you scroll. Low opacity + multiply blend so text contrast never drops.
 * Moves with transforms only (no layout → no CLS). `from`/`to` are positions as a
 * percentage of the parent section. Place inside a `relative overflow-clip` section.
 */
export function LightDrift({ from = { x: '-15%', y: '10%' }, to = { x: '75%', y: '45%' }, opacity = 0.12 }: { from?: Pt; to?: Pt; opacity?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent || prefersReducedMotion()) return;
    const px = (v: string, size: number) => (parseFloat(v) / 100) * size;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { x: () => px(from.x, parent.offsetWidth), y: () => px(from.y, parent.offsetHeight), rotate: -4, skewX: -12 },
        {
          x: () => px(to.x, parent.offsetWidth),
          y: () => px(to.y, parent.offsetHeight),
          rotate: 3,
          skewX: -12,
          ease: 'none',
          scrollTrigger: { trigger: parent, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);
  // starts at the `from` position via CSS translate so there's no jump on hydration
  return <div ref={ref} aria-hidden="true" className="light-drift" style={{ left: 0, top: 0, opacity, translate: `${from.x} ${from.y}` }} />;
}
