/* Shared code for the Training pages that need no sign-in: enrol.html, trainer.html, feedback.html, verify.html.
 * QInsight branding (navy / orange, Calibri). The key in the link (?k=…) is the only access. */
(function () {
  var API = (window.QTS_CONFIG || {}).API_URL || '';
  var css = '' +
    ':root{--navy:#0e2841;--orange:#e97132;--amber:#f59a35;--ink:#1f2f3f;--muted:#5a6a7a;--line:#d8e0e8;--bg:#f4f6f9;--ok:#1f8a5b;--bad:#b23b2e}' +
    '*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.45 Calibri,Carlito,"Segoe UI",system-ui,-apple-system,Arial,sans-serif;-webkit-text-size-adjust:100%}' +
    'button{font:inherit;cursor:pointer}[hidden]{display:none!important}' +
    '.hd{background:var(--navy);color:#fff;padding:14px 16px 12px;position:relative}.hd:before{content:"";position:absolute;left:0;top:0;width:120px;height:5px;background:var(--amber)}' +
    '.hd .row{display:flex;align-items:center;gap:10px;max-width:760px;margin:0 auto}.hd img{height:30px;background:#fff;border-radius:6px;padding:3px 6px}.hd b{font-size:17px}.hd small{display:block;color:#c9d3dd;font-size:13px}' +
    '.wrap{max-width:760px;margin:0 auto;padding:14px 14px 90px}' +
    '.card{background:#fff;border-radius:14px;box-shadow:0 2px 10px rgba(14,40,65,.07);padding:16px;margin-bottom:12px}' +
    'h1{font-size:22px;color:var(--navy);margin:4px 0 2px}h2{font-size:18px;color:var(--navy);margin:0 0 8px}.rule{width:80px;height:4px;background:var(--orange);margin:6px 0 10px}' +
    '.muted{color:var(--muted);font-size:14px}label{display:block;font-weight:700;font-size:14px;color:var(--muted);margin:12px 0 4px}' +
    'input[type=text],input[type=email],input[type=tel],input[type=number],textarea,select{width:100%;border:1px solid var(--line);border-radius:10px;padding:11px 12px;font:inherit;font-size:16px;background:#fff;color:var(--ink)}' +
    'input:focus,textarea:focus{outline:0;border-color:#156082;box-shadow:0 0 0 3px rgba(21,96,130,.15)}' +
    '.btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 20px;border:0;border-radius:10px;background:var(--navy);color:#fff;font-weight:700;font-size:16px}' +
    '.btn.or{background:var(--orange)}.btn.ghost{background:#fff;color:var(--navy);border:1px solid var(--line)}.btn.sm{min-height:34px;padding:0 12px;font-size:14px}.btn:disabled{opacity:.5}' +
    '.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.sp{flex:1}' +
    '.steps{display:flex;margin:6px 0 14px}.steps div{flex:1;padding:8px 4px;border-bottom:4px solid var(--line);font-size:13px;font-weight:700;color:var(--muted);text-align:center}' +
    '.steps .done{border-color:var(--ok);color:var(--ok)}.steps .cur{border-color:var(--orange);color:var(--navy)}' +
    '.pill{display:inline-block;padding:2px 9px;border-radius:99px;font-size:12px;font-weight:700}.ok{background:#e6f3ec;color:var(--ok)}.bad{background:#fbeceb;color:var(--bad)}.wait{background:#fdf1e7;color:#b85a1c}' +
    '.doc{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}.doc:last-child{border:0}' +
    '.msg{border-radius:10px;padding:11px 13px;margin:10px 0;font-size:15px}.msg.err{background:#fbeceb;color:var(--bad)}.msg.okm{background:#e6f3ec;color:var(--ok)}' +
    '.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--navy);color:#fff;padding:11px 18px;border-radius:10px;font-weight:700;z-index:50;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:90vw}' +
    'table{width:100%;border-collapse:collapse}td,th{padding:8px 6px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}th{font-size:13px;color:var(--muted)}' +
    '.big{font-size:20px;font-weight:700;color:var(--navy)}';
  function inject() { var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function qs(k) { return new URLSearchParams(location.search).get(k) || ''; }
  function api(action, extra) {
    if (!API) return Promise.reject(new Error('The page is not configured (config.js).'));
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null, t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 60000);
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: action }, extra || {})), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
      .catch(function () { throw new Error('No connection. Please check your internet and try again.'); })
      .then(function (r) { clearTimeout(t); return r.json().catch(function () { throw new Error('The server is busy. Please try again in a minute.'); }); })
      .then(function (j) { if (!j.ok) { var e = new Error(j.error || 'Something went wrong'); e.code = j.code; throw e; } if (j.company) brand(j.company); return j; });
  }
  function toB64(file) { return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result).split(',')[1] || ''); }; fr.onerror = rej; fr.readAsDataURL(file); }); }
  /** Shrinks photos to max 1600 px (JPEG) so uploads stay small on phones. Other files are sent as they are. */
  function shrink(file) {
    if (!/^image\/(jpeg|png|webp|heic)/i.test(file.type) || file.size < 600 * 1024) return Promise.resolve(file);
    return new Promise(function (res) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) { URL.revokeObjectURL(url); res(b ? new File([b], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); res(file); };
      img.src = url;
    });
  }
  function download(file) {
    var bin = atob(file.b64), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([u8], { type: file.mime || 'application/octet-stream' })), a = document.createElement('a');
    a.href = url; a.download = file.name || 'file'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }
  var tt = null;
  function toast(m) { var el = document.getElementById('trp-toast'); if (!el) { el = document.createElement('div'); el.id = 'trp-toast'; el.className = 'toast'; document.body.appendChild(el); } el.textContent = m; el.hidden = false; clearTimeout(tt); tt = setTimeout(function () { el.hidden = true; }, 3000); }
  function header(title, sub) {
    return '<div class="hd"><div class="row"><img src="logo.png" alt="QInsight"><div><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div></div></div>';
  }
  /** The batch's company (QInsight Consol, Insight Quality Services or Insight Global FZE) replaces the default name and logo in the header. */
  function brand(co) {
    var hd = document.querySelector('#top .hd'); if (!hd || !co || !co.name) return;
    var img = hd.querySelector('img'), sm = hd.querySelector('small');
    if (img) { if (co.logo) { img.src = co.logo; img.alt = co.short || co.name; img.hidden = false; } else img.hidden = true; }
    if (sm) sm.textContent = co.name;
    else { var b = hd.querySelector('b'); if (b) { sm = document.createElement('small'); sm.textContent = co.name; b.parentNode.appendChild(sm); } }
  }
  function loading(t) { return window.QScan ? QScan.html(t || 'Loading…') : '<div class="card muted">' + esc(t || 'Loading…') + '</div>'; }
  inject();
  window.TRP = { api: api, esc: esc, qs: qs, toB64: toB64, shrink: shrink, download: download, toast: toast, header: header, loading: loading, brand: brand };
})();
