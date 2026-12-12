/* =========================================================
   tours.js — Trang Tour: tìm từ khoá (không dấu), sidebar
   bộ lọc (sắp xếp, hãng bay, giờ cất cánh, điểm đến, số ngày,
   khoảng giá), danh sách dạng hàng / lưới. Filter ghi lên URL.
   Xem docs/07-trang-tour.md.
   ========================================================= */
(function () {
  'use strict';
  var D = VNA.data, U = VNA.utils;
  var P = U.getParams();
  var AIRLINE_CODES = D.airlines.map(function (a) { return a.code; });
  var today = U.todayISO();

  var F = {
    q: (P.q || '').trim(),
    sort: ['price_asc', 'price_desc', 'rating', 'duration'].indexOf(P.sort) > -1 ? P.sort : 'price_asc',
    airlines: U.listParam(P.airlines, AIRLINE_CODES),
    time: U.listParam(P.time, U.TIME_SLOTS.map(function (t) { return t.k; })),
    dest: P.dest === 'domestic' || P.dest === 'international' ? P.dest : '',
    days: U.listParam(P.days, ['2-3', '4-5', '6+']),
    pmin: parseInt(P.pmin, 10) || null,
    pmax: parseInt(P.pmax, 10) || null
  };
  var view = P.view === 'grid' ? 'grid' : (P.view === 'list' ? 'list' : (window.innerWidth < 768 ? 'grid' : 'list'));

  function isIntl(t) { return D.isIntlRoute(t.from, t.to); }
  function syncURL() {
    U.setParams({
      q: F.q, sort: F.sort !== 'price_asc' ? F.sort : '', airlines: F.airlines, time: F.time,
      dest: F.dest, days: F.days, pmin: F.pmin || '', pmax: F.pmax || '', view: P.view ? view : ''
    });
  }

  /* ---------- Lọc + sắp xếp ---------- */
  function matchQuery(t) {
    if (!F.q) return true;
    var a = D.getAirport(t.to), b = D.getAirport(t.from);
    var hay = U.normalize([t.name, t.operator, a.city, a.country, b.city, t.highlights.join(' ')].join(' '));
    return U.normalize(F.q).split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
  }
  function matchDays(t) {
    if (!F.days.length) return true;
    return F.days.some(function (d) { return d === '2-3' ? t.days <= 3 : d === '4-5' ? t.days >= 4 && t.days <= 5 : t.days >= 6; });
  }
  function filtered() {
    var list = D.tours.filter(function (t) {
      if (!matchQuery(t)) return false;
      if (F.airlines.length && F.airlines.indexOf(t.airline) < 0) return false;
      if (F.time.length && F.time.indexOf(U.timeSlotOf(t.departTime)) < 0) return false;
      if (F.dest === 'domestic' && isIntl(t)) return false;
      if (F.dest === 'international' && !isIntl(t)) return false;
      if (!matchDays(t)) return false;
      if (F.pmin && t.price < F.pmin) return false;
      if (F.pmax && t.price > F.pmax) return false;
      return true;
    });
    var by = {
      price_asc: function (a, b) { return a.price - b.price; },
      price_desc: function (a, b) { return b.price - a.price; },
      rating: function (a, b) { return b.rating - a.rating || b.reviews - a.reviews; },
      duration: function (a, b) { return a.days - b.days || a.price - b.price; }
    }[F.sort];
    return list.sort(by);
  }

  /* ---------- Sidebar ---------- */
  var filtersEl = document.getElementById('filters');
  U.collapsibleGroups(filtersEl);
  U.filterDrawer({
    panel: filtersEl, openBtn: document.getElementById('open-filters'),
    closeBtn: document.getElementById('close-filters'), backdrop: document.getElementById('drawer-backdrop'),
    applyBtn: document.getElementById('apply-filters')
  });

  function renderFilters() {
    // Hãng bay có trong danh sách tour
    var codes = AIRLINE_CODES.filter(function (c) { return D.tours.some(function (t) { return t.airline === c; }); });
    document.getElementById('fg-airlines').innerHTML =
      '<div class="filter-links"><button type="button" class="link-btn" data-al="all">Chọn tất cả</button><button type="button" class="link-btn" data-al="none">Bỏ chọn</button></div>' +
      codes.map(function (c) {
        var n = D.tours.filter(function (t) { return t.airline === c; }).length;
        return '<label class="check"><input type="checkbox" name="airline" value="' + c + '"' + (F.airlines.indexOf(c) > -1 ? ' checked' : '') + '>' +
          '<span class="check__text">' + U.airlineLogo(c, 'sm') + U.escapeHtml(D.getAirline(c).name) + '</span><span class="check__meta">(' + n + ')</span></label>';
      }).join('');
    document.getElementById('time-chips').innerHTML = U.timeChipsHTML(F.time);
    filtersEl.querySelectorAll('input[name=sort]').forEach(function (r) { r.checked = r.value === F.sort; });
    filtersEl.querySelectorAll('input[name=dest]').forEach(function (r) { r.checked = r.value === F.dest; });
    filtersEl.querySelectorAll('input[name=days]').forEach(function (r) { r.checked = F.days.indexOf(r.value) > -1; });
    filtersEl.querySelector('[data-count="domestic"]').textContent = '(' + D.tours.filter(function (t) { return !isIntl(t); }).length + ')';
    filtersEl.querySelector('[data-count="international"]').textContent = '(' + D.tours.filter(isIntl).length + ')';
    document.getElementById('sort-select').value = F.sort;

    // Khoảng giá theo toàn bộ tour
    var prices = D.tours.map(function (t) { return t.price; });
    var lo = Math.floor(Math.min.apply(null, prices) / 500000) * 500000;
    var hi = Math.ceil(Math.max.apply(null, prices) / 500000) * 500000;
    U.rangeSlider(document.getElementById('fg-price'), {
      min: lo, max: hi, step: 500000,
      lo: F.pmin ? Math.max(lo, Math.min(F.pmin, hi)) : lo, hi: F.pmax ? Math.min(hi, Math.max(F.pmax, lo)) : hi,
      onChange: function (l, h) { F.pmin = l > lo ? l : null; F.pmax = h < hi ? h : null; update(); }
    });
  }

  function checkedValues(name) {
    return Array.prototype.map.call(filtersEl.querySelectorAll('input[name=' + name + ']:checked'), function (c) { return c.value; });
  }
  filtersEl.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'sort') { F.sort = t.value; document.getElementById('sort-select').value = F.sort; }
    else if (t.name === 'dest') F.dest = t.value;
    else if (t.name === 'days') F.days = checkedValues('days');
    else if (t.name === 'airline') F.airlines = checkedValues('airline');
    else return;
    update();
  });
  filtersEl.addEventListener('click', function (e) {
    var chip = e.target.closest('.time-chip');
    var al = e.target.closest('[data-al]');
    if (chip) {
      var k = chip.getAttribute('data-time'), i = F.time.indexOf(k);
      if (i > -1) F.time.splice(i, 1); else F.time.push(k);
      chip.setAttribute('aria-pressed', String(i < 0));
      update();
    } else if (al) {
      var all = al.getAttribute('data-al') === 'all';
      filtersEl.querySelectorAll('input[name=airline]').forEach(function (c) { c.checked = all; });
      F.airlines = all ? checkedValues('airline') : [];
      update();
    }
  });
  document.getElementById('sort-select').addEventListener('change', function (e) {
    F.sort = e.target.value;
    filtersEl.querySelectorAll('input[name=sort]').forEach(function (r) { r.checked = r.value === F.sort; });
    update();
  });
  function clearFilters() {
    F.q = ''; F.sort = 'price_asc'; F.airlines = []; F.time = []; F.dest = ''; F.days = []; F.pmin = F.pmax = null;
    document.getElementById('tour-q').value = '';
    renderFilters(); update();
  }
  document.getElementById('clear-filters').addEventListener('click', clearFilters);

  /* ---------- Ô tìm từ khoá ---------- */
  var qInput = document.getElementById('tour-q');
  qInput.value = F.q;
  var onType = U.debounce(function () { F.q = qInput.value.trim(); update(); }, 250);
  qInput.addEventListener('input', onType);
  document.getElementById('tour-search').addEventListener('submit', function (e) {
    e.preventDefault(); F.q = qInput.value.trim(); update();
    document.querySelector('.results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---------- Kiểu xem Lưới / Danh sách ---------- */
  var viewBtns = document.querySelectorAll('[data-view]');
  viewBtns.forEach(function (b) {
    b.innerHTML = U.icon(b.getAttribute('data-view') === 'grid' ? 'grid' : 'list');
    b.addEventListener('click', function () { view = b.getAttribute('data-view'); P.view = view; syncURL(); renderList(); });
  });

  /* ---------- Thẻ tour dạng hàng ---------- */
  function upcomingDates(t) { return t.departDates.filter(function (d) { return d >= today; }); }
  function tourRow(t) {
    var al = D.getAirline(t.airline), ac = D.getAircraft(t.aircraft);
    var dates = upcomingDates(t);
    var off = U.discountPct(t);
    var arr = D.minToTime(D.timeToMin(t.departTime) + t.flightMinutes);
    return '<a class="tour-row" href="tour-detail.html?id=' + t.id + '">' +
      '<div class="tour-row__media"><img src="' + t.image + '" data-fallback="' + t.imageFallback + '" onerror="VNA.utils.imgFallback(this)" alt="' + U.escapeHtml(t.name) + '" width="600" height="400" loading="lazy">' +
        (off ? '<span class="chip chip--danger tour-card__off">-' + off + '%</span>' : '') + '</div>' +
      '<div class="tour-row__body">' +
        '<div class="tour-row__top">' + (t.tags[0] ? '<span class="chip">' + U.escapeHtml(t.tags[0]) + '</span>' : '<span></span>') +
          '<span class="rating">' + U.icon('star', 'icon-sm') + t.rating + ' <small>(' + t.reviews + ')</small></span></div>' +
        '<h3 class="tour-row__title">' + U.escapeHtml(t.name) + '</h3>' +
        '<ul class="tour-row__info">' +
          '<li>' + U.icon('building', 'icon-sm') + U.escapeHtml(t.operator) + ' · ' + U.icon('clock', 'icon-sm') + t.days + ' ngày ' + t.nights + ' đêm</li>' +
          '<li>' + U.airlineLogo(t.airline, 'sm') + U.escapeHtml(al.name) + ' · ' + ac.name + '</li>' +
          '<li>' + U.icon('takeoff', 'icon-sm') + t.from + ' ' + t.departTime + ' → ' + t.to + ' ' + arr + ' · bay ' + U.formatDuration(t.flightMinutes) + '</li>' +
          '<li>' + U.icon('calendar', 'icon-sm') + 'Khởi hành: ' + (dates.length ? dates.slice(0, 3).map(U.formatDayMonth).join(', ') + (dates.length > 3 ? ' <span class="chip chip--neutral">+' + (dates.length - 3) + '</span>' : '') : 'Đang cập nhật') + '</li>' +
        '</ul>' +
        '<ul class="tour-row__services">' + t.services.slice(0, 4).map(function (s) { return '<li class="chip chip--success">' + U.icon('check', 'icon-sm') + U.escapeHtml(s) + '</li>'; }).join('') + '</ul>' +
      '</div>' +
      '<div class="tour-row__price">' +
        (t.oldPrice ? '<span class="price-old">' + U.formatPrice(t.oldPrice) + '</span>' : '') +
        '<span class="price">' + U.formatPrice(t.price) + '</span><span class="price-unit">/khách</span>' +
        '<span class="btn btn-primary btn-sm">Xem chi tiết</span>' +
      '</div></a>';
  }

  /* ---------- Render ---------- */
  var listEl = document.getElementById('tour-list');
  function activeCount() {
    return (F.airlines.length ? 1 : 0) + (F.time.length ? 1 : 0) + (F.dest ? 1 : 0) + (F.days.length ? 1 : 0) + (F.pmin || F.pmax ? 1 : 0);
  }
  function renderList() {
    var res = filtered();
    document.getElementById('results-title').textContent = res.length + ' tour phù hợp' + (F.q ? ' với “' + F.q + '”' : '');
    var n = activeCount();
    document.getElementById('open-filters').innerHTML = U.icon('filter', 'icon-sm') + 'Bộ lọc' + (n ? ' <span class="filter-count">' + n + '</span>' : '');
    document.getElementById('apply-filters').textContent = 'Xem ' + res.length + ' kết quả';
    viewBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === view)); });
    if (!res.length) {
      listEl.innerHTML = U.emptyState({ icon: 'pin', title: 'Chưa có tour phù hợp', text: 'Thử từ khoá khác hoặc bỏ bớt điều kiện lọc.', actions: '<button type="button" class="btn btn-primary" data-clear>Xoá bộ lọc</button>' });
      return;
    }
    listEl.innerHTML = view === 'grid'
      ? '<div class="tour-grid">' + res.map(U.tourCard).join('') + '</div>'
      : '<div class="tour-rows">' + res.map(tourRow).join('') + '</div>';
  }
  listEl.addEventListener('click', function (e) { if (e.target.closest('[data-clear]')) clearFilters(); });

  function update() { syncURL(); renderList(); }

  renderFilters();
  syncURL();
  listEl.innerHTML = U.skeleton(4);
  setTimeout(renderList, 400);
})();
