// Pass 4 shared motion settings. One slow, confident easing language for the whole site.
// Animate only transform, opacity and clip-path (the brief hero headline blur is the one exception).
export const motion = {
  ease: {
    /** main ease, registered as CustomEase "lux" (in-out: page wipes, hovers, menu, scrubs) */
    lux: '0.65, 0, 0.35, 1',
    /** clip-path image reveals ("luxInOut") */
    inOut: '0.75, 0, 0.25, 1',
    /** exits ("luxIn") */
    in: '0.5, 0, 0.75, 0',
  },
  /** every reveal (lines, fades, images) */
  reveal: 'power4.out',
  dur: { s: 0.6, m: 0.9, l: 1.2, xl: 1.4 },
  stagger: 0.1,
  line: { duration: 1.3, stagger: 0.1, from: 110 },
  fade: { duration: 1.1, y: 16, stagger: 0.1 },
  image: { duration: 1.4, scaleFrom: 1.15 },
  /** brief default (inner image parallax, scrubbed) */
  parallax: { from: -8, to: 8 },
  roll: { duration: 0.8, charStagger: 0.02 },
  /** route change: ink panel covers (up from the bottom), route swaps, panel leaves off the top */
  page: { cover: 0.7, uncover: 0.7 },
  lenis: { duration: 1.2, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) },
  trigger: { start: 'top 85%' },
} as const;
