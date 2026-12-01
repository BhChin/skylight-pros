'use client';
import { useCallback, useRef, useState } from 'react';
import { Picture } from '@/components/media/Picture';
import { useLenis } from '@/components/motion/SmoothScroll';
import { RevealImage } from '@/components/motion/RevealImage';
import { RevealText } from '@/components/motion/RevealText';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { processSection, processSteps } from '@/content/process';
import { gsap, ScrollTrigger, SplitText } from '@/lib/gsap';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';
import { ConstructionLines } from '@/components/motion/ConstructionLines';

const N = processSteps.length;
/** pinned desktop: the section holds for this much extra scroll (Pass 3: ~300vh) */
const PIN = '+=300%';
const PINNED_MQ = '(min-width: 768px) and (prefers-reduced-motion: no-preference)';

/**
 * Plain cream (no shadow overlay). Placement: RIGHT (headline right-aligned).
 *
 * Desktop (≥768px, motion OK): ONE pinned viewport for ~300vh of scroll. Left: a single image
 * frame where the four process images replace each other with a scrubbed bottom→top clip-path
 * wipe. Right: the step number rolls 01→04 vertically, and the title + paragraph swap with a
 * line reveal. The 01–04 tabs are the progress indicator and scroll to their step on click.
 *
 * Mobile and reduced motion: no pin, a compact stacked list (image, number, text).
 */
