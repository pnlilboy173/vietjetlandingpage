# 03 — Dữ liệu mẫu (`js/data.js`)

Không có backend nên toàn bộ dữ liệu nằm trong `js/data.js`, gắn vào `window.VNA.data`. Chuyến bay **được sinh tự động** (có seed cố định) để tìm tuyến nào, ngày nào cũng có kết quả, và mở lại cùng một `id` luôn ra cùng một chuyến.

## 1. Sân bay — `airports`

```js
airports: [
  { code: 'HAN', city: 'Hà Nội',        name: 'Sân bay Nội Bài',            country: 'Việt Nam' },
  { code: 'SGN', city: 'TP. Hồ Chí Minh', name: 'Sân bay Tân Sơn Nhất',     country: 'Việt Nam' },
  { code: 'DAD', city: 'Đà Nẵng',       name: 'Sân bay Đà Nẵng',            country: 'Việt Nam' },
  { code: 'CXR', city: 'Nha Trang',     name: 'Sân bay Cam Ranh',           country: 'Việt Nam' },
  { code: 'PQC', city: 'Phú Quốc',      name: 'Sân bay Phú Quốc',           country: 'Việt Nam' },
  { code: 'HPH', city: 'Hải Phòng',     name: 'Sân bay Cát Bi',             country: 'Việt Nam' },
  { code: 'HUI', city: 'Huế',           name: 'Sân bay Phú Bài',            country: 'Việt Nam' },
  { code: 'DLI', city: 'Đà Lạt',        name: 'Sân bay Liên Khương',        country: 'Việt Nam' },
  { code: 'VCA', city: 'Cần Thơ',       name: 'Sân bay Cần Thơ',            country: 'Việt Nam' },
  { code: 'SIN', city: 'Singapore',     name: 'Sân bay Changi',             country: 'Singapore' },
  { code: 'BKK', city: 'Bangkok',       name: 'Sân bay Suvarnabhumi',       country: 'Thái Lan' },
  { code: 'ICN', city: 'Seoul',         name: 'Sân bay Incheon',            country: 'Hàn Quốc' },
  { code: 'NRT', city: 'Tokyo',         name: 'Sân bay Narita',             country: 'Nhật Bản' },
  { code: 'TPE', city: 'Đài Bắc',       name: 'Sân bay Đào Viên',           country: 'Đài Loan' }
]
```

Hiển thị trong ô chọn: `Hà Nội (HAN)` – dòng phụ `Sân bay Nội Bài`.

## 2. Hãng bay — `airlines`

```js
airlines: [
  { code: 'VN', name: 'Vietnam Airlines',    logo: 'images/logo-vietnamairlines.webp', color: '#0b5f6b', intl: true },
  { code: 'VJ', name: 'VietJet Air',         logo: 'images/logo-vietjet.png',          color: '#e3262f', intl: true },
  { code: 'SQ', name: 'Singapore Airlines',  logo: 'images/logo-singaporeairlines.webp',color: '#1d2f6f', intl: true, intlOnly: true },
  { code: 'QH', name: 'Bamboo Airways',      logo: null, color: '#1f7a4d', intl: true },
  { code: 'VU', name: 'Vietravel Airlines',  logo: null, color: '#2b4c9b', intl: false },
  { code: 'TG', name: 'Thai Airways',        logo: null, color: '#5c2d91', intl: true, intlOnly: true },
  { code: 'KE', name: 'Korean Air',          logo: null, color: '#0064de', intl: true, intlOnly: true },
  { code: 'JL', name: 'Japan Airlines',      logo: null, color: '#cc0000', intl: true, intlOnly: true }
]
```

- `logo: null` → render **logo chữ**: ô vuông bo góc nền `color`, chữ trắng in đậm là `code`, bên cạnh là `name`. Khi người dùng thêm file ảnh, chỉ cần điền đường dẫn vào `logo`.
- `intlOnly: true` → hãng chỉ xuất hiện ở tuyến có ít nhất một đầu là sân bay quốc tế ngoài Việt Nam.
- `intl: false` → hãng chỉ bay nội địa.

## 3. Loại máy bay — `aircraft`

```js
aircraft: [
  { code: 'A321',  name: 'Airbus A321',        maker: 'Airbus', seats: 184, type: 'narrow' },
  { code: 'A320N', name: 'Airbus A320neo',     maker: 'Airbus', seats: 186, type: 'narrow' },
  { code: 'A350',  name: 'Airbus A350-900',    maker: 'Airbus', seats: 305, type: 'wide' },
  { code: 'B787',  name: 'Boeing 787-9 Dreamliner', maker: 'Boeing', seats: 274, type: 'wide' },
  { code: 'B777',  name: 'Boeing 777-300ER',   maker: 'Boeing', seats: 350, type: 'wide' },
  { code: 'B737',  name: 'Boeing 737 MAX 8',   maker: 'Boeing', seats: 189, type: 'narrow' }
]
```

