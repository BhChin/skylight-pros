import { Section } from '@/components/layout/Section';
import { site, trust } from '@/content/site';

/** Placement: CENTER. A centred, hairline-ruled row of credentials. The years item renders only once confirmed. */
export function TrustStrip({ tone = 'cream' }: { tone?: 'cream' | 'ink' }) {
  // TODO(client): years item hidden until site.yearsInBusiness is confirmed (open question 1)
  const items = trust.strip
    .filter((i) => !('years' in i && i.years) || site.yearsInBusiness)
    .map((i) => ('years' in i && i.years ? `${site.yearsInBusiness}+ Years` : i.label));
  const dark = tone === 'ink';
  const rule = dark ? 'border-cream-30' : 'border-ink-10';
  return (
    <Section align="center" tone={tone} aria-label="Credentials" className="py-u-48">
      <div className="grid-site">
        <ul className={'col-span-full flex flex-wrap justify-center border-y md:col-span-10 md:col-start-2 ' + rule}>
          {items.map((label, i) => (
            <li
              key={label}
              className={
                'type-label flex min-h-[72px] basis-1/2 items-center justify-center px-u-16 py-u-16 text-center md:flex-1 md:basis-auto ' +
                (i > 0 ? 'md:border-l ' + rule + ' ' : '') +
                (i % 2 === 1 ? 'border-l ' + rule + ' ' : '') +
                (i > 1 ? 'border-t md:border-t-0 ' + rule + ' ' : '')
              }
            >
              {label}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
