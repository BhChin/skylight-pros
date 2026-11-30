import { ProjectCard } from '@/components/projects/ProjectCard';
import { RevealText } from '@/components/motion/RevealText';
import { Button } from '@/components/ui/Button';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { projects, projectsSection } from '@/content/projects';

/** Dark. Magazine spread: one wide lead card, then two cards offset vertically. */
export function FeaturedProjects() {
  const [lead, second, third] = projects;
  return (
    <section aria-labelledby="work-title" className="bg-ink py-section text-cream">
      <div className="grid-site items-end gap-y-u-32">
        <div className="col-span-full md:col-span-7">
          <SectionLabel>{projectsSection.label}</SectionLabel>
          <RevealText as="h2" id="work-title" className="type-display-lg mt-u-24">
            {projectsSection.headline.map((l, i) => (
              <span key={i}>
                {l}
                {i < projectsSection.headline.length - 1 && <br />}
              </span>
            ))}
          </RevealText>
        </div>
        <div className="col-span-full md:col-span-3 md:col-start-10 md:justify-self-end">
          <Button href="/projects" label={projectsSection.allLabel} variant="text" tone="light" arrow />
        </div>
      </div>

      <div className="grid-site mt-u-96 gap-y-u-96">
        <div className="col-span-full">
          <ProjectCard project={lead} aspect="aspect-[4/3] md:aspect-[16/8]" sizes="100vw" />
        </div>
        <div className="col-span-full md:col-span-6">
          <ProjectCard project={second} sizes="(min-width: 768px) 50vw, 100vw" />
        </div>
        <div className="col-span-full md:col-span-5 md:col-start-8 md:mt-u-192">
          <ProjectCard project={third} aspect="aspect-[3/4] md:aspect-[4/5]" sizes="(min-width: 768px) 42vw, 100vw" />
        </div>
      </div>
    </section>
  );
}
