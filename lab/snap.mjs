// Chụp các vị trí quan trọng của trang + ghi lỗi console.
// node lab/snap.mjs --w 1440 --h 900 --out lab/d [--reduced] [--minute 900]
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(path.join(process.cwd(), 'package.json'))('playwright-core');

const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(n); return i > -1 ? argv[i + 1] : d; };
const W = +arg('--w', 1440), H = +arg('--h', 900), OUT = path.resolve(arg('--out', 'lab/d'));
const URL = arg('--url', 'http://localhost:4502/');
const reduced = argv.includes('--reduced');
const minute = arg('--minute', null);
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference', isMobile: W < 768, hasTouch: W < 768 });
await ctx.addInitScript(() => {
  Element.prototype.requestPointerLock = function () {};
  Element.prototype.setPointerCapture = function () {};
});
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url().slice(0, 120) + ' ' + (r.failure() || {}).errorText));
page.on('response', (r) => { if (r.status() >= 400) errors.push('HTTP ' + r.status() + ' ' + r.url().slice(0, 120)); });

await page.goto(URL, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
if (minute) {
  await page.evaluate((m) => { const r = document.getElementById('hour'); r.value = m; r.dispatchEvent(new Event('input', { bubbles: true })); }, minute);
}
await page.waitForTimeout(600);

const marks = await page.evaluate(() => {
  const top = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY : null; };
  const sill = document.getElementById('bau-cua');
  return {
    sill: top('#bau-cua'), sillH: sill.offsetHeight, rules: top('#noi-quy'), book: top('#dat-gio'), story: top('#nhan-nuoi'), fin: top('#dia-chi'),
    max: document.documentElement.scrollHeight - innerHeight, native: sill.classList.contains('is-native'),
    overflowX: document.documentElement.scrollWidth - innerWidth,
    over: document.getElementById('rail').scrollWidth - innerWidth
  };
});
console.log(JSON.stringify(marks));

const shots = [['00-hero', 0], ['01-hero-mid', Math.round(H * 0.45)]];
if (marks.native) {
  shots.push(['02-sill', marks.sill + 40]);
  shots.push(['03-sill-rail', marks.sill + Math.round(H * 0.5)]);
} else {
  const travel = marks.sillH - H;
  [0, 0.15, 0.35, 0.55, 0.75, 1].forEach((p, i) => shots.push(['0' + (2 + i) + '-sill-' + Math.round(p * 100), Math.round(marks.sill + travel * p)]));
}
shots.push(['10-rules', marks.rules - 10], ['11-rules-b', marks.rules + Math.round(H * 0.7)]);
shots.push(['12-book', marks.book - 10], ['13-book-b', marks.book + Math.round(H * 0.8)], ['14-book-c', marks.book + Math.round(H * 1.6)]);
shots.push(['15-story', marks.story - Math.round(H * 0.2)], ['16-story-b', marks.story + Math.round(H * 0.5)]);
shots.push(['17-finale', marks.fin - Math.round(H * 0.1)], ['18-end', marks.max]);

for (const [name, y] of shots) {
  await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), Math.min(y, marks.max));
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, name + '.png') });
}
console.log('errors:', errors.length ? '\n' + [...new Set(errors)].join('\n') : 'none');
await browser.close();
