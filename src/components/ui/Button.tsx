'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { useMagnetic } from '@/lib/useMagnetic';

/**
 * Pass 4 button system (see globals.css → "Pass 4 button system").
 * - primary: square 1px outline (cream 45% on dark / ink 35% on cream), fill wipes up on hover,
 *   label crossfades, arrow nudges 4px; magnetic pull (≤6px) on fine pointers only.
 * - text: tracked caps with a 30% hairline; a full line draws over it on hover.
 * `solid` is kept as an alias of `primary` so older call sites keep working.
 */
type Variant = 'primary' | 'solid' | 'text';
/** light = cream (for dark sections), dark = ink (for cream sections) */
type Tone = 'light' | 'dark';

type Common = {
  label: string;
  variant?: Variant;
  tone?: Tone;
  size?: 'md' | 'nav';
  className?: string;
  arrow?: boolean;
  ariaLabel?: string;
};
type AsLink = Common & { href: string; onClick?: () => void; type?: never; disabled?: never };
type AsButton = Common & { href?: undefined; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean };

export function Arrow() {
  return (
    <svg aria-hidden="true" width="13" height="9" viewBox="0 0 13 9" className="btn-arrow" fill="none" stroke="currentColor" strokeWidth="1">
      <path d="M0 4.5h12M8 .5l4 4-4 4" />
    </svg>
  );
}

export function Button(props: AsLink | AsButton) {
  const { label, variant = 'primary', tone = 'light', size = 'md', className = '', arrow = false, ariaLabel } = props;
  const primary = variant !== 'text';
  const ref = useRef<HTMLElement>(null);
  useMagnetic(ref, primary);

  const cls = primary
    ? `btn type-button ${tone === 'dark' ? 'btn--dark' : ''} ${size === 'nav' ? 'btn--nav' : ''} ${className}`
    : `link-line type-button ${tone === 'dark' ? 'text-ink' : 'text-cream'} ${className}`;
  const content = (
    <>
      <span>{label}</span>
      {arrow && <Arrow />}
    </>
  );

  if (props.href !== undefined) {
    const external = /^(tel:|mailto:|https?:)/.test(props.href);
    return external ? (
      <a ref={ref as React.Ref<HTMLAnchorElement>} href={props.href} className={cls} onClick={props.onClick} aria-label={ariaLabel}>
        {content}
      </a>
    ) : (
      <Link ref={ref as React.Ref<HTMLAnchorElement>} href={props.href} className={cls} onClick={props.onClick} aria-label={ariaLabel}>
        {content}
      </Link>
    );
  }
  return (
    <button ref={ref as React.Ref<HTMLButtonElement>} type={props.type ?? 'button'} className={cls} onClick={props.onClick} disabled={props.disabled} aria-label={ariaLabel}>
      {content}
    </button>
  );
}
