# BRIEF: Nhà Mười Hai Ria (cà phê mèo, hư cấu)

**Self-authored under explicit creative delegation.** Nguồn: `y-tuong/03-nha-muoi-hai-ria.md` và yêu cầu ngày
28/11/2026: "thiết kế cho mình trang web này, dùng /frontend-design và một trong hai /ui-ux-pro-max hoặc /scroll-craft,
ảnh lấy trên mạng, phải có ảnh, trước khi xong phải đạt /soat-web". Các câu trả lời dưới đây là quyết định của mình
dựa trên file ý tưởng, không phải lời người dùng.

## Chọn skill
**scroll-craft** (không dùng ui-ux-pro-max). Lý do: file ý tưởng đã định sẵn grammar Gallery / catalog, khoảnh khắc
"bậu cửa trượt ngang khi cuộn dọc", GSAP pan + Lenis. Đây đúng là một trang trưng bày để *xem và chọn*, khác Ghé
(trang để *đặt*, nên Ghé bản 2 bỏ scroll). Phần đặt giờ vẫn làm như một công cụ thật, theo luật form của taste.md.
Rút kinh nghiệm Ghé bản 1: chỉ **một** đoạn ghim (bậu cửa), còn lại cuộn tự nhiên.

## Tám câu hỏi
1. **Vibe:** vui, mềm, tò mò, hơi lười. Một căn nhà phố cũ ở Bình Thạnh, hai giờ chiều, tường vôi vàng bơ, nắng xiên
   qua song sắt hoa cửa sổ, mèo nằm theo vệt nắng. Tham chiếu: sách tranh thiếu nhi Nhật (nét mực mềm, màu phấn),
   nhãn hiện vật bảo tàng, tem thư.
2. **Hành trình:** Bơ đang ngủ trên bậu cửa > cả dãy 12 bé trên bậu > nội quy với mèo > đặt khung giờ > nhận nuôi,
   bảo trợ > nhãn cuối (địa chỉ).
3. **Năng lượng:** mở đầu rất yên (một bé đang ngủ), lên cao ở bậu cửa, hạ xuống đều ở nội quy và đặt giờ, ấm ở
   nhận nuôi, kết thúc nhẹ và vui.
4. **Khoảnh khắc nhớ nhất:** kéo đồng hồ tới 15:00 thì nắng trên tường dịch theo, bé nào ngủ thì tối lại, bé nào
   thức thì sáng lên.
5. **Điều chưa site nào làm:** trang biết giờ của mèo; một núm giờ đổi cả căn phòng và chạy thẳng vào phiếu đặt chỗ.
6. **Thẩm mỹ:** playful pastel ấm, ảnh thật + nét vẽ tay (kiểu zine Nhật), nhãn bảo tàng giọng hài hước.
7. **Cấu trúc:** các cảnh rời, không phải một thế giới liền mạch.
8. **Tài sản:** không có ảnh riêng, không có KIE_AI_API_KEY. Dùng ảnh Unsplash miễn phí (Unsplash License), hotlink,
   có credit. Minh hoạ nội quy tự vẽ bằng SVG.

## Khác các trang trước ở đâu (không nói tới hiệu ứng cuộn)
| | Gác Chữ | Ghé | **Nhà Mười Hai Ria** |
|---|---|---|---|
| Bối cảnh | Gác thượng phố cổ HN, mưa phùn, 6h sáng | Sảnh văn phòng Q1, 7h45 | Nhà phố Bình Thạnh, 2h chiều nắng |
| Ánh sáng | Lạnh, low-key, tối | Nắng sớm qua kính | Nắng xiên vàng, bóng song sắt hoa |
| Chất liệu | Giấy xám, mực tím | Đá sảnh, ly giấy | Tường vôi vàng bơ, gỗ bậu cửa, nhãn giấy trắng, tem răng cưa |
| Màu | Lạnh, xám + tím | Sữa + nâu cà phê | Ấm, phấn: vàng bơ + mận chín + cam mơ + bạc hà |
| Ảnh | Ảnh tài liệu, phố, sách | Ảnh đồ uống | Chân dung mèo như hiện vật, đóng khung, có nhãn |
| Chữ | Cormorant, nghiêm | Unbounded + Mulish | Fraunces bật SOFT/WONK, tròn và hơi "lệch", + Nunito |

