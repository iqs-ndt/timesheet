/* QInsight Training & Certification (module TR): the Training tab of the employee app.
 * Shown only to the training team (backend decides: trHello). Home + Course, Candidate, Certificate and Batch Management.
 * Talks to the backend through the app bridge (QTS.api) with { args }. */
(function () {
  if (window.QTSTraining) return;
  var Q = null, root = null, allowed = false, V = { view: 'home' }, D = {}, busy = false;
  var VIEWS = [['home', 'Home'], ['courses', 'Course Management'], ['cands', 'Candidate Management'], ['certs', 'Certificate Management'], ['batches', 'Batch Management']];
  var STAGES = ['Planned', 'Enrolling', 'Training', 'Results', 'Certify & invoice', 'Closed'];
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
    '.tr-empty{padding:18px;text-align:center;color:var(--muted)}';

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
  function frame(inner) {
    return '<div class="tr"><div class="tr-nav">' + VIEWS.map(function (v) { return '<button data-act="go" data-v="' + v[0] + '" class="' + (V.view === v[0] || (V.view === 'batch' && v[0] === 'batches') ? 'on' : '') + '">' + v[1] + '</button>'; }).join('') + '</div>' + inner + '</div>';
  }
  function render() {
    if (!root) return;
    var h = '';
    try {
      if (V.view === 'home') h = vHome(); else if (V.view === 'courses') h = vCourses(); else if (V.view === 'cands') h = vCands();
      else if (V.view === 'certs') h = vCerts(); else if (V.view === 'batches') h = vBatches(); else if (V.view === 'batch') h = vBatch();
    } catch (e) { console.error(e); h = '<div class="tr-card">Could not show this page: ' + esc(e.message) + '</div>'; }
    root.innerHTML = frame(h);
  }
  function go(view, extra) {
    V = Object.assign({ view: view }, extra || {}); render(); window.scrollTo(0, 0);
    var f = { home: loadHome, courses: loadCourses, cands: loadCands, certs: loadCerts, batches: loadBatches, batch: loadBatch }[view];
    if (f) f();
  }

  // ---------- home ----------
  function loadHome() { api('trHome').then(function (r) { D.home = r; if (V.view === 'home') render(); }).catch(fail); }
  function tipHtml() {
    var T = window.QTR_TIPS || []; if (!T.length) return '';
    var day = Math.floor(Date.now() / 864e5), i = ((day + (V.tipOff || 0)) % T.length + T.length) % T.length, t = T[i];
    return '<div class="tr-card tr-tip"><h3>' + (t[0] === 'Trivia' ? 'Did you know?' : 'Best practice') + ' · ' + esc(t[2] || '') + '</h3><p>' + esc(t[1]) + '</p><button data-act="tip">Next ›</button></div>';
  }
  function vHome() {
    var r = D.home; if (!r) return load('Loading training…');
    var k = r.kpi;
    var h = '<div class="tr-grid tr-k" style="margin-bottom:12px">' +
      [[k.running, 'Batches running today'], [k.thisMonth, 'Batches starting this month'], [k.upcoming, 'Starting in the next 30 days'], [k.candidates, 'Candidates on record (last no. ' + k.lastCandidate + ')'], [k.certsThisFy, 'Certificates issued this FY']]
        .map(function (x) { return '<div class="tr-kpi"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>';
    h += '<div class="tr-grid tr-g2"><div><div class="tr-card"><h3>Action items</h3>' +
      (r.actions.length ? r.actions.map(function (a) {
        return '<div class="tr-act">' + pill(a.kind === 'bad' ? 'Now' : 'To do', a.kind) + '<div class="tr-sp"><b>' + esc(a.batch) + '</b> · ' + esc(a.text) + '</div><button class="tr-btn sm ghost" data-act="' + (a.go === 'cand' ? 'gocands' : 'openbatch') + '" data-b="' + esc(a.batch) + '">Open</button></div>';
      }).join('') : '<div class="tr-muted">Nothing needs you right now.</div>') + '</div>' +
      '<div class="tr-card"><div class="tr-row"><h3 class="tr-sp" style="margin:0">Open batches</h3><button class="tr-btn sm or" data-act="newbatch">+ New batch</button></div>' + batchTable(r.batches) + '</div></div>' +
      '<div>' + tipHtml() + '<div class="tr-card"><h3>This week</h3>' + (r.week.length ? r.week.map(function (b) {
        return '<div class="tr-act"><div class="tr-sp"><b>' + esc(b.dates) + '</b><br>' + esc(b.course) + (b.client ? ' · ' + esc(b.client) : '') + '<br><span class="tr-muted">' + esc(b.mode) + ' · ' + esc(b.venue) + '</span></div><button class="tr-btn sm ghost" data-act="openbatch" data-b="' + esc(b.batchNo) + '">Open</button></div>';
      }).join('') : '<div class="tr-muted">No training this week.</div>') + '</div></div></div>';
    return h;
  }
  function batchTable(list) {
    if (!list || !list.length) return '<div class="tr-empty">No open batches. Create one with “New batch”.</div>';
    return '<div class="tr-scroll"><table><tr><th>Batch</th><th>Course</th><th>Dates</th><th>Client</th><th>Seats</th><th>Stage</th></tr>' + list.map(function (b) {
      return '<tr class="click" data-act="openbatch" data-b="' + esc(b.batchNo) + '"><td><b>' + esc(b.batchNo) + '</b></td><td>' + esc(b.course) + (b.subject ? ' · ' + esc(b.subject) : '') + '</td><td>' + esc(b.dates) + '</td><td>' + esc(b.client || (b.kind === 'Open' ? 'Open batch' : '')) + '</td><td>' + b.enrolled + (b.seats ? '/' + b.seats : '') + (b.pending ? ' ' + pill(b.pending + ' to approve', 'wait') : '') + '</td><td>' + stagePill(b.stage) + '</td></tr>';
    }).join('') + '</table></div>';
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
      '<div><label>Title (as printed)</label><input type="text" id="cf-title" value="' + esc(c.title || '') + '"></div>' +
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
    api('trCourseSave', a).then(function () { closeModal(); toast('Course saved'); loadCourses(); }).catch(fail);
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
    var h = '<div class="tr-card"><h3>Certificate templates and course material</h3><p class="tr-muted">Upload each course’s certificate design as a Word .docx with placeholders such as {{NAME}}, {{EMPLOYER}}, {{DATES}}, {{VENUE}}, {{HOURS}}, {{CERT_NO}}, {{CANDIDATE_NO}}, {{QR}}. ' +
      '<a href="#" data-act="tags">See all placeholders</a>. Your 30 designs already have them.</p>' +
      '<div class="tr-scroll"><table><tr><th>Course</th><th>Certificate template</th><th>Course material</th><th>Enrolment templates (this course only)</th></tr>' + r.courses.filter(function (c) { return c.active !== 'No'; }).map(function (c) {
        var mats = (c.files || []).filter(function (f) { return f.kind === 'material'; }), et = (c.files || []).filter(function (f) { return f.kind === 'exp' || f.kind === 'wp'; });
        return '<tr><td><b>' + esc(c.code) + '</b><br><span class="tr-muted">' + esc(c.title) + '</span></td>' +
          '<td>' + (c.template && c.template.id ? '<a href="#" data-act="file" data-id="' + esc(c.template.id) + '">' + esc(c.template.file) + '</a><br><span class="tr-muted">' + esc((c.template.tags || []).length) + ' placeholders · ' + esc(c.template.at || '') + '</span><br>' : '<span class="tr-muted">' + (c.template && c.template.file ? 'Design ' + esc(c.template.file) + ' not uploaded yet' : 'None') + '</span><br>') +
          '<button class="tr-btn ghost sm" data-act="up" data-kind="cert" data-c="' + esc(c.code) + '">' + (c.template && c.template.id ? 'Replace' : 'Upload .docx') + '</button></td>' +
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
  function upload(kind, course) {
    pick(kind === 'cert' ? '.docx' : '', function (file) {
      if (file.size > 10 * 1024 * 1024) return toast('Please keep each file under 10 MB.');
      toast('Uploading ' + file.name + '…');
      toB64(file).then(function (b64) { return api('trCourseFile', { kind: kind, course: course, name: file.name, mime: file.type, b64: b64 }); })
        .then(function (r) { toast(kind === 'cert' ? 'Template uploaded · ' + (r.tags || []).length + ' placeholders found' : 'File uploaded'); loadCourses(); })
        .catch(fail);
    });
  }
  function tagsHelp() {
    var T = [['NAME', 'Candidate name'], ['EMPLOYER', 'Employer (always shown)'], ['CANDIDATE_NO', 'Candidate number (7 digits)'], ['CERT_NO', 'Certificate number'], ['DATES', 'Training dates'], ['VENUE', 'Venue (Online for online batches)'], ['HOURS', 'Training hours'],
      ['ISSUE_DATE', 'Issue date'], ['VALID_UNTIL', 'Valid until (course validity)'], ['EXAM_DATE', 'Examination date (last day)'], ['RESULT', 'Pass / Attended'], ['SUBJECT', 'Batch subject (e.g. method)'], ['COURSE', 'Course title'], ['BATCH_NO', 'Batch number'],
      ['PART1 … PART6', 'Part marks % (only if the course prints marks)'], ['AVERAGE', 'Average %'], ['GRADE', 'A ≥90, B ≥80, C ≥70'], ['QR', 'QR code to the verify page (write {{QR:600000}} for a smaller one)']];
    modal('<div class="tr-row"><h2 class="tr-sp">Placeholders for certificate templates</h2><button class="tr-btn ghost sm" data-act="close">Close</button></div><p class="tr-muted">Type them in Word exactly as shown, in capitals with double braces. Keep the formatting you want on the placeholder itself.</p><table>' +
      T.map(function (t) { return '<tr><td><code>{{' + t[0] + '}}</code></td><td>' + t[1] + '</td></tr>'; }).join('') + '</table>');
  }

  // ---------- candidate management ----------
  function loadCands() {
    var q = V.cq || '';
    api('trCandidates', { q: q }).then(function (r) { D.cands = r; if (V.view === 'cands') render(); }).catch(fail);
  }
  function vCands() {
    var r = D.cands, q = V.cq || '';
    var h = '<div class="tr-card"><div class="tr-row"><h3 class="tr-sp" style="margin:0">' + (q ? 'Search results' : 'Candidates in ongoing and planned batches') + '</h3>' +
      '<input type="text" id="tr-cq" placeholder="Search all candidates: name, number, email, phone, company" value="' + esc(q) + '" style="max-width:380px"><button class="tr-btn ghost sm" data-act="cq">Search</button>' + (q ? '<button class="tr-btn ghost sm" data-act="cqx">Clear</button>' : '') + '</div>';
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
        '<td>' + pill(e.docsHave + '/' + e.docsNeed, e.docsHave >= e.docsNeed ? 'ok' : 'wait') + '</td><td>' + money(e.fee) + '</td>' +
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
        '<h3>Training and exam history</h3>' + (r.history.length ? '<div class="tr-scroll"><table><tr><th>Batch</th><th>Course</th><th>Dates</th><th>Attendance</th><th>Marks</th><th>Average</th><th>Result</th><th>Certificate</th></tr>' + r.history.map(function (h) {
          var calc = h.calc || {};
          return '<tr><td>' + esc(h.batchNo) + '</td><td>' + esc(h.course) + '</td><td>' + esc(h.dates) + '</td><td>' + (calc.att == null ? '–' : calc.att + '%') + '</td><td class="tr-muted">' + (h.parts || []).map(function (p, i) { return esc(p) + ' ' + (calc.parts && calc.parts[i] != null ? calc.parts[i] : '–'); }).join('<br>') + '</td><td>' + (calc.avg == null ? '–' : calc.avg) + '</td><td>' + resPill(h.result) + '</td>' +
            '<td>' + (h.cert ? esc(h.cert.no) + '<br>' + pill(h.cert.status, h.cert.status === 'Valid' ? 'ok' : 'bad') + (h.cert.pdf ? ' <a href="#" data-act="file" data-id="' + esc(h.cert.pdf) + '">PDF</a>' : '') : '–') + '</td></tr>';
        }).join('') + '</table></div>' : '<div class="tr-muted">No trainings yet.</div>'), true);
    }).catch(function (e) { closeModal(); fail(e); });
  }

  // ---------- batch management ----------
  function loadBatches() {
    api('trBatches', { all: !!V.all }).then(function (r) { D.batches = r.batches; if (V.view === 'batches') render(); }).catch(fail);
    if (!D.fac) api('trFaculty').then(function (r) { D.fac = r.faculty; }).catch(function () {});
  }
  function vBatches() {
    var h = '<div class="tr-card"><div class="tr-row"><h3 class="tr-sp" style="margin:0">Batches</h3><label class="tr-chk" style="margin:0"><input type="checkbox" data-act2="allb"' + (V.all ? ' checked' : '') + '> Show closed batches</label>' +
      '<button class="tr-btn ghost" data-act="faculty">Faculty</button><button class="tr-btn ghost" data-act="announce" data-b="">Announcement</button><button class="tr-btn ghost" data-act="settings">Settings</button><button class="tr-btn or" data-act="newbatch">+ New batch</button></div>';
    h += D.batches ? batchTable(D.batches) : load('Loading batches…');
    return h + '</div>';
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
    var h = '<div class="tr-card"><div class="tr-row"><div class="tr-sp"><div class="tr-muted"><a href="#" data-act="go" data-v="batches">Batch Management</a> › ' + esc(b.batchNo) + '</div>' +
      '<h2 style="margin:2px 0">' + esc(b.course.title || b.course) + (b.subject ? ' · ' + esc(b.subject) : '') + '</h2>' +
      '<div>' + esc(b.dates) + ' · ' + esc(b.mode) + ' · ' + esc(b.venue) + ' · ' + esc(b.client || 'Open batch') + (b.oaRef ? ' · OA ' + esc(b.oaRef) : '') + '</div></div>' + stagePill(b.stage) + '</div>' +
      '<div class="tr-steps">' + steps.map(function (s, i) { return '<div class="' + (i < cur || b.stage === 'Closed' ? 'done' : i === cur ? 'cur' : '') + '">' + (i < cur || b.stage === 'Closed' ? '✓ ' : '') + (i + 1) + ' ' + s + '</div>'; }).join('') + '</div>' +
      '<div class="tr-row" style="margin-top:8px"><button class="tr-btn ghost sm" data-act="editbatch">Edit / reschedule</button><button class="tr-btn ghost sm" data-act="announce" data-b="' + esc(b.batchNo) + '">Announcement</button>' +
      '<span class="tr-sp"></span>' + (b.resultsFinal ? pill('Results final', 'ok') + ' <button class="tr-btn ghost sm" data-act="final" data-undo="1">Reopen results</button>' : '<button class="tr-btn sm" data-act="final">Finalise results</button>') +
      (b.invoiceRaised ? pill('Invoice raised ' + pretty(b.invoiceRaised), 'ok') : '<button class="tr-btn sm or" data-act="invoice"' + (b.resultsFinal ? '' : ' disabled title="Finalise results first"') + '>Raise invoice</button>') +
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
      '<div><label>OA number (optional)</label><input type="text" id="bf-oa" value="' + esc(b.oaRef || '') + '" placeholder="OA-26/T/00118"></div>' +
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
    var a = { batchNo: no || '', courseCode: val('bf-course'), kind: val('bf-kind'), client: val('bf-client'), oaRef: val('bf-oa'), subject: val('bf-subject'), mode: val('bf-mode'), venue: val('bf-venue'),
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
        '<p class="tr-muted">Next candidate number: <b>' + esc(r.nextCandidate) + '</b> (numbers never repeat).</p><div class="tr-row"><span class="tr-sp"></span><button class="tr-btn" data-act="stsave">Save</button></div>');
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
      case 'openbatch': closeModal(); return go('batch', { b: t.dataset.b, tab: 'cands' });
      case 'gocands': return go('cands');
      case 'newbatch': if (!D.fac) api('trFaculty').then(function (r) { D.fac = r.faculty; }); return batchForm(null);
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
      case 'invoice': var nt = prompt('Raise invoice: Accounts get an email with the candidates and fees. Add a note for Accounts (optional):', ''); if (nt === null) return;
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
      case 'stsave': return api('trSettings', { accounts: val('st-acc') }).then(function () { closeModal(); toast('Saved'); }).catch(fail);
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
    if (t.id === 'bf-course') { var c = (D.courses.courses || []).filter(function (x) { return x.code === t.value; })[0]; if (c && c.days && val('bf-start') && !val('bf-end')) { $('bf-end').value = Q.addDays(val('bf-start'), Math.max(0, c.days - 1)); refreshBusy(); } return; }
    if (t.id === 'an-scope') { var ap = $('an-people'); if (ap) ap.hidden = t.value !== 'people'; return; }
    if (t.dataset.act2 === 'paid') return api('trEnrolSet', { id: t.dataset.id, paid: t.checked }).then(afterEnrol).catch(fail);
    if (t.dataset.act2 === 'allb') { V.all = t.checked; D.batches = null; render(); return loadBatches(); }
    if (t.dataset.act2 === 'expires') return api('trTrainerLink', { batchNo: V.b, email: t.dataset.e, expires: t.value }).then(function (r) { D.batch = r.batch; toast('Link now works until ' + t.value); }).catch(fail);
  }
  function onKey(e) { if (e.key === 'Enter' && e.target.id === 'tr-cq') { V.cq = e.target.value.trim(); D.cands = null; render(); loadCands(); } if (e.key === 'Enter' && e.target.id === 'tr-rq') { V.rq = e.target.value.trim(); D.reg = null; render(); loadCerts(); } }

  // ---------- bridge ----------
  window.QTSTraining = {
    attach: function (bridge) {
      if (Q) return; Q = bridge; inject();
      var S = Q.S(), btn = $('trainTab');
      if (S.trAllowed && btn) btn.hidden = false;
      var check = function () {
        if (!Q.S().token) return;
        Q.api('trHello').then(function (r) { allowed = !!r.allowed; Q.S().trAllowed = allowed; Q.persist(); if (btn) btn.hidden = !allowed; }).catch(function () {});
      };
      setTimeout(check, 1500);
    },
    show: function () {
      root = $('tab-training'); if (!root) return;
      root.hidden = false; document.body.classList.add('tr-on');
      if (!root.dataset.wired) { root.dataset.wired = '1'; root.addEventListener('click', onClick); root.addEventListener('change', onChange); root.addEventListener('keydown', onKey); }
      go(V.view === 'batch' && V.b ? 'batch' : V.view || 'home', V.view === 'batch' ? { b: V.b, tab: V.tab } : {});
    },
    hide: function () { document.body.classList.remove('tr-on'); closeModal(); var r = $('tab-training'); if (r) r.hidden = true; }
  };
  if (window.QTS) QTSTraining.attach(window.QTS);
})();
