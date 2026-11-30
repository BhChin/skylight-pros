# Skylight Pros — Website Build Brief (for Claude Code)

> **Read this whole file before doing anything.** The person who wrote it is asleep while you work. Follow the "How to work" rules. Do not wait for review between phases: make reasonable decisions, log them, and keep going.

---

## 0. How to work (unattended run)

1. **Work in phases** (Section 1) and complete them in order.
2. **Use git with this repo: `https://github.com/BhChin/skylight-pros.git`.**
   - If the folder isn't a git repo yet, run `git init` and add that URL as `origin`. If it already has an `origin`, make sure it points to that URL.
   - Run `git fetch origin`. **If the remote is empty** (no branches), work on `main` and push to `origin main`. **If the remote already has commits**, don't touch `main`: create a branch `overnight-build` from the remote's default branch, work there, and push only that branch.
   - Commit at the end of every phase with a clear message (`phase 2: design system + tokens`), then push.
   - Never force-push, rewrite history, or delete branches. If a push fails (for example, auth), keep committing locally, log the error, and carry on.
3. **Keep a log.** Maintain `BUILD_LOG.md` at the repo root. For each phase, record:
   - what you built
   - decisions you made on your own, and why
   - anything you couldn't do
   - open questions for the client
4. **Don't stop on ambiguity.** If something is unclear, pick the option most consistent with this brief, log it under "Decisions," and continue. Stop only for true blockers, such as a broken install you can't fix. Log those too.
5. **Don't deploy.** No `vercel` commands and no Cloudflare deploys. The only remote action allowed is pushing to the GitHub repo above. (If that repo is connected to Vercel, a push may create a preview deploy automatically. That's fine.)
6. **Don't buy, sign up for, or add paid services or fonts.** Stub anything that needs an API key behind an environment variable (see Section 11).
7. **Copy rules.** Match lenvalproperties.com's design tokens and motion exactly: type scale, spacing, colors, easing, timing. **Design our own section layouts and write our own copy.** Use Lenval screenshots for rhythm and feel, not as templates to replicate. Never copy Lenval's text, images, video, logos, or code.
8. **Finish with a morning report.** When everything is done (or you're blocked), write `MORNING_REPORT.md`:
   - what's done
   - how to run it (`npm run dev`)
   - what to review first
   - every placeholder still in the site
   - the open questions list

---

## 1. Work order

| Phase | What | Output |
|---|---|---|
| 0 | Repo setup + unpack images | git remote set, images in `public/images/` with correct names |
| 1 | Capture Lenval reference | `/reference/*.png`, `design-tokens.md` |
| 2 | Scaffold + design system | Next.js project, Tailwind config from tokens, fonts, global styles |
| 3 | Global components | Preloader, header, mobile menu, sticky call bar, footer, buttons, reveal utilities, smooth scroll |
| 4 | Homepage | All homepage sections with motion |
| 5 | Inner pages | Services, Projects (index + detail), About, Contact |
| 6 | Forms, SEO, local schema | Working quote form (stubbed delivery), metadata, sitemap, robots, JSON-LD |
| 7 | Image pipeline + performance pass | Optimized images, Lighthouse fixes |
| 8 | QA + morning report | Checklist in Section 14, `MORNING_REPORT.md` |

---

## 2. Project context

**Client:** Skylight Pros (current site: skylightpros.com), a family-run skylight company serving San Diego County, residential and commercial.

**Services (from their current site):**
- Skylight installation
- Skylight replacement
- Skylight repair
- Custom skylight design and new-cut installations
- VELUX skylights and sun tunnels
- Accessories (shades, blinds, controls)

Their in-house team handles consultation, layout, installation, and finish work.

**Contact (real; use exactly):**
- Phone: (619) 339-9850 → `tel:+16193399850`
- Email: carlton@skylightpros.com
- Address: 4848 Ronson Court, Unit E, San Diego, CA 92111

**Trust signals on the current site:**
- Certified VELUX specialist
- BBB Accredited Business
- Google Reviews and Angi
- "Award Winning" badge (keep the wording vague; we don't know which award)

**Testimonials:** four real reviews on the current site from Jessica Ramirez, Joe Duncan, Michael R., and Heather. Fetch skylightpros.com and copy their exact text. Show each once; the current site duplicates them. If you can't fetch the site, use clearly marked placeholder quotes with those names, and log it.

**Goal:** a luxury, editorial site that feels like Lenval but converts like a contractor site. Every page must make calling or requesting a quote effortless.

---

## 2a. Phase 0 — Repo setup and images

1. Set up git as described in Section 0, rule 2.
2. Find the **zip file of images** in the project folder. Unzip it into a temporary folder (`/tmp/skylight-images` or `.images-tmp/`, which must be gitignored).
3. Copy each image into `public/images/` under the names in Section 10. The zip probably uses Runway's filenames, which come from the generation prompts. Map them like this:

| Runway filename starts with… | Rename to |
|---|---|
| `Wide-angle architectural interior photograph of a refined mo` (or `Wide_angle_…`) | `01-hero-PLACEHOLDER-replace-with-video.png` |
| `Quiet editorial detail photograph` | `02-about.png` |
| `Architectural interior photograph of a modern luxury kitchen` | `03-project-kitchen-REPLACE-real-photo.png` |
| `Architectural interior photograph of a serene modern living` | `04-project-living-REPLACE-real-photo.png` |
| `Architectural interior photograph of an upscale boutique com` | `05-project-commercial-REPLACE-real-photo.png` |
| `Overhead still-life photograph on a pale white-oak table` | `06-process-01-consultation.png` |
| `Close-up photograph of a white architectural massing model` | `07-process-02-layout.png` |
| `Looking straight up through a deep` | `08-process-03-installation.png` |
| `Detail photograph of a finished flat skylight` | `09-process-04-finish.png` |
| `Cinematic dusk architectural photograph` | `10-cta-dusk.png` |

   If the names don't match, **look at each image** and match it by the content descriptions in Section 10. Pixel sizes help too:
   - hero: 5504×3072
   - dusk CTA: 2752×1536
   - the three projects: 2400×1792
   - about and the four process images: 1792×2400

   Log the final mapping in `BUILD_LOG.md`. If an image is missing, use the gradient-placeholder fallback in Section 10.
4. **Keep the raw files out of git.** The source PNGs total ~75 MB; the hero alone is ~17 MB. Add these to `.gitignore`:
   - the zip
   - the temp folder
   - the raw PNGs in `public/images/*.png`

   Commit only the optimized outputs from the Section 10 pipeline (`public/images/optimized/`) and the manifest. Note in `MORNING_REPORT.md` that the raw originals live only on this machine, and that the person should back them up (Runway also keeps copies).
5. Commit and push.

---

## 3. Phase 1 — Reference capture

Use Playwright (install it as a dev dependency or use `npx playwright`).

1. Open https://lenvalproperties.com at **1440×900** and **390×844**.
2. Wait for the preloader to finish, then dismiss the cookie banner (click Decline).
3. Scroll the full page slowly so scroll-triggered animations fire, and take a screenshot of each section into `/reference/desktop/` and `/reference/mobile/`.
4. Record the preloader as a sequence of screenshots every ~150ms, from page load to reveal, into `/reference/preloader/`.
5. Open the menu and screenshot the menu overlay.
6. Visit the About, Projects and Contact pages and screenshot them too.
7. Extract computed styles with `page.evaluate` + `getComputedStyle` and write them to `design-tokens.md`:
   - **Type:** for each distinct text style (look at the classes they use, such as `h1`, `h2`, `p1`, `l1`), record font family, size, line height, letter spacing, weight, text transform, and color. Do this at both breakpoints.
   - **Spacing:** section padding (top/bottom), container max width and side padding, and gaps between label → heading → paragraph → button.
   - **Grid:** number of columns and the column gap.
   - **Images:** aspect ratios and border radius (probably 0; confirm).
   - **Buttons/links:** padding, border, background, font, and the hover behavior. The duplicated text, like "MENU/MENU", indicates a text-roll hover.
   - **Colors:** confirm against Section 4 and add any that are missing.
   - **Motion:** look in their JS for GSAP `CustomEase.create(...)` definitions, durations, and stagger values. Log any you find. If nothing can be found, use the defaults in Section 9.
8. Commit.

Known values (already measured):
- Fonts are Financier Display (headings, 400) and Helvetica Now Display (400 body, 500 muted uppercase, 700 uppercase labels).
- Libraries are GSAP, ScrollTrigger, SplitText, CustomEase, Flip, Lenis, Swiper and Lottie.
- The site is built on Webflow.

---

## 4. Design system

### Colors
| Token | Value | Use |
|---|---|---|
| `ink` | `#211A19` | Dark sections, dark text |
| `cream` | `#F9F4EE` | Light sections, text on dark |
| `cream-50` | `rgba(249,244,238,0.5)` | Muted labels/sublines on dark |
| `cream-30` | `rgba(249,244,238,0.3)` | Dividers/borders on dark |
| `cream-5` | `rgba(249,244,238,0.05)` | Subtle panels on dark |
| `ink-10` | `rgba(33,26,25,0.1)` | Dividers on light |
| `oxblood-80` | `rgba(38,16,13,0.8)` | Menu overlay, image overlays |
| `shade-60` | `rgba(0,0,0,0.6)` | Gradients behind text on images |
| `daylight` | `#E8C9A0` (adjust to taste) | **Our signature accent**: warm sunlight. Use sparingly: preloader glow, the active state of the step counter, a thin underline on hover, focus rings. Never for large fills. |

Sections alternate `ink` and `cream`. Open dark with the hero, then go light for the intro.

### Typography
Lenval's fonts are paid licenses, so use free near-matches via `next/font/google`:
- **Display serif** (headings): `Newsreader`, using the display optical size. If it looks too bookish next to the Financier screenshots, try `Instrument Serif` and log which you chose.
- **Sans** (body, labels, buttons): `Inter Tight`.

Define the fonts in **one file** (`src/lib/fonts.ts`) and expose them as CSS variables (`--font-display`, `--font-sans`). The client may buy Financier and Helvetica Now later, so swapping fonts must be a one-file change.

The **type scale must come from the Phase 1 measurements.** Use `clamp()` between the mobile and desktop values.

Name the text styles after Lenval's roles:
| Style | Font | Notes |
|---|---|---|
| `display-xl` | Serif | Hero headline |
| `display-lg` | Serif | Section headlines |
| `display-md` | Serif | Card titles, process step titles |
| `body-lg` | Sans | Intro paragraphs |
| `body` | Sans | Normal paragraphs |
| `label` | Sans, 700, uppercase | Small labels above headings, location tags |
| `label-muted` | Sans, 500, uppercase | `cream-50` / `ink` at 50% |

Headline pattern used everywhere: tiny bold uppercase label, then a large serif headline (often broken onto several short lines with manual `<br/>`s), then a short sans paragraph, then a text-roll link or button. Leave lots of whitespace.

### Layout
- Use the container width, side padding, grid and section padding exactly as measured.
- Corners are square unless the measurements say otherwise.
- Images are full-bleed or large-format. No small thumbnails, no rounded cards, no drop shadows.

### Signature touches (what makes it ours, not Lenval's)
1. **Light motif.** A very subtle, slow-moving soft shadow and light texture: a blurred rectangle of warm light, like a skylight's patch of sun, drifting slowly across a few cream sections, driven by scroll (GSAP ScrollTrigger, `scrub`). Use at most 2–3 sections. Implement it as an absolutely positioned div with a radial/linear gradient in `daylight` at low opacity (≈0.08–0.15) and `mix-blend-mode: multiply` or `soft-light`. It must never reduce text contrast.
2. **The skylight aperture** in the preloader (Section 7), reused as a motif. The closing CTA image reveals through a rectangular aperture that grows on scroll.
3. The `daylight` accent color.

---

## 5. Stack and structure

- Next.js 14 (App Router), TypeScript (strict), Tailwind CSS
- `gsap` from npm. ScrollTrigger, SplitText, CustomEase and Flip are included free in current GSAP versions; register only the plugins you use.
- `lenis` for smooth scroll, synced to ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)`, GSAP ticker drives `lenis.raf`).
- `swiper` for the project gallery only.
- `zod` for form validation.
- Deploy target is Cloudflare in production (Vercel for previews). Keep server code edge-compatible: route handlers with no Node-only APIs.

```
src/
  app/
    layout.tsx            # fonts, SmoothScroll, Preloader, Header, StickyCallBar, Footer
    page.tsx              # Home
    services/page.tsx
    projects/page.tsx
    projects/[slug]/page.tsx
    about/page.tsx
    contact/page.tsx
    api/quote/route.ts
    sitemap.ts
    robots.ts
  components/
    layout/   Header, MobileMenu, StickyCallBar, Footer
    motion/   SmoothScroll, RevealText, RevealImage, Parallax, LightDrift, Aperture
    ui/       Button (text-roll), SectionLabel, Divider
    home/     Hero, Intro, TrustStrip, FeaturedProjects, Process, Testimonials, ClosingCTA
    preloader/Preloader
    forms/    QuoteForm
  content/    site.ts (contact info, nav), projects.ts, services.ts, testimonials.ts, process.ts
  lib/        fonts.ts, gsap.ts (registers plugins once), seo.ts
scripts/
  optimize-images.mjs
```

Put all copy and data in `src/content/*.ts`, never hardcoded in components, so the client's edits are one-file changes.

---

## 6. Global components

**Header**
- Transparent over the hero, turning solid `ink` (or `cream` on light pages) after ~80px of scroll.
- Hides on scroll down and reappears on scroll up.
- Desktop: logo wordmark (text "SKYLIGHT PROS" set in `label` style until a real logo exists; log it as a placeholder), then links (Services, Projects, About, Contact), then the phone number as a text link, then a "Get a Quote" button.
- Mobile: wordmark + "MENU" text-roll button.

**MobileMenu**
- Full-screen overlay in `oxblood-80` over a blurred backdrop, or solid `ink`; match the menu screenshot from Phase 1.
- Large serif links staggered in, phone and email at the bottom, and a "CLOSE" text-roll button.
- Traps focus; Escape closes it.

**StickyCallBar** (mobile only, < 768px)
- Fixed to the bottom with two equal buttons, "Call" (tel link) and "Free Quote" (→ /contact).
- Appears after the hero scrolls out of view. Hide it while the menu is open.

**Footer** (`ink`)
- Large serif line ("Let the light in.").
- Nav links, contact block, service area ("Serving all of San Diego County"), trust logos as text badges until real logo files exist (placeholder), © year, Privacy and Terms links (stub pages are fine; mark as placeholders).

**Button / link (text roll)**
- The label is duplicated in a vertical overflow-hidden wrapper. On hover, the first copy slides up and out while the second slides in.
- Variants: solid (`cream` on `ink`, or the inverse) and text-only with an underline.
- Respect `prefers-reduced-motion`: swap the roll for a color change.

**RevealText**
- Splits lines (SplitText `type: "lines"`, with a mask wrapper per line) and slides each line up from `yPercent: 110` with a stagger.
- Fires once at `top 85%`.

**RevealImage**
- `clip-path: inset(100% 0 0 0)` → `inset(0)` while the inner image scales `1.15 → 1`.
- Fires once.

**Parallax** — inner image moves `yPercent -8 → 8` with `scrub` on large images.

---

## 7. Preloader (required)

Lenval-style, but short and ours.

**Behavior**
- Shows on the **first page load of a session only** (`sessionStorage` flag). Client-side navigation and later visits in the same session skip it.
- **Duration:** progress is tied to real loading of the hero image (track `onload` of the hero `<img>` or preload it with `new Image()`), with a **minimum of 1.2s** (so it doesn't flash) and a **hard maximum of 1.8s**. At 1.8s, finish regardless.
- If `prefers-reduced-motion: reduce` is set, skip the counter animation and do a 300ms fade.
- Locks scroll while visible (`lenis.stop()`, then `lenis.start()` after).
- Must not delay the page's HTML, so search engines and Lighthouse still see content. Render the overlay on the client on top of fully rendered content, and don't hide content from server output.

**Visuals**
- Full-screen `ink` background.
- Center: a small, thin-bordered rectangle (the **skylight aperture**, ~120×80px desktop, ~90×60px mobile, 1px `cream-30` border). Inside it, a soft `daylight` glow whose opacity rises with progress.
- Below the aperture: a percentage counter in `label` style (`000` → `100`, zero-padded, tabular numbers).
- Bottom-left: tagline in `label-muted`, "LET THE LIGHT IN". Bottom-right: "SAN DIEGO COUNTY".

**Exit animation (~0.9s, `power3.inOut` or the measured Lenval ease)**
1. The counter and text fade out (0.2s).
2. The aperture expands from its rectangle to the full viewport by animating `clip-path` on a layer that contains the hero image. The hero appears through the growing skylight while the `ink` background stays around it until it fills the screen.
3. The overlay is removed, and the hero headline then runs its own line reveal (Section 8.1).

Build it as `components/preloader/Preloader.tsx`, mounted once in the root layout, and expose an `onComplete` event or context so the hero waits before animating.

---

## 8. Pages

Copy below is **draft copy**: original, not Lenval's. Use it as written unless it breaks a layout, and log any changes.

### 8.1 Home

**1. Hero** (dark, full viewport)
- Media: `posterSrc="/images/01-hero-PLACEHOLDER-replace-with-video"`, with the optional `videoSrc` prop unused for now.
  - Leave `// TODO(hero-video): replace placeholder image with hero video from Runway (muted, loop, playsInline, poster = current image)`.
  - Implement the video path anyway: `<video>` with `autoPlay muted loop playsInline preload="metadata" poster>`. It should render when `videoSrc` is passed.
  - In development only (`process.env.NODE_ENV === 'development'`), show a small fixed badge in the corner: "PLACEHOLDER — replace with video".
- `shade-60` gradient from the bottom for legibility.
- Label: "SAN DIEGO COUNTY · SINCE [YEARS TBD]". If the years are unknown, drop the second part and log it.
- Headline (`display-xl`, 2–3 lines): "Bringing Light / Into Every Space"
- Subline (`body-lg`, max ~40ch): "Custom skylight design, installation and repair. Planned, built and finished by our own team."
- CTAs: "Get a Free Quote" (solid) and "(619) 339-9850" (text link).
- Scroll cue bottom-center: "SCROLL TO EXPLORE" with a thin animated line.
- Motion: slow scale `1.08 → 1` on the hero media over ~2.5s after the preloader, then the headline line reveal.

**2. Intro** (cream, with LightDrift)
- Asymmetric two-column layout. Left: label "OUR APPROACH" and serif headline "Daylight, / designed around / how you live." Right: `02-about` image (RevealImage + Parallax), with a paragraph below it.
- Paragraph: "A skylight should feel like it was always part of the house. We study how sun moves through your rooms, design the right opening, and handle every step in-house, from the first measurement to the final trim."
- Link: "About us" → /about

**3. Trust strip** (cream, a thin row with dividers)
- Items (label style, separated by `ink-10` hairlines): "CERTIFIED VELUX SPECIALIST", "BBB ACCREDITED", "[YEARS TBD]+ YEARS", "RESIDENTIAL & COMMERCIAL", "SAN DIEGO COUNTY".
- Hide the years item until it's confirmed and mark it as a TODO.

**4. Featured projects** (dark)
- Label "SELECTED WORK", headline "Rooms / Transformed / by Light".
- Three large project cards in a layout of our own. For example: one full-width card, then two side-by-side cards offset vertically, à la an editorial magazine spread.
- Each card: image (RevealImage), project name in `display-md`, location in `label`, and "View project" text-roll link.
- Data from `content/projects.ts`, three projects:
  - Kitchen: "Kitchen Skylights", "DEL MAR", image `03-project-kitchen-REPLACE-real-photo`
  - Living room: "Vaulted Living Room", "RANCHO SANTA FE", image `04-project-living-REPLACE-real-photo`
  - Commercial: "Showroom Ridge Light", "LITTLE ITALY", image `05-project-commercial-REPLACE-real-photo`
  - **All three names and locations are placeholders**: mark each with `placeholder: true` in the data and a `// TODO(replace): real project` comment.
- "View all projects" → /projects

**5. Process** (cream)
- Label "HOW WE WORK", headline "Four Steps / to Better Light".
- Four numbered steps. Desktop suggestion: sticky left column with the big step number and title that updates as you scroll, while the right column scrolls through the images. Or design your own; it should not be a copy of Lenval's services layout.
- The active step number uses the `daylight` accent.

| # | Title | Text | Image |
|---|---|---|---|
| 01 | Consultation | We visit, measure, and talk through how you use the space, what light you want, and when you want it. | `06-process-01-consultation` |
| 02 | Layout & Design | We plan the size, placement and type of skylight or sun tunnel around your roof structure and the path of the sun. | `07-process-02-layout` |
| 03 | Installation | Our own crew cuts, frames, flashes and seals each opening for a watertight, code-compliant install. | `08-process-03-installation` |
| 04 | Finish | Drywall, trim, paint and shades, done by us, so the skylight looks original to the home. | `09-process-04-finish` |

- Each step ends with a "Start with a consultation" text-roll link → /contact.

**6. Testimonials** (dark)
- Label "CLIENT WORDS".
- One large serif quote at a time (`display-md`), with name in `label` and a small "GOOGLE REVIEW" label if the source is known.
- Prev/next text buttons and a progress indicator (01 / 04). Crossfade between quotes plus a line reveal.
- Data from `content/testimonials.ts`, using the real text fetched from the current site.

**7. Closing CTA** (full-bleed image)
- `10-cta-dusk` revealed through the aperture motif: a rectangle in the center grows to full-bleed as the section scrolls into view (`scrub`).
- Headline over the image: "Ready to / Let the Light In?"
- Subline: "Free consultations across San Diego County."
- CTAs: "Get a Free Quote" (solid cream) and the phone number.

### 8.2 Services (`/services`)
- Hero (shorter, ~60vh, cream) with label "SERVICES" and headline "Everything / Skylights".
- Six service blocks from `content/services.ts`: Installation, Replacement, Repair, Custom & New-Cut, Sun Tunnels, Accessories.
  - Each block: number, serif title, 2–3 sentence description, 3–4 bullet details, and an image. Reuse the existing images sensibly and log which are reused.
  - Write accurate, general copy. **Don't invent warranties, prices, certifications, or time guarantees.**
- Below the services: a repair callout band (dark), "Leaking or damaged skylight?", with the phone number in large type.
- Closing CTA.

### 8.3 Projects (`/projects`, `/projects/[slug]`)
- Index: label + headline, then a grid of the three placeholder projects in an editorial asymmetric grid. Above the grid, a filter row (All / Residential / Commercial) that animates layout changes with GSAP Flip.
- Detail page:
  - full-bleed hero image
  - project name, location, and type (skylight type/count) in a small spec table
  - short story paragraph
  - Swiper gallery with prev/next and "01 / 0N"
  - next-project link
  - closing CTA
- In development only, show a visible banner on the detail pages: "PLACEHOLDER PROJECT: replace with real job photos before launch."

### 8.4 About (`/about`)
- Hero: label "ABOUT", headline "A Family Business / Built on Light".
- Story section: family-run, in-house team, San Diego County, VELUX certified. Keep claims to what's listed in Section 2; mark the years as TBD.
- Values: three short items (Craft, Clean Work, No Leaks), drawn from themes in their real reviews: professionalism, cleanliness, no leaks.
- Trust strip, a testimonial, then the closing CTA.

### 8.5 Contact (`/contact`)
- Two columns. Left: label "GET IN TOUCH", headline "Speak / With Us", then phone (large), email, address, service area and a hours placeholder ("Hours: TBD", logged). Right: the QuoteForm.
- **Don't** use Lenval's "Get in Touch / Speak Directly" wording exactly. The labels above are close but our own; vary them if they feel too similar.

---

## 9. Motion defaults (if Phase 1 can't find Lenval's values)

- Main ease: `CustomEase.create("lux", "0.65, 0, 0.35, 1")`; for reveals use `power4.out`.
- Line reveal: duration 1.1s, stagger 0.08s, `yPercent: 110 → 0`.
- Image reveal: 1.4s, clip from the bottom, inner scale 1.15 → 1.
- Parallax: `yPercent -8 → 8`, `scrub: true`.
- Lenis: `lerp: 0.1`, `smoothWheel: true`. Disable smooth scroll on touch devices (Lenis default).
- Hover text roll: 0.45s, `power3.out`.
- Always: `prefers-reduced-motion` turns off parallax, LightDrift, the aperture scrub (show the final state) and line splitting, leaving simple fades.
- Clean up every ScrollTrigger/timeline on unmount (`gsap.context()` + `ctx.revert()`). Re-run `ScrollTrigger.refresh()` after fonts load and after the preloader finishes.

---

## 10. Images

The source images are Runway AI generations, saved in `public/images/` with these names (PNG). **If any file is missing, generate a neutral gradient placeholder of the same name and ratio (warm cream → sand) with sharp, log it, and continue.**

| File | Content | Ratio | Used in | Status |
|---|---|---|---|---|
| `01-hero-PLACEHOLDER-replace-with-video.png` | Vaulted oak great room, three skylights, late-afternoon beams | 16:9 (5504px) | Home hero poster, preloader reveal | Temporary until hero video |
| `02-about.png` | Light across a plaster wall and oak bench | 3:4 | Home intro, About | Keep |
| `03-project-kitchen-REPLACE-real-photo.png` | Kitchen, two skylights over a travertine island | 4:3 | Featured project 1 | **Replace before launch** |
| `04-project-living-REPLACE-real-photo.png` | Vaulted living room, two skylights | 4:3 | Featured project 2 | **Replace before launch** |
| `05-project-commercial-REPLACE-real-photo.png` | Showroom with linear ridge skylight | 4:3 | Featured project 3 | **Replace before launch** |
| `06-process-01-consultation.png` | Plans, glass samples, tape measure | 3:4 | Process 01 | Keep |
| `07-process-02-layout.png` | White architectural model with skylight cutouts | 3:4 | Process 02 | Keep |
| `08-process-03-installation.png` | Looking up a white light well to blue sky | 3:4 | Process 03 | Keep |
| `09-process-04-finish.png` | Finished skylight, half-drawn linen shade | 3:4 | Process 04 | Keep |
| `10-cta-dusk.png` | Hillside home at dusk, skylights glowing | 16:9 | Closing CTA | Keep |

**Pipeline** (`scripts/optimize-images.mjs`, run with `npm run images`):
- Use `sharp` to output AVIF + WebP at widths 640, 1280, 1920, 2560 (hero also 3200) into `public/images/optimized/`.
- Generate a tiny blurred placeholder (base64, ~16px wide) per image into `src/content/image-manifest.json`.
- The raw PNGs are gitignored, so a fresh clone won't have them. The script must skip any image whose optimized outputs already exist, and print a warning (not fail) when a source is missing. `npm run build` must never depend on the raw PNGs.
- Build a small `<Picture>` component that uses the manifest to output `<picture>` with `srcset`/`sizes`, width/height (no layout shift), and the blur placeholder.
- **Don't rely on Next's built-in image optimizer** (production is on Cloudflare). Use `next.config` `images.unoptimized: true` together with our own pipeline.
- Hero image: `fetchpriority="high"`, preloaded in `<head>`. Everything else lazy.
- Alt text: describe the scene. Don't claim AI images are client projects in alt text.

---

## 11. Quote form

**Fields:**
| Field | Rules |
|---|---|
| Name | Required |
| Phone | Required, US format |
| Email | Optional, validated if present |
| City / ZIP | Required |
| Service | Select: Installation, Replacement, Repair, Custom / New-Cut, Sun Tunnel, Not sure |
| Property type | Residential / Commercial |
| Message | Optional |
| Hidden honeypot | Spam check |

**Behavior:**
- Validate on the client and the server with the same zod schema.
- POST to `/api/quote`.
- Delivery is **stubbed**:
  - If `RESEND_API_KEY` and `QUOTE_TO_EMAIL` env vars exist, send via Resend's REST API with `fetch` (edge-compatible).
  - Otherwise, log the payload and return success in development.
  - Add `.env.example` documenting both variables. Don't add real keys.
- States:
  - Idle; loading (button text roll → "Sending…")
  - Success, replacing the form: "Thank you. We'll call you within one business day." Log that this response-time promise needs client confirmation; if it's unconfirmed, use "We'll be in touch shortly."
  - Error: "Something went wrong. Please call us at (619) 339-9850."
- Accessible: labels, `aria-invalid`, error text linked with `aria-describedby`, focus moves to the first error.

---

## 12. SEO and local

- Per-page `metadata` (title template "%s | Skylight Pros San Diego", descriptions written for each page), Open Graph image (use the hero), canonical URLs (base URL from `NEXT_PUBLIC_SITE_URL`, default `https://www.skylightpros.com`).
- JSON-LD on Home and Contact: `HomeAndConstructionBusiness` (or `RoofingContractor`) with name, phone, address, `areaServed: "San Diego County, CA"`, and URL. **No fake ratings or review counts.**
- `sitemap.ts`, `robots.ts`.
- One `h1` per page, semantic sections, descriptive link text.

---

## 13. Accessibility and performance targets

- Lighthouse (mobile, production build): Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95. Run it with `npx lighthouse` against `npm run build && npm start` and record the scores in the log.
- Text contrast AA everywhere, including text over images (adjust the overlays if needed).
- Full keyboard navigation, visible focus states (`daylight` outline), skip-to-content link.
- No layout shift from fonts (`next/font` with `display: swap` and size-adjusted fallbacks) or images (explicit dimensions).
- The preloader must not hurt LCP measurably. If it does, shorten it and log it.

---

## 14. QA checklist (Phase 8)

Test at 1440, 1024, 768 and 390 widths. Use Playwright screenshots into `/qa/` so the reviewer can flip through them in the morning.

- [ ] Preloader runs once per session, stays between 1.2s and 1.8s, and the aperture reveal is smooth. Reduced motion → simple fade.
- [ ] The hero shows the placeholder image and the dev badge; passing `videoSrc` renders the video.
- [ ] Header hide/show and solid-on-scroll work; mobile menu opens and closes, traps focus, and Escape works.
- [ ] Sticky call bar shows on mobile after the hero and hides while the menu is open.
- [ ] Every page has a tap-to-call link and a quote CTA.
- [ ] All reveals fire once; no ScrollTrigger errors in the console after navigating between pages.
- [ ] Projects filter animates with Flip; gallery swipes on mobile.
- [ ] Form validates, shows all states, and the honeypot works.
- [ ] `npm run build` passes with no TypeScript or ESLint errors.
- [ ] Lighthouse targets met (or the gaps are explained in the log).
- [ ] `grep -rn "TODO(replace)\|TODO(hero-video)\|placeholder: true" src` lists every placeholder. Copy that list into `MORNING_REPORT.md`.
- [ ] Put Lenval screenshots and ours side by side for the homepage (`/qa/compare/`). Note in the log where ours deliberately differs.

---

## 15. Open questions for the client (log these; don't invent answers)

1. Years in business: the current site says both "20+" and "30+".
2. Real photos for the three featured projects, and ideally more jobs for the gallery.
3. A real logo file (SVG) and trust badge files (VELUX, BBB).
4. Business hours.
5. Whether to keep a "Retail" page (the current site links one).
6. Which award the "Award Winning" badge refers to.
7. Who receives quote form submissions, and the promised response time.
8. Whether they'll license Financier Display and Helvetica Now, or stay with the free near-matches.
9. The hero video (coming from Runway later).
