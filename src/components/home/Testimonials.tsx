'use client';
import { useRef, useState } from 'react';
import { ShadowOverlay } from '@/components/motion/ShadowOverlay';
import { TextRoll } from '@/components/ui/TextRoll';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { testimonialsSection } from '@/content/home';
import { testimonials, type Testimonial } from '@/content/testimonials';
import { gsap, prefersReducedMotion, SplitText } from '@/lib/gsap';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

const pad = (n: number) => String(n).padStart(2, '0');

/** Dark. One large serif quote at a time; prev/next, 01 / 04 progress, crossfade + line reveal. */
export function Testimonials({ items = testimonials, startAt = 0, label = testimonialsSection.label }: { items?: Testimonial[]; startAt?: number; label?: string }) {
  const [index, setIndex] = useState(startAt);
  const [busy, setBusy] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const quote = useRef<HTMLQuoteElement>(null);
  const first = useRef(true);
  const t = items[index];
  const single = items.length < 2;

  // reveal lines whenever the quote changes (not on first render: that one reveals on scroll)
  useIsoLayoutEffect(() => {
    const q = quote.current;
    const b = body.current;
    if (!q || !b) return;
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.fromTo(b, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'none' });
        return;
      }
      SplitText.create(q, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'rt-line',
        // line-only splits keep words intact, so the text reads naturally; 'auto' would put
        // aria-label on <p>/<div>, which is a prohibited ARIA attribute there
        aria: 'none',
        autoSplit: true,
        onSplit(self) {
          const tl = gsap.timeline({
            scrollTrigger: first.current ? { trigger: q, start: 'top 85%', once: true } : undefined,
          });
          tl.set(b, { autoAlpha: 1 })
            .from(self.lines, { yPercent: 110, duration: 1.2, stagger: 0.1, ease: 'lux' })
            .from(b.querySelectorAll('[data-meta]'), { autoAlpha: 0, duration: 0.6, ease: 'none' }, 0.4);
          return tl;
        },
      });
    }, b);
    first.current = false;
    return () => ctx.revert();
  }, [index]);

  const go = (dir: 1 | -1) => {
    if (busy || single) return;
    const next = (index + dir + items.length) % items.length;
    if (prefersReducedMotion() || !body.current) {
      setIndex(next);
      return;
    }
    setBusy(true);
    gsap.to(body.current, {
      autoAlpha: 0,
      duration: 0.4,
      ease: 'luxIn',
      onComplete: () => {
        setIndex(next);
        setBusy(false);
      },
    });
  };

  return (
    <section
      data-align="center"
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      className="bg-ink-glow-c relative overflow-clip pb-u-64 pt-section text-cream"
    >
      {/* skylight shadow, inverted so it reads as faint light on the dark section */}
      <ShadowOverlay variant="skylight" tone="dark" opacity={0.09} />
      <div className="grid-site relative gap-y-u-48 text-center">
        <SectionLabel className="col-span-full">{label}</SectionLabel>

        <div className="col-span-full md:col-span-10 md:col-start-2">
          <div ref={body} aria-live="polite" className="min-h-[14em] md:min-h-[8em]">
            <figure>
              <blockquote ref={quote} key={index} className="type-display-lg mx-auto max-w-[24em] !leading-[1.05]">
                <p>“{t.quote}”</p>
              </blockquote>
              <figcaption data-meta className="mt-u-48 flex flex-col items-center gap-2">
                <span className="type-label">{t.name}</span>
                {t.source && <span className="type-label-muted text-cream-70">{t.source}</span>}
              </figcaption>
            </figure>
          </div>

          {!single && (
            <div className="mx-auto mt-u-64 flex max-w-md items-center justify-between border-t border-cream-30 pt-u-16">
              <button type="button" className="roll-trigger type-button" onClick={() => go(-1)} aria-label="Previous testimonial">
                <TextRoll>{testimonialsSection.prev}</TextRoll>
              </button>
              <p className="type-label tabular-nums" aria-label={`Testimonial ${index + 1} of ${items.length}`}>
                <span className="text-daylight">{pad(index + 1)}</span>
                <span className="text-cream-70"> / {pad(items.length)}</span>
              </p>
              <button type="button" className="roll-trigger type-button" onClick={() => go(1)} aria-label="Next testimonial">
                <TextRoll>{testimonialsSection.next}</TextRoll>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
