# CLAUDE.md — Website du lịch "Vietnam Airlines" (bản demo)

Claude đọc file này đầu tiên mỗi phiên làm việc.

## Dự án
Website đặt **vé máy bay** và **tour du lịch** chạy hoàn toàn trên trình duyệt.
- **Công nghệ:** HTML5 + CSS3 + JavaScript thuần (ES6+). Không framework, không thư viện, **không backend**.
- **Giao diện:** tông sáng, nền trắng, màu chủ đạo **`#d49d03`**, font Be Vietnam Pro.
- **Ngôn ngữ giao diện:** tiếng Việt có dấu.

## Tài liệu đặc tả (đọc theo thứ tự trước khi code phần liên quan)
| File | Nội dung |
|---|---|
| [docs/01-tong-quan-du-an.md](docs/01-tong-quan-du-an.md) | Mục tiêu, sitemap, luồng người dùng, cấu trúc thư mục |
| [docs/02-design-system.md](docs/02-design-system.md) | Màu, font, khoảng cách, component |
| [docs/03-du-lieu-mau.md](docs/03-du-lieu-mau.md) | Dữ liệu sân bay, hãng bay, máy bay, tour, thuật toán sinh chuyến bay |
| [docs/04-trang-chu.md](docs/04-trang-chu.md) | Trang chủ: tìm chuyến bay, 8 tour nổi bật, logo hãng bay |
| [docs/05-trang-chuyen-bay.md](docs/05-trang-chuyen-bay.md) | Trang Chuyến bay: bộ lọc + danh sách |
| [docs/06-chi-tiet-chuyen-bay.md](docs/06-chi-tiet-chuyen-bay.md) | Chi tiết chuyến bay + chọn hạng vé |
| [docs/07-trang-tour.md](docs/07-trang-tour.md) | Trang Tour: bộ lọc + danh sách |
| [docs/08-chi-tiet-tour.md](docs/08-chi-tiet-tour.md) | Chi tiết tour + lịch trình |
| [docs/09-gio-hang.md](docs/09-gio-hang.md) | Giỏ hàng (localStorage) + trang cart |
| [docs/10-checklist-kiem-thu.md](docs/10-checklist-kiem-thu.md) | Checklist nghiệm thu |

## Quy tắc bắt buộc
1. **Không** dùng React/Vue/jQuery/Bootstrap/Tailwind hay CDN JS nào. Chỉ Google Fonts được phép.
2. **Không** dùng `type="module"` và không `fetch()` file cục bộ — site phải chạy khi mở file trực tiếp.
3. Toàn bộ JS gắn vào một namespace duy nhất `window.VNA` (`VNA.data`, `VNA.utils`, `VNA.cart`, `VNA.layout`).
4. Màu, font, spacing **chỉ** lấy từ biến CSS trong `css/variables.css`. Không viết mã màu cứng ở chỗ khác.
5. **Không** đặt chữ trắng trên nền `#d49d03`; nút vàng dùng chữ `#1f1f1f`. Chữ nhấn trên nền trắng dùng `#8a6602`.
6. Header/footer render từ `js/layout.js` — không copy HTML header vào từng trang.
7. Dữ liệu chỉ nằm trong `js/data.js`. Không sửa giá/giờ bay "tay" trong file trang.
8. Không tự tải ảnh từ Internet về máy; ảnh chưa có thì dùng `imageFallback` (picsum) như mô tả trong `03`.
9. Giá định dạng `1.690.000 ₫`, ngày `T6, 12/12/2026`. Dùng hàm trong `VNA.utils`.
10. Mobile-first, responsive ở 375 / 768 / 1024 / 1440px; không có cuộn ngang.
11. Code có chú thích tiếng Việt ngắn gọn ở đầu mỗi file và mỗi hàm chính.
12. Footer luôn có dòng: *"Website demo phục vụ học tập. Giá và lịch bay chỉ mang tính minh hoạ."*

## Cách làm việc
- Làm **theo từng giai đoạn** trong [PROMPTS.md](PROMPTS.md); xong giai đoạn nào thì tự kiểm tra bằng checklist `10` rồi báo kết quả.
- Trước khi sửa một trang, đọc lại file đặc tả của trang đó.
- Khi đặc tả chưa rõ: chọn phương án đơn giản, hợp lý, ghi chú lại ở cuối câu trả lời — không bịa thêm tính năng lớn.
- Sau khi tạo/sửa trang, mở bằng trình duyệt (Live Server / `npx serve .`) để xem thực tế, kiểm tra console.

## Tài nguyên đã có
- `images/logo-vietnamairlines.webp`, `images/logo-vietjet.png`, `images/logo-singaporeairlines.webp`
- Ảnh tour 600×400 sẽ được thêm sau vào `images/tours/tour-01.jpg` … `tour-12.jpg`.
