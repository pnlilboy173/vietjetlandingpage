# 02 — Design System

Phong cách: **sáng, sạch, sang trọng**. Nền trắng, nhiều khoảng trắng, màu vàng đồng `#d49d03` làm điểm nhấn (nút chính, giá tiền, icon, đường viền active). Cảm giác hàng không cao cấp.

## 1. Màu sắc — `css/variables.css`

```css
:root {
  /* Màu chủ đạo */
  --color-primary:        #d49d03;  /* nút chính, viền active, icon nhấn */
  --color-primary-hover:  #b98902;  /* hover nút chính */
  --color-primary-dark:   #8a6602;  /* CHỮ màu nhấn trên nền trắng (link, giá) – đủ tương phản */
  --color-primary-light:  #fbf3dc;  /* nền nhạt: tag, ô được chọn, hover dòng */
  --color-primary-50:     #fffaf0;  /* nền section xen kẽ */

  /* Trung tính */
  --color-bg:             #ffffff;
  --color-surface:        #ffffff;
  --color-surface-alt:    #f7f7f5;  /* nền section phụ, sidebar filter */
  --color-border:         #e7e5e0;
  --color-text:           #1f1f1f;  /* chữ chính, cũng là chữ trên nút vàng */
  --color-text-muted:     #6b6b6b;
  --color-text-light:     #9a9a9a;

  /* Trạng thái */
  --color-success:        #1e8e5a;
  --color-danger:         #c62828;
  --color-info:           #1f6feb;

  /* Font */
  --font-family: 'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --fs-xs: 12px; --fs-sm: 14px; --fs-base: 16px; --fs-lg: 18px;
  --fs-xl: 22px; --fs-2xl: 28px; --fs-3xl: 36px; --fs-4xl: 48px;

  /* Khoảng cách (bội số 4) */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px; --space-9: 96px;

  /* Bo góc & bóng */
  --radius-sm: 6px; --radius-md: 10px; --radius-lg: 16px; --radius-pill: 999px;
  --shadow-sm: 0 1px 3px rgba(0,0,0,.06);
  --shadow-md: 0 6px 20px rgba(0,0,0,.08);
  --shadow-lg: 0 16px 40px rgba(0,0,0,.12);

  --container: 1200px;
  --header-h: 72px;
  --transition: .2s ease;
}
```

