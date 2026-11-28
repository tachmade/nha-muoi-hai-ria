// Xuất con trỏ chân mèo ra SVG + PNG 32px (PNG để chạy trên mọi trình duyệt). Chạy: node tools/cursor.mjs
import fs from 'node:fs';
import { chromium } from 'playwright-core';
const paw = (fill) => `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g transform="rotate(-25 16 16)" fill="${fill}" stroke="#3B1E3A" stroke-width="1.8"><ellipse cx="7.6" cy="13" rx="3" ry="3.7"/><ellipse cx="12.8" cy="7.6" rx="3.1" ry="3.9"/><ellipse cx="19.2" cy="7.6" rx="3.1" ry="3.9"/><ellipse cx="24.4" cy="13" rx="3" ry="3.7"/><path d="M16 15.2c-3.2 0-8 4.6-8 8.6 0 2.6 2 3.8 4.2 3.4 1.4-.3 2.4-.9 3.8-.9s2.4.6 3.8.9c2.2.4 4.2-.8 4.2-3.4 0-4-4.8-8.6-8-8.6z"/></g></svg>`;
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage({ viewport: { width: 32, height: 32 } });
for (const [name, fill] of [['paw', '#FFFDF8'], ['paw-hand', '#FFB38A']]) {
  fs.writeFileSync(`cursor/${name}.svg`, paw(fill));
  await p.setContent(`<style>html,body{margin:0;background:transparent}</style>${paw(fill)}`);
  await p.locator('svg').screenshot({ path: `cursor/${name}.png`, omitBackground: true });
}
await b.close();
