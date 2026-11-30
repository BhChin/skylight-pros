import { site, trust } from '@/content/site';

/** Thin row of credentials separated by ink-10 hairlines. The years item renders only once confirmed. */
export function TrustStrip({ tone = 'cream' }: { tone?: 'cream' | 'ink' }) {
  // TODO(client): years item hidden until site.yearsInBusiness is confirmed (open question 1)
  const items = trust.strip
    .filter((i) => !('years' in i && i.years) || site.yearsInBusiness)
    .map((i) => ('years' in i && i.years ? `${site.yearsInBusiness}+ Years` : i.label));
  const dark = tone === 'ink';
  return (
    <section aria-label="Credentials" className={dark ? 'bg-ink text-cream' : 'bg-cream text-ink'}>
      <ul className={'mx-gutter flex flex-wrap border-y md:flex-nowrap ' + (dark ? 'border-cream-30' : 'border-ink-10')}>
        {items.map((label, i) => (
          <li
            key={label}
            className={
              'type-label flex min-h-[72px] basis-1/2 items-center justify-center px-u-16 py-u-16 text-center md:flex-1 md:basis-auto ' +
              (i > 0 ? (dark ? 'md:border-l md:border-cream-30 ' : 'md:border-l md:border-ink-10 ') : '') +
              (i % 2 === 1 ? (dark ? 'border-l border-cream-30 md:border-l ' : 'border-l border-ink-10 md:border-l ') : '') +
              (i > 1 ? (dark ? 'border-t border-cream-30 md:border-t-0 ' : 'border-t border-ink-10 md:border-t-0 ') : '')
            }
          >
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