Gán theo hãng: `VJ` → A321, A320N, B737 · `VU`, `QH` → A321, A320N · `VN`, `SQ`, `TG`, `KE`, `JL` → tất cả. Tuyến quốc tế dài (> 240 phút) ưu tiên thân rộng (`wide`).

## 4. Thời gian bay cơ bản giữa các sân bay — `routeMinutes`

Bảng tra (phút, bay thẳng). Nếu không có trong bảng → mặc định 120 phút. Tra hai chiều như nhau.

```js
routeMinutes: {
  'HAN-SGN': 130, 'HAN-DAD': 80, 'HAN-CXR': 110, 'HAN-PQC': 130, 'HAN-HUI': 75,
  'HAN-DLI': 105, 'HAN-VCA': 125, 'SGN-DAD': 85, 'SGN-HPH': 125, 'SGN-HUI': 85,
  'SGN-PQC': 60, 'SGN-CXR': 60, 'SGN-DLI': 55, 'HAN-SIN': 205, 'SGN-SIN': 125,
  'HAN-BKK': 115, 'SGN-BKK': 95, 'HAN-ICN': 270, 'SGN-ICN': 315, 'DAD-ICN': 280,
  'HAN-NRT': 330, 'SGN-NRT': 365, 'HAN-TPE': 170, 'SGN-TPE': 210
}
```

## 5. Đối tượng chuyến bay (Flight)

```js
{
  id: 'VJ123-HAN-SGN-20261220',   // mã duy nhất, dùng trên URL
  airline: 'VJ',
  flightNo: 'VJ123',
  from: 'HAN', to: 'SGN',
  date: '2026-12-20',              // ngày cất cánh (YYYY-MM-DD)
  departTime: '06:15',
  arriveTime: '08:25',
  arriveDayOffset: 0,              // 1 nếu hạ cánh sang ngày hôm sau → hiển thị "+1"
  durationMin: 130,
  stops: 0,                        // 0 = bay thẳng; 1 = có 1 điểm dừng
  via: null,                       // mã sân bay quá cảnh nếu stops = 1, ví dụ 'DAD'
  layoverMin: 0,                   // thời gian chờ quá cảnh
  aircraft: 'A321',
  seatsLeft: 7,                    // số ghế còn lại (hiện "Chỉ còn 7 chỗ" nếu ≤ 9)
  prices: {                        // giá 1 người lớn, đã gồm thuế phí (VND)
    economy:  { saver: 1290000, standard: 1690000, flex: 2190000 },
    business: { standard: 4590000, flex: 5890000 }  // null nếu hãng không có hạng thương gia
  },
  services: ['baggage', 'meal', 'wifi', 'entertainment']
}
```

- `VJ`, `VU` không có thương gia → `prices.business = null` (VJ có thể dùng tên "SkyBoss" nhưng để đơn giản coi như không có).
- `services` theo hãng: `VN`, `SQ`, `KE`, `JL`, `TG` → hành lý ký gửi, suất ăn, giải trí, wifi (chỉ thân rộng) · `QH` → hành lý, suất ăn · `VJ`, `VU` → chỉ hành lý xách tay (dịch vụ khác mua thêm).

## 6. Thuật toán sinh chuyến bay — `VNA.data.getFlights(from, to, date)`

1. Tạo seed từ chuỗi `from + to + date` (hàm hash đơn giản, ví dụ djb2), dùng PRNG `mulberry32(seed)` để mọi lần gọi trả kết quả giống nhau.
2. Lọc hãng hợp lệ cho tuyến (nội địa / quốc tế / `intlOnly`).
3. Sinh **8–12 chuyến**, rải giờ cất cánh từ 05:00 đến 22:30 (bước 5 phút), đảm bảo có chuyến ở cả 4 khung giờ: 00–06, 06–12, 12–18, 18–24.
4. ~70% bay thẳng; ~30% có 1 điểm dừng (`via` chọn sân bay trung gian hợp lý, ví dụ HAN–PQC qua SGN, SGN–ICN qua HAN), thời gian = tổng 2 chặng + chờ 60–180 phút.
5. Giá: `base = 600000 + durationMin * 9000` (nội địa) hoặc `durationMin * 14000` (quốc tế), nhân hệ số hãng (`VJ` 0.8, `VU` 0.85, `QH` 0.95, `VN` 1.1, `SQ` 1.3, các hãng quốc tế khác 1.2), cộng nhiễu ±15%, làm tròn tới 10.000.
   - `saver = base`, `standard = base × 1.3`, `flex = base × 1.7`, `business.standard = base × 3.2`, `business.flex = base × 4`.
   - Có điểm dừng: giảm 12%.
