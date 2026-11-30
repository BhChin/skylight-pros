import type { Metadata } from 'next';
import { ClosingCTA } from '@/components/home/ClosingCTA';
import { Picture } from '@/components/media/Picture';
import { PreloadImage } from '@/components/media/PreloadImage';
import { Parallax } from '@/components/motion/Parallax';
import { RevealImage } from '@/components/motion/RevealImage';
import { RevealText } from '@/components/motion/RevealText';
import { ShadowOverlay } from '@/components/motion/ShadowOverlay';
import { PageHero } from '@/components/page/PageHero';
import { Button } from '@/components/ui/Button';
import { TextRoll } from '@/components/ui/TextRoll';
import { services, servicesPage } from '@/content/services';
import { cta, site } from '@/content/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Skylight Services',
  description:
    'Skylight installation, replacement, repair, custom new-cut openings, VELUX sun tunnels, shades and controls across San Diego County, all handled by our own in-house team.',
  path: '/services',
});

export default function ServicesPage() {
  return (
    <main id="main">
      <PreloadImage name={services[0].image} sizes="(min-width: 768px) 42vw, 100vw" />
      <PageHero label={servicesPage.label} headline={servicesPage.headline} intro={servicesPage.intro} align="left" overlay="olive">
        <div className="mt-u-32 flex flex-wrap items-center gap-x-u-32 gap-y-u-16">
          <Button href={cta.quote.href} label={cta.quote.label} tone="dark" arrow />
          <Button href={site.phone.href} label={'Call ' + site.phone.display} variant="text" tone="dark" />
        </div>
      </PageHero>

      <section aria-label="Our services" data-bg="cream" className="relative bg-cream pb-section text-ink">
        <ol>
          {services.map((s, i) => {
            const flip = i % 2 === 1;
            return (
              <li key={s.slug} id={s.slug} data-align={flip ? 'left' : 'right'} className="grid-site scroll-mt-24 gap-y-u-48 border-t border-ink-10 py-u-96 first:border-t-0 md:first:border-t">
                <div className={'col-span-full md:col-span-5 ' + (flip ? 'md:order-2 md:col-start-8' : '')}>
                  <RevealImage className="aspect-[4/5] w-full" clip={i !== 0}>
                    <Parallax>
                      <Picture name={s.image} alt={s.alt} priority={i === 0} sizes="(min-width: 768px) 42vw, 100vw" className="block h-full w-full" imgClassName="h-full w-full object-cover" />
                    </Parallax>
                  </RevealImage>
                </div>
                <div className={'col-span-full flex flex-col md:col-span-5 md:self-center ' + (flip ? 'md:order-1 md:col-start-2' : 'md:col-start-8')}>
                  <p data-reveal="fade-up" className="type-label tabular-nums text-ink-60">{s.n} / 0{services.length}</p>
                  <RevealText as="h2" className="type-display-lg mt-u-24">
                    {s.title}
                  </RevealText>
                  <p data-reveal="fade-up" className="type-body-lg mt-u-48 max-w-[42ch]">{s.text}</p>
                  <ul data-reveal="stagger" className="mt-u-32 border-t border-ink-10">
                    {s.bullets.map((b) => (
                      <li key={b} className="type-body flex gap-u-16 border-b border-ink-10 py-3">
                        <span aria-hidden="true" className="mt-[0.55em] h-px w-3 shrink-0 bg-ink" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div data-reveal="fade-up" className="mt-u-32">
                    <Button href={cta.quote.href} label={'Ask about ' + s.title.toLowerCase().replace('velux ', 'VELUX ')} variant="text" tone="dark" arrow />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Pass 2: repair band CENTRED (the block before it is text-left, the CTA after it is right-half) */}
      <section data-align="center" data-bg="ink" aria-labelledby="repair-title" className="bg-ink-glow-c relative overflow-clip py-section text-cream">
        <ShadowOverlay variant="skylight" tone="dark" opacity={0.07} />
        <div className="grid-site relative">
          <div className="col-span-full flex flex-col items-center text-center md:col-span-8 md:col-start-3">
            <p data-reveal="fade-up" className="type-label">{servicesPage.repair.label}</p>
            <RevealText as="h2" id="repair-title" className="type-display-lg mt-u-24">
              {servicesPage.repair.headline}
            </RevealText>
            <p data-reveal="fade-up" className="type-body-lg mt-u-48 max-w-[40ch] text-cream-70">{servicesPage.repair.text}</p>
            <a data-reveal="fade-up" href={site.phone.href} className="roll-trigger mt-u-64 block font-display text-[clamp(44px,7vw,112px)] leading-none tracking-[-0.032em] tabular-nums" aria-label={'Call ' + site.phone.display}>
              <TextRoll>{site.phone.display}</TextRoll>
            </a>
          </div>
        </div>
      </section>

      <ClosingCTA />
    </main>
  );
}
