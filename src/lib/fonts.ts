// The ONLY file that knows which fonts the site uses.
// To switch to licensed Financier Display / Helvetica Now later, replace these two
// declarations with `next/font/local` and keep the same `variable` names.
import { Inter_Tight, Newsreader } from 'next/font/google';

export const fontDisplay = Newsreader({
  subsets: ['latin'],
  // variable font (wght + opsz) so the display optical size axis can be used
  style: ['normal'],
  // display optical size, closest to Financier Display's sharp high-contrast cut
  axes: ['opsz'],
  variable: '--font-display',
  display: 'swap',
  // not preloaded: the 129 KB variable file would compete with the LCP image on slow mobile.
  // It still loads as soon as the CSS is parsed; the size-adjusted fallback prevents layout shift.
  preload: false,
  // Next 14 has no capsize metrics for Newsreader, so the size-adjusted fallback is
  // declared by hand in globals.css ("Newsreader Fallback", computed from the font file).
  adjustFontFallback: false,
  fallback: ['Newsreader Fallback', 'Times New Roman', 'serif'],
});

export const fontSans = Inter_Tight({
  subsets: ['latin'],
  // 600: the preloader's corner labels (only downloaded when that text renders)
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
  // not preloaded either (Pass 2): keeps the LCP image first in line on slow mobile; Next's
  // size-adjusted Arial fallback means the swap doesn't shift layout
  preload: false,
  adjustFontFallback: true,
  fallback: ['Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
});

export const fontVariables = `${fontDisplay.variable} ${fontSans.variable}`;
