import { Section } from '@/components/layout/Section';
import { Picture } from '@/components/media/Picture';
import { ConstructionLines } from '@/components/motion/ConstructionLines';
import { Parallax } from '@/components/motion/Parallax';
import { RevealImage } from '@/components/motion/RevealImage';
import { ShadowOverlay } from '@/components/motion/ShadowOverlay';
import { Button } from '@/components/ui/Button';
import { InlineLabelParagraph } from '@/components/ui/InlineLabelParagraph';
import { intro } from '@/content/home';

/**
 * Cream + olive shadows. Placement: INLINE-LABEL.
 * Small image top-left (cols 1–3); a large serif statement in cols 6–12 with the label hanging on
 * its first line; two narrow sans paragraphs side by side below it (cols 6–8, 9–11).
 */
export function Intro() {
  return (
    <Section align="inline-label" aria-labelledby="intro-title" className="z-10 pt-section pb-u-64 md:pb-section shadow-[0_-16px_40px_rgba(0,0,0,0.12)]">
      {/* Pass 3: a radial mask clears the shadow behind the statement + paragraphs (cols 6–12);
          the leaves stay dense in the margins and the empty lower-left */}
      <ShadowOverlay
        variant="olive"
        opacity={0.35}
        videoSrc={intro.shadowVideo}
        className="[mask-image:radial-gradient(ellipse_48%_46%_at_72%_42%,transparent_45%,#000_100%)] max-md:[mask-image:linear-gradient(to_bottom,#000,transparent_30%,transparent_100%)]"
      />
      {/* drafting lines: a rule where the section starts, one on the edge the statement hangs
          from (col 6), and a diagonal rising from the bottom-left corner to it, behind the image */}
      <ConstructionLines h={[{ at: '0%' }]} v={[{ d: 5 }]} x={[{ from: 0, to: 5, dir: 'up' }]} />
      <div className="grid-site relative gap-y-u-64">
        <div className="col-span-3 md:col-span-3 md:col-start-1 md:row-span-2">
          <RevealImage className="aspect-[3/4] w-full">
            <Parallax>
              <Picture name={intro.image} alt={intro.alt} sizes="(min-width: 768px) 24vw, 75vw" className="block h-full w-full" imgClassName="h-full w-full object-cover" />
            </Parallax>
          </RevealImage>
        </div>

        <InlineLabelParagraph as="h2" id="intro-title" label={intro.label} className="type-display-md col-span-full md:col-span-7 md:col-start-6" indent={4.8}>
          {intro.statement}
        </InlineLabelParagraph>

        <div data-reveal="stagger" className="col-span-full grid grid-cols-4 gap-x-grid gap-y-u-24 md:col-span-6 md:col-start-6 md:grid-cols-6">
          <p className="type-body col-span-4 sm:col-span-2 md:col-span-3">{intro.paragraphs[0]}</p>
          <div className="col-span-4 sm:col-span-2 md:col-span-3">
            <p className="type-body">{intro.paragraphs[1]}</p>
            <div className="mt-u-32">
              <Button href={intro.link.href} label={intro.link.label} variant="text" tone="dark" arrow />
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
