/* QInsight Order Acknowledgement (module OA): the Orders tab of the employee app.
 * Shown to sales, the responsible persons and masters (backend decides: oaHello). Dashboard, OA log + detail, New OA / Revise, Open Orders.
 * Talks to the backend through the app bridge (QTS.api) with { args }. */
(function () {
  if (window.QTSOrders) return;
  var Q = null, root = null, role = '', V = { view: 'home' }, D = {}, busy = false;
  var REQ = [['client', 'Client name'], ['svc', 'Service type'], ['poNo', 'Customer PO no.'], ['contactPerson', 'Contact person'], ['contactEmail', 'Contact email'], ['scope', 'Scope summary'], ['lines', 'Line item with qty and rate']];
  var css = '' +
    '#tab-orders{max-width:1800px;margin:0 auto;padding:12px 12px 120px}body.oa-on .side{display:none!important}' +
    '.oa,.oa input,.oa select,.oa textarea,.oa button{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif}.oa *{box-sizing:border-box}.oa{font-size:15px;color:#2c3e50}' +
    '.oa h2{font-size:26px;margin:4px 0 0;color:#0e2841}.oa .rule{width:96px;height:5px;background:#e97132;margin:6px 0 0}.oa-head{align-items:flex-end;margin-bottom:12px}.oa h3{font-size:17px;margin:0 0 10px;color:#0e2841}' +
    '.oa-nav{display:flex;gap:6px;overflow-x:auto;padding:2px 0 12px;scrollbar-width:none}.oa-nav::-webkit-scrollbar{display:none}' +
    '.oa-nav button{flex:none;border:1px solid #c5ced8;background:#fff;border-radius:99px;padding:9px 16px;font-weight:700;font-size:15px;color:#0e2841;min-height:40px}.oa-nav button.on{background:#0e2841;border-color:#0e2841;color:#fff}' +
    '.oa-card{background:#fff;border-radius:10px;box-shadow:-3px 3px 13px rgba(0,0,0,.08);padding:16px;margin-bottom:14px}' +
    '.oa-k{display:grid;gap:12px;grid-template-columns:repeat(2,1fr);margin-bottom:14px}@media(min-width:900px){.oa-k{grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}}' +
    '.oa-kpi{background:#fff;border-radius:10px;box-shadow:-3px 3px 13px rgba(0,0,0,.08);padding:14px 16px;border-top:6px solid #0e2841}.oa-kpi b{display:block;font-size:30px;color:#0e2841;line-height:1.1}.oa-kpi div{font-weight:700;color:#0e2841}.oa-kpi span{font-size:13px;color:#5a6a7a}' +
    '.oa-g2{display:grid;gap:14px;grid-template-columns:1fr}@media(min-width:900px){.oa-g2{grid-template-columns:1fr 1fr}}' +
    '.oa table{width:100%;border-collapse:collapse;font-size:14px}.oa th{font-size:13px;color:#5a6a7a;text-align:left;font-weight:700;padding:8px;border-bottom:1px solid #dde3ea;white-space:nowrap}' +
    '.oa td{padding:9px 8px;border-bottom:1px solid #eef1f5;vertical-align:top}.oa tr.click{cursor:pointer}.oa tr.click:hover td{background:#f3f6f9}.oa tr.sel td{background:#e8eef4}.oa .r{text-align:right}' +
    '.oa-g2>*{min-width:0}.oa td.nw{white-space:nowrap}.oa-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}' +
    '.oa-pill{display:inline-block;border-radius:99px;padding:2px 10px;font-size:13px;font-weight:700;white-space:nowrap}.pw{background:#e3f3ec;color:#17694a}.pr{background:#fdeedd;color:#8a4410}.pn{background:#e8eef4;color:#0e2841}.pd{background:#fbe6e3;color:#9c2f23}.pc{background:#eef1f5;color:#5a6a7a}' +
    '.oa-btn{border:0;border-radius:8px;padding:10px 16px;font-weight:700;background:#e97132;color:#0e2841;font-size:15px;min-height:42px;cursor:pointer}.oa-btn.ghost{background:#fff;color:#0e2841;border:1px solid #c5ced8}.oa-btn.navy{background:#0e2841;color:#fff}' +
    '.oa-btn.sm{padding:5px 10px;font-size:13px;min-height:32px}.oa-btn:disabled{background:#e8eef4;color:#5a6a7a;cursor:not-allowed}' +
    '.oa-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.oa-sp{flex:1}.oa-muted{color:#5a6a7a;font-size:13px}' +
    '.oa label{display:block;font-size:13px;font-weight:700;color:#0e2841;margin:10px 0 4px}.oa label i{color:#b23b2e;font-style:normal}' +
    '.oa input[type=text],.oa input[type=email],.oa input[type=tel],.oa input[type=number],.oa input[type=date],.oa input[type=search],.oa select,.oa textarea{width:100%;border:1px solid #c5ced8;border-radius:7px;padding:8px 10px;font-size:15px;background:#fff;color:#2c3e50;min-height:40px}' +
    '.oa textarea{min-height:72px}.oa .miss{border-color:#e97132!important;background:#fff8f3!important}' +
    '.oa-f{display:grid;gap:0 14px;grid-template-columns:1fr}@media(min-width:700px){.oa-f{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}.oa-f .full{grid-column:1/-1}}' +
    '.oa-lines input,.oa-lines select{min-height:36px!important;padding:5px 7px!important;font-size:11pt!important}.oa-lines td{padding:4px}' +
    '.oa .oa-desc{min-height:40px!important;resize:vertical;overflow:hidden;white-space:pre-wrap;word-wrap:break-word;padding:7px!important;font-size:11pt!important;line-height:1.35}' +
    '.oa td{overflow-wrap:break-word;word-wrap:break-word}' +
    '.oa-doc{position:fixed;inset:0;z-index:9998;background:#e8eef4;display:flex;flex-direction:column}.oa-doc-bar{display:flex;align-items:center;gap:10px;padding:10px 14px calc(10px);padding-top:calc(10px + env(safe-area-inset-top));background:#0e2841;color:#fff}.oa-doc-bar b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}.oa-doc-bar button{border:0;border-radius:8px;font-weight:700;padding:8px 14px;font-size:15px;min-height:40px;cursor:pointer;background:#fff;color:#0e2841}.oa-doc-bar button.or{background:#e97132}.oa-doc iframe{flex:1;width:100%;border:0;background:#fff}' +
    '.oa-bar{height:10px;background:#eef1f5;border-radius:5px;overflow:hidden}.oa-bar>div{height:10px;border-radius:5px}' +
    '.oa-mix{display:flex;align-items:center;gap:10px;font-size:14px;margin:8px 0}.oa-mix>span:first-child{width:118px;flex:none}.oa-mix .oa-bar{flex:1;height:13px}.oa-mix .oa-bar>div{height:13px}.oa-mix b{width:110px;text-align:right;color:#0e2841}' +
    '.oa-att{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid #eef1f5}.oa-att:last-child{border:0}' +
    '.oa-dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,190px),1fr));gap:10px 16px;font-size:14px}.oa-dl span{display:block;color:#5a6a7a;font-size:13px}.oa-dl b{color:#2c3e50}' +
    '.oa-note{padding:10px 12px;border-radius:8px;background:#f3f6f9;font-size:14px;line-height:1.45}' +
    '.oa-modal{position:fixed;inset:0;background:rgba(14,40,65,.45);z-index:50;display:flex;align-items:flex-start;justify-content:center;padding:6vh 10px;overflow-y:auto}.oa-modal>div{background:#fff;border-radius:14px;padding:18px;width:min(560px,100%)}' +
    '.oa-kpi.click{cursor:pointer}.oa-kpi.click:hover,.oa-kpi.on{box-shadow:0 0 0 2px #e97132,-3px 3px 13px rgba(0,0,0,.08)}.oa-mix.click{cursor:pointer;border-radius:6px}.oa-mix.click:hover{background:#f3f6f9}.oa-mixd{margin:-4px 0 8px 128px;font-size:13px;color:#2c3e50;background:#f3f6f9;border-radius:6px;padding:6px 10px}' +
    '.oa-md{display:grid;gap:14px;grid-template-columns:1fr}@media(min-width:700px){.oa-md{grid-template-columns:1fr 1fr}}.oa-md .lv{border:1px solid #dde3ea;border-radius:10px;padding:12px 14px}.oa-md .lv h4{margin:0 0 8px;color:#0e2841;font-size:16px}.oa-md .ln{display:flex;justify-content:space-between;font-size:14px;padding:3px 0}.oa-md .ln b{color:#0e2841}.oa-md .av{font-size:26px;font-weight:700}' +
    '.oa-ot{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));margin:0 0 16px}.oa-ot button{text-align:left;border:1px solid #c5ced8;border-radius:10px;background:#fff;padding:10px 12px;font-size:13px;color:#5a6a7a;cursor:pointer}.oa-ot b{display:block;color:#0e2841;font-size:15px}.oa-ot button.on{border-color:#e97132;box-shadow:0 0 0 1px #e97132;background:#fff8f3}' +
    '.oa-log td,.oa-log th{padding-left:6px;padding-right:6px}.oa-log td{line-height:1.3}.oa-log td>span:not(.oa-pill):not(.sv){display:block;color:#5a6a7a}.oa-log .nb{white-space:nowrap}' +
    '.oa-top{display:flex;flex-wrap:wrap;gap:6px 28px;align-items:center}.oa-top .pg{flex:1 1 220px}.oa-need{margin-top:8px;color:#8a4410}.oa-need.ok{color:#17694a}@media(max-width:767px){.oa-log thead{display:none}.oa table.oa-log,.oa-log tbody{display:block}.oa-log tr{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;padding:12px 6px;border-bottom:1px solid #dde3ea}.oa-log tr:last-child{border:0}.oa .oa-log tr>td{background:none!important}.oa .oa-log td{border:0;padding:0;text-align:left;min-width:0;max-width:none}.oa-log td[data-l]::before{content:attr(data-l);display:block;color:#5a6a7a;font-weight:700}.oa-log .st{order:-1;text-align:right!important}.oa-log .no{order:-2}.oa-log .scp{grid-column:1/-1}}' +
    '.oa-oo td{line-height:1.3}.oa-oo td>span:not(.sv){display:block;color:#5a6a7a}.oa-oo .nb{white-space:nowrap}' +
    '.oa-empty{padding:18px;text-align:center;color:#5a6a7a}.oa-chk{display:flex;align-items:center;gap:8px;margin:10px 0;font-size:15px}.oa-chk input{width:20px;height:20px}';

  // ---------- helpers ----------
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var READS = { oaHome: 1, oaMeta: 1, oaList: 1, oaGet: 1, oaOpenSelf: 1, oaHello: 1, oaPoView: 1, oaDraftGet: 1 };
  function api(action, args) { if (!READS[action]) cclear(); return Q.api(action, { args: args || {} }); }
  function cread() { try { return JSON.parse(localStorage.getItem('oaC') || '{}'); } catch (e) { return {}; } }
  function cclear() { try { localStorage.removeItem('oaC'); } catch (e) {} }
  function cput(k, v) { try { var all = cread(); delete all[k]; all[k] = v; var ks = Object.keys(all); while (ks.length > 30) delete all[ks.shift()]; var str = JSON.stringify(all); if (str.length < 2000000) localStorage.setItem('oaC', str); } catch (e) {} }
  /** Shows the last copy kept on this device at once, then the fresh one from the server. */
  function swr(action, args, apply, view) {
    var k = role + '|' + action + '|' + JSON.stringify(args || {}), c = cread()[k];
    if (c) { apply(c); if (!view || V.view === view) render(); }
    return api(action, args).then(function (r) { cput(k, r); apply(r); if (!view || V.view === view) render(); });
  }
  function toast(m) { Q.toast(m); }
  function fail(e) { busy = false; toast(e && e.message ? e.message : 'Something went wrong'); }
  function pretty(d) { if (!d) return ''; try { return Q.pretty(String(d).slice(0, 10)); } catch (e) { return d; } }
  function load(msg) { return window.QScan ? QScan.html(msg || 'Loading…') : '<div class="oa-empty">' + esc(msg || 'Loading…') + '</div>'; }
  function num(v) { var n = Number(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
  function money(c, n) { return (window.QSym ? QSym(c) : c) + '\u00a0' + Math.round(n).toLocaleString(c === 'INR' ? 'en-IN' : 'en-US'); }
  function inrShort(n) { return n >= 1e7 ? '₹ ' + (n / 1e7).toFixed(2) + ' Cr' : n >= 1e5 ? '₹ ' + (n / 1e5).toFixed(1) + ' L' : '₹ ' + Math.round(n).toLocaleString('en-IN'); }
  function pill(o) {
    var s = o.status, k = s === 'Closed' ? 'pc' : s === 'Cancelled' ? 'pd' : o.rev ? 'pr' : o.woNo ? 'pw' : 'pn';
    var t = s === 'Open' ? (o.rev ? 'Revised R' + o.rev : o.woNo ? 'WO created' : 'Open') : s;
    return '<span class="oa-pill ' + k + '">' + esc(t) + '</span>';
  }
  function val(id) { var el = $(id); return el ? (el.type === 'checkbox' ? el.checked : el.value) : ''; }
  function sales() { return role === 'sales'; }
  var COS = [['QC', 'QInsight Consol'], ['IQS', 'Insight Quality Services'], ['IGF', 'Insight Global FZE']];
  function coSel(withAll) { return '<select id="oa-co" style="width:auto;min-height:32px">' + (withAll ? [['', 'All companies']] : []).concat(COS).map(function (x) { return '<option value="' + x[0] + '"' + ((V.co || '') === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>'; }
  function coInfo(k) { var m = D.meta && D.meta.companies; return (m && m[k]) || { key: k, name: (COS.filter(function (x) { return x[0] === k; })[0] || COS[0])[1], tax: k === 'IGF' ? 'VAT' : 'GST', cur: k === 'IGF' ? 'AED' : 'INR', gst: k === 'IGF' ? 5 : 18 }; }
  function poView(oaNo, action) {
    toast('Opening the PO copy…');
    var go2 = function () { (action ? Q.api(action, { oaNo: oaNo }) : api('oaPoView', { oaNo: oaNo })).then(function (r) { QPoView.open(r); }).catch(fail); };
    if (window.QPoView) return go2();
    var sc = document.createElement('script'); sc.src = 'po-view.js'; sc.onload = go2; sc.onerror = function () { toast('The viewer could not load.'); }; document.head.appendChild(sc);
  }
  function rates() { return role === 'sales' || role === 'lead'; }
  function md(n) { n = Math.round((Number(n) || 0) * 2) / 2; return n % 1 ? n.toFixed(1) : String(n); }
  function blankLine() { return { desc: '', uom: 'Per day', qty: 1, cur: 'INR', rate: '', gst: 18 }; }
  function blankForm() {
    return { client: '', address: '', gstin: '', proposalNo: '', poNo: '', poDate: '', contactPerson: '', contactPhone: '', contactEmail: '', place: '', svc: '', b2b: false, scope: '', methods: '', codeStd: '', acceptance: '',
      company: 'QC', orderType: 'A', start: '', end: '', visits: '', l2Days: '', l3Days: '', reportDue: 1, siteReq: '', lines: [blankLine()], terms: '', conveyance: 'QInsight scope', outstation: 'Customer scope', budget: '', other: '', preparedBy: (Q.S().name || '') };
  }
  function fromOa(o) {
    var f = blankForm();
    Object.keys(f).forEach(function (k) { if (o[k] != null && o[k] !== '') f[k] = o[k]; });
    f.svc = o.code; f.company = o.company || 'QC'; f.b2b = o.b2b === 'Yes'; f.reportDue = o.reportDueDays; f.lines = (o.lines || []).map(function (l) { return Object.assign(blankLine(), l); });
    if (!f.lines.length) f.lines = [blankLine()];
    return f;
  }
  function missing(f) {
    return REQ.filter(function (r) {
      if (r[0] === 'poNo' && f.svc === 'I' && /^[CD]$/.test(f.orderType)) return false;
      if (r[0] === 'lines') return !f.lines.some(function (l) { return num(l.rate) > 0 && num(l.qty) > 0; });
      if (r[0] === 'contactEmail') return !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(f.contactEmail || '').trim());
      return !String(f[r[0]] == null ? '' : f[r[0]]).trim();
    });
  }
  function totals(lines) {
    var t = {};
    lines.forEach(function (l) { var c = l.cur || 'INR', a = num(l.qty) * num(l.rate), g = a * num(l.gst) / 100; t[c] = t[c] || { sub: 0, gst: 0, total: 0 }; t[c].sub += a; t[c].gst += g; t[c].total += a + g; });
    return t;
  }
  function totalsText(t, k) { var s = Object.keys(t).filter(function (c) { return t[c].total; }).map(function (c) { return money(c, t[c][k]); }).join(' · '); return s || '–'; }
  function inject() { if ($('oa-css')) return; var s = document.createElement('style'); s.id = 'oa-css'; s.textContent = css; document.head.appendChild(s); }

  // ---------- navigation ----------
  function lead() { return !!(window.QTSHome && QTSHome.lead()); }   // Leadership: the dashboard only (Amit, 31 Dec 2026)
  function views() { if (lead()) return [['home', 'Dashboard']]; var v = [['home', 'Dashboard'], ['log', 'OA log']]; if (sales()) v.push(['new', 'New OA']); if (window.QTSNdt && /^(ad|del|sales)$/.test(QTSNdt.role())) v.push(['ndt', 'NDT requests']); if (rates()) v.push(['open', 'Open Orders']); return v; }
  function go(v, extra) { V.view = v; Object.assign(V, extra || {}); render(); window.scrollTo(0, 0); fetchFor(v); }
  function fetchFor(v) {
    if (!D.meta) swr('oaMeta', {}, function (r) { D.meta = r; }, 'new').catch(function () {});
    if (v === 'home') swr('oaHome', { company: V.co || '' }, function (r) { D.home = r; }, 'home').catch(fail);
    if (v === 'log') swr('oaList', { q: V.q || '', svc: V.svc || '', status: V.st || '', company: V.co || '' }, function (r) { D.list = r.rows; }, 'log').catch(fail);
    if (v === 'log' && V.sel) { var sel = V.sel; swr('oaGet', { oaNo: sel }, function (r) { if (V.sel === sel) D.sel = r; }, 'log').catch(fail); }
    if (v === 'open') swr('oaOpenSelf', { company: V.co || '' }, function (r) { D.open = r; }, 'open').catch(fail);
  }
  function render() {
    if (!root) return;
    var nav = '<div class="oa-nav">' + views().map(function (x) { return '<button data-act="nav" data-v="' + x[0] + '" class="' + (V.view === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
    var body = V.view === 'log' ? logView() : V.view === 'new' ? formView() : V.view === 'open' ? openView() : V.view === 'ndt' ? head('NDT requests') + '<div id="oa-ndt"></div>' : homeView();
    root.innerHTML = '<div class="oa">' + nav + body + '</div>';
    if (V.view === 'ndt' && window.QTSNdt) QTSNdt.requests($('oa-ndt'));
    if (V.view === 'new') { updateSide(); [].forEach.call(root.querySelectorAll('.oa-desc'), grow); }
  }
  function grow(t) { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
  function head(t, right) { return '<div class="oa-row oa-head"><div><h2>' + esc(t) + '</h2><div class="rule"></div></div><span class="oa-sp"></span>' + (right || '') + '</div>'; }

  // ---------- dashboard ----------
  function homeView() {
    var h = D.home; if (!h) return head('Orders at a glance') + load('Loading orders…');
    var k = h.kpi, maxN = Math.max.apply(null, h.mix.map(function (m) { return m.n; }).concat([1]));
    var kpis = '<div class="oa-k">' +
      '<div class="oa-kpi"><b>' + k.oas + '</b><div>OAs issued</div><span>FY ' + esc(h.fy) + ' · ' + k.month + ' this month</span></div>' +
      (k.inr != null ? '<div class="oa-kpi" style="border-top-color:#e97132"><b>' + inrShort(k.inr) + '</b><div>Order value booked</div><span>Excl. GST · INR equivalent</span></div>' : '') +
      '<div class="oa-kpi" style="border-top-color:#156082"><b>' + k.wos + '</b><div>Work Orders created</div><span>I / C OAs and B2B training</span></div>' +
      '<div class="oa-kpi" style="border-top-color:#b23b2e"><b>' + k.drafts + '</b><div>Drafts not submitted</div><span>' + (k.oldestDraft ? 'Oldest from ' + esc(pretty(k.oldestDraft)) : 'None waiting') + '</span></div>' +
      (h.md ? '<div class="oa-kpi click' + (V.md ? ' on' : '') + '" style="border-top-color:#17694a" data-act="md" role="button" tabindex="0"><b>' + md(h.md.booked.l2 + h.md.booked.l3) + '</b><div>Man-days booked</div><span>FY ' + esc(h.fy) + ' · L II ' + md(h.md.booked.l2) + ' · L III ' + md(h.md.booked.l3) + ' · tap for availability</span></div>' : '') + '</div>' +
      (h.md && V.md ? mdPanel(h.md) : '');
    var mix = '<div class="oa-card"><h3>OAs by service, this FY</h3>' + h.mix.map(function (m, i) {
      var c = m.code === 'I' ? '#0e2841' : m.code === 'T' ? '#156082' : '#e97132';
      return '<div class="oa-mix click" data-act="mix" data-v="' + esc(m.code) + '" role="button" tabindex="0"><span>' + esc(m.name) + '</span><div class="oa-bar"><div style="width:' + Math.round(m.n * 100 / maxN) + '%;background:' + c + '"></div></div><b>' + m.n + (m.inr != null ? ' · ' + inrShort(m.inr) : '') + '</b></div>' +
        (V.mix === m.code ? '<div class="oa-mixd">Open OAs: <b>' + (m.open || 0) + '</b> · still to deliver: Level II <b>' + md(m.l2) + '</b> man-days · Level III <b>' + md(m.l3) + '</b> man-days</div>' : '');
    }).join('') + '<div class="oa-muted">Tap a service to see Level II / III man-days under its open OAs.</div>' + (k.inr != null ? '<div class="oa-muted">AED, USD and EUR are converted roughly to INR for this view only.</div>' : '') + '</div>';
    var att = '<div class="oa-card"><h3>Needs attention</h3>' + (h.attention.length ? h.attention.map(function (a) {
      var tag = a.kind === 'draft' ? '<span class="oa-pill pd">Draft</span>' : a.kind === 'po' ? '<span class="oa-pill pr">No PO</span>' : '<span class="oa-pill pr">Revised</span>';
      var btn = a.kind === 'draft' ? (sales() ? '<button class="oa-btn sm ghost" data-act="draft" data-id="' + esc(a.id) + '">Open</button>' : '') : '<button class="oa-btn sm ghost" data-act="open" data-no="' + esc(a.no) + '">View</button>';
      return '<div class="oa-att">' + tag + '<div class="oa-sp"><b style="color:#0e2841">' + esc(a.title) + '</b><br><span class="oa-muted">' + esc(a.text) + '</span></div>' + btn + '</div>';
    }).join('') : '<div class="oa-empty">Nothing waiting.</div>') + '</div>';
    var recent = '<div class="oa-card"><div class="oa-row"><h3>Latest OAs</h3><span class="oa-sp"></span><button class="oa-btn sm ghost" data-act="nav" data-v="log">Full OA log</button></div>' + table(h.recent, false) + '</div>';
    if (lead()) return head('Orders at a glance', coSel(true)) + kpis + mix;
    return head('Orders at a glance', coSel(true) + (sales() ? '<button class="oa-btn" data-act="new">+ New OA</button>' : '')) + kpis + '<div class="oa-g2">' + mix + att + '</div>' + recent;
  }
  function dash(v) { return esc(String(v == null ? '' : v).trim() || '–'); }
  function under(v) { return String(v == null ? '' : v).trim() ? '<span>' + esc(v) + '</span>' : ''; }
  function day(d) { return pretty(d).replace(/^\w{3}, /, ''); }   // the weekday is left out to keep the log narrow
var SHORT = { 'Inspection & NDT': 'I&NDT', 'Consultancy I': 'C I', 'Consultancy II': 'C II', 'Consultancy III': 'C III', 'Training': 'TR' };
  function svc(o) { return '<span class="sv" title="' + esc(o.service) + '">' + dash(SHORT[String(o.service || '').replace(/ \(B2B\)$/, '')] || o.service) + '</span>'; }
  // training for individuals (no company order) shows B2C in place of "open batch" (Amit, 1 Jan 2027)
  function who(o) {
    var c = String(o.client || ''), n = c.replace(/[\s,·(–-]*\bopen batch\b(\s*\(individuals\))?\)?/i, '').trim();
    return (n ? esc(n) : c ? '' : '–') + (n !== c.trim() || o.service === 'Training' ? '<span class="s9">B2C</span>' : '');
  }
  /** Place of delivery for the log: only the town when a whole address was typed (Amit, 1 Jan 2027); the full text stays in the OA. */
  var STATES = /^(andhra pradesh|assam|bihar|chh?attisgarh|delhi ncr|goa|gujarat|haryana|himachal pradesh|jharkhand|karnataka|kerala|madhya pradesh|maharashtra|odisha|orissa|punjab|rajasthan|tamil ?nadu|telangana|uttar pradesh|uttarakhand|west bengal|india|bharat|uae|u\.a\.e\.?|united arab emirates|m\.?h\.?|m\.?s\.?|g\.?j\.?)$/i;
  function town(v) {
    var t = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
    if (t.length <= 30 && !/\d{3}|\b(pvt|ltd|plot|llp)\b/i.test(t)) return t;
    var parts = t.replace(/^.*\b(ltd|limited|llp|inc|fze|llc)\b\.?/i, '').split(/[,;]|\s[-–—]\s/).map(function (x) {
      return x.replace(/[-–—(]*\s*(pin( ?code)?\s*[:.-]*\s*)?\b\d{3} ?\d{3}\b\)?/gi, '').replace(/\b(dist(rict)?|tal(uka)?|tehsil|city)\b\s*[.:-]*\s*/gi, '').replace(/^[\s.:–-]+|[\s.:–-]+$/g, '');
    }).filter(function (x) { return x && !STATES.test(x); });
    var ok = parts.filter(function (x) { return x.length <= 30 && !/\d|\b(plot|gat|survey|midc|gidc|phase|sector|road|rd|street|park|estate|industrial|building|floor|near|opp|village|office|area|zone)\b/i.test(x); });
    return ok.length ? ok[ok.length - 1] : parts.length ? parts[parts.length - 1] : t;
  }
  function small(v, tip) { return String(v == null ? '' : v).trim() ? '<span class="s9"' + (tip && tip !== v ? ' title="' + esc(tip) + '"' : '') + '>' + esc(v) + '</span>' : ''; }
  function phone(v) { return small(String(v == null ? '' : v).trim().split(/\s*[\/,;]\s*/).map(function (x) { return x.replace(/ /g, '\u00a0').replace(/-/g, '\u2011'); }).join(', ')); }   // a number never breaks in the middle
  function days(m) { var n = m ? num(m.l2.booked) + num(m.l3.booked) : 0; return n ? md(n) : '–'; }   // total man-days, no Level II / III split (Amit, 1 Jan 2027)
  function amount(o) { return String(o.valueGst || o.value || '–').split(' · ').map(function (x) { return '<b class="nb">' + esc(x) + '</b>'; }).join('<br>'); }   // always with GST (Amit, 1 Jan 2027)
  /** The OA table. full = the OA log: every key detail in one row, in place of opening the OA (OA-2). */
  function table(rows, full) {
    if (!rows || !rows.length) return '<div class="oa-empty">No OAs yet.</div>';
    var rt = rates();
    var cols = full ? ['OA no.', 'Client', 'Service', 'Scope', 'Customer PO', 'Contact', 'Work Order', 'Expected dates', '>Man-Days'].concat(rt ? ['>Order Value'] : [], ['Status'])
      : ['OA no.', 'Date', 'Client', 'Service', 'Responsible', 'Work Order'].concat(rt ? ['>Order Value'] : [], ['Status']);
    return '<div class="oa-scroll"><table class="' + (full ? 'oa-log' : '') + '"><thead><tr>' + cols.map(function (c) { return c[0] === '>' ? '<th class="r">' + c.slice(1) + '</th>' : '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (o) {
        var no = '<b style="color:#0e2841">' + esc(o.oaNo) + '</b>', val = rt ? '<td class="r"' + (full ? ' data-l="Order Value"' : '') + '>' + amount(o) + '</td>' : '';
        var tr = '<tr class="click" data-act="open" data-no="' + esc(o.oaNo) + '" tabindex="0">';
        if (!full) return tr + '<td class="nw">' + no + '</td><td class="nw">' + esc(pretty(o.date)) + '</td><td>' + esc(o.client) + '</td><td>' + svc(o) + '</td><td>' + esc(o.responsible) + '</td><td class="nw">' + esc(o.woNo || '–') + '</td>' + val + '<td>' + pill(o) + '</td></tr>';
        var m = o.md, dt = [day(o.start), day(o.end)].filter(String);
        return tr + '<td class="nw no">' + no + '<span class="s9">' + esc(day(o.date)) + '</span></td><td data-l="Client">' + who(o) + small(town(o.place), o.place) + '</td><td data-l="Service">' + svc(o) + '</td><td class="scp" data-long data-l="Scope"><div title="' + esc(o.scope) + '">' + dash(o.scope) + '</div></td>' +
          '<td data-l="Customer PO">' + (o.poNo ? esc(o.poNo) + under(o.poDate ? day(o.poDate) : '') : o.orderType === 'D' ? 'Not needed' : o.orderType === 'C' ? 'Awaited' : '–') + '</td><td data-l="Contact">' + dash(o.contactPerson) + phone(o.contactPhone) + '</td><td data-l="Work Order"><div class="nb">' + esc(o.woNo || '–') + '</div></td>' +
          '<td data-l="Expected dates">' + (dt.length ? dt.map(function (x, i) { return '<div class="nb">' + (i ? 'to ' : '') + esc(x) + '</div>'; }).join('') : '–') + '</td><td class="r nw" data-l="Man-Days">' + days(m) + '</td>' + val + '<td class="st">' + pill(o) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  // ---------- log + detail ----------
  function logView() {
    if (V.sel) return '<div class="oa-row" style="margin-bottom:12px"><button class="oa-btn sm ghost" data-act="oaback">‹ Back to ' + (V.from === 'home' ? 'Dashboard' : 'OA log') + '</button></div>' + detail();
    var f = [['', 'All'], ['I', 'Inspection & NDT'], ['C', 'Consultancy'], ['T', 'Training']];
    var st = [['', 'Any status'], ['Open', 'Open'], ['Closed', 'Closed'], ['Cancelled', 'Cancelled']];
    var bar = '<div class="oa-row" style="margin-bottom:12px">' + f.map(function (x) { return '<button class="oa-btn sm ' + ((V.svc || '') === x[0] ? 'navy' : 'ghost') + '" data-act="svc" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') +
      coSel(true) + '<select id="oa-st" style="width:auto;min-height:32px">' + st.map(function (x) { return '<option value="' + x[0] + '"' + ((V.st || '') === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
      '<span class="oa-sp"></span><input type="search" id="oa-q" placeholder="Client, OA, PO or WO no. (Enter)" value="' + esc(V.q || '') + '" style="width:260px;max-width:100%"></div>';
    var list = '<div class="oa-card" style="padding:8px">' + (D.list ? table(D.list, true) : load()) + '</div>';
    return head('OA log', sales() ? '<button class="oa-btn" data-act="new">+ New OA</button>' : '') + bar + list;
  }
  function mdPanel(m) {
    function lv(t, k, col) {
      var cap = m.cap[k], open = m.open[k], av = m.avail[k], pct = cap > 0 ? Math.min(100, Math.round(open * 100 / cap)) : (open ? 100 : 0);
      return '<div class="lv" style="border-top:5px solid ' + col + '"><h4>' + t + '</h4>' +
        '<div class="ln"><span>Booked this FY</span><b>' + md(m.booked[k]) + '</b></div>' +
        '<div class="ln"><span>Consumed so far</span><b>' + md(m.consumed[k]) + '</b></div>' +
        '<div class="ln"><span>Still to deliver (open OAs)</span><b>' + md(open) + '</b></div>' +
        '<div class="ln"><span>Team days left to ' + esc(pretty(m.cap.to)) + '</span><b>' + md(cap) + '</b></div>' +
        '<div class="oa-bar" style="margin:8px 0"><div style="width:' + pct + '%;background:' + (av < 0 ? '#b23b2e' : col) + '"></div></div>' +
        '<div class="ln" style="align-items:baseline"><span>Available for new work</span><span class="av" style="color:' + (av < 0 ? '#b23b2e' : '#17694a') + '">' + md(av) + '</span></div></div>';
    }
    var ppl = (m.people || []).length ? '<div class="oa-scroll" style="margin-top:12px"><table><thead><tr><th>Team member</th><th>Level</th><th>Methods</th><th class="r">L II days left</th><th class="r">L III days left</th></tr></thead><tbody>' +
      m.people.map(function (p) { return '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.level ? 'Level ' + p.level : '–') + '</td><td>' + esc(p.methods || '–') + '</td><td class="r">' + md(p.l2) + '</td><td class="r">' + md(p.l3) + '</td></tr>'; }).join('') + '</tbody></table></div>'
      : '<div class="oa-empty">No Level II or Level III certifications found. Add them in the admin portal (Certifications), with method and level.</div>';
    return '<div class="oa-card"><div class="oa-row"><h3 style="margin:0">Man-days, FY ' + esc(m.fy) + '</h3><span class="oa-sp"></span><button class="oa-btn sm ghost" data-act="md">Close</button></div>' +
      (m.cap.error ? '<div class="oa-note" style="margin-top:8px;color:#b23b2e">' + esc(m.cap.error) + '</div>' : '') +
      '<div class="oa-md" style="margin-top:12px">' + lv('Level II', 'l2', '#156082') + lv('Level III', 'l3', '#0e2841') + '</div>' + ppl +
      '<div class="oa-muted" style="margin-top:8px">Team days: Monday to Saturday from today, less holidays and approved leave, for each person at their highest valid Level II / III certification (admin portal → Certifications). Consumed days will come from the Visit Register (half days count).</div></div>';
  }
  function detail() {
    var s = D.sel; if (!s || (s.oa.oaNo !== V.sel && s.oa.baseNo !== V.sel)) return '<div class="oa-card">' + load() + '</div>';
    var o = s.oa, live = o.status !== 'Superseded';
    var po = '<h3 style="margin-top:14px">Customer PO copy</h3>' + (o.po ? '<div class="oa-row"><span class="oa-sp" style="font-size:14px"><b style="color:#0e2841">' + esc(o.po.name) + '</b><br><span class="oa-muted">Uploaded ' + esc(o.po.on) + ' by ' + esc(o.po.by) + ' · view only</span></span><button class="oa-btn sm navy" data-act="poview">View PO</button>' +
      (sales() && live ? '<button class="oa-btn sm ghost" data-act="popick">Replace</button><button class="oa-btn sm ghost" data-act="podel">Delete</button>' : '') + '</div>'
      : '<div class="oa-row"><span class="oa-muted oa-sp">No PO copy uploaded yet.</span>' + (sales() && live ? '<button class="oa-btn sm" data-act="popick">Upload PO copy</button>' : '') + '</div>') +
      (sales() && live ? '<input type="file" id="oa-pofile" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" hidden><div class="oa-muted">PDF, JPG or PNG, up to 10 MB. Shown in the app only; it cannot be downloaded.</div>' : '');
    var dl = [['Company', o.companyName], ['Client', o.client], ['GSTIN', o.gstin], ['Customer PO', o.poNo ? o.poNo + (o.poDate ? ' · ' + pretty(o.poDate) : '') : o.orderType === 'D' ? 'Not needed (open for the year)' : o.orderType === 'C' ? 'Awaited' : ''], ['Order type', o.code === 'I' && o.orderType ? OT.filter(function (x) { return x[0] === o.orderType; }).map(function (x) { return x[0] + ': ' + x[1]; })[0] : ''], ['Proposal', o.proposalNo], ['Contact', [o.contactPerson, o.contactPhone].filter(String).join(' · ')], ['Email', o.contactEmail],
      ['Place of delivery', o.place], ['Responsible', o.responsible], ['Prepared by', o.preparedBy], ['Payment terms', o.terms], ['Expected', [pretty(o.start), pretty(o.end)].filter(String).join(' to ')], ['Visits · report due', [o.visits, o.reportDueDays !== '' ? o.reportDueDays + ' day(s)' : ''].filter(String).join(' · ')],
      ['NDT methods', o.methods], ['Code / standard', o.codeStd], ['Acceptance', o.acceptance], ['Conveyance · outstation', [o.conveyance, o.outstation].filter(String).join(' · ')], ['Approved budget', o.budget]];
    if (rates()) dl.push(['Order value', o.value], ['With GST', o.valueGst]);
    var lines = '<div class="oa-scroll"><table><thead><tr><th>Item</th><th>UOM</th><th class="r">Qty</th>' + (rates() ? '<th class="r">Rate</th><th class="r">' + esc(o.tax || 'GST') + '</th>' : '') + '</tr></thead><tbody>' + (o.lines || []).map(function (l) {
      return '<tr><td>' + esc(l.desc) + '</td><td>' + esc(l.uom) + '</td><td class="r">' + esc(l.qty) + '</td>' + (rates() ? '<td class="r">' + esc(money(l.cur, l.rate)) + '</td><td class="r">' + esc(l.gst) + '%</td>' : '') + '</tr>';
    }).join('') + '</tbody></table></div>';
    var hist = s.history.map(function (h) { return '<div class="oa-row" style="font-size:14px;margin:3px 0"><span style="width:84px" class="oa-muted">' + esc(pretty(String(h.updated || h.date).slice(0, 10))) + '</span><span>' + esc(h.oaNo) + ' · ' + esc(h.status) + '</span></div>'; }).join('');
    var acts = '<div class="oa-row" style="margin-top:12px">' +
      (sales() && live && o.status !== 'Cancelled' ? '<button class="oa-btn" data-act="revise">Revise (-R' + (Number(o.rev || 0) + 1) + ')</button>' : '') +
      '<button class="oa-btn ghost" data-act="pdf">OA PDF</button>' +
      (sales() && live && o.status === 'Open' ? '<button class="oa-btn ghost" data-act="status" data-v="Closed">Close</button><button class="oa-btn ghost" data-act="status" data-v="Cancelled">Cancel</button>' : '') +
      (sales() && live && o.status !== 'Open' ? '<button class="oa-btn ghost" data-act="status" data-v="Open">Reopen</button>' : '') + '</div>';
    return '<div class="oa-card"><div class="oa-row" style="align-items:flex-start"><div><div class="oa-muted">' + esc(o.service) + ' · ' + esc(pretty(o.date)) + '</div><div class="oa-no" style="color:#0e2841">' + esc(o.oaNo) + '</div></div><span class="oa-sp"></span>' + pill(o) + '</div>' +
      (o.woNo ? '<div class="oa-note" style="margin:10px 0;border-left:0;background:#e8eef4"><b style="color:#0e2841">Work Order ' + esc(o.woNo) + '</b> · ' + esc(s.wo ? s.wo.status : '') + ' · with ' + esc(o.responsible) + '</div>' : '') +
      '<div class="oa-dl" style="margin:12px 0">' + dl.filter(function (x) { return x[1] !== '' && x[1] != null; }).map(function (x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="oa-note"><b style="color:#0e2841">Scope.</b> ' + esc(o.scope) + (o.siteReq ? '<br><b style="color:#0e2841">Site requirements.</b> ' + esc(o.siteReq) : '') + (o.other ? '<br><b style="color:#0e2841">Other.</b> ' + esc(o.other) : '') + '</div>' +
      (o.md ? '<h3 style="margin-top:14px">Man-days</h3><div class="oa-scroll"><table><thead><tr><th>Level</th><th class="r">Booked</th><th class="r">Consumed</th><th class="r">Balance</th></tr></thead><tbody>' +
        [['Level II', o.md.l2], ['Level III', o.md.l3]].map(function (x) { return '<tr><td>' + x[0] + '</td><td class="r">' + md(x[1].booked) + '</td><td class="r">' + md(x[1].consumed) + '</td><td class="r"><b>' + md(x[1].balance) + '</b></td></tr>'; }).join('') +
        '</tbody></table></div><div class="oa-muted">Consumed days come from the Visit Register once it is live.</div>' : '') +
      po + '<h3 style="margin-top:14px">Line items</h3>' + lines + '<h3 style="margin-top:14px">History</h3>' + hist + acts +
      '<div class="oa-muted" style="margin-top:8px">A revision keeps the number with -R1, -R2… and updates the Work Order.</div></div>';
  }

  // ---------- new / revise form ----------
  function formView() {
    var m = D.meta; if (!m) return head('New OA') + load('Loading the form…');
    var f = V.f, rev = V.reviseOf, miss = {}; missing(f).forEach(function (x) { miss[x[0]] = 1; });
    function inp(k, label, req, type, ph, full) { return '<div class="' + (full ? 'full' : '') + '"><label>' + label + (req ? ' <i>*</i>' : '') + '</label><input type="' + (type || 'text') + '" data-f="' + k + '" class="' + (req && miss[k] ? 'miss' : '') + '" value="' + esc(f[k]) + '" placeholder="' + esc(ph || '') + '"></div>'; }
    function sel(k, label, opts, req) { return '<div><label>' + label + (req ? ' <i>*</i>' : '') + '</label><select data-f="' + k + '" class="' + (req && miss[k] ? 'miss' : '') + '">' + opts.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(f[k]) === String(v) ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div>'; }
    var svcOpts = [['', 'Choose…']].concat(Object.keys(m.services).map(function (k) { return [k, m.services[k]]; }));
    var termOpts = [['', 'Choose…']].concat(m.terms.map(function (t) { return [t, t]; })).concat([['__add', '+ Add a new term…']]);
    var lines = '<div class="oa-scroll oa-lines"><table><thead><tr><th style="width:46%;min-width:260px">Description</th><th>UOM</th><th style="width:72px">Qty</th><th>Currency</th><th style="width:110px">Rate <i style="color:#b23b2e;font-style:normal">*</i></th><th style="width:70px">' + esc(coInfo(f.company).tax) + ' %</th><th class="r">Total</th><th></th></tr></thead><tbody>' +
      f.lines.map(function (l, i) {
        return '<tr><td><textarea class="oa-desc" rows="2" data-l="' + i + '" data-k="desc" placeholder="e.g. UT of butt welds">' + esc(l.desc) + '</textarea></td>' +
          '<td><select data-l="' + i + '" data-k="uom">' + m.uom.map(function (u) { return '<option' + (u === l.uom ? ' selected' : '') + '>' + esc(u) + '</option>'; }).join('') + '</select></td>' +
          '<td><input type="number" min="0" step="any" data-l="' + i + '" data-k="qty" value="' + esc(l.qty) + '"></td>' +
          '<td><select data-l="' + i + '" data-k="cur">' + m.cur.map(function (u) { return '<option' + (u === l.cur ? ' selected' : '') + '>' + u + '</option>'; }).join('') + '</select></td>' +
          '<td><input type="number" min="0" step="any" data-l="' + i + '" data-k="rate" class="' + (miss.lines ? 'miss' : '') + '" value="' + esc(l.rate) + '"></td>' +
          '<td><input type="number" min="0" step="any" data-l="' + i + '" data-k="gst" value="' + esc(l.gst) + '"></td>' +
          '<td class="r" id="oa-lt' + i + '" style="white-space:nowrap;font-weight:700;color:#0e2841;padding-top:12px"></td>' +
          '<td>' + (f.lines.length > 1 ? '<button class="oa-btn sm ghost" data-act="ldel" data-i="' + i + '" aria-label="Remove line">✕</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div><div class="oa-row" style="margin-top:6px"><button class="oa-btn sm ghost" data-act="ladd">+ Add line item</button><span class="oa-sp"></span><span class="oa-muted">Order value:</span> <b id="oa-tot" style="color:#0e2841"></b></div>';
    var form = '<div class="oa-card">' +
      (f.svc === 'I' ? '<h3>Order type</h3><div class="oa-ot">' + OT.map(function (t) { return '<button type="button" data-act="otype" data-v="' + t[0] + '" class="' + ((f.orderType || 'A') === t[0] ? 'on' : '') + '" aria-pressed="' + ((f.orderType || 'A') === t[0]) + '"><b>' + t[0] + ': ' + t[1] + '</b>' + t[2] + '</button>'; }).join('') + '</div>' : '') +
      '<h3>1 · Client and order</h3><div class="oa-f">' + (rev ? '<div><label>Company</label><input type="text" value="' + esc(coInfo(f.company).name) + '" disabled></div>' : sel('company', 'Company (as on the PO)', COS, 1)) + '<div class="oa-muted" style="align-self:end;padding-bottom:10px">Each company has its own OA count.</div>' + inp('client', 'Client name', 1, 'text', 'Registered name') + inp('gstin', 'GSTIN', 0, 'text', '27ABCDE1234F1Z5') +
      (rev ? '<div><label>Service type</label><input type="text" value="' + esc(m.services[f.svc]) + '" disabled></div>' : sel('svc', 'Service type', svcOpts, 1)) +
      inp('proposalNo', 'Proposal no.', 0, 'text', 'QI/PR/…') + inp('poNo', 'Customer PO no.', !(f.svc === 'I' && /^[CD]$/.test(f.orderType)), 'text', f.svc === 'I' && f.orderType === 'D' ? 'Not needed' : f.svc === 'I' && f.orderType === 'C' ? 'When the customer sends it' : 'PO / LOI number') + inp('poDate', 'PO date', 0, 'date') +
      inp('contactPerson', 'Contact person', 1) + inp('contactPhone', 'Contact number', 0, 'tel') + inp('contactEmail', 'Contact email', 1, 'email', 'name@client.com') + inp('place', 'Place of delivery', 0, 'text', 'Site / city') +
      '<div class="full"><label>Client address</label><textarea data-f="address" rows="2">' + esc(f.address) + '</textarea></div></div>' +
      '<div id="oa-b2b"' + (f.svc === 'T' ? '' : ' hidden') + '><label class="oa-chk" style="font-weight:400;color:#2c3e50"><input type="checkbox" data-f="b2b"' + (f.b2b ? ' checked' : '') + (rev ? ' disabled' : '') + '> Institutional (B2B) customer: creates a Work Order</label></div>' +
      '<h3 style="margin-top:18px">2 · Scope</h3><div class="oa-f"><div class="full"><label>Scope summary <i>*</i></label><textarea data-f="scope" class="' + (miss.scope ? 'miss' : '') + '" placeholder="What we will deliver, in two or three lines">' + esc(f.scope) + '</textarea></div>' +
      inp('methods', 'NDT methods', 0, 'text', 'UT, MT, PT, VT…') + inp('codeStd', 'Code / standard', 0, 'text', 'ASME Sec V, ISO 17640…') + inp('acceptance', 'Acceptance criteria', 0, 'text', 'Optional') + inp('visits', 'No. of visits', 0, 'number') +
      inp('l2Days', 'Level II man-days', 0, 'number', 'e.g. 6 or 2.5') + inp('l3Days', 'Level III man-days', 0, 'number', 'e.g. 1.5') +
      inp('start', 'Expected start', 0, 'date') + inp('end', 'Expected end', 0, 'date') + inp('reportDue', 'Report due (days after visit)', 0, 'number') +
      '<div class="full"><label>Site requirements</label><textarea data-f="siteReq" rows="2" placeholder="Gate pass, PPE, permits, access hours…">' + esc(f.siteReq) + '</textarea></div></div>' +
      '<h3 style="margin-top:18px">3 · Commercials</h3>' + lines +
      '<div class="oa-f" style="margin-top:6px">' + sel('terms', 'Payment terms', termOpts) + sel('preparedBy', 'Prepared by', (m.preparers.indexOf(f.preparedBy) < 0 && f.preparedBy ? [f.preparedBy] : []).concat(m.preparers)) +
      sel('conveyance', 'Local conveyance', ['QInsight scope', 'Customer scope']) + sel('outstation', 'Outstation travel', ['Customer scope', 'QInsight scope', 'Not applicable']) +
      inp('budget', 'Approved budget (if QInsight scope)', 0, 'text', '₹') +
      '<div class="full"><label>Other charges / comments</label><textarea data-f="other" rows="2">' + esc(f.other) + '</textarea></div>' +
      (rev ? '<div class="full"><label>Reason for revision <i>*</i></label><input type="text" id="oa-reason" placeholder="e.g. second audit added"></div>' : '') + '</div>' +
      '<div class="oa-row" style="margin-top:16px;padding-top:12px;border-top:1px solid #eef1f5"><button class="oa-btn" id="oa-submit" data-act="submit">' + (rev ? 'Issue revision' : 'Submit and issue OA no.') + '</button>' +
      (rev ? '<button class="oa-btn ghost" data-act="cancelrev">Cancel</button>' : '<button class="oa-btn ghost" data-act="savedraft">Save draft</button>' + (V.draftId ? '<button class="oa-btn ghost" data-act="deldraft">Delete draft</button>' : '')) +
      '<span class="oa-muted" id="oa-gate"></span></div></div>';
    var top = '<div class="oa-card"><div class="oa-top"><div><div class="oa-muted">' + (rev ? 'Revision number' : 'Number on submit') + '</div><div id="oa-no" class="oa-no" style="color:#0e2841"></div></div>' +
      '<div><div class="oa-muted">Responsible</div><b id="oa-resp"></b></div><div class="pg"><div class="oa-row"><b id="oa-pct" style="color:#0e2841"></b><span class="oa-muted" id="oa-pctt"></span></div><div class="oa-bar" style="margin-top:4px"><div id="oa-pbar"></div></div></div></div><div id="oa-miss" class="oa-need"></div></div>';
    var wo = '<div class="oa-card"><div class="oa-row"><h3 style="margin:0">Work Order</h3><span id="oa-wotag"></span><span class="oa-sp"></span><button class="oa-btn sm ghost" data-act="wopre" aria-expanded="' + !!V.woPre + '">' + (V.woPre ? 'Hide preview' : 'Show preview') + '</button></div><div id="oa-wo" style="margin-top:8px"' + (V.woPre ? '' : ' hidden') + '></div></div>';
    return head(rev ? 'Revise ' + rev : V.draftId ? 'New OA (draft)' : 'New OA', '<span class="oa-muted">OA review form</span>') + top + form + wo;
  }
  function updateSide() {
    var m = D.meta, f = V.f; if (!m || !f || !$('oa-pct')) return;
    var miss = missing(f), all = REQ.length - (f.svc === 'I' && /^[CD]$/.test(f.orderType) ? 1 : 0), done = all - miss.length, pct = Math.round(done * 100 / all);
    $('oa-pct').textContent = pct + '%'; $('oa-pctt').textContent = done + ' of ' + all + ' required';
    $('oa-pbar').style.cssText = 'width:' + pct + '%;background:' + (pct === 100 ? '#1f8a5b' : '#e97132');
    $('oa-miss').textContent = miss.length ? 'Still needed: ' + miss.map(function (x) { return x[1]; }).join(', ') : 'All required fields are filled.'; $('oa-miss').classList.toggle('ok', !miss.length);
    var code = f.svc || '?', rp = (m.resp[f.svc] || {}).name || 'Picked from the service type';
    $('oa-no').textContent = V.reviseOf ? V.reviseOf.replace(/-R\d+$/, '') + '-R' + (Number(V.reviseRev || 0) + 1) : (m.nextNo && m.nextNo[f.company || 'QC'] ? m.nextNo[f.company || 'QC'].replace('{S}', code) : 'OA-' + m.yy + '/' + code + '/' + String(m.nextOa).padStart(5, '0'));
    $('oa-resp').textContent = rp;
    var makes = f.svc && (f.svc !== 'T' || f.b2b), wo = $('oa-wo');
    $('oa-wotag').innerHTML = makes ? '<span class="oa-pill pw">' + (V.reviseWo ? 'Will be updated' : 'Will be created') + '</span>' : '<span class="oa-pill pn">No WO</span>';
    function d(v) { return esc(String(v == null ? '' : v).trim() || '–'); }
    wo.innerHTML = makes ? '<div class="oa-no" style="color:#0e2841">WO ' + esc(V.reviseWo || (m.fy + '/' + String(m.nextWo).padStart(5, '0'))) + '</div>' +
      '<div class="oa-dl" style="margin:8px 0">' + [['Client', f.client], ['PO', f.poNo], ['Methods', f.methods], ['Visits', f.visits], ['L II man-days', f.l2Days], ['L III man-days', f.l3Days], ['Code', f.codeStd], ['Approved budget', f.budget], ['Start', pretty(f.start)], ['Report due', f.reportDue !== '' ? f.reportDue + ' day(s)' : '']].map(function (x) { return '<div><span>' + x[0] + '</span><b>' + d(x[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div style="font-size:14px"><b style="color:#0e2841">Scope:</b> ' + d(f.scope) + '</div>' +
      '<div style="font-size:14px;margin-top:6px"><b style="color:#0e2841">Items:</b> ' + d(f.lines.filter(function (l) { return l.desc; }).map(function (l) { return l.desc + ' (' + l.qty + ' ' + l.uom.toLowerCase() + ')'; }).join('; ')) + '</div>' +
      '<div class="oa-note" style="margin-top:8px;font-size:13px">Rates and totals are hidden on the Work Order. It goes to ' + esc(rp) + ' to plan the To-Do List.</div>'
      : '<div class="oa-muted" style="font-size:14px">' + (f.svc ? 'Training for individual candidates does not create a Work Order; it goes to the Training module.' : 'Choose a service type to see whether a Work Order is created.') + '</div>';
    var t = totals(f.lines);
    f.lines.forEach(function (l, i) { var c = $('oa-lt' + i); if (c) { var a = num(l.qty) * num(l.rate) * (1 + num(l.gst) / 100); c.textContent = a ? money(l.cur, a) : '–'; } });
    $('oa-tot').textContent = totalsText(t, 'sub') + (Object.keys(t).length ? '  (with GST ' + totalsText(t, 'total') + ')' : '');
    var b = $('oa-submit'); if (b) b.disabled = !!miss.length || busy;
    $('oa-gate').textContent = miss.length ? 'Submit unlocks when all required fields are filled.' : 'Ready to submit.';
    document.querySelectorAll('#tab-orders [data-f]').forEach(function (el) {
      var k = el.dataset.f; if (k === 'poNo') el.classList.remove('miss'); var isReq = REQ.some(function (r) { return r[0] === k; });
      if (isReq) el.classList.toggle('miss', miss.some(function (x) { return x[0] === k; }));
    });
    document.querySelectorAll('#tab-orders [data-k=rate]').forEach(function (el) { el.classList.toggle('miss', miss.some(function (x) { return x[0] === 'lines'; })); });
  }
  var OT = [['A', 'PO, by days', 'PO for a number of days, at a day rate or lumpsum'], ['B', 'PO, by jobs', 'PO at a rate per job, or a lumpsum for a batch'], ['C', 'PO after the work', 'Work first. We send a draft and the customer issues the PO'], ['D', 'Open for the year', 'No PO. Invoiced every month with a visit summary']];
  function startNew() { V.after = null; V.f = blankForm(); V.reviseOf = null; V.reviseWo = null; V.draftId = null; go('new'); }

  // ---------- open orders ----------
  function openView() {
    var o = D.open; if (!o) return head('Open Orders') + load();
    return head('Open Orders', coSel(true) + '<span class="oa-pill pn">This is what Accounts sees, read-only</span>') +
      '<div class="oa-k">' + o.totals.map(function (t, i) { return '<div class="oa-kpi" style="border-top-color:' + ['#0e2841', '#e97132', '#156082', '#5a6a7a'][i % 4] + '"><b>' + esc(t.text) + '</b><span>Open ' + t.cur + ' orders, excl. GST</span></div>'; }).join('') + '</div>' +
      '<div class="oa-card" style="padding:8px">' + openTable(o.rows) + '</div>';
  }
  function openTable(rows) {
    if (!rows.length) return '<div class="oa-empty">No open orders.</div>';
    // what the customer ordered, without quantity, rate and the travel or stay lines
    var nature = function (lines) {
      var all = (lines || []).map(function (l) { return String(l.desc || '').trim(); }).filter(function (d, i, a) { return d && a.indexOf(d) === i; });
      var work = all.filter(function (d) { return !/\b(travel|travelling|lodging|boarding|conveyance|air ?fare|bus fare|train fare)\b/i.test(d); });
      return (work.length ? work : all).map(function (d) { return '<div>' + esc(d) + '</div>'; }).join('') || '–';
    };
    return '<div class="oa-scroll"><table class="oa-oo"><thead><tr><th>OA no.</th><th>Client</th><th>Customer PO</th><th>Service</th><th>Nature of service</th><th class="r">Man-Days</th><th class="r">Order Value</th><th>Payment terms</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td class="nw"><b style="color:#0e2841">' + esc(r.oaNo) + '</b><span class="s9">' + esc(day(r.date)) + '</span></td><td>' + who(r) + under(r.gstin) + '</td><td>' + dash(r.poNo) + (r.hasPo ? '<br><button class="oa-btn sm ghost" style="margin-top:4px" data-act="oapo" data-no="' + esc(r.oaNo) + '">View PO</button>' : '') + '</td><td class="nw">' + svc(r) + '</td><td class="it" data-long>' +
          nature(r.lines) + '</td><td class="r nw">' + days(r.md) + '</td><td class="r">' + amount(r) + '</td><td class="tm" data-long>' + esc(r.terms || '–') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  // ---------- PDF (print view) ----------
  function printOa(o) {
    var rows = [['Client', o.client], ['Address', o.address], ['GSTIN', o.gstin], ['Customer PO', !o.poNo ? (o.orderType === 'C' ? 'Awaited' : '') : o.poNo + (o.poDate ? ' dated ' + pretty(o.poDate) : '')], ['Proposal no.', o.proposalNo], ['Contact', [o.contactPerson, o.contactPhone, o.contactEmail].filter(String).join(' · ')],
      ['Service', o.service], ['Order type', o.code === 'I' && o.orderType ? OT.filter(function (x) { return x[0] === o.orderType; }).map(function (x) { return x[0] + ': ' + x[1]; })[0] : ''], ['Place of delivery', o.place], ['Scope', o.scope], ['NDT methods', o.methods], ['Code / standard', o.codeStd], ['Acceptance criteria', o.acceptance], ['Expected', [pretty(o.start), pretty(o.end)].filter(String).join(' to ')],
      ['Visits', o.visits], ['Man-days', (+o.l2Days || +o.l3Days) ? 'Level II: ' + md(o.l2Days) + ' · Level III: ' + md(o.l3Days) : ''], ['Payment terms', o.terms], ['Local conveyance', o.conveyance], ['Outstation travel', o.outstation], ['Other', o.other], ['Execution responsible', o.responsible], ['Prepared by', o.preparedBy]];
    var t = totals(o.lines || []), ci = coInfo(o.company || 'QC'), tax = ci.tax || 'GST';
    var logo = ci.logo ? '<img src="' + new URL(ci.logo === 'oa-logo-qc.png' ? 'logo.png' : ci.logo, location.href).href + '" alt="" style="height:54px">' : '<div style="font-size:20px;font-weight:700;color:#0e2841">' + esc(ci.name) + '</div>';
    var letter = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:2px solid #0e2841;padding-bottom:8px;margin-bottom:14px">' + logo +
      '<div style="text-align:right;font-size:11px;color:#5a6a7a;max-width:55%">' + (ci.logo ? '<b style="color:#0e2841">' + esc(ci.name) + '</b><br>' : '') + esc(ci.address || '') + (ci.contact ? '<br>' + esc(ci.contact) : '') + (ci.gstin ? '<br>' + (tax === 'VAT' ? 'TRN' : 'GSTIN') + ': ' + esc(ci.gstin) : '') + '</div></div>';
    showDoc(o.oaNo, '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(o.oaNo) + '</title><style>body{font-family:Calibri,Carlito,Arial,sans-serif;color:#2c3e50;margin:28px;font-size:13px}h1{color:#0e2841;margin:0;font-size:24px}.r{width:90px;height:5px;background:#e97132;margin:6px 0 16px}table{border-collapse:collapse;width:100%;margin-bottom:14px}td,th{border:1px solid #c5ced8;padding:6px 8px;text-align:left;vertical-align:top}th{background:#0e2841;color:#fff}td.k{width:28%;color:#5a6a7a}.n{text-align:right}.bar{height:8px;background:#0e2841;margin:-28px -28px 20px}.bar i{display:block;width:180px;height:4px;background:#f59a35}@media print{button{display:none}}</style></head><body>' +
      letter + '<div style="display:flex;justify-content:space-between;align-items:flex-end"><div><div style="color:#5a6a7a">Order Acknowledgement</div><h1>' + esc(o.oaNo) + '</h1><div class="r"></div></div><div>Date: <b>' + esc(pretty(o.date)) + '</b>' + (o.woNo ? '<br>WO: <b>' + esc(o.woNo) + '</b>' : '') + '</div></div>' +
      '<table>' + rows.filter(function (r) { return r[1] !== '' && r[1] != null; }).map(function (r) { return '<tr><td class="k">' + r[0] + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' +
      '<table><tr><th>Description</th><th>UOM</th><th class="n">Qty</th><th class="n">Rate</th><th class="n">' + tax + ' %</th><th class="n">Total</th></tr>' + (o.lines || []).map(function (l) { var a = num(l.qty) * num(l.rate); return '<tr><td>' + esc(l.desc) + '</td><td>' + esc(l.uom) + '</td><td class="n">' + esc(l.qty) + '</td><td class="n">' + esc(money(l.cur, l.rate)) + '</td><td class="n">' + esc(l.gst) + '</td><td class="n">' + esc(money(l.cur, a * (1 + num(l.gst) / 100))) + '</td></tr>'; }).join('') +
      '<tr><td colspan="5" class="n"><b>Total excl. ' + tax + '</b></td><td class="n"><b>' + esc(totalsText(t, 'sub')) + '</b></td></tr><tr><td colspan="5" class="n"><b>Total incl. ' + tax + '</b></td><td class="n"><b>' + esc(totalsText(t, 'total')) + '</b></td></tr></table>' +
      '<div style="color:#8a9aab;font-size:11px">' + esc(ci.name) + ' | Confidential</div></body></html>');
  }
  /** Full-screen view inside the app with Back (the phone's back gesture works too) and Print / Save as PDF. */
  function showDoc(title, html) {
    var o = document.createElement('div'); o.className = 'oa-doc';
    o.innerHTML = '<div class="oa-doc-bar"><button type="button" data-x="back">‹ Back</button><b>' + esc(title) + '</b><button type="button" class="or" data-x="print">Print / Save as PDF</button></div><iframe title="' + esc(title) + '"></iframe>';
    document.body.appendChild(o);
    var f = o.querySelector('iframe'), pushed = false;
    f.srcdoc = html.replace('</head>', '<style>@media screen{body{max-width:860px;margin:20px auto!important;padding:0 14px}}</style></head>');
    function shut() { removeEventListener('popstate', onPop); o.remove(); }
    function onPop() { pushed = false; shut(); }
    try { history.pushState({ oaDoc: 1 }, ''); pushed = true; addEventListener('popstate', onPop); } catch (e) {}
    o.querySelector('[data-x=back]').onclick = function () { if (pushed) history.back(); else shut(); };
    o.querySelector('[data-x=print]').onclick = function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('Printing is not available here.'); } };
  }

  // ---------- events ----------
  function openOa(no) {
    V.from = V.view; V.y = window.scrollY; V.sel = no; D.sel = null;
    try { history.pushState({ qh: 1, oaDet: 1 }, ''); V.det = true; } catch (e) {}
    go('log');
  }
  function backOa() { var y = V.y || 0; V.sel = null; V.det = false; D.sel = null; go(V.from === 'home' ? 'home' : 'log'); window.scrollTo(0, y); }
  window.addEventListener('popstate', function (e) { if (V.det && V.sel && V.view === 'log' && root && !root.hidden && !(e.state && e.state.oaDet)) backOa(); });
  function onClick(e) {
    var t = e.target.closest('[data-act]'); if (!t || busy) return;
    var a = t.dataset.act;
    if (lead() && /^(new|open|poview|oapo|svc|draft)$/.test(a)) return Q.toast('Order details stay with Sales and the responsible teams.');
    if (a === 'nav') { V.sel = null; V.det = false; if (t.dataset.v === 'new') return startNew(); return go(t.dataset.v); }
    if (a === 'new') return startNew();
    if (a === 'otype') { V.f.orderType = t.dataset.v; return render(); }
    if (a === 'open') return openOa(t.dataset.no);
    if (a === 'oaback') return history.state && history.state.oaDet ? history.back() : backOa();
    if (a === 'poview') return D.sel && poView(D.sel.oa.oaNo);
    if (a === 'oapo') return poView(t.dataset.no);
    if (a === 'popick') { var fi = $('oa-pofile'); if (fi) { fi.value = ''; fi.click(); } return; }
    if (a === 'podel') return confirmBox('Delete the PO copy of this OA? You can upload another one afterwards.', function () { busy = true; api('oaPoDelete', { oaNo: D.sel.oa.oaNo }).then(function (r) { busy = false; D.sel.oa = r.oa; D.home = null; toast('PO copy deleted'); render(); }).catch(fail); });
    if (a === 'wopre') { V.woPre = !V.woPre; return render(); }
    if (a === 'md') { V.md = !V.md; return render(); }
    if (a === 'mix') { V.mix = V.mix === t.dataset.v ? '' : t.dataset.v; return render(); }
    if (a === 'svc') { V.svc = t.dataset.v; D.list = null; return go('log'); }
    if (a === 'ladd') { V.f.lines.push(Object.assign(blankLine(), { cur: V.f.lines[V.f.lines.length - 1].cur, gst: V.f.lines[V.f.lines.length - 1].gst })); return render(); }
    if (a === 'ldel') { V.f.lines.splice(+t.dataset.i, 1); return render(); }
    if (a === 'pdf') return D.sel && printOa(D.sel.oa);
    if (a === 'revise') { var o = D.sel.oa; V.f = fromOa(o); V.reviseOf = o.oaNo; V.reviseRev = o.rev; V.reviseWo = o.woNo || null; V.draftId = null; return go('new'); }
    if (a !== 'submit' && /^(cancelrev|draft|revise)$/.test(a)) V.after = null;
    if (a === 'cancelrev') { V.reviseOf = null; return go('log'); }
    if (a === 'draft') { toast('Opening draft…'); return api('oaDraftGet', { draftId: t.dataset.id }).then(function (r) { V.f = Object.assign(blankForm(), r.data || {}); if (!V.f.lines || !V.f.lines.length) V.f.lines = [blankLine()]; V.draftId = r.draftId; V.reviseOf = null; V.reviseWo = null; go('new'); }).catch(fail); }
    if (a === 'savedraft') { busy = true; return api('oaDraftSave', { draftId: V.draftId, data: V.f }).then(function (r) { busy = false; V.draftId = r.draftId; D.home = null; toast('Draft saved'); render(); }).catch(fail); }
    if (a === 'deldraft') { if (!confirmBox('Delete this draft?', function () { busy = true; api('oaDraftDel', { draftId: V.draftId }).then(function () { busy = false; D.home = null; toast('Draft deleted'); go('home'); }).catch(fail); })) return; }
    if (a === 'submit') return submit(false);
    if (a === 'status') { var st = t.dataset.v; return confirmBox(st === 'Cancelled' ? 'Cancel this OA? Its Work Order is cancelled too and the responsible person is told.' : st + ' this OA?', function (note) {
      busy = true; api('oaStatus', { oaNo: D.sel.oa.oaNo, status: st, note: note }).then(function (r) { busy = false; toast('OA ' + st.toLowerCase()); D.sel = null; D.list = null; D.home = null; go('log'); }).catch(fail);
    }, st === 'Cancelled'); }
    if (a === 'mok') { var cb = V.modalCb, n = $('oa-mnote') ? $('oa-mnote').value : ''; closeModal(); return cb && cb(n); }
    if (a === 'mno') return closeModal();
  }
  function poUpload(inp) {
    var file = inp.files && inp.files[0]; if (!file) return;
    if (!/^(application\/pdf|image\/(jpeg|jpg|png))$/i.test(file.type)) return toast('Please choose a PDF, JPG or PNG file.');
    if (file.size > 10 * 1024 * 1024) return toast('The file is larger than 10 MB.');
    var rd = new FileReader(); busy = true; toast('Uploading the PO copy…');
    rd.onload = function () {
      var b64 = String(rd.result).replace(/^data:[^,]*,/, '');
      api('oaPoUpload', { oaNo: D.sel.oa.oaNo, name: file.name, mime: file.type, data: b64 }).then(function (r) { busy = false; D.sel.oa = r.oa; D.home = null; toast('PO copy saved'); render(); }).catch(fail);
    };
    rd.onerror = function () { busy = false; toast('The file could not be read.'); };
    rd.readAsDataURL(file);
  }
  function confirmBox(msg, cb, withNote) {
    closeModal(); V.modalCb = cb;
    var d = document.createElement('div'); d.className = 'oa-modal oa'; d.id = 'oa-modal';
    d.innerHTML = '<div><h3>' + esc(msg) + '</h3>' + (withNote ? '<label>Note (optional)</label><input type="text" id="oa-mnote">' : '') + '<div class="oa-row" style="margin-top:14px"><button class="oa-btn" data-act="mok">Yes</button><button class="oa-btn ghost" data-act="mno">No</button></div></div>';
    d.addEventListener('click', onClick); document.body.appendChild(d); return true;
  }
  function closeModal() { var m = $('oa-modal'); if (m) m.remove(); }
  function submit(force) {
    var f = V.f, rev = V.reviseOf;
    if (missing(f).length) return toast('Fill the required fields first.');
    var reason = rev ? val('oa-reason').trim() : '';
    if (rev && !reason) return toast('Add the reason for the revision.');
    busy = true; updateSide(); toast(rev ? 'Issuing revision…' : 'Issuing OA number…');
    var p = rev ? api('oaRevise', { oaNo: rev, data: f, reason: reason }) : api('oaSubmit', { data: f, draftId: V.draftId, force: force });
    p.then(function (r) {
      busy = false;
      if (r.duplicate) return confirmBox('This client and PO already have ' + r.duplicate + '. Issue another OA anyway?', function () { submit(true); });
      D.meta = null; D.home = null; D.list = null; D.sel = null; V.reviseOf = null; V.draftId = null;
      toast((r.oa.oaNo) + ' issued' + (r.oa.woNo ? ' · WO ' + r.oa.woNo : ''));
      V.sel = r.oa.oaNo; var af = V.after; V.after = null; if (af) af(r.oa.oaNo); go('log');
    }).catch(function (e) { fail(e); updateSide(); });
  }
  function onInput(e) {
    var t = e.target;
    if (t.dataset.f) {
      var k = t.dataset.f;
      if (k === 'terms' && t.value === '__add') return addTerm(t);
      V.f[k] = t.type === 'checkbox' ? t.checked : t.value;
      if (k === 'svc') { var b = $('oa-b2b'); if (b) b.hidden = t.value !== 'T'; if (t.tagName === 'SELECT') return render(); }
      if (k === 'company') { var ci = coInfo(t.value); V.f.lines.forEach(function (l) { if (!num(l.rate)) { l.cur = ci.cur; l.gst = ci.gst; } }); return render(); }
      return updateSide();
    }
    if (t.dataset.l !== undefined) { V.f.lines[+t.dataset.l][t.dataset.k] = t.value; if (t.tagName === 'TEXTAREA') grow(t); return updateSide(); }
  }
  function addTerm(selEl) {
    selEl.value = V.f.terms || '';
    closeModal(); V.modalCb = function (term) {
      if (!term.trim()) return;
      api('oaTermAdd', { term: term }).then(function (r) { D.meta.terms = r.terms; V.f.terms = term.trim(); render(); toast('Payment term added'); }).catch(fail);
    };
    var d = document.createElement('div'); d.className = 'oa-modal oa'; d.id = 'oa-modal';
    d.innerHTML = '<div><h3>New payment term</h3><label>Term</label><input type="text" id="oa-mnote" placeholder="e.g. Against letter of credit"><div class="oa-row" style="margin-top:14px"><button class="oa-btn" data-act="mok">Add</button><button class="oa-btn ghost" data-act="mno">Cancel</button></div></div>';
    d.addEventListener('click', onClick); document.body.appendChild(d); setTimeout(function () { var i = $('oa-mnote'); if (i) i.focus(); }, 50);
  }
  function onChange(e) {
    var t = e.target;
    if (t.id === 'oa-st') { V.st = t.value; D.list = null; return go('log'); }
    if (t.id === 'oa-co') { V.co = t.value; D.list = null; D.home = null; D.open = null; return go(V.view); }
    if (t.id === 'oa-pofile') return poUpload(t);
    if (t.dataset.f) { var cur = V.f[t.dataset.f], nv = t.type === 'checkbox' ? t.checked : t.value; if (cur === nv) return; return onInput(e); }
    if (t.dataset.l !== undefined) { if (String(V.f.lines[+t.dataset.l][t.dataset.k]) === t.value) return; return onInput(e); }
  }
  function onKey(e) { if (e.key === 'Enter' && e.target.matches('tr[data-act=open]')) return openOa(e.target.dataset.no); if (e.key === 'Enter' && e.target.id === 'oa-q') { V.q = e.target.value.trim(); D.list = null; go('log'); } }

  // ---------- bridge ----------
  window.QTSOrders = {
    attach: function (bridge) {
      if (Q) return; Q = bridge; inject();
      var S = Q.S(), btn = $('ordersTab');
      if (S.oaRole && btn) { role = S.oaRole; btn.hidden = false; }
      var check = function () {
        if (!Q.S().token) return;
        Q.api('oaHello').then(function (r) { var was = role; role = r.role || ''; Q.S().oaRole = role; Q.persist(); if (btn) btn.hidden = !r.allowed; if (was !== role && root && !root.hidden) render(); }).catch(function () {});
      };
      setTimeout(check, 1700); QTSOrders.recheck = check;
    },
    show: function () {
      root = $('tab-orders'); if (!root) return;
      root.hidden = false; document.body.classList.add('oa-on');
      if (!root.dataset.wired) { root.dataset.wired = '1'; root.addEventListener('click', onClick); root.addEventListener('input', onInput); root.addEventListener('change', onChange); root.addEventListener('keydown', onKey); root.addEventListener('mousedown', function (e) { if (e.target.closest('.oa-btn')) e.preventDefault(); }); }
      if (!role) role = Q.S().oaRole || ''; if (!role && QTSOrders.recheck) QTSOrders.recheck();
      if (V.view === 'new' && !V.f) V.f = blankForm();
      go(V.view || 'home');
    },
    hide: function () { document.body.classList.remove('oa-on'); closeModal(); var r = $('tab-orders'); if (r) r.hidden = true; },
    /** From Inspection & NDT: a new OA filled from a form, a quotation or a visit. after(oaNo) runs once it is issued. */
    newFrom: function (p, after) {
      if (!sales()) return toast('Only Sales can issue an OA.'); var f = blankForm(), L = p.lines; Object.keys(p).forEach(function (k) { if (k !== 'lines' && p[k]) f[k] = p[k]; }); if (L && L.length) f.lines = L.map(function (l) { return Object.assign(blankLine(), l); });
      V.f = f; V.reviseOf = null; V.reviseWo = null; V.draftId = null; V.view = 'new'; if (Q.tab() !== 'orders') Q.go('orders'); else go('new'); V.after = after || null;
    },
    /** Mine to do: opens the NDT requests. false = this person has no Orders tab. */
    ndt: function () { var b = $('ordersTab'); if (!b || b.hidden) return false; V.view = 'ndt'; if (Q.tab() !== 'orders') Q.go('orders'); else go('ndt'); return true; },
    // for the accounts portal (Open Orders tab): render rows into an element
    openTable: function (el, data) { inject(); el.innerHTML = '<div class="oa">' + openTable(data.rows || []) + '</div>'; }
  };
  if (window.QTS) QTSOrders.attach(window.QTS);
})();
