/* =========================================================
   layout.js — Render header + footer dùng chung (VNA.layout)
   - Đánh dấu menu đang xem theo <body data-page="...">
   - Menu hamburger trên mobile, bóng header khi cuộn
   - Badge giỏ hàng (số lấy từ VNA.cart)
   ========================================================= */
(function () {
  'use strict';
  var VNA = window.VNA = window.VNA || {};
  var U = VNA.utils;

  var NAV = [
    { page: 'home', href: 'index.html', text: 'Trang chủ' },
    { page: 'flights', href: 'flights.html', text: 'Chuyến bay' },
    { page: 'tours', href: 'tours.html', text: 'Tour du lịch' },
    { page: 'contact', href: '#lien-he', text: 'Liên hệ' }
  ];

  // HTML header
  function headerHTML(current) {
    var links = NAV.map(function (n) {
      var active = n.page === current || (current === 'flight-detail' && n.page === 'flights') || (current === 'tour-detail' && n.page === 'tours');
      return '<li><a class="site-nav__link' + (active ? ' is-active' : '') + '" href="' + n.href + '"' + (active ? ' aria-current="page"' : '') + '>' + n.text + '</a></li>';
    }).join('');
    return '<a class="sr-only" href="#main">Bỏ qua tới nội dung chính</a>' +
      '<header class="site-header"><div class="container site-header__inner">' +
        '<button type="button" class="nav-toggle" aria-label="Mở menu" aria-expanded="false" aria-controls="site-nav-list">' + U.icon('menu') + '</button>' +
        '<a class="site-header__logo" href="index.html" aria-label="Trang chủ Vietnam Airlines"><img src="images/logo-vietnamairlines.webp" alt="Vietnam Airlines" height="36"></a>' +
        '<nav class="site-nav" aria-label="Menu chính"><ul class="site-nav__list" id="site-nav-list">' + links + '</ul></nav>' +
        '<a class="header-cart" href="cart.html" aria-label="Giỏ hàng">' + U.icon('cart') + '<span class="cart-badge" hidden>0</span></a>' +
      '</div></header>';
  }

  // HTML footer
  function footerHTML() {
    var year = 2026;
    return '<footer class="site-footer" id="lien-he"><div class="container">' +
      '<div class="site-footer__grid">' +
        '<div><img class="site-footer__logo" src="images/logo-vietnamairlines.webp" alt="Vietnam Airlines" loading="lazy">' +
          '<p class="text-muted">Đặt vé máy bay và tour du lịch trọn gói giá tốt, nhanh chóng, minh bạch. Đồng hành cùng bạn trên mọi hành trình.</p></div>' +
        '<div><h4>Liên kết nhanh</h4><ul>' +
          '<li><a href="index.html">Trang chủ</a></li><li><a href="flights.html">Chuyến bay</a></li>' +
          '<li><a href="tours.html">Tour du lịch</a></li><li><a href="cart.html">Giỏ hàng</a></li></ul></div>' +
        '<div><h4>Hỗ trợ</h4><ul>' +
          '<li><a href="#">Câu hỏi thường gặp (FAQ)</a></li><li><a href="#">Chính sách hành lý</a></li>' +
          '<li><a href="#">Điều khoản sử dụng</a></li></ul></div>' +
        '<div><h4>Liên hệ</h4><ul>' +
          '<li><a href="tel:19000000">Hotline: 1900 0000</a></li>' +
          '<li><a href="mailto:support@example.com">Email: support@example.com</a></li>' +
          '<li class="text-muted">Hỗ trợ 24/7, kể cả ngày lễ</li></ul></div>' +
      '</div>' +
      '<div class="site-footer__bottom"><span>© ' + year + ' Vietnam Airlines (bản demo).</span>' +
        '<span>Website demo phục vụ học tập. Giá và lịch bay chỉ mang tính minh hoạ.</span></div>' +
    '</div></footer>';
  }

  // Gắn header/footer vào trang và kích hoạt tương tác
  function init() {
    var page = document.body.getAttribute('data-page') || '';
    var h = document.getElementById('site-header');
    var f = document.getElementById('site-footer');
    if (h) h.outerHTML = headerHTML(page);
    if (f) f.outerHTML = footerHTML();

    var header = document.querySelector('.site-header');
    var nav = document.querySelector('.site-nav');
    var toggle = document.querySelector('.nav-toggle');

    function setMenu(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
      toggle.innerHTML = U.icon(open ? 'x' : 'menu');
    }
    if (toggle) {
      toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
      nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });
      document.addEventListener('click', function (e) { if (nav.classList.contains('is-open') && !header.contains(e.target)) setMenu(false); });
    }

    function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 4); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (VNA.cart) VNA.cart.updateBadge(false);
  }

  VNA.layout = { init: init, headerHTML: headerHTML, footerHTML: footerHTML };
  init();
})();
