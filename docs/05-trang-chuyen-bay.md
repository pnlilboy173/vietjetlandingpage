# 05 — Trang Chuyến bay (`flights.html` + `js/flights.js`)

## 1. Đọc tham số URL

| Tham số | Mặc định nếu thiếu | Ý nghĩa |
|---|---|---|
| `from`, `to` | `HAN`, `SGN` | Mã sân bay |
| `depart` | hôm nay + 7 | Ngày đi `YYYY-MM-DD` |
| `return` | — | Ngày về (chỉ khi `trip=roundtrip`) |
| `trip` | `oneway` nếu không có `return`, ngược lại `roundtrip` | |
| `adults`, `children`, `infants` | 1, 0, 0 | Số khách |
| `cabin` | `economy` | `economy` / `business` |
| `airline` | — | Lọc sẵn 1 hãng (từ logo trang chủ) |

Tham số sai (mã sân bay không tồn tại, ngày sai định dạng) → dùng mặc định, không báo lỗi đỏ.

## 2. Bố cục

```
┌──────────────────────── Header ─────────────────────────┐
│ Thanh tìm kiếm thu gọn: HAN → SGN · 12/12 – 17/12 · 1 khách · Phổ thông   [Đổi tìm kiếm] │
│ Dải 7 ngày: ◀ T4 10/12 1.2tr | T5 11/12 | [T6 12/12] | ... ▶                              │
├───────────── Sidebar 280px ──────────┬──────────── Kết quả ─────────────┤
│  Bộ lọc                    Xoá lọc   │ 12 chuyến bay · Sắp xếp: [Giá tăng ▾]│
│  ...                                 │ [Thẻ chuyến bay]                   │
│                                      │ [Thẻ chuyến bay] ...               │
└──────────────────────────────────────┴────────────────────────────────────┘
```

- **Thanh tìm kiếm thu gọn:** bấm "Đổi tìm kiếm" → xổ ra form giống trang chủ (tái sử dụng code search box, tách thành hàm trong `utils.js` hoặc `layout.js`).
- **Dải 7 ngày:** ngày đi ±3 ngày, mỗi ô hiện thứ, ngày và **giá thấp nhất** ngày đó (gọi `getFlights` cho từng ngày). Ngày đang chọn nền `--color-primary-light`, viền `--color-primary`. Click ô → đổi `depart` trên URL (`history.replaceState`) và render lại. Không hiện ngày trong quá khứ.
- **Khứ hồi:** có 2 tab phía trên danh sách: **"Chiều đi: HAN → SGN, 12/12"** và **"Chiều về: SGN → HAN, 17/12"**. Chọn chuyến chiều đi xong → tự chuyển sang tab chiều về (xem mục 5).

## 3. Sidebar bộ lọc (bên trái)

Mỗi nhóm là khối có tiêu đề + nút thu gọn (▾). Thứ tự:

### 3.1 Sắp xếp theo giá
Radio:
- `Giá tăng dần` (mặc định)
- `Giá giảm dần`
- (thêm) `Cất cánh sớm nhất`, `Thời gian bay ngắn nhất`

Đồng bộ với dropdown "Sắp xếp" ở đầu danh sách kết quả (đổi chỗ này thì chỗ kia đổi theo).

### 3.2 Loại vé
Radio: `Khứ hồi` / `Một chiều`. Đổi → cập nhật `trip` trên URL; chọn Khứ hồi mà chưa có ngày về → tự đặt ngày về = ngày đi + 5.

### 3.3 Số điểm dừng
Checkbox (có số lượng chuyến bên cạnh, ví dụ `Bay thẳng (8)`):
- `Bay thẳng`
- `1 điểm dừng`
- `Nhiều thành phố` — xem chú thích bên dưới.

> **"Nhiều thành phố"**: ở bản demo hiểu là **chuyến có điểm dừng / nối chuyến qua thành phố khác** (`stops ≥ 1`). Tích ô này hiện thêm dòng "Quá cảnh tại Đà Nẵng (DAD) · chờ 1g 30p" trên thẻ. Đồng thời trong form "Đổi tìm kiếm" có thêm lựa chọn loại vé thứ 3 **"Nhiều chặng"** (tối đa 3 chặng, mỗi chặng: điểm đi, điểm đến, ngày) → trang hiển thị lần lượt từng chặng theo tab như khứ hồi. Nếu thời gian hạn chế, làm phần "Nhiều chặng" sau cùng.

### 3.4 Hãng hàng không
- Checkbox từng hãng có trong kết quả: logo nhỏ 24px + tên + giá thấp nhất của hãng (`từ 1.290.000 ₫`).
- Link "Chọn tất cả" / "Bỏ chọn".
- Nếu URL có `airline=VJ` → chỉ tích VJ.

### 3.5 Thời gian cất cánh (giờ)
4 ô chip dạng lưới 2×2, chọn được nhiều:
- 🌙 `00:00 – 06:00` Đêm
- 🌅 `06:00 – 12:00` Sáng
- ☀️ `12:00 – 18:00` Chiều
- 🌆 `18:00 – 24:00` Tối

(Tuỳ chọn thêm: thanh trượt khoảng giờ 0–24.)

