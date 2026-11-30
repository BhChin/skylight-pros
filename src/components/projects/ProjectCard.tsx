import Link from 'next/link';
import { Picture } from '@/components/media/Picture';
import { Parallax } from '@/components/motion/Parallax';
import { RevealImage } from '@/components/motion/RevealImage';
import type { Project } from '@/content/projects';
import { projectsSection } from '@/content/projects';

type Props = {
  project: Project;
  aspect?: string;
  sizes?: string;
  tone?: 'light' | 'dark';
  headingLevel?: 'h2' | 'h3';
  /** above-the-fold card: load eagerly with high priority (LCP) */
  priority?: boolean;
};

/** Large-format card: image, serif name, location label and a "View project" roll link. Whole card is one link. */
export function ProjectCard({ project, aspect = 'aspect-[4/3]', sizes = '(min-width: 768px) 50vw, 100vw', tone = 'light', headingLevel: H = 'h3', priority = false }: Props) {
  return (
    <article className="group">
      <Link href={'/projects/' + project.slug} className="block">
        {/* Pass 4: inner parallax, 1.05 hover scale (1.2s lux), desktop VIEW cursor */}
        <div data-cursor="view">
          <RevealImage className={aspect + ' w-full'} clip={!priority}>
            <Parallax>
              <Picture
                name={project.image}
                alt={project.imageAlt}
                sizes={sizes}
                priority={priority}
                className="block h-full w-full"
                imgClassName="h-full w-full object-cover transition-transform duration-[1.2s] ease-lux group-hover:scale-105"
              />
            </Parallax>
          </RevealImage>
        </div>
        <div data-reveal="fade-up" className="mt-u-16 flex items-start justify-between gap-u-16">
          <div>
            <p className={'type-label ' + (tone === 'light' ? 'text-cream-70' : 'text-ink-60')}>{project.location}</p>
            <H className="type-display-md mt-2">{project.name}</H>
          </div>
          <span className={'link-line type-button mt-1 shrink-0 ' + (tone === 'light' ? 'text-cream' : 'text-ink')}>{projectsSection.cardLink}</span>
        </div>
      </Link>
    </article>
  );
}
