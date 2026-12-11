/* Landing Christmas touch: layered pixel snow that piles up at the bottom, Santa's sleigh
   with Rudolph flying across and dropping presents, a hat on the logo and a greeting.
   Shows 1 Dec – 6 Jan (local time). ?xmas=1 forces it on, ?xmas=0 forces it off.
   Plays even with reduced motion on, like the rest of this landing (owner's call).
   Delete this file and its <link>/<script> tags to remove it. Landing only; no inline handlers (page CSP). */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search).get('xmas');
  var d = new Date(), m = d.getMonth(), day = d.getDate();
  var inSeason = m === 11 || (m === 0 && day <= 6);
  if (q === '0' || (q !== '1' && !inSeason)) return;

  var root = null, cv = null, g = null, cvB = null, gB = null, W = 0, H = 0, dpr = 1, last = 0, clock = 0;
  var flakes = [], bank = [], COL = 4, BANK_MAX = 30, gifts = [], sparks = [];
  var sleigh = null, nextSleigh = 2.5, PX = 3, sprites = null;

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
    return parts.join('  ·  ');
  }

  /* ---------- pixel sprites (facing right) ---------- */
  var PAL = { r: '#d8323a', R: '#a3202a', w: '#f4f8ff', s: '#f2c39b', k: '#2a1a14', b: '#8a5a34', B: '#6b4226',
    g: '#f0c04a', n: '#ff3b3b', G: '#2f9e5b', e: '#1a1010' };
  var SLEIGH = [
    '....rr...............',
    '...rrrrw.............',
    '..wwwwww.............',
    '...ssse..GGG.........',
    '..wwwwww.GGGG........',
    '.rrwwwwrrGGGG..g.....',
    'grrrkkkrrrrrrrrrrg...',
    '.rrrrrrrRRRRRRRRRr...',
    '..rRRRRRRRRRRRRRr....',
    '...ggggggggggggggg.g.',
    '..g...............g..',
    '...ggggggggggggggg...'
  ];
  var DEER_A = [
    '........B.B.',
    '........BB..',
    '.......ebbb.',
    '........bbbN',
    '.bbbbbbbbb..',
    'bbbbbbbbbb..',
    '.bbbbbbbb...',
    '.b.b...b.b..',
    'b...b.b...b.'
  ];
  var DEER_B = DEER_A.slice(0, 7).concat(['..b.b..b.b..', '..b.b...b.b.']);
  function render(map, nose) {
    var c = document.createElement('canvas'); c.width = map[0].length * PX; c.height = map.length * PX;
    var x = c.getContext('2d');
    map.forEach(function (row, y) {
      for (var i = 0; i < row.length; i++) {
        var ch = row[i]; if (ch === '.') continue;
        x.fillStyle = ch === 'N' ? (nose ? PAL.n : PAL.k) : PAL[ch]; x.fillRect(i * PX, y * PX, PX, PX);
      }
    });
    return c;
  }
  function buildSprites() {
    PX = W < 640 ? 2 : W < 1200 ? 3 : 4;
    sprites = { sleigh: render(SLEIGH), a: render(DEER_A), b: render(DEER_B), ra: render(DEER_A, 1), rb: render(DEER_B, 1) };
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
    var lights = document.createElement('div'); lights.className = 'xmas-lights'; lights.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 28; i++) { var b = document.createElement('i'); b.style.setProperty('--k', i); b.style.setProperty('--o', (i * 7 % 3) * 3 + 'px'); lights.appendChild(b); }
    root.appendChild(lights);
    cvB = document.createElement('canvas'); cvB.className = 'xmas-sky'; cvB.setAttribute('aria-hidden', 'true');
    root.insertBefore(cvB, root.firstChild); gB = cvB.getContext('2d');
    cv = document.createElement('canvas'); cv.className = 'xmas-snow'; cv.setAttribute('aria-hidden', 'true');
    root.appendChild(cv); g = cv.getContext('2d');
    size(); requestAnimationFrame(frame);
    addEventListener('resize', size);
    return true;
  }

  /* three depth layers: far = small/slow/faint, near = big/fast/bright, a few crystal flakes */
  function make(top) {
    var L = Math.random(), layer = L < .5 ? 0 : L < .85 ? 1 : 2;
    var s = [2, 3, 5][layer] + (Math.random() < .3 ? 1 : 0);
    return { x: Math.random() * W, y: top ? -10 - Math.random() * 60 : Math.random() * H, s: s, layer: layer,
      v: [14, 26, 42][layer] + Math.random() * 14, a: [.35, .6, .9][layer] * (.7 + Math.random() * .3),
      p: Math.random() * 6.28, w: .4 + Math.random() * .9, amp: [6, 12, 20][layer], star: layer === 2 && Math.random() < .45 };
  }

  function size() {
    if (!cv) return;
    var r = root.getBoundingClientRect(); if (!r.width) return;
    var oldW = W; W = r.width; H = r.height;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cvB.width = Math.round(W * dpr); cv.height = cvB.height = Math.round(H * dpr);
    var n = Math.max(70, Math.min(240, Math.round(W / 6)));
    flakes = []; for (var i = 0; i < n; i++) flakes.push(make(false));
    if (Math.abs(oldW - W) > 1) { bank = new Array(Math.ceil(W / COL) + 1).fill(0).map(function () { return 3 + Math.random() * 3; }); gifts = []; }
    buildSprites();
  }

  function addSnow(x, amt) {
    var i = Math.max(0, Math.min(bank.length - 1, Math.round(x / COL)));
    for (var k = -2; k <= 2; k++) {
      var j = i + k; if (j < 0 || j >= bank.length) continue;
      bank[j] = Math.min(BANK_MAX, bank[j] + amt * (k === 0 ? 1 : k * k === 1 ? .55 : .2));
    }
  }
  function bankAt(x) { var i = Math.max(0, Math.min(bank.length - 1, Math.round(x / COL))); return bank[i] || 0; }

  function crystal(x, y, s) {
    g.fillRect(x - s, y, s * 2 + 1, 1); g.fillRect(x, y - s, 1, s * 2 + 1);
    g.fillRect(x - s + 1, y - s + 1, 1, 1); g.fillRect(x + s - 1, y - s + 1, 1, 1);
    g.fillRect(x - s + 1, y + s - 1, 1, 1); g.fillRect(x + s - 1, y + s - 1, 1, 1);
  }

  function spawnSleigh() {
    var dir = 1, sw = sprites.sleigh.width, dw = sprites.a.width;
    var total = sw + 10 * PX + (dw + 4 * PX) * 2;
    sleigh = { x: -total - 20, y0: H * (.12 + Math.random() * .16), speed: Math.max(150, W / 7), total: total, dir: dir,
      drops: [W * (.2 + Math.random() * .25), W * (.55 + Math.random() * .3)], dropped: 0, t: 0 };
  }

  function drawSleigh(dt) {
    var s = sleigh; s.t += dt; s.x += s.speed * dt;
    var y = s.y0 + Math.sin(s.t * 1.6) * 14 - s.t * 6;
    var leg = Math.floor(s.t * 8) % 2;
    var sw = sprites.sleigh.width, sh = sprites.sleigh.height, dw = sprites.a.width, dh = sprites.a.height;
    var d1x = s.x + sw + 10 * PX, d2x = d1x + dw + 4 * PX;
    var d1y = y + Math.sin(s.t * 1.6 + .5) * 4 - 2 * PX, d2y = y + Math.sin(s.t * 1.6 + 1) * 4 - 3 * PX;
    // reins
    g.globalAlpha = .85; g.strokeStyle = PAL.g; g.lineWidth = 1;
    g.beginPath(); g.moveTo(s.x + sw - 3 * PX, y + 6 * PX); g.lineTo(d1x + 3 * PX, d1y + 5 * PX); g.lineTo(d2x + 3 * PX, d2y + 5 * PX); g.stroke();
    g.globalAlpha = 1;
    g.drawImage(sprites.sleigh, Math.round(s.x), Math.round(y));
    g.drawImage(leg ? sprites.b : sprites.a, Math.round(d1x), Math.round(d1y));
    g.drawImage(leg ? sprites.rb : sprites.ra, Math.round(d2x), Math.round(d2y));
    // Rudolph's nose glow
    var nx = d2x + 11.5 * PX, ny = d2y + 3.5 * PX, pulse = .55 + .45 * Math.sin(clock * 7);
    var gr = g.createRadialGradient(nx, ny, 0, nx, ny, 9 * PX);
    gr.addColorStop(0, 'rgba(255,70,70,' + (.55 * pulse) + ')'); gr.addColorStop(1, 'rgba(255,70,70,0)');
    g.fillStyle = gr; g.fillRect(nx - 9 * PX, ny - 9 * PX, 18 * PX, 18 * PX);
    // sparkle trail
    if (Math.random() < .9) sparks.push({ x: s.x + 2 * PX, y: y + sh - 3 * PX + (Math.random() - .5) * 8, life: 1, vx: -20 - Math.random() * 30, vy: 6 + Math.random() * 14 });
    // presents
    if (s.dropped < s.drops.length && s.x + sw / 2 > s.drops[s.dropped]) {
      s.dropped++;
      var colors = [['#d8323a', '#f0c04a'], ['#2f9e5b', '#f4f8ff'], ['#4c9af8', '#f0c04a'], ['#f0c04a', '#d8323a']];
      var c = colors[Math.floor(Math.random() * colors.length)];
      gifts.push({ x: s.x + sw / 2, y: y + sh, vy: 0, vx: s.speed * .25, box: c[0], rib: c[1], sz: (Math.random() < .5 ? 4 : 5) * PX, landed: false, rot: 0 });
    }
    if (s.x > W + 40) { sleigh = null; nextSleigh = 12 + Math.random() * 8; }
  }

  function drawGift(o) {
    var x = Math.round(o.x - o.sz / 2), y = Math.round(o.y - o.sz), sz = o.sz, r = Math.max(1, Math.round(PX * .8));
    g.fillStyle = o.box; g.fillRect(x, y, sz, sz);
    g.fillStyle = o.rib; g.fillRect(x + sz / 2 - r / 2, y, r, sz); g.fillRect(x, y + sz / 2 - r / 2, sz, r);
    g.fillRect(x + sz / 2 - r * 2, y - r * 1.5, r * 1.5, r * 1.5); g.fillRect(x + sz / 2 + r * .5, y - r * 1.5, r * 1.5, r * 1.5);
  }

  function frame(t) {
    requestAnimationFrame(frame);
    if (!onLanding()) { last = 0; return; }
    var dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
    var r = root.getBoundingClientRect();
    if (Math.abs(r.width - W) > 1 || Math.abs(r.height - H) > 1) { size(); if (!W) return; }
    if (!dt) return;
    clock += dt;
    var wind = Math.sin(clock * .23) * 10 + Math.sin(clock * .07) * 6;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);

    // far + mid flakes behind the sleigh
    g.fillStyle = '#e8f3ff';
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        if ((f.layer === 2) !== (pass === 1)) continue;
        f.y += f.v * dt; f.p += f.w * dt; f.x += wind * dt * (f.layer + 1) * .5;
        if (f.x < -10) f.x += W + 20; else if (f.x > W + 10) f.x -= W + 20;
        var x = f.x + Math.sin(f.p) * f.amp;
        var floor = H - bankAt(x);
        if (f.y >= floor) { if (f.layer > 0) addSnow(x, f.layer === 2 ? .35 : .15); flakes[i] = make(true); continue; }
        g.globalAlpha = f.a;
        if (f.star) crystal(Math.round(x), Math.round(f.y), 3); else g.fillRect(Math.round(x), Math.round(f.y), f.s, f.s);
      }
      if (pass === 0) {
        g.globalAlpha = 1;
        nextSleigh -= dt;
        if (!sleigh && nextSleigh <= 0) spawnSleigh();
        gB.setTransform(dpr, 0, 0, dpr, 0, 0); gB.clearRect(0, 0, W, H);
        var front = g; g = gB;
        if (sleigh) drawSleigh(dt);
        for (var k = sparks.length - 1; k >= 0; k--) {
          var p = sparks[k]; p.life -= dt * 1.2; if (p.life <= 0) { sparks.splice(k, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt;
          g.globalAlpha = p.life * .9; g.fillStyle = p.life > .6 ? '#fff4c2' : '#f0c04a';
          var z = p.life > .5 ? 2 : 1; g.fillRect(Math.round(p.x), Math.round(p.y), z, z);
        }
        g.globalAlpha = 1; g = front;
        g.fillStyle = '#e8f3ff';
      }
    }
    g.globalAlpha = 1;

    // presents fall and settle into the snow
    for (var j = gifts.length - 1; j >= 0; j--) {
      var o = gifts[j];
      if (!o.landed) {
        o.vy += 520 * dt; o.y += o.vy * dt; o.x += o.vx * dt; o.vx *= .985;
        var fl = H - bankAt(o.x) + o.sz * .35;
        if (o.y >= fl) { o.y = fl; o.landed = true; addSnow(o.x, 1.2); }
      }
      drawGift(o);
    }
    if (gifts.length > 10) gifts.shift();

    // snow bank: settle slowly so it never buries the chart
    for (var b = 0; b < bank.length; b++) { bank[b] = Math.max(3, bank[b] - dt * .25); }
    g.fillStyle = '#eef5ff'; g.globalAlpha = .92;
    g.beginPath(); g.moveTo(0, H);
    for (var c = 0; c < bank.length; c++) {
      var h = (bank[Math.max(0, c - 1)] + bank[c] * 2 + bank[Math.min(bank.length - 1, c + 1)]) / 4;
      g.lineTo(c * COL, H - Math.round(h / 2) * 2);
    }
    g.lineTo(W, H); g.closePath(); g.fill();
    g.globalAlpha = .35; g.fillStyle = '#bfe0ff';
    for (var c2 = 0; c2 < bank.length; c2 += 2) { var hh = bank[c2]; if (hh > 6) g.fillRect(c2 * COL, H - hh + 3, COL, 1); }
    g.globalAlpha = 1;
  }

  function boot() {
    var tries = 0;
    (function wait() { if (decorate() || ++tries > 40) return; setTimeout(wait, 250); })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
