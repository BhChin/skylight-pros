'use client';
import { useEffect, useRef, useState } from 'react';
import Swiper from 'swiper';
import { A11y, Keyboard } from 'swiper/modules';
import 'swiper/css';
import { Picture } from '@/components/media/Picture';

const pad = (n: number) => String(n).padStart(2, '0');

/** Swiper gallery (project pages only): drag/swipe, keyboard, prev/next roll buttons, 01 / 0N. */
export function Gallery({ images, label = 'Gallery' }: { images: { image: string; alt: string }[]; label?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const swiper = useRef<Swiper | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!el.current) return;
    const s = new Swiper(el.current, {
      modules: [A11y, Keyboard],
      slidesPerView: 1.08,
      spaceBetween: 14,
      speed: 900,
      grabCursor: true,
      keyboard: { enabled: true, onlyInViewport: true },
      a11y: { enabled: true, containerRoleDescriptionMessage: 'carousel', itemRoleDescriptionMessage: 'slide' },
      breakpoints: { 768: { slidesPerView: 1.5, spaceBetween: 14.4 } },
      on: { slideChange: (sw) => setIndex(sw.activeIndex) },
    });
    swiper.current = s;
    return () => {
      s.destroy(true, true);
      swiper.current = null;
    };
  }, []);

  return (
    <section data-align="center" data-bg="ink" aria-label={label} className="bg-ink-glow-c relative py-section text-cream">
      {/* Pass 2: centred header (the section before is split, the one after is left) */}
      <div data-reveal="fade-up" className="grid-site mb-u-48">
        <p className="type-label col-span-full text-center">{label}</p>
        <div className="col-span-full mt-u-16 flex items-center justify-center gap-u-32">
          <p className="type-label tabular-nums" aria-live="polite">
            <span className="text-daylight">{pad(index + 1)}</span>
            <span className="text-cream-70"> / {pad(images.length)}</span>
          </p>
          <button type="button" className="link-line type-button disabled:opacity-40" onClick={() => swiper.current?.slidePrev()} disabled={index === 0} aria-label="Previous image">
            Previous
          </button>
          <button type="button" className="link-line type-button disabled:opacity-40" onClick={() => swiper.current?.slideNext()} disabled={index === images.length - 1} aria-label="Next image">
            Next
          </button>
        </div>
      </div>
      <div data-reveal="fade-up" data-reveal-delay="0.15">
      <div ref={el} className="swiper !px-gutter">
        <div className="swiper-wrapper">
          {images.map((g, i) => (
            <div key={g.image + i} className="swiper-slide">
              <div className="aspect-[4/3] w-full overflow-hidden bg-cream-5">
                <Picture name={g.image} alt={g.alt} sizes="(min-width: 768px) 66vw, 92vw" className="block h-full w-full" imgClassName="h-full w-full object-cover" />
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}