## Design system
**Màu** (theo file ý tưởng, thêm 3 màu phụ cho vật liệu):
| Tên | Hex | Vai trò |
|---|---|---|
| Vàng bơ | `#FFF0B3` | Nền tường |
| Mận chín | `#3B1E3A` | Chữ, viền vẽ tay |
| Mận nhạt | `#6E4A69` | Chữ phụ (6.4:1 trên vàng bơ) |
| Cam mơ | `#FFB38A` | Nút hành động duy nhất (chữ mận trên cam mơ ~9:1) |
| Bạc hà | `#CDEBD9` | Thẻ "đang thức" |
| Trắng ria | `#FFFDF8` | Nhãn hiện vật, phiếu |
| Gỗ bậu | `#C98F5F` / `#A8704A` | Mặt trên / mặt trước bậu cửa |
| Xanh cửa chớp | `#8CC4A6` | Cánh cửa chớp ở hero |

**Chữ:** Fraunces (tên bé, tiêu đề; trục `SOFT 100`, `WONK 1`, opsz theo cỡ) + Nunito (mọi chữ còn lại).
Không chữ HOA cho nhãn, không eyebrow, không dấu "·" nối chuỗi, không "→" trong nút, không monospace.

**Khuôn nhãn (một khuôn cho mọi bé, không ngoại lệ):**
`Tên.` / dòng "chất liệu" in nghiêng (bộ lông) / `X tuổi. Ngủ Y tiếng. Không thích ... Thích ...` / giờ thức /
trạng thái lúc này (đang thức / đang ngủ, quay lại lúc HH:MM).

## Grammar: Gallery / catalog
- Nav là **danh mục 12 bé** (12 chấm ảnh tròn), bấm là nhảy tới bé đó trên bậu cửa. Logo + nút "Đặt giờ gặp mèo".
- Hero là **bé số một (Bơ)**, đã có nhãn, không có tiêu đề riêng.
- Kết là **một nhãn hiện vật**: hiện vật số 13 là chỗ trống trên bậu, dành cho "Bạn".
- Cấm: headline kinetic, spotlight, nút magnetic, lời quảng cáo trong nhãn.

## Signature move: Núm giờ của mèo
Một thanh giờ 9:00 đến 21:00 (giờ mở cửa), mặc định là giờ hiện tại ở TP.HCM. Kéo núm:
1. vệt nắng và bóng song sắt hoa trên tường dịch theo giờ (sáng xiên trái, trưa ngắn, chiều dài và cam, tối là
   quầng đèn bàn),
2. 12 bé tự tính trạng thái theo lịch ngủ: bé ngủ thì ảnh tối đi kèm "đang ngủ, quay lại lúc 15:00", bé thức có
   thẻ bạc hà,
3. dòng đếm "lúc 15:00 có 7 bé thức" và khung giờ đó được chọn sẵn trong phiếu đặt chỗ.

