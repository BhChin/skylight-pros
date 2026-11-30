import { LightDrift } from '@/components/motion/LightDrift';
import { RevealText } from '@/components/motion/RevealText';
import { SectionLabel } from '@/components/ui/SectionLabel';

/** Shorter cream hero (~60vh) for inner pages. One h1. */
export function PageHero({ label, headline, intro, drift = false, children }: { label: string; headline: readonly string[]; intro?: string; drift?: boolean; children?: React.ReactNode }) {
  return (
    <section data-hero aria-labelledby="page-title" className="relative flex min-h-[60svh] flex-col justify-end overflow-clip bg-cream pb-u-96 pt-40 text-ink">
      {drift && <LightDrift from={{ x: '-10%', y: '0%' }} to={{ x: '50%', y: '30%' }} />}
      <div className="grid-site relative items-end gap-y-u-48">
        <div className="col-span-full md:col-span-8">
          <SectionLabel>{label}</SectionLabel>
          <RevealText as="h1" id="page-title" immediate className="type-display-xl mt-u-24">
            {headline.map((l, i) => (
              <span key={i}>
                {l}
                {i < headline.length - 1 && <br />}
              </span>
            ))}
          </RevealText>
        </div>
        {(intro || children) && (
          <div className="col-span-full md:col-span-4 md:col-start-9">
            {intro && <p className="type-body-lg max-w-[40ch]">{intro}</p>}
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
