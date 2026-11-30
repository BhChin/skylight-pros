'use client';
import { useEffect, useRef } from 'react';
import { useLenis } from '@/components/motion/SmoothScroll';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { releasePreloader } from '@/lib/pageReady';
import { PRELOADING_CLASS, SESSION_KEY } from '@/lib/preloader-key';

/**
 * "Window" preloader (reference/preloader-window.md, prototype: reference/preloader-prototype.html → Window).
 * Ink cover, "Let the [sky → sun → light] in", hairline progress + 000→100 counter. Exit: the text
 * fades, then a rectangular window cuts open from the centre of the cover (one element, clip-path
 * polygon with an opposite-winding inner rectangle) and grows past the edges. The hero settles and
 * its headline reveals as the window opens (Hero.tsx, via lib/pageReady → releasePreloader).
 *
 * Server-rendered but `display:none` unless <html> has `sp-preloading`, which the inline <head>
 * script sets before first paint (once per session, Home only). Nothing on the page is hidden
 * from the server HTML; the cover just sits on top of it.
 */

/** one knob for the whole loader: 2 = twice as fast. Applied with tl.timeScale(SPEED). */
const SPEED = 1;

/** fired on window when the cover is gone */
export const PRELOADER_COMPLETE = 'sp:preloader-complete';

const LOCK_CLASS = 'sp-locked';

const hole = (el: HTMLElement, h: { l: number; t: number; r: number; b: number }) => {
  const v = `polygon(0% 0%,0% 100%,${h.l}% 100%,${h.l}% ${h.t}%,${h.r}% ${h.t}%,${h.r}% ${h.b}%,${h.l}% ${h.b}%,${h.l}% 100%,100% 100%,100% 0%)`;
  el.style.clipPath = v;
  el.style.setProperty('-webkit-clip-path', v);
};
const pad = (v: number) => String(Math.round(v)).padStart(3, '0');

export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);

  // Lenis is created in SmoothScroll's effect (after ours), so stop it whenever it arrives
  useEffect(() => {
    lenisRef.current = lenis;
    if (lenis && document.documentElement.classList.contains(LOCK_CLASS)) lenis.stop();
  }, [lenis]);

  useEffect(() => {
    const el = root.current;
    const html = document.documentElement;
    if (!el || !html.classList.contains(PRELOADING_CLASS)) return;

    el.style.animation = 'none'; // cancel the CSS failsafe: JS is running
    html.classList.add(LOCK_CLASS);
    lenisRef.current?.stop();
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {}

    const q = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    const cover = el.querySelector<HTMLElement>('.pl-cover')!;
    const content = el.querySelector<HTMLElement>('.pl-content')!;
    const line = el.querySelector<HTMLElement>('.pl-line')!;
    const fill = el.querySelector<HTMLElement>('.pl-fill')!;
    const num = el.querySelector<HTMLElement>('.pl-num')!;
    const corners = q('.pl-corner');
    const ws = q('.pl-slot > span');

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      releasePreloader();
      html.classList.remove(PRELOADING_CLASS, LOCK_CLASS); // CSS hides the cover again
      lenisRef.current?.start();
      window.dispatchEvent(new Event(PRELOADER_COMPLETE));
    };

    const tl = gsap.timeline({ paused: true, data: 'sp-preloader' });

    if (prefersReducedMotion()) {
      // no roll, no window: the final line for ~0.6s, then the cover fades out over 0.3s
      gsap.set(ws.slice(0, 2), { y: 0, yPercent: -115 });
      gsap.set(ws[2], { y: 0, yPercent: 0 });
      gsap.set([line, ...corners], { opacity: 1 });
      gsap.set(fill, { scaleX: 1 });
      num.textContent = '100';
      tl.call(releasePreloader, [], 0.6)
        .to(el, { opacity: 0, duration: 0.3, ease: 'none' }, 0.6)
        .call(finish, [], 0.9);
    } else {
      const h = { l: 50, t: 50, r: 50, b: 50 };
      const count = { v: 0 };
      gsap.set(ws[0], { y: 0, yPercent: 0 });
      gsap.set(ws.slice(1), { y: 0, yPercent: 115 });
      // The prototype's own eases, spelled out: the site default ease is "lux"
      tl.fromTo(line, { opacity: 0, yPercent: -40 }, { opacity: 1, yPercent: 0, duration: 1, ease: 'power3.out' }, 0)
        .fromTo(corners, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power1.out' }, 0.2)
        .fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: 2.3, ease: 'power2.inOut' }, 0.15)
        .to(count, { v: 100, duration: 2.3, ease: 'power2.inOut', onUpdate: () => void (num.textContent = pad(count.v)) }, 0.15)
        .to(ws[0], { yPercent: -115, duration: 0.7, ease: 'power3.inOut' }, 0.75)
        .to(ws[1], { yPercent: 0, duration: 0.7, ease: 'power3.inOut' }, 0.75)
        .to(ws[1], { yPercent: -115, duration: 0.7, ease: 'power3.inOut' }, 1.55)
        .to(ws[2], { yPercent: 0, duration: 0.7, ease: 'power3.inOut' }, 1.55)
        .addLabel('out', 2.6)
        .to(content, { opacity: 0, duration: 0.35, ease: 'power1.in' }, 'out')
        .set(el, { pointerEvents: 'none' }, 'out+=0.15')
        .to(h, { l: -1, t: -1, r: 101, b: 101, duration: 1.25, ease: 'expo.inOut', onUpdate: () => hole(cover, h) }, 'out+=0.15')
        // hero: media settle at +0.45, headline lines at +0.80, label / nav / CTAs at +1.05 (Hero.tsx)
        .call(releasePreloader, [], 'out+=0.45')
        .call(finish, [], 'out+=1.4');
    }
    tl.timeScale(SPEED);

    // like the prototype, start once the serif has loaded (capped, so a slow font never holds it)
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      el.setAttribute('data-playing', ''); // t = 0 marker for scripts/qa-preloader.mjs
      tl.play();
    };
    const cap = window.setTimeout(start, 800);
    document.fonts?.ready.then(start);

    return () => {
      // React StrictMode runs this effect twice in dev: undo everything so the rerun starts clean
      window.clearTimeout(cap);
      started = true;
      tl.kill();
      gsap.set([line, content, fill, el, ...corners, ...ws], { clearProps: 'all' });
      cover.style.clipPath = '';
      cover.style.removeProperty('-webkit-clip-path');
      num.textContent = '000';
      el.removeAttribute('data-playing');
    };
  }, []);

  return (
    <div ref={root} className="preloader" aria-hidden="true">
      <div className="pl-cover" />
      <div className="pl-content">
        <div className="pl-center">
          <p className="pl-line">
            Let the{' '}
            <span className="pl-slot">
              <span>sky</span>
              <span>sun</span>
              <span>light</span>
            </span>{' '}
            in
          </p>
        </div>
        <div className="pl-bar">
          <i className="pl-fill" />
        </div>
        <div className="pl-corner pl-l">
          <b>Skylight Pros</b>
          San Diego County
        </div>
        <div className="pl-corner pl-r">
          <b className="pl-num">000</b>
          Loading
        </div>
      </div>
    </div>
  );
}
