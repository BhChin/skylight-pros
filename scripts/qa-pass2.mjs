// Design Pass 2 QA. Usage: node scripts/qa-pass2.mjs [baseUrl]
//  1. placement audit: no two consecutive sections share a data-align, on every page
//  2. contrast audit: text over shadow overlays checked against the WORST pixel behind it
//  3. homepage section screenshots at 1440 → qa/pass-2/, each next to its Lenval reference
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import sharp from 'sharp';

const base = process.argv[2] || 'http://localhost:3100';
const OUT = 'qa/pass-2';
await fs.mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const lines = [];
const log = (s) => (lines.push(s), console.log(s));
const PAGES = ['/', '/services', '/projects', '/projects/kitchen-skylights', '/about', '/contact'];

async function open(path, w = 1440, h = 900) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.addInitScript(() => sessionStorage.setItem('sp-preloaded', '1'));
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  // scroll through so every reveal has fired, then back to top
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 600) await page.mouse.wheel(0, 600), await page.waitForTimeout(120);
  await page.waitForTimeout(1500);
  await page.mouse.wheel(0, -total * 2);
  await page.waitForTimeout(1200);
  return { ctx, page };
}

// ---------------------------------------------------------------- 1. placements
log('## Placement audit (no two consecutive sections share a placement)');
let placementFails = 0;
for (const p of PAGES) {
  const { ctx, page } = await open(p);
  const seq = await page.evaluate(() =>
    [...document.querySelectorAll('main [data-align]')]
      .filter((el) => !el.parentElement.closest('[data-align]'))
      .map((el) => ({ align: el.dataset.align, name: (el.getAttribute('aria-label') || el.querySelector('h1,h2')?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 32) })),
  );
  const dupes = seq.filter((s, i) => i > 0 && s.align === seq[i - 1].align);
  placementFails += dupes.length;
  log(`${dupes.length ? 'FAIL' : 'PASS'}  ${p}: ${seq.map((s) => `${s.name} [${s.align}]`).join(' → ')}`);
  await ctx.close();
}

// ---------------------------------------------------------------- 2. contrast over overlays
log('\n## Contrast over shadow overlays (worst pixel under each text box)');
const lum = (r, g, b) => {
  const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
let contrastFails = 0;
for (const p of ['/', '/services', '/projects', '/about']) {
  const { ctx, page } = await open(p);
  const sections = await page.$$('section:has(> div[aria-hidden="true"].pointer-events-none canvas)');
  for (const sec of sections) {
    await sec.scrollIntoViewIfNeeded();
    // overlays draw after load + idle and fade in over 1.6s: wait until fully drawn
    await page.waitForFunction((s) => [...s.querySelectorAll('canvas')].every((c) => c.dataset.on === 'true'), sec, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(1800);
    // text boxes + their colour (with the colour's own alpha flattened later)
    const texts = await sec.evaluate((s) =>
      [...s.querySelectorAll('h1,h2,h3,p,a,span,li,button,blockquote')]
        .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && el.getBoundingClientRect().height > 0 && !el.closest('[aria-hidden="true"]') && !el.closest('.btn-solid'))
        .map((el) => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return { t: el.textContent.trim().slice(0, 30), x: r.x, y: r.y, w: r.width, h: r.height, color: cs.color, size: parseFloat(cs.fontSize), weight: +cs.fontWeight };
        })
        .filter((b) => b.y > 0 && b.y + b.h < innerHeight),
    );
    // hide all text, screenshot the viewport (overlays and backgrounds only)
    await page.addStyleTag({ content: '* { color: transparent !important; text-shadow: none !important; } .btn-solid, .btn-text::after { visibility: hidden !important; }' });
    const shot = await page.screenshot();
    await page.evaluate(() => document.querySelectorAll('style').forEach((s) => s.textContent.includes('color: transparent !important') && s.remove()));
    const img = sharp(shot);
    const { width, height } = await img.metadata();
    const raw = await img.raw().toBuffer();
    for (const b of texts) {
      const m = b.color.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
      if (!m) continue;
      const [fr, fg, fb, fa = 1] = m.slice(1).map((v, i) => (v === undefined ? (i === 3 ? 1 : 0) : +v));
      let worst = null;
      const x0 = Math.max(0, Math.floor(b.x)), y0 = Math.max(0, Math.floor(b.y)), x1 = Math.min(width, Math.ceil(b.x + b.w)), y1 = Math.min(height, Math.ceil(b.y + b.h));
      for (let y = y0; y < y1; y += 2)
        for (let x = x0; x < x1; x += 2) {
          const i = (y * width + x) * 3;
          const [br, bg, bb] = [raw[i], raw[i + 1], raw[i + 2]];
          // flatten translucent text colour over this pixel
          const c = [fr * fa + br * (1 - fa), fg * fa + bg * (1 - fa), fb * fa + bb * (1 - fa)];
          const cr = ratio(lum(...c), lum(br, bg, bb));
          if (!worst || cr < worst.cr) worst = { cr, bg: [br, bg, bb] };
        }
      if (!worst) continue;
      const large = b.size >= 24 || (b.size >= 18.66 && b.weight >= 700);
      const need = large ? 3 : 4.5;
      const ok = worst.cr >= need;
      if (!ok) contrastFails++;
      if (!ok || worst.cr < need + 1) log(`${ok ? 'PASS' : 'FAIL'}  ${p} "${b.t}" ${b.size}px worst ${worst.cr.toFixed(2)}:1 (needs ${need}) bg rgb(${worst.bg})`);
    }
  }
  log(`checked ${p}: ${sections.length} overlay section(s)`);
  await ctx.close();
}
log(contrastFails ? `${contrastFails} contrast failure(s)` : 'all text over overlays meets AA (only items within 1.0 of the threshold are listed)');

