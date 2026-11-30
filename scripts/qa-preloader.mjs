// "Window" preloader QA. Usage: node scripts/qa-preloader.mjs [baseUrl]  → qa/preloader/
//  - frames at 0.3 / 1.2 / 2.0 / 2.9 / 3.5 s from the prototype (Window, stage made full-viewport so
//    its cqw = vw) and from the site, with Playwright's fake clock so the times are exact; plus
//    side-by-side comparison sheets
//  - recordings of both (webm, built from the same fake-clock frames)
//  - 1440×900 + 390×844, Chromium and WebKit (Safari): no console errors, scroll locked while
//    covered, hero entrance after it, once per session, inner-page landing skips it, reduced motion
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

// This Playwright release ships no WebKit or ffmpeg for macOS 13. On that OS, point these at an
// older playwright-core whose cached WebKit build runs there, and at any ffmpeg with libvpx.
const WEBKIT_CORE = process.env.PW_WEBKIT_CORE || path.resolve('../norvix-templates/node_modules/playwright-core');
const { webkit } = existsSync(WEBKIT_CORE) ? createRequire(import.meta.url)(WEBKIT_CORE) : await import('playwright');
const FFMPEG = process.env.FFMPEG || path.join(os.homedir(), 'Library/Caches/ms-playwright/ffmpeg-1011/ffmpeg-mac');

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

const STEP = 20; // ms of fake time per step; 0.3 / 1.2 / 2.0 / 2.9 / 3.5 s all land on a step
const FPS = 25;
const END = 5.0; // s captured per run

/** a fake clock is installed BEFORE load: GSAP captures Date.now and requestAnimationFrame at load */
async function openClocked(browser, w, h, url) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date('2026-12-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-01T00:00:01Z'));
  await page.goto(url, { waitUntil: 'load' }); // not networkidle: it never settles on a paused clock
  if (url.startsWith('file:')) await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
}

/** steps the fake clock from t=0 to END: stills at TIMES, every 1/FPS a frame into a VP8 webm */
async function capture(page, file) {
  // this ffmpeg build has no pipe protocol and only decodes MJPEG here: concatenate JPEG frames into one file and read
  // it with the image2pipe demuxer
  const stream = `${OUT}/.${file}.frames`;
  const fh = existsSync(FFMPEG) ? await fs.open(stream, 'w') : null;
  const per = 1000 / FPS / STEP;
  const stills = new Set(TIMES.map((t) => Math.round((t * 1000) / STEP)));
  for (let i = 0; i <= (END * 1000) / STEP; i++) {
    if (i) await page.clock.runFor(STEP);
    const still = stills.has(i);
    const frame = fh && i % per === 0;
    if (!still && !frame) continue;
    await page.waitForTimeout(still ? 120 : 30);
    if (still) await page.screenshot({ path: `${OUT}/${file}-${ms((i * STEP) / 1000)}.png` });
    if (frame) await fh.write(await page.screenshot({ type: 'jpeg', quality: 85 }));
  }
  if (!fh) return;
  await fh.close();
  await new Promise((resolve, reject) =>
    spawn(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', 'file:' + stream, '-c:v', 'vp8', '-b:v', '3M', `${OUT}/${file}.webm`], { stdio: 'inherit' }).on('close', (c) =>
      c ? reject(new Error('ffmpeg exited ' + c)) : resolve(),
    ),
  );
  await fs.rm(stream);
}

/** site: t=0 is the moment the preloader's timeline starts playing */
async function framesSite(browser, w, h, tag) {
  const { ctx, page } = await openClocked(browser, w, h, base + '/');
  // play() runs on fonts.ready (real promise) or an 800 ms cap (fake timer): nudge until it starts
  for (let i = 0; i < 60 && !(await page.evaluate(() => document.querySelector('.preloader')?.hasAttribute('data-playing'))); i++) {
    await page.waitForTimeout(50);
    await page.clock.runFor(STEP);
  }
  await capture(page, `site-${tag}`);
  await ctx.close();
}

/** prototype: Window variant, stage pinned to the full viewport (its cqw = vw); t=0 is the click */
async function framesProto(browser, w, h, tag) {
  const { ctx, page } = await openClocked(browser, w, h, PROTO);
  await page.addStyleTag({ content: '.stage{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;aspect-ratio:auto!important;z-index:9}' });
  await page.evaluate(() => document.querySelector('.pick[data-i="0"]').click());
  await capture(page, `proto-${tag}`);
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
  log(`      recordings: ${OUT}/proto-<size>.webm, ${OUT}/site-<size>.webm (${FPS} fps, from the same fake clock)`);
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
