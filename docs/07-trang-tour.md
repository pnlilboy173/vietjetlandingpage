# 07 — Trang Tour (`tours.html` + `js/tours.js`)

## 1. Tham số URL
| Tham số | Ý nghĩa |
|---|---|
| `q` | Từ khoá (tên tour, điểm đến) – tìm không dấu |
| `sort` | `price_asc` (mặc định) / `price_desc` / `rating` / `duration` |
| `airlines` | `VN,VJ` – lọc hãng bay |
| `time` | `night,morning,afternoon,evening` – khung giờ cất cánh |
| `dest` | `domestic` / `international` |

Mọi thay đổi filter ghi lại vào URL bằng `history.replaceState`.

## 2. Bố cục

- Banner nhỏ cao 200px: nền `--color-primary-50`, H1 **"Tour du lịch trọn gói"**, mô tả "Vé máy bay + khách sạn + hướng dẫn viên trong một lần đặt", ô tìm kiếm từ khoá.
- Bên dưới: sidebar filter 280px (trái) + danh sách tour (phải). Hành vi responsive giống trang Chuyến bay (drawer dưới 960px).

## 3. Sidebar bộ lọc (bên trái)

### 3.1 Sắp xếp theo giá
Radio: `Giá tăng dần` (mặc định) · `Giá giảm dần` · (thêm) `Đánh giá cao nhất` · `Số ngày ít nhất`.

### 3.2 Hãng hàng không
Checkbox từng hãng có trong danh sách tour (logo 24px + tên + số tour `(3)`). Nút "Chọn tất cả / Bỏ chọn".

### 3.3 Thời gian cất cánh (giờ)
4 chip giống trang Chuyến bay, dựa trên `tour.departTime`:
`00:00–06:00` · `06:00–12:00` · `12:00–18:00` · `18:00–24:00`

### 3.4 Bộ lọc thêm (nên có)
- **Điểm đến:** `Trong nước` / `Nước ngoài`.
- **Số ngày:** `2–3 ngày`, `4–5 ngày`, `6+ ngày`.
- **Khoảng giá:** thanh trượt.

Nút **"Xoá bộ lọc"** ở đầu sidebar.

## 4. Danh sách tour (bên phải)

Dòng đầu: `12 tour phù hợp` + dropdown Sắp xếp (đồng bộ với sidebar) + nút chuyển kiểu xem **Lưới / Danh sách** (mặc định Danh sách trên desktop).

### Thẻ tour dạng danh sách (`.tour-row`)

```
┌──────────────┬──────────────────────────────────────────────┬──────────────┐
│              │ Bán chạy                          ★ 4.8 (326) │              │
│  [ẢNH 3:2]   │ Đà Nẵng – Hội An – Bà Nà Hills                 │  7.990.000 ₫ │ ← gạch ngang
│   280×187    │ 🏢 Vietravel · 🕒 4 ngày 3 đêm                  │  6.990.000 ₫ │
│              │ ✈ Vietnam Airlines · Airbus A321                │   /khách     │
│              │ 🛫 HAN 07:00 → DAD · bay 1g 20p                 │              │
│              │ 📅 Khởi hành: 18/12, 25/12, 08/01 +1            │ [Xem chi tiết]│
│              │ ✓ Vé máy bay  ✓ Khách sạn 4★  ✓ Ăn uống  ✓ HDV  │              │
└──────────────┴──────────────────────────────────────────────┴──────────────┘
```

Thông tin bắt buộc trên thẻ:
- Ảnh (600×400 hiển thị thu nhỏ, `object-fit: cover`)
- Tên tour, hãng du lịch, số ngày/đêm, đánh giá
- **Hãng bay** (logo nhỏ + tên) và loại máy bay
- **Ngày cất cánh**: các ngày khởi hành sắp tới (tối đa 3, phần còn lại "+n"); bỏ ngày đã qua
- **Giờ cất cánh + thời gian bay**
- **Giá tiền** (và giá cũ nếu có)
- **Dịch vụ**: 4 dịch vụ đầu trong `services` dạng chip ✓

Toàn bộ thẻ click được → `tour-detail.html?id=T01`.

Kiểu Lưới: dùng lại `.tour-card` ở trang chủ (`04-trang-chu.md`), 3 cột.

### Trạng thái
- Skeleton 4 thẻ khi tải.
- Không có kết quả: "Chưa có tour phù hợp" + nút "Xoá bộ lọc".

## 5. Chuẩn chấp nhận
- [ ] Hiện đủ 12 tour khi chưa lọc.
- [ ] Sắp xếp giá tăng/giảm đúng; lọc hãng bay và khung giờ cất cánh đúng; kết hợp được nhiều filter.
- [ ] Ô tìm từ khoá gõ "da nang" ra tour Đà Nẵng.
- [ ] Click thẻ → đúng trang chi tiết tour.
