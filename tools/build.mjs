// Sinh các khối HTML lặp lại từ cats.js và chèn vào giữa các dấu <!-- @name --> ... <!-- /@name -->.
// Chạy: node tools/build.mjs   (từ thư mục build). Một nguồn dữ liệu, HTML vẫn là HTML thật.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'cats.js'), 'utf8'), sandbox);
const M = sandbox.window.MHR;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const TILTS = [-1.4, 1.2, -0.7, 1.6, -1.1, 0.8, -1.6, 1.0, -0.6, 1.4, -1.2, 0.7];

function labelFacts(c) {
  const age = typeof c.age === 'number' ? `${c.age} tuổi` : c.age;
  return `${age}. Ngủ ${c.sleep} tiếng. Không thích ${c.dislike}. Thích ${c.like}.`;
}

function catdex() {
  return M.CATS.map((c) => `      <li><a class="catdex__item" href="#be-${c.id}" data-cat="${c.id}">` +
    `<img src="${esc(M.img(c.photo, 64, 64, c.fx, c.fy))}" srcset="${esc(M.img(c.photo, 64, 64, c.fx, c.fy))} 64w, ${esc(M.img(c.photo, 128, 128, c.fx, c.fy))} 128w" sizes="32px" width="64" height="64" alt="" loading="lazy" fetchpriority="low" decoding="async">` +
    `<span class="catdex__name">${esc(c.name)}</span></a></li>`).join('\n');
}

function exhibits() {
  return M.CATS.map((c, i) => `          <figure class="exhibit" id="be-${c.id}" data-cat="${c.id}" style="--tilt:${TILTS[i]}deg">
            <button class="exhibit__open" type="button" aria-haspopup="dialog" aria-label="Mở hồ sơ của ${esc(c.name)}">
              <span class="frame"><img class="frame__img" src="${esc(M.img(c.photo, 480, 600, c.fx, c.fy))}" srcset="${esc(M.frameSet(c))}" sizes="(max-width: 860px) 68vw, (max-width: 1280px) 23vw, 300px" width="480" height="600" loading="lazy" decoding="async" alt="${esc(c.alt)}"></span>
            </button>
            <figcaption class="label">
              <p class="label__name">${esc(c.name)}.</p>
              <p class="label__coat">${esc(c.coat)}</p>
              <p class="label__facts">${esc(labelFacts(c))}</p>
              <p class="label__wake">Giờ thức: ${esc(M.wakeText(c))}</p>
              <p class="label__status" data-status="${c.id}"></p>
              <p class="label__no">Hiện vật số ${i + 1}</p>
            </figcaption>
          </figure>`).join('\n');
}

function catpick() {
  return M.CATS.map((c) => `              <label class="catchip"><input type="checkbox" name="cats" value="${c.id}">` +
    `<span><img src="${esc(M.img(c.photo, 64, 64, c.fx, c.fy))}" width="32" height="32" alt="" loading="lazy" decoding="async">${esc(c.name)}</span></label>`).join('\n');
}

function catsheet() {
  return M.CATS.map((c) => `      <li><a class="catsheet__item" href="#be-${c.id}" data-cat="${c.id}">` +
    `<img src="${esc(M.img(c.photo, 96, 96, c.fx, c.fy))}" width="48" height="48" alt="" loading="lazy" decoding="async">` +
    `<span class="catsheet__name">${esc(c.name)}</span><span class="catsheet__state" data-status-short="${c.id}"></span></a></li>`).join('\n');
}

function fosterfaces() {
  return M.FOSTER.map((c) => `              <li><img src="${esc(M.img(c.photo, 120, 120, c.fx, c.fy))}" width="60" height="60" alt="${esc(c.name)}" loading="lazy" decoding="async"><span>${esc(c.name)}</span></li>`).join('\n');
}

function credits() {
  const rows = [];
  M.CATS.forEach((c) => rows.push([c.name, c.alt, c.credit, c.src]));
  M.EXTRA.forEach((e) => rows.push([e.use, e.alt, e.credit, e.src]));
  M.FOSTER.forEach((c) => rows.push([`${c.name} (chờ nhà)`, c.alt, c.credit, c.src]));
  return rows.map(([use, alt, who, src]) => `        <li><span class="credits__use">${esc(use)}</span> <a href="https://unsplash.com/photos/${esc(src)}" target="_blank" rel="noopener">${esc(alt)}</a>, ảnh của ${esc(who)}</li>`).join('\n');
}

function fosterExhibits() {
  return M.FOSTER.map((c, i) => `        <figure class="exhibit exhibit--foster" id="cho-${c.id}" data-foster="${c.id}" style="--tilt:${TILTS[i + 3]}deg">
          <span class="frame"><img class="frame__img" src="${esc(M.img(c.photo, 480, 600, c.fx, c.fy))}" srcset="${esc(M.frameSet(c))}" sizes="(max-width: 860px) 80vw, 22vw" width="480" height="600" loading="lazy" decoding="async" alt="${esc(c.alt)}"></span>
          <figcaption class="label">
            <p class="label__name">${esc(c.name)}.</p>
            <p class="label__coat">${esc(c.coat)}</p>
            <p class="label__facts">${esc(labelFacts(c))}</p>
            <p class="label__wake">Xuất xứ: ${esc(c.origin)}</p>
            <p class="label__note">${esc(c.note)}</p>
            <button class="btn btn--ghost btn--sm" type="button" data-adopt="${c.id}">Muốn nhận nuôi ${esc(c.name)}</button>
          </figcaption>
        </figure>`).join('\n');
}

function fosterOptions() {
  return M.FOSTER.map((c) => `              <option value="${c.id}">${esc(c.name)}, ${esc(typeof c.age === 'number' ? c.age + ' tuổi' : c.age)}</option>`).join('\n');
}
function sponsorOptions() {
  return M.CATS.map((c) => `              <option value="${c.id}">${esc(c.name)}</option>`).join('\n');
}

const blocks = { catdex, exhibits, catpick, catsheet, fosterfaces, credits, fosterExhibits, fosterOptions, sponsorOptions };

for (const file of ['index.html', 'nhan-nuoi.html']) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) continue;
  let html = fs.readFileSync(p, 'utf8');
  let n = 0;
  html = html.replace(/(<!-- @(\w+) -->)[\s\S]*?(<!-- \/@\2 -->)/g, (m, open, name, close) => {
    if (!blocks[name]) return m;
    n++;
    return `${open}\n${blocks[name]()}\n${close}`;
  });
  fs.writeFileSync(p, html);
  console.log(`${file}: ${n} block(s)`);
}