**Quy tắc tương phản:** chữ trắng trên `#d49d03` chỉ đạt ~2.8:1 → **không dùng**. Nút vàng luôn dùng chữ `--color-text` (#1f1f1f, đạt ~6:1). Chữ màu nhấn trên nền trắng dùng `--color-primary-dark`.

## 2. Typography

| Vai trò | Cỡ (desktop / mobile) | Độ đậm |
|---|---|---|
| H1 hero | 48 / 32px | 700 |
| H2 tiêu đề section | 36 / 26px | 700 |
| H3 tiêu đề thẻ | 18px | 600 |
| Body | 16px, line-height 1.6 | 400 |
| Chú thích | 14 / 12px | 400, `--color-text-muted` |
| Giá tiền | 22px | 700, `--color-primary-dark` |

Tiêu đề section có gạch nhỏ màu chủ đạo bên dưới (40×3px) hoặc nhãn nhỏ phía trên (eyebrow) viết hoa, cỡ 13px, letter-spacing 2px, màu `--color-primary-dark`.

## 3. Layout

- `.container { max-width: var(--container); margin: 0 auto; padding: 0 var(--space-4); }`
- Section cách nhau `--space-9` (desktop) / `--space-7` (mobile).
- Grid: dùng CSS Grid. Lưới tour trang chủ: 4 cột ≥1200px, 3 cột ≥960px, 2 cột ≥640px, 1 cột mobile.
- Trang danh sách (Flights, Tour): sidebar filter 280px + nội dung `1fr`; dưới 960px sidebar thành **drawer** trượt từ trái, mở bằng nút "Bộ lọc".

## 4. Component

### Header (dùng chung, render bởi `layout.js`)
- Cao 72px, nền trắng, `position: sticky; top: 0`, có `--shadow-sm` khi cuộn.
- Trái: logo (file `images/logo-vietnamairlines.webp`, cao 36px) — click về `index.html`.
- Giữa/phải: menu `Trang chủ` · `Chuyến bay` · `Tour du lịch` · `Liên hệ` (anchor footer). Mục đang xem: chữ `--color-primary-dark`, gạch chân 2px màu chủ đạo.
- Phải cùng: icon giỏ hàng + **badge** tròn số lượng (nền `--color-primary`, chữ tối), click → `cart.html`.
- Mobile < 960px: nút hamburger mở menu dọc.

### Footer
- Nền `--color-surface-alt`, 4 cột: Giới thiệu ngắn + logo | Liên kết nhanh | Hỗ trợ (FAQ, Chính sách hành lý, Điều khoản – link `#`) | Liên hệ (hotline mẫu `1900 0000`, email mẫu `support@example.com`).
- Dòng cuối: © 2026 + câu "Website demo phục vụ học tập. Giá và lịch bay chỉ mang tính minh hoạ."

### Nút
| Class | Mô tả |
|---|---|
| `.btn` | padding 12px 24px, radius `--radius-md`, font 600, transition |
| `.btn-primary` | nền `--color-primary`, chữ `--color-text`; hover `--color-primary-hover` + nhấc nhẹ `translateY(-1px)` |
| `.btn-outline` | viền 1.5px `--color-primary`, chữ `--color-primary-dark`, nền trắng; hover nền `--color-primary-light` |
| `.btn-ghost` | không viền, chữ `--color-text-muted` |
| `.btn-lg` / `.btn-block` | to hơn / rộng 100% |
| `[disabled]` | opacity .5, `cursor: not-allowed` |

### Form
- Input/select cao 48px, viền `--color-border`, radius `--radius-md`; focus: viền `--color-primary` + `box-shadow: 0 0 0 3px var(--color-primary-light)`.
- Label nhỏ 13px phía trên, màu `--color-text-muted`.
- Lỗi: viền `--color-danger`, dòng chữ lỗi 13px bên dưới.
- Checkbox / radio: `accent-color: var(--color-primary)`.

### Thẻ (card)
- Nền trắng, viền 1px `--color-border`, radius `--radius-lg`, hover: `--shadow-md` + `translateY(-4px)`, ảnh trong thẻ zoom nhẹ `scale(1.05)`.

### Tag / chip
- `.chip`: nền `--color-primary-light`, chữ `--color-primary-dark`, radius pill, 12px. Dùng cho "Bay thẳng", "4N3Đ", "Bán chạy".
- `.chip.active` (chip filter được chọn): nền `--color-primary`, chữ tối.

### Toast
- Góc dưới phải, nền `--color-text`, chữ trắng, viền trái 4px `--color-primary`, tự ẩn sau 3s. Có link "Xem giỏ hàng".

### Modal
- Nền mờ `rgba(0,0,0,.45)`, hộp trắng radius `--radius-lg`, đóng bằng nút ×, phím Esc, click nền.

### Trạng thái rỗng
- Icon lớn + câu ngắn + nút hành động (ví dụ: "Không tìm thấy chuyến bay phù hợp" + "Xoá bộ lọc").

### Skeleton loading
- Khi render danh sách, hiện 3–4 khối xám nhấp nháy ~400ms (giả lập tải) rồi render dữ liệu.

## 5. Icon dùng trong dự án (SVG inline, stroke 1.75, màu `currentColor`)
máy bay cất cánh, máy bay hạ cánh, đồng hồ, lịch, người, vali (hành lý), dao nĩa (suất ăn), wifi, màn hình (giải trí), ghế, đổi chiều (⇄), giỏ hàng, bộ lọc, ngôi sao, check, ×.

## 6. Hiệu ứng
- Transition 0.2s cho hover; không animation dài hơn 0.4s.
- Tôn trọng `prefers-reduced-motion: reduce` (tắt transform/animation).
