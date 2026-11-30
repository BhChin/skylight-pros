// Side-by-side homepage comparison: Lenval (left) vs ours (right), viewport by viewport.
// Usage: node scripts/qa-compare.mjs   (after capture-reference.mjs and qa-shots.mjs)
import fs from 'node:fs/promises';
import sharp from 'sharp';

await fs.mkdir('qa/compare', { recursive: true });

async function pair(lenvalDir, oursDir, prefix, outName, w, rows) {
  const lenval = (await fs.readdir(lenvalDir)).filter((f) => f.startsWith(prefix + '-')).sort().slice(0, rows);
  const ours = (await fs.readdir(oursDir)).filter((f) => f.startsWith(prefix + '-')).sort().slice(0, rows);
  const n = Math.max(lenval.length, ours.length);
  const meta = await sharp(`${lenvalDir}/${lenval[0]}`).metadata();
  const tw = w;
  const th = Math.round((meta.height / meta.width) * tw);
  const gap = 8;
  const header = 36;
  const W = tw * 2 + gap * 3;
  const H = header + n * (th + gap) + gap;
  const label = (text, x) => ({
    input: Buffer.from(`<svg width="${tw}" height="${header}"><text x="0" y="24" font-family="Helvetica" font-size="16" font-weight="700" fill="#211A19">${text}</text></svg>`),
    left: x,
    top: 4,
  });
  const comps = [label('LENVAL (reference)', gap), label('SKYLIGHT PROS (ours)', tw + gap * 2)];
  for (let i = 0; i < n; i++) {
    const top = header + i * (th + gap);
    if (lenval[i]) comps.push({ input: await sharp(`${lenvalDir}/${lenval[i]}`).resize(tw, th, { fit: 'cover', position: 'top' }).toBuffer(), left: gap, top });
    if (ours[i]) comps.push({ input: await sharp(`${oursDir}/${ours[i]}`).resize(tw, th, { fit: 'cover', position: 'top' }).toBuffer(), left: tw * 2 - tw + gap * 2, top });
  }
  await sharp({ create: { width: W, height: H, channels: 3, background: '#E9E4DE' } }).composite(comps).jpeg({ quality: 78 }).toFile(`qa/compare/${outName}`);
  console.log(`qa/compare/${outName}: ${n} rows`);
}

await pair('reference/desktop', 'qa/screens/1440', 'home', 'home-desktop.jpg', 720, 12);
await pair('reference/mobile', 'qa/screens/390', 'home', 'home-mobile.jpg', 300, 12);
