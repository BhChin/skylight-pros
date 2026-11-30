// "Window" preloader QA. Usage: node scripts/qa-preloader.mjs [baseUrl]  → qa/preloader/
//  - frames at 0.3 / 1.2 / 2.0 / 2.9 / 3.5 s from the prototype (Window, stage made full-viewport so
//    its cqw = vw) and from the site, with Playwright's fake clock so the times are exact; plus
//    side-by-side comparison sheets
//  - real-time recordings of both (webm)
//  - 1440×900 + 390×844, Chromium and WebKit (Safari): no console errors, scroll locked while
//    covered, hero entrance after it, once per session, inner-page landing skips it, reduced motion
import { chromium, webkit } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const base = process.argv[2] || 'http://localhost:3110';
const OUT = 'qa/preloader';
const PROTO = 'file://' + path.resolve('reference/preloader-prototype.html');
const TIMES = [0.3, 1.2, 2.0, 2.9, 3.5];
await fs.mkdir(OUT, { recursive: true });

const lines = [];
const log = (s) => (lines.push(s), console.log(s));
let fails = 0;
const check = (ok, msg) => (ok || fails++, log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`));
const ms = (t) => String(Math.round(t * 1000)).padStart(4, '0');

/** prototype: Window variant, stage pinned to the full viewport */
async function protoPage(browser, w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...opts });
  const page = await ctx.newPage();
  await page.goto(PROTO, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.stage{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;aspect-ratio:auto!important;z-index:9}' });
  return { ctx, page };
}

/** site page with a fake clock: the preloader starts, then time only moves when we say */
async function framesSite(browser, w, h, tag) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.clock.install();
  await page.clock.pauseAt(new Date('2026-12-01T00:00:00Z'));
  await page.goto(base + '/', { waitUntil: 'load' });
  // play() runs on fonts.ready (real promise) or an 800 ms cap (fake timer): nudge until it starts
  for (let i = 0; i < 60 && !(await page.evaluate(() => document.querySelector('.preloader')?.hasAttribute('data-playing'))); i++) {
    await page.waitForTimeout(50);
    await page.clock.runFor(20);
  }
  let t = 0;
  for (const T of TIMES) {
    while (t < T - 1e-6) await page.clock.runFor(16), (t += 0.016);
    await page.waitForTimeout(120);
    await page.screenshot({ path: `${OUT}/site-${tag}-${ms(T)}.png` });
  }
  await ctx.close();
}

async function framesProto(browser, w, h, tag) {
  const { ctx, page } = await protoPage(browser, w, h);
  await page.clock.install();
  await page.clock.pauseAt(new Date('2026-12-01T00:00:00Z'));
  await page.evaluate(() => (window.gsap.ticker.lagSmoothing(0), document.querySelector('.pick[data-i="0"]').click())); // Window: builds the timeline now, at fake t=0
  let t = 0;
  for (const T of TIMES) {
    while (t < T - 1e-6) await page.clock.runFor(16), (t += 0.016);
    await page.waitForTimeout(120);
    await page.screenshot({ path: `${OUT}/proto-${tag}-${ms(T)}.png` });
  }
  await ctx.close();
}

async function sheet(tag, w, h) {
  const sw = 720, sh = Math.round((h / w) * sw);
  const rows = [];
  for (const T of TIMES) {
    const a = await sharp(`${OUT}/proto-${tag}-${ms(T)}.png`).resize(sw, sh).toBuffer();
    const b = await sharp(`${OUT}/site-${tag}-${ms(T)}.png`).resize(sw, sh).toBuffer();
    rows.push({ a, b });
  }
  const gap = 8;
  await sharp({ create: { width: sw * 2 + gap, height: rows.length * (sh + gap) - gap, channels: 3, background: '#888' } })
    .composite(rows.flatMap((r, i) => [{ input: r.a, left: 0, top: i * (sh + gap) }, { input: r.b, left: sw + gap, top: i * (sh + gap) }]))
    .jpeg({ quality: 80 })
    .toFile(`${OUT}/compare-${tag}.jpg`);
  log(`      sheet ${OUT}/compare-${tag}.jpg (left: prototype Window, right: site; rows ${TIMES.join(' / ')} s)`);
}

async function record(browser, tag, w, h) {
  const dir = `${OUT}/video-tmp`;
  for (const [kind, open] of [
    ['proto', async () => protoPage(browser, w, h, { recordVideo: { dir, size: { width: w, height: h } } })],
    [
      'site',
      async () => {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, recordVideo: { dir, size: { width: w, height: h } } });
        const page = await ctx.newPage();
        await page.goto(base + '/', { waitUntil: 'commit' });
        return { ctx, page };
      },
    ],
  ]) {
    const { ctx, page } = await open();
    if (kind === 'proto') await page.evaluate(() => document.querySelector('#replay').click());
    await page.waitForTimeout(5200);
    const v = page.video();
    await ctx.close();
    await fs.rename(await v.path(), `${OUT}/${kind}-${tag}.webm`);
  }
  await fs.rm(dir, { recursive: true, force: true });
}

/** behaviour on the real site, real time */
async function behaviour(browserType, name, w, h) {
  const browser = await browserType.launch(browserType === chromium ? { channel: 'chrome' } : {});
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message.slice(0, 200)));
  const tag = `${name} ${w}×${h}`;
  await page.goto(base + '/', { waitUntil: 'load' });
  const shown = await page.evaluate(() => getComputedStyle(document.querySelector('.preloader')).display !== 'none');
  check(shown, `${tag}: preloader shows on a fresh session`);
  await page.waitForTimeout(1000);
  await page.mouse.move(w / 2, h / 2);
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(400);
  check((await page.evaluate(() => scrollY)) === 0, `${tag}: scroll locked while covered`);
  const mid = await page.evaluate(() => ({
    lineOp: +getComputedStyle(document.querySelector('.pl-line')).opacity,
    num: document.querySelector('.pl-num').textContent,
  }));
  check(mid.lineOp > 0.9 && +mid.num > 0 && +mid.num < 100, `${tag}: line visible, counter running at ~1.4s (${mid.num})`);
  await page.waitForTimeout(4200);
  const after = await page.evaluate(() => {
    const lines = Array.from(document.querySelectorAll('#hero-title .rt-line'));
    const media = document.querySelector('[data-hero-media] > div');
    return {
      gone: getComputedStyle(document.querySelector('.preloader')).display === 'none',
      cls: document.documentElement.className,
      lines: lines.length,
      linesIn: lines.every((l) => Math.abs(new DOMMatrix(getComputedStyle(l).transform).m42) < 1),
      nav: +getComputedStyle(document.querySelector('.site-header-row')).opacity,
      scale: new DOMMatrix(getComputedStyle(media).transform).a,
    };
  });
  check(after.gone && !/sp-preloading|sp-locked/.test(after.cls), `${tag}: cover removed, html classes cleared`);
  check(after.lines > 0 && after.linesIn && after.nav === 1, `${tag}: hero headline (${after.lines} lines) and nav revealed after it`);
  check(after.scale < 1.02, `${tag}: hero media settled (scale ${after.scale.toFixed(3)})`);
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(1500);
  check((await page.evaluate(() => scrollY)) > 100, `${tag}: scrolling unlocked afterwards`);
  // once per session
  await page.reload({ waitUntil: 'load' });
  const again = await page.evaluate(() => getComputedStyle(document.querySelector('.preloader')).display);
  check(again === 'none', `${tag}: same-session reload skips it`);
  check(errors.length === 0, `${tag}: no console errors${errors.length ? ' → ' + errors.join(' | ') : ''}`);
  await ctx.close();

  // landing on an inner page marks the session; Home afterwards skips it
  const c2 = await browser.newContext({ viewport: { width: w, height: h } });
  const p2 = await c2.newPage();
  await p2.goto(base + '/services', { waitUntil: 'load' });
  const inner = await p2.evaluate(() => getComputedStyle(document.querySelector('.preloader')).display);
  await p2.goto(base + '/', { waitUntil: 'load' });
  const home = await p2.evaluate(() => getComputedStyle(document.querySelector('.preloader')).display);
  check(inner === 'none' && home === 'none', `${tag}: inner-page landing skips it, and Home after that too`);
  await c2.close();

  // reduced motion: final line ~0.6 s, then a 0.3 s fade
  const c3 = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const p3 = await c3.newPage();
  const e3 = [];
  p3.on('pageerror', (e) => e3.push(e.message));
  await p3.goto(base + '/', { waitUntil: 'load' });
  await p3.waitForTimeout(250);
  const r1 = await p3.evaluate(() => {
    const ws = Array.from(document.querySelectorAll('.pl-slot > span')).map((s) => {
      const r = s.getBoundingClientRect(), slot = s.parentElement.getBoundingClientRect();
      return r.top >= slot.top - 1 && r.bottom <= slot.bottom + 1;
    });
    return { shown: getComputedStyle(document.querySelector('.preloader')).display !== 'none', ws };
  });
  await p3.screenshot({ path: `${OUT}/reduced-${name}-${w}.png` });
  check(r1.shown && r1.ws.join() === 'false,false,true', `${tag} reduced motion: "Let the light in" shown, no roll`);
  await p3.waitForTimeout(1200);
  const r2 = await p3.evaluate(() => getComputedStyle(document.querySelector('.preloader')).display);
  check(r2 === 'none' && e3.length === 0, `${tag} reduced motion: faded out by ~1.0 s, no errors`);
  await c3.close();
  await browser.close();
}

// ---------------------------------------------------------------- run
log('## Frames: prototype (Window) vs site, fake clock');
{
  const browser = await chromium.launch({ channel: 'chrome' });
  for (const [w, h] of [[1440, 810], [1440, 900], [390, 844]]) {
    const tag = `${w}x${h}`;
    await framesProto(browser, w, h, tag);
    await framesSite(browser, w, h, tag);
    await sheet(tag, w, h);
  }
  // TODO recordings: Playwright's ffmpeg-1013 isn't installed (npx playwright install ffmpeg)
  await browser.close();
}
const hasWebkit = await webkit.launch().then((b) => (b.close(), true), () => false);
if (!hasWebkit) log('SKIP  WebKit not installed for this Playwright version (npx playwright install webkit)');
else {
  log('## Safari (WebKit) frames');
  const browser = await webkit.launch();
  await framesSite(browser, 1440, 900, 'webkit-1440x900');
  await framesSite(browser, 390, 844, 'webkit-390x844');
  await browser.close();
}
log('## Behaviour');
for (const [bt, name] of [[chromium, 'chromium'], ...(hasWebkit ? [[webkit, 'webkit']] : [])]) {
  await behaviour(bt, name, 1440, 900);
  await behaviour(bt, name, 390, 844);
}
log(`\n${fails ? fails + ' FAILED' : 'all passed'}`);
await fs.writeFile(`${OUT}/results.txt`, lines.join('\n') + '\n');
process.exit(fails ? 1 : 0);
