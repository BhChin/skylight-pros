// QA screenshots of our site. Usage:
//   node scripts/qa-shots.mjs [baseUrl] [outDir] [paths,comma,separated] [widths,comma,separated]
// Defaults: http://localhost:3100 qa / 1440,1024,768,390
// Each page: fresh context (preloader runs on the first page), then viewport-by-viewport shots.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const base = process.argv[2] || 'http://localhost:3100';
const out = process.argv[3] || 'qa';
const paths = (process.argv[4] || '/').split(',');
const widths = (process.argv[5] || '1440,1024,768,390').split(',').map(Number);
const heights = { 1440: 900, 1024: 768, 768: 1024, 390: 844 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];

for (const w of widths) {
  const h = heights[w] || 900;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 768, hasTouch: w < 768 });
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && errors.push(`[${w}] ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`[${w}] pageerror ${e.message}`));
  for (const p of paths) {
    const slug = p === '/' ? 'home' : p.replace(/^\//, '').replace(/\//g, '_');
    const dir = `${out}/${w}`;
    await fs.mkdir(dir, { recursive: true });
    await page.goto(base + p, { waitUntil: 'load', timeout: 90000 });
    await sleep(2600); // preloader (first page only) + hero reveal
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    let i = 0;
    for (let y = 0; y < total; y += Math.round(h * 0.85)) {
      await page.mouse.wheel(0, i === 0 ? 0 : Math.round(h * 0.85));
      await sleep(1500);
      await page.screenshot({ path: `${dir}/${slug}-${String(i++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 72 });
      if (i > 30) break;
    }
  }
  await ctx.close();
}
await browser.close();
await fs.writeFile(`${out}/console-errors.txt`, errors.join('\n') || '(none)');
console.log('errors:', errors.length ? errors.join('\n') : 'none');