export function Process() {
  const root = useRef<HTMLElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const lenis = useLenis();

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(PINNED_MQ, () => {
        const pinned = el.querySelector<HTMLElement>('[data-pinned]');
        const layers = gsap.utils.toArray<HTMLElement>('[data-layer]', el);
        if (!pinned) return;
        // timeline in "step units": wipe i runs from i-0.8 to i-0.2, so each image holds a while
        const tl = gsap.timeline({ defaults: { ease: 'none' } });
        layers.forEach((layer, i) => {
          if (i === 0) return;
          tl.fromTo(layer, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6 }, i - 0.8);
          tl.fromTo(layer.firstElementChild, { scale: 1.12 }, { scale: 1, duration: 0.8 }, i - 0.8);
        });
        tl.set({}, {}, N - 1); // pad to exactly N-1 units
        // Created one frame late, then a full refresh: a pin created in the same commit as the
        // page's other (timeline-based, `once`) triggers trips a GSAP refresh-order bug
        // ("reading 'end' of undefined"). refreshPriority keeps it measured before the
        // triggers below it, so their positions include the 300vh pin spacer.
        const raf = requestAnimationFrame(() => {
          st.current = ScrollTrigger.create({
            trigger: pinned,
            start: 'top top',
            end: PIN,
            pin: true,
            scrub: 0.6,
            refreshPriority: 1,
            animation: tl,
            onUpdate: (self) => {
              const i = Math.min(N - 1, Math.floor(self.progress * (N - 1) + 0.5));
              setActive((prev) => (prev === i ? prev : i));
            },
          });
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
        });
        return () => {
          cancelAnimationFrame(raf);
          st.current?.kill(true);
          st.current = null;
          tl.kill();
        };
      });
    }, el);
    return () => ctx.revert();
  }, []);

  // number roll + line reveal of the title and paragraph whenever the step changes
  const first = useRef(true);
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.to('[data-roll]', { yPercent: (-100 / N) * active, duration: first.current ? 0 : 0.9, ease: 'lux' });
      if (first.current) return;
      const swap = gsap.utils.toArray<HTMLElement>('[data-swap]', el);
      swap.forEach((node, k) => {
        SplitText.create(node, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'rt-line',
          aria: 'none',
          onSplit(self) {
            return gsap.from(self.lines, { yPercent: 110, duration: 1, stagger: 0.08, delay: k * 0.08, ease: 'power4.out' });
          },
        });
      });
    }, el);
    first.current = false;
    return () => ctx.revert();
  }, [active]);

  const goTo = useCallback(
    (i: number) => {
      const t = st.current;
      if (!t) return;
      // land just past the middle of the step's hold so the wipe has finished
      const y = t.start + (t.end - t.start) * (i / (N - 1));
      if (lenis) lenis.scrollTo(y, { duration: 1.2 });
      else window.scrollTo({ top: y, behavior: 'smooth' });
    },
    [lenis],
  );

  const step = processSteps[active];

  return (
    <section ref={root} data-align="right" aria-labelledby="process-title" className="relative bg-cream text-ink">
      {/* ---------------------------------------------------------------- pinned (desktop) */}
      <div data-pinned className="relative hidden h-[100svh] min-h-[640px] overflow-clip md:block md:motion-reduce:hidden">
        {/* drafting lines: the section edge, and the column edge between image and text */}
        <ConstructionLines h={[{ at: '0%' }]} v={[{ d: 6 }]} start="top 90%" />
        <div className="grid-site relative h-full pb-u-48 pt-28">
          {/* image frame, cols 1–5 */}
          <div className="relative col-span-5 col-start-1 h-full max-h-[calc(100svh-150px)] w-full self-start">
            {processSteps.map((s, i) => (
              <div key={s.n} data-layer className="absolute inset-0 overflow-hidden" style={i ? { clipPath: 'inset(100% 0% 0% 0%)' } : undefined}>
                <div className="h-full w-full origin-bottom">
                  <Picture name={s.image} alt="" sizes="40vw" className="block h-full w-full" imgClassName="h-full w-full object-cover" />
                </div>
              </div>
            ))}
          </div>

          {/* text column, cols 7–12 */}
          <div className="col-span-6 col-start-7 flex h-full flex-col justify-between">
            <div className="text-right">
              <SectionLabel>{processSection.label}</SectionLabel>
              <RevealText as="h2" id="process-title" className="type-display-lg mt-u-24">
                {processSection.headline[0]}
                <br />
                {processSection.headline[1]}
              </RevealText>
            </div>

            <div>
              <ol data-reveal="stagger" className="flex gap-2" aria-label="Process steps">
                {processSteps.map((s, i) => (
                  <li key={s.n}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={i === active ? 'step' : undefined}
                      aria-label={`Step ${s.n}: ${s.title}`}
                      className={
                        'type-button flex h-9 min-w-[3rem] items-center justify-center border px-3 tabular-nums transition-colors duration-500 ' +
                        (i === active ? 'border-daylight bg-daylight text-ink' : 'border-ink-10 bg-cream/85 text-ink hover:border-ink-50')
                      }
                    >
                      {s.n}
                    </button>
                  </li>
                ))}
              </ol>

              {/* visual panel; the sr-only list below carries the content for assistive tech */}
              <div aria-hidden="true">
                <div className="mt-u-24 h-[1.04em] overflow-hidden font-display text-[clamp(96px,10vw,160px)] leading-[1.04] tracking-[-0.032em] tabular-nums">
                  <div data-roll>
                    {processSteps.map((s) => (
                      <p key={s.n} className="h-[1.04em]">
                        {s.n}
                      </p>
                    ))}
                  </div>
                </div>
                <p key={'t' + active} data-swap className="type-display-md mt-u-32">
                  {step.title}
                </p>
                <p key={'p' + active} data-swap className="type-body-lg mt-u-16 max-w-[38ch]">
                  {step.text}
                </p>
              </div>
              <ol className="sr-only">
                {processSteps.map((s) => (
                  <li key={s.n}>
                    {s.n}. {s.title}: {s.text}
                  </li>
                ))}
              </ol>
              <div data-reveal="fade-up" className="mt-u-32">
                <Button href={processSection.linkHref} label={processSection.linkLabel} variant="text" tone="dark" arrow />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------- stacked (mobile + reduced motion) */}
      <div className="relative overflow-clip py-u-96 md:motion-safe:hidden">
        <ConstructionLines h={[{ at: '0%' }]} v={[{ d: 4 }]} />
        <div className="grid-site relative">
          <div className="col-span-full md:col-span-8 md:col-start-5 md:text-right">
            <SectionLabel>{processSection.label}</SectionLabel>
            <h2 data-reveal="lines" className="type-display-lg mt-u-24">
              {processSection.headline[0]}
              <br />
              {processSection.headline[1]}
            </h2>
          </div>
        </div>
        <ol className="grid-site relative mt-u-64 gap-y-u-64 md:grid-cols-12">
          {processSteps.map((s) => (
            <li key={s.n} className="col-span-full grid grid-cols-[5fr_7fr] items-start gap-x-u-16 md:col-span-6">
              <RevealImage className="aspect-[3/4] w-full">
                <Picture name={s.image} alt={s.alt} sizes="(min-width: 768px) 20vw, 40vw" className="block h-full w-full" imgClassName="h-full w-full object-cover" />
              </RevealImage>
              <div data-reveal="stagger">
                <p className="font-display text-[56px] leading-[0.8] tracking-[-0.032em] tabular-nums">{s.n}</p>
                <h3 className="type-display-md mt-u-16">{s.title}</h3>
                <p className="type-body mt-u-16">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="grid-site relative mt-u-64">
          <div data-reveal="fade-up" className="col-span-full">
            <Button href={processSection.linkHref} label={processSection.linkLabel} variant="text" tone="dark" arrow />
          </div>
        </div>
      </div>
    </section>
  );
}
