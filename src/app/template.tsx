'use client';
import { useReveals } from '@/lib/useReveals';

/**
 * Re-mounts on every route change (App Router template), so each page gets fresh reveal
 * triggers, and its old ones are killed and reverted on the way out.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  useReveals(() => document.getElementById('main'));
  return <>{children}</>;
}
