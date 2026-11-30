'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { motion } from '@/lib/motion';
import { useLenis } from '@/components/motion/SmoothScroll';
import { SESSION_KEY, usePreloader } from './PreloaderContext';

/**
 * First-visit-per-session preloader.
 *
 * The overlay is a transparent layer whose "ink" is the huge box-shadow of the aperture
 * rectangle. On exit the aperture's inner fill fades and the rectangle scales up to the
 * viewport, so the real, already-rendered page (the hero photo on Home) appears through
 * a growing skylight. No duplicate image: the hero <img> underneath stays the LCP element.
 *
 * Server-rendered over the fully rendered page (nothing is removed from the HTML). An inline
 * head script adds `html.sp-skip-preloader` when this session already saw it, `<noscript>`
 * hides it, and a CSS failsafe fades it out after 4s if JS fails.
 */
export function Preloader() {
  const { done, complete } = usePreloader();
  const lenis = useLenis();
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  // keep the page locked while visible
  useEffect(() => {
    if (done || gone) {
      lenis?.start();
      return;
    }
    lenis?.stop();
  }, [lenis, done, gone]);

  useEffect(() => {
    let skip = false;
    try {
      skip = !!sessionStorage.getItem(SESSION_KEY);
    } catch {
      skip = true;
    }
    if (skip) {
      setGone(true);
      return;
    }
    const el = root.current;
    if (!el) return;
    let cancelled = false;
    document.documentElement.classList.add('sp-preloading');

    const finish = () => {
      if (cancelled) return;
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {}
      document.documentElement.classList.remove('sp-preloading');
      setGone(true);
      complete();
    };

    // ----- reduced motion: no counter animation, 300ms fade -----
    if (prefersReducedMotion()) {
      const tw = gsap.to(el, { autoAlpha: 0, duration: motion.preloader.reducedFade, delay: 0.1, ease: 'none', onComplete: finish });
      return () => {
        cancelled = true;
        tw.kill();
      };
    }

    // ----- progress tied to the hero image, min 1.2s, hard max 1.8s -----
    const heroImg = document.querySelector<HTMLImageElement>('[data-hero-media] img');
    let loaded = !heroImg || (heroImg.complete && heroImg.naturalWidth > 0);
    const onLoad = () => (loaded = true);
    heroImg?.addEventListener('load', onLoad, { once: true });
    heroImg?.addEventListener('error', onLoad, { once: true });

    const t0 = performance.now();
    let shown = 0;
    let raf = 0;
    let exiting = false;
    let exitTl: gsap.core.Timeline | null = null;

    const exit = () => {
      const f = frame.current!;
      const r = f.getBoundingClientRect();
      // overshoot slightly so the opening fully clears the viewport edges
      const sx = (window.innerWidth / r.width) * 1.04;
      const sy = (window.innerHeight / r.height) * 1.04;
      exitTl = gsap
        .timeline({ onComplete: finish })
        .to(el.querySelectorAll('[data-fade]'), { autoAlpha: 0, duration: motion.preloader.fade, ease: 'none' })
        .to([fill.current, glow.current], { autoAlpha: 0, duration: 0.25, ease: 'none' }, '>-0.05')
        .to(f, { borderColor: 'rgba(249,244,238,0)', duration: 0.3, ease: 'none' }, '<')
        .to(f, { scaleX: sx, scaleY: sy, duration: motion.preloader.exit, ease: motion.ease.preloaderExit }, '<0.1');
    };

    const loop = (now: number) => {
      const elapsed = now - t0;
      const linear = Math.min(1, elapsed / motion.preloader.min) * 100;
      const target = loaded ? linear : Math.min(linear, 90);
      shown += (target - shown) * 0.18;
      const ready = (loaded && elapsed >= motion.preloader.min) || elapsed >= motion.preloader.max;
      if (ready) shown = 100;
      const v = Math.round(shown);
      if (counter.current) counter.current.textContent = String(v).padStart(3, '0');
      if (glow.current) glow.current.style.opacity = String(0.15 + (v / 100) * 0.85);
      if (ready && !exiting) {
        exiting = true;
        exit();
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      // StrictMode / fast refresh: stop everything; the next run starts fresh
      cancelled = true;
      cancelAnimationFrame(raf);
      exitTl?.kill();
      heroImg?.removeEventListener('load', onLoad);
      heroImg?.removeEventListener('error', onLoad);
    };
  }, [complete]);

  if (gone) return null;

  return (
    <div ref={root} className="preloader fixed inset-0 z-[100] overflow-hidden text-cream" aria-hidden="true">
      {/* the aperture: its box-shadow is the ink screen; scaling it up opens the skylight */}
      <div
        ref={frame}
        className="absolute left-1/2 top-1/2 -ml-[45px] -mt-[30px] h-[60px] w-[90px] border border-cream-30 md:-ml-[60px] md:-mt-[40px] md:h-[80px] md:w-[120px]"
        style={{ boxShadow: '0 0 0 200vmax #211A19', willChange: 'transform' }}
      >
        <div ref={fill} className="absolute inset-0 bg-ink" />
        <div ref={glow} className="preloader-glow absolute inset-[6px] opacity-[0.15]" />
      </div>
      <span data-fade className="type-label absolute left-1/2 top-1/2 mt-[54px] -translate-x-1/2 tabular-nums md:mt-[64px]">
        <span ref={counter}>000</span>
      </span>
      <p data-fade className="type-label-muted absolute bottom-u-24 left-gutter text-cream-70">
        LET THE LIGHT IN
      </p>
      <p data-fade className="type-label-muted absolute bottom-u-24 right-gutter text-cream-70">
        SAN DIEGO COUNTY
      </p>
    </div>
  );
}
