/* New Year scan (QX): plays on 1 January 2027 only, every time the employee app is opened, on phone and desktop.
 * A probe scans 2026 ("Defect detected"), then 2027 ("a bright year ahead"). Tap, Skip or Esc closes it.
 * Coming back to the app after 5 minutes or more counts as opening it. Check it on any day with ?newyear=preview.
 * Safe to delete after 1 January 2027: remove this file, its <script> line in index.html and its entry in sw.js. */
(function () {
  'use strict';
  if (window.QNewYear) return;
  var DAY = '2027-01-01', AWAY = 5 * 60000, END = 10.8, T1 = [0.4, 2.5], T2 = [4.9, 7.2], COLS = 88, ROWS = 30, MASK = {};
  var FONT = "'QI Calibri',Calibri,Carlito,Arial,sans-serif", raf = 0, box = null, hiddenAt = 0, timer = 0, oldOverflow = '';
  var css = '.qny{position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:#061425;cursor:pointer;opacity:0;font-family:' + FONT + ';-webkit-tap-highlight-color:transparent}' +
    '.qny canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}' +
    '.qny-t{position:absolute;left:0;right:0;text-align:center;color:#fff;padding:0 18px}.qny-t>*{display:block;opacity:0;transform:translateY(12px);transition:opacity .5s,transform .5s}' +
    '.qny-t b{font-size:clamp(26px,3.4vw,40px);line-height:1.15}.qny-t span{font-size:17px;line-height:1.35;margin-top:6px;color:#cfe3ee}.qny-1 b{color:#ff9284}' +
    '.qny.r1 .qny-1>*,.qny.r2 .qny-2>*{opacity:1;transform:none}.qny.r2 .qny-2 span{transition-delay:.45s}' +
    '.qny button{position:absolute;right:14px;top:calc(14px + env(safe-area-inset-top,0px));border:0;background:rgba(255,255,255,.14);color:#fff;border-radius:99px;min-height:40px;padding:0 18px;font:600 14px/1 ' + FONT + ';cursor:pointer}.qny button:focus-visible{outline:2px solid #e97132;outline-offset:2px}' +
    '@media print{.qny{display:none}}';

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function rnd(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.slice(i, i + 2), 16); }); }
  function mix(a, b, p) { var A = hex(a), B = hex(b); return 'rgb(' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * p); }).join(',') + ')'; }
  function heat(a) { return a < 0.5 ? mix('#156082', '#4fd0c0', a * 2) : mix('#ffd166', '#e97132', a * 2 - 1); }
  /* the year as a grid of scan cells, and the box around its last digit */
  function mask(y) {
    if (MASK[y]) return MASK[y];
    var o = document.createElement('canvas'); o.width = COLS; o.height = ROWS;
    var k = o.getContext('2d'); k.font = '700 38px ' + FONT; k.textBaseline = 'middle'; k.fillStyle = '#fff';
    var W = k.measureText(y).width, max = COLS - 4, x0 = Math.max(2, (COLS - W) / 2); k.fillText(y, x0, ROWS / 2 + 1, max);
    var d = k.getImageData(0, 0, COLS, ROWS).data, m = [], i, j; for (i = 0; i < COLS * ROWS; i++) m.push(d[i * 4 + 3] / 255);
    var from = Math.round(x0 + k.measureText(y.slice(0, 3)).width * Math.min(1, max / W)), a = COLS, b = 0, t = ROWS, u = 0;
    for (j = 0; j < ROWS; j++) for (i = from; i < COLS; i++) if (m[j * COLS + i] > 0.35) { a = Math.min(a, i); b = Math.max(b, i); t = Math.min(t, j); u = Math.max(u, j); }
    return (MASK[y] = { m: m, box: [a, t, b, u] });
  }
  function cell(w, h) { return Math.min(w * 0.92, 980, h * 1.35) / COLS; }
  /* one frame, drawn from the time alone */
  function draw(c, w, h, t) {
    var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#061425'); g.addColorStop(1, '#0e2841'); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, w, h);
    var two = t >= T2[0] - 0.35, T = two ? T2 : T1, M = mask(two ? '2027' : '2026'), m = M.m, cw = cell(w, h), ch = cw * 1.05, x0 = (w - COLS * cw) / 2, y0 = h * 0.17, bw = COLS * cw, bh = ROWS * ch;
    var P = clamp((t - T[0]) / (T[1] - T[0]), 0, 1) * COLS, done = clamp((t - T[1] - 0.1) / 0.6, 0, 1), out = two ? 1 : 1 - ease((t - 4.1) / 0.4), r = rnd(5), i, x, y;
    c.strokeStyle = 'rgba(120,190,215,.12)'; c.lineWidth = 1; c.beginPath();
    for (i = 0; i <= 11; i++) { x = x0 + bw * i / 11; c.moveTo(x, y0); c.lineTo(x, y0 + bh); }
    for (i = 0; i <= 4; i++) { y = y0 + bh * i / 4; c.moveTo(x0, y); c.lineTo(x0 + bw, y); } c.stroke();
    for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) {
      var n = r(), v = m[y * COLS + x]; if (x > P) continue;
      var fresh = clamp(1 - (P - x) / 9, 0, 1) * (1 - done), shine = two ? done * Math.max(0, 1 - Math.abs((t - T[1] - 0.4) * 38 - x - y * 0.6) / 9) : 0;
      if (v > 0.35) { c.globalAlpha = out; c.fillStyle = shine > 0.05 || fresh > 0.1 ? mix('#f39a4c', '#fff6dc', Math.max(shine, fresh * 0.8)) : !two && x >= M.box[0] - 1 ? mix('#ff6b57', '#c22f26', n * 0.8) : two ? heat(clamp(0.62 + n * 0.38 - (1 - v) * 0.2, 0, 1)) : mix('#2f8ea3', '#56c4bd', n); }
      else { c.globalAlpha = out * (0.1 + n * 0.22 + fresh * 0.3) * (1 - done * 0.6); c.fillStyle = heat(n * 0.45); }
      c.fillRect(x0 + x * cw + 0.5, y0 + y * ch + 0.5, cw - 1, ch - 1);
    }
    if (!two && done) {   // mark the 6 the way an indication is marked
      var B = M.box, p = cw * 1.6, X = x0 + B[0] * cw - p, Y = y0 + B[1] * ch - p, X2 = x0 + (B[2] + 1) * cw + p, Y2 = y0 + (B[3] + 1) * ch + p, k = Math.min(26, bh * 0.16), z = (1 - ease(done)) * 14;
      c.globalAlpha = out * done * (0.72 + 0.28 * Math.cos((t - T[1]) * 9)); c.strokeStyle = '#ff8272'; c.lineWidth = Math.max(2, cw * 0.3); c.beginPath();
      [[X - z, Y - z, 1, 1], [X2 + z, Y - z, -1, 1], [X - z, Y2 + z, 1, -1], [X2 + z, Y2 + z, -1, -1]].forEach(function (q) { c.moveTo(q[0] + k * q[2], q[1]); c.lineTo(q[0], q[1]); c.lineTo(q[0], q[1] + k * q[3]); }); c.stroke();
    }
    c.globalAlpha = 1; var px = x0 + P * cw;
    if (P > 0 && P < COLS) {   // the probe
      g = c.createLinearGradient(px - cw * 8, 0, px, 0); g.addColorStop(0, 'rgba(120,235,225,0)'); g.addColorStop(1, 'rgba(120,235,225,.38)'); c.fillStyle = g; c.fillRect(px - cw * 8, y0 - 8, cw * 8, bh + 16);
      c.fillStyle = '#d6fffa'; c.fillRect(px - 1, y0 - 12, 2.5, bh + 24); c.fillStyle = '#e9edf2'; c.fillRect(px - cw * 2.2, y0 - 12 - cw * 3, cw * 4.4, cw * 3); c.fillStyle = '#e97132'; c.fillRect(px - cw * 2.2, y0 - 12 - cw * 0.7, cw * 4.4, cw * 0.7);
    }
    // the live signal: its middle echo follows what is under the probe, and stays high while the defect is reported
    var by = h * 0.95, ah = h * 0.09, ci = Math.min(COLS - 1, Math.floor(P)), amp = 0; for (y = 0; y < ROWS; y++) amp += m[y * COLS + ci];
    var flaw = !two && done ? out : 0; amp = flaw ? 1.05 * flaw : P >= COLS ? 0.2 : amp / 14;
    function echo(u, at, s, k) { return k * Math.exp(-Math.pow(u - at, 2) / s) * Math.abs(Math.sin(u * 420 + t * 14)); }
    function trace(col, lw) {
      c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
      for (var j = 0; j <= 260; j++) { var u = j / 260, a = echo(u, 0.05, 0.0004, 1) + echo(u, flaw ? 0.5 : 0.42 + 0.05 * Math.sin(t * 3), 0.0009, clamp(amp, 0, 1.05)) + echo(u, 0.9, 0.0005, 0.6) + 0.025 * Math.abs(Math.sin(u * 310 + t * 40)); c[j ? 'lineTo' : 'moveTo'](x0 + u * bw, by - a * ah); }
      c.stroke();
    }
    c.globalAlpha = two ? 1 - done * 0.55 : 1; c.strokeStyle = 'rgba(120,190,215,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, by + 1); c.lineTo(x0 + bw, by + 1); c.stroke();
    trace(flaw ? 'rgba(255,110,90,.25)' : 'rgba(95,225,205,.22)', 6); trace(flaw ? '#ff8f80' : '#7af0dc', 1.6); c.globalAlpha = 1;
  }

  function saved() { try { return JSON.parse(localStorage.getItem('qts.v1')) || {}; } catch (e) { return {}; } }
  function isDay() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) === DAY; }
  function hasLink() { return !!saved().token || /[?&]t=/.test(location.search); }   // the personal link; without it the app shows only its paste-your-link page
  function preview() { return /[?&]newyear=preview/.test(location.search); }
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); stop(); } }
  function stop() {
    cancelAnimationFrame(raf); clearTimeout(timer); raf = 0; if (!box) return;
    if (box.parentNode) box.parentNode.removeChild(box); box = null; document.documentElement.style.overflow = oldOverflow; document.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', size);
  }
  var ctx, W, H;
  function size() {
    if (!box) return; var cv = box.querySelector('canvas'), d = Math.min(window.devicePixelRatio || 1, 2); W = box.clientWidth; H = box.clientHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx = cv.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0);
    var y = H * 0.17 + ROWS * 1.05 * cell(W, H) + H * 0.035; [].forEach.call(box.querySelectorAll('.qny-t'), function (e) { e.style.top = y + 'px'; });
  }
  function show(t) { draw(ctx, W, H, t); box.classList.toggle('r1', t > T1[1] + 0.1 && t < 4.1); box.classList.toggle('r2', t > T2[1] + 0.15); }
  function play() {
    if (box) return;
    try {
      if (!document.getElementById('qny-css')) { var s = document.createElement('style'); s.id = 'qny-css'; s.textContent = css; document.head.appendChild(s); }
      var name = String((saved().profile || {}).name || '').trim().split(/\s+/)[0];
      box = document.createElement('div'); box.className = 'qny'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Happy New Year 2027');
      box.innerHTML = '<canvas aria-hidden="true"></canvas><div class="qny-t qny-1"><span>Scan result</span><b>Defect detected</b></div><div class="qny-t qny-2"><b></b><span>Scan result: a bright year ahead</span></div><button type="button">Skip</button>';
      box.querySelector('.qny-2 b').textContent = 'Happy New Year' + (name ? ', ' + name : '');
      box.onclick = stop; oldOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; document.body.appendChild(box);
      document.addEventListener('keydown', onKey, true); window.addEventListener('resize', size); size();
      if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) {   // no sweep: the two results as still pictures
        box.style.opacity = 1; show(3.2); timer = setTimeout(function () { if (!box) return; show(8.6); timer = setTimeout(stop, 4000); }, 2500); return;
      }
      var t0 = 0;
      raf = requestAnimationFrame(function step(n) {
        if (!box) return; t0 = t0 || n; var t = (n - t0) / 1000; if (t >= END) return stop();
        try { show(t); } catch (e) { return stop(); }
        box.style.opacity = Math.min(1, t / 0.3, (END - t) / 0.6); raf = requestAnimationFrame(step);
      });
    } catch (e) { stop(); }   // a greeting must never get in the way of the app
  }
  function opened() { if (preview() || (isDay() && hasLink())) play(); }
  window.QNewYear = { play: play, stop: stop };
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt >= AWAY && isDay() && hasLink()) play();
    hiddenAt = 0;
  });
  if (document.visibilityState === 'hidden') hiddenAt = Date.now() - AWAY;   // opened in the background: plays when it is first looked at
  else opened();
})();
