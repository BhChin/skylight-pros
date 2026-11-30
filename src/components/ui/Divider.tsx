export function Divider({ tone = 'dark', className = '' }: { tone?: 'dark' | 'light'; className?: string }) {
  return <hr className={'border-0 border-t ' + (tone === 'dark' ? 'border-ink-10 ' : 'border-cream-30 ') + className} />;
}
