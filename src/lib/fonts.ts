// The ONLY file that knows which fonts the site uses.
// To switch to licensed Financier Display / Helvetica Now later, replace these two
// declarations with `next/font/local` and keep the same `variable` names.
import { Inter_Tight, Newsreader } from 'next/font/google';

export const fontDisplay = Newsreader({
  subsets: ['latin'],
  // variable font (wght + opsz) so the display optical size axis can be used
  style: ['normal', 'italic'],
  // display optical size, closest to Financier Display's sharp high-contrast cut
  axes: ['opsz'],
  variable: '--font-display',
  display: 'swap',
  // Next 14 has no capsize metrics for Newsreader, so the size-adjusted fallback is
  // declared by hand in globals.css ("Newsreader Fallback", computed from the font file).
  adjustFontFallback: false,
  fallback: ['Newsreader Fallback', 'Times New Roman', 'serif'],
});

export const fontSans = Inter_Tight({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-sans',
  display: 'swap',
  adjustFontFallback: true,
  fallback: ['Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
});

export const fontVariables = `${fontDisplay.variable} ${fontSans.variable}`;
