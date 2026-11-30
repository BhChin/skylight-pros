'use client';
// Entrance handshake. Entrance reveals wait for `whenPageReady` so they play as the screen
// uncovers, not invisibly behind a cover. Two things can hold the page:
//  - 'transition': the route-change ink wipe (PageTransition) covering the incoming page
//  - 'preloader':  the first-visit "Window" preloader. Its hold is armed before hydration by the
//                  inline <head> script (html.sp-preloading, see lib/preloader-key), so the hero's
//                  layout effects already see it on the very first render.
// On a normal load nothing is held and callbacks run at once.
import { PRELOADING_CLASS } from './preloader-key';

type Hold = 'transition' | 'preloader';
const holds = new Set<Hold>();
if (typeof document !== 'undefined' && document.documentElement.classList.contains(PRELOADING_CLASS)) holds.add('preloader');
const queue = new Set<() => void>();

function flush() {
  if (holds.size) return;
  const fns = Array.from(queue);
  queue.clear();
  fns.forEach((f) => f());
}

export const isTransitioning = () => holds.has('transition');
/** true while the first-visit preloader still covers the page (the hero plays its preloader choreography) */
export const isPreloading = () => holds.has('preloader');

export function setTransitioning(v: boolean) {
  if (v) holds.add('transition');
  else holds.delete('transition');
  flush();
}

/** the preloader's window has opened far enough for the hero entrance to start */
export function releasePreloader() {
  holds.delete('preloader');
  flush();
}

/** run `cb` now, or when the page uncovers; returns a cancel function */
export function whenPageReady(cb: () => void): () => void {
  if (!holds.size) {
    cb();
    return () => {};
  }
  queue.add(cb);
  return () => void queue.delete(cb);
}
