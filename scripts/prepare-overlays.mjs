// One-off prep for Design Pass 2 overlays (raw Runway downloads live in .images-tmp/overlays/).
//  - shadow PNGs: levels normalised so the paper is pure white (multiply then leaves only shadow)
//  - sketch SVG: metadata stripped, every fill/stop recoloured on a white→ink ramp by luminance
import fs from 'node:fs/promises';
import sharp from 'sharp';

const SRC = '.images-tmp/overlays';
const OUT = 'public/images/overlays';
await fs.mkdir(OUT, { recursive: true });

for (const [src, dst] of [['olive.png', 'shadow-olive.png'], ['skylight.png', 'shadow-skylight.png']]) {
  await sharp(`${SRC}/${src}`).grayscale().normalise({ lower: 1, upper: 99 }).png().toFile(`${OUT}/${dst}`);
  console.log('✓', dst);
}

const INK = [33, 26, 25];
let svg = await fs.readFile(`${SRC}/sketch.svg`, 'utf8');
svg = svg.replace(/<metadata>[\s\S]*?<\/metadata>/g, '').replace(/\s+xmlns:c2pa="[^"]*"/, '');
const ramp = (r, g, b) => {
  const l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; // 1 = white
  const c = INK.map((v) => Math.round(v * (1 - l) + 255 * l));
  return `rgb(${c.join(',')})`;
};
svg = svg.replace(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/g, (_, r, g, b) => ramp(+r, +g, +b));
svg = svg.replace(/ style="display: block;"/, '').replace(/ width="\d+" height="\d+"/, '').replace(/ preserveAspectRatio="none"/, '');
if (/<script|on\w+=|href=/i.test(svg)) throw new Error('unexpected active content in SVG');
await fs.writeFile(`${OUT}/sketch-house.svg`, svg);
console.log('✓ sketch-house.svg', (svg.length / 1024).toFixed(1) + ' KB');
