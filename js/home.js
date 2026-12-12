/* =========================================================
   home.js — Trang chủ: khung tìm chuyến bay, tab tìm tour,
   4 ô lợi ích, 8 tour nổi bật, lưới logo hãng bay.
   Xem docs/04-trang-chu.md.
   ========================================================= */
(function () {
  'use strict';
  var D = VNA.data, U = VNA.utils;

  /* ---------- Khung tìm chuyến bay (tự điền lần tìm gần nhất) ---------- */
  U.searchForm(document.getElementById('panel-flight'), { values: U.getLastSearch() || { trip: 'roundtrip' } });

  /* ---------- Tab Vé máy bay / Tour du lịch ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.search-box__tab'));
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) { // ← → chuyển tab
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        selectTab(next); next.focus();
      }
    });
  });

  /* ---------- 4 ô lợi ích ---------- */
  var benefits = [
    { icon: 'tag', title: 'Giá tốt mỗi ngày', text: 'So sánh giá nhiều hãng bay' },
    { icon: 'shield', title: 'Thanh toán an toàn', text: 'Bảo mật thông tin khách hàng' },
    { icon: 'headset', title: 'Hỗ trợ 24/7', text: 'Tổng đài luôn sẵn sàng' },
    { icon: 'refresh', title: 'Hoàn đổi linh hoạt', text: 'Chính sách rõ ràng' }
  ];
  document.getElementById('benefits').innerHTML = benefits.map(function (b) {
    return '<li class="benefit"><span class="benefit__icon">' + U.icon(b.icon) + '</span>' +
      '<div><h3>' + b.title + '</h3><p>' + b.text + '</p></div></li>';
  }).join('');

  /* ---------- 8 tour nổi bật ---------- */
  document.getElementById('featured-tours').innerHTML = D.getFeaturedTours().map(U.tourCard).join('');

  /* ---------- Lưới logo hãng bay ---------- */
  var last = U.getLastSearch();
  document.getElementById('airline-grid').innerHTML = D.airlines.map(function (al) {
    var q = { airline: al.code };
    // Nối tuyến lần tìm trước nếu hãng khai thác được tuyến đó
    if (last && D.getAirport(last.from) && D.getAirport(last.to)) {
      var intl = D.isIntlRoute(last.from, last.to);
      var fits = intl ? (al.intl && (!al.intlOnly || al.hub === last.from || al.hub === last.to)) : !al.intlOnly;
      if (fits) { q.from = last.from; q.to = last.to; q.depart = last.depart; }
    }
    var mark = al.logo
      ? '<img src="' + al.logo + '" alt="" loading="lazy">'
      : '<span class="logo-text logo-text--lg" style="background:' + al.color + '" aria-hidden="true">' + al.code + '</span>';
    return '<a class="airline-tile' + (al.logo ? '' : ' airline-tile--text') + '" href="flights.html' + U.buildQuery(q) + '" aria-label="Xem chuyến bay của ' + U.escapeHtml(al.name) + '">' +
      '<span class="airline-tile__logo">' + mark + '</span><span class="airline-tile__name">' + U.escapeHtml(al.name) + '</span></a>';
  }).join('');

  /* ---------- Form tìm tour ---------- */
  document.getElementById('tour-search').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = document.getElementById('tour-q').value.trim();
    window.location.href = 'tours.html' + U.buildQuery({ q: q });
  });
})();
