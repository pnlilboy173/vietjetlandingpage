# 01 — Tổng quan dự án: Website du lịch "Vietnam Airlines"

> File này là "bản đồ" của dự án. Claude cần đọc file này **trước tiên**, sau đó đọc các file `02` → `10` theo thứ tự.

## 1. Mục tiêu

Xây dựng website đặt vé máy bay và tour du lịch (bản demo, chạy hoàn toàn ở trình duyệt):

- Tìm chuyến bay theo điểm đi, điểm đến, ngày bay, khứ hồi / một chiều.
- Xem danh sách chuyến bay có bộ lọc, xem chi tiết, chọn hạng vé, thêm vào giỏ hàng.
- Xem danh sách tour du lịch có bộ lọc, xem chi tiết và lịch trình, thêm vào giỏ hàng.
- Giỏ hàng lưu bằng `localStorage`, không cần đăng nhập, không có backend.

## 2. Công nghệ (bắt buộc)

| Hạng mục | Lựa chọn |
|---|---|
| Ngôn ngữ | HTML5, CSS3, JavaScript thuần (ES6+) |
| Framework / thư viện | **Không dùng** (không React, Vue, jQuery, Bootstrap, Tailwind) |
| Backend | **Không có**. Dữ liệu mẫu nằm trong `js/data.js` |
| Lưu trữ | `localStorage` (giỏ hàng) |
| Font | Google Fonts: **Be Vietnam Pro** (hỗ trợ tiếng Việt đầy đủ) |
| Icon | SVG inline (tự viết) hoặc emoji đơn giản; không dùng thư viện icon nặng |
| Chạy thử | Mở bằng Live Server (VS Code) hoặc `npx serve .` |

## 3. Sơ đồ trang (sitemap)

```
index.html              Trang chủ
├── flights.html        Danh sách chuyến bay (có filter)
│   └── flight-detail.html?id=...   Chi tiết chuyến bay + chọn hạng vé
├── tours.html          Danh sách tour (có filter)
│   └── tour-detail.html?id=...     Chi tiết tour + lịch trình
└── cart.html           Giỏ hàng
```

## 4. Luồng người dùng chính

1. **Trang chủ → Tìm kiếm** → `flights.html?from=HAN&to=SGN&depart=2026-12-20&return=2026-12-25&trip=roundtrip&adults=1&children=0&infants=0`
2. **Trang chủ → click logo hãng bay** → `flights.html?airline=VJ` (lọc sẵn theo hãng)
3. **Trang chủ → click thẻ tour** → `tour-detail.html?id=T01`
   - Nút "Xem tất cả tour" → `tours.html`
4. **Flights → click "Chọn"** → `flight-detail.html?id=<flightId>&cabin=economy` (khứ hồi: chọn chiều đi, rồi chiều về, thêm `&returnId=<id>`)
5. **Flight detail → chọn hạng vé → "Thêm vào giỏ hàng"** → lưu localStorage, hiện thông báo (toast), badge giỏ hàng tăng.
6. **Tours → click tour** → `tour-detail.html?id=T05`
7. **Tour detail → chọn ngày khởi hành + số khách → "Thêm vào giỏ hàng"**.
8. **Giỏ hàng** → xem, sửa số lượng, xoá, xem tổng tiền, "Đặt ngay" (demo: hiện modal thành công, xoá giỏ).

## 5. Cấu trúc thư mục

```
landingpage_vetour/
├── index.html
├── flights.html
├── flight-detail.html
├── tours.html
├── tour-detail.html
├── cart.html
├── css/
│   ├── variables.css      # biến màu, font, spacing, shadow (xem 02-design-system.md)
│   ├── base.css           # reset, typography, layout container
│   ├── components.css     # header, footer, button, card, form, badge, toast, modal
│   └── pages.css          # style riêng từng trang (chia section bằng comment)
├── js/
│   ├── data.js            # airports, airlines, aircraft, tours, hàm sinh chuyến bay
│   ├── utils.js           # format tiền, format ngày, đọc query string, debounce
│   ├── cart.js            # API giỏ hàng (localStorage) + cập nhật badge
│   ├── layout.js          # render header/footer dùng chung, menu mobile
│   ├── home.js
│   ├── flights.js
│   ├── flight-detail.js
│   ├── tours.js
│   ├── tour-detail.js
│   └── cart-page.js
├── images/
│   ├── logo-vietnamairlines.webp   # ĐÃ CÓ
│   ├── logo-vietjet.png            # ĐÃ CÓ
│   ├── logo-singaporeairlines.webp # ĐÃ CÓ
│   ├── hero.jpg                    # ảnh banner trang chủ (tạo/thay sau)
│   └── tours/tour-01.jpg ... tour-12.jpg   # 600x400
└── docs/                  # các file .md đặc tả (thư mục này)
```

> Logo các hãng chưa có file ảnh (Bamboo Airways, Vietravel Airlines, Thai Airways, Korean Air...) → hiển thị **logo dạng chữ** (ô bo góc, tên viết tắt + tên hãng) cho tới khi người dùng thêm file. Xem `03-du-lieu-mau.md`.

## 6. Thứ tự nạp script trên mỗi trang

```html
<script src="js/data.js"></script>
<script src="js/utils.js"></script>
<script src="js/cart.js"></script>
<script src="js/layout.js"></script>
<script src="js/<trang-hien-tai>.js"></script>
```

Không dùng ES module (`type="module"`) để trang mở được cả khi double-click file (giao thức `file://`). Mỗi file bọc trong IIFE hoặc gắn vào một namespace toàn cục duy nhất `window.VNA` để tránh trùng tên.

## 7. Danh sách file đặc tả

| File | Nội dung |
|---|---|
| `01-tong-quan-du-an.md` | File này |
| `02-design-system.md` | Màu sắc, font, component UI |
| `03-du-lieu-mau.md` | Cấu trúc dữ liệu, dữ liệu mẫu, thuật toán sinh chuyến bay |
| `04-trang-chu.md` | Trang chủ |
| `05-trang-chuyen-bay.md` | Trang Flights |
| `06-chi-tiet-chuyen-bay.md` | Trang Detail Flights |
| `07-trang-tour.md` | Trang Tour |
| `08-chi-tiet-tour.md` | Trang chi tiết Tour |
| `09-gio-hang.md` | Giỏ hàng (localStorage + trang cart) |
| `10-checklist-kiem-thu.md` | Checklist nghiệm thu |

## 8. Lưu ý thương hiệu

Đây là dự án học tập / demo. Không dùng nội dung, giá vé hay chính sách thật của hãng; mọi dữ liệu là dữ liệu mẫu. Footer ghi rõ: *"Website demo phục vụ học tập. Giá và lịch bay chỉ mang tính minh hoạ."*
