import type { Metadata } from 'next';
import { ClosingCTA } from '@/components/home/ClosingCTA';
import { Testimonials } from '@/components/home/Testimonials';
import { TrustStrip } from '@/components/home/TrustStrip';
import { Picture } from '@/components/media/Picture';
import { PreloadImage } from '@/components/media/PreloadImage';
import { LightDrift } from '@/components/motion/LightDrift';
import { Parallax } from '@/components/motion/Parallax';
import { RevealImage } from '@/components/motion/RevealImage';
import { RevealText } from '@/components/motion/RevealText';
import { PageHero } from '@/components/page/PageHero';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { SplitHeadline } from '@/components/ui/SplitHeadline';
import { aboutPage } from '@/content/about';
import { testimonials } from '@/content/testimonials';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'About Us',
  description: 'Skylight Pros is a family-run skylight company and certified VELUX specialist serving San Diego County, with one in-house team from consultation to finish.',
  path: '/about',
});

// "No leaks" review (Michael R.) best supports the values on this page
const featured = testimonials.filter((t) => t.name === 'Michael R.');

export default function AboutPage() {
  const { story, values } = aboutPage;
  return (
    <main id="main">
      <PreloadImage name={story.image} sizes="(min-width: 768px) 42vw, 100vw" />
      <PageHero label={aboutPage.label} headline={aboutPage.headline} intro={aboutPage.intro} align="center" overlay="olive" />

      <section data-align="right" data-bg="cream" aria-labelledby="story-title" className="relative overflow-clip bg-cream pb-section text-ink">
        <LightDrift from={{ x: '40%', y: '-10%' }} to={{ x: '-15%', y: '50%' }} />
        <div className="grid-site relative gap-y-u-64">
          <div className="col-span-full md:col-span-5">
            <RevealImage className="aspect-[3/4] w-full" clip={false}>
              <Parallax>
                <Picture name={story.image} alt={story.alt} priority sizes="(min-width: 768px) 42vw, 100vw" className="block h-full w-full" imgClassName="h-full w-full object-cover" />
              </Parallax>
            </RevealImage>
          </div>
          <div className="col-span-full md:col-span-5 md:col-start-8 md:self-center">
            <SectionLabel>{story.label}</SectionLabel>
            <RevealText as="h2" id="story-title" className="type-display-lg mt-u-24">
              {story.headline[0]}
              <br />
              {story.headline[1]}
            </RevealText>
            <div data-reveal="stagger" className="mt-u-48 space-y-u-24">
              {story.paragraphs.map((t) => (
                <p key={t} className="type-body-lg max-w-[46ch]">
                  {t}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <TrustStrip />

      <section data-align="split" data-bg="ink" aria-labelledby="values-title" className="bg-ink-glow relative overflow-clip py-section text-cream">
        <div className="grid-site gap-y-u-64">
          <div className="col-span-full">
            <SectionLabel>{values.label}</SectionLabel>
            <SplitHeadline
              id="values-title"
              className="type-display-lg mt-u-24"
              lines={[
                { text: values.headline[0], colStart: 1 },
                { text: values.headline[1], colStart: 6, indent: 0.8 },
              ]}
            />
          </div>
          <ol data-reveal="stagger" className="col-span-full grid gap-y-u-48 md:grid-cols-3 md:gap-x-grid">
            {values.items.map((v) => (
              <li key={v.n} className="border-t border-cream-30 pt-u-24">
                <p className="type-label tabular-nums text-cream-70">{v.n}</p>
                <h3 className="type-display-md mt-u-48">{v.title}</h3>
                <p className="type-body-lg mt-u-24 max-w-[34ch] text-cream-70">{v.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Testimonials items={featured} label="IN THEIR WORDS" />
      <ClosingCTA />
    </main>
  );
}
