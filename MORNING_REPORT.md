# Morning report — Skylight Pros site (overnight build)

> **Design Pass 2 is done too** (see `BUILD_LOG.md` → "Design Pass 2" and `qa/pass-2/`):
> - Lenval-style header with a centred wordmark.
> - A composition system: split headlines and an inline-label statement, and no two consecutive sections share a text placement, on any page.
> - New "Designed Around the Sun" section, with the line drawing wiped on as you scroll.
> - Swaying olive and skylight shadow overlays, site-wide grain, and warm glows on dark sections.
> - Testimonials verified as the real reviews.
> - Lighthouse still ≥ 90 on every page.


All nine phases (0–8) are done and pushed to `main` on https://github.com/BhChin/skylight-pros (private). Nothing is deployed. The full decision log is `BUILD_LOG.md`; the brief is in the repo as `BRIEF.md`.

## What's done

- **Next.js 14 site, 6 pages + 2 legal stubs:** Home, Services, Projects (index + 3 detail pages), About, Contact, plus Privacy and Terms stubs.
- **Design tokens measured on Lenval** (type, spacing, grid, colours, motion), in `design-tokens.md`. Highlights:
  - Real eases pulled from their GSAP script (`Out 0.25,1,0.5,1`; `InOut 0.75,0,0.25,1`), durations 0.4 / 0.8 / 1.2s, stagger 0.1.
  - 12-col / 14.4px-gap / 7.2px-gutter grid.
  - h1 57.6px at 0.75 line-height.
- **Signature motion:**
  - Aperture preloader (Home only, once per session, 1.2–1.8s progress then the skylight opens onto the real hero).
  - Line reveals, clip-path image reveals, parallax.
  - Scroll-driven LightDrift sun patches on cream sections.
  - The closing CTA revealed through a growing aperture.
  - Per-character text-roll hovers.
  - Lenis smooth scroll, GSAP Flip project filter, Swiper gallery.
- **Contractor conversion:** phone in the header, the hero, every CTA band and the footer; "Get a Quote" in the header; a sticky Call / Free Quote bar on mobile; repair band with a giant phone number on Services.
- **Quote form:** one zod schema shared by client and server, accessible errors, loading / success / error states, honeypot. Edge API route; delivery is stubbed until env vars are set.
- **SEO:** per-page titles, descriptions, canonicals and OG; `HomeAndConstructionBusiness` JSON-LD (no fake ratings); sitemap; robots.
- **Image pipeline:** `npm run images` makes AVIF/WebP at 4–5 widths plus blur placeholders. The raw PNGs are not in git.
- **Testimonials:** the four real reviews copied verbatim from skylightpros.com, each shown once.

### QA results

| Check | Result |
|---|---|
| `npm run build` / `lint` / `typecheck` | ✅ clean, no warnings |
| Lighthouse mobile (prod build): Home | Perf **98**, A11y **100**, BP **100**, SEO **100** |
| Services / Projects / About | Perf **90**, A11y/BP/SEO **100** (borderline; see below) |
| Project detail, Contact | Perf **100**, A11y/BP/SEO **100** |
| Interaction checks (`scripts/qa-interactions.mjs`) | **26/26 pass** |
| Form checks (`scripts/qa-form.mjs`) | **11/11 pass** |
| Preloader (`scripts/qa-preloader.mjs`) | ✅ overlay gone ≈2.5s after nav (1.2s progress + exit); same-session reload skipped; reduced motion ≈0.3s fade |

Section 14 checklist: every item is covered by the scripts above or the screenshots in `qa/`. Details in `BUILD_LOG.md` → Phase 8.

## How to run it

```bash
npm install
npm run dev          # http://localhost:3000 (dev build in .next-dev/)
```

Production check:

```bash
npm run build && npm start
bash scripts/lighthouse.sh http://localhost:3000
```

QA scripts need Google Chrome installed; they use it instead of Playwright's Chromium, which won't install on macOS 13:

```bash
node scripts/qa-interactions.mjs http://localhost:3000
node scripts/qa-form.mjs http://localhost:3000
node scripts/qa-preloader.mjs http://localhost:3000
node scripts/qa-shots.mjs http://localhost:3000 qa/screens /,/services 1440,390
```

Run the first two against `npm run dev`: they check dev-only badges and the `/dev/hero-video` test route.

Env vars: copy `.env.example` → `.env.local`. **Before launch, set `RESEND_API_KEY` + `QUOTE_TO_EMAIL`** (and a verified `QUOTE_FROM_EMAIL`). Without them, quote requests only reach the server log, even though the visitor sees "Thank you".

## What to review first

1. **The homepage first-visit experience.** Open a new private window and load `/`: the preloader, then the hero reveal. Frame-by-frame: `qa/preloader/1440-*.png`.
2. **Type choice: Newsreader** as the stand-in for Financier Display. Compare with `qa/compare/home-desktop.jpg`. If it feels too bookish, Instrument Serif is the fallback; that's a one-file change in `src/lib/fonts.ts`, plus the fallback `@font-face` in `globals.css`.
3. **Lenval's type sizes are small** (body 13.5px, labels 9.9px at 1440). I matched them exactly as briefed; for an older homeowner audience you may want +10–15%. Edit `tailwind.config.ts` → `fontSize`.
4. **Decisions I made on my own** that you might reverse:
   - The preloader only plays when a session **starts on Home**. Landing on /services from Google skips it, which was better for LCP and for leads.
   - The years badge and "SINCE …" are hidden until confirmed.
   - "GOOGLE REVIEW" labels are hidden because the current site doesn't name a source.
   - The active process step is a daylight *chip*, not daylight text (contrast).
