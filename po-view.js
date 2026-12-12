/* QInsight PO viewer: shows a PO copy (PDF or image) as drawn pages inside the app, with no link and no download button.
   Used by the Orders tab (orders.js) and the accounts portal. window.QPoView.open({ name, mime, b64 }) */
(function () {
  var PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  var css = '.qpv{position:fixed;inset:0;z-index:9999;background:rgba(14,40,65,.86);display:flex;flex-direction:column;font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;-webkit-user-select:none;user-select:none}' +
    '.qpv-bar{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0e2841;color:#fff;font-size:15px}.qpv-bar b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.qpv-bar button{border:0;border-radius:8px;background:#e97132;color:#0e2841;font-weight:700;padding:8px 14px;font-size:15px;cursor:pointer;min-height:40px}' +
    '.qpv-body{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;align-items:center;gap:12px;-webkit-overflow-scrolling:touch}' +
    '.qpv-body canvas{background:#fff;box-shadow:0 2px 12px rgba(0,0,0,.35);max-width:100%;height:auto;pointer-events:none}.qpv-msg{color:#fff;padding:30px;text-align:center}' +
    '@media print{.qpv{display:none!important}}';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bytes(b64) { var s = atob(b64), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    return new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = PDFJS + 'pdf.min.js';
      s.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; ok(window.pdfjsLib); };
      s.onerror = function () { bad(new Error('The PDF viewer could not load. Check the connection and try again.')); };
      document.head.appendChild(s);
    });
  }
  function shell(title) {
    if (!document.getElementById('qpv-css')) { var st = el('style'); st.id = 'qpv-css'; st.textContent = css; document.head.appendChild(st); }
    var o = el('div', 'qpv'), bar = el('div', 'qpv-bar', '<b>' + esc(title) + '</b><span style="font-size:13px;opacity:.75">View only</span>'), x = el('button', '', '‹ Back'), body = el('div', 'qpv-body');
    bar.appendChild(x); o.appendChild(bar); o.appendChild(body);
    var stop = function (e) { e.preventDefault(); };
    o.addEventListener('contextmenu', stop); o.addEventListener('dragstart', stop); o.addEventListener('copy', stop);
    var key = function (e) { if (e.key === 'Escape') close(); if ((e.ctrlKey || e.metaKey) && /^[sp]$/i.test(e.key)) e.preventDefault(); };
    var pushed = false;
    function shut() { document.removeEventListener('keydown', key, true); removeEventListener('popstate', onPop); o.remove(); }
    function onPop() { pushed = false; shut(); }
    function close() { if (pushed) history.back(); else shut(); }
    try { history.pushState({ qpv: 1 }, ''); pushed = true; addEventListener('popstate', onPop); } catch (e) {}
    x.onclick = close; document.addEventListener('keydown', key, true);
    document.body.appendChild(o);
    return body;
  }
  function draw(body, w, h, paint) {
    var c = el('canvas'), r = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(w * r); c.height = Math.round(h * r); c.style.width = w + 'px';
    body.appendChild(c); var ctx = c.getContext('2d'); ctx.scale(r, r); return paint(ctx, c);
  }
  function open(f) {
    var body = shell(f.name || 'PO copy'), width = Math.min(900, window.innerWidth - 28);
    body.innerHTML = '<div class="qpv-msg">Opening…</div>';
    var data = bytes(f.b64); f = Object.assign({}, f, { b64: null });
    if (/^image\//.test(f.mime)) {
      var url = URL.createObjectURL(new Blob([data], { type: f.mime })), img = new Image();
      img.onload = function () { body.innerHTML = ''; var w = Math.min(width, img.naturalWidth), h = img.naturalHeight * w / img.naturalWidth; draw(body, w, h, function (ctx) { ctx.drawImage(img, 0, 0, w, h); }); URL.revokeObjectURL(url); };
      img.onerror = function () { body.innerHTML = '<div class="qpv-msg">This image could not be shown.</div>'; URL.revokeObjectURL(url); };
      img.src = url; return;
    }
    loadPdfJs().then(function (lib) { return lib.getDocument({ data: data }).promise; }).then(function (pdf) {
      body.innerHTML = '';
      var n = 0, next = function () {
        if (++n > pdf.numPages) return;
        pdf.getPage(n).then(function (pg) {
          var v1 = pg.getViewport({ scale: 1 }), s = width / v1.width, vp = pg.getViewport({ scale: s });
          return draw(body, vp.width, vp.height, function (ctx) { return pg.render({ canvasContext: ctx, viewport: vp }).promise; });
        }).then(next);
      };
      next();
    }).catch(function (e) { body.innerHTML = '<div class="qpv-msg">' + esc(e.message || 'This PDF could not be shown.') + '</div>'; });
  }
  window.QPoView = { open: open };
})();
