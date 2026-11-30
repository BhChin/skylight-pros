// Duplicated label in an overflow-hidden wrapper; on hover of the closest `.roll-trigger`
// the first copy rolls up and out while the second rolls in, character by character.
// Pure CSS (see globals.css → .roll). Reduced motion swaps the roll for a colour change.
export function TextRoll({ children, className = '' }: { children: string; className?: string }) {
  const chars = Array.from(children);
  const row = (second: boolean) => (
    <span className={second ? 'roll-row roll-row--2' : 'roll-row'} aria-hidden="true">
      {chars.map((c, i) => (
        <span key={i} style={{ ['--i' as string]: i }}>
          {c === ' ' ? ' ' : c}
        </span>
      ))}
    </span>
  );
  return (
    <span className={`roll ${className}`}>
      <span className="sr-only">{children}</span>
      {row(false)}
      {row(true)}
    </span>
  );
}
