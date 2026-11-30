'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Picture } from '@/components/media/Picture';
import { hero } from '@/content/home';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { motion } from '@/lib/motion';
import { useLenis } from '@/components/motion/SmoothScroll';
import { SESSION_KEY, usePreloader } from './PreloaderContext';

/**
 * First-visit-per-session preloader. The overlay is server-rendered on top of the fully
 * rendered page (content is never removed from the HTML). An inline head script adds
 * `html.sp-skip-preloader` when the session already saw it, so repeat views never flash it,
 * and a CSS failsafe hides it after 4s if JS fails.
 */
export function Preloader() {
  const { done, complete } = usePreloader();
  // only the home page reveals its hero photo through the aperture; other pages reveal a cream fill
  const isHome = usePathname() === '/';
  const [showHero] = useState(isHome);
  const lenis = useLenis();
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const reveal = useRef<HTMLDivElement>(null);

  // keep page locked while visible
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

    // ----- reduced motion: no counter, 300ms fade -----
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

    let exitTl: gsap.core.Timeline | null = null;
    const exit = () => {
      const r = reveal.current!;
      const ap = el.querySelector<HTMLElement>('[data-aperture]')!;
      const a = ap.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const inset = (t: number, rgt: number, b: number, l: number) => `inset(${t}px ${rgt}px ${b}px ${l}px)`;
      const revealImg = r.querySelector('img');
      exitTl = gsap
        .timeline({ onComplete: finish })
        .to(el.querySelectorAll('[data-fade]'), { autoAlpha: 0, duration: motion.preloader.fade, ease: 'none' })
        .set(r, { autoAlpha: 1, clipPath: inset(a.top, vw - a.right, vh - a.bottom, a.left) })
        .to(ap, { autoAlpha: 0, duration: 0.2 }, '<')
        .to(r, { clipPath: inset(0, 0, 0, 0), duration: motion.preloader.exit, ease: motion.ease.preloaderExit }, '<')
        .to(revealImg ?? {}, { scale: 1.08, duration: motion.preloader.exit, ease: motion.ease.preloaderExit }, '<')
        .to(r, { autoAlpha: revealImg ? 1 : 0, duration: revealImg ? 0 : 0.3, ease: 'none' });
    };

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
    <div ref={root} className="preloader fixed inset-0 z-[100] bg-ink text-cream" aria-hidden="true">
      {/* the hero, revealed through the growing aperture */}
      <div ref={reveal} className={'invisible absolute inset-0 overflow-hidden ' + (showHero ? '' : 'bg-cream')} style={{ clipPath: 'inset(50% 50% 50% 50%)' }}>
        {showHero && (
          <>
            <Picture name={hero.posterImage} alt="" className="block h-full w-full" imgClassName="h-full w-full scale-[1.12] object-cover" sizes="100vw" blur={false} priority />
            <div className="absolute inset-0 bg-gradient-to-t from-shade-60 via-transparent to-transparent" />
          </>
        )}
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
        <div data-aperture className="relative h-[60px] w-[90px] border border-cream-30 md:h-[80px] md:w-[120px]">
          <div ref={glow} className="absolute inset-[6px] opacity-[0.15] preloader-glow" />
        </div>
        <span data-fade className="type-label tabular-nums">
          <span ref={counter}>000</span>
        </span>
      </div>
      <p data-fade className="type-label-muted absolute bottom-gutter left-gutter text-cream-50">
        LET THE LIGHT IN
      </p>
      <p data-fade className="type-label-muted absolute bottom-gutter right-gutter text-cream-50">
        SAN DIEGO COUNTY
      </p>
    </div>
  );
}
