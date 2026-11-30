import { Picture } from '@/components/media/Picture';
import { LightDrift } from '@/components/motion/LightDrift';
import { Parallax } from '@/components/motion/Parallax';
import { RevealImage } from '@/components/motion/RevealImage';
import { RevealText } from '@/components/motion/RevealText';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { intro } from '@/content/home';

/** Cream. Asymmetric: headline left (cols 1–6), tall image right (cols 8–12) with the copy under it. */
export function Intro() {
  return (
    <section aria-labelledby="intro-title" className="relative overflow-clip bg-cream py-section text-ink">
      <LightDrift from={{ x: '-20%', y: '-10%' }} to={{ x: '55%', y: '40%' }} />
      <div className="grid-site relative gap-y-u-64">
        <div className="col-span-full md:sticky md:top-32 md:col-span-6 md:self-start">
          <SectionLabel>{intro.label}</SectionLabel>
          <RevealText as="h2" id="intro-title" className="type-display-lg mt-u-24">
            {intro.headline.map((l, i) => (
              <span key={i}>
                {l}
                {i < intro.headline.length - 1 && <br />}
              </span>
            ))}
          </RevealText>
        </div>
        <div className="col-span-full md:col-span-5 md:col-start-8 md:mt-u-192">
          <RevealImage className="aspect-[3/4] w-full">
            <Parallax>
              <Picture name={intro.image} alt={intro.alt} sizes="(min-width: 768px) 40vw, 100vw" className="block h-full w-full" imgClassName="h-full w-full object-cover" />
            </Parallax>
          </RevealImage>
          <div className="mt-u-48 grid grid-cols-5 gap-x-grid">
            <p className="type-body-lg col-span-5 md:col-span-4">{intro.text}</p>
            <div className="col-span-5 mt-u-48">
              <Button href={intro.link.href} label={intro.link.label} variant="text" tone="dark" arrow />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
