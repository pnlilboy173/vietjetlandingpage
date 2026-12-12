/* =========================================================
   cart-page.js — Trang Giỏ hàng: danh sách theo nhóm (vé máy
   bay / tour), sửa số khách, xoá có xác nhận, tóm tắt đơn
   sticky, modal Đặt ngay (demo), giỏ rỗng, thanh đáy mobile.
   Xem docs/09-gio-hang.md.
   ========================================================= */
(function () {
  'use strict';
  var D = VNA.data, U = VNA.utils, C = VNA.cart;
  var root = document.getElementById('cart-root');

  /* ---------- Một dòng item ---------- */
  function itemHTML(it) {
    var media;
    if (it.type === 'tour') {
      media = '<img class="cart-item__img" src="' + U.escapeHtml(it.image) + '"' + (it.imageFallback ? ' data-fallback="' + U.escapeHtml(it.imageFallback) + '" onerror="VNA.utils.imgFallback(this)"' : '') + ' alt="' + U.escapeHtml(it.title) + '" width="120" height="80" loading="lazy">';
    } else {
      media = '<span class="cart-item__logo">' + (D.getAirline(it.airline || String(it.refId).slice(0, 2)) ? U.airlineLogo(it.airline || String(it.refId).slice(0, 2), 'lg') : U.icon('plane', 'icon-lg')) + '</span>';
    }
    var u = it.unitPrices;
    return '<article class="card cart-item" data-key="' + U.escapeHtml(it.key) + '">' +
      media +
      '<div class="cart-item__body">' +
        '<h3 class="cart-item__title"><a href="' + U.escapeHtml(it.link) + '">' + U.escapeHtml(it.title) + '</a></h3>' +
        '<p class="cart-item__sub">' + U.escapeHtml(it.subtitle) + '</p>' +
        (it.fareLabel ? '<span class="chip">' + U.escapeHtml(it.fareLabel) + '</span>' : '') +
        '<div class="cart-item__pax" data-pax></div>' +
        '<p class="text-small text-muted cart-item__unit">Người lớn ' + U.formatPrice(u.adult) + ' · Trẻ em ' + U.formatPrice(u.child) + (it.type === 'flight' ? ' · Em bé ' + U.formatPrice(u.infant) : '') + '</p>' +
      '</div>' +
      '<div class="cart-item__side">' +
        '<span class="text-small text-muted">Thành tiền</span>' +
        '<strong class="price" data-line-total>' + U.formatPrice(C.calcTotal(it)) + '</strong>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-remove>' + U.icon('trash', 'icon-sm') + 'Xoá</button>' +
      '</div>' +
    '</article>';
  }

  function groupHTML(title, iconName, items) {
    if (!items.length) return '';
    return '<section class="cart-group"><h2 class="cart-group__title">' + U.icon(iconName) + title + ' <small>(' + items.length + ')</small></h2>' +
      items.map(itemHTML).join('') + '</section>';
  }

  function sum(items) { return items.reduce(function (s, it) { return s + C.calcTotal(it); }, 0); }

  /* ---------- Render toàn trang ---------- */
  function render() {
    var items = C.getAll();
    document.getElementById('cart-count').textContent = items.length ? '(' + items.length + ' mục)' : '';
    document.body.classList.toggle('has-mobile-bar', items.length > 0);
    if (!items.length) {
      root.innerHTML = U.emptyState({
        icon: 'cart', title: 'Giỏ hàng đang trống', text: 'Hãy chọn chuyến bay hoặc tour bạn yêu thích.',
        actions: '<a class="btn btn-primary" href="flights.html">Tìm chuyến bay</a><a class="btn btn-outline" href="tours.html">Xem tour</a>'
      });
      return;
    }
    var flights = items.filter(function (i) { return i.type === 'flight'; });
    var tours = items.filter(function (i) { return i.type !== 'flight'; });
    root.innerHTML = '<div class="detail-grid">' +
      '<div class="detail-main">' + groupHTML('Vé máy bay', 'plane', flights) + groupHTML('Tour du lịch', 'pin', tours) + '</div>' +
      '<aside class="detail-aside"><div class="card summary">' +
        '<h2 class="summary__title">Tóm tắt đơn hàng</h2>' +
        '<dl class="summary__lines">' +
          (flights.length ? '<div><dt>Vé máy bay (' + flights.length + ')</dt><dd data-sub="flight">' + U.formatPrice(sum(flights)) + '</dd></div>' : '') +
          (tours.length ? '<div><dt>Tour du lịch (' + tours.length + ')</dt><dd data-sub="tour">' + U.formatPrice(sum(tours)) + '</dd></div>' : '') +
          '<div><dt>Thuế, phí</dt><dd>Đã bao gồm</dd></div></dl>' +
        '<div class="summary__total"><span>Tổng cộng</span><strong class="price price--lg" data-grand>' + U.formatPrice(C.total()) + '</strong></div>' +
        '<button type="button" class="btn btn-primary btn-block btn-lg" data-checkout>Đặt ngay</button>' +
        '<a class="btn btn-ghost btn-block" href="index.html">Tiếp tục mua sắm</a>' +
      '</div></aside></div>' +
      '<div class="mobile-bar"><div><span class="mobile-bar__label">Tổng cộng</span><br><strong class="price" data-grand>' + U.formatPrice(C.total()) + '</strong></div>' +
        '<button type="button" class="btn btn-primary" data-checkout>Đặt ngay</button></div>';

    // Bộ đếm số khách cho từng item
    root.querySelectorAll('.cart-item').forEach(function (row) {
      var key = row.getAttribute('data-key');
      var it = items.filter(function (x) { return x.key === key; })[0];
      U.paxCounter(row.querySelector('[data-pax]'), {
        pax: it.passengers, showInfants: it.type === 'flight',
        onChange: function (p) {
          C.updatePassengers(key, it.type === 'flight' ? p : { adults: p.adults, children: p.children });
        }
      });
    });
  }

  // Cập nhật số tiền tại chỗ (không dựng lại để giữ focus nút −/+)
  function refreshTotals() {
    var items = C.getAll();
    if (!items.length || root.querySelectorAll('.cart-item').length !== items.length) { render(); return; }
    items.forEach(function (it) {
      var row = root.querySelector('.cart-item[data-key="' + (window.CSS && CSS.escape ? CSS.escape(it.key) : it.key) + '"]');
      if (row) row.querySelector('[data-line-total]').textContent = U.formatPrice(C.calcTotal(it));
    });
    var f = root.querySelector('[data-sub="flight"]'), t = root.querySelector('[data-sub="tour"]');
    if (f) f.textContent = U.formatPrice(sum(items.filter(function (i) { return i.type === 'flight'; })));
    if (t) t.textContent = U.formatPrice(sum(items.filter(function (i) { return i.type !== 'flight'; })));
    root.querySelectorAll('[data-grand]').forEach(function (el) { el.textContent = U.formatPrice(C.total()); });
  }
  C.onChange(refreshTotals);

  /* ---------- Xoá + Đặt ngay ---------- */
  root.addEventListener('click', function (e) {
    var rm = e.target.closest('[data-remove]');
    if (rm) {
      var key = rm.closest('.cart-item').getAttribute('data-key');
      U.confirmBox('Xoá khỏi giỏ hàng?', 'Mục này sẽ bị xoá khỏi giỏ hàng của bạn.', 'Xoá', function (yes) {
        if (yes) { C.remove(key); render(); U.toast('Đã xoá khỏi giỏ hàng'); }
      });
    }
    if (e.target.closest('[data-checkout]')) openCheckout();
  });

  // Modal form đặt hàng (demo, không gửi dữ liệu)
  function openCheckout() {
    var m = U.modal({
      title: 'Thông tin liên hệ',
      html: '<form class="checkout-form" novalidate>' +
        '<p class="text-small text-muted">Tổng thanh toán: <strong class="text-accent">' + U.formatPrice(C.total()) + '</strong></p>' +
        '<div class="field" data-f="name"><label class="field__label" for="co-name">Họ và tên *</label><input class="input" id="co-name" autocomplete="name"><div class="field__error"></div></div>' +
        '<div class="field" data-f="phone"><label class="field__label" for="co-phone">Số điện thoại *</label><input class="input" id="co-phone" type="tel" autocomplete="tel" inputmode="tel"><div class="field__error"></div></div>' +
        '<div class="field" data-f="email"><label class="field__label" for="co-email">Email *</label><input class="input" id="co-email" type="email" autocomplete="email"><div class="field__error"></div></div>' +
        '<p class="text-small text-muted">Đây là website demo: không có thanh toán và dữ liệu không được gửi đi.</p>' +
        '<div class="modal__actions"><button type="button" class="btn btn-ghost" data-cancel>Huỷ</button><button type="submit" class="btn btn-primary">Xác nhận</button></div>' +
      '</form>'
    });
    var form = m.box.querySelector('form');
    m.box.querySelector('[data-cancel]').addEventListener('click', m.close);
    function setErr(k, msg) {
      var f = form.querySelector('[data-f="' + k + '"]');
      f.classList.toggle('has-error', !!msg);
      f.querySelector('.field__error').textContent = msg || '';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('#co-name').value.trim();
      var phone = form.querySelector('#co-phone').value.replace(/[\s.-]/g, '');
      var email = form.querySelector('#co-email').value.trim();
      var ok = true;
      setErr('name', name.length >= 2 ? '' : 'Vui lòng nhập họ và tên'); if (name.length < 2) ok = false;
      var phoneOk = /^(\+?84|0)\d{9,10}$/.test(phone);
      setErr('phone', phoneOk ? '' : 'Số điện thoại không hợp lệ (VD: 0912345678)'); if (!phoneOk) ok = false;
      var mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      setErr('email', mailOk ? '' : 'Email không hợp lệ'); if (!mailOk) ok = false;
      if (!ok) { form.querySelector('.has-error input').focus(); return; }
      m.close();
      showSuccess();
    });
  }

  function showSuccess() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', code = 'VNA';
    for (var i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    C.clear();
    render();
    U.modal({
      title: 'Đặt hàng thành công!', size: 'sm',
      html: '<div class="success-box"><div class="empty__icon">' + U.icon('check') + '</div>' +
        '<p>Mã đơn hàng của bạn</p><p class="success-box__code">' + code + '</p>' +
        '<p class="text-small text-muted">Đây là website demo, đơn hàng không được xử lý thật.</p>' +
        '<a class="btn btn-primary btn-block" href="index.html">Về trang chủ</a></div>'
    });
  }

  render();
})();