## Feeling curve
| Chặng | Cảm xúc | Điều gây ra nó |
|---|---|---|
| Bơ trên bậu cửa | tò mò, mềm | Ô cửa nhiều lớp: ảnh Bơ ngủ, cửa chớp mở, nắng xiên, nhãn hài hước |
| **Bậu cửa 12 bé (peak)** | thích thú, muốn chọn | Bậu trượt ngang, từng bé được "nhấc lên" như tấm ảnh; kéo núm giờ thì cả phòng đổi nắng |
| Nội quy với mèo | bật cười, được dặn dò | Tem minh hoạ vẽ tay, câu chữ dí dỏm, ảnh ngón tay chờ mèo |
| Đặt khung giờ | yên tâm, chủ động | Ghế còn lại từng khung, bé nào thức, nội quy hiện trước khi xác nhận, dấu chân mèo |
| Nhận nuôi, bảo trợ | ấm lòng | Ảnh hẻm Sài Gòn, chuyện chị Mai, mèo đang chờ nhà |
| Nhãn cuối | thuộc về | Chỗ trống số 13 trên bậu, nhãn "Bạn. Tuổi: tuỳ. Ngủ: ít hơn mèo." |

**Peak:** "Có cái web quán mèo mà kéo đồng hồ tới ba giờ chiều là thấy nắng chạy trên tường, bé nào ngủ thì tối lại."
Span lớn nhất trang (khoảng 4 màn hình trên desktop).
**Tell-someone:** "Đó là cái web mà mình biết trước bé mèo nào đang thức để đi gặp."
**Authored silence:** hero cố ý rất tĩnh, chỉ có một bé ngủ, để bậu cửa phía sau có cái để "bật lên".

## Score
| Chặng | Device | Vì sao |
|---|---|---|
| Hero | flow + nhiều lớp tự viết (đọc tiến độ cuộn) + con trỏ nhẹ | Ô cửa có chiều sâu, không ghim |
| Bậu cửa | `pan` (ghim duy nhất) + mỗi bé `reveal` có nghiêng nhẹ | Dãy hiện vật đi ngang, đúng grammar gallery |
| Nội quy | flow + `in` (tem hiện lần lượt) + `tilt` khi rê chuột | Nhẹ, đọc nhanh |
| Đặt giờ | flow, công cụ thật | Không hiệu ứng cuộn |
| Nhận nuôi | `reveal` ảnh hẻm (từ hẻm vào nhà) + `parallax` trong cột ảnh | Đổi trạng thái: ngoài đường thành trong nhà |
| Nhãn cuối | flow, giữ nguyên | Kết thúc đứng yên |

Mobile: bậu cửa **không ghim**, thành dãy thẻ vuốt ngang có snap; nút "Đặt giờ" ghim ở đáy.
Reduced-motion: không parallax, không pan ghim (dãy cuộn ngang thường), núm giờ vẫn chạy (đổi tức thì).

## Layer contract của hero
| Lớp | Chất liệu | Chuyển động | Che khuất |
|---|---|---|---|
| Xa | Ảnh Bơ ngủ trên bậu cửa (Mikhail Volkov) trong ô cửa | Chậm nhất, phóng nhẹ 1.08 > 1 | Chỉ thấy qua ô cửa |
| Khung | Tường vôi + ô cửa có độ dày (CSS), song sắt hoa hình quạt ở ô trên (SVG) | 1x | Viền ảnh |
| Cửa chớp | Hai cánh lá sách xanh (CSS) mở xiên | Xoay mở rộng thêm, trượt nhanh hơn khung | Che mép ô cửa |
| Nắng | Vệt nắng + bóng song sắt trên tường (SVG mờ) | Trôi chậm, đổi theo núm giờ | Không che chữ |
| Gần | Bậu cửa gỗ nhô ra + nhãn hiện vật của Bơ dựng trên bậu | Nhanh nhất | Che mép dưới ảnh |
| Chữ | Câu "Bơ đang ngủ..." + nút | 1x | Trên tường, cạnh ô cửa |

