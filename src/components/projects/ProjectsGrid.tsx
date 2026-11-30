'use client';
import { useRef, useState } from 'react';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { projects, projectsPage } from '@/content/projects';
import { Flip, gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

type Filter = (typeof projectsPage.filters)[number]['id'];

// Editorial asymmetric placement, by visible position
const slots = [
  'md:col-span-7',
  'md:col-span-4 md:col-start-9 md:mt-u-192',
  'md:col-span-6 md:col-start-4',
  'md:col-span-5',
  'md:col-span-6 md:col-start-7 md:mt-u-128',
];
const aspects = ['aspect-[4/3]', 'aspect-[3/4]', 'aspect-[4/3]', 'aspect-[4/3]', 'aspect-[3/4]'];

/** Filter row (All / Residential / Commercial) that animates layout changes with GSAP Flip. */
export function ProjectsGrid() {
  const [filter, setFilter] = useState<Filter>('all');
  const grid = useRef<HTMLUListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  const choose = (f: Filter) => {
    if (f === filter) return;
    if (grid.current && !prefersReducedMotion()) flipState.current = Flip.getState(grid.current.querySelectorAll('[data-flip]'));
    setFilter(f);
  };

  useIsoLayoutEffect(() => {
    const state = flipState.current;
    if (!state || !grid.current) return;
    flipState.current = null;
    const tl = Flip.from(state, {
      targets: grid.current.querySelectorAll('[data-flip]'),
      duration: 0.9,
      ease: 'luxInOut',
      absolute: true,
      scale: false,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.1, delay: 0.3, ease: 'power4.out' }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, duration: 0.3, ease: 'none' }),
      onComplete: () => ScrollTrigger.refresh(),
    });
    return () => {
      tl.kill();
    };
  }, [filter]);

  const visible = projects.filter((p) => filter === 'all' || p.type === filter);

  return (
    <section data-align="split" data-bg="cream" aria-label="Projects" className="relative bg-cream pb-section text-ink">
      <div className="grid-site">
        <div data-reveal="fade-up" className="col-span-full flex flex-wrap items-center gap-x-u-32 gap-y-u-16 border-y border-ink-10 py-u-16" role="group" aria-label="Filter projects">
          <span className="type-label-muted text-ink-60">Filter</span>
          {projectsPage.filters.map((f) => {
            const count = f.id === 'all' ? projects.length : projects.filter((p) => p.type === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => choose(f.id)}
                className={'type-button relative py-2 transition-colors duration-300 ' + (filter === f.id ? 'text-ink after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:bg-ink' : 'text-ink-60 hover:text-ink')}
              >
                {f.label} <span className="tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>
      </div>
      <ul ref={grid} className="grid-site mt-u-96 gap-y-u-96" aria-live="polite">
        {projects.map((p) => {
          const pos = visible.indexOf(p);
          const hidden = pos === -1;
          return (
            <li key={p.slug} data-flip data-flip-id={p.slug} className={hidden ? 'hidden' : 'col-span-full ' + slots[pos % slots.length]}>
              <ProjectCard project={p} tone="dark" aspect={aspects[pos % aspects.length] || 'aspect-[4/3]'} headingLevel="h2" priority={pos === 0} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
