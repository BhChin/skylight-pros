import type { ElementType } from 'react';

export type Placement = 'left' | 'center' | 'center-right' | 'right' | 'split' | 'inline-label' | 'right-half' | 'bottom-left';

type Props = {
  /** where this section's text sits; consecutive sections must differ (see BUILD_LOG → Pass 2) */
  align: Placement;
  tone?: 'cream' | 'ink';
  /** which corner the dark glow sits in */
  glow?: 'tr' | 'bl' | 'c';
  as?: ElementType;
  className?: string;
  children: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, 'className' | 'children'>;

const GLOW = { tr: 'bg-ink-glow', bl: 'bg-ink-glow-bl', c: 'bg-ink-glow-c' } as const;

/**
 * Section wrapper for the composition system. `align` is recorded as data-align so placements can
 * be audited (scripts/qa-pass2.mjs checks no two consecutive sections share one). Cream/ink tone,
 * subtle corner glow on ink, `overflow: clip` so overlays can bleed without breaking sticky children.
 */
export function Section({ align, tone = 'cream', glow = 'tr', as: Tag = 'section', className = '', children, ...rest }: Props) {
  const toneCls = tone === 'ink' ? GLOW[glow] + ' text-cream' : 'bg-cream text-ink';
  return (
    <Tag data-align={align} data-bg={tone} className={'relative overflow-clip ' + toneCls + ' ' + className} {...rest}>
      {children}
    </Tag>
  );
}
