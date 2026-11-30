import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('https://skylightpros.com', { waitUntil: 'networkidle', timeout: 60000 }).catch(e=>console.log('goto', e.message));
await p.waitForTimeout(3000);
const t = await p.evaluate(() => document.body.innerText);
console.log(t);
await b.close();
