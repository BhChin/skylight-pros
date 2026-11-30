// Design Pass 3 QA. Usage: node scripts/qa-pass3.mjs [baseUrl]
//  1. desktop 1440×900: homepage section screenshots + the pinned Process at each step → qa/pass-3/
//  2. mobile 390×844: whole homepage, one screenshot per viewport → qa/pass-3/mobile/
//  3. checks: Process pins on desktop only (and not with reduced motion), no horizontal overflow,
//     the video is desktop-only, the sticky call bar never hides the last content, placements,
//     and AA contrast of text over every shadow overlay (worst pixel behind each text box)
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import sharp from 'sharp';

const base = process.argv[2] || 'http://localhost:3100';
const OUT = 'qa/pass-3';
await fs.mkdir(OUT + '/mobile', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const lines = [];
const log = (s) => (lines.push(s), console.log(s));
let fails = 0;
const check = (ok, msg) => (ok || fails++, log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`));
const jpg = (buf, file) => sharp(buf).jpeg({ quality: 72 }).toFile(file);

async function open(path, w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...opts });
  const page = await ctx.newPage();
  await page.addInitScript(() => sessionStorage.setItem('sp-preloaded', '1'));
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 600) await page.mouse.wheel(0, 600), await page.waitForTimeout(100);
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1200);
  return { ctx, page };
}
const scrollTo = async (page, y) => {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await page.waitForTimeout(1800);
};

// ------------------------------------------------------------------ 1. desktop
log('## Desktop 1440×900');
{
  const { ctx, page } = await open('/', 1440, 900);
  const info = await page.evaluate(() => {
    const pin = document.querySelector('[data-pinned]');
    const spacer = pin?.parentElement?.classList.contains('pin-spacer') ? pin.parentElement : null;
    return { pinned: !!spacer, spacerH: spacer?.offsetHeight ?? 0, overflow: document.documentElement.scrollWidth - innerWidth, video: !!document.querySelector('#intro-title')?.closest('section')?.querySelector('video') };
  });
  check(info.pinned && info.spacerH >= 900 * 3.9, `Process pinned for ~300vh (spacer ${info.spacerH}px = viewport + ${Math.round((info.spacerH - 900) / 9)}vh)`);
  check(info.overflow <= 0, `no horizontal overflow (${info.overflow}px)`);
  check(info.video, 'Intro uses the shadow video on desktop');

  const secs = await page.$$('main > section');
  let i = 0;
  for (const sec of secs) {
    const name = await sec.evaluate((el, n) => `${String(n).padStart(2, '0')}-${el.dataset.align || 'section'}-${(el.querySelector('h1,h2')?.id || el.getAttribute('aria-label') || 'section').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`, i);
    const top = await sec.evaluate((el) => el.getBoundingClientRect().top + scrollY);
    if (name.includes('process')) {
      // four pin positions: each step fully wiped in
      const [s, e] = await page.evaluate(() => {
        const pin = document.querySelector('[data-pinned]').parentElement;
        const t = pin.getBoundingClientRect().top + scrollY;
        return [t, t + pin.offsetHeight - innerHeight];
      });
      for (let k = 0; k < 4; k++) {
        await scrollTo(page, s + ((e - s) * k) / 3);
        await page.waitForTimeout(600);
        const n = await page.evaluate(() => document.querySelector('[aria-current="step"]')?.textContent);
        check(n === `0${k + 1}`, `Process step ${k + 1}: active tab ${n}`);
        await jpg(await page.screenshot(), `${OUT}/${name}-step-${k + 1}.jpg`);
      }
      // tab click scrolls to that step
      await scrollTo(page, s);
      await page.click('button[aria-label^="Step 03"]');
      await page.waitForTimeout(2200);
      const n = await page.evaluate(() => document.querySelector('[aria-current="step"]')?.textContent);
      check(n === '03', `clicking tab 03 scrolls to step 03 (active ${n})`);
      const fits = await page.evaluate(() => {
        const p = document.querySelector('[data-pinned]');
        return [...p.querySelectorAll('h2, button, p, a')].every((el) => {
          const r = el.getBoundingClientRect();
          return r.height === 0 || (r.top >= 0 && r.bottom <= innerHeight);
        });
      });
      check(fits, 'pinned Process content fits in one viewport');
    } else {
      await scrollTo(page, top);
      await jpg(await page.screenshot(), `${OUT}/${name}.jpg`);
    }
    log(`  ${name}`);
    i++;
  }
  // footer
  await scrollTo(page, 1e6);
  await jpg(await page.screenshot(), `${OUT}/${String(i).padStart(2, '0')}-footer.jpg`);
  await ctx.close();
}

// reduced motion on desktop: stacked, never pinned
{
  const { ctx, page } = await open('/', 1440, 900, { reducedMotion: 'reduce' });
  const r = await page.evaluate(() => ({ spacer: !!document.querySelector('.pin-spacer'), pinShown: getComputedStyle(document.querySelector('[data-pinned]')).display !== 'none', video: !!document.querySelector('video:not([data-hero-media] video)') }));
  check(!r.spacer && !r.pinShown, 'reduced motion (desktop): Process stacked, no pin');
  check(!r.video, 'reduced motion: still image instead of the shadow video');
  const sec = await page.$('section[aria-labelledby="process-title"]');
  await scrollTo(page, await sec.evaluate((el) => el.getBoundingClientRect().top + scrollY));
  await jpg(await page.screenshot(), `${OUT}/reduced-motion-process.jpg`);
  await ctx.close();
}

// ------------------------------------------------------------------ 2. mobile
log('\n## Mobile 390×844');
{
  const { ctx, page } = await open('/', 390, 844, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const r = await page.evaluate(() => ({
    spacer: !!document.querySelector('.pin-spacer'),
    overflow: document.documentElement.scrollWidth - innerWidth,
    video: !!document.querySelector('#intro-title')?.closest('section')?.querySelector('video'),
    stackedH: document.querySelector('section[aria-labelledby="process-title"]').offsetHeight,
  }));
  check(!r.spacer, 'Process does not pin on mobile');
  check(r.overflow <= 0, `no horizontal overflow (${r.overflow}px)`);
  check(!r.video, 'Intro uses the still (no video) on mobile');
  log(`  stacked Process height: ${r.stackedH}px (${(r.stackedH / 844).toFixed(1)} screens)`);

  // inline label sits on the statement's first baseline
  const base = await page.evaluate(() => {
    const h = document.querySelector('#intro-title');
    const mk = () => Object.assign(document.createElement('span'), { style: 'display:inline-block;width:0;height:0;vertical-align:baseline' });
    const a = mk(), b = mk();
    h.querySelector('.type-label').appendChild(a);
    const line = h.querySelector('.rt-line') || h;
    const tn = [...line.childNodes].find((n) => n.nodeType === 3);
    line.insertBefore(b, tn);
    const d = a.getBoundingClientRect().top - b.getBoundingClientRect().top;
    a.remove(), b.remove();
    return d;
  });
  check(Math.abs(base) < 1, `inline label on the statement baseline (Δ ${base.toFixed(2)}px)`);

  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  let n = 0;
  for (let y = 0; y < total; y += 844 - 120) {
    await scrollTo(page, y);
    await jpg(await page.screenshot(), `${OUT}/mobile/${String(n++).padStart(2, '0')}.jpg`);
  }
  // sticky call bar vs. the last content of the page
  await scrollTo(page, 1e6);
  const bar = await page.evaluate(() => {
    const b = document.querySelector('div.fixed.inset-x-0.bottom-0');
    const legal = [...document.querySelectorAll('footer a, footer p')].at(-1).getBoundingClientRect();
    return { barTop: b.getBoundingClientRect().top, legalBottom: legal.bottom };
  });
  check(bar.legalBottom <= bar.barTop, `sticky call bar clears the footer's last line (${Math.round(bar.legalBottom)} ≤ ${Math.round(bar.barTop)})`);
  await jpg(await page.screenshot(), `${OUT}/mobile/${String(n).padStart(2, '0')}-end.jpg`);
  await ctx.close();
}

// ------------------------------------------------------------------ 3. contrast + placements
log('\n## Contrast over shadow overlays (worst pixel under each text box)');
const lum = (r, g, b) => {
  const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
for (const [w, h, label] of [
  [1440, 900, 'desktop'],
  [390, 844, 'mobile'],
]) {
  const { ctx, page } = await open('/', w, h);
  const overlays = await page.$$('div[aria-hidden="true"].pointer-events-none:has(canvas, video)');
  let checked = 0;
  for (const ov of overlays) {
    const host = await ov.evaluateHandle((o) => o.parentElement);
    const visible = await host.evaluate((s) => s.getClientRects().length > 0);
    if (!visible) continue;
    const top = await host.evaluate((s) => s.getBoundingClientRect().top + scrollY);
    const hgt = await host.evaluate((s) => s.offsetHeight);
    for (let y = top; y < top + hgt; y += h * 0.8) {
      await scrollTo(page, y);
      await page.waitForTimeout(1200);
      const texts = await host.evaluate((s) =>
        [...s.querySelectorAll('h1,h2,h3,p,a,span,li,button,blockquote')]
          .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && el.getBoundingClientRect().height > 0 && !el.closest('.btn-solid') && !el.closest('.sr-only') && !el.closest('.roll') && +getComputedStyle(el).opacity > 0)
          .map((el) => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            return { t: el.textContent.trim().slice(0, 30), x: r.x, y: r.y, w: r.width, h: r.height, color: cs.color, size: parseFloat(cs.fontSize), weight: +cs.fontWeight };
          })
          // skip anything under the fixed header (top) or the mobile call bar (bottom)
          .filter((b) => b.y > 72 && b.y + b.h < innerHeight - (innerWidth < 768 ? 64 : 0)),
      );
      await page.addStyleTag({ content: '* { color: transparent !important; text-shadow: none !important; transition: none !important; } .btn-solid, .btn-text::after { visibility: hidden !important; } .grain { display: none !important; }' });
      const shot = await page.screenshot();
      await page.evaluate(() => document.querySelectorAll('style').forEach((s) => s.textContent.includes('color: transparent !important') && s.remove()));
      const img = sharp(shot);
      const { width, height } = await img.metadata();
      const raw = await img.removeAlpha().raw().toBuffer();
      for (const b of texts) {
        const m = b.color.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
        if (!m) continue;
        const fr = +m[1], fg = +m[2], fb = +m[3], fa = m[4] === undefined ? 1 : +m[4];
        let worst = null;
        const x0 = Math.max(0, Math.floor(b.x)), y0 = Math.max(0, Math.floor(b.y)), x1 = Math.min(width, Math.ceil(b.x + b.w)), y1 = Math.min(height, Math.ceil(b.y + b.h));
        for (let yy = y0; yy < y1; yy += 2)
          for (let x = x0; x < x1; x += 2) {
            const i = (yy * width + x) * 3;
            const [br, bg, bb] = [raw[i], raw[i + 1], raw[i + 2]];
            const c = [fr * fa + br * (1 - fa), fg * fa + bg * (1 - fa), fb * fa + bb * (1 - fa)];
            const cr = ratio(lum(...c), lum(br, bg, bb));
            if (!worst || cr < worst.cr) worst = { cr, bg: [br, bg, bb] };
          }
        if (!worst) continue;
        checked++;
        const need = b.size >= 24 || (b.size >= 18.66 && b.weight >= 700) ? 3 : 4.5;
        if (worst.cr < need) check(false, `${label} "${b.t}" ${b.size}px worst ${worst.cr.toFixed(2)}:1 (needs ${need})`);
      }
    }
  }
  log(`${label}: ${checked} text boxes over overlays checked`);
  await ctx.close();
}

log('\n## Placement audit');
{
  const { ctx, page } = await open('/', 1440, 900);
  const seq = await page.evaluate(() => [...document.querySelectorAll('main [data-align]')].filter((el) => !el.parentElement.closest('[data-align]')).map((el) => el.dataset.align));
  const dupes = seq.filter((s, i) => i > 0 && s === seq[i - 1]);
  check(!dupes.length, `homepage: ${seq.join(' → ')}`);
  await ctx.close();
}

await browser.close();
await fs.writeFile(`${OUT}/results.txt`, lines.join('\n') + '\n');
console.log(`\n${fails} failure(s)`);
process.exit(fails ? 1 : 0);
