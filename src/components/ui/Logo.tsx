import { site } from '@/content/site';

/**
 * Placeholder wordmark until the real logo exists (TODO(replace): swap for the logo SVG here,
 * and nowhere else). "SKYLIGHT PROS" in the display serif, tracked 0.18em, with an optional
 * tiny "SAN DIEGO" in the sans centred beneath it.
 */
export function Logo({ sub = true, className = '' }: { sub?: boolean; className?: string }) {
  return (
    <span className={'inline-flex flex-col items-center leading-none ' + className}>
      <span className="logo-word">{site.wordmark}</span>
      {sub && <span className="logo-sub">San Diego</span>}
    </span>
  );
}
