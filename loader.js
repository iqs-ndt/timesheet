/* QInsight "ultrasonic scan" waiting animation, shared by the employee app and the portals.
 * QScan.html(caption, { small: true }) returns the markup (caption may hold simple HTML).
 * A placeholder <div data-qscan="Loading…"></div> is upgraded automatically once the page has loaded. */
(function () {
  if (window.QScan) return;
  var css =
    '.qscan{display:flex;flex-direction:column;align-items:center;gap:12px;padding:18px 8px;color:#0e2841;font:700 15px/1.4 Arial,Helvetica,sans-serif;text-align:center}' +
    '.qscan svg{width:240px;max-width:100%;height:auto;display:block}' +
    '.qscan-cap{font-weight:700}' +
    '.qscan-sm{flex-direction:row;justify-content:flex-start;gap:12px;padding:2px 0;font-size:13px;text-align:left}' +
    '.qscan-sm svg{width:96px;flex:0 0 auto}' +
    '.qscan-probe{animation:qscanProbe 4s linear infinite alternate}' +
    '.qscan-flaw{opacity:0;animation:qscanFlaw 4s linear infinite alternate}' +
    '.qscan-cursor{animation:qscanCursor 1.6s linear infinite}' +
    '@keyframes qscanProbe{from{transform:translateX(0)}to{transform:translateX(200px)}}' +
    '@keyframes qscanFlaw{0%,48%{opacity:0}58.5%{opacity:1}69%,100%{opacity:0}}' +
    '@keyframes qscanCursor{from{transform:translateX(0)}to{transform:translateX(252px)}}' +
    '@media (prefers-reduced-motion:reduce){.qscan-probe,.qscan-flaw,.qscan-cursor{animation:none}.qscan-flaw{opacity:1}}';
  var svg =
    '<svg viewBox="0 0 300 210" aria-hidden="true" focusable="false">' +
    '<rect x="20" y="52" width="260" height="26" fill="#E8EEF4"/><rect x="20" y="52" width="260" height="2" fill="#0E2841"/>' +
    '<ellipse cx="160" cy="68" rx="5" ry="2" fill="#0E2841" opacity=".28"/>' +
    '<g class="qscan-probe"><polygon points="43,52 33,78 53,78" fill="#E97132" opacity=".16"/>' +
    '<rect x="30" y="24" width="26" height="22" rx="4" fill="#0E2841"/><rect x="30" y="46" width="26" height="5" fill="#F59A35"/>' +
    '<rect x="40" y="12" width="6" height="12" rx="2" fill="#0E2841"/></g>' +
    '<rect x="20.5" y="96.5" width="259" height="105" rx="8" fill="#F8F9FB" stroke="#C5CED8"/>' +
    '<g stroke="#0E2841" stroke-opacity=".07" stroke-width="1"><line x1="20" y1="122" x2="280" y2="122"/><line x1="20" y1="148" x2="280" y2="148"/>' +
    '<line x1="20" y1="174" x2="280" y2="174"/><line x1="72" y1="96" x2="72" y2="202"/><line x1="124" y1="96" x2="124" y2="202"/>' +
    '<line x1="176" y1="96" x2="176" y2="202"/><line x1="228" y1="96" x2="228" y2="202"/></g>' +
    '<path d="M28 186 L40 186 Q44 186 45 160 Q46 112 48 112 Q50 112 51 160 Q52 186 56 186 L238 186 Q242 186 243 168 Q244 134 246 134 Q248 134 249 168 Q250 186 254 186 L272 186" fill="none" stroke="#0E2841" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path class="qscan-flaw" d="M150 186 Q154 186 155 172 Q156 150 158 150 Q160 150 161 172 Q162 186 166 186" fill="none" stroke="#E97132" stroke-width="2.8" stroke-linecap="round"/>' +
    '<rect class="qscan-cursor" x="22" y="98" width="2" height="102" fill="#E97132" opacity=".25"/>' +
    '</svg>';
  function inject() {
    if (document.getElementById('qscan-css')) return;
    var s = document.createElement('style'); s.id = 'qscan-css'; s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }
  function html(caption, opts) {
    inject();
    var small = opts && opts.small;
    return '<div class="qscan' + (small ? ' qscan-sm' : '') + '" role="status" aria-live="polite">' + svg +
      (caption ? '<div class="qscan-cap">' + caption + '</div>' : '') + '</div>';
  }
  function upgrade(root) {
    var list = (root || document).querySelectorAll('[data-qscan]');
    for (var i = 0; i < list.length; i++) {
      var el = list[i], cap = el.getAttribute('data-qscan');
      el.removeAttribute('data-qscan');
      el.innerHTML = html(cap.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }));
    }
  }
  window.QScan = { html: html, upgrade: upgrade };
  inject();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { upgrade(); });
  else upgrade();
})();
/* HelpDesk "?" button on every page (module HD): loads hd-widget.js once. */
(function () {
  if (window.QHD_LOADING || /helpdesk\.html$/.test(location.pathname)) return;
  window.QHD_LOADING = true;
  var s = document.createElement('script'); s.src = 'hd-widget.js'; s.defer = true;
  (document.head || document.documentElement).appendChild(s);
})();
