/* QInsight HelpDesk button: shown on every app page (loaded by loader.js).
 * Raise an issue, ask a question or request a change; see the status of your own requests. Module HD. */
(function () {
  if (window.QHD || /helpdesk\.html$/.test(location.pathname)) return;
  window.QHD = true;
  var API = (window.QTS_CONFIG || {}).API_URL || '';
  var PAGE = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  var GUESS = { index: 'QT', admin: 'QA', accounts: 'QC-4', leave: 'QL-2', review: 'QC', compoff: 'QL', modules: 'QX', leadership: 'LD', enrol: 'TR-3', trainer: 'TR-4', feedback: 'TR-5', verify: 'CE-2', 'c2-form': 'C2-1', 'c2-approve': 'C2-2', 'c2-pay': 'C2-3', 'ndt-form': 'WO-2' };
  var MODS = [['Not sure', 'Not sure'], ['QT', 'Timesheet'], ['QT-1', 'Daily entry'], ['QT-2', 'Reminders & weekly summary'], ['QT-3', 'Holidays'],
    ['QL', 'Leave & comp-off'], ['QL-1', 'Apply for leave'], ['QL-2', 'Leave approvals'], ['QL-3', 'Leave balances'], ['QL-4', 'Leave types and allowed days'],
    ['QC', 'Claims'], ['QC-1', 'Advances'], ['QC-2', 'Monthly conveyance & out-of-pocket'], ['QC-3', 'Outstation'], ['QC-4', 'Accounts portal (with invoice requests)'],
    ['QA', 'Admin / HR portal'], ['QA-1', 'Team members'], ['QA-2', 'Fill in a day'], ['QA-3', 'Reports'],
    ['QA-4', 'Holidays, certifications & designations'], ['QA-5', 'Punch check and payroll'],
    ['QN', 'Notifications / emails'], ['QX', 'Common (Home page, speed, look, links, icons)'],
    ['HD', 'HelpDesk'], ['HD-1', 'Tickets, CRs & conversations'], ['HD-2', 'Logs & errors'], ['HD-3', 'Access management'], ['HD-4', 'Analytics & targets'], ['HD-5', 'Library & guide'],
    ['LD', 'Leadership dashboard'],
    ['OA', 'Orders (OA)'], ['OA-1', 'New OA & revisions'], ['OA-2', 'OA log, details & PDF'], ['OA-3', 'PO copies'], ['OA-4', 'Man-days & capacity'], ['OA-5', 'Open Orders (Accounts)'],
    ['TK', 'Mine to do'], ['TK-1', 'My tasks & assignments'], ['TK-2', 'Approvals in the app'], ['TK-3', 'Open in my area'],
    ['TR', 'Training'], ['TR-1', 'Calendar & batches'], ['TR-2', 'Courses'], ['TR-3', 'Candidates & enrolment'], ['TR-4', 'Trainer link (attendance, marks)'], ['TR-5', 'Results, invoice & feedback'],
    ['CE', 'Certificates'], ['CE-1', 'Certificate templates'], ['CE-2', 'Certificates & QR verification'], ['CE-3', 'Renewals & past records'],
    ['CX', 'Consultancy (C I, C II, C III)'], ['CX-1', 'Dashboard, targets & occupancy'], ['CX-2', 'Work orders & activities'], ['CX-3', 'Templates & payment stages'], ['CX-4', 'Raise invoice & reminders'], ['CX-5', 'Manager rights (delegation)'],
    ['C2', 'Consultancy procedures (C II)'], ['C2-1', 'Customer form link'], ['C2-2', 'Drafts & customer approval'], ['C2-3', 'Payment & final documents'], ['C2-4', 'Procedures setup (methods, Word drafts)'],
    ['WO', 'Inspection & NDT orders'], ['WO-1', 'Orders & man-days used'], ['WO-2', 'Pre-requisite form & requests to Sales'], ['WO-3', 'Draft for customer PO'], ['WO-4', 'Delegation'],
    ['VR', 'Visits'], ['VR-1', 'Assign visits & visit numbers'], ['VR-2', 'Visit requests from the team'], ['VR-3', 'My visits & team calendar'],
    ['DR', 'NDT reports & invoicing'], ['DR-1', 'Report forms & uploads'], ['DR-2', 'Report approval & sending to customer'], ['DR-3', 'Claim held until the report is in'], ['DR-4', 'Registers (report numbers, instruments, chemicals)'], ['DR-5', 'Visit summary & invoice request'],
    ['AN', 'Inspection & NDT dashboard'], ['AN-1', 'Orders, revenue & monthly targets'], ['AN-2', 'Allotted & consumed man-days'], ['AN-3', 'Team schedule & availability']];
  function ident() {
    var o = {};
    try { var s = JSON.parse(localStorage.getItem('qts.v1') || '{}'); if (s.token) o.token = s.token; } catch (e) {}
    try { var a = JSON.parse(localStorage.getItem('qiAdmin') || 'null'); if (a && a.s && a.until > Date.now()) o.edSession = a.s; } catch (e) {}
    try { var c = JSON.parse(localStorage.getItem('qiAccounts') || 'null'); if (c && c.s && c.until > Date.now()) o.acSession = c.s; } catch (e) {}
    return o;
  }
  function known() { var o = ident(); return !!(o.token || o.edSession || o.acSession); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function call(action, extra) {
    if (!API) return Promise.reject(new Error('The app is not configured (config.js).'));
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: action }, ident(), extra || {})), redirect: 'follow' })
      .catch(function () { throw new Error('No connection. Please check the internet and try again.'); })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error || 'Something went wrong.'); return j; });
  }
  var css =
    '.qhd-btn{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:30;width:44px;height:44px;border-radius:50%;border:0;background:#0e2841;color:#fff;font:700 20px/44px Arial,sans-serif;box-shadow:0 4px 14px rgba(14,40,65,.35);cursor:pointer;padding:0}' +
    '.qhd-btn:after{content:"";position:absolute;right:2px;top:2px;width:10px;height:10px;border-radius:50%;background:#e97132;border:2px solid #fff}' +
    '.qhd-bg{position:fixed;inset:0;z-index:40;background:rgba(10,20,30,.55);display:flex;align-items:flex-end;justify-content:center}' +
    '@media(min-width:640px){.qhd-bg{align-items:center}}' +
    '.qhd{background:#fff;width:100%;max-width:520px;max-height:92vh;overflow:auto;border-radius:16px 16px 0 0;padding:0 0 calc(16px + env(safe-area-inset-bottom));font:15px/1.45 Calibri,Carlito,Arial,sans-serif;color:#2c3e50}' +
    '@media(min-width:640px){.qhd{border-radius:14px}}' +
    '.qhd-h{background:#0e2841;color:#fff;padding:14px 16px;font-weight:700;font-size:17px;border-bottom:4px solid #e97132;display:flex;justify-content:space-between;align-items:center;position:sticky;top:0}' +
    '.qhd-h button{background:none;border:0;color:#fff;font-size:24px;line-height:1;cursor:pointer}' +
    '.qhd-tabs{display:flex;gap:6px;padding:12px 16px 0}.qhd-tabs button{flex:1;border:1px solid #dde3ea;background:#f8f9fb;border-radius:8px;padding:8px;font:inherit;font-weight:700;color:#0e2841;cursor:pointer}' +
    '.qhd-tabs button.on{background:#0e2841;color:#fff;border-color:#0e2841}' +
    '.qhd-b{padding:12px 16px}.qhd label{display:block;font-weight:700;color:#0e2841;margin:10px 0 4px;font-size:14px}' +
    '.qhd input,.qhd select,.qhd textarea{width:100%;box-sizing:border-box;border:1px solid #cfd8e1;border-radius:8px;padding:9px 10px;font:inherit;background:#fff;color:#2c3e50}' +
    '.qhd textarea{min-height:110px;resize:vertical}.qhd-row{display:flex;gap:10px}.qhd-row>div{flex:1}' +
    '.qhd-seg{display:flex;gap:6px}.qhd-seg button{flex:1;border:1px solid #cfd8e1;background:#fff;border-radius:8px;padding:8px 4px;font:inherit;cursor:pointer}' +
    '.qhd-seg button.on{border-color:#e97132;background:#fff3ea;color:#c85a1e;font-weight:700}' +
    '.qhd-go{margin-top:14px;width:100%;border:0;border-radius:10px;background:#e97132;color:#fff;font:inherit;font-weight:700;padding:12px;cursor:pointer}.qhd-go:disabled{opacity:.6}' +
    '.qhd-msg{margin-top:10px;padding:9px 12px;border-radius:8px;font-size:14px}.qhd-ok{background:#e8f6ee;color:#1d6b3a}.qhd-err{background:#fdeceb;color:#a1332b}' +
    '.qhd-hint{color:#5a6a7a;font-size:13px;margin-top:4px}' +
    '.qhd-t{border:1px solid #e6ebf0;border-radius:10px;padding:10px 12px;margin-bottom:8px}.qhd-t b{color:#0e2841}' +
    '.qhd-st{display:inline-block;border-radius:6px;padding:1px 8px;font-size:12px;font-weight:700;background:#eef3f7;color:#0e2841;margin-left:6px}' +
    '.qhd-st.Done{background:#e8f6ee;color:#1d6b3a}.qhd-st.Rejected{background:#fdeceb;color:#a1332b}.qhd-st.New,.qhd-st.Reopened{background:#fff3ea;color:#c85a1e}' +
    '.qhd-t{cursor:pointer}.qhd-t:hover{border-color:#b9c6d3}.qhd-open{float:right;color:#156082;font-size:13px;font-weight:700}' +
    '.qhd-back{background:none;border:0;color:#156082;font:inherit;font-weight:700;padding:0;cursor:pointer;margin-bottom:8px}' +
    '.qhd-conv{display:flex;flex-direction:column;gap:6px;margin:8px 0;max-height:46vh;overflow:auto;padding:8px;background:#f6f8fa;border:1px solid #e6ebf0;border-radius:10px}' +
    '.qhd-bub{max-width:85%;padding:7px 10px;border-radius:12px;white-space:pre-wrap;word-wrap:break-word;font-size:14px}' +
    '.qhd-bub.l{align-self:flex-start;background:#fff;border:1px solid #e6ebf0;border-bottom-left-radius:4px}.qhd-bub.r{align-self:flex-end;background:#0e2841;color:#fff;border-bottom-right-radius:4px}' +
    '.qhd-bub i{display:block;font-style:normal;font-size:11px;opacity:.72;margin-bottom:2px}.qhd-ev{align-self:center;font-size:12px;color:#5a6a7a}';
  function boot() {
    if (document.querySelector('.qhd-btn')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var b = document.createElement('button');
    b.className = 'qhd-btn'; b.type = 'button'; b.textContent = '?'; b.title = 'HelpDesk: report an issue or ask for a change'; b.setAttribute('aria-label', 'HelpDesk');
    b.onclick = open;
    document.body.appendChild(b);
    place(b); setInterval(function () { place(b); }, 1500);
  }
  function place(b) {   // stay above the employee app's bottom bars
    var off = 16;
    [].forEach.call(document.querySelectorAll('.tabs,.bar'), function (el) {
      var r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (cs.position === 'fixed' && cs.display !== 'none' && r.height && r.bottom >= innerHeight - 2) off = Math.max(off, r.height + 12);
    });
    b.style.bottom = 'calc(' + off + 'px + env(safe-area-inset-bottom))';
  }
  var S = { type: 'Issue', prio: 'Normal', tab: 'new' };
  function open() {
    var bg = document.createElement('div'); bg.className = 'qhd-bg';
    bg.innerHTML = '<div class="qhd" role="dialog" aria-label="HelpDesk"><div class="qhd-h">HelpDesk<button type="button" aria-label="Close">×</button></div>' +
      '<div class="qhd-tabs"><button type="button" data-t="new">New request</button><button type="button" data-t="mine">My requests</button></div><div class="qhd-b" id="qhdBody"></div></div>';
    document.body.appendChild(bg);
    bg.querySelector('.qhd-h button').onclick = function () { bg.remove(); };
    bg.onclick = function (e) { if (e.target === bg) bg.remove(); };
    [].forEach.call(bg.querySelectorAll('.qhd-tabs button'), function (t) { t.onclick = function () { S.tab = t.dataset.t; render(bg); }; });
    render(bg);
  }
  function render(bg) {
    [].forEach.call(bg.querySelectorAll('.qhd-tabs button'), function (t) { t.classList.toggle('on', t.dataset.t === S.tab); });
    var body = bg.querySelector('#qhdBody');
    if (S.tab === 'mine') return mine(body);
    var guess = GUESS[PAGE] || 'Not sure';
    body.innerHTML =
      '<label>What is it?</label><div class="qhd-seg" id="qhdType">' + ['Issue', 'Question', 'Change request'].map(function (t) { return '<button type="button" data-v="' + t + '"' + (t === S.type ? ' class="on"' : '') + '>' + t + '</button>'; }).join('') + '</div>' +
      '<div class="qhd-hint" id="qhdTypeHint"></div>' +
      '<div class="qhd-row"><div><label for="qhdMod">Part of the app</label><select id="qhdMod">' + MODS.map(function (m) { return '<option value="' + m[0] + '"' + (m[0] === guess ? ' selected' : '') + '>' + (m[0] === 'Not sure' ? 'Not sure' : m[0] + ' · ' + esc(m[1])) + '</option>'; }).join('') + '</select></div>' +
      '<div><label for="qhdPrio">Priority</label><select id="qhdPrio">' + ['Low', 'Normal', 'High', 'Urgent'].map(function (p) { return '<option' + (p === S.prio ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div></div>' +
      '<label for="qhdSub">Subject</label><input id="qhdSub" maxlength="140" placeholder="One line, e.g. Claim photo upload fails on iPhone">' +
      '<label for="qhdDet">Details</label><textarea id="qhdDet" maxlength="4000" placeholder="What happened or what you need. For a problem: what you did, what you expected, what you saw instead. For a change: what should change and why."></textarea>' +
      (known() ? '' : '<div class="qhd-row"><div><label for="qhdName">Your name</label><input id="qhdName" maxlength="80" autocomplete="name"></div><div><label for="qhdEmail">Email (for updates)</label><input id="qhdEmail" type="email" maxlength="120" autocomplete="email"></div></div>') +
      '<div class="qhd-hint">Please don\'t type passwords or bank details here.</div>' +
      '<button type="button" class="qhd-go" id="qhdGo">Send to HelpDesk</button><div id="qhdMsg"></div>';
    var hints = { 'Issue': 'Something is broken or not working as expected.', 'Question': 'Not sure how to do something.', 'Change request': 'A new feature or a change. The HelpDesk owner approves it first and gives it a CR number.' };
    function hint() { body.querySelector('#qhdTypeHint').textContent = hints[S.type]; }
    hint();
    [].forEach.call(body.querySelectorAll('#qhdType button'), function (x) { x.onclick = function () { S.type = x.dataset.v; [].forEach.call(body.querySelectorAll('#qhdType button'), function (y) { y.classList.toggle('on', y === x); }); hint(); }; });
    body.querySelector('#qhdGo').onclick = function () {
      var go = this, m = body.querySelector('#qhdMsg'), v = function (id) { var el = body.querySelector('#' + id); return el ? el.value.trim() : ''; };
      var t = { type: S.type, module: v('qhdMod'), priority: v('qhdPrio'), subject: v('qhdSub'), details: v('qhdDet'), name: v('qhdName'), email: v('qhdEmail'), page: PAGE };
      S.prio = t.priority;
      if (t.subject.length < 3) { m.innerHTML = '<div class="qhd-msg qhd-err">Please add a short subject.</div>'; return; }
      go.disabled = true; go.textContent = 'Sending…'; m.innerHTML = '';
      call('hdTicket', { ticket: t }).then(function (r) {
        body.innerHTML = '<div class="qhd-msg qhd-ok"><b>Sent as ' + esc(r.ticket) + '.</b> The HelpDesk will look at it. ' + (known() || t.email ? 'You will get an email when the HelpDesk replies. Answer it from <b>My requests</b> or by replying to the email.' : '') + '</div>' +
          '<button type="button" class="qhd-go" id="qhdAgain">Raise another</button>';
        body.querySelector('#qhdAgain').onclick = function () { render(bg); };
      }, function (e) { go.disabled = false; go.textContent = 'Send to HelpDesk'; m.innerHTML = '<div class="qhd-msg qhd-err">' + esc(e.message) + '</div>'; });
    };
  }
  function mine(body) {
    if (!known()) { body.innerHTML = '<div class="qhd-hint">Open the app from your personal link (or sign in to your portal) to see your requests here. You will also get emails about each one.</div>'; return; }
    body.innerHTML = '<div class="qhd-hint">Loading…</div>';
    call('hdMine').then(function (r) {
      body.innerHTML = r.tickets.length ? r.tickets.map(function (t, i) {
        return '<div class="qhd-t" data-i="' + i + '"><span class="qhd-open">Open ›</span><b>' + esc(t.id) + '</b><span class="qhd-st ' + esc(t.status).replace(/\s/g, '') + '">' + esc(t.status) + '</span>' + (t.cr ? '<span class="qhd-st">' + esc(t.module + ' / ' + t.cr) + '</span>' : '') +
          '<div>' + esc(t.subject) + '</div><div class="qhd-hint">' + esc(t.type) + ' · ' + esc(t.module) + ' · raised ' + esc(t.raised) + (t.updated && t.updated !== t.raised ? ' · updated ' + esc(t.updated) : '') + '</div>' +
          (t.note ? '<div class="qhd-msg" style="background:#f4f6f8">' + esc(t.note) + '</div>' : '') + '</div>';
      }).join('') : '<div class="qhd-hint">You have not raised any requests yet.</div>';
      [].forEach.call(body.querySelectorAll('.qhd-t'), function (el) { el.onclick = function () { thread(body, r.tickets[+el.dataset.i]); }; });
    }, function (e) { body.innerHTML = '<div class="qhd-msg qhd-err">' + esc(e.message) + '</div>'; });
  }
  function thread(body, t0) {   // one request as a conversation: reply, or reopen it once closed
    body.innerHTML = '<div class="qhd-hint">Loading…</div>';
    var draw = function (r) {
      var t = r.ticket, closed = t.closed;
      var rows = [{ at: t.raised, from: 'Person', text: t.details || t.subject }].concat(r.messages || []);
      body.innerHTML = '<button type="button" class="qhd-back">‹ My requests</button><div><b>' + esc(t.id) + '</b><span class="qhd-st ' + esc(t.status).replace(/\s/g, '') + '">' + esc(t.status) + '</span>' + (t.cr ? '<span class="qhd-st">' + esc(t.module + ' / ' + t.cr) + '</span>' : '') + '</div>' +
        '<div style="font-weight:700;color:#0e2841;margin-top:2px">' + esc(t.subject) + '</div>' +
        '<div class="qhd-conv">' + rows.map(function (m) {
          if (m.from === 'Status') return '<span class="qhd-ev">' + esc(m.text) + ' · ' + esc(m.at) + '</span>';
          return '<div class="qhd-bub ' + (m.from === 'Person' ? 'r' : 'l') + '"><i>' + (m.from === 'Person' ? 'You' : 'HelpDesk') + ' · ' + esc(m.at) + '</i>' + esc(m.text) + '</div>';
        }).join('') + '</div>' +
        (closed && !t.canReopen ? '<div class="qhd-hint">This request was closed more than ' + t.reopenDays + ' days ago. Please raise a new one and mention ' + esc(t.id) + '.</div>' :
          '<label for="qhdSay">' + (closed ? 'Closed. Tell us why you want to reopen it' : 'Your reply') + '</label><textarea id="qhdSay" maxlength="4000" style="min-height:80px"></textarea>' +
          '<button type="button" class="qhd-go" id="qhdSayGo">' + (closed ? 'Reopen and send' : 'Send') + '</button><div id="qhdSayMsg"></div>');
      body.querySelector('.qhd-back').onclick = function () { mine(body); };
      var cv = body.querySelector('.qhd-conv'); cv.scrollTop = cv.scrollHeight;
      var go = body.querySelector('#qhdSayGo');
      if (go) go.onclick = function () {
        go.disabled = true;
        call('hdSay', { args: { id: t.id, k: t0.k, text: body.querySelector('#qhdSay').value, reopen: closed } }).then(function (x) {
          draw(x); body.querySelector('#qhdSayMsg').innerHTML = '<div class="qhd-msg qhd-ok">Sent to the HelpDesk' + (closed ? '; the request is open again' : '') + '.</div>';
        }, function (e) { go.disabled = false; body.querySelector('#qhdSayMsg').innerHTML = '<div class="qhd-msg qhd-err">' + esc(e.message) + '</div>'; });
      };
    };
    call('hdThread', { args: { id: t0.id, k: t0.k } }).then(draw, function (e) { body.innerHTML = '<div class="qhd-msg qhd-err">' + esc(e.message) + '</div>'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
