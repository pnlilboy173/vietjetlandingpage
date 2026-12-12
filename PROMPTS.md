# PROMPTS.md — Câu lệnh mẫu để giao việc cho Claude theo từng giai đoạn

Mở Claude Code tại thư mục `D:\landingpage_vetour`, rồi dán lần lượt từng prompt bên dưới. **Đợi xong giai đoạn trước, mở trình duyệt kiểm tra, rồi mới chuyển giai đoạn sau.**

---

## Giai đoạn 1 — Nền móng
```
Đọc CLAUDE.md và docs/01, 02, 03. Tạo khung dự án:
- css/variables.css, base.css, components.css, pages.css (đúng design system)
- js/data.js (đủ airports, airlines, aircraft, routeMinutes, fareClasses, 12 tour có itinerary đầy đủ, getFlights/getFlightById/getTourById/getFeaturedTours)
- js/utils.js (định dạng tiền, ngày, đọc/ghi query string, bỏ dấu tiếng Việt, debounce, toast, modal)
- js/cart.js theo docs/09
- js/layout.js render header + footer + badge giỏ hàng + menu mobile
- 6 file HTML rỗng có header/footer để tôi xem khung.
Xong thì liệt kê file đã tạo và kiểm tra console không lỗi.
```

## Giai đoạn 2 — Trang chủ
```
Đọc docs/04-trang-chu.md và làm hoàn chỉnh index.html + js/home.js:
hero, khung tìm chuyến bay (khứ hồi/một chiều, combobox sân bay tìm không dấu, đổi chiều, ngày, hành khách, validate),
4 ô lợi ích, 8 tour nổi bật, lưới logo hãng bay. Kiểm tra theo mục "Chuẩn chấp nhận".
```

## Giai đoạn 3 — Trang Chuyến bay
```
Đọc docs/05-trang-chuyen-bay.md và làm flights.html + js/flights.js:
thanh tìm kiếm thu gọn, dải 7 ngày, sidebar filter (sắp xếp giá, khứ hồi/một chiều, bay thẳng/nhiều thành phố,
hãng bay, giờ cất cánh, hạng dịch vụ, khoảng giá), danh sách thẻ chuyến bay, luồng chọn chiều đi/chiều về,
lưu filter lên URL, drawer trên mobile.
```

## Giai đoạn 4 — Chi tiết chuyến bay
```
Đọc docs/06-chi-tiet-chuyen-bay.md và làm flight-detail.html + js/flight-detail.js:
thông tin chuyến bay (điểm đi, điểm đến, thời gian, hãng, loại máy bay), tab Phổ thông/Thương gia,
các cột gói giá so sánh quyền lợi, số hành khách, tóm tắt giá sticky, thêm vào giỏ hàng.
```
> Nếu bạn có ảnh mẫu phần chọn giá vé: lưu vào `images/ref-fare.png` rồi thêm câu
> *"Xem ảnh images/ref-fare.png và làm phần chọn hạng vé giống bố cục trong ảnh (giữ màu theo design system)."*

## Giai đoạn 5 — Trang Tour
```
Đọc docs/07-trang-tour.md và làm tours.html + js/tours.js:
banner + ô tìm từ khoá, sidebar filter (sắp xếp giá, hãng bay, giờ cất cánh, trong nước/nước ngoài, số ngày, khoảng giá),
danh sách tour dạng hàng và dạng lưới.
```

## Giai đoạn 6 — Chi tiết tour
```
Đọc docs/08-chi-tiet-tour.md và làm tour-detail.html + js/tour-detail.js:
gallery ảnh, tab cuộn, tổng quan, thẻ chuyến bay đi/về (hãng, máy bay, giờ bay), lịch trình dạng timeline accordion,
bao gồm/không bao gồm, lưu ý, khung đặt tour sticky (ngày khởi hành, số khách, tổng tiền), thêm vào giỏ, tour liên quan.
```

## Giai đoạn 7 — Giỏ hàng
```
Đọc docs/09-gio-hang.md và làm cart.html + js/cart-page.js: danh sách theo nhóm, sửa số khách, xoá có xác nhận,
tóm tắt đơn sticky, modal Đặt ngay (demo), trạng thái giỏ rỗng, thanh cố định trên mobile.
```

## Giai đoạn 8 — Nghiệm thu
```
Chạy toàn bộ docs/10-checklist-kiem-thu.md trên cả 6 trang. Với mỗi mục ghi Đạt / Chưa đạt.
Sửa hết mục Chưa đạt rồi báo lại danh sách thay đổi.
```

---

## Prompt sửa lỗi / tinh chỉnh (dùng bất kỳ lúc nào)
- `Trang <tên trang> đang bị <mô tả lỗi>. Đọc lại docs/<file> rồi sửa, không thay đổi phần khác.`
- `Tôi đã thêm ảnh tour vào images/tours/. Kiểm tra tên file khớp với data.js.`
- `Thêm hãng <tên> vào danh sách hãng bay, logo ở images/<file>. Cập nhật data.js và kiểm tra trang chủ + bộ lọc.`
- `Review giao diện trang <tên> theo 02-design-system.md và chỉ ra chỗ lệch.`
