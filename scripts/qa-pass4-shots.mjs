// Pass 4 before/after captures. Usage: node scripts/qa-pass4-shots.mjs <before|after> [baseUrl]
// Saves nav (top + scrolled), hero and the Services page at 1440×900 and 390×844 → qa/pass-4/<tag>/
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import sharp from 'sharp';

const tag = process.argv[2] || 'after';
const base = process.argv[3] || 'http://localhost:3100';
const OUT = `qa/pass-4/${tag}`;
await fs.mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const jpg = (buf, file) => sharp(buf).jpeg({ quality: 76 }).toFile(file);

for (const [vp, w, h] of [
  ['desktop', 1440, 900],
  ['mobile', 390, 844],
]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: vp === 'mobile' ? 2 : 1 });
  const page = await ctx.newPage();
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(3500);
  await jpg(await page.screenshot(), `${OUT}/${vp}-hero.jpg`);
  await jpg(await page.screenshot({ clip: { x: 0, y: 0, width: w, height: 110 } }), `${OUT}/${vp}-nav-top.jpg`);
  // scrolled-up nav state: scroll down then a little up so the bar is visible over content
  await page.mouse.wheel(0, 1600);
  await page.waitForTimeout(1200);
  await page.mouse.wheel(0, -300);
  await page.waitForTimeout(1500);
  await jpg(await page.screenshot({ clip: { x: 0, y: 0, width: w, height: 110 } }), `${OUT}/${vp}-nav-scrolled.jpg`);

  await page.goto(base + '/services', { waitUntil: 'load' });
  await page.waitForTimeout(3000);
  await jpg(await page.screenshot(), `${OUT}/${vp}-services.jpg`);
  await page.mouse.wheel(0, h);
  await page.waitForTimeout(2500);
  await jpg(await page.screenshot(), `${OUT}/${vp}-services-2.jpg`);
  await ctx.close();
}
await browser.close();
console.log('saved →', OUT);
