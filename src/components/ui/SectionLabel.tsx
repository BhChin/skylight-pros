export function SectionLabel({ children, muted = false, className = '' }: { children: React.ReactNode; muted?: boolean; className?: string }) {
  return <p className={(muted ? 'type-label-muted ' : 'type-label ') + className}>{children}</p>;
}
