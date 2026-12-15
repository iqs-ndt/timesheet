/* QInsight Consultancy II (module C2) for the employee app.
 * Consultancy tab > Procedures (Shreeniwas, marketing@, helpdesk@ only; mounted by consultancy.js): procedure formats = methods + Word drafts, form questions, settings.
 * Request screen + "new prerequisite link" are used from the Mine to do tab (todo.js) through QTSConsult.job / QTSConsult.newLink:
 * sales link the OA, Shreeniwas assigns (or the team picks up), the assignee drafts, sends for approval, prints, gets it signed, dispatches.
 * Talks to the backend through the app bridge (QTS.api) with { args }. The form kit (c2kit.js) loads on first use. */
(function () {
  if (window.QTSConsult) return;
  var Q = null, root = null, role = '', V = { view: 'setup', filter: '' }, D = {}, busy = false, ME = {};
  var FLOW = ['Link sent', 'Response received', 'OA linked', 'Drafting', 'Sent for approval', 'Approved', 'Invoice requested', 'Paid', 'Final ready', 'Printed', 'Signed', 'Dispatched', 'Delivered'];
  var css = '' +
    '#tab-consult{max-width:1240px;margin:0 auto;padding:12px 12px 120px}body.c2-on .side{display:none!important}' +
    '.c2,.c2 input,.c2 select,.c2 textarea,.c2 button{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif}.c2 *{box-sizing:border-box}.c2{font-size:15px;color:#2c3e50}' +
    '.c2 h2{font-size:26px;margin:4px 0 0;color:#0e2841}.c2 .rule{width:96px;height:5px;background:#e97132;margin:6px 0 14px}.c2 h3{font-size:17px;margin:0 0 10px;color:#0e2841}.c2 h4{margin:12px 0 6px;color:#0e2841}' +
    '.c2-nav{display:flex;gap:6px;overflow-x:auto;padding:2px 0 12px;scrollbar-width:none}.c2-nav::-webkit-scrollbar{display:none}' +
    '.c2-nav button{flex:none;border:1px solid #c5ced8;background:#fff;border-radius:99px;padding:9px 16px;font-weight:700;font-size:15px;color:#0e2841;min-height:40px}.c2-nav button.on{background:#0e2841;border-color:#0e2841;color:#fff}' +
    '.c2-card{background:#fff;border-radius:10px;box-shadow:-3px 3px 13px rgba(0,0,0,.08);padding:16px;margin-bottom:14px}' +
    '.c2-k{display:grid;gap:12px;grid-template-columns:repeat(2,1fr);margin-bottom:14px}@media(min-width:900px){.c2-k{grid-template-columns:repeat(4,1fr)}}@media(min-width:1180px){.c2-k{grid-template-columns:repeat(8,1fr)}}' +
    '.c2-kpi{background:#fff;border-radius:10px;box-shadow:-3px 3px 13px rgba(0,0,0,.08);padding:12px 14px;border-top:6px solid #0e2841;cursor:pointer}.c2-kpi.on{box-shadow:0 0 0 2px #e97132,-3px 3px 13px rgba(0,0,0,.08)}' +
    '.c2-kpi b{display:block;font-size:30px;color:#0e2841;line-height:1.1}.c2-kpi span{font-size:13px;color:#5a6a7a;font-weight:700}' +
    '.c2 table{width:100%;border-collapse:collapse;font-size:14px}.c2 th{font-size:13px;color:#5a6a7a;text-align:left;font-weight:700;padding:8px;border-bottom:1px solid #dde3ea;white-space:nowrap}' +
    '.c2 td{padding:9px 8px;border-bottom:1px solid #eef1f5;vertical-align:top}.c2 tr.click{cursor:pointer}.c2 tr.click:hover td{background:#f3f6f9}.c2-scroll{overflow-x:auto}' +
    '.c2-pill{display:inline-block;border-radius:99px;padding:2px 10px;font-size:13px;font-weight:700;white-space:nowrap}.pw{background:#e3f3ec;color:#17694a}.pr{background:#fdeedd;color:#8a4410}.pn{background:#e8eef4;color:#0e2841}.pd{background:#fbe6e3;color:#9c2f23}.pc{background:#eef1f5;color:#5a6a7a}' +
    '.c2-btn{border:0;border-radius:8px;padding:10px 16px;font-weight:700;background:#e97132;color:#0e2841;font-size:15px;min-height:42px;cursor:pointer}.c2-btn.ghost{background:#fff;color:#0e2841;border:1px solid #c5ced8}.c2-btn.navy{background:#0e2841;color:#fff}' +
    '.c2-btn.sm{padding:5px 10px;font-size:13px;min-height:32px}.c2-btn:disabled{background:#e8eef4;color:#5a6a7a;cursor:not-allowed}.c2-btn.red{background:#fff;color:#9c2f23;border:1px solid #e3b3ad}' +
    '.c2-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.c2-sp{flex:1}.c2-muted{color:#5a6a7a;font-size:13px}' +
    '.c2 label.l{display:block;font-size:13px;font-weight:700;color:#0e2841;margin:10px 0 4px}' +
    '.c2 input[type=text],.c2 input[type=email],.c2 input[type=tel],.c2 input[type=search],.c2 select,.c2 textarea{width:100%;border:1px solid #c5ced8;border-radius:7px;padding:8px 10px;font-size:15px;background:#fff;color:#2c3e50;min-height:40px}' +
    '.c2 textarea{min-height:72px}.c2-f{display:grid;gap:0 14px;grid-template-columns:1fr}@media(min-width:700px){.c2-f{grid-template-columns:1fr 1fr}.c2-f .full{grid-column:1/-1}}' +
    '.c2-g2{display:grid;gap:14px;grid-template-columns:1fr}@media(min-width:1000px){.c2-g2{grid-template-columns:minmax(0,1.25fr) minmax(320px,1fr)}}.c2-g2>*{min-width:0}' +
    '.c2-flow{display:flex;gap:4px;overflow-x:auto;margin:4px 0 14px;padding-bottom:4px}.c2-flow div{flex:1 0 auto;min-width:74px;text-align:center;font-size:12px;font-weight:700;color:#5a6a7a;border-bottom:4px solid #dde3ea;padding:4px 6px}' +
    '.c2-flow .d{color:#17694a;border-color:#2e9d6f}.c2-flow .c{color:#0e2841;border-color:#e97132}' +
    '.c2-dl{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;font-size:14px}.c2-dl span{display:block;color:#5a6a7a;font-size:13px}.c2-dl b{color:#2c3e50;word-break:break-word}' +
    '.c2-note{padding:10px 12px;border-radius:8px;background:#f3f6f9;font-size:14px;line-height:1.45}.c2-warn{padding:10px 12px;border-radius:8px;background:#fdf1e7;color:#8a4410;font-size:14px}' +
    '.c2-modal{position:fixed;inset:0;background:rgba(14,40,65,.45);z-index:50;display:flex;align-items:flex-start;justify-content:center;padding:5vh 10px;overflow-y:auto}.c2-modal>div{background:#fff;border-radius:14px;padding:18px;width:min(620px,100%)}' +
    '.c2-empty{padding:18px;text-align:center;color:#5a6a7a}.c2-chk{display:flex;align-items:center;gap:8px;margin:10px 0;font-size:15px}.c2-chk input{width:20px;height:20px}' +
    '.c2-mrow{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #eef1f5;flex-wrap:wrap}.c2-mrow:last-child{border:0}.c2-mrow .c2-code{width:58px;font-weight:700;color:#0e2841;font-size:16px}' +
    '.c2-ans h4{border-bottom:1px solid #eef1f5;padding-bottom:4px}.c2-ans td:first-child{color:#5a6a7a;width:42%}.c2-hist{font-size:13px;border-left:3px solid #dde3ea;padding:2px 0 2px 10px;margin:6px 0}' +
    '.c2-link{display:flex;gap:6px}.c2-link input{font-size:13px!important;color:#0e2841}.c2-tags code{display:inline-block;background:#eef2f6;border-radius:5px;padding:1px 6px;margin:2px;font-size:12px;color:#0e2841}.c2-tags code.bad{background:#fbe6e3;color:#9c2f23}' +
    '.c2-mpick{display:flex;flex-wrap:wrap;gap:6px}.c2-mpick label{border:1px solid #c5ced8;border-radius:99px;padding:5px 11px;cursor:pointer;font-size:14px}.c2-mpick label.on{background:#0e2841;color:#fff;border-color:#0e2841}.c2-mpick input{display:none}';

  // ---------- helpers ----------
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function api(action, args) { return Q.api(action, { args: args || {} }); }
  function toast(m) { Q.toast(m); }
  function fail(e) { busy = false; toast(e && e.message ? e.message : 'Something went wrong'); render(); }
  function load(msg) { return window.QScan ? QScan.html(msg || 'Loading…') : '<div class="c2-empty">' + esc(msg || 'Loading…') + '</div>'; }
  function day(s) { s = String(s || ''); if (!s) return ''; try { return Q.pretty(s.slice(0, 10)); } catch (e) { return s.slice(0, 10); } }
  function cons() { return role === 'cons'; }
  function dueTxt(r) { if (!r.due) return ''; var ms = new Date(String(r.due).replace(' ', 'T')).getTime() - Date.now(), h = Math.round(Math.abs(ms) / 36e5); return r.overdue || ms < 0 ? '<span class="c2-pill pd">Overdue ' + (h ? h + ' h' : '') + '</span>' : '<span class="c2-pill pr">Due in ' + (h || '<1') + ' h</span>'; }
  function pill(s) { var k = s === 'Cancelled' ? 'pd' : s === 'Delivered' || s === 'Dispatched' ? 'pc' : /Changes|Waiting|Link sent/.test(s) ? 'pr' : /Approved|Paid|Final|Signed|Printed/.test(s) ? 'pw' : 'pn'; return '<span class="c2-pill ' + k + '">' + esc(s) + '</span>'; }
  function kit() {
    if (window.C2F) return Promise.resolve(window.C2F);
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'c2kit.js'; s.onload = function () { C2F.inject(); res(C2F); }; s.onerror = function () { rej(new Error('The form kit could not load.')); }; document.head.appendChild(s); });
  }
  function b64file(file) { return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result).split(',')[1] || ''); }; fr.onerror = rej; fr.readAsDataURL(file); }); }
  function saveFile(f, open) {
    var bin = atob(f.b64), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([u8], { type: f.mime || 'application/octet-stream' }));
    if (open && /pdf/.test(f.mime || '')) { var w = window.open(url, '_blank'); if (w) return; }
    var a = document.createElement('a'); a.href = url; a.download = f.name || 'file'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 2000);
  }
  function pickFile(accept) { return new Promise(function (res) { var i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = function () { res(i.files && i.files[0]); }; i.click(); }); }
  function copy(text) { try { navigator.clipboard.writeText(text).then(function () { toast('Link copied'); }, function () { prompt('Copy the link:', text); }); } catch (e) { prompt('Copy the link:', text); } }
  function modal(html) { closeModal(); var m = document.createElement('div'); m.className = 'c2-modal c2'; m.id = 'c2-modal'; m.innerHTML = '<div>' + html + '</div>'; m.addEventListener('click', function (e) { if (e.target === m) closeModal(); }); m.addEventListener('click', onClick); m.addEventListener('change', onChange); document.body.appendChild(m); return m; }
  function closeModal() { var m = $('c2-modal'); if (m) m.remove(); }
  function mname(c) { var m = (D.form && D.form.methods || []).filter(function (x) { return x.code === c; })[0]; return m ? m.name : c; }
  function formLoad() { return D.form ? Promise.resolve(D.form) : api('c2Form').then(function (f) { D.form = f; ME = f.me || {}; role = ME.role || role; return f; }); }
  function changed() { if (typeof V.onChange === 'function') try { V.onChange(); } catch (e) {} }

  // ---------- views ----------
  function render() {
    if (!root) return;
    if (V.view === 'job') { root.innerHTML = '<div class="c2">' + jobView() + '</div>'; return; }
    root.innerHTML = '<div class="c2"><h2>Procedures · formats</h2><div class="rule"></div>' + (ME.admin === false ? '<div class="c2-card c2-empty">Only Shreeniwas and marketing@ update the procedure formats.</div>' : setupView()) + '</div>';
  }
  function newModal() {
    var ms = ((D.form && D.form.methods) || []).filter(function (m) { return m.active !== false; });
    modal('<h3>New prerequisite-form link</h3><p class="c2-muted">The customer fills the form from this link. A copy goes to sales and the responsible person.</p><div class="c2-f">' +
      '<div class="full"><label class="l">Customer (company) *</label><input type="text" id="nl-cust"></div><div><label class="l">Contact person</label><input type="text" id="nl-cp"></div>' +
      '<div><label class="l">Customer email</label><input type="email" id="nl-em"></div><div><label class="l">Mobile</label><input type="tel" id="nl-ph"></div>' +
      '<div class="full"><label class="l">Methods asked for (optional, the customer can change them)</label><div class="c2-mpick">' + ms.map(function (m) { return '<label title="' + esc(m.name) + '"><input type="checkbox" value="' + esc(m.code) + '" data-nlm>' + esc(m.code) + '</label>'; }).join('') + '</div></div>' +
      '<div class="full"><label class="l">Note for the team (optional)</label><textarea id="nl-note" placeholder="e.g. Called Shreeniwas directly; needs UT and MT by month end"></textarea></div></div>' +
      '<label class="c2-chk"><input type="checkbox" id="nl-send" checked> Email the link to the customer now</label>' +
      '<div class="c2-row" style="margin-top:10px"><span class="c2-sp"></span><button class="c2-btn ghost" data-act="close">Cancel</button><button class="c2-btn" data-act="link-make">Make the link</button></div>');
    var c = $('nl-cust'); if (c) c.focus();
  }
  function linkDone(r) {
    var link = r.link, msg = 'Dear ' + (r.request.contactPerson || 'Sir / Madam') + ', please fill in this short form for your NDT procedures: ' + link;
    modal('<h3>Link ready · ' + esc(r.request.reqNo) + '</h3><p>Share this link with <b>' + esc(r.request.customer) + '</b>.' + (r.sent ? ' It was also emailed to ' + esc(r.request.contactEmail) + '.' : '') + '</p>' +
      '<div class="c2-link"><input type="text" readonly value="' + esc(link) + '"><button class="c2-btn sm navy" data-copy="' + esc(link) + '">Copy</button></div>' +
      '<div class="c2-row" style="margin-top:12px"><a class="c2-btn ghost" style="text-decoration:none" target="_blank" href="https://wa.me/' + esc(String(r.request.contactPhone || '').replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')) + '?text=' + encodeURIComponent(msg) + '">Share on WhatsApp</a><span class="c2-sp"></span><button class="c2-btn" data-act="close">Done</button></div>');
  }
  function flow(r) {
    var i = FLOW.indexOf(r.status); if (r.status === 'Changes requested') i = 3;
    return '<div class="c2-flow">' + FLOW.map(function (s, j) { return '<div class="' + (r.status === 'Cancelled' ? '' : j < i ? 'd' : j === i ? 'c' : '') + '">' + esc(s === 'Sent for approval' && r.status === 'Changes requested' ? 'Changes asked' : s) + '</div>'; }).join('') + '</div>';
  }
  function jobView() {
    var r = D.job; if (!r || r.reqNo !== V.reqNo) return load('Opening ' + esc(V.reqNo || '') + '…');
    var L = ['OA linked', 'Drafting', 'Changes requested', 'Sent for approval'].indexOf(r.status) >= 0 && !!r.canWork && !!r.oaNo, rev = r.rev;
    var h = '<div class="c2-row" style="margin-bottom:6px"><button class="c2-btn sm ghost" data-act="back">← Mine to do</button><span class="c2-sp"></span>' + pill(r.status) + '</div>' +
      '<div class="c2-card"><div class="c2-row"><h3 style="margin:0;font-size:22px">' + esc(r.reqNo) + ' · ' + esc(r.customer) + '</h3></div>' + flow(r) +
      (r.status === 'Changes requested' ? '<div class="c2-warn"><b>The customer asked for changes.</b> ' + esc(lastNote(r, 'Changes requested')) + '</div>' : '') + '</div>';
    // left: customer + answers; right: drafts / approval / final
    var left = '<div class="c2-card"><h3>Customer</h3><div class="c2-dl"><div><span>Contact</span><b>' + esc(r.contactPerson || '–') + '</b></div><div><span>Email</span><b>' + esc(r.contactEmail || '–') + '</b></div>' +
      '<div><span>Mobile</span><b>' + esc(r.contactPhone || '–') + '</b></div><div><span>Link made by</span><b>' + esc(r.createdBy) + ' · ' + day(r.created) + '</b></div>' +
      '<div><span>OA / WO</span><b>' + esc(r.oaNo ? r.oaNo + (r.woNo ? ' · ' + r.woNo : '') : '–') + '</b></div><div><span>Level III</span><b>' + esc(r.level3 || '–') + '</b></div>' +
      '<div><span>Assigned to</span><b>' + esc(r.assignee || '–') + '</b></div><div><span>Due</span><b>' + (r.due ? esc(r.due) + ' ' + (['Drafting', 'Changes requested'].indexOf(r.status) >= 0 ? dueTxt(r) : '') : '–') + '</b></div></div>' +
      (r.note ? '<div class="c2-note" style="margin-top:10px">' + esc(r.note) + '</div>' : '') +
      '<label class="l">Prerequisite-form link</label><div class="c2-link"><input type="text" readonly value="' + esc(r.formLink) + '"><button class="c2-btn sm navy" data-copy="' + esc(r.formLink) + '">Copy</button>' + (r.status === 'Link sent' ? '<button class="c2-btn sm ghost" data-act="resend">Email again</button>' : '') + '</div>' +
      (r.canWork || cons() ? '<div class="c2-row" style="margin-top:10px"><button class="c2-btn sm ghost" data-act="details">Edit Level III / note</button>' + (cons() && r.status !== 'Cancelled' && r.status !== 'Delivered' ? '<button class="c2-btn sm red" data-act="cancel">Cancel request</button>' : '') + (cons() && r.status === 'Cancelled' ? '<button class="c2-btn sm ghost" data-act="reopen">Reopen</button>' : '') + '</div>' : '') + '</div>';
    left += answersCard(r, L);
    var right = '';
    if (r.status !== 'Link sent') right += linkCard(r) + (r.oaNo ? draftsCard(r, L, rev) + payCard(r) + finalCard(r) : '');
    else right += '<div class="c2-card"><h3>Waiting for the customer</h3><p class="c2-muted">The drafts can be made once the customer sends the form. Copy the link and share it, or email it again.</p></div>';
    right += '<div class="c2-card"><h3>History</h3>' + (r.history || []).slice().reverse().map(function (x) { return '<div class="c2-hist"><b>' + esc(x.ev) + '</b> · ' + esc(x.by) + ' <span class="c2-muted">' + esc(x.on) + '</span>' + (x.note ? '<div>' + esc(x.note) + '</div>' : '') + '</div>'; }).join('') + '</div>';
    return h + '<div class="c2-g2"><div>' + left + '</div><div>' + right + '</div></div>';
  }
  function linkCard(r) {
    var h = '';
    if (!r.oaNo && r.status !== 'Cancelled') {
      h = '<div class="c2-card" style="border-left:6px solid #e97132"><h3>Step 1 · Link to the OA (sales)</h3><p class="c2-muted">The customer has confirmed the enquiry. Send the quotation; once the PO is in and the Consultancy II OA is made, link it here. Drafting opens after that.</p>';
      if (r.canLink) {
        var oas = D.oas || [];
        h += oas.length ? '<div class="c2-row"><select id="c2-oa" style="flex:1"><option value="">Pick the Consultancy II OA…</option>' + oas.map(function (o) { return '<option value="' + esc(o.oaNo) + '"' + (String(o.client).toLowerCase() === String(r.customer).toLowerCase() ? ' selected' : '') + '>' + esc(o.oaNo + ' · ' + o.client + (o.woNo ? ' · WO ' + o.woNo : '')) + '</option>'; }).join('') + '</select><button class="c2-btn" data-act="link-oa">Link</button></div>'
          : '<div class="c2-warn">No open Consultancy II OA yet. Make the OA in the Orders tab first.</div>';
      } else h += '<div class="c2-note">Waiting for sales to link the OA.</div>';
      return h + '</div>';
    }
    if (r.canPick && !r.canAssign) return '<div class="c2-card" style="border-left:6px solid #e97132"><h3>Open in your team pool</h3><p class="c2-muted">Nobody is on this yet. Pick it up and it moves to your Mine to do, due in 24 hours.</p><div class="c2-row"><span class="c2-sp"></span><button class="c2-btn" data-act="pick">Pick up</button></div></div>';
    if (r.oaNo && r.canAssign && ['OA linked', 'Drafting', 'Changes requested', 'Sent for approval'].indexOf(r.status) >= 0) {
      var team = D.team || [];
      h = '<div class="c2-card"' + (r.assignee ? '' : ' style="border-left:6px solid #e97132"') + '><h3>' + (r.assignee ? 'Assigned to ' + esc(r.assignee) : 'Step 2 · Assign the drafting') + '</h3><p class="c2-muted">The team member sees it in Mine to do. Drafts are due 24 hours after you assign; a reminder goes out when they are late.</p>' +
        '<div class="c2-row"><select id="c2-asg" style="flex:1"><option value="">Pick a team member…</option>' + team.map(function (m) { return '<option value="' + esc(m.email) + '"' + (m.email === r.assigneeEmail ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select><button class="c2-btn' + (r.assignee ? ' ghost' : '') + '" data-act="assign">' + (r.assignee ? 'Reassign' : 'Assign') + '</button></div></div>';
    }
    return h;
  }
  function lastNote(r, ev) { var x = (r.history || []).filter(function (h) { return h.ev.indexOf(ev) === 0; }).pop(); return x ? x.note : ''; }
  function answersCard(r, editable) {
    if (!r.answers) return '';
    if (V.edit && window.C2F && D.form) return editCard(r);
    var F = window.C2F, fl = D.form && D.form.fields;
    if (!F || !fl) { kit().then(function () { return D.form ? null : api('c2Form').then(function (f) { D.form = f; }); }).then(render).catch(fail); return '<div class="c2-card">' + load('Loading the answers…') + '</div>'; }
    var a = r.answers, row = function (f, v) { var t = F.show(f, v); return t ? '<tr><td>' + esc(f.label) + '</td><td>' + esc(t).replace(/\n/g, '<br>') + '</td></tr>' : ''; };
    var h = '<div class="c2-card c2-ans"><div class="c2-row"><h3 style="margin:0">Customer\'s answers</h3><span class="c2-sp"></span>' + (r.canWork && editable ? '<button class="c2-btn sm navy" data-act="edit">Edit answers</button>' : '') + '</div>';
    F.sections(fl).forEach(function (s) { var b = s.fields.filter(function (f) { return f.fieldtype !== 'Attach Image'; }).map(function (f) { return row(f, a.common[f.fieldname]); }).join(''); if (b) h += '<h4>' + esc(s.name) + '</h4><table>' + b + '</table>'; });
    if (r.logo) h += '<p class="c2-muted">Logo: ' + esc(r.logo.name) + ' <button class="c2-btn sm ghost" data-file="logo">View</button></p>';
    (r.methods || []).forEach(function (c) { var b = fl.filter(function (f) { return f.method === c; }).map(function (f) { return row(f, (a.methods[c] || {})[f.fieldname]); }).join(''); h += '<h4>' + esc(mname(c)) + ' (' + c + ')</h4>' + (b ? '<table>' + b + '</table>' : '<p class="c2-muted">No details.</p>'); });
    return h + '</div>';
  }
  function editCard(r) {
    var F = C2F, fl = D.form.fields, a = V.draftAns || r.answers, ms = V.draftMethods || r.methods;
    var h = '<div class="c2-card" id="c2-edit"><div class="c2-row"><h3 style="margin:0">Edit answers</h3><span class="c2-sp"></span><button class="c2-btn sm ghost" data-act="edit-cancel">Cancel</button><button class="c2-btn sm" data-act="edit-save">Save answers</button></div>' +
      '<p class="c2-muted">Change what the customer sent (e.g. after a call). The customer\'s original copy is kept. Make the drafts again after saving.</p>' +
      '<label class="l">Methods</label><div class="c2-mpick">' + D.form.methods.filter(function (m) { return m.active; }).map(function (m) { var on = ms.indexOf(m.code) >= 0; return '<label class="' + (on ? 'on' : '') + '"><input type="checkbox" value="' + esc(m.code) + '" data-em' + (on ? ' checked' : '') + '>' + esc(m.code) + '</label>'; }).join('') + '</div>';
    F.sections(fl).forEach(function (s) { h += '<h4>' + esc(s.name) + '</h4><div data-sec="">' + F.html(s.fields.filter(function (f) { return f.fieldtype !== 'Attach Image'; }), a.common) + '</div>'; });
    ms.forEach(function (c) { h += '<h4>' + esc(mname(c)) + ' (' + c + ')</h4><div data-sec="' + esc(c) + '">' + F.html(fl.filter(function (f) { return f.method === c; }), (a.methods || {})[c] || {}) + '</div>'; });
    setTimeout(function () { var el = $('c2-edit'); if (el) F.wire(el); }, 0);
    return h + '<div class="c2-row"><span class="c2-sp"></span><button class="c2-btn" data-act="edit-save">Save answers</button></div></div>';
  }
  function readEdit() {
    var el = $('c2-edit'), F = C2F, fl = D.form.fields, out = { common: {}, methods: {} };
    Array.prototype.forEach.call(el.querySelectorAll('[data-sec]'), function (s) {
      var c = s.dataset.sec, v = F.read(s, fl.filter(function (f) { return c ? f.method === c : !f.method; }));
      if (c) out.methods[c] = v; else Object.assign(out.common, v);
    });
    var ms = Array.prototype.map.call(el.querySelectorAll('[data-em]:checked'), function (i) { return i.value; });
    return { answers: out, methods: ms };
  }
  function draftsCard(r, L, rev) {
    var h = '<div class="c2-card"><div class="c2-row"><h3 style="margin:0">Drafts · R' + rev + '</h3><span class="c2-sp"></span>' + (L ? '<button class="c2-btn sm navy" data-act="gen-all">Make all drafts</button>' : '') + '</div>' +
      '<p class="c2-muted">Each draft is the method\'s Word draft filled with the answers. The customer sees the PDF with a DRAFT watermark.</p>';
    (r.methods || []).forEach(function (c) {
      var d = (r.docs || {})[c], cur = d && d.rev === rev, m0 = ((D.form && D.form.methods) || []).filter(function (x) { return x.code === c; })[0], m = m0 ? { hasDraft: !!m0.draft } : null;
      h += '<div class="c2-mrow"><span class="c2-code">' + esc(c) + '</span><div class="c2-sp"><b>' + esc(mname(c)) + '</b><div class="c2-muted">' + (cur ? 'R' + d.rev + (d.manual ? ' · edited Word uploaded' : ' · made') + ' by ' + esc(d.by) + ' · ' + esc(d.on) : d ? 'R' + d.rev + ' is out of date' : (m && !m.hasDraft ? '<span style="color:#9c2f23">No Word draft in Setup yet</span>' : 'Not made yet')) + '</div></div>' +
        (d ? '<button class="c2-btn sm ghost" data-file="pdf" data-code="' + c + '">PDF</button>' + (r.canWork ? '<button class="c2-btn sm ghost" data-file="docx" data-code="' + c + '">Word</button>' : '') : '') +
        (L ? '<button class="c2-btn sm ghost" data-act="gen" data-code="' + c + '">' + (cur ? 'Make again' : 'Make') + '</button><button class="c2-btn sm ghost" data-act="upload" data-code="' + c + '" title="Upload your edited Word file for this method">Upload edited</button>' : '') + '</div>';
    });
    if (L) {
      var ready = (r.methods || []).every(function (c) { var d = (r.docs || {})[c]; return d && d.rev === rev; });
      h += '<label class="l">Note to the customer (optional)</label><input type="text" id="c2-anote" placeholder="e.g. Section 6 updated as discussed">' +
        '<div class="c2-row" style="margin-top:10px"><span class="c2-muted">' + (ready ? 'All R' + rev + ' drafts are ready.' : 'Make every draft of R' + rev + ' first.') + '</span><span class="c2-sp"></span><button class="c2-btn" data-act="send"' + (ready ? '' : ' disabled') + '>' + (r.status === 'Sent for approval' ? 'Send again' : 'Send for approval') + '</button></div>';
    }
    if (r.approveLink) h += '<label class="l">Customer\'s approval page</label><div class="c2-link"><input type="text" readonly value="' + esc(r.approveLink) + '"><button class="c2-btn sm navy" data-copy="' + esc(r.approveLink) + '">Copy</button></div>';
    return h + '</div>';
  }
  function payCard(r) {
    if (['Approved', 'Invoice requested', 'Paid', 'Final ready', 'Printed', 'Signed', 'Dispatched', 'Delivered'].indexOf(r.status) < 0) return '';
    var p = r.payment;
    return '<div class="c2-card"><h3>Invoice and payment</h3><div class="c2-dl"><div><span>Approved by customer</span><b>' + day(r.approved) + '</b></div><div><span>Invoice requested</span><b>' + (r.invoiceRequested ? day(r.invoiceRequested) : 'Not yet') + '</b></div>' +
      '<div><span>Payment</span><b>' + (p ? 'Received · ' + esc(p.on) + ' (' + esc(p.by) + ')' : 'Waiting for accounts') + '</b></div>' + (p && p.invoiceNo ? '<div><span>Invoice no.</span><b>' + esc(p.invoiceNo) + '</b></div>' : '') + '</div>' +
      (r.canWork && !p ? '<div class="c2-row" style="margin-top:10px"><span class="c2-muted">Accounts confirm the payment from the link in their email.</span><span class="c2-sp"></span><button class="c2-btn sm ghost" data-act="invoice">' + (r.invoiceRequested ? 'Email accounts again' : 'Request invoice') + '</button></div>' : '') + '</div>';
  }
  function finalCard(r) {
    if (!r.payment) return '';
    var fin = r.final || {}, has = Object.keys(fin).length, st = r.status;
    var h = '<div class="c2-card"><h3>Final documents</h3>' + (has ? '<p class="c2-muted">No watermark. Print these, get the Level III signature, then dispatch.</p>' : '<div class="c2-warn">The final documents are not made yet.</div>');
    (r.methods || []).forEach(function (c) { if (fin[c]) h += '<div class="c2-mrow"><span class="c2-code">' + esc(c) + '</span><div class="c2-sp"><b>' + esc(mname(c)) + '</b><div class="c2-muted">From R' + fin[c].rev + ' · ' + esc(fin[c].on) + '</div></div><button class="c2-btn sm navy" data-file="fpdf" data-code="' + c + '">PDF</button><button class="c2-btn sm ghost" data-file="fdocx" data-code="' + c + '">Word</button></div>'; });
    if (r.canWork) {
      if (st === 'Paid' || (st === 'Final ready' && !has)) h += '<div class="c2-row" style="margin-top:8px"><span class="c2-sp"></span><button class="c2-btn" data-act="final">Make final documents</button></div>';
      if (st === 'Final ready') h += '<div class="c2-row" style="margin-top:10px"><span class="c2-sp"></span><button class="c2-btn" data-act="printed">Mark as printed</button></div>';
      if (st === 'Printed') h += '<label class="l">Signed by (Level III)</label><div class="c2-row"><select id="c2-signer" style="flex:1"><option value="">Select…</option>' + (D.l3 || []).map(function (p) { return '<option' + (p.name === r.level3 ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select><button class="c2-btn" data-act="signed">Mark as signed</button></div>';
      if (st === 'Signed') h += '<div class="c2-f"><div><label class="l">Courier</label><input type="text" id="c2-cour" list="c2-couriers"><datalist id="c2-couriers"><option>DTDC</option><option>Blue Dart</option><option>Professional Couriers</option><option>India Post (Speed Post)</option><option>DHL</option><option>By hand</option></datalist></div><div><label class="l">AWB / docket no.</label><input type="text" id="c2-awb"></div></div>' +
        '<label class="c2-chk"><input type="checkbox" id="c2-notify" checked> Email the courier details to the customer</label><div class="c2-row"><span class="c2-sp"></span><button class="c2-btn" data-act="dispatched">Mark as dispatched</button></div>';
      if (st === 'Dispatched') h += '<p>Sent by <b>' + esc(r.courier) + '</b>, AWB <b>' + esc(r.awb) + '</b> on ' + day(r.dispatched) + '.</p><div class="c2-row"><span class="c2-sp"></span><button class="c2-btn" data-act="delivered">Mark as delivered</button></div>';
    }
    if (st === 'Delivered') h += '<p>Signed by <b>' + esc(r.signedBy) + '</b>, sent by ' + esc(r.courier) + ' (AWB ' + esc(r.awb) + '), delivered ' + day(r.delivered) + '.</p>';
    return h + '</div>';
  }

  // ---------- setup ----------
  function setupView() {
    var f = D.form; if (!f || !f.settings) { if (!busy) { busy = true; D.form = null; formLoad().then(function (x) { busy = false; if (!x.settings) { ME.admin = false; return; } return api('c2Level3').then(function (l) { D.l3 = l.people; }); }).then(render).catch(fail); } return load('Loading setup…'); }
    var tab = V.stab || 'methods';
    var h = '<div class="c2-nav">' + [['methods', 'Methods and Word drafts'], ['form', 'Form questions'], ['settings', 'Settings']].map(function (x) { return '<button data-stab="' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (tab === 'methods') {
      h += '<div class="c2-card"><div class="c2-row"><h3 style="margin:0">Methods</h3><span class="c2-sp"></span><button class="c2-btn sm" data-act="m-new">+ Add method</button></div><p class="c2-muted">Upload one Word (.docx) draft per method, with tags like {{CUSTOMER_NAME}} where the answers go. See "Tags" for the list.</p>';
      f.methods.forEach(function (m) {
        h += '<div class="c2-mrow"><span class="c2-code">' + esc(m.code) + '</span><div class="c2-sp"><b>' + esc(m.name) + '</b>' + (m.active ? '' : ' <span class="c2-pill pc">Hidden</span>') + '<div class="c2-muted">' + (m.draft ? 'Draft: ' + esc(m.draft.name) + ' · ' + esc(m.draft.on) + ' · ' + m.draft.tags.length + ' tags' : '<span style="color:#9c2f23">No Word draft yet</span>') + '</div></div>' +
          '<button class="c2-btn sm navy" data-act="m-up" data-code="' + esc(m.code) + '">' + (m.draft ? 'Replace draft' : 'Upload draft') + '</button>' + (m.draft ? '<button class="c2-btn sm ghost" data-act="m-get" data-code="' + esc(m.code) + '">Download</button>' : '') +
          '<button class="c2-btn sm ghost" data-act="m-tags" data-code="' + esc(m.code) + '">Tags</button><button class="c2-btn sm ghost" data-act="m-edit" data-code="' + esc(m.code) + '">Edit</button></div>';
      });
      h += '</div>' + (V.check ? checkCard() : '');
    } else if (tab === 'form') {
      var scope = V.scope || '', fl = f.fields.filter(function (x) { return (x.method || '') === scope; });
      h += '<div class="c2-card"><div class="c2-row"><h3 style="margin:0">Form questions</h3><span class="c2-sp"></span><select id="c2-scope" style="width:auto"><option value="">Common sections (all customers)</option>' + f.methods.map(function (m) { return '<option value="' + esc(m.code) + '"' + (scope === m.code ? ' selected' : '') + '>' + esc(m.code + ' · ' + m.name) + '</option>'; }).join('') + '</select><button class="c2-btn sm" data-act="f-new">+ Add question</button></div>' +
        '<p class="c2-muted">' + (scope ? 'Questions asked when the customer picks ' + esc(scope) + '.' : 'Asked to every customer, grouped by section.') + ' The tag shows where the answer goes in the Word draft.</p><div class="c2-scroll"><table><tr><th>Question</th><th>Type</th>' + (scope ? '' : '<th>Section</th>') + '<th>Tag</th><th>Required</th><th></th></tr>' +
        fl.map(function (x) { var t = x.fieldname.toUpperCase(); return '<tr' + (x.active ? '' : ' style="opacity:.5"') + '><td><b>' + esc(x.label) + '</b>' + (x.description ? '<div class="c2-muted">' + esc(x.description) + '</div>' : '') + '</td><td class="nw">' + esc(x.fieldtype) + '</td>' + (scope ? '' : '<td>' + esc(x.section) + '</td>') +
          '<td class="c2-tags">' + (x.fieldtype === 'Table' ? (window.C2F ? C2F.cols(x).map(function (c) { return '<code>{{' + t + '.' + c.key + '}}</code>'; }).join('') : '<code>{{' + t + '.…}}</code>') : '<code>{{' + t + '}}</code>') + '</td><td>' + (x.reqd ? 'Yes' : '') + '</td>' +
          '<td class="nw"><button class="c2-btn sm ghost" data-act="f-up" data-r="' + x._r + '">↑</button><button class="c2-btn sm ghost" data-act="f-down" data-r="' + x._r + '">↓</button><button class="c2-btn sm ghost" data-act="f-edit" data-r="' + x._r + '">Edit</button></td></tr>'; }).join('') + '</table></div></div>';
      if (!window.C2F) kit().then(render).catch(function () {});
    } else {
      var s = f.settings;
      h += '<div class="c2-card"><h3>Settings</h3><div class="c2-f"><div class="full"><label class="l">Accounts email for invoice requests</label><input type="text" id="s-acc" value="' + esc(s.accounts) + '" placeholder="accounts@iqs-ndt.org"></div>' +
        '<div class="full"><label class="l">Sales copy (leave empty to copy the sales team)</label><input type="text" id="s-sales" value="' + esc(s.salesCc) + '" placeholder="emails, separated by commas"></div>' +
        '<div class="full"><label class="l">Also copy on every request (besides Shreeniwas)</label><input type="text" id="s-resp" value="' + esc(s.respCc) + '"></div></div>' +
        '<h4>Level III signatories</h4><p class="c2-muted">From the Certifications tab (Level III). Add a certificate number to print it with {{LEVEL3_CERT}}, or add someone who is not in the team list.</p><table><tr><th>Name</th><th>Methods</th><th>Certificate no.</th></tr>' +
        (D.l3 || []).concat([{ name: '', methods: '', certNo: '' }]).map(function (p, i) { return '<tr data-l3="' + i + '"><td><input type="text" value="' + esc(p.name) + '" data-k="name"></td><td><input type="text" value="' + esc(p.methods) + '" data-k="methods"></td><td><input type="text" value="' + esc(p.certNo) + '" data-k="certNo"></td></tr>'; }).join('') + '</table>' +
        '<div class="c2-row" style="margin-top:12px"><span class="c2-sp"></span><button class="c2-btn" data-act="s-save">Save settings</button></div></div>';
    }
    return h;
  }
  function checkCard() {
    var c = V.check;
    return '<div class="c2-card c2-tags"><div class="c2-row"><h3 style="margin:0">Tags · ' + esc(c.code) + '</h3><span class="c2-sp"></span><button class="c2-btn sm ghost" data-act="check-close">Close</button></div>' +
      (c.tags ? '<p><b>In the draft:</b> ' + (c.tags.length ? c.tags.map(function (t) { return '<code class="' + (c.unknown.indexOf(t) >= 0 ? 'bad' : '') + '">{{' + esc(t) + '}}</code>'; }).join('') : 'none') + '</p>' + (c.unknown.length ? '<div class="c2-warn">Red tags match no question, so they print empty. Fix the spelling in Word or add the question.</div>' : '') : '') +
      '<p><b>Tags you can use:</b> ' + (c.known || []).map(function (t) { return '<code>{{' + esc(t) + '}}</code>'; }).join('') + '</p>' +
      '<p class="c2-muted">Type each tag in one go in Word. A table row with {{EQUIPMENT.MAKE}} repeats for every row the customer enters; {{EQUIPMENT.NO}} numbers them. A paragraph with {{ACTIVITY_SEQUENCE.LINE}} repeats for every line (keeps numbering). {{LOGO:20}} puts the customer\'s logo 20 mm high.</p></div>';
  }
  function methodModal(m) {
    m = m || { code: '', name: '', kind: 'Method', active: true, notes: '' };
    modal('<h3>' + (m.code ? 'Edit method ' + esc(m.code) : 'Add a method') + '</h3><div class="c2-f"><div><label class="l">Code *</label><input type="text" id="me-code" value="' + esc(m.code) + '"' + (m.code ? ' disabled' : '') + ' placeholder="e.g. LT"></div>' +
      '<div><label class="l">Kind</label><select id="me-kind"><option' + (m.kind === 'Method' ? ' selected' : '') + '>Method</option><option' + (m.kind === 'Procedure of procedures' ? ' selected' : '') + '>Procedure of procedures</option></select></div>' +
      '<div class="full"><label class="l">Name *</label><input type="text" id="me-name" value="' + esc(m.name) + '" placeholder="e.g. Leak Testing"></div><div class="full"><label class="l">Notes</label><input type="text" id="me-notes" value="' + esc(m.notes) + '"></div></div>' +
      '<label class="c2-chk"><input type="checkbox" id="me-act"' + (m.active ? ' checked' : '') + '> Show this method on the customer form</label>' + (m.code ? '' : '<p class="c2-muted">A new method gets the standard questions (document no., scope, code, acceptance standard, equipment, consumables, sequences). Change them under Form questions.</p>') +
      '<div class="c2-row"><span class="c2-sp"></span><button class="c2-btn ghost" data-act="close">Cancel</button><button class="c2-btn" data-act="m-save" data-new="' + (m.code ? '' : '1') + '">Save</button></div>');
  }
  function fieldModal(x) {
    var f = D.form, scope = V.scope || '';
    x = x || { label: '', fieldname: '', fieldtype: 'Data', options: '', reqd: false, description: '', section: '', method: scope, active: true };
    var secs = []; f.fields.forEach(function (y) { if (!y.method && secs.indexOf(y.section) < 0) secs.push(y.section); });
    modal('<h3>' + (x._r ? 'Edit question' : 'Add a question') + (x.method ? ' · ' + esc(x.method) : '') + '</h3><div class="c2-f"><div class="full"><label class="l">Question *</label><input type="text" id="fe-label" value="' + esc(x.label) + '"></div>' +
      '<div><label class="l">Type</label><select id="fe-type">' + f.types.map(function (t) { return '<option' + (t === x.fieldtype ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="l">Field name (tag)</label><input type="text" id="fe-name" value="' + esc(x.fieldname) + '" placeholder="made from the question"></div>' +
      (x.method ? '' : '<div class="full"><label class="l">Section</label><input type="text" id="fe-sec" list="fe-secs" value="' + esc(x.section) + '"><datalist id="fe-secs">' + secs.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('') + '</datalist></div>') +
      '<div class="full"><label class="l">Choices / table columns (one per line)</label><textarea id="fe-opt" placeholder="Only for Select, Multi Select and Table">' + esc(x.options) + '</textarea></div>' +
      '<div class="full"><label class="l">Help text</label><input type="text" id="fe-desc" value="' + esc(x.description) + '"></div></div>' +
      '<label class="c2-chk"><input type="checkbox" id="fe-req"' + (x.reqd ? ' checked' : '') + '> Required</label><label class="c2-chk"><input type="checkbox" id="fe-act"' + (x.active ? ' checked' : '') + '> Show on the form</label>' +
      '<div class="c2-row"><span class="c2-sp"></span><button class="c2-btn ghost" data-act="close">Cancel</button><button class="c2-btn" data-act="f-save" data-r="' + (x._r || '') + '" data-m="' + esc(x.method || '') + '">Save</button></div>');
  }

  // ---------- data ----------
  function openJob(no) {
    V.reqNo = no; V.edit = false; V.draftAns = null; V.draftMethods = null;
    var p = [api('c2Get', { reqNo: no }), formLoad(), kit()];
    if (!D.l3) p.push(api('c2Level3').then(function (l) { D.l3 = l.people; }).catch(function () { D.l3 = []; }));
    p.push(api('c2OaOptions').then(function (o) { D.oas = o.oas; }).catch(function () { D.oas = []; }));
    if (cons() && !D.team) p.push(api('c2Team').then(function (t) { D.team = t.team; }).catch(function () { D.team = []; }));
    Promise.all(p).then(function (x) { D.job = x[0].request; render(); }).catch(fail);
  }
  function setJob(r) { D.job = r.request; busy = false; render(); changed(); }
  function act(label, action, args) {
    if (busy) return Promise.resolve(); busy = true; toast(label);
    return api(action, Object.assign({ reqNo: V.reqNo }, args || {})).then(function (r) { setJob(r); return r; }).catch(fail);
  }
  function genAll() {
    var r = D.job, list = (r.methods || []).slice(), done = 0;
    if (busy) return; busy = true;
    var next = function () {
      if (!list.length) { busy = false; toast('All drafts made'); return render(); }
      var c = list.shift(); toast('Making the ' + c + ' draft (' + (++done) + ' of ' + r.methods.length + ')…');
      api('c2Gen', { reqNo: r.reqNo, code: c }).then(function (x) { D.job = x.request; render(); next(); }).catch(fail);
    };
    next();
  }
  function getFile(kind, code) { toast('Opening…'); api(kind === 'tpl' ? 'c2TplGet' : 'c2File', { reqNo: V.reqNo, kind: kind, code: code }).then(function (r) { saveFile(r.file, /pdf/.test(kind) || kind === 'logo'); }).catch(fail); }

  // ---------- events ----------
  function onClick(e) {
    var t = e.target.closest('[data-act],[data-copy],[data-file],[data-stab]'); if (!t) return;
    var d = t.dataset;
    if (d.copy) return copy(d.copy);
    if (d.stab) { V.stab = d.stab; V.check = null; return render(); }
    if (d.file) return getFile(d.file, d.code);
    var a = d.act, r = D.job;
    if (a === 'close') { closeModal(); return; }
    if (a === 'back') { closeModal(); if (typeof V.onBack === 'function') V.onBack(); return; }
    if (a === 'pick') return act('Picking it up…', 'c2Pick').then(function (x) { if (x) toast('It is yours now. Due in 24 hours.'); });
    if (a === 'link-make') {
      var ms = Array.prototype.map.call(document.querySelectorAll('[data-nlm]:checked'), function (i) { return i.value; });
      var args = { customer: $('nl-cust').value, contactPerson: $('nl-cp').value, contactEmail: $('nl-em').value, contactPhone: $('nl-ph').value, methods: ms, note: $('nl-note').value, sendEmail: $('nl-send').checked };
      t.disabled = true; t.textContent = 'Making…';
      return api('c2LinkNew', args).then(function (x) { x.sent = args.sendEmail; linkDone(x); changed(); }).catch(function (x) { t.disabled = false; t.textContent = 'Make the link'; toast(x.message); });
    }
    if (a === 'resend') return act('Emailing the link…', 'c2Resend').then(function (x) { if (x) toast('Link emailed to ' + x.request.contactEmail); });
    if (a === 'edit') { V.edit = true; return render(); }
    if (a === 'edit-cancel') { V.edit = false; return render(); }
    if (a === 'edit-save') { var ed = readEdit(); if (!ed.methods.length) return toast('Pick at least one method.'); V.edit = false; return act('Saving the answers…', 'c2Save', ed).then(function (x) { if (x) toast('Answers saved. Make the drafts again.'); }); }
    if (a === 'details') {
      return modal('<h3>Request details</h3><label class="l">Level III for these procedures</label><select id="dt-l3"><option value="">Select…</option>' +
        (D.l3 || []).map(function (p) { return '<option' + (p.name === r.level3 ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select><label class="l">Note</label><textarea id="dt-note">' + esc(r.note || '') + '</textarea>' +
        '<div class="c2-row" style="margin-top:10px"><span class="c2-sp"></span><button class="c2-btn ghost" data-act="close">Cancel</button><button class="c2-btn" data-act="details-save">Save</button></div>');
    }
    if (a === 'details-save') { var l3 = $('dt-l3').value, nt = $('dt-note').value; closeModal(); return act('Saving…', 'c2Save', { level3: l3, note: nt }); }
    if (a === 'link-oa') { var oa = $('c2-oa').value; if (!oa) return toast('Pick the OA.'); return act('Linking to ' + oa + '…', 'c2LinkOa', { oaNo: oa }).then(function (x) { if (x) toast('Linked. Shreeniwas has been asked to assign it.'); }); }
    if (a === 'assign') { var em = $('c2-asg').value; if (!em) return toast('Pick a team member.'); return act('Assigning…', 'c2Assign', { email: em }).then(function (x) { if (x) toast('Assigned to ' + x.request.assignee + ', due in 24 h'); }); }
    if (a === 'cancel') { var why = prompt('Cancel ' + r.reqNo + '? Reason (optional):'); if (why === null) return; return act('Cancelling…', 'c2Step', { step: 'cancel', note: why }); }
    if (a === 'reopen') return act('Reopening…', 'c2Step', { step: 'reopen' });
    if (a === 'gen-all') return genAll();
    if (a === 'gen') return act('Making the ' + d.code + ' draft…', 'c2Gen', { code: d.code }).then(function (x) { if (x) toast(d.code + ' draft ready'); });
    if (a === 'upload') return pickFile('.docx').then(function (file) { if (!file) return; if (!/\.docx$/i.test(file.name)) return toast('Please pick a Word .docx file.'); return b64file(file).then(function (b) { return act('Uploading ' + file.name + '…', 'c2DocUpload', { code: d.code, name: file.name, data: b }); }); });
    if (a === 'send') { if (!r.contactEmail) return toast('Add the customer email first.'); if (!confirm('Send the R' + r.rev + ' drafts to ' + r.contactEmail + ' for approval?')) return; return act('Sending to the customer…', 'c2SendApproval', { note: ($('c2-anote') || {}).value || '' }).then(function (x) { if (x) toast('Sent to ' + r.contactEmail); }); }
    if (a === 'invoice') return act('Emailing accounts…', 'c2Invoice').then(function (x) { if (x) toast('Invoice request sent to accounts'); });
    if (a === 'final') return act('Making the final documents…', 'c2Final');
    if (a === 'printed') return act('Saving…', 'c2Step', { step: 'printed' });
    if (a === 'signed') { var sg = $('c2-signer').value; if (!sg) return toast('Pick the Level III who signed.'); return act('Saving…', 'c2Step', { step: 'signed', signedBy: sg }); }
    if (a === 'dispatched') return act('Saving…', 'c2Step', { step: 'dispatched', courier: $('c2-cour').value, awb: $('c2-awb').value, notify: $('c2-notify').checked });
    if (a === 'delivered') return act('Saving…', 'c2Step', { step: 'delivered' });
    // setup
    if (a === 'm-new') return methodModal(null);
    if (a === 'm-edit') return methodModal(D.form.methods.filter(function (m) { return m.code === d.code; })[0]);
    if (a === 'm-save') {
      var args2 = { isNew: !!d.new, code: $('me-code').value, name: $('me-name').value, kind: $('me-kind').value, notes: $('me-notes').value, active: $('me-act').checked, renameSection: true };
      return api('c2MethodSave', args2).then(function (f) { f.settings = D.form.settings; D.form = f; closeModal(); toast('Method saved'); render(); }).catch(function (x) { toast(x.message); });
    }
    if (a === 'm-up') return pickFile('.docx').then(function (file) {
      if (!file) return; if (!/\.docx$/i.test(file.name)) return toast('Please pick a Word .docx file (open a .doc in Word and Save As .docx).');
      toast('Uploading ' + file.name + '…');
      return b64file(file).then(function (b) { return api('c2DraftUpload', { code: d.code, name: file.name, data: b }); }).then(function (x) {
        x.form.settings = D.form.settings; D.form = x.form;
        return api('c2DraftCheck', { code: d.code }).then(function (c) { V.check = Object.assign({ code: d.code }, c); toast(c.unknown.length ? 'Uploaded. ' + c.unknown.length + ' tag(s) match no question.' : 'Draft uploaded, all tags match.'); render(); });
      });
    }).catch(fail);
    if (a === 'm-get') return getFile('tpl', d.code);
    if (a === 'm-tags') { var m = D.form.methods.filter(function (x) { return x.code === d.code; })[0]; return (m.draft ? api('c2DraftCheck', { code: d.code }) : Promise.resolve(null)).then(function (c) { V.check = Object.assign({ code: d.code, known: knownTags(d.code) }, c || {}); render(); }).catch(fail); }
    if (a === 'check-close') { V.check = null; return render(); }
    if (a === 'f-new') return fieldModal(null);
    if (a === 'f-edit') return fieldModal(D.form.fields.filter(function (x) { return x._r === +d.r; })[0]);
    if (a === 'f-up' || a === 'f-down') return api('c2FieldMove', { _r: +d.r, dir: a === 'f-up' ? -1 : 1 }).then(function (f) { f.settings = D.form.settings; D.form = f; render(); }).catch(fail);
    if (a === 'f-save') {
      var x = { _r: d.r ? +d.r : null, method: d.m, label: $('fe-label').value, fieldname: $('fe-name').value, fieldtype: $('fe-type').value, options: $('fe-opt').value, description: $('fe-desc').value, reqd: $('fe-req').checked, active: $('fe-act').checked, section: ($('fe-sec') || {}).value || '' };
      return api('c2FieldSave', x).then(function (f) { f.settings = D.form.settings; D.form = f; closeModal(); toast('Question saved'); render(); }).catch(function (y) { toast(y.message); });
    }
    if (a === 's-save') {
      var l3 = Array.prototype.map.call(root.querySelectorAll('[data-l3]'), function (tr) { var o = {}; Array.prototype.forEach.call(tr.querySelectorAll('input'), function (i) { o[i.dataset.k] = i.value.trim(); }); return o; }).filter(function (o) { return o.name; });
      return api('c2Settings', { accounts: $('s-acc').value, salesCc: $('s-sales').value, respCc: $('s-resp').value, level3: l3 }).then(function (s) { D.form.settings = s.settings; return api('c2Level3'); }).then(function (l) { D.l3 = l.people; toast('Settings saved'); render(); }).catch(fail);
    }
  }
  function knownTags(code) {
    var k = ['REQ_NO', 'DATE', 'METHOD', 'METHOD_NAME', 'CUSTOMER', 'LOGO', 'HEADER_TEXT', 'FOOTER_TEXT', 'LEVEL3_NAME', 'LEVEL3_METHODS', 'LEVEL3_CERT'];
    D.form.fields.filter(function (f) { return f.active && (!f.method || f.method === code); }).forEach(function (f) {
      var t = f.fieldname.toUpperCase();
      if (f.fieldtype === 'Table') { k.push(t + '.NO'); (window.C2F ? C2F.cols(f) : []).forEach(function (c) { k.push(t + '.' + c.key); }); }
      else if (f.fieldtype !== 'Attach Image') { k.push(t); if (/Text|Multi/.test(f.fieldtype)) k.push(t + '.LINE'); }
    });
    return k;
  }
  function onChange(e) {
    var t = e.target;
    if (t.id === 'c2-scope') { V.scope = t.value; return render(); }
    if (t.matches('[data-nlm],[data-em]')) { t.parentNode.classList.toggle('on', t.checked); if (t.matches('[data-em]')) { var ed = readEdit(); V.draftAns = ed.answers; V.draftMethods = ed.methods; render(); } }
  }
  function onInput(e) { if (e.target.id === 'c2-q') { V.q = e.target.value.trim(); clearTimeout(onInput.t); onInput.t = setTimeout(function () { var p = e.target.selectionStart; render(); var q = $('c2-q'); if (q) { q.focus(); try { q.setSelectionRange(p, p); } catch (x) {} } }, 250); } }

  // ---------- bridge ----------
  function wire(el) { if (el.dataset.c2w) return; el.dataset.c2w = '1'; el.addEventListener('click', onClick); el.addEventListener('change', onChange); el.addEventListener('input', onInput); }
  window.QTSConsult = {
    attach: function (bridge) {
      if (Q) return; Q = bridge;
      var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
      var S = Q.S(), btn = $('consultTab');
      if (S.c2Admin && btn) btn.hidden = false;
      var check = function () {
        if (!Q.S().token) return;
        Q.api('c2Hello').then(function (r) { role = r.role || ''; Q.S().c2Admin = !!r.admin; Q.persist(); if (btn) btn.hidden = !r.admin; }).catch(function () {});
      };
      setTimeout(check, 1900); QTSConsult.recheck = check;
    },
    // Procedures tab: formats only
    show: function () {
      root = $('tab-consult'); if (!root) return;
      root.hidden = false; document.body.classList.add('c2-on'); wire(root);
      V.view = 'setup'; V.onBack = null; V.onChange = null; render();
    },
    hide: function () { document.body.classList.remove('c2-on'); closeModal(); var r = $('tab-consult'); if (r) r.hidden = true; },
    // Mine to do: one request inside the given element
    job: function (el, reqNo, onBack, onChange) { root = el; wire(el); V.view = 'job'; V.onBack = onBack; V.onChange = onChange; D.job = null; render(); openJob(reqNo); },
    newLink: function (onChange) { V.onChange = onChange; formLoad().then(newModal).catch(fail); },
    // Consultancy tab > Procedures: the same setup screen inside the given element
    mount: function (el) { root = el; wire(el); V.view = 'setup'; V.onBack = null; V.onChange = null; render(); },
    unmount: function () { closeModal(); },
    close: closeModal
  };
  if (window.QTS) QTSConsult.attach(window.QTS);
})();
