import type { Metadata } from 'next';
import { ClosingCTA } from '@/components/home/ClosingCTA';
import { PreloadImage } from '@/components/media/PreloadImage';
import { PageHero } from '@/components/page/PageHero';
import { ProjectsGrid } from '@/components/projects/ProjectsGrid';
import { projects, projectsPage } from '@/content/projects';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Skylight Projects',
  description: 'Residential and commercial skylight projects across San Diego County: kitchens, vaulted living rooms and retail spaces brought into daylight.',
  path: '/projects',
});

export default function ProjectsPage() {
  return (
    <main id="main">
      <PreloadImage name={projects[0].image} sizes="(min-width: 768px) 50vw, 100vw" />
      <PageHero label={projectsPage.label} headline={projectsPage.headline} intro={projectsPage.intro} align="right" overlay="skylight" />
      <ProjectsGrid />
      <ClosingCTA />
    </main>
  );
}
