// Contact sheet for QA: node scripts/contact-sheet.mjs out.png <cols> <scale> files...
import sharp from 'sharp';
const [out, colsS, scaleS, ...files] = process.argv.slice(2);
const cols = +colsS, scale = +scaleS;
const metas = await Promise.all(files.map((f) => sharp(f).metadata()));
const w = Math.round(metas[0].width * scale), h = Math.round(metas[0].height * scale);
const rows = Math.ceil(files.length / cols);
const tiles = await Promise.all(files.map((f) => sharp(f).resize(w, h, { fit: 'contain', background: '#888' }).toBuffer()));
await sharp({ create: { width: cols * w + (cols - 1) * 6, height: rows * h + (rows - 1) * 6, channels: 3, background: '#ff00ff' } })
  .composite(tiles.map((t, i) => ({ input: t, left: (i % cols) * (w + 6), top: Math.floor(i / cols) * (h + 6) })))
  .png().toFile(out);
