/** Small section label. Pass 4: fades up 16px on scroll (global reveal system) unless `reveal={false}`. */
export function SectionLabel({ children, muted = false, className = '', reveal = true }: { children: React.ReactNode; muted?: boolean; className?: string; reveal?: boolean }) {
  return (
    <p data-reveal={reveal ? 'fade-up' : undefined} className={(muted ? 'type-label-muted ' : 'type-label ') + className}>
      {children}
    </p>
  );
}
