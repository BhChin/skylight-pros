// Pass 4 QA. Usage: node scripts/qa-pass4.mjs [baseUrl]   → qa/pass-4/ (results.txt + screenshots)
//  - gutters, nav metrics + glass state, button hover fill, no bold-700 outside labels
//  - every [data-reveal] ends visible after a full scroll, on every page
//  - route changes: the ink wipe covers, the new page uncovers at the top, no console errors
//  - cream/ink colour scrub: worst text contrast while a boundary is mid-transition
//  - reduced motion: no wipe, no cursor, no bg scrub; mobile 390: no overflow, trust marquee
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import sharp from 'sharp';

const base = process.argv[2] || 'http://localhost:3100';
const OUT = 'qa/pass-4';
await fs.mkdir(OUT + '/mobile', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const lines = [];
const log = (s) => (lines.push(s), console.log(s));
let fails = 0;
const check = (ok, msg) => (ok || fails++, log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`));
const jpg = (buf, file) => sharp(buf).jpeg({ quality: 74 }).toFile(file);
const PAGES = ['/', '/services', '/projects', '/projects/kitchen-skylights', '/about', '/contact', '/privacy', '/terms'];
const wait = (page, ms) => page.waitForTimeout(ms);

async function open(path, w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)));
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message.slice(0, 200)));
  await page.goto(base + path, { waitUntil: 'load' });
  await wait(page, 2500);
  return { ctx, page, errors };
}
async function scrollThrough(page) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total + 1200; y += 500) await page.mouse.wheel(0, 500), await wait(page, 90);
  await wait(page, 2200);
}
const lum = (r, g, b) => [r, g, b].map((c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => (Math.max(lum(...a), lum(...b)) + 0.05) / (Math.min(lum(...a), lum(...b)) + 0.05);

// ------------------------------------------------------------------ desktop
log('## Desktop 1440×900');
{
  const { ctx, page, errors } = await open('/', 1440, 900);
  const m = await page.evaluate(() => {
    const r = (s) => document.querySelector(s)?.getBoundingClientRect();
    const header = document.querySelector('.site-header-row');
    const logo = r('.site-header a[aria-label$="home"]');
    const firstLink = r('.site-header nav a');
    const lastBtn = r('.site-header .btn');
    const heroCopy = r('#hero-title');
    const link = getComputedStyle(document.querySelector('.site-header nav a'));
    const logoWord = getComputedStyle(document.querySelector('.logo-word'));
    return {
      h: header.getBoundingClientRect().height,
      bg: getComputedStyle(document.querySelector('.site-header')).backgroundColor,
      logoCentre: logo.left + logo.width / 2,
      left: firstLink.left,
      right: innerWidth - lastBtn.right,
      heroRight: innerWidth - heroCopy.right,
      link: [link.fontSize, link.fontWeight, link.letterSpacing, link.opacity],
      logo: [logoWord.fontFamily.split(',')[0], logoWord.fontSize, logoWord.letterSpacing, logoWord.fontWeight],
      cue: /scroll to explore/i.test(document.body.innerText),
    };
  });
  check(Math.abs(m.h - 88) < 1 && /rgba\(0, 0, 0, 0\)|transparent/.test(m.bg), `nav at top: ${m.h}px, transparent (${m.bg})`);
  check(Math.abs(m.logoCentre - 720) < 1, `logo centred (${m.logoCentre.toFixed(1)} of 720)`);
  check(Math.abs(m.left - 50.4) < 1 && Math.abs(m.right - 50.4) < 1 && Math.abs(m.heroRight - 50.4) < 1.5, `gutters: nav left ${m.left.toFixed(1)}, nav right ${m.right.toFixed(1)}, hero right ${m.heroRight.toFixed(1)} (want 50.4)`);
  check(m.link[1] === '500' && parseFloat(m.link[0]) >= 11 && parseFloat(m.link[0]) <= 12, `nav links ${m.link.join(' / ')}`);
  log(`      logo ${m.logo.join(' / ')}`);
  check(!m.cue, 'no "scroll to explore" cue');
  await jpg(await page.screenshot(), `${OUT}/desktop-hero.jpg`);

  // button hover: fill wipes up, label to ink
  const btn = page.locator('#hero-title').locator('xpath=ancestor::section').locator('.btn').first();
  await btn.hover();
  await wait(page, 900);
  const hov = await btn.evaluate((b) => [getComputedStyle(b).color, getComputedStyle(b, '::before').transform]);
  check(hov[0] === 'rgb(33, 26, 25)' && hov[1] === 'matrix(1, 0, 0, 1, 0, 0)', `primary hover: label ${hov[0]}, fill ${hov[1]}`);
  await jpg(await page.screenshot({ clip: { x: 0, y: 700, width: 720, height: 200 } }), `${OUT}/desktop-hero-cta-hover.jpg`);
  await page.mouse.move(720, 400);

  // glass after scroll, then hidden on scroll-down, shown on scroll-up
  await page.mouse.wheel(0, 400);
  await wait(page, 1400);
  const glass = await page.evaluate(() => [document.querySelector('.site-header-row').getBoundingClientRect().height, getComputedStyle(document.querySelector('.site-header')).backdropFilter, document.querySelector('.site-header').dataset.hidden]);
  check(Math.abs(glass[0] - 68) < 1 && /blur\(18px\)/.test(glass[1]), `glass state: ${glass[0]}px, ${glass[1]}, hidden=${glass[2]}`);
  await page.mouse.wheel(0, -200);
  await wait(page, 1200);
  await jpg(await page.screenshot({ clip: { x: 0, y: 0, width: 1440, height: 120 } }), `${OUT}/desktop-nav-glass.jpg`);

  // full scroll: every reveal visible, then colour-scrub contrast mid-boundary
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(page, 800);
  await scrollThrough(page);
  const hidden = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => e.getClientRects().length && parseFloat(getComputedStyle(e).opacity) < 0.99).map((e) => e.className.slice(0, 40)));
  check(hidden.length === 0, `home: all reveals visible after scrolling (${hidden.length} hidden ${hidden.join(' | ')})`);
  check(errors.length === 0, `home: no console errors (${errors.join(' | ')})`);
  await ctx.close();
}

// ------------------------------------------------------------------ colour scrub contrast
log('## Cream/ink scrub, worst contrast mid-transition');
{
  const { ctx, page } = await open('/', 1440, 900);
  await scrollThrough(page); // fire every reveal first
  const marks = await page.evaluate(() => {
    const secs = [...document.querySelectorAll('main [data-bg]')].filter((el) => !el.parentElement.closest('[data-bg]'));
    const out = [];
    for (let i = 1; i < secs.length; i++) if (secs[i].dataset.bg !== secs[i - 1].dataset.bg) out.push({ y: secs[i].getBoundingClientRect().top + scrollY, to: secs[i].dataset.bg, id: secs[i].getAttribute('aria-labelledby') || secs[i].getAttribute('aria-label') });
    return out;
  });
  let worst = { r: 99 };
  for (const mk of marks) {
    for (const f of [0.6, 0.55, 0.52, 0.5, 0.47, 0.44]) {
      await page.evaluate((y) => window.scrollTo(0, y), mk.y - 900 * f);
      await wait(page, 450);
      const res = await page.evaluate(() => {
        const bg = getComputedStyle(document.documentElement).getPropertyValue('--page-bg').trim();
        const rgb = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number);
        const hex = (h) => (h.startsWith('#') ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : rgb(h));
        const texts = [];
        for (const el of document.querySelectorAll('main [data-bg] :is(p,h1,h2,h3,li,a,span,blockquote,dd,dt)')) {
          if (el.closest('[data-bg]').querySelector(':scope > [data-hero-media]')) continue;
          if ([...el.childNodes].every((n) => n.nodeType !== 3 || !n.textContent.trim())) continue;
          const r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight || !r.width) continue;
          const cs = getComputedStyle(el);
          if (parseFloat(cs.opacity) < 0.5) continue;
          // only text painted straight on the page colour (skip text over images / panels)
          let n = el, skip = false;
          while (n && !n.hasAttribute('data-bg')) {
            const b = getComputedStyle(n).backgroundColor;
            if (b !== 'rgba(0, 0, 0, 0)' || n.tagName === 'IMG' || n.querySelector?.(':scope > picture, :scope > img')) skip = true;
            n = n.parentElement;
          }
          if (skip || el.closest('a picture, [data-cursor]')) continue;
          texts.push({ c: rgb(cs.color), a: (cs.color.match(/[\d.]+/g)[3] ?? 1) * 1, t: el.textContent.trim().slice(0, 30), big: parseFloat(cs.fontSize) >= 24 });
        }
        return { bg: hex(bg), texts };
      });
      for (const t of res.texts) {
        const c = t.c.map((v, i) => v * t.a + res.bg[i] * (1 - t.a));
        const r = ratio(c, res.bg);
        const need = t.big ? 3 : 4.5;
        if (r / need < worst.r / (worst.need || 1)) worst = { r, need, t: t.t, at: `${mk.id} @${f}`, bg: res.bg.join(',') };
      }
    }
  }
  // dense sweep: page colour vs the flipped text colour every 2px through each boundary window
  const sweep = await page.evaluate(async (marks) => {
    const lum = (c) => c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
    const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    const rgbOf = (s) => (s.startsWith('#') ? [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) : s.match(/[\d.]+/g).slice(0, 3).map(Number));
    const out = [];
    for (const m of marks) {
      let below45 = 0, below3 = 0, min = 99;
      for (let y = m.y - innerHeight * 0.75; y < m.y - innerHeight * 0.45; y += 2) {
        window.scrollTo(0, y);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const cs = getComputedStyle(document.documentElement);
        const bg = rgbOf(cs.getPropertyValue('--page-bg').trim());
        const fg = rgbOf(cs.getPropertyValue('--fg').trim());
        const r = ratio(fg, bg);
        min = Math.min(min, r);
        if (r < 4.5) below45 += 2;
        if (r < 3) below3 += 2;
      }
      out.push(`${m.id}: min ${min.toFixed(2)}:1, <4.5 for ${below45}px of scroll, <3 for ${below3}px`);
    }
    return out;
  }, marks);
  sweep.forEach((l) => log('      ' + l));
  check(worst.r >= worst.need, `worst text on the scrubbed colour: ${worst.r.toFixed(2)}:1 (needs ${worst.need}) "${worst.t}" at ${worst.at}, bg ${worst.bg}`);
  // mid-boundary screenshot (Featured projects entering)
  const fp = marks.find((m) => m.to === 'ink');
  await page.evaluate((y) => window.scrollTo(0, y), fp.y - 900 * 0.52);
  await wait(page, 600);
  await jpg(await page.screenshot(), `${OUT}/desktop-scrub-mid.jpg`);
  await ctx.close();
}

// ------------------------------------------------------------------ route transitions + reveals on every page
log('## Route changes (wipe) and reveals on every page');
{
  const { ctx, page, errors } = await open('/', 1440, 900);
  for (const path of PAGES.slice(1)) {
    // click a real internal link when one exists, else inject one (legal pages, project slug)
    await page.evaluate((p) => {
      let a = [...document.querySelectorAll('a[href]')].find((x) => x.getAttribute('href') === p && x.getClientRects().length);
      if (!a) {
        a = document.createElement('a');
        a.href = p;
        a.textContent = 'qa';
        a.style.cssText = 'position:fixed;left:0;bottom:0;z-index:999';
        document.body.appendChild(a);
      }
      a.setAttribute('data-qa', '1');
    }, path);
    await page.evaluate(() => {
      const a = document.querySelector('a[data-qa]');
      a.removeAttribute('data-qa'); // the header persists across routes: never re-click a stale marker
      a.click();
    });
    await wait(page, 450);
    const mid = await page.evaluate(() => {
      const r = document.querySelector('.page-wipe').getBoundingClientRect();
      return { top: Math.round(r.top), vis: getComputedStyle(document.querySelector('.page-wipe')).visibility };
    });
    if (path === '/services') await jpg(await page.screenshot(), `${OUT}/desktop-wipe-mid.jpg`);
    await page.waitForURL('**' + path, { timeout: 6000 });
    await wait(page, 1800);
    const after = await page.evaluate(() => ({ y: Math.round(scrollY), panel: Math.round(document.querySelector('.page-wipe').getBoundingClientRect().top), vis: getComputedStyle(document.querySelector('.page-wipe')).visibility }));
    check(mid.vis === 'visible' && mid.top < 450 && after.vis === 'hidden' && after.y === 0, `${path}: wipe covered (panel top ${mid.top}px mid-way), uncovered at scroll 0`);
    await scrollThrough(page);
    const hidden = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => e.getClientRects().length && parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    check(hidden === 0, `${path}: all ${await page.evaluate(() => document.querySelectorAll('[data-reveal]').length)} reveals visible after scrolling`);
    const triggers = await page.evaluate(() => window.ScrollTrigger?.getAll().length ?? -1);
    if (triggers >= 0) log(`      live ScrollTriggers: ${triggers}`);
    if (path === '/services') {
      await page.evaluate(() => window.scrollTo(0, 0));
      await wait(page, 1500);
      await jpg(await page.screenshot(), `${OUT}/desktop-services.jpg`);
    }
  }
  check(errors.length === 0, `no console errors across ${PAGES.length} pages of client navigation (${errors.slice(0, 3).join(' | ')})`);

  // project hover: cursor + 1.05 scale
  await page.goto(base + '/projects', { waitUntil: 'load' });
  await wait(page, 2500);
  const card = page.locator('[data-cursor="view"]').first();
  await card.scrollIntoViewIfNeeded();
  await wait(page, 1500);
  await card.hover();
  await wait(page, 1500);
  const hv = await page.evaluate(() => {
    const c = document.querySelector('.view-cursor');
    const img = document.querySelector('[data-cursor="view"] img');
    return { cursor: getComputedStyle(c).transform, vis: getComputedStyle(c).visibility, img: getComputedStyle(img).transform };
  });
  check(hv.vis === 'visible' && !/matrix\(0,/.test(hv.cursor) && /matrix\(1\.05/.test(hv.img), `project hover: VIEW cursor ${hv.cursor}, image ${hv.img}`);
  await jpg(await page.screenshot(), `${OUT}/desktop-project-hover.jpg`);
  await ctx.close();
}

// ------------------------------------------------------------------ reduced motion
log('## Reduced motion');
{
  const { ctx, page, errors } = await open('/', 1440, 900, { reducedMotion: 'reduce' });
  await page.click('.site-header nav a[href="/services"]');
  await wait(page, 200);
  const r = await page.evaluate(() => ({ wipe: getComputedStyle(document.querySelector('.page-wipe')).visibility, scrub: document.documentElement.classList.contains('bg-scrub') }));
  await page.waitForURL('**/services');
  await wait(page, 1500);
  const cur = await page.evaluate(() => getComputedStyle(document.querySelector('.view-cursor')).visibility);
  check(r.wipe === 'hidden' && !r.scrub && cur === 'hidden', `no wipe (${r.wipe}), no colour scrub, no cursor (${cur})`);
  await scrollThrough(page);
  const hidden = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => e.getClientRects().length && parseFloat(getComputedStyle(e).opacity) < 0.99).length);
  check(hidden === 0 && errors.length === 0, `reveals become fades and all end visible (${hidden} hidden), no errors`);
  await ctx.close();
}

// ------------------------------------------------------------------ mobile
log('## Mobile 390×844');
{
  const { ctx, page, errors } = await open('/', 390, 844, { deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const m = await page.evaluate(() => {
    const logo = document.querySelector('.site-header a[aria-label$="home"]').getBoundingClientRect();
    const menu = document.querySelector('.site-header button[aria-controls]').getBoundingClientRect();
    const h1 = document.querySelector('#hero-title').getBoundingClientRect();
    const media = document.querySelector('[data-hero-media]').getBoundingClientRect();
    return { l: logo.left, r: innerWidth - menu.right, h1: h1.left, media: media.bottom, overflow: document.documentElement.scrollWidth - innerWidth, h: document.querySelector('.site-header-row').getBoundingClientRect().height };
  });
  check(Math.abs(m.l - 20) < 1 && Math.abs(m.r - 20) < 1 && Math.abs(m.h1 - 20) < 1, `20px gutters (logo ${m.l}, menu ${m.r}, h1 ${m.h1})`);
  check(m.media <= 844 * 0.53, `hero media sits in the upper half (${Math.round(m.media)}px of 844)`);
  check(m.overflow <= 0, `no horizontal overflow (${m.overflow}px)`);
  await jpg(await page.screenshot(), `${OUT}/mobile/hero.jpg`);
  // menu circle reveal
  await page.click('.site-header button[aria-controls]');
  await wait(page, 350);
  await jpg(await page.screenshot(), `${OUT}/mobile/menu-opening.jpg`);
  await wait(page, 1500);
  await jpg(await page.screenshot(), `${OUT}/mobile/menu-open.jpg`);
  await page.click('[data-menu-close]');
  await wait(page, 1000);
  // walk the page, one screenshot per viewport
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  let n = 0;
  for (let y = 0; y < total; y += 844) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await wait(page, 1300);
    await jpg(await page.screenshot(), `${OUT}/mobile/home-${String(n++).padStart(2, '0')}.jpg`);
  }
  const trust = await page.evaluate(() => {
    const t = document.querySelector('[data-trust]');
    return t ? { marquee: !!t.querySelector('[data-marquee]'), h: t.getBoundingClientRect().height } : null;
  });
  check(trust?.marquee, `trust strip is a single marquee on mobile (${trust?.h}px tall)`);
  const bold = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseInt(getComputedStyle(e).fontWeight) >= 700 && !e.matches('.type-label, .type-label *')).map((e) => e.tagName + '.' + e.className.slice(0, 30)));
  check(bold.length === 0, `no bold 700 outside the small labels (${bold.slice(0, 4).join(' | ')})`);
  check(errors.length === 0, `mobile: no console errors (${errors.join(' | ')})`);
  await ctx.close();
}

await browser.close();
log(`\n${fails ? fails + ' FAILED' : 'ALL PASS'}`);
await fs.writeFile(`${OUT}/results.txt`, lines.join('\n') + '\n');
process.exit(fails ? 1 : 0);
