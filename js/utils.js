/* =========================================================
   utils.js — Hàm tiện ích + component UI dùng chung (VNA.utils)
   - Định dạng tiền, ngày, thời lượng; đọc/ghi query string
   - Bỏ dấu tiếng Việt, debounce, escape HTML
   - Icon SVG inline, logo hãng bay, thẻ tour
   - Toast, modal, combobox sân bay, bộ đếm hành khách,
     khung tìm chuyến bay (dùng ở trang chủ + trang Chuyến bay)
   ========================================================= */
(function () {
  'use strict';
  var VNA = window.VNA = window.VNA || {};
  var D = VNA.data;

  /* ---------- Định dạng ---------- */
  var nf = new Intl.NumberFormat('vi-VN');
  // 1690000 → "1.690.000 ₫"
  function formatPrice(n) { return nf.format(Math.round(n || 0)) + ' ₫'; }
  // Giá rút gọn cho dải ngày: 1290000 → "1,29tr"
  function formatPriceShort(n) {
    if (n >= 1000000) return (Math.round(n / 10000) / 100).toString().replace('.', ',') + 'tr';
    return Math.round(n / 1000) + 'k';
  }

  var WD_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  var WD_LONG = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function parseISO(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function toISO(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function isISODate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(parseISO(s).getTime()) && toISO(parseISO(s)) === s; }
  function todayISO() { return toISO(new Date()); }
  function addDays(iso, n) { var d = parseISO(iso); d.setDate(d.getDate() + n); return toISO(d); }
  function diffDays(a, b) { return Math.round((parseISO(b) - parseISO(a)) / 86400000); }
  // "T6, 12/12/2026"
  function formatDate(iso) { var d = parseISO(iso); return WD_SHORT[d.getDay()] + ', ' + pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear(); }
  // "Thứ Sáu, 12/12/2026"
  function formatDateLong(iso) { var d = parseISO(iso); return WD_LONG[d.getDay()] + ', ' + pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear(); }
  // "12/12"
  function formatDayMonth(iso) { var d = parseISO(iso); return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1); }
  function weekdayShort(iso) { return WD_SHORT[parseISO(iso).getDay()]; }
  // 130 → "2g 10p"
  function formatDuration(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + 'g' : '') + (h && m ? ' ' : '') + (m ? m + 'p' : (h ? '' : '0p')); }
  // 130 → "2 giờ 10 phút"
  function formatDurationLong(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + ' giờ' : '') + (h && m ? ' ' : '') + (m ? m + ' phút' : ''); }

  /* ---------- Query string ---------- */
  function getParams() {
    var out = {};
    new URLSearchParams(window.location.search).forEach(function (v, k) { out[k] = v; });
    return out;
  }
  function buildQuery(obj) {
    var sp = new URLSearchParams();
    Object.keys(obj).forEach(function (k) {
      var v = obj[k];
      if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return;
      sp.set(k, Array.isArray(v) ? v.join(',') : v);
    });
    var s = sp.toString().replace(/%2C/g, ',');
    return s ? '?' + s : '';
  }
  // Ghi đè query lên URL hiện tại (không tải lại trang)
  function setParams(obj) {
    try { history.replaceState(null, '', window.location.pathname + buildQuery(obj) + window.location.hash); } catch (e) { /* file:// có thể chặn */ }
  }
  function intParam(v, def, min, max) {
    var n = parseInt(v, 10);
    if (isNaN(n)) n = def;
    return Math.min(max, Math.max(min, n));
  }

  /* ---------- Chuỗi ---------- */
  // Bỏ dấu tiếng Việt để tìm kiếm: "Đà Nẵng" → "da nang"
  function normalize(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function debounce(fn, ms) {
    var t;
    return function () { var a = arguments, self = this; clearTimeout(t); t = setTimeout(function () { fn.apply(self, a); }, ms); };
  }

  /* ---------- localStorage an toàn ---------- */
  function readJSON(key, def) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? def : v; } catch (e) { return def; }
  }
  function writeJSON(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* bỏ qua */ } }

  /* ---------- Icon SVG inline (stroke 1.75, currentColor) ---------- */
  var ICONS = {
    takeoff: '<path d="M2 21h20"/><path d="M3.5 14l2.5 2 13-4.5c1-.4 1.5-1.4 1.1-2.2-.4-.8-1.5-1-2.4-.6L14 10.3 7.5 6l-2 .8 4.2 4.8-4 1.5-2-1.4-1.5.6z"/>',
    landing: '<path d="M2 21h20"/><path d="M3 9.5l.2 3.5 14.3 3.7c1 .3 2-.2 2.3-1 .2-.9-.4-1.8-1.3-2l-3.7-1-3-7.5-2-.6.9 6.3-4.1-1.1L5.6 7.7 4 7.3z"/>',
    plane: '<path d="M21 12.6c.8 0 1.5-.6 1.5-1.3S21.8 10 21 10h-5.5L10 3H8l3 7H5.5L3.5 7.5H2l1.2 4.2L2 16h1.5l2-2.6H11l-3 7.1h2l5.5-7.1H21z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="3" y1="10" x2="21" y2="10"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    bag: '<rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V4h6v3"/><line x1="9" y1="11" x2="9" y2="16"/><line x1="15" y1="11" x2="15" y2="16"/>',
    meal: '<path d="M5 3v7a2 2 0 0 0 2 2v9"/><path d="M9 3v7a2 2 0 0 1-2 2"/><path d="M7 3v6"/><path d="M17 21V3c-2 1-3 3.5-3 6.5V13h3"/>',
    wifi: '<path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5 12a10 10 0 0 1 14 0"/><path d="M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
    screen: '<rect x="3" y="4" width="18" height="12" rx="2"/><line x1="8" y1="20" x2="16" y2="20"/><line x1="12" y1="16" x2="12" y2="20"/>',
    seat: '<path d="M7 3v9a2 2 0 0 0 2 2h7"/><path d="M5 14h12l1 4"/><path d="M7 18v3"/><path d="M17 18v3"/>',
    swap: '<polyline points="17 2 21 6 17 10"/><path d="M3 6h18"/><polyline points="7 22 3 18 7 14"/><path d="M21 18H3"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h12l2-8H6.2"/>',
    filter: '<polygon points="3 4 21 4 14 12.5 14 19 10 21 10 12.5 3 4"/>',
    star: '<polygon points="12 2.5 15 8.8 21.8 9.7 16.9 14.5 18.1 21.3 12 18 5.9 21.3 7.1 14.5 2.2 9.7 9 8.8 12 2.5"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    chevronDown: '<polyline points="6 9 12 15 18 9"/>',
    chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
    chevronRight: '<polyline points="9 18 15 12 9 6"/>',
    arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1"/><path d="M10 21v-3h4v3"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z"/><polyline points="9 12 11 14 15 10"/>',
    headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L3 9"/><polyline points="3 4 3 9 8 9"/><path d="M4 13a8 8 0 0 0 14.5 4.5L21 15"/><polyline points="21 20 21 15 16 15"/>',
    tag: '<path d="M20.5 13.5l-7 7a1.5 1.5 0 0 1-2 0L3 12V3h9l8.5 8.5a1.5 1.5 0 0 1 0 2z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    menu: '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    list: '<line x1="9" y1="6" x2="21" y2="6"/><line x1="9" y1="12" x2="21" y2="12"/><line x1="9" y1="18" x2="21" y2="18"/><rect x="3" y="4.5" width="3" height="3" rx=".5"/><rect x="3" y="10.5" width="3" height="3" rx=".5"/><rect x="3" y="16.5" width="3" height="3" rx=".5"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>',
    sofa: '<path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3"/><path d="M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2z"/><path d="M5 18v2M19 18v2"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
    info: '<circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><circle cx="12" cy="8" r=".6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/>',
    hotel: '<path d="M3 20V6"/><path d="M3 14h18v6"/><path d="M21 14v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="10.5" r="2"/>',
    bus: '<rect x="4" y="3" width="16" height="15" rx="2"/><line x1="4" y1="11" x2="20" y2="11"/><circle cx="8" cy="15" r="1"/><circle cx="16" cy="15" r="1"/><path d="M6 18v3M18 18v3"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
    doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="14 3 14 9 20 9"/>'
  };
  // Trả chuỗi SVG; cls mặc định "icon"
  function icon(name, cls) {
    return '<svg class="' + (cls || 'icon') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }

  // Icon phù hợp với tên dịch vụ tour
  function serviceIcon(text) {
    var s = normalize(text);
    if (s.indexOf('may bay') > -1) return 'plane';
    if (s.indexOf('khach san') > -1 || s.indexOf('resort') > -1) return 'hotel';
    if (s.indexOf('an ') > -1 || s.indexOf('an theo') > -1) return 'meal';
    if (s.indexOf('xe') > -1) return 'bus';
    if (s.indexOf('huong dan') > -1) return 'flag';
    if (s.indexOf('bao hiem') > -1) return 'shield';
    if (s.indexOf('visa') > -1) return 'doc';
    if (s.indexOf('thuyen') > -1) return 'pin';
    return 'check';
  }

  /* ---------- Ảnh: chuyển sang ảnh dự phòng khi lỗi ---------- */
  function imgFallback(el) {
    el.onerror = null;
    var fb = el.getAttribute('data-fallback');
    if (fb && el.src !== fb) el.src = fb;
  }

  /* ---------- Logo hãng bay ---------- */
  // size: 'sm' | '' | 'lg'; withName: hiện tên bên cạnh
  function airlineLogo(code, size, withName) {
    var al = D.getAirline(code);
    if (!al) return '';
    var cls = 'airline-logo' + (size ? ' airline-logo--' + size : '');
    var mark = al.logo
      ? '<img src="' + al.logo + '" alt="Logo ' + escapeHtml(al.name) + '" loading="lazy">'
      : '<span class="logo-text" style="background:' + al.color + '" role="img" aria-label="Logo ' + escapeHtml(al.name) + '">' + al.code + '</span>';
    return '<span class="' + cls + '">' + mark + (withName ? '<span>' + escapeHtml(al.name) + '</span>' : '') + '</span>';
  }

  function airportLabel(code) { var a = D.getAirport(code); return a ? a.city + ' (' + a.code + ')' : code; }

  /* ---------- Thẻ tour dạng lưới (trang chủ, trang Tour, tour liên quan) ---------- */
  function discountPct(t) { return t.oldPrice ? Math.round((1 - t.price / t.oldPrice) * 100) : 0; }
  function tourCard(t) {
    var al = D.getAirline(t.airline);
    var off = discountPct(t);
    return '<a class="tour-card" href="tour-detail.html?id=' + t.id + '">' +
      '<div class="tour-card__media">' +
        '<img src="' + t.image + '" data-fallback="' + t.imageFallback + '" onerror="VNA.utils.imgFallback(this)" alt="' + escapeHtml(t.name) + '" width="600" height="400" loading="lazy">' +
        (t.tags && t.tags[0] ? '<span class="chip chip--solid tour-card__tag">' + escapeHtml(t.tags[0]) + '</span>' : '') +
        (off ? '<span class="chip chip--danger tour-card__off">-' + off + '%</span>' : '') +
      '</div>' +
      '<div class="tour-card__body">' +
        '<div class="tour-card__meta"><span>' + icon('building', 'icon-sm') + escapeHtml(t.operator) + '</span>' +
          '<span class="rating">' + icon('star', 'icon-sm') + t.rating + ' <small>(' + t.reviews + ')</small></span></div>' +
        '<h3 class="tour-card__title">' + escapeHtml(t.name) + '</h3>' +
        '<div class="tour-card__info"><span>' + icon('clock', 'icon-sm') + t.days + ' ngày ' + t.nights + ' đêm</span>' +
          '<span>' + icon('plane', 'icon-sm') + escapeHtml(al ? al.name : '') + '</span></div>' +
        '<div class="tour-card__foot"><div>' +
          '<span class="price-from">Từ</span>' +
          (t.oldPrice ? '<span class="price-old">' + formatPrice(t.oldPrice) + '</span>' : '') +
          '<span class="price">' + formatPrice(t.price) + '</span></div>' +
          '<span class="btn btn-outline btn-sm">Xem tour</span>' +
        '</div>' +
      '</div></a>';
  }

  function skeleton(n, cls) {
    var h = '';
    for (var i = 0; i < n; i++) h += '<div class="skeleton ' + (cls || 'skeleton--card') + '" aria-hidden="true"></div>';
    return h;
  }

  function emptyState(opts) {
    return '<div class="empty" role="status"><div class="empty__icon">' + icon(opts.icon || 'search') + '</div>' +
      '<h3>' + escapeHtml(opts.title) + '</h3>' + (opts.text ? '<p>' + escapeHtml(opts.text) + '</p>' : '') +
      '<div class="empty__actions">' + (opts.actions || '') + '</div></div>';
  }

  /* ---------- Toast ---------- */
  function toast(msg, link) {
    var wrap = document.querySelector('.toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toast-wrap';
      wrap.setAttribute('role', 'status');
      wrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(wrap);
    }
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = icon('check') + '<span>' + escapeHtml(msg) + '</span>' +
      (link ? '<a href="' + link.href + '">' + escapeHtml(link.text) + '</a>' : '');
    wrap.appendChild(el);
    setTimeout(function () {
      el.classList.add('is-leaving');
      setTimeout(function () { el.remove(); }, 300);
    }, 3000);
  }

  /* ---------- Modal ---------- */
  // opts: { title, html, size: 'sm', onClose } → { el, box, close }
  function modal(opts) {
    var prevFocus = document.activeElement;
    var root = document.createElement('div');
    root.className = 'modal';
    var titleId = 'modal-title-' + Date.now();
    root.innerHTML = '<div class="modal__box' + (opts.size === 'sm' ? ' modal__box--sm' : '') + '" role="dialog" aria-modal="true" aria-labelledby="' + titleId + '">' +
      '<button type="button" class="modal__close" aria-label="Đóng">' + icon('x') + '</button>' +
      (opts.title ? '<h2 class="modal__title" id="' + titleId + '">' + escapeHtml(opts.title) + '</h2>' : '') +
      '<div class="modal__content">' + (opts.html || '') + '</div></div>';
    document.body.appendChild(root);
    document.body.classList.add('no-scroll');
    var box = root.querySelector('.modal__box');

    function focusables() {
      return Array.prototype.filter.call(box.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])'), function (e) { return e.offsetParent !== null; });
    }
    function onKey(e) {
      if (e.key === 'Escape') { close(); }
      else if (e.key === 'Tab') { // giữ focus trong modal
        var f = focusables(); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }
    var closed = false;
    function close() {
      if (closed) return; closed = true;
      document.removeEventListener('keydown', onKey);
      root.remove();
      if (!document.querySelector('.modal')) document.body.classList.remove('no-scroll');
      if (prevFocus && prevFocus.focus) prevFocus.focus();
      if (opts.onClose) opts.onClose();
    }
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    root.querySelector('.modal__close').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    var f = focusables();
    (f[1] || f[0]).focus();
    return { el: root, box: box, close: close };
  }

  // Hộp xác nhận nhỏ → callback(true/false)
  function confirmBox(title, text, okText, cb) {
    var m = modal({
      title: title, size: 'sm',
      html: '<p class="text-muted">' + escapeHtml(text) + '</p><div class="modal__actions">' +
        '<button type="button" class="btn btn-ghost" data-act="no">Huỷ</button>' +
        '<button type="button" class="btn btn-primary" data-act="yes">' + escapeHtml(okText) + '</button></div>'
    });
    m.box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      m.close(); cb(b.getAttribute('data-act') === 'yes');
    });
  }

  /* ---------- Hành khách ---------- */
  var MAX_PAX = 9;
  // Chuẩn hoá số khách theo quy tắc: NL ≥ 1, em bé ≤ NL, tổng ≤ 9
  function clampPax(p) {
    var a = intParam(p.adults, 1, 1, MAX_PAX);
    var c = intParam(p.children, 0, 0, MAX_PAX - a);
    var i = intParam(p.infants, 0, 0, Math.min(a, MAX_PAX - a - c));
    return { adults: a, children: c, infants: i };
  }
  function paxLabel(p, cabin) {
    var parts = [p.adults + ' người lớn'];
    if (p.children) parts.push(p.children + ' trẻ em');
    if (p.infants) parts.push(p.infants + ' em bé');
    return parts.join(', ') + (cabin ? ', ' + (cabin === 'business' ? 'Thương gia' : 'Phổ thông') : '');
  }
  function paxTotal(p) { return (p.adults || 0) + (p.children || 0) + (p.infants || 0); }

  // Bộ đếm − / + cho Người lớn / Trẻ em / (Em bé)
  // opts: { pax, showInfants, onChange(pax) } → { get, set }
  var counterSeq = 0;
  function paxCounter(container, opts) {
    var pax = clampPax(opts.pax || {});
    var uid = 'pc' + (++counterSeq);
    var rows = [
      { k: 'adults', label: 'Người lớn', sub: 'Từ 12 tuổi' },
      { k: 'children', label: 'Trẻ em', sub: 'Từ 2 – 11 tuổi' }
    ];
    if (opts.showInfants !== false) rows.push({ k: 'infants', label: 'Em bé', sub: 'Dưới 2 tuổi' });
    container.innerHTML = rows.map(function (r) {
      return '<div class="counter-row"><div class="counter-row__label" id="' + uid + r.k + '"><strong>' + r.label + '</strong><small>' + r.sub + '</small></div>' +
        '<div class="counter" role="group" aria-labelledby="' + uid + r.k + '">' +
        '<button type="button" class="counter__btn" data-k="' + r.k + '" data-d="-1" aria-label="Giảm ' + r.label.toLowerCase() + '">−</button>' +
        '<span class="counter__val" data-val="' + r.k + '" aria-live="polite">0</span>' +
        '<button type="button" class="counter__btn" data-k="' + r.k + '" data-d="1" aria-label="Tăng ' + r.label.toLowerCase() + '">+</button>' +
        '</div></div>';
    }).join('');

    function render() {
      var total = paxTotal(pax);
      rows.forEach(function (r) {
        container.querySelector('[data-val="' + r.k + '"]').textContent = pax[r.k];
        var minus = container.querySelector('[data-k="' + r.k + '"][data-d="-1"]');
        var plus = container.querySelector('[data-k="' + r.k + '"][data-d="1"]');
        minus.disabled = pax[r.k] <= (r.k === 'adults' ? 1 : 0);
        plus.disabled = total >= MAX_PAX || (r.k === 'infants' && pax.infants >= pax.adults);
      });
    }
    container.addEventListener('click', function (e) {
      var b = e.target.closest('.counter__btn');
      if (!b || b.disabled) return;
      var k = b.getAttribute('data-k'), d = +b.getAttribute('data-d');
      var next = { adults: pax.adults, children: pax.children, infants: pax.infants };
      next[k] += d;
      if (k === 'adults' && next.infants > next.adults) next.infants = next.adults; // giảm NL kéo em bé theo
      pax = clampPax(next);
      render();
      if (opts.onChange) opts.onChange(get());
    });
    function get() { return { adults: pax.adults, children: pax.children, infants: opts.showInfants === false ? 0 : pax.infants }; }
    render();
    return { get: get, set: function (p) { pax = clampPax(p); render(); } };
  }

  /* ---------- Combobox sân bay (tự viết) ---------- */
  // opts: { id, label, iconName, value, isDisabled(code), onChange(code) }
  function airportCombo(container, opts) {
    var value = opts.value || '';
    var listId = opts.id + '-list';
    container.classList.add('field');
    container.innerHTML = '<label class="field__label" for="' + opts.id + '">' + opts.label + '</label>' +
      '<div class="combo">' + icon(opts.iconName || 'takeoff') +
      '<input class="combo__input" id="' + opts.id + '" type="text" role="combobox" autocomplete="off" aria-autocomplete="list" aria-expanded="false" aria-controls="' + listId + '" placeholder="Chọn thành phố hoặc sân bay">' +
      '<div class="combo__list" id="' + listId + '" role="listbox" hidden></div></div>' +
      '<div class="field__error" aria-live="polite"></div>';
    var input = container.querySelector('input');
    var list = container.querySelector('.combo__list');
    var errEl = container.querySelector('.field__error');
    var options = [], active = -1;

    function display() { input.value = value ? airportLabel(value) : ''; }
    function open() {
      renderList(input.dataset.typing === '1' ? input.value : '');
      list.hidden = false; input.setAttribute('aria-expanded', 'true');
    }
    function close() {
      list.hidden = true; input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant'); input.dataset.typing = ''; display();
    }
    function renderList(q) {
      var nq = normalize(q);
      var matches = D.airports.filter(function (a) {
        if (!nq) return true;
        return normalize(a.city + ' ' + a.code + ' ' + a.name + ' ' + a.country).indexOf(nq) > -1;
      });
      var groups = [
        { name: 'Việt Nam', items: matches.filter(function (a) { return a.country === 'Việt Nam'; }) },
        { name: 'Quốc tế', items: matches.filter(function (a) { return a.country !== 'Việt Nam'; }) }
      ];
      var html = '', idx = 0;
      options = [];
      groups.forEach(function (g) {
        if (!g.items.length) return;
        html += '<div class="combo__group" role="presentation">' + g.name + '</div>';
        g.items.forEach(function (a) {
          var dis = opts.isDisabled && opts.isDisabled(a.code);
          html += '<div class="combo__option' + (dis ? ' is-disabled' : '') + '" role="option" id="' + opts.id + '-opt-' + idx + '" data-code="' + a.code + '" aria-selected="' + (a.code === value) + '"' + (dis ? ' aria-disabled="true"' : '') + '>' +
            '<div><strong>' + escapeHtml(a.city) + '</strong><small>' + escapeHtml(a.name) + (a.country !== 'Việt Nam' ? ' · ' + escapeHtml(a.country) : '') + '</small></div>' +
            '<span class="combo__code">' + a.code + '</span></div>';
          options.push({ code: a.code, dis: dis });
          idx++;
        });
      });
      list.innerHTML = html || '<div class="combo__empty">Không tìm thấy sân bay phù hợp</div>';
      active = -1;
      for (var i = 0; i < options.length; i++) if (!options[i].dis) { active = i; break; }
      highlight();
    }
    function highlight() {
      var els = list.querySelectorAll('.combo__option');
      els.forEach(function (el, i) { el.classList.toggle('is-active', i === active); });
      if (active > -1 && els[active]) {
        input.setAttribute('aria-activedescendant', els[active].id);
        els[active].scrollIntoView({ block: 'nearest' });
      }
    }
    function move(d) {
      if (!options.length) return;
      var i = active;
      for (var n = 0; n < options.length; n++) {
        i = (i + d + options.length) % options.length;
        if (!options[i].dis) { active = i; break; }
      }
      highlight();
    }
    function choose(code) {
      value = code; setError(''); close();
      if (opts.onChange) opts.onChange(code);
    }
    function setError(msg) { errEl.textContent = msg; container.classList.toggle('has-error', !!msg); }

    input.addEventListener('focus', function () { input.select(); open(); });
    input.addEventListener('click', function () { if (list.hidden) open(); });
    input.addEventListener('input', function () { input.dataset.typing = '1'; renderList(input.value); list.hidden = false; input.setAttribute('aria-expanded', 'true'); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) open(); else move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { if (!list.hidden) { e.preventDefault(); if (active > -1) choose(options[active].code); } }
      else if (e.key === 'Escape') { if (!list.hidden) { e.stopPropagation(); close(); } }
      else if (e.key === 'Tab') { close(); }
    });
    list.addEventListener('mousedown', function (e) { e.preventDefault(); }); // giữ focus ở input
    list.addEventListener('click', function (e) {
      var o = e.target.closest('.combo__option');
      if (o && !o.classList.contains('is-disabled')) choose(o.getAttribute('data-code'));
    });
    document.addEventListener('click', function (e) { if (!container.contains(e.target) && !list.hidden) close(); });
    display();
    return {
      get: function () { return value; },
      set: function (c) { value = c; display(); },
      setError: setError,
      input: input
    };
  }

  /* ---------- Dropdown Hành khách & hạng ---------- */
  // opts: { pax, cabin, onChange } → { get }
  function paxPicker(container, opts) {
    var cabin = opts.cabin === 'business' ? 'business' : 'economy';
    var uid = 'pp' + (++counterSeq);
    container.classList.add('field', 'pax');
    container.innerHTML = '<span class="field__label" id="' + uid + '-l">Hành khách & hạng</span>' +
      '<button type="button" class="pax__toggle" aria-expanded="false" aria-controls="' + uid + '-p" aria-labelledby="' + uid + '-l ' + uid + '-v">' + icon('user') + '<span id="' + uid + '-v"></span></button>' +
      '<div class="pax__panel" id="' + uid + '-p" hidden>' +
        '<div class="pax__counters"></div>' +
        '<div class="pax__cabin"><span class="field__label">Hạng ghế</span><div class="pill-group" role="radiogroup">' +
          '<label class="pill"><input type="radio" name="' + uid + '-cabin" value="economy"><span>Phổ thông</span></label>' +
          '<label class="pill"><input type="radio" name="' + uid + '-cabin" value="business"><span>Thương gia</span></label>' +
        '</div></div>' +
        '<button type="button" class="btn btn-primary btn-block pax__done">Xong</button>' +
      '</div>';
    var toggle = container.querySelector('.pax__toggle');
    var panel = container.querySelector('.pax__panel');
    var valEl = container.querySelector('#' + uid + '-v');
    var counter = paxCounter(container.querySelector('.pax__counters'), { pax: opts.pax, onChange: update });
    container.querySelector('input[value="' + cabin + '"]').checked = true;
    container.querySelectorAll('input[type=radio]').forEach(function (r) {
      r.addEventListener('change', function () { cabin = r.value; update(); });
    });
    function update() { valEl.textContent = paxLabel(counter.get(), cabin); if (opts.onChange) opts.onChange(get()); }
    function setOpen(o) { panel.hidden = !o; toggle.setAttribute('aria-expanded', String(o)); }
    toggle.addEventListener('click', function () { setOpen(panel.hidden); });
    container.querySelector('.pax__done').addEventListener('click', function () { setOpen(false); toggle.focus(); });
    container.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); setOpen(false); toggle.focus(); } });
    document.addEventListener('click', function (e) { if (!container.contains(e.target)) setOpen(false); });
    function get() { var p = counter.get(); p.cabin = cabin; return p; }
    valEl.textContent = paxLabel(counter.get(), cabin);
    return { get: get };
  }

  /* ---------- Khung tìm chuyến bay ---------- */
  var LAST_KEY = 'vna_last_search';
  function getLastSearch() { var v = readJSON(LAST_KEY, null); return v && typeof v === 'object' ? v : null; }

  // Chuẩn hoá giá trị tìm kiếm (dùng chung trang chủ + flights)
  function normalizeSearch(v) {
    v = v || {};
    var today = todayISO();
    var from = D.getAirport(v.from) ? String(v.from).toUpperCase() : 'HAN';
    var to = D.getAirport(v.to) ? String(v.to).toUpperCase() : (from === 'SGN' ? 'HAN' : 'SGN');
    if (to === from) to = from === 'SGN' ? 'HAN' : 'SGN';
    var depart = isISODate(v.depart) && v.depart >= today ? v.depart : addDays(today, 7);
    var trip = v.trip === 'roundtrip' || v.trip === 'oneway' ? v.trip : (v['return'] ? 'roundtrip' : 'oneway');
    var ret = isISODate(v['return']) && v['return'] >= depart ? v['return'] : addDays(depart, 5);
    var p = clampPax(v);
    return { from: from, to: to, depart: depart, 'return': trip === 'roundtrip' ? ret : '', trip: trip,
      adults: p.adults, children: p.children, infants: p.infants, cabin: v.cabin === 'business' ? 'business' : 'economy' };
  }

  function searchUrl(v) {
    return 'flights.html' + buildQuery({ from: v.from, to: v.to, depart: v.depart, 'return': v.trip === 'roundtrip' ? v['return'] : '', trip: v.trip,
      adults: v.adults, children: v.children, infants: v.infants, cabin: v.cabin });
  }

  // opts: { values, onSubmit(values) } – mặc định chuyển sang flights.html
  var formSeq = 0;
  function searchForm(container, opts) {
    var v = normalizeSearch(opts.values || {});
    var uid = 'sf' + (++formSeq);
    var today = todayISO();
    container.innerHTML =
      '<form class="search-form" novalidate>' +
        '<div class="search-box__trip pill-group" role="radiogroup" aria-label="Loại vé">' +
          '<label class="pill"><input type="radio" name="' + uid + '-trip" value="roundtrip"><span>Khứ hồi</span></label>' +
          '<label class="pill"><input type="radio" name="' + uid + '-trip" value="oneway"><span>Một chiều</span></label>' +
        '</div>' +
        '<div class="search-grid">' +
          '<div class="search-grid__route"><div data-slot="from"></div>' +
            '<button type="button" class="swap-btn" aria-label="Đổi chiều điểm đi và điểm đến">' + icon('swap', 'icon-sm') + '</button>' +
            '<div data-slot="to"></div></div>' +
          '<div class="search-grid__dates">' +
            '<div class="field" data-f="depart"><label class="field__label" for="' + uid + '-dep">Ngày đi</label>' +
              '<div class="input-icon">' + icon('calendar') + '<input class="input" type="date" id="' + uid + '-dep" min="' + today + '"></div><div class="field__error"></div></div>' +
            '<div class="field" data-f="return"><label class="field__label" for="' + uid + '-ret">Ngày về</label>' +
              '<div class="input-icon">' + icon('calendar') + '<input class="input" type="date" id="' + uid + '-ret" min="' + today + '"></div><div class="field__error"></div></div>' +
          '</div>' +
          '<div data-slot="pax"></div>' +
          '<button type="submit" class="btn btn-primary btn-lg">' + icon('search') + 'Tìm kiếm</button>' +
        '</div>' +
      '</form>';

    var form = container.querySelector('form');
    var depEl = form.querySelector('#' + uid + '-dep');
    var retEl = form.querySelector('#' + uid + '-ret');
    var retField = form.querySelector('[data-f="return"]');
    var datesWrap = form.querySelector('.search-grid__dates');
    var fromC = airportCombo(form.querySelector('[data-slot="from"]'), {
      id: uid + '-from', label: 'Điểm xuất phát', iconName: 'takeoff', value: v.from,
      isDisabled: function (c) { return c === toC.get(); }
    });
    var toC = airportCombo(form.querySelector('[data-slot="to"]'), {
      id: uid + '-to', label: 'Điểm đến', iconName: 'landing', value: v.to,
      isDisabled: function (c) { return c === fromC.get(); }
    });
    var pax = paxPicker(form.querySelector('[data-slot="pax"]'), { pax: v, cabin: v.cabin });
    var trip = v.trip;

    depEl.value = v.depart;
    retEl.value = v['return'] || addDays(v.depart, 5);
    retEl.min = v.depart;
    form.querySelector('input[value="' + trip + '"]').checked = true;
    applyTrip();

    function applyTrip() {
      var one = trip === 'oneway';
      retField.hidden = one;
      datesWrap.classList.toggle('is-oneway', one);
    }
    form.querySelectorAll('input[name="' + uid + '-trip"]').forEach(function (r) {
      r.addEventListener('change', function () { trip = r.value; applyTrip(); });
    });
    depEl.addEventListener('change', function () {
      retEl.min = depEl.value || today;
      if (retEl.value && depEl.value && retEl.value < depEl.value) retEl.value = addDays(depEl.value, 5);
    });
    var swapBtn = form.querySelector('.swap-btn');
    swapBtn.addEventListener('click', function () {
      var a = fromC.get(), b = toC.get();
      fromC.set(b); toC.set(a);
      swapBtn.classList.toggle('is-rotated');
    });

    function setErr(field, msg) {
      field.classList.toggle('has-error', !!msg);
      field.querySelector('.field__error').textContent = msg || '';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var from = fromC.get(), to = toC.get();
      fromC.setError(''); toC.setError('');
      setErr(form.querySelector('[data-f="depart"]'), ''); setErr(retField, '');
      if (!from) { fromC.setError('Vui lòng chọn điểm đi'); ok = false; }
      if (!to) { toC.setError('Vui lòng chọn điểm đến'); ok = false; }
      if (from && to && from === to) { toC.setError('Điểm đến phải khác điểm xuất phát'); ok = false; }
      if (!isISODate(depEl.value) || depEl.value < today) { setErr(form.querySelector('[data-f="depart"]'), 'Vui lòng chọn ngày đi hợp lệ'); ok = false; }
      if (trip === 'roundtrip' && (!isISODate(retEl.value) || retEl.value < depEl.value)) { setErr(retField, 'Ngày về phải sau ngày đi'); ok = false; }
      if (!ok) { var firstErr = form.querySelector('.has-error input'); if (firstErr) firstErr.focus(); return; }
      var p = pax.get();
      var vals = { from: from, to: to, depart: depEl.value, 'return': trip === 'roundtrip' ? retEl.value : '', trip: trip,
        adults: p.adults, children: p.children, infants: p.infants, cabin: p.cabin };
      writeJSON(LAST_KEY, vals);
      if (opts.onSubmit) opts.onSubmit(vals);
      else window.location.href = searchUrl(vals);
    });
    return { form: form };
  }

  /* ---------- Bộ lọc dùng chung (trang Chuyến bay + Tour) ---------- */
  // Nhóm filter thu gọn được (nút có aria-controls)
  function collapsibleGroups(root) {
    root.querySelectorAll('.filter-group__head').forEach(function (btn) {
      var chev = btn.querySelector('.chev');
      if (chev) chev.outerHTML = icon('chevronDown', 'icon-sm');
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        document.getElementById(btn.getAttribute('aria-controls')).hidden = !open;
      });
    });
  }

  // Sidebar thành drawer trên mobile (<960px)
  function filterDrawer(o) {
    o.closeBtn.innerHTML = icon('x');
    function isOpen() { return o.panel.classList.contains('is-open'); }
    function set(open) {
      o.panel.classList.toggle('is-open', open);
      o.backdrop.classList.toggle('is-open', open);
      o.openBtn.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('no-scroll', open);
      if (open) { o.panel.setAttribute('role', 'dialog'); o.panel.setAttribute('aria-modal', 'true'); o.panel.focus(); }
      else { o.panel.removeAttribute('role'); o.panel.removeAttribute('aria-modal'); }
    }
    o.openBtn.addEventListener('click', function () { set(true); });
    o.closeBtn.addEventListener('click', function () { set(false); o.openBtn.focus(); });
    o.backdrop.addEventListener('click', function () { set(false); });
    o.applyBtn.addEventListener('click', function () { set(false); o.openBtn.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { set(false); o.openBtn.focus(); } });
    window.addEventListener('resize', debounce(function () { if (window.innerWidth >= 960 && isOpen()) set(false); }, 150));
  }

  // 4 chip khung giờ cất cánh
  var TIME_SLOTS = [
    { k: 'night', emoji: '🌙', range: '00:00 – 06:00', label: 'Đêm', from: 0, to: 360 },
    { k: 'morning', emoji: '🌅', range: '06:00 – 12:00', label: 'Sáng', from: 360, to: 720 },
    { k: 'afternoon', emoji: '☀️', range: '12:00 – 18:00', label: 'Chiều', from: 720, to: 1080 },
    { k: 'evening', emoji: '🌆', range: '18:00 – 24:00', label: 'Tối', from: 1080, to: 1440 }
  ];
  function timeSlotOf(hhmm) {
    var m = D.timeToMin(hhmm);
    for (var i = 0; i < TIME_SLOTS.length; i++) if (m >= TIME_SLOTS[i].from && m < TIME_SLOTS[i].to) return TIME_SLOTS[i].k;
    return 'night';
  }
  function timeChipsHTML(selected) {
    return TIME_SLOTS.map(function (t) {
      return '<button type="button" class="time-chip" data-time="' + t.k + '" aria-pressed="' + (selected.indexOf(t.k) > -1) + '">' +
        '<span aria-hidden="true">' + t.emoji + '</span><strong>' + t.range + '</strong><span>' + t.label + '</span></button>';
    }).join('');
  }

  // Thanh trượt 2 đầu. opts: { min, max, step, lo, hi, onChange(lo, hi) }
  function rangeSlider(container, opts) {
    var step = opts.step || 50000;
    container.innerHTML = '<div class="range"><div class="range__track"></div><div class="range__fill"></div>' +
      '<input type="range" aria-label="Giá thấp nhất" min="' + opts.min + '" max="' + opts.max + '" step="' + step + '" value="' + opts.lo + '">' +
      '<input type="range" aria-label="Giá cao nhất" min="' + opts.min + '" max="' + opts.max + '" step="' + step + '" value="' + opts.hi + '"></div>' +
      '<div class="range__values"><span></span><span></span></div>';
    var ins = container.querySelectorAll('input');
    var fill = container.querySelector('.range__fill');
    var vals = container.querySelectorAll('.range__values span');
    var fire = debounce(function () { opts.onChange(+ins[0].value, +ins[1].value); }, 150);
    function paint() {
      var lo = +ins[0].value, hi = +ins[1].value, span = (opts.max - opts.min) || 1;
      fill.style.left = ((lo - opts.min) / span * 100) + '%';
      fill.style.right = (100 - (hi - opts.min) / span * 100) + '%';
      vals[0].textContent = formatPrice(lo); vals[1].textContent = formatPrice(hi);
    }
    ins[0].addEventListener('input', function () { if (+ins[0].value > +ins[1].value) ins[0].value = ins[1].value; paint(); fire(); });
    ins[1].addEventListener('input', function () { if (+ins[1].value < +ins[0].value) ins[1].value = ins[0].value; paint(); fire(); });
    paint();
  }

  // Danh sách từ chuỗi "a,b,c" (lọc theo danh sách hợp lệ)
  function listParam(v, allowed) {
    if (!v) return [];
    return String(v).split(',').map(function (s) { return s.trim(); }).filter(function (s, i, arr) {
      return s && arr.indexOf(s) === i && (!allowed || allowed.indexOf(s) > -1);
    });
  }

  VNA.utils = {
    collapsibleGroups: collapsibleGroups, filterDrawer: filterDrawer,
    TIME_SLOTS: TIME_SLOTS, timeSlotOf: timeSlotOf, timeChipsHTML: timeChipsHTML,
    rangeSlider: rangeSlider, listParam: listParam,
    formatPrice: formatPrice, formatPriceShort: formatPriceShort,
    formatDate: formatDate, formatDateLong: formatDateLong, formatDayMonth: formatDayMonth, weekdayShort: weekdayShort,
    formatDuration: formatDuration, formatDurationLong: formatDurationLong,
    todayISO: todayISO, addDays: addDays, diffDays: diffDays, isISODate: isISODate,
    getParams: getParams, setParams: setParams, buildQuery: buildQuery, intParam: intParam,
    normalize: normalize, escapeHtml: escapeHtml, debounce: debounce,
    readJSON: readJSON, writeJSON: writeJSON,
    icon: icon, serviceIcon: serviceIcon, imgFallback: imgFallback,
    airlineLogo: airlineLogo, airportLabel: airportLabel, tourCard: tourCard, discountPct: discountPct,
    skeleton: skeleton, emptyState: emptyState,
    toast: toast, modal: modal, confirmBox: confirmBox,
    clampPax: clampPax, paxLabel: paxLabel, paxTotal: paxTotal, paxCounter: paxCounter, MAX_PAX: MAX_PAX,
    airportCombo: airportCombo, paxPicker: paxPicker,
    searchForm: searchForm, normalizeSearch: normalizeSearch, searchUrl: searchUrl, getLastSearch: getLastSearch
  };
})();
