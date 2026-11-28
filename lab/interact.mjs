// Bấm thử mọi chức năng chính, chụp trạng thái sau thao tác, ghi lỗi console.
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(path.join(process.cwd(), 'package.json'))('playwright-core');
const OUT = path.resolve('lab/i'); fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://localhost:4502/';
const log = (...a) => console.log(...a);
const fails = [];
const ok = (cond, msg) => { log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails.push(msg); };

const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });

async function newPage(w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 768, hasTouch: w < 768, ...opts });
  await ctx.addInitScript(() => { Element.prototype.requestPointerLock = function () {}; Element.prototype.setPointerCapture = function () {}; });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') page.errors.push(m.text()); });
  page.on('pageerror', (e) => page.errors.push('pageerror ' + e.message));
  page.on('response', (r) => { if (r.status() >= 400) page.errors.push('HTTP ' + r.status() + ' ' + r.url()); });
  return page;
}

/* ---------------- desktop ---------------- */
{
  const page = await newPage(1440, 900);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  // 1. Núm giờ
  await page.evaluate(() => { const r = document.getElementById('hour'); r.value = 1020; r.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(200);
  const c17 = await page.textContent('#awakeCount');
  ok(/17:00/.test(c17), 'núm giờ 17:00 cập nhật câu đếm: ' + c17.trim());
  const sunOp = await page.evaluate(() => getComputedStyle(document.querySelector('.sun')).getPropertyValue('--sun-op'));
  ok(sunOp.trim() !== '', 'vệt nắng nhận giá trị mới (--sun-op=' + sunOp.trim() + ')');
  const slot = await page.evaluate(() => { const s = document.querySelector('#slots input:checked'); return s ? s.value : null; });
  log('  khung giờ trong phiếu sau khi kéo núm 17:00:', slot);
  const asleep = await page.$$eval('.exhibit.is-asleep', (e) => e.length);
  const awake = await page.$$eval('.exhibit.is-awake', (e) => e.length);
  ok(asleep + awake === 12, 'đủ 12 bé có trạng thái (' + awake + ' thức, ' + asleep + ' ngủ)');

  // bàn phím trên núm giờ
  await page.focus('#hour');
  await page.keyboard.press('ArrowRight');
  const after = await page.$eval('#hourOut', (e) => e.textContent);
  ok(after === '17:30', 'phím mũi tên trên núm giờ: ' + after);
  ok(await page.$eval('#dialNow', (e) => !e.hidden), 'nút "Về bây giờ" hiện khi không còn xem giờ thật');
  await page.click('#dialNow');
  ok(await page.$eval('#dialNow', (e) => e.hidden), 'bấm "Về bây giờ" quay về giờ thật');

  // 2. Danh mục: bấm Đậu
  await page.click('.catdex__item[data-cat="dau"]');
  await page.waitForTimeout(1400);
  const inView = await page.evaluate(() => { const r = document.getElementById('be-dau').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top < innerHeight; });
  ok(inView, 'bấm Đậu trên danh mục: bậu cửa trượt tới Đậu, Đậu nằm trong màn hình');
  await page.screenshot({ path: path.join(OUT, 'd-catdex-dau.png') });
  ok(await page.evaluate(() => document.activeElement && document.activeElement.closest('#be-dau') !== null), 'focus chuyển vào Đậu');

  // 3. Hồ sơ bé
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  ok(await page.$eval('#profile', (d) => d.open), 'Enter trên bé mở hồ sơ');
  ok((await page.textContent('#profileName')).trim() === 'Đậu.', 'hồ sơ đúng bé Đậu');
  ok(/#ho-so-dau$/.test(page.url()), 'URL có #ho-so-dau');
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, 'd-profile.png') });
  await page.click('#profileNext');
  ok((await page.textContent('#profileName')).trim() === 'Bông.', 'nút "Bé sau" chuyển sang Bông');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  ok(!(await page.$eval('#profile', (d) => d.open)), 'Esc đóng hồ sơ');

  // 4. Từ hồ sơ sang đặt giờ
  await page.click('#be-khoi .exhibit__open');
  await page.waitForTimeout(400);
  await page.click('#profileBook');
  await page.waitForTimeout(1200);
  const pick = await page.$eval('#catPick input[value="khoi"]', (i) => i.checked);
  const slot2 = await page.evaluate(() => { const s = document.querySelector('#slots input:checked'); return s ? s.value : null; });
  ok(pick, '"Đặt giờ lúc Khói thức" chọn sẵn Khói trong phiếu');
  log('  khung chọn sẵn:', slot2, 'ghi chú:', (await page.textContent('#slotNote')).trim().slice(0, 120));

  // 5. Gửi phiếu rỗng
  await page.fill('#bName', ''); await page.fill('#bPhone', '');
  await page.click('#bookSubmit');
  await page.waitForTimeout(200);
  const e1 = await page.textContent('#bNameErr'), e2 = await page.textContent('#bPhoneErr'), e3 = await page.textContent('#bAgreeErr');
  ok(e1 && e2 && e3, 'gửi phiếu thiếu thông tin: báo lỗi cạnh từng ô (' + [e1, e2, e3].join(' | ') + ')');
  ok(await page.evaluate(() => document.activeElement.id) === 'bName', 'focus nhảy về ô lỗi đầu tiên');
  await page.screenshot({ path: path.join(OUT, 'd-book-errors.png'), fullPage: false });

  // 6. Điền đúng, chọn khung còn chỗ, gửi
  await page.fill('#bName', 'Lan');
  await page.fill('#bPhone', '0912 345 678');
  const firstOpen = await page.$('#slots input:not(:disabled)');
  if (!slot2) await firstOpen.check({ force: true });
  await page.click('#guestsPlus');
  await page.check('#bAgree', { force: true });
  ok(!(await page.textContent('#bNameErr')).trim(), 'lỗi tự biến mất khi sửa đúng');
  await page.click('#bookSubmit');
  const busy = await page.$eval('#bookSubmit', (b) => b.getAttribute('aria-busy'));
  ok(busy === 'true', 'nút có trạng thái "Đang giữ chỗ…" khi gửi');
  await page.waitForTimeout(1300);
  ok(await page.$eval('#bookDone', (d) => !d.hidden), 'hiện phiếu "Đã giữ chỗ"');
  const lines = await page.textContent('#doneLines');
  log('  phiếu:', lines.replace(/\s+/g, ' ').slice(0, 200));
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mhr-bookings') || '[]').length);
  ok(saved >= 1, 'phiếu lưu vào localStorage (' + saved + ')');
  await page.screenshot({ path: path.join(OUT, 'd-book-done.png') });
  await page.click('#bookAgain');
  ok(await page.$eval('#bookForm', (f) => !f.hidden), '"Đặt thêm một khung" mở lại phiếu');

  // 7. Laser
  await page.mouse.move(500, 400); await page.mouse.move(520, 420);
  await page.waitForTimeout(300);
  ok(await page.$eval('#laser', (l) => l.classList.contains('is-on')), 'chấm laser hiện trên desktop');
  await page.click('.laser-toggle');
  ok(!(await page.$eval('#laser', (l) => l.classList.contains('is-on'))), 'bấm nút tắt được chấm laser');
  ok(await page.evaluate(() => getComputedStyle(document.body).cursor) !== 'none', 'con trỏ thật không bị thay');

  // 8. Link sâu
  await page.goto(BASE + '#ho-so-mun', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  ok(await page.$eval('#profile', (d) => d.open) && (await page.textContent('#profileName')).trim() === 'Mun.', 'link #ho-so-mun mở thẳng hồ sơ Mun');

  // 9. Tab order đầu trang
  await page.keyboard.press('Escape');
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const order = [];
  for (let i = 0; i < 8; i++) { await page.keyboard.press('Tab'); order.push(await page.evaluate(() => { const a = document.activeElement; return (a.className || a.tagName).toString().split(' ')[0] + (a.textContent ? ':' + a.textContent.trim().slice(0, 18) : ''); })); }
  log('  thứ tự Tab:', order.join(' > '));
  const focusStyle = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  ok(focusStyle !== 'none', 'focus nhìn thấy được (outline ' + focusStyle + ')');

  ok(page.errors.length === 0, 'console desktop không lỗi' + (page.errors.length ? ': ' + page.errors.join(' | ') : ''));
  await page.context().close();
}

/* ---------------- mobile ---------------- */
{
  const page = await newPage(390, 844);
  await page.goto(BASE, { waitUntil: 'networkidle' });
  ok(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) === 0, 'mobile không cuộn ngang');
  await page.click('.catsheet-btn');
  await page.waitForTimeout(400);
  ok(await page.$eval('#catSheet', (d) => d.open), 'mobile: nút "12 bé" mở danh sách');
  await page.screenshot({ path: path.join(OUT, 'm-catsheet.png') });
  await page.click('.catsheet__item[data-cat="mun"]');
  await page.waitForTimeout(1200);
  const munVisible = await page.evaluate(() => { const r = document.getElementById('be-mun').getBoundingClientRect(); return r.left > -5 && r.right < innerWidth + 5 && r.top < innerHeight && r.bottom > 0; });
  ok(munVisible, 'mobile: chọn Mun trong danh sách, dãy thẻ vuốt tới Mun');
  await page.screenshot({ path: path.join(OUT, 'm-rail-mun.png') });
  const tapSmall = await page.evaluate(() => [...document.querySelectorAll('a, button, input[type=range], .chip span, .slot span, .catchip span')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && (r.height < 43.5 || r.width < 43.5) && getComputedStyle(e).visibility !== 'hidden'; }).map((e) => (e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)).slice(0, 12));
  log('  vùng bấm dưới 44px (mobile):', tapSmall.length ? tapSmall.join(', ') : 'không có');
  const bb = await page.$eval('#bookbar', (b) => getComputedStyle(b).display);
  ok(bb === 'flex', 'mobile: thanh "Đặt giờ" ghim ở đáy');
  ok(page.errors.length === 0, 'console mobile không lỗi' + (page.errors.length ? ': ' + page.errors.join(' | ') : ''));
  await page.context().close();
}