## Ảnh (Unsplash License, hotlink images.unsplash.com)
| Dùng ở | Ảnh | Tác giả |
|---|---|---|
| Bơ (hero) | [Orange and white cat sleeping](https://unsplash.com/photos/BqalGtvNpTw) | Mikhail Volkov |
| Mít | [Cat on a table next to a cup of coffee](https://unsplash.com/photos/QHoIV7DMLkk) | Brendan Sapp |
| Khói | [Gray cat sleeping in a wooden cat house](https://unsplash.com/photos/4tjAuM2OPLk) | Oscar Fickel |
| Mun | [Black cat on wooden ledge](https://unsplash.com/photos/Dvn1aZmwMdg) | Matthias |
| Sữa | [White cat on a windowsill](https://unsplash.com/photos/fqUDMKk8D58) | Stacy |
| Tiêu | [Cat sleeping on a window sill](https://unsplash.com/photos/1trtlwd937w) | L |
| Chè | [Calico cat on a white table](https://unsplash.com/photos/WQK4dKLFpSg) | Ingrid Halim |
| Bạc Xỉu | [Siamese cat on wooden table](https://unsplash.com/photos/ZY97RvOiAOA) | Alex Meier |
| Mướp | [Tabby cat on a chair next to coffee](https://unsplash.com/photos/296jorkJ0Ik) | Esra Afşar |
| Mè | [Black and white cat on window](https://unsplash.com/photos/wBQChhGiigQ) | Tatiana Rodriguez |
| Đậu | [Cat lounges in sunlight](https://unsplash.com/photos/4l4MrHRGlcU) | Erica Lin |
| Bông | [Fluffy cat near a sunlit window](https://unsplash.com/photos/UxWy8Un2Mjc) | Jonathan Ikemura |
| Nội quy | [Woman and cat joining hands](https://unsplash.com/photos/N_G2Sqdy9QY) | Humberto Arellano |
| Đặt giờ | [Several cats in a cat cafe](https://unsplash.com/photos/V4HxRGJnMdM) | Raymond Yeung |
| Câu chuyện | [Narrow alley with a cat](https://unsplash.com/photos/4TQz9qHm0to) | Khanh Nguyen |
| Bảo trợ | [A cat eating food](https://unsplash.com/photos/nKzdB4FqPSY) | Nguyen TP Hai |
| Chờ nhà: Hẻm | [Cat next to a motorcycle](https://unsplash.com/photos/4IIJ-KAREng) | Duong Ngan |
| Chờ nhà: Lạc | [Small kitten on a wooden floor](https://unsplash.com/photos/YfNJ_ehEzTc) | Kylli Kittus |
| Chờ nhà: Cốm | [White and orange kitten](https://unsplash.com/photos/bYro4oPxOOA) | Jozsef Hocza |
| Chờ nhà: Nếp | [White and grey cat on a ledge](https://unsplash.com/photos/gfEvKCzVAfY) | Haberdoedas |

Lưu ý: ảnh là mèo của nhiều người khác nhau. Đồng bộ bằng cùng tỉ lệ khung 4:5, cùng viền "Trắng ria", cùng một lớp
chỉnh màu ấm nhẹ. Khi làm thật, thay bằng ảnh chụp mèo của quán (hoặc ảnh AI đồng phong cách qua kie.ai).

---

## Đã dựng (28/11/2026)
- `index.html`: hero ô cửa (Bơ) > bậu cửa 12 bé (đoạn ghim duy nhất, trượt ngang) > nội quy dạng tờ tem > đặt giờ > câu
  chuyện, nhận nuôi, bảo trợ > nhãn cuối "Bạn." (hiện vật số 13) > credit ảnh.
- `nhan-nuoi.html`: trang nhận nuôi riêng (4 bé chờ nhà cùng khuôn nhãn, quy trình 4 bước, đơn nhận nuôi, đơn bảo trợ).
- Dữ liệu một nguồn: `cats.js`. Khối HTML lặp (danh mục, 12 hiện vật, chip chọn bé, credit) sinh bằng
  `node tools/build.mjs` rồi nằm sẵn trong HTML (không cần JS để đọc).
- Engine scroll-craft dùng nguyên bản (pan, in/stagger, tilt). Hành vi riêng trong `app.js`.
- Chạy thử: `node <scroll-craft>/scripts/serve.mjs --root . --port 4502`, mở http://localhost:4502/

## Thay đổi so với kế hoạch
- Vệt nắng qua song sắt vẽ bằng CSS gradient (không blur SVG, không ảnh mặt nạ): blur SVG làm chậm lần vẽ đầu,
  ảnh mặt nạ thì bị trình duyệt tính là phần tử LCP trên điện thoại.
- Ảnh hẻm hiện bằng tấm phủ trượt (transform) thay vì clip-path; parallax tự viết, không dùng thiết bị của engine.
- Màn hình thấp (<820px): khung ảnh trên bậu thành hình vuông; <700px: bỏ dòng giờ thức trên nhãn bậu (vẫn có ở hồ sơ).
- Mobile: bậu cửa không ghim, là dãy thẻ vuốt ngang có snap; nút "Đặt giờ" ghim ở đáy, ẩn khi tới phần đặt giờ.

## Ghi chú kỹ thuật cho các build sau
- Engine ghi `--sc-p` lên cả act mỗi khung cuộn; với act có nhiều phần tử con (dãy 12 thẻ) việc này bắt tính lại style
  cả cây (~9.5 ms/khung ở CPU chậm 4 lần). Khai báo `@property --sc-p { inherits: false }` trong CSS của trang
  (không sửa engine) giảm thời gian tính style ở đoạn bậu cửa từ 1534 ms xuống 392 ms.
- `preconnect` tới images.unsplash.com không được gắn `crossorigin` (ảnh tải kiểu no-cors, kết nối CORS không dùng lại được).
- Đừng dùng `sed` để thay URL có ký tự `&` (sed hiểu `&` là "chuỗi vừa khớp"): đã làm hỏng link Google Fonts một lần.

## Kết quả soát (Playwright + Chrome thật, máy local)
- Bấm thử: 39/39 kiểm tra đạt (`lab/interact.mjs`): núm giờ (chuột, phím mũi tên, "Về bây giờ"), danh mục nhảy tới bé
  và chuyển focus, hồ sơ bé (Enter mở, Esc đóng, trước/sau, link sâu `#ho-so-mun`), "Đặt giờ lúc bé thức" chọn sẵn bé +
  khung giờ, phiếu đặt giờ (lỗi tại chỗ, focus ô lỗi đầu, trạng thái đang gửi, phiếu đã giữ chỗ, lưu localStorage),
  chấm laser bật/tắt và không thay con trỏ, mobile (danh sách 12 bé, dãy thẻ vuốt tới bé, thanh đáy), trang nhận nuôi
  (chọn bé từ nhãn, lỗi tại chỗ, gửi thành công, bảo trợ, email sai). Console không lỗi, không 404.
- Ảnh chụp đã xem: 1440x900, 1280x720, 1366x650, 1100x800, 390x844, giảm chuyển động (desktop + mobile), ở 9:00,
  10:00, 15:00, 17:00, 19:00. Không cuộn ngang trên điện thoại.
- Đo (CPU chậm 4 lần, 4G chậm 1.6 Mbps / 150 ms, xoá cache):
  - CLS 0 đến 0.007.
  - LCP (ảnh Bơ): chỉ giả lập 4G thì 1.4 đến 2.1 giây; thêm CPU chậm 4 lần thì 2.1 đến 4.1 giây (trung vị khoảng 3.1).
  - Cuộn lần hai (ảnh đã có): mọi phần 8.5 đến 12.6 ms/khung, 0 khung trên 50 ms, 0 long task.
  - Cuộn lần đầu (ảnh đang tải về): desktop trung bình 44 khung/giây, mobile 51; còn giật ở lúc ảnh và phần nội quy
    được dựng lần đầu.
- Chưa kiểm tra: điện thoại thật (iPhone/Android), Safari, Firefox; giao diện khi mất mạng ảnh Unsplash.
