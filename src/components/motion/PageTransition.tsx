'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { motion } from '@/lib/motion';
import { isTransitioning, setTransitioning } from '@/lib/pageReady';
import { useLenis } from './SmoothScroll';

/**
 * Route transitions. Internal link clicks are intercepted (capture phase, before Next's <Link>,
 * which skips navigation when the event is already defaultPrevented):
 *   1. an ink panel wipes up from the bottom to cover the screen (0.7s, "lux")
 *   2. scroll jumps to the top and the route changes underneath
 *   3. once the new pathname has rendered: ScrollTrigger.refresh(), the panel wipes off the top
 *      (0.7s) and the incoming page's entrance reveals start (see lib/pageReady).
 * Modified clicks, new tabs, downloads, external and same-page links are left alone.
 * Reduced motion: no wipe, Next navigates instantly. Back/forward: no wipe.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const panel = useRef<HTMLDivElement>(null);
  const target = useRef<{ path: string; hash: string } | null>(null);
  const safety = useRef<number>(0);

  const uncover = useRef(() => {});
  uncover.current = () => {
    const el = panel.current;
    window.clearTimeout(safety.current);
    target.current = null;
    if (!el) return setTransitioning(false);
    // two frames: let the new page commit its layout effects before measuring
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const hash = window.location.hash;
        const anchor = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
        if (anchor) lenis ? lenis.scrollTo(anchor, { immediate: true, force: true }) : anchor.scrollIntoView();
        setTransitioning(false);
        gsap.to(el, {
          yPercent: -100,
          duration: motion.page.uncover,
          ease: 'lux',
          onComplete: () => {
            gsap.set(el, { yPercent: 100, visibility: 'hidden' });
            lenis?.start();
          },
        });
      }),
    );
  };

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || !a.href || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || !/^https?:$/.test(url.protocol)) return;
      if (url.pathname === window.location.pathname) return; // same page: let the hash / no-op through
      if (prefersReducedMotion() || !panel.current) return; // instant navigation via <Link>
      e.preventDefault();
      if (isTransitioning()) return;

      const el = panel.current;
      const href = url.pathname + url.search + url.hash;
      setTransitioning(true);
      lenis?.stop();
      gsap.set(el, { yPercent: 100, visibility: 'visible' });
      gsap.to(el, {
        yPercent: 0,
        duration: motion.page.cover,
        ease: 'lux',
        onComplete: () => {
          lenis?.scrollTo(0, { immediate: true, force: true });
          window.scrollTo(0, 0);
          target.current = { path: url.pathname, hash: url.hash };
          router.push(href, { scroll: false });
          // never leave the screen covered if the route is slow or fails
          safety.current = window.setTimeout(() => uncover.current(), 5000);
        },
      });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router, lenis]);

  // the new route has rendered → uncover
  useEffect(() => {
    if (target.current && target.current.path === pathname) uncover.current();
  }, [pathname]);

  useEffect(() => {
    if (panel.current) gsap.set(panel.current, { yPercent: 100 });
    return () => window.clearTimeout(safety.current);
  }, []);

  return <div ref={panel} aria-hidden="true" className="page-wipe pointer-events-none fixed inset-0 z-[100] bg-ink" />;
}
