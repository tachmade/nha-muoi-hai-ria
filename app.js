/* Nhà Mười Hai Ria: hành vi riêng của trang.
   Signature: núm giờ của mèo. Một giá trị (phút trong ngày) đổi cả trang:
   vệt nắng trên tường, trạng thái 12 bé, nhãn, danh mục, và khung giờ trong phiếu đặt chỗ. */
(function () {
  'use strict';

  var M = window.MHR, CATS = M.CATS;
  var doc = document, root = doc.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var smallMQ = matchMedia('(max-width: 860px)');
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (id) { return doc.getElementById(id); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  var catById = {}; CATS.forEach(function (c, i) { c.index = i; catById[c.id] = c; });
  var LAST_START = 1230; // 20:30

  function store(key, val) { try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; } }

  /* ---------------------------------------------------------- ảnh hiện mượt */
  function markLoaded(img) { img.classList.add('is-loaded'); }
  $$('.frame__img, .print img, .path__img, .path__faces img, .story__reveal img').forEach(function (img) {
    if (img.complete && img.naturalWidth) markLoaded(img);
    else { img.addEventListener('load', function () { markLoaded(img); }, { once: true });
           img.addEventListener('error', function () { markLoaded(img); }, { once: true }); }
  });

  /* ------------------------------------------------------- chế độ bậu cửa */
  var sill = $('bau-cua'), stage = sill.querySelector('.sill__stage'), track = sill.querySelector('.sill__track'), rail = $('rail');
  var exhibits = $$('.exhibit', rail);
  var native = smallMQ.matches || reduce;
  function computeSpan() {
    var over = rail.scrollWidth - innerWidth;
    return clamp(1 + (over / innerHeight) * 0.92, 2.4, 6.5);
  }
  if (native) {
    sill.removeAttribute('data-sc-act'); sill.removeAttribute('data-sc-span');
    stage.removeAttribute('data-sc-stage'); stage.classList.remove('sc-stage');
    rail.removeAttribute('data-sc-pan');
    sill.classList.add('is-native');
  } else {
    sill.setAttribute('data-sc-span', computeSpan().toFixed(2));
  }

  // Ảnh trên bậu nằm ngoài khung nhìn theo chiều ngang nên lazy của trình duyệt tải quá muộn.
  // Tải chúng khi người xem bắt đầu cuộn (không tranh băng thông với ảnh hero lúc mở trang).
  var railEager = false;
  function loadRail() {
    if (railEager) return; railEager = true;
    $$('.frame__img', rail).forEach(function (img) { img.loading = 'eager'; });
  }
  addEventListener('scroll', function onFirst() { if (scrollY > innerHeight * 0.2) { loadRail(); removeEventListener('scroll', onFirst); } }, { passive: true });

  var sc = window.ScrollCraft ? window.ScrollCraft.mount(doc) : null;
  var sillAct = null;
  if (sc) sc.acts.forEach(function (a) { if (a.el === sill) sillAct = a; });

  smallMQ.addEventListener && smallMQ.addEventListener('change', function () { if (!reduce) location.reload(); });

  /* Vị trí cache cho hiệu ứng "nhấc ảnh lên" và nhảy tới bé */
  var geo = { top: 0, h: 0, over: 0, items: [] };
  function measure() {
    var r = sill.getBoundingClientRect();
    geo.top = r.top + scrollY; geo.h = r.height;
    geo.over = Math.max(rail.scrollWidth - innerWidth, 0);
    geo.items = exhibits.map(function (ex) { return { el: ex, btn: ex.querySelector('.exhibit__open'), left: ex.offsetLeft, w: ex.offsetWidth, last: -1 }; });
  }
  function sillProgress() { return clamp((scrollY - geo.top) / Math.max(geo.h - innerHeight, 1), 0, 1); }

  function liftRail() {
    if (native) return;
    var x = -(geo.over * 1.02) * sillProgress();
    var vw = innerWidth;
    for (var i = 1; i < geo.items.length; i++) {
      var it = geo.items[i];
      var sx = it.left + x;
      var lift = smooth((vw - sx) / (vw * 0.34));
      if (Math.abs(lift - it.last) > 0.004) { it.btn.style.setProperty('--lift', lift.toFixed(3)); it.last = lift; }
    }
  }

  function goToCat(id, opts) {
    opts = opts || {};
    var ex = $('be-' + id); if (!ex) return;
    var btn = ex.querySelector('.exhibit__open');
    var behavior = (reduce || opts.instant) ? 'auto' : 'smooth';
    if (native) {
      var sillTop = sill.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(root).getPropertyValue('--topbar-h')) || 60) - 8;
      var headH = sill.querySelector('.sill__head').offsetHeight;
      scrollTo({ top: sillTop + headH * 0.5, behavior: behavior });
      track.scrollTo({ left: ex.offsetLeft - (track.clientWidth - ex.offsetWidth) / 2, behavior: behavior });
    } else {
      measure();
      var p = clamp((ex.offsetLeft + ex.offsetWidth / 2 - innerWidth / 2) / Math.max(geo.over * 1.02, 1), 0, 1);
      scrollTo({ top: geo.top + p * (geo.h - innerHeight), behavior: behavior });
    }
    if (opts.focus) setTimeout(function () { btn.focus({ preventScroll: true }); }, behavior === 'smooth' ? 650 : 30);
  }

  // Bàn phím đi qua dãy bậu cửa: đưa bé đang được focus vào giữa màn hình.
  var jumping = false;
  rail.addEventListener('focusin', function (e) {
    if (native || jumping) return;
    var ex = e.target.closest('.exhibit'); if (!ex) return;
    var r = ex.getBoundingClientRect();
    if (r.left >= 0 && r.right <= innerWidth) return;
    jumping = true; goToCat(ex.dataset.cat, { instant: true }); setTimeout(function () { jumping = false; }, 60);
  });

  /* ------------------------------------------------------------ trạng thái */
  var now = M.nowHCM();
  var state = { minute: 900, live: true, closedNow: false, from: null };
  function liveMinute() {
    now = M.nowHCM();
    var m = Math.floor(now.min / 30) * 30;
    state.closedNow = now.min < M.OPEN || now.min >= M.CLOSE || now.dow === 1;
    return clamp(m, M.OPEN, LAST_START);
  }
  state.minute = liveMinute();

  /* ---------------------------------------------------- nắng trên tường */
  var wall = doc.querySelector('.wall'), sunEl = wall.querySelector('.sun'), lampEl = wall.querySelector('.lamp'), duskEl = wall.querySelector('.wall__dusk');
  var SUN = [
    { m: 540,  x: 58,  y: 2,  sk: 26,  sy: 1.1,  op: 0.82, c: [255, 247, 220] },
    { m: 720,  x: 34,  y: -6, sk: 6,   sy: 0.9,  op: 0.95, c: [255, 251, 232] },
    { m: 900,  x: 8,   y: 3,  sk: -18, sy: 1.04, op: 0.92, c: [255, 247, 216] },
    { m: 1050, x: -12, y: 12, sk: -33, sy: 1.22, op: 0.8,  c: [255, 214, 168] },
    { m: 1110, x: -20, y: 18, sk: -38, sy: 1.3,  op: 0,    c: [255, 200, 150] },
    { m: 1260, x: -20, y: 18, sk: -38, sy: 1.3,  op: 0,    c: [255, 200, 150] }
  ];
  var TONE = [ { m: 540, c: [255, 243, 198] }, { m: 780, c: [255, 240, 179] }, { m: 1020, c: [255, 238, 172] }, { m: 1110, c: [247, 228, 166] }, { m: 1260, c: [242, 222, 160] } ];
  function sample(list, m) {
    for (var i = 0; i < list.length - 1; i++) {
      if (m <= list[i + 1].m) { var a = list[i], b = list[i + 1]; return { a: a, b: b, t: (m - a.m) / (b.m - a.m) }; }
    }
    var l = list[list.length - 1]; return { a: l, b: l, t: 0 };
  }
  function mixC(a, b, t) { return 'rgb(' + Math.round(lerp(a[0], b[0], t)) + ',' + Math.round(lerp(a[1], b[1], t)) + ',' + Math.round(lerp(a[2], b[2], t)) + ')'; }
  function applySun(m) {
    var s = sample(SUN, m), a = s.a, b = s.b, t = s.t;
    sunEl.style.setProperty('--sun-x', lerp(a.x, b.x, t).toFixed(2) + 'vw');
    sunEl.style.setProperty('--sun-y', lerp(a.y, b.y, t).toFixed(2) + 'vh');
    sunEl.style.setProperty('--sun-sk', lerp(a.sk, b.sk, t).toFixed(2) + 'deg');
    sunEl.style.setProperty('--sun-sy', lerp(a.sy, b.sy, t).toFixed(3));
    sunEl.style.setProperty('--sun-op', lerp(a.op, b.op, t).toFixed(3));
    sunEl.style.color = mixC(a.c, b.c, t);
    lampEl.style.opacity = smooth((m - 1050) / 90).toFixed(3);
    duskEl.style.opacity = (0.07 * smooth((m - 1060) / 140)).toFixed(3);
    var tn = sample(TONE, m);
    root.style.setProperty('--wall-tone', mixC(tn.a.c, tn.b.c, tn.t));
  }

  /* ------------------------------------------------------- vẽ lại toàn trang */
  var heroTitle = $('heroTitle'), dial = $('dial'), hour = $('hour'), hourOut = $('hourOut'), dialNow = $('dialNow'), dialNote = $('dialNote');
  var countEl = $('awakeCount'), bookbarStatus = $('bookbarStatus'), outroBook = doc.querySelector('[data-outro-book]');

  function statusFor(c, m) {
    if (state.live && now.dow === 1) return { awake: false, text: 'Hôm nay quán nghỉ, bé ngủ bù' };
    return M.statusAt(c, m);
  }
  function awakeAt(m) { return CATS.filter(function (c) { return statusFor(c, m).awake; }); }
  function namesList(arr) {
    var n = arr.map(function (c) { return c.name; });
    if (n.length <= 1) return n.join('');
    return n.slice(0, -1).join(', ') + ' và ' + n[n.length - 1];
  }

  function render() {
    var m = state.minute, t = M.fmt(m);
    applySun(m);

    // núm giờ
    if (+hour.value !== m) hour.value = m;
    hourOut.textContent = t;
    var hh = Math.floor(m / 60), mm = m % 60;
    hour.setAttribute('aria-valuetext', hh + ' giờ ' + (mm ? mm + ' phút' : 'đúng'));
    dial.classList.toggle('is-night', m >= 1080);
    dialNow.hidden = state.live;
    if (state.live && state.closedNow) {
      dialNote.textContent = now.dow === 1 ? 'Hôm nay thứ Hai, quán nghỉ. Kéo núm để xem lịch thức của các bé.' : 'Bây giờ quán đang đóng cửa. Núm giờ đang ở giờ mở cửa.';
    } else dialNote.textContent = '';

    // từng bé
    // Nhãn trên bậu đứng ngay dưới núm giờ nên không cần nhắc giờ; nhãn ở hero thì cần.
    var isNow = state.live && !state.closedNow;
    CATS.forEach(function (c) {
      var st = statusFor(c, m);
      $$('[data-status="' + c.id + '"]').forEach(function (el) {
        var inHero = !!el.closest('.label--hero');
        el.textContent = (inHero && !isNow) ? 'Lúc ' + t + ': ' + st.text.charAt(0).toLowerCase() + st.text.slice(1) : st.text;
        el.classList.toggle('is-awake', st.awake);
      });
      var ex = $('be-' + c.id);
      if (ex) { ex.classList.toggle('is-awake', st.awake); ex.classList.toggle('is-asleep', !st.awake); }
      $$('[data-cat="' + c.id + '"].catdex__item, [data-cat="' + c.id + '"].catsheet__item').forEach(function (el) {
        el.classList.toggle('is-awake', st.awake); el.classList.toggle('is-asleep', !st.awake);
      });
      var short = doc.querySelector('[data-status-short="' + c.id + '"]');
      if (short) { var nw = M.nextWake(c, m); short.textContent = st.awake ? 'Đang thức' : (nw ? 'Ngủ tới ' + M.fmt(nw) : 'Ngủ tới mai'); }
    });

    // câu đếm
    var aw = awakeAt(m);
    var when = state.live && !state.closedNow ? 'Bây giờ' : 'Lúc ' + t;
    if (state.live && now.dow === 1) countEl.innerHTML = 'Hôm nay quán nghỉ. Cả mười hai bé ngủ bù.';
    else if (!aw.length) countEl.innerHTML = when + ' <strong>cả nhà đang ngủ</strong>. Kéo núm sang giờ khác thử xem.';
    else countEl.innerHTML = when + ' có <strong>' + aw.length + ' bé thức</strong>: ' + namesList(aw) + '.';
    bookbarStatus.textContent = (state.live && !state.closedNow ? 'Bây giờ' : t) + ', ' + (aw.length ? aw.length + ' bé đang thức' : 'cả nhà đang ngủ');

    // câu mở đầu (Bơ)
    var bo = statusFor(catById.bo, m);
    if (state.live && state.closedNow) heroTitle.textContent = 'Bơ đang ngủ. Cả nhà cũng vậy, quán mở lại lúc 9:00.';
    else if (bo.awake) heroTitle.textContent = 'Bơ vừa dậy. Bạn có thể ngồi cạnh, nhưng đừng bế.';
    else heroTitle.textContent = 'Bơ đang ngủ. Bạn có thể ngồi cạnh, nhưng đừng đánh thức.';

    if (outroBook) outroBook.textContent = 'Đặt giờ lúc ' + t;

    if (state.from !== 'booking') booking.syncFromMinute(m);
    state.from = null;
  }

  function setMinute(m, from) {
    state.minute = clamp(Math.round(m / 30) * 30, M.OPEN, LAST_START);
    state.live = false; state.from = from || null;
    render();
  }

  hour.addEventListener('input', function () { setMinute(+hour.value, 'dial'); });
  dialNow.addEventListener('click', function () { state.live = true; state.minute = liveMinute(); render(); hour.focus(); });
  setInterval(function () {
    if (!state.live) return;
    var m = liveMinute();
    if (m !== state.minute) { state.minute = m; render(); }
  }, 30000);

  /* ------------------------------------------------------------- hồ sơ bé */
  var profile = $('profile'), profIdx = 0;
  function openProfile(id, opener) {
    var c = catById[id]; if (!c) return;
    profIdx = c.index;
    var img = $('profileImg');
    img.classList.remove('is-loaded');
    img.onload = function () { img.classList.add('is-loaded'); };
    img.src = M.img(c.photo, 640, 800, c.fx, c.fy);
    img.srcset = M.frameSet(c, [480, 640, 860]);
    img.sizes = '(max-width: 860px) 100vw, 460px';
    img.alt = c.alt;
    if (img.complete && img.naturalWidth) img.classList.add('is-loaded');
    $('profileNo').textContent = 'Hiện vật số ' + (c.index + 1) + ' trên 12';
    $('profileName').textContent = c.name + '.';
    $('profileCoat').textContent = c.coat;
    $('profileFacts').textContent = c.age + ' tuổi. Ngủ ' + c.sleep + ' tiếng. Không thích ' + c.dislike + '. Thích ' + c.like + '.';
    $('profileOrigin').textContent = c.origin.charAt(0).toUpperCase() + c.origin.slice(1);
    $('profileWake').textContent = M.wakeText(c);
    $('profileNote').textContent = c.note;
    var bar = $('profileBar'); bar.innerHTML = '';
    var span = M.CLOSE - M.OPEN;
    c.awake.forEach(function (r) {
      var s = doc.createElement('span'); s.className = 'schedule__seg';
      s.style.left = ((r[0] - M.OPEN) / span * 100) + '%'; s.style.width = ((r[1] - r[0]) / span * 100) + '%';
      bar.appendChild(s);
    });
    var mark = doc.createElement('span'); mark.className = 'schedule__now';
    mark.style.left = ((state.minute - M.OPEN) / span * 100) + '%'; bar.appendChild(mark);
    var st = statusFor(c, state.minute), ps = $('profileStatus');
    ps.textContent = (state.live && !state.closedNow ? '' : 'Lúc ' + M.fmt(state.minute) + ': ') + st.text;
    ps.classList.toggle('is-awake', st.awake);
    $('profileBook').textContent = 'Đặt giờ lúc ' + c.name + ' thức';
    if (!profile.open) { profile.showModal(); }
    try { history.replaceState(null, '', '#ho-so-' + c.id); } catch (e) {}
  }
  profile.addEventListener('close', function () { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} });
  profile.addEventListener('click', function (e) { if (e.target === profile) profile.close(); });
  $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { b.closest('dialog').close(); }); });
  $('profilePrev').addEventListener('click', function () { openProfile(CATS[(profIdx + CATS.length - 1) % CATS.length].id); });
  $('profileNext').addEventListener('click', function () { openProfile(CATS[(profIdx + 1) % CATS.length].id); });
  $('profileBook').addEventListener('click', function () {
    var c = CATS[profIdx];
    var start = null;
    for (var i = 0; i < c.awake.length; i++) { if (c.awake[i][1] - 30 >= state.minute) { start = Math.max(c.awake[i][0], state.minute); break; } }
    if (start == null) start = c.awake[0][0];
    profile.close();
    booking.setPicks([c.id]);
    setMinute(start, 'dial');
    $('dat-gio').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
  rail.addEventListener('click', function (e) {
    var b = e.target.closest('.exhibit__open'); if (!b) return;
    openProfile(b.closest('.exhibit').dataset.cat);
  });

  /* ------------------------------------------------- danh mục và trang danh sách */
  var catSheet = $('catSheet');
  doc.querySelector('.catsheet-btn').addEventListener('click', function () { catSheet.showModal(); });
  catSheet.addEventListener('click', function (e) { if (e.target === catSheet) catSheet.close(); });
  $$('.catdex__item, .catsheet__item').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (catSheet.open) catSheet.close();
      goToCat(a.dataset.cat, { focus: true });
      try { history.replaceState(null, '', '#be-' + a.dataset.cat); } catch (er) {}
    });
  });

  /* ------------------------------------------------------------- đặt giờ */
  var booking = (function () {
    var form = $('bookForm'), done = $('bookDone');
    var dateWrap = $('dateChips'), slotsWrap = $('slots'), slotNote = $('slotNote'), slotErr = $('slotErr');
    var gOut = $('guestsOut'), gMinus = $('guestsMinus'), gPlus = $('guestsPlus'), totalEl = $('bookTotal');
    var nameIn = $('bName'), phoneIn = $('bPhone'), agreeIn = $('bAgree'), submit = $('bookSubmit');
    var PRICE = { 60: 89000, 90: 119000 };
    var WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    var b = { date: null, dur: 60, slot: null, guests: 1, picks: [], tried: false, days: [] };

    function money(n) { return n.toLocaleString('vi-VN').replace(/,/g, '.') + 'đ'; }
    function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    function mine() { try { return JSON.parse(store('mhr-bookings') || '[]'); } catch (e) { return []; } }
    function seats(day, start) {
      var h = hash(day.key + '|' + start);
      var n = 4 + (h % 9);
      if (day.dow === 0 || day.dow === 6) n -= 3;
      if (h % 17 === 0) n = 0;
      mine().forEach(function (k) { if (k.date === day.key && k.start === start) n -= k.guests; });
      return clamp(n, 0, 12);
    }

    // bảy ngày tới, theo lịch TP.HCM
    (function buildDays() {
      var p = now.ymd.split('-').map(Number);
      for (var i = 0; i < 8; i++) {
        var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + i));
        var key = d.toISOString().slice(0, 10), dow = d.getUTCDay();
        var name = i === 0 ? 'Hôm nay' : i === 1 ? 'Ngày mai' : WD[dow];
        var sub = d.getUTCDate() + '/' + (d.getUTCMonth() + 1);
        var closed = dow === 1, late = i === 0 && now.min > M.CLOSE - 60 - 15;
        b.days.push({ key: key, dow: dow, name: name, sub: sub, full: WD[dow] + ', ' + sub, disabled: closed || late, why: closed ? 'Nghỉ, mèo ngủ bù' : late ? 'Đã hết giờ' : sub });
      }
      var html = '';
      b.days.forEach(function (d) {
        html += '<label class="chip"><input type="radio" name="date" value="' + d.key + '"' + (d.disabled ? ' disabled' : '') + '><span>' + d.name + '<small>' + d.why + '</small></span></label>';
      });
      dateWrap.innerHTML = html;
      var first = b.days.filter(function (d) { return !d.disabled; })[0];
      b.date = first ? first.key : null;
      var r = dateWrap.querySelector('input[value="' + b.date + '"]'); if (r) r.checked = true;
    })();
    function day() { return b.days.filter(function (d) { return d.key === b.date; })[0]; }

    function slotState(start) {
      var d = day(); if (!d) return { ok: false, seats: 0, why: '' };
      if (start + b.dur > M.CLOSE) return { ok: false, seats: 0, why: 'quá giờ' };
      if (d.key === now.ymd && start < now.min + 15) return { ok: false, seats: 0, why: 'đã qua' };
      var s = seats(d, start);
      if (s === 0) return { ok: false, seats: 0, why: 'hết chỗ' };
      if (s < b.guests) return { ok: false, seats: s, why: 'còn ' + s };
      return { ok: true, seats: s, why: 'còn ' + s + ' ghế' };
    }

    function renderSlots() {
      var html = '';
      for (var m = M.OPEN; m + b.dur <= M.CLOSE; m += 30) {
        var st = slotState(m);
        var pick = b.picks.length && b.picks.every(function (id) { return M.awakeDuring(catById[id], m, m + b.dur); });
        html += '<label class="slot' + (pick && st.ok ? ' has-pick' : '') + '"><input type="radio" name="slot" value="' + m + '"' +
          (st.ok ? '' : ' disabled') + (b.slot === m && st.ok ? ' checked' : '') + '><span><b>' + M.fmt(m) + '</b><small>' + st.why + '</small></span></label>';
      }
      slotsWrap.innerHTML = html;
      $('slotHint').hidden = !b.picks.length;
      renderNote();
      renderGuests();
    }

    function renderNote() {
      if (b.slot == null) { slotNote.innerHTML = ''; return; }
      var a = b.slot, z = b.slot + b.dur;
      var aw = CATS.filter(function (c) { return M.awakeDuring(c, a, z); });
      var faces = aw.slice(0, 6).map(function (c) { return '<img src="' + M.img(c.photo, 64, 64, c.fx, c.fy) + '" alt="" width="26" height="26">'; }).join('');
      var txt = 'Từ ' + M.fmt(a) + ' tới ' + M.fmt(z) + ', ';
      txt += aw.length ? 'có ' + aw.length + ' bé thức: ' + namesList(aw) + '.' : 'các bé đều ngủ. Vẫn ngồi cạnh được, nhưng sẽ rất yên.';
      var sleepy = b.picks.map(function (id) { return catById[id]; }).filter(function (c) { return !M.awakeDuring(c, a, z); });
      if (sleepy.length) {
        txt += ' ' + sleepy.map(function (c) { var n = M.nextWake(c, a); return c.name + ' ngủ trong khung này' + (n ? ', thức lúc ' + M.fmt(n) : ''); }).join('; ') + '.';
      }
      slotNote.innerHTML = (faces ? '<span class="faces">' + faces + '</span>' : '') + txt;
    }

    function maxGuests() { var st = b.slot != null ? slotState(b.slot) : null; return clamp(st && st.seats ? st.seats : 4, 1, 4); }
    function renderGuests() {
      var mx = b.slot != null ? Math.min(4, seats(day(), b.slot) || 4) : 4;
      if (b.guests > mx) b.guests = Math.max(1, mx);
      gOut.textContent = b.guests;
      gMinus.disabled = b.guests <= 1; gPlus.disabled = b.guests >= mx;
      totalEl.textContent = b.guests + ' khách, ' + b.dur + ' phút: ' + money(PRICE[b.dur] * b.guests) + ', trả tại quán.';
    }

    function syncFromMinute(m) {
      var st = slotState(m);
      if (st.ok) { b.slot = m; slotErr.textContent = ''; }
      else b.slot = null;
      renderSlots();
      if (!st.ok && st.why) {
        slotNote.innerHTML = 'Khung ' + M.fmt(m) + ' ' + (st.why === 'quá giờ' ? 'không đủ ' + b.dur + ' phút trước giờ đóng cửa' : st.why === 'đã qua' ? 'hôm nay đã qua' : st.why === 'hết chỗ' ? 'đã hết chỗ' : 'chỉ ' + st.why + ' ghế') + '. Chọn khung khác bên trên.';
      }
    }

    function setPicks(ids) {
      b.picks = ids.slice();
      $$('#catPick input').forEach(function (i) { i.checked = b.picks.indexOf(i.value) !== -1; });
      renderSlots();
    }

    dateWrap.addEventListener('change', function (e) { if (e.target.name === 'date') { b.date = e.target.value; syncFromMinute(state.minute); } });
    form.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'duration') { b.dur = +t.value; syncFromMinute(b.slot != null ? b.slot : state.minute); }
      else if (t.name === 'cats') { b.picks = $$('#catPick input:checked').map(function (i) { return i.value; }); renderSlots(); }
      else if (t.name === 'slot') { b.slot = +t.value; slotErr.textContent = ''; renderNote(); renderGuests(); setMinute(b.slot, 'booking'); }
    });
    gMinus.addEventListener('click', function () { b.guests = Math.max(1, b.guests - 1); renderGuests(); });
    gPlus.addEventListener('click', function () { b.guests = Math.min(maxGuests(), b.guests + 1); renderGuests(); });

    function setErr(input, errId, msg) {
      var el = $(errId); el.textContent = msg || '';
      if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }
    function validate() {
      var ok = true, first = null;
      var nm = nameIn.value.trim();
      if (!setErr(nameIn, 'bNameErr', nm.length < 2 ? 'Nhập tên để quán gọi đúng bạn khi tới.' : '')) { ok = false; first = first || nameIn; }
      var ph = phoneIn.value.replace(/[\s.\-]/g, '');
      if (!setErr(phoneIn, 'bPhoneErr', /^0\d{9}$/.test(ph) ? '' : 'Số điện thoại cần 10 chữ số, bắt đầu bằng 0.')) { ok = false; first = first || phoneIn; }
      if (b.slot == null) { slotErr.textContent = 'Chọn một khung giờ còn ghế.'; ok = false; first = first || slotsWrap.querySelector('input:not(:disabled)'); }
      else slotErr.textContent = '';
      if (!setErr(agreeIn, 'bAgreeErr', agreeIn.checked ? '' : 'Đánh dấu ô này để xác nhận bạn đã đọc nội quy.')) { ok = false; first = first || agreeIn; }
      if (first) first.focus();
      return ok;
    }
    [nameIn, phoneIn, agreeIn].forEach(function (i) {
      i.addEventListener(i.type === 'checkbox' ? 'change' : 'input', function () { if (b.tried) { var f = doc.activeElement; validate(); if (f && f !== doc.activeElement) f.focus(); } });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      b.tried = true;
      if (!validate()) return;
      submit.disabled = true; submit.setAttribute('aria-busy', 'true'); submit.textContent = 'Đang giữ chỗ…';
      setTimeout(function () {
        var d = day();
        var code = 'MHR-' + d.key.slice(5).replace('-', '') + '-' + M.fmt(b.slot).replace(':', '').padStart(4, '0');
        var rec = { code: code, date: d.key, start: b.slot, dur: b.dur, guests: b.guests, name: nameIn.value.trim(), picks: b.picks };
        var all = mine(); all.push(rec); store('mhr-bookings', JSON.stringify(all.slice(-20)));
        var picks = b.picks.map(function (id) { return catById[id]; });
        var pickTxt = picks.length ? namesList(picks) + (picks.every(function (c) { return M.awakeDuring(c, b.slot, b.slot + b.dur); }) ? ', thức trong khung này' : ', có bé sẽ ngủ, cứ ngồi cạnh') : 'Chưa chọn, để mèo chọn bạn';
        var rows = [['Ngày', d.full], ['Giờ', M.fmt(b.slot) + ' đến ' + M.fmt(b.slot + b.dur) + ' (' + b.dur + ' phút)'], ['Khách', b.guests + ', đứng tên ' + rec.name],
          ['Muốn gặp', pickTxt], ['Mã phiếu', code], ['Thanh toán', money(PRICE[b.dur] * b.guests) + ' tại quán']];
        $('doneLines').innerHTML = rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1].replace(/</g, '&lt;') + '</dd>'; }).join('');
        form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
        done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        submit.disabled = false; submit.removeAttribute('aria-busy'); submit.textContent = 'Đặt giờ gặp mèo';
      }, 750);
    });
    $('bookAgain').addEventListener('click', function () {
      agreeIn.checked = false; b.tried = false; done.hidden = true; form.hidden = false;
      setErr(agreeIn, 'bAgreeErr', ''); syncFromMinute(state.minute);
      form.querySelector('input:not(:disabled)').focus();
    });

    renderGuests();
    return { syncFromMinute: syncFromMinute, setPicks: setPicks };
  })();

  /* ---------------------------------------------------- chấm laser (tắt được) */
  (function laser() {
    var dot = $('laser'), btn = doc.querySelector('.laser-toggle');
    if (!fine || reduce || !dot || !btn) return;
    btn.hidden = false;
    var on = store('mhr-laser') !== 'off';
    var tx = -50, ty = -50, x = -50, y = -50, inside = false, raf = 0;
    function setOn(v) {
      on = v; store('mhr-laser', v ? 'on' : 'off');
      btn.setAttribute('aria-pressed', v ? 'true' : 'false');
      btn.querySelector('.laser-toggle__text').textContent = 'Chấm laser: ' + (v ? 'bật' : 'tắt');
      btn.title = v ? 'Tắt chấm laser' : 'Bật chấm laser';
      dot.classList.toggle('is-on', v && inside);
    }
    function loop() {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22;
      dot.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      raf = (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) ? requestAnimationFrame(loop) : 0;
    }
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX + 14; ty = e.clientY + 14;
      if (!inside) { inside = true; x = tx; y = ty; dot.classList.toggle('is-on', on); }
      if (on && !raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    doc.addEventListener('pointerleave', function () { inside = false; dot.classList.remove('is-on'); });
    btn.addEventListener('click', function () { setOn(!on); });
    setOn(on);
  })();

  /* ------------------------------------------------ dấu chân mèo khi bấm đặt */
  var PAW = '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="26" rx="9" ry="7.5"/><ellipse cx="9.5" cy="16" rx="3.6" ry="4.6" transform="rotate(-20 9.5 16)"/><ellipse cx="16" cy="9.5" rx="3.6" ry="4.8" transform="rotate(-6 16 9.5)"/><ellipse cx="24" cy="9.5" rx="3.6" ry="4.8" transform="rotate(6 24 9.5)"/><ellipse cx="30.5" cy="16" rx="3.6" ry="4.6" transform="rotate(20 30.5 16)"/></svg>';
  doc.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-book], #bookSubmit, #profileBook');
    if (!btn || reduce) return;
    var r = btn.getBoundingClientRect();
    var px = e.detail ? e.clientX - r.left : r.width / 2, py = e.detail ? e.clientY - r.top : r.height / 2;
    var s = doc.createElement('span'); s.className = 'paw'; s.innerHTML = PAW;
    s.style.left = px + 'px'; s.style.top = py + 'px';
    btn.appendChild(s);
    setTimeout(function () { s.remove(); }, 800);
  });

  /* --------------------------------------------- cuộn: hero nhiều lớp, ảnh hẻm */
  var hero = doc.querySelector('.hero'), scene = $('scene'), topbar = $('topbar');
  var storyFig = doc.querySelector('.story__reveal'), storyImg = storyFig && storyFig.querySelector('img'), storyCover = storyFig && storyFig.querySelector('.story__cover');
  var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  var bookbar = $('bookbar');
  // Vị trí cache (đo lại khi đổi cỡ), để mỗi khung cuộn không phải đọc layout.
  var pos = { heroH: 1, storyTop: 0, storyH: 1, last: {} };
  // Ảnh hẻm chỉ đo khi phần câu chuyện sắp vào màn hình (phần đó dùng content-visibility, đo sớm sẽ bắt trình duyệt dựng nó).
  var storyNear = false;
  if (storyFig && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting && !storyNear) { storyNear = true; measureScroll(); onScroll(); } });
    }, { rootMargin: '120% 0px 120% 0px' }).observe(doc.querySelector('.story'));
  }
  function measureScroll() {
    pos.heroH = hero.offsetHeight || 1;
    if (storyFig && storyNear) { var r = storyFig.getBoundingClientRect(); pos.storyTop = r.top + scrollY; pos.storyH = r.height || 1; }
  }
  function setVar(el, k, v) { if (pos.last[k] !== v) { el.style.setProperty(k, v); pos.last[k] = v; } }

  function onScroll() {
    var y = scrollY, vh = innerHeight;
    var sc8 = y > 8;
    if (pos.last.scrolled !== sc8) { topbar.classList.toggle('is-scrolled', sc8); pos.last.scrolled = sc8; }
    if (!reduce) {
      if (y < pos.heroH + 40) {
        var p = clamp(y / pos.heroH, 0, 1);
        setVar(scene, '--far-y', (p * 64).toFixed(1) + 'px');
        setVar(scene, '--far-s', (1.07 - 0.07 * p).toFixed(3));
        setVar(scene, '--near-y', (-p * 52).toFixed(1) + 'px');
        setVar(scene, '--shL', (38 - 26 * p).toFixed(1) + 'deg');
      }
      if (storyFig && storyNear) {
        var top = pos.storyTop - y;
        if (top + pos.storyH > -100 && top < vh + 100) {
          var t = smooth((vh - top) / (vh * 0.62));
          var tv = 'translate3d(0,' + (-t * 101).toFixed(2) + '%,0)';
          if (pos.last.cover !== tv) { storyCover.style.transform = tv; pos.last.cover = tv; }
          var q = clamp((vh - top) / (vh + pos.storyH), 0, 1);
          storyImg.style.transform = 'translate3d(0,' + ((0.5 - q) * 60).toFixed(1) + 'px,0) scale(1.14)';
        }
      }
    }
    liftRail();
  }
  var ticking = false;
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); } }, { passive: true });

  // con trỏ: ảnh trong ô cửa lệch ngược, nhãn lệch theo, như nghiêng đầu nhìn vào
  if (fine && !reduce) {
    hero.addEventListener('pointermove', function (e) {
      ptr.tx = (e.clientX / innerWidth - 0.5); ptr.ty = (e.clientY / innerHeight - 0.5);
      if (!ptr.raf) ptr.raf = requestAnimationFrame(ptrLoop);
    });
    hero.addEventListener('pointerleave', function () { ptr.tx = 0; ptr.ty = 0; if (!ptr.raf) ptr.raf = requestAnimationFrame(ptrLoop); });
  }
  function ptrLoop() {
    ptr.x += (ptr.tx - ptr.x) * 0.08; ptr.y += (ptr.ty - ptr.y) * 0.08;
    scene.style.setProperty('--px', (-ptr.x * 14).toFixed(2) + 'px');
    scene.style.setProperty('--lx', (ptr.x * 12).toFixed(2) + 'px');
    ptr.raf = (Math.abs(ptr.tx - ptr.x) > 0.001 || Math.abs(ptr.ty - ptr.y) > 0.001) ? requestAnimationFrame(ptrLoop) : 0;
  }

  // thanh "Đặt giờ" ở đáy (mobile) ẩn khi đã tới phần đặt giờ
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (en) { bookbar.classList.toggle('is-hidden', en.isIntersecting); }); }, { rootMargin: '0px 0px -30% 0px' })
      .observe($('dat-gio'));
  }

  /* ------------------------------------------------------------- khởi động */
  function relayout() {
    if (!native && sillAct && sc) { sillAct.span = computeSpan(); sc.layout(); }
    measure(); measureScroll(); onScroll();
  }
  var lastW = innerWidth;
  addEventListener('resize', function () { if (innerWidth === lastW && smallMQ.matches) return; lastW = innerWidth; relayout(); }, { passive: true });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(relayout);
  addEventListener('load', relayout);

  // Phiếu đặt giờ đổi chiều cao (gửi xong, báo lỗi): đo lại vị trí cache.
  if ('ResizeObserver' in window) {
    var roT = 0;
    new ResizeObserver(function () { clearTimeout(roT); roT = setTimeout(function () { measure(); measureScroll(); }, 120); }).observe(doc.querySelector('main'));
  }

  measure();
  measureScroll();
  render();
  onScroll();
  if (reduce && storyCover) storyCover.style.display = 'none';

  // link sâu: #ho-so-bo mở hồ sơ, #be-bo nhảy tới bé trên bậu cửa
  function routeHash(instant) {
    var hsh = location.hash;
    if (/^#ho-so-/.test(hsh) && catById[hsh.slice(7)]) openProfile(hsh.slice(7));
    else if (/^#be-/.test(hsh) && catById[hsh.slice(4)]) setTimeout(function () { goToCat(hsh.slice(4), { instant: instant }); }, 60);
  }
  routeHash(true);
  addEventListener('hashchange', function () { routeHash(false); });
})();
