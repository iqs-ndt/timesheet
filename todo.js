/* QInsight "Mine to do" (module TK): the task tab every employee sees.
 * Overdue, Approve now (leave / comp-off / claims / advances waiting on me, Approve / Reject right here), My tasks,
 * Waiting on others, Open in my area (responsibles: Amit D, Shreeniwas, Kadambari), All open (Leadership + helpdesk@; by department).
 * Only what is addressed to each person (Amit, 11 Dec 2026, round 3).
 * Tasks come from the modules (Consultancy II, approvals). A Consultancy II task opens its request screen from consult.js inside this tab. */
(function () {
  if (window.QTSTodo) return;
  var Q = null, root = null, D = null, V = { job: '', all: '' }, timer = null;
  var css = '' +
    '#tab-todo{max-width:1240px;margin:0 auto;padding:12px 12px 120px}body.tk-on .side{display:none!important}' +
    '.tk,.tk button,.tk select{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif}.tk{font-size:15px;color:#2c3e50}.tk *{box-sizing:border-box}' +
    '.tk h2{font-size:26px;margin:4px 0 0;color:#0e2841}.tk .rule{width:96px;height:5px;background:#e97132;margin:6px 0 14px}.tk h3{font-size:17px;margin:0;color:#0e2841}' +
    '.tk-card{background:#fff;border-radius:10px;box-shadow:-3px 3px 13px rgba(0,0,0,.08);padding:14px 16px;margin-bottom:14px}.tk-card.hot{border-left:6px solid #e97132}' +
    '.tk-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.tk-sp{flex:1}.tk-m{color:#5a6a7a;font-size:13px}' +
    '.tk-t{display:flex;gap:12px;align-items:center;padding:11px 4px;border-bottom:1px solid #eef1f5;cursor:pointer}.tk-t:last-child{border:0}.tk-t:hover{background:#f6f8fa}' +
    '.tk-t .tk-mod{flex:none;width:44px;height:44px;border-radius:10px;background:#e8eef4;color:#0e2841;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:13px}' +
    '.tk-t b{color:#0e2841}.tk-t .tk-x{flex:1;min-width:0}.tk-t .tk-x div{overflow:hidden;text-overflow:ellipsis}' +
    '.tk-p{display:inline-block;border-radius:99px;padding:2px 10px;font-size:13px;font-weight:700;white-space:nowrap}.tk-od{background:#fbe6e3;color:#9c2f23}.tk-du{background:#fdeedd;color:#8a4410}.tk-ok{background:#e3f3ec;color:#17694a}.tk-n{background:#eef1f5;color:#5a6a7a}' +
    '.tk-btn{border:0;border-radius:8px;padding:9px 14px;font-weight:700;background:#e97132;color:#0e2841;font-size:15px;min-height:40px;cursor:pointer}.tk-btn.sm{padding:5px 10px;font-size:13px;min-height:32px}.tk-btn.ghost{background:#fff;border:1px solid #c5ced8;color:#0e2841}' +
    '.tk-k{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-bottom:14px}@media(min-width:800px){.tk-k{grid-template-columns:repeat(4,1fr)}}' +
    '.tk-kpi{background:#fff;border-radius:10px;box-shadow:-3px 3px 13px rgba(0,0,0,.08);padding:12px 14px;border-top:6px solid #0e2841}.tk-kpi b{display:block;font-size:28px;color:#0e2841}.tk-kpi span{font-size:13px;color:#5a6a7a;font-weight:700}' +
    '.tk-kpi.red{border-color:#c0392b}.tk-kpi.or{border-color:#e97132}.tk-empty{color:#5a6a7a;padding:10px 4px}' +
    '.tk-card.red{border-left:6px solid #c0392b}.tk-t.ap{cursor:default;flex-wrap:wrap}.tk-t.ap:hover{background:none}.tk-t.ap .tk-x{flex:1 1 240px}.tk-acts{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:center;margin-left:auto}' +
    '@media(max-width:640px){.tk-t.ap .tk-acts{width:100%;justify-content:flex-start;padding-left:56px}}' +
    '.tk-btn.ok{background:#2e9d6f;color:#fff}.tk-btn.no{background:#fff;border:1px solid #e3b3ad;color:#9c2f23}.tk-btn:disabled{opacity:.55;cursor:wait}' +
    '.tk-note{display:flex;gap:6px;width:100%;margin-top:8px}.tk-note input{flex:1;min-width:0;border:1px solid #c5ced8;border-radius:7px;padding:7px 10px;font-size:15px;font-family:inherit}' +
    '.tk-mod.CX{background:#e8eef4;color:#0e2841}.tk-mod.LV{background:#e3f3ec;color:#17694a}.tk-mod.CO{background:#efe7f7;color:#5b2d86}.tk-mod.CL,.tk-mod.AD{background:#fdeedd;color:#8a4410}.tk-mod.TS{background:#fbe6e3;color:#9c2f23}' +
    '.tk-ic{display:inline-flex;align-items:center;justify-content:center;width:38px;height:34px;padding:0!important;text-decoration:none}.tk-new{display:inline-flex;align-items:center;gap:6px}' +
    '.tk-dept{font-size:13px;font-weight:700;color:#5a6a7a;text-transform:uppercase;letter-spacing:.04em;margin:12px 0 2px}.tk-t.info{cursor:default}.tk-t.info:hover{background:none}';
  var MOD = { CX: 'Cons.', C2: 'C II', LV: 'Leave', CO: 'C-off', CL: 'Claim', AD: 'Adv.', TS: 'Log' };
  var SV = function (d) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var IC = { ok: SV('M5 12.5l4.5 4.5L19 7.5'), no: SV('M6 6l12 12M18 6L6 18'), open: SV('M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'),
    link: SV('M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1') };
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function due(t) {
    if (t.approval) return '<span class="tk-p ' + (t.overdue ? 'tk-od' : t.age ? 'tk-du' : 'tk-n') + '">' + (t.age ? 'Waiting ' + t.age + ' d' : 'New today') + '</span>';
    if (t.overdue) return '<span class="tk-p tk-od">Overdue</span>';
    if (!t.due) return '';
    var h = Math.round((new Date(String(t.due).replace(' ', 'T')).getTime() - Date.now()) / 36e5);
    return '<span class="tk-p tk-du">Due in ' + (h > 0 ? h : '<1') + ' h</span>';
  }
  function row(t, opt) {
    opt = opt || {};
    var mod = '<span class="tk-mod ' + esc(t.module) + '">' + esc(MOD[t.module] || t.module) + '</span>';
    if (t.kind === 'info') return '<div class="tk-t info">' + mod + '<div class="tk-x"><div><b>' + esc(t.title) + '</b></div><div class="tk-m">' + esc(t.detail || '') + '</div></div></div>';
    if (t.approval) {
      var who2 = opt.showOwner || !t.canAct ? ' · with ' + esc(t.ownerName || t.owner || 'manager') : '', open = V.note === t.id && !opt.showOwner;
      return '<div class="tk-t ap" data-ap="' + esc(t.id) + '">' + mod + '<div class="tk-x"><div><b>' + esc(t.title) + '</b></div><div class="tk-m">' + esc(t.ref) + ' · ' + esc(t.detail || '') + who2 + '</div>' +
        (open ? '<div class="tk-note"><input id="tk-nt" placeholder="' + (V.noteFor === 'Rejected' ? 'Reason for rejecting (the employee sees it)' : 'Note (optional)') + '"><button class="tk-btn sm ' + (V.noteFor === 'Rejected' ? 'no' : 'ok') + '" data-go="' + V.noteFor + '">' + (V.noteFor === 'Rejected' ? 'Reject' : 'Approve') + '</button><button class="tk-btn sm ghost" data-cancel>Cancel</button></div>' : '') + '</div>' +
        '<div class="tk-acts">' + due(t) + (t.canAct && !open && !opt.showOwner ? '<button class="tk-btn sm ok tk-ic" data-dec="Approved" title="Approve" aria-label="Approve">' + IC.ok + '</button><button class="tk-btn sm no tk-ic" data-dec="Rejected" title="Reject" aria-label="Reject">' + IC.no + '</button>' : '') +
        (t.link ? '<a class="tk-btn sm ghost tk-ic" target="_blank" rel="noopener" href="' + esc(t.link) + '" title="Open the full request" aria-label="Open the full request">' + IC.open + '</a>' : '') + '</div></div>';
    }
    var who = opt.showOwner ? (t.ownerName || (t.owner ? t.owner : 'Not assigned')) : '';
    return '<div class="tk-t" data-open="' + esc(t.module) + '|' + esc(t.ref) + '">' + mod + '<div class="tk-x"><div><b>' + esc(t.title) + '</b></div>' +
      '<div class="tk-m">' + esc(t.customer || '') + ' · ' + esc(t.detail || '') + (who ? ' · ' + esc(who) : '') + '</div></div>' + due(t) +
      (opt.pick && t.canPick ? '<button class="tk-btn sm" data-pick="' + esc(t.ref) + '">Pick up</button>' : '') + '</div>';
  }
  function section(title, list, opt, hot, emptyTxt) {
    if (!list || (!list.length && !emptyTxt)) return '';
    return '<div class="tk-card' + (hot === 'red' ? ' red' : hot ? ' hot' : '') + '"><div class="tk-row" style="margin-bottom:4px"><h3>' + title + '</h3><span class="tk-m">' + list.length + '</span></div>' +
      (list.length ? list.map(function (t) { return row(t, opt); }).join('') : '<div class="tk-empty">' + emptyTxt + '</div>') + '</div>';
  }
  function render() {
    if (!root) return;
    if (V.job) return;
    if (!D) { root.innerHTML = '<div class="tk"><h2>Mine to do</h2><div class="rule"></div>' + (window.QScan ? QScan.html('Loading your tasks…') : '<div class="tk-empty">Loading your tasks…</div>') + '</div>'; return; }
    var all = D.all ? D.all.filter(function (t) { return !V.all || t.step === V.all || (V.all === 'overdue' && t.overdue); }) : null;
    var tasks = D.tasks || D.action, nothing = !D.action.length;
    root.innerHTML = '<div class="tk"><div class="tk-row"><div><h2>Mine to do</h2><div class="tk-m">' + esc([D.me.name, D.me.desig, D.me.dept].filter(String).join(' · ')) + '</div></div><span class="tk-sp"></span><button class="tk-btn tk-new" data-new title="New prerequisite-form link for a Consultancy II customer" aria-label="New prerequisite-form link">' + IC.link + '<span>Link</span></button></div><div class="rule"></div>' +
      '<div class="tk-k"><div class="tk-kpi red"><b>' + (D.overdue || []).length + '</b><span>Overdue</span></div><div class="tk-kpi or"><b>' + (D.approve || []).length + '</b><span>Approve now</span></div>' +
      '<div class="tk-kpi"><b>' + tasks.length + '</b><span>My tasks</span></div><div class="tk-kpi"><b>' + D.waiting.length + '</b><span>Waiting on others</span></div></div>' +
      (nothing ? '<div class="tk-card hot"><div class="tk-empty">Nothing waiting for you. 👍</div></div>' : '') +
      section('Overdue', D.overdue || [], {}, 'red') +
      section('Approve now', D.approve || [], {}, true) +
      section('My tasks', tasks, {}, true) +
      section('Waiting on others', D.waiting, { showOwner: true }) +
      (D.area ? '<div class="tk-card"><div class="tk-row" style="margin-bottom:4px"><h3>Open in my area · ' + esc(D.me.area) + '</h3><span class="tk-m">' + D.area.length + '</span></div>' + (D.area.length ? byDept(D.area) : '<div class="tk-empty">No open items.</div>') + '</div>' : '') +
      (all ? '<div class="tk-card"><div class="tk-row" style="margin-bottom:4px"><h3>All open</h3><span class="tk-m">' + all.length + '</span><span class="tk-sp"></span><select id="tk-f" style="width:auto;min-height:32px;border:1px solid #c5ced8;border-radius:7px"><option value="">Everything</option>' +
        [['overdue', 'Overdue'], ['approve', 'Approvals (leave, comp-off, claims)'], ['form', 'Waiting for customer form'], ['link', 'Link the OA (sales)'], ['assign', 'To assign'], ['draft', 'Drafting'], ['approval', 'With customer'], ['payment', 'Waiting for payment'], ['ship', 'Print / sign / dispatch'], ['deliver', 'Confirm delivery']]
          .map(function (x) { return '<option value="' + x[0] + '"' + (V.all === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
        (all.length ? byDept(all) : '<div class="tk-empty">No open tasks.</div>') + '</div>' : '') + '</div>';
    if (V.note) { var ni = $('tk-nt'); if (ni) ni.focus(); }
  }
  function byDept(list) {
    var g = {}, order = [];
    list.forEach(function (t) { var d = t.dept || 'Other'; if (!g[d]) { g[d] = []; order.push(d); } g[d].push(t); });
    order.sort();
    return order.map(function (d) { return '<div class="tk-dept">' + esc(d) + ' · ' + g[d].length + '</div>' + g[d].map(function (t) { return row(t, { showOwner: true }); }).join(''); }).join('');
  }
  function decide(id, decision, note, btn) {
    if (btn) { btn.disabled = true; btn.textContent = decision === 'Approved' ? 'Approving…' : 'Rejecting…'; }
    return Q.api('tkDecide', { args: { id: id, decision: decision, note: note || '' } }).then(function (r) {
      V.note = ''; D = r.mine; badge(D.counts); render(); Q.toast((decision === 'Approved' ? 'Approved: ' : 'Rejected: ') + r.done.title + '. The employee has been emailed.');
    }).catch(function (x) { if (btn) { btn.disabled = false; btn.textContent = decision === 'Approved' ? 'Approve' : 'Reject'; } Q.toast(x.message); if (x.code === 'TK_GONE') { V.note = ''; load(); } });
  }
  function load() { return Q.api('tkMine').then(function (r) { D = r; badge(r.counts); render(); }).catch(function (e) { Q.toast(e.message); }); }
  function badge(c) { var b = $('todoTab'); if (!b || !c) return; var s = b.querySelector('.ts'); if (s) s.textContent = c.action ? 'To do (' + c.action + ')' : 'To do'; if (c.action) b.setAttribute('data-count', c.action > 99 ? '99+' : c.action); else b.removeAttribute('data-count'); }
  function keyOn(e) { if (e.key === 'Enter' && e.target.id === 'tk-nt') { var g = root.querySelector('[data-go]'); if (g) g.click(); } }
  function openTask(mod, ref) {
    if (mod === 'CX') { if (window.QTSConsultancy && QTSConsultancy.open(ref)) return; return Q.toast('The Consultancy tab is not available for you.'); }   // switches to the Consultancy tab and opens that work order
    if (mod !== 'C2' || !window.QTSConsult) return Q.toast('This task opens from its own tab.');
    V.job = ref;
    QTSConsult.job(root, ref, function () { V.job = ''; render(); load(); }, function () { D = D || null; });
  }
  function onClick(e) {
    if (V.job) return;
    var t = e.target;
    var ap = t.closest('[data-ap]');
    if (ap) {
      var id = ap.dataset.ap, dec = t.closest('[data-dec]'), go = t.closest('[data-go]');
      if (dec) { V.note = id; V.noteFor = dec.dataset.dec; return render(); }
      if (t.closest('[data-cancel]')) { V.note = ''; return render(); }
      if (go) { var nt = ($('tk-nt') || {}).value || ''; if (go.dataset.go === 'Rejected' && !nt.trim()) { Q.toast('Please write a short reason for rejecting.'); return; } return decide(id, go.dataset.go, nt.trim(), go); }
      return;
    }
    var p = t.closest('[data-pick]');
    if (p) { e.stopPropagation(); p.disabled = true; return Q.api('c2Pick', { args: { reqNo: p.dataset.pick } }).then(function () { Q.toast('Picked up: it is in My tasks, due in 24 hours.'); load(); }).catch(function (x) { p.disabled = false; Q.toast(x.message); load(); }); }
    if (t.closest('[data-new]')) { if (!window.QTSConsult) return Q.toast('Loading… try again in a moment.'); return QTSConsult.newLink(load); }
    var o = t.closest('[data-open]'); if (o) { var x = o.dataset.open.split('|'); return openTask(x[0], x.slice(1).join('|')); }
  }
  window.QTSTodo = {
    attach: function (bridge) {
      if (Q) return; Q = bridge;
      var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
      var btn = $('todoTab'); if (btn) btn.hidden = false;
      setTimeout(function () { if (Q.S().token) Q.api('tkHello').then(function (r) { badge(r.counts); }).catch(function () {}); }, 2100);
    },
    show: function () {
      root = $('tab-todo'); if (!root) return;
      root.hidden = false; document.body.classList.add('tk-on');
      if (!root.dataset.wired) { root.dataset.wired = '1'; root.addEventListener('click', onClick); root.addEventListener('keydown', keyOn); root.addEventListener('change', function (e) { if (e.target.id === 'tk-f') { V.all = e.target.value; render(); } }); }
      if (V.job) { V.job = ''; }
      render(); load();
      clearInterval(timer); timer = setInterval(function () { if (!root.hidden && !V.job && !V.note) load(); }, 120000);
    },
    hide: function () { document.body.classList.remove('tk-on'); clearInterval(timer); if (window.QTSConsult) QTSConsult.close(); var r = $('tab-todo'); if (r) r.hidden = true; }
  };
  if (window.QTS) QTSTodo.attach(window.QTS);
})();
