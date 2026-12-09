/* Overview bars: two segmented-block bar charts (volume, treasury inflow) that follow the
   Overview range buttons. Rows come from renderMarketFundamentals() in dashboard.js via the
   'vm:overview-range' event, so the numbers match the cards above. No inline handlers (CSP). */
(function () {
  'use strict';
  var CARDS = [
    { key: 'vol', index: 0, noun: 'volume', title: 'volume', unit: 'USD per day', basis: 'DeFiLlama · UTC days' },
    { key: 'net', index: 2, noun: 'treasury inflow', title: 'treasury inflow', unit: 'USDC wallet change per day', basis: 'On-chain treasury wallet · ET days' }
  ];
  var INTERVALS = [['day', 'Daily'], ['week', 'Weekly'], ['month', 'Monthly']];
  var state = {}; // per-card: interval, cumulative
  var last = null; // last event detail
  var root = null;
  var hover = {};

  function big(n) {
    var a = Math.abs(n), s = n < 0 ? '−' : '';
    if (a >= 1e9) return s + '$' + (a / 1e9).toFixed(2) + 'B';
    if (a >= 1e6) return s + '$' + (a / 1e6).toFixed(2) + 'M';
    if (a >= 1e3) return s + '$' + (a / 1e3).toFixed(1) + 'K';
    return s + '$' + a.toFixed(0);
  }
  function axis(n) {
    var a = Math.abs(n), s = n < 0 ? '−' : '';
    if (a >= 1e9) return s + '$' + +(a / 1e9).toFixed(1) + 'B';
    if (a >= 1e6) return s + '$' + +(a / 1e6).toFixed(1) + 'M';
    if (a >= 1e3) return s + '$' + +(a / 1e3).toFixed(0) + 'K';
    return s + '$' + Math.round(a);
  }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }

  function build() {
    var anchor = document.getElementById('rwOverviewRange');
    if (!anchor) return false;
    if (root && root.isConnected) return true;
    root = el('section', 'ob-wrap');
    root.id = 'rwOverviewBars';
    root.setAttribute('aria-label', 'Daily activity bars');
    CARDS.forEach(function (c) {
      state[c.key] = state[c.key] || { interval: 'day', cumulative: false };
      var card = el('article', 'ob-card');
      card.dataset.ob = c.key;
      var seg = INTERVALS.map(function (p) {
        return '<button type="button" data-ob-interval="' + p[0] + '" aria-pressed="' + (p[0] === 'day') + '">' + p[1] + '</button>';
      }).join('');
      card.innerHTML =
        '<header class="ob-head"><div class="ob-title"><h3 id="obT-' + c.key + '"></h3>' +
        '<p class="ob-big"><strong id="obV-' + c.key + '">—</strong><span class="ob-chip" id="obD-' + c.key + '" hidden></span></p>' +
        '<small id="obS-' + c.key + '"></small></div>' +
        '<div class="ob-ctl"><div role="group" aria-label="Interval">' + seg + '</div>' +
        '<button type="button" class="ob-cum" data-ob-cum aria-pressed="false">Cumulative</button></div></header>' +
        '<div class="ob-plot"><canvas id="obCanvas-' + c.key + '" role="img" aria-label=""></canvas><div class="ob-tip" hidden></div></div>' +
        '<footer class="ob-foot"><span>' + c.unit + '</span><span class="ob-src">' + c.basis + '</span></footer>';
      root.append(card);
    });
    anchor.after(root);

    root.addEventListener('click', function (e) {
      var card = e.target.closest('.ob-card');
      if (!card) return;
      var key = card.dataset.ob, st = state[key];
      var iv = e.target.closest('[data-ob-interval]');
      if (iv) { st.interval = iv.dataset.obInterval; refresh(); return; }
      if (e.target.closest('[data-ob-cum]')) { st.cumulative = !st.cumulative; refresh(); }
    });
    CARDS.forEach(function (c) {
      var cv = document.getElementById('obCanvas-' + c.key);
      cv.addEventListener('pointermove', function (e) { onMove(c, e); });
      cv.addEventListener('pointerleave', function () { hideTip(c); });
    });
    if (typeof ResizeObserver !== 'undefined') {
      var ro = new ResizeObserver(function () { drawAll(); });
      root.querySelectorAll('.ob-plot').forEach(function (n) { ro.observe(n); });
    }
    new MutationObserver(drawAll).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return true;
  }

  // ---- data -------------------------------------------------------------
  function isoWeekStart(d) {
    var t = new Date(d + 'T00:00:00Z'), day = (t.getUTCDay() + 6) % 7;
    t.setUTCDate(t.getUTCDate() - day);
    return t.toISOString().slice(0, 10);
  }
  function bucket(rows, idx, interval) {
    var out = [], map = new Map();
    rows.forEach(function (r) {
      var v = r.values[idx];
      if (!Number.isFinite(v)) return;
      var k = interval === 'week' ? isoWeekStart(r.date) : interval === 'month' ? r.date.slice(0, 7) : r.date;
      var b = map.get(k);
      if (!b) { b = { k: k, v: 0, n: 0, from: r.date, to: r.date }; map.set(k, b); out.push(b); }
      b.v += v; b.n++; b.to = r.date;
    });
    return out;
  }
  function series(c) {
    if (!last) return null;
    var today = new Date().toISOString().slice(0, 10);
    var vis = last.rows.slice(last.from, last.to).filter(function (r) { return r.date < today; });
    var st = state[c.key];
    var bars = bucket(vis, c.index, st.interval);
    var total = bars.reduce(function (s, b) { return s + b.v; }, 0);
    var prevTotal = null;
    if (last.days && vis.length) {
      var span = last.to - last.from;
      var prev = last.rows.slice(Math.max(0, last.from - span), last.from).filter(function (r) { return Number.isFinite(r.values[c.index]); });
      if (prev.length >= Math.max(3, Math.floor(span * 0.8))) prevTotal = prev.reduce(function (s, r) { return s + r.values[c.index]; }, 0);
    }
    var shown = bars.map(function (b) { return { k: b.k, v: b.v, from: b.from, to: b.to, n: b.n }; });
    if (st.cumulative) { var run = 0; shown = shown.map(function (b) { run += b.v; return { k: b.k, v: run, step: b.v, from: b.from, to: b.to, n: b.n }; }); }
    var avg = null;
    if (!st.cumulative && st.interval === 'day' && shown.length > 14) {
      avg = shown.map(function (b, i) { if (i < 6) return null; var s = 0; for (var j = i - 6; j <= i; j++) s += shown[j].v; return s / 7; });
    }
    return { bars: shown, total: total, prevTotal: prevTotal, avg: avg, days: vis.length };
  }

  // ---- drawing ----------------------------------------------------------
  function theme() {
    var cs = getComputedStyle(document.body);
    var g = function (n, d) { return (cs.getPropertyValue(n) || '').trim() || d; };
    var light = document.body.classList.contains('theme-light');
    return {
      text: g('--v2-text', light ? '#17233a' : '#e8edf7'),
      dim: g('--v2-dim', light ? '#5a6a86' : '#8d9ab3'),
      line: g('--v2-line', light ? '#d6dfed' : '#26324a'),
      accent: g('--v2-accent', '#3b82f6'),
      light: light
    };
  }
  function mix(hex, alpha) { return hex.indexOf('#') === 0 ? hex + Math.round(alpha * 255).toString(16).padStart(2, '0') : hex; }

  var layout = {};
  function draw(c) {
    var cv = document.getElementById('obCanvas-' + c.key);
    if (!cv) return;
    var s = series(c), st = state[c.key];
    var wrap = cv.parentElement, W = Math.max(200, Math.floor(wrap.clientWidth)), H = W < 520 ? 210 : 270;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var th = theme();
    var title = document.getElementById('obT-' + c.key);
    var ivWord = { day: 'Daily', week: 'Weekly', month: 'Monthly' }[st.interval];
    title.textContent = (st.cumulative ? 'Cumulative ' + c.noun : ivWord + ' ' + c.noun);
    var card = cv.closest('.ob-card');
    var unitWord = { day: 'day', week: 'week', month: 'month' }[st.interval];
    card.querySelector('.ob-foot span').textContent = st.cumulative ? c.unit.replace(/ per day$/, '') + ', running total' : c.unit.replace(/per day$/, 'per ' + unitWord);
    card.querySelectorAll('[data-ob-interval]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.obInterval === st.interval)); });
    card.querySelector('[data-ob-cum]').setAttribute('aria-pressed', String(st.cumulative));

    if (!s || !s.bars.length) {
      document.getElementById('obV-' + c.key).textContent = '—';
      document.getElementById('obS-' + c.key).textContent = last ? 'No completed days in this range' : 'Loading…';
      document.getElementById('obD-' + c.key).hidden = true;
      ctx.fillStyle = th.dim; ctx.font = '13px system-ui,sans-serif';
      ctx.fillText(last ? 'Nothing observed for this range yet' : 'Waiting for data…', 16, H / 2);
      layout[c.key] = null;
      return;
    }
    // summary
    var totalEl = document.getElementById('obV-' + c.key);
    totalEl.textContent = (c.key === 'net' && s.total > 0 ? '+' : '') + big(s.total);
    document.getElementById('obS-' + c.key).textContent =
      s.bars[0].from + ' – ' + s.bars[s.bars.length - 1].to + ' · ' + s.days + ' days';
    var chip = document.getElementById('obD-' + c.key);
    if (s.prevTotal != null && s.prevTotal !== 0) {
      var pct = (s.total - s.prevTotal) / Math.abs(s.prevTotal) * 100;
      chip.hidden = false;
      chip.textContent = (pct >= 0 ? '▲ ' : '▼ ') + Math.abs(pct).toFixed(1) + '% vs prior ' + s.days + 'd';
      chip.dataset.dir = pct >= 0 ? 'up' : 'down';
    } else chip.hidden = true;
    cv.setAttribute('aria-label', title.textContent + ': ' + totalEl.textContent + ' over ' + s.days + ' days, ' + s.bars.length + ' bars');

    // geometry
    var padL = 46, padR = 8, padT = 12, padB = 24;
    var pw = W - padL - padR, ph = H - padT - padB;
    var vals = s.bars.map(function (b) { return b.v; });
    var max = Math.max.apply(null, vals.concat(0)), min = Math.min.apply(null, vals.concat(0));
    if (max === min) max = min + 1;
    // nice ticks
    var span = max - min, rough = span / 4, mag = Math.pow(10, Math.floor(Math.log10(rough)));
    var step = [1, 2, 2.5, 5, 10].map(function (m) { return m * mag; }).find(function (x) { return x >= rough; }) || rough;
    var top = Math.ceil(max / step) * step, bot = Math.floor(min / step) * step;
    if (top === bot) top = bot + step;
    var y = function (v) { return padT + ph - (v - bot) / (top - bot) * ph; };

    ctx.font = '11px system-ui,sans-serif'; ctx.textBaseline = 'middle';
    for (var t = bot; t <= top + step / 1000; t += step) {
      var ty = Math.round(y(t)) + 0.5;
      ctx.strokeStyle = t === 0 ? mix('#8d9ab3', 0.45) : th.line; ctx.lineWidth = 1;
      ctx.setLineDash(t === 0 ? [] : [2, 4]);
      ctx.beginPath(); ctx.moveTo(padL, ty); ctx.lineTo(W - padR, ty); ctx.stroke();
      ctx.fillStyle = th.dim; ctx.textAlign = 'right';
      ctx.fillText(t === 0 ? '0' : axis(t), padL - 8, ty);
    }
    ctx.setLineDash([]);

    var n = s.bars.length, slot = pw / n;
    var barW = Math.max(2, Math.min(34, slot - (slot > 6 ? 2 : 1)));
    var block = Math.max(3, Math.min(12, Math.round(barW * (barW > 14 ? 0.5 : 0.9))));
    var gap = block > 5 ? 2 : 1;
    var pos = th.accent, posHi = th.light ? '#0b3d91' : '#9ec5ff', neg = th.light ? '#c2410c' : '#f2a65a';
    var zeroY = y(0);
    var peakI = 0; vals.forEach(function (v, i) { if (Math.abs(v) > Math.abs(vals[peakI])) peakI = i; });
    var hi = hover[c.key];
    s.bars.forEach(function (b, i) {
      var x = padL + i * slot + (slot - barW) / 2;
      var h = Math.abs(y(b.v) - zeroY);
      var up = b.v >= 0;
      var n2 = h / (block + gap);
      var whole = Math.floor(n2), part = n2 - whole;
      var base = up ? pos : neg;
      var active = hi === i;
      ctx.fillStyle = active ? posHi : base;
      for (var k = 0; k < whole; k++) {
        var by = up ? zeroY - (k + 1) * (block + gap) + gap : zeroY + k * (block + gap);
        ctx.globalAlpha = active ? 1 : 0.55 + 0.45 * (k + 1) / Math.max(1, Math.max(whole, 1));
        ctx.fillRect(x, by, barW, block);
      }
      if (part > 0.25 && whole < 400) {
        var ky = up ? zeroY - (whole + 1) * (block + gap) + gap : zeroY + whole * (block + gap);
        ctx.globalAlpha = 0.28; ctx.fillRect(x, ky, barW, block);
      }
      ctx.globalAlpha = 1;
    });
    // 7-day average
    if (s.avg) {
      ctx.strokeStyle = th.light ? '#17233a' : '#e8edf7'; ctx.globalAlpha = 0.75; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
      ctx.beginPath(); var started = false;
      s.avg.forEach(function (v, i) {
        if (v == null) return;
        var ax = padL + i * slot + slot / 2, ay = y(v);
        if (!started) { ctx.moveTo(ax, ay); started = true; } else ctx.lineTo(ax, ay);
      });
      ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // peak marker
    var pb = s.bars[peakI], px = padL + peakI * slot + slot / 2, py = y(pb.v);
    var pl = (st.cumulative ? '' : 'peak ') + axis(pb.v);
    ctx.font = '600 11px system-ui,sans-serif'; ctx.textBaseline = 'alphabetic';
    var tw = ctx.measureText(pl).width;
    var tx = Math.min(W - padR - tw, Math.max(padL, px - tw / 2));
    var tyy = pb.v >= 0 ? py - 8 : py + 16;
    ctx.fillStyle = th.text; ctx.textAlign = 'left';
    if (st.cumulative ? peakI === n - 1 : true) ctx.fillText(pl, tx, Math.max(padT + 9, tyy));
    // x labels
    ctx.font = '11px system-ui,sans-serif'; ctx.fillStyle = th.dim; ctx.textBaseline = 'alphabetic';
    var every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(pw / 74))));
    s.bars.forEach(function (b, i) {
      if (i % every) return;
      var lbl = st.interval === 'month' ? b.k.slice(2) : b.k.slice(5);
      var cx = padL + i * slot + slot / 2;
      ctx.textAlign = i === 0 ? 'left' : 'center';
      if (i === 0) ctx.fillText(lbl, Math.max(padL - 4, cx - barW / 2), H - 6); else ctx.fillText(lbl, cx, H - 6);
    });
    layout[c.key] = { padL: padL, slot: slot, n: n, bars: s.bars, st: st };
  }

  function drawAll() { CARDS.forEach(draw); }
  function refresh() { drawAll(); }

  // ---- hover ------------------------------------------------------------
  function onMove(c, e) {
    var L = layout[c.key];
    if (!L) return;
    var cv = e.currentTarget, r = cv.getBoundingClientRect();
    var i = Math.floor((e.clientX - r.left - L.padL) / L.slot);
    if (i < 0 || i >= L.n) { hideTip(c); return; }
    if (hover[c.key] !== i) { hover[c.key] = i; draw(c); }
    var b = L.bars[i], tip = cv.parentElement.querySelector('.ob-tip');
    var span = b.n > 1 ? b.from + ' → ' + b.to : b.from;
    tip.innerHTML = '<b>' + span + '</b><br>' + (L.st.cumulative ? 'Cumulative ' + big(b.v) + '<br><em>this period ' + big(b.step) + '</em>' : big(b.v));
    tip.hidden = false;
    var x = e.clientX - r.left, flip = x > r.width * 0.62;
    tip.style.left = (flip ? x - tip.offsetWidth - 12 : x + 12) + 'px';
    tip.style.top = Math.max(4, e.clientY - r.top - 36) + 'px';
  }
  function hideTip(c) {
    var cv = document.getElementById('obCanvas-' + c.key);
    if (!cv) return;
    cv.parentElement.querySelector('.ob-tip').hidden = true;
    if (hover[c.key] != null) { hover[c.key] = null; draw(c); }
  }

  document.addEventListener('vm:overview-range', function (e) {
    last = e.detail;
    if (!build()) return;
    drawAll();
  });

  // Hover card for the Overview mini bar charts (.rw-operating-bars), drawn from data-* on each column.
  (function () {
    var tip = null, hot = null;
    function show(col, x, y) {
      if (!tip) { tip = el('div', 'rw-tip'); tip.hidden = true; document.body.appendChild(tip); }
      var title = (col.closest('article') || document).querySelector('h3');
      tip.innerHTML = '<small></small><b class="' + (col.dataset.neg === '1' ? 'neg' : '') + '"></b><strong></strong><span></span>';
      tip.querySelector('small').textContent = col.dataset.date;
      tip.querySelector('strong').textContent = col.dataset.val;
      tip.querySelector('span').textContent = title ? title.textContent.replace(/^Reported /, '') : '';
      tip.hidden = false;
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var left = x + 14 + w > innerWidth - 8 ? x - w - 14 : x + 14;
      tip.style.left = Math.max(8, left) + 'px';
      tip.style.top = Math.max(8, y - h - 10) + 'px';
    }
    function hide() { if (tip) tip.hidden = true; if (hot) { hot.classList.remove('is-hot'); hot = null; } }
    document.addEventListener('pointermove', function (e) {
      var col = e.target.closest && e.target.closest('.rw-op-cols span');
      if (!col) { hide(); return; }
      if (hot !== col) { if (hot) hot.classList.remove('is-hot'); hot = col; col.classList.add('is-hot'); }
      show(col, e.clientX, e.clientY);
    });
    document.addEventListener('scroll', hide, true);
  })();
})();
