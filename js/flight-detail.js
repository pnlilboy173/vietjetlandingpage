/* =========================================================
   flight-detail.js — Chi tiết chuyến bay: thông tin chuyến
   (1 hoặc 2 chiều), tab Phổ thông/Thương gia, cột gói giá,
   số hành khách, tóm tắt giá sticky, thêm vào giỏ hàng.
   Xem docs/06-chi-tiet-chuyen-bay.md.
   ========================================================= */
(function () {
  'use strict';
  var D = VNA.data, U = VNA.utils;
  var root = document.getElementById('detail-root');
  var P = U.getParams();

  var out = D.getFlightById(P.id);
  var ret = P.returnId ? D.getFlightById(P.returnId) : null;

  /* ---------- Không tìm thấy ---------- */
  if (!out) {
    root.innerHTML = '<div class="detail-empty">' + U.emptyState({
      icon: 'plane', title: 'Không tìm thấy chuyến bay',
      text: 'Mã chuyến bay không hợp lệ hoặc chuyến bay không còn mở bán.',
      actions: '<a class="btn btn-primary" href="flights.html">Quay lại tìm kiếm</a>'
    }) + '</div>';
    return;
  }

  var pax = U.clampPax(P);
  var initCabin = P.cabin === 'business' ? 'business' : 'economy';
  // Trạng thái từng chiều: chuyến, hạng ghế, gói giá
  var legs = [{ key: 'out', label: 'Chiều đi', flight: out }];
  if (ret) legs.push({ key: 'ret', label: 'Chiều về', flight: ret });
  legs.forEach(function (l) {
    l.cabin = initCabin === 'business' && l.flight.prices.business ? 'business' : 'economy';
    l.tier = 'standard';
  });

  document.title = out.from + ' → ' + out.to + ' · ' + out.flightNo + ' | Vietnam Airlines';

  /* ---------- Tiện ích giá ---------- */
  function unitPrices(l) {
    var adult = l.flight.prices[l.cabin][l.tier];
    return { adult: adult, child: Math.round(adult * D.paxRates.child), infant: Math.round(adult * D.paxRates.infant) };
  }
  function legTotal(l) {
    var u = unitPrices(l);
    return u.adult * pax.adults + u.child * pax.children + u.infant * pax.infants;
  }
  function grandTotal() { return legs.reduce(function (s, l) { return s + legTotal(l); }, 0); }
  function fareLabel(l) { return D.fareClasses[l.cabin].tiers[l.tier].label; }
  function flightNoLabel(no) { return no.replace(/^([A-Z]{2})(\d+)$/, '$1 $2'); }
  function addMin(hhmm, m) { return D.minToTime(D.timeToMin(hhmm) + m); }

  /* ---------- Khối thông tin chuyến bay ---------- */
  var SERVICE = {
    baggage: ['bag', 'Hành lý ký gửi'], meal: ['meal', 'Suất ăn'], entertainment: ['screen', 'Giải trí'],
    wifi: ['wifi', 'Wifi'], carryon: ['bag', 'Hành lý xách tay 7kg (dịch vụ khác mua thêm)']
  };
  function pointHTML(time, code, intl, align, plus) {
    var a = D.getAirport(code);
    return '<div class="fpoint fpoint--' + align + '"><strong class="fpoint__time">' + time + (plus ? '<sup>+1</sup>' : '') + '</strong>' +
      '<span class="fpoint__city">' + U.escapeHtml(a.city) + ' (' + code + ')</span>' +
      '<small>' + U.escapeHtml(a.name) + '</small><small>' + D.getTerminal(code, intl) + '</small></div>';
  }
  function segmentHTML(depT, from, arrT, to, dur, intl, plus) {
    return '<div class="fsegment">' + pointHTML(depT, from, intl, 'start') +
      '<div class="fsegment__line"><span>' + U.formatDurationLong(dur) + '</span><div class="fsegment__bar">' + U.icon('plane', 'icon-sm') + '</div><span class="text-success">Bay thẳng</span></div>' +
      pointHTML(arrT, to, intl, 'end', plus) + '</div>';
  }
  function flightInfoHTML(l) {
    var f = l.flight, al = D.getAirline(f.airline), ac = D.getAircraft(f.aircraft);
    var body;
    if (!f.stops) {
      body = segmentHTML(f.departTime, f.from, f.arriveTime, f.to, f.durationMin, f.intl, f.arriveDayOffset);
    } else {
      var a1 = addMin(f.departTime, f.leg1Min), d2 = addMin(a1, f.layoverMin);
      var via = D.getAirport(f.via);
      body = '<div class="fstops">' +
        '<div class="fstops__leg"><span class="fstops__label">Chặng 1</span>' + segmentHTML(f.departTime, f.from, a1, f.via, f.leg1Min, f.intl) + '</div>' +
        '<div class="fstops__layover">' + U.icon('clock', 'icon-sm') + 'Quá cảnh tại ' + U.escapeHtml(via.city) + ' (' + f.via + ') · ' + U.formatDurationLong(f.layoverMin) + '</div>' +
        '<div class="fstops__leg"><span class="fstops__label">Chặng 2</span>' + segmentHTML(d2, f.via, f.arriveTime, f.to, f.leg2Min, f.intl, f.arriveDayOffset) + '</div>' +
        '<p class="text-small text-muted">Tổng thời gian hành trình: <strong>' + U.formatDurationLong(f.durationMin) + '</strong></p></div>';
    }
    return '<section class="card finfo" aria-label="' + l.label + '">' +
      '<div class="finfo__head"><span class="eyebrow">' + l.label + ' · ' + U.formatDateLong(f.date) + '</span>' +
        '<div class="finfo__airline">' + U.airlineLogo(f.airline, 'lg') + '<div><strong>' + U.escapeHtml(al.name) + '</strong><small>Chuyến bay ' + flightNoLabel(f.flightNo) + '</small></div>' +
        '<span class="chip ' + (f.stops ? '' : 'chip--success') + '">' + (f.stops ? '1 điểm dừng' : 'Bay thẳng') + '</span></div></div>' +
      '<div class="finfo__body">' + body + '</div>' +
      '<ul class="finfo__meta">' +
        '<li>' + U.icon('plane') + '<span><strong>Máy bay:</strong> ' + ac.name + ' (' + ac.maker + ' · ' + ac.seats + ' ghế · ' + (ac.type === 'wide' ? 'thân rộng' : 'thân hẹp') + ')</span></li>' +
        '<li>' + U.icon('seat') + '<span><strong>Ghế còn lại:</strong> <span class="' + (f.seatsLeft <= 9 ? 'text-danger' : '') + '">' + f.seatsLeft + '</span></span></li>' +
        '<li>' + U.icon('bag') + '<span><strong>Dịch vụ:</strong> ' + f.services.map(function (s) { return SERVICE[s][1]; }).join(' · ') + '</span></li>' +
      '</ul></section>';
  }

  /* ---------- Bảng chọn hạng vé ---------- */
  var ROWS = [
    { k: 'carryOn', icon: 'bag', label: 'Hành lý xách tay' },
    { k: 'checked', icon: 'bag', label: 'Hành lý ký gửi' },
    { k: 'change', icon: 'refresh', label: 'Đổi vé' },
    { k: 'refund', icon: 'tag', label: 'Hoàn vé' },
    { k: 'seat', icon: 'seat', label: 'Chọn ghế' },
    { k: 'miles', icon: 'award', label: 'Tích dặm' },
    { k: 'lounge', icon: 'sofa', label: 'Phòng chờ' }
  ];
  // Trạng thái quyền lợi: yes / no / cond
  function benefitState(k, v) {
    if (k === 'lounge') return v ? 'yes' : 'no';
    if (!v || v === 'Không bao gồm' || v === 'Không hoàn') return 'no';
    if (v === 'Thu phí') return 'cond';
    if (k === 'carryOn' || k === 'checked' || /^Miễn phí/.test(v)) return 'yes';
    return 'cond';
  }
  function fareHTML(l, idx) {
    var f = l.flight;
    var eco = D.lowestPrice(f, 'economy'), bus = D.lowestPrice(f, 'business');
    var tabs = '<div class="cabin-tabs" role="tablist" aria-label="Hạng ghế ' + l.label.toLowerCase() + '">' +
      '<button type="button" role="tab" class="cabin-tab" data-leg="' + idx + '" data-cabin="economy" aria-selected="' + (l.cabin === 'economy') + '">' +
        '<span>' + U.icon('seat', 'icon-sm') + 'PHỔ THÔNG</span><small>từ ' + U.formatPrice(eco) + '</small></button>' +
      '<button type="button" role="tab" class="cabin-tab" data-leg="' + idx + '" data-cabin="business" aria-selected="' + (l.cabin === 'business') + '"' + (bus ? '' : ' disabled') + '>' +
        '<span>' + U.icon('sofa', 'icon-sm') + 'THƯƠNG GIA</span><small>' + (bus ? 'từ ' + U.formatPrice(bus) : 'Không khả dụng') + '</small></button></div>';
    var tiers = D.fareClasses[l.cabin].tiers;
    var cols = Object.keys(tiers).map(function (t) {
      var tier = tiers[t], sel = l.tier === t;
      var rows = ROWS.map(function (r) {
        var v = tier[r.k];
        var st = benefitState(r.k, v);
        var text = r.k === 'lounge' ? (v ? 'Có' : 'Chỉ hạng Thương gia') : v;
        return '<li class="fare-row fare-row--' + st + '">' + U.icon(r.icon, 'icon-sm') +
          '<span class="fare-row__label">' + r.label + '</span>' +
          '<span class="fare-row__val">' + (st === 'yes' ? U.icon('check', 'icon-sm') : st === 'no' ? U.icon('x', 'icon-sm') : '') + U.escapeHtml(text) + '</span></li>';
      }).join('');
      return '<div class="fare-col' + (sel ? ' is-selected' : '') + '">' +
        '<div class="fare-col__head"><span class="fare-col__name">' + tier.short.toUpperCase() + '</span>' +
          (t === 'standard' ? '<span class="chip">★ Phổ biến nhất</span>' : '') +
          '<span class="price">' + U.formatPrice(f.prices[l.cabin][t]) + '</span><small class="text-muted">/người lớn</small></div>' +
        '<ul class="fare-col__rows">' + rows + '</ul>' +
        '<button type="button" class="btn ' + (sel ? 'btn-primary' : 'btn-outline') + ' btn-block" data-leg="' + idx + '" data-tier="' + t + '" aria-pressed="' + sel + '">' + (sel ? 'Đã chọn ✓' : 'Chọn') + '</button>' +
      '</div>';
    }).join('');
    return '<section class="card fare-box" aria-label="Chọn giá vé ' + l.label.toLowerCase() + '">' +
      '<h2 class="fare-box__title">Chọn giá vé · ' + l.label.toLowerCase() + ' <small>' + l.flight.from + ' → ' + l.flight.to + '</small></h2>' +
      tabs + '<div class="fare-cols fare-cols--' + Object.keys(tiers).length + '">' + cols + '</div>' +
      '<button type="button" class="link-btn fare-box__terms" data-terms="' + idx + '">' + U.icon('info', 'icon-sm') + 'Xem điều kiện giá vé</button></section>';
  }

  /* ---------- Tóm tắt giá ---------- */
  function summaryHTML() {
    var html = '<h2 class="summary__title">Tóm tắt chuyến bay</h2>';
    legs.forEach(function (l) {
      var f = l.flight, u = unitPrices(l);
      html += '<div class="summary__leg"><span class="eyebrow">' + l.label + '</span>' +
        '<strong>' + f.from + ' → ' + f.to + ' · ' + U.formatDayMonth(f.date) + ' · ' + f.flightNo + '</strong>' +
        '<span class="text-small text-muted">' + f.departTime + ' – ' + f.arriveTime + (f.arriveDayOffset ? ' (+1)' : '') + ' · ' + fareLabel(l) + '</span>' +
        '<dl class="summary__lines">' +
          '<div><dt>Người lớn × ' + pax.adults + '</dt><dd>' + U.formatPrice(u.adult * pax.adults) + '</dd></div>' +
          (pax.children ? '<div><dt>Trẻ em × ' + pax.children + '</dt><dd>' + U.formatPrice(u.child * pax.children) + '</dd></div>' : '') +
          (pax.infants ? '<div><dt>Em bé × ' + pax.infants + '</dt><dd>' + U.formatPrice(u.infant * pax.infants) + '</dd></div>' : '') +
        '</dl></div>';
    });
    html += '<dl class="summary__lines"><div><dt>Thuế, phí</dt><dd>Đã bao gồm</dd></div></dl>' +
      '<div class="summary__total"><span>Tổng cộng</span><strong class="price" data-total>' + U.formatPrice(grandTotal()) + '</strong></div>' +
      '<button type="button" class="btn btn-primary btn-block btn-lg" data-add>' + U.icon('cart') + 'Thêm vào giỏ hàng</button>' +
      '<button type="button" class="btn btn-outline btn-block" data-buy>Mua ngay</button>';
    return html;
  }

  /* ---------- Dựng trang ---------- */
  var backQuery = {
    from: out.from, to: out.to, depart: out.date, trip: ret ? 'roundtrip' : 'oneway', 'return': ret ? ret.date : '',
    adults: pax.adults, children: pax.children, infants: pax.infants, cabin: initCabin
  };
  var others = D.getFlights(out.from, out.to, out.date).filter(function (f) { return f.id !== out.id; }).slice(0, 3);

  root.innerHTML =
    '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Trang chủ</a><span>/</span><a href="flights.html">Chuyến bay</a><span>/</span><span aria-current="page">' + out.from + ' → ' + out.to + '</span></nav>' +
    '<a class="back-link" href="flights.html' + U.buildQuery(backQuery) + '">' + U.icon('arrowLeft', 'icon-sm') + 'Quay lại kết quả</a>' +
    '<div class="detail-grid">' +
      '<div class="detail-main">' +
        '<div id="legs"></div>' +
        '<section class="card pax-box"><h2 class="fare-box__title">Số hành khách</h2><div id="pax-counter"></div>' +
          '<p class="text-small text-muted">Trẻ em (2–11 tuổi) 75% giá người lớn · Em bé (dưới 2 tuổi) 10% · Tối đa 9 khách.</p></section>' +
        '<section class="detail-section"><h2 class="detail-section__title">Thông tin cần biết</h2><div class="accordion">' +
          '<details open><summary>Giờ làm thủ tục</summary><div class="accordion__body"><ul><li>Chuyến nội địa: có mặt tại sân bay trước giờ cất cánh ít nhất 2 giờ.</li><li>Chuyến quốc tế: có mặt trước ít nhất 3 giờ.</li><li>Quầy thủ tục đóng 40 phút (nội địa) / 60 phút (quốc tế) trước giờ bay.</li></ul></div></details>' +
          '<details><summary>Giấy tờ tuỳ thân</summary><div class="accordion__body"><ul><li>Nội địa: CCCD, hộ chiếu hoặc giấy tờ tuỳ thân còn hạn có ảnh.</li><li>Quốc tế: hộ chiếu còn hạn tối thiểu 6 tháng và thị thực (nếu cần).</li><li>Trẻ em dưới 14 tuổi: giấy khai sinh hoặc hộ chiếu.</li></ul></div></details>' +
          '<details><summary>Quy định hành lý</summary><div class="accordion__body"><ul><li>Hành lý xách tay: kích thước tối đa 56 × 36 × 23 cm.</li><li>Hành lý ký gửi theo gói giá vé đã chọn; mua thêm khi làm thủ tục sẽ có giá cao hơn.</li><li>Không mang chất lỏng quá 100ml trong hành lý xách tay.</li></ul></div></details>' +
        '</div></section>' +
        (others.length ? '<section class="detail-section"><h2 class="detail-section__title">Chuyến bay khác cùng tuyến</h2><div class="mini-flights">' +
          others.map(function (f) {
            return '<a class="card mini-flight" href="flight-detail.html' + U.buildQuery({ id: f.id, cabin: initCabin, adults: pax.adults, children: pax.children, infants: pax.infants }) + '">' +
              U.airlineLogo(f.airline, 'sm', true) +
              '<strong>' + f.departTime + ' → ' + f.arriveTime + '</strong>' +
              '<span class="text-small text-muted">' + f.flightNo + ' · ' + U.formatDuration(f.durationMin) + ' · ' + (f.stops ? '1 điểm dừng' : 'Bay thẳng') + '</span>' +
              '<span class="price">' + U.formatPrice(D.lowestPrice(f, 'economy')) + '</span></a>';
          }).join('') + '</div></section>' : '') +
      '</div>' +
      '<aside class="detail-aside"><div class="card summary" id="summary"></div></aside>' +
    '</div>' +
    '<div class="mobile-bar" id="mobile-bar"><div><span class="mobile-bar__label">Tổng cộng</span><br><strong class="price" data-total></strong></div>' +
      '<button type="button" class="btn btn-primary" data-add>' + U.icon('cart', 'icon-sm') + 'Thêm vào giỏ</button></div>';
  document.body.classList.add('has-mobile-bar');

  var legsEl = document.getElementById('legs');
  var summaryEl = document.getElementById('summary');

  function renderLegs() {
    legsEl.innerHTML = legs.map(function (l, i) { return flightInfoHTML(l) + fareHTML(l, i); }).join('');
  }
  function renderSummary() {
    summaryEl.innerHTML = summaryHTML();
    document.querySelectorAll('[data-total]').forEach(function (el) { el.textContent = U.formatPrice(grandTotal()); });
  }
  renderLegs();
  renderSummary();

  U.paxCounter(document.getElementById('pax-counter'), {
    pax: pax, onChange: function (p) { pax = p; renderSummary(); }
  });

  /* ---------- Tương tác chọn hạng / gói ---------- */
  legsEl.addEventListener('click', function (e) {
    var tab = e.target.closest('.cabin-tab');
    var tierBtn = e.target.closest('[data-tier]');
    var terms = e.target.closest('[data-terms]');
    if (tab && !tab.disabled) {
      var l = legs[+tab.getAttribute('data-leg')];
      l.cabin = tab.getAttribute('data-cabin'); l.tier = 'standard';
      renderLegs(); renderSummary();
      legsEl.querySelector('.cabin-tab[data-leg="' + tab.getAttribute('data-leg') + '"][data-cabin="' + l.cabin + '"]').focus();
    } else if (tierBtn) {
      var idx = tierBtn.getAttribute('data-leg');
      legs[+idx].tier = tierBtn.getAttribute('data-tier');
      renderLegs(); renderSummary();
      legsEl.querySelector('[data-leg="' + idx + '"][data-tier="' + legs[+idx].tier + '"]').focus();
    } else if (terms) {
      showTerms(legs[+terms.getAttribute('data-terms')]);
    }
  });

  // Modal điều kiện giá vé
  function showTerms(l) {
    var tiers = D.fareClasses[l.cabin].tiers;
    var html = Object.keys(tiers).map(function (t) {
      var x = tiers[t];
      return '<h3>' + x.label + '</h3><ul class="terms-list">' +
        '<li><strong>Hành lý xách tay:</strong> ' + x.carryOn + '</li><li><strong>Hành lý ký gửi:</strong> ' + x.checked + '</li>' +
        '<li><strong>Đổi vé:</strong> ' + x.change + ' (trước giờ khởi hành ít nhất 3 giờ)</li><li><strong>Hoàn vé:</strong> ' + x.refund + '</li>' +
        '<li><strong>Chọn ghế:</strong> ' + x.seat + '</li><li><strong>Tích dặm:</strong> ' + x.miles + ' số dặm bay</li>' +
        (x.lounge ? '<li><strong>Phòng chờ thương gia:</strong> ' + x.lounge + '</li>' : '') + '</ul>';
    }).join('') + '<p class="text-small text-muted">Điều kiện mang tính minh hoạ cho bản demo.</p>';
    U.modal({ title: 'Điều kiện giá vé hạng ' + D.fareClasses[l.cabin].label, html: html });
  }

  /* ---------- Thêm vào giỏ hàng ---------- */
  function buildItem(l) {
    var f = l.flight, al = D.getAirline(f.airline);
    var u = unitPrices(l);
    var p = { adults: pax.adults, children: pax.children, infants: pax.infants };
    return {
      key: 'flight:' + f.id + ':' + l.cabin + ':' + l.tier,
      type: 'flight', refId: f.id,
      title: U.airportLabel(f.from) + ' → ' + U.airportLabel(f.to),
      subtitle: al.name + ' · ' + f.flightNo + ' · ' + U.formatDate(f.date) + ' · ' + f.departTime + ' – ' + f.arriveTime,
      fareLabel: fareLabel(l), cabin: l.cabin, tier: l.tier, airline: f.airline,
      passengers: p, unitPrices: u,
      total: u.adult * p.adults + u.child * p.children + u.infant * p.infants,
      image: al.logo, link: 'flight-detail.html?id=' + f.id
    };
  }
  function addToCart() {
    var updated = false;
    legs.forEach(function (l) { if (VNA.cart.add(buildItem(l)).updated) updated = true; });
    U.toast(updated ? 'Đã cập nhật chuyến bay trong giỏ hàng' : 'Đã thêm chuyến bay vào giỏ hàng', { href: 'cart.html', text: 'Xem giỏ hàng' });
  }
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    var buy = e.target.closest('[data-buy]');
    if (add) {
      addToCart();
      document.querySelectorAll('[data-add]').forEach(function (b) {
        var old = b.innerHTML;
        b.innerHTML = '✓ Đã thêm'; b.classList.add('is-done'); b.disabled = true;
        setTimeout(function () { b.innerHTML = old; b.classList.remove('is-done'); b.disabled = false; }, 2000);
      });
    } else if (buy) {
      addToCart();
      window.location.href = 'cart.html';
    }
  });
})();