6. `flightNo` = mã hãng + số 3–4 chữ số từ PRNG.
7. `id` = `${flightNo}-${from}-${to}-${date.replaceAll('-', '')}`.

`VNA.data.getFlightById(id)`: tách `id` lấy `from`, `to`, `date`, gọi lại `getFlights(...)` rồi tìm theo `id`. Nhờ đó trang chi tiết không cần lưu gì.

**Khi URL không có from/to** (ví dụ vào từ menu hoặc từ logo hãng): mặc định `from=HAN`, `to=SGN`, `date = hôm nay + 7 ngày`.

## 7. Hạng vé — `fareClasses`

```js
fareClasses: {
  economy: {
    label: 'Phổ thông',
    tiers: {
      saver:    { label: 'Phổ thông Tiết kiệm', carryOn: '1 kiện 7kg', checked: 'Không bao gồm', change: 'Phí 600.000 ₫ + chênh lệch', refund: 'Không hoàn', seat: 'Thu phí', miles: '50%' },
      standard: { label: 'Phổ thông Tiêu chuẩn', carryOn: '1 kiện 10kg', checked: '1 kiện 23kg', change: 'Phí 300.000 ₫ + chênh lệch', refund: 'Phí 500.000 ₫', seat: 'Miễn phí (ghế thường)', miles: '100%' },
      flex:     { label: 'Phổ thông Linh hoạt', carryOn: '1 kiện 10kg', checked: '1 kiện 23kg', change: 'Miễn phí', refund: 'Phí 300.000 ₫', seat: 'Miễn phí', miles: '125%' }
    }
  },
  business: {
    label: 'Thương gia',
    tiers: {
      standard: { label: 'Thương gia Tiêu chuẩn', carryOn: '2 kiện 18kg', checked: '1 kiện 32kg', change: 'Phí 300.000 ₫', refund: 'Phí 500.000 ₫', seat: 'Miễn phí', lounge: 'Có', miles: '150%' },
      flex:     { label: 'Thương gia Linh hoạt',  carryOn: '2 kiện 18kg', checked: '2 kiện 32kg', change: 'Miễn phí', refund: 'Miễn phí', seat: 'Miễn phí', lounge: 'Có', miles: '200%' }
    }
  }
}
```

Giá cho trẻ em (2–11 tuổi) = 75% người lớn; em bé (< 2 tuổi) = 10% người lớn.

## 8. Tour — `tours` (12 tour; 8 tour đầu có `featured: true`)

```js
{
  id: 'T01',
  name: 'Đà Nẵng – Hội An – Bà Nà Hills',
  image: 'images/tours/tour-01.jpg',       // 600x400
  imageFallback: 'https://picsum.photos/seed/vna-t01/600/400',
  operator: 'Vietravel',                    // hãng du lịch (dữ liệu mẫu)
  from: 'HAN', to: 'DAD',
  days: 4, nights: 3,
  airline: 'VN', aircraft: 'A321',
  departTime: '07:00',                      // giờ cất cánh chuyến đi
  flightMinutes: 80,
  departDates: ['2026-12-18', '2026-12-25', '2027-01-08', '2027-01-22'],
  price: 6990000,                           // giá / người lớn
  oldPrice: 7990000,                        // null nếu không giảm
  rating: 4.8, reviews: 326,
  featured: true,
  tags: ['Bán chạy'],
  services: ['Vé máy bay khứ hồi', 'Khách sạn 4★', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch'],
  highlights: ['Cầu Vàng – Bà Nà Hills', 'Phố cổ Hội An về đêm', 'Bán đảo Sơn Trà'],
  includes: ['Vé máy bay khứ hồi + 20kg hành lý', 'Khách sạn 4 sao (2 người/phòng)', '3 bữa sáng, 6 bữa chính', 'Vé tham quan theo chương trình'],
  excludes: ['Chi phí cá nhân', 'Phụ thu phòng đơn 1.500.000 ₫', 'Tiền tip HDV & tài xế'],
  itinerary: [
    { day: 1, title: 'Hà Nội – Đà Nẵng – Sơn Trà', meals: 'Trưa, Tối',
      activities: ['07:00 Bay từ Nội Bài đi Đà Nẵng', 'Tham quan chùa Linh Ứng, bán đảo Sơn Trà', 'Nhận phòng, tự do tắm biển Mỹ Khê'] },
    { day: 2, title: 'Bà Nà Hills – Cầu Vàng', meals: 'Sáng, Trưa', activities: ['...'] },
    { day: 3, title: 'Hội An – Rừng dừa Bảy Mẫu', meals: 'Sáng, Trưa, Tối', activities: ['...'] },
    { day: 4, title: 'Ngũ Hành Sơn – Tiễn sân bay', meals: 'Sáng', activities: ['...'] }
  ]
}
```

