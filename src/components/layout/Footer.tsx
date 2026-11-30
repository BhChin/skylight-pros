'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { TextRoll } from '@/components/ui/TextRoll';
import { footer, nav, site, trust } from '@/content/site';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';
import { useReveals } from '@/lib/useReveals';

/**
 * Pass 4: a fixed "curtain" footer was tried on paper and rejected (it is taller than a phone
 * screen, and the scrubbed page colour would show it through cream sections), so instead the
 * content staggers in (global reveal system) and drifts up into place with a scrubbed parallax.
 */
export function Footer() {
  const year = new Date().getFullYear();
  const root = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useReveals(root);
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(inner.current, { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <footer ref={root} className="bg-ink-glow-bl relative overflow-clip pb-24 text-cream md:pb-u-32" aria-label="Site footer">
      <div ref={inner}>
      <div className="grid-site pt-u-128">
        <p data-reveal="fade-up" className="type-label-muted col-span-full text-cream-70">{footer.lead}</p>
        <a
          data-reveal="fade-up"
          data-reveal-delay="0.1"
          href={site.phone.href}
          className="roll-trigger col-span-full mt-u-24 justify-self-start font-display text-[clamp(44px,8.4vw,128px)] leading-none tracking-[-0.032em] tabular-nums hover:text-daylight"
          aria-label={'Call ' + site.phone.display}
        >
          <TextRoll>{site.phone.display}</TextRoll>
        </a>
      </div>

      <div data-reveal="stagger" className="grid-site mt-u-96 gap-y-u-48 border-t border-cream-30 pt-u-32">
        <nav aria-label="Footer" className="col-span-2 md:col-span-3">
          <p className="type-label-muted text-cream-70">Explore</p>
          <ul className="mt-u-16 space-y-1">
            {[{ label: 'Home', href: '/' }, ...nav].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-draw type-button py-1.5">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="col-span-2 md:col-span-3">
          <p className="type-label-muted text-cream-70">Contact</p>
          <address className="type-body mt-u-16 flex flex-col items-start not-italic">
            <a href={site.phone.href} className="inline-block min-h-[24px] py-1 tabular-nums hover:text-daylight">
              {site.phone.display}
            </a>
            <a href={'mailto:' + site.email} className="inline-block min-h-[24px] break-all py-1 hover:text-daylight">
              {site.email}
            </a>
            <span className="block pt-2 text-cream-70">
              {site.address.street}
              <br />
              {site.address.city}, {site.address.region} {site.address.postalCode}
            </span>
          </address>
        </div>

        <div className="col-span-full md:col-span-3">
          <p className="type-label-muted text-cream-70">Service area</p>
          <p className="type-body mt-u-16">{site.serviceArea}</p>
        </div>

        <div className="col-span-full md:col-span-3">
          <p className="type-label-muted text-cream-70">Credentials</p>
          {/* TODO(replace): text badges until real VELUX / BBB logo files exist */}
          <ul className="mt-u-16 flex flex-wrap gap-2">
            {trust.footerBadges.map((b) => (
              <li key={b} className="type-label-muted border border-cream-30 px-2.5 py-1.5">
                {b}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div data-reveal="fade-up" className="grid-site mt-u-96 items-end">
        <p className="type-label-muted col-span-2 text-cream-70 md:col-span-6">
          © {year} {site.name}. All rights reserved.
        </p>
        <ul className="col-span-2 flex justify-end gap-u-24 md:col-span-6">
          {footer.legal.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="link-draw type-button py-1.5 text-cream-70 transition-colors duration-500 hover:text-cream">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      </div>
    </footer>
  );
}
