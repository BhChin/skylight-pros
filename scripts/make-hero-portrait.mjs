// Pass 4: portrait (phone) crop of the hero poster → public/images/01-hero-poster-portrait.png
// A landscape cover crop on a phone shows only the middle of the skylight, cut by its frame bars.
// This bakes the phone composition into one portrait image: the poster scaled so the WHOLE
// opening fits the width, placed in the top 52%, fading into ink below (where the text sits).
// Full-screen like the desktop still, so it stays a background-like image for LCP.
// Then: npm run images (the pipeline lists it).
import sharp from 'sharp';

const SRC = 'public/images/01-hero-video-poster.png';
const OUT = 'public/images/01-hero-poster-portrait.png';
const W = 1080, H = 2340; // 390×844 ratio
const boxH = Math.round(H * 0.52);
const meta = await sharp(SRC).metadata();
const scaledW = Math.round((meta.width * boxH) / meta.height);
const photo = await sharp(SRC)
  .resize({ height: boxH })
  .extract({ left: Math.round((scaledW - W) / 2), top: 0, width: W, height: boxH })
  .toBuffer();
// alpha fade over the last 30% of the photo box
const fade = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${boxH}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
);
const faded = await sharp(photo).ensureAlpha().composite([{ input: fade, blend: 'dest-in' }]).png().toBuffer();
await sharp({ create: { width: W, height: H, channels: 3, background: '#211A19' } })
  .composite([{ input: faded, top: 0, left: 0 }])
  .png()
  .toFile(OUT);
console.log('→', OUT, `${W}×${H}, photo ${W}×${boxH} (source scaled to ${scaledW} wide)`);
