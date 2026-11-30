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
  /**
   * A Runway loop of these shadows that replaces the still on desktop. A string is an MP4; pass
   * { webm, mp4 } to offer both (WebM listed first). Mobile (<768px), reduced motion and Save-Data
   * keep the still, and so does a missing/broken file.
   */
  videoSrc?: string | { mp4?: string; webm?: string };
  className?: string;
};

/**
 * Shadow-on-white photography laid over a section. Multiply makes the white vanish so only the
 * shadow shows (or, inverted + screen on dark sections, only faint light). It sways slowly like
 * leaves in wind (x ±12px, rotation ±0.6°, scale 1.02↔1.05, blur 0.5↔1.2px, 18–30s yoyo) and has a
 * light scroll parallax (yPercent −6 → 6). The sway only runs while the section is on screen.
 * Reduced motion: the overlay stays, but nothing moves.
 */
export function ShadowOverlay({ variant, tone = 'light', opacity, flip = false, videoSrc, className = '' }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const sway = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const name = variant === 'olive' ? 'shadow-olive' : 'shadow-skylight';
  const img = getImage(name);
  const dark = tone === 'dark';
  const o = opacity ?? (dark ? 0.08 : 0.45);
  const sources = !videoSrc ? [] : typeof videoSrc === 'string' ? [{ src: videoSrc, type: 'video/mp4' }] : [
    ...(videoSrc.webm ? [{ src: videoSrc.webm, type: 'video/webm' }] : []),
    ...(videoSrc.mp4 ? [{ src: videoSrc.mp4, type: 'video/mp4' }] : []),
  ];
  const video = useRef<HTMLVideoElement>(null);
  // false until measured on the client: the still is the default everywhere
  const [useVideo, setUseVideo] = useState(false);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!sources.length) return;
    const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
    const ok = window.matchMedia('(min-width: 768px)').matches && !prefersReducedMotion() && !conn?.saveData;
    setUseVideo(ok);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sources.length]);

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
    if (!ready || !c || useVideo) return;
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
  }, [ready, name, img.widths, useVideo]);

  // video: attach the sources only within ~1 viewport of the section (and after load + idle),
  // play while on screen, pause off screen
  useEffect(() => {
    const el = root.current;
    if (!useVideo || !ready || !el) return;
    const lazy = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '100% 0px' });
    const vis = new IntersectionObserver(([e]) => {
      const v = video.current;
      if (!v) return;
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    lazy.observe(el);
    vis.observe(el);
    return () => {
      lazy.disconnect();
      vis.disconnect();
    };
  }, [useVideo, ready]);

  useEffect(() => {
    const v = video.current;
    if (!near || !v) return;
    v.load();
    // the vis observer may have fired before the sources existed
    const r = v.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) v.play().catch(() => {});
  }, [near]);

  useIsoLayoutEffect(() => {
    const el = root.current;
    const s = sway.current;
    if (!el || !s || prefersReducedMotion() || !isRendered(el)) return;
    const section = el.parentElement ?? el;
    const ctx = gsap.context(() => {
      // parallax on the outer layer
      gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true } });

      // slow sway on the inner layer (different periods so it never visibly loops).
      // Off when the video plays: the footage already moves, and the two together look wrong.
      if (useVideo) return;
      const base = dark ? 'invert(1) ' : '';
      const tl = gsap.timeline({ paused: true });
      tl.fromTo(s, { x: -12, rotation: -0.6, scale: 1.02 }, { x: 12, rotation: 0.6, scale: 1.05, duration: 24, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0);
      tl.fromTo(s, { filter: base + 'blur(0.5px)' }, { filter: base + 'blur(1.2px)', duration: 19, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0);
      ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onToggle: (self) => (self.isActive ? tl.play() : tl.pause()) });
    }, el);
    return () => ctx.revert();
  }, [dark, useVideo]);

  const mediaStyle: React.CSSProperties = {
    mixBlendMode: dark ? 'screen' : 'multiply',
    filter: dark ? 'invert(1) blur(0.5px)' : 'blur(0.5px)',
    transform: flip ? 'scaleX(-1)' : undefined,
  };

  return (
    <div ref={root} aria-hidden="true" className={'pointer-events-none absolute -inset-x-[4%] -inset-y-[8%] ' + className} style={{ opacity: o, mixBlendMode: mediaStyle.mixBlendMode }}>
      {/* blend + opacity live on the root (blending with the section); filters/transforms on the inner layer */}
      <div ref={sway} className="h-full w-full will-change-transform" style={{ filter: mediaStyle.filter }}>
        {useVideo ? (
          ready && (
            // mounted only after load + idle, so neither the poster nor the video can become LCP.
            // Plain `loop`: the Runway clip's last frame matches its first (seam measured in
            // BUILD_LOG → Pass 3), so no ping-pong needed.
            <video
              ref={video}
              className="h-full w-full object-cover opacity-0 animate-[overlayIn_1.6s_ease_forwards]"
              muted
              loop
              playsInline
              autoPlay
              preload="none"
              poster={imageSrc(name, img.widths.find((w) => w >= 1280) ?? img.widths[img.widths.length - 1], 'webp')}
              style={{ transform: mediaStyle.transform }}
            >
              {near &&
                sources.map((src, i) => (
                  <source
                    key={src.src}
                    src={src.src}
                    type={src.type}
                    // every source failed (e.g. the file isn't there yet) → fall back to the still
                    onError={i === sources.length - 1 ? () => setUseVideo(false) : undefined}
                  />
                ))}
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
