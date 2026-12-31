/* QInsight Training & Certification (module TR): the Training tab of the employee app.
 * Managed by the training team only (backend decides: trHello); everyone else gets the schedule view only (trView). Landing page = calendar of batches (click a date to plan a batch;
 * Amit, 10 Dec 2026: the Batch Management button is gone) + Course, Candidate and Certificate Management.
 * Talks to the backend through the app bridge (QTS.api) with { args }. */
(function () {
  if (window.QTSTraining) return;
  var Q = null, root = null, allowed = false, V = { view: 'home' }, D = {}, busy = false;
  var VIEWS = [['home', 'Calendar'], ['courses', 'Course Management'], ['cands', 'Candidate Management'], ['certs', 'Certificate Management']];
  var STAGES = ['Planned', 'Enrolling', 'Training', 'Results', 'Certify & invoice', 'Closed'];
  // the three companies of the OA module (Amit, 10 Dec 2026); the digit starts the batch number
  var COS = [['QC', 'QInsight Consol', '3'], ['IQS', 'Insight Quality Services', '1'], ['IGF', 'Insight Global FZE', '2']];
  function coName(k) { var c = COS.filter(function (x) { return x[0] === k; })[0]; return c ? c[1] : COS[0][1]; }
  var css = '' +
    '#tab-training{max-width:1200px;margin:0 auto;padding:12px 12px 120px}' +
    'body.tr-on .side{display:none!important}' +
    '.tr *{box-sizing:border-box}.tr{font-size:15px}' +
    '.tr h2{font-size:20px;margin:6px 0 10px;color:var(--teal)}.tr h3{font-size:16px;margin:0 0 8px;color:var(--teal)}' +
    '.tr-nav{display:flex;gap:6px;overflow-x:auto;padding:2px 0 10px;scrollbar-width:none}.tr-nav::-webkit-scrollbar{display:none}' +
    '.tr-nav button{flex:none;border:1px solid var(--line);background:var(--card);border-radius:99px;padding:8px 14px;font-weight:700;font-size:14px;color:var(--ink)}' +
    '.tr-nav button.on{background:var(--teal);border-color:var(--teal);color:#fff}' +
    '.tr-card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:12px}' +
    '.tr-grid{display:grid;gap:12px}.tr-g2{grid-template-columns:1fr}.tr-k{grid-template-columns:repeat(2,1fr)}' +
    '@media (min-width:900px){.tr-g2{grid-template-columns:1.25fr 1fr}.tr-k{grid-template-columns:repeat(5,1fr)}}' +
    '.tr-kpi{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.tr-kpi b{display:block;font-size:28px;color:var(--teal)}.tr-kpi span{font-size:13px;color:var(--muted)}' +
    '.tr table{width:100%;border-collapse:collapse}.tr th{font-size:12px;color:var(--muted);text-align:left;font-weight:700;padding:7px 6px;border-bottom:1px solid var(--line);white-space:nowrap}' +
    '.tr td{padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:top}.tr tr.click{cursor:pointer}.tr tr.click:hover td{background:#f6f9fb}' +
    '.tr-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}' +
    '.tr-pill{display:inline-block;border-radius:99px;padding:2px 9px;font-size:12px;font-weight:700;white-space:nowrap}' +
    '.p-ok{background:#e7f6ef;color:#17694a}.p-wait{background:#fff5df;color:#7a5508}.p-bad{background:#fdecea;color:#8e2a1f}.p-info{background:#eef4f7;color:#2c5566}' +
    '.tr-btn{border:0;border-radius:10px;padding:9px 14px;font-weight:700;background:var(--teal);color:#fff;font-size:14px}.tr-btn.or{background:var(--orange)}' +
    '.tr-btn.ghost{background:var(--card);color:var(--teal);border:1px solid var(--line)}.tr-btn.sm{padding:5px 10px;font-size:13px;border-radius:8px}.tr-btn:disabled{opacity:.5}' +
    '.tr-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.tr-sp{flex:1}' +
    '.tr label{display:block;font-size:12px;font-weight:700;color:var(--muted);margin:8px 0 3px}' +
    '.tr input[type=text],.tr input[type=email],.tr input[type=tel],.tr input[type=number],.tr input[type=date],.tr select,.tr textarea{width:100%;border:1px solid var(--line);border-radius:9px;padding:8px 10px;font:inherit;font-size:14px;background:#fff;color:var(--ink)}' +
    '.tr textarea{min-height:70px}.tr .num{width:70px!important;text-align:right;padding:6px!important}' +
    '.tr-f{display:grid;gap:0 12px;grid-template-columns:1fr}@media (min-width:700px){.tr-f{grid-template-columns:1fr 1fr}.tr-f .full{grid-column:1/-1}}' +
    '.tr-muted{color:var(--muted);font-size:13px}.tr-act{display:flex;gap:8px;align-items:flex-start;padding:9px 0;border-bottom:1px solid var(--line)}.tr-act:last-child{border:0}' +
    '.tr-tip{background:linear-gradient(135deg,#0f4c5c,#16697a);color:#fff;border:0}.tr-tip h3{color:#ffd166}.tr-tip p{margin:4px 0 10px;line-height:1.5}' +
    '.tr-tip button{background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:8px;padding:6px 10px;font-weight:700;font-size:13px}' +
    '.tr-steps{display:flex;gap:0;margin:8px 0 4px;overflow-x:auto}.tr-steps div{flex:1;min-width:92px;padding:6px 6px;border-bottom:4px solid var(--line);font-size:12px;font-weight:700;color:var(--muted);white-space:nowrap}' +
    '.tr-steps .done{border-color:var(--green);color:var(--green)}.tr-steps .cur{border-color:var(--orange);color:var(--ink)}' +
    '.tr-sub{display:flex;gap:4px;border-bottom:1px solid var(--line);margin:8px 0 12px;overflow-x:auto}.tr-sub button{flex:none;border:0;background:transparent;padding:9px 12px;font-weight:700;color:var(--muted);border-bottom:3px solid transparent}' +
    '.tr-sub button.on{color:var(--teal);border-bottom-color:var(--orange)}' +
    '.tr-modal{position:fixed;inset:0;background:rgba(15,30,40,.45);z-index:50;display:flex;align-items:flex-start;justify-content:center;padding:4vh 10px;overflow-y:auto}' +
    '.tr-modal>div{background:#fff;border-radius:16px;padding:16px;width:min(760px,100%);box-shadow:0 20px 60px rgba(0,0,0,.25)}' +
    '.tr-fac td{text-align:center}.tr-fac td:first-child{text-align:left}.tr-busy{color:var(--red);font-size:11px;display:block}' +
    '.tr-link{font-size:12px;word-break:break-all;background:#f3f6f8;border-radius:8px;padding:6px 8px;margin:4px 0}' +
    '.tr-chk{display:flex;align-items:center;gap:8px;margin:4px 0;font-size:14px}.tr-chk input{width:18px;height:18px}' +
    '.tr-att button{border:1px solid var(--line);background:#fff;border-radius:6px;width:30px;height:28px;font-weight:700;font-size:12px;margin:1px}' +
    '.tr-att .P{background:#e7f6ef;color:#17694a;border-color:#bfe6d3}.tr-att .A{background:#fdecea;color:#8e2a1f;border-color:#f3c6c0}.tr-att .H{background:#fff5df;color:#7a5508}' +
    '.tr-empty{padding:18px;text-align:center;color:var(--muted)}' +
    '.tr-g3{display:grid;gap:12px;grid-template-columns:1fr}@media (min-width:1000px){.tr-g3{grid-template-columns:minmax(0,1.9fr) minmax(280px,1fr)}}' +
    '.tr-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border-top:1px solid var(--line);border-left:1px solid var(--line);border-radius:10px;overflow:hidden}' +
    '.tr-cal .dh{font-size:12px;font-weight:700;color:var(--muted);padding:6px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);background:#f6f9fb;text-align:center}' +
    '.tr-cal .d{min-height:96px;padding:4px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);cursor:pointer;position:relative;background:#fff;min-width:0}' +
    '.tr-cal .d:hover{background:#f3f8fa}.tr-cal .d.out{background:#fafbfc}.tr-cal .d.out .n{color:#b5c0ca}.tr-cal .d.we{background:#fbfaf6}' +
    '.tr-cal .n{font-size:12px;font-weight:700;color:var(--ink);display:flex;justify-content:space-between}.tr-cal .d.today .n b{background:var(--orange);color:#fff;border-radius:99px;padding:0 6px}' +
    '.tr-cal .n i{font-style:normal;color:var(--muted);font-weight:400;opacity:0;font-size:11px}.tr-cal .d:hover .n i{opacity:1}' +
    '.tr-cal .c{display:block;margin-top:3px;border-radius:6px;padding:2px 6px;font-size:11.5px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}' +
    '.tr-cal .xs{display:flex;flex-wrap:wrap;gap:3px;margin-top:4px}.tr-cal .xd{width:9px;height:9px;border-radius:50%;opacity:.45;cursor:pointer;box-shadow:0 0 0 1px #fff,0 0 0 2px rgba(0,0,0,.12)}.tr-cal .xd:hover{opacity:1;transform:scale(1.3)}' +
    '.tr-cal .c.cont{border-top-left-radius:0;border-bottom-left-radius:0;opacity:.88}' +
    '@media (max-width:700px){.tr-cal .n i{display:none}.tr-cal .d{min-height:64px;padding:2px}.tr-cal .c{font-size:10px;padding:1px 3px}.tr-cal .c span{display:none}}' +
    '.tr-calhead{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.tr-calhead h3{margin:0;min-width:150px}' +
    '.tr-seg{display:inline-flex;border:1px solid var(--line);border-radius:9px;overflow:hidden}.tr-seg button{border:0;background:#fff;padding:6px 12px;font-weight:700;font-size:13px;color:var(--muted)}.tr-seg button.on{background:var(--teal);color:#fff}' +
    '.tr-cal.ro .d{cursor:default}.tr-cal.ro .d:hover{background:#fff}.tr-cal.ro .d.out,.tr-cal.ro .d.out:hover{background:#fafbfc}.tr-vb{border:0;background:none;padding:0;font:inherit;font-weight:700;color:var(--teal);text-align:left}.tr-vd{flex:none;width:10px;height:10px;border-radius:50%;margin-top:6px}.tr-vc th{width:90px;border-bottom:1px solid var(--line);vertical-align:top}' +
    '.tr-vf{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))}.tr-vf section{border:1px solid var(--line);border-radius:12px;padding:12px;min-width:0}' +
    '@media (max-width:700px){.tr-vl thead{display:none}.tr-vl,.tr-vl tbody,.tr-vl tr,.tr-vl td{display:block}.tr-vl tr{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px}.tr-vl td{border:0!important;padding:2px 0!important}.tr-vl td[data-l]::before{content:attr(data-l) ": ";color:var(--muted);font-size:13px}.tr-vl .md{display:inline}.tr-vl .md::before{content:" · ";white-space:pre}}' +
    '.tr-drop{border:2px dashed var(--line);border-radius:12px;padding:18px;text-align:center;color:var(--muted)}';

  // ---------- helpers ----------
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function api(action, args) { return Q.api(action, { args: args || {} }); }
  function toast(m) { Q.toast(m); }
  function fail(e) { busy = false; toast(e && e.message ? e.message : 'Something went wrong'); }
  function money(n) { return n === '' || n == null ? '–' : '₹ ' + Number(n).toLocaleString('en-IN'); }
  function pill(t, k) { return '<span class="tr-pill p-' + (k || 'info') + '">' + esc(t) + '</span>'; }
  function stagePill(s) { return pill(s, s === 'Closed' ? 'ok' : s === 'Cancelled' ? 'bad' : s === 'Results' || s === 'Certify & invoice' ? 'wait' : 'info'); }
  function resPill(r) { return r ? pill(r, /Pass|Attended/.test(r) ? 'ok' : /Fail|Not eligible/.test(r) ? 'bad' : 'wait') : '<span class="tr-muted">–</span>'; }
  function pretty(d) { if (!d) return ''; try { return Q.pretty(String(d).slice(0, 10)); } catch (e) { return d; } }
  function load(msg) { return window.QScan ? QScan.html(msg || 'Loading…') : '<div class="tr-empty">' + esc(msg || 'Loading…') + '</div>'; }
  function toB64(file) { return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result).split(',')[1] || ''); }; fr.onerror = rej; fr.readAsDataURL(file); }); }
  function pick(accept, cb) { var i = document.createElement('input'); i.type = 'file'; if (accept) i.accept = accept; i.onchange = function () { if (i.files[0]) cb(i.files[0]); }; i.click(); }
  function download(file) {
    var bin = atob(file.b64), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([u8], { type: file.mime || 'application/octet-stream' })), a = document.createElement('a');
    a.href = url; a.download = file.name || 'file'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }
  function getFile(id) { toast('Downloading…'); api('trFileGet', { id: id }).then(function (r) { download(r.file); }).catch(fail); }
  function copy(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('Link copied'); }, function () { window.prompt('Copy this link:', t); }); }
  function modal(html, wide) {
    closeModal(); var m = document.createElement('div'); m.className = 'tr-modal tr'; m.id = 'tr-modal';
    m.innerHTML = '<div' + (wide ? ' style="width:min(1100px,100%)"' : '') + '>' + html + '</div>';
    m.addEventListener('click', function (e) { if (e.target === m) closeModal(); });
    m.addEventListener('click', onClick); m.addEventListener('change', onChange);
    document.body.appendChild(m); return m;
  }
  function closeModal() { var m = $('tr-modal'); if (m) m.remove(); }
  function val(id) { var el = $(id); return el ? (el.type === 'checkbox' ? el.checked : el.value.trim()) : ''; }
  function inject() { if ($('tr-css')) return; var s = document.createElement('style'); s.id = 'tr-css'; s.textContent = css; document.head.appendChild(s); }

  // ---------- frame ----------
  function lead() { return !!(window.QTSHome && QTSHome.lead()); }   // Leadership: the calendar only (Amit, 31 Dec 2026)
  function frame(inner) {
    if (!allowed) return '<div class="tr"><div class="tr-row" style="margin-bottom:8px"><h2 style="margin:0">Training calendar</h2>' + pill('View only', 'info') + '</div>' + inner + '</div>';
    return '<div class="tr"><div class="tr-nav">' + (lead() ? VIEWS.slice(0, 1) : VIEWS).map(function (v) { return '<button data-act="go" data-v="' + v[0] + '" class="' + (V.view === v[0] || (V.view === 'batch' && v[0] === 'home') ? 'on' : '') + '">' + v[1] + '</button>'; }).join('') + '</div>' + inner + '</div>';
  }
  function render() {
    if (!root) return;
    var h = '';
    try {
      if (V.view === 'home') h = vHome(); else if (V.view === 'courses') h = vCourses(); else if (V.view === 'cands') h = vCands();
      else if (V.view === 'certs') h = vCerts(); else if (V.view === 'batch') h = vBatch();
    } catch (e) { console.error(e); h = '<div class="tr-card">Could not show this page: ' + esc(e.message) + '</div>'; }
    root.innerHTML = frame(h);
  }
  function go(view, extra) {
    if (vo() && view !== 'home') return toast('Details stay with the Training team.');
    V = Object.assign({ view: view }, extra || {}); render(); window.scrollTo(0, 0);
    if (view === 'batches') { view = 'home'; V.view = 'home'; V.list = true; render(); }
    var f = { home: loadHome, courses: loadCourses, cands: loadCands, certs: loadCerts, batch: loadBatch }[view];
    if (f) f();
  }

  // ---------- home ----------
  function loadHome() {
    if (!allowed) return api('trView').then(function (r) { D.batches = r.batches; if (V.view === 'home') render(); }).catch(fail);
    api('trHome').then(function (r) { D.home = r; if (V.view === 'home') render(); }).catch(fail);
    loadBatches();
  }
  function tipHtml() {
    var T = window.QTR_TIPS || []; if (!T.length) return '';
    var day = Math.floor(Date.now() / 864e5), i = ((day + (V.tipOff || 0)) % T.length + T.length) % T.length, t = T[i];
    return '<div class="tr-card tr-tip"><h3>' + (t[0] === 'Trivia' ? 'Did you know?' : 'Best practice') + ' · ' + esc(t[2] || '') + '</h3><p>' + esc(t[1]) + '</p><button data-act="tip">Next ›</button></div>';
  }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function todayIso() { return iso(new Date()); }
  var COLORS = ['#16697a', '#e97132', '#6a4c93', '#2a9d8f', '#b23a48', '#3d5a80', '#9a6b00', '#2b7a0b', '#a4147f', '#0077b6', '#5e548e', '#d1495b'];
  function ccol(code) { var h = 0; code = String(code || ''); for (var i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) >>> 0; return COLORS[h % COLORS.length]; }
  function vHome() {
    var r = D.home;
    var h = '';
    if (r) {
      var k = r.kpi;
      h += '<div class="tr-grid tr-k" style="margin-bottom:12px">' +
        [[k.running, 'Batches running today'], [k.thisMonth, 'Batches starting this month'], [k.upcoming, 'Starting in the next 30 days'], [k.candidates, 'Candidates on record (last no. ' + k.lastCandidate + ')'], [k.certsThisFy, 'Certificates issued this FY']]
          .map(function (x) { return '<div class="tr-kpi"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>';
    }
    h += '<div class="' + (vo() && V.list ? '' : 'tr-g3') + '"><div>' + calCard() + '</div><div>';
    if (vo()) h += (D.batches ? vWeek() : '') + tipHtml();
    else if (!r) h += load('Loading training…');
    else {
      h += '<div class="tr-card"><h3>Action items</h3>' +
        (r.actions.length ? r.actions.map(function (a) {
          var act = a.go === 'renew' ? 'gorenew' : a.go === 'cand' ? 'gocands' : 'openbatch';
          return '<div class="tr-act">' + pill(a.kind === 'bad' ? 'Now' : 'To do', a.kind) + '<div class="tr-sp"><b>' + esc(a.batch) + '</b> · ' + esc(a.text) + '</div><button class="tr-btn sm ghost" data-act="' + act + '" data-b="' + esc(a.batch) + '">Open</button></div>';
        }).join('') : '<div class="tr-muted">Nothing needs you right now.</div>') + '</div>' + tipHtml() +
        '<div class="tr-card"><h3>This week</h3>' + (r.week.length ? r.week.map(function (b) {
          return '<div class="tr-act"><div class="tr-sp"><b>' + esc(b.dates) + '</b><br>' + esc(b.course) + (b.client ? ' · ' + esc(b.client) : '') + '<br><span class="tr-muted">' + esc(b.mode) + ' · ' + esc(b.venue) + '</span></div><button class="tr-btn sm ghost" data-act="openbatch" data-b="' + esc(b.batchNo) + '">Open</button></div>';
        }).join('') : '<div class="tr-muted">No training this week.</div>') + '</div>';
    }
    return h + '</div></div>';
  }
  function calCard() {
    var ro = vo(), fac = ro && V.list === 'fac', list = !!V.list && !fac, m = V.month || todayIso().slice(0, 7);
    var y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1, first = new Date(y, mo, 1), label = first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    var h = '<div class="tr-card"><div class="tr-calhead">' +
      (list ? '<h3>All batches</h3>' : '<button class="tr-btn ghost sm" data-act="calm" data-n="-1" aria-label="Previous month">‹</button><h3 style="text-align:center">' + esc(label) + '</h3><button class="tr-btn ghost sm" data-act="calm" data-n="1" aria-label="Next month">›</button><button class="tr-btn ghost sm" data-act="calm" data-n="0">Today</button>') +
      '<span class="tr-sp"></span><span class="tr-seg"><button data-act="calv" data-l="" class="' + (V.list ? '' : 'on') + '">Calendar</button><button data-act="calv" data-l="1" class="' + (list ? 'on' : '') + '">List</button>' + (ro ? '<button data-act="calv" data-l="fac" class="' + (fac ? 'on' : '') + '">Faculty</button>' : '') + '</span>' +
      '<select id="tr-co" style="max-width:200px' + (ro ? ';width:auto;font-size:12.5px;padding:6px 8px' : '') + '" aria-label="Company"><option value="">All companies</option>' + COS.map(function (c) { return '<option value="' + c[0] + '"' + (V.co === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select>' +
      (ro ? '' : '<button class="tr-btn ghost sm" data-act="faculty">Faculty</button><button class="tr-btn ghost sm" data-act="announce" data-b="">Announcement</button><button class="tr-btn ghost sm" data-act="settings">Settings</button>') + '</div>';
    if (!D.batches) return h + load('Loading batches…') + '</div>';
    var allB = D.batches.filter(function (b) { return !V.co || (b.company || 'QC') === V.co; });
    if (fac) return h + vFac(allB, m) + '</div>';
    if (list && ro) return h + vList(allB) + '</div>';
    if (list) {
      var t30 = Q.addDays(todayIso(), -60), bl = allB.filter(function (b) { return V.all || (b.stage !== 'Closed' && b.stage !== 'Cancelled') || (b.end || '') >= t30; });
      return h + '<div class="tr-row" style="margin-bottom:6px"><label class="tr-chk" style="margin:0"><input type="checkbox" data-act2="allb"' + (V.all ? ' checked' : '') + '> Show closed and cancelled batches</label></div>' + batchTable(bl) + '</div>';
    }
    var start = new Date(y, mo, 1 - ((first.getDay() + 6) % 7)), today = todayIso(), cells = '';
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(function (d) { cells += '<div class="dh">' + d + '</div>'; });
    var bs = allB.filter(function (b) { return b.start; });
    for (var i = 0; i < 42; i++) {
      var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), ds = iso(d), dow = (d.getDay() + 6) % 7;
      if (i >= 35 && d.getMonth() !== mo) break;
      var dayB = bs.filter(function (b) { return b.start <= ds && (b.end || b.start) >= ds; });
      // TR-1: a cancelled batch is one small faded dot on its start day only, not a full band
      var dots = dayB.filter(function (b) { return b.stage === 'Cancelled' && b.start === ds; }).map(function (b) {
        return '<span class="xd" style="background:' + ccol(b.courseCode) + '" data-act="openbatch" data-b="' + esc(b.batchNo) + '" title="' + esc('Cancelled · ' + b.batchNo + ' · ' + b.course + ' · ' + (b.client || 'Open batch') + ' · ' + b.dates) + '"></span>';
      }).join('');
      var chips = dayB.filter(function (b) { return b.stage !== 'Cancelled'; }).sort(function (p, q) { return p.start < q.start ? -1 : p.start > q.start ? 1 : (p.batchNo < q.batchNo ? -1 : 1); }).map(function (b) {
        var cont = b.start < ds && dow !== 0;
        return '<span class="c' + (cont ? ' cont' : '') + '" style="background:' + ccol(b.courseCode) + '" data-act="openbatch" data-b="' + esc(b.batchNo) + '" title="' + esc(b.batchNo + ' · ' + (b.companyName || '') + ' · ' + b.course + (b.subject ? ' · ' + b.subject : '') + ' · ' + (b.client || 'Open batch') + ' · ' + b.dates + ' · ' + (ro ? ((b.faculty || []).map(function (f) { return f.name; }).join(', ') || 'Faculty not assigned') + ' · ' + vst(b.stage) : b.stage)) + '">' +
          esc(b.courseCode || '') + '<span>' + (b.client ? ' · ' + esc(b.client) : b.kind === 'Open' ? ' · Open' : '') + '</span></span>';
      }).join('');
      cells += '<div class="d' + (d.getMonth() !== mo ? ' out' : '') + (dow === 6 ? ' we' : '') + (ds === today ? ' today' : '') + '"' + (ro ? '' : ' data-act="calday" data-d="' + ds + '" title="Plan a new batch starting ' + esc(pretty(ds)) + '"') + '><div class="n"><b>' + d.getDate() + '</b>' + (ro ? '' : '<i>+ batch</i>') + '</div>' + chips + (dots ? '<div class="xs">' + dots + '</div>' : '') + '</div>';
    }
    return h + '<div class="tr-cal' + (ro ? ' ro' : '') + '">' + cells + '</div><p class="tr-muted" style="margin:8px 0 0">' + (ro ? '' : 'Click a date to plan a new batch starting that day. ') + 'Click a coloured bar to open the batch. Faded dots are cancelled batches.</p></div>';
  }
  function batchTable(list) {
    if (!list || !list.length) return '<div class="tr-empty">No batches. Click a date on the calendar to plan one.</div>';
    return '<div class="tr-scroll"><table><tr><th>Batch</th><th>Course</th><th>Dates</th><th>Client</th><th>Seats</th><th>Stage</th></tr>' + list.map(function (b) {
      return '<tr class="click" data-act="openbatch" data-b="' + esc(b.batchNo) + '"><td><b>' + esc(b.batchNo) + '</b></td><td>' + esc(b.course) + (b.subject ? ' · ' + esc(b.subject) : '') + '</td><td>' + esc(b.dates) + '</td><td>' + esc(b.client || (b.kind === 'Open' ? 'Open batch' : '')) + '</td><td>' + b.enrolled + (b.seats ? '/' + b.seats : '') + (b.pending ? ' ' + pill(b.pending + ' to approve', 'wait') : '') + '</td><td>' + stagePill(b.stage) + '</td></tr>';
    }).join('') + '</table></div>';
  }

  // ---------- view only (Amit, 31 Dec 2026): everyone outside the Training team sees the schedule, nothing can be changed ----------
  function vo() { return !allowed || lead(); }
  function vst(s) { return s === 'Training' ? 'Running' : s === 'Results' || s === 'Certify & invoice' || s === 'Closed' ? 'Completed' : s; }
  function vpill(s) { s = vst(s); return pill(s, s === 'Running' ? 'ok' : s === 'Cancelled' ? 'bad' : s === 'Enrolling' ? 'wait' : 'info'); }
  function vdays(d) { return (d || []).slice().sort().map(function (x) { return +x.slice(8) + ' ' + new Date(x + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short' }); }).join(', '); }
  function vnames(b) { return (b.faculty || []).map(function (f) { return esc(f.name); }).join(', ') || '<span class="tr-muted">Not assigned yet</span>'; }
  function vclient(b) { return esc(b.client || (b.kind === 'Open' ? 'Open batch' : '–')); }
  function vseats(b) { return (b.enrolled || 0) + (b.seats ? ' of ' + b.seats : '') + ' enrolled'; }
  function vWeek() {
    var t = todayIso(), w = Q.addDays(t, 7), l = (D.batches || []).filter(function (b) { return b.stage !== 'Cancelled' && b.start && b.start <= w && (b.end || b.start) >= t; }).sort(function (p, q) { return p.start < q.start ? -1 : 1; });
    return '<div class="tr-card"><h3>Next 7 days</h3>' + (l.map(function (b) {
      return '<div class="tr-act"><div class="tr-sp"><b>' + esc(b.dates) + '</b><br>' + esc(b.course) + '<br><span class="tr-muted">' + vnames(b) + ' · ' + esc(b.mode) + '</span></div><button class="tr-btn sm ghost" data-act="openbatch" data-b="' + esc(b.batchNo) + '">View</button></div>';
    }).join('') || '<div class="tr-muted">No training in the next 7 days.</div>') + '</div>';
  }
  function vRows(all) {
    var t = todayIso(), q = (V.vq || '').toLowerCase().split(/\s+/).filter(Boolean), l = all.filter(function (b) {
      if (!V.all && (b.stage === 'Cancelled' || !b.start || (b.end || b.start) < t)) return false;
      var s = [b.batchNo, b.courseCode, b.course, b.subject, b.client, b.venue, b.mode].concat((b.faculty || []).map(function (f) { return f.name; })).join(' ').toLowerCase();
      return q.every(function (w) { return s.indexOf(w) >= 0; });
    }).sort(function (p, r) { var x = (p.start || '9') < (r.start || '9') ? -1 : 1; return V.all ? -x : x; });
    if (!l.length) return '<div class="tr-empty">' + (q.length ? 'No batch matches this search.' : 'No upcoming batches.') + '</div>';
    return '<table class="tr-vl"><thead><tr><th>Dates</th><th>Course</th><th>Faculty</th><th>Client</th><th>Venue</th><th>Seats</th><th>Status</th></tr></thead><tbody>' + l.map(function (b) {
      return '<tr class="click" data-act="openbatch" data-b="' + esc(b.batchNo) + '"><td><button class="tr-vb" data-act="openbatch" data-b="' + esc(b.batchNo) + '">' + esc(b.dates || 'Not fixed') + '</button></td><td><b>' + esc(b.course) + '</b>' + (b.subject ? ' · ' + esc(b.subject) : '') + '<div class="tr-muted" style="white-space:nowrap">Batch ' + esc(b.batchNo) + '</div></td><td data-l="Faculty">' + vnames(b) + '</td><td data-l="Client">' + vclient(b) + '</td><td data-l="Venue">' + esc(b.venue) + (b.mode && b.mode !== b.venue ? '<div class="tr-muted md">' + esc(b.mode) + '</div>' : '') + '</td><td data-l="Seats">' + vseats(b) + '</td><td>' + vpill(b.stage) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  function vList(all) {
    return '<div class="tr-row" style="margin-bottom:8px"><input type="text" id="tr-vq" placeholder="Search course, faculty, client or venue" aria-label="Search batches" value="' + esc(V.vq || '') + '" style="max-width:340px"><label class="tr-chk" style="margin:0"><input type="checkbox" data-act2="allb"' + (V.all ? ' checked' : '') + '> Show past and cancelled batches</label></div><div id="tr-vlist">' + vRows(all) + '</div>';
  }
  function vFac(all, m) {
    var by = {}, none = [];
    all.forEach(function (b) {
      if (b.stage === 'Cancelled' || !b.start || b.start.slice(0, 7) > m || (b.end || b.start).slice(0, 7) < m) return;
      if (!(b.faculty || []).length) return none.push(b);
      b.faculty.forEach(function (f) {
        var d = (f.days || []).filter(function (x) { return x.slice(0, 7) === m; }); if ((f.days || []).length && !d.length) return;
        (by[f.name] = by[f.name] || { kind: f.kind, l: [], d: {} }).l.push([b, d]); d.forEach(function (x) { by[f.name].d[x] = 1; });
      });
    });
    var row = function (b, d) { return '<div class="tr-act"><span class="tr-vd" style="background:' + ccol(b.courseCode) + '"></span><div class="tr-sp"><b>' + esc(b.course) + '</b><div class="tr-muted">' + (d ? d.length ? vdays(d) : 'Days not fixed' : esc(b.dates)) + ' · ' + vclient(b) + ' · ' + esc(b.venue) + '</div></div><button class="tr-btn sm ghost" data-act="openbatch" data-b="' + esc(b.batchNo) + '">View</button></div>'; };
    var N = Object.keys(by).sort();
    if (!N.length && !none.length) return '<div class="tr-empty">No training is planned in this month.</div>';
    return '<div class="tr-vf">' + N.map(function (n) { var f = by[n], c = Object.keys(f.d).length; f.l.sort(function (p, q) { return p[0].start < q[0].start ? -1 : 1; }); return '<section><div class="tr-row"><h3 style="margin:0">' + esc(n) + '</h3>' + pill(f.kind || 'External', f.kind === 'In-house' ? 'info' : 'wait') + '<span class="tr-sp"></span><span class="tr-muted">' + c + ' day' + (c === 1 ? '' : 's') + '</span></div>' + f.l.map(function (x) { return row(x[0], x[1]); }).join('') + '</section>'; }).join('') +
      (none.length ? '<section><h3 style="margin:0">Faculty not assigned yet</h3>' + none.map(function (b) { return row(b); }).join('') + '</section>' : '') + '</div>';
  }
  function vCard(no) {
    var b = (D.batches || []).filter(function (x) { return x.batchNo === no; })[0]; if (!b) return;
    var r = [['Dates', esc(b.dates)], ['Hours', b.hours ? esc(b.hours) : ''], ['Client', vclient(b)], ['Mode', esc(b.mode)], ['Venue', esc(b.venue)], ['Seats', vseats(b)], ['Company', esc(b.companyName || coName(b.company))]].filter(function (x) { return x[1]; });
    modal('<div class="tr-row"><div class="tr-sp tr-muted">Batch ' + esc(b.batchNo) + '</div>' + vpill(b.stage) + '<button class="tr-btn ghost sm" data-act="close">Close</button></div><h2>' + esc(b.course) + (b.subject ? ' · ' + esc(b.subject) : '') + '</h2>' +
      '<table class="tr-vc">' + r.map(function (x) { return '<tr><th>' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('') + '</table><h3 style="margin-top:14px">Assigned faculty</h3>' +
      ((b.faculty || []).map(function (f) { return '<div class="tr-act"><div class="tr-sp"><b>' + esc(f.name) + '</b> ' + pill(f.kind || 'External', f.kind === 'In-house' ? 'info' : 'wait') + '<div class="tr-muted">' + (vdays(f.days) || 'Days not fixed') + '</div></div></div>'; }).join('') || '<div class="tr-muted">Not assigned yet.</div>') +
      '<p class="tr-muted" style="margin:12px 0 0">View only. For a change, please contact the Training team.</p>');
  }

  // ---------- course management ----------
  function loadCourses(cb) { api('trCourses').then(function (r) { D.courses = r; if (cb) cb(); if (V.view === 'courses' || V.view === 'certs') render(); }).catch(fail); }
  function vCourses() {
    var r = D.courses; if (!r) return load('Loading courses…');
    var q = (V.q || '').toLowerCase(), list = r.courses.filter(function (c) { return !q || (c.code + ' ' + c.title).toLowerCase().indexOf(q) >= 0; });
    return '<div class="tr-card"><div class="tr-row"><h3 class="tr-sp" style="margin:0">Courses (' + r.courses.length + ')</h3><input type="text" id="tr-q" placeholder="Search courses" value="' + esc(V.q || '') + '" style="max-width:260px"><button class="tr-btn or" data-act="course" data-c="">+ Add course</button></div>' +
      '<p class="tr-muted">Add a course, or open one to change its structure for a special enquiry or a longer duration. Batches pick these settings up when they are created.</p>' +
      '<div class="tr-scroll"><table><tr><th>Code</th><th>Course</th><th>Type</th><th>Hours</th><th>Fee</th><th>Exam</th><th>Certificate template</th><th></th></tr>' + list.map(function (c) {
        return '<tr class="click" data-act="course" data-c="' + esc(c.code) + '"><td><b>' + esc(c.code) + '</b></td><td>' + esc(c.title) + '</td><td class="tr-muted">' + esc(c.type) + '</td><td>' + esc(c.hours || '–') + '</td><td>' + money(c.fee) + '</td><td>' + (c.exam === 'Yes' ? pill('Exam', 'info') : '') + '</td><td>' + (c.template && c.template.id ? pill('✓ ' + c.template.file, 'ok') : pill('Not uploaded', 'wait')) + '</td><td>' + (c.active === 'No' ? pill('Inactive', 'bad') : '') + '</td></tr>';
      }).join('') + '</table></div></div>';
  }
  function courseForm(code) {
    var r = D.courses, c = code ? r.courses.filter(function (x) { return x.code === code; })[0] : { documents: ['Photograph'], topics: [], eval: null, minAttendance: 80, active: 'Yes', exam: 'No', showMarks: 'No' };
    V.ev = JSON.parse(JSON.stringify((c.eval && c.eval.parts) || []));
    var docs = r.docs.concat((c.documents || []).filter(function (d) { return r.docs.indexOf(d) < 0; }));
    modal('<div class="tr-row"><h2 class="tr-sp">' + (code ? esc(c.code) + ' · ' + esc(c.title) : 'New course') + '</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div>' +
      '<div class="tr-f">' +
      '<div><label>Course code</label><input type="text" id="cf-code" value="' + esc(c.code || '') + '"' + (code ? ' disabled' : '') + ' placeholder="e.g. VT-II"></div>' +
      '<div><label>Course name (as printed)</label><input type="text" id="cf-title" value="' + esc(c.title || '') + '"></div>' +
      (code ? '<div class="full tr-muted" style="margin-top:-4px">You can change the course name at any time. The code ' + esc(c.code) + ' stays the same, so candidates, certificates and batches stay linked. Planned batches (and the calendar) take the new name; certificates already issued keep the name printed on them.</div>' : '') +
      '<div><label>Type</label><input type="text" id="cf-type" value="' + esc(c.type || '') + '" placeholder="Attendance / Qualification (exam results)"></div>' +
      '<div><label>Subject line printed (optional)</label><input type="text" id="cf-subject" value="' + esc(c.subject || '') + '"></div>' +
      '<div><label>Hours</label><input type="number" id="cf-hours" value="' + esc(c.hours) + '"></div>' +
      '<div><label>Days</label><input type="number" id="cf-days" value="' + esc(c.days) + '"></div>' +
      '<div><label>Fee per candidate (₹, before GST)</label><input type="number" id="cf-fee" value="' + esc(c.fee) + '"></div>' +
      '<div><label>Certificate valid for (years, blank = no expiry)</label><input type="number" id="cf-valid" value="' + esc(c.validityYears) + '"></div>' +
      '<div><label>Minimum attendance %</label><input type="number" id="cf-att" value="' + esc(c.minAttendance) + '"></div>' +
      '<div><label>Signatory</label><input type="text" id="cf-sign" value="' + esc(c.signatory || '') + '"></div>' +
      '<div class="full"><div class="tr-row"><label class="tr-chk"><input type="checkbox" id="cf-exam"' + (c.exam === 'Yes' ? ' checked' : '') + '> Has an examination (evaluation sheet)</label>' +
      '<label class="tr-chk"><input type="checkbox" id="cf-marks"' + (c.showMarks === 'Yes' ? ' checked' : '') + '> Print marks on the certificate</label>' +
      '<label class="tr-chk"><input type="checkbox" id="cf-active"' + (c.active !== 'No' ? ' checked' : '') + '> Active</label></div></div>' +
      '<div class="full"><label>Documents the candidate must upload</label><div class="tr-row">' + docs.map(function (d, i) { return '<label class="tr-chk"><input type="checkbox" class="cf-doc" value="' + esc(d) + '"' + ((c.documents || []).indexOf(d) >= 0 ? ' checked' : '') + '> ' + esc(d) + '</label>'; }).join('') + '</div>' +
      '<input type="text" id="cf-docx" placeholder="Another document (optional)"></div>' +
      '<div class="full"><label>Topics printed on the certificate (one per line; start a line with two spaces for a sub-topic)</label><textarea id="cf-topics" rows="5">' + esc((c.topics || []).join('\n')) + '</textarea></div>' +
      '</div><div class="tr-card" style="margin-top:12px"><div class="tr-row"><h3 class="tr-sp" style="margin:0">Evaluation sheet and pass rule</h3>' +
      '<label style="margin:0">Average needed</label><input type="number" id="cf-avg" class="num" value="' + esc(c.avgMin) + '"></div>' +
      '<p class="tr-muted">Each part can have a minimum; leave it blank to only check the average. A part with checkpoints is scored from them (a mandatory checkpoint with 0 marks fails the part).</p><div id="cf-ev"></div>' +
      '<div class="tr-row"><button class="tr-btn ghost sm" data-act="evadd">+ Add part</button><span class="tr-muted">Load a practical checkpoint sheet into a part:</span>' + Object.keys(r.presets).map(function (k) { return '<button class="tr-btn ghost sm" data-act="evpreset" data-k="' + k + '">' + k + '</button>'; }).join('') + '</div></div>' +
      '<div class="tr-row"><span class="tr-sp"></span><button class="tr-btn" data-act="coursesave" data-c="' + esc(code || '') + '">Save course</button></div>', true);
    drawEv();
  }
  function drawEv() {
    var el = $('cf-ev'); if (!el) return;
    el.innerHTML = V.ev.length ? V.ev.map(function (p, i) {
      return '<div class="tr-card" style="padding:10px"><div class="tr-row"><input type="text" value="' + esc(p.label) + '" data-ev="' + i + '" data-k="label" style="max-width:220px">' +
        '<span class="tr-muted">Max</span><input type="number" class="num" value="' + esc(p.max || 100) + '" data-ev="' + i + '" data-k="max"><span class="tr-muted">Minimum %</span><input type="number" class="num" value="' + esc(p.min) + '" data-ev="' + i + '" data-k="min">' +
        '<span class="tr-sp"></span><button class="tr-btn ghost sm" data-act="cpadd" data-i="' + i + '">+ Checkpoint</button><button class="tr-btn ghost sm" data-act="evdel" data-i="' + i + '">Remove</button></div>' +
        ((p.checkpoints || []).length ? '<table style="margin-top:6px"><tr><th>Checkpoint</th><th>Marks</th><th>Mandatory</th><th></th></tr>' + p.checkpoints.map(function (cp, j) {
          return '<tr><td><input type="text" value="' + esc(cp[0]) + '" data-cp="' + i + '.' + j + '.0"></td><td><input type="number" class="num" value="' + esc(cp[1]) + '" data-cp="' + i + '.' + j + '.1"></td><td><input type="checkbox"' + (cp[2] ? ' checked' : '') + ' data-cp="' + i + '.' + j + '.2"></td><td><button class="tr-btn ghost sm" data-act="cpdel" data-i="' + i + '" data-j="' + j + '">×</button></td></tr>';
        }).join('') + '</table>' : '') + '</div>';
    }).join('') : '<div class="tr-muted">No examination parts. Results will be “Attended” when attendance meets the minimum.</div>';
  }
  function saveCourse(code) {
    var docs = Array.prototype.filter.call(document.querySelectorAll('.cf-doc'), function (x) { return x.checked; }).map(function (x) { return x.value; });
    if (val('cf-docx')) docs.push(val('cf-docx'));
    var a = { isNew: !code, code: code || val('cf-code'), title: val('cf-title'), type: val('cf-type'), subject: val('cf-subject'), hours: val('cf-hours'), days: val('cf-days'), fee: val('cf-fee'),
      validityYears: val('cf-valid'), minAttendance: val('cf-att'), signatory: val('cf-sign'), exam: val('cf-exam') ? 'Yes' : 'No', showMarks: val('cf-marks') ? 'Yes' : 'No', active: val('cf-active') ? 'Yes' : 'No',
      documents: docs, topics: $('cf-topics').value.split('\n').map(function (s) { return s.replace(/\s+$/, ''); }).filter(function (s) { return s.trim(); }), avgMin: val('cf-avg'), eval: { parts: V.ev } };
    toast('Saving…');
    api('trCourseSave', a).then(function (r) {
      var n = r && r.renamed;
      closeModal(); toast(n ? 'Course renamed' + (n.batches ? ' · ' + n.batches + ' planned batch' + (n.batches === 1 ? '' : 'es') + ' updated' : '') : 'Course saved');
      if (n) { D.batches = null; D.home = null; D.batch = null; D.reg = null; }   // calendar, batch page and register show the new name next time they load
      loadCourses();
    }).catch(fail);
  }

  // ---------- certificate management ----------
  function loadCerts() {
    if (!D.courses) loadCourses();
    api('trRegister', { q: V.rq || '' }).then(function (r) { D.reg = r.certs; if (V.view === 'certs') render(); }).catch(fail);
  }
  function fileChip(f, course) {
    return '<div class="tr-row" style="margin:3px 0"><a href="#" data-act="file" data-id="' + esc(f.id) + '">' + esc(f.name) + '</a><span class="tr-muted">' + esc(f.at || '') + '</span><button class="tr-btn ghost sm" data-act="filedel" data-id="' + esc(f.id) + '" data-c="' + esc(course || '') + '">Remove</button></div>';
  }
  function vCerts() {
    var r = D.courses; if (!r) return load('Loading…');
    var g = r.globalFiles || [];
    var h = '<div class="tr-card"><div class="tr-row"><h3 class="tr-sp" style="margin:0">Certificate templates and course material</h3><button class="tr-btn or sm" data-act="zipall">Upload all designs (.zip)</button></div><p class="tr-muted">Upload each course’s certificate design as a Word .docx, or all of them at once as one .zip (each file goes to the course with the same number at the start of its name, e.g. 04_…). ' +
      'The main design is used for every company; a company can also have its own design for a course (e.g. IQS branding), which is then used for that company’s batches. Designs use placeholders such as {{NAME}}, {{EMPLOYER}}, {{DATES}}, {{VENUE}}, {{HOURS}}, {{CERT_NO}}, {{CANDIDATE_NO}}, {{QR}}. ' +
      '<a href="#" data-act="tags">See all placeholders</a>. Your 30 designs already have them.</p>' +
      '<div class="tr-scroll"><table><tr><th>Course</th><th>Certificate template</th><th>Course material</th><th>Enrolment templates (this course only)</th></tr>' + r.courses.filter(function (c) { return c.active !== 'No'; }).map(function (c) {
        var mats = (c.files || []).filter(function (f) { return f.kind === 'material'; }), et = (c.files || []).filter(function (f) { return f.kind === 'exp' || f.kind === 'wp'; });
        return '<tr><td><b>' + esc(c.code) + '</b><br><span class="tr-muted">' + esc(c.title) + '</span></td>' +
          '<td>' + (c.template && c.template.id ? '<a href="#" data-act="file" data-id="' + esc(c.template.id) + '">' + esc(c.template.file) + '</a><br><span class="tr-muted">' + esc((c.template.tags || []).length) + ' placeholders · ' + esc(c.template.at || '') + '</span><br>' : '<span class="tr-muted">' + (c.template && c.template.file ? 'Design ' + esc(c.template.file) + ' not uploaded yet' : 'None') + '</span><br>') +
          '<button class="tr-btn ghost sm" data-act="up" data-kind="cert" data-c="' + esc(c.code) + '">' + (c.template && c.template.id ? 'Replace' : 'Upload .docx') + '</button>' +
          COS.filter(function (k) { return ((c.template || {}).co || {})[k[0]]; }).map(function (k) { var x = c.template.co[k[0]];
            return '<div style="margin-top:4px"><span class="tr-muted">' + esc(k[1]) + ':</span> <a href="#" data-act="file" data-id="' + esc(x.id) + '">' + esc(x.file) + '</a> <a href="#" data-act="tpldel" data-c="' + esc(c.code) + '" data-co="' + k[0] + '" title="Remove this company design" style="color:#8e2a1f">✕</a></div>'; }).join('') +
          ' <button class="tr-btn ghost sm" data-act="upco" data-c="' + esc(c.code) + '">+ Company design</button></td>' +
          '<td>' + mats.map(function (f) { return fileChip(f, c.code); }).join('') + '<button class="tr-btn ghost sm" data-act="up" data-kind="material" data-c="' + esc(c.code) + '">+ Add file</button></td>' +
          '<td>' + et.map(function (f) { return '<span class="tr-muted">' + (f.kind === 'exp' ? 'Experience' : 'Written Practice') + ':</span> ' + fileChip(f, c.code); }).join('') +
          '<button class="tr-btn ghost sm" data-act="up" data-kind="exp" data-c="' + esc(c.code) + '">+ Experience</button> <button class="tr-btn ghost sm" data-act="up" data-kind="wp" data-c="' + esc(c.code) + '">+ Written Practice</button></td></tr>';
      }).join('') + '</table></div></div>';
    h += '<div class="tr-card"><h3>Enrolment templates for all courses</h3><p class="tr-muted">Candidates can download these editable templates on the enrolment link, get them filled and signed by their employer, and upload them back.</p>' +
      '<div class="tr-f"><div><b>Experience certificate (from employer)</b>' + g.filter(function (f) { return f.kind === 'exp'; }).map(function (f) { return fileChip(f, ''); }).join('') + '<button class="tr-btn ghost sm" data-act="up" data-kind="exp" data-c="">+ Upload</button></div>' +
      '<div><b>Written Practice (employer)</b>' + g.filter(function (f) { return f.kind === 'wp'; }).map(function (f) { return fileChip(f, ''); }).join('') + '<button class="tr-btn ghost sm" data-act="up" data-kind="wp" data-c="">+ Upload</button></div></div></div>';
    h += '<div class="tr-card"><div class="tr-row"><h3 class="tr-sp" style="margin:0">Certificate register</h3><input type="text" id="tr-rq" placeholder="Search name, number, course" value="' + esc(V.rq || '') + '" style="max-width:280px"><button class="tr-btn ghost sm" data-act="rq">Search</button></div>' +
      (D.reg ? (D.reg.length ? '<div class="tr-scroll"><table><tr><th>Certificate no.</th><th>Name</th><th>Candidate no.</th><th>Course</th><th>Issued</th><th>Valid until</th><th>Status</th><th>Files</th><th></th></tr>' + D.reg.map(function (x) {
        return '<tr><td><b>' + esc(x.certNo) + '</b></td><td>' + esc(x.name) + '<br><span class="tr-muted">' + esc(x.employer || '') + '</span></td><td>' + esc(x.candidateNo) + '</td><td>' + esc(x.course) + '</td><td>' + esc(pretty(x.issued)) + '</td><td>' + esc(x.validUntil || '–') + '</td><td>' + pill(x.status, x.status === 'Valid' ? 'ok' : 'bad') + (x.emailed ? '<br><span class="tr-muted">Emailed</span>' : '') + '</td>' +
          '<td>' + (x.pdf ? '<a href="#" data-act="file" data-id="' + esc(x.pdf) + '">PDF</a> · ' : '') + '<a href="#" data-act="file" data-id="' + esc(x.docx) + '">Word</a></td>' +
          '<td>' + (x.status === 'Valid' ? '<button class="tr-btn ghost sm" data-act="cert" data-x="resend" data-n="' + esc(x.certNo) + '">Email again</button> <button class="tr-btn ghost sm" data-act="cert" data-x="reissue" data-n="' + esc(x.certNo) + '">Reissue</button> <button class="tr-btn ghost sm" data-act="cert" data-x="revoke" data-n="' + esc(x.certNo) + '">Revoke</button>' : '') + '</td></tr>';
      }).join('') + '</table></div>' : '<div class="tr-empty">No certificates yet.</div>') : load('Loading register…')) + '</div>';
    return h;
  }
  function coPick(title, act, code) {
    modal('<div class="tr-row"><h2 class="tr-sp">' + esc(title) + '</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div><p class="tr-muted">Which company are these designs for?</p><div class="tr-row" style="flex-wrap:wrap;gap:8px">' +
      (act === 'zipco' ? '<button class="tr-btn" data-act="zipco" data-co="">Main designs (every company)</button>' : '') +
      COS.map(function (k) { return '<button class="tr-btn ' + (act === 'zipco' ? 'ghost' : '') + '" data-act="' + act + '" data-co="' + k[0] + '" data-c="' + esc(code || '') + '">' + esc(k[1]) + ' only</button>'; }).join('') + '</div>');
  }
  function upload(kind, course, zip, co) {
    pick(zip ? '.zip' : kind === 'cert' ? '.docx,.doc,.zip' : '', function (file) {
      if (kind === 'cert' && (zip || /\.zip$/i.test(file.name))) return uploadZip(file, co);
      if (kind === 'cert' && /\.doc$/i.test(file.name)) return toast('This is an old Word .doc file. In Word use File › Save As › Word Document (.docx), then upload the .docx.');
      if (file.size > 10 * 1024 * 1024) return toast('Please keep each file under 10 MB.');
      toast('Uploading ' + file.name + '…');
      toB64(file).then(function (b64) { return api('trCourseFile', { kind: kind, course: course, company: co || '', name: file.name, mime: file.type, b64: b64 }); })
        .then(function (r) { toast(kind === 'cert' ? (co ? coName(co) + ' design' : 'Template') + ' uploaded · ' + (r.tags || []).length + ' placeholders found' : 'File uploaded'); loadCourses(); })
        .catch(fail);
    });
  }
  function uploadZip(file, co) {
    if (file.size > 25 * 1024 * 1024) return toast('Please keep the .zip under 25 MB.');
    modal(load('Uploading ' + esc(file.name) + ' and matching each design to its course… this can take a minute.'));
    toB64(file).then(function (b64) { return api('trTemplatesZip', { name: file.name, b64: b64, company: co || '' }); }).then(function (r) {
      modal('<div class="tr-row"><h2 class="tr-sp">' + r.done.length + (co ? ' ' + esc(coName(co)) : '') + ' design' + (r.done.length === 1 ? '' : 's') + ' uploaded</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div>' +
        (r.done.length ? '<table><tr><th>File</th><th>Course</th><th>Placeholders</th></tr>' + r.done.map(function (x) { return '<tr><td>' + esc(x.file) + '</td><td><b>' + esc(x.course) + '</b></td><td>' + x.tags + '</td></tr>'; }).join('') + '</table>' : '') +
        (r.skipped.length ? '<h3 style="margin-top:12px">Not uploaded (' + r.skipped.length + ')</h3><table>' + r.skipped.map(function (x) { return '<tr><td>' + esc(x.file) + '</td><td class="tr-muted">' + esc(x.why) + '</td></tr>'; }).join('') + '</table>' : ''), true);
      loadCourses();
    }).catch(function (e) { closeModal(); fail(e); });
  }
  function tagsHelp() {
    var T = [['NAME', 'Candidate name'], ['EMPLOYER', 'Employer (always shown)'], ['CANDIDATE_NO', 'Candidate number (7 digits)'], ['CERT_NO', 'Certificate number'], ['DATES', 'Training dates'], ['VENUE', 'Venue (Online for online batches)'], ['HOURS', 'Training hours'],
      ['ISSUE_DATE', 'Issue date'], ['VALID_UNTIL', 'Valid until (course validity)'], ['EXAM_DATE', 'Examination date (last day)'], ['RESULT', 'Pass / Attended'], ['SUBJECT', 'Batch subject (e.g. method)'], ['COURSE', 'Course title'], ['BATCH_NO', 'Batch number'], ['COMPANY', 'Company running the batch (full name)'], ['COMPANY_SHORT', 'Company (short name)'], ['COMPANY_ADDRESS', 'Company address'],
      ['PART1 … PART6', 'Part marks % (only if the course prints marks)'], ['AVERAGE', 'Average %'], ['GRADE', 'A ≥90, B ≥80, C ≥70'], ['QR', 'QR code to the verify page (write {{QR:600000}} for a smaller one)']];
    modal('<div class="tr-row"><h2 class="tr-sp">Placeholders for certificate templates</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div><p class="tr-muted">Type them in Word exactly as shown, in capitals with double braces. Keep the formatting you want on the placeholder itself.</p><table>' +
      T.map(function (t) { return '<tr><td><code>{{' + t[0] + '}}</code></td><td>' + t[1] + '</td></tr>'; }).join('') + '</table>');
  }

  // ---------- candidate management ----------
  function loadCands() {
    var q = V.cq || '', tab = q ? 'batches' : V.ctab || 'batches';
    if (tab === 'renew') return api('trRenewals', { days: V.rdays || 90 }).then(function (r) { D.ren = r; if (V.view === 'cands') render(); }).catch(fail);
    if (tab === 'import') return;
    api('trCandidates', { q: q }).then(function (r) { D.cands = r; if (V.view === 'cands') render(); }).catch(fail);
  }
  function candTabs() {
    var tab = V.cq ? '' : V.ctab || 'batches';
    return '<div class="tr-sub">' + [['batches', 'In batches'], ['renew', 'Certificates and renewals'], ['import', 'Upload past records']].map(function (x) {
      return '<button data-act="ctab" data-t="' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function vCands() {
    var r = D.cands, q = V.cq || '', tab = q ? 'batches' : V.ctab || 'batches';
    var h = '<div class="tr-card"><div class="tr-row"><h3 class="tr-sp" style="margin:0">' + (q ? 'Search results' : tab === 'renew' ? 'Certificates due for renewal' : tab === 'import' ? 'Upload past candidates and certificates' : 'Candidates in ongoing and planned batches') + '</h3>' +
      '<input type="text" id="tr-cq" placeholder="Search all candidates: name, number, email, phone, company" value="' + esc(q) + '" style="max-width:380px"><button class="tr-btn ghost sm" data-act="cq">Search</button>' + (q ? '<button class="tr-btn ghost sm" data-act="cqx">Clear</button>' : '') + '</div>' + candTabs();
    if (tab === 'renew') return h + renewView() + '</div>';
    if (tab === 'import') return h + importView() + '</div>';
    if (!r) return h + load('Loading candidates…') + '</div>';
    if (q) {
      h += r.candidates && r.candidates.length ? '<div class="tr-scroll"><table><tr><th>Candidate no.</th><th>Name</th><th>Company</th><th>Email</th><th>Phone</th><th>Trainings</th></tr>' + r.candidates.map(function (c) {
        return '<tr class="click" data-act="cand" data-n="' + esc(c.candidateNo) + '"><td><b>' + esc(c.candidateNo) + '</b></td><td>' + esc(c.name) + '</td><td>' + esc(c.employer || '') + '</td><td>' + esc(c.email || '') + '</td><td>' + esc(c.phone || '') + '</td><td>' + c.enrolments + '</td></tr>';
      }).join('') + '</table></div>' : '<div class="tr-empty">No candidate matches “' + esc(q) + '”.</div>';
      return h + '</div>';
    }
    var list = r.enrolments || [];
    if (!list.length) return h + '<div class="tr-empty">No candidates in ongoing or planned batches.</div></div>';
    var by = {}; list.forEach(function (e) { (by[e.batchNo] = by[e.batchNo] || []).push(e); });
    Object.keys(by).forEach(function (bn) {
      var e0 = by[bn][0];
      h += '<div style="margin-top:12px" class="tr-row"><b>' + esc(bn) + '</b><span>' + esc(e0.course) + ' · ' + esc(e0.dates) + (e0.client ? ' · ' + esc(e0.client) : '') + '</span><span class="tr-sp"></span><button class="tr-btn ghost sm" data-act="openbatch" data-b="' + esc(bn) + '">Open batch</button></div>' + candRows(by[bn], true);
    });
    return h + '</div>';
  }
  function candRows(list, compact) {
    return '<div class="tr-scroll"><table><tr><th>Candidate no.</th><th>Name</th><th>Company</th><th>Via</th><th>Status</th><th>Documents</th><th>Fee</th><th>Paid</th><th>Result</th><th></th></tr>' + list.map(function (e) {
      return '<tr><td><a href="#" data-act="cand" data-n="' + esc(e.candidateNo) + '"><b>' + esc(e.candidateNo) + '</b></a></td><td><a href="#" data-act="cand" data-n="' + esc(e.candidateNo) + '">' + esc(e.name) + '</a>' + (e.comments && e.comments.length ? '<br><span class="tr-muted">💬 ' + esc(e.comments[e.comments.length - 1].text).slice(0, 60) + '</span>' : '') + '</td>' +
        '<td>' + esc(e.employer || '') + '</td><td class="tr-muted">' + esc(e.via) + '</td><td>' + pill(e.status, e.status === 'Enrolled' ? 'ok' : e.status === 'Removed' ? 'bad' : 'wait') + '</td>' +
        '<td>' + (e.docs ? '<a href="#" data-act="docs" data-id="' + esc(e.id) + '">' : '') + pill(e.docsHave + '/' + e.docsNeed + (e.docs && Object.keys(e.docs).length > e.docsHave ? ' +' + (Object.keys(e.docs).length - e.docsHave) : ''), e.docsHave >= e.docsNeed ? 'ok' : 'wait') + (e.docs ? '</a>' : '') + '</td><td>' + money(e.fee) + '</td>' +
        '<td>' + (e.via === 'Company' ? '<span class="tr-muted">Company invoice</span>' : '<label class="tr-chk"><input type="checkbox" data-act2="paid" data-id="' + esc(e.id) + '"' + (e.paid === 'Yes' ? ' checked' : '') + '> Paid</label>') + '</td><td>' + resPill(e.result) + '</td>' +
        '<td style="white-space:nowrap">' + (e.status === 'Pending approval' ? '<button class="tr-btn sm" data-act="ens" data-id="' + esc(e.id) + '" data-s="Enrolled">Approve</button> ' : '') +
        '<button class="tr-btn ghost sm" data-act="encomment" data-id="' + esc(e.id) + '">Comment</button> ' + (e.status !== 'Removed' ? '<button class="tr-btn ghost sm" data-act="ens" data-id="' + esc(e.id) + '" data-s="Removed">Remove</button>' : '<button class="tr-btn ghost sm" data-act="ens" data-id="' + esc(e.id) + '" data-s="Enrolled">Restore</button>') + '</td></tr>';
    }).join('') + '</table></div>';
  }
  function openCand(no) {
    modal(load('Loading candidate…'), true);
    api('trCandidate', { candidateNo: no }).then(function (r) {
      var c = r.candidate;
      modal('<div class="tr-row"><h2 class="tr-sp">' + esc(c.name) + ' · ' + esc(c.candidateNo) + '</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div>' +
        '<div class="tr-f">' + [['name', 'Name (as printed)'], ['employer', 'Company'], ['email', 'Email'], ['phone', 'Mobile'], ['designation', 'Designation'], ['city', 'City'], ['idNo', 'ID number']].map(function (f) {
          return '<div><label>' + f[1] + '</label><input type="text" id="cd-' + f[0] + '" value="' + esc(c[f[0]] || '') + '"></div>';
        }).join('') + '<div class="full"><label>Notes</label><textarea id="cd-notes">' + esc(c.notes || '') + '</textarea></div></div>' +
        '<div class="tr-row" style="margin:8px 0 14px"><span class="tr-muted">On record since ' + esc(pretty(c.created)) + '</span><span class="tr-sp"></span><button class="tr-btn" data-act="candsave" data-n="' + esc(c.candidateNo) + '">Save details</button></div>' +
        '<h3>Certificates and renewals</h3>' + (r.certs && r.certs.length ? '<div class="tr-scroll"><table><tr><th>Candidate no.</th><th>Course</th><th>QInsight certificate no.</th><th>Issued</th><th>Expiry</th><th>Status</th><th></th></tr>' + r.certs.map(function (x) {
          return '<tr><td>' + esc(x.candidateNo) + '</td><td>' + esc(x.course) + (x.subject ? '<br><span class="tr-muted">' + esc(x.subject) + (x.level ? ' · ' + esc(x.level) : '') + '</span>' : '') + '</td><td><b>' + esc(x.certNo) + '</b>' + (x.source === 'Import' ? '<br><span class="tr-muted">Past record</span>' : '') + '</td>' +
            '<td>' + esc(dY(x.issued)) + '</td><td>' + (x.expiry ? esc(dY(x.expiry)) + '<br><span class="tr-muted">' + (x.daysLeft < 0 ? 'expired ' + (-x.daysLeft) + ' days ago' : x.daysLeft + ' days left') + '</span>' : '<span class="tr-muted">No expiry</span>') + '</td><td>' + certPill(x.state) + (x.renewedBy ? '<br><span class="tr-muted">by ' + esc(x.renewedBy) + '</span>' : '') + '</td>' +
            '<td>' + (x.pdf ? '<a href="#" data-act="file" data-id="' + esc(x.pdf) + '">PDF</a>' : '') + '</td></tr>';
        }).join('') + '</table></div>' : '<div class="tr-muted" style="margin-bottom:10px">No certificates yet.</div>') +
        '<h3 style="margin-top:14px">Training and exam history</h3>' + (r.history.length ? '<div class="tr-scroll"><table><tr><th>Batch</th><th>Course</th><th>Dates</th><th>Attendance</th><th>Marks</th><th>Average</th><th>Result</th><th>Certificate</th></tr>' + r.history.map(function (h) {
          var calc = h.calc || {};
          return '<tr><td>' + esc(h.batchNo) + '</td><td>' + esc(h.course) + '</td><td>' + esc(h.dates) + '</td><td>' + (calc.att == null ? '–' : calc.att + '%') + '</td><td class="tr-muted">' + (h.parts || []).map(function (p, i) { return esc(p) + ' ' + (calc.parts && calc.parts[i] != null ? calc.parts[i] : '–'); }).join('<br>') + '</td><td>' + (calc.avg == null ? '–' : calc.avg) + '</td><td>' + resPill(h.result) + '</td>' +
            '<td>' + (h.cert ? esc(h.cert.no) + '<br>' + pill(h.cert.status, h.cert.status === 'Valid' ? 'ok' : 'bad') + (h.cert.pdf ? ' <a href="#" data-act="file" data-id="' + esc(h.cert.pdf) + '">PDF</a>' : '') : '–') + '</td></tr>';
        }).join('') + '</table></div>' : '<div class="tr-muted">No trainings yet.</div>'), true);
    }).catch(function (e) { closeModal(); fail(e); });
  }

  function dY(d) { if (!d) return ''; var x = new Date(String(d).slice(0, 10) + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function certPill(st) { return pill(st, st === 'Valid' ? 'ok' : st === 'Due for renewal' ? 'wait' : st === 'Renewed' ? 'info' : 'bad'); }
  function renewView() {
    var r = D.ren, days = V.rdays || 90;
    var h = '<div class="tr-row" style="margin-bottom:8px"><span class="tr-muted tr-sp">Certificates that expire soon, or have expired and are not renewed yet. Kadambari and Rajashree get this list by email every Monday (change who in Settings on the calendar page).</span>' +
      '<label style="margin:0">Expiring within</label><select id="tr-rdays" style="max-width:130px">' + [30, 60, 90, 180, 365].map(function (d) { return '<option value="' + d + '"' + (d === days ? ' selected' : '') + '>' + d + ' days</option>'; }).join('') + '</select></div>';
    if (!r) return h + load('Loading renewals…');
    if (!r.renewals.length) return h + '<div class="tr-empty">Nothing to follow up in the next ' + days + ' days.</div>';
    return h + '<div class="tr-scroll"><table><tr><th>Candidate no.</th><th>Name</th><th>Course</th><th>Certificate no.</th><th>Expiry</th><th>Status</th><th>Contact</th><th>Last reminder</th><th></th></tr>' + r.renewals.map(function (x) {
      return '<tr><td><a href="#" data-act="cand" data-n="' + esc(x.candidateNo) + '"><b>' + esc(x.candidateNo) + '</b></a></td><td><a href="#" data-act="cand" data-n="' + esc(x.candidateNo) + '">' + esc(x.name) + '</a><br><span class="tr-muted">' + esc(x.employer || '') + '</span></td>' +
        '<td>' + esc(x.course) + '</td><td>' + esc(x.certNo) + '</td><td>' + esc(dY(x.expiry)) + '<br><span class="tr-muted">' + (x.daysLeft < 0 ? 'expired ' + (-x.daysLeft) + ' days ago' : x.daysLeft + ' days left') + '</span></td><td>' + certPill(x.state) + '</td>' +
        '<td>' + (x.email ? '<a href="mailto:' + esc(x.email) + '">' + esc(x.email) + '</a>' : '') + (x.phone ? '<br>' + esc(x.phone) : '') + '</td><td class="tr-muted">' + esc(x.reminded ? dY(x.reminded) : '–') + '</td>' +
        '<td><button class="tr-btn ghost sm" data-act="renewed" data-n="' + esc(x.certNo) + '">Mark renewed</button></td></tr>';
    }).join('') + '</table></div>';
  }
  function importView() {
    var I = D.imp;
    var h = '<p>Load candidates trained before this app, with their certificates and expiry dates, so renewals can be followed up. ' +
      '<a href="#" data-act="imtpl">Download the Excel template</a>, fill the Candidates and Certificates tabs, then pick the file here. ' +
      'The file is checked first; nothing is saved until you press Import.</p>' +
      '<p class="tr-muted">Candidates without a number get one from 0000001 upwards (below the new 0022001+ range). Column names follow ERPNext (Student, Training Certificate), so the same file can be loaded there later.</p>';
    if (!I) return h + '<div class="tr-drop"><button class="tr-btn or" data-act="impick">Pick the filled template (.xlsx)</button></div>';
    if (I.busy) return h + load(I.busy);
    var c = I.check || {};
    h += '<div class="tr-card" style="background:#f8fafb"><div class="tr-row"><b class="tr-sp">' + esc(I.name) + '</b><button class="tr-btn ghost sm" data-act="imclear">Pick another file</button></div>' +
      '<table>' + [['Rows read (example row left out)', I.rows.candidates.filter(notEx).length + ' candidates · ' + I.rows.certificates.filter(notEx).length + ' certificates'], ['New candidates', c.newCandidates], ['Already on record (details updated)', c.updatedCandidates], ['Certificates to add', c.certificates], ['Of these, expired or due for renewal', c.renewalsDue]]
        .map(function (x) { return '<tr><td class="tr-muted">' + x[0] + '</td><td><b>' + esc(x[1] == null ? '–' : x[1]) + '</b></td></tr>'; }).join('') + '</table>';
    if (c.imported) h += '<p>' + pill('Imported', 'ok') + ' Done. Open <a href="#" data-act="ctab" data-t="renew">Certificates and renewals</a> to see what to follow up.</p>';
    else if (c.errorCount) h += '<p>' + pill(c.errorCount + ' problem' + (c.errorCount > 1 ? 's' : '') + ' to fix', 'bad') + ' Fix these in the file and pick it again. Nothing was saved.</p><ul>' + c.errors.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>' + (c.errorCount > c.errors.length ? '<p class="tr-muted">… and ' + (c.errorCount - c.errors.length) + ' more.</p>' : '');
    else h += '<div class="tr-row" style="margin-top:8px"><span class="tr-muted tr-sp">Everything checks out.</span><button class="tr-btn or" data-act="imgo">Import ' + (c.newCandidates + c.updatedCandidates) + ' candidates and ' + c.certificates + ' certificates</button></div>';
    return h + '</div>';
  }
  // ---------- Excel template for past records (built in the browser, so the Course list is always current) ----------
  var IMP_CAND = [['Candidate No', 0, 'custom_candidate_no', 'Data (7 digits, unique)'], ['First Name', 1, 'first_name', 'Data'], ['Middle Name', 0, 'middle_name', 'Data'], ['Last Name', 1, 'last_name', 'Data'],
    ['Gender', 0, 'gender', 'Link: Gender'], ['Date of Birth', 0, 'date_of_birth', 'Date'], ['Email', 0, 'student_email_id', 'Data (Email)'], ['Mobile', 0, 'student_mobile_number', 'Data (Phone)'],
    ['Employer', 0, 'custom_employer', 'Link: Customer'], ['Designation', 0, 'custom_designation', 'Data'], ['City', 0, 'city', 'Data'], ['State', 0, 'state', 'Data'], ['Country', 0, 'country', 'Link: Country'],
    ['ID Type', 0, 'custom_id_type', 'Select'], ['ID Number', 0, 'custom_id_number', 'Data'], ['Notes', 0, 'custom_notes', 'Small Text']];
  var IMP_CERT = [['Certificate No', 1, 'name / certificate_no', 'Data (unique)'], ['Candidate No', 0, 'candidate', 'Link: Student'], ['Candidate Email', 0, 'candidate_email', 'Data (match only)'],
    ['Course Code', 1, 'course', 'Link: Course'], ['Subject / Method', 0, 'subject', 'Data'], ['Level', 0, 'level', 'Select'], ['Batch No', 0, 'batch_no', 'Data'],
    ['Training Start Date', 0, 'start_date', 'Date'], ['Training End Date', 0, 'end_date', 'Date'], ['Exam Date', 0, 'exam_date', 'Date'], ['Result', 1, 'result', 'Select'], ['Average Marks %', 0, 'average_marks', 'Percent'],
    ['Issue Date', 1, 'issue_date', 'Date'], ['Expiry Date', 0, 'expiry_date', 'Date'], ['Status', 1, 'status', 'Select'], ['Renewed By Certificate No', 0, 'renewed_by', 'Link: Training Certificate'],
    ['Remarks', 0, 'remarks', 'Small Text']];
  function templateXlsx(courses) {
    var N = 1000, last = N + 2, xe = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    var col = function (i) { var s = ''; i++; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - m - 1) / 26; } return s; };
    var serial = function (y, m, d) { return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5); };
    var cell = function (ref, v, s) {
      if (v == null || v === '') return s ? '<c r="' + ref + '" s="' + s + '"/>' : '';
      if (typeof v === 'object' && v.f) return '<c r="' + ref + '"' + (s ? ' s="' + s + '"' : '') + '><f>' + xe(v.f) + '</f></c>';
      if (typeof v === 'number') return '<c r="' + ref + '"' + (s ? ' s="' + s + '"' : '') + '><v>' + v + '</v></c>';
      return '<c r="' + ref + '" t="inlineStr"' + (s ? ' s="' + s + '"' : '') + '><is><t xml:space="preserve">' + xe(v) + '</t></is></c>';
    };
    var sheet = function (rows, o) {   // rows: [[value or {v,s} ...]] ; o: widths, freeze, dv
      o = o || {};
      var x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">' +
        (o.freeze ? '<pane xSplit="1" ySplit="1" topLeftCell="B2" activePane="bottomRight" state="frozen"/>' : '') + '</sheetView></sheetViews>';
      if (o.widths) x += '<cols>' + o.widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>';
      x += '<sheetData>' + rows.map(function (r, i) {
        return '<row r="' + (i + 1) + '"' + (o.h1 && i === 0 ? ' ht="32" customHeight="1"' : '') + '>' + r.map(function (c, j) { var cc = c && typeof c === 'object' && !c.f ? c : { v: c }; return cell(col(j) + (i + 1), cc.v, cc.s); }).join('') + '</row>';
      }).join('') + '</sheetData>';
      if (o.dv && o.dv.length) x += '<dataValidations count="' + o.dv.length + '">' + o.dv.map(function (d) {
        return d.date ? '<dataValidation type="date" operator="greaterThan" allowBlank="1" showErrorMessage="1" error="Please type a date, e.g. 2021-03-15" sqref="' + d.r + '"><formula1>' + d.date + '</formula1></dataValidation>' :
          '<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="' + d.r + '"><formula1>' + xe(d.list) + '</formula1></dataValidation>';
      }).join('') + '</dataValidations>';
      return x + '</worksheet>';
    };
    var H = function (cols, checks) { return cols.map(function (c) { return { v: c[0], s: c[1] ? 1 : 2 }; }).concat(checks.map(function (c) { return { v: c[0], s: 5 }; })); };
    var exRow = function (vals, checks, r) { return vals.map(function (v) { return { v: v && v.d ? serial(v.d[0], v.d[1], v.d[2]) : v && v.p != null ? v.p : v, s: v && v.d ? 4 : v && v.p != null ? 9 : 3 }; }).concat(checks.map(function (c) { return { v: { f: c[1].replace(/\{r\}/g, r) }, s: 3 }; })); };
    var fill = function (rows, ncols, checks) { for (var r = 3; r <= last; r++) { var row = []; for (var j = 0; j < ncols; j++) row.push(''); checks.forEach(function (c) { row.push({ v: { f: c[1].replace(/\{r\}/g, r) }, s: 10 }); }); rows.push(row); } return rows; };
    var cs = courses.filter(function (c) { return c.active !== 'No'; }), nC = cs.length + 1;
    var cChecks = [['Duplicate check', 'IF(G{r}="","",IF(COUNTIF($G$3:$G$' + last + ',G{r})>1,"Email repeated",""))']];
    var xChecks = [['Course Name (check)', 'IF(D{r}="","",IFERROR(INDEX(Courses!$B$2:$B$' + nC + ',MATCH(D{r},Courses!$A$2:$A$' + nC + ',0)),"Unknown course code"))'],
      ['Person found? (check)', 'IF(AND(B{r}="",C{r}=""),"",IF(OR(AND(B{r}<>"",COUNTIF(Candidates!$A$3:$A$' + last + ',B{r})>0),AND(C{r}<>"",COUNTIF(Candidates!$G$3:$G$' + last + ',C{r})>0)),"Yes","NOT FOUND"))'],
      ['Duplicate check', 'IF(A{r}="","",IF(COUNTIF($A$3:$A$' + last + ',A{r})>1,"Certificate No repeated",""))']];
    var candRows = fill([H(IMP_CAND, cChecks), exRow(['EXAMPLE', 'Rahul', 'S', 'Patil', 'Male', { d: [1990, 5, 14] }, 'rahul.patil@example.com', '9800000000', 'ABC Engineering Pvt Ltd', 'NDT Technician', 'Pune', 'Maharashtra', 'India', 'Aadhaar', 'XXXX-XXXX-1234', 'Example row, ignored by the upload'], cChecks, 2)], IMP_CAND.length, cChecks);
    var certRows = fill([H(IMP_CERT, xChecks), exRow(['EXAMPLE/UT/0457', '', 'rahul.patil@example.com', 'ISO9712', 'Ultrasonic Testing', 'Level II', 'UT-2021-03', { d: [2021, 3, 1] }, { d: [2021, 3, 12] }, { d: [2021, 3, 13] }, 'Pass', { p: 0.84 }, { d: [2021, 3, 20] }, '', 'Valid', '', 'Example row, ignored by the upload'], xChecks, 2)], IMP_CERT.length, xChecks);
    var wid = function (cols, checks) { return cols.map(function (c) { return Math.max(14, c[0].length + 4); }).concat(checks.map(function (c) { return Math.max(18, c[0].length + 4); })); };
    var R = function (r) { return r + '3:' + r + last; };
    var readme = [['QInsight Training – past candidates and certificates (bulk upload template)', 6], ['Made by the Training tab on ' + todayIso() + '. Course list = the live Course Master.', 3], ['', 0], ['How to fill', 7],
      ['1. Candidates tab: one row per person. Certificates tab: one row per certificate issued to that person.', 8],
      ['2. Orange headers are required, navy headers are optional. Grey columns are checks only (formulas); they are not uploaded.', 8],
      ['3. Row 2 on each data tab is an EXAMPLE and is ignored by the upload. Start your data on row 3.', 8],
      ['4. Dates: type them as dates (e.g. 2021-03-15 or 15/03/2021). Use the dropdowns where they appear.', 8],
      ['5. Candidate No: leave blank if the person never had one; the upload gives a 7-digit number (0000001 upwards). If you fill it, use up to 7 digits.', 8],
      ['6. Certificate No: copy the number exactly as printed on the old certificate. Old formats are fine; it must be unique.', 8],
      ['7. Expiry Date: leave blank to work it out from the course validity (Course Management). Courses with no validity never expire.', 8],
      ['8. To link a certificate to a person without a Candidate No, put the same Email in both tabs.', 8],
      ['9. Do not rename, reorder or delete columns. Up to 1,000 rows per tab: use more files for more.', 8], ['', 0], ['ERPNext compatibility', 7],
      ['Column headers match the field labels on the Field map tab, so the same file can later go through ERPNext Data Import (Candidates → Student, Certificates → Training Certificate custom DocType, Courses → Course).', 8]]
      .map(function (x) { return [{ v: x[0], s: x[1] }]; });
    var fm = [[{ v: 'Tab', s: 2 }, { v: 'Column (label)', s: 2 }, { v: 'ERPNext DocType', s: 2 }, { v: 'ERPNext fieldname', s: 2 }, { v: 'Field type', s: 2 }, { v: 'Required', s: 2 }]];
    IMP_CAND.forEach(function (c) { fm.push(['Candidates', c[0], 'Student', c[2], c[3], c[1] ? 'Yes' : '']); });
    IMP_CERT.forEach(function (c) { fm.push(['Certificates', c[0], 'Training Certificate (custom)', c[2], c[3], c[1] ? 'Yes' : '']); });
    fm.push(['Courses', 'Course Code', 'Course', 'course_name / custom_course_code', 'Data', 'Yes'], ['Courses', 'Validity (years)', 'Course', 'custom_validity_years', 'Int', '']);
    var crs = [[{ v: 'Course Code', s: 2 }, { v: 'Course Name', s: 2 }, { v: 'Validity (years)', s: 2 }]].concat(cs.map(function (c) { return [c.code, c.title, c.validityYears === '' || c.validityYears == null ? '' : Number(c.validityYears)]; }));
    var sheets = [['Read me', sheet(readme, { widths: [130] })],
      ['Candidates', sheet(candRows, { widths: wid(IMP_CAND, cChecks), freeze: 1, h1: 1, dv: [{ r: R('E'), list: '"Male,Female,Other"' }, { r: R('N'), list: '"Aadhaar,PAN,Passport,Driving Licence,Other"' }, { r: R('F'), date: 'DATE(1940,1,1)' }] })],
      ['Certificates', sheet(certRows, { widths: wid(IMP_CERT, xChecks), freeze: 1, h1: 1, dv: [{ r: R('D'), list: 'Courses!$A$2:$A$' + nC }, { r: R('F'), list: '"Level I,Level II,Level III,Not applicable"' }, { r: R('K'), list: '"Pass,Attended,Fail"' },
        { r: R('O'), list: '"Valid,Expired,Revoked,Renewed"' }, { r: R('H') + ' ' + R('I') + ' ' + R('J') + ' ' + R('M') + ' ' + R('N'), date: 'DATE(1980,1,1)' }] })],
      ['Courses', sheet(crs, { widths: [14, 70, 16] })], ['Field map', sheet(fm, { widths: [14, 26, 30, 30, 26, 10] })]];
    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/></numFmts>' +
      '<fonts count="6"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><i/><sz val="11"/><color rgb="FF5A6A7A"/><name val="Calibri"/></font>' +
      '<font><b/><sz val="14"/><color rgb="FF0E2841"/><name val="Calibri"/></font><font><b/><sz val="12"/><color rgb="FF0E2841"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF0E2841"/><name val="Calibri"/></font></fonts>' +
      '<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' + ['FFE97132', 'FF0E2841', 'FFEEF2F6', 'FFD9DEE5'].map(function (c) { return '<fill><patternFill patternType="solid"><fgColor rgb="' + c + '"/><bgColor indexed="64"/></patternFill></fill>'; }).join('') + '</fills>' +
      '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="11">' +
      [[0, 0, 0], [0, 1, 2, 1], [0, 1, 3, 1], [0, 2, 4], [164, 2, 4], [0, 5, 5, 1], [0, 3, 0], [0, 4, 0], [0, 0, 0, 1], [9, 2, 4], [0, 2, 0]].map(function (a) {
        return '<xf numFmtId="' + a[0] + '" fontId="' + a[1] + '" fillId="' + a[2] + '" borderId="0" xfId="0"' + (a[0] ? ' applyNumberFormat="1"' : '') + (a[1] ? ' applyFont="1"' : '') + (a[2] ? ' applyFill="1"' : '') + (a[3] ? ' applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>' : '/>');
      }).join('') + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    var files = [['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
        sheets.map(function (s, i) { return '<sheet name="' + s[0] + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
        '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', styles]].concat(sheets.map(function (s, i) { return ['xl/worksheets/sheet' + (i + 1) + '.xml', s[1]]; }));
    return zipStore(files);
  }
  function zipStore(files) {   // plain (stored) zip: enough for an .xlsx
    var enc = new TextEncoder(), T = zipStore.t;
    if (!T) { T = zipStore.t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } }
    var crc = function (u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
    var parts = [], cen = [], off = 0;
    var le = function (n, b) { var a = []; for (var i = 0; i < b; i++) a.push((n >>> (8 * i)) & 255); return a; };
    files.forEach(function (f) {
      var name = enc.encode(f[0]), data = enc.encode(f[1]), c = crc(data);
      var head = [].concat(le(0x04034b50, 4), le(20, 2), le(0x0800, 2), le(0, 2), le(0, 2), le(0x21, 2), le(c, 4), le(data.length, 4), le(data.length, 4), le(name.length, 2), le(0, 2));
      parts.push(new Uint8Array(head), name, data);
      cen.push(new Uint8Array([].concat(le(0x02014b50, 4), le(20, 2), le(20, 2), le(0x0800, 2), le(0, 2), le(0, 2), le(0x21, 2), le(c, 4), le(data.length, 4), le(data.length, 4), le(name.length, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(off, 4))), name);
      off += head.length + name.length + data.length;
    });
    var cl = cen.reduce(function (s, u) { return s + u.length; }, 0);
    return new Blob(parts.concat(cen, [new Uint8Array([].concat(le(0x06054b50, 4), le(0, 2), le(0, 2), le(files.length, 2), le(files.length, 2), le(cl, 4), le(off, 4), le(0, 2)))]),
      { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function downloadTemplate() {
    var go2 = function () {
      var blob = templateXlsx(D.courses.courses), url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'Past-candidates-certificates-upload-template.xlsx'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
    };
    if (D.courses) return go2();
    toast('Preparing the template…'); loadCourses(go2);
  }
  function notEx(r) { return !/^EXAMPLE/i.test(String(r['Candidate No'] || r['First Name'] || r['Certificate No'] || '')); }
  function importPick() {
    pick('.xlsx', function (file) {
      D.imp = { name: file.name, busy: 'Reading ' + file.name + '…' }; render();
      readXlsx(file).then(function (wb) {
        var get = function (name) { var k = Object.keys(wb).filter(function (n) { return n.toLowerCase() === name.toLowerCase(); })[0]; return k ? toObjects(wb[k]) : []; };
        D.imp.rows = { candidates: get('Candidates'), certificates: get('Certificates') };
        if (!D.imp.rows.candidates.length && !D.imp.rows.certificates.length) throw new Error('No rows found. Please use the template (tabs “Candidates” and “Certificates”).');
        return importRun(true);
      }).catch(function (e) { D.imp = null; render(); fail(e); });
    });
  }
  function importRun(dry) {
    var I = D.imp; I.busy = dry ? 'Checking ' + (I.rows.candidates.length + I.rows.certificates.length) + ' rows…' : 'Importing… please keep this page open.'; render();
    return api('trImport', { candidates: I.rows.candidates, certificates: I.rows.certificates, dryRun: dry, fileName: I.name }).then(function (r) {
      I.busy = null; I.check = r; render(); if (r.imported) toast('Imported');
    }).catch(function (e) { I.busy = null; render(); fail(e); });
  }
  // .xlsx reader (no library): unzip with the browser's DecompressionStream, then read the sheet XML.
  function readXlsx(file) {
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('This browser cannot read Excel files. Please use Chrome or Edge.'));
    return file.arrayBuffer().then(function (buf) {
      var u8 = new Uint8Array(buf), dv = new DataView(buf), e = -1, td = new TextDecoder();
      for (var i = u8.length - 22; i >= 0 && i > u8.length - 70000; i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
      if (e < 0) throw new Error('This is not an .xlsx file.');
      var n = dv.getUint16(e + 10, true), off = dv.getUint32(e + 16, true), Z = {};
      for (var k = 0; k < n; k++) {
        var meth = dv.getUint16(off + 10, true), csz = dv.getUint32(off + 20, true), nl = dv.getUint16(off + 28, true), el = dv.getUint16(off + 30, true), cl = dv.getUint16(off + 32, true), lo = dv.getUint32(off + 42, true);
        var name = td.decode(u8.subarray(off + 46, off + 46 + nl)), ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
        Z[name] = { m: meth, d: u8.subarray(ds, ds + csz) }; off += 46 + nl + el + cl;
      }
      var txt = function (name) {
        var z = Z[name]; if (!z) return Promise.resolve('');
        if (z.m === 0) return Promise.resolve(td.decode(z.d));
        return new Response(new Blob([z.d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function (b) { return td.decode(b); });
      };
      var X = function (s) { return new DOMParser().parseFromString(s, 'application/xml'); }, T = function (el, tag) { return Array.prototype.slice.call(el.getElementsByTagNameNS('*', tag)); };
      return Promise.all([txt('xl/workbook.xml'), txt('xl/_rels/workbook.xml.rels'), txt('xl/sharedStrings.xml')]).then(function (a) {
        var rel = {}; T(X(a[1]), 'Relationship').forEach(function (r) { rel[r.getAttribute('Id')] = r.getAttribute('Target'); });
        var ss = a[2] ? T(X(a[2]), 'si').map(function (si) { return T(si, 't').map(function (t) { return t.textContent; }).join(''); }) : [];
        var sheets = T(X(a[0]), 'sheet').map(function (sh) {
          var rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'), tg = String(rel[rid] || '').replace(/^\/?xl\//, '').replace(/^\//, '');
          return { name: sh.getAttribute('name'), path: 'xl/' + tg };
        });
        var out = {};
        return Promise.all(sheets.map(function (sh) {
          return txt(sh.path).then(function (x) {
            var rows = [];
            T(X(x), 'row').forEach(function (r) {
              var ri = +r.getAttribute('r') - 1, row = rows[ri] = [];
              T(r, 'c').forEach(function (c) {
                var ref = c.getAttribute('r') || '', col = 0; ref.replace(/^[A-Z]+/, function (L) { for (var i = 0; i < L.length; i++) col = col * 26 + L.charCodeAt(i) - 64; return ''; });
                var t = c.getAttribute('t'), v = T(c, 'v')[0], val = v ? v.textContent : '';
                if (t === 's') val = ss[+val] || ''; else if (t === 'inlineStr') val = T(c, 't').map(function (z) { return z.textContent; }).join(''); else if (t === 'b') val = val === '1'; else if (t !== 'str' && t !== 'e' && val !== '') val = Number(val);
                row[col - 1] = val;
              });
            });
            out[sh.name] = rows;
          });
        })).then(function () { return out; });
      });
    });
  }
  function toObjects(rows) {
    var head = (rows[0] || []).map(function (h) { return String(h == null ? '' : h).trim(); }), out = [];
    for (var i = 1; i < rows.length; i++) {
      var r = rows[i]; if (!r) continue;
      var o = { _row: i + 1 }, any = false;
      head.forEach(function (h, j) { if (!h || /\(check\)$|^Duplicate check$/.test(h)) return; var v = r[j]; if (v !== '' && v != null) { o[h] = v; any = true; } });
      if (any) out.push(o);
    }
    return out;
  }

  // ---------- batch management ----------
  function loadBatches() {
    api('trBatches', { all: true }).then(function (r) { D.batches = r.batches; if (V.view === 'home') render(); }).catch(fail);
    if (!D.fac) api('trFaculty').then(function (r) { D.fac = r.faculty; }).catch(function () {});
  }
  function loadBatch() {
    api('trBatch', { batchNo: V.b }).then(function (r) { D.batch = r.batch; D.busy = r.busy; V.marks = {}; if (V.view === 'batch') render(); }).catch(fail);
    if (!D.fac) api('trFaculty').then(function (r) { D.fac = r.faculty; }).catch(function () {});
    if (!D.courses) loadCourses();
  }
  function vBatch() {
    var b = D.batch; if (!b || b.batchNo !== V.b) return load('Loading batch…');
    var si = STAGES.indexOf(b.stage), tab = V.tab || 'cands';
    var steps = ['Plan', 'Enrol', 'Train', 'Results', 'Certify & invoice'], cur = Math.min(si, 4);
    var h = '<div class="tr-card"><div class="tr-row"><div class="tr-sp"><div class="tr-muted"><a href="#" data-act="go" data-v="home">Calendar</a> › Batch ' + esc(b.batchNo) + '</div>' +
      '<h2 style="margin:2px 0">' + esc(b.course.title || b.course) + (b.subject ? ' · ' + esc(b.subject) : '') + '</h2>' +
      '<div><b>' + esc(b.companyName || coName(b.company)) + '</b> · ' + esc(b.dates) + ' · ' + esc(b.mode) + ' · ' + esc(b.venue) + ' · ' + esc(b.client || 'Open batch') + (b.oaRef ? ' · OA ' + esc(b.oaRef) : '') + '</div></div>' + stagePill(b.stage) + '</div>' +
      '<div class="tr-steps">' + steps.map(function (s, i) { return '<div class="' + (i < cur || b.stage === 'Closed' ? 'done' : i === cur ? 'cur' : '') + '">' + (i < cur || b.stage === 'Closed' ? '✓ ' : '') + (i + 1) + ' ' + s + '</div>'; }).join('') + '</div>' +
      '<div class="tr-row" style="margin-top:8px"><button class="tr-btn ghost sm" data-act="editbatch">Edit / reschedule</button><button class="tr-btn ghost sm" data-act="announce" data-b="' + esc(b.batchNo) + '">Announcement</button>' +
      '<span class="tr-sp"></span>' + (b.resultsFinal ? pill('Results final', 'ok') + ' <button class="tr-btn ghost sm" data-act="final" data-undo="1">Reopen results</button>' : '<button class="tr-btn sm" data-act="final">Finalise results</button>') +
      (b.invoiceRaised ? pill('Invoice raised ' + pretty(b.invoiceRaised), 'ok') + ' <button class="tr-btn ghost sm" data-act="invoice" data-again="1">Raise again</button>' : '<button class="tr-btn sm or" data-act="invoice">Raise invoice</button>') +
      (b.feedbackSent ? pill('Feedback sent', 'ok') : '') + '</div></div>';
    h += '<div class="tr-sub">' + [['cands', 'Candidates (' + b.enrolled + (b.pending ? ' + ' + b.pending + ' pending' : '') + ')'], ['marks', 'Attendance & results'], ['certs', 'Certificates (' + b.certs + ')'], ['links', 'Links & faculty']].map(function (t) {
      return '<button data-act="btab" data-t="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (tab === 'cands') h += '<div class="tr-card">' + candRows(b.enrolments) + '<h3 style="margin-top:14px">Add a candidate</h3><p class="tr-muted">They get a personal link to confirm their details and upload documents. Existing candidates keep their number (matched by email, or mobile + name).</p>' +
      '<div class="tr-f"><div><label>Full name</label><input type="text" id="ad-name"></div><div><label>Email</label><input type="email" id="ad-email"></div><div><label>Mobile</label><input type="tel" id="ad-phone"></div><div><label>Company</label><input type="text" id="ad-emp" value="' + esc(b.kind === 'B2B' ? b.client : '') + '"></div></div>' +
      '<div class="tr-row" style="margin-top:8px"><label class="tr-chk"><input type="checkbox" id="ad-send" checked> Email the personal enrolment link</label><span class="tr-sp"></span><button class="tr-btn" data-act="addcand">Add candidate</button></div></div>';
    if (tab === 'marks') h += marksView(b);
    if (tab === 'certs') h += certsView(b);
    if (tab === 'links') h += linksView(b);
    return h;
  }
  function linksView(b) {
    var h = '<div class="tr-card"><h3>Enrolment links</h3>' +
      (b.kind === 'B2B' ? '<p><b>Company link</b> for ' + esc(b.client || 'the company') + ' (candidates enrol without signing in):</p><div class="tr-link">' + esc(b.companyLink) + '</div><button class="tr-btn ghost sm" data-act="copy" data-t="' + esc(b.companyLink) + '">Copy link</button>' :
        '<p><b>Open link</b> to share anywhere. Each sign-up waits for your approval:</p><div class="tr-link">' + esc(b.openLink) + '</div><button class="tr-btn ghost sm" data-act="copy" data-t="' + esc(b.openLink) + '">Copy link</button>') +
      '<p class="tr-muted">Individuals can also get a personal link: add them in the Candidates tab.</p></div>';
    h += '<div class="tr-card"><h3>Trainer links</h3><p class="tr-muted">One link per trainer for this batch: attendance, evaluation sheets and comments, on a phone, no sign-in. It works the same for in-house trainers and is not part of their task list.</p>' +
      (b.trainerLinks.length ? '<table><tr><th>Trainer</th><th>Works until</th><th>Last opened</th><th></th></tr>' + b.trainerLinks.map(function (l) {
        return '<tr><td><b>' + esc(l.name) + '</b><br><span class="tr-muted">' + esc(l.email) + '</span></td><td><input type="date" value="' + esc(String(l.expires).slice(0, 10)) + '" data-act2="expires" data-e="' + esc(l.email) + '" style="max-width:160px"></td><td class="tr-muted">' + esc(l.lastUsed || 'Not yet') + '</td>' +
          '<td style="white-space:nowrap"><button class="tr-btn ghost sm" data-act="copy" data-t="' + esc(l.link) + '">Copy</button> <button class="tr-btn ghost sm" data-act="tlresend" data-e="' + esc(l.email) + '">Email again</button></td></tr>';
      }).join('') + '</table>' : '<div class="tr-muted">Links are created when faculty are assigned (Edit / reschedule).</div>') + '</div>';
    h += '<div class="tr-card"><h3>Faculty by day</h3>' + ((b.faculty || []).length ? '<table><tr><th>Faculty</th><th>Kind</th><th>Days</th></tr>' + b.faculty.map(function (f) {
      return '<tr><td>' + esc(f.name) + '</td><td>' + pill(f.kind, f.kind === 'In-house' ? 'info' : 'wait') + '</td><td>' + (f.days || []).map(function (d) { return pretty(d); }).join(', ') + '</td></tr>';
    }).join('') + '</table>' : '<div class="tr-muted">No faculty yet.</div>') + '</div>';
    return h;
  }
  function batchForm(b) {
    var cs = (D.courses && D.courses.courses || []).filter(function (c) { return c.active !== 'No'; });
    if (!cs.length) { loadCourses(function () { batchForm(b); }); return toast('Loading courses…'); }
    b = b || { kind: 'B2B', mode: 'Classroom', faculty: [] };
    V.fac = JSON.parse(JSON.stringify(b.faculty || []));
    modal('<div class="tr-row"><h2 class="tr-sp">' + (b.batchNo ? 'Edit batch ' + esc(b.batchNo) : 'New batch') + '</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div>' +
      '<div class="tr-f"><div class="full"><label>Course (from the Course Master)</label><select id="bf-course">' + (b.courseCode ? '' : '<option value="">Pick a course</option>') + cs.map(function (c) { return '<option value="' + esc(c.code) + '"' + (c.code === b.courseCode ? ' selected' : '') + '>' + esc(c.code + ' · ' + c.title) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>Batch type</label><select id="bf-kind"><option value="B2B"' + (b.kind !== 'Open' ? ' selected' : '') + '>Company (B2B, one invoice)</option><option value="Open"' + (b.kind === 'Open' ? ' selected' : '') + '>Open batch (individuals)</option></select></div>' +
      '<div><label>Client company</label><input type="text" id="bf-client" value="' + esc(b.client || '') + '"></div>' +
      '<div><label>OA number (optional)</label><input type="text" id="bf-oa" value="' + esc(b.oaRef || '') + '" placeholder="3-26/T/00118"></div>' +
      '<div><label>Company running this batch</label><select id="bf-co">' + COS.map(function (c) { return '<option value="' + c[0] + '"' + ((b.company || 'QC') === c[0] ? ' selected' : '') + '>' + c[1] + ' (' + c[2] + ')</option>'; }).join('') + '</select>' +
      '<div class="tr-muted" style="font-size:12px">Its digit starts the batch number' + (b.batchNo ? '' : ', e.g. ' + COS[0][2] + '-26-27/001') + '. An OA number picks its company.</div></div>' +
      '<div><label>Subject (optional, printed where the design has a subject line)</label><input type="text" id="bf-subject" value="' + esc(b.subject || '') + '" placeholder="e.g. Visual Testing (VT)"></div>' +
      '<div><label>Mode</label><select id="bf-mode">' + ['Classroom', 'On premise', 'Online', 'Hybrid'].map(function (m) { return '<option' + (m === b.mode ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></div>' +
      '<div><label>Venue (for on premise: the customer address)</label><input type="text" id="bf-venue" value="' + esc(b.venue || '') + '"></div>' +
      '<div><label>Start</label><input type="date" id="bf-start" value="' + esc(b.start || '') + '"></div><div><label>End</label><input type="date" id="bf-end" value="' + esc(b.end || '') + '"></div>' +
      '<div><label>Hours (blank = course default)</label><input type="number" id="bf-hours" value="' + esc(b.hours || '') + '"></div><div><label>Seats</label><input type="number" id="bf-seats" value="' + esc(b.seats || '') + '"></div>' +
      '<div><label>Fee per candidate (₹, blank = course fee)</label><input type="number" id="bf-fee" value="' + esc(b.fee || '') + '"></div><div><label>Client contact (name, email, phone)</label><input type="text" id="bf-contact" value="' + esc(b.contact || '') + '"></div>' +
      '<div class="full"><label>Notes</label><textarea id="bf-notes">' + esc(b.notes || '') + '</textarea></div></div>' +
      '<div class="tr-card" style="margin-top:12px"><div class="tr-row"><h3 class="tr-sp" style="margin:0">Faculty by day</h3><select id="bf-addfac" style="max-width:320px"><option value="">+ Add faculty…</option>' + (D.fac || []).map(function (f) { return '<option value="' + esc(f.email) + '">' + esc(f.name + ' · ' + f.kind + (f.courses ? ' · ' + f.courses : '')) + '</option>'; }).join('') + '</select></div>' +
      '<p class="tr-muted">Tick the days each person teaches. Split a course between two or more faculty by giving them different days. Days already booked in another batch, or on leave, are flagged. Everyone is emailed when you save.</p><div id="bf-fac" class="tr-scroll"></div></div>' +
      (b.batchNo ? '<label class="tr-chk"><input type="checkbox" id="bf-cancel"' + (b.status === 'Cancelled' ? ' checked' : '') + '> Cancel this batch</label>' : '') +
      '<div class="tr-row"><label class="tr-chk"><input type="checkbox" id="bf-notify" checked> Email faculty and me about this change</label><span class="tr-sp"></span><button class="tr-btn" data-act="batchsave" data-b="' + esc(b.batchNo || '') + '">' + (b.batchNo ? 'Save changes' : 'Create batch') + '</button></div>', true);
    V.formBatch = b.batchNo || '';
    drawFac();
  }
  function bfDays() { var s = val('bf-start'), e = val('bf-end') || s, out = []; if (!s) return out; for (var d = s; d <= e && out.length < 60; d = Q.addDays(d, 1)) out.push(d); return out; }
  function drawFac() {
    var el = $('bf-fac'); if (!el) return;
    var days = bfDays(), busy = D.formBusy || {};
    if (!V.fac.length) { el.innerHTML = '<div class="tr-muted">No faculty yet.</div>'; return; }
    if (!days.length) { el.innerHTML = '<div class="tr-muted">Pick the dates first.</div>'; return; }
    el.innerHTML = '<table class="tr-fac"><tr><th>Faculty</th>' + days.map(function (d) { return '<th>' + esc(pretty(d).replace(/,.*$/, '')) + '<br>' + d.slice(8) + '</th>'; }).join('') + '<th></th></tr>' + V.fac.map(function (f, i) {
      return '<tr><td><b>' + esc(f.name) + '</b><br><span class="tr-muted">' + esc(f.kind || '') + '</span></td>' + days.map(function (d) {
        var bz = (busy[f.email] || {})[d];
        return '<td><input type="checkbox" data-fd="' + i + '" value="' + d + '"' + ((f.days || []).indexOf(d) >= 0 ? ' checked' : '') + '>' + (bz ? '<span class="tr-busy">' + esc(bz) + '</span>' : '') + '</td>';
      }).join('') + '<td><button class="tr-btn ghost sm" data-act="facdel" data-i="' + i + '">×</button></td></tr>';
    }).join('') + '</table>';
  }
  function refreshBusy() {
    var days = bfDays(); if (!days.length) return drawFac();
    api('trBusy', { from: days[0], to: days[days.length - 1], batchNo: V.formBatch }).then(function (r) { D.formBusy = r.busy; drawFac(); }).catch(function () { drawFac(); });
  }
  function saveBatch(no) {
    var a = { batchNo: no || '', courseCode: val('bf-course'), kind: val('bf-kind'), client: val('bf-client'), oaRef: val('bf-oa'), company: val('bf-co'), subject: val('bf-subject'), mode: val('bf-mode'), venue: val('bf-venue'),
      start: val('bf-start'), end: val('bf-end'), hours: val('bf-hours'), seats: val('bf-seats'), fee: val('bf-fee'), contact: val('bf-contact'), notes: val('bf-notes'), faculty: V.fac, notify: val('bf-notify') };
    if ($('bf-cancel')) a.status = val('bf-cancel') ? 'Cancelled' : 'Planned';
    if (!a.courseCode) return toast('Please pick a course.');
    if (!a.start) return toast('Please pick the start date.');
    toast(no ? 'Saving…' : 'Creating the batch…');
    api('trBatchSave', a).then(function (r) { closeModal(); toast(no ? 'Batch saved' : 'Batch ' + r.batch.batchNo + ' created'); D.batch = r.batch; go('batch', { b: r.batch.batchNo, tab: no ? V.tab : 'links' }); }).catch(fail);
  }
  function marksView(b) {
    var ev = (b.course.eval && b.course.eval.parts) || [], days = b.days || [], ens = b.enrolments.filter(function (e) { return e.status === 'Enrolled'; });
    if (!ens.length) return '<div class="tr-card tr-empty">No enrolled candidates yet.</div>';
    var M = V.marks;
    var h = '<div class="tr-card"><div class="tr-row"><h3 class="tr-sp" style="margin:0">Attendance and results</h3><span class="tr-muted">Pass rule: ' + (ev.length ? ev.map(function (p) { return esc(p.label) + (p.min !== '' && p.min != null ? ' ≥ ' + p.min : ''); }).join(', ') + (b.course.avgMin ? ', average ≥ ' + b.course.avgMin : '') : 'attendance only') + ' · attendance ≥ ' + esc(b.course.minAttendance || 0) + '%</span></div>' +
      '<p class="tr-muted">Trainers fill this from their link. You can change any value here; changes are saved as normal entries.</p><div class="tr-scroll"><table><tr><th>Candidate</th>' + days.map(function (d) { return '<th>' + esc(pretty(d).replace(/,.*$/, '')) + ' ' + d.slice(8) + '</th>'; }).join('') + '<th>Att.</th>' +
      ev.map(function (p) { return '<th>' + esc(p.label) + ((p.checkpoints || []).length ? ' %' : ' /' + (p.max || 100)) + '</th>'; }).join('') + (ev.length ? '<th>Avg</th>' : '') + '<th>Result</th></tr>';
    ens.forEach(function (e) {
      var m = M[e.id] || {}, att = Object.assign({}, e.attendance, m.attendance || {}), mk = Object.assign({}, e.marks, m.marks || {}), calc = e.calc || {};
      h += '<tr><td><b>' + esc(e.name) + '</b><br><span class="tr-muted">' + esc(e.candidateNo) + '</span></td>' + days.map(function (d) {
        var v = att[d] || ''; return '<td class="tr-att"><button class="' + v + '" data-act="att" data-id="' + esc(e.id) + '" data-d="' + d + '">' + (v || '·') + '</button></td>';
      }).join('') + '<td>' + (calc.att == null ? '–' : calc.att + '%') + '</td>' + ev.map(function (p, i) {
        if ((p.checkpoints || []).length) return '<td><button class="tr-btn ghost sm" data-act="cps" data-id="' + esc(e.id) + '" data-i="' + i + '">' + (calc.parts && calc.parts[i] != null ? calc.parts[i] + '%' : 'Fill') + '</button></td>';
        return '<td><input type="number" class="num" data-mk="' + esc(e.id) + '" data-k="p' + i + '" value="' + esc(mk['p' + i] == null ? '' : mk['p' + i]) + '"></td>';
      }).join('') + (ev.length ? '<td>' + (calc.avg == null ? '–' : calc.avg) + '</td>' : '') + '<td>' + resPill(calc.result) + (calc.mandatoryZero ? '<br><span class="tr-muted">0 on a mandatory checkpoint</span>' : '') + '</td></tr>';
    });
    h += '</table></div><div class="tr-row" style="margin-top:10px"><span class="tr-muted">Tap a day to cycle P (present), H (half day), A (absent).</span><span class="tr-sp"></span><button class="tr-btn" data-act="marksave"' + (Object.keys(M).length ? '' : ' disabled') + '>Save changes</button></div></div>';
    return h;
  }
  function cpModal(id, i) {
    var b = D.batch, e = b.enrolments.filter(function (x) { return x.id === id; })[0], p = b.course.eval.parts[i], m = (V.marks[id] = V.marks[id] || {}), mk = Object.assign({}, e.marks, m.marks || {}), cur = mk['p' + i + 'c'] || {};
    modal('<div class="tr-row"><h2 class="tr-sp">' + esc(p.label) + ' · ' + esc(e.name) + '</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div><table><tr><th>Checkpoint</th><th>Marks</th><th>Out of</th></tr>' + p.checkpoints.map(function (cp, j) {
      return '<tr><td>' + esc(cp[0]) + (cp[2] ? ' <span class="tr-pill p-wait">mandatory</span>' : '') + '</td><td><input type="number" class="num" id="cp-' + j + '" min="0" max="' + cp[1] + '" value="' + esc(cur[j] == null ? '' : cur[j]) + '"></td><td>' + cp[1] + '</td></tr>';
    }).join('') + '</table><div class="tr-row" style="margin-top:10px"><span class="tr-sp"></span><button class="tr-btn" data-act="cpok" data-id="' + esc(id) + '" data-i="' + i + '">Done</button></div>');
  }
  function certsView(b) {
    var h = '<div class="tr-card"><h3>Certificates</h3>';
    if (!b.course.template || !b.course.template.id) h += '<p>' + pill('No template', 'bad') + ' Upload the certificate design for this course in <a href="#" data-act="go" data-v="certs">Certificate Management</a> first.</p>';
    if (!b.resultsFinal) h += '<p class="tr-muted">Finalise the results first. Then generate the certificates for everyone who passed (or attended, for attendance courses).</p>';
    else h += '<div class="tr-row"><span class="tr-sp"></span><button class="tr-btn or" data-act="certprev">Review and generate certificates</button></div>';
    var withC = b.enrolments.filter(function (e) { return e.certNo; });
    h += withC.length ? '<table style="margin-top:10px"><tr><th>Certificate no.</th><th>Name</th><th>Candidate no.</th><th>Result</th></tr>' + withC.map(function (e) { return '<tr><td><b>' + esc(e.certNo) + '</b></td><td>' + esc(e.name) + '</td><td>' + esc(e.candidateNo) + '</td><td>' + resPill(e.result) + '</td></tr>'; }).join('') + '</table><p class="tr-muted">Files, resend, revoke and reissue: Certificate Management → Certificate register.</p>' : '';
    return h + '</div>';
  }
  function certPreview() {
    modal(load('Preparing the review…'));
    api('trCertPreview', { batchNo: V.b }).then(function (r) {
      if (!r.names.length) { closeModal(); return toast('No certificates are due: everyone who passed already has one.'); }
      modal('<div class="tr-row"><h2 class="tr-sp">Review before generating</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div><table>' +
        [['Course', r.course], ['Template', r.template || 'Not uploaded'], ['Issued by', r.issuer], ['Dates as printed', r.dates], ['Venue · hours', r.venue + ' · ' + (r.hours || '–') + ' Hrs'], ['Signatory', r.signatory || '–'], ['Certificates', r.names.length]]
          .map(function (x) { return '<tr><td class="tr-muted">' + x[0] + '</td><td><b>' + esc(x[1]) + '</b></td></tr>'; }).join('') + '</table>' +
        '<h3 style="margin-top:12px">Names exactly as they will print</h3><table>' + r.names.map(function (n) { return '<tr><td>' + esc(n.candidateNo) + '</td><td><b>' + esc(n.name) + '</b></td><td>' + resPill(n.result) + '</td></tr>'; }).join('') + '</table>' +
        '<label class="tr-chk"><input type="checkbox" id="cg-mail" checked> Email each candidate their PDF</label><div id="cg-prog" class="tr-muted"></div>' +
        '<div class="tr-row"><span class="tr-sp"></span><button class="tr-btn or" data-act="certgen"' + (r.template ? '' : ' disabled') + '>Approve and generate</button></div>');
    }).catch(function (e) { closeModal(); fail(e); });
  }
  function certGen() {
    var mail = val('cg-mail'), made = 0, btn = document.querySelector('[data-act=certgen]'); if (btn) btn.disabled = true;
    var step = function () {
      $('cg-prog') && ($('cg-prog').innerHTML = load(made + ' made so far…'));
      api('trCertGen', { batchNo: V.b, email: mail }).then(function (r) {
        made += r.made.length;
        if (!r.done && r.made.length) return step();
        closeModal(); toast(made + ' certificate' + (made === 1 ? '' : 's') + ' generated' + (r.made.some(function (m) { return !m.pdf; }) ? ' (PDF conversion failed: Word files only)' : ''));
        if (r.batch) D.batch = r.batch; loadBatch();
      }).catch(function (e) { closeModal(); fail(e); loadBatch(); });
    };
    step();
  }
  function announceForm(bn) {
    modal('<div class="tr-row"><h2 class="tr-sp">Announcement</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div>' +
      '<label>Send to</label><select id="an-scope">' + (bn ? '<option value="batch">Everyone in batch ' + esc(bn) + '</option>' : '') + '<option value="all">All candidates in running and planned batches</option>' + (bn && D.batch ? '<option value="people">Selected candidates of this batch</option>' : '') + '</select>' +
      (bn && D.batch ? '<div id="an-people" hidden>' + D.batch.enrolments.filter(function (e) { return e.status === 'Enrolled'; }).map(function (e) { return '<label class="tr-chk"><input type="checkbox" class="an-p" value="' + esc(e.id) + '"> ' + esc(e.name) + '</label>'; }).join('') + '</div>' : '') +
      '<label>Subject</label><input type="text" id="an-sub"><label>Message</label><textarea id="an-msg" rows="6"></textarea>' +
      '<div class="tr-row" style="margin-top:10px"><span class="tr-sp"></span><button class="tr-btn" data-act="ansend" data-b="' + esc(bn || '') + '">Send email</button></div>');
  }
  function facultyModal() {
    var list = D.fac || [];
    modal('<div class="tr-row"><h2 class="tr-sp">Faculty</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div><p class="tr-muted">In-house faculty come from the team list (Inspection &amp; NDT and Consultancy, plus Mugdha Kale and Diwakar Joshi). Add external faculty here.</p>' +
      '<div class="tr-scroll"><table><tr><th>Name</th><th>Kind</th><th>Email</th><th>Courses</th></tr>' + list.map(function (f) { return '<tr><td>' + esc(f.name) + '</td><td>' + pill(f.kind, f.kind === 'In-house' ? 'info' : 'wait') + '</td><td>' + esc(f.email) + '</td><td>' + esc(f.courses || '') + '</td></tr>'; }).join('') + '</table></div>' +
      '<h3 style="margin-top:12px">Add or change a faculty member</h3><div class="tr-f"><div><label>Name</label><input type="text" id="fa-name"></div><div><label>Email</label><input type="email" id="fa-email"></div><div><label>Phone</label><input type="tel" id="fa-phone"></div>' +
      '<div><label>Kind</label><select id="fa-kind"><option>External</option><option>In-house</option></select></div><div class="full"><label>Courses they teach</label><input type="text" id="fa-courses" placeholder="e.g. VT, PT, API 570"></div></div>' +
      '<div class="tr-row" style="margin-top:8px"><label class="tr-chk"><input type="checkbox" id="fa-off"> Not available any more</label><span class="tr-sp"></span><button class="tr-btn" data-act="fasave">Save</button></div>', true);
  }
  function settingsModal() {
    modal(load('Loading settings…'));
    api('trSettings').then(function (r) {
      modal('<div class="tr-row"><h2 class="tr-sp">Training settings</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div>' +
        '<label>Accounts email(s) for “Raise invoice”</label><input type="text" id="st-acc" value="' + esc(r.accounts) + '" placeholder="accounts@iqs-ndt.org">' +
        '<label>Renewal reminders go to (weekly on Mondays)</label><input type="text" id="st-rem" value="' + esc(r.remind || '') + '" placeholder="kadambari.pedamkar@iqs-ndt.org">' +
        '<p class="tr-muted">Next candidate number: <b>' + esc(r.nextCandidate) + '</b> (numbers never repeat). Batch numbers look like 26-27/001 and restart every April; certificate numbers look like 26-27/001/001 and restart in each batch.</p><div class="tr-row"><span class="tr-sp"></span><button class="tr-btn" data-act="stsave">Save</button></div>');
    }).catch(function (e) { closeModal(); fail(e); });
  }

  // ---------- events ----------
  function onClick(e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var act = t.dataset.act; if (t.tagName === 'A' || t.tagName === 'BUTTON') e.preventDefault();
    var b = D.batch;
    switch (act) {
      case 'go': closeModal(); return go(t.dataset.v);
      case 'close': return closeModal();
      case 'tip': V.tipOff = (V.tipOff || 0) + 1; return render();
      case 'openbatch': if (vo()) return vCard(t.dataset.b); closeModal(); return go('batch', { b: t.dataset.b, tab: 'cands' });
      case 'gocands': return go('cands');
      case 'gorenew': return go('cands', { ctab: 'renew' });
      case 'docs': var de = (b && b.enrolments || []).filter(function (z) { return z.id === t.dataset.id; })[0]; if (!de) return;
        var need = (b.course.documents || []), dk = Object.keys(de.docs || {});
        return modal('<div class="tr-row"><h2 class="tr-sp">Documents · ' + esc(de.name) + '</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div><table>' +
          need.concat(dk.filter(function (k) { return need.indexOf(k) < 0; }).sort()).map(function (k) { var f = (de.docs || {})[k];
            return '<tr><td>' + esc(k) + (need.indexOf(k) < 0 ? ' <span class="tr-muted">(extra)</span>' : '') + '</td><td>' + (f && f.id ? '<a href="#" data-act="file" data-id="' + esc(f.id) + '">' + esc(f.name || 'Download') + '</a>' : pill('Missing', 'wait')) + '</td></tr>'; }).join('') + '</table>');
      case 'calm': var n = +t.dataset.n, cm = V.month || todayIso().slice(0, 7), dd = new Date(+cm.slice(0, 4), +cm.slice(5, 7) - 1 + n, 1); V.month = n ? iso(dd).slice(0, 7) : todayIso().slice(0, 7); return render();
      case 'calv': V.list = t.dataset.l; return render();
      case 'calday': if (!D.fac) api('trFaculty').then(function (r) { D.fac = r.faculty; }); return batchForm({ kind: 'B2B', mode: 'Classroom', faculty: [], start: t.dataset.d });
      case 'ctab': V.ctab = t.dataset.t; render(); return loadCands();
      case 'rdays': return;
      case 'renewed': var nn = prompt('Mark ' + t.dataset.n + ' as renewed. New certificate number (leave blank if renewed elsewhere):', ''); if (nn === null) return;
        return api('trMarkRenewed', { certNo: t.dataset.n, newCertNo: nn, days: V.rdays || 90 }).then(function (r) { D.ren = r; toast('Marked renewed'); render(); }).catch(fail);
      case 'zipall': return coPick('Upload all designs (.zip)', 'zipco');
      case 'zipco': closeModal(); return upload('cert', '', true, t.dataset.co);
      case 'upco': return coPick('Company design for ' + t.dataset.c, 'upcert', t.dataset.c);
      case 'upcert': closeModal(); return upload('cert', t.dataset.c, false, t.dataset.co);
      case 'tpldel': if (!confirm('Remove the ' + coName(t.dataset.co) + ' design of ' + t.dataset.c + '? Its batches will use the main design.')) return;
        return api('trTplDel', { course: t.dataset.c, company: t.dataset.co }).then(function () { toast('Removed'); loadCourses(); }).catch(fail);
      case 'impick': return importPick();
      case 'imtpl': return downloadTemplate();
      case 'imgo': return importRun(false);
      case 'imclear': D.imp = null; return render();
      case 'newbatch': if (lead()) return toast('Batches are created by the Training team.'); if (!D.fac) api('trFaculty').then(function (r) { D.fac = r.faculty; }); return batchForm(null);
      case 'editbatch': return batchForm(b);
      case 'btab': V.tab = t.dataset.t; return render();
      case 'course': if (!D.courses) return toast('Loading…'); return courseForm(t.dataset.c);
      case 'coursesave': return saveCourse(t.dataset.c);
      case 'evadd': V.ev.push({ label: 'Part ' + (V.ev.length + 1), max: 100, min: '' }); return drawEv();
      case 'evdel': V.ev.splice(+t.dataset.i, 1); return drawEv();
      case 'cpadd': (V.ev[+t.dataset.i].checkpoints = V.ev[+t.dataset.i].checkpoints || []).push(['', 10, 0]); return drawEv();
      case 'cpdel': V.ev[+t.dataset.i].checkpoints.splice(+t.dataset.j, 1); return drawEv();
      case 'evpreset': var pr = D.courses.presets[t.dataset.k], tot = pr.reduce(function (s, x) { return s + x[1]; }, 0);
        var cps = pr.map(function (x) { return [x[0], x[1], x[2] ? 1 : 0]; }), tgt = null;
        V.ev.forEach(function (e) { if (!tgt && /practical/i.test(e.label) && !(e.checkpoints && e.checkpoints.length)) tgt = e; });
        if (tgt) { tgt.label = 'Practical (' + t.dataset.k + ')'; tgt.max = tot; tgt.min = tgt.min || 80; tgt.checkpoints = cps; toast('Loaded into the existing practical part'); }
        else V.ev.push({ label: 'Practical (' + t.dataset.k + ')', max: tot, min: 80, checkpoints: cps });
        return drawEv();
      case 'up': return upload(t.dataset.kind, t.dataset.c);
      case 'file': return getFile(t.dataset.id);
      case 'filedel': if (!confirm('Remove this file?')) return; return api('trFileDel', { id: t.dataset.id, course: t.dataset.c }).then(function () { toast('Removed'); loadCourses(); }).catch(fail);
      case 'tags': return tagsHelp();
      case 'rq': V.rq = val('tr-rq'); D.reg = null; render(); return loadCerts();
      case 'cert':
        var x = t.dataset.x, note = '';
        if (x !== 'resend') { note = prompt(x === 'revoke' ? 'Why is this certificate revoked?' : 'What needs correcting? (The old one shows as Superseded; generate the new one from the batch.)'); if (note === null) return; }
        return api('trCertAct', { certNo: t.dataset.n, act: x, note: note }).then(function () { toast(x === 'resend' ? 'Emailed again' : x === 'revoke' ? 'Revoked' : 'Marked superseded: generate the corrected one from its batch'); loadCerts(); }).catch(fail);
      case 'cq': V.cq = val('tr-cq'); D.cands = null; render(); return loadCands();
      case 'cqx': V.cq = ''; D.cands = null; render(); return loadCands();
      case 'cand': return openCand(t.dataset.n);
      case 'candsave': var a = { candidateNo: t.dataset.n }; ['name', 'employer', 'email', 'phone', 'designation', 'city', 'idNo', 'notes'].forEach(function (k) { a[k] = val('cd-' + k); });
        return api('trCandSave', a).then(function () { toast('Saved'); openCand(t.dataset.n); if (V.view === 'cands') loadCands(); }).catch(fail);
      case 'ens': if (t.dataset.s === 'Removed' && !confirm('Remove this candidate from the batch?')) return;
        return api('trEnrolSet', { id: t.dataset.id, status: t.dataset.s }).then(afterEnrol).catch(fail);
      case 'encomment': var cm = prompt('Comment (visible to the training team):'); if (!cm) return;
        return api('trEnrolSet', { id: t.dataset.id, comment: cm }).then(afterEnrol).catch(fail);
      case 'addcand': if (!val('ad-name')) return toast('Please enter the name.');
        toast('Adding…');
        return api('trEnrolAdd', { batchNo: V.b, name: val('ad-name'), email: val('ad-email'), phone: val('ad-phone'), employer: val('ad-emp'), send: val('ad-send') }).then(function (r) { D.batch = r.batch; render(); toast('Candidate added'); }).catch(fail);
      case 'copy': return copy(t.dataset.t);
      case 'tlresend': return api('trTrainerLink', { batchNo: V.b, email: t.dataset.e, resend: true }).then(function (r) { D.batch = r.batch; toast('Link emailed'); render(); }).catch(fail);
      case 'facdel': V.fac.splice(+t.dataset.i, 1); return drawFac();
      case 'batchsave': return saveBatch(t.dataset.b);
      case 'att': var id = t.dataset.id, d = t.dataset.d, en = b.enrolments.filter(function (z) { return z.id === id; })[0], m = (V.marks[id] = V.marks[id] || {}); m.attendance = m.attendance || {};
        var curv = m.attendance[d] !== undefined ? m.attendance[d] : (en.attendance || {})[d] || '', nx = { '': 'P', P: 'H', H: 'A', A: '' }[curv];
        m.attendance[d] = nx; t.className = nx; t.textContent = nx || '·'; var sb = document.querySelector('[data-act=marksave]'); if (sb) sb.disabled = false; return;
      case 'cps': return cpModal(t.dataset.id, +t.dataset.i);
      case 'cpok': var pid = t.dataset.id, pi = +t.dataset.i, part = b.course.eval.parts[pi], mm = (V.marks[pid] = V.marks[pid] || {}), o = {};
        part.checkpoints.forEach(function (cp, j) { var v = val('cp-' + j); o[j] = v === '' ? '' : Math.max(0, Math.min(Number(cp[1]), Number(v))); });
        mm.marks = mm.marks || {}; mm.marks['p' + pi + 'c'] = o; closeModal(); return saveMarks();
      case 'marksave': return saveMarks();
      case 'final': if (!t.dataset.undo) {
          var inc = ((D.batch && D.batch.enrolments) || []).filter(function (e) { return e.status === 'Enrolled' && e.calc && e.calc.result === 'Incomplete'; }).length;
          if (!confirm((inc ? inc + ' candidate' + (inc > 1 ? 's have' : ' has') + ' missing marks (Incomplete) and will get no certificate. ' : '') + 'Finalise the results? Trainers can no longer change marks after this.')) return; }
        return api('trFinalise', { batchNo: V.b, undo: !!t.dataset.undo }).then(function (r) { D.batch = r.batch; render(); toast(t.dataset.undo ? 'Results reopened' : 'Results finalised'); }).catch(fail);
      case 'invoice': var nt = prompt((t.dataset.again ? 'Raise another invoice for this batch (e.g. a balance or extra candidates). ' : 'Raise invoice: ') + 'Accounts get an email with the candidates and fees. Add a note for Accounts (optional):', ''); if (nt === null) return;
        return api('trInvoice', { batchNo: V.b, note: nt }).then(function (r) { D.batch = r.batch; render(); toast('Accounts emailed' + (r.batch.feedbackSent ? ' · feedback forms sent' : '')); }).catch(fail);
      case 'certprev': return certPreview();
      case 'certgen': return certGen();
      case 'announce': return announceForm(t.dataset.b);
      case 'ansend': var sc = val('an-scope'), ids = Array.prototype.filter.call(document.querySelectorAll('.an-p'), function (x) { return x.checked; }).map(function (x) { return x.value; });
        toast('Sending…');
        return api('trAnnounce', { scope: sc, batchNo: t.dataset.b, ids: ids, subject: val('an-sub'), message: $('an-msg').value }).then(function (r) { closeModal(); toast('Sent to ' + r.sent + ' candidate' + (r.sent === 1 ? '' : 's')); }).catch(fail);
      case 'faculty': if (!D.fac) return api('trFaculty').then(function (r) { D.fac = r.faculty; facultyModal(); }).catch(fail); return facultyModal();
      case 'fasave': return api('trFacultySave', { name: val('fa-name'), email: val('fa-email'), phone: val('fa-phone'), kind: val('fa-kind'), courses: val('fa-courses'), active: val('fa-off') ? 'No' : 'Yes' }).then(function (r) { D.fac = r.faculty; toast('Saved'); facultyModal(); }).catch(fail);
      case 'settings': return settingsModal();
      case 'stsave': return api('trSettings', { accounts: val('st-acc'), remind: val('st-rem') }).then(function () { closeModal(); toast('Saved'); }).catch(fail);
    }
  }
  function afterEnrol(r) { D.batch = r.batch; toast('Saved'); if (V.view === 'batch') render(); else loadCands(); }
  function saveMarks() {
    var rows = Object.keys(V.marks).map(function (id) { return { id: id, attendance: V.marks[id].attendance, marks: V.marks[id].marks }; });
    if (!rows.length) return;
    toast('Saving…');
    api('trMarksSet', { batchNo: V.b, rows: rows }).then(function (r) { D.batch = r.batch; V.marks = {}; render(); toast('Saved'); }).catch(fail);
  }
  function onChange(e) {
    var t = e.target;
    if (t.id === 'tr-q') { V.q = t.value; return render(); }
    if (t.dataset.ev !== undefined) { var p = V.ev[+t.dataset.ev], k = t.dataset.k; p[k] = k === 'label' ? t.value : (t.value === '' ? '' : Number(t.value)); return; }
    if (t.dataset.cp) { var s = t.dataset.cp.split('.'), cp = V.ev[+s[0]].checkpoints[+s[1]]; cp[+s[2]] = s[2] === '0' ? t.value : s[2] === '2' ? (t.checked ? 1 : 0) : Number(t.value) || 0; return; }
    if (t.dataset.mk) { var m = (V.marks[t.dataset.mk] = V.marks[t.dataset.mk] || {}); m.marks = m.marks || {}; m.marks[t.dataset.k] = t.value === '' ? '' : Number(t.value); var sb = document.querySelector('[data-act=marksave]'); if (sb) sb.disabled = false; return; }
    if (t.dataset.fd !== undefined) { var f = V.fac[+t.dataset.fd]; f.days = f.days || []; if (t.checked) { if (f.days.indexOf(t.value) < 0) f.days.push(t.value); } else f.days = f.days.filter(function (d) { return d !== t.value; }); return; }
    if (t.id === 'bf-addfac' && t.value) {
      var fx = (D.fac || []).filter(function (x) { return x.email === t.value; })[0];
      if (fx && !V.fac.some(function (x) { return x.email === fx.email; })) V.fac.push({ email: fx.email, name: fx.name, kind: fx.kind, days: bfDays() });
      t.value = ''; return refreshBusy();
    }
    if (t.id === 'bf-start' || t.id === 'bf-end') return refreshBusy();
    if (t.id === 'bf-oa') { var om = String(t.value).trim().match(/^([0-9])-/), oc = om && COS.filter(function (x) { return x[2] === om[1]; })[0]; if (oc && $('bf-co')) $('bf-co').value = oc[0]; return; }
    if (t.id === 'tr-co') { V.co = t.value; return render(); }
    if (t.id === 'bf-course') { var c = (D.courses.courses || []).filter(function (x) { return x.code === t.value; })[0]; if (c && c.days && val('bf-start') && !val('bf-end')) { $('bf-end').value = Q.addDays(val('bf-start'), Math.max(0, c.days - 1)); refreshBusy(); } return; }
    if (t.id === 'an-scope') { var ap = $('an-people'); if (ap) ap.hidden = t.value !== 'people'; return; }
    if (t.dataset.act2 === 'paid') return api('trEnrolSet', { id: t.dataset.id, paid: t.checked }).then(afterEnrol).catch(fail);
    if (t.dataset.act2 === 'allb') { V.all = t.checked; return render(); }
    if (t.id === 'tr-rdays') { V.rdays = +t.value; D.ren = null; render(); return loadCands(); }
    if (t.dataset.act2 === 'expires') return api('trTrainerLink', { batchNo: V.b, email: t.dataset.e, expires: t.value }).then(function (r) { D.batch = r.batch; toast('Link now works until ' + t.value); }).catch(fail);
  }
  function onInput(e) { if (e.target.id === 'tr-vq') { V.vq = e.target.value; $('tr-vlist').innerHTML = vRows(D.batches.filter(function (b) { return !V.co || (b.company || 'QC') === V.co; })); } }
  function onKey(e) { if (e.key === 'Enter' && e.target.id === 'tr-cq') { V.cq = e.target.value.trim(); D.cands = null; render(); loadCands(); } if (e.key === 'Enter' && e.target.id === 'tr-rq') { V.rq = e.target.value.trim(); D.reg = null; render(); loadCerts(); } }

  // ---------- bridge ----------
  window.QTSTraining = {
    attach: function (bridge) {
      if (Q) return; Q = bridge; inject();
      var S = Q.S(), btn = $('trainTab');
      allowed = !!S.trAllowed;
      if ((S.trAllowed || S.trView) && btn) btn.hidden = false;
      var check = function () {
        if (!Q.S().token) return;
        Q.api('trHello').then(function (r) {
          var was = allowed; allowed = !!r.allowed; Q.S().trAllowed = allowed; Q.S().trView = !!r.view; Q.persist(); if (btn) btn.hidden = !(allowed || r.view);
          if (was !== allowed) { D = {}; V = { view: 'home' }; if (Q.tab() === 'training') QTSTraining.show(); }   // rights changed while the page is open
        }).catch(function () {});
      };
      setTimeout(check, 1500);
    },
    show: function () {
      root = $('tab-training'); if (!root) return;
      root.hidden = false; document.body.classList.add('tr-on');
      if (!root.dataset.wired) { root.dataset.wired = '1'; root.addEventListener('click', onClick); root.addEventListener('change', onChange); root.addEventListener('keydown', onKey); root.addEventListener('input', onInput); }
      go(V.view === 'batch' && V.b ? 'batch' : V.view || 'home', V.view === 'batch' ? { b: V.b, tab: V.tab } : {});
    },
    viewOnly: vo,
    hide: function () { document.body.classList.remove('tr-on'); closeModal(); var r = $('tab-training'); if (r) r.hidden = true; }
  };
  if (window.QTS) QTSTraining.attach(window.QTS);
})();