// ---------------------------------------------------------------- 3. section screenshots + Lenval side by side
log('\n## Section screenshots → qa/pass-2/');
{
  const { ctx, page } = await open('/');
  const secs = await page.$$('main > section, main > [data-align]');
  const lenval = (await fs.readdir('reference/desktop')).filter((f) => f.startsWith('home-')).sort();
  // closest Lenval counterpart per section (by role)
  const ref = ['home-00.png', 'home-01.png', 'home-02.png', 'home-03.png', 'home-12.png', 'home-10.png', 'home-13.png', 'home-15.png'];
  let i = 0;
  for (const sec of secs) {
    const name = await sec.evaluate((el, n) => `${String(n).padStart(2, '0')}-${(el.dataset.align || 'section')}-${(el.querySelector('h1,h2')?.id || el.getAttribute('aria-label') || 'section').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`, i);
    await sec.scrollIntoViewIfNeeded();
    await page.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY), sec);
    await page.waitForTimeout(1800);
    const ours = await page.screenshot();
    await fs.writeFile(`${OUT}/${name}.png`, ours);
    const refFile = ref[i] && lenval.includes(ref[i]) ? `reference/desktop/${ref[i]}` : null;
    if (refFile) {
      const W = 720, H = 450, gap = 8;
      const a = await sharp(refFile).resize(W, H).toBuffer();
      const b = await sharp(ours).resize(W, H).toBuffer();
      await sharp({ create: { width: W * 2 + gap * 3, height: H + gap * 2 + 28, channels: 3, background: '#E9E4DE' } })
        .composite([
          { input: Buffer.from(`<svg width="${W * 2}" height="24"><text x="0" y="18" font-family="Helvetica" font-size="14" font-weight="700" fill="#211A19">LENVAL ${ref[i]}</text><text x="${W + gap}" y="18" font-family="Helvetica" font-size="14" font-weight="700" fill="#211A19">OURS ${name}</text></svg>`), left: gap, top: 4 },
          { input: a, left: gap, top: 28 + gap },
          { input: b, left: W + gap * 2, top: 28 + gap },
        ])
        .jpeg({ quality: 80 })
        .toFile(`${OUT}/compare-${name}.jpg`);
    }
    log(`  ${name}.png${refFile ? `  (+ compare with ${ref[i]})` : ''}`);
    i++;
  }
  await ctx.close();
}

await browser.close();
await fs.writeFile(`${OUT}/results.txt`, lines.join('\n') + '\n');
console.log(`\nplacement failures: ${placementFails}, contrast failures: ${contrastFails}`);
