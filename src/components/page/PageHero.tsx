import { LightDrift } from '@/components/motion/LightDrift';
import { RevealText } from '@/components/motion/RevealText';
import { ShadowOverlay } from '@/components/motion/ShadowOverlay';
import { SectionLabel } from '@/components/ui/SectionLabel';

type Props = {
  label: string;
  headline: readonly string[];
  intro?: string;
  /** Pass 2 composition: where the headline sits (consecutive sections must differ) */
  align?: 'left' | 'right' | 'center';
  drift?: boolean;
  overlay?: 'olive' | 'skylight';
  children?: React.ReactNode;
};

/** Shorter cream hero (~60vh) for inner pages. One h1. */
export function PageHero({ label, headline, intro, align = 'left', drift = false, overlay, children }: Props) {
  const lines = headline.map((l, i) => (
    <span key={i}>
      {l}
      {i < headline.length - 1 && <br />}
    </span>
  ));

  let layout: React.ReactNode;
  if (align === 'center') {
    layout = (
      <div className="col-span-full flex flex-col items-center text-center md:col-span-8 md:col-start-3">
        <SectionLabel>{label}</SectionLabel>
        <RevealText as="h1" id="page-title" immediate className="type-display-xl mt-u-24">
          {lines}
        </RevealText>
        {intro && <p data-reveal="fade-up" data-reveal-delay="0.3" className="type-body-lg mt-u-48 max-w-[44ch]">{intro}</p>}
        {children && <div data-reveal="fade-up" data-reveal-delay="0.4" className="flex flex-col items-center">{children}</div>}
      </div>
    );
  } else if (align === 'right') {
    layout = (
      <>
        {(intro || children) && (
          <div className="order-2 col-span-full md:order-1 md:col-span-4 md:col-start-1">
            {intro && <p data-reveal="fade-up" data-reveal-delay="0.3" className="type-body-lg max-w-[40ch]">{intro}</p>}
            {children && <div data-reveal="fade-up" data-reveal-delay="0.4">{children}</div>}
          </div>
        )}
        <div className="order-1 col-span-full md:order-2 md:col-span-7 md:col-start-6 md:text-right">
          <SectionLabel>{label}</SectionLabel>
          <RevealText as="h1" id="page-title" immediate className="type-display-xl mt-u-24">
            {lines}
          </RevealText>
        </div>
      </>
    );
  } else {
    layout = (
      <>
        <div className="col-span-full md:col-span-8">
          <SectionLabel>{label}</SectionLabel>
          <RevealText as="h1" id="page-title" immediate className="type-display-xl mt-u-24">
            {lines}
          </RevealText>
        </div>
        {(intro || children) && (
          <div className="col-span-full md:col-span-4 md:col-start-9">
            {intro && <p data-reveal="fade-up" data-reveal-delay="0.3" className="type-body-lg max-w-[40ch]">{intro}</p>}
            {children && <div data-reveal="fade-up" data-reveal-delay="0.4">{children}</div>}
          </div>
        )}
      </>
    );
  }

  return (
    <section data-hero data-bg="cream" data-align={align} aria-labelledby="page-title" className="relative flex min-h-[60svh] flex-col justify-end overflow-clip bg-cream pb-u-96 pt-40 text-ink">
      {/* Pass 4: feathered bottom edge, so the shadow fades out instead of stopping at a hard line */}
      {overlay && <ShadowOverlay variant={overlay} opacity={0.38} className="[mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" />}
      {drift && <LightDrift from={{ x: '-10%', y: '0%' }} to={{ x: '50%', y: '30%' }} />}
      <div className="grid-site relative items-end gap-y-u-48">{layout}</div>
    </section>
  );
}