**Danh sách 12 tour** (agent tự viết đầy đủ `itinerary` – mỗi ngày 3–4 hoạt động, đúng số ngày):

| id | Tên | Điểm đi → đến | N/Đ | Hãng du lịch | Hãng bay | Máy bay | Giờ bay | Giá (₫) |
|---|---|---|---|---|---|---|---|---|
| T01 | Đà Nẵng – Hội An – Bà Nà Hills | HAN → DAD | 4N3Đ | Vietravel | VN | A321 | 07:00 | 6.990.000 |
| T02 | Phú Quốc – Thiên đường đảo ngọc | HAN → PQC | 3N2Đ | Saigontourist | VJ | A320N | 09:30 | 4.590.000 |
| T03 | Nha Trang – Vinpearl – Đảo Hòn Mun | SGN → CXR | 3N2Đ | Ben Thanh Tourist | VN | A321 | 06:15 | 3.890.000 |
| T04 | Đà Lạt – Thành phố ngàn hoa | HAN → DLI | 4N3Đ | Fiditour | QH | A320N | 13:45 | 5.290.000 |
| T05 | Huế – Cố đô – Động Phong Nha | SGN → HUI | 4N3Đ | Vietravel | VN | A321 | 10:20 | 6.290.000 |
| T06 | Singapore – Sentosa – Gardens by the Bay | SGN → SIN | 4N3Đ | Saigontourist | SQ | A350 | 08:40 | 13.990.000 |
| T07 | Bangkok – Pattaya | HAN → BKK | 5N4Đ | TST Tourist | TG | A350 | 11:05 | 9.490.000 |
| T08 | Hàn Quốc – Seoul – Nami – Everland | HAN → ICN | 5N4Đ | Hanoitourist | KE | B777 | 23:30 | 16.990.000 |
| T09 | Nhật Bản – Tokyo – Phú Sĩ mùa hoa | SGN → NRT | 6N5Đ | Vietravel | JL | B787 | 00:15 | 32.900.000 |
| T10 | Hạ Long – Ninh Bình – Sapa | SGN → HAN | 5N4Đ | Ben Thanh Tourist | VN | B787 | 06:00 | 8.790.000 |
| T11 | Cần Thơ – Chợ nổi Cái Răng – Châu Đốc | HAN → VCA | 3N2Đ | Fiditour | VU | A321 | 15:30 | 4.190.000 |
| T12 | Đài Loan – Đài Bắc – Cao Hùng | HAN → TPE | 5N4Đ | TST Tourist | VN | A350 | 19:40 | 12.490.000 |

T01–T08 là `featured`. Giá trị `oldPrice`, `rating` (4.5–4.9), `reviews` (80–600), `tags` (`Bán chạy`, `Giá tốt`, `Mới`, `Cao cấp`) agent tự điền hợp lý.

> Tên hãng du lịch là dữ liệu minh hoạ, có thể thay bằng tên khác.

## 9. Ảnh tour (600×400)

- Đường dẫn chuẩn: `images/tours/tour-01.jpg` … `tour-12.jpg`.
- Chưa có ảnh → `<img src="images/tours/tour-01.jpg" onerror="this.onerror=null;this.src=imageFallback">` dùng `https://picsum.photos/seed/vna-t01/600/400`.
- Ảnh thật do người dùng tự thêm sau (ảnh phong cảnh đúng địa danh, cắt 600×400, đặt đúng tên file). Claude không tự tải ảnh từ Internet về.

## 10. Hàm tiện ích cần export trong `data.js`

```js
VNA.data = {
  airports, airlines, aircraft, routeMinutes, fareClasses, tours,
  getAirport(code), getAirline(code), getAircraft(code),
  getFlights(from, to, date),       // mảng Flight
  getFlightById(id),                // Flight | null
  getTourById(id),                  // Tour | null
  getFeaturedTours()                // 8 tour featured
};
```
