# 08 — Chi tiết Tour (`tour-detail.html` + `js/tour-detail.js`)

## 1. Đọc dữ liệu
- URL `tour-detail.html?id=T01` → `VNA.data.getTourById(id)`.
- Không tìm thấy → trạng thái rỗng "Không tìm thấy tour" + nút "Xem tất cả tour".
- Cập nhật `document.title = "<Tên tour> | Vietnam Airlines"`.

## 2. Bố cục

```
Breadcrumb: Trang chủ / Tour du lịch / Đà Nẵng – Hội An – Bà Nà Hills

H1 Tên tour                                     ★ 4.8 (326 đánh giá) · chip "Bán chạy"
🏢 Vietravel · 🕒 4 ngày 3 đêm · 📍 Hà Nội → Đà Nẵng

┌──────── Ảnh lớn 3:2 ────────┬─ ảnh nhỏ ─┐
│                              │  ảnh 2   │      (ảnh 2–3 dùng picsum seed khác: vna-t01-2, vna-t01-3)
│                              │  ảnh 3   │
└──────────────────────────────┴──────────┘

┌──────────── Nội dung (2/3) ──────────────┬──── Đặt tour (1/3, sticky) ────┐
│ Tab: Tổng quan | Chuyến bay | Lịch trình │ Giá từ 6.990.000 ₫ /khách       │
│      | Bao gồm | Lưu ý                    │ Ngày khởi hành [select]         │
│                                          │ Người lớn  − 2 +                │
│                                          │ Trẻ em     − 1 +                │
│                                          │ Tổng: 19.222.500 ₫               │
│                                          │ [🛒 Thêm vào giỏ hàng]           │
│                                          │ [Đặt ngay]                       │
└──────────────────────────────────────────┴─────────────────────────────────┘
```

Tab là anchor cuộn tới từng section (thanh tab dính dưới header khi cuộn), không ẩn nội dung.

## 3. Section "Tổng quan"
- Đoạn giới thiệu 2–3 câu (agent tự viết theo điểm đến).
- "Điểm nổi bật": danh sách `highlights` có icon ✓ màu chủ đạo.
- Lưới dịch vụ `services` (icon + chữ).

## 4. Section "Thông tin chuyến bay"

Hai thẻ cạnh nhau (xếp dọc trên mobile):

```
┌─ CHUYẾN ĐI · T6 18/12/2026 ───────────────┐  ┌─ CHUYẾN VỀ · T2 21/12/2026 ──────────────┐
│ [logo] Vietnam Airlines                   │  │ [logo] Vietnam Airlines                   │
│ 07:00 Hà Nội (HAN) ──1g 20p──▶ 08:20 Đà Nẵng (DAD) │  │ 18:30 DAD ──1g 20p──▶ 19:50 HAN    │
│ Sân bay Nội Bài → Sân bay Đà Nẵng         │  │                                          │
│ ✈ Airbus A321 · Bay thẳng · 20kg hành lý  │  │ ✈ Airbus A321 · Bay thẳng                │
└───────────────────────────────────────────┘  └──────────────────────────────────────────┘
```

Bắt buộc: **điểm đi, điểm đến, thời gian bay, hãng bay, loại máy bay (Boeing / Airbus)**.
- Ngày chuyến đi = ngày khởi hành đang chọn ở khung Đặt tour; ngày về = ngày đi + (`days` − 1). Đổi ngày khởi hành → 2 thẻ cập nhật.
- Giờ về: cố định 18:30 (hoặc thêm trường `returnTime` vào dữ liệu). Giờ đến tính từ `departTime + flightMinutes`.

## 5. Section "Lịch trình chuyến đi"

Timeline dọc, mỗi ngày là một mục có thể mở/đóng (accordion; mặc định mở Ngày 1; có nút "Mở tất cả"):

```
 (1) NGÀY 1 · Hà Nội – Đà Nẵng – Sơn Trà                 🍽 Trưa, Tối   ▾
  │   • 07:00 Bay từ Nội Bài đi Đà Nẵng
  │   • Tham quan chùa Linh Ứng, bán đảo Sơn Trà
  │   • Nhận phòng, tự do tắm biển Mỹ Khê
 (2) NGÀY 2 · Bà Nà Hills – Cầu Vàng                      🍽 Sáng, Trưa  ▸
  │
 (3) ...
```
- Vòng tròn số ngày nền `--color-primary`, đường nối dọc màu `--color-border`.
- Dùng `<details>/<summary>` hoặc button có `aria-expanded`.

## 6. Section "Giá bao gồm / Không bao gồm"
Hai cột: `includes` (✓ xanh) và `excludes` (✗ đỏ nhạt).

## 7. Section "Lưu ý"
Accordion: giấy tờ cần mang, chính sách huỷ tour (mẫu: trước 15 ngày mất 30%, trước 7 ngày mất 50%, dưới 3 ngày mất 100%), trẻ em & em bé.

## 8. Khung Đặt tour (cột phải, sticky) & thêm vào giỏ
- Giá: `price` (+ `oldPrice` gạch ngang, chip `-13%`).
- **Ngày khởi hành:** `<select>` các ngày trong `departDates` còn ở tương lai, hiển thị `T6, 18/12/2026 · còn 8 chỗ` (số chỗ sinh ngẫu nhiên cố định theo seed).
- **Số khách:** Người lớn (mặc định 2, tối thiểu 1), Trẻ em 2–11 tuổi (75% giá). Tổng ≤ 9.
- **Tổng tiền** cập nhật tức thì.
- **Thêm vào giỏ hàng:** tạo item tour theo `09-gio-hang.md` (`key = tour:<id>:<ngày>`), `VNA.cart.add(item)`, toast + badge (giống trang chi tiết chuyến bay).
- **Đặt ngay:** thêm vào giỏ rồi chuyển `cart.html`.
- Mobile: khung thành thanh cố định đáy "6.990.000 ₫/khách [Chọn tour]" → bấm mở bottom-sheet chứa form.

## 9. Tour liên quan
Cuối trang: "Có thể bạn cũng thích" – 4 `.tour-card` khác (ưu tiên cùng trong nước/nước ngoài).

## 10. Chuẩn chấp nhận
- [ ] Đủ: điểm đi, điểm đến, thời gian bay, hãng bay, loại máy bay; lịch trình đúng số ngày.
- [ ] Đổi ngày khởi hành → ngày bay trong thẻ chuyến bay đổi theo.
- [ ] Đổi số khách → tổng tiền đúng.
- [ ] Thêm vào giỏ → item lưu đúng, badge tăng, thêm trùng thì cập nhật.
