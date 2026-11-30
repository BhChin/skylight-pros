import type { Metadata, Viewport } from 'next';
import { fontVariables } from '@/lib/fonts';
import { siteUrl } from '@/lib/seo';
import { site } from '@/content/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Skylight Installation, Replacement & Repair | Skylight Pros San Diego', template: '%s | Skylight Pros San Diego' },
  description: 'Family-run skylight company serving San Diego County. Custom skylight design, installation, replacement and repair by our own in-house team.',
  applicationName: site.name,
};

export const viewport: Viewport = { themeColor: '#211A19', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
