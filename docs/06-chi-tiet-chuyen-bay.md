# 06 — Chi tiết chuyến bay (`flight-detail.html` + `js/flight-detail.js`)

## 1. Đọc dữ liệu
- URL: `flight-detail.html?id=VN213-HAN-SGN-20261212&returnId=...&cabin=economy&adults=1&children=0&infants=0`
- `VNA.data.getFlightById(id)`; không tìm thấy → trạng thái rỗng "Không tìm thấy chuyến bay" + nút "Quay lại tìm kiếm".
- Có `returnId` → hiển thị 2 khối chuyến bay (Chiều đi / Chiều về) và 2 bảng chọn hạng vé.

## 2. Bố cục

- Breadcrumb: `Trang chủ / Chuyến bay / HAN → SGN`
- Nút "← Quay lại kết quả" (về `flights.html` với tham số tìm kiếm cũ).
- **Trái (2/3):** Thông tin chuyến bay + Chọn hạng vé.
- **Phải (1/3, sticky):** Tóm tắt giá + nút Thêm vào giỏ hàng.

## 3. Khối thông tin chuyến bay

```
┌───────────────────────────────────────────────────────────────┐
│ CHIỀU ĐI · Thứ Sáu, 12/12/2026                                 │
│ [logo] Vietnam Airlines · VN 213                               │
│                                                                │
│  06:15                 2 giờ 10 phút               08:25        │
│  Hà Nội (HAN)    ●──────────✈───────────●    TP. HCM (SGN)      │
│  Sân bay Nội Bài          Bay thẳng         Sân bay Tân Sơn Nhất│
│  Nhà ga T1                                  Nhà ga T1           │
├────────────────────────────────────────────────────────────────┤
│ ✈ Máy bay: Airbus A321 (Airbus · 184 ghế · thân hẹp)            │
│ 💺 Ghế còn lại: 5                                               │
│ 🧳 Hành lý / 🍽 Suất ăn / 📺 Giải trí / 📶 Wifi                  │
└────────────────────────────────────────────────────────────────┘
```

Bắt buộc có: **điểm đi, điểm đến** (thành phố, mã, tên sân bay), **thời gian bay** (giờ đi, giờ đến, tổng thời lượng), **hãng bay** (logo + tên + số hiệu), **loại máy bay** (tên đầy đủ + hãng sản xuất Boeing/Airbus).

Có điểm dừng → timeline dọc 2 chặng: chặng 1 → "Quá cảnh tại Đà Nẵng (DAD) · 1 giờ 30 phút" (nền `--color-primary-50`) → chặng 2.

## 4. Chọn giá vé (hạng Phổ thông / Thương gia)

> Bố cục tham khảo kiểu trang đặt vé của các hãng: **2 tab hạng ghế, mỗi tab là các cột gói giá so sánh quyền lợi**. (Nếu bạn có ảnh mẫu, đặt vào `images/ref-fare.png` và yêu cầu Claude xem ảnh đó để bám sát hơn.)

### 4.1 Tab hạng ghế
Hai nút tab lớn cạnh nhau:

```
┌──────────────────────────┐ ┌──────────────────────────┐
│ 💺 PHỔ THÔNG             │ │ 🥂 THƯƠNG GIA            │
│ từ 1.290.000 ₫           │ │ từ 4.590.000 ₫           │
└──────────────────────────┘ └──────────────────────────┘
```
- Tab đang chọn: nền `--color-primary`, chữ tối; tab còn lại: nền trắng, viền.
- Mặc định theo tham số `cabin`.
- Hãng không có thương gia → tab Thương gia disabled, chữ "Không khả dụng".

### 4.2 Các gói giá (cột so sánh)
Phổ thông có 3 cột (Tiết kiệm / Tiêu chuẩn / Linh hoạt); Thương gia có 2 cột (Tiêu chuẩn / Linh hoạt). Dữ liệu từ `fareClasses` + `flight.prices`.

