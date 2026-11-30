# Skylight Pros — Design Pass 2 (for Claude Code)

> Read this, then `skylight-pros-brief.md` for context. Same working rules as before (Section 0 of the main brief): commit per step, log decisions in `BUILD_LOG.md`, don't deploy, and push to the same branch you used before.

## The problem

The homepage looks like a template:
1. **Every text block starts at the same left edge.** The hero headline, intro, featured projects, process and closing CTA all sit flush-left in the container. The eye always knows where the next thing will be.
2. **Cream backgrounds are flat and empty.** Lenval's light sections always carry something: drifting leaf shadows, an architectural line drawing, grain. Ours have nothing.
3. **The header has the wordmark on the left.** Lenval centers the logo, with links on the left and actions on the right.

## What Lenval actually does (verified at 1440×900)

- **Hero:** headline in the **bottom-right**, over monochrome moving shadow footage.
- **Intro (dark):** a small image top-left. The main statement **starts in the right half**, with a small bold label sitting inline before the first word (a hanging indent). Two narrow sans paragraphs sit side by side below it, in the right half.
- **Split headlines:** one word in the left columns, the remaining lines in the right columns, each line **stepped further right**.
- **Projects:** full-bleed images with the title small, bottom-left.
- **Architecture section (cream):** a fine line drawing on the left, headline **centered-right**, palm shadows drifting across the whole section.
- **Quote:** large serif quote on the **right half** over a full-bleed photo.
- Leaf-shadow overlays appear on cream sections and move very slowly.

## Fix 1 — A composition system (no more default left alignment)

Use a 12-column grid. Add reusable pieces:

- `<SplitHeadline lines={[{ text, colStart, indent }]} />` renders each line of a serif headline at its own column start, with optional extra left indent (`indent` in `em`). Line reveals still work per line.
- `<InlineLabelParagraph label="OUR APPROACH">…</InlineLabelParagraph>` renders a large serif paragraph whose first line starts after a small bold uppercase label on the same baseline. Use a floated/inline label plus `text-indent`.
- Section placement props on a `<Section>` wrapper: `align="left|center|right|split"`.

**Rule:** no two consecutive sections may use the same text placement. Mix right-aligned, split, centered and inline-label sections.

Homepage placements (desktop; on mobile everything stacks left with small indents kept):

| Section | Placement |
|---|---|
| Hero | Headline **bottom-right** (cols 7–12), right-aligned or ragged-left. Label above it. CTAs stay **bottom-left** at small size, so the two corners balance. |
| Intro | Small image cols 1–3, near the top. Statement is an `InlineLabelParagraph` in cols 6–12. Two short sans paragraphs below it in cols 6–8 and 9–11. Remove the giant empty area. |
| Trust strip | Centered. |
| Featured projects | `SplitHeadline`: "Rooms" cols 1–4; "Transformed" col 7; "by Light" col 8, with indent. Cards: full-bleed image with the title small at bottom-left on two cards and **bottom-right** on one. |
| **New: Designed around the sun** (cream, between projects and process) | Line drawing (`sketch-house.svg`) on the left, cols 1–6. Headline "Designed / Around / the Sun" centered-right, cols 7–12, with a short paragraph about placing skylights by sun path, roof pitch and room use. Reveal the drawing on scroll. First inspect the SVG: if its paths are strokes, animate `stroke-dasharray`/`dashoffset` (scrubbed). If they're filled shapes (likely, since it's an AI vector), use a scrubbed `clip-path`/mask wipe from left to right instead. Recolor it to `ink` at ~70% opacity, and log which method you used. Olive shadow overlay across the whole section. |
| Process | **Mirror the current layout**: images on the left, sticky step number and title on the right. Headline right-aligned, cols 5–12. |
| Testimonials | Quote centered, large; name and source below. Skylight shadow overlay (inverted, see Fix 2). |
| Closing CTA | Headline and CTAs on the **right half** over the image, like Lenval's quote section. |

Also apply the "no repeats" rule to the inner pages.

## Fix 2 — Backgrounds with life

New assets (download them from Runway into `public/images/overlays/`; match the Runway filenames by their opening words):

| Runway filename starts with… | Save as | What it is |
|---|---|---|
| `Soft natural shadows of olive tree branches` | `shadow-olive.png` | Olive-leaf shadows on pure white |
| `Soft shadow pattern cast onto` | `shadow-skylight.png` | Skylight light-and-shadow on pure white |
| `Elegant fine-line architectural` | `sketch-house.svg` | Line drawing of a house with skylights |

If any is missing, log it and fall back to the CSS-only approach in the notes below.

**`<ShadowOverlay variant="olive|skylight" />`**
- Absolutely positioned and `pointer-events: none`, covering the section (bleeding past its edges is fine).
- Image with `mix-blend-mode: multiply` at opacity **0.35–0.55** on cream sections. Because the image is shadow-on-white, the white disappears and only the shadow shows.
- **Slow motion:** a gentle sway via GSAP timeline (`x` ±12px, `rotation` ±0.6°, `scale` 1.02↔1.05) over **18–30s**, yoyo, infinite. Add a tiny blur oscillation (0.5px↔1.2px) so it feels like leaves moving in wind. Also give it a light scroll parallax (`yPercent` −6→6, scrub).
- **On dark sections:** use the same image **inverted** (`filter: invert(1)`) with `mix-blend-mode: screen` at opacity **0.06–0.10**, so the shadows read as faint light.
- Placement: olive on Intro and "Designed around the sun"; skylight on Process (cream) and inverted on Testimonials. Never on more than two sections in a row.
- Optimize both overlays with the existing image pipeline (WebP, ~1920 wide is enough because they're soft).
- Reduced motion: overlays stay but stop moving.
- Later, a Runway video loop of these shadows can replace the still. Leave `// TODO(shadow-video)` in the component and support a `videoSrc` prop the same way the hero does.

**Grain:** add a site-wide fixed SVG-noise overlay (feTurbulence, baked into a small tiled PNG or a data-URI SVG) at **3–5% opacity**, `pointer-events: none`. It removes the flat digital look from every section, dark and cream.

**Dark sections:** add a very subtle radial gradient (a slightly lighter `#2A2120` toward one corner) so they aren't one flat color.

**CSS-only fallback** (if the PNGs are missing): blurred SVG ellipses and leaf shapes in `rgba(33,26,25,0.08)` with the same sway animation.

## Fix 3 — Header like Lenval's

- Desktop: **links on the left** (Services, Projects, About, Contact), **wordmark centered** ("SKYLIGHT PROS", letter-spaced like Lenval's logo), **phone + "Get a Quote" on the right**.
- Keep the scroll hide/show and the solid-on-scroll behavior. Mobile is unchanged.

## Fix 4 — Check the testimonials

The testimonial on the homepage ("Our kitchen used to feel like a cave…") must be one of the **real** reviews from skylightpros.com. If it was written by you, or the site couldn't be fetched:
- Fetch the site again and use the exact text.
- If you still can't, mark each quote `placeholder: true`, show a dev-only "PLACEHOLDER REVIEW" tag, and log it.

Never ship invented reviews.

## Done means

- At 1440 wide, take screenshots of every homepage section into `/qa/pass-2/`, next to the matching Lenval screenshots from `/reference/`.
- In `BUILD_LOG.md`, list each section's placement to show no two consecutive sections share one.
- The overlays are visible but subtle. Text contrast stays AA everywhere, so check text over shadows.
- Lighthouse performance still ≥ 90. The overlays are compressed WebP and lazy-loaded below the fold.
- Commit and push.
