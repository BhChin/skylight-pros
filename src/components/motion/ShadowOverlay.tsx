'use client';
import { useEffect, useRef, useState } from 'react';
import { getImage, imageSrc } from '@/components/media/Picture';
import { gsap, prefersReducedMotion, ScrollTrigger, isRendered } from '@/lib/gsap';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

type Props = {
  variant: 'olive' | 'skylight';
  /** cream sections: multiply at 0.35–0.55 · dark sections: inverted + screen at 0.06–0.10 */
  tone?: 'light' | 'dark';
  opacity?: number;
  /** mirror horizontally (so the same image can enter from the other side) */
  flip?: boolean;
  /** TODO(shadow-video): a Runway loop of these shadows can replace the still — pass it here */
  videoSrc?: string;
  className?: string;
};

/**
 * Shadow-on-white photography laid over a section. Multiply makes the white vanish so only the
 * shadow shows (or, inverted + screen on dark sections, only faint light). It sways slowly like
 * leaves in wind (x ±12px, rotation ±0.6°, scale 1.02↔1.05, blur 0.5↔1.2px, 18–30s yoyo) and has a
 * light scroll parallax (yPercent −6 → 6). The sway only runs while the section is on screen.
 * Reduced motion: the overlay stays, but nothing moves.
 */
// TODO(shadow-video): replace the still with a Runway video loop of moving shadows (muted, loop, playsInline)
export function ShadowOverlay({ variant, tone = 'light', opacity, flip = false, videoSrc, className = '' }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const sway = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const name = variant === 'olive' ? 'shadow-olive' : 'shadow-skylight';
  const img = getImage(name);
  const dark = tone === 'dark';
  const o = opacity ?? (dark ? 0.08 : 0.45);
  // purely decorative: never compete with the LCP image. Fetch only after `load` + idle, then fade in.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const go = () => {
      const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (ric) ric(() => setReady(true), { timeout: 1500 });
      else setTimeout(() => setReady(true), 200);
    };
    if (document.readyState === 'complete') go();
    else {
      window.addEventListener('load', go, { once: true });
      return () => window.removeEventListener('load', go);
    }
  }, []);

  // draw (cover-fit) once ready; redraw on resize
  useEffect(() => {
    const c = canvas.current;
    if (!ready || !c || videoSrc) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const pick = img.widths.find((w) => w >= c.clientWidth * dpr) ?? img.widths[img.widths.length - 1];
    const src = new Image();
    src.decoding = 'async';
    src.src = imageSrc(name, pick, 'webp');
    let alive = true;
    const draw = () => {
      if (!alive || !src.naturalWidth) return;
      const w = Math.round(c.clientWidth * dpr);
      const h = Math.round(c.clientHeight * dpr);
      if (!w || !h) return;
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const scale = Math.max(w / src.naturalWidth, h / src.naturalHeight);
      const dw = src.naturalWidth * scale;
      const dh = src.naturalHeight * scale;
      ctx.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
      c.dataset.on = 'true';
    };
    src.onload = draw;
    const ro = new ResizeObserver(() => draw());
    ro.observe(c);
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [ready, name, img.widths, videoSrc]);

  useIsoLayoutEffect(() => {
    const el = root.current;
    const s = sway.current;
    if (!el || !s || prefersReducedMotion() || !isRendered(el)) return;
    const section = el.parentElement ?? el;
    const ctx = gsap.context(() => {
      // parallax on the outer layer
      gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true } });

      // slow sway on the inner layer (different periods so it never visibly loops)
      const base = dark ? 'invert(1) ' : '';
      const tl = gsap.timeline({ paused: true });
      tl.fromTo(s, { x: -12, rotation: -0.6, scale: 1.02 }, { x: 12, rotation: 0.6, scale: 1.05, duration: 24, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0);
      tl.fromTo(s, { filter: base + 'blur(0.5px)' }, { filter: base + 'blur(1.2px)', duration: 19, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0);
      ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onToggle: (self) => (self.isActive ? tl.play() : tl.pause()) });
    }, el);
    return () => ctx.revert();
  }, [dark]);

  const mediaStyle: React.CSSProperties = {
    mixBlendMode: dark ? 'screen' : 'multiply',
    filter: dark ? 'invert(1) blur(0.5px)' : 'blur(0.5px)',
    transform: flip ? 'scaleX(-1)' : undefined,
  };

  return (
    <div ref={root} aria-hidden="true" className={'pointer-events-none absolute -inset-x-[4%] -inset-y-[8%] ' + className} style={{ opacity: o, mixBlendMode: mediaStyle.mixBlendMode }}>
      {/* blend + opacity live on the root (blending with the section); filters/transforms on the inner layer */}
      <div ref={sway} className="h-full w-full will-change-transform" style={{ filter: mediaStyle.filter }}>
        {videoSrc ? (
          ready && (
            <video className="h-full w-full object-cover" autoPlay muted loop playsInline preload="none" style={{ transform: mediaStyle.transform }}>
              <source src={videoSrc} />
            </video>
          )
        ) : (
          // drawn into a <canvas>, not an <img>: a large decorative image that appears after load would
          // otherwise become the page's Largest Contentful Paint element
          <canvas ref={canvas} className="h-full w-full opacity-0 data-[on=true]:animate-[overlayIn_1.6s_ease_forwards]" style={{ transform: mediaStyle.transform }} />
        )}
      </div>
    </div>
  );
}
