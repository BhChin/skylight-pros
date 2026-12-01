'use client';
import { useRef } from 'react';
import { gsap, isRendered, prefersReducedMotion } from '@/lib/gsap';
import { useIsoLayoutEffect } from '@/lib/useIsoLayoutEffect';

/**
 * Faint drafting lines behind a section, after Lenval's construction grid: 1px rules on the
 * column edges, edge-to-edge rules, and corner-to-corner diagonals that mark openings the way
 * an architect crosses a window on a plan. Purely decorative (aria-hidden, no pointer events).
 *
 * Positions are grid column EDGES: 0 = the left gutter line, 12 = the right one (4 on phones);
 * an interior edge sits in the middle of the gap. Lines draw in once when the section scrolls
 * into view; reduced motion shows them static.
 *
 * Place it as the first child of a `relative` container whose width is the viewport (the grid
 * maths uses the site gutter and grid gap), and keep the content above it (`relative`).
 */

type Vertical = {
  /** desktop column edge, 0–12 */
  d: number;
  /** phone column edge, 0–4; omit to hide on phones */
  m?: number;
  /** offsets from the container's top / bottom (CSS lengths), default full height */
  top?: string;
  bottom?: string;
};
type Horizontal = {
  /** offset from the container's top, e.g. '0%', '100%', '60%' */
  at: string;
  /** edge to edge (default) or gutter to gutter */
  span?: 'full' | 'grid';
  /** hide on phones */
  desktopOnly?: boolean;
};
type Diagonal = {
  /** desktop column edges bounding the box */
  from: number;
  to: number;
  /** phone column edges; omit to hide on phones */
  mFrom?: number;
  mTo?: number;
  /** 'up' = bottom-left → top-right, 'down' = top-left → bottom-right */
  dir: 'up' | 'down';
  top?: string;
  bottom?: string;
};

type Props = {
  v?: Vertical[];
  h?: Horizontal[];
  x?: Diagonal[];
  /** ink lines on cream (10%), cream lines on dark or over photography */
  tone?: 'ink' | 'cream';
  /** ScrollTrigger start for the draw-in */
  start?: string;
  className?: string;
};

const vars = (o: Record<string, string | number | undefined>) => {
  const s: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(o)) if (v !== undefined) s[k] = v;
  return s as React.CSSProperties;
};

export function ConstructionLines({ v = [], h = [], x = [], tone = 'ink', start = 'top 80%', className = '' }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion() || !isRendered(el)) return;
    const ctx = gsap.context(() => {
      const shown = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s)).filter(isRendered);
      const hs = shown('.cl-h'), vs = shown('.cl-v'), xs = shown('.cl-x');
      if (!hs.length && !vs.length && !xs.length) return;
      // play once, but never `once: true`: a once-trigger that fires while ScrollTrigger is still
      // creating the page's other triggers (e.g. a reload restored mid-page) kills itself
      // mid-refresh and GSAP throws "reading 'end'" from an unrelated trigger
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start, toggleActions: 'play none none none' } });
      // like a drawing being set up: rules first, then the diagonals across the openings
      if (hs.length) tl.fromTo(hs, { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'luxInOut', stagger: 0.12 }, 0);
      if (vs.length) tl.fromTo(vs, { scaleY: 0 }, { scaleY: 1, duration: 1.6, ease: 'luxInOut', stagger: 0.12 }, 0.15);
      if (xs.length) tl.fromTo(xs, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'luxInOut', stagger: 0.15 }, 0.5);
    }, el);
    return () => ctx.revert();
  }, [start]);

  return (
    <div ref={root} aria-hidden="true" className={'cl pointer-events-none absolute inset-0 ' + (tone === 'cream' ? 'cl-cream ' : '') + className}>
      {h.map((l, i) => (
        <i key={'h' + i} className={'cl-h ' + (l.span === 'grid' ? 'cl-h-grid ' : '') + (l.desktopOnly ? 'max-md:hidden' : '')} style={{ top: l.at }} />
      ))}
      {v.map((l, i) => (
        <i key={'v' + i} className={'cl-v ' + (l.m === undefined ? 'max-md:hidden' : '')} style={vars({ '--kd': l.d, '--km': l.m ?? 0, top: l.top, bottom: l.bottom })} />
      ))}
      {x.map((l, i) => (
        <i
          key={'x' + i}
          className={'cl-x ' + (l.mFrom === undefined ? 'max-md:hidden' : '')}
          style={vars({ '--kd': l.from, '--kd2': l.to, '--km': l.mFrom ?? 0, '--km2': l.mTo ?? 0, top: l.top, bottom: l.bottom })}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            {l.dir === 'up' ? <line x1="0" y1="100" x2="100" y2="0" vectorEffect="non-scaling-stroke" /> : <line x1="0" y1="0" x2="100" y2="100" vectorEffect="non-scaling-stroke" />}
          </svg>
        </i>
      ))}
    </div>
  );
}
