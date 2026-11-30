import { Picture } from '@/components/media/Picture';
import { Aperture } from '@/components/motion/Aperture';
import { RevealText } from '@/components/motion/RevealText';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { closingCta, cta, site } from '@/content/site';

/** Full-bleed dusk image revealed through the skylight aperture as it scrolls in. Used on every page. */
export function ClosingCTA() {
  return (
    <section aria-labelledby="closing-title" className="bg-ink text-cream">
      <Aperture
        className="min-h-[100svh]"
        overlay={
          <div className="relative z-10 flex min-h-[100svh] flex-col justify-end bg-gradient-to-t from-shade-60 via-[rgba(0,0,0,0.3)] to-[rgba(0,0,0,0.1)]">
            <div className="grid-site gap-y-u-48 pb-u-96 pt-section">
              <div className="col-span-full md:col-span-7">
                <SectionLabel>{closingCta.label}</SectionLabel>
                <RevealText as="h2" id="closing-title" className="type-display-xl mt-u-24">
                  {closingCta.headline[0]}
                  <br />
                  {closingCta.headline[1]}
                </RevealText>
              </div>
              <div className="col-span-full flex flex-col items-start gap-u-32 md:col-span-4 md:col-start-9 md:self-end">
                <p className="type-body-lg">{closingCta.subline}</p>
                <div className="flex flex-wrap items-center gap-x-u-32 gap-y-u-16">
                  <Button href={cta.quote.href} label={cta.quote.label} tone="light" />
                  <Button href={site.phone.href} label={site.phone.display} variant="text" tone="light" ariaLabel={'Call ' + site.phone.display} />
                </div>
              </div>
            </div>
          </div>
        }
      >
        <Picture name={closingCta.image} alt={closingCta.imageAlt} sizes="100vw" className="block h-full w-full" imgClassName="h-full w-full object-cover" />
      </Aperture>
    </section>
  );
}
