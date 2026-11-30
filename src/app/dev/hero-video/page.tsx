import { notFound } from 'next/navigation';
import { Hero } from '@/components/home/Hero';

// Dev-only QA route: proves the Hero renders <video> when `videoSrc` is passed.
// 404s in production builds.
export const metadata = { robots: { index: false } };

export default function HeroVideoTest() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return (
    <main id="main">
      <Hero videoSrc="/dev-sample.mp4" />
    </main>
  );
}
