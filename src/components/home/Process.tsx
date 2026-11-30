'use client';
import { useRef, useState } from 'react';
import { Picture } from '@/components/media/Picture';
import { LightDrift } from '@/components/motion/LightDrift';
import { RevealImage } from '@/components/motion/RevealImage';
import { RevealText } from '@/components/motion/RevealText';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { processSection, processSteps } from '@/content/process';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

/**
 * Cream. Desktop: a sticky panel (number, title, text) on the left updates as the four
 * portrait images scroll past on the right; the active counter chip turns daylight.
 * The sticky panel is visual only (aria-hidden); the ordered list carries the content.
 * Mobile: a simple stacked list.
 */
export function Process() {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 768px)', () => {
        gsap.utils.toArray<HTMLElement>('[data-step]').forEach((step, i) => {
          ScrollTrigger.create({
            trigger: step,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (self) => self.isActive && setActive(i),
          });
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  // small crossfade on the sticky panel when the step changes
  useIsoLayoutEffect(() => {
    if (!panel.current) return;
    const t = gsap.fromTo(panel.current.querySelectorAll('[data-swap]'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.06, ease: 'lux' });
    return () => {
      t.kill();
    };
  }, [active]);

  const step = processSteps[active];

  return (
    <section ref={root} data-align="right" aria-labelledby="process-title" className="relative overflow-clip bg-cream py-section text-ink">
      <LightDrift from={{ x: '60%', y: '-5%' }} to={{ x: '-10%', y: '55%' }} opacity={0.1} />
      <div className="grid-site relative">
        {/* Pass 2: headline right-aligned, cols 5–12 */}
        <div className="col-span-full md:col-span-8 md:col-start-5 md:text-right">
          <SectionLabel>{processSection.label}</SectionLabel>
          <RevealText as="h2" id="process-title" className="type-display-lg mt-u-24">
            {processSection.headline[0]}
            <br />
            {processSection.headline[1]}
          </RevealText>
        </div>
      </div>

      <div className="grid-site relative mt-u-96">
        {/* Pass 2 mirror: images left, sticky panel right. Desktop sticky panel: visual duplicate of the active list item (aria-hidden), plus the one real CTA */}
        <div className="hidden md:order-2 md:col-span-5 md:col-start-8 md:row-start-1 md:block">
          <div ref={panel} className="sticky top-32">
            <ol className="flex gap-2" aria-hidden="true">
              {processSteps.map((s, i) => (
                <li
                  key={s.n}
                  className={
                    'type-label flex h-7 min-w-[2.5rem] items-center justify-center border px-2 tabular-nums transition-colors duration-500 ' +
                    (i === active ? 'border-daylight bg-daylight text-ink' : 'border-ink-10 text-ink-60')
                  }
                >
                  {s.n}
                </li>
              ))}
            </ol>
            <p data-swap aria-hidden="true" className="mt-u-64 font-display text-[clamp(96px,12vw,172.8px)] leading-[0.8] tracking-[-0.032em] tabular-nums">
              {step.n}
            </p>
            <p data-swap aria-hidden="true" className="type-display-md mt-u-48">
              {step.title}
            </p>
            <p data-swap aria-hidden="true" className="type-body-lg mt-u-24 max-w-[36ch]">
              {step.text}
            </p>
            <div data-swap className="mt-u-48">
              <Button href={processSection.linkHref} label={processSection.linkLabel} variant="text" tone="dark" arrow />
            </div>
          </div>
        </div>

        {/* the real list */}
        <ol className="col-span-full flex flex-col gap-u-96 md:order-1 md:col-span-6 md:col-start-1 md:row-start-1 md:gap-u-192">
          {processSteps.map((s, i) => (
            <li key={s.n} data-step data-index={i} className="grid grid-cols-4 gap-x-grid gap-y-u-24 md:block">
              <div className="col-span-4 md:sr-only">
                <p className="type-label tabular-nums">
                  <span className="bg-daylight px-1.5 py-0.5 text-ink">{s.n}</span>
                  <span className="ml-2 text-ink-60">/ 0{processSteps.length}</span>
                </p>
                <h3 className="type-display-md mt-u-16">{s.title}</h3>
              </div>
              <RevealImage className="col-span-4 aspect-[3/4] w-full md:mx-auto md:w-[80%]">
                <Picture name={s.image} alt={s.alt} sizes="(min-width: 768px) 40vw, 100vw" className="block h-full w-full" imgClassName="h-full w-full object-cover" />
              </RevealImage>
              <div className="col-span-4 md:sr-only">
                <p className="type-body-lg">{s.text}</p>
                <div className="mt-u-32 md:hidden">
                  <Button href={processSection.linkHref} label={processSection.linkLabel} variant="text" tone="dark" arrow />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
