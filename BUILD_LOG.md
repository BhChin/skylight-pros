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
