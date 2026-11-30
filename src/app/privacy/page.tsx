import type { Metadata } from 'next';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { pageMetadata } from '@/lib/seo';

// TODO(replace): placeholder legal page — needs the client's real policy text before launch
export const metadata: Metadata = { ...pageMetadata({ title: 'Privacy Policy', description: 'Privacy Policy for Skylight Pros.', path: '/privacy' }), robots: { index: false } };

export default function Page() {
  return (
    <main id="main" data-bg="cream" className="relative grid-site min-h-[70vh] bg-cream pb-section pt-40 text-ink">
      <div data-hero className="col-span-full md:col-span-8 md:col-start-3">
        <SectionLabel>LEGAL</SectionLabel>
        <h1 data-reveal="lines" className="type-display-lg mt-u-24">Privacy Policy</h1>
        <p data-reveal="fade-up" data-reveal-delay="0.3" className="type-body-lg mt-u-64 max-w-copy">
          Placeholder. The full Privacy Policy text will be published here before launch. Questions in the meantime? Call (619) 339-9850.
        </p>
      </div>
    </main>
  );
}
