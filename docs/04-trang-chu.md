# 04 — Trang chủ (`index.html` + `js/home.js`)

Thứ tự các section từ trên xuống:

1. Header (dùng chung)
2. Hero + Khung tìm chuyến bay
3. Lợi ích nhanh (4 ô)
4. Tour du lịch nổi bật (8 tour)
5. Hãng hàng không đối tác (logo)
6. Footer (dùng chung)

---

## 1. Hero + Khung tìm chuyến bay

### Hero
- Cao ~520px desktop / auto trên mobile. Ảnh nền `images/hero.jpg` (chưa có thì dùng gradient `linear-gradient(135deg, #fffaf0 0%, #fbf3dc 60%, #ffffff 100%)` + hình máy bay SVG mờ góc phải).
- Nếu dùng ảnh: phủ lớp trắng mờ `rgba(255,255,255,.55)` để giữ tông sáng, chữ tối dễ đọc.
- Eyebrow: `KHÁM PHÁ THẾ GIỚI CÙNG CHÚNG TÔI`
- H1: **"Bay cùng Vietnam Airlines – Chạm tới mọi hành trình"**
- Mô tả 1 dòng: "Đặt vé máy bay và tour du lịch trọn gói giá tốt, nhanh chóng, minh bạch."

### Khung tìm kiếm (search box)
Hộp trắng, radius `--radius-lg`, `--shadow-lg`, nằm đè lên đáy hero (margin-top âm ~80px trên desktop).

**Hàng 1 – Loại vé** (radio dạng nút pill):
- `( ) Khứ hồi` (mặc định) · `( ) Một chiều`
- Chọn "Một chiều" → ô **Ngày về** bị ẩn (hoặc disabled + xám).

**Hàng 2 – Các ô nhập** (grid 6 cột desktop, xếp dọc trên mobile):

| Ô | Kiểu | Ghi chú |
|---|---|---|
| Điểm xuất phát | Ô chọn sân bay có tìm kiếm (combobox) | Mặc định `HAN`. Icon máy bay cất cánh |
| Nút đổi chiều ⇄ | Nút tròn nhỏ giữa 2 ô | Đổi giá trị Điểm đi ↔ Điểm đến, xoay 180° khi bấm |
| Điểm đến | Combobox | Mặc định `SGN`. Icon máy bay hạ cánh |
| Ngày đi | `<input type="date">` | `min` = hôm nay. Mặc định hôm nay + 7 |
| Ngày về | `<input type="date">` | `min` = Ngày đi. Mặc định Ngày đi + 5. Ẩn khi Một chiều |
| Hành khách & hạng | Dropdown tự viết | Xem bên dưới |
| **Tìm kiếm** | `.btn-primary .btn-lg` | Icon kính lúp |

**Combobox sân bay** (tự viết, không dùng thư viện):
- Click → mở danh sách sân bay chia nhóm "Việt Nam" / "Quốc tế".
- Gõ để lọc theo tên thành phố, mã sân bay hoặc tên sân bay, **không phân biệt dấu** (chuẩn hoá bằng `normalize('NFD').replace(/[̀-ͯ]/g,'')`, đổi `đ` → `d`).
- Điều khiển bằng bàn phím: ↑ ↓ Enter Esc. Click ra ngoài thì đóng.
- Không cho chọn Điểm đến trùng Điểm đi (mục trùng bị mờ).

**Dropdown Hành khách & hạng:**
- Người lớn (≥12 tuổi) – mặc định 1, tối thiểu 1
- Trẻ em (2–11 tuổi) – mặc định 0
- Em bé (<2 tuổi) – mặc định 0, không vượt số người lớn
- Tổng ≤ 9
- Hạng: radio `Phổ thông` / `Thương gia`
- Ô hiển thị tóm tắt: `1 người lớn, Phổ thông`

**Validate khi bấm Tìm kiếm:**
- Thiếu điểm đi/đến → viền đỏ + chữ lỗi "Vui lòng chọn điểm đi/điểm đến".
- Điểm đi = Điểm đến → "Điểm đến phải khác điểm xuất phát".
- Khứ hồi mà Ngày về < Ngày đi → "Ngày về phải sau ngày đi".

**Hợp lệ → chuyển trang:**
```
flights.html?from=HAN&to=SGN&depart=2026-12-12&return=2026-12-17&trip=roundtrip&adults=1&children=0&infants=0&cabin=economy
```
(Một chiều: `trip=oneway`, bỏ `return`.)

