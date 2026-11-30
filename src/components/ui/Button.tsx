import Link from 'next/link';
import { TextRoll } from './TextRoll';

type Variant = 'solid' | 'text';
/** light = cream button / cream text (for dark sections), dark = ink (for cream sections) */
type Tone = 'light' | 'dark';

type Common = { label: string; variant?: Variant; tone?: Tone; className?: string; arrow?: boolean; ariaLabel?: string };
type AsLink = Common & { href: string; onClick?: () => void; type?: never; disabled?: never };
type AsButton = Common & { href?: undefined; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean };

export function Button(props: AsLink | AsButton) {
  const { label, variant = 'solid', tone = 'light', className = '', arrow = false, ariaLabel } = props;
  const base = 'roll-trigger group inline-flex items-center gap-3 type-button transition-colors duration-300';
  const styles =
    variant === 'solid'
      ? `btn-solid justify-center h-12 px-6 ${tone === 'light' ? 'bg-cream text-ink hover:bg-daylight' : 'bg-ink text-cream hover:bg-ink-hover'}`
      : `btn-text ${tone === 'light' ? 'text-cream' : 'text-ink'}`;
  const content = (
    <>
      <TextRoll>{label}</TextRoll>
      {arrow && (
        <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
          <path d="M1 9 9 1M3 1h6v6" stroke="currentColor" strokeWidth="1.2" fill="none" />
        </svg>
      )}
    </>
  );
  const cls = `${base} ${styles} ${className}`;

  if (props.href !== undefined) {
    const external = /^(tel:|mailto:|https?:)/.test(props.href);
    return external ? (
      <a href={props.href} className={cls} onClick={props.onClick} aria-label={ariaLabel}>
        {content}
      </a>
    ) : (
      <Link href={props.href} className={cls} onClick={props.onClick} aria-label={ariaLabel}>
        {content}
      </Link>
    );
  }
  return (
    <button type={props.type ?? 'button'} className={cls} onClick={props.onClick} disabled={props.disabled} aria-label={ariaLabel}>
      {content}
    </button>
  );
}