### 3.6 Hạng dịch vụ
Radio: `Phổ thông` / `Thương gia`.
- Đổi hạng → giá trên thẻ chuyển sang giá thấp nhất của hạng đó.
- Chọn Thương gia → ẩn chuyến của hãng không có thương gia (`prices.business === null`).

### 3.7 Khoảng giá (thêm)
Thanh trượt 2 đầu, từ giá min đến max của kết quả hiện tại, bước 50.000.

### Nút "Xoá bộ lọc"
Đặt lại tất cả về mặc định (trừ tham số tìm kiếm from/to/ngày).

### Hành vi chung
- Lọc ngay khi đổi (không cần nút Áp dụng), debounce 150ms cho thanh trượt.
- Trạng thái filter ghi vào URL (`?sort=price_desc&stops=0&airlines=VN,VJ&time=morning,evening&cabin=business`) để F5 / chia sẻ link vẫn giữ.
- Mobile < 960px: sidebar thành drawer, nút "Bộ lọc (3)" (số filter đang bật) cố định trên đầu danh sách; trong drawer có nút "Xem 12 kết quả".

## 4. Danh sách chuyến bay (bên phải)

Dòng đầu: `12 chuyến bay từ Hà Nội đến TP. Hồ Chí Minh` + dropdown Sắp xếp.

### Thẻ chuyến bay (`.flight-card`)

```
┌───────────────────────────────────────────────────────────────────────────┐
│ [logo] Vietnam Airlines        06:15 ──── 2g 10p ────▶ 08:25     1.690.000 ₫│
│        VN 213 · Airbus A321     HAN       Bay thẳng      SGN      /khách    │
│                                 T6, 12/12/2026                    [ Chọn ]  │
│ 🧳 23kg  🍽 Suất ăn  📺 Giải trí  📶 Wifi      Chỉ còn 5 chỗ   Chi tiết ▾    │
└───────────────────────────────────────────────────────────────────────────┘
```

Thông tin bắt buộc:
- **Hãng:** logo + tên + số hiệu chuyến + loại máy bay.
- **Ngày cất cánh:** `T6, 12/12/2026`.
- **Giờ đi – giờ đến**, mã sân bay, `+1` nhỏ cạnh giờ đến nếu `arriveDayOffset = 1`.
- **Thời gian bay:** `2g 10p`, đường kẻ có chấm ở giữa nếu có điểm dừng; dưới đường là "Bay thẳng" (xanh `--color-success`) hoặc "1 điểm dừng · DAD".
- **Giá tiền:** giá thấp nhất của hạng đang lọc, cho 1 người lớn, màu `--color-primary-dark`, cỡ 22px. Dòng nhỏ: "Tổng 3 khách: 4.225.000 ₫" nếu > 1 khách.
- **Dịch vụ:** icon + chữ theo `services` (hành lý, suất ăn, giải trí, wifi). Dịch vụ không có → không hiện (VJ/VU hiện "Hành lý xách tay 7kg").
- **Ghế:** `seatsLeft ≤ 9` → chữ đỏ "Chỉ còn 5 chỗ".
- **Nút "Chọn"** (`.btn-primary`).
- **"Chi tiết ▾"**: mở rộng tại chỗ — sân bay đầy đủ tên, nhà ga, máy bay, chi tiết quá cảnh.

Hover thẻ: viền `--color-primary`, `--shadow-md`.

Nhãn nổi bật trên 1 thẻ mỗi loại: **"Rẻ nhất"** (chuyến rẻ nhất), **"Nhanh nhất"** (thời gian ngắn nhất).

### Click "Chọn"
- **Một chiều:** → `flight-detail.html?id=<id>&cabin=<cabin>&adults=..&children=..&infants=..`
- **Khứ hồi, đang ở chiều đi:** lưu chuyến chiều đi vào `sessionStorage` (`vna_outbound`), hiện khối tóm tắt "Chiều đi đã chọn: VN213 06:15 – 08:25 · Đổi" ở đầu trang, chuyển sang tab chiều về.
- **Khứ hồi, đang ở chiều về:** → `flight-detail.html?id=<outboundId>&returnId=<returnId>&cabin=...` (trang chi tiết hiển thị cả 2 chiều).

### Trạng thái
- Đang tải: skeleton 4 thẻ (~400ms).
- Không có kết quả sau lọc: "Không tìm thấy chuyến bay phù hợp với bộ lọc" + nút "Xoá bộ lọc".
- Phân trang: hiện 10 thẻ, nút "Xem thêm chuyến bay" ở cuối.

## 5. Chuẩn chấp nhận
- [ ] Mọi filter hoạt động đúng và kết hợp được với nhau (AND giữa các nhóm, OR trong cùng nhóm).
- [ ] Sắp xếp giá tăng / giảm đúng.
- [ ] Vào từ logo hãng → chỉ hiện chuyến của hãng đó.
- [ ] Khứ hồi chọn được 2 chiều rồi mới sang trang chi tiết.
- [ ] F5 giữ nguyên bộ lọc.
- [ ] Mobile: drawer bộ lọc mở/đóng mượt, không tràn ngang.
