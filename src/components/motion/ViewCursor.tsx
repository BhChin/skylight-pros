'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';

/**
 * Desktop-only "VIEW" cursor label over project images (`[data-cursor="view"]`): an 84px cream
 * disc with mix-blend-difference that follows the pointer with easing (quickTo, 0.4s) and scales
 * in / out on enter / leave. Never mounted for touch, coarse pointers or reduced motion.
 */
export function ViewCursor() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const c = el.current;
    if (!c || prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    gsap.set(c, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 1 });
    const xTo = gsap.quickTo(c, 'x', { duration: 0.4, ease: 'power3.out' });
    const yTo = gsap.quickTo(c, 'y', { duration: 0.4, ease: 'power3.out' });
    let on = false;
    let placed = false;
    let px = -1;
    let py = -1;
    const show = (v: boolean) => {
      if (v === on) return;
      on = v;
      gsap.to(c, { scale: v ? 1 : 0, duration: v ? 0.5 : 0.4, ease: v ? 'power3.out' : 'power2.in', overwrite: 'auto' });
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!placed) {
        gsap.set(c, { x: e.clientX, y: e.clientY });
        placed = true;
      }
      px = e.clientX;
      py = e.clientY;
      xTo(px);
      yTo(py);
      const over = (e.target as Element | null)?.closest?.('[data-cursor="view"]');
      show(!!over);
    };
    const hide = () => show(false);
    // wheel scrolling moves content under a still pointer: re-test what is under it
    const recheck = () => {
      if (px < 0) return;
      show(!!document.elementFromPoint(px, py)?.closest('[data-cursor="view"]'));
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('scroll', recheck, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('scroll', recheck);
    };
  }, []);

  return (
    <div
      ref={el}
      aria-hidden="true"
      className="view-cursor pointer-events-none invisible fixed left-0 top-0 z-[90] flex h-[84px] w-[84px] items-center justify-center rounded-full bg-cream text-ink mix-blend-difference"
    >
      <span className="type-button">View</span>
    </div>
  );
}
