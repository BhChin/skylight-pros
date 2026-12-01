'use client';
// Registers GSAP plugins exactly once and exposes the shared eases.
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { motion } from './motion';

let registered = false;

export function registerGsap() {
  if (registered || typeof window === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Flip);
  CustomEase.create('lux', motion.ease.lux);
  CustomEase.create('luxInOut', motion.ease.inOut);
  CustomEase.create('luxIn', motion.ease.in);
  gsap.defaults({ ease: 'lux' });
  // Pass 4: re-measure once webfonts have swapped in (line splits and trigger starts depend on them)
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  registered = true;
}

registerGsap();

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export { gsap, ScrollTrigger, SplitText, CustomEase, Flip };

/**
 * false for elements inside a display:none branch (e.g. the desktop-only or mobile-only variant
 * of a section). Never create ScrollTriggers for those: they measure 0, `once` triggers fire and
 * kill themselves during another trigger's refresh, and GSAP throws "reading 'end' of undefined".
 */
export const isRendered = (el: Element) => el.getClientRects().length > 0;

/*
 * Never use `once: true` on a ScrollTrigger; use `toggleActions: 'play none none none'` (plays once,
 * forward, and stays registered). When a new trigger is created, ScrollTrigger refreshes the
 * not-yet-measured triggers before it in one loop. A `once` trigger that is already past its start
 * (a reload restored mid-page) fires and removes itself during that loop. Two removals in one pass
 * leave the loop reading `undefined`: "Cannot read properties of undefined (reading 'end')", thrown
 * from whichever component created the trigger, which takes the React tree down with it.
 */
