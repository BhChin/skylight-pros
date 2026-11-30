'use client';
import { useRef } from 'react';
import { Picture, getImage, imageSrc } from '@/components/media/Picture';
import { RevealText } from '@/components/motion/RevealText';
import { usePreloader } from '@/components/preloader/PreloaderContext';
import { Button } from '@/components/ui/Button';
import { hero } from '@/content/home';
import { cta, site } from '@/content/site';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

type HeroProps = {
  /** manifest key of the poster image */
  posterImage?: string;
  /** optional hero video; when present it renders instead of the still (poster = still) */
  videoSrc?: string;
};

// TODO(hero-video): replace placeholder image with hero video from Runway (muted, loop, playsInline, poster = current image)
export function Hero({ posterImage = hero.posterImage, videoSrc = hero.videoSrc }: HeroProps) {
  const media = useRef<HTMLDivElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  const { done } = usePreloader();
  const poster = getImage(posterImage);
  const posterUrl = imageSrc(posterImage, poster.widths.find((w) => w >= 1920) ?? poster.widths[poster.widths.length - 1]);

  useIsoLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;
      if (!done) {
        // hold the start state under the preloader overlay
        gsap.set(media.current, { scale: 1.08 });
        gsap.set(fade.current?.children ?? [], { autoAlpha: 0, y: 16 });
        return;
      }
      gsap.fromTo(media.current, { scale: 1.08 }, { scale: 1, duration: 2.5, ease: 'lux' });
      gsap.fromTo(fade.current?.children ?? [], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1, delay: 0.6, ease: 'lux' });
    });
    return () => ctx.revert();
  }, [done]);

  return (
    <section data-hero data-align="right" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-ink text-cream">
      <div ref={media} data-hero-media className="absolute inset-0 will-change-transform">
        {videoSrc ? (
          <video className="h-full w-full object-cover" autoPlay muted loop playsInline preload="metadata" poster={posterUrl} aria-hidden="true">
            <source src={videoSrc} />
          </video>
        ) : (
          <Picture name={posterImage} alt={hero.alt} priority sizes="100vw" className="block h-full w-full" imgClassName="h-full w-full object-cover" />
        )}
      </div>
      {/* legibility: shade-60 from the bottom, plus a light top fade for the header */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-shade-60 via-[rgba(0,0,0,0.25)] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[rgba(0,0,0,0.35)] to-transparent" />

      {/* Pass 2 composition: headline bottom-RIGHT (cols 7–12, ragged-left), small copy + CTAs bottom-LEFT */}
      <div className="grid-site relative items-end gap-y-u-48 pb-u-96 pt-40 md:pb-u-64">
        <div ref={fade} className="order-2 col-span-full flex flex-col items-start gap-u-24 md:order-1 md:col-span-4 md:col-start-1">
          <p className="type-body max-w-[34ch] text-cream">{hero.subline}</p>
          <div className="flex flex-wrap items-center gap-x-u-24 gap-y-u-16">
            <Button href={cta.quote.href} label={cta.quote.label} tone="light" className="!h-10 !px-5" />
            <Button href={site.phone.href} label={site.phone.display} variant="text" tone="light" ariaLabel={'Call ' + site.phone.display} />
          </div>
        </div>
        <div className="order-1 col-span-full md:order-2 md:col-span-6 md:col-start-7 md:text-right">
          <p className="type-label">{hero.label}</p>
          <RevealText as="h1" id="hero-title" immediate className="type-display-xl mt-u-24">
            {hero.headline[0]}
            <br />
            {hero.headline[1]}
          </RevealText>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-u-24 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex" aria-hidden="true">
        <span className="type-label">{hero.scrollCue}</span>
        <span className="relative block h-10 w-px overflow-hidden bg-cream-30">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_cubic-bezier(0.75,0,0.25,1)_infinite] bg-cream" />
        </span>
      </div>

      {process.env.NODE_ENV === 'development' && !videoSrc && (
        <p className="type-label fixed bottom-20 right-3 z-[90] bg-daylight px-2 py-1 text-ink md:bottom-3">PLACEHOLDER — replace with video</p>
      )}
    </section>
  );
}
