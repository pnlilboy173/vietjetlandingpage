# 10 — Checklist kiểm thử & nghiệm thu

Claude chạy hết checklist này sau mỗi giai đoạn và báo lại mục nào đạt / chưa đạt.

## 1. Kỹ thuật chung
- [ ] Chỉ HTML/CSS/JS thuần; không có thư viện ngoài (trừ Google Fonts).
- [ ] Mở trực tiếp file `index.html` (file://) vẫn chạy; không dùng `type="module"`, không `fetch` file JSON.
- [ ] Console không có lỗi đỏ ở cả 6 trang.
- [ ] Không có biến toàn cục lẻ ngoài `window.VNA`.
- [ ] Mọi màu lấy từ biến CSS trong `variables.css`, không viết mã màu cứng trong `pages.css`.
- [ ] Mỗi trang có `<title>`, `<meta name="description">`, `lang="vi"`, favicon.

## 2. Luồng chính (click thử từ đầu đến cuối)
- [ ] Trang chủ → nhập HAN → SGN, khứ hồi → Tìm kiếm → `flights.html` đúng tuyến, đúng ngày.
- [ ] Trang chủ → click logo VietJet → chỉ hiện chuyến VietJet.
- [ ] Flights → lọc Bay thẳng + Sáng + Vietnam Airlines + Giá giảm dần → kết quả đúng.
- [ ] Flights → Chọn chiều đi → chọn chiều về → trang chi tiết hiện cả 2 chiều.
- [ ] Chi tiết chuyến bay → Thương gia Linh hoạt, 2 người lớn → Thêm giỏ → badge = 2 (khứ hồi).
- [ ] Trang chủ → click thẻ tour → chi tiết tour → đổi ngày + 3 khách → Thêm giỏ.
- [ ] Tours → lọc hãng + giờ cất cánh + sắp xếp → đúng.
- [ ] Giỏ hàng: sửa số khách, xoá, tổng tiền đúng, Đặt ngay → modal thành công → giỏ rỗng.
- [ ] Mở 2 tab, thêm giỏ ở tab 1 → badge tab 2 cập nhật.

## 3. Responsive
Kiểm tra ở 375px, 768px, 1024px, 1440px:
- [ ] Không có thanh cuộn ngang.
- [ ] Menu hamburger hoạt động.
- [ ] Bộ lọc thành drawer dưới 960px.
- [ ] Bảng gói giá vé đọc được trên mobile.
- [ ] Nút bấm cao tối thiểu 44px trên mobile.

## 4. Giao diện
- [ ] Nền trắng, tông sáng; `#d49d03` chỉ dùng làm điểm nhấn.
- [ ] Không có chữ trắng trên nền vàng.
- [ ] Ảnh tour đúng tỉ lệ 3:2, không méo; ảnh lỗi có ảnh dự phòng.
- [ ] Khoảng cách giữa section đồng đều; thẻ cùng hàng cao bằng nhau.

## 5. Truy cập (a11y)
- [ ] Mọi ảnh có `alt`; logo hãng có `aria-label`.
- [ ] Đi hết trang bằng phím Tab được, có viền focus rõ.
- [ ] Combobox sân bay, modal, drawer dùng được bằng bàn phím; Esc để đóng.
- [ ] Tôn trọng `prefers-reduced-motion`.

## 6. Dữ liệu
- [ ] Cùng tuyến + ngày, F5 nhiều lần vẫn ra cùng danh sách chuyến.
- [ ] Giá hiển thị định dạng `1.690.000 ₫` (dùng `Intl.NumberFormat('vi-VN')`).
- [ ] Ngày hiển thị `T6, 12/12/2026`; không cho chọn ngày quá khứ.
- [ ] localStorage hỏng (gõ tay `vna_cart = "abc"`) → trang không lỗi, coi như giỏ rỗng.
