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
