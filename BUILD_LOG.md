# Skylight Pros — Build Log

Unattended overnight build from `BRIEF.md` (copied into the repo from `~/Downloads/skylight-pros-brief.md`).

---

## Phase 0 — Repo setup + images

**Built**
- `git init` on `main`, `origin` → `https://github.com/BhChin/skylight-pros.git`. `git fetch` showed the remote was empty (private repo, no branches), so per Section 0 work happens on `main`.
- Unzipped `skylight_runway_images.zip` into `.images-tmp/` (gitignored) and copied into `public/images/`:

| Runway file | → | Size |
|---|---|---|
| Wide-angle architectural interior photograph of a refined mo.png | `01-hero-PLACEHOLDER-replace-with-video.png` | 5504×3072 |
| Quiet editorial detail photograph_ a soft rectangle of dayli.png | `02-about.png` | 1792×2400 |
| Architectural interior photograph of a modern luxury kitchen.png | `03-project-kitchen-REPLACE-real-photo.png` | 2400×1792 |
| Architectural interior photograph of a serene modern living.png | `04-project-living-REPLACE-real-photo.png` | 2400×1792 |
| Architectural interior photograph of an upscale boutique com.png | `05-project-commercial-REPLACE-real-photo.png` | 2400×1792 |
| Overhead still-life photograph on a pale white-oak table_ un.png | `06-process-01-consultation.png` | 1792×2400 |
| Close-up photograph of a white architectural massing model o.png | `07-process-02-layout.png` | 1792×2400 |
| Looking straight up through a deep_ clean_ smooth white-plas.png | `08-process-03-installation.png` | 1792×2400 |
| Detail photograph of a finished flat skylight set into a slo.png | `09-process-04-finish.png` | 1792×2400 |
| Cinematic dusk architectural photograph of a modern Southern.png | `10-cta-dusk.png` | 2752×1536 |

All ten matched by filename prefix; every pixel size matches Section 2a. No gradient fallbacks needed.

**Decisions**
- The brief was not in the project folder; found it at `~/Downloads/skylight-pros-brief.md` and committed a copy as `BRIEF.md` so the repo is self-describing.
- `.gitignore` excludes the zip, `.images-tmp/`, and `public/images/*.png`.

**Couldn't do** — nothing.

---

## Phase 1 — Lenval reference capture

**Built**
- `scripts/capture-reference.mjs` (Playwright driving the system Google Chrome). Captures:
  - `reference/preloader/` — 28 frames, ~150–250 ms apart, 0 → 6.8 s
  - `reference/desktop/` (1440×900) and `reference/mobile/` (390×844): home, about, projects, contact, one project detail, viewport by viewport after a slow full-page scroll (so scroll animations have fired); cookie banner declined first
  - `reference/mobile/menu-open.png` (Lenval's desktop has inline nav and no menu overlay, so there's no desktop menu shot)
  - `reference/raw/tokens.json` + `motion.json` — computed styles at both breakpoints, `:root` custom properties, colour frequencies, and GSAP values parsed from their custom script
- `design-tokens.md` — the full measured token set (type, spacing, grid, images, buttons, colours, menu, motion) with the clamp() values we use.
- `scripts/fetch-testimonials.mjs` pulled the four real reviews from skylightpros.com (used in Phase 4).

**Key findings**
- Lenval's whole system is fluid (Webflow fluid rem; 1600px desktop canvas, 448px mobile canvas). 12 columns / 14.4px gap / 7.2px side padding on desktop; 4 columns on mobile. No container max-width.
- Real eases found: `Out` `0.25,1,0.5,1` (main), `InOut` `0.75,0,0.25,1`, `In` `0.5,0,0.75,0`; durations 0.4/0.8/1.2s; stagger 0.1; reveal delay 0.3. Line reveal = yPercent 110 → 0, 1.2s. Hover roll = per-character, 0.8s, 0.02s stagger, with opacity. Lenis `duration 1.2` + expo easing.
- Images: radius 0 everywhere; ratios 1.6 / 0.75 / 1.333.
- Extra colours found and added: `ink-50` (muted labels on cream), `white`, `error #E23D3D`.

