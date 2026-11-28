/* Trang nhận nuôi: chọn bé từ nhãn, hai đơn có kiểm tra tại chỗ, trạng thái gửi và thành công (demo). */
(function () {
  'use strict';
  var M = window.MHR, doc = document;
  var $ = function (id) { return doc.getElementById(id); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function find(list, id) { return list.filter(function (c) { return c.id === id; })[0]; }

  $$('.frame__img, .print img').forEach(function (img) {
    var done = function () { img.classList.add('is-loaded'); };
    if (img.complete && img.naturalWidth) done(); else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
  });

  // Nút "Muốn nhận nuôi ..." trên nhãn: chọn sẵn bé trong đơn
  $$('[data-adopt]').forEach(function (b) {
    b.addEventListener('click', function () {
      $('aCat').value = b.getAttribute('data-adopt');
      setErr($('aCat'), 'aCatErr', '');
      $('adoptForm').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { $('aName').focus({ preventScroll: true }); }, reduce ? 0 : 500);
    });
  });

  function setErr(input, id, msg) { $(id).textContent = msg || ''; if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false'); return !msg; }
  function phoneOk(v) { return /^0\d{9}$/.test(v.replace(/[\s.\-]/g, '')); }

  function wire(form, rules, onDone) {
    var tried = false, submit = form.querySelector('[type="submit"]'), label = submit.textContent;
    function check() {
      var first = null;
      rules.forEach(function (r) { var msg = r.test(); if (!setErr(r.el, r.err, msg)) first = first || r.el; });
      if (first) first.focus();
      return !first;
    }
    rules.forEach(function (r) { r.el.addEventListener(r.el.type === 'checkbox' || r.el.tagName === 'SELECT' ? 'change' : 'input', function () { if (tried) setErr(r.el, r.err, r.test()); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); tried = true;
      if (!check()) return;
      submit.disabled = true; submit.setAttribute('aria-busy', 'true'); submit.textContent = 'Đang gửi…';
      setTimeout(function () { submit.disabled = false; submit.removeAttribute('aria-busy'); submit.textContent = label; onDone(); }, 700);
    });
  }

  var aForm = $('adoptForm'), aDone = $('adoptDone');
  wire(aForm, [
    { el: $('aCat'), err: 'aCatErr', test: function () { return $('aCat').value ? '' : 'Chọn bé bạn muốn nhận nuôi.'; } },
    { el: $('aName'), err: 'aNameErr', test: function () { return $('aName').value.trim().length >= 2 ? '' : 'Nhập tên để chị Mai biết gọi ai.'; } },
    { el: $('aPhone'), err: 'aPhoneErr', test: function () { return phoneOk($('aPhone').value) ? '' : 'Số điện thoại cần 10 chữ số, bắt đầu bằng 0.'; } },
    { el: $('aPromise'), err: 'aPromiseErr', test: function () { return $('aPromise').checked ? '' : 'Đánh dấu ô này để gửi đơn. Đây là điều kiện duy nhất.'; } }
  ], function () {
    var c = find(M.FOSTER, $('aCat').value);
    var home = (aForm.querySelector('input[name="home"]:checked') || {}).value;
    try { var all = JSON.parse(store('mhr-adopt') || '[]'); all.push({ cat: c.id, name: $('aName').value.trim(), home: home, at: Date.now() }); store('mhr-adopt', JSON.stringify(all.slice(-10))); } catch (e) {}
    $('adoptDoneText').textContent = 'Đơn nhận nuôi ' + c.name + ' đứng tên ' + $('aName').value.trim() + ', ở ' + home.toLowerCase() + '. Chị Mai sẽ gọi lại trong hai ngày. Trong lúc chờ, bạn có thể đặt một khung giờ để gặp ' + c.name + ' ở quán.';
    aForm.hidden = true; aDone.hidden = false; aDone.focus({ preventScroll: true });
    aDone.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });
  $('adoptAgain').addEventListener('click', function () { aDone.hidden = true; aForm.hidden = false; $('aName').focus(); });

  var sForm = $('sponsorForm'), sDone = $('sponsorDone');
  wire(sForm, [
    { el: $('sCat'), err: 'sCatErr', test: function () { return $('sCat').value ? '' : 'Chọn bé bạn muốn bảo trợ.'; } },
    { el: $('sName'), err: 'sNameErr', test: function () { return $('sName').value.trim().length >= 2 ? '' : 'Nhập tên để in lên thiệp.'; } },
    { el: $('sEmail'), err: 'sEmailErr', test: function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('sEmail').value.trim()) ? '' : 'Email chưa đúng dạng, ví dụ ten@vidu.vn.'; } }
  ], function () {
    var c = find(M.CATS, $('sCat').value);
    $('sponsorDoneText').textContent = 'Bạn đã đăng ký bảo trợ ' + c.name + ', 150.000đ mỗi tháng. Thiệp đầu tiên có dấu chân của ' + c.name + ' sẽ ghi tên ' + $('sName').value.trim() + '.';
    sForm.hidden = true; sDone.hidden = false; sDone.focus({ preventScroll: true });
    sDone.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });
  $('sponsorAgain').addEventListener('click', function () { sDone.hidden = true; sForm.hidden = false; $('sCat').value = ''; $('sCat').focus(); });

  // ?be=bo chọn sẵn bé để bảo trợ
  var m = /[?&]be=([a-z]+)/.exec(location.search);
  if (m && find(M.CATS, m[1])) $('sCat').value = m[1];
})();