Lưu lần tìm gần nhất vào `localStorage` key `vna_last_search` để lần sau mở trang tự điền lại.

### Tab phụ (tuỳ chọn, làm nếu còn thời gian)
Phía trên search box có 2 tab: **✈ Vé máy bay** (mặc định) | **🏝 Tour du lịch**. Tab Tour hiện 1 ô "Bạn muốn đi đâu?" + nút Tìm → `tours.html?q=<từ khoá>`.

---

## 2. Lợi ích nhanh

4 ô ngang (2×2 trên mobile), icon tròn nền `--color-primary-light`:
- **Giá tốt mỗi ngày** – So sánh giá nhiều hãng bay
- **Thanh toán an toàn** – Bảo mật thông tin khách hàng
- **Hỗ trợ 24/7** – Tổng đài luôn sẵn sàng
- **Hoàn đổi linh hoạt** – Chính sách rõ ràng

---

## 3. Tour du lịch nổi bật

- Eyebrow `TOUR NỔI BẬT`, H2 **"Hành trình được yêu thích nhất"**, bên phải link "Xem tất cả tour →" (`tours.html`).
- Lấy dữ liệu: `VNA.data.getFeaturedTours()` → đúng **8 tour**.
- Lưới 4 / 3 / 2 / 1 cột (xem `02-design-system.md`).

### Thẻ tour (`.tour-card`) – toàn bộ thẻ là thẻ `<a href="tour-detail.html?id=T01">`

```
┌──────────────────────────────┐
│ [ẢNH 600x400, tỉ lệ 3:2]      │  ← chip góc trên trái: "Bán chạy"
│                    [-13%]     │  ← chip giảm giá góc phải (nếu có oldPrice)
├──────────────────────────────┤
│ 🏢 Vietravel        ★ 4.8 (326)│  ← hãng du lịch (chữ nhỏ muted) + đánh giá
│ Đà Nẵng – Hội An – Bà Nà Hills │  ← H3, tối đa 2 dòng (line-clamp)
│ 🕒 4 ngày 3 đêm  ✈ Vietnam Airlines│
│ ────────────────────────────  │
│ Từ  ̶7̶.̶9̶9̶0̶.̶0̶0̶0̶ ₫            │
│     6.990.000 ₫     [Xem tour]│  ← giá to màu --color-primary-dark
└──────────────────────────────┘
```

- Ảnh: `aspect-ratio: 3/2; object-fit: cover; loading="lazy"`; thuộc tính `width="600" height="400"` để tránh nhảy layout; có `onerror` dùng `imageFallback`.
- `alt` = tên tour.
- Số ngày/đêm hiển thị dạng "4 ngày 3 đêm" (chip ngắn "4N3Đ" dùng ở chỗ khác).

---

## 4. Hãng hàng không đối tác

- Eyebrow `ĐỐI TÁC`, H2 **"Các hãng hàng không"**, mô tả "Chọn hãng bay để xem chuyến bay đang mở bán".
- Lưới logo: 4 cột desktop (2 hàng × 4 = 8 hãng), 3 cột tablet, 2 cột mobile. Mỗi ô:
  - Nền trắng, viền `--color-border`, radius `--radius-md`, cao 96px, logo căn giữa, `max-height: 48px; max-width: 70%`.
  - Logo ảnh hiển thị **grayscale 100%, opacity .7**; hover → màu gốc, opacity 1, viền `--color-primary`, `--shadow-md`.
  - Hãng chưa có ảnh (`logo: null`) → logo chữ (xem `03-du-lieu-mau.md`).
  - Tên hãng nhỏ bên dưới logo.
- Click ô → `flights.html?airline=<code>` (ví dụ `flights.html?airline=VJ`). Nếu đã có `vna_last_search` thì nối thêm from/to/depart của lần tìm đó.
- Mỗi ô là thẻ `<a>` có `aria-label="Xem chuyến bay của VietJet Air"`.

---

## 5. Chuẩn chấp nhận (trang chủ)
- [ ] Search box hoạt động đủ: khứ hồi/một chiều, đổi chiều, validate, chuyển đúng URL.
- [ ] Đúng 8 thẻ tour, mỗi thẻ có ảnh 600×400, hãng du lịch, số ngày/đêm, giá; click vào đúng trang chi tiết.
- [ ] Đủ 8 logo hãng; click vào mở `flights.html` đã lọc sẵn hãng đó.
- [ ] Hiển thị tốt ở 375px, 768px, 1280px.
