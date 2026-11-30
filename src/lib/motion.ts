// Shared motion tokens, measured from Lenval's GSAP script (see design-tokens.md → Motion).
// Where Lenval had no equivalent, the brief's Section 9 defaults are used (marked).
export const motion = {
  ease: {
    /** Lenval "Out" — main ease, registered as CustomEase "lux" */
    lux: '0.25, 1, 0.5, 1',
    /** Lenval "InOut" — clip-path reveals */
    inOut: '0.75, 0, 0.25, 1',
    /** Lenval "In" */
    in: '0.5, 0, 0.75, 0',
    preloaderExit: 'luxInOut',
  },
  dur: { s: 0.4, m: 0.8, l: 1.2 },
  stagger: 0.1,
  delayReveal: 0.3,
  line: { duration: 1.2, stagger: 0.1, from: 110 },
  image: { duration: 1.0, scaleFrom: 1.15 },
  /** brief default (Lenval uses ±15 on some scrubs) */
  parallax: { from: -8, to: 8 },
  roll: { duration: 0.8, charStagger: 0.02 },
  lenis: { duration: 1.2, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) },
  trigger: { start: 'top 85%' },
  preloader: { min: 1200, max: 1800, exit: 0.9, fade: 0.2, reducedFade: 0.3 },
} as const;
