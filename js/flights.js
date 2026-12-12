/* =========================================================
   flights.js — Trang Chuyến bay: thanh tìm kiếm thu gọn,
   dải 7 ngày, sidebar bộ lọc (ghi lên URL), danh sách thẻ
   chuyến bay, luồng chọn chiều đi / chiều về, drawer mobile.
   Xem docs/05-trang-chuyen-bay.md.
   ========================================================= */
(function () {
  'use strict';
  var D = VNA.data, U = VNA.utils;
  var PAGE_SIZE = 10;
  var OUT_KEY = 'vna_outbound';

  /* ---------- Đọc tham số URL ---------- */
  var P = U.getParams();
  var S = U.normalizeSearch(P); // from, to, depart, return, trip, adults, children, infants, cabin
  // Vào từ logo hãng chỉ bay quốc tế (không có from/to) → tuyến tới sân bay gốc của hãng
  var preAirline = D.getAirline(P.airline);
  if (preAirline && preAirline.hub && !P.from && !P.to) { S.from = 'HAN'; S.to = preAirline.hub; }

  var AIRLINE_CODES = D.airlines.map(function (a) { return a.code; });
  var F = {
    sort: ['price_asc', 'price_desc', 'depart', 'duration'].indexOf(P.sort) > -1 ? P.sort : 'price_asc',
    stops: U.listParam(P.stops, ['0', '1', 'multi']),
    airlines: U.listParam(P.airlines || (preAirline ? preAirline.code : ''), AIRLINE_CODES),
    time: U.listParam(P.time, U.TIME_SLOTS.map(function (t) { return t.k; })),
    pmin: parseInt(P.pmin, 10) || null,
    pmax: parseInt(P.pmax, 10) || null
  };

  var leg = 'out';          // 'out' = chiều đi, 'ret' = chiều về
  var shown = PAGE_SIZE;    // số thẻ đang hiện
  var firstLoad = true;

  // Chiều đi đã chọn (sessionStorage) – chỉ dùng nếu khớp tìm kiếm hiện tại
  function getOutbound() {
    try {
      var o = JSON.parse(sessionStorage.getItem(OUT_KEY));
      if (o && o.from === S.from && o.to === S.to && o.depart === S.depart) return D.getFlightById(o.id);
    } catch (e) { /* bỏ qua */ }
    return null;
  }
  function setOutbound(f) {
    try {
      if (f) sessionStorage.setItem(OUT_KEY, JSON.stringify({ id: f.id, from: S.from, to: S.to, depart: S.depart }));
      else sessionStorage.removeItem(OUT_KEY);
    } catch (e) { /* bỏ qua */ }
  }
  if (S.trip === 'roundtrip' && getOutbound()) leg = 'ret';

  /* ---------- Ghi trạng thái lên URL ---------- */
  function syncURL() {
    U.setParams({
      from: S.from, to: S.to, depart: S.depart, 'return': S.trip === 'roundtrip' ? S['return'] : '', trip: S.trip,
      adults: S.adults, children: S.children, infants: S.infants, cabin: S.cabin,
      sort: F.sort !== 'price_asc' ? F.sort : '', stops: F.stops, airlines: F.airlines, time: F.time,
      pmin: F.pmin || '', pmax: F.pmax || ''
    });
  }

  /* ---------- Dữ liệu theo chiều đang xem ---------- */
  function legInfo() {
    return leg === 'ret'
      ? { from: S.to, to: S.from, date: S['return'] }
      : { from: S.from, to: S.to, date: S.depart };
  }
  function priceOf(f) { return D.lowestPrice(f, S.cabin); }
  // Danh sách gốc của chiều đang xem (đã bỏ chuyến không có hạng đang chọn)
  function baseList() {
    var L = legInfo();
    return D.getFlights(L.from, L.to, L.date).filter(function (f) { return priceOf(f) !== null; });
  }
  function priceBounds(list) {
    if (!list.length) return { lo: 0, hi: 0 };
    var ps = list.map(priceOf);
    return { lo: Math.floor(Math.min.apply(null, ps) / 50000) * 50000, hi: Math.ceil(Math.max.apply(null, ps) / 50000) * 50000 };
  }

  // Lọc: AND giữa các nhóm, OR trong cùng nhóm
  function applyFilters(list) {
    return list.filter(function (f) {
      if (F.stops.length) {
        var okS = F.stops.some(function (s) { return s === '0' ? f.stops === 0 : s === '1' ? f.stops === 1 : f.stops >= 1; });
        if (!okS) return false;
      }
      if (F.airlines.length && F.airlines.indexOf(f.airline) < 0) return false;
      if (F.time.length && F.time.indexOf(U.timeSlotOf(f.departTime)) < 0) return false;
      var p = priceOf(f);
      if (F.pmin && p < F.pmin) return false;
      if (F.pmax && p > F.pmax) return false;
      return true;
    });
  }
  function sortList(list) {
    var by = {
      price_asc: function (a, b) { return priceOf(a) - priceOf(b); },
      price_desc: function (a, b) { return priceOf(b) - priceOf(a); },
      depart: function (a, b) { return D.timeToMin(a.departTime) - D.timeToMin(b.departTime); },
      duration: function (a, b) { return a.durationMin - b.durationMin; }
    }[F.sort];
    return list.slice().sort(by);
  }

  /* ---------- Thanh tìm kiếm thu gọn + "Đổi tìm kiếm" ---------- */
  var panel = document.getElementById('search-panel');
  var toggleBtn = document.getElementById('toggle-search');
  function renderSummary() {
    var dates = U.formatDayMonth(S.depart) + (S.trip === 'roundtrip' ? ' – ' + U.formatDayMonth(S['return']) : '');
    var paxN = U.paxTotal(S);
    document.getElementById('search-summary').innerHTML =
      '<strong class="search-summary__route">' + S.from + ' ' + U.icon(S.trip === 'roundtrip' ? 'swap' : 'arrowRight', 'icon-sm') + ' ' + S.to + '</strong>' +
      '<span>' + U.icon('calendar', 'icon-sm') + dates + '</span>' +
      '<span>' + U.icon('user', 'icon-sm') + paxN + ' khách</span>' +
      '<span>' + U.icon('seat', 'icon-sm') + (S.cabin === 'business' ? 'Thương gia' : 'Phổ thông') + '</span>';
  }
  function buildSearchPanel() {
    U.searchForm(panel, {
      values: S,
      onSubmit: function (v) {
        var keepCabin = v.cabin;
        S = U.normalizeSearch(v); S.cabin = keepCabin;
        leg = 'out'; setOutbound(null); F.pmin = F.pmax = null;
        panel.hidden = true; toggleBtn.setAttribute('aria-expanded', 'false');
        refresh(true);
      }
    });
  }
  toggleBtn.addEventListener('click', function () {
    var open = panel.hidden;
    if (open) buildSearchPanel(); // dựng lại để lấy giá trị hiện tại
    panel.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
  });

  /* ---------- Dải 7 ngày ---------- */
  function renderDateStrip() {
    var L = legInfo();
    var today = U.todayISO();
    var minDate = leg === 'ret' ? S.depart : today;
    var html = '<button type="button" class="date-strip__nav" data-shift="-1" aria-label="Ngày trước">' + U.icon('chevronLeft') + '</button><div class="date-strip__days">';
    for (var i = -3; i <= 3; i++) {
      var d = U.addDays(L.date, i);
      if (d < minDate) continue;
      var list = D.getFlights(L.from, L.to, d).filter(function (f) { return priceOf(f) !== null; });
      var low = list.length ? Math.min.apply(null, list.map(priceOf)) : 0;
      var cur = d === L.date;
      html += '<button type="button" class="date-cell' + (cur ? ' is-active' : '') + '" data-date="' + d + '"' + (cur ? ' aria-current="date"' : '') + ' aria-label="' + U.formatDate(d) + (low ? ', từ ' + U.formatPrice(low) : '') + '">' +
        '<span class="date-cell__day">' + U.weekdayShort(d) + ' ' + U.formatDayMonth(d) + '</span>' +
        '<span class="date-cell__price">' + (low ? U.formatPriceShort(low) : '—') + '</span></button>';
    }
    html += '</div><button type="button" class="date-strip__nav" data-shift="1" aria-label="Ngày sau">' + U.icon('chevronRight') + '</button>';
    var strip = document.getElementById('date-strip');
    strip.innerHTML = html;
    var prev = strip.querySelector('[data-shift="-1"]');
    prev.disabled = U.addDays(L.date, -1) < minDate;
    // Cuộn ngang để ô ngày đang chọn nằm giữa (mobile)
    var days = strip.querySelector('.date-strip__days'), act = strip.querySelector('.date-cell.is-active');
    if (act) days.scrollLeft = act.offsetLeft - days.offsetLeft - (days.clientWidth - act.offsetWidth) / 2;
  }
  function changeLegDate(d) {
    if (leg === 'ret') {
      S['return'] = d;
    } else {
      S.depart = d;
      if (S.trip === 'roundtrip' && S['return'] < d) S['return'] = U.addDays(d, 5);
      setOutbound(null);
    }
    F.pmin = F.pmax = null;
    refresh(true);
  }
  document.getElementById('date-strip').addEventListener('click', function (e) {
    var cell = e.target.closest('[data-date]');
    var nav = e.target.closest('[data-shift]');
    if (cell) changeLegDate(cell.getAttribute('data-date'));
    else if (nav && !nav.disabled) changeLegDate(U.addDays(legInfo().date, +nav.getAttribute('data-shift')));
  });

  /* ---------- Tab chiều đi / chiều về ---------- */
  function renderLegTabs() {
    var tabs = document.getElementById('leg-tabs');
    var picked = document.getElementById('outbound-picked');
    if (S.trip !== 'roundtrip') { tabs.hidden = true; picked.hidden = true; return; }
    var ob = getOutbound();
    tabs.hidden = false;
    tabs.innerHTML =
      '<button type="button" role="tab" class="leg-tab" data-leg="out" aria-selected="' + (leg === 'out') + '">' +
        '<small>Chiều đi' + (ob ? ' ✓' : '') + '</small><strong>' + S.from + ' → ' + S.to + ', ' + U.formatDayMonth(S.depart) + '</strong></button>' +
      '<button type="button" role="tab" class="leg-tab" data-leg="ret" aria-selected="' + (leg === 'ret') + '"' + (ob ? '' : ' disabled title="Chọn chiều đi trước"') + '>' +
        '<small>Chiều về</small><strong>' + S.to + ' → ' + S.from + ', ' + U.formatDayMonth(S['return']) + '</strong></button>';
    if (ob && leg === 'ret') {
      picked.hidden = false;
      picked.innerHTML = U.icon('check') + '<span>Chiều đi đã chọn: <strong>' + ob.flightNo + ' ' + ob.departTime + ' – ' + ob.arriveTime + '</strong> · ' + U.formatDate(ob.date) + '</span>' +
        '<button type="button" class="link-btn" id="change-outbound">Đổi</button>';
    } else picked.hidden = true;
  }
  document.getElementById('leg-tabs').addEventListener('click', function (e) {
    var t = e.target.closest('[data-leg]');
    if (!t || t.disabled) return;
    switchLeg(t.getAttribute('data-leg'));
  });
  document.getElementById('outbound-picked').addEventListener('click', function (e) {
    if (e.target.id === 'change-outbound') switchLeg('out');
  });
  function switchLeg(l) {
    if (l === leg) return;
    leg = l; F.pmin = F.pmax = null;
    refresh(true);
    document.querySelector('.results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- Sidebar bộ lọc ---------- */
  var filtersEl = document.getElementById('filters');
  U.collapsibleGroups(filtersEl);
  U.filterDrawer({
    panel: filtersEl, openBtn: document.getElementById('open-filters'),
    closeBtn: document.getElementById('close-filters'), backdrop: document.getElementById('drawer-backdrop'),
    applyBtn: document.getElementById('apply-filters')
  });

  // Phần bộ lọc phụ thuộc dữ liệu (số lượng, hãng, khoảng giá)
  function renderDynamicFilters() {
    var base = baseList();
    // Điểm dừng
    var nDirect = base.filter(function (f) { return f.stops === 0; }).length;
    var nStop = base.length - nDirect;
    document.getElementById('fg-stops').innerHTML = [
      ['0', 'Bay thẳng', nDirect], ['1', '1 điểm dừng', nStop], ['multi', 'Nhiều thành phố', nStop]
    ].map(function (s) {
      return '<label class="check"><input type="checkbox" name="stops" value="' + s[0] + '"' + (F.stops.indexOf(s[0]) > -1 ? ' checked' : '') + '>' +
        '<span class="check__text">' + s[1] + '</span><span class="check__meta">(' + s[2] + ')</span></label>';
    }).join('') + '<p class="filter-hint">“Nhiều thành phố”: chuyến nối chuyến qua thành phố khác.</p>';

    // Hãng bay có trong kết quả (+ hãng đang được chọn từ URL)
    var codes = [];
    base.forEach(function (f) { if (codes.indexOf(f.airline) < 0) codes.push(f.airline); });
    F.airlines.forEach(function (c) { if (codes.indexOf(c) < 0) codes.push(c); });
    codes.sort(function (a, b) { return AIRLINE_CODES.indexOf(a) - AIRLINE_CODES.indexOf(b); });
    var alHtml = '<div class="filter-links"><button type="button" class="link-btn" data-al="all">Chọn tất cả</button><button type="button" class="link-btn" data-al="none">Bỏ chọn</button></div>';
    alHtml += codes.map(function (c) {
      var al = D.getAirline(c);
      var fl = base.filter(function (f) { return f.airline === c; });
      var low = fl.length ? Math.min.apply(null, fl.map(priceOf)) : 0;
      return '<label class="check"><input type="checkbox" name="airline" value="' + c + '"' + (F.airlines.indexOf(c) > -1 ? ' checked' : '') + '>' +
        '<span class="check__text">' + U.airlineLogo(c, 'sm') + U.escapeHtml(al.name) + '</span>' +
        '<span class="check__meta">' + (low ? 'từ ' + U.formatPrice(low) : 'Không có chuyến') + '</span></label>';
    }).join('');
    document.getElementById('fg-airlines').innerHTML = codes.length ? alHtml : '<p class="text-muted text-small">Không có hãng phù hợp</p>';

    // Khoảng giá
    var b = priceBounds(base);
    var priceBox = document.getElementById('fg-price');
    if (b.hi > b.lo) {
      var lo = F.pmin ? Math.max(b.lo, Math.min(F.pmin, b.hi)) : b.lo;
      var hi = F.pmax ? Math.min(b.hi, Math.max(F.pmax, b.lo)) : b.hi;
      U.rangeSlider(priceBox, {
        min: b.lo, max: b.hi, step: 50000, lo: lo, hi: hi,
        onChange: function (l, h) { F.pmin = l > b.lo ? l : null; F.pmax = h < b.hi ? h : null; update(); }
      });
    } else priceBox.innerHTML = '<p class="text-muted text-small">Chưa đủ dữ liệu</p>';
  }

  // Đồng bộ các ô radio / chip theo trạng thái
  function syncStaticFilters() {
    filtersEl.querySelectorAll('input[name=sort]').forEach(function (r) { r.checked = r.value === F.sort; });
    filtersEl.querySelectorAll('input[name=trip]').forEach(function (r) { r.checked = r.value === S.trip; });
    filtersEl.querySelectorAll('input[name=cabin]').forEach(function (r) { r.checked = r.value === S.cabin; });
    document.getElementById('sort-select').value = F.sort;
    document.getElementById('time-chips').innerHTML = U.timeChipsHTML(F.time);
  }

  filtersEl.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'sort') { F.sort = t.value; update(); }
    else if (t.name === 'trip') {
      S.trip = t.value;
      if (S.trip === 'roundtrip' && !S['return']) S['return'] = U.addDays(S.depart, 5);
      if (S.trip === 'oneway') { leg = 'out'; setOutbound(null); }
      refresh(false);
    }
    else if (t.name === 'cabin') { S.cabin = t.value; F.pmin = F.pmax = null; refresh(false); }
    else if (t.name === 'stops') { F.stops = checkedValues('stops'); update(); }
    else if (t.name === 'airline') { F.airlines = checkedValues('airline'); update(); }
  });
  filtersEl.addEventListener('click', function (e) {
    var chip = e.target.closest('.time-chip');
    var al = e.target.closest('[data-al]');
    if (chip) {
      var k = chip.getAttribute('data-time');
      var i = F.time.indexOf(k);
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
  function checkedValues(name) {
    return Array.prototype.map.call(filtersEl.querySelectorAll('input[name=' + name + ']:checked'), function (c) { return c.value; });
  }
  document.getElementById('sort-select').addEventListener('change', function (e) {
    F.sort = e.target.value; syncStaticFilters(); update();
  });
  function clearFilters() {
    F.sort = 'price_asc'; F.stops = []; F.airlines = []; F.time = []; F.pmin = F.pmax = null;
    S.cabin = 'economy';
    refresh(false);
  }
  document.getElementById('clear-filters').addEventListener('click', clearFilters);

  // Số nhóm filter đang bật
  function activeFilterCount() {
    return (F.stops.length ? 1 : 0) + (F.airlines.length ? 1 : 0) + (F.time.length ? 1 : 0) +
      (S.cabin === 'business' ? 1 : 0) + (F.pmin || F.pmax ? 1 : 0);
  }

  /* ---------- Thẻ chuyến bay ---------- */
  var SERVICE_LABEL = {
    baggage: ['bag', 'Ký gửi 23kg'], meal: ['meal', 'Suất ăn'], entertainment: ['screen', 'Giải trí'],
    wifi: ['wifi', 'Wifi'], carryon: ['bag', 'Hành lý xách tay 7kg']
  };
  function flightNoLabel(no) { return no.replace(/^([A-Z]{2})(\d+)$/, '$1 $2'); }
  function flightCard(f, badges) {
    var al = D.getAirline(f.airline), ac = D.getAircraft(f.aircraft);
    var price = priceOf(f);
    var nPax = U.paxTotal(S);
    var total = price * S.adults + Math.round(price * D.paxRates.child) * S.children + Math.round(price * D.paxRates.infant) * S.infants;
    var fromA = D.getAirport(f.from), toA = D.getAirport(f.to);
    var stopText = f.stops ? '1 điểm dừng · ' + f.via : 'Bay thẳng';
    var showVia = f.stops && F.stops.indexOf('multi') > -1;
    var detailId = 'fd-' + f.id;
    return '<article class="flight-card" data-id="' + f.id + '">' +
      (badges.length ? '<div class="flight-card__badges">' + badges.map(function (b) { return '<span class="chip chip--solid">' + b + '</span>'; }).join('') + '</div>' : '') +
      '<div class="flight-card__main">' +
        '<div class="flight-card__airline">' + U.airlineLogo(f.airline) +
          '<div><strong>' + U.escapeHtml(al.name) + '</strong><small>' + flightNoLabel(f.flightNo) + ' · ' + ac.name + '</small></div></div>' +
        '<div class="flight-card__route">' +
          '<div class="ft"><strong>' + f.departTime + '</strong><span>' + f.from + '</span></div>' +
          '<div class="flight-line"><span class="flight-line__dur">' + U.formatDuration(f.durationMin) + '</span>' +
            '<span class="flight-line__bar' + (f.stops ? ' has-stop' : '') + '"></span>' +
            '<span class="flight-line__stops' + (f.stops ? '' : ' text-success') + '">' + stopText + '</span></div>' +
          '<div class="ft ft--end"><strong>' + f.arriveTime + (f.arriveDayOffset ? '<sup>+1</sup>' : '') + '</strong><span>' + f.to + '</span></div>' +
          '<div class="flight-card__date">' + U.icon('calendar', 'icon-sm') + U.formatDate(f.date) + '</div>' +
        '</div>' +
        '<div class="flight-card__price">' +
          '<span class="price">' + U.formatPrice(price) + '</span><span class="price-unit">/khách</span>' +
          (nPax > 1 ? '<small class="flight-card__total">Tổng ' + nPax + ' khách: ' + U.formatPrice(total) + '</small>' : '') +
          '<button type="button" class="btn btn-primary" data-choose="' + f.id + '">Chọn</button>' +
        '</div>' +
      '</div>' +
      (showVia ? '<div class="flight-card__via">' + U.icon('pin', 'icon-sm') + 'Quá cảnh tại ' + U.escapeHtml(D.getAirport(f.via).city) + ' (' + f.via + ') · chờ ' + U.formatDuration(f.layoverMin) + '</div>' : '') +
      '<div class="flight-card__foot">' +
        '<ul class="services">' + f.services.map(function (s) { var x = SERVICE_LABEL[s]; return '<li>' + U.icon(x[0], 'icon-sm') + x[1] + '</li>'; }).join('') + '</ul>' +
        (f.seatsLeft <= 9 ? '<span class="seats-left">Chỉ còn ' + f.seatsLeft + ' chỗ</span>' : '') +
        '<button type="button" class="link-btn flight-card__more" aria-expanded="false" aria-controls="' + detailId + '">Chi tiết ' + U.icon('chevronDown', 'icon-sm') + '</button>' +
      '</div>' +
      '<div class="flight-card__detail" id="' + detailId + '" hidden>' +
        '<div><small>Khởi hành</small><strong>' + f.departTime + ' · ' + U.escapeHtml(fromA.city) + ' (' + f.from + ')</strong><span>' + U.escapeHtml(fromA.name) + ' · ' + D.getTerminal(f.from, f.intl) + '</span></div>' +
        (f.stops ? '<div class="flight-card__layover"><small>Quá cảnh</small><strong>' + U.escapeHtml(D.getAirport(f.via).city) + ' (' + f.via + ')</strong><span>Chặng 1: ' + U.formatDuration(f.leg1Min) + ' · Chờ ' + U.formatDuration(f.layoverMin) + ' · Chặng 2: ' + U.formatDuration(f.leg2Min) + '</span></div>' : '') +
        '<div><small>Hạ cánh</small><strong>' + f.arriveTime + (f.arriveDayOffset ? ' (+1 ngày)' : '') + ' · ' + U.escapeHtml(toA.city) + ' (' + f.to + ')</strong><span>' + U.escapeHtml(toA.name) + ' · ' + D.getTerminal(f.to, f.intl) + '</span></div>' +
        '<div><small>Máy bay</small><strong>' + ac.name + '</strong><span>' + ac.maker + ' · ' + ac.seats + ' ghế · ' + (ac.type === 'wide' ? 'thân rộng' : 'thân hẹp') + '</span></div>' +
      '</div>' +
    '</article>';
  }

  /* ---------- Danh sách kết quả ---------- */
  var listEl = document.getElementById('flight-list');
  var loadTimer;

  function renderList() {
    var L = legInfo();
    var base = baseList();
    var res = sortList(applyFilters(base));
    var fromA = D.getAirport(L.from), toA = D.getAirport(L.to);
    document.getElementById('results-title').textContent = res.length + ' chuyến bay từ ' + fromA.city + ' đến ' + toA.city;
    var n = activeFilterCount();
    document.getElementById('open-filters').innerHTML = U.icon('filter', 'icon-sm') + 'Bộ lọc' + (n ? ' <span class="filter-count">' + n + '</span>' : '');
    document.getElementById('apply-filters').textContent = 'Xem ' + res.length + ' kết quả';

    if (!res.length) {
      var preOnly = F.airlines.length && base.length && !base.some(function (f) { return F.airlines.indexOf(f.airline) > -1; });
      listEl.innerHTML = U.emptyState({
        icon: 'plane',
        title: 'Không tìm thấy chuyến bay phù hợp với bộ lọc',
        text: preOnly ? 'Hãng bạn chọn không khai thác tuyến này. Hãy đổi tuyến bay hoặc chọn hãng khác.' : (base.length ? 'Thử bỏ bớt điều kiện lọc hoặc chọn ngày khác.' : 'Chưa có chuyến bay cho hạng ghế này. Thử chọn hạng Phổ thông hoặc ngày khác.'),
        actions: '<button type="button" class="btn btn-primary" data-clear>Xoá bộ lọc</button>'
      });
      return;
    }
    // Nhãn "Rẻ nhất" / "Nhanh nhất"
    var cheapest = res.reduce(function (a, b) { return priceOf(b) < priceOf(a) ? b : a; });
    var fastest = res.reduce(function (a, b) { return b.durationMin < a.durationMin ? b : a; });
    var html = res.slice(0, shown).map(function (f) {
      var badges = [];
      if (f === cheapest) badges.push('Rẻ nhất');
      if (f === fastest) badges.push('Nhanh nhất');
      return flightCard(f, badges);
    }).join('');
    if (res.length > shown) html += '<div class="load-more"><button type="button" class="btn btn-outline" data-more>Xem thêm chuyến bay (' + (res.length - shown) + ')</button></div>';
    listEl.innerHTML = html;
  }

  listEl.addEventListener('click', function (e) {
    var choose = e.target.closest('[data-choose]');
    var more = e.target.closest('.flight-card__more');
    if (e.target.closest('[data-clear]')) { clearFilters(); return; }
    if (e.target.closest('[data-more]')) { shown += PAGE_SIZE; renderList(); return; }
    if (more) {
      var box = document.getElementById(more.getAttribute('aria-controls'));
      var open = box.hidden;
      box.hidden = !open;
      more.setAttribute('aria-expanded', String(open));
      more.classList.toggle('is-open', open);
      return;
    }
    if (choose) chooseFlight(choose.getAttribute('data-choose'));
  });

  function paxQuery() { return { cabin: S.cabin, adults: S.adults, children: S.children, infants: S.infants }; }
  function chooseFlight(id) {
    var q = paxQuery();
    if (S.trip === 'oneway') {
      q.id = id;
      window.location.href = 'flight-detail.html' + U.buildQuery(q);
    } else if (leg === 'out') {
      setOutbound(D.getFlightById(id));
      leg = 'ret'; F.pmin = F.pmax = null;
      refresh(true);
      document.querySelector('.results').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      var ob = getOutbound();
      q.id = ob ? ob.id : id;
      if (ob) q.returnId = id;
      window.location.href = 'flight-detail.html' + U.buildQuery(q);
    }
  }

  /* ---------- Cập nhật ---------- */
  // Chỉ lọc lại danh sách (khi đổi filter)
  function update() {
    shown = PAGE_SIZE;
    syncURL();
    renderList();
  }
  // Làm mới toàn bộ; withSkeleton = giả lập tải ~400ms
  function refresh(withSkeleton) {
    shown = PAGE_SIZE;
    syncURL();
    renderSummary();
    renderLegTabs();
    renderDateStrip();
    syncStaticFilters();
    renderDynamicFilters();
    clearTimeout(loadTimer);
    if (withSkeleton) {
      listEl.innerHTML = U.skeleton(4);
      loadTimer = setTimeout(renderList, 400);
    } else renderList();
  }

  refresh(firstLoad);
  firstLoad = false;
})();
