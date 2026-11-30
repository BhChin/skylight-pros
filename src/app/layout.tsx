import type { Metadata, Viewport } from 'next';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { StickyCallBar } from '@/components/layout/StickyCallBar';
import { UIProvider } from '@/components/layout/UIContext';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { ScrollReset } from '@/components/motion/ScrollReset';
import { Preloader } from '@/components/preloader/Preloader';
import { PreloaderProvider } from '@/components/preloader/PreloaderContext';
import { SESSION_KEY } from '@/lib/preloader-key';
import { site } from '@/content/site';
import { fontVariables } from '@/lib/fonts';
import { siteUrl } from '@/lib/seo';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Skylight Installation, Replacement & Repair | Skylight Pros San Diego',
    template: '%s | Skylight Pros San Diego',
  },
  description:
    'Family-run skylight company serving San Diego County. Custom skylight design, installation, replacement and repair by our own in-house team.',
  applicationName: site.name,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: '#211A19', width: 'device-width', initialScale: 1 };

// Runs before first paint: a session that already saw the preloader never paints it again.
// The preloader only plays when a session starts on Home; landing on an inner page skips it (and marks the session).
const preloaderSkipScript = `try{if(location.pathname!=='/'){sessionStorage.setItem('${SESSION_KEY}','1')}if(sessionStorage.getItem('${SESSION_KEY}'))document.documentElement.classList.add('sp-skip-preloader')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preloaderSkipScript }} />
        <noscript>
          <style>{'.preloader{display:none!important}'}</style>
        </noscript>
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <PreloaderProvider>
          <SmoothScroll>
            <UIProvider>
              <ScrollReset />
              <Header />
              {children}
              <Footer />
              <StickyCallBar />
              <Preloader />
              <div className="grain" aria-hidden="true" />
            </UIProvider>
          </SmoothScroll>
        </PreloaderProvider>
      </body>
    </html>
  );
}
