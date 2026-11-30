'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';

const CREAM = '#F9F4EE';
const INK = '#211A19';
const mix = gsap.utils.interpolate(CREAM, INK);
/** steep in-out: the colour moves fast through the mid-greys, where no text colour reads well */
const ease = gsap.parseEase('power4.inOut');
/** the colour change runs while a section's top edge travels from 70% to 50% of the viewport (20vh) */
const FROM = 0.7;
const SPAN = 0.2;

// WCAG relative luminance / contrast of two '#rrggbb' or 'rgba(r,g,b,a)' colours
const rgb = (c: string) => (c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number));
const lum = (c: string) =>
  rgb(c)
    .map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
/** the mix amount where cream text starts to beat ink text on the page colour (≈0.6) */
const SWITCH = (() => {
  for (let t = 0; t <= 1; t += 0.005) if (contrast(CREAM, mix(t)) >= contrast(INK, mix(t))) return t;
  return 0.5;
})();

/**
 * Section-to-section colour. Every cream/ink section carries `data-bg="cream|ink"`. Once this runs,
 * `html.bg-scrub` paints all of them (and the body) with one page colour, `--page-bg`, which is
 * scrubbed between cream and ink as each section's top crosses the middle of the screen, so there
 * are no hard edges. Text switches with the sections: `html[data-tone]` flips every themed text,
 * rule and outline-button colour at the point where the light and dark text have equal contrast
 * on the page colour, so nothing is ever cream-on-cream or ink-on-ink (globals.css → "tone flip").
 * Text over photos opts out with `.tone-fixed`. `--page-ink` (0 → 1) fades the dark sections'
 * corner glow in with the ink. Media sections (hero, closing CTA) keep their own fill.
 * Server HTML keeps the solid per-section backgrounds, so there is no flash before hydration.
 * Reduced motion: off (hard edges).
 */
export function BgScrub() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const html = document.documentElement;
    const main = document.querySelector('main');
    if (!main) return;
    const sections = Array.from(main.querySelectorAll<HTMLElement>('[data-bg]')).filter((el) => !el.parentElement?.closest('[data-bg]'));
    if (!sections.length) return;

    // boundaries where the theme flips: { y: document top of the section, from, to } (0 cream, 1 ink)
    let marks: { y: number; from: number; to: number }[] = [];
    let base = 0;
    const measure = () => {
      marks = [];
      let prev: number | null = null;
      for (const el of sections) {
        const v = el.dataset.bg === 'ink' ? 1 : 0;
        if (prev === null) base = v;
        else if (v !== prev) marks.push({ y: el.getBoundingClientRect().top + window.scrollY, from: prev, to: v });
        prev = v;
      }
    };
    const apply = () => {
      const vh = window.innerHeight;
      const line = window.scrollY + vh * FROM; // the viewport line a section's top must reach
      let v = base;
      for (const m of marks) {
        const p = gsap.utils.clamp(0, 1, (line - m.y) / (vh * SPAN));
        if (p <= 0) break;
        v = m.from + (m.to - m.from) * ease(p);
      }
      html.style.setProperty('--page-bg', mix(v));
      html.style.setProperty('--page-ink', v.toFixed(3));
      // text, rules and outline buttons flip with the page colour, at the contrast crossover
      const tone = v >= SWITCH ? 'ink' : 'cream';
      if (html.dataset.tone !== tone) html.dataset.tone = tone;
    };

    measure();
    apply();
    html.classList.add('bg-scrub');
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      refreshPriority: -10, // after pins (Process) so measured tops include their spacers
      onRefresh: () => (measure(), apply()),
      onUpdate: apply,
    });
    return () => {
      st.kill();
      html.classList.remove('bg-scrub');
      delete html.dataset.tone;
      html.style.removeProperty('--page-bg');
      html.style.removeProperty('--page-ink');
    };
  }, [pathname]);

  return null;
}
