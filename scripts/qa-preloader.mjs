// Preloader QA: frames every ~150ms, measured duration, once-per-session, reduced motion.
// Usage: node scripts/qa-preloader.mjs [baseUrl] [outDir]
import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const base = process.argv[2] || 'http://localhost:3100';
const out = process.argv[3] || 'qa/preloader';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const lines = [];
const log = (s) => (lines.push(s), console.log(s));

async function measure(ctx, path, shotsPrefix) {
  const page = await ctx.newPage();
  // record when the overlay leaves the DOM, relative to navigation start
  await page.addInitScript(() => {
    window.__pre = { removedAt: null, seen: false };
    new MutationObserver(() => {
      const el = document.querySelector('.preloader');
      if (el) window.__pre.seen = true;
      else if (window.__pre.seen && window.__pre.removedAt === null) window.__pre.removedAt = performance.now();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto(base + path, { waitUntil: 'commit' });
  if (shotsPrefix) {
    const t0 = Date.now();
    let i = 0;
    while (Date.now() - t0 < 3200) {
      await page.screenshot({ path: `${out}/${shotsPrefix}-${String(i++).padStart(2, '0')}-${Date.now() - t0}ms.png` }).catch(() => {});
      await page.waitForTimeout(110);
    }
  } else {
    await page.waitForTimeout(3500);
  }
  const r = await page.evaluate(() => ({
    ...window.__pre,
    domInteractive: performance.getEntriesByType('navigation')[0]?.domInteractive,
    skipClass: document.documentElement.classList.contains('sp-skip-preloader'),
    stillThere: !!document.querySelector('.preloader'),
    h1: document.querySelector('h1')?.textContent?.trim().slice(0, 40),
  }));
  return { page, r };
}

for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const { page, r } = await measure(ctx, '/', `${w}`);
  const visibleFor = r.removedAt ? Math.round(r.removedAt - r.domInteractive) : null;
  log(`[${w}] first visit: overlay seen=${r.seen}, removed at ${Math.round(r.removedAt)}ms after nav (≈${visibleFor}ms after DOM interactive), h1 in HTML="${r.h1}"`);
  // same session reload → skipped
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(600);
  const again = await page.evaluate(() => ({ skip: document.documentElement.classList.contains('sp-skip-preloader'), there: !!document.querySelector('.preloader') }));
  log(`[${w}] reload in same session: skip class=${again.skip}, overlay present=${again.there}`);
  await ctx.close();
}

// landing on an inner page: no preloader
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const { r } = await measure(ctx, '/services');
  log(`[inner landing /services] overlay seen=${r.seen}, skip class=${r.skipClass}`);
  await ctx.close();
}

// reduced motion: quick fade
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const { r } = await measure(ctx, '/', 'reduced');
  log(`[reduced motion] removed at ${Math.round(r.removedAt)}ms after nav (fade ≈300ms after hydration)`);
  await ctx.close();
}

await browser.close();
await fs.writeFile(`${out}/results.txt`, lines.join('\n') + '\n');
