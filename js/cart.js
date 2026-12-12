/* =========================================================
   cart.js — API giỏ hàng lưu bằng localStorage (VNA.cart)
   Key: vna_cart (mảng item). JSON hỏng → coi như giỏ rỗng.
   Sau mỗi thay đổi: lưu → cập nhật badge → phát 'cart:change'.
   Xem docs/09-gio-hang.md.
   ========================================================= */
(function () {
  'use strict';
  var VNA = window.VNA = window.VNA || {};
  var KEY = 'vna_cart';
  var listeners = [];

  // Đọc giỏ; dữ liệu lỗi → []
  function getAll() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      if (!Array.isArray(v)) return [];
      return v.filter(function (it) { return it && typeof it === 'object' && typeof it.key === 'string' && it.unitPrices && it.passengers; });
    } catch (e) { return []; }
  }

  // Tính thành tiền theo số khách và đơn giá
  function calcTotal(item) {
    var p = item.passengers || {}, u = item.unitPrices || {};
    return (p.adults || 0) * (u.adult || 0) + (p.children || 0) * (u.child || 0) + (p.infants || 0) * (u.infant || 0);
  }

  // Lưu + thông báo
  function save(items, bump) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* bỏ qua */ }
    updateBadge(bump);
    emit();
  }
  function emit() {
    var items = getAll();
    listeners.forEach(function (cb) { try { cb(items); } catch (e) { console.error(e); } });
    document.dispatchEvent(new CustomEvent('cart:change', { detail: { items: items } }));
  }

  // Thêm item; trùng key → cập nhật (không nhân đôi)
  function add(item) {
    var items = getAll();
    item.total = calcTotal(item);
    item.addedAt = Date.now();
    for (var i = 0; i < items.length; i++) {
      if (items[i].key === item.key) {
        items[i] = Object.assign({}, items[i], item);
        save(items, true);
        return { updated: true };
      }
    }
    items.push(item);
    save(items, true);
    return { updated: false };
  }

  function remove(key) { save(getAll().filter(function (it) { return it.key !== key; })); }

  function updatePassengers(key, passengers) {
    var items = getAll();
    items.forEach(function (it) {
      if (it.key === key) {
        it.passengers = Object.assign({}, it.passengers, passengers);
        it.total = calcTotal(it);
      }
    });
    save(items);
  }

  function clear() { save([]); }
  function count() { return getAll().length; }
  function total() { return getAll().reduce(function (s, it) { return s + calcTotal(it); }, 0); }
  function onChange(cb) { listeners.push(cb); }

  // Cập nhật số trên badge header (bump = hiệu ứng nảy)
  function updateBadge(bump) {
    var n = count();
    document.querySelectorAll('.cart-badge').forEach(function (b) {
      b.textContent = n;
      b.hidden = n === 0;
      if (bump) { b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump'); }
    });
    document.querySelectorAll('.header-cart').forEach(function (a) {
      a.setAttribute('aria-label', 'Giỏ hàng (' + n + ' mục)');
    });
  }

  // Đồng bộ giữa các tab
  window.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === null) { updateBadge(true); emit(); }
  });

  VNA.cart = {
    KEY: KEY, getAll: getAll, add: add, remove: remove, updatePassengers: updatePassengers,
    clear: clear, count: count, total: total, onChange: onChange, updateBadge: updateBadge, calcTotal: calcTotal
  };
})();
