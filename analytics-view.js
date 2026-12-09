/* QInsight analytics views, shared by HelpDesk → Analytics and the Leadership dashboard (module HD / AN).
 * QAN.render(box, data, view) draws one view of the payload from hdAnalytics_; QAN.views lists them.
 * QAN.summary(data) gives a plain-text summary for "Copy for AI". */
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var num = function (n, d) { if (n == null || n === '') return '–'; return Number(n).toLocaleString('en-IN', { maximumFractionDigits: d == null ? 1 : d }); };
  var inr = function (n) { return n == null ? '–' : '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 }); };
  var pct = function (n) { return n == null ? '–' : num(n) + '%'; };
  var css = '.qan-k{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;margin:8px 0}' +
    '.qan-t{border:1px solid #dde3ea;border-radius:10px;padding:9px 11px;background:#fff;position:relative}.qan-t b{display:block;font-size:24px;color:#0e2841;line-height:1.15;font-variant-numeric:tabular-nums}' +
    '.qan-t span{font-size:13px;color:#5a6a7a;display:block}.qan-t i{font-style:normal;font-size:12px;font-weight:700;border-radius:999px;padding:1px 7px;display:inline-block;margin-top:4px}' +
    '.qan-ok{background:#e8f5ee;color:#1d5e40}.qan-bad{background:#fbecea;color:#8a2d23}.qan-na{background:#eef3f7;color:#5a6a7a}' +
    '.qan-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:12px}.qan h3{font-size:16px;color:#0e2841;margin:12px 0 6px}' +
    '.qan table{border-collapse:collapse;width:100%;font-size:14px}.qan th,.qan td{padding:5px 7px;border-bottom:1px solid #dde3ea;text-align:left;vertical-align:top}' +
    '.qan th{background:#0e2841;color:#fff;font-weight:600;position:sticky;top:0}.qan td.n,.qan th.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}' +
    '.qan .tb{overflow:auto;max-height:440px;border:1px solid #dde3ea;border-radius:8px}.qan svg{width:100%;height:auto;display:block}' +
    '.qan .nt{font-size:13px;color:#5a6a7a;margin:4px 0}.qan .lg{display:flex;gap:14px;font-size:13px;color:#5a6a7a;margin:4px 0;flex-wrap:wrap}.qan .lg i{display:inline-block;width:14px;height:3px;margin-right:5px;vertical-align:middle}' +
    '.qan .low{color:#8a2d23;font-weight:700}.qan .bx{background:#fff;border:1px solid #dde3ea;border-radius:12px;padding:12px 14px;margin-bottom:12px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // tile: value, label, optional {target, higher:true|false, unit}
  function tile(v, label, tg) {
    var chip = '';
    if (tg && tg.target != null) {
      if (v == null || v === '–') chip = '<i class="qan-na">No data yet</i>';
      else { var good = tg.higher === false ? Number(tg.raw != null ? tg.raw : v) <= tg.target : Number(tg.raw != null ? tg.raw : v) >= tg.target; chip = '<i class="' + (good ? 'qan-ok' : 'qan-bad') + '">' + (good ? 'On target' : 'Off target') + ' · ' + (tg.higher === false ? '≤ ' : '≥ ') + num(tg.target) + (tg.unit || '') + '</i>'; }
    }
    return '<div class="qan-t"><b>' + esc(v == null ? '–' : v) + '</b><span>' + esc(label) + '</span>' + chip + '</div>';
  }
  function table(cols, rows, numCols) {
    numCols = numCols || [];
    return '<div class="tb"><table><tr>' + cols.map(function (c, i) { return '<th' + (numCols.indexOf(i) >= 0 ? ' class="n"' : '') + '>' + esc(c) + '</th>'; }).join('') + '</tr>' +
      (rows.length ? rows.map(function (r) { return '<tr>' + r.map(function (v, i) { return '<td' + (numCols.indexOf(i) >= 0 ? ' class="n"' : '') + '>' + (v && v.html ? v.html : esc(v == null ? '–' : v)) + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + cols.length + '" style="color:#5a6a7a">No data in this period.</td></tr>') + '</table></div>';
  }
  function bars(items, label, opts) {   // items: [{x, v, e?}]
    opts = opts || {};
    if (!items.length) return '<p class="nt">No data yet.</p>';
    var W = 900, H = opts.h || 190, P = { l: 44, r: 8, t: 10, b: 26 }, n = items.length, max = Math.max.apply(null, items.map(function (d) { return d.v; }).concat([1]));
    var bw = (W - P.l - P.r) / n, y = function (v) { return P.t + (H - P.t - P.b) * (1 - v / max); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">';
    [0, .5, 1].forEach(function (f) { var v = Math.round(max * f); s += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e6ebf0"/><text x="' + (P.l - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="11" fill="#5a6a7a">' + num(v, 0) + '</text>'; });
    items.forEach(function (d, i) {
      var x = P.l + i * bw + bw * .15, w = Math.max(1, bw * .7);
      s += '<rect x="' + x + '" y="' + y(d.v) + '" width="' + w + '" height="' + (H - P.b - y(d.v)) + '" fill="#156082" rx="2"><title>' + esc(d.x + ': ' + num(d.v) + (d.t ? ' · ' + d.t : '')) + '</title></rect>';
      if (d.e) s += '<rect x="' + x + '" y="' + y(d.e) + '" width="' + w + '" height="' + (H - P.b - y(d.e)) + '" fill="#e97132" rx="2"/>';
      if (n <= 24 || i % Math.ceil(n / 12) === 0) s += '<text x="' + (x + w / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#5a6a7a">' + esc(d.x) + '</text>';
    });
    return s + '</svg>';
  }
  function lines(points, series, target) {   // points: [{x, a, b}], series: [[key, label, color]], target: number (percent)
    var pts = points.filter(function (p) { return series.some(function (s) { return p[s[0]] != null; }); });
    if (pts.length < 1) return '<p class="nt">Not enough weeks yet.</p>';
    var W = 900, H = 200, P = { l: 40, r: 10, t: 12, b: 26 }, n = pts.length;
    var x = function (i) { return n === 1 ? (W + P.l) / 2 : P.l + i * (W - P.l - P.r) / (n - 1); }, y = function (v) { return P.t + (H - P.t - P.b) * (1 - v / 100); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Weekly trend">';
    [0, 50, 100].forEach(function (v) { s += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e6ebf0"/><text x="' + (P.l - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="11" fill="#5a6a7a">' + v + '%</text>'; });
    if (target != null) s += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + y(target) + '" y2="' + y(target) + '" stroke="#5a6a7a" stroke-dasharray="5 4"/><text x="' + (W - P.r) + '" y="' + (y(target) - 4) + '" text-anchor="end" font-size="11" fill="#5a6a7a">target ' + target + '%</text>';
    series.forEach(function (sr) {
      var d = '', dots = '';
      pts.forEach(function (p, i) { if (p[sr[0]] == null) return; d += (d ? 'L' : 'M') + x(i) + ' ' + y(p[sr[0]]); dots += '<circle cx="' + x(i) + '" cy="' + y(p[sr[0]]) + '" r="3.5" fill="' + sr[2] + '"><title>' + esc(p.x + ' · ' + sr[1] + ': ' + p[sr[0]] + '%') + '</title></circle>'; });
      s += '<path d="' + d + '" fill="none" stroke="' + sr[2] + '" stroke-width="2.5"/>' + dots;
    });
    pts.forEach(function (p, i) { if (n <= 14 || i % Math.ceil(n / 10) === 0) s += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#5a6a7a">' + esc(p.x) + '</text>'; });
    return s + '</svg><div class="lg">' + series.map(function (sr) { return '<span><i style="background:' + sr[2] + '"></i>' + esc(sr[1]) + '</span>'; }).join('') + '</div>';
  }
  function kv(o) { return Object.keys(o || {}).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
  function failed(part) { return part && part.error ? '<div class="bx"><p class="low">Could not read this part: ' + esc(part.error) + '</p></div>' : ''; }
  var wk = function (d) { var p = d.split('-'); return +p[2] + '/' + +p[1]; };

  // ----- views -----
  function vAll(D) {
    var T = D.targets, qt = D.qt || {}, ql = D.ql || {}, qc = (D.qc || {}).claims || {}, ad = (D.qc || {}).advances || {}, sy = D.sys || {}, hd = D.hd || {};
    return '<div class="bx"><h3 style="margin-top:0">Scorecard against targets</h3><div class="qan-k">' +
      tile(pct(sy.adoption), 'Staff using the app', { target: T.adoption, unit: '%', raw: sy.adoption }) +
      tile(pct(qt.fill), 'QT · Timesheet fill rate', { target: T.fill, unit: '%', raw: qt.fill }) +
      tile(pct(qt.onTime), 'QT · Filled on time', { target: T.onTime, unit: '%', raw: qt.onTime }) +
      tile(pct(qt.invoiceable), 'QT · Invoiceable share', { target: T.invoiceable, unit: '%', raw: qt.invoiceable }) +
      tile(ql.leave && ql.leave.avgHrs != null ? num(ql.leave.avgHrs) + ' h' : null, 'QL · Leave decided in (avg)', { target: T.leaveHrs, higher: false, unit: ' h', raw: ql.leave && ql.leave.avgHrs }) +
      tile(qc.avgApprHrs != null ? num(qc.avgApprHrs) + ' h' : null, 'QC · Claim approved in (avg)', { target: T.claimHrs, higher: false, unit: ' h', raw: qc.avgApprHrs }) +
      tile(qc.avgPayDays != null ? num(qc.avgPayDays) + ' d' : null, 'QC · Paid after approval (avg)', { target: T.payDays, higher: false, unit: ' d', raw: qc.avgPayDays }) +
      tile(pct(sy.errorPct), 'QX · Backend errors', { target: T.errorPct, higher: false, unit: '%', raw: sy.errorPct }) +
      tile(sy.avgMs != null ? num(sy.avgMs, 0) + ' ms' : null, 'QX · Average response', { target: T.avgMs, higher: false, unit: ' ms', raw: sy.avgMs }) +
      tile(pct(sy.emails && sy.emails.failPct), 'QN · Failed emails', { target: T.emailFailPct, higher: false, unit: '%', raw: sy.emails && sy.emails.failPct }) +
      tile(hd.avgCloseDays != null ? num(hd.avgCloseDays) + ' d' : null, 'HD · Tickets closed in (avg)', { target: T.ticketDays, higher: false, unit: ' d', raw: hd.avgCloseDays }) +
      '</div><p class="nt">Period ' + esc(D.from) + ' to ' + esc(D.to) + ' · worked out ' + esc(D.built) + '. Logging of app use and emails started on 9 Dec 2026, so those numbers grow from there.</p></div>' +
      '<div class="bx"><h3 style="margin-top:0">Needs attention</h3><div class="qan-k">' +
      tile(num(qt.missing, 0), 'Timesheet days not filled') + tile(num(ql.leave && ql.leave.pendingOver48h, 0), 'Leave waiting over 48 h') +
      tile(num(qc.pendingOver72h, 0), 'Claims waiting approval over 72 h') + tile(inr(qc.approvedUnpaid), 'Approved claims not paid (' + num(qc.approvedUnpaidN, 0) + ')') +
      tile(inr(ad.outstanding), 'Advances not settled (' + num(ad.outstandingN, 0) + ')') + tile(num(ad.overdueN, 0), 'Advances unsettled 7+ days after trip') +
      tile(num(hd.open, 0), 'Open HelpDesk tickets') + tile(num(hd.openOver7d, 0), 'Tickets open over 7 days') + '</div></div>';
  }
  function vQT(D) {
    var q = D.qt || {}; if (q.error) return failed(q);
    var T = D.targets;
    return '<div class="bx"><div class="qan-k">' + tile(pct(q.fill), 'Fill rate', { target: T.fill, unit: '%', raw: q.fill }) + tile(pct(q.onTime), 'Filled on time (same or next day)', { target: T.onTime, unit: '%', raw: q.onTime }) +
      tile(num(q.missing, 0), 'Days not filled') + tile(num(q.filledByHr, 0), 'Days filled in by HR') + tile(pct(q.invoiceable), 'Invoiceable share of worked days', { target: T.invoiceable, unit: '%', raw: q.invoiceable }) +
      tile(num(q.md), 'Invoiceable man-days') + tile(num(q.avgHours) + ' h', 'Average hours per worked day') + tile(num(q.extra) + ' h', 'Extra hours (after 5:30 pm)') +
      tile(num(q.headcount, 0), 'Active staff') + tile(num(q.workingDays, 0), 'Working days in period') + '</div>' +
      '<h3>Weekly trend</h3>' + lines((q.weeks || []).map(function (w) { return { x: wk(w.week), a: w.fill, b: w.onTime, c: w.inv }; }), [['a', 'Fill rate', '#156082'], ['b', 'On time', '#e97132'], ['c', 'Invoiceable', '#8fa9c4']], T.fill) + '</div>' +
      '<div class="bx"><h3 style="margin-top:0">By department</h3>' + table(['Department', 'People', 'Fill %', 'On time %', 'Worked days', 'Invoiceable %', 'Man-days', 'Avg h/day'],
        (q.depts || []).map(function (d) { return [d.dept, d.people, pct(d.fill), pct(d.onTime), num(d.worked), pct(d.inv), num(d.md), num(d.avgHours)]; }), [1, 2, 3, 4, 5, 6, 7]) + '</div>' +
      '<div class="bx"><h3 style="margin-top:0">By person (lowest fill rate first)</h3>' + table(['Person', 'Department', 'Filled / expected', 'Fill %', 'On time %', 'By HR', 'Worked days', 'Invoiceable %', 'Avg h/day', 'Extra h', 'Challenges'],
        (q.people || []).map(function (p) { return [p.name + ' (' + p.id + ')', p.dept, p.filled + ' / ' + p.expected, { html: '<span class="' + (p.fill != null && p.fill < T.fill ? 'low' : '') + '">' + pct(p.fill) + '</span>' }, pct(p.onTime), p.byHr, num(p.worked), pct(p.inv), num(p.avgHours), num(p.extra), p.challenges]; }), [2, 3, 4, 5, 6, 7, 8, 9, 10]) + '</div>';
  }
  function vQL(D) {
    var q = D.ql || {}; if (q.error) return failed(q);
    var T = D.targets, part = function (x, name, unit) {
      x = x || {};
      return '<div class="bx"><h3 style="margin-top:0">' + name + '</h3><div class="qan-k">' + tile(num(x.count, 0), 'Applications') + tile(num(x.units) + unit, 'Total asked') +
        tile(x.avgHrs != null ? num(x.avgHrs) + ' h' : null, 'Decided in (average)', { target: T.leaveHrs, higher: false, unit: ' h', raw: x.avgHrs }) + tile(x.medianHrs != null ? num(x.medianHrs) + ' h' : null, 'Decided in (median)') +
        tile(pct(x.within), 'Decided within ' + T.leaveHrs + ' h') + tile(num(x.pendingOver48h, 0), 'Waiting over 48 h now') + '</div>' +
        '<div class="qan-g"><div>' + table(['Status', 'Count'], kv(x.status), [1]) + '</div><div>' + table(['Department', 'Applications'], kv(x.byDept), [1]) + '</div></div></div>';
    };
    return part(q.leave, 'Leave', ' days') + part(q.compoff, 'Comp-off claims', ' h worked');
  }
  function vQC(D) {
    var q = D.qc || {}; if (q.error) return failed(q);
    var c = q.claims || {}, a = q.advances || {}, T = D.targets;
    return '<div class="bx"><h3 style="margin-top:0">Claims</h3><div class="qan-k">' + tile(num(c.count, 0), 'Claims submitted') + tile(inr(c.claimed), 'Claimed') + tile(inr(c.approved), 'Approved') + tile(inr(c.paid), 'Paid') +
      tile(c.avgApprHrs != null ? num(c.avgApprHrs) + ' h' : null, 'Approved in (average)', { target: T.claimHrs, higher: false, unit: ' h', raw: c.avgApprHrs }) + tile(pct(c.apprWithin), 'Approved within ' + T.claimHrs + ' h') +
      tile(c.avgPayDays != null ? num(c.avgPayDays) + ' d' : null, 'Paid after approval (average)', { target: T.payDays, higher: false, unit: ' d', raw: c.avgPayDays }) + tile(pct(c.payWithin), 'Paid within ' + T.payDays + ' days') +
      tile(num(c.pendingApproval, 0), 'Waiting for approval now') + tile(num(c.pendingOver72h, 0), '…of which over 72 h') + tile(inr(c.approvedUnpaid), 'Approved, not paid (' + num(c.approvedUnpaidN, 0) + ')') + '</div>' +
      '<div class="qan-g"><div><h3>Claimed by department</h3>' + table(['Department', 'Claimed'], kv(c.byDept).map(function (r) { return [r[0], inr(r[1])]; }), [1]) + '</div>' +
      '<div><h3>By claim type</h3>' + table(['Type', 'Claimed'], kv(c.byType).map(function (r) { return [r[0], inr(r[1])]; }), [1]) + '<h3>Status</h3>' + table(['Status', 'Count'], kv(c.status), [1]) + '</div></div>' +
      '<p class="nt">Amounts are as entered (mostly INR). Withdrawn claims are left out.</p></div>' +
      '<div class="bx"><h3 style="margin-top:0">Advances</h3><div class="qan-k">' + tile(num(a.count, 0), 'Advances requested') + tile(inr(a.requested), 'Amount requested') + tile(inr(a.outstanding), 'Paid, not settled yet (' + num(a.outstandingN, 0) + ')') + tile(num(a.overdueN, 0), 'Unsettled 7+ days after the trip') + '</div></div>';
  }
  function vSys(D) {
    var s = D.sys || {}; if (s.error) return failed(s);
    var T = D.targets, HRS = []; for (var i = 0; i < 24; i++) HRS.push({ x: i < 10 ? '0' + i : String(i), v: (s.hours || [])[i] || 0 });
    var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return '<div class="bx"><div class="qan-k">' + tile(num(s.requests, 0), 'Backend requests') + tile(pct(s.errorPct), 'Errors', { target: T.errorPct, higher: false, unit: '%', raw: s.errorPct }) +
      tile(s.avgMs != null ? num(s.avgMs, 0) + ' ms' : null, 'Average response', { target: T.avgMs, higher: false, unit: ' ms', raw: s.avgMs }) + tile(num(s.slow, 0), 'Slow requests (over 8 s)') +
      tile(num(s.emails && s.emails.sent, 0), 'QN · Emails sent') + tile(num(s.emails && s.emails.failed, 0), 'QN · Emails failed') +
      tile(pct(s.adoption), 'Staff using the app', { target: T.adoption, unit: '%', raw: s.adoption }) + tile(num(s.usersActive, 0) + ' / ' + num(s.headcount, 0), 'People active / staff') + '</div>' +
      '<h3>Requests per day</h3><div class="lg"><span><i style="background:#156082"></i>Requests</span><span><i style="background:#e97132"></i>Errors</span></div>' +
      bars((s.days || []).map(function (d) { return { x: wk(d.d), v: d.n, e: d.e, t: d.users + ' people, avg ' + d.avg + ' ms' }; }), 'Requests per day') + '</div>' +
      '<div class="qan-g"><div class="bx"><h3 style="margin-top:0">By module</h3>' + table(['Module', 'Requests', 'Errors', 'Avg ms'], (s.modules || []).map(function (m) { return [m.m, num(m.n, 0), num(m.e, 0), num(m.avg, 0)]; }), [1, 2, 3]) + '</div>' +
      '<div class="bx"><h3 style="margin-top:0">When people use the app (hour of day, IST)</h3>' + bars(HRS, 'Requests by hour', { h: 160 }) +
      '<h3>By weekday</h3>' + bars((s.weekdays || []).map(function (v, i) { return { x: WD[i], v: v }; }), 'Requests by weekday', { h: 140 }) + '</div></div>';
  }
  function vHD(D) {
    var h = D.hd || {}; if (h.error) return failed(h);
    var T = D.targets;
    return '<div class="bx"><div class="qan-k">' + tile(num(h.raised, 0), 'Tickets raised') + tile(num(h.open, 0), 'Open now') + tile(num(h.openOver7d, 0), 'Open over 7 days') +
      tile(h.avgCloseDays != null ? num(h.avgCloseDays) + ' d' : null, 'Closed in (average)', { target: T.ticketDays, higher: false, unit: ' d', raw: h.avgCloseDays }) +
      tile(num(h.crApproved, 0), 'Change requests approved') + tile(num(h.crDone, 0), 'Change requests live') + '</div>' +
      '<div class="qan-g"><div>' + table(['Module', 'Tickets'], kv(h.byModule), [1]) + '</div><div>' + table(['Type', 'Tickets'], kv(h.byType), [1]) + table(['Status', 'Tickets'], kv(h.byStatus), [1]) + '</div></div></div>';
  }
  function vPeople(D) {
    var q = D.qt || {}, s = D.sys || {}, T = D.targets, use = {};
    (s.people || []).forEach(function (p) { use[p.id] = p; });
    var rows = (q.people || []).map(function (p) { var u = use[p.id] || {}; return [p.name + ' (' + p.id + ')', p.dept, num(u.days || 0, 0), num(u.n || 0, 0), { html: '<span class="' + (p.fill != null && p.fill < T.fill ? 'low' : '') + '">' + pct(p.fill) + '</span>' }, pct(p.onTime), num(p.avgHours), num(p.extra), p.challenges]; });
    return '<div class="bx"><h3 style="margin-top:0">Usage by department</h3>' + table(['Department', 'People active', 'Requests'], (s.depts || []).map(function (d) { return [d.dept, d.users, num(d.n, 0)]; }), [1, 2]) + '</div>' +
      '<div class="bx"><h3 style="margin-top:0">People: app use and timesheet habits</h3><p class="nt">Days active = days the person opened or used the app. Sorted by lowest fill rate.</p>' +
      table(['Person', 'Department', 'Days active', 'Requests', 'Fill %', 'On time %', 'Avg h/day', 'Extra h', 'Challenges raised'], rows, [2, 3, 4, 5, 6, 7, 8]) + '</div>';
  }
  var VIEWS = [['all', 'All modules', vAll], ['qt', 'QT · Timesheet', vQT], ['ql', 'QL · Leave', vQL], ['qc', 'QC · Claims', vQC], ['sys', 'QX / QN · System & emails', vSys], ['hd', 'HD · HelpDesk', vHD], ['people', 'People & usage', vPeople]];
  function render(box, D, view) {
    var v = VIEWS.filter(function (x) { return x[0] === view; })[0] || VIEWS[0];
    box.innerHTML = '<div class="qan">' + v[2](D) + '</div>';
  }
  function summary(D) {
    var qt = D.qt || {}, ql = (D.ql || {}).leave || {}, qc = (D.qc || {}).claims || {}, ad = (D.qc || {}).advances || {}, sy = D.sys || {}, hd = D.hd || {}, T = D.targets;
    var L = ['QInsight app analytics, ' + D.from + ' to ' + D.to + ' (targets in brackets):',
      'Staff ' + qt.headcount + ', using the app ' + pct(sy.adoption) + ' (≥' + T.adoption + '%).',
      'Timesheet: fill rate ' + pct(qt.fill) + ' (≥' + T.fill + '%), on time ' + pct(qt.onTime) + ' (≥' + T.onTime + '%), days not filled ' + qt.missing + ', invoiceable share ' + pct(qt.invoiceable) + ' (≥' + T.invoiceable + '%), man-days ' + num(qt.md) + ', avg ' + num(qt.avgHours) + ' h per worked day.',
      'Departments: ' + (qt.depts || []).map(function (d) { return d.dept + ' fill ' + pct(d.fill) + ', invoiceable ' + pct(d.inv); }).join('; ') + '.',
      'Leave: ' + (ql.count || 0) + ' applications, decided in avg ' + num(ql.avgHrs) + ' h (≤' + T.leaveHrs + ' h), ' + (ql.pendingOver48h || 0) + ' waiting over 48 h.',
      'Claims: ' + (qc.count || 0) + ' submitted, ' + inr(qc.claimed) + ' claimed, approved in avg ' + num(qc.avgApprHrs) + ' h (≤' + T.claimHrs + ' h), paid avg ' + num(qc.avgPayDays) + ' days after approval (≤' + T.payDays + '), approved unpaid ' + inr(qc.approvedUnpaid) + '. Advances unsettled ' + inr(ad.outstanding) + ' (' + (ad.overdueN || 0) + ' overdue).',
      'System: ' + num(sy.requests, 0) + ' requests, errors ' + pct(sy.errorPct) + ', avg ' + num(sy.avgMs, 0) + ' ms, emails sent ' + num(sy.emails && sy.emails.sent, 0) + ' failed ' + num(sy.emails && sy.emails.failed, 0) + '.',
      'HelpDesk: ' + (hd.raised || 0) + ' tickets raised, ' + (hd.open || 0) + ' open (' + (hd.openOver7d || 0) + ' over 7 days), closed in avg ' + num(hd.avgCloseDays) + ' days.'];
    return L.join('\n');
  }
  window.QAN = { render: render, summary: summary, views: VIEWS.map(function (v) { return [v[0], v[1]]; }) };
})();
