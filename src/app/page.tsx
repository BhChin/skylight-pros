import type { Metadata } from 'next';
import { ClosingCTA } from '@/components/home/ClosingCTA';
import { FeaturedProjects } from '@/components/home/FeaturedProjects';
import { Hero } from '@/components/home/Hero';
import { Intro } from '@/components/home/Intro';
import { Process } from '@/components/home/Process';
import { SunSection } from '@/components/home/SunSection';
import { Testimonials } from '@/components/home/Testimonials';
import { TrustStrip } from '@/components/home/TrustStrip';
import { PreloadImage } from '@/components/media/PreloadImage';
import { JsonLd } from '@/components/seo/JsonLd';
import { hero } from '@/content/home';
import { localBusinessJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = {
  ...pageMetadata({
    description:
      'Custom skylight design, installation, replacement and repair across San Diego County. Family-run, certified VELUX specialist, with every step done by our own team.',
    path: '/',
  }),
  title: { absolute: 'Skylight Installation, Replacement & Repair | Skylight Pros San Diego' },
};

export default function HomePage() {
  return (
    <>
      <PreloadImage name={hero.posterImage} mobileName={hero.posterPortrait} />
      <JsonLd data={localBusinessJsonLd()} />
      <main id="main">
        <Hero />
        <Intro />
        <TrustStrip />
        <FeaturedProjects />
        <SunSection />
        <Process />
        <Testimonials />
        <ClosingCTA />
      </main>
    </>
  );
}
