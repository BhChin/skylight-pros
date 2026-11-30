# Skylight Pros — New Preloader: "Window" (for Claude Code)

> Replace the current preloader (the aperture one from the main brief, Section 7) with this one. Same working rules: commit when done, log decisions in `BUILD_LOG.md`, don't deploy (pushing is fine).
>
> **Reference:** `preloader-prototype.html` (put it in `/reference/`). Open it, pick **Window**, and match it exactly: timing, easing, sizes and layout. The spec below is the same thing in words; if the two disagree, the prototype wins. The prototype sizes everything in `cqw` against a 16:9 stage. On the real site, use the `vw` equivalents given below, which assume a full-viewport layer.

## What it does

1. Full-screen `ink` (#211A19) cover.
2. Centered serif line: **"Let the sky in"**, where the word in the slot rolls **sky → sun → light**. The slot word is italic.
3. A hairline progress bar runs along the bottom. "Skylight Pros / San Diego County" sits bottom-left, and a 000→100 counter with "Loading" sits bottom-right.
4. **Exit:** all text fades, then a rectangular **window cuts open from the center** of the cover and grows past the edges, revealing the page (Lenval's exit). The hero then settles (scale 1.14 → 1) and its headline lines reveal.

## Layout (desktop; the vw values come from the prototype's cqw)

| Element | Spec |
|---|---|
| Center line | Display serif, weight 300, `4.6vw` (clamp min ~34px on mobile), line-height 1.1, centered horizontally, vertically at 50% (translateY −55%). Color cream. |
| Slot | `display:inline-grid`, all three words stacked in one grid cell (`grid-area:1/1`) so the slot is as wide as the widest word, `overflow:hidden`, `padding-bottom:.12em; margin-bottom:-.12em` (so descenders aren't clipped), centered text, italic. |
| Progress line | Absolute, left/right = the site gutter, `bottom: 6.4vw`, 1px tall. Track `rgba(249,244,238,.18)`; fill is cream, `transform-origin:left`, scaleX 0→1. |
| Bottom-left | Two lines in the sans, `.74vw` (min 11px): "Skylight Pros" in weight 600, cream; "San Diego County" in 500 at 55% cream. Positioned at the gutter, `bottom: 3vw`. |
| Bottom-right | The same style, right-aligned: the counter (`tabular-nums`, zero-padded to 3 digits, weight 600, cream), then "Loading". |

On mobile, keep the same composition: the center line at ~34–38px, and the corner labels at the gutter with `bottom: 24px`, the line above them.

## Timeline (GSAP, seconds; all relative to start)

| t | What |
|---|---|
| 0 | Center line: `from {opacity:0, yPercent:-40}`, 1.0s, `power3.out` |
| 0.15 | Progress fill scaleX 0→1, 2.3s, `power2.inOut`; counter 000→100 over the same 2.3s, same ease |
| 0.2 | Corner labels: `from {opacity:0}`, 0.8s |
| 0.75 | "sky" yPercent 0→−115 and "sun" 115→0, 0.7s, `power3.inOut` (simultaneous) |
| 1.55 | "sun" 0→−115 and "light" 115→0, 0.7s, `power3.inOut` |
| **2.6** | Label `out`. All loader text fades: opacity → 0, 0.35s, `power1.in` |
| out + 0.15 | **Window opens:** animate an object `{l:50,t:50,r:50,b:50}` → `{l:-1,t:-1,r:101,b:101}`, 1.25s, `expo.inOut`. On every update, set the cover's `clip-path` with the hole polygon below |
| out + 0.45 | Hero media: scale 1.14 → 1, 2.4s, `power3.out` (set to 1.14 before the preloader starts) |
| out + 0.80 | Hero headline lines: yPercent 112 → 0, 1.3s, `power4.out`, stagger 0.12 |
| out + 1.05 | Hero label, nav and CTAs: opacity 0 → 1 and yPercent 30 → 0, 1.0s, `power3.out`, stagger 0.1 |
| out + 1.4 | Remove the cover from the DOM (or `display:none`); `lenis.start()`; fire `onComplete` |

**Hole polygon:** the cover stays one element. This is Lenval's technique: the outer and inner rectangles wind in opposite directions, so the inner one cuts a hole.
```js
const hole = (el, h) => {
  el.style.clipPath = `polygon(0% 0%,0% 100%,${h.l}% 100%,${h.l}% ${h.t}%,${h.r}% ${h.t}%,${h.r}% ${h.b}%,${h.l}% ${h.b}%,${h.l}% 100%,100% 100%,100% 0%)`
}
```
Make sure no ancestor of the cover has `overflow` or `transform` rules that break `clip-path`. Test in Safari.

## Behavior (keep from the main brief, Section 7)

- **Once per session** (`sessionStorage`). Client-side navigation and later visits in the same session skip it; page transitions use the route wipe from pass 4.
- Scroll locked while it's showing (`lenis.stop()`); the page is fully rendered underneath, with nothing hidden from server output (SEO and LCP).
- **`prefers-reduced-motion`:** no word roll or window. Show the final line ("Let the light in") for ~0.6s, then fade the cover out over 0.3s.
- The hero's own entrance waits for the preloader's `onComplete` (it already uses a context or event for this; keep that).
- Put **one timing knob** in the component, `const SPEED = 1`, applied with `tl.timeScale(SPEED)`, so the whole loader can be shortened later without touching individual values.

## Timing decision (log it)

As designed, the cover is up for ~2.6s before the window opens, ~3.9s until the page is fully revealed. That matches Lenval, and it's longer than the main brief's 1.8s cap. Build it at full length (`SPEED = 1`), because that's what was approved. Then measure Lighthouse mobile performance with the preloader on, and record the score in `BUILD_LOG.md`. If performance drops below 90 because of it, note it, but don't change `SPEED` yourself.

## Remove

- The old aperture preloader component and its styles, plus any now-unused CSS.
- Any `daylight` glow used only by the old preloader.

## Done means

- Matches the prototype's **Window** variant side by side. Record both and save a few frames each at 0.3s, 1.2s, 2.0s, 2.9s and 3.5s to `/qa/preloader/`.
- Works at 1440×900 and 390×844, and in Safari.
- Runs once per session; reduced motion works; no console errors; the hero entrance follows it.
