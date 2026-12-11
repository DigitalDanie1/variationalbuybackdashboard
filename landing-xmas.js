/* Landing Christmas touch: pixel snow, a small hat on the logo and a greeting.
   Shows 1 Dec – 6 Jan (local time). ?xmas=1 forces it on, ?xmas=0 forces it off.
   Delete this file and its <link>/<script> tags to remove it. Landing only; no inline handlers (page CSP). */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search).get('xmas');
  var d = new Date(), m = d.getMonth(), day = d.getDate();
  var inSeason = m === 11 || (m === 0 && day <= 6);
  if (q === '0' || (q !== '1' && !inSeason)) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = null, cv = null, g = null, flakes = [], W = 0, H = 0, dpr = 1, last = 0;

  // D-day labels: Christmas (25 Dec) and New Year (1 Jan), by local calendar date.
  function countdown() {
    var y = d.getFullYear(), today = new Date(y, m, day);
    function left(yy, mm, dd) { return Math.round((new Date(yy, mm, dd) - today) / 864e5); }
    function lab(n, pre) { return n === 0 ? pre + 'D-DAY' : n > 0 ? pre + 'D-' + n : ''; }
    var parts = [];
    if (m === 11) {
      var x = lab(left(y, 11, 25), ''); if (x) parts.push(x);
      var n = lab(left(y + 1, 0, 1), (y + 1) + ' '); if (n) parts.push(n);
    } else if (m === 0) {
      var n2 = lab(left(y, 0, 1), y + ' '); if (n2) parts.push(n2);
    }
    return parts.join('  \u00b7  ');
  }

  function onLanding() { return document.body.classList.contains('v2-landing') && !document.hidden; }

  function decorate() {
    root = document.querySelector('.le-landing');
    if (!root || root.classList.contains('xmas')) return !!root;
    root.classList.add('xmas');
    var brand = root.querySelector('.le-brand');
    if (brand) {
      var hat = document.createElement('i'); hat.className = 'xmas-hat'; hat.setAttribute('aria-hidden', 'true');
      var greet = document.createElement('span'); greet.className = 'xmas-greet'; greet.textContent = 'Merry Christmas';
      brand.append(hat, greet);
      var c = countdown();
      if (c) { var cd = document.createElement('span'); cd.className = 'xmas-count'; cd.textContent = c; brand.append(cd); }
    }
    if (!reduce) {
      cv = document.createElement('canvas'); cv.className = 'xmas-snow'; cv.setAttribute('aria-hidden', 'true');
      root.appendChild(cv); g = cv.getContext('2d');
      size(); requestAnimationFrame(frame);
      addEventListener('resize', size);
    }
    return true;
  }

  function make(top) {
    var s = 2 + Math.floor(Math.random() * 3);
    return { x: Math.random() * W, y: top ? -s - Math.random() * H * .2 : Math.random() * H, s: s,
      v: 16 + Math.random() * 30 + s * 4, a: .35 + Math.random() * .5, p: Math.random() * 6.28, w: .4 + Math.random() * .9 };
  }

  function size() {
    if (!cv) return;
    var r = root.getBoundingClientRect(); W = r.width; H = r.height;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var n = Math.max(26, Math.min(90, Math.round(W / 20)));
    flakes = []; for (var i = 0; i < n; i++) flakes.push(make(false));
  }

  function frame(t) {
    requestAnimationFrame(frame);
    if (!onLanding()) { last = 0; return; }
    var dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
    var r = root.getBoundingClientRect();
    if (r.width !== W || r.height !== H) { size(); if (!W) return; }
    if (!dt) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.p += f.w * dt;
      var x = f.x + Math.sin(f.p) * 14;
      if (f.y > H + 6) { flakes[i] = f = make(true); }
      g.globalAlpha = f.a; g.fillStyle = '#e8f3ff';
      g.fillRect(Math.round(x), Math.round(f.y), f.s, f.s);
    }
    g.globalAlpha = 1;
  }

  function boot() {
    var tries = 0;
    (function wait() { if (decorate() || ++tries > 40) return; setTimeout(wait, 250); })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
