// Đo D2: CPU chậm 4 lần + 4G chậm, xoá cache. LCP, CLS, long task, khung hình khi cuộn, ảnh hiện dần trong 3 giây đầu.
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(path.join(process.cwd(), 'package.json'))('playwright-core');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(n); return i > -1 ? argv[i + 1] : d; };
const W = +arg('--w', 1440), H = +arg('--h', 900), OUT = path.resolve(arg('--out', 'lab/perf-d'));
const URL = arg('--url', 'http://localhost:4502/');
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 768, hasTouch: W < 768 });
await ctx.addInitScript(() => {
  window.__m = { lcp: 0, lcpEl: '', cls: 0, shifts: [], long: [], scrolling: false, longScroll: 0 };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__m.lcp = e.startTime; window.__m.lcpEl = (e.element && (e.element.className || e.element.tagName)) + ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (!e.hadRecentInput) { window.__m.cls += e.value; window.__m.shifts.push([Math.round(e.startTime), +e.value.toFixed(4), (e.sources || []).map((s) => s.node && (s.node.className || s.node.nodeName)).join(',')]); } } }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__m.long.push(Math.round(e.duration)); if (window.__m.scrolling) window.__m.longScroll++; } }).observe({ type: 'longtask', buffered: true });
});
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await cdp.send('Network.enable');
await cdp.send('Network.clearBrowserCache');
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const t0 = Date.now();
const nav = page.goto(URL, { waitUntil: 'load', timeout: 120000 });
// ảnh liên tiếp mỗi ~100ms trong 3 giây đầu
await page.waitForTimeout(150);
if (argv.includes('--shots')) for (let i = 0; i < 30; i++) { try { await page.screenshot({ path: path.join(OUT, 'load-' + String(i).padStart(2, '0') + '.png'), scale: 'css', timeout: 2000 }); } catch {} await page.waitForTimeout(60); }
await nav;
const loadMs = Date.now() - t0;
await page.waitForTimeout(3000);
const paints = await page.evaluate(() => { const p = {}; performance.getEntriesByType('paint').forEach((e) => p[e.name] = Math.round(e.startTime)); const h = performance.getEntriesByType('resource').find((e) => /324e487acc51?auto=format&q=72/.test(e.name)); if (h) { p.heroStart = Math.round(h.startTime); p.heroEnd = Math.round(h.responseEnd); } return p; });
console.log('paints', JSON.stringify(paints));
const fontsOk = await page.evaluate(() => document.fonts.check('600 20px Fraunces') && document.fonts.check('16px Nunito'));
const m1 = await page.evaluate(() => window.__m);
if (argv.includes('--warm')) { await page.mouse.move(W/2,H/2); const tt = await page.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < tt; y += 360) { await page.mouse.wheel(0, 360); await page.waitForTimeout(40); } await page.waitForTimeout(4000); await page.evaluate(() => scrollTo(0,0)); await page.waitForTimeout(1500); }
// cuộn hết trang bằng wheel 120px, nghỉ 16ms, đếm khung hình
await page.evaluate(() => {
  window.__frames = []; window.__m.scrolling = true;
  let last = performance.now();
  (function f(t) { window.__frames.push(t - last); (window.__fy = window.__fy || []).push([scrollY, t - last]); last = t; if (window.__m.scrolling) requestAnimationFrame(f); })(last);
});
await page.mouse.move(W / 2, H / 2);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < total; y += 120) { await page.mouse.wheel(0, 120); await page.waitForTimeout(16); }
await page.waitForTimeout(500);
const res = await page.evaluate(() => { window.__m.scrolling = false; const fr = window.__frames.slice(2); const avg = fr.reduce((a, b) => a + b, 0) / fr.length; return { frames: fr.length, avgMs: +avg.toFixed(2), fps: +(1000 / avg).toFixed(1), over50: fr.filter((x) => x > 50).length, over33: fr.filter((x) => x > 33).length, longScroll: window.__m.longScroll, cls: +window.__m.cls.toFixed(4), shifts: window.__m.shifts.slice(-8) }; });
const buckets = await page.evaluate(() => { const secs = [['hero', 0], ['sill', document.getElementById('bau-cua').offsetTop], ['rules', document.getElementById('noi-quy').offsetTop], ['book', document.getElementById('dat-gio').offsetTop], ['story', document.getElementById('nhan-nuoi').offsetTop], ['fin', document.getElementById('dia-chi').offsetTop]]; const out = {}; (window.__fy || []).forEach(([y, dt]) => { let n = 'hero'; secs.forEach(([k, t]) => { if (y >= t - innerHeight / 2) n = k; }); const o = out[n] = out[n] || { n: 0, sum: 0, over50: 0 }; o.n++; o.sum += dt; if (dt > 50) o.over50++; }); Object.values(out).forEach((o) => { o.avg = +(o.sum / o.n).toFixed(1); delete o.sum; }); return out; });
console.log('per-section', JSON.stringify(buckets));
console.log(JSON.stringify({ viewport: W + 'x' + H, loadMs, fontsOk, lcp: Math.round(m1.lcp), lcpEl: m1.lcpEl, clsLoad: +m1.cls.toFixed(4), longLoad: m1.long.length, scroll: res }, null, 1));
await b.close();
