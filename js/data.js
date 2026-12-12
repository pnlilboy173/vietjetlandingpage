/* =========================================================
   data.js — Dữ liệu mẫu của website (không có backend)
   Gắn vào VNA.data: sân bay, hãng bay, máy bay, hạng vé,
   12 tour và thuật toán sinh chuyến bay có seed cố định
   (cùng tuyến + ngày luôn ra cùng danh sách chuyến).
   Xem docs/03-du-lieu-mau.md.
   ========================================================= */
(function () {
  'use strict';
  var VNA = window.VNA = window.VNA || {};

  /* ---------- Sân bay ---------- */
  var airports = [
    { code: 'HAN', city: 'Hà Nội',          name: 'Sân bay Nội Bài',        country: 'Việt Nam' },
    { code: 'SGN', city: 'TP. Hồ Chí Minh', name: 'Sân bay Tân Sơn Nhất',   country: 'Việt Nam' },
    { code: 'DAD', city: 'Đà Nẵng',         name: 'Sân bay Đà Nẵng',        country: 'Việt Nam' },
    { code: 'CXR', city: 'Nha Trang',       name: 'Sân bay Cam Ranh',       country: 'Việt Nam' },
    { code: 'PQC', city: 'Phú Quốc',        name: 'Sân bay Phú Quốc',       country: 'Việt Nam' },
    { code: 'HPH', city: 'Hải Phòng',       name: 'Sân bay Cát Bi',         country: 'Việt Nam' },
    { code: 'HUI', city: 'Huế',             name: 'Sân bay Phú Bài',        country: 'Việt Nam' },
    { code: 'DLI', city: 'Đà Lạt',          name: 'Sân bay Liên Khương',    country: 'Việt Nam' },
    { code: 'VCA', city: 'Cần Thơ',         name: 'Sân bay Cần Thơ',        country: 'Việt Nam' },
    { code: 'SIN', city: 'Singapore',       name: 'Sân bay Changi',         country: 'Singapore' },
    { code: 'BKK', city: 'Bangkok',         name: 'Sân bay Suvarnabhumi',   country: 'Thái Lan' },
    { code: 'ICN', city: 'Seoul',           name: 'Sân bay Incheon',        country: 'Hàn Quốc' },
    { code: 'NRT', city: 'Tokyo',           name: 'Sân bay Narita',         country: 'Nhật Bản' },
    { code: 'TPE', city: 'Đài Bắc',         name: 'Sân bay Đào Viên',       country: 'Đài Loan' }
  ];

  /* ---------- Hãng bay ----------
     logo: null → hiển thị logo chữ. hub: sân bay gốc của hãng chỉ bay quốc tế */
  var airlines = [
    { code: 'VN', name: 'Vietnam Airlines',   logo: 'images/logo-vietnamairlines.webp',  color: '#0b5f6b', intl: true },
    { code: 'VJ', name: 'VietJet Air',        logo: 'images/logo-vietjet.png',           color: '#e3262f', intl: true },
    { code: 'SQ', name: 'Singapore Airlines', logo: 'images/logo-singaporeairlines.webp',color: '#1d2f6f', intl: true, intlOnly: true, hub: 'SIN' },
    { code: 'QH', name: 'Bamboo Airways',     logo: null, color: '#1f7a4d', intl: true },
    { code: 'VU', name: 'Vietravel Airlines', logo: null, color: '#2b4c9b', intl: false },
    { code: 'TG', name: 'Thai Airways',       logo: null, color: '#5c2d91', intl: true, intlOnly: true, hub: 'BKK' },
    { code: 'KE', name: 'Korean Air',         logo: null, color: '#0064de', intl: true, intlOnly: true, hub: 'ICN' },
    { code: 'JL', name: 'Japan Airlines',     logo: null, color: '#cc0000', intl: true, intlOnly: true, hub: 'NRT' }
  ];

  /* ---------- Máy bay ---------- */
  var aircraft = [
    { code: 'A321',  name: 'Airbus A321',             maker: 'Airbus', seats: 184, type: 'narrow' },
    { code: 'A320N', name: 'Airbus A320neo',          maker: 'Airbus', seats: 186, type: 'narrow' },
    { code: 'A350',  name: 'Airbus A350-900',         maker: 'Airbus', seats: 305, type: 'wide' },
    { code: 'B787',  name: 'Boeing 787-9 Dreamliner', maker: 'Boeing', seats: 274, type: 'wide' },
    { code: 'B777',  name: 'Boeing 777-300ER',        maker: 'Boeing', seats: 350, type: 'wide' },
    { code: 'B737',  name: 'Boeing 737 MAX 8',        maker: 'Boeing', seats: 189, type: 'narrow' }
  ];

  // Loại máy bay mỗi hãng khai thác
  var fleetByAirline = {
    VJ: ['A321', 'A320N', 'B737'],
    VU: ['A321', 'A320N'],
    QH: ['A321', 'A320N'],
    VN: ['A321', 'A320N', 'A350', 'B787', 'B777', 'B737'],
    SQ: ['A321', 'A320N', 'A350', 'B787', 'B777', 'B737'],
    TG: ['A321', 'A320N', 'A350', 'B787', 'B777', 'B737'],
    KE: ['A321', 'A320N', 'A350', 'B787', 'B777', 'B737'],
    JL: ['A321', 'A320N', 'A350', 'B787', 'B777', 'B737']
  };

  // Hệ số giá theo hãng
  var priceFactor = { VJ: 0.8, VU: 0.85, QH: 0.95, VN: 1.1, SQ: 1.3 };

  /* ---------- Thời gian bay cơ bản (phút) ---------- */
  var routeMinutes = {
    'HAN-SGN': 130, 'HAN-DAD': 80, 'HAN-CXR': 110, 'HAN-PQC': 130, 'HAN-HUI': 75,
    'HAN-DLI': 105, 'HAN-VCA': 125, 'SGN-DAD': 85, 'SGN-HPH': 125, 'SGN-HUI': 85,
    'SGN-PQC': 60, 'SGN-CXR': 60, 'SGN-DLI': 55, 'HAN-SIN': 205, 'SGN-SIN': 125,
    'HAN-BKK': 115, 'SGN-BKK': 95, 'HAN-ICN': 270, 'SGN-ICN': 315, 'DAD-ICN': 280,
    'HAN-NRT': 330, 'SGN-NRT': 365, 'HAN-TPE': 170, 'SGN-TPE': 210
  };

  /* ---------- Hạng vé ---------- */
  var fareClasses = {
    economy: {
      label: 'Phổ thông',
      tiers: {
        saver:    { label: 'Phổ thông Tiết kiệm',  short: 'Tiết kiệm',  carryOn: '1 kiện 7kg',  checked: 'Không bao gồm', change: 'Phí 600.000 ₫ + chênh lệch', refund: 'Không hoàn', seat: 'Thu phí', miles: '50%' },
        standard: { label: 'Phổ thông Tiêu chuẩn', short: 'Tiêu chuẩn', carryOn: '1 kiện 10kg', checked: '1 kiện 23kg',   change: 'Phí 300.000 ₫ + chênh lệch', refund: 'Phí 500.000 ₫', seat: 'Miễn phí (ghế thường)', miles: '100%' },
        flex:     { label: 'Phổ thông Linh hoạt',  short: 'Linh hoạt',  carryOn: '1 kiện 10kg', checked: '1 kiện 23kg',   change: 'Miễn phí', refund: 'Phí 300.000 ₫', seat: 'Miễn phí', miles: '125%' }
      }
    },
    business: {
      label: 'Thương gia',
      tiers: {
        standard: { label: 'Thương gia Tiêu chuẩn', short: 'Tiêu chuẩn', carryOn: '2 kiện 18kg', checked: '1 kiện 32kg', change: 'Phí 300.000 ₫', refund: 'Phí 500.000 ₫', seat: 'Miễn phí', lounge: 'Có', miles: '150%' },
        flex:     { label: 'Thương gia Linh hoạt',  short: 'Linh hoạt',  carryOn: '2 kiện 18kg', checked: '2 kiện 32kg', change: 'Miễn phí', refund: 'Miễn phí', seat: 'Miễn phí', lounge: 'Có', miles: '200%' }
      }
    }
  };

  // Tỉ lệ giá theo loại hành khách
  var paxRates = { adult: 1, child: 0.75, infant: 0.1 };

  /* ---------- Tour (12 tour, 8 tour đầu nổi bật) ---------- */
  function img(n) { return 'images/tours/tour-' + (n < 10 ? '0' + n : n) + '.jpg'; }
  function fb(n) { return 'https://picsum.photos/seed/vna-t' + (n < 10 ? '0' + n : n) + '/600/400'; }

  var tours = [
    {
      id: 'T01', name: 'Đà Nẵng – Hội An – Bà Nà Hills', image: img(1), imageFallback: fb(1),
      operator: 'Vietravel', from: 'HAN', to: 'DAD', days: 4, nights: 3,
      airline: 'VN', aircraft: 'A321', departTime: '07:00', returnTime: '18:30', flightMinutes: 80,
      departDates: ['2026-12-18', '2026-12-25', '2027-01-08', '2027-01-22'],
      price: 6990000, oldPrice: 7990000, rating: 4.8, reviews: 326, featured: true, tags: ['Bán chạy'],
      intro: 'Hành trình kết nối ba điểm đến nổi tiếng nhất miền Trung: thành phố biển Đà Nẵng năng động, phố cổ Hội An lung linh đèn lồng và khu du lịch Bà Nà Hills trên đỉnh núi. Lịch trình nhẹ nhàng, phù hợp gia đình và nhóm bạn.',
      services: ['Vé máy bay khứ hồi', 'Khách sạn 4★', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch'],
      highlights: ['Cầu Vàng – Bà Nà Hills', 'Phố cổ Hội An về đêm', 'Bán đảo Sơn Trà'],
      includes: ['Vé máy bay khứ hồi + 20kg hành lý', 'Khách sạn 4 sao (2 người/phòng)', '3 bữa sáng, 6 bữa chính', 'Vé tham quan theo chương trình'],
      excludes: ['Chi phí cá nhân', 'Phụ thu phòng đơn 1.500.000 ₫', 'Tiền tip HDV & tài xế'],
      itinerary: [
        { day: 1, title: 'Hà Nội – Đà Nẵng – Sơn Trà', meals: 'Trưa, Tối', activities: ['07:00 Bay từ Nội Bài đi Đà Nẵng', 'Tham quan chùa Linh Ứng, bán đảo Sơn Trà', 'Nhận phòng, tự do tắm biển Mỹ Khê'] },
        { day: 2, title: 'Bà Nà Hills – Cầu Vàng', meals: 'Sáng, Trưa', activities: ['Đi cáp treo lên đỉnh Bà Nà', 'Check-in Cầu Vàng, vườn hoa Le Jardin D’Amour', 'Vui chơi Fantasy Park', 'Buổi tối tự do khám phá cầu Rồng'] },
        { day: 3, title: 'Hội An – Rừng dừa Bảy Mẫu', meals: 'Sáng, Trưa, Tối', activities: ['Đi thuyền thúng rừng dừa Bảy Mẫu', 'Tham quan Chùa Cầu, nhà cổ Tấn Ký', 'Thả đèn hoa đăng trên sông Hoài'] },
        { day: 4, title: 'Ngũ Hành Sơn – Tiễn sân bay', meals: 'Sáng', activities: ['Tham quan danh thắng Ngũ Hành Sơn', 'Mua sắm đặc sản tại chợ Hàn', '18:30 Bay về Hà Nội, kết thúc chương trình'] }
      ]
    },
    {
      id: 'T02', name: 'Phú Quốc – Thiên đường đảo ngọc', image: img(2), imageFallback: fb(2),
      operator: 'Saigontourist', from: 'HAN', to: 'PQC', days: 3, nights: 2,
      airline: 'VJ', aircraft: 'A320N', departTime: '09:30', returnTime: '17:45', flightMinutes: 130,
      departDates: ['2026-12-12', '2026-12-19', '2027-01-02', '2027-01-16', '2027-01-30'],
      price: 4590000, oldPrice: 5290000, rating: 4.7, reviews: 412, featured: true, tags: ['Giá tốt'],
      intro: 'Ba ngày nghỉ dưỡng tại đảo ngọc Phú Quốc với biển xanh cát trắng, cáp treo vượt biển dài nhất thế giới và hoàng hôn rực rỡ tại Sunset Town. Lựa chọn lý tưởng cho kỳ nghỉ ngắn ngày.',
      services: ['Vé máy bay khứ hồi', 'Resort 4★', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch'],
      highlights: ['Cáp treo Hòn Thơm vượt biển', 'Lặn ngắm san hô quần đảo An Thới', 'Hoàng hôn Sunset Town'],
      includes: ['Vé máy bay khứ hồi + 20kg hành lý', 'Resort 4 sao gần biển', '2 bữa sáng, 4 bữa chính', 'Tàu tham quan 4 đảo, vé cáp treo'],
      excludes: ['Chi phí cá nhân, đồ uống ngoài chương trình', 'Phụ thu phòng đơn 1.200.000 ₫', 'Tiền tip HDV & tài xế'],
      itinerary: [
        { day: 1, title: 'Hà Nội – Phú Quốc – Bắc đảo', meals: 'Trưa, Tối', activities: ['09:30 Bay từ Nội Bài đi Phú Quốc', 'Tham quan Dinh Cậu, làng chài Hàm Ninh', 'Nhận phòng resort, tắm biển Bãi Trường'] },
        { day: 2, title: 'Nam đảo – Cáp treo Hòn Thơm', meals: 'Sáng, Trưa, Tối', activities: ['Tàu tham quan 4 đảo, lặn ngắm san hô', 'Đi cáp treo Hòn Thơm, vui chơi công viên nước', 'Ngắm hoàng hôn tại Sunset Town'] },
        { day: 3, title: 'Chợ Dương Đông – Tiễn sân bay', meals: 'Sáng', activities: ['Tham quan cơ sở nước mắm, vườn tiêu', 'Mua sắm đặc sản tại chợ Dương Đông', '17:45 Bay về Hà Nội'] }
      ]
    },
    {
      id: 'T03', name: 'Nha Trang – Vinpearl – Đảo Hòn Mun', image: img(3), imageFallback: fb(3),
      operator: 'Ben Thanh Tourist', from: 'SGN', to: 'CXR', days: 3, nights: 2,
      airline: 'VN', aircraft: 'A321', departTime: '06:15', returnTime: '19:10', flightMinutes: 60,
      departDates: ['2026-12-01', '2026-12-13', '2026-12-27', '2027-01-10', '2027-01-24'],
      price: 3890000, oldPrice: null, rating: 4.6, reviews: 218, featured: true, tags: ['Giá tốt'],
      intro: 'Thành phố biển Nha Trang với vịnh biển đẹp bậc nhất Việt Nam. Hành trình đưa bạn lặn ngắm san hô Hòn Mun, vui chơi VinWonders và thư giãn tắm bùn khoáng.',
      services: ['Vé máy bay khứ hồi', 'Khách sạn 4★', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch'],
      highlights: ['Lặn biển khu bảo tồn Hòn Mun', 'Vui chơi VinWonders Nha Trang', 'Tắm bùn khoáng nóng'],
      includes: ['Vé máy bay khứ hồi + 20kg hành lý', 'Khách sạn 4 sao view biển', '2 bữa sáng, 3 bữa chính', 'Vé VinWonders, tàu đi đảo'],
      excludes: ['Chi phí cá nhân', 'Phụ thu phòng đơn 900.000 ₫', 'Dịch vụ lặn có bình khí'],
      itinerary: [
        { day: 1, title: 'TP. HCM – Nha Trang – Tháp Bà', meals: 'Trưa, Tối', activities: ['06:15 Bay từ Tân Sơn Nhất đi Cam Ranh', 'Tham quan Tháp Bà Ponagar, nhà thờ Núi', 'Tắm bùn khoáng nóng I-Resort'] },
        { day: 2, title: 'Đảo Hòn Mun – VinWonders', meals: 'Sáng, Trưa', activities: ['Tàu đi Hòn Mun, lặn ngắm san hô', 'Chiều vui chơi VinWonders Nha Trang', 'Xem show nhạc nước buổi tối'] },
        { day: 3, title: 'Chợ Đầm – Tiễn sân bay', meals: 'Sáng, Trưa', activities: ['Tự do tắm biển Trần Phú', 'Mua sắm hải sản khô tại chợ Đầm', '19:10 Bay về TP. Hồ Chí Minh'] }
      ]
    },
    {
      id: 'T04', name: 'Đà Lạt – Thành phố ngàn hoa', image: img(4), imageFallback: fb(4),
      operator: 'Fiditour', from: 'HAN', to: 'DLI', days: 4, nights: 3,
      airline: 'QH', aircraft: 'A320N', departTime: '13:45', returnTime: '16:20', flightMinutes: 105,
      departDates: ['2026-12-15', '2026-12-22', '2027-01-05', '2027-01-19'],
      price: 5290000, oldPrice: 5890000, rating: 4.7, reviews: 287, featured: true, tags: ['Mới'],
      intro: 'Đà Lạt mộng mơ với khí hậu se lạnh quanh năm, đồi thông, hồ nước và những vườn hoa rực rỡ. Hành trình kết hợp tham quan, săn mây và thưởng thức ẩm thực cao nguyên.',
      services: ['Vé máy bay khứ hồi', 'Khách sạn 4★', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch'],
      highlights: ['Săn mây đồi chè Cầu Đất', 'Thung lũng Tình Yêu, hồ Tuyền Lâm', 'Chợ đêm Đà Lạt'],
      includes: ['Vé máy bay khứ hồi + 20kg hành lý', 'Khách sạn 4 sao trung tâm', '3 bữa sáng, 5 bữa chính', 'Vé tham quan theo chương trình'],
      excludes: ['Chi phí cá nhân', 'Phụ thu phòng đơn 1.100.000 ₫', 'Tiền tip HDV & tài xế'],
      itinerary: [
        { day: 1, title: 'Hà Nội – Đà Lạt – Chợ đêm', meals: 'Tối', activities: ['13:45 Bay từ Nội Bài đi Liên Khương', 'Nhận phòng, dạo quanh hồ Xuân Hương', 'Khám phá chợ đêm Đà Lạt'] },
        { day: 2, title: 'Thung lũng Tình Yêu – Hồ Tuyền Lâm', meals: 'Sáng, Trưa, Tối', activities: ['Tham quan Thung lũng Tình Yêu', 'Đi cáp treo xuống Thiền viện Trúc Lâm', 'Dạo thuyền trên hồ Tuyền Lâm'] },
        { day: 3, title: 'Săn mây Cầu Đất – Vườn hoa', meals: 'Sáng, Trưa, Tối', activities: ['Săn mây bình minh đồi chè Cầu Đất', 'Tham quan vườn hoa thành phố, ga Đà Lạt', 'Thưởng thức lẩu gà lá é'] },
        { day: 4, title: 'Langbiang – Tiễn sân bay', meals: 'Sáng, Trưa', activities: ['Đi xe Jeep lên đỉnh Langbiang', 'Mua đặc sản mứt, atiso', '16:20 Bay về Hà Nội'] }
      ]
    },
    {
      id: 'T05', name: 'Huế – Cố đô – Động Phong Nha', image: img(5), imageFallback: fb(5),
      operator: 'Vietravel', from: 'SGN', to: 'HUI', days: 4, nights: 3,
      airline: 'VN', aircraft: 'A321', departTime: '10:20', returnTime: '17:30', flightMinutes: 85,
      departDates: ['2026-12-16', '2026-12-30', '2027-01-13', '2027-01-27'],
      price: 6290000, oldPrice: null, rating: 4.6, reviews: 154, featured: true, tags: ['Mới'],
      intro: 'Hành trình di sản miền Trung: Đại Nội Huế cổ kính, lăng tẩm triều Nguyễn, ca Huế trên sông Hương và kỳ quan hang động Phong Nha – Kẻ Bàng.',
      services: ['Vé máy bay khứ hồi', 'Khách sạn 4★', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch'],
      highlights: ['Đại Nội Huế – di sản UNESCO', 'Động Phong Nha, động Thiên Đường', 'Nghe ca Huế trên sông Hương'],
      includes: ['Vé máy bay khứ hồi + 20kg hành lý', 'Khách sạn 4 sao', '3 bữa sáng, 6 bữa chính', 'Vé tham quan, thuyền rồng'],
      excludes: ['Chi phí cá nhân', 'Phụ thu phòng đơn 1.300.000 ₫', 'Tiền tip HDV & tài xế'],
      itinerary: [
        { day: 1, title: 'TP. HCM – Huế – Đại Nội', meals: 'Trưa, Tối', activities: ['10:20 Bay từ Tân Sơn Nhất đi Phú Bài', 'Tham quan Đại Nội, Ngọ Môn', 'Tối nghe ca Huế trên sông Hương'] },
        { day: 2, title: 'Huế – Phong Nha', meals: 'Sáng, Trưa, Tối', activities: ['Di chuyển ra Quảng Bình', 'Đi thuyền trên sông Son vào động Phong Nha', 'Nhận phòng, nghỉ ngơi tại Đồng Hới'] },
        { day: 3, title: 'Động Thiên Đường – Biển Nhật Lệ', meals: 'Sáng, Trưa, Tối', activities: ['Khám phá động Thiên Đường', 'Chiều trở về Huế, viếng chùa Thiên Mụ', 'Thưởng thức ẩm thực cung đình'] },
        { day: 4, title: 'Lăng Khải Định – Tiễn sân bay', meals: 'Sáng, Trưa', activities: ['Tham quan lăng Khải Định, lăng Tự Đức', 'Mua mè xửng, nón lá tại chợ Đông Ba', '17:30 Bay về TP. Hồ Chí Minh'] }
      ]
    },
    {
      id: 'T06', name: 'Singapore – Sentosa – Gardens by the Bay', image: img(6), imageFallback: fb(6),
      operator: 'Saigontourist', from: 'SGN', to: 'SIN', days: 4, nights: 3,
      airline: 'SQ', aircraft: 'A350', departTime: '08:40', returnTime: '19:55', flightMinutes: 125,
      departDates: ['2026-12-17', '2026-12-24', '2027-01-07', '2027-01-21'],
      price: 13990000, oldPrice: 15490000, rating: 4.9, reviews: 503, featured: true, tags: ['Cao cấp'],
      intro: 'Khám phá quốc đảo sư tử hiện đại và xanh mát: siêu cây Gardens by the Bay, đảo giải trí Sentosa, Universal Studios và khu Marina Bay lộng lẫy về đêm.',
      services: ['Vé máy bay khứ hồi', 'Khách sạn 4★', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch', 'Visa miễn phí'],
      highlights: ['Gardens by the Bay & Cloud Forest', 'Universal Studios Singapore', 'Marina Bay Sands về đêm'],
      includes: ['Vé máy bay khứ hồi Singapore Airlines + 30kg hành lý', 'Khách sạn 4 sao', '3 bữa sáng, 5 bữa chính', 'Vé Universal Studios, Gardens by the Bay'],
      excludes: ['Chi phí cá nhân', 'Phụ thu phòng đơn 3.500.000 ₫', 'Tiền tip HDV (5 SGD/ngày)'],
      itinerary: [
        { day: 1, title: 'TP. HCM – Singapore – Merlion', meals: 'Trưa, Tối', activities: ['08:40 Bay từ Tân Sơn Nhất đi Changi', 'Tham quan công viên Merlion, nhà hát Esplanade', 'Ngắm show ánh sáng Spectra tại Marina Bay'] },
        { day: 2, title: 'Gardens by the Bay – Chinatown', meals: 'Sáng, Trưa, Tối', activities: ['Khám phá Flower Dome và Cloud Forest', 'Dạo phố người Hoa Chinatown', 'Xem show Garden Rhapsody buổi tối'] },
        { day: 3, title: 'Sentosa – Universal Studios', meals: 'Sáng, Tối', activities: ['Cả ngày vui chơi Universal Studios', 'Dạo bãi biển Siloso', 'Xem show Wings of Time'] },
        { day: 4, title: 'Orchard Road – Tiễn sân bay', meals: 'Sáng, Trưa', activities: ['Mua sắm tại đại lộ Orchard', 'Tham quan Jewel Changi, thác nước trong nhà', '19:55 Bay về TP. Hồ Chí Minh'] }
      ]
    },
    {
      id: 'T07', name: 'Bangkok – Pattaya', image: img(7), imageFallback: fb(7),
      operator: 'TST Tourist', from: 'HAN', to: 'BKK', days: 5, nights: 4,
      airline: 'TG', aircraft: 'A350', departTime: '11:05', returnTime: '18:40', flightMinutes: 115,
      departDates: ['2026-12-14', '2026-12-21', '2027-01-04', '2027-01-18'],
      price: 9490000, oldPrice: 10490000, rating: 4.5, reviews: 391, featured: true, tags: ['Bán chạy'],
      intro: 'Hành trình Thái Lan kinh điển: thủ đô Bangkok sôi động với chùa vàng, chợ nổi và trung tâm mua sắm; thành phố biển Pattaya với đảo Coral và show diễn đặc sắc.',
      services: ['Vé máy bay khứ hồi', 'Khách sạn 4★', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch'],
      highlights: ['Cung điện Hoàng gia & chùa Phật Ngọc', 'Đảo Coral bằng cano', 'Chợ nổi Damnoen Saduak'],
      includes: ['Vé máy bay khứ hồi Thai Airways + 30kg hành lý', 'Khách sạn 4 sao', '4 bữa sáng, 7 bữa chính', 'Vé tham quan, cano ra đảo'],
      excludes: ['Chi phí cá nhân', 'Phụ thu phòng đơn 2.500.000 ₫', 'Tiền tip HDV (300 THB/khách)'],
      itinerary: [
        { day: 1, title: 'Hà Nội – Bangkok – Pattaya', meals: 'Tối', activities: ['11:05 Bay từ Nội Bài đi Suvarnabhumi', 'Di chuyển về Pattaya', 'Tối xem show Alcazar'] },
        { day: 2, title: 'Đảo Coral – Phố đi bộ', meals: 'Sáng, Trưa, Tối', activities: ['Đi cano ra đảo Coral, tắm biển', 'Tham quan vườn Nong Nooch', 'Dạo phố đi bộ Walking Street'] },
        { day: 3, title: 'Pattaya – Bangkok – Baiyoke Sky', meals: 'Sáng, Trưa, Tối', activities: ['Viếng núi Phật Vàng Khao Chi Chan', 'Trở về Bangkok', 'Ăn tối buffet tại tòa nhà Baiyoke Sky'] },
        { day: 4, title: 'Cung điện Hoàng gia – Chợ nổi', meals: 'Sáng, Trưa, Tối', activities: ['Tham quan Cung điện Hoàng gia, chùa Phật Ngọc', 'Đi thuyền chợ nổi Damnoen Saduak', 'Du thuyền ăn tối trên sông Chao Phraya'] },
        { day: 5, title: 'Mua sắm – Tiễn sân bay', meals: 'Sáng, Trưa', activities: ['Mua sắm tại Siam Paragon, MBK', 'Tham quan chùa Bình Minh Wat Arun', '18:40 Bay về Hà Nội'] }
      ]
    },
    {
      id: 'T08', name: 'Hàn Quốc – Seoul – Nami – Everland', image: img(8), imageFallback: fb(8),
      operator: 'Hanoitourist', from: 'HAN', to: 'ICN', days: 5, nights: 4,
      airline: 'KE', aircraft: 'B777', departTime: '23:30', returnTime: '10:15', flightMinutes: 270,
      departDates: ['2026-12-19', '2026-12-26', '2027-01-09', '2027-01-23'],
      price: 16990000, oldPrice: 18490000, rating: 4.8, reviews: 467, featured: true, tags: ['Bán chạy'],
      intro: 'Trải nghiệm xứ sở kim chi mùa đông: đảo Nami lãng mạn, công viên Everland, cung điện Gyeongbokgung với trang phục Hanbok và thiên đường mua sắm Myeongdong.',
      services: ['Vé máy bay khứ hồi', 'Khách sạn 4★', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch', 'Hỗ trợ visa'],
      highlights: ['Đảo Nami – phim trường Bản tình ca mùa đông', 'Công viên Everland', 'Mặc Hanbok tại cung Gyeongbokgung'],
      includes: ['Vé máy bay khứ hồi Korean Air + 23kg hành lý', 'Khách sạn 4 sao', '4 bữa sáng, 7 bữa chính', 'Vé Everland, phà đảo Nami'],
      excludes: ['Lệ phí visa 1.200.000 ₫', 'Phụ thu phòng đơn 4.000.000 ₫', 'Tiền tip HDV (10 USD/ngày)'],
      itinerary: [
        { day: 1, title: 'Hà Nội – Seoul (bay đêm)', meals: 'Tối', activities: ['Tập trung tại Nội Bài, làm thủ tục', '23:30 Bay đêm đi Incheon', 'Nghỉ đêm trên máy bay'] },
        { day: 2, title: 'Seoul – Đảo Nami', meals: 'Sáng, Trưa, Tối', activities: ['04:00 Đến Incheon, ăn sáng', 'Đi phà ra đảo Nami, dạo hàng cây ngân hạnh', 'Tối thưởng thức gà hầm sâm'] },
        { day: 3, title: 'Everland – Gangnam', meals: 'Sáng, Trưa, Tối', activities: ['Cả ngày vui chơi công viên Everland', 'Dạo khu phố Gangnam', 'Mua sắm mỹ phẩm'] },
        { day: 4, title: 'Gyeongbokgung – Myeongdong', meals: 'Sáng, Trưa, Tối', activities: ['Mặc Hanbok tham quan cung Gyeongbokgung', 'Lên tháp Namsan Seoul', 'Mua sắm tự do ở Myeongdong'] },
        { day: 5, title: 'Seoul – Hà Nội', meals: 'Sáng', activities: ['Ghé cửa hàng sâm, tinh dầu thông đỏ', 'Ra sân bay Incheon', '10:15 Bay về Hà Nội'] }
      ]
    },
    {
      id: 'T09', name: 'Nhật Bản – Tokyo – Phú Sĩ mùa hoa', image: img(9), imageFallback: fb(9),
      operator: 'Vietravel', from: 'SGN', to: 'NRT', days: 6, nights: 5,
      airline: 'JL', aircraft: 'B787', departTime: '00:15', returnTime: '16:30', flightMinutes: 365,
      departDates: ['2027-01-06', '2027-01-20', '2027-03-24', '2027-04-01'],
      price: 32900000, oldPrice: 35900000, rating: 4.9, reviews: 241, featured: false, tags: ['Cao cấp'],
      intro: 'Hành trình Nhật Bản cao cấp: thủ đô Tokyo hiện đại, núi Phú Sĩ hùng vĩ, làng cổ Oshino Hakkai và trải nghiệm tắm suối nước nóng onsen truyền thống.',
      services: ['Vé máy bay khứ hồi', 'Khách sạn 4★', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch', 'Hỗ trợ visa'],
      highlights: ['Núi Phú Sĩ & hồ Kawaguchi', 'Tắm onsen truyền thống', 'Chùa Asakusa Kannon, tháp Tokyo Skytree'],
      includes: ['Vé máy bay khứ hồi Japan Airlines + 2 kiện 23kg', 'Khách sạn 4 sao + 1 đêm ryokan', '5 bữa sáng, 9 bữa chính', 'Vé tham quan theo chương trình'],
      excludes: ['Lệ phí visa 1.500.000 ₫', 'Phụ thu phòng đơn 7.500.000 ₫', 'Tiền tip HDV (1.500 JPY/ngày)'],
      itinerary: [
        { day: 1, title: 'TP. HCM – Tokyo', meals: 'Trưa, Tối', activities: ['00:15 Bay đêm từ Tân Sơn Nhất đi Narita', 'Đến Tokyo, tham quan chùa Asakusa Kannon', 'Ngắm Tokyo Skytree'] },
        { day: 2, title: 'Tokyo – Núi Phú Sĩ', meals: 'Sáng, Trưa, Tối', activities: ['Lên trạm 5 núi Phú Sĩ (tùy thời tiết)', 'Tham quan làng cổ Oshino Hakkai', 'Nghỉ đêm ryokan, tắm onsen'] },
        { day: 3, title: 'Hồ Kawaguchi – Hakone', meals: 'Sáng, Trưa, Tối', activities: ['Dạo hồ Kawaguchi ngắm Phú Sĩ', 'Đi du thuyền hồ Ashi', 'Cáp treo Owakudani, ăn trứng đen'] },
        { day: 4, title: 'Tokyo – Odaiba', meals: 'Sáng, Trưa, Tối', activities: ['Tham quan Hoàng cung Tokyo', 'Khám phá đảo nhân tạo Odaiba', 'Bảo tàng nghệ thuật số teamLab'] },
        { day: 5, title: 'Shibuya – Ginza', meals: 'Sáng, Trưa', activities: ['Ngã tư Shibuya, tượng chó Hachiko', 'Đền Meiji Jingu', 'Tự do mua sắm tại Ginza'] },
        { day: 6, title: 'Tokyo – TP. HCM', meals: 'Sáng', activities: ['Mua sắm tại khu outlet', 'Ra sân bay Narita', '16:30 Bay về TP. Hồ Chí Minh'] }
      ]
    },
    {
      id: 'T10', name: 'Hạ Long – Ninh Bình – Sapa', image: img(10), imageFallback: fb(10),
      operator: 'Ben Thanh Tourist', from: 'SGN', to: 'HAN', days: 5, nights: 4,
      airline: 'VN', aircraft: 'B787', departTime: '06:00', returnTime: '20:00', flightMinutes: 130,
      departDates: ['2026-12-20', '2027-01-03', '2027-01-17', '2027-01-31'],
      price: 8790000, oldPrice: 9490000, rating: 4.7, reviews: 332, featured: false, tags: ['Bán chạy'],
      intro: 'Trọn vẹn vẻ đẹp miền Bắc trong một hành trình: du thuyền vịnh Hạ Long, Tràng An – Ninh Bình non nước hữu tình và Sapa mù sương với đỉnh Fansipan.',
      services: ['Vé máy bay khứ hồi', 'Khách sạn 4★', 'Du thuyền Hạ Long', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên'],
      highlights: ['Du thuyền vịnh Hạ Long', 'Đi thuyền Tràng An', 'Cáp treo Fansipan'],
      includes: ['Vé máy bay khứ hồi + 23kg hành lý', 'Khách sạn 4 sao', '4 bữa sáng, 8 bữa chính', 'Du thuyền, vé cáp treo Fansipan'],
      excludes: ['Chi phí cá nhân', 'Phụ thu phòng đơn 2.000.000 ₫', 'Tiền tip HDV & tài xế'],
      itinerary: [
        { day: 1, title: 'TP. HCM – Hà Nội – Hạ Long', meals: 'Trưa, Tối', activities: ['06:00 Bay từ Tân Sơn Nhất đi Nội Bài', 'Di chuyển về Hạ Long', 'Ngắm hoàng hôn trên vịnh'] },
        { day: 2, title: 'Vịnh Hạ Long – Ninh Bình', meals: 'Sáng, Trưa, Tối', activities: ['Du thuyền thăm hang Sửng Sốt, đảo Ti Tốp', 'Chèo kayak tại hang Luồn', 'Di chuyển về Ninh Bình'] },
        { day: 3, title: 'Tràng An – Hang Múa', meals: 'Sáng, Trưa, Tối', activities: ['Đi thuyền khám phá Tràng An', 'Leo Hang Múa ngắm Tam Cốc', 'Di chuyển lên Sapa'] },
        { day: 4, title: 'Fansipan – Bản Cát Cát', meals: 'Sáng, Trưa, Tối', activities: ['Cáp treo chinh phục đỉnh Fansipan', 'Tham quan bản Cát Cát', 'Dạo chợ đêm Sapa'] },
        { day: 5, title: 'Sapa – Hà Nội – TP. HCM', meals: 'Sáng, Trưa', activities: ['Về Hà Nội, tham quan Hồ Gươm', 'Dạo phố cổ, thưởng thức phở', '20:00 Bay về TP. Hồ Chí Minh'] }
      ]
    },
    {
      id: 'T11', name: 'Cần Thơ – Chợ nổi Cái Răng – Châu Đốc', image: img(11), imageFallback: fb(11),
      operator: 'Fiditour', from: 'HAN', to: 'VCA', days: 3, nights: 2,
      airline: 'VU', aircraft: 'A321', departTime: '15:30', returnTime: '12:40', flightMinutes: 125,
      departDates: ['2026-12-11', '2026-12-26', '2027-01-09', '2027-01-23'],
      price: 4190000, oldPrice: null, rating: 4.5, reviews: 96, featured: false, tags: ['Giá tốt'],
      intro: 'Về miền Tây sông nước: chợ nổi Cái Răng tấp nập lúc bình minh, miệt vườn trái cây trĩu quả và rừng tràm Trà Sư xanh mướt mùa nước nổi.',
      services: ['Vé máy bay khứ hồi', 'Khách sạn 4★', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch'],
      highlights: ['Chợ nổi Cái Răng lúc bình minh', 'Rừng tràm Trà Sư', 'Miếu Bà Chúa Xứ núi Sam'],
      includes: ['Vé máy bay khứ hồi + 20kg hành lý', 'Khách sạn 4 sao', '2 bữa sáng, 4 bữa chính', 'Thuyền tham quan, vé xuồng rừng tràm'],
      excludes: ['Chi phí cá nhân', 'Phụ thu phòng đơn 800.000 ₫', 'Tiền tip HDV & tài xế'],
      itinerary: [
        { day: 1, title: 'Hà Nội – Cần Thơ – Bến Ninh Kiều', meals: 'Tối', activities: ['15:30 Bay từ Nội Bài đi Cần Thơ', 'Dạo bến Ninh Kiều, cầu đi bộ', 'Du thuyền đờn ca tài tử trên sông Hậu'] },
        { day: 2, title: 'Chợ nổi Cái Răng – Châu Đốc', meals: 'Sáng, Trưa, Tối', activities: ['Đi thuyền chợ nổi Cái Răng lúc 5:30', 'Tham quan lò hủ tiếu, vườn trái cây', 'Di chuyển về Châu Đốc, viếng Miếu Bà Chúa Xứ'] },
        { day: 3, title: 'Rừng tràm Trà Sư – Tiễn sân bay', meals: 'Sáng, Trưa', activities: ['Đi xuồng xuyên rừng tràm Trà Sư', 'Về lại Cần Thơ', '12:40 Bay về Hà Nội'] }
      ]
    },
    {
      id: 'T12', name: 'Đài Loan – Đài Bắc – Cao Hùng', image: img(12), imageFallback: fb(12),
      operator: 'TST Tourist', from: 'HAN', to: 'TPE', days: 5, nights: 4,
      airline: 'VN', aircraft: 'A350', departTime: '19:40', returnTime: '13:20', flightMinutes: 170,
      departDates: ['2026-12-23', '2027-01-06', '2027-01-20', '2027-02-03'],
      price: 12490000, oldPrice: 13990000, rating: 4.6, reviews: 178, featured: false, tags: ['Mới'],
      intro: 'Khám phá Đài Loan từ Bắc xuống Nam: tháp Taipei 101, làng cổ Thập Phần thả đèn trời, hồ Nhật Nguyệt thơ mộng và thành phố cảng Cao Hùng.',
      services: ['Vé máy bay khứ hồi', 'Khách sạn 4★', 'Ăn theo chương trình', 'Xe đưa đón', 'Hướng dẫn viên', 'Bảo hiểm du lịch', 'Hỗ trợ visa'],
      highlights: ['Tháp Taipei 101', 'Thả đèn trời ở Thập Phần', 'Du thuyền hồ Nhật Nguyệt'],
      includes: ['Vé máy bay khứ hồi + 23kg hành lý', 'Khách sạn 4 sao', '4 bữa sáng, 7 bữa chính', 'Vé tham quan, tàu cao tốc'],
      excludes: ['Lệ phí visa 1.300.000 ₫', 'Phụ thu phòng đơn 3.200.000 ₫', 'Tiền tip HDV (10 USD/ngày)'],
      itinerary: [
        { day: 1, title: 'Hà Nội – Đài Bắc', meals: 'Tối', activities: ['19:40 Bay từ Nội Bài đi Đào Viên', 'Nhận phòng khách sạn', 'Dạo chợ đêm Sĩ Lâm'] },
        { day: 2, title: 'Đài Bắc – Thập Phần – Cửu Phần', meals: 'Sáng, Trưa, Tối', activities: ['Thả đèn trời tại làng cổ Thập Phần', 'Dạo phố cổ Cửu Phần', 'Lên đài quan sát Taipei 101'] },
        { day: 3, title: 'Hồ Nhật Nguyệt', meals: 'Sáng, Trưa, Tối', activities: ['Đi tàu cao tốc xuống miền Trung', 'Du thuyền hồ Nhật Nguyệt', 'Viếng chùa Văn Võ'] },
        { day: 4, title: 'Cao Hùng – Phật Quang Sơn', meals: 'Sáng, Trưa, Tối', activities: ['Tham quan Phật Quang Sơn', 'Hồ Liên Trì, tháp Long Hổ', 'Chợ đêm Lục Hợp'] },
        { day: 5, title: 'Cao Hùng – Hà Nội', meals: 'Sáng', activities: ['Tự do mua sắm', 'Ra sân bay', '13:20 Bay về Hà Nội'] }
      ]
    }
  ];

  /* =========================================================
     Hàm tra cứu
     ========================================================= */
  function findBy(list, key, val) {
    for (var i = 0; i < list.length; i++) if (list[i][key] === val) return list[i];
    return null;
  }
  function getAirport(code) { return findBy(airports, 'code', String(code || '').toUpperCase()); }
  function getAirline(code) { return findBy(airlines, 'code', String(code || '').toUpperCase()); }
  function getAircraft(code) { return findBy(aircraft, 'code', code); }
  function getTourById(id) { return findBy(tours, 'id', String(id || '').toUpperCase()); }
  function getFeaturedTours() { return tours.filter(function (t) { return t.featured; }).slice(0, 8); }

  // Sân bay quốc tế ngoài Việt Nam?
  function isForeign(code) { var a = getAirport(code); return !!a && a.country !== 'Việt Nam'; }
  function isIntlRoute(from, to) { return isForeign(from) || isForeign(to); }

  // Thời gian bay thẳng giữa 2 sân bay (tra 2 chiều, mặc định 120)
  function getRouteMinutes(a, b) {
    return routeMinutes[a + '-' + b] || routeMinutes[b + '-' + a] || 120;
  }

  // Nhà ga (dữ liệu minh hoạ)
  function getTerminal(code, intl) {
    if (code === 'HAN' || code === 'SGN') return intl ? 'Nhà ga T2 (quốc tế)' : 'Nhà ga T1 (quốc nội)';
    if (code === 'DAD') return intl ? 'Nhà ga T2 (quốc tế)' : 'Nhà ga T1';
    if (code === 'SIN') return 'Nhà ga T3';
    if (code === 'ICN') return 'Nhà ga T2';
    return 'Nhà ga T1';
  }

  /* ---------- PRNG có seed ---------- */
  // Hàm băm chuỗi djb2 → số nguyên 32-bit
  function hash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return h >>> 0;
  }
  // mulberry32: trả về hàm sinh số ngẫu nhiên [0,1) cố định theo seed
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function randInt(rnd, min, max) { return min + Math.floor(rnd() * (max - min + 1)); }
  function pick(rnd, arr) { return arr[Math.floor(rnd() * arr.length)]; }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function minToTime(m) { m = ((m % 1440) + 1440) % 1440; return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60); }
  function timeToMin(t) { var p = String(t).split(':'); return (+p[0]) * 60 + (+p[1]); }
  function round10k(n) { return Math.round(n / 10000) * 10000; }
  function isValidDate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T00:00:00').getTime()); }

  // Hãng hợp lệ cho tuyến: nội địa bỏ hãng intlOnly; quốc tế bỏ hãng chỉ bay nội địa,
  // hãng intlOnly chỉ bay tuyến có sân bay gốc (hub) của hãng
  function airlinesForRoute(from, to) {
    var intl = isIntlRoute(from, to);
    return airlines.filter(function (al) {
      if (!intl) return !al.intlOnly;
      if (!al.intl) return false;
      if (al.intlOnly) return al.hub === from || al.hub === to;
      return true;
    });
  }

  // Dịch vụ theo hãng
  function servicesFor(code, acType) {
    if (code === 'VJ' || code === 'VU') return ['carryon'];
    if (code === 'QH') return ['baggage', 'meal'];
    var s = ['baggage', 'meal', 'entertainment'];
    if (acType === 'wide') s.push('wifi');
    return s;
  }

  // Chọn sân bay quá cảnh hợp lý (tổng 2 chặng ngắn nhất)
  function chooseVia(rnd, from, to) {
    var cands = ['SGN', 'HAN', 'DAD'].filter(function (c) { return c !== from && c !== to; });
    cands.sort(function (a, b) {
      return (getRouteMinutes(from, a) + getRouteMinutes(a, to)) - (getRouteMinutes(from, b) + getRouteMinutes(b, to));
    });
    return rnd() < 0.75 ? cands[0] : cands[1] || cands[0];
  }

  /* ---------- Sinh chuyến bay cho 1 tuyến + 1 ngày ---------- */
  var cache = {};
  function getFlights(from, to, date) {
    from = String(from || '').toUpperCase(); to = String(to || '').toUpperCase();
    if (!getAirport(from) || !getAirport(to) || from === to || !isValidDate(date)) return [];
    var cacheKey = from + to + date;
    if (cache[cacheKey]) return cache[cacheKey].map(cloneFlight);

    var rnd = mulberry32(hash(from + to + date));
    var intl = isIntlRoute(from, to);
    var valid = airlinesForRoute(from, to);
    if (!valid.length) return [];
    var count = randInt(rnd, 8, 12);
    var direct = getRouteMinutes(from, to);
    var list = [];
    var usedNo = {};

    // Xáo trộn danh sách hãng để mỗi hãng hợp lệ xuất hiện ít nhất 1 lần
    var order = valid.slice();
    for (var s = order.length - 1; s > 0; s--) { // Fisher–Yates
      var j = Math.floor(rnd() * (s + 1)); var tmp = order[s]; order[s] = order[j]; order[j] = tmp;
    }

    // Hãng lớn khai thác nhiều chuyến hơn (VN ×3, VJ ×2)
    var weighted = [];
    valid.forEach(function (a) { var w = a.code === 'VN' ? 3 : a.code === 'VJ' ? 2 : 1; for (var k = 0; k < w; k++) weighted.push(a); });

    for (var i = 0; i < count; i++) {
      var al = i < order.length ? order[i] : pick(rnd, weighted);

      // Giờ cất cánh: 4 chuyến đầu phủ đủ 4 khung giờ; còn lại rải 05:00–22:30
      var dep;
      if (i === 0) dep = randInt(rnd, 60, 71) * 5;        // 05:00–05:55
      else if (i === 1) dep = randInt(rnd, 72, 143) * 5;  // 06:00–11:55
      else if (i === 2) dep = randInt(rnd, 144, 215) * 5; // 12:00–17:55
      else if (i === 3) dep = randInt(rnd, 216, 270) * 5; // 18:00–22:30
      else dep = randInt(rnd, 60, 270) * 5;

      // Điểm dừng (~30%)
      var stops = rnd() < 0.3 ? 1 : 0;
      var via = null, layover = 0, duration = direct;
      if (stops) {
        via = chooseVia(rnd, from, to);
        layover = randInt(rnd, 12, 36) * 5; // 60–180 phút
        duration = getRouteMinutes(from, via) + getRouteMinutes(via, to) + layover;
      }

      // Máy bay: tuyến quốc tế dài ưu tiên thân rộng
      var fleet = fleetByAirline[al.code];
      if (intl && direct > 240) {
        var wide = fleet.filter(function (c) { return getAircraft(c).type === 'wide'; });
        if (wide.length) fleet = wide;
      }
      var ac = pick(rnd, fleet);

      // Giá
      var base = intl ? direct * 14000 : 600000 + direct * 9000;
      var factor = priceFactor[al.code] || 1.2;
      base = base * factor * (0.85 + rnd() * 0.3);
      if (stops) base *= 0.88;
      base = round10k(base);
      var hasBusiness = !(al.code === 'VJ' || al.code === 'VU');
      var prices = {
        economy: { saver: base, standard: round10k(base * 1.3), flex: round10k(base * 1.7) },
        business: hasBusiness ? { standard: round10k(base * 3.2), flex: round10k(base * 4) } : null
      };

      // Số hiệu chuyến (không trùng trong cùng ngày)
      var no;
      do { no = al.code + randInt(rnd, rnd() < 0.5 ? 100 : 1000, rnd() < 0.5 ? 999 : 1999); } while (usedNo[no]);
      usedNo[no] = true;

      var arr = dep + duration;
      list.push({
        id: no + '-' + from + '-' + to + '-' + date.replace(/-/g, ''),
        airline: al.code,
        flightNo: no,
        from: from, to: to, date: date,
        departTime: minToTime(dep),
        arriveTime: minToTime(arr),
        arriveDayOffset: arr >= 1440 ? 1 : 0,
        durationMin: duration,
        stops: stops, via: via, layoverMin: layover,
        leg1Min: stops ? getRouteMinutes(from, via) : duration,
        leg2Min: stops ? getRouteMinutes(via, to) : 0,
        aircraft: ac,
        seatsLeft: randInt(rnd, 2, 40),
        prices: prices,
        services: servicesFor(al.code, getAircraft(ac).type),
        intl: intl
      });
    }
    list.sort(function (a, b) { return timeToMin(a.departTime) - timeToMin(b.departTime); });
    cache[cacheKey] = list;
    return list.map(cloneFlight);
  }
  function cloneFlight(f) { return JSON.parse(JSON.stringify(f)); }

  // Tìm chuyến theo id: tách id → from, to, ngày → sinh lại danh sách
  function getFlightById(id) {
    var p = String(id || '').split('-');
    if (p.length !== 4 || !/^\d{8}$/.test(p[3])) return null;
    var date = p[3].slice(0, 4) + '-' + p[3].slice(4, 6) + '-' + p[3].slice(6, 8);
    var list = getFlights(p[1], p[2], date);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  // Giá thấp nhất của 1 chuyến theo hạng
  function lowestPrice(f, cabin) {
    var p = f.prices[cabin || 'economy'];
    if (!p) return null;
    return Math.min.apply(null, Object.keys(p).map(function (k) { return p[k]; }));
  }

  // Số chỗ còn lại của tour theo ngày (cố định theo seed)
  function getTourSeats(tourId, date) {
    var rnd = mulberry32(hash(tourId + date));
    return randInt(rnd, 3, 20);
  }

  VNA.data = {
    airports: airports, airlines: airlines, aircraft: aircraft,
    routeMinutes: routeMinutes, fareClasses: fareClasses, tours: tours, paxRates: paxRates,
    getAirport: getAirport, getAirline: getAirline, getAircraft: getAircraft,
    getFlights: getFlights, getFlightById: getFlightById,
    getTourById: getTourById, getFeaturedTours: getFeaturedTours,
    getRouteMinutes: getRouteMinutes, getTerminal: getTerminal,
    isIntlRoute: isIntlRoute, isForeign: isForeign,
    lowestPrice: lowestPrice, getTourSeats: getTourSeats,
    timeToMin: timeToMin, minToTime: minToTime
  };
})();
