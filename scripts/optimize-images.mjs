// Image pipeline: public/images/*.png  →  public/images/optimized/{name}-{w}.{avif,webp}
// plus a blur placeholder + intrinsic size per image in src/content/image-manifest.json.
//
// Raw PNGs are gitignored. On a fresh clone they won't exist: this script then keeps the
// existing manifest entry and outputs, prints a warning, and exits 0. `npm run build` never runs it.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'public/images');
const OUT = path.join(SRC, 'optimized');
const MANIFEST = path.join(ROOT, 'src/content/image-manifest.json');

const IMAGES = [
  { name: '01-hero-PLACEHOLDER-replace-with-video', ratio: [16, 9], hero: true },
  // first frame of public/videos/hero.mp4: the hero's first paint / LCP and its still fallback
  { name: '01-hero-video-poster', ratio: [16, 9], hero: true },
  // Pass 4: phone art-direction crop of the poster (scripts/make-hero-portrait.mjs)
  { name: '01-hero-poster-portrait', ratio: [9, 19.5], widths: [640, 960] },
  { name: '02-about', ratio: [3, 4] },
  { name: '03-project-kitchen-REPLACE-real-photo', ratio: [4, 3] },
  { name: '04-project-living-REPLACE-real-photo', ratio: [4, 3] },
  { name: '05-project-commercial-REPLACE-real-photo', ratio: [4, 3] },
  { name: '06-process-01-consultation', ratio: [3, 4] },
  { name: '07-process-02-layout', ratio: [3, 4] },
  { name: '08-process-03-installation', ratio: [3, 4] },
  { name: '09-process-04-finish', ratio: [3, 4] },
  { name: '10-cta-dusk', ratio: [16, 9] },
  // Design Pass 2 overlays: soft, so WebP at 960/1920 is plenty
  { name: 'shadow-olive', src: 'overlays/shadow-olive', ratio: [16, 9], widths: [960, 1920], formats: ['webp'] },
  { name: 'shadow-skylight', src: 'overlays/shadow-skylight', ratio: [16, 9], widths: [960, 1920], formats: ['webp'] },
];
const WIDTHS = [640, 960, 1280, 1920, 2560];
const HERO_EXTRA = [3200];
const FORMATS = [
  { ext: 'avif', opts: { quality: 50, effort: 4 } },
  { ext: 'webp', opts: { quality: 72, effort: 4 } },
];

const exists = (p) => fs.access(p).then(() => true, () => false);

async function placeholderPng(file, [rw, rh]) {
  // Section 10 fallback: neutral warm cream → sand gradient at the right ratio
  const w = rw * 200, h = rh * 200;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F9F4EE"/><stop offset="1" stop-color="#D9C3A5"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(file);
}

await fs.mkdir(OUT, { recursive: true });
let manifest = {};
try { manifest = JSON.parse(await fs.readFile(MANIFEST, 'utf8')); } catch { /* first run */ }

for (const img of IMAGES) {
  const src = path.join(SRC, `${img.src ?? img.name}.png`);
  let hasSrc = await exists(src);
  if (!hasSrc && !manifest[img.name]) {
    if (process.env.GENERATE_PLACEHOLDERS) {
      console.warn(`! ${img.name}.png missing — generating gradient placeholder`);
      await placeholderPng(src, img.ratio);
      hasSrc = true;
    } else {
      console.warn(`! ${img.name}.png missing and no manifest entry (set GENERATE_PLACEHOLDERS=1 to create a gradient)`);
      continue;
    }
  }
  if (!hasSrc) {
    console.warn(`! ${img.name}.png missing — keeping existing optimized outputs`);
    continue;
  }
  const meta = await sharp(src).metadata();
  const widths = (img.widths ?? [...WIDTHS, ...(img.hero ? HERO_EXTRA : [])]).filter((w) => w <= meta.width);
  if (!widths.includes(meta.width) && meta.width < WIDTHS[WIDTHS.length - 1] && !widths.length) widths.push(meta.width);

  let made = 0;
  for (const w of widths) {
    for (const f of FORMATS.filter((f) => !img.formats || img.formats.includes(f.ext))) {
      const out = path.join(OUT, `${img.name}-${w}.${f.ext}`);
      if (await exists(out)) continue; // skip already-optimized
      await sharp(src).resize({ width: w }).toFormat(f.ext, f.opts).toFile(out);
      made++;
    }
  }
  const blurBuf = await sharp(src).resize({ width: 16 }).blur(1).webp({ quality: 40 }).toBuffer();
  manifest[img.name] = {
    width: meta.width,
    height: meta.height,
    widths,
    ...(img.formats ? { formats: img.formats } : {}),
    blur: `data:image/webp;base64,${blurBuf.toString('base64')}`,
  };
  console.log(`✓ ${img.name} (${meta.width}×${meta.height}) widths ${widths.join(',')} — ${made} new files`);
}

await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`manifest → ${path.relative(ROOT, MANIFEST)}`);
