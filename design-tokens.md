# Design tokens — measured from lenvalproperties.com

Captured 2026-11-30 with Playwright (`scripts/capture-reference.mjs`) at **1440×900** and **390×844**, using `getComputedStyle` on live elements plus Lenval's `:root` custom properties and their custom GSAP script. Raw data: `reference/raw/tokens.json`, `reference/raw/motion.json`. Lenval's own JS files are downloaded to `reference/raw/*.js` only to read the numbers, and are gitignored (we never ship their code).

> Only **values** are reused (sizes, spacing, colours, easing, timing). Layouts, copy, images and code are our own.

---

## How Lenval's system works

Webflow "fluid units": everything is authored in design px on a **1600px desktop canvas** and a **448px mobile canvas**, then scaled with the viewport (`calc(Nrem / 16)` with a vw-based root).

| | Desktop canvas | Mobile canvas |
|---|---|---|
| Scale at capture width | 1440 / 1600 = **0.9** | 390 / 448 = **0.8705** |
| Columns | **12** | **4** |
| Column gap (`--grid-gap`, 16u) | **14.4px** | **13.93px** |
| Side padding (`offset-l/r`, 8u) | **7.2px** | **6.96px** |
| Container max-width | **none** (full-bleed, fluid) | none |
| Section padding | 0 on `.section`; vertical rhythm comes from spacer blocks (`u-64 / u-96 / u-128 / u-192`) | same |

**Our implementation:** per brief, each token is a `clamp(mobile, fluid, desktop)` interpolating linearly between the 390 and 1440 measurements. Above 1440 values hold at the desktop size (Lenval keeps scaling with vw). Logged as a deliberate difference.

---

## Typography

Lenval: `Financier Display` (serif, 400) and `Helvetica Now Display` (sans 400/500/700). Ours: **Newsreader** (display opsz) + **Inter Tight** — see `src/lib/fonts.ts`.

| Lenval class | Our token | Font | Desktop 1440 | Mobile 390 | Line height | Letter spacing | Weight / case |
|---|---|---|---|---|---|---|---|
| `.h1` (64u desktop / 40u mobile) | `display-xl`, `display-lg` | Serif | **57.6px** | **34.82px** | 0.75 desktop / 0.8 mobile | −0.032em | 400 |
| `.h2` (40u / 28u) | `display-md` | Serif | **36px** | **24.38px** | 1.0 | −0.024em | 400 |
| `.h3` (16u) | `serif-sm` | Serif | 14.4px (12.6px in small captions) | 13.93px | 1.0 | 0 | 400, sometimes uppercase (`.caps`) |
| `.p1` (15u) | `body` | Sans | **13.5px** | **13.06px** | 1.3333 | −0.016em | 400 (700 for `.bold`) |
| — (not used by Lenval) | `body-lg` | Sans | 16.2px | 15.67px | 1.3333 | −0.016em | 400 — *derived: 18u on the same scale* |
| `.l1` (11u) | `label` | Sans | **9.9px** | **9.58px** | 1.45 | −0.008em | **700, uppercase** |
| `.l1.med.text-gray` | `label-muted` | Sans | 9.9px | 9.58px | 1.45 | −0.008em | **500, uppercase, 50% opacity** |
| `.nav-item_label` / `.btn_label` | buttons use `label` | Sans | 9.9px | 9.58px | — | — | 700 uppercase |

Notes
- Lenval uses `.h1` for both the hero and section headlines (same size). We keep `display-xl` and `display-lg` as separate tokens with identical values so the client can diverge later.
- `.h1` line-height of 0.75 is extremely tight; with Newsreader's taller ascenders we keep the measured value and give the line-mask wrappers extra bottom padding so descenders aren't clipped.
- Body copy (13.5px) and labels (9.9px) are small by design. They're kept as measured; flagged in the log as a readability trade-off for the client's audience.

### Recommended clamp() values (390 → 1440)

| Token | CSS |
|---|---|
| `display-xl` / `display-lg` | `clamp(34.8px, 26.36px + 2.169vw, 57.6px)` |
| `display-md` | `clamp(24.4px, 20.06px + 1.107vw, 36px)` |
| `serif-sm` | `clamp(13.9px, 13.75px + 0.045vw, 14.4px)` |
| `body-lg` | `clamp(15.7px, 15.47px + 0.05vw, 16.2px)` |
| `body` | `clamp(13.1px, 12.89px + 0.042vw, 13.5px)` |
| `label` | `clamp(9.58px, 9.456px + 0.031vw, 9.9px)` |

---

## Spacing scale (design units → px)

| Unit | Desktop 1440 | Mobile 390 | Use |
|---|---|---|---|
| u-8 | 7.2 | 6.96 | side gutter |
| u-16 | 14.4 | 13.93 | grid gap |
| u-24 | 21.6 | 20.9 | label → heading |
| u-32 | 28.8 | 27.9 | |
| u-48 | 43.2 | 41.8 | paragraph → button |
| u-64 | 57.6 | 55.7 | heading → paragraph |
| u-96 | 86.4 | 83.6 | |
| u-128 | 115.2 | 111.4 | **section padding (top/bottom)** |
| u-192 | 172.8 | 167.1 | large section breaks |

