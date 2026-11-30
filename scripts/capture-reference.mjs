// Phase 1: capture Lenval reference screenshots + computed design tokens.
// Uses the system Google Chrome (Playwright's bundled Chromium doesn't support macOS 13).
// Run: node scripts/capture-reference.mjs
import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const BASE = 'https://lenvalproperties.com';
const OUT = 'reference';
const VIEWPORTS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await fs.mkdir(`${OUT}/desktop`, { recursive: true });
await fs.mkdir(`${OUT}/mobile`, { recursive: true });
await fs.mkdir(`${OUT}/preloader`, { recursive: true });
await fs.mkdir(`${OUT}/raw`, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });

async function declineCookies(page) {
  await page.evaluate(() => {
    const d = document.querySelector('[data-cookies="decline"]');
    if (d) { d.removeAttribute('target'); d.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); }
  }).catch(() => {});
  await sleep(600);
}

async function waitPreloader(page) {
  // preloader is ~ several seconds; wait until the hero is visible and lenis unlocked
  await page.waitForFunction(() => !document.documentElement.classList.contains('lenis-stopped'), null, { timeout: 15000 }).catch(() => {});
  await sleep(1500);
}

async function slowScroll(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 250) {
    await page.mouse.wheel(0, 250);
    await sleep(120);
  }
  await sleep(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.mouse.wheel(0, -100000);
  await sleep(1500);
}

async function sectionShots(page, dir, prefix) {
  const count = await page.locator('.section, footer, .footer-w').count();
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize().height;
  // viewport-by-viewport shots, so each section is captured with its in-view motion state
  let i = 0;
  for (let y = 0; y < total; y += Math.round(vh * 0.9)) {
    await page.evaluate((yy) => (typeof window.lenis?.scrollTo === 'function' ? window.lenis.scrollTo(yy, { immediate: true }) : window.scrollTo(0, yy)), y);
    await page.mouse.wheel(0, 1); // nudge ScrollTrigger
    await sleep(1400);
    await page.screenshot({ path: `${dir}/${prefix}-${String(i++).padStart(2, '0')}.png` });
  }
  return { count, total, shots: i };
}

// ---------- 1. preloader sequence (desktop) ----------
if (!process.env.SKIP_PRELOADER) {
  const ctx = await browser.newContext({ viewport: VIEWPORTS.desktop });
  const page = await ctx.newPage();
  page.goto(BASE, { waitUntil: 'commit' }).catch(() => {});
  const t0 = Date.now();
  let n = 0;
  while (Date.now() - t0 < 7000) {
    try {
      await page.screenshot({ path: `${OUT}/preloader/${String(n).padStart(3, '0')}-${Date.now() - t0}ms.png` });
      n++;
    } catch { /* page not ready */ }
    await sleep(150);
  }
  console.log('preloader frames', n);
  await ctx.close();
}

