# 09 — Giỏ hàng (`js/cart.js` + `cart.html`)

## 1. Lưu trữ

- Key `localStorage`: `vna_cart`
- Giá trị: JSON mảng các item. Đọc lỗi (JSON hỏng) → coi như giỏ rỗng.

### Item chuyến bay
```js
{
  key: 'flight:VJ123-HAN-SGN-20261220:economy:standard',  // khoá duy nhất
  type: 'flight',
  refId: 'VJ123-HAN-SGN-20261220',
  title: 'Hà Nội (HAN) → TP. Hồ Chí Minh (SGN)',
  subtitle: 'VietJet Air · VJ123 · T6, 20/12/2026 · 06:15 – 08:25',
  fareLabel: 'Phổ thông Tiêu chuẩn',
  cabin: 'economy', tier: 'standard',
  passengers: { adults: 1, children: 0, infants: 0 },
  unitPrices: { adult: 1690000, child: 1267500, infant: 169000 },
  total: 1690000,
  image: 'images/logo-vietjet.png',
  link: 'flight-detail.html?id=VJ123-HAN-SGN-20261220',
  addedAt: 1765200000000
}
```

### Item tour
```js
{
  key: 'tour:T01:2026-12-18',
  type: 'tour',
  refId: 'T01',
  title: 'Đà Nẵng – Hội An – Bà Nà Hills',
  subtitle: 'Vietravel · 4N3Đ · Khởi hành T6, 18/12/2026',
  passengers: { adults: 2, children: 1 },
  unitPrices: { adult: 6990000, child: 5242500 },
  total: 19222500,
  image: 'images/tours/tour-01.jpg',
  link: 'tour-detail.html?id=T01',
  addedAt: 1765200000000
}
```

## 2. API `VNA.cart`

| Hàm | Mô tả |
|---|---|
| `getAll()` | Trả mảng item |
| `add(item)` | Nếu đã có `key` trùng → **cập nhật** số khách và tổng (không nhân đôi), trả `{ updated: true }`; ngược lại thêm mới |
| `remove(key)` | Xoá 1 item |
| `updatePassengers(key, passengers)` | Đổi số khách, tính lại `total` |
| `clear()` | Xoá hết |
| `count()` | Số item (dùng cho badge) |
| `total()` | Tổng tiền |
| `onChange(cb)` | Đăng ký callback; gọi lại khi giỏ đổi (kể cả từ tab khác qua sự kiện `storage`) |

Sau mỗi thay đổi: lưu localStorage → cập nhật badge header → phát `CustomEvent('cart:change')`.

## 3. Trang `cart.html`

### Bố cục
- Tiêu đề "Giỏ hàng của bạn" + số mục.
- **Trái (2/3):** danh sách item, chia 2 nhóm "Vé máy bay" và "Tour du lịch" (ẩn nhóm rỗng). Mỗi dòng:
  - Ảnh/logo (tour: ảnh 120×80; vé: logo hãng)
  - Tiêu đề (link về trang chi tiết), dòng phụ, chip hạng vé (nếu có)
  - Bộ đếm số khách (− / +) cho Người lớn, Trẻ em (vé: thêm Em bé). Người lớn tối thiểu 1, tổng ≤ 9; em bé ≤ người lớn.
  - Thành tiền, nút "Xoá" (hỏi xác nhận bằng modal nhỏ).
- **Phải (1/3), sticky:** "Tóm tắt đơn hàng": tạm tính từng nhóm, thuế phí "Đã bao gồm", **Tổng cộng** (to, màu `--color-primary-dark`), nút **Đặt ngay** (`.btn-primary .btn-block`), nút "Tiếp tục mua sắm" → `index.html`.

### Đặt ngay (demo)
- Mở modal form: Họ tên, Số điện thoại, Email (bắt buộc, kiểm tra định dạng). Không có ô thanh toán thẻ.
- Bấm "Xác nhận" → modal thành công: mã đơn ngẫu nhiên `VNA` + 6 ký tự, câu "Đây là website demo, đơn hàng không được xử lý thật." → xoá giỏ.
- Không gửi dữ liệu đi đâu.

### Giỏ rỗng
Icon giỏ + "Giỏ hàng đang trống" + 2 nút "Tìm chuyến bay" (`flights.html`) và "Xem tour" (`tours.html`).

### Mobile
Tóm tắt đơn chuyển xuống dưới; thanh cố định đáy màn hình hiện Tổng cộng + nút Đặt ngay.
