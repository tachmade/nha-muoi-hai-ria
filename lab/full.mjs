// Chụp nguyên trang (fullPage) một URL ở một cỡ màn hình, ghi lỗi console.
// node lab/full.mjs --url http://localhost:4502/nhan-nuoi.html --w 1440 --h 900 --out lab/a-d.png
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(path.join(process.cwd(), 'package.json'))('playwright-core');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(n); return i > -1 ? argv[i + 1] : d; };
const W = +arg('--w', 1440), H = +arg('--h', 900);
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: W < 768, hasTouch: W < 768, reducedMotion: argv.includes('--reduced') ? 'reduce' : 'no-preference' });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('response', (r) => { if (r.status() >= 400) errors.push('HTTP ' + r.status() + ' ' + r.url().slice(0, 120)); });
await page.goto(arg('--url'), { waitUntil: 'networkidle' });
await page.evaluate(async () => { await document.fonts.ready; for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); });
await page.waitForTimeout(800);
console.log('overflowX', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
await page.screenshot({ path: arg('--out'), fullPage: true });
console.log('errors:', errors.length ? '\n' + [...new Set(errors)].join('\n') : 'none');
await browser.close();