Stack gaps (label → heading → paragraph → button) measured from the About section on the 1440 screenshot: heading bottom → caption ≈ 64u; paragraph → "Learn more" ≈ 48u; section top → first label ≈ 128u. Their labels often sit *inline* with the first line of a headline (indent); we use a stacked label instead.

---

## Grid

- Desktop: 12 × `1fr`, column gap 14.4px, side padding 7.2px.
- Mobile: 4 × `1fr`, column gap 13.93px, side padding 6.96px.

## Images

- Border radius **0px** everywhere (confirmed). No shadows.
- Aspect ratios in use: **1.6** (full-bleed 1440×900 hero/sections), **0.75** (3:4 portrait, 346×461), **1.333** (4:3 landscape, 706×529), **1.28** (parallax inner `img-p-s`, 1440×1125 → taller than its frame for parallax travel). Mobile hero is full-viewport (0.462).

## Buttons / links

- No boxed buttons in Lenval's main UI: CTAs are **text links in `l1`** (9.9px, 700, uppercase) with a 1px underline line (`.btn_line`) and a small ↗ arrow icon.
- Hover = **character text roll**: two stacked copies (`[hover='text']` ×2), each split into chars. Enter: copy 1 `yPercent 0 → −100, opacity 1 → 0`; copy 2 `yPercent 100 → 0, opacity 0 → 1`; **0.8s, ease `Out`, stagger 0.02s per char**. Desktop breakpoint only.
- Our solid button variant (cream/ink fill, 48px tall) is our own addition for contractor-style CTAs.

## Colours (confirmed by frequency in computed styles)

| Token | Value | Found |
|---|---|---|
| `ink` | `#211A19` (rgb 33,26,25) | ✓ most used |
| `cream` | `#F9F4EE` (rgb 249,244,238) | ✓ |
| `cream-50` | `rgba(249,244,238,0.5)` | ✓ |
| `cream-30` | `rgba(249,244,238,0.3)` | ✓ |
| `cream-5` | `rgba(249,244,238,0.05)` | ✓ |
| `ink-10` | `rgba(33,26,25,0.1)` | ✓ |
| `ink-50` | `rgba(33,26,25,0.5)` | ✓ **added** (muted labels on cream, 109 uses) |
| `oxblood-80` | `rgba(38,16,13,0.8)` | ✓ |
| `shade-60` | `rgba(0,0,0,0.6)` | ✓ (menu overlay `.modal_over`) |
| `white` | `#FFFFFF` | ✓ **added** (text over images) |
| `error` | `rgb(226,61,61)` / `#E23D3D` | ✓ **added** (form errors) |
| `daylight` | `#E8C9A0` | ours (accent) |

## Menu overlay

Computed: `.modal_bg` solid `ink`, `.modal_over` `rgba(0,0,0,0.6)` dimmer behind it, no `backdrop-filter`. Our menu therefore uses **solid `ink`** (option B in the brief) with a `shade-60` dimmer.

---

## Motion (from Lenval's custom GSAP script)

```js
CustomEase.create("Out",    "0.25,1,0.5,1")     // most used (43×): reveals, hovers
CustomEase.create("InOut",  "0.75,0,0.25,1")    // 17×: clip-path image reveals, page transitions
CustomEase.create("In",     "0.5,0,0.75,0")     // 14×: hides
CustomEase.create("Ease",   "0.25,0.1,0.25,1")
CustomEase.create("Write",  "0.333,0,0.667,1")
CustomEase.create("diveIn", "0.6,0,0,1")
CustomEase.create("horScroll","0.25,0,0.75,1")
CustomEase.create("loaderEase", <custom path>)   // 3s preloader counter
durS = 0.4, durM = 0.8, durL = 1.2, stagger = 0.1, delayReveal = 0.3
```

| Animation | Lenval value | Ours |
|---|---|---|
| Line reveal | SplitText lines, `yPercent 110 → 0`, **1.2s**, stagger **0.1**, ease `Out`, delay 0.3 | same |
| Word reveal (some headings) | words `yPercent 135 → 0`, 1.2s | not used |
| Hide | `yPercent → −110`, 0.4s, ease `In` | not used (reveals fire once) |
| Image reveal | `clip-path: inset(50% 0 50% 0) → inset(0)`, **1.0s** (durL − 0.2), ease `InOut` | brief's bottom-up `inset(100% 0 0 0) → inset(0)` with Lenval's 1.0s `InOut` timing, inner scale 1.15 → 1 |
| Parallax | `yPercent ±15` seen on scrubbed tweens | brief default ±8 (less crop on our 4:3 images) |
| Text-roll hover | chars, 0.8s, `Out`, stagger 0.02, with opacity | same timings in pure CSS |
| Lenis | `duration: 1.2`, expo easing `min(1, 1.001 − 2^(−10t))`, `smoothWheel`, `syncTouch: true` | same duration/easing; `syncTouch` **off** (brief: native scroll on touch) |
| Preloader | ~6s, `loaderEase`, 12-col grid lines, counter `Loading 31%` | ours: aperture, 1.2–1.8s (brief) |

Main ease token `lux` = Lenval's `Out` (`0.25,1,0.5,1`). Section 9's `0.65,0,0.35,1` was not used because the real values were found.