```
┌───────────────┬───────────────┬───────────────┐
│ TIẾT KIỆM     │ TIÊU CHUẨN ★  │ LINH HOẠT     │  ← ★ chip "Phổ biến nhất"
│ 1.290.000 ₫   │ 1.690.000 ₫   │ 2.190.000 ₫   │
├───────────────┼───────────────┼───────────────┤
│ 🧳 Xách tay 7kg│ ✓ 10kg        │ ✓ 10kg        │
│ 🧳 Ký gửi  ✗   │ ✓ 23kg        │ ✓ 23kg        │
│ 🔄 Đổi vé  Phí │ Phí 300k      │ ✓ Miễn phí    │
│ 💸 Hoàn vé ✗   │ Phí 500k      │ Phí 300k      │
│ 💺 Chọn ghế Phí│ ✓ Miễn phí    │ ✓ Miễn phí    │
│ ⭐ Tích dặm 50% │ 100%          │ 125%          │
│ 🛋 Phòng chờ   │ (chỉ Thương gia)               │
├───────────────┼───────────────┼───────────────┤
│  [ Chọn ]     │  [ Đã chọn ✓ ]│  [ Chọn ]     │
└───────────────┴───────────────┴───────────────┘
```

- Có quyền lợi → icon ✓ xanh; không có → ✗ xám; có điều kiện → chữ thường.
- Cột được chọn: viền 2px `--color-primary`, nền `--color-primary-50`, nút đổi thành "Đã chọn ✓".
- Mặc định chọn **Tiêu chuẩn**.
- Mobile: các cột thành thẻ xếp dọc (hoặc cuộn ngang có snap).
- Dưới bảng: link "Xem điều kiện giá vé" mở modal mô tả đầy đủ.

### 4.3 Số hành khách
Bộ đếm − / + cho Người lớn / Trẻ em / Em bé (lấy mặc định từ URL), cùng quy tắc ở `04-trang-chu.md`.

## 5. Tóm tắt giá (cột phải, sticky)

```
Tóm tắt chuyến bay
HAN → SGN · 12/12 · VN213
Phổ thông Tiêu chuẩn
────────────────────────
Người lớn × 1      1.690.000 ₫
Trẻ em × 1         1.267.500 ₫
Thuế, phí          Đã bao gồm
────────────────────────
Tổng cộng          2.957.500 ₫
[ 🛒 Thêm vào giỏ hàng ]   (.btn-primary .btn-block .btn-lg)
[ Mua ngay ]               (.btn-outline .btn-block) → thêm vào giỏ rồi chuyển cart.html
```
- Khứ hồi: liệt kê 2 chiều, mỗi chiều 1 hạng vé đã chọn, tổng = cộng 2 chiều.
- Mobile: khối này chuyển thành thanh cố định đáy màn hình (Tổng cộng + nút).

## 6. Thêm vào giỏ hàng
- Tạo item theo mẫu trong `09-gio-hang.md` (`key = flight:<id>:<cabin>:<tier>`). Khứ hồi: thêm **2 item** (chiều đi, chiều về).
- Gọi `VNA.cart.add(item)`:
  - Mới → toast "Đã thêm chuyến bay vào giỏ hàng · Xem giỏ hàng".
  - Trùng → toast "Đã cập nhật chuyến bay trong giỏ hàng".
- Badge giỏ hàng ở header tăng có hiệu ứng nảy nhẹ.
- Nút đổi tạm thành "✓ Đã thêm" trong 2 giây.

## 7. Phần phụ (dưới cùng)
- "Thông tin cần biết": giờ làm thủ tục (trước 2 giờ nội địa / 3 giờ quốc tế), giấy tờ tuỳ thân, quy định hành lý — dạng accordion.
- "Chuyến bay khác cùng tuyến": 3 thẻ nhỏ chuyến khác cùng ngày.

## 8. Chuẩn chấp nhận
- [ ] Hiện đủ điểm đi, điểm đến, thời gian bay, hãng, loại máy bay.
- [ ] Chuyển tab Phổ thông/Thương gia, chọn gói giá → tổng tiền cập nhật ngay.
- [ ] Đổi số khách → tổng cập nhật đúng (trẻ em 75%, em bé 10%).
- [ ] Thêm vào giỏ → localStorage có item, badge tăng, thêm lần 2 không nhân đôi.
- [ ] `id` sai → trạng thái "Không tìm thấy".
