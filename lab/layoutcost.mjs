import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(path.join(process.cwd(), 'package.json'))('playwright-core');
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto('http://localhost:4502/', { waitUntil: 'networkidle' });
await p.waitForTimeout(1000);
const r = await p.evaluate(() => {
  const time = () => { const t = []; for (let i = 0; i < 6; i++) { document.documentElement.style.setProperty('--probe', i); document.body.style.width = (i % 2 ? 'calc(100% - 1px)' : ''); const s = performance.now(); void document.body.offsetHeight; t.push(performance.now() - s); } t.sort((a, b) => a - b); return +t[2].toFixed(2); };
  const out = { all: time(), nodes: document.querySelectorAll('*').length };
  for (const sel of ['.topbar', '.hero', '.sill', '.rules', '.booking', '.story', '.finale', '.credits', '.wall', 'dialog']) {
    const els = [...document.querySelectorAll(sel)]; els.forEach((e) => e.style.display = 'none');
    out['-' + sel] = time();
    els.forEach((e) => e.style.display = '');
  }
  return out;
});
console.log(JSON.stringify(r));
await b.close();
