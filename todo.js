/* QInsight "Mine to do" (module TK): the task tab every employee sees.
 * Action needed (mine), Team pool (my department), Waiting on others, My team (managers), All open tasks (leadership, marketing@, Kadambari, Amit D, Shreeniwas).
 * Tasks come from the modules (Consultancy II now). A Consultancy II task opens its request screen from consult.js inside this tab. */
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
    '.tk-kpi.red{border-color:#c0392b}.tk-empty{color:#5a6a7a;padding:10px 4px}';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function due(t) {
    if (t.overdue) return '<span class="tk-p tk-od">Overdue</span>';
    if (!t.due) return '';
    var h = Math.round((new Date(String(t.due).replace(' ', 'T')).getTime() - Date.now()) / 36e5);
    return '<span class="tk-p tk-du">Due in ' + (h > 0 ? h : '<1') + ' h</span>';
  }
  function row(t, opt) {
    opt = opt || {};
    var who = opt.showOwner ? (t.ownerName || (t.owner ? t.owner : 'Not assigned')) : '';
    return '<div class="tk-t" data-open="' + esc(t.module) + '|' + esc(t.ref) + '"><span class="tk-mod">' + esc(t.module === 'C2' ? 'C II' : t.module) + '</span><div class="tk-x"><div><b>' + esc(t.title) + '</b></div>' +
      '<div class="tk-m">' + esc(t.customer || '') + ' · ' + esc(t.detail || '') + (who ? ' · ' + esc(who) : '') + '</div></div>' + due(t) +
      (opt.pick && t.canPick ? '<button class="tk-btn sm" data-pick="' + esc(t.ref) + '">Pick up</button>' : '') + '</div>';
  }
  function section(title, list, opt, hot, emptyTxt) {
    if (!list || (!list.length && !emptyTxt)) return '';
    return '<div class="tk-card' + (hot ? ' hot' : '') + '"><div class="tk-row" style="margin-bottom:4px"><h3>' + title + '</h3><span class="tk-m">' + list.length + '</span></div>' +
      (list.length ? list.map(function (t) { return row(t, opt); }).join('') : '<div class="tk-empty">' + emptyTxt + '</div>') + '</div>';
  }
  function render() {
    if (!root) return;
    if (V.job) return;
    if (!D) { root.innerHTML = '<div class="tk"><h2>Mine to do</h2><div class="rule"></div>' + (window.QScan ? QScan.html('Loading your tasks…') : '<div class="tk-empty">Loading your tasks…</div>') + '</div>'; return; }
    var all = D.all ? D.all.filter(function (t) { return !V.all || t.step === V.all || (V.all === 'overdue' && t.overdue); }) : null;
    root.innerHTML = '<div class="tk"><div class="tk-row"><div><h2>Mine to do</h2><div class="tk-m">' + esc([D.me.name, D.me.desig, D.me.dept].filter(String).join(' · ')) + '</div></div><span class="tk-sp"></span><button class="tk-btn" data-new>+ New prerequisite link</button></div><div class="rule"></div>' +
      '<div class="tk-k"><div class="tk-kpi"><b>' + D.action.length + '</b><span>Action needed</span></div><div class="tk-kpi red"><b>' + D.counts.overdue + '</b><span>Overdue</span></div>' +
      '<div class="tk-kpi"><b>' + D.pool.length + '</b><span>Team pool</span></div><div class="tk-kpi"><b>' + D.waiting.length + '</b><span>Waiting on others</span></div></div>' +
      section('Action needed', D.action, {}, true, 'Nothing waiting for you. 👍') +
      section('Team pool · ' + esc(D.me.dept || 'my department'), D.pool, { pick: true, showOwner: true }) +
      section('Waiting on others', D.waiting, { showOwner: true }) +
      (D.me.manager || D.me.full ? section('My team', D.team, { showOwner: true }) : '') +
      (all ? '<div class="tk-card"><div class="tk-row" style="margin-bottom:4px"><h3>All open tasks</h3><span class="tk-m">' + all.length + '</span><span class="tk-sp"></span><select id="tk-f" style="width:auto;min-height:32px;border:1px solid #c5ced8;border-radius:7px"><option value="">All steps</option>' +
        [['overdue', 'Overdue'], ['form', 'Waiting for customer form'], ['link', 'Link the OA (sales)'], ['assign', 'To assign'], ['draft', 'Drafting'], ['approval', 'With customer'], ['payment', 'Waiting for payment'], ['ship', 'Print / sign / dispatch'], ['deliver', 'Confirm delivery']]
          .map(function (x) { return '<option value="' + x[0] + '"' + (V.all === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
        (all.length ? all.map(function (t) { return row(t, { showOwner: true }); }).join('') : '<div class="tk-empty">No open tasks.</div>') + '</div>' : '') + '</div>';
  }
  function load() { return Q.api('tkMine').then(function (r) { D = r; badge(r.counts); render(); }).catch(function (e) { Q.toast(e.message); }); }
  function badge(c) { var b = $('todoTab'); if (!b || !c) return; var s = b.querySelector('.ts'); if (s) s.textContent = c.action ? 'To do (' + c.action + ')' : 'To do'; }
  function openTask(mod, ref) {
    if (mod !== 'C2' || !window.QTSConsult) return Q.toast('This task opens from its own tab.');
    V.job = ref;
    QTSConsult.job(root, ref, function () { V.job = ''; render(); load(); }, function () { D = D || null; });
  }
  function onClick(e) {
    if (V.job) return;
    var t = e.target;
    var p = t.closest('[data-pick]');
    if (p) { e.stopPropagation(); p.disabled = true; return Q.api('c2Pick', { args: { reqNo: p.dataset.pick } }).then(function () { Q.toast('Picked up: it is in your Action needed, due in 24 hours.'); load(); }).catch(function (x) { p.disabled = false; Q.toast(x.message); load(); }); }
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
      if (!root.dataset.wired) { root.dataset.wired = '1'; root.addEventListener('click', onClick); root.addEventListener('change', function (e) { if (e.target.id === 'tk-f') { V.all = e.target.value; render(); } }); }
      if (V.job) { V.job = ''; }
      render(); load();
      clearInterval(timer); timer = setInterval(function () { if (!root.hidden && !V.job) load(); }, 120000);
    },
    hide: function () { document.body.classList.remove('tk-on'); clearInterval(timer); if (window.QTSConsult) QTSConsult.close(); var r = $('tab-todo'); if (r) r.hidden = true; }
  };
  if (window.QTS) QTSTodo.attach(window.QTS);
})();
