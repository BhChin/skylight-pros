'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { TextRoll } from '@/components/ui/TextRoll';
import { cta, nav, site } from '@/content/site';
import { MobileMenu } from './MobileMenu';
import { isDarkHeroPath, useUI } from './UIContext';

/**
 * Transparent over the first section, solid after ~80px (ink on dark-hero pages,
 * cream on light ones). Hides on scroll down, reappears on scroll up.
 */
export function Header() {
  const pathname = usePathname();
  const { menuOpen, setMenuOpen } = useUI();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const darkHero = isDarkHeroPath(pathname);

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setSolid(y > 80);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 240);
        last = y;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  // close the menu on navigation
  useEffect(() => setMenuOpen(false), [pathname, setMenuOpen]);

  // colour scheme: dark text only on light pages while transparent or solid-cream
  const darkScheme = !darkHero; // light pages → ink text on cream
  const bg = solid ? (darkScheme ? 'bg-cream/95 border-ink-10' : 'bg-ink/95 border-cream-30') : 'bg-transparent border-transparent';
  const fg = darkScheme ? 'text-ink' : 'text-cream';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b backdrop-blur-[2px] transition-[transform,background-color,border-color] duration-500 ease-lux ${bg} ${fg} ${
          hidden && !menuOpen ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        {/* Lenval-style: links left · wordmark centred · actions right. Mobile: wordmark left, MENU right. */}
        <div className="grid-site h-14 items-center md:h-16">
          <nav aria-label="Main" className="hidden md:col-span-5 md:block">
            <ul className="flex gap-u-32">
              {nav.map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <li key={item.href}>
                    <Link href={item.href} className={`roll-trigger type-button relative ${active ? 'after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:bg-daylight' : ''}`} aria-current={active ? 'page' : undefined}>
                      <TextRoll>{item.label}</TextRoll>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <Link
            href="/"
            className="wordmark col-span-2 justify-self-start md:col-span-2 md:col-start-6 md:justify-self-center"
            aria-label={site.name + ' home'}
          >
            {/* TODO(replace): real logo SVG — letter-spaced wordmark until then */}
            {site.wordmark}
          </Link>

          <div className="col-span-2 flex items-center justify-end gap-u-24 md:col-span-5 md:col-start-8">
            <a href={site.phone.href} className="roll-trigger type-button hidden tabular-nums md:inline-flex" aria-label={'Call ' + site.phone.display}>
              <TextRoll>{site.phone.display}</TextRoll>
            </a>
            <Button href={cta.quoteShort.href} label={cta.quoteShort.label} tone={darkScheme ? 'dark' : 'light'} className="!hidden !h-10 md:!inline-flex" />
            <button
              type="button"
              className="roll-trigger type-button md:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <TextRoll>MENU</TextRoll>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu />
    </>
  );
}
