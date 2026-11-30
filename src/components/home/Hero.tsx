'use client';
import { useEffect, useRef, useState } from 'react';
import { Picture } from '@/components/media/Picture';
import { RevealText } from '@/components/motion/RevealText';
import { Button } from '@/components/ui/Button';
import { hero } from '@/content/home';
import { cta, site } from '@/content/site';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { motion } from '@/lib/motion';
import { isPreloading, whenPageReady } from '@/lib/pageReady';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

type HeroProps = {
  /** manifest key of the poster image */
  posterImage?: string;
  /** optional hero video; when present it renders instead of the still (poster = still) */
  videoSrc?: string;
};

export function Hero({ posterImage = hero.posterImage, videoSrc = hero.videoSrc }: HeroProps) {
  const root = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  // the video is mounted after hydration (never in the server HTML), so the priority still image is
  // always the first paint and the LCP element; skipped for reduced motion and Save-Data
  const [playVideo, setPlayVideo] = useState(false);
  const [playing, setPlaying] = useState(false);
  // first visit: the "Window" preloader covers the page and the hero plays its choreography as the
  // window opens. Frozen at mount so later re-renders (video state) never re-run the entrance.
  const [afterPreloader] = useState(isPreloading);
  // Pass 4: the (not yet re-encoded, 12 MB) video waits for window load + idle so it never competes
  // with the poster for LCP, and stays off phones (<768px) where the still is shown instead
  useEffect(() => {
    const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
    if (!videoSrc || prefersReducedMotion() || conn?.saveData || !window.matchMedia('(min-width: 768px)').matches) return;
    const go = () => {
      const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (ric) ric(() => setPlayVideo(true), { timeout: 1500 });
      else setTimeout(() => setPlayVideo(true), 200);
    };
    if (document.readyState === 'complete') go();
    else {
      window.addEventListener('load', go, { once: true });
      return () => window.removeEventListener('load', go);
    }
  }, [videoSrc]);

  // Pass 4 entrance: the media settles (1.08 → 1 over 2.5s) while the headline does a masked,
  // blur → sharp line reveal (RevealText blur); then label, paragraph and CTAs fade up in sequence.
  // Held until a route-change wipe has uncovered the page.
  useIsoLayoutEffect(() => {
    let cancel = () => {};
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ paused: true });
      if (afterPreloader) {
        // reference/preloader-prototype.html → Window, from the moment it releases the page
        // (out+0.45): media 1.14 → 1; headline lines at +0.35 (RevealText props below);
        // nav, copy + CTAs and label at +0.6. Start states are set now, under the cover.
        const nav = document.querySelector('.site-header-row');
        tl.fromTo(media.current, { scale: 1.14 }, { scale: 1, duration: 2.4, ease: 'power3.out' }, 0).fromTo(
          [nav, fade.current, label.current].filter(Boolean),
          { opacity: 0, yPercent: 30 },
          { opacity: 1, yPercent: 0, duration: 1, ease: 'power3.out', stagger: 0.1 },
          0.6,
        );
        cancel = whenPageReady(() => tl.play());
        return;
      }
      const seq = [label.current, ...Array.from(fade.current?.children ?? [])];
      tl.fromTo(media.current, { scale: 1.08 }, { scale: 1, duration: 2.5, ease: 'power3.out' }, 0).fromTo(
        seq,
        { opacity: 0, y: motion.fade.y },
        { opacity: 1, y: 0, duration: motion.fade.duration, stagger: motion.fade.stagger, ease: motion.reveal },
        0.55,
      );
      cancel = whenPageReady(() => tl.play());
    });
    return () => {
      cancel();
      ctx.revert();
    };
  }, [afterPreloader]);

  // Lenval-style hand-off: the hero isn't frozen, it scrolls at roughly half speed (the section
  // drifts down by 50% of its height while you scroll one viewport), so the Intro visibly rises
  // over it. It dims slightly and its text drifts and fades as it is covered. Scrubbed, no pin.
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const st = { trigger: el, start: 'top top', end: 'bottom top', scrub: true };
      gsap.fromTo(el, { yPercent: 0 }, { yPercent: 50, ease: 'none', scrollTrigger: st });
      gsap.fromTo(shade.current, { opacity: 0 }, { opacity: 0.35, ease: 'none', scrollTrigger: st });
      gsap.fromTo(content.current, { yPercent: 0, autoAlpha: 1 }, { yPercent: -8, autoAlpha: 0, ease: 'none', scrollTrigger: { ...st, end: 'center top' } });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} data-hero data-align="right" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-ink text-cream">
      {/* Pass 4 mobile crop: a landscape cover crop on a phone only shows the middle of the
          opening, cut by its frame bars. Phones get an art-directed portrait poster instead
          (scripts/make-hero-portrait.mjs): the whole opening in the upper half, fading into ink
          under the text. It stays full-screen, so it is still a background-like image for LCP.
          The box clips and an inner layer scales, so the settle never enlarges the painted image. */}
      <div data-hero-media className="absolute inset-0 overflow-hidden">
        <div ref={media} className="h-full w-full will-change-transform">
        <Picture name={posterImage} mobileName={hero.posterPortrait} alt={hero.alt} priority sizes="100vw" className="block h-full w-full" imgClassName="h-full w-full object-cover max-md:object-top" />
        {playVideo && videoSrc && (
          <video
            className={'absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ' + (playing ? 'opacity-100' : 'opacity-0')}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            onPlaying={() => setPlaying(true)}
            onError={() => setPlayVideo(false)}
          >
            <source src={videoSrc} type="video/mp4" onError={() => setPlayVideo(false)} />
          </video>
        )}
        </div>
      </div>
      {/* legibility: shade-60 from the bottom, plus a light top fade for the header */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-shade-60 via-[rgba(0,0,0,0.25)] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[rgba(0,0,0,0.35)] to-transparent" />

      {/* Pass 2 composition: headline bottom-RIGHT (cols 7–12, ragged-left), small copy + CTAs bottom-LEFT */}
      {/* darkens as the next section covers the hero */}
      <div ref={shade} className="pointer-events-none absolute inset-0 bg-black opacity-0" />
      <div ref={content} className="grid-site relative items-end gap-y-u-48 pb-u-96 pt-40 md:pb-u-64">
        <div ref={fade} className="order-2 col-span-full flex flex-col items-start gap-u-24 md:order-1 md:col-span-4 md:col-start-1">
          <p className="type-body max-w-[34ch] text-cream">{hero.subline}</p>
          {/* Pass 4: outline primary + text link, spaced like the label → headline gap (u-24) */}
          <div className="flex flex-wrap items-center gap-x-u-24 gap-y-u-16">
            <Button href={cta.quote.href} label={cta.quote.label} tone="light" arrow />
            <Button href={site.phone.href} label={'Call ' + site.phone.display} variant="text" tone="light" />
          </div>
        </div>
        <div className="order-1 col-span-full md:order-2 md:col-span-6 md:col-start-7 md:text-right">
          <p ref={label} className="type-label">{hero.label}</p>
          <RevealText
            as="h1"
            id="hero-title"
            immediate
            className="type-display-xl mt-u-24"
            {...(afterPreloader ? { delay: 0.35, lineFrom: 112, stagger: 0.12 } : { blur: true })}
          >
            {hero.headline[0]}
            <br />
            {hero.headline[1]}
          </RevealText>
        </div>
      </div>

      {process.env.NODE_ENV === 'development' && !videoSrc && (
        <p className="type-label fixed bottom-20 right-3 z-[90] bg-daylight px-2 py-1 text-ink md:bottom-3">PLACEHOLDER — replace with video</p>
      )}
    </section>
  );
}