5. **Copy:** Services descriptions (`src/content/services.ts`) and the three project stories are general, invented placeholder narratives. No warranties, prices or guarantees are claimed.

## Raw images (important)

The original Runway PNGs (~75 MB; the hero alone is 17 MB) are **gitignored and exist only on this machine**, in `public/images/*.png` and in `skylight_runway_images.zip`. **Back them up** (Runway also keeps copies). The optimized AVIF/WebP outputs and `src/content/image-manifest.json` *are* committed, so a fresh clone builds and runs without them.

## Every placeholder still in the site

From `grep -rn "TODO(replace)\|TODO(hero-video)\|placeholder: true" src`:

```
src/app/privacy/page.tsx:5:// TODO(replace): placeholder legal page — needs the client's real policy text before launch
src/app/terms/page.tsx:5:// TODO(replace): placeholder legal page — needs the client's real policy text before launch
src/content/projects.ts:1:// TODO(replace): all three projects are placeholders built on AI-generated imagery.
src/content/projects.ts:22:    // TODO(replace): real project
src/content/projects.ts:42:    placeholder: true,
src/content/projects.ts:45:    // TODO(replace): real project
src/content/projects.ts:65:    placeholder: true,
src/content/projects.ts:68:    // TODO(replace): real project
src/content/projects.ts:88:    placeholder: true,
src/content/site.ts:5:  // TODO(replace): real logo SVG. Until then the wordmark is set in the `label` text style.
src/content/site.ts:47:  // TODO(replace): swap text badges for real VELUX / BBB logo files
src/content/site.ts:63:    // TODO(replace): placeholder legal pages, need real policy text
src/content/home.ts:8:  // TODO(hero-video): replace placeholder image with hero video from Runway (muted, loop, playsInline, poster = current image)
src/components/home/Hero.tsx:19:// TODO(hero-video): replace placeholder image with hero video from Runway (muted, loop, playsInline, poster = current image)
src/components/layout/Footer.tsx:61:          {/* TODO(replace): text badges until real VELUX / BBB logo files exist */}
src/components/layout/Header.tsx:62:            {/* TODO(replace): real logo SVG — wordmark set in the label style until then */}
```

Also: `// TODO(shadow-video)` in `src/components/motion/ShadowOverlay.tsx`. A Runway loop of the shadows can replace the stills via its `videoSrc` prop.

Plus the client-input TODOs (`grep -rn "TODO(client)" src`):

```
src/app/contact/page.tsx:67:                {/* TODO(client): business hours (open question 4) */}
src/content/contact.ts:10:    // TODO(client): confirm promised response time (open question 7). Unconfirmed, so using the neutral version.
src/content/site.ts:23:  // TODO(client): business hours unknown (open question 4)
src/content/site.ts:25:  // TODO(client): years in business. Current site says both "20+" and "30+" (open question 1).
src/content/site.ts:53:    // TODO(client): confirm years, then this item renders automatically (see site.yearsInBusiness)
src/content/about.ts:11:      // TODO(client): years in business — add a line here once confirmed (open question 1)
src/components/home/TrustStrip.tsx:5:  // TODO(client): years item hidden until site.yearsInBusiness is confirmed (open question 1)
```

Also placeholder by nature:
- **All imagery is AI-generated (Runway).** The three project images are marked `REPLACE-real-photo` in their filenames. Alt text describes the scene and never claims a real job.
- **Hero is a still** (`01-hero-PLACEHOLDER-replace-with-video`). The `<video>` path is built and tested: pass `videoSrc` in `src/content/home.ts`. A dev-only badge marks it.
- **Project detail pages** show a dev-only banner, "PLACEHOLDER PROJECT: replace with real job photos before launch."
- **Wordmark** "SKYLIGHT PROS" stands in for the logo; trust badges are text, not logo files.
- **Privacy / Terms** are stub pages (`noindex`).
- **"Hours: TBD"** on Contact.

## Open questions for the client

1. **Years in business:** the current site says both "20+" and "30+". Set `site.yearsInBusiness` in `src/content/site.ts` and the hero label, trust strip and stats appear automatically.
2. **Real photos** for the three featured projects, ideally more jobs for the gallery, plus real project names, locations, skylight counts and short stories.
3. **Logo** as SVG, and the VELUX / BBB badge files.
4. **Business hours.**
5. **The "Retail" page** linked on the current site: keep it? Not built.
6. **The award** behind "Award Winning" (wording kept vague in the footer badges).
7. **Who receives quote submissions** (email address for `QUOTE_TO_EMAIL`) and the **promised response time**. The success message says "We'll be in touch shortly" until "within one business day" is confirmed.
8. **Fonts:** license Financier Display + Helvetica Now, or keep Newsreader + Inter Tight?
9. **Hero video** from Runway (muted loop). Drop it in `public/` and set `videoSrc`.
10. *(new)* **Testimonial source:** are the four reviews from Google? If so, set `source: 'GOOGLE REVIEW'` in `src/content/testimonials.ts` and the label shows.
11. *(new)* **Privacy policy and terms text.**

## Things I couldn't do / known gaps

- Lighthouse Performance on Services / Projects / About is **exactly 90**, at the threshold (±2 between runs). The remaining cost is the 129 KB variable Newsreader file (the optical-size axis is what gives the display cut) and Lantern's slow-4G simulation. Observed LCP unthrottled is ~0.1–0.2s. If it dips below 90 in CI, dropping the `opsz` axis gets ~70 KB back at the cost of the display cut.
- No tablet measurements from Lenval (the brief asked for 390 and 1440); tablet sizes interpolate.
- Above 1440px our type holds at desktop size; Lenval keeps scaling with the viewport.
- `reference/` holds third-party screenshots, fine in a private repo. **Remove it before making the repo public.**
