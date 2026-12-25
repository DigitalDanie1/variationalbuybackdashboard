/* Landing E: pixel chart of the on-chain treasury, one column per day, rising from launch to
   today's balance. Reads SERIES / currentTreasuryBalance() from dashboard.js, so the landing
   and the Historical tab draw the same numbers. */
(function () {
  const root = document.querySelector('.le-landing');
  if (!root) return;
  const host = root.querySelector('.le-tree'), cv = host.querySelector('canvas'), g = cv.getContext('2d'), tip = root.querySelector('.le-tip');
  // Product dates are launch announcements, independent of treasury milestone dates.
  const RELEASES = [
    { date: '2026-05-20', title: 'RWA perps', detail: 'Gold · silver · copper · oil', source: 'https://www.businesswire.com/news/home/20260520402312/en/' },
    { date: '2026-09-01', title: 'Swaps live', detail: 'XAU + US100 · TradFi liquidity', source: 'https://www.linkedin.com/pulse/swaps-live-tradfi-liquidity-now-on-chain-variational-ibcse' }
  ];
  const markers = document.createElement('div');
  markers.className = 'le-markers';
  markers.setAttribute('aria-label', 'Treasury milestones and product launches');
  host.appendChild(markers);
  let annotations = [];
  const dateLabel = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric', timeZone:'UTC' });
  function buildAnnotations() {
    annotations = [1e6, 5e6, 1e7].flatMap(value => {
      const i = S.findIndex(p => p[1] >= value);
      return i < 0 ? [] : [{ i, date:S[i][0], title:money(value, 0), detail:'Treasury milestone', kind:'treasury' }];
    }).concat(RELEASES.flatMap(event => {
      const i = S.findIndex(p => p[0] >= event.date);
      return i < 0 || event.date < S[0][0] ? [] : [{ ...event, i, kind:'launch' }];
    }));
    markers.replaceChildren();
    annotations.forEach(a => {
      const el = document.createElement(a.source ? 'a' : 'div');
      el.className = 'le-marker le-marker-' + a.kind;
      el.setAttribute('aria-hidden','true');
      if(a.source)el.tabIndex=-1;
      if (a.source) { el.href=a.source; el.target='_blank'; el.rel='noopener noreferrer'; }
      const title = document.createElement('strong'); title.textContent=a.title;
      const date = document.createElement('time'); date.dateTime=a.date; date.textContent=dateLabel(a.date);
      el.append(title,date);
      el.title = a.detail + ' · ' + a.date;
      markers.appendChild(el); a.el=el;
    });
    cv.setAttribute('aria-label', 'On-chain treasury history. ' + annotations.map(a => a.title + ': ' + dateLabel(a.date)).join('. '));
  }
  function placeAnnotations() {
    const narrow = W < 700, used=[];
    annotations.slice().sort((a,b)=>a.i-b.i).forEach(a => {
      a.x = a.i / (S.length - 1) * (cols - 1) * C + C/2;
      a.y = baseY - Math.max(1, Math.round(S[a.i][1] / MAX * rowsMax)) * C;
      const width=a.el.offsetWidth, height=a.el.offsetHeight;
      const x=Math.max(12, Math.min(W-width-12, a.x-width/2));
      let y=a.kind === 'launch' ? H-height-6 : Math.max(8, a.y-height-(narrow ? 20 : 32));
      while(a.kind !== 'launch' && used.some(r=>x<r.x+r.w+14 && x+width+14>r.x && y<r.y+r.h+12 && y+height+12>r.y)) y-=height+14;
      y=Math.max(8,y);
      a.el.style.left=x+'px'; a.el.style.top=y+'px';
      a.labelX=x+width/2; a.labelY=y+height;
      used.push({x,y,w:width,h:height});
    });
  }
  // Countdown to the two official dates, counted on the visitor's own calendar (same as the New Year counter above).
  // Points stop at 00:00 UTC on Jan 15, so that one switches to "Ended" at the exact moment.
  const DDAYS = { points: 15, tge: 20 }, POINTS_END = Date.UTC(2027, 0, 15);
  function paintDdays() {
    const now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    root.querySelectorAll('[data-dday]').forEach(el => {
      const kind = el.dataset.dday, left = Math.round((Date.UTC(2027, 0, DDAYS[kind]) - today) / 864e5);
      const text = kind === 'points' && +now >= POINTS_END ? 'Ended' : left > 0 ? 'D-' + left : left === 0 ? 'D-DAY' : 'D+' + -left;
      if (el.dataset.value !== text) { el.dataset.value = text; el.textContent = text; }
    });
  }
  paintDdays();
  setInterval(paintDdays, 30000);
  document.addEventListener('visibilitychange', paintDdays);
  const count = document.getElementById('leTreasury'), added = document.getElementById('leAdded30'), days = document.getElementById('leDays');

  const money = (v, digits) => {
    if (v == null || !isFinite(v)) return '—';
    const a = Math.abs(v);
    const [d, s] = a >= 1e9 ? [1e9, 'B'] : a >= 1e6 ? [1e6, 'M'] : a >= 1e3 ? [1e3, 'K'] : [1, ''];
    return '$' + (v / d).toFixed(digits ?? (a >= 1e6 ? 2 : 0)) + s;
  };
  const full = v => '$' + Math.round(v).toLocaleString('en-US');
  const isLanding = () => document.body.classList.contains('v2-landing');
  const series = () => (typeof SERIES !== 'undefined' && Array.isArray(SERIES) && SERIES.length > 1) ? SERIES : null;
  const balance = () => (typeof currentTreasuryBalance === 'function') ? currentTreasuryBalance() : (series() ? series()[series().length - 1].v : null);

  // pixel logo: the mark sampled to a 13x10 bitmap
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = 13; c.height = 10;
    const x = c.getContext('2d', { willReadFrequently: true });
    const h = 13 * img.height / img.width; x.drawImage(img, 0, (10 - h) / 2, 13, h);
    const px = x.getImageData(0, 0, 13, 10).data, out = root.querySelector('.le-brand canvas').getContext('2d');
    for (let i = 0; i < 130; i++) if (px[i * 4 + 3] > 115) { out.fillStyle = '#4c9af8'; out.fillRect(i % 13, (i / 13) | 0, 1, 1); }
  };
  img.src = 'variational-symbol-transparent.png?v=4';

  const RAMP = [[8, 22, 60], [22, 70, 170], [40, 120, 240], [76, 154, 248], [130, 200, 255], [225, 242, 255]];
  const ramp = k => {
    k = Math.max(0, Math.min(1, k));
    const f = k * (RAMP.length - 1), i = Math.min(RAMP.length - 2, Math.floor(f)), t = f - i;
    return RAMP[i].map((c, n) => Math.round(c + (RAMP[i + 1][n] - c) * t)).join(',');
  };
  let rnd;
  const rand = () => (rnd = (rnd * 1664525 + 1013904223) % 4294967296) / 4294967296;

  let S = [], inflow = [], p90 = 1, MAX = 1, seen = 0;
  let W = 0, H = 0, dpr = 1, C = 9, cols = 0, rowsMax = 0, baseY = 0, colDay = [], lift = [], mx = -1e4;

  function readData() {
    const src = series();
    if (!src) return false;
    S = src.filter(p => p.v > 0).map(p => [p.d, p.v]);
    const live = balance();
    const today = new Date().toISOString().slice(0, 10);
    if (isFinite(live) && S[S.length - 1][0] < today) S.push([today, live]);
    inflow = S.map((p, i) => i ? Math.max(0, p[1] - S[i - 1][1]) : 0);
    const sorted = inflow.slice().sort((a, b) => a - b);
    p90 = sorted[Math.floor(sorted.length * .9)] || 1;
    MAX = S[S.length - 1][1];
    seen = src.length;
    buildAnnotations();
    const t30 = Date.now() - 30 * 864e5;
    let back = null; for (let i = S.length - 1; i >= 0; i--) if (Date.parse(S[i][0]) <= t30) { back = S[i][1]; break; }
    countUp(added, back == null ? null : MAX - back, v => '+' + money(v, 2));
    countUp(days, S.length, v => String(Math.round(v)));

    return true;
  }
  function countUp(el, target, fmt) {
    if (!el || target == null) return;
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1600); el.textContent = fmt(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function layout() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const r = host.getBoundingClientRect(); W = r.width; H = r.height;
    if (!W || !H || !S.length) return false;
    cv.width = W * dpr; cv.height = H * dpr;
    C = W < 820 ? 6 : 9;
    cols = Math.ceil(W / C);
    baseY = Math.floor((H - 64) / C) * C;
    const reserve = W < 700 ? 80 : Math.max(48, H * .08);
    rowsMax = Math.max(1, Math.floor((baseY - reserve) / C));
    colDay = [];
    for (let c = 0; c < cols; c++) {
      const i = Math.round(c * (S.length - 1) / (cols - 1));
      // inflow over the days this column covers, so no big day is skipped
      const i0 = c ? Math.round((c - 1) * (S.length - 1) / (cols - 1)) + 1 : 0;
      let f = 0; for (let k = i0; k <= i; k++) f += inflow[k];
      colDay.push({ x: c * C, d: S[i][0], v: S[i][1], f, h: Math.max(1, Math.round(S[i][1] / MAX * rowsMax)) });
    }
    placeAnnotations();
    return true;
  }
  function draw(progress, t) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const fc = (cols - 1) * progress, upto = Math.max(0, Math.floor(fc)), frac = fc - upto;
    rnd = 20261030;
    const sweep = progress >= 1 ? ((t / 2600) % 1.5) - .25 : -9; // light band crossing the area once risen
    for (let c = 0; c <= Math.min(cols - 1, upto + 1); c++) {
      const col = colDay[c], heat = Math.min(1, col.f / p90);
      const near = Math.max(0, 1 - Math.abs(col.x + C / 2 - mx) / 140);
      lift[c] = (lift[c] || 0) + (near - (lift[c] || 0)) * .14;
      const glow = lift[c] + Math.max(0, 1 - Math.abs(c / cols - sweep) / .06) * .5;
      const h = c > upto ? Math.floor(col.h * frac) : col.h + Math.round(lift[c] * 3); // leading column grows up, cursor lifts
      for (let r = 0; r < h; r++) {
        const y = baseY - (r + 1) * C, fromTop = h - 1 - r;
        // body darkens toward the floor; the top few cells carry that day's heat
        const k = (fromTop === 0 ? .62 + heat * .38 : fromTop < 3 ? .45 + heat * .3 - fromTop * .06 : .34 * (r / rowsMax) + .1) + glow * .32;
        g.fillStyle = `rgb(${ramp(k)})`;
        g.fillRect(col.x + 1, y + 1, C - 2, C - 2);
      }
      const n = c > upto ? 0 : Math.round(heat * 4); // sparks above the big days
      for (let k = 0; k < n; k++) {
        const sx = col.x + Math.round((rand() - .5) * 4) * C, sy = baseY - (col.h + 1 + Math.floor(rand() * 4)) * C;
        g.fillStyle = `rgba(${ramp(.6 + rand() * .4)},${.25 + rand() * .45})`;
        g.fillRect(sx + 1, sy + 1, C - 2, C - 2);
      }
    }
    // Milestones enter only when the animated timeline reaches their exact day.
    // Replay clears them so the labels never float over an unreached graph.
    annotations.forEach(a => {
      const reached=progress>=a.i/(S.length-1);
      if(a.el.classList.contains('is-reached')!==reached){
        a.el.classList.toggle('is-reached',reached);
        a.el.setAttribute('aria-hidden',String(!reached));
        if(a.source)a.el.tabIndex=reached?0:-1;
      }
      if(!reached)return;
      const color = a.kind === 'launch' ? '#f6c96a' : '#bfe0ff';
      g.save(); g.strokeStyle=color; g.lineWidth=1; g.globalAlpha=a.kind === 'launch' ? .42 : .6;
      g.setLineDash(a.kind === 'launch' ? [4,4] : [2,4]);
      g.beginPath();
      if(a.kind === 'launch') { g.moveTo(a.x,H-a.el.offsetHeight-14); g.lineTo(a.x,a.y); }
      else { g.moveTo(a.labelX,a.labelY+6); g.lineTo(a.x,a.labelY+14); g.lineTo(a.x,a.y); }
      g.stroke(); g.setLineDash([]); g.globalAlpha=1;
      g.setLineDash([]); g.beginPath(); g.arc(a.x,a.y,a.kind==='launch'?4:3,0,Math.PI*2); g.fillStyle='#020812'; g.fill(); g.stroke();
      g.fillStyle=color; g.fillRect(a.x-1,a.y-1,2,2); g.restore();
    });
    // live head: the current top cell pulses and carries the running balance
    const head = colDay[upto], hy = baseY - head.h * C, done = progress >= 1;
    const pulse = .55 + .45 * Math.sin(t / 220);
    g.fillStyle = `rgba(76,154,248,${.35 * pulse})`; g.fillRect(head.x - C, hy - C, C * 3, C * 3);
    g.fillStyle = `rgba(225,242,255,${pulse})`; g.fillRect(head.x - 1, hy - 1, C + 2, C + 2);
    const value = done ? (balance() ?? MAX) : head.v;
    const amount = money(value, 2);
    const right = W - 16;
    g.save();
    g.textAlign = 'right';
    if (done) {
      const x = Math.min(W - 5, head.x + C / 2);
      const y = hy + C / 2;
      g.strokeStyle = '#82c8ff';
      g.fillStyle = '#e1f2ff';
      g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill();
      if (y > 48) {
        g.globalAlpha = .55;
        g.beginPath(); g.moveTo(x, y - 7); g.lineTo(right, 42); g.stroke();
        g.globalAlpha = 1;
      }
      g.font = `750 ${W < 600 ? 23 : 29}px "Geist Mono", monospace`;
      g.fillText(amount, right, 32);
      const labelRight = right - g.measureText(amount).width - 12;
      g.font = '700 12px "Geist Mono", monospace';
      g.fillStyle = '#82c8ff'; g.fillText('NOW', labelRight, 29);
    } else {
      g.font = '500 12px "Geist Mono", monospace';
      g.fillStyle = '#d6e4f5'; g.fillText(head.d.slice(5) + ' ' + amount, right, 24);
    }
    g.restore();
    if (count) count.textContent = money(value, 2);
  }

  // rise for DUR, hold on today's balance for HOLD, replay; restarts whenever the landing is shown
  const DUR = 4200, HOLD = 6000;
  let t0 = performance.now(), ready = false, wasShown = false;
  function frame(t) {
    const shown = isLanding() && !document.hidden;
    if (shown) {
      const s = series();
      if (!ready || (s && s.length !== seen)) { ready = readData() && layout(); t0 = t; }
      else if (!wasShown) { layout(); t0 = t; }
      if (ready) {
        const k = Math.min(1, ((t - t0) % (DUR + HOLD)) / DUR);
        draw(k < 1 ? 1 - Math.pow(1 - k, 1.8) : 1, t);
      }
    }
    wasShown = shown;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  addEventListener('resize', () => { if (ready) layout(); });
  host.addEventListener('click', e => { if (!e.target.closest('a')) t0 = performance.now(); });
  host.addEventListener('pointermove', e => {
    if (!ready) return;
    if (e.target.closest('.le-marker')) { tip.style.display='none'; mx=-1e4; return; }
    const x = e.clientX - host.getBoundingClientRect().left;
    mx = x;
    const c = colDay[Math.max(0, Math.min(cols - 1, Math.round(x / C)))];
    tip.innerHTML = `${c.d}<br>Treasury ${full(c.v)}<br>Added +${full(c.f)}`;
    tip.style.display = 'block';
    const left = c.x + 12 + tip.offsetWidth <= W - 8 ? c.x + 12 : c.x - tip.offsetWidth - 12;
    const top = baseY - c.h * C - tip.offsetHeight - 10;
    tip.style.left = Math.max(8, left) + 'px';
    tip.style.top = Math.max(52, Math.min(top, H - tip.offsetHeight - 8)) + 'px';
  });
  host.addEventListener('pointerleave', () => { tip.style.display = 'none'; mx = -1e4; });
})();
