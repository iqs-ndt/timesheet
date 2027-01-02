/* QInsight "Mine to do" (module TK): the task tab every employee sees.
 * Overdue, Approve now (leave / comp-off / claims / advances waiting on me, Approve / Reject right here), My tasks,
 * Waiting on others, Open in my area (responsibles: Amit D, Shreeniwas, Kadambari), All open (Leadership + helpdesk@; by department).
 * Only what is addressed to each person (Amit, 11 Dec 2026, round 3).
 * Tasks come from the modules (Consultancy II, approvals). A Consultancy II task opens its request screen from consult.js inside this tab. */
(function () {
  if (window.QTSTodo) return;
  var Q = null, root = null, D = null, V = { job: '', all: '', view: 'list', act: null, form: null, hist: null }, timer = null, TEAM = null;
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
    '.tk-mod.CX{background:#e8eef4;color:#0e2841}.tk-mod.VR{background:#e0eff5;color:#156082}.tk-mod.LV{background:#e3f3ec;color:#17694a}.tk-mod.CO{background:#efe7f7;color:#5b2d86}.tk-mod.CL,.tk-mod.AD{background:#fdeedd;color:#8a4410}.tk-mod.TS{background:#fbe6e3;color:#9c2f23}' +
    '.tk-ic{display:inline-flex;align-items:center;justify-content:center;width:38px;height:34px;padding:0!important;text-decoration:none}.tk-new{display:inline-flex;align-items:center;gap:6px}' +
    '.tk-mod.TK{background:#fdeedd;color:#8a4410}.tk-btn.lb{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;font-size:13px;min-height:34px}.tk-btn.lb svg{width:16px;height:16px}' +
    '.tk-p.hi{background:#fbe6e3;color:#9c2f23}.tk-p.lo{background:#eef1f5;color:#5a6a7a}.tk-p.ac{background:#e3f3ec;color:#17694a}.tk-p.pe{background:#fdeedd;color:#8a4410}.tk-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;align-items:center}' +
    '.tk-desc{color:#2c3e50;font-size:14px;margin-top:3px;white-space:pre-wrap;word-break:break-word}.tk-hist{width:100%;margin-top:8px;border-top:1px dashed #d5dce4;padding-top:6px;font-size:13px;color:#5a6a7a}.tk-hist div{padding:2px 0}' +
    '.tk-form label{display:block;font-size:12px;color:#5a6a7a;font-weight:700;margin-top:8px}.tk-form input,.tk-form textarea,.tk-form select{width:100%;border:1px solid #c5ced8;border-radius:7px;padding:8px 10px;font-size:15px;font-family:inherit;background:#fff;color:#0e2841}' +
    '.tk-form .tk-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tk-form .tk-three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}@media(max-width:560px){.tk-form .tk-three{grid-template-columns:1fr 1fr}}' +
    '.tk-ppl{max-height:180px;overflow:auto;border:1px solid #c5ced8;border-radius:7px;margin-top:4px}.tk-ppl label{display:flex;gap:8px;align-items:center;margin:0;padding:6px 10px;font-size:14px;color:#0e2841;font-weight:400;border-bottom:1px solid #eef1f5;cursor:pointer}.tk-ppl input{width:auto}.tk-ppl small{color:#5a6a7a;margin-left:auto}' +
    '.tk-seg{display:inline-flex;border:1px solid #c5ced8;border-radius:8px;overflow:hidden}.tk-seg button{border:0;background:#fff;padding:7px 12px;font:inherit;font-size:14px;color:#0e2841;cursor:pointer;display:inline-flex;gap:5px;align-items:center}.tk-seg button.on{background:#0e2841;color:#fff}' +
    '.tk-day{font-weight:700;color:#0e2841;margin:12px 0 2px;padding:3px 8px;border-radius:6px;background:#eef1f5;font-size:14px}.tk-day.today{background:#e97132;color:#0e2841}.tk-day.od{background:#fbe6e3;color:#9c2f23}.tk-ci{display:flex;gap:10px;align-items:center;padding:8px 6px;border-bottom:1px solid #eef1f5}.tk-ci.a{cursor:pointer}.tk-ci .tk-x{flex:1;min-width:0}' +
    '.tk-up{display:flex;gap:10px;align-items:flex-start;padding:8px 4px;border-bottom:1px solid #eef1f5}.tk-up:last-child{border:0}.tk-up .tk-x{flex:1;min-width:0}' +
    '.tk-t.info.cxc{opacity:.78;background:#f6f8fa}.tk-t.info.cxc b{color:#5a6a7a}.tk-p.cn{background:#e3e7ec;color:#4a5866}.tk-p.cw{background:#fbe6e3;color:#9c2f23}.tk-dept{font-size:13px;font-weight:700;color:#5a6a7a;text-transform:uppercase;letter-spacing:.04em;margin:12px 0 2px}.tk-t.info{cursor:default}.tk-t.info:hover{background:none}';
  var MOD = { TK: 'Task', CX: 'Cons.', VR: 'NDT', C2: 'C II', LV: 'Leave', LQ: 'Leave', CO: 'C-off', CL: 'Claim', AD: 'Adv.', TS: 'Log' };
  var SV = function (d) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var IC = { ok: SV('M5 12.5l4.5 4.5L19 7.5'), no: SV('M6 6l12 12M18 6L6 18'), open: SV('M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'),
    cal: SV('M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z'), msg: SV('M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z'),
    clock: SV('M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'), edit: SV('M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4'), clip: SV('M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7'),
    plus: SV('M12 5v14M5 12h14'), bell: SV('M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7zM10 20a2 2 0 0 0 4 0'), list: SV('M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01'), done: SV('M3 12.5l4.5 4.5L15 9.5M10 16l1 1L21 7.5'),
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
    if (t.module === 'TK') return tkRow(t, opt);
    var mod = '<span class="tk-mod ' + esc(t.module) + '">' + esc(MOD[t.module] || t.module) + '</span>';
    if (t.kind === 'info') return '<div class="tk-t info' + (t.cancelled ? ' cxc' : '') + '">' + mod + '<div class="tk-x"><div><b>' + esc(t.title) + '</b></div><div class="tk-m">' + esc(t.customer ? t.customer + ' · ' : '') + esc(t.detail || '') + '</div></div>' + (t.cancelled ? '<span class="tk-p cn">' + esc(t.cancelledLabel || 'Cancelled') + '</span>' : '') + '</div>';
    if (t.approval) {
      var who2 = opt.showOwner || !t.canAct ? ' · with ' + esc(t.ownerName || t.owner || 'manager') : '', open = V.note === t.id && !opt.showOwner;
      return '<div class="tk-t ap" data-ap="' + esc(t.id) + '">' + mod + '<div class="tk-x"><div><b>' + esc(t.title) + '</b></div><div class="tk-m">' + esc(t.ref) + ' · ' + esc(t.detail || '') + who2 + '</div>' +
        (open ? '<div class="tk-note"><input id="tk-nt" placeholder="' + (V.noteFor === 'Rejected' ? 'Reason for rejecting (the ' + (t.module === 'LQ' ? 'admin' : 'employee') + ' sees it)' : 'Note (optional)') + '"><button class="tk-btn sm ' + (V.noteFor === 'Rejected' ? 'no' : 'ok') + '" data-go="' + V.noteFor + '">' + (V.noteFor === 'Rejected' ? 'Reject' : 'Approve') + '</button><button class="tk-btn sm ghost" data-cancel>Cancel</button></div>' : '') + '</div>' +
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
  // ---------- ad-hoc tasks (any employee to any member) ----------
  var PRIO = { High: ['High', 'hi'], Medium: ['Normal', ''], Low: ['Low', 'lo'] };
  function pd(d) { if (!d) return '–'; var p = String(d).slice(0, 10).split('-'), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return +p[2] + ' ' + M[+p[1] - 1] + (p[0] !== String(new Date().getFullYear()) ? ' ' + p[0] : ''); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function lbtn(act, id, icon, label, cls, title) { return '<button class="tk-btn lb ' + (cls || 'ghost') + '" data-tk="' + act + '" data-id="' + esc(id) + '" title="' + esc(title || label) + '" aria-label="' + esc(title || label) + '">' + IC[icon] + '<span>' + label + '</span></button>'; }
  var ACT = { decline: ['Reason for declining (required)', 'Decline', 'no', 1], newdate: ['Why do you need a new date? (required)', 'Ask for new date', 'ok', 1], update: ['Your update or note', 'Add update', 'ok', 1], done: ['Note (optional)', 'Mark done', 'ok', 0], accept: ['Note (optional)', 'Accept', 'ok', 0],
    dapp: ['Note (optional)', 'Approve new date', 'ok', 0], drej: ['Reason (optional, the assignee sees it)', 'Reject new date', 'no', 0], cancel: ['Reason (optional)', 'Cancel task', 'no', 0] };
  function promptBox(t) {
    var a = V.act; if (!a || a.id !== t.todo.id) return '';
    var c = ACT[a.op];
    return '<div class="tk-note" style="flex-wrap:wrap">' + (a.op === 'newdate' ? '<input type="date" id="tk-nd" min="' + today() + '" value="' + esc(a.date || '') + '" style="flex:0 0 160px" aria-label="New date">' : '') +
      '<input id="tk-nt" maxlength="1000" placeholder="' + esc(c[0]) + '" value="' + esc(a.note || '') + '"><button class="tk-btn sm ' + c[2] + '" data-tk="send">' + c[1] + '</button><button class="tk-btn sm ghost" data-tk="xact">Cancel</button></div>';
  }
  function histBox(t) {
    if (!V.hist || V.hist.id !== t.todo.id) return '';
    return '<div class="tk-hist">' + (V.hist.list ? V.hist.list.map(function (h) { return '<div><b>' + esc(h.action) + '</b> · ' + esc(h.by) + ' · ' + esc(h.at) + (h.note ? ' · ' + esc(h.note) : '') + '</div>'; }).join('') : 'Loading…') + '</div>';
  }
  function tkRow(t, opt) {
    var v = t.todo || {}, id = v.id || t.ref, mod = '<span class="tk-mod TK">Task</span>', pr = PRIO[v.priority] || PRIO.Medium;
    var chips = '<div class="tk-chips"><span class="tk-p ' + pr[1] + (pr[1] ? '' : ' tk-n') + '">' + pr[0] + '</span>' +
      (v.effortDays ? '<span class="tk-p tk-n">' + v.effortDays + ' d effort</span>' : '') + (v.ack === 'Pending' ? '<span class="tk-p pe">Not accepted yet</span>' : v.ack === 'Declined' ? '<span class="tk-p tk-od">Declined</span>' : '<span class="tk-p ac">Accepted</span>') +
      (v.newDateStatus === 'Pending' ? '<span class="tk-p pe">New date ' + pd(v.newDate) + ' awaiting approval</span>' : v.newDateStatus === 'Rejected' ? '<span class="tk-p tk-n">New date not approved</span>' : '') +
      (v.refLabel ? '<span class="tk-p tk-n">' + esc(v.refLabel) + '</span>' : '') + (v.refLock ? '<span class="tk-p cw" title="The Consultancy work order this task refers to is locked">OA ' + (v.refLock === 'Closed' ? 'closed' : 'cancelled') + '</span>' : '') + '</div>';
    var file = v.attachment ? '<button class="tk-btn lb ghost" data-tk="file" data-id="' + esc(id) + '" title="Download the attachment" aria-label="Download the attachment">' + IC.clip + '<span>' + esc(v.attachment.name) + '</span></button>' : '';
    var dueP = '<span class="tk-p ' + (t.overdue ? 'tk-od' : 'tk-du') + '">' + (t.overdue ? 'Overdue · ' : 'Due ') + pd(t.due) + '</span>';
    var b = '';
    if (t.step === 'newdate') {
      b = lbtn('dapp', id, 'ok', 'Approve', 'ok', 'Approve the new date') + lbtn('drej', id, 'no', 'Reject', 'no', 'Reject the new date') + lbtn('hist', id, 'clock', 'History');
      return '<div class="tk-t ap tkc" data-tkc="' + esc(id) + '">' + mod + '<div class="tk-x"><div><b>' + esc(t.title) + '</b></div><div class="tk-m">' + esc(t.detail || '') + '</div></div><div class="tk-acts">' + b + '</div>' + promptBox(t) + histBox(t) + '</div>';
    }
    if (t.kind === 'wait') {   // the assigner's view of a task he gave
      b = lbtn('update', id, 'msg', 'Note') + lbtn('edit', id, 'edit', 'Edit') + lbtn('cancel', id, 'no', 'Cancel task', 'ghost', 'Cancel this task') + lbtn('hist', id, 'clock', 'History');
      return '<div class="tk-t ap tkc" data-tkc="' + esc(id) + '">' + mod + '<div class="tk-x"><div><b>' + esc(t.title) + '</b></div><div class="tk-m">' + esc(t.detail || '') + '</div>' + (v.description ? '<div class="tk-desc">' + esc(v.description) + '</div>' : '') + chips + (file ? '<div class="tk-chips">' + file + '</div>' : '') + '</div>' +
        '<div class="tk-acts">' + dueP + '</div><div class="tk-acts" style="width:100%;justify-content:flex-start">' + b + '</div>' + promptBox(t) + histBox(t) + '</div>';
    }
    if (t.ack === 'Pending' || v.ack === 'Pending') b += lbtn('accept', id, 'ok', 'Accept', 'ok') + lbtn('decline', id, 'no', 'Decline', 'no');
    b += lbtn('newdate', id, 'cal', 'New date') + lbtn('update', id, 'msg', 'Update') + lbtn('done', id, 'done', 'Done', v.ack === 'Pending' ? 'ghost' : 'ok') + lbtn('hist', id, 'clock', 'History');
    if (v.isAssigner) b += lbtn('edit', id, 'edit', 'Edit') + lbtn('cancel', id, 'no', 'Cancel task', 'ghost', 'Cancel this task');
    return '<div class="tk-t ap tkc" data-tkc="' + esc(id) + '">' + mod + '<div class="tk-x"><div><b>' + esc(t.title) + '</b></div><div class="tk-m">' + esc(t.detail || '') + '</div>' + (v.description ? '<div class="tk-desc">' + esc(v.description) + '</div>' : '') + chips + (file ? '<div class="tk-chips">' + file + '</div>' : '') + '</div>' +
      '<div class="tk-acts">' + dueP + '</div><div class="tk-acts" style="width:100%;justify-content:flex-start">' + b + '</div>' + promptBox(t) + histBox(t) + '</div>';
  }
  function updatesCard() {
    var u = D.updates || []; if (!u.length) return '';
    var ic = { Accepted: 'ok', Declined: 'no', 'New date suggested': 'cal', Update: 'msg', Done: 'done' };
    return '<div class="tk-card hot"><div class="tk-row" style="margin-bottom:4px"><h3>' + IC.bell + ' Updates</h3><span class="tk-m">' + u.length + ' new</span><span class="tk-sp"></span><button class="tk-btn sm ghost" data-tk="seenall">Mark all seen</button></div>' +
      u.map(function (x) { return '<div class="tk-up"><span class="tk-mod TK" style="width:36px;height:36px">' + (IC[ic[x.action] || 'msg']) + '</span><div class="tk-x"><div><b>' + esc(x.by) + '</b> · ' + esc(x.action) + '</div><div class="tk-m">' + esc(x.title) + (x.note ? ' · ' + esc(x.note) : '') + ' · ' + esc(x.at) + '</div></div><button class="tk-btn sm ghost tk-ic" data-tk="seen" data-id="' + esc(x.id) + '" title="Mark as seen" aria-label="Mark as seen">' + IC.ok + '</button></div>'; }).join('') + '</div>';
  }
  function formCard() {
    var F = V.form; if (!F) return '';
    var team = TEAM ? TEAM.team : [], sel = F.assignees || [], edit = F.mode === 'edit';
    var ppl = !TEAM ? '<div class="tk-empty">Loading people…</div>' : '<div class="tk-ppl" id="tk-ppl">' + team.map(function (m) {
      var on = sel.indexOf(m.email) >= 0;
      return '<label data-q="' + esc((m.name + ' ' + m.dept).toLowerCase()) + '"><input type="' + (edit ? 'radio' : 'checkbox') + '" name="tk-p" data-ff="p" value="' + esc(m.email) + '"' + (on ? ' checked' : '') + '>' + esc(m.name) + (m.me ? ' (me)' : '') + '<small>' + esc(m.dept) + '</small></label>'; }).join('') + '</div>';
    var refs = TEAM && TEAM.refs && TEAM.refs.length ? '<label>Link to a Consultancy job (optional)</label><select data-ff="ref"><option value="">None</option>' + TEAM.refs.map(function (r) { return '<option value="' + esc(r.id) + '"' + (F.ref === r.id ? ' selected' : '') + '>' + esc(r.label) + '</option>'; }).join('') + '</select>' : '';
    return '<div class="tk-card hot tk-form"><div class="tk-row"><h3>' + IC.plus + ' ' + (edit ? 'Edit task' : 'Assign a task') + '</h3><span class="tk-sp"></span><button class="tk-btn sm ghost tk-ic" data-tk="formcancel" title="Close" aria-label="Close">' + IC.no + '</button></div>' +
      '<label>Task *</label><input data-ff="title" maxlength="120" value="' + esc(F.title) + '" placeholder="What needs to be done?">' +
      '<label>Details</label><textarea data-ff="details" rows="3" maxlength="2000" placeholder="Anything the person should know">' + esc(F.details) + '</textarea>' +
      '<div class="tk-three"><div><label>Deadline *</label><input type="date" data-ff="date" min="' + today() + '" value="' + esc(F.date) + '"></div><div><label>Priority</label><select data-ff="priority">' +
      [['High', 'High'], ['Medium', 'Normal'], ['Low', 'Low']].map(function (o) { return '<option value="' + o[0] + '"' + (F.priority === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
      '<div><label>Effort (days)</label><input type="number" data-ff="effort" min="0" step="0.25" inputmode="decimal" placeholder="e.g. 0.5" value="' + esc(F.effort) + '"></div></div>' +
      '<label>' + (edit ? 'For' : 'For (pick one or more) *') + '</label>' + (TEAM ? '<input data-ff="q" placeholder="Search people" autocomplete="off" style="margin-bottom:0">' : '') + ppl + refs +
      (edit ? '' : '<label>Attachment (optional, up to 10 MB)</label><div class="tk-row"><input type="file" data-ff="file" style="flex:1">' + (F.att ? '<span class="tk-m">' + esc(F.att.name) + '</span>' : '') + '</div>') +
      '<div class="tk-row" style="margin-top:12px"><button class="tk-btn tk-new" data-tk="formsend"' + (F.busy ? ' disabled' : '') + '>' + IC.ok + '<span>' + (edit ? 'Save changes' : 'Send task') + '</span></button><button class="tk-btn ghost" data-tk="formcancel">Cancel</button>' + (edit ? '' : '<span class="tk-m">The person gets an email with a calendar invite.</span>') + '</div></div>';
  }
  function calCard() {
    var C = V.cal; if (!C) return '<div class="tk-card"><div class="tk-empty">Loading your calendar…</div></div>';
    var td = today(), g = {}, order = [], M = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    C.items.forEach(function (i) { var k = i.overdue ? 'od' : i.date; if (!g[k]) { g[k] = []; order.push(k); } g[k].push(i); });
    if (!g[td]) { g[td] = []; order.push(td); }   // today is always listed
    order.sort(function (a, b) { return a === 'od' ? -1 : b === 'od' ? 1 : a < b ? -1 : 1; });
    var kind = { task: ['TK', 'Task'], act: ['CX', 'Cons.'], leave: ['LV', 'Leave'] };
    var body = order.length ? order.map(function (k) {
      var d = k === 'od' ? null : new Date(k + 'T00:00:00'), head = k === 'od' ? 'Overdue' : (k === td ? 'Today · ' : '') + M[d.getDay()] + ' ' + pd(k);
      return '<div class="tk-day ' + (k === td ? 'today' : k === 'od' ? 'od' : '') + '">' + head + '</div>' + (g[k].length ? '' : '<div class="tk-m" style="padding:6px">Nothing planned</div>') + g[k].map(function (i) {
        var kd = kind[i.kind] || kind.task;
        return '<div class="tk-ci' + (i.kind === 'act' ? ' a' : '') + '"' + (i.kind === 'act' ? ' data-open="CX|' + esc(i.ref) + '"' : '') + '><span class="tk-mod ' + kd[0] + '" style="width:38px;height:38px;font-size:12px">' + kd[1] + '</span><div class="tk-x"><div><b>' + esc(i.title) + '</b></div><div class="tk-m">' + esc(i.sub || '') + (i.overdue ? ' · due ' + pd(i.due) : '') + '</div></div></div>';
      }).join('');
    }).join('') : '';
    return '<div class="tk-card"><div class="tk-row" style="margin-bottom:4px"><h3>' + IC.cal + ' My calendar · next 30 days</h3><span class="tk-sp"></span><span class="tk-m">' + pd(C.from) + ' – ' + pd(C.to) + '</span></div>' + body + '</div>';
  }
  function tkApply(r, msg) { if (r.mine) { D = fresh(r.mine); badge(D.counts); } V.act = null; if (msg) Q.toast(msg); render(); }
  function tkFail(x) { Q.toast(x && x.message || 'Something went wrong'); load(); }
  function loadTeam() { if (TEAM) return Promise.resolve(); return Q.api('tkTeam').then(function (r) { TEAM = r; }).catch(function (x) { Q.toast(x.message); }); }
  function loadCal() { return Q.api('tkCal', { args: { days: 30 } }).then(function (r) { V.cal = r; render(); }).catch(function (x) { Q.toast(x.message); }); }
  function openForm(F) { V.form = F; V.view = 'list'; render(); loadTeam().then(function () { render(); var t = root.querySelector('[data-ff=title]'); if (t) t.focus(); }); }
  function newForm() { return { mode: 'new', id: '', title: '', details: '', date: '', priority: 'Medium', effort: '', assignees: [], ref: '', att: null }; }
  function findTodo(id) { var f = null; [D.action, D.waiting].forEach(function (l) { (l || []).forEach(function (t) { if (!f && t.todo && t.todo.id === id) f = t.todo; }); }); return f; }
  function ffSync(el) {
    var F = V.form; if (!F || !el.dataset) return false; var k = el.dataset.ff; if (!k) return false;
    if (k === 'p') { if (F.mode === 'edit') F.assignees = [el.value]; else { var i = F.assignees.indexOf(el.value); if (el.checked && i < 0) F.assignees.push(el.value); if (!el.checked && i >= 0) F.assignees.splice(i, 1); } }
    else if (k === 'q') { var q = el.value.toLowerCase(); [].forEach.call(root.querySelectorAll('#tk-ppl label'), function (l) { l.style.display = !q || l.dataset.q.indexOf(q) >= 0 ? '' : 'none'; }); }
    else if (k === 'file') { var f = el.files[0]; if (!f) { F.att = null; return true; } if (f.size > 10 * 1024 * 1024) { el.value = ''; Q.toast('Please keep the file under 10 MB.'); return true; }
      var rd = new FileReader(); rd.onload = function () { F.att = { name: f.name, data: String(rd.result).split(',')[1] || '' }; render(); }; rd.readAsDataURL(f); }
    else F[k] = el.value;
    return true;
  }
  function formSend() {
    var F = V.form; if (!F || F.busy) return;
    if (!F.title.trim()) return Q.toast('Give the task a title.'); if (!F.date) return Q.toast('Pick a deadline.'); if (!F.assignees.length) return Q.toast('Pick who the task is for.');
    F.busy = true; render();
    var p = F.mode === 'edit' ? Q.api('tkTodoEdit', { args: { id: F.id, title: F.title, details: F.details, date: F.date, priority: F.priority, effort: F.effort, assignee: F.assignees[0] } })
      : Q.api('tkTodoNew', { args: { title: F.title, details: F.details, date: F.date, priority: F.priority, effort: F.effort, assignees: F.assignees, refName: F.ref, att: F.att || undefined } });
    return p.then(function (r) { V.form = null; tkApply(r, F.mode === 'edit' ? 'Task updated' : 'Task sent to ' + (r.created.length === 1 ? r.created[0].allocatedToName : r.created.length + ' people') + '. They have been emailed.'); })
      .catch(function (x) { F.busy = false; Q.toast(x.message); render(); });
  }
  function actSend() {
    var a = V.act; if (!a) return; var c = ACT[a.op], note = (($('tk-nt') || {}).value || '').trim(), date = ($('tk-nd') || {}).value || '';
    if (c[3] && !note) return Q.toast(a.op === 'update' ? 'Write the update.' : 'Please give a reason.');
    if (a.op === 'newdate' && !date) return Q.toast('Pick the new date.');
    var req = a.op === 'dapp' || a.op === 'drej' ? Q.api('tkTodoDate', { args: { id: a.id, decision: a.op === 'dapp' ? 'Approved' : 'Rejected', note: note } })
      : a.op === 'cancel' ? Q.api('tkTodoEdit', { args: { id: a.id, cancel: true, note: note } }) : Q.api('tkTodoAct', { args: { id: a.id, op: a.op, note: note, date: date } });
    var btn = root.querySelector('[data-tk=send]'); if (btn) { btn.disabled = true; }
    return req.then(function (r) { tkApply(r, { accept: 'Accepted', decline: 'Declined', newdate: 'New date sent to the assigner for approval', update: 'Update added', done: 'Marked done', dapp: 'New date approved', drej: 'New date rejected', cancel: 'Task cancelled' }[a.op]); }).catch(tkFail);
  }
  function tkClick(el) {
    var act = el.dataset.tk, id = el.dataset.id;
    if (act === 'assign') return openForm(newForm());
    if (act === 'formcancel') { V.form = null; return render(); }
    if (act === 'formsend') return formSend();
    if (act === 'list') { V.view = 'list'; return render(); }
    if (act === 'cal') { V.view = 'cal'; V.form = null; render(); return loadCal(); }
    if (act === 'xact') { V.act = null; return render(); }
    if (act === 'send') return actSend();
    if (act === 'seen') return Q.api('tkTodoSeen', { args: { ids: [id] } }).then(function (r) { tkApply(r); }).catch(tkFail);
    if (act === 'seenall') return Q.api('tkTodoSeen', { args: { all: true } }).then(function (r) { tkApply(r); }).catch(tkFail);
    if (act === 'hist') { if (V.hist && V.hist.id === id) { V.hist = null; return render(); } V.hist = { id: id, list: null }; render(); return Q.api('tkTodoGet', { args: { id: id } }).then(function (r) { V.hist = { id: id, list: r.history }; render(); }).catch(tkFail); }
    if (act === 'file') return Q.api('tkTodoFile', { args: { id: id } }).then(function (r) { var f = r.file, bin = atob(f.b64), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u8], { type: f.mime || 'application/octet-stream' })); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }).catch(tkFail);
    if (act === 'edit') { var t = findTodo(id); if (!t) return; return openForm({ mode: 'edit', id: id, title: t.title, details: t.description, date: t.date, priority: t.priority, effort: t.effortDays || '', assignees: [t.allocatedTo], ref: t.referenceName, att: null }); }
    if (ACT[act]) { V.act = { id: id, op: act }; render(); var n = $('tk-nt'); if (n) n.focus(); }
  }
  function render() {
    if (!root) return;
    if (V.job) return;
    if (!D) { root.innerHTML = '<div class="tk"><h2>Mine to do</h2><div class="rule"></div>' + (window.QScan ? QScan.html('Loading your tasks…') : '<div class="tk-empty">Loading your tasks…</div>') + '</div>'; return; }
    var all = D.all ? D.all.filter(function (t) { return !V.all || t.step === V.all || (V.all === 'overdue' && t.overdue); }) : null;
    var tasks = D.tasks || D.action, nothing = !D.action.length;
    root.innerHTML = '<div class="tk"><div class="tk-row"><div><h2>Mine to do</h2><div class="tk-m">' + esc([D.me.name, D.me.desig, D.me.dept].filter(String).join(' · ')) + '</div></div><span class="tk-sp"></span><button class="tk-btn tk-new" data-tk="assign" title="Give a task to a colleague" aria-label="Assign task">' + IC.plus + '<span>Assign task</span></button><button class="tk-btn tk-new ghost" data-new title="New pre-requisite form link for a customer" aria-label="New prerequisite-form link">' + IC.link + '<span>Link</span></button></div><div class="rule"></div>' +
      '<div class="tk-row" style="margin-bottom:12px"><div class="tk-seg" role="group" aria-label="View"><button data-tk="list" class="' + (V.view === 'list' ? 'on' : '') + '">' + IC.list + ' List</button><button data-tk="cal" class="' + (V.view === 'cal' ? 'on' : '') + '">' + IC.cal + ' My calendar</button></div></div>' +
      formCard() + (V.view === 'cal' ? calCard() : '') + (V.view === 'cal' ? '' : updatesCard() +
      '<div class="tk-k"><div class="tk-kpi red"><b>' + (D.overdue || []).length + '</b><span>Overdue</span></div><div class="tk-kpi or"><b>' + (D.approve || []).length + '</b><span>Approve now</span></div>' +
      '<div class="tk-kpi"><b>' + tasks.length + '</b><span>My tasks</span></div><div class="tk-kpi"><b>' + D.waiting.length + '</b><span>Waiting on others</span></div></div>' +
      (nothing ? '<div class="tk-card hot"><div class="tk-empty">Nothing waiting for you. 👍</div></div>' : '') +
      section('Overdue', D.overdue || [], {}, 'red') +
      section('Approve now', D.approve || [], {}, true) +
      section('My tasks', tasks, {}, true) +
      section('Waiting on others', D.waiting, { showOwner: true }) +
      (D.cancelled && D.cancelled.length ? '<div class="tk-card"><div class="tk-row" style="margin-bottom:4px"><h3>Cancelled · for information</h3><span class="tk-m">' + D.cancelled.length + '</span></div><div class="tk-m" style="margin-bottom:4px">Sales cancelled (or closed) these orders. Nothing is to be done; they stay here for 7 days.</div>' + D.cancelled.map(function (t) { return row(t, {}); }).join('') + '</div>' : '') +
      (D.area ? '<div class="tk-card"><div class="tk-row" style="margin-bottom:4px"><h3>Open in my area · ' + esc(D.me.area) + '</h3><span class="tk-m">' + D.area.length + '</span></div>' + (D.area.length ? byDept(D.area) : '<div class="tk-empty">No open items.</div>') + '</div>' : '') +
      (all ? '<div class="tk-card"><div class="tk-row" style="margin-bottom:4px"><h3>All open</h3><span class="tk-m">' + all.length + '</span><span class="tk-sp"></span><select id="tk-f" style="width:auto;min-height:32px;border:1px solid #c5ced8;border-radius:7px"><option value="">Everything</option>' +
        [['overdue', 'Overdue'], ['approve', 'Approvals (leave, comp-off, claims)'], ['form', 'Waiting for customer form'], ['link', 'Link the OA (sales)'], ['assign', 'To assign'], ['draft', 'Drafting'], ['approval', 'With customer'], ['payment', 'Waiting for payment'], ['ship', 'Print / sign / dispatch'], ['deliver', 'Confirm delivery']]
          .map(function (x) { return '<option value="' + x[0] + '"' + (V.all === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
        (all.length ? byDept(all) : '<div class="tk-empty">No open tasks.</div>') + '</div>' : '')) + '</div>';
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
      V.note = ''; D = fresh(r.mine); badge(D.counts); render(); Q.toast((decision === 'Approved' ? 'Approved: ' : 'Rejected: ') + r.done.title + (/^LQ:/.test(r.done.id) ? '.' : '. The employee has been emailed.'));
    }).catch(function (x) { if (btn) { btn.disabled = false; btn.textContent = decision === 'Approved' ? 'Approve' : 'Reject'; } Q.toast(x.message); if (x.code === 'TK_GONE') { V.note = ''; load(); } });
  }
  var lastLoad = 0;
  function softLoad() {   // the tab comes back to the front: refresh at once, at most once per 15 s, and never while someone is typing a note or a form
    if (!root || root.hidden || document.hidden || !D || V.job || V.note || V.act || V.form || Date.now() - lastLoad < 15000) return;
    load();
  }
  function onVisible() { if (!document.hidden) softLoad(); }
  function load() { lastLoad = Date.now(); return Q.api('tkMine').then(function (r) { D = fresh(r); badge(D.counts); render(); }).catch(function (e) { Q.toast(e.message); }); }
  /* Home (home.js) shows the same list, and leaves the departments' own work out for Leadership */
  function fresh(r) { if (!window.QTSHome) return r; r = QTSHome.clean(r); setTimeout(function () { QTSHome.got(r); }, 0); return r; }
  function badge(c) { var b = $('todoTab'); if (!b || !c) return; var n = (c.action || 0) + (c.updates || 0), s = b.querySelector('.ts'); if (s) s.textContent = n ? 'To do (' + n + ')' : 'To do'; if (n) b.setAttribute('data-count', n > 99 ? '99+' : n); else b.removeAttribute('data-count'); }
  function keyOn(e) { if (e.key === 'Enter' && e.target.id === 'tk-nt') { var g = root.querySelector('[data-go],[data-tk=send]'); if (g) g.click(); } }
  function openTask(mod, ref) {
    if (mod === 'VR') return window.QTSNdt ? QTSNdt.open(ref) : Q.toast('Loading… try again in a moment.');
    if (mod === 'CX') { if (window.QTSConsultancy && QTSConsultancy.open(ref)) return; return Q.toast('The Consultancy tab is not available for you.'); }   // switches to the Consultancy tab and opens that work order
    if (mod !== 'C2' || !window.QTSConsult) return Q.toast('This task opens from its own tab.');
    V.job = ref;
    QTSConsult.job(root, ref, function () { V.job = ''; render(); load(); }, function () { D = D || null; });
  }
  function onClick(e) {
    if (V.job) return;
    var t = e.target;
    var tkb = t.closest('[data-tk]'); if (tkb && root.contains(tkb)) return tkClick(tkb);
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
    if (t.closest('[data-new]')) { if (!window.QTSConsult) return Q.toast('Loading… try again in a moment.'); var cons = function () { QTSConsult.newLink(load); }; return window.QTSNdt && QTSNdt.role() && QTSNdt.role() !== 'lead' ? QTSNdt.link(cons) : cons(); }
    var o = t.closest('[data-open]'); if (o) { var x = o.dataset.open.split('|'); return openTask(x[0], x.slice(1).join('|')); }
  }
  window.QTSTodo = {
    setBadge: badge,
    attach: function (bridge) {
      if (Q) return; Q = bridge;
      var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
      var btn = $('todoTab'); if (btn) btn.hidden = false;
      if (!window.QTSHome) setTimeout(function () { if (Q.S().token) Q.api('tkHello').then(function (r) { badge(r.counts); }).catch(function () {}); }, 2100);
    },
    show: function () {
      root = $('tab-todo'); if (!root) return;
      root.hidden = false; document.body.classList.add('tk-on');
      if (!root.dataset.wired) { root.dataset.wired = '1'; root.addEventListener('click', onClick); root.addEventListener('keydown', keyOn); root.addEventListener('input', function (e) { if (V.form && e.target.dataset && e.target.dataset.ff && e.target.dataset.ff !== 'file') ffSync(e.target); else if (V.act && e.target.id === 'tk-nt') V.act.note = e.target.value; else if (V.act && e.target.id === 'tk-nd') V.act.date = e.target.value; }); root.addEventListener('change', function (e) { if (e.target.id === 'tk-f') { V.all = e.target.value; render(); } else if (V.form && e.target.dataset && e.target.dataset.ff) ffSync(e.target); }); }
      if (V.job) { V.job = ''; }
      render(); load();
      if (!window.__tkVis) { window.__tkVis = 1; document.addEventListener('visibilitychange', onVisible); window.addEventListener('focus', onVisible); }
      clearInterval(timer); timer = setInterval(function () { if (!root.hidden && !V.job && !V.note && !V.act && !V.form) load(); }, 120000);
    },
    hide: function () { document.body.classList.remove('tk-on'); clearInterval(timer); if (window.QTSConsult) QTSConsult.close(); var r = $('tab-todo'); if (r) r.hidden = true; }
  };
  if (window.QTS) QTSTodo.attach(window.QTS);
})();
