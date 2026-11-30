import Link from 'next/link';
import { TextRoll } from '@/components/ui/TextRoll';
import { RevealText } from '@/components/motion/RevealText';
import { footer, nav, site, trust } from '@/content/site';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-ink-glow-bl pb-24 text-cream md:pb-u-32" aria-label="Site footer">
      <div className="grid-site pt-u-128">
        <RevealText as="p" className="type-display-xl col-span-full md:col-span-8">
          {footer.line}
        </RevealText>
        <a
          href={site.phone.href}
          className="roll-trigger type-display-md col-span-full mt-u-48 justify-self-start tabular-nums md:col-span-4 md:col-start-9 md:mt-0 md:self-end md:justify-self-end"
          aria-label={'Call ' + site.phone.display}
        >
          <TextRoll>{site.phone.display}</TextRoll>
        </a>
      </div>

      <div className="grid-site mt-u-96 gap-y-u-48 border-t border-cream-30 pt-u-32">
        <nav aria-label="Footer" className="col-span-2 md:col-span-3">
          <p className="type-label-muted text-cream-70">Explore</p>
          <ul className="mt-u-16 space-y-1">
            {[{ label: 'Home', href: '/' }, ...nav].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="roll-trigger type-label inline-block py-1.5">
                  <TextRoll>{item.label}</TextRoll>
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
              <li key={b} className="type-label border border-cream-30 px-2.5 py-1.5">
                {b}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid-site mt-u-96 items-end">
        <p className="type-label-muted col-span-2 text-cream-70 md:col-span-6">
          © {year} {site.name}. All rights reserved.
        </p>
        <ul className="col-span-2 flex justify-end gap-u-24 md:col-span-6">
          {footer.legal.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="roll-trigger type-label-muted inline-block py-1.5 text-cream-70 hover:text-cream">
                <TextRoll>{l.label}</TextRoll>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
