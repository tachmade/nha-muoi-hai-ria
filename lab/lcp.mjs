import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(path.join(process.cwd(), 'package.json'))('playwright-core');
const W = +(process.argv[2] || 1440), H = +(process.argv[3] || 900), URL = process.argv[4] || 'http://localhost:4502/';
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
for (let run = 0; run < 3; run++) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 768, hasTouch: W < 768 });
  const HIDE = process.argv[5] || ''; if (HIDE) await ctx.addInitScript((h) => { document.addEventListener('DOMContentLoaded', () => {}); const st = document.createElement('style'); st.textContent = h + '{display:none !important}'; (document.head || document.documentElement).appendChild(st); }, HIDE);
  await ctx.addInitScript(() => { window.__l = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__l = e.startTime; (window.__ll = window.__ll || []).push(Math.round(e.startTime) + ':' + (e.element ? (e.element.className || e.element.tagName) : '?') + ':' + e.size); } }).observe({ type: 'largest-contentful-paint', buffered: true }); });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable'); await cdp.send('Network.clearBrowserCache');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.CPU || 4) });
  await page.goto(URL, { waitUntil: 'load', timeout: 120000 });
  await page.waitForTimeout(2500);
  const r = await page.evaluate(() => { const p = {}; performance.getEntriesByType('paint').forEach((e) => p[e.name] = Math.round(e.startTime)); const res = performance.getEntriesByType('resource'); const f = (re) => { const e = res.find((x) => re.test(x.name)); return e ? Math.round(e.startTime) + '-' + Math.round(e.responseEnd) : '-'; }; const fr = performance.now(); return { ll: (window.__ll || []).join(' > '), fp: p['first-paint'], fcp: p['first-contentful-paint'], lcp: Math.round(window.__l), dcl: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd), hero: f(/324e487acc51\?fm=webp/), sitecss: f(/site\.css/), sc: f(/scrollcraft\.js/), fontcss: f(/fonts\.googleapis/), woff: f(/gstatic/) }; });
  console.log(JSON.stringify(r));
  await ctx.close();
}
await b.close();
