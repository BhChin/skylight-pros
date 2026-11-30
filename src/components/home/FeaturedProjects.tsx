import { Section } from '@/components/layout/Section';
import { ProjectPanel } from '@/components/projects/ProjectPanel';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { SplitHeadline } from '@/components/ui/SplitHeadline';
import { projects, projectsSection } from '@/content/projects';

/**
 * Dark. Placement: SPLIT. "Rooms" (cols 1–4) / "Transformed" (col 7) / "by Light" (col 8, indented).
 * Projects are full-bleed image panels with the title small on the image: bottom-left, then a
 * two-up row with bottom-left and bottom-right.
 */
export function FeaturedProjects() {
  const [lead, second, third] = projects;
  return (
    <Section align="split" tone="ink" glow="tr" aria-labelledby="work-title" className="pt-section">
      <div className="grid-site">
        <SectionLabel className="col-span-full">{projectsSection.label}</SectionLabel>
      </div>
      <div className="px-gutter">
        <SplitHeadline
          id="work-title"
          className="type-display-xl mt-u-24"
          lines={[
            { text: 'Rooms', colStart: 1 },
            { text: 'Transformed', colStart: 7 },
            { text: 'by Light', colStart: 8, indent: 1.2 },
          ]}
        />
      </div>
      <div className="grid-site mt-u-48">
        <div data-reveal="fade-up" className="col-span-full md:col-span-4 md:col-start-1">
          <Button href="/projects" label={projectsSection.allLabel} variant="text" tone="light" arrow />
        </div>
      </div>

      {/* Pass 3: grid-gap gutters between cards, and the right card of the pair drops ~120px
          (editorial spread) so the two never read as one image */}
      <div className="mt-u-96 flex flex-col gap-grid">
        <ProjectPanel project={lead} titleAt="bottom-left" aspect="aspect-[4/5] md:aspect-[16/8]" sizes="100vw" />
        <div className="grid grid-cols-1 items-start gap-grid md:grid-cols-2">
          <ProjectPanel project={second} titleAt="bottom-left" aspect="aspect-[4/5]" sizes="(min-width: 768px) 50vw, 100vw" />
          <div className="md:mt-[120px]">
            <ProjectPanel project={third} titleAt="bottom-right" aspect="aspect-[4/5]" sizes="(min-width: 768px) 50vw, 100vw" />
          </div>
        </div>
      </div>
    </Section>
  );
}