**Decisions**
- Playwright's bundled Chromium refuses to install on macOS 13 (`does not support chromium on mac13-arm64`), so the scripts use `channel: 'chrome'` (installed Google Chrome).
- Lenval's JS files are saved to `reference/raw/*.js` only to read the numbers, and are gitignored: we never ship or commit their code.
- `reference/` (screenshots of a third-party site) is committed because the GitHub repo is private and the brief asks for it; if the repo is ever made public, remove `reference/` first.
- Main ease token `lux` = Lenval's measured `Out` curve; the brief's Section 9 defaults were not needed except where noted in `design-tokens.md` (parallax ±8, RevealImage clip direction from the brief with Lenval's timing).

**Couldn't do**
- Lenval has no tablet measurements in this capture (only 390 and 1440, as the brief specified). Tablet values interpolate.

---

## Phase 2 — Scaffold + design system

**Built**
- Next.js 14.2 (App Router), TypeScript strict, Tailwind 3, ESLint (`next/core-web-vitals`). Deps: `gsap` 3.15, `lenis`, `swiper`, `zod`. Dev: `playwright`, `sharp`, `lighthouse`.
- `tailwind.config.ts` built entirely from `design-tokens.md`: colours, `display-xl/lg/md`, `serif-sm`, `body-lg`, `body`, `label` font sizes as `clamp(390 value → 1440 value)`, fluid spacing units `u-8 … u-192`, `gutter`, `gap-grid`, `section`, Lenval's `lux` / `lux-in-out` easings.
- `src/app/globals.css`: composite text styles (`type-display-xl`, `type-label`, `type-label-muted`, …), the `.grid-site` 12/4-column grid, line-mask helper, text-roll CSS, focus ring (`daylight`), skip link, Lenis CSS, reduced-motion overrides.
- `src/lib/fonts.ts` (the one font file), `src/lib/gsap.ts` (registers ScrollTrigger, SplitText, CustomEase, Flip once; creates `lux`, `luxInOut`, `luxIn`), `src/lib/motion.ts` (all motion numbers), `src/lib/seo.ts`.
- All copy and data in `src/content/*.ts` (site, home, services, projects, process, testimonials, about, contact).
- Image pipeline built early (Phase 7 item) because every component needs `<Picture>`: `scripts/optimize-images.mjs` → 56 AVIF/WebP files (3.0 MB total) + `src/content/image-manifest.json` with blur placeholders. `src/components/media/Picture.tsx`.

**Decisions**
- **Display serif: Newsreader** (variable, with the `opsz` axis so large sizes automatically use the display optical size). Compared against Financier in the reference shots: at display sizes Newsreader keeps the sharp, high-contrast feel. Instrument Serif is narrower and more "fashion", further from Financier. Logged as tunable.
- Next 14 has no size-adjust metrics for Newsreader, so `adjustFontFallback` can't do it. I read the font's metrics with fontkit and declared a hand-tuned `Newsreader Fallback` @font-face (Times New Roman, size-adjust 95.1%, ascent 77.29%, descent 27.86%) in `globals.css`. **Swapping fonts is therefore `fonts.ts` + that one @font-face block**; for Financier via `next/font/local` you'd just delete the block and set `adjustFontFallback: 'Times New Roman'`.
- Type sizes clamp between the 390 and 1440 measurements; above 1440 they hold (Lenval keeps scaling with vw). Line-height of `display-xl` is 0.8 on mobile and 0.75 from 768px, as measured.
- `body-lg` has no Lenval counterpart; derived as 18 design units on the same scale (16.2px at 1440).
- Added AA helper tints `ink-60` / `cream-70` for small muted text (Lenval's 50% tints fall below 4.5:1 at 9.9px on cream).
- Header breakpoints: `md` 768, `lg` 1024, `xl` 1440 (Webflow-like).

---

## Phase 3 — Global components

**Built**
- `Preloader` + `PreloaderContext` (`usePreloader()` exposes `done` and `onComplete(cb)`). Aperture (120×80 desktop / 90×60 mobile, 1px `cream-30`), daylight glow tied to progress, zero-padded tabular `000 → 100` counter, "LET THE LIGHT IN" / "SAN DIEGO COUNTY" corners. Progress follows the real hero `<img>` load with a 1.2s minimum and a hard 1.8s maximum. Exit: text fades (0.2s), then a layer holding the hero photo grows from the aperture rect to full-screen via `clip-path` (0.9s, Lenval `InOut`), then the overlay unmounts and the hero headline reveals.
  - Server-rendered on top of fully rendered content (nothing hidden from the HTML). An inline `<head>` script adds `html.sp-skip-preloader` before first paint when `sessionStorage` says this session has already seen it. `<noscript>` hides it, and a CSS failsafe fades it out after 4s if JS fails.
  - Scroll locked with `lenis.stop()` + `html.sp-preloading { overflow: hidden }` (touch devices don't use Lenis).
  - Reduced motion: no counter animation, 300ms fade.
- `Header`: transparent → solid after 80px (ink on dark-hero pages `/` and `/projects/[slug]`, cream on the rest), hides on scroll down past 240px, shows on scroll up. Desktop: wordmark, 4 links (active link gets a daylight hairline), phone, "Get a Quote". Mobile: wordmark + MENU text-roll.
- `MobileMenu`: full-screen solid ink (matches Lenval's computed menu: solid panel, no blur), clip-path wipe in, serif links staggered, quote CTA, phone + email at the bottom, CLOSE text-roll. Focus trap, Escape closes, `inert` when closed, focus returns to the trigger.
- `StickyCallBar` (<768px): Call + Free Quote, slides in once `[data-hero]` leaves the viewport (IntersectionObserver), hidden while the menu is open.
- `Footer`: "Let the light in." line reveal, large phone, nav / contact / service area / credential text badges, © year, Privacy + Terms (stub pages at `/privacy`, `/terms`, `noindex`, marked TODO).
- `Button` + `TextRoll`: per-character roll (0.8s, 0.02s stagger, Lenval `Out`) in pure CSS, triggered by hover or keyboard focus. Solid (cream/ink) and text-with-hairline variants. Reduced motion: no roll; solid buttons change fill, text links dim.
- Motion: `SmoothScroll` (Lenis duration 1.2 + expo easing, ticker-driven, `ScrollTrigger.update` on scroll, refresh after fonts), `RevealText` (SplitText lines + masks, yPercent 110, 1.2s, stagger 0.1, once at `top 85%`; `immediate` mode waits for the preloader), `RevealImage`, `Parallax`, `LightDrift`, `Aperture`, `ScrollReset` (top + refresh on route change). Every effect uses `gsap.context()` and reverts on unmount.
- Skip-to-content link, daylight focus ring.

**Decisions**
- Preloader on non-home first visits reveals a cream fill (not the home hero photo), so inner pages don't flash an unrelated image and don't download the hero.
- Header "solid" colour is decided by route (dark-hero routes listed in `isDarkHeroPath`), simpler and more reliable than sampling the section under the header.
- Text roll is done in CSS rather than GSAP SplitText, so nav links and buttons cost zero JS and work before hydration. Timings match Lenval's GSAP values.

---

## Phase 4 — Homepage

**Built** (`src/app/page.tsx`, `src/components/home/*`)
1. **Hero** (dark, 100svh): `Picture` poster with `fetchpriority="high"` + `<link rel="preload" imagesrcset>` (AVIF) in `<head>`; optional `videoSrc` renders `<video autoPlay muted loop playsInline preload="metadata" poster>`; `// TODO(hero-video)` in place; dev-only "PLACEHOLDER — replace with video" badge. Our layout: headline bottom-left over 8 columns, subline + CTAs bottom-right over 4 columns, scroll cue centred with an animated hairline. After the preloader: media scales 1.08 → 1 over 2.5s, the headline line-reveals, and the copy fades up.
2. **Intro** (cream + LightDrift): sticky headline left (cols 1–6), tall 3:4 image right (cols 8–12, offset down) with RevealImage + Parallax, paragraph and "About us" under it.
3. **TrustStrip**: hairline-ruled row (2×2 on mobile). The years item is filtered out until `site.yearsInBusiness` is set.
4. **FeaturedProjects** (dark): wide lead card (16:8 crop on desktop), then a 6-col card and a 5-col portrait card dropped by `u-192`, magazine-spread style. Whole card is one link with a "View project" roll.
5. **Process** (cream + LightDrift): desktop sticky panel (counter chips with the **active chip in daylight**, giant step number, title, text, one CTA) updates as the four portrait images scroll past. The semantic `<ol>` holds the content (visually hidden on desktop, normal on mobile). Every mobile step ends with "Start with a consultation".
6. **Testimonials** (dark): one serif quote at a time, real text from skylightpros.com, name label, `01 / 04` with the current index in daylight, Prev/Next roll buttons, crossfade out (0.4s, `In`) + SplitText line reveal in; `aria-live="polite"`.
7. **ClosingCTA**: dusk image revealed through the aperture: a centred 3:2 rectangle grows to full-bleed, scrubbed from `top 85%` to `top top`, with the image easing 1.2 → 1. Headline, subline, quote + phone CTAs. Reused on every page.
- JSON-LD `HomeAndConstructionBusiness` on Home (no ratings/reviews).

**Decisions**
- Testimonial source isn't stated on the current site, so the "GOOGLE REVIEW" label is not shown (`source: null` in `testimonials.ts`; set it to show the label).
- Hero label is just "SAN DIEGO COUNTY": years are unconfirmed (current site says both 20+ and 30+).
- The daylight accent on cream fails contrast as text, so the "active step number" is a daylight *chip* with ink text (≈10:1). The giant number itself stays ink.
- LightDrift sections use `overflow: clip` (not `hidden`) so sticky columns keep working.

**Bugs found and fixed while checking screenshots**
- In dev (React StrictMode) the preloader effect ran twice and the guard ref stopped the second run, so it never completed (only the CSS failsafe hid it). That left the page scroll-locked and the hero copy hidden. Rewrote the effect to cancel and restart cleanly.
- `fetchpriority` → `fetchPriority` (React 18.3 warning). Added `app/icon.svg` (favicon 404).

---

## Phase 5 — Inner pages

**Built**
- `PageHero` (cream, ~60svh, one `h1`, line reveal after the preloader, optional LightDrift).
- **/services**: hero (with quote + phone CTAs), six alternating image/copy blocks from `services.ts` (number, serif title, description, hairline bullet list, "Ask about …" link), dark repair band "Leaking or damaged skylight?" with the phone number at ~112px, closing CTA. Each block has an `id` anchor (`/services#repair`, etc.).
- **/projects**: hero, filter row (All / Residential / Commercial, with counts, `aria-pressed`) animating with **GSAP Flip** (0.9s `InOut`, entering cards fade up, leaving cards fade out, ScrollTrigger refresh after). Asymmetric editorial slots (7 / 4-offset / 6-centred …).
- **/projects/[slug]** (static params, `dynamicParams = false`): full-bleed parallax hero, spec table (`<dl>`), serif summary + story, CTAs, **Swiper** gallery (core + A11y + Keyboard modules, drag/swipe, Prev/Next rolls, `01 / 03`), next-project link, closing CTA. Dev-only banner: "PLACEHOLDER PROJECT: replace with real job photos before launch."
- **/about**: hero, story (image + copy: family-run, in-house team, San Diego County, certified VELUX specialist; no years), values (Craft / Clean Work / No Leaks on ink), trust strip, one testimonial (Michael R., the "no leaks" review), closing CTA.
- **/contact**: two columns. Left: "GET IN TOUCH" / "Talk / With Us" (worded away from Lenval's "Get in Touch / Speak Directly"), large phone, email, workshop address, service area, "Hours: TBD". Right: the QuoteForm (see Phase 6).

**Image reuse (logged per brief)**
- Services: Installation → `08-process-03-installation`, Replacement → `04-project-living`, Repair → `09-process-04-finish`, Custom & New-Cut → `07-process-02-layout`, Sun Tunnels → `02-about`, Accessories → `06-process-01-consultation`.
- Project galleries reuse process/about images alongside each project's main image (all placeholders).
- About story reuses `02-about`.

**Decisions**
- Contact page has no closing CTA: the form *is* the CTA, and repeating "Get a Free Quote" under the form would be noise.
- Services "Ask about …" links go to `/contact`; no per-service pre-selection yet (easy follow-up via a `?service=` param).

**Bugs found and fixed**
- The preloader session key was imported from a `'use client'` module into the server layout, so the inline skip script read `sessionStorage['[object Object]']` and never matched. Moved it to `src/lib/preloader-key.ts`.
- Serif caps (e.g. the "T" in "Talk") were clipped by the SplitText line masks: Newsreader's caps rise ~0.13em above Lenval's 0.75 line box. Mask padding raised to 0.2em / 0.22em, with matching negative margins so rhythm is unchanged.
- `next build` and `next dev` shared `.next` and broke each other; dev now uses `.next-dev` (`NEXT_DIST_DIR`).

---

## Phase 6 — Forms, SEO, local schema

**Built**
- `src/lib/quote-schema.ts`: **one zod schema** used by both the form and the API. Name (required), phone (required, US NANP check, any format), email (optional, validated if present), City/ZIP (required), service (Installation / Replacement / Repair / Custom / New-Cut / Sun Tunnel / Not sure), property type (Residential / Commercial), message (optional), honeypot `company` (must be empty).
- `QuoteForm`: labelled fields, `aria-invalid`, errors linked via `aria-describedby`, focus moves to the first error, required markers, underline inputs in Lenval's form style. States: idle → loading (button rolls to "Sending…", disabled) → success (replaces the form, receives focus) / error ("Something went wrong. Please call us at (619) 339-9850.").
- `src/app/api/quote/route.ts`: `runtime = 'edge'`, Web APIs only. Validates with the same schema (422 with field errors). Honeypot → 200, nothing sent. If `RESEND_API_KEY` **and** `QUOTE_TO_EMAIL` exist → sends via Resend's REST API with `fetch` (text + escaped HTML, `reply_to` = customer email). Otherwise it logs the payload and returns success. `.env.example` documents both (+ optional `QUOTE_FROM_EMAIL`, `NEXT_PUBLIC_SITE_URL`).
- Metadata: title template `%s | Skylight Pros San Diego`, per-page descriptions, canonical URLs from `NEXT_PUBLIC_SITE_URL` (default `https://www.skylightpros.com`), Open Graph image = hero (1280 WebP).
- JSON-LD `HomeAndConstructionBusiness` on Home and Contact: name, phone, email, address, `areaServed: "San Diego County, CA"`, url. **No ratings or review counts.**
- `sitemap.ts` (5 pages + 3 projects), `robots.ts` (disallow `/api/`). Legal stubs are `noindex`.
- `scripts/qa-form.mjs`: automated form checks. **11/11 pass** (empty submit focus, aria-invalid, aria-describedby, bad phone, bad email, loading text, success, server-error message, client honeypot sends nothing, server 422, server honeypot 200).

**Decisions**
- Success copy uses the neutral "We'll be in touch shortly." The "within one business day" promise isn't confirmed (open question 7).
- In production with no keys set, the API still returns success (so the UI never breaks) but logs a warning. **Before launch, set the two env vars**, or leads only end up in server logs.
- A filled honeypot shows a normal success message, so bots learn nothing.

---

## Phase 7 — Image pipeline + performance pass

**Image pipeline** (built in Phase 2, see there): `npm run images` → AVIF + WebP at 640/1280/1920/2560 (+3200 for the hero), capped at each source's width, into `public/images/optimized/` (56 files, 3.0 MB). Blur placeholders + intrinsic sizes in `src/content/image-manifest.json`. Skips existing outputs; a missing source prints a warning and keeps the existing outputs; `GENERATE_PLACEHOLDERS=1` writes a cream→sand gradient for a missing source. `npm run build` never touches the raw PNGs. `next.config` `images.unoptimized: true`; `<Picture>` emits `<picture>` + `srcset`/`sizes`, width/height, blur background; hero has `fetchPriority="high"` + `<link rel=preload imagesrcset>`; everything else is lazy.

**Lighthouse (mobile, `npm run build && npm start`, `bash scripts/lighthouse.sh`)**

| Page | Perf | A11y | Best Pr. | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| / | 98 | 100 | 100 | 100 | 0.9 s | 0.01 |
| /services | 90 | 100 | 100 | 100 | 3.6 s | 0.005 |
| /projects | 90 | 100 | 100 | 100 | 3.7 s | 0.004 |
| /projects/kitchen-skylights | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| /about | 90 | 100 | 100 | 100 | 3.6 s | 0.004 |
| /contact | 100 | 100 | 100 | 100 | 0.8 s | 0.005 |

HTML reports are in `qa/lighthouse/*.report.html`. Services/Projects/About sit right at 90: their LCP is a portrait image below a cream text hero, and Lantern's simulated slow-4G timing is what's left (observed LCP unthrottled is ~0.1–0.2 s). Expect ±2 run-to-run variance.

**First run was Home 72 / A11y 92.** Fixes, in order:
1. **Preloader rebuilt to stop hurting LCP.** It held a duplicate hero `<img>` that only became visible on exit, so it became the LCP element (+1.6 s render delay, 5.4 s simulated). Now the overlay is the box-shadow of the aperture itself; on exit the aperture scales to the viewport and the *real* page shows through. No duplicate image; inner pages reveal themselves the same way. Home LCP 5.4 s → 0.9 s.
2. **Preloader only plays when a session starts on Home.** Landing directly on an inner page (e.g. from search) skips it and marks the session. A contractor visitor arriving on /services shouldn't wait 2.5 s; the brand moment belongs to the homepage. (Logged as a decision; easy to revert in `layout.tsx`'s inline script.)
3. Above-the-fold images on Services/Projects/About: `priority` (eager + high fetch priority), preloaded in `<head>`, and **no clip-path reveal** (they keep the 1.15 → 1 scale-in), so they paint from HTML instead of waiting for JS.
4. Dropped the unused Newsreader italic (−140 KB) and stopped preloading the 129 KB variable serif, so it doesn't compete with the LCP image. The size-adjusted fallback keeps CLS at ~0.
5. LightDrift animated `left`/`top`, which caused a 0.12 CLS on Contact. It's now transform-only.
6. A11y: SplitText `aria: 'none'` (its default put `aria-label` on `<p>`, which isn't allowed); project-card links no longer override their visible text with `aria-label`; Prev → "Previous" so labels contain the visible text; Contact `<dl>` restructured (dt/dd pairs as direct `div` children); footer contact links got ≥24 px tap targets; project filter buttons use `ink-60` instead of 60% opacity (was 4.39:1).
7. While re-checking the preloader frames, found that the hero headline was visible through the opening aperture. `RevealText immediate` now parks its lines below the masks until the preloader completes.

**Preloader timing** (`node scripts/qa-preloader.mjs`): progress 1.2 s min / 1.8 s max (hero image is cached locally, so 1.2 s), then a 0.2 s fade + 0.9 s aperture exit. The overlay is removed ≈2.5 s after navigation. Same-session reload: skipped (no paint). Reduced motion: removed ≈0.5 s after navigation (300 ms fade).

---

## Phase 8 — QA + morning report

**Section 14 checklist**

| Item | Result | Evidence |
|---|---|---|
| Preloader once per session, 1.2–1.8s, smooth aperture; reduced motion → fade | ✅ progress 1.2s (local) then 0.2s fade + 0.9s aperture exit; same-session reload skips with no paint; inner-page landings skip; reduced motion = 300ms fade | `qa/preloader/results.txt`, frame sequences `qa/preloader/1440-*.png`, `390-*.png`, `reduced-*.png` |
| Hero placeholder image + dev badge; `videoSrc` renders the video | ✅ | `qa/interactions/results.txt` (dev-only route `/dev/hero-video`, 404 in production) |
| Header hide/show + solid on scroll; mobile menu open/close, focus trap, Escape | ✅ | `qa/interactions/results.txt`, `qa/interactions/mobile-menu-open.png` |
| Sticky call bar after hero, hidden with menu open | ✅ | `qa/interactions/mobile-sticky-bar.png` |
| Every page has tap-to-call + quote CTA | ✅ all 6 | `qa/interactions/results.txt` |
| Reveals fire once; no ScrollTrigger errors after navigating between pages | ✅ zero console errors across client-side navigation of all pages | `qa/interactions/results.txt`, `qa/screens/console-errors.txt` |
| Projects filter animates with Flip; gallery swipes on mobile | ✅ (`01 / 03 → 02 / 03` via touch swipe) | `qa/interactions/projects-filter-commercial.png`, `mobile-gallery-after-swipe.png` |
| Form validates, all states, honeypot | ✅ 11/11 | `qa/form/results.txt`, `qa/form/*.png` |
| `npm run build` with no TS/ESLint errors | ✅ | — |
| Lighthouse targets | ✅ all pages ≥ 90 / 100 / 100 / 100 (three pages exactly 90) | `qa/lighthouse/*.report.html`, Phase 7 table |
| Placeholder grep copied into MORNING_REPORT | ✅ | `MORNING_REPORT.md` |
| Lenval vs ours side by side | ✅ | `qa/compare/home-desktop.jpg`, `home-mobile.jpg` |

Screenshots at 1440 / 1024 / 768 / 390 for all six pages: `qa/screens/<width>/<page>-NN.jpg` (dev server, so dev badges and banners are visible).

**Where ours deliberately differs from Lenval** (see `qa/compare/`)
- **Hero:** Lenval puts a 3-line title bottom-right over a video with corner metadata. Ours is bottom-left headline + bottom-right subline and two CTAs (quote + phone), because the site has to convert.
- **Header:** Lenval centres a logo with nav links left and "Let's talk" right. Ours is wordmark left, nav, then **phone + Get a Quote** right.
- **Preloader:** Lenval runs ~6s with a 12-column grid, a staggered title and "Loading 31%". Ours is a 1.2–1.8s skylight aperture with daylight glow, then the opening grows onto the page.
- **About/intro:** Lenval puts an inline label inside a big serif paragraph. Ours is a sticky headline left and a tall offset image right, with LightDrift.
- **Projects:** Lenval uses full-bleed video project panels with scrub. Ours is a magazine spread (wide lead, then two offset cards) and a Flip-filtered editorial grid.
- **Services/process:** Lenval uses tabs (1.0–4.0) with a sketch scene. Ours is a sticky step panel with daylight counter chips and scrolling portrait images.
- **Closing CTA:** Lenval's CTA is a quote over imagery. Ours is the dusk image opening through the aperture, with quote + phone CTAs.
- **Mobile:** we add a sticky Call / Free Quote bar. Lenval has none.
- **Shared with Lenval (by design, per brief):** colour tokens, type scale and line-heights, 12/4-column grid and gutters, eases and durations, line-mask reveals, per-character text-roll hovers, square corners, solid-ink menu.

**Decisions**
- QA screenshots are JPEG (q72) to keep the repo small; Lenval references stay PNG.
- `scripts/qa-*.mjs` are kept in the repo so the client's dev can re-run the checklist.
