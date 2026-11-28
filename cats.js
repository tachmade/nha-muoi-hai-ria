/* Nhà Mười Hai Ria: dữ liệu dùng chung cho trang chính và trang nhận nuôi.
   Mọi nhãn dùng cùng một khuôn: tên, chất liệu (bộ lông), xuất xứ, tuổi, giờ ngủ,
   không thích, thích, giờ thức. Giờ tính bằng phút trong ngày, theo giờ TP.HCM. */
(function (g) {
  'use strict';

  var OPEN = 9 * 60, CLOSE = 21 * 60;

  function h(s) { var p = s.split(':'); return (+p[0]) * 60 + (+(p[1] || 0)); }
  function w(a, b) { return [h(a), h(b)]; }

  /* fx, fy: điểm lấy nét khi cắt ảnh về khung 4:5 (dịch vụ ảnh của Unsplash). */
  var CATS = [
    { id: 'bo', name: 'Bơ', coat: 'Mèo ta, lông cam trắng',
      origin: 'thùng giấy trước tiệm tạp hoá đầu hẻm, 2021',
      age: 4, sleep: 16, dislike: 'bị bế', like: 'hộp giấy',
      awake: [w('9:00', '10:00'), w('15:00', '17:30'), w('20:00', '21:00')],
      note: 'Ngủ ở bậu cửa từ trưa. Nếu bé mở một mắt, nghĩa là bé đang xét duyệt bạn.',
      photo: '1789153432911-324e487acc51', fx: 0.5, fy: 0.55,
      alt: 'Mèo cam trắng ngủ say, đầu tựa lên bậu cửa sổ trắng',
      credit: 'Mikhail Volkov', src: 'BqalGtvNpTw' },
    { id: 'mit', name: 'Mít', coat: 'Mèo ta, lông vàng mướp',
      origin: 'gầm xe bánh mì ở ngã ba, 2020',
      age: 5, sleep: 14, dislike: 'tiếng máy xay cà phê', like: 'nằm cạnh ly của khách',
      awake: [w('9:00', '12:00'), w('16:00', '19:00')],
      note: 'Đeo thẻ "I’m adopted" như huy chương. Đừng để bé thò chân vào ly.',
      photo: '1696995664102-455684f52be0', fx: 0.27, fy: 0.55,
      alt: 'Mèo vàng mướp đeo thẻ tên nằm duỗi trên kệ gỗ, cạnh một ly cà phê giấy',
      credit: 'Brendan Sapp', src: 'QHoIV7DMLkk' },
    { id: 'khoi', name: 'Khói', coat: 'Mèo lông ngắn, xám tro',
      origin: 'căn hộ cho thuê, bị bỏ lại khi chủ chuyển đi, 2022',
      age: 3, sleep: 18, dislike: 'ai gõ cửa nhà gỗ của bé', like: 'chỗ càng chật càng tốt',
      awake: [w('13:00', '14:30'), w('19:00', '21:00')],
      note: 'Ngủ nhiều nhất nhà. Thức dậy là đi một vòng kiểm tra rồi ngủ tiếp.',
      photo: '1653828950828-ff635393f11d', fx: 0.6, fy: 0.55,
      alt: 'Mèo xám ngủ trong một chiếc nhà gỗ có ô cửa vuông',
      credit: 'Oscar Fickel', src: '4tjAuM2OPLk' },
    { id: 'mun', name: 'Mun', coat: 'Mèo đen, mắt vàng',
      origin: 'chợ Bà Chiểu, một đêm rằm, 2021',
      age: 4, sleep: 13, dislike: 'đèn flash', like: 'ngồi trên cao nhìn xuống khách',
      awake: [w('9:30', '13:00'), w('17:00', '21:00')],
      note: 'Mắt vàng trong bóng tối không phải để doạ ai. Bé chỉ đang tò mò.',
      photo: '1791024151040-487a9bf03172', fx: 0.56, fy: 0.5,
      alt: 'Mèo đen mắt vàng tròn xoe ló đầu qua một gờ gỗ',
      credit: 'Matthias', src: 'Dvn1aZmwMdg' },
    { id: 'sua', name: 'Sữa', coat: 'Mèo trắng, mắt hổ phách',
      origin: 'ban công tầng ba nhà bên, tự sang chơi rồi ở luôn, 2023',
      age: 2, sleep: 15, dislike: 'xe máy rồ ga', like: 'ngồi bậu cửa đếm chim',
      awake: [w('9:00', '11:30'), w('14:00', '16:00')],
      note: 'Đếm chim chưa bao giờ đếm xong. Ngồi cạnh bé thì nói nhỏ thôi.',
      photo: '1766187521162-d5860ff53a71', fx: 0.72, fy: 0.55,
      alt: 'Mèo trắng ngồi trên bậu cửa sổ khung gỗ, nhìn ra ngoài',
      credit: 'Stacy', src: 'fqUDMKk8D58' },
    { id: 'tieu', name: 'Tiêu', coat: 'Mèo mướp xám',
      origin: 'song sắt cửa sổ phòng chị Mai, một sáng mưa, 2019',
      age: 7, sleep: 17, dislike: 'bị vuốt ngược lông', like: 'vệt nắng lúc hai giờ chiều',
      awake: [w('11:00', '13:00'), w('18:00', '20:00')],
      note: 'Bé đầu tiên của nhà. Mọi chuyện bắt đầu từ cái song sắt này.',
      photo: '1739553622517-0c6ae935b091', fx: 0.3, fy: 0.62,
      alt: 'Mèo mướp xám cuộn tròn ngủ trên bậu cửa có song sắt hoa',
      credit: 'L', src: '1trtlwd937w' },
    { id: 'che', name: 'Chè', coat: 'Mèo tam thể',
      origin: 'hội chợ thú cưng, bị trả lại sau một tuần, 2022',
      age: 3, sleep: 14, dislike: 'bàn tay lạ chạm vào bụng', like: 'mặt bàn trắng mát',
      awake: [w('10:00', '12:30'), w('16:30', '19:30')],
      note: 'Ba màu, ba tâm trạng một ngày. Buổi chiều là tâm trạng dễ chịu nhất.',
      photo: '1698208842175-816639ec9ca3', fx: 0.66, fy: 0.5,
      alt: 'Mèo tam thể nằm trên mặt bàn trắng, nhìn sang bên',
      credit: 'Ingrid Halim', src: 'WQK4dKLFpSg' },
    { id: 'bacxiu', name: 'Bạc Xỉu', coat: 'Mèo Xiêm, mắt xanh',
      origin: 'chủ cũ đi du học, gửi lại kèm một túi hạt, 2023',
      age: 2, sleep: 13, dislike: 'bị lơ', like: '“nói chuyện” với khách',
      awake: [w('9:00', '10:30'), w('13:30', '17:00'), w('19:30', '21:00')],
      note: 'Màu lông giống ly bạc xỉu nên có tên này. Bé trả lời mọi câu hỏi, kể cả câu không ai hỏi.',
      photo: '1568309386325-ef86f13ac533', fx: 0.34, fy: 0.5,
      alt: 'Mèo Xiêm mắt xanh nằm duỗi trên bàn gỗ trắng',
      credit: 'Alex Meier', src: 'ZY97RvOiAOA' },
    { id: 'muop', name: 'Mướp', coat: 'Mèo mướp, ngực trắng',
      origin: 'quán cà phê vỉa hè Phan Xích Long, ngồi lì trên ghế, 2020',
      age: 5, sleep: 15, dislike: 'ai ngồi vào ghế của bé', like: 'mùi sữa trong ly latte',
      awake: [w('12:00', '15:00'), w('18:30', '21:00')],
      note: 'Có một cái ghế riêng ở bàn số bốn. Bé sẽ nhìn bạn cho tới khi bạn đứng dậy.',
      photo: '1762534883024-981d0cc58643', fx: 0.5, fy: 0.52,
      alt: 'Mèo mướp ngực trắng ngồi trên ghế sắt, phía trước là ly latte',
      credit: 'Esra Afşar', src: '296jorkJ0Ik' },
    { id: 'me', name: 'Mè', coat: 'Mèo đen, ngực trắng',
      origin: 'trạm xe buýt Hàng Xanh, 2021',
      age: 4, sleep: 16, dislike: 'cửa đóng', like: 'nhìn ra đường qua cửa kính',
      awake: [w('14:00', '17:00'), w('20:00', '21:00')],
      note: 'Cửa nào đóng, bé ngồi trước cửa đó. Cửa mở rồi thì bé không ra.',
      photo: '1584126421021-4d1e488e5469', fx: 0.52, fy: 0.5,
      alt: 'Mèo đen ngực trắng ngồi ngược sáng bên cửa sổ',
      credit: 'Tatiana Rodriguez', src: 'wBQChhGiigQ' },
    { id: 'dau', name: 'Đậu', coat: 'Mèo đồi mồi',
      origin: 'thùng xốp ở chợ Thị Nghè, 2020',
      age: 6, sleep: 16, dislike: 'bị nhìn chằm chằm (bé sẽ nhìn lại)', like: 'gối của khách',
      awake: [w('9:00', '10:00'), w('15:30', '18:00')],
      note: 'Thắng mọi cuộc thi nhìn nhau. Đừng thử.',
      photo: '1749762796526-e207c2cb8db4', fx: 0.5, fy: 0.4,
      alt: 'Mèo đồi mồi nằm phơi nắng, nhìn thẳng vào ống kính',
      credit: 'Erica Lin', src: '4l4MrHRGlcU' },
    { id: 'bong', name: 'Bông', coat: 'Mèo lông dài, mướp trắng',
      origin: 'nhà kho của một tiệm vải, 2022',
      age: 3, sleep: 14, dislike: 'máy sấy tóc', like: 'được chải lông (khi bé xin)',
      awake: [w('10:00', '13:30'), w('17:30', '20:00')],
      note: 'Rụng lông như tuyết. Áo đen nên để ở nhà.',
      photo: '1764708844823-00d2188dafd8', fx: 0.4, fy: 0.6,
      alt: 'Mèo lông dài ngồi trong nắng bên cửa sổ, nhìn ra ngoài',
      credit: 'Jonathan Ikemura', src: 'UxWy8Un2Mjc' }
  ];

  /* Bốn bé đang tạm trú, chờ nhà (trang nhận nuôi). Cùng khuôn nhãn. */
  var FOSTER = [
    { id: 'hem', name: 'Hẻm', coat: 'Mèo ta, trắng đốm vàng',
      origin: 'giữa hẻm 46, cạnh hàng xe máy, 2026',
      age: '6 tháng', sleep: 15, dislike: 'tiếng còi xe', like: 'lăn ra giữa sàn',
      awake: [w('9:00', '12:00'), w('15:00', '18:00')],
      note: 'Đã tiêm hai mũi, đã triệt sản. Hợp nhà có người ở nhà ban ngày.',
      photo: '1719560629227-fb851297fa3a', fx: 0.5, fy: 0.72,
      alt: 'Mèo con trắng đốm vàng ngồi trên nền xi măng trong hẻm, phía sau là xe máy',
      credit: 'Duong Ngan', src: '4IIJ-KAREng' },
    { id: 'lac', name: 'Lạc', coat: 'Mèo mướp, mắt xanh',
      origin: 'được gửi tới quán trong một hộp giày, 2026',
      age: '3 tháng', sleep: 18, dislike: 'ngồi yên', like: 'đuổi dây giày',
      awake: [w('10:00', '12:00'), w('16:00', '19:00')],
      note: 'Đang tuổi nghịch. Hợp nhà có một bé mèo hiền để làm anh chị.',
      photo: '1718521691281-6204bb2106e4', fx: 0.42, fy: 0.55,
      alt: 'Mèo con mướp ngồi trên sàn gỗ, nhìn thẳng',
      credit: 'Kylli Kittus', src: 'YfNJ_ehEzTc' },
    { id: 'com', name: 'Cốm', coat: 'Mèo ta, trắng cam',
      origin: 'gốc cây trước trường tiểu học, 2026',
      age: '4 tháng', sleep: 16, dislike: 'bị tắm', like: 'trèo lên vali',
      awake: [w('9:00', '11:00'), w('14:00', '17:00')],
      note: 'Rất bạo dạn với người lạ. Hợp nhà có trẻ lớn, biết nhẹ tay.',
      photo: '1576446002066-a3739b376eef', fx: 0.48, fy: 0.6,
      alt: 'Mèo con trắng cam đứng trên bàn, nhìn vào ống kính',
      credit: 'Jozsef Hocza', src: 'bYro4oPxOOA' },
    { id: 'nep', name: 'Nếp', coat: 'Mèo ta, trắng xám',
      origin: 'mái tôn nhà bên, mắc kẹt sau cơn mưa, 2025',
      age: '1 tuổi', sleep: 15, dislike: 'chỗ đông người', like: 'ngồi sau rèm cửa',
      awake: [w('11:00', '13:00'), w('18:00', '20:00')],
      note: 'Nhút nhát hai tuần đầu, sau đó thì bám người. Hợp nhà yên tĩnh.',
      photo: '1780062611008-5c9e5029293b', fx: 0.5, fy: 0.6,
      alt: 'Mèo trắng xám ngồi trên gờ cửa sổ, nhìn thẳng',
      credit: 'Haberdoedas', src: 'gfEvKCzVAfY' }
  ];

  /* Ảnh khác trên trang, để in credit. */
  var EXTRA = [
    { use: 'Nội quy', alt: 'Một ngón tay đưa ra, chú mèo đen thò chân xuống chạm', credit: 'Humberto Arellano', src: 'N_G2Sqdy9QY', photo: '1545529468-42764ef8c85f' },
    { use: 'Đặt giờ', alt: 'Phòng có nhiều mèo nằm trên đệm hồng và cây leo', credit: 'Raymond Yeung', src: 'V4HxRGJnMdM', photo: '1759597680429-3a47c56cbf19' },
    { use: 'Câu chuyện', alt: 'Một con hẻm hẹp ở Sài Gòn, cuối hẻm có một chú mèo ngồi', credit: 'Khanh Nguyen', src: '4TQz9qHm0to', photo: '1740102411482-fd2dac386b24' },
    { use: 'Bảo trợ', alt: 'Bàn tay cho một bé mèo trắng lông dài ăn', credit: 'Nguyen TP Hai', src: 'nKzdB4FqPSY', photo: '1655629831927-aab93514acc6' }
  ];

  function img(photo, wd, ht, fx, fy, q) {
    var u = 'https://images.unsplash.com/photo-' + photo + '?auto=format&q=' + (q || 70) + '&w=' + wd;
    if (ht) u += '&h=' + ht + '&fit=crop&crop=focalpoint&fp-x=' + (fx == null ? 0.5 : fx) + '&fp-y=' + (fy == null ? 0.5 : fy);
    return u;
  }
  /* srcset 4:5 cho khung hiện vật */
  function frameSet(c, widths) {
    return (widths || [320, 480, 640, 860]).map(function (wd) {
      return img(c.photo, wd, Math.round(wd * 1.25), c.fx, c.fy) + ' ' + wd + 'w';
    }).join(', ');
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(m) { return Math.floor(m / 60) + ':' + pad(m % 60); }

  function isAwake(c, m) {
    for (var i = 0; i < c.awake.length; i++) if (m >= c.awake[i][0] && m < c.awake[i][1]) return true;
    return false;
  }
  /* Giờ bé thức lần tới, tính từ phút m (cùng ngày). null nếu hôm nay không còn. */
  function nextWake(c, m) {
    for (var i = 0; i < c.awake.length; i++) if (c.awake[i][0] > m) return c.awake[i][0];
    return null;
  }
  /* Bé thức ít nhất 30 phút trong khoảng [a, b) */
  function awakeDuring(c, a, b) {
    var t = 0;
    for (var i = 0; i < c.awake.length; i++) {
      var s = Math.max(a, c.awake[i][0]), e = Math.min(b, c.awake[i][1]);
      if (e > s) t += e - s;
    }
    return t >= 30;
  }
  function wakeText(c) {
    return c.awake.map(function (r) { return fmt(r[0]) + '–' + fmt(r[1]); }).join(', ');
  }
  /* Trạng thái lúc phút m: { awake, text } */
  function statusAt(c, m) {
    if (m < OPEN || m >= CLOSE) return { awake: false, text: 'Đang ngủ, quán mở lại lúc 9:00' };
    if (isAwake(c, m)) return { awake: true, text: 'Đang thức' };
    var n = nextWake(c, m);
    return { awake: false, text: n == null ? 'Đang ngủ, mai gặp lại' : 'Đang ngủ, quay lại lúc ' + fmt(n) };
  }

  /* Giờ hiện tại ở TP.HCM, tính bằng phút, cùng thứ trong tuần (0 = Chủ nhật). */
  function nowHCM() {
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit',
        weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    } catch (e) {
      var d = new Date(); return { min: d.getHours() * 60 + d.getMinutes(), dow: d.getDay(), ymd: d.toISOString().slice(0, 10) };
    }
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { min: (+parts.hour % 24) * 60 + (+parts.minute), dow: days[parts.weekday], ymd: parts.year + '-' + parts.month + '-' + parts.day };
  }

  g.MHR = {
    OPEN: OPEN, CLOSE: CLOSE, CATS: CATS, FOSTER: FOSTER, EXTRA: EXTRA,
    img: img, frameSet: frameSet, fmt: fmt, isAwake: isAwake, nextWake: nextWake,
    awakeDuring: awakeDuring, wakeText: wakeText, statusAt: statusAt, nowHCM: nowHCM
  };
})(window);