// ---------- 2. homepage + inner pages at both breakpoints, plus tokens ----------
const tokens = {};
for (const [name, vp] of Object.entries(VIEWPORTS)) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitPreloader(page);
  await declineCookies(page);
  await slowScroll(page);
  const meta = await sectionShots(page, `${OUT}/${name}`, 'home');
  console.log(name, 'home', meta);

  // menu overlay
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(800);
  try {
    const menuIdx = await page.evaluate(() => [...document.querySelectorAll('[data-modal-menu-btn]')].findIndex((e) => e.getBoundingClientRect().width > 0));
    await page.locator('[data-modal-menu-btn]').nth(Math.max(0, menuIdx)).click({ timeout: 4000 });
    await sleep(1600);
    await page.screenshot({ path: `${OUT}/${name}/menu-open.png` });
    tokens[`${name}-menu`] = await page.evaluate(() => {
      const m = document.querySelector('.modal') || document.querySelector('.modal_menu');
      const pick = (el) => { if (!el) return null; const s = getComputedStyle(el); return { bg: s.backgroundColor, backdrop: s.backdropFilter || s.webkitBackdropFilter, color: s.color }; };
      return { modal: pick(m), over: pick(document.querySelector('.modal_over')), bg: pick(document.querySelector('.modal_bg')), c: pick(document.querySelector('.modal_c')), menuB: pick(document.querySelector('.modal_menu_b')) };
    });
    await page.keyboard.press('Escape');
    const close = page.locator('.btn-close').first();
    await close.click({ timeout: 3000 }).catch(() => {});
    await sleep(1200);
  } catch (e) { console.log('menu failed', e.message); }

  // tokens
  tokens[name] = await page.evaluate(() => {
    const px = (v) => v;
    const style = (el) => {
      const s = getComputedStyle(el);
      return { tag: el.tagName.toLowerCase(), cls: el.className, family: s.fontFamily, size: s.fontSize, lh: s.lineHeight, ls: s.letterSpacing, weight: s.fontWeight, transform: s.textTransform, color: s.color, sample: (el.innerText || '').trim().slice(0, 40) };
    };
    const typeSel = ['.h1', '.h2', '.h3', '.p1', '.l1', '.caps', '.bold', '.med', '.text-gray', '.btn_label', '.link_label', '.nav-item_label_text', '.header_menu_label', '.hero-s_title', '.about-s_lead', '.about-s_desc', '.about-s_caption', '.services-card_title', '.services-card_desc', '.cta-s_title', '.cta-s_desc', '.footer-s_nav-title', '.projects-data-card_name', '.projects-data-card_index', '.tab_label', '.tab_index', '.mission-s_title', '.purpose-s_desc', '.new-preloader_loader_percent', '.new-preloader_desc', '.input_label', '.form_block_title', 'h1', 'h2', 'h3', 'p', 'body'];
    const type = {};
    for (const sel of typeSel) {
      const els = [...document.querySelectorAll(sel)];
      const seen = new Set();
      type[sel] = els.map(style).filter((x) => { const k = [x.family, x.size, x.lh, x.ls, x.weight, x.transform, x.color].join('|'); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 4);
    }
    const box = (el) => {
      if (!el) return null;
      const s = getComputedStyle(el); const r = el.getBoundingClientRect();
      return { cls: el.className, w: Math.round(r.width), h: Math.round(r.height), pt: s.paddingTop, pb: s.paddingBottom, pl: s.paddingLeft, pr: s.paddingRight, mt: s.marginTop, mb: s.marginBottom, maxW: s.maxWidth, display: s.display, gtc: s.gridTemplateColumns, colGap: s.columnGap, rowGap: s.rowGap, gap: s.gap, bg: s.backgroundColor, radius: s.borderRadius, border: s.border };
    };
    const sections = [...document.querySelectorAll('.section')].map((el) => ({ ...box(el), children: [...el.children].slice(0, 3).map(box) }));
    const containers = [...document.querySelectorAll('.container')].slice(0, 6).map(box);
    const grids = [...document.querySelectorAll('.grid, .grid-c')].slice(0, 10).map(box);
    const imgs = [...document.querySelectorAll('.img-w, .img, img')].slice(0, 30).map((el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return { cls: el.className, w: Math.round(r.width), h: Math.round(r.height), ratio: r.height ? +(r.width / r.height).toFixed(3) : null, radius: s.borderRadius, clip: s.clipPath, objectFit: s.objectFit }; }).filter((x) => x.w > 50);
    const buttons = [...document.querySelectorAll('.btn, .btn_link, .link, .text-link, .nav-cta, .header_menu, .btn-circle')].slice(0, 15).map((el) => { const b = box(el); const s = getComputedStyle(el); return { ...b, family: s.fontFamily, size: s.fontSize, weight: s.fontWeight, ls: s.letterSpacing, transform: s.textTransform, color: s.color, height: s.height, overflow: s.overflow, transition: s.transition, sample: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40), inner: el.innerHTML.slice(0, 500) }; });
    // stacking gaps label→heading→paragraph→button in hero/about/cta
    const gaps = {};
    for (const sel of ['.about-s_content', '.cta-s', '.purpose-s_c', '.services-s_t', '.projects-s', '.hero-s_b', '.arch-s', '.mission-s_content']) {
      const root = document.querySelector(sel); if (!root) continue;
      const kids = [...root.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.innerText || '').trim()).slice(0, 8);
      const rects = kids.map((k) => ({ t: (k.innerText || '').trim().slice(0, 24), cls: k.className, top: Math.round(k.getBoundingClientRect().top), bottom: Math.round(k.getBoundingClientRect().bottom) }));
      gaps[sel] = rects.map((r, i) => (i ? { ...r, gapFromPrev: r.top - rects[i - 1].bottom } : r));
    }
    const rootVars = {};
    for (const sheet of [...document.styleSheets]) {
      let rules; try { rules = sheet.cssRules; } catch { continue; }
      for (const r of rules) {
        if (r.selectorText && /:root|html|body/.test(r.selectorText) && r.style) {
          for (const p of r.style) if (p.startsWith('--')) rootVars[p] = r.style.getPropertyValue(p).trim();
        }
      }
    }
    const colors = {};
    document.querySelectorAll('*').forEach((el) => { const s = getComputedStyle(el); [s.color, s.backgroundColor, s.borderTopColor].forEach((c) => { if (c && c !== 'rgba(0, 0, 0, 0)') colors[c] = (colors[c] || 0) + 1; }); });
    return { vw: innerWidth, type, sections, containers, grids, imgs, buttons, gaps, rootVars, colors: Object.entries(colors).sort((a, b) => b[1] - a[1]).slice(0, 30) };
  });

  // inner pages
  for (const path of ['/about', '/projects', '/contact', '/projects/project-j']) {
    try {
      await page.goto(BASE + path, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await waitPreloader(page);
      await declineCookies(page);
      await slowScroll(page);
      const slug = path.replace(/\//g, '_').replace(/^_/, '');
      const m = await sectionShots(page, `${OUT}/${name}`, slug);
      console.log(name, path, m);
    } catch (e) { console.log('page failed', path, e.message); }
  }
  await ctx.close();
}

await fs.writeFile(`${OUT}/raw/${process.env.SHOTS_ONLY ? "tokens-pass2" : "tokens"}.json`, JSON.stringify(tokens, null, 1));

// ---------- 3. motion values from their custom JS ----------
if (!process.env.SHOTS_ONLY) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const bodies = [];
  page.on('response', async (res) => {
    const u = res.url();
    if (/slater|ActiveFrame|webflow\..*\.js/.test(u)) { try { bodies.push({ u, t: await res.text() }); } catch {} }
  });
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await sleep(3000);
  const found = [];
  for (const { u, t } of bodies) {
    await fs.writeFile(`${OUT}/raw/${u.split('/').pop().split('?')[0]}`, t);
    const re = /(CustomEase\.create\([^)]*\)|ease\s*:\s*["'][^"']+["']|duration\s*:\s*[\d.]+|stagger\s*:\s*[\d.{][^,}]*|lerp\s*:\s*[\d.]+|yPercent\s*:\s*-?[\d.]+|scrub\s*:\s*[\w.]+|start\s*:\s*["'][^"']+["'])/g;
    const m = t.match(re) || [];
    const counts = {};
    m.forEach((x) => (counts[x.replace(/\s+/g, '')] = (counts[x.replace(/\s+/g, '')] || 0) + 1));
    found.push({ u, size: t.length, counts });
  }
  await fs.writeFile(`${OUT}/raw/motion.json`, JSON.stringify(found, null, 1));
  console.log(JSON.stringify(found.map((f) => ({ u: f.u, size: f.size, n: Object.keys(f.counts).length })), null, 1));
  await ctx.close();
}

await browser.close();
