// QA for the quote form: client validation + focus, success, server error state, honeypot.
// Usage: node scripts/qa-form.mjs [baseUrl] [outDir]
import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const base = process.argv[2] || 'http://localhost:3100';
const out = process.argv[3] || 'qa/form';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];
const check = (name, ok, detail = '') => results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);

async function open(ctx) {
  const page = await ctx.newPage();
  await page.addInitScript(() => sessionStorage.setItem('sp-preloaded', '1')); // skip preloader
  await page.goto(base + '/contact', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  return page;
}

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });

// 1. empty submit → errors, aria-invalid, focus on first error
{
  const page = await open(ctx);
  await page.click('button[type=submit]');
  await page.waitForTimeout(300);
  const focused = await page.evaluate(() => document.activeElement?.getAttribute('name'));
  const invalid = await page.$$eval('[aria-invalid="true"]', (els) => els.map((e) => e.getAttribute('name') || e.tagName));
  const described = await page.getAttribute('#name', 'aria-describedby');
  check('empty submit focuses first invalid field', focused === 'name', 'focused=' + focused);
  check('invalid fields flagged with aria-invalid', invalid.length >= 4, invalid.join(','));
  check('error text linked by aria-describedby', described === 'name-error' && !!(await page.$('#name-error')));
  await page.locator('form').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${out}/1-errors.png` });

  // bad phone + bad email
  await page.fill('#name', 'Test Person');
  await page.fill('#phone', '123');
  await page.fill('#email', 'not-an-email');
  await page.click('button[type=submit]');
  await page.waitForTimeout(300);
  check('bad phone rejected', !!(await page.$('#phone-error')));
  check('bad email rejected', !!(await page.$('#email-error')));

  // 2. valid → loading → success
  await page.fill('#phone', '(619) 555-0123');
  await page.fill('#email', '');
  await page.fill('#location', '92111');
  await page.selectOption('#service', 'Repair');
  await page.route('**/api/quote', async (route) => {
    await new Promise((r) => setTimeout(r, 800)); // make the loading state visible
    await route.continue();
  });
  await page.click('button[type=submit]');
  await page.waitForTimeout(250);
  const loadingText = await page.textContent('button[type=submit]').catch(() => '');
  await page.screenshot({ path: `${out}/2-loading.png` });
  check('loading state shows "Sending…"', /Sending/.test(loadingText || ''), loadingText || '');
  await page.waitForSelector('[role=status]', { timeout: 5000 }).catch(() => {});
  const success = await page.textContent('[role=status]').catch(() => '');
  check('success replaces the form', /Thank you/.test(success || ''), (success || '').trim().slice(0, 60));
  await page.screenshot({ path: `${out}/3-success.png` });
  await page.close();
}

// 3. server error → error message
{
  const page = await open(ctx);
  await page.route('**/api/quote', (route) => route.fulfill({ status: 500, body: '{}' }));
  await page.fill('#name', 'Test Person');
  await page.fill('#phone', '6195550123');
  await page.fill('#location', 'La Jolla');
  await page.selectOption('#service', 'Installation');
  await page.click('button[type=submit]');
  await page.waitForTimeout(800);
  const alert = await page.textContent('[role=alert]').catch(() => '');
  check('error state shows call-us message', /\(619\) 339-9850/.test(alert || ''), (alert || '').trim());
  await page.screenshot({ path: `${out}/4-error.png` });
  await page.close();
}

// 4. honeypot → fake success, no request
{
  const page = await open(ctx);
  let posted = false;
  await page.route('**/api/quote', (route) => {
    posted = true;
    route.continue();
  });
  await page.fill('#name', 'Bot');
  await page.fill('#phone', '6195550123');
  await page.fill('#location', 'x1');
  await page.selectOption('#service', 'Installation');
  await page.evaluate(() => ((document.getElementById('company')).value = 'Spam Inc'));
  await page.click('button[type=submit]');
  await page.waitForTimeout(600);
  check('honeypot: shows success but sends nothing', !posted && !!(await page.$('[role=status]')));
  await page.close();
}

// 5. server-side validation and honeypot
{
  const r1 = await fetch(base + '/api/quote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'x' }) });
  check('server rejects invalid payload (422)', r1.status === 422, String(r1.status));
  const r2 = await fetch(base + '/api/quote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ company: 'bot' }) });
  check('server honeypot returns 200 without delivery', r2.status === 200);
}

await browser.close();
await fs.writeFile(`${out}/results.txt`, results.join('\n') + '\n');
console.log(results.join('\n'));
