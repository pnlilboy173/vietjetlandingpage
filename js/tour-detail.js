/* =========================================================
   tour-detail.js — Chi tiết tour: gallery, thanh tab cuộn,
   tổng quan, thẻ chuyến bay đi/về (theo ngày khởi hành),
   lịch trình timeline accordion, bao gồm/không bao gồm,
   lưu ý, khung đặt tour sticky (bottom-sheet trên mobile),
   thêm vào giỏ, tour liên quan.
   Xem docs/08-chi-tiet-tour.md.
   ========================================================= */
(function () {
  'use strict';
  var D = VNA.data, U = VNA.utils;
  var root = document.getElementById('tour-root');
  var t = D.getTourById(U.getParams().id);

  if (!t) {
    root.innerHTML = '<div class="detail-empty">' + U.emptyState({
      icon: 'pin', title: 'Không tìm thấy tour', text: 'Tour không tồn tại hoặc đã ngừng mở bán.',
      actions: '<a class="btn btn-primary" href="tours.html">Xem tất cả tour</a>'
    }) + '</div>';
    return;
  }
  document.title = t.name + ' | Vietnam Airlines';

  var today = U.todayISO();
  var dates = t.departDates.filter(function (d) { return d >= today; });
  var state = { date: dates[0] || '', pax: { adults: 2, children: 0 } };
  var al = D.getAirline(t.airline), ac = D.getAircraft(t.aircraft);
  var fromA = D.getAirport(t.from), toA = D.getAirport(t.to);
  var intl = D.isIntlRoute(t.from, t.to);
  var off = U.discountPct(t);
  var childPrice = Math.round(t.price * D.paxRates.child);

  function total() { return state.pax.adults * t.price + state.pax.children * childPrice; }
  var nn = t.id.slice(1);
  function pic(n) { return 'https://picsum.photos/seed/vna-t' + nn + '-' + n + '/600/400'; }

  /* ---------- Thẻ chuyến bay đi / về ---------- */
  function flightCardHTML(kind) {
    var isOut = kind === 'out';
    var date = state.date ? (isOut ? state.date : U.addDays(state.date, t.days - 1)) : '';
    var dep = isOut ? t.departTime : t.returnTime;
    var arrMin = D.timeToMin(dep) + t.flightMinutes;
    var a = isOut ? fromA : toA, b = isOut ? toA : fromA;
    return '<div class="card tflight">' +
      '<span class="eyebrow">' + (isOut ? 'Chuyến đi' : 'Chuyến về') + (date ? ' · ' + U.formatDate(date) : '') + '</span>' +
      '<div class="tflight__airline">' + U.airlineLogo(t.airline, '', true) + '</div>' +
      '<div class="tflight__route">' +
        '<div><strong>' + dep + '</strong><span>' + U.escapeHtml(a.city) + ' (' + a.code + ')</span></div>' +
        '<div class="flight-line"><span class="flight-line__dur">' + U.formatDuration(t.flightMinutes) + '</span><span class="flight-line__bar"></span><span class="flight-line__stops text-success">Bay thẳng</span></div>' +
        '<div class="ft--end"><strong>' + D.minToTime(arrMin) + (arrMin >= 1440 ? '<sup>+1</sup>' : '') + '</strong><span>' + U.escapeHtml(b.city) + ' (' + b.code + ')</span></div>' +
      '</div>' +
      '<p class="text-small text-muted">' + U.escapeHtml(a.name) + ' → ' + U.escapeHtml(b.name) + '</p>' +
      '<p class="tflight__meta">' + U.icon('plane', 'icon-sm') + ac.name + ' (' + ac.maker + ') · Bay thẳng · ' + U.icon('bag', 'icon-sm') + (intl ? '23–30kg' : '20kg') + ' hành lý</p>' +
    '</div>';
  }

  /* ---------- Khung đặt tour ---------- */
  function bookingHTML() {
    var opts = dates.map(function (d) {
      return '<option value="' + d + '">' + U.formatDate(d) + ' · còn ' + D.getTourSeats(t.id, d) + ' chỗ</option>';
    }).join('');
    return '<div class="booking__head"><span class="price-from">Giá từ</span>' +
        (t.oldPrice ? '<span class="price-old">' + U.formatPrice(t.oldPrice) + '</span> <span class="chip chip--danger">-' + off + '%</span>' : '') +
        '<div><span class="price">' + U.formatPrice(t.price) + '</span> <span class="price-unit">/khách</span></div></div>' +
      (dates.length
        ? '<div class="field"><label class="field__label" for="depart-date">Ngày khởi hành</label><select class="select" id="depart-date">' + opts + '</select></div>' +
          '<div class="booking__pax" id="booking-pax"></div>' +
          '<dl class="summary__lines"><div><dt>Người lớn × <span data-n="adults"></span></dt><dd data-sum="adults"></dd></div>' +
          '<div><dt>Trẻ em × <span data-n="children"></span></dt><dd data-sum="children"></dd></div></dl>' +
          '<div class="summary__total"><span>Tổng</span><strong class="price" data-total></strong></div>' +
          '<button type="button" class="btn btn-primary btn-block btn-lg" data-add>' + U.icon('cart') + 'Thêm vào giỏ hàng</button>' +
          '<button type="button" class="btn btn-outline btn-block" data-buy>Đặt ngay</button>'
        : '<p class="text-muted">Tour hiện chưa có lịch khởi hành mới. Vui lòng quay lại sau.</p>') +
      '<p class="text-small text-muted booking__note">' + U.icon('shield', 'icon-sm') + 'Giá đã gồm thuế, phí. Trẻ em 2–11 tuổi tính 75% giá.</p>';
  }

  /* ---------- Dựng trang ---------- */
  var related = D.tours.filter(function (x) { return x.id !== t.id; })
    .sort(function (a, b) { return (D.isIntlRoute(a.from, a.to) === intl ? 0 : 1) - (D.isIntlRoute(b.from, b.to) === intl ? 0 : 1); })
    .slice(0, 4);

  root.innerHTML =
    '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Trang chủ</a><span>/</span><a href="tours.html">Tour du lịch</a><span>/</span><span aria-current="page">' + U.escapeHtml(t.name) + '</span></nav>' +
    '<header class="tour-head">' +
      '<div><h1>' + U.escapeHtml(t.name) + '</h1>' +
        '<p class="tour-head__meta">' + U.icon('building', 'icon-sm') + U.escapeHtml(t.operator) + ' · ' + U.icon('clock', 'icon-sm') + t.days + ' ngày ' + t.nights + ' đêm · ' + U.icon('pin', 'icon-sm') + U.escapeHtml(fromA.city) + ' → ' + U.escapeHtml(toA.city) + '</p></div>' +
      '<div class="tour-head__rating"><span class="rating">' + U.icon('star', 'icon-sm') + t.rating + ' <small>(' + t.reviews + ' đánh giá)</small></span>' +
        (t.tags[0] ? '<span class="chip chip--solid">' + U.escapeHtml(t.tags[0]) + '</span>' : '') + '</div>' +
    '</header>' +
    '<div class="gallery">' +
      '<img class="gallery__main" src="' + t.image + '" data-fallback="' + t.imageFallback + '" onerror="VNA.utils.imgFallback(this)" alt="' + U.escapeHtml(t.name) + '" width="600" height="400">' +
      '<img src="' + pic(2) + '" alt="' + U.escapeHtml(t.name) + ' – ảnh 2" width="600" height="400" loading="lazy">' +
      '<img src="' + pic(3) + '" alt="' + U.escapeHtml(t.name) + ' – ảnh 3" width="600" height="400" loading="lazy">' +
    '</div>' +
    '<nav class="tour-tabs" aria-label="Mục lục tour"><div class="tour-tabs__inner">' +
      '<a href="#tong-quan" class="is-active">Tổng quan</a><a href="#chuyen-bay">Chuyến bay</a><a href="#lich-trinh">Lịch trình</a><a href="#bao-gom">Bao gồm</a><a href="#luu-y">Lưu ý</a>' +
    '</div></nav>' +
    '<div class="detail-grid">' +
      '<div class="detail-main">' +
        '<section class="detail-section" id="tong-quan"><h2 class="detail-section__title">Tổng quan</h2>' +
          '<p>' + U.escapeHtml(t.intro) + '</p>' +
          '<h3>Điểm nổi bật</h3><ul class="check-list check-list--accent">' + t.highlights.map(function (h) { return '<li>' + U.icon('check', 'icon-sm') + U.escapeHtml(h) + '</li>'; }).join('') + '</ul>' +
          '<h3>Dịch vụ trong tour</h3><ul class="service-grid">' + t.services.map(function (s) { return '<li>' + U.icon(U.serviceIcon(s)) + '<span>' + U.escapeHtml(s) + '</span></li>'; }).join('') + '</ul>' +
        '</section>' +
        '<section class="detail-section" id="chuyen-bay"><h2 class="detail-section__title">Thông tin chuyến bay</h2>' +
          '<div class="tflights" id="tflights"></div></section>' +
        '<section class="detail-section" id="lich-trinh"><div class="detail-section__row"><h2 class="detail-section__title">Lịch trình chuyến đi</h2>' +
          '<button type="button" class="link-btn" id="toggle-all">Mở tất cả</button></div>' +
          '<ol class="timeline">' + t.itinerary.map(function (d, i) {
            return '<li class="timeline__item"><span class="timeline__dot" aria-hidden="true">' + d.day + '</span>' +
              '<details' + (i === 0 ? ' open' : '') + '><summary><span class="timeline__title"><small>NGÀY ' + d.day + '</small>' + U.escapeHtml(d.title) + '</span>' +
              '<span class="timeline__meals">' + U.icon('meal', 'icon-sm') + U.escapeHtml(d.meals) + '</span></summary>' +
              '<ul class="timeline__acts">' + d.activities.map(function (a) { return '<li>' + U.escapeHtml(a) + '</li>'; }).join('') + '</ul></details></li>';
          }).join('') + '</ol></section>' +
        '<section class="detail-section" id="bao-gom"><h2 class="detail-section__title">Giá bao gồm / Không bao gồm</h2><div class="incl">' +
          '<div class="card incl__col"><h3>Bao gồm</h3><ul class="check-list">' + t.includes.map(function (x) { return '<li>' + U.icon('check', 'icon-sm') + U.escapeHtml(x) + '</li>'; }).join('') + '</ul></div>' +
          '<div class="card incl__col"><h3>Không bao gồm</h3><ul class="check-list check-list--no">' + t.excludes.map(function (x) { return '<li>' + U.icon('x', 'icon-sm') + U.escapeHtml(x) + '</li>'; }).join('') + '</ul></div>' +
        '</div></section>' +
        '<section class="detail-section" id="luu-y"><h2 class="detail-section__title">Lưu ý</h2><div class="accordion">' +
          '<details open><summary>Giấy tờ cần mang</summary><div class="accordion__body"><ul>' +
            (intl ? '<li>Hộ chiếu còn hạn tối thiểu 6 tháng tính đến ngày về.</li><li>Thị thực (nếu điểm đến yêu cầu) – công ty hỗ trợ hồ sơ.</li>' : '<li>CCCD hoặc hộ chiếu còn hạn.</li>') +
            '<li>Trẻ em dưới 14 tuổi mang giấy khai sinh (bản chính hoặc sao y).</li></ul></div></details>' +
          '<details><summary>Chính sách huỷ tour</summary><div class="accordion__body"><ul><li>Huỷ trước 15 ngày: chịu phí 30% giá tour.</li><li>Huỷ trước 7 ngày: chịu phí 50% giá tour.</li><li>Huỷ dưới 3 ngày: chịu phí 100% giá tour.</li></ul></div></details>' +
          '<details><summary>Trẻ em & em bé</summary><div class="accordion__body"><ul><li>Trẻ em 2–11 tuổi: 75% giá tour, ngủ chung giường với bố mẹ.</li><li>Em bé dưới 2 tuổi: liên hệ để được báo giá (vé máy bay 10%).</li><li>Mỗi 2 người lớn chỉ kèm 1 trẻ em ngủ chung.</li></ul></div></details>' +
        '</div></section>' +
      '</div>' +
      '<aside class="detail-aside"><div class="booking-backdrop" id="booking-backdrop"></div>' +
        '<div class="card summary booking" id="booking" aria-label="Đặt tour"><div class="booking__sheet-head"><strong>Đặt tour</strong>' +
          '<button type="button" class="icon-btn" id="close-booking" aria-label="Đóng">' + U.icon('x') + '</button></div>' + bookingHTML() + '</div></aside>' +
    '</div>' +
    '<section class="detail-section related"><h2 class="detail-section__title">Có thể bạn cũng thích</h2><div class="tour-grid tour-grid--4">' + related.map(U.tourCard).join('') + '</div></section>' +
    '<div class="mobile-bar"><div><strong class="price">' + U.formatPrice(t.price) + '</strong><span class="price-unit">/khách</span></div>' +
      '<button type="button" class="btn btn-primary" id="open-booking" aria-controls="booking" aria-expanded="false">Chọn tour</button></div>';
  document.body.classList.add('has-mobile-bar');

  /* ---------- Cập nhật giá + thẻ chuyến bay ---------- */
  function renderFlights() { document.getElementById('tflights').innerHTML = flightCardHTML('out') + flightCardHTML('ret'); }
  function renderTotals() {
    var b = document.getElementById('booking');
    if (!dates.length) return;
    b.querySelector('[data-n="adults"]').textContent = state.pax.adults;
    b.querySelector('[data-n="children"]').textContent = state.pax.children;
    b.querySelector('[data-sum="adults"]').textContent = U.formatPrice(state.pax.adults * t.price);
    b.querySelector('[data-sum="children"]').textContent = U.formatPrice(state.pax.children * childPrice);
    b.querySelector('[data-total]').textContent = U.formatPrice(total());
  }
  renderFlights();
  if (dates.length) {
    U.paxCounter(document.getElementById('booking-pax'), {
      pax: state.pax, showInfants: false,
      onChange: function (p) { state.pax = { adults: p.adults, children: p.children }; renderTotals(); }
    });
    document.getElementById('depart-date').addEventListener('change', function (e) { state.date = e.target.value; renderFlights(); });
    renderTotals();
  }

  /* ---------- Mở tất cả lịch trình ---------- */
  var toggleAll = document.getElementById('toggle-all');
  toggleAll.addEventListener('click', function () {
    var items = root.querySelectorAll('.timeline details');
    var openAll = Array.prototype.some.call(items, function (d) { return !d.open; });
    items.forEach(function (d) { d.open = openAll; });
    toggleAll.textContent = openAll ? 'Thu gọn tất cả' : 'Mở tất cả';
  });

  /* ---------- Tab cuộn: đánh dấu mục đang xem ---------- */
  var tabLinks = root.querySelectorAll('.tour-tabs a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          tabLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-140px 0px -60% 0px' });
    ['tong-quan', 'chuyen-bay', 'lich-trinh', 'bao-gom', 'luu-y'].forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* ---------- Bottom-sheet đặt tour (mobile) ---------- */
  var booking = document.getElementById('booking');
  var openBtn = document.getElementById('open-booking');
  var backdrop = document.getElementById('booking-backdrop');
  function setSheet(open) {
    booking.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    openBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('no-scroll', open);
    if (open) { var f = booking.querySelector('select, button.counter__btn'); if (f) f.focus(); }
  }
  openBtn.addEventListener('click', function () { setSheet(true); });
  document.getElementById('close-booking').addEventListener('click', function () { setSheet(false); openBtn.focus(); });
  backdrop.addEventListener('click', function () { setSheet(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && booking.classList.contains('is-open')) { setSheet(false); openBtn.focus(); } });

  /* ---------- Thêm vào giỏ ---------- */
  function addToCart() {
    var p = { adults: state.pax.adults, children: state.pax.children };
    var res = VNA.cart.add({
      key: 'tour:' + t.id + ':' + state.date, type: 'tour', refId: t.id,
      title: t.name,
      subtitle: t.operator + ' · ' + t.days + 'N' + t.nights + 'Đ · Khởi hành ' + U.formatDate(state.date),
      passengers: p, unitPrices: { adult: t.price, child: childPrice },
      total: total(), image: t.image, imageFallback: t.imageFallback,
      link: 'tour-detail.html?id=' + t.id
    });
    U.toast(res.updated ? 'Đã cập nhật tour trong giỏ hàng' : 'Đã thêm tour vào giỏ hàng', { href: 'cart.html', text: 'Xem giỏ hàng' });
  }
  booking.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (e.target.closest('[data-buy]')) { addToCart(); window.location.href = 'cart.html'; return; }
    if (!add || !state.date) return;
    addToCart();
    var old = add.innerHTML;
    add.innerHTML = '✓ Đã thêm'; add.classList.add('is-done'); add.disabled = true;
    setTimeout(function () { add.innerHTML = old; add.classList.remove('is-done'); add.disabled = false; }, 2000);
  });
})();