/* ---------------- trang nhận nuôi ---------------- */
{
  const page = await newPage(1440, 900);
  await page.goto(BASE + 'nhan-nuoi.html', { waitUntil: 'networkidle' });
  await page.click('[data-adopt="com"]');
  await page.waitForTimeout(800);
  ok(await page.$eval('#aCat', (s) => s.value) === 'com', 'nút "Muốn nhận nuôi Cốm" chọn sẵn Cốm trong đơn');
  await page.click('#adoptSubmit');
  await page.waitForTimeout(200);
  ok((await page.textContent('#aNameErr')).length > 0 && (await page.textContent('#aPromiseErr')).length > 0, 'đơn nhận nuôi thiếu: báo lỗi tại chỗ');
  await page.fill('#aName', 'Minh'); await page.fill('#aPhone', '0987654321'); await page.check('#aPromise', { force: true });
  await page.click('#adoptSubmit');
  await page.waitForTimeout(1100);
  ok(await page.$eval('#adoptDone', (d) => !d.hidden), 'gửi đơn nhận nuôi thành công: ' + (await page.textContent('#adoptDoneText')).slice(0, 80));
  await page.selectOption('#sCat', 'bo'); await page.fill('#sName', 'Minh'); await page.fill('#sEmail', 'sai-email');
  await page.click('#sponsorSubmit'); await page.waitForTimeout(200);
  ok((await page.textContent('#sEmailErr')).length > 0, 'email sai: báo lỗi');
  await page.fill('#sEmail', 'minh@vidu.vn'); await page.click('#sponsorSubmit'); await page.waitForTimeout(1100);
  ok(await page.$eval('#sponsorDone', (d) => !d.hidden), 'đăng ký bảo trợ thành công');
  await page.screenshot({ path: path.join(OUT, 'a-done.png') });
  const imgs = await page.$$eval('img', (l) => l.filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src.slice(0, 80)));
  ok(imgs.length === 0, 'mọi ảnh trang nhận nuôi tải được' + (imgs.length ? ': ' + imgs.join(', ') : ''));
  ok(page.errors.length === 0, 'console trang nhận nuôi không lỗi' + (page.errors.length ? ': ' + page.errors.join(' | ') : ''));
  await page.context().close();
}

log('\n' + (fails.length ? fails.length + ' FAIL:\n- ' + fails.join('\n- ') : 'Tất cả PASS'));
await browser.close();
