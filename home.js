/* Home page of the employee app (module QH): today's timesheet, what needs this person now, and only their own menus, each with its name and sections.
 * Replaces the row of icons: phones get four fixed buttons (Home, My day, To do, All menus), desktops a foldable side menu inside each menu.
 * The old .tabs buttons stay in the page, hidden: each module still shows or hides its own button there, and this file reads them. So access rights are unchanged.
 * Rules from Amit, 31 Dec 2026: Leadership sees the department dashboards only and no department items in Mine to do; Log my day is hidden for Leadership and
 * HelpDesk unless they switch it on; birthdays and anniversaries only for HR, Admin and Leadership. */
(function () {
  'use strict';
  if (window.QTSHome) return;
  var Q = null, MINE = null, mineAt = 0, busy = false, ov = '', q = '', ex = {}, sure = '', step = '', copied = false, sureT = 0, rel = -1, relWhy = '', relBusy = false, wired = false, lastTab = '', FULL_W = 1560;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fill(p) { return '<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="' + p + '"/></svg>'; }
  function line(p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; }
  var I = { home: fill('M12 3 2.5 11h2.7v9h5v-6h3.6v6h5v-9h2.7L12 3Z'), all: fill('M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z'), find: line('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4'), rt: line('M9 5l7 7-7 7'), back: line('M15 5l-7 7 7 7'), x: line('M6 6l12 12M18 6L6 18'),
    acc: fill('M4 3h16v18H4V3Zm2 2v3h12V5H6Zm0 5v2.5h3V10H6Zm4.5 0v2.5h3V10h-3Zm4.5 0v2.5h3V10h-3ZM6 14.5V17h3v-2.5H6Zm4.5 0V17h3v-2.5h-3Zm4.5 0V19h3v-4.5h-3Z'),
    adm: fill('M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0 9.5c-3.7 0-7 1.8-7 4.5v2h14v-2c0-2.7-3.3-4.5-7-4.5Zm8-1.5a3 3 0 1 0 0-6 3 3 0 0 0-1 .2 5.5 5.5 0 0 1 0 5.6c.3.1.6.2 1 .2Zm.3 1.5c1.1 1.1 1.7 2.6 1.7 4.5h3v-1c0-2-2-3.4-4.7-3.5Z'),
    lead: fill('M4 20V11h4v9H4Zm6 0V4h4v16h-4Zm6 0v-6h4v6h-4Z'), hd: fill('M12 3a8 8 0 0 0-8 8v6a2 2 0 0 0 2 2h2v-7H6v-1a6 6 0 0 1 12 0v1h-2v7h1.5a2 2 0 0 1-1.5.8h-3V21h3a4 4 0 0 0 4-4v-6a8 8 0 0 0-8-8Z') };
  var GR = { me: 'My work', biz: 'Departments', co: 'Company' };

  // ---------- who is this ----------
  function S() { return Q ? Q.S() : {}; }
  function dept() { return String((S().profile || {}).dept || ''); }
  function full() { return !!(S().homeMe && S().homeMe.full); }                                   // Leadership or HelpDesk, as Mine to do knows them
  function isHD() { return /help\s*desk/i.test(((S().profile || {}).name || '') + ' ' + ((S().profile || {}).email || '')); }
  function lead() { return full() && !isHD(); }
  function priv() { return !!(S().profile || {}).priv; }
  function noLog() { var v = S().homeLog; return full() && !(v === undefined ? priv() : v); }   // private logs (QT-1): shown unless switched off
  function people() { return full() || /admin|\bhr\b|human resource/i.test(dept()); }              // may see birthdays and anniversaries

  // ---------- menus: [tab] or [link], section = [name, selector to press inside that menu] ----------
  function nav(tab, v) { return '#tab-' + tab + ' [data-act="' + (tab === 'orders' ? 'nav' : 'go') + '"][data-v="' + v + '"]'; }
  function menus() {
    var s = S(), L = [], role = s.oaRole, tabBtn = function (t) { return document.querySelector('.tabs [data-tab="' + t + '"]'); };
    function add(id, name, g, info, kw, sec) { var b = tabBtn(id); if (!b || b.hidden) return; var v = b.querySelector('svg'); L.push({ id: id, n: name, g: g, i: v ? v.outerHTML : '', d: info, k: kw, s: sec || [] }); }
    function link(id, name, info, kw, href, ic) { L.push({ id: id, n: name, g: 'co', i: ic, d: info, k: kw, s: [], href: href }); }
    var c = s.co || {}, bal = leaveBal(), cl = openClaims(), day = Q.day();
    if (!noLog()) add('log', 'Log my day', 'me', day.off ? day.off : day.done ? 'Submitted for today' : day.h + ' of ' + day.goal + ' hours logged', 'timesheet hours daily log today');
    add('todo', 'Mine to do', 'me', todoN() ? todoN() + ' waiting for you' : 'Tasks and approvals', 'approve approval pending task work', [['My tasks', '#tab-todo [data-tk="list"]'], ['My calendar', '#tab-todo [data-tk="cal"]'], ['Assign a task', '#tab-todo [data-tk="assign"]']]);
    add('co', 'Leave & Comp-off', 'me', full() || bal == null ? 'Apply and see balance' : bal + ' leave day' + (bal === 1 ? '' : 's') + ' left', 'holiday absent apply leave compoff balance');
    add('claims', 'Claims', 'me', cl ? cl + ' waiting for approval or payment' : 'Travel, expenses, advances', 'conveyance outstation expense money daily allowance bill travel advance', [['My claims', ''], ['Monthly conveyance', '#tab-claims [data-act="new"][data-kind="local"]'], ['Outstation conveyance', '#tab-claims [data-act="new"][data-kind="outstation"]'], ['Advance request', '#tab-claims [data-act="new"][data-kind="advance"]']]);
    if (!noLog()) add('hist', 'My history', 'me', 'My last 30 days', 'past days timesheet');
    if (priv()) add('priv', 'Our logs', 'me', 'Private: only the two of you', 'private log colleague days');
    add('consultancy', 'Consultancy', 'biz', lead() ? 'Dashboard' : 'Work orders and procedures', 'level iii asme procedure work order', lead() ? [] : [['Dashboard', cx('dash')], ['Work orders', cx('wo')], ['Templates', cx('tpl')], ['Level III', cx('l3')]]);
    add('ndt', 'Inspection & NDT', 'biz', s.vrRole === 'lead' ? 'Dashboard' : s.vrRole === 'member' ? 'My visits and reports' : 'Visits, reports, invoicing', 'ndt visit report inspection invoice schedule delegate calibration ut mt pt vt', vrSec(s.vrRole));
    var tv = !window.QTSTraining || QTSTraining.viewOnly(), tl = function (l) { return '#tab-training [data-act="calv"][data-l="' + l + '"]'; };
    add('training', 'Training', 'biz', tv ? 'Calendar, batches and faculty' : 'Batches and certificates', 'course candidate batch certificate calendar faculty trainer schedule', tv ? [['Calendar', tl('')], ['List of batches', tl('1')], ['Assigned faculty', tl('fac')]] : [['Calendar', nav('training', 'home')], ['Course Management', nav('training', 'courses')], ['Candidate Management', nav('training', 'cands')], ['Certificate Management', nav('training', 'certs')]]);
    add('orders', 'Orders', 'biz', lead() ? 'Dashboard' : 'Order acknowledgements', 'oa po customer order', lead() ? [] : [['Dashboard', nav('orders', 'home')], ['OA log', nav('orders', 'log')]].concat(role === 'sales' ? [['New OA', nav('orders', 'new')]] : []).concat(role === 'sales' || role === 'lead' ? [['Open Orders', nav('orders', 'open')]] : []));
    // separate pages with their own sign-in: shown to the people who work there; the page itself still checks access
    var hd = full() && isHD();
    if (hd || /account|financ/i.test(dept())) link('p-acc', 'Accounts', 'Payments, bills and advances', 'payment invoice bill settle', 'accounts.html', I.acc);
    if (hd || /admin|\bhr\b|human resource/i.test(dept())) link('p-adm', 'Admin & HR', 'Team, reports, leave, holidays', 'team member fill day report upload hr holiday', 'admin.html', I.adm);
    if (full()) link('p-lead', 'Leadership dashboard', 'All departments, people, concerns', 'leadership kpi concerns accounts admin hr benchmark', 'leadership.html', I.lead);
    if (hd) link('p-hd', 'HelpDesk', 'Tickets, access, logs', 'ticket change request issue', 'helpdesk.html', I.hd);
    return L;
  }
  function vrSec(r) { var v = function (n, i) { return [n, '#tab-ndt [data-act="sub"][data-id="' + i + '"]']; }; return r === 'ad' || r === 'del' ? [v('Dashboard', 'dash'), v('Orders', 'orders'), v('Visits', 'visits'), v('To approve', 'approve'), v('Invoicing', 'invoice'), v('Registers', 'regs')].concat(r === 'ad' ? [v('Delegation', 'deleg')] : []) : r === 'member' ? [v('My visits', 'mine'), v('Team calendar', 'cal')] : r === 'sales' ? [v('Orders', 'orders'), v('Visits', 'visits')] : []; }
  function cx(s) { return '#tab-consultancy [data-a="sub"][data-i="' + s + '"]'; }
  function find(id) { return menus().filter(function (m) { return m.id === id; })[0]; }
  function groups() { return full() ? ['co', 'biz', 'me'] : ['me', 'biz', 'co']; }

  // ---------- numbers ----------
  function r1(n) { return Math.round(n * 100) / 100; }
  function leaveBal() { var s = S(), v = s.side && s.side.leave; return v && typeof v.balance === 'number' ? r1(v.balance) : s.lv && typeof s.lv.balance === 'number' ? r1(s.lv.balance) : null; }
  function openClaims() { return ((S().side || {}).claims || []).length; }
  function acts() { return MINE ? MINE.action || [] : []; }
  function todoN() { return MINE ? acts().length + (MINE.counts && MINE.counts.updates || 0) : 0; }
  /* Leadership: approvals addressed to them and tasks colleagues gave them; nothing from the departments' own work */
  function clean(r) {
    if (r && r.me) { var s = S(), was = full(); s.homeMe = { full: !!r.me.full }; if (was !== full() && Q) Q.persist(); }
    if (!r || !lead()) return r;
    var own = function (t) { return t.approval || t.module === 'TK'; }, f = function (l) { return (l || []).filter(own); };
    ['overdue', 'approve', 'tasks', 'action', 'waiting', 'cancelled'].forEach(function (k) { if (r[k]) r[k] = f(r[k]); });
    r.all = null; r.area = null;
    r.counts = Object.assign({}, r.counts, { action: r.action.length, overdue: (r.overdue || []).length });
    return r;
  }
  function load(force) {
    if (!Q || busy || !S().token || !navigator.onLine || (!force && Date.now() - mineAt < 180000)) return;   // each read takes the server 10-15 s
    busy = true; mineAt = Date.now();
    Q.api('tkMine').then(function (r) { busy = false; got(clean(r)); }).catch(function () { busy = false; mineAt = 0; refresh(); });
  }
  /* todo.js hands over every fresh list too, so the two never disagree */
  function got(r) { if (!r || !r.action) return; MINE = r; mineAt = Date.now(); if (window.QTSTodo && QTSTodo.setBadge) QTSTodo.setBadge(r.counts); refresh(); }

  // ---------- page ----------
  function badge(n) { return n ? '<span class="qh-b">' + (n > 99 ? '99+' : n) + '</span>' : ''; }
  function count(id) { return id === 'todo' ? todoN() : 0; }
  function card(t, body, cls) { return '<section class="qh-c ' + (cls || '') + '">' + (t ? '<h3>' + t + '</h3>' : '') + body + '</section>'; }
  function ring(d) {
    var c = 2 * Math.PI * 25, f = d.off || d.done ? 1 : Math.min(1, d.goal ? d.h / d.goal : 0);
    return '<svg class="qh-ring" viewBox="0 0 64 64" role="img" aria-label="' + (d.off ? esc(d.off) : d.h + ' of ' + d.goal + ' hours logged') + '"><circle cx="32" cy="32" r="25" fill="none" stroke="#e6e8ee" stroke-width="7"/>' + (f ? '<circle cx="32" cy="32" r="25" fill="none" stroke="' + (d.done || d.off ? '#1f8a5b' : '#e97132') + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 32 32)"/>' : '') + '<text x="32" y="37" text-anchor="middle" font-size="14" font-weight="700" fill="#0e2841">' + (d.off ? '✓' : d.h + 'h') + '</text></svg>';
  }
  function dayCard() {
    var d = Q.day(), a, b, btn = 'Continue my day';
    if (d.off) { a = d.off; b = d.done ? 'Submitted' : 'Nothing to log today'; btn = 'View my day'; }
    else if (d.done) { a = 'Today is submitted'; b = 'You can still update it'; btn = 'View my day'; }
    else if (d.rest && !d.h) { a = d.rest; b = 'Log it only if you work today'; btn = 'Open today'; }
    else if (!d.h) { a = 'Nothing logged yet'; b = 'Start with your first block'; btn = 'Start my day'; }
    else if (d.h >= d.goal) { a = 'All hours filled'; b = 'Submit your day'; btn = 'Submit my day'; }
    else { a = r1(d.goal - d.h) + ' hours left to log'; b = d.next ? 'Next empty block: ' + d.next : 'Submit when you are done'; }
    return card('', '<div class="qh-day">' + ring(d) + '<div class="g"><b>' + esc(a) + '</b><span>' + esc(b) + '</span></div><button type="button" class="qh-go" data-qh="open" data-id="log">' + btn + '</button></div>');
  }
  function needs() {
    var L = [], s = S();
    if (!noLog()) { var m = Q.missing(); if (m.length) L.push({ t: m.length === 1 ? 'Fill in ' + Q.pretty(m[0]) : 'Fill in ' + m.length + ' work days', d: m.length === 1 ? 'This day has no entry yet' : m.slice(0, 3).map(function (x) { return Q.pretty(x).split(', ')[1]; }).join(', ') + (m.length > 3 ? ' and ' + (m.length - 3) + ' more' : ''), b: 'Fill in', a: 'day', id: m[0] }); }
    ((s.side || {}).adv || []).filter(function (x) { return x.since !== null && x.since >= 0; }).forEach(function (x) { L.push({ t: 'Settle advance ' + x.no, d: (x.since ? 'Trip ended ' + x.since + ' day' + (x.since === 1 ? '' : 's') + ' ago' : 'Trip ended today') + (x.amount ? ' · ' + x.amount : ''), b: 'Settle', a: 'settle', id: x.no }); });
    acts().forEach(function (t) { L.push({ t: t.title, d: t.detail || t.customer || '', late: t.overdue ? 'Overdue' : '', b: t.approval ? 'Approve' : 'Open', a: t.approval ? 'ok' : 'open', id: t.approval ? t.id : 'todo' }); });
    return L;
  }
  function needCard() {
    var L = needs(), n = 5, wait = !MINE && busy;
    return card('Needs you now' + (L.length ? ' (' + L.length + ')' : ''), (L.slice(0, n).map(function (x) {
      var on = x.a === 'ok' && sure === x.id;
      return '<div class="qh-n"><div class="g"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + (x.late ? (x.d ? ' · ' : '') + '<em>' + x.late + '</em>' : '') + '</span></div><button type="button" class="qh-a' + (x.a === 'ok' ? ' ok' : '') + '" data-qh="' + x.a + '" data-id="' + esc(x.id) + '" aria-label="' + esc((on ? 'Confirm approval: ' : x.b + ': ') + x.t) + '">' + (on ? 'Tap to confirm' : x.b) + '</button></div>';
    }).join('') || '<div class="qh-m">' + (wait ? 'Checking…' : MINE ? 'Nothing is waiting for you.' : 'Your tasks show here when you are online.') + '</div>') + (acts().length ? '<button type="button" class="qh-l" data-qh="open" data-id="todo">' + (L.length > n ? 'See all in Mine to do' : 'Open Mine to do') + '</button>' : ''));
  }
  /* For managers: visit reports missing in their team. They can release the claim with a reason (Amit, 2 Jan 2027) */
  function missCard() {
    var L = (S().side || {}).miss || []; if (!L.length) return '';
    return card('Visit reports missing in my team (' + L.length + ')', L.map(function (x, i) {
      var k = x.id + '|' + x.visit, on = rel === k;
      return '<div class="qh-n"><div class="g"><b>' + esc(x.name) + '</b><span>' + esc(x.client + ': ' + x.reports.join(', ')) + '<br>' + esc(x.span) + ' · <em>' + x.late + (x.late === 1 ? ' day' : ' days') + ' late</em>' + (x.rel ? ' · Claim released' : '') + '</span></div>' + (x.rel || on || x.can === false ? '' : '<button type="button" class="qh-a" data-qh="rel" data-id="' + esc(k) + '" aria-label="' + esc('Release the claim of ' + x.name) + '">Release claim</button>') + '</div>' +
        (on ? '<div class="qh-rel"><label for="qhWhy">Reason for releasing the claim of ' + esc(x.name) + '</label><input type="text" id="qhWhy" maxlength="500" autocomplete="off"><div><button type="button" class="qh-a ok" data-qh="relgo" data-id="' + esc(k) + '"' + (relBusy ? ' disabled' : '') + '>' + (relBusy ? 'Releasing…' : 'Release claim') + '</button><button type="button" class="qh-a" data-qh="relno" data-id="">Cancel</button></div></div>' : '');
    }).join('') + '<div class="qh-an">Salary can be withheld in the next month if reports remain missing. Please follow up with your team.</div>');
  }
  function release(k) {
    var x = ((S().side || {}).miss || []).filter(function (y) { return y.id + '|' + y.visit === k; })[0]; if (!x || relBusy) return;
    if (!relWhy.trim()) { Q.toast('Write the reason first.'); var i = $('qhWhy'); if (i) i.focus(); return; }
    relBusy = true; refresh();
    Q.api('vrRelease', { args: { memberId: x.id, days: x.days, reason: relWhy.trim() } }).then(function (r) { relBusy = false; rel = -1; relWhy = ''; x.rel = true; if (r.miss) S().side.miss = r.miss; Q.persist(); Q.toast('Claim released. ' + x.name + ' is told.'); refresh(); })
      .catch(function (e) { relBusy = false; Q.toast(e.message === 'offline' ? 'You are offline. Try again when connected.' : e.message); refresh(); });
  }
  function numCard() {
    var b = leaveBal(), c = (S().co || {}).balance; if (full()) return '';
    return card('My numbers', '<div class="qh-k"><button type="button" data-qh="open" data-id="co"><b>' + (b == null ? '–' : b) + '</b><span>leave days</span></button><button type="button" data-qh="open" data-id="co"><b>' + (c == null ? '–' : r1(c)) + '</b><span>comp-off</span></button>' + (find('claims') ? '<button type="button" data-qh="open" data-id="claims"><b>' + openClaims() + '</b><span>claims open</span></button>' : '') + '</div>');
  }
  function soonCard() {
    var u = Q.soon(people()).slice(0, 6), ann = (S().side || {}).ann;
    if (!u.length && !ann) return '';
    return card('Coming up', (u.length ? '<div class="qh-u">' + u.map(function (x) { return '<b>' + esc(x.w) + '</b><span>' + x.h + '</span>'; }).join('') + '</div>' : '<div class="qh-m">Nothing in the next three weeks.</div>') + (ann ? '<div class="qh-an"><b>From admin:</b> ' + esc(ann.text) + '</div>' : ''));
  }
  function icon(m) { return '<span class="qh-i ' + m.g + '">' + m.i + badge(count(m.id)) + '</span>'; }
  function list() {
    var all = menus().filter(function (m) { return m.id !== 'log'; });
    return groups().map(function (g) {
      var l = all.filter(function (m) { return m.g === g; }); if (!l.length) return '';
      return card(GR[g], l.map(function (m) {
        var o = ex[m.id] && m.s.length;
        return '<div class="qh-r"><div class="r"><button type="button" class="in" data-qh="open" data-id="' + m.id + '">' + icon(m) + '<span class="g"><b>' + esc(m.n) + '</b><small>' + esc(m.d) + '</small></span></button>' + (m.s.length ? '<button type="button" class="ex' + (o ? ' on' : '') + '" data-qh="ex" data-id="' + m.id + '" aria-expanded="' + !!o + '" aria-label="Sections of ' + esc(m.n) + '">' + I.rt + '</button>' : '') + '</div>' +
          (o ? '<div class="qh-s">' + m.s.map(function (x, i) { return '<button type="button" data-qh="open" data-id="' + m.id + '" data-s="' + i + '">' + esc(x[0]) + '</button>'; }).join('') + '</div>' : '') + '</div>';
      }).join(''));
    }).join('');
  }
  /* One-time card for people who already have the app on this device: brings the app up to date and shows how to get the new icon.
   * An installed icon can only be changed by the phone or browser itself. S().look = 'sun' once done; S().lookLater = the day "Later" was pressed. */
  function lookCard() {
    var s = S(), app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches;
    if (!app || s.look === 'sun' || (s.lookLater === Q.today() && !step)) return '';
    var ios = !!window.QTS_IOS, droid = /Android/i.test(navigator.userAgent), b = function (n, t, c) { return '<button type="button" class="' + (c || '') + '" data-qh="look" data-id="' + n + '">' + t + '</button>'; }, x;
    if (step === 'busy') x = '<b>Updating…</b>Your saved entries stay as they are.';
    else if (step !== 'how') x = '<b>A new look is ready</b>Update once to get it on this device.<div class="bt">' + b('go', 'Update now', 'pri') + b('later', 'Later') + '</div>';
    else if (ios) x = '<b>The app is up to date</b>For the new icon (optional):<ol><li>Tap “Copy my link”, open Safari and paste it in the address bar.</li><li>Tap Share, then “Add to Home Screen”.</li><li>Open the new icon once, then delete the old one.</li></ol><div class="bt">' + b('copy', copied ? 'Link copied' : 'Copy my link', 'pri') + b('done', copied ? 'Done' : 'Keep the old icon') + '</div>';
    else if (droid) x = '<b>The app is up to date</b>The new icon appears by itself, usually in a day or two. If your phone asks about it, accept the change.<div class="bt">' + b('done', 'Done', 'pri') + '</div>';
    else x = '<b>The app is up to date</b>For the new icon:<ol><li>Click the three dots at the top right of this window.</li><li>Choose “Review app update” and accept.</li></ol>If you do not see it there, nothing is wrong. The app works the same with the old icon.<div class="bt">' + b('done', 'Done', 'pri') + '</div>';
    return '<section class="qh-lk" aria-live="polite"><img src="icon-sun-192.png" alt="" width="56" height="56"><div>' + x + '</div></section>';
  }
  function look(a) {
    var s = S(), show = function (v) { step = v; refresh(); };
    if (a === 'later') { s.lookLater = Q.today(); Q.persist(); return show(''); }
    if (a === 'done') { s.look = 'sun'; Q.persist(); return show(''); }
    if (a === 'copy') { var u = location.origin + location.pathname + '?t=' + encodeURIComponent(s.token), no = function () { Q.toast('Could not copy. Please use the link in your email or WhatsApp.'); }; if (!navigator.clipboard) return no(); return navigator.clipboard.writeText(u).then(function () { copied = true; refresh(); }, no); }
    if (!navigator.onLine) return Q.toast('You are offline. Try again when connected.');
    show('busy'); var over = false, end = function () { if (!over) { over = true; show('how'); } };
    setTimeout(end, 6000);
    Promise.resolve(Q.sync && Q.sync()).catch(function () {}).then(function () { return navigator.serviceWorker && navigator.serviceWorker.getRegistration().then(function (r) { return r && r.update(); }); }).catch(function () {}).then(function () { setTimeout(end, 600); });
  }
  function hello() { var h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }
  function page() {
    var p = S().profile || {}, t = Q.today();
    return '<div class="qh"><h1>' + hello() + ', ' + esc(String(p.name || '').split(/\s+/)[0]) + '</h1><div class="qh-m">' + esc(Q.pretty(t, true)) + (p.dept ? ' · ' + esc(p.dept) : '') + '</div>' + lookCard() + '<div class="qh-g"><div class="st">' + (noLog() ? '' : dayCard()) + needCard() + missCard() + '</div><div class="st b">' + list() + '</div><div class="st c">' + numCard() + soonCard() + '<button type="button" class="qh-l" data-qh="set">My settings</button></div></div></div>';
  }
  function refresh() {
    if (!Q || !S().profile) return; chrome(); if (Q.tab() !== 'home') return;
    var r = $('tab-home'), a = document.activeElement, k = a && r.contains(a) ? [a.dataset.qh, a.dataset.id, a.dataset.s] : null, h = page();
    if (r.__h === h) return; r.__h = h; var w = a && a.id === 'qhWhy'; r.innerHTML = h; if ($('qhWhy')) { $('qhWhy').value = relWhy; if (w) $('qhWhy').focus(); }
    if (k) [].some.call(r.querySelectorAll('[data-qh]'), function (e) { if (e.dataset.qh === k[0] && e.dataset.id === k[1] && e.dataset.s === k[2]) { e.focus({ preventScroll: true }); return true; } });
  }

  // ---------- bottom bar (phones), side menu (desktops), header buttons ----------
  function narrowTab(t) { return !noLog() && innerWidth >= 1280 && innerWidth < FULL_W && /^(log|hist|co|claims)$/.test(t); }   // the calendar and numbers panels need the room there
  function folded(t) { return narrowTab(t) ? !S().homeRailX : S().homeRail === undefined ? innerWidth < 1000 : !S().homeRail; }
  function chrome() {
    var t = Q.tab(), M = menus(), phone = innerWidth < 768, b = document.body, bot = $('qhBot'), side = $('qhSide'), h = t === 'home', fold = folded(t);
    b.classList.toggle('qh-home', h); b.classList.toggle('qh-nolog', noLog()); b.classList.toggle('qh-rail', !h && !phone); b.classList.toggle('qh-fold', fold); b.classList.toggle('qh-wide', !h && !phone && !fold && narrowTab(t));
    var items = [['home', 'Home', I.home]].concat(noLog() ? [] : [['log', 'My day', (find('log') || {}).i]], [['todo', 'To do', (find('todo') || {}).i]], noLog() ? [['p-lead', 'Dashboard', I.lead]] : [], [['all', 'All menus', I.all]]);
    put(bot, items.map(function (x) { var on = ov === 'all' ? x[0] === 'all' : x[0] === t; return '<button type="button" class="' + (on ? 'on' : '') + '" data-qh="' + (x[0] === 'all' ? 'all' : 'open') + '" data-id="' + x[0] + '"' + (on ? ' aria-current="page"' : '') + '>' + (x[2] || '') + '<span>' + x[1] + '</span>' + badge(count(x[0])) + '</button>'; }).join(''));
    put(side, '<button type="button" data-qh="fold" title="' + (fold ? 'Show names' : 'Hide names') + '" aria-label="' + (fold ? 'Show names' : 'Hide names') + '">' + (fold ? I.rt : I.back) + '<span>Hide names</span></button><button type="button" data-qh="open" data-id="home" title="Home">' + I.home + '<span>Home</span></button>' + groups().map(function (g) {
      var l = M.filter(function (m) { return m.g === g; }); return l.length ? '<div class="sg">' + GR[g] + '</div>' + l.map(function (m) { return '<button type="button" class="' + (m.id === t ? 'on' : '') + '" data-qh="open" data-id="' + m.id + '" title="' + esc(m.n) + '"' + (m.id === t ? ' aria-current="page"' : '') + '>' + m.i + '<span>' + esc(m.n) + '</span>' + badge(count(m.id)) + '</button>'; }).join('') : '';
    }).join(''));
    if ($('qhMe')) $('qhMe').textContent = String((S().profile || {}).name || '?').trim().charAt(0).toUpperCase();
  }
  function put(e, h) { if (e && e.__h !== h) { e.__h = h; e.innerHTML = h; } }

  // ---------- find a menu, all menus, settings ----------
  function found() {
    var w = q.toLowerCase().split(/\s+/).filter(Boolean), o = [], has = function (s) { s = s.toLowerCase(); return w.every(function (x) { return s.indexOf(x) >= 0; }); };
    menus().forEach(function (m) { if (!w.length || has(m.n + ' ' + m.k + ' ' + m.d)) o.push([m, -1]); if (w.length) m.s.forEach(function (x, i) { if (has(x[0] + ' ' + m.n)) o.push([m, i]); }); });
    return o.slice(0, 14).map(function (x) { return '<button type="button" class="qh-f" data-qh="open" data-id="' + x[0].id + '"' + (x[1] >= 0 ? ' data-s="' + x[1] + '"' : '') + '>' + icon(x[0]) + '<span class="g"><b>' + esc(x[1] < 0 ? x[0].n : x[0].s[x[1]][0]) + '</b><small>' + esc(x[1] < 0 ? x[0].d : 'in ' + x[0].n) + '</small></span></button>'; }).join('') || '<div class="qh-m" style="padding:12px 6px">Nothing found. Try another word, such as leave or claim.</div>';
  }
  function sheet() {
    var e = $('qhOv'), top = function (t) { return '<div class="tp"><h2>' + t + '</h2><button type="button" class="qh-x" data-qh="shut" aria-label="Close">' + I.x + '</button></div>'; }, b = '';
    if (!ov) { e.hidden = true; e.innerHTML = ''; return; }
    if (ov === 'find') b = top('Find a menu') + '<input id="qhQ" type="text" autocomplete="off" placeholder="Type leave, claim, report…" aria-label="Find a menu" value="' + esc(q) + '"><div id="qhRes">' + found() + '</div>';
    if (ov === 'all') b = top('All menus') + '<button type="button" class="qh-fb" data-qh="find">' + I.find + 'Find a menu</button>' + groups().map(function (g) { var l = menus().filter(function (m) { return m.g === g; }); return l.length ? '<div class="sg">' + GR[g] + '</div><div class="qh-t">' + l.map(function (m) { return '<button type="button" data-qh="open" data-id="' + m.id + '">' + icon(m) + '<b>' + esc(m.n) + '</b></button>'; }).join('') + '</div>' : ''; }).join('') + '<button type="button" class="qh-l" data-qh="set">My settings</button>';
    if (ov === 'set') b = top('My settings') + (full() ? '<label class="ck"><input type="checkbox" id="qhLog"' + (!noLog() ? ' checked' : '') + '> Show Log my day and My history</label>' : '') + (noLog() ? '<div class="qh-m">The app opens on Home.</div>' : '<label class="sl">When I open the app, start on<select id="qhStart"><option value="home">Home</option><option value="log"' + (S().homeStart === 'log' ? ' selected' : '') + '>Log my day</option></select></label>') + '<div class="qh-m" style="margin-top:10px">These settings are kept on this device.</div>';
    e.innerHTML = '<div class="sh" role="dialog" aria-modal="true">' + b + '</div>'; e.hidden = false;
  }
  function shut() { ov = ''; q = ''; sheet(); chrome(); }

  // ---------- going places ----------
  /* press a section button once the menu has drawn it (menus load at their own pace) */
  function press(sel, tab) { var n = 0; (function f() { if (Q.tab() !== tab) return; var e = document.querySelector(sel); if (e) return e.click(); if (n++ < 60) setTimeout(f, 150); })(); }
  function open(id, s) {
    var m = id === 'home' ? { id: 'home', s: [] } : find(id) || (id === 'log' || id === 'todo' ? { id: id, s: [] } : null); if (ov) shut(); if (!m) return;
    if (m.href) { location.href = m.href; return; }
    if (id === 'log') Q.openDay(Q.today()); else Q.go(id);
    var sec = s !== undefined && m.s[+s]; if (sec && sec[1]) press(sec[1], id);
  }
  function approve(id, btn) {
    if (sure !== id) { sure = id; clearTimeout(sureT); sureT = setTimeout(function () { sure = ''; refresh(); }, 5000); return refresh(); }
    clearTimeout(sureT); sure = ''; btn.disabled = true; btn.textContent = 'Approving…';
    Q.api('tkDecide', { args: { id: id, decision: 'Approved', note: '' } }).then(function (r) { Q.toast('Approved: ' + r.done.title + '. The employee has been emailed.'); got(clean(r.mine)); })
      .catch(function (x) { Q.toast(x.message === 'offline' ? 'You are offline. Try again when connected.' : x.message); $('tab-home').__h = ''; refresh(); load(true); });
  }
  function onClick(e) {
    if (e.target.id === 'qhOv') return shut();
    var b = e.target.closest('[data-qh]'); if (!b || b.disabled) return; var a = b.dataset.qh, id = b.dataset.id;
    if (a === 'open') return open(id, b.dataset.s);
    if (a === 'day') return Q.openDay(id);
    if (a === 'settle') { Q.go('claims'); if (window.QTSClaims) QTSClaims.settle(id); return; }
    if (a === 'look') return look(id);
    if (a === 'ex') { ex[id] = !ex[id]; return refresh(); }
    if (a === 'ok') return approve(id, b);
    if (a === 'rel') { rel = id; relWhy = ''; refresh(); var y = $('qhWhy'); if (y) y.focus(); return; }
    if (a === 'relno') { rel = -1; relWhy = ''; return refresh(); }
    if (a === 'relgo') return release(id);
    if (a === 'fold') { var t = Q.tab(), f = folded(t); if (narrowTab(t)) S().homeRailX = f; else S().homeRail = f; Q.persist(); chrome(); return Q.resize(); }
    if (a === 'shut') return shut();
    if (a === 'find' || a === 'all' || a === 'set') { ov = ov === a ? '' : a; q = ''; sheet(); chrome(); var i = $('qhQ'); if (i) i.focus(); }
  }
  /* called by the app after every change of tab: a step into a menu can be undone with the phone's Back button */
  function onTab(t) {
    if (!Q) return; if (ov) shut();
    try { if (t !== 'home' && lastTab === 'home' && !(history.state && history.state.qh)) history.pushState({ qh: 1 }, ''); } catch (e) {}
    lastTab = t; chrome(); if (t === 'home') { $('tab-home').__h = ''; refresh(); load(); }
  }
  function attach(bridge) {
    if (Q) return; Q = bridge; if (wired) return; wired = true;
    ['tab-home', 'qhBot', 'qhSide', 'qhOv'].forEach(function (i) { $(i).addEventListener('click', onClick); }); [].forEach.call(document.querySelectorAll('header [data-qh]'), function (b) { b.addEventListener('click', onClick); });
    $('tab-home').addEventListener('input', function (e) { if (e.target.id === 'qhWhy') relWhy = e.target.value; });
    $('qhOv').addEventListener('input', function (e) { if (e.target.id === 'qhQ') { q = e.target.value; $('qhRes').innerHTML = found(); } });
    $('qhOv').addEventListener('change', function (e) { if (e.target.id === 'qhLog') { S().homeLog = e.target.checked; if (!e.target.checked) { S().homeStart = 'home'; if (/^(log|hist)$/.test(Q.tab())) Q.go('home'); ov = 'set'; } Q.persist(); sheet(); refresh(); } if (e.target.id === 'qhStart') { S().homeStart = e.target.value; Q.persist(); Q.toast('Saved'); } });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k' && !$('app').hidden) { e.preventDefault(); ov = 'find'; q = ''; sheet(); $('qhQ').focus(); }
      else if (e.key === 'Escape' && ov) shut(); else if (e.key === 'Enter' && e.target.id === 'qhQ') { var f = $('qhRes').querySelector('.qh-f'); if (f) f.click(); }
    });
    window.addEventListener('popstate', function (e) { if (!(e.state && (e.state.qh || e.state.oaDoc || e.state.qpv)) && Q.tab() !== 'home') Q.go('home'); });
    var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { chrome(); Q.resize(); }, 120); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && Q.tab() === 'home') { refresh(); load(); } });
    setInterval(function () { if (!document.hidden && Q.tab() === 'home') { refresh(); if (Date.now() - mineAt > 900000) load(); } }, 60000);
    new MutationObserver(function () { refresh(); }).observe(document.querySelector('.tabs'), { subtree: true, attributes: true, attributeFilter: ['hidden'] });   // a module showed or hid its menu
    setTimeout(function () { load(); }, 1200);
  }
  window.QTSHome = { attach: attach, onTab: onTab, refresh: refresh, clean: clean, got: got, lead: lead, people: people, numbers: function () { return !full(); }, first: function () { return !/\/(leadership|accounts|admin|helpdesk)\.html/.test(document.referrer) && S().homeStart === 'log' && !noLog() ? 'log' : 'home'; } };
})();
