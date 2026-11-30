'use client';
import { useRef } from 'react';
import { Section } from '@/components/layout/Section';
import { ShadowOverlay } from '@/components/motion/ShadowOverlay';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { SplitHeadline } from '@/components/ui/SplitHeadline';
import { sunSection } from '@/content/home';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

/**
 * Cream + olive shadows. Placement: CENTER-RIGHT (text centred within cols 7–12).
 * A fine-line house drawing (cols 1–6) is drawn on as you scroll. The SVG is made of filled
 * shapes (not strokes), so the reveal is a scrubbed left→right clip-path wipe rather than a
 * stroke-dashoffset draw. Recoloured to an ink ramp, shown at 70% with multiply.
 */
export function SunSection() {
  const wipe = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const el = wipe.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 45%', scrub: 0.6 } },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <Section align="center-right" aria-labelledby="sun-title" className="py-section">
      <ShadowOverlay variant="olive" flip opacity={0.35} />
      <div className="grid-site relative items-center gap-y-u-64">
        <div className="col-span-full md:col-span-6 md:col-start-1">
          <div ref={wipe} className="relative opacity-70 mix-blend-multiply">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sunSection.sketch}
              alt={sunSection.sketchAlt}
              width={2048}
              height={1509}
              loading="lazy"
              decoding="async"
              className="h-auto w-full"
            />
          </div>
        </div>

        <div className="col-span-full flex flex-col items-start md:col-span-6 md:col-start-7 md:items-center md:text-center">
          <SectionLabel>{sunSection.label}</SectionLabel>
          <SplitHeadline
            id="sun-title"
            className="type-display-xl mt-u-24 w-full"
            textAlign="center"
            lines={sunSection.headline.map((text) => ({ text, colStart: 1 }))}
          />
          <p className="type-body-lg mt-u-48 max-w-[40ch]">{sunSection.text}</p>
          <div className="mt-u-32">
            <Button href={sunSection.link.href} label={sunSection.link.label} variant="text" tone="dark" arrow />
          </div>
        </div>
      </div>
    </Section>
  );
}
