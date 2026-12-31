/* QInsight Consultancy (module CX) for the employee app: ONE tab with Dashboard / Work orders / Templates / Procedures.
 * Work orders = jobs made from CI / CII / CIII OAs: the lead and team complete one folder per activity, upload documents, and each payment stage
 * becomes "Ready to invoice" when its activities are done. Team members never receive money from the server (percentages only).
 * Procedures hosts the existing Consultancy II procedure setup from consult.js (QTSConsult.mount). Talks to the backend through the app bridge (QTS.api, actions c2x*). */
(function () {
  if (window.QTSConsultancy) return;
  let Q = null, root = null, updating = false, rolesBusy = false, ME = null, H = null, DASH = null, ROLES = null, busy = false, bound = false, LAST = 0;
  const JOB = {}, V = { sub: '', cls: 'All', hd: 30, hbusy: false, filter: 'All', exp: '', tsel: '', td: null, dirty: false, tx: {}, modal: null, drawer: null, pending: '' };
  const CLS = ['CI', 'CII', 'CIII'], LBL = { CI: 'C I', CII: 'C II', CIII: 'C III' };
  const MN = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const STL = { inv: ['Invoiced', 'g'], ready: ['Ready to invoice', 'o'], prog: ['In progress', 'b'], new: ['Not started', ''] };
  const CSS = `
.cx{--bg:#f4f6f9;--card:#fff;--ink:#1b2b3c;--mut:#5d6b7a;--line:#e2e7ee;--hd:#0e2841;--soft:#eef2f7;--or:#e97132;--gr:#2e9d6f;--rd:#c0392b;--sh:0 1px 4px rgba(0,0,0,.07);font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:14px;line-height:1.35;color:var(--ink)}
.cx *{box-sizing:border-box;min-width:0}
.cx h2,.cx h3,.cx h4{color:var(--hd);margin:0 0 6px;line-height:1.2}.cx h2{font-size:18px}.cx h3{font-size:14.5px}.cx h4{font-size:13px}
.cx button,.cx input,.cx select,.cx textarea{font:inherit;color:inherit}.cx button{cursor:pointer}.cx svg{flex:none}
.cx .x-card{background:var(--card);border-radius:8px;box-shadow:var(--sh);padding:11px 12px;margin-bottom:12px}
.cx .x-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.cx .grid{display:grid;gap:12px}.cx .g2{grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}.cx .g5{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.cx .mut{color:var(--mut)}.cx .x-sm{font-size:12px}.cx .sp{flex:1}
.cx .btn{border:1px solid var(--line);background:var(--card);border-radius:6px;padding:0 11px;min-height:32px;font-size:13px;display:inline-flex;align-items:center;gap:5px;font-weight:600;color:var(--hd);text-decoration:none}
.cx .btn:hover{background:var(--soft)}.cx .btn.pri{background:var(--or);border-color:var(--or);color:#fff}.cx .btn.ok{background:var(--gr);border-color:var(--gr);color:#fff}.cx .btn.dng{color:var(--rd)}.cx .btn.x-sm{padding:0 8px;min-height:28px;font-size:12px}.cx .btn:disabled{opacity:.55;cursor:wait}
.cx .ib{border:0;background:none;padding:3px;border-radius:6px;color:var(--mut);display:inline-grid;place-items:center}.cx .ib:hover{background:var(--soft);color:var(--rd)}
.cx input[type=text],.cx input[type=number],.cx input[type=date],.cx select,.cx textarea{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:0 8px;min-height:32px;font-size:13px;width:100%}
.cx textarea{padding:6px 8px}.cx input:disabled,.cx select:disabled{background:transparent;border-color:transparent;opacity:1;-webkit-text-fill-color:var(--ink);appearance:none}.cx input.n{width:70px}
.cx .chip{display:inline-flex;align-items:center;gap:4px;border-radius:99px;padding:1px 8px;font-size:11px;font-weight:700;background:var(--soft);color:var(--mut);white-space:nowrap}
.cx .chip.g{background:rgba(46,157,111,.16);color:var(--gr)}.cx .chip.r{background:rgba(192,57,43,.14);color:var(--rd)}.cx .chip.o{background:rgba(233,113,50,.16);color:#b8501a}.cx .chip.b{background:rgba(14,40,65,.12);color:var(--hd)}.cx .chip.k{background:#e3e7ec;color:#4a5866}
.cx .wox.lk{background:#f3f5f8}.cx .wox.lk .wo .cu b,.cx .wox.lk .wo .cu{color:#5d6b7a}.cx .wox.lk .x-bar i{background:#9aa6b2}.cx .lkn{background:#eef1f5;border:1px solid #d3dae2;color:#3a4857;margin:8px 0}.cx .lkrow{opacity:.85;background:#f3f5f8;border-radius:6px;padding-left:6px!important;padding-right:6px!important}
.cx .file{display:inline-flex;align-items:center;gap:5px;background:var(--soft);border-radius:6px;padding:2px 7px;font-size:12px;margin:2px 4px 2px 0;max-width:100%;overflow-wrap:anywhere;border:0;color:var(--ink)}
.cx .x-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.cx .fc{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:3px 11px;font-size:12px;font-weight:600;color:var(--mut)}.cx .fc.on{background:var(--hd);color:#fff;border-color:var(--hd)}
.cx .x-nav{display:flex;gap:6px;overflow-x:auto;padding:2px 0 10px;scrollbar-width:none}.cx .x-nav::-webkit-scrollbar{display:none}.cx .x-nav button{flex:none;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--card);border-radius:99px;padding:0 14px;min-height:34px;font-weight:700;font-size:13px;color:var(--hd)}.cx .x-nav button.on{background:var(--hd);border-color:var(--hd);color:#fff}
.cx .tw{overflow:auto;max-width:100%}.cx table{border-collapse:collapse;width:100%}.cx th{font-size:11px;text-transform:uppercase;letter-spacing:.4px;color:var(--mut);text-align:left;padding:4px 5px;white-space:nowrap}.cx td{padding:3px 5px;border-top:1px solid var(--line);vertical-align:middle}
.cx .split{display:grid;grid-template-columns:270px 1fr;gap:12px;align-items:start}
.cx .li{display:block;width:100%;text-align:left;border:1px solid transparent;background:none;border-radius:6px;padding:5px 8px;font-size:13px;font-weight:600;color:var(--ink);margin-bottom:1px}.cx .li small{display:block;font-size:12px;font-weight:400;color:var(--mut)}.cx .li.on{background:rgba(233,113,50,.12);border-color:var(--or)}
.cx .gh{font-size:11px;text-transform:uppercase;color:var(--mut);letter-spacing:.5px;margin:8px 4px 3px;display:flex;justify-content:space-between}
.cx .kpi{border-left:4px solid var(--or);padding:9px 12px;margin:0}.cx .kpi b{display:block;font-size:22px;color:var(--hd)}.cx .kpi.or b{color:var(--or)}.cx .kpi span{font-size:12.5px;color:var(--mut)}
.cx .x-bar{height:8px;background:var(--soft);border-radius:99px;position:relative}.cx .x-bar i{display:block;height:100%;border-radius:99px;background:var(--or)}.cx .x-bar i.g{background:var(--gr)}.cx .x-bar i.n{background:var(--hd)}.cx .x-bar u{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--hd);border-radius:2px}
.cx .pr{display:grid;grid-template-columns:minmax(120px,230px) 1fr 110px;gap:8px;align-items:center;margin:4px 0}
.cx .stages{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}.cx .stg{border:1px solid var(--line);border-radius:8px;padding:6px 9px;font-size:13px;border-top:3px solid var(--line);background:var(--card)}
.cx .stg.inv{border-top-color:var(--gr)}.cx .stg.ready{border-top-color:var(--or);background:rgba(233,113,50,.07)}.cx .stg.prog{border-top-color:#3b79b8}.cx .stg>b{font-size:15px;color:var(--hd)}
.cx .folders{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:7px}.cx .fo{text-align:left;border:1px solid var(--line);background:var(--card);border-radius:8px;padding:7px 9px;display:flex;flex-direction:column;gap:3px;font-size:13px}.cx .fo:hover{border-color:var(--or)}
.cx .fo .t{display:flex;gap:6px;align-items:flex-start;font-weight:700;color:var(--hd)}.cx .fo .t svg{color:var(--or)}
.cx .av{width:20px;height:20px;border-radius:50%;background:var(--hd);color:#fff;font-size:10px;font-weight:700;display:inline-grid;place-items:center;flex:none}
.cx .ov{position:fixed;inset:0;background:rgba(5,15,25,.5);z-index:60;display:flex;justify-content:flex-end}.cx .ov.c{justify-content:center;align-items:center;padding:14px}
.cx .drw{background:var(--bg);width:min(500px,100%);height:100%;overflow:auto;padding:12px;box-shadow:-6px 0 30px rgba(0,0,0,.25)}.cx .dlg{background:var(--card);border-radius:10px;width:min(580px,100%);max-height:92vh;overflow:auto;padding:14px;box-shadow:0 10px 40px rgba(0,0,0,.35)}
.cx .hm td{padding:1px;border:0}.cx .hm th{padding:2px;text-align:center;font-size:11px}.cx .hm .c{height:22px;min-width:36px;border-radius:4px;text-align:center;font-size:11px;font-weight:700;line-height:22px}.cx .hm button.c{padding:0;display:block;font-size:11px}.cx .hm button.c:hover{outline:2px solid var(--hd)}.cx .hm tbody td:first-child{position:sticky;left:0;background:var(--card);z-index:1}
.cx .leg{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:11px;color:var(--mut)}.cx .leg i{width:18px;height:10px;border-radius:4px;display:inline-block}
.cx .gt{position:relative;height:10px;background:var(--soft);border-radius:4px;min-width:120px}.cx .gt i{position:absolute;top:1px;bottom:1px;border-radius:3px;background:var(--or)}.cx .gt i.s{background:var(--hd)}
.cx .kv{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;font-size:13px}.cx .kv dt{color:var(--mut)}.cx .kv dd{margin:0;font-weight:600;overflow-wrap:anywhere}
.cx .path{font-family:Consolas,monospace;font-size:12px;background:var(--soft);padding:3px 8px;border-radius:6px;display:inline-flex;gap:6px;align-items:center;overflow-wrap:anywhere}
.cx .wox{scroll-margin-top:56px;background:var(--card);border-radius:8px;box-shadow:var(--sh);margin-bottom:6px;overflow:hidden;border:1px solid transparent;transition:border-color .2s}.cx .wox.open{border-color:var(--or)}
.cx .wo{display:grid;grid-template-columns:16px minmax(0,2.6fr) 44px minmax(0,1fr) 120px 48px minmax(0,1.5fr);gap:10px;align-items:center;width:100%;text-align:left;border:0;background:none;padding:7px 10px;min-height:38px;font-size:13px}
.cx .wo:hover{background:var(--soft)}.cx .wo .cu{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cx .wo .cu b{color:var(--hd)}.cx .wo .x-chev{transition:transform .25s;color:var(--mut);display:grid;place-items:center}.cx .wox.open .x-chev{transform:rotate(90deg);color:var(--or)}
.cx .wo .pg{display:flex;align-items:center;gap:6px}.cx .wo .pg .x-bar{flex:1}
.cx .acc{display:grid;grid-template-rows:0fr;opacity:0;visibility:hidden;transition:grid-template-rows .3s ease,opacity .25s ease,visibility 0s .3s}.cx .acc.open{grid-template-rows:1fr;opacity:1;visibility:visible;transition:grid-template-rows .3s ease,opacity .25s ease,visibility 0s}
.cx .acc>.in{overflow:hidden;min-height:0}.cx .acc .pad{padding:4px 12px 12px;border-top:1px solid var(--line)}
.cx .ar{border:1px solid var(--line);border-radius:8px;padding:6px 8px;margin-bottom:6px}.cx .ar .r1,.cx .ar .r2{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.cx .ar .r2{margin-top:5px}.cx .ar.sub{background:var(--soft);margin-left:10px}
.cx .lab{font-size:11px;color:var(--mut);display:flex;flex-direction:column;gap:2px}
.cx .ov.tg .dlg{width:min(720px,100%);padding:12px 14px 0}.cx .tgg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.cx .tgq{border:1px solid var(--line);border-radius:8px;padding:6px 8px}.cx .tgq>.x-row{margin-bottom:4px;flex-wrap:nowrap}.cx .tgm{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.cx .tgm label{font-size:11px;color:var(--mut);font-weight:700;display:block}
.cx .tgm input{text-align:right;font-variant-numeric:tabular-nums}.cx input.bad{border-color:var(--rd);background:rgba(192,57,43,.07)}.cx .tgf{position:sticky;bottom:0;background:var(--card);padding:8px 0 12px;margin-top:8px;border-top:1px solid var(--line)}.cx .tgerr{color:var(--rd);font-size:12.5px;min-height:16px}
@media(prefers-reduced-motion:reduce){.cx .acc,.cx .acc.open,.cx .wo .x-chev,.cx .wox{transition:none}}
@media(max-width:860px){.cx .split{grid-template-columns:1fr}.cx .wo{grid-template-columns:16px minmax(0,1fr) 44px 100px 44px;grid-template-areas:"c u k p v" ". l l n n"}.cx .wo>:nth-child(1){grid-area:c}.cx .wo>:nth-child(2){grid-area:u}.cx .wo>:nth-child(3){grid-area:k}.cx .wo>:nth-child(4){grid-area:l}.cx .wo>:nth-child(5){grid-area:p}.cx .wo>:nth-child(6){grid-area:v}.cx .wo>:nth-child(7){grid-area:n}.cx .pr{grid-template-columns:1fr 80px}.cx .pr .x-bar{grid-column:1/-1;order:3}}
@media(max-width:700px){.cx .wo{grid-template-columns:16px minmax(0,1fr) 44px;grid-template-areas:"c u k" ". l l" ". p v" ". n n";gap:4px 8px;padding:8px 10px}.cx .wo .cu{white-space:normal}.cx .ov{justify-content:stretch}.cx .drw{width:100%}.cx .g2{grid-template-columns:1fr}.cx .tlist{max-height:230px;overflow:auto}}
@media(max-width:600px){.cx .ov.tg{padding:0}.cx .ov.tg .dlg{width:100%;height:100%;max-height:100%;border-radius:0}.cx .tgg{grid-template-columns:1fr}.cx input[type=text],.cx input[type=number],.cx input[type=date],.cx select,.cx textarea{font-size:16px}.cx .btn{min-height:36px}.cx .btn.x-sm{min-height:34px}.cx .fc{padding:6px 12px}.cx .gt{min-width:80px}}
#tab-consultancy{max-width:1240px;margin:0 auto;padding:12px 12px 120px}body.cx-on .side{display:none!important}`;
  // ---------- helpers ----------
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IC = { dash: '<path d="M3 13h7V3H3zM14 21h7v-6h-7zM14 10h7V3h-7zM3 21h7v-4H3z"/>', tpl: '<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 13 9 5 9-5"/>', wo: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>', proc: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5"/>', folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', chev: '<path d="m9 6 6 6-6 6"/>', file: '<path d="M6 3h8l5 5v13H6zM14 3v5h5"/>', receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="m5 12 5 5 9-10"/>', back: '<path d="m15 6-6 6 6 6"/>', save: '<path d="M5 3h11l3 3v15H5zM8 3v6h7V3M8 21v-7h8v7"/>', up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>' };
  const ic = (n, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
  const grp = n => { const s = String(Math.round(n)), l = s.slice(-3), r = s.slice(0, -3); return (r ? r.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' : '') + l; };
  const inr = n => '₹ ' + grp(n);
  const short = n => n >= 1e7 ? '₹ ' + (n / 1e7).toFixed(2) + ' Cr' : n >= 1e5 ? '₹ ' + (n / 1e5).toFixed(1) + ' L' : inr(n);
  const toDay = () => { try { return Q.today(); } catch (e) { return new Date().toISOString().slice(0, 10); } };
  const fd = s => { if (!s) return '–'; const p = String(s).slice(0, 10).split('-'); return +p[2] + ' ' + MON[+p[1] - 1] + (p[0] !== toDay().slice(0, 4) ? ' ' + p[0] : ''); };
  const ini = n => String(n || '?').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const chip = (t, c) => `<span class="chip ${c || ''}">${esc(t)}</span>`;
  const toast = m => Q.toast(m);
  // device cache: last Home + default Dash per user token, shown first then refreshed; cleared on any write
  const CK = 'cxC', READS = /^c2x(Hello|Home|Dash|Heat|Roles|Targets|Templates|Job|File)$/;
  const cacheClear = () => { try { localStorage.removeItem(CK); } catch (e) { } };
  const cacheRead = () => { try { const c = JSON.parse(localStorage.getItem(CK) || 'null'), t = Q.S().token; return c && t && c.t === t && c.d === toDay() && c.H && c.ME ? c : null; } catch (e) { return null; } };
  const cacheWrite = () => { try { const t = Q.S().token; if (!t || !H || !ME) return; localStorage.setItem(CK, JSON.stringify({ t, d: toDay(), H, ME, DASH, cls: V.cls, hd: V.hd })); } catch (e) { } };
  const api = (a, args) => { const w = !READS.test(a); if (w) cacheClear(); const p = Q.api(a, { args: args || {} }); return w ? p.then(r => { cacheClear(); return r; }) : p; };
  const fail = e => { busy = false; toast(e && e.message ? e.message : 'Something went wrong'); };
  const loading = m => window.QScan ? QScan.html(m || 'Loading…') : `<div class="x-card mut" style="text-align:center">${esc(m || 'Loading…')}</div>`;
  const sel = (opts, v, attrs) => `<select ${attrs}>${opts.map(o => `<option value="${esc(o[0])}"${String(o[0]) === String(v) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
  const files = (a, rm, ex) => a.length ? a.map((f, i) => `<span class="file"><button class="file" style="padding:0;background:none" data-a="getfile" data-i="${esc(f.fileId)}" data-n="${esc(f.name)}" ${ex || ''}>${ic('file', 14)}${esc(f.name)}</button>${rm ? `<button class="ib" data-a="${rm}" data-i="${esc(f.fileId)}" title="Remove">${ic('x', 12)}</button>` : ''}</span>`).join('') : '<span class="mut x-sm">None yet</span>';
  const b64file = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(f); });
  function saveFile(f) {
    const bin = atob(f.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u8], { type: f.mime || 'application/octet-stream' }));
    if (/pdf|image/.test(f.mime || '') && window.open(url, '_blank')) return;
    const a = document.createElement('a'); a.href = url; a.download = f.name || 'file'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 2000);
  }
  const bars = list => list.map(r => `<div class="pr"><div class="${r.h ? '' : 'x-sm'}" style="${r.h ? 'font-weight:700;color:var(--hd)' : 'padding-left:12px'}">${esc(r.l)}</div><div class="x-bar"><i class="${r.a >= r.p ? 'g' : ''}" style="width:${Math.min(100, r.a)}%"></i><u style="left:${Math.min(100, r.p)}%"></u></div><div class="x-sm"><b>${r.a}%</b> <span class="mut">vs ${r.p}%</span></div></div>`).join('');
  const jobOf = id => JOB[id];
  const isTeam = () => ME && !ME.dash && !lead();

  // ---------- data ----------
  function loadHome() {
    return api('c2xHome').then(r => { LAST = Date.now(); H = r; ME = r.me; if (!V.tsel && H.templates.length) V.tsel = H.templates[0].id; if (V.sub === 'tpl' && !V.td) pickTpl(V.tsel); }).catch(fail);
  }
  const dashArgs = () => ({ cls: V.cls === 'All' ? '' : V.cls, days: V.hd });
  function loadRoles() {   // delegation list in the background: the dashboard is already on screen
    if (!ME || !ME.manageAll || !DASH || DASH.mine) return Promise.resolve();
    rolesBusy = true; render();
    return api('c2xRoles').then(x => { ROLES = x; }).catch(() => { }).then(() => { rolesBusy = false; render(); });
  }
  function loadDash() {
    DASH = null; render();
    return api('c2xDash', dashArgs()).then(r => { LAST = Date.now(); DASH = r; render(); return loadRoles(); }).catch(fail);
  }
  function loadJob(id) {
    return api('c2xJob', { jobId: id }).then(r => { JOB[id] = r; syncRow(r.job); return r; });
  }
  function syncRow(j) {
    if (!H) return; const i = H.jobs.findIndex(x => x.id === j.id); if (i < 0) return;
    ['oaNo', 'woNo', 'client', 'cls', 'templateName', 'leadName', 'leadEmail', 'start', 'end', 'actual', 'planned', 'visitsUsed', 'visits', 'nextStage', 'ready', 'overdue', 'mine', 'oaStatus', 'locked', 'cancelledOn'].forEach(k => { H.jobs[i][k] = j[k]; });
  }
  function setJob(r) { JOB[r.job.id] = r; syncRow(r.job); if (r.newlyReady && r.newlyReady.length) toast('Stage ' + (r.newlyReady[0].idx + 1) + ' (' + r.newlyReady[0].pct + '%) is now ready to invoice. A reminder goes out if it is not raised in 36 hours.'); }

  // ---------- layout ----------
  const lead = () => !!(window.QTSHome && QTSHome.lead());   // Leadership: the dashboard only (Amit, 31 Dec 2026)
  function subs() { if (lead()) return [['dash', 'Dashboard', 'dash']]; const l = [['dash', 'Dashboard', 'dash'], ['wo', 'Work orders', 'wo'], ['tpl', 'Templates', 'tpl'], ['l3', 'Level III', 'file']]; if (ME && ME.procedures) l.push(['proc', 'Procedures', 'proc']); return l; }
  function render() {
    if (!root) return;
    if (!H) { root.innerHTML = '<div class="cx">' + loading('Opening Consultancy…') + '</div>'; return; }
    const nav = `<div class="x-nav" role="tablist">${subs().map(t => `<button class="${V.sub === t[0] ? 'on' : ''}" data-a="sub" data-i="${t[0]}" role="tab">${ic(t[2], 15)}${t[1]}</button>`).join('')}${updating ? '<span class="x-sm mut" id="cx-upd" style="align-self:center;margin-left:auto;padding:0 8px">Updating…</span>' : ''}</div>`;
    if (V.sub === 'proc') root.innerHTML = `<div class="cx">${nav}</div><div id="cx-proc"></div>`;   // the existing Procedures screen is mounted outside .cx so its own styles stay unchanged
    else if (V.sub === 'l3' || (V.sub === 'wo' && V.asme)) root.innerHTML = `<div class="cx">${nav}</div><div id="cx-nd"></div>`;   // ASME File 1 (asme1.js)
    else root.innerHTML = `<div class="cx">${nav}${V.sub === 'dash' ? vDash() : V.sub === 'wo' ? vWos() : vTpl()}<div id="cx-dr">${vDr()}</div><div id="cx-md">${vMd()}</div></div>`;
    if (V.sub === 'proc' && window.QTSConsult && QTSConsult.mount) QTSConsult.mount($('cx-proc'));
    if ($('cx-nd') && window.ASME1) ASME1.mount($('cx-nd'), { job: V.sub === 'wo' ? V.asme : '', onBack: () => { V.asme = ''; render(); } });
    tgtRefresh();
    if ($('cx-sched') && window.QTSNdt) QTSNdt.schedule($('cx-sched'));   // the same schedule as Inspection & NDT (ndt.js)
  }
  function go(sub) {
    if (V.sub === 'proc' && sub !== 'proc' && window.QTSConsult && QTSConsult.unmount) QTSConsult.unmount();
    V.sub = sub; V.drawer = null; V.modal = null; V.asme = ''; if (sub === 'l3' && window.ASME1) ASME1.home();
    if (sub === 'tpl' && !V.td && V.tsel) pickTpl(V.tsel);
    if (sub === 'dash') loadDash(); else render();
  }

  // ---------- dashboard ----------
  function heat(h) {
    const hc = v => `background:color-mix(in srgb,#e97132 ${Math.min(95, Math.round(v * .9))}%,#fff);color:${v > 62 ? '#fff' : 'var(--ink)'}`;
    const dl = d => { const p = d.split('-'); return +p[2] + ' ' + MON[+p[1] - 1]; };
    const DW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const head = c => h.unit === 'day' ? `<span style="display:block;font-weight:400">${DW[new Date(c.from + 'T00:00:00Z').getUTCDay()]}</span>${dl(c.from)}` : (c.from === c.to ? dl(c.from) : dl(c.from) + '–' + (c.from.slice(5, 7) === c.to.slice(5, 7) ? +c.to.slice(8) : dl(c.to)));
    const chips = `<div class="x-chips" style="margin:0" role="group" aria-label="Occupancy range">${(h.options || [15, 30, 45, 60, 90]).map(n => `<button class="fc ${h.days === n ? 'on' : ''}" data-a="hdays" data-i="${n}" ${V.hbusy ? 'disabled' : ''}>${n} days</button>`).join('')}</div>`;
    const cell = (c, ri, ci) => `<td><button class="c" data-a="hcell" data-r="${ri}" data-c="${ci}" title="${c.pct}% · click for details" style="border:0;width:100%;cursor:pointer;${c.full && c.flag === 'T' ? 'background:#0e2841;color:#fff' : c.full && c.flag === 'L' ? 'background:repeating-linear-gradient(45deg,#eef2f7,#eef2f7 4px,#d6dde6 4px,#d6dde6 8px);color:var(--ink)' : hc(c.pct)}">${c.full ? c.flag : (c.pct + '%')}${!c.full && c.flag ? '<sup>' + c.flag + '</sup>' : ''}</button></td>`;
    const body = !h.rows.length ? '<div class="mut">No team members to show.</div>' : `<div class="tw"><table class="hm"><thead><tr><th></th>${h.cols.map(c => `<th>${head(c)}</th>`).join('')}<th title="Average over the range">Avg</th></tr></thead><tbody>${h.rows.map((r, ri) => `<tr><td class="x-sm" style="white-space:nowrap;padding-right:8px">${esc(r.name)}</td>${r.cells.map((c, ci) => cell(c, ri, ci)).join('')}<td><div class="c" style="${hc(r.avg)};outline:1px solid var(--line)">${r.avg}%</div></td></tr>`).join('')}</tbody></table></div>`;
    return `<div class="x-row" style="margin-bottom:8px"><h3 class="sp" style="margin:0">Team occupancy · next ${h.days} days</h3>${chips}</div>${V.hbusy ? '<div class="x-sm mut">Loading…</div>' : body}
    <div class="leg" style="margin-top:8px">Occupancy <i style="background:color-mix(in srgb,#e97132 14%,#fff)"></i>low<i style="background:color-mix(in srgb,#e97132 50%,#fff)"></i>medium<i style="background:color-mix(in srgb,#e97132 90%,#fff)"></i>full <i style="background:#0e2841"></i>T training <i style="background:#d6dde6"></i>L leave · K ad-hoc task (effort in days)</div>
    <div class="x-sm mut" style="margin-top:4px">${dl(h.from)} to ${dl(h.to)} · ${h.unit === 'day' ? 'one column per working day' : 'one column per week'}${V.cls !== 'All' ? ' · ' + esc(LBL[V.cls] || V.cls) + ' work orders only' : ''}. Planned man-days spread over working days, plus training and leave (holidays excluded). Click a cell for details.</div>`;
  }
  function heatCell(m) {
    const h = DASH && DASH.heat, r = h && h.rows[m.r], c = r && r.cells[m.c], col = h && h.cols[m.c]; if (!c) return '';
    const dl = d => { const p = d.split('-'); return +p[2] + ' ' + MON[+p[1] - 1]; };
    const it = c.items || [], W = it.filter(x => x.type === 'W'), K = it.filter(x => x.type === 'K'), O = it.filter(x => x.type === 'T' || x.type === 'L');
    return `<h3>${esc(r.name)} · ${col.from === col.to ? dl(col.from) : dl(col.from) + ' – ' + dl(col.to)}</h3><div class="x-sm mut">${c.pct}% occupied · ${c.md} of ${c.wd} working day${c.wd === 1 ? '' : 's'} planned</div>
    ${O.map(x => `<div class="x-row" style="padding:6px 0;border-top:1px solid var(--line)">${chip(x.type === 'T' ? 'Training' : 'Leave', x.type === 'T' ? 'b' : '')}<span class="sp">${esc(x.label)}</span><span class="x-sm mut">${x.days} day${x.days === 1 ? '' : 's'}</span></div>`).join('')}
    ${K.map(x => `<div class="x-row" style="padding:6px 0;border-top:1px solid var(--line);flex-wrap:nowrap">${chip('Task', 'o')}<span class="sp"><b>${esc(x.label)}</b><small class="mut x-sm" style="display:block">Assigned by ${esc(x.by || '–')} · due ${fd(x.due)}</small></span><span class="x-sm" style="white-space:nowrap">${x.md} md</span></div>`).join('')}
    ${W.map(x => `<button class="li" data-a="hopen" data-j="${esc(x.jobId)}" data-i="${esc(x.taskId)}" style="border-top:1px solid var(--line);border-radius:0"><div class="x-row" style="flex-wrap:nowrap"><span class="sp"><b>${esc(x.label)}</b><small>${esc(x.client)}${x.ref ? ' · ' + esc(x.ref) : ''}${x.cls ? ' · ' + esc(LBL[x.cls] || x.cls) : ''} · due ${fd(x.due)}</small></span><span class="x-sm" style="white-space:nowrap">${x.md} md</span></div></button>`).join('')}
    ${it.length ? '' : '<div class="mut" style="padding:6px 0">Free: nothing planned.</div>'}
    <div class="x-row" style="margin-top:10px"><button class="btn" data-a="mclose">Close</button></div>`;
  }
  function heatLoad(n) {
    V.hd = n; V.hbusy = true; render();
    return api('c2xHeat', { days: n, cls: V.cls === 'All' ? '' : V.cls }).then(r => { V.hbusy = false; if (DASH) DASH.heat = r.heat; render(); }).catch(e => { V.hbusy = false; render(); fail(e); });
  }
  function targetsHtml(t) {
    const can = ME.targetsEdit, cum = a => { let c = 0; return a.map(v => (c += v)); }, cT = cum(t.months), cA = cum(t.actual), ann = t.annual || 1, mx = Math.max(ann, cA[11], 1) * 1.02;
    const X = i => 50 + i * (560 / 11), Y = v => 230 - v / mx * 210, lt = cT.map((v, i) => `${X(i)},${Y(v)}`).join(' '), la = cA.slice(0, t.monthIndex + 1).map((v, i) => `${X(i)},${Y(v)}`).join(' ');
    const behind = t.runRate < t.requiredRate;
    return `<div class="grid g5" style="margin-bottom:10px"><div class="x-card kpi"><b>${short(t.annual)}</b><span>Annual target FY ${esc(t.fy)}</span></div><div class="x-card kpi or"><b>${short(t.fytd)}</b><span>Invoiced so far (${t.annual ? Math.round(t.fytd / t.annual * 100) : 0}%)</span></div><div class="x-card kpi"><b>${short(t.runRate)}/mo</b><span>Current run rate (${t.elapsed} months)</span></div><div class="x-card kpi" style="border-color:${behind ? 'var(--rd)' : 'var(--gr)'}"><b style="color:${behind ? 'var(--rd)' : 'var(--gr)'}">${short(t.requiredRate)}/mo</b><span>Required run rate (${t.left} months left)</span></div></div>
    <svg viewBox="0 0 640 262" style="width:100%;height:auto;max-height:300px" role="img" aria-label="Cumulative target versus actual">${[0, .25, .5, .75, 1].map(f => `<line x1="50" x2="610" y1="${Y(mx / 1.02 * f)}" y2="${Y(mx / 1.02 * f)}" stroke="#e2e7ee"/><text x="46" y="${Y(mx / 1.02 * f) + 4}" text-anchor="end" font-size="10" fill="#5d6b7a">${short(mx / 1.02 * f).replace('₹ ', '')}</text>`).join('')}${MN.map((m, i) => `<text x="${X(i)}" y="252" text-anchor="middle" font-size="10" fill="#5d6b7a">${m}</text>`).join('')}<polyline points="${lt}" fill="none" stroke="#0e2841" stroke-width="2.5" stroke-dasharray="6 4"/><polyline points="${la}" fill="none" stroke="#e97132" stroke-width="3"/><circle cx="${X(t.monthIndex)}" cy="${Y(cA[t.monthIndex])}" r="4.5" fill="#e97132"/></svg>
    <div class="leg"><i style="background:#0e2841"></i>Target (cumulative) <i style="background:#e97132"></i>Actual = invoices raised (cumulative)</div>
    <div class="tw" style="margin-top:8px"><table><thead><tr><th>Monthly</th>${MN.map(m => `<th>${m}</th>`).join('')}</tr></thead><tbody><tr><td>Target</td>${t.months.map(v => `<td class="x-sm">${v ? (v / 1e5).toFixed(1) + 'L' : '–'}</td>`).join('')}</tr><tr><td>Actual</td>${t.actual.map((v, i) => `<td class="x-sm" style="color:${i <= t.monthIndex && v < t.months[i] ? 'var(--rd)' : 'var(--gr)'}">${i > t.monthIndex ? '' : v ? (v / 1e5).toFixed(1) + 'L' : '0'}</td>`).join('')}</tr></tbody></table></div>
    <div class="x-row" style="margin-top:10px"><button class="btn" data-a="tgopen">${ic('cal', 14)}${can ? 'Edit monthly targets' : 'View monthly targets'}</button>${can ? '' : '<span class="chip o" id="tgvo">View only · set by Leadership</span>'}<span class="x-sm mut">${t.rows.map(r => esc(LBL[r.cls]) + ' ' + short(r.annual)).join(' · ')} · annual = sum of the months</span></div>`;
  }
  function vDash() {
    if (!DASH) return loading('Loading the dashboard…');
    const d = DASH;
    if (d.mine) return `<h2>My dashboard</h2><div class="grid g5" style="margin-bottom:12px"><div class="x-card kpi or"><b>${d.openCount}</b><span>Open tasks assigned to me</span></div><div class="x-card kpi" style="border-color:var(--rd)"><b>${d.overdueCount}</b><span>Overdue</span></div><div class="x-card kpi"><b>${d.jobs.length}</b><span>Work orders I am on</span></div></div>
      <div class="x-card"><h3>My open tasks · ${d.openCount}</h3>${d.open.map(t => `<button class="li" data-a="mytask" data-j="${esc(t.jobId)}" data-i="${esc(t.id)}"><div class="x-row"><span class="sp"><b>${esc(t.no)} ${esc(t.name)}</b><small>${esc(t.client)} · due ${fd(t.pe)}</small></span>${t.overdue ? chip('Overdue', 'r') : ''}</div></button>`).join('') || '<span class="mut">Nothing open.</span>'}${d.openCount > 12 ? `<div class="x-sm mut">+ ${d.openCount - 12} more in your work orders</div>` : ''}</div>
      <div class="x-card"><h3>My work orders</h3>${bars(d.jobs.map(j => ({ l: j.client + (j.locked ? ' · ' + j.oaStatus : ''), a: j.actual, p: j.planned, h: 1 }))) || '<span class="mut">None yet.</span>'}</div>
      ${d.targets ? `<div class="x-card"><h3>Annual target vs actual · FY ${esc(d.targets.fy)}</h3>${targetsHtml(d.targets)}</div>` : ''}`;
    const money = d.money, k = d.kpi, kp = [[money ? short(k.booked) : k.orders + ' orders', 'Orders booked FY ' + d.fy, 'or'], [money ? short(k.revenue) : (k.billedPct || 0) + '%', money ? 'Revenue (invoices raised)' : 'Average billed to date', ''], [k.open, 'Open orders', ''], [Math.round(k.mdBooked) + ' / ' + Math.round(k.mdUsed), 'Man-days booked / consumed', ''], [k.visits + ' / ' + k.visitsUsed, 'Visits allotted / consumed', '']];
    const rows = []; d.classes.forEach(c => { const l = d.jobs.filter(j => j.cls === c.cls && !j.locked); if (!l.length) return; rows.push({ l: c.label + ' · ' + l.length + ' orders', a: c.actual, p: c.planned, h: 1 }); l.forEach(j => rows.push({ l: j.client, a: j.actual, p: j.planned })); });
    const vis = d.jobs.map(j => j.locked ? `<div class="pr lkrow"><div class="x-sm">${esc(j.client)} ${chip(LBL[j.cls], 'b')}</div><div></div><div class="x-sm">${chip(j.oaStatus, 'k')}</div></div>` : `<div class="pr"><div class="x-sm">${esc(j.client)} ${chip(LBL[j.cls], 'b')}</div><div class="x-bar"><i class="${j.visits && j.visitsUsed / j.visits > .8 ? '' : 'n'}" style="width:${j.visits ? Math.min(100, j.visitsUsed / j.visits * 100) : 0}%"></i></div><div class="x-sm"><b>${j.visitsUsed}/${j.visits}</b> visits</div></div>`).join('');
    const cv = d.classes.map(c => chip(c.label + ': ' + c.visitsUsed + '/' + c.visits, 'b')).join(' ');
    const clsT = money ? `<div class="tw"><table><thead><tr><th>Class</th><th>Orders</th><th>Booked</th><th>Invoiced</th></tr></thead><tbody>${d.classes.map(c => `<tr><td>${esc(c.label)}</td><td>${esc(c.orders)}</td><td>${short(c.booked)}</td><td>${short(c.revenue)}</td></tr>`).join('')}</tbody></table></div>` : '';
    const del = !ROLES && rolesBusy && ME.manageAll ? `<div class="x-card" id="cx-delload"><h3>Delegation</h3><p class="mut x-sm" style="margin:0">Loading…</p></div>` : ROLES && ME.manageAll ? `<div class="x-card"><h3>Delegation</h3><p class="mut x-sm" style="margin-top:0">Give a team member manager rights for one or more classes. Their dashboard and work orders change to those classes.</p><div class="tw"><table><tbody>${ROLES.members.map(m => `<tr><td><span class="av">${esc(ini(m.name))}</span> ${esc(m.name)}</td>${CLS.map(c => `<td><label class="x-row" style="gap:4px;flex-wrap:nowrap"><input type="checkbox" ${m.classes.includes(c) ? 'checked' : ''} data-f="del" data-e="${esc(m.email)}" data-c="${c}">${LBL[c]}</label></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>` : '';
    return `<div class="x-row" style="margin-bottom:10px"><h2 class="sp" style="margin:0">${ME.manageAll || ME.leader ? 'Consultancy dashboard' : 'Manager dashboard · ' + esc(ME.classes.map(c => LBL[c]).join(', '))}</h2><div class="x-chips" style="margin:0">${['All'].concat(d.scope.length > 1 ? d.scope : d.scope).map(c => `<button class="fc ${V.cls === c || (V.cls === 'All' && c === 'All') ? 'on' : ''}" data-a="dcls" data-i="${esc(c)}">${c === 'All' ? 'All classes' : esc(LBL[c] || c)}</button>`).join('')}</div></div>
    <div class="grid g5" style="margin-bottom:12px">${kp.map(x => `<div class="x-card kpi ${x[2]}"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join('')}</div>
    <div class="grid g2"><div class="x-card"><h3>Progress vs plan</h3><div class="x-sm mut">Bar = actual, marker = planned completion today</div>${bars(rows) || '<span class="mut">No work orders yet.</span>'}</div><div class="x-card"><h3>Visits consumed vs allotted</h3><div style="margin-bottom:8px">${cv}</div>${vis}${clsT}</div></div>
    ${window.QTSNdt ? '<div id="cx-sched"></div>' : ''}<div class="x-card" id="cx-heat">${heat(d.heat)}</div>
    ${d.targets ? `<div class="x-card"><h3>Annual target vs actual · FY ${esc(d.fy)}</h3>${targetsHtml(d.targets)}</div>` : ''}${del}`;
  }

  // ---------- work orders ----------
  const stateOf = j => j.nextStage ? j.nextStage.state : 'inv';
  function vWos() {
    const l = H.jobs, mgr = H.needs.length ? `<div class="x-card"><h3>Needs a template · ${H.needs.filter(p => !p.locked).length}</h3>${H.needs.some(p => p.byLead) ? '<div class="x-sm mut" style="margin-bottom:4px">Pick the template and plan the dates of the office activities. On-site visits are scheduled by the manager.</div>' : ''}${H.needs.map((p, i) => p.locked ? `<div class="x-row lkrow" style="padding:6px 0;border-top:1px solid var(--line)" id="need-${i}"><div class="sp" style="min-width:200px"><b>OA ${esc(p.oaNo)}</b> · ${esc(p.client)} ${chip(LBL[p.cls], 'b')}</div>${chip(p.oaStatus === 'Closed' ? 'Closed' : 'Cancelled', 'k')}<span class="x-sm mut">${p.oaStatus === 'Closed' ? 'Closed' : 'Cancelled by sales'}${p.cancelledOn ? ' on ' + fd(p.cancelledOn) : ''}: read only</span></div>` : `<div class="x-row" style="padding:6px 0;border-top:1px solid var(--line)" id="need-${i}"><div class="sp" style="min-width:200px"><b>OA ${esc(p.oaNo)}</b> · ${esc(p.client)} ${chip(LBL[p.cls], 'b')}${p.amount != null ? ` · ${inr(p.amount)}` : ''}</div>${p.leadName ? chip('Lead ' + p.leadName, 'o') : chip('No lead', 'r')}${chip('No template', 'r')}${p.canManage ? `<button class="btn x-sm" data-a="lead" data-i="${esc(p.oaNo)}" title="Give this OA to a lead; he picks the template">${ic('plus', 14)}${p.leadName ? 'Change lead' : 'Assign lead'}</button>` : ''}<button class="btn pri x-sm" data-a="assign" data-i="${esc(p.oaNo)}">${p.byLead ? 'Pick template' : 'Assign template'}</button></div>`).join('')}</div>` : '';
    const rows = l.map(j => {
      const op = V.exp === j.id, st = j.nextStage, lk = !!j.locked, lkc = lk ? chip(j.oaStatus === 'Closed' ? 'Closed' : 'Cancelled', 'k') + ' ' : '';
      return `<div class="wox ${op ? 'open' : ''}${lk ? ' lk' : ''}" id="wox-${esc(j.id)}" data-j="${esc(j.id)}"><button class="wo" data-a="wopen" data-i="${esc(j.id)}" aria-expanded="${op}"><span class="x-chev">${ic('chev', 14)}</span><div class="cu">${lkc}<b>${esc(j.client)}</b> <span class="mut">· ${esc(j.templateName)}</span></div><div>${chip(LBL[j.cls], 'b')}</div><div class="x-sm cu">${esc(j.leadName)}</div>
      <div class="pg" title="Progress ${j.actual}% vs plan ${j.planned}%"><div class="x-bar"><i class="${j.actual >= j.planned ? 'g' : ''}" style="width:${j.actual}%"></i><u style="left:${j.planned}%"></u></div><span class="x-sm"><b>${j.actual}%</b></span></div>
      <div class="x-sm" title="Visits used / allotted"><b>${j.visitsUsed}/${j.visits}</b> <span class="mut">vis.</span></div><div class="x-sm cu">${lk ? '<span class="mut">Read only</span>' : st ? `Stage ${st.idx + 1} · ${st.pct}% ${chip(STL[st.state][0], STL[st.state][1])}` : chip('All invoiced', 'g')}</div></button>
      <div class="acc ${op ? 'open' : ''}"><div class="in">${op && jobOf(j.id) ? '<div class="pad">' + vWo(jobOf(j.id)) + '</div>' : op ? '<div class="pad">' + loading('Opening…') + '</div>' : ''}</div></div></div>`;
    }).join('');
    return `<h2>Work orders</h2><p class="mut x-sm" style="margin-top:0">${isTeam() ? 'Work orders where you are the lead or have an activity.' : 'Consultancy work orders from C I, C II and C III OAs.'}</p>${mgr}${rows || '<div class="x-card mut">No work orders yet.</div>'}`;
  }
  function vWo(w) {
    // CX-2 fix (19 Dec): man-days and visits come only from this order's OA (L2 + L3 man-days, visits), never from the service template
    const oaAllot = (o, j) => { const l2 = +(o && o.l2Days) || 0, l3 = +(o && o.l3Days) || 0, md = l2 + l3, v = +(o && o.visits) || 0;
      const mdTxt = md ? `${md} man-days${l2 && l3 ? ` (L2 ${l2} + L3 ${l3})` : l3 ? ' (L3)' : ' (L2)'}` : '<span class="mut">man-days not entered in OA</span>';
      return `${mdTxt} · ${v ? `visits ${j.visitsUsed}/${v}` : '<span class="mut">visits not entered in OA</span>'}${md ? ` · <span class="mut">${j.mdUsed} man-days used</span>` : ''}`; };
    const j = w.job, o = w.oa, f = V.filter, me = ME.email, lk = !!j.locked, mgr = j.canManage && !lk;
    const lkNote = lk ? `<div class="lkn x-card" role="status" data-lock="1"><b>${j.oaStatus === 'Closed' ? 'Closed' : 'Cancelled by sales'}${j.cancelledOn ? ' on ' + fd(j.cancelledOn) : ''} — read only.</b> <span class="x-sm">${esc(j.lockMsg || '')} Nothing can be entered, uploaded or raised here.</span></div>` : '';
    const stg = j.stages.map(s => { const c = STL[s.state]; let ex = '';
      if (lk) ex = s.state === 'inv' ? `<div class="x-sm mut" style="margin-top:6px">Invoice requested ${esc(s.invAt)} by ${esc(s.invBy)}</div>` : '';
      else if (s.state === 'ready') ex = `<div class="x-sm" style="margin:6px 0"><span style="color:#b8501a"><b>${s.readyHours === 0 ? 'Just completed' : 'Ready ' + s.readyHours + ' h ago'}</b></span>${s.readyHours < 36 ? `, reminder at 36 h to Shreeniwas, cc Mugdha Kale + accounts. <b>${36 - s.readyHours} h left</b>` : '. 36 h passed: reminder sent to Shreeniwas, cc Mugdha Kale + accounts.'}</div>${s.canRaise ? `<button class="btn pri" data-a="raise" data-i="${s.idx}">${ic('receipt', 16)}Raise invoice</button>` : ''}`;
      if (!lk && s.state === 'inv') ex = `<div class="x-sm mut" style="margin-top:6px">Invoice requested ${esc(s.invAt)} by ${esc(s.invBy)}</div>`;
      return `<div class="stg ${s.state}"><div class="x-sm mut">Stage ${s.idx + 1}</div><b>${s.pct}%</b>${s.amount != null ? ` <span class="mut">· ${inr(s.amount)}</span>` : ''}<div style="margin:4px 0;font-weight:600">${esc(s.name)}</div>${chip(c[0], c[1])}${ex}</div>`; }).join('');
    const ts = j.tasks.map((t, i) => ({ t, i })).filter(x => f === 'All' || (f === 'Mine' && x.t.assignee === me) || (f === 'Open' && !x.t.done) || (f === 'Done' && x.t.done) || (f === 'Overdue' && x.t.overdue));
    const cards = ts.map(({ t }) => { const pr = t.subs.some(s => s.done) || t.completed.length, c = t.done ? ['Done', 'g'] : t.overdue ? ['Overdue', 'r'] : pr ? ['In progress', 'o'] : ['Planned', ''];
      return `<button class="fo" data-a="folder" data-i="${esc(t.id)}"><div class="t">${ic('folder', 16)}<span><span class="mut x-sm">${esc(t.no)}</span> ${esc(t.name)}</span></div><div class="x-row" style="gap:5px;flex-wrap:nowrap"><span class="av" title="${esc(t.assigneeName)}">${esc(ini(t.assigneeName))}</span>${chip(c[0], c[1])}${t.onsite ? chip('On-site', 'b') : ''}<span class="x-sm mut" style="margin-left:auto;white-space:nowrap" title="${fd(t.ps)} – ${fd(t.pe)} · Samples ${t.samples.length} · Completed ${t.completed.length}">${fd(t.pe)} · ${t.samples.length}/${t.completed.length}</span></div></button>`; }).join('');
    return lkNote + `<div class="x-card" style="margin:8px 0 10px;box-shadow:none;border:1px solid var(--line)"><div class="x-row"><div class="sp" style="min-width:200px"><h3 style="margin:0">${esc(j.client)}</h3><div class="mut x-sm">${esc(j.templateName)} ${chip(LBL[j.cls], 'b')}${lk ? ' ' + chip(j.oaStatus === 'Closed' ? 'Closed' : 'Cancelled', 'k') : ''}</div></div>${o && o.amount != null ? `<div style="text-align:right"><div class="x-sm mut">Order value</div><b style="font-size:17px;color:var(--or)">${inr(o.amount)}</b></div>` : '<span class="chip">Commercial rates hidden</span>'}${j.cls === 'CII' || ME.editor ? `<button class="btn x-sm" data-a="asme1">${ic('file', 14)}ASME File 1</button>` : ''}${mgr ? `<button class="btn x-sm" data-a="replan">${ic('cal', 14)}Re-plan</button>` : ''}</div>
    <dl class="kv" style="margin:10px 0"><dt>OA no</dt><dd>${esc(j.oaNo)}</dd><dt>WO no</dt><dd>${esc(j.woNo || '–')}</dd>${o && o.poNo ? `<dt>PO no</dt><dd>${esc(o.poNo)} ${o.poDate ? '· ' + fd(o.poDate) : ''}</dd>` : ''}<dt>PO period</dt><dd>${fd(j.start)} – ${fd(j.end)}</dd><dt>Lead</dt><dd>${esc(j.leadName)}</dd><dt>Allotted (this OA)</dt><dd>${oaAllot(o, j)}</dd>${o && o.scope ? `<dt>Scope</dt><dd>${esc(o.scope)}</dd>` : ''}</dl>
    ${o && o.lines && o.lines.length ? `<div class="x-sm mut" style="margin-bottom:6px">Items: ${o.lines.map(l => esc(l.desc) + ' ×' + esc(l.qty) + ' ' + esc(l.uom || '')).join('; ')}</div>` : ''}
    <div class="path">${ic('folder', 15)}${esc(j.folderPath)}</div>
    <div style="margin-top:12px"><div class="x-row x-sm"><b>Progress ${j.actual}%</b><span class="mut">vs planned ${j.planned}% (marker)</span>${j.actual < j.planned ? chip('Behind plan by ' + (j.planned - j.actual) + ' pts', 'r') : chip('On or ahead of plan', 'g')}</div><div class="x-bar" style="margin-top:6px"><i class="${j.actual >= j.planned ? 'g' : ''}" style="width:${j.actual}%"></i><u style="left:${j.planned}%"></u></div></div></div>
    <h3>Payment milestones</h3><div class="stages" style="margin-bottom:10px">${stg}</div>
    <h3>Task folders · ${ts.length}</h3><div class="x-chips" style="margin-top:6px">${['All', 'Mine', 'Open', 'Done', 'Overdue'].map(x => `<button class="fc ${f === x ? 'on' : ''}" data-a="wfilter" data-i="${x}">${x}</button>`).join('')}</div>
    <div class="folders">${cards || '<div class="x-card mut">No folders match this filter.</div>'}</div>`;
  }
  function openAcc(id, instant) {
    const w = $('wox-' + id); if (!w) return;
    const inn = w.querySelector('.in'), data = jobOf(id);
    if (data) inn.innerHTML = '<div class="pad">' + vWo(data) + '</div>';
    if (instant) { w.classList.add('open'); w.querySelector('.acc').classList.add('open'); } else requestAnimationFrame(() => requestAnimationFrame(() => { w.classList.add('open'); w.querySelector('.acc').classList.add('open'); }));
  }
  function toggleJob(id) {
    const prev = V.exp;
    if (prev === id) { V.exp = ''; const w = $('wox-' + id); if (w) { w.classList.remove('open'); w.querySelector('.acc').classList.remove('open'); w.querySelector('.wo').setAttribute('aria-expanded', 'false'); } return; }
    if (prev) { const p = $('wox-' + prev); if (p) { p.classList.remove('open'); p.querySelector('.acc').classList.remove('open'); p.querySelector('.wo').setAttribute('aria-expanded', 'false'); } }
    V.exp = id; V.filter = 'All'; const w = $('wox-' + id); if (!w) return render();
    w.querySelector('.wo').setAttribute('aria-expanded', 'true'); w.querySelector('.in').innerHTML = '<div class="pad">' + loading('Opening…') + '</div>'; openAcc(id);
    const done = () => { if (V.exp === id) { openAcc(id, true); setTimeout(() => w.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }), 0); } };
    (jobOf(id) ? Promise.resolve() : loadJob(id)).then(done).catch(e => { V.exp = ''; fail(e); render(); });
  }
  function refreshOpen() { const w = V.exp && $('wox-' + V.exp); if (w && jobOf(V.exp)) w.querySelector('.in').innerHTML = '<div class="pad">' + vWo(jobOf(V.exp)) + '</div>'; }

  // ---------- task drawer ----------
  function curTask() { const d = V.drawer; if (!d) return null; const w = jobOf(d.jobId); return w ? { w, t: w.job.tasks.find(x => x.id === d.taskId) } : null; }
  function vDr() {
    const c = curTask(); if (!c || !c.t) return V.drawer ? `<div class="ov"><div class="drw">${loading('Opening folder…')}</div></div>` : '';
    const { w, t } = c, j = w.job, lk = !!j.locked, can = t.canWork && !lk, st = t.done ? ['Done', 'g'] : t.overdue ? ['Overdue', 'r'] : ['Open', 'o'];
    let acc = 0; const tot = t.subs.reduce((x, s) => x + (+s.days || 0), 0) || 1, s0 = Date.parse(t.ps), span = Date.parse(t.pe) - s0;
    const subs = t.subs.map((s, i) => { const a = new Date(s0 + span * acc / tot); acc += +s.days || 0; const b = new Date(s0 + span * acc / tot), f = d => d.getUTCDate() + ' ' + MON[d.getUTCMonth()];
      return `<label class="x-row" style="padding:6px 0;border-top:1px solid var(--line);flex-wrap:nowrap"><input type="checkbox" style="width:auto;min-height:0" ${s.done ? 'checked' : ''} ${can ? '' : 'disabled'} data-f="sub" data-j="${i}"><span class="sp">${esc(s.name)}</span><span class="x-sm mut" style="white-space:nowrap">${f(a)} – ${f(b)}</span></label>`; }).join('');
    const mgr = t.canPlan && !lk ? `<div class="x-card"><h4>Assignee and planned dates</h4><div class="x-row"><label class="lab sp">Assignee${sel((H.team.length ? H.team : [{ email: t.assignee, name: t.assigneeName }]).map(m => [m.email, m.name]), t.assignee, 'data-f="tas"')}</label><label class="lab">From<input type="date" value="${esc(t.ps)}" data-f="tps"></label><label class="lab">To<input type="date" value="${esc(t.pe)}" data-f="tpe"></label><button class="btn x-sm" data-a="tsave2">Save</button></div></div>` : '';
    return `<div class="ov" data-a="drbg"><div class="drw"><div class="x-row"><button class="btn x-sm" data-a="drclose">${ic('back', 14)}Back</button><span class="sp"></span>${chip(st[0], st[1])}</div>
    ${lk ? `<div class="lkn x-card" role="status" data-lock="1" style="margin-top:10px"><b>${j.oaStatus === 'Closed' ? 'Closed' : 'Cancelled by sales'}${j.cancelledOn ? ' on ' + fd(j.cancelledOn) : ''} — read only.</b> <span class="x-sm">Nothing can be changed or uploaded.</span></div>` : ''}<h2 style="margin-top:12px">${ic('folder', 20)} ${esc(t.no)} · ${esc(t.name)}</h2><div class="x-sm mut">${esc(j.client)} · ${esc(j.woNo || j.oaNo)}<br>Assignee ${esc(t.assigneeName)} · ${t.toSchedule ? 'to be scheduled by the manager' : 'planned ' + fd(t.ps) + ' – ' + fd(t.pe)} · ${t.days} days · ${t.manDays} man-days${t.onsite ? ' · on-site visit' : ''}${t.stage != null ? ' · feeds stage ' + (t.stage + 1) : ''}${t.done ? '<br>Completed ' + esc(t.doneAt) + ' by ' + esc(t.doneBy) : ''}</div>
    <div class="x-card" style="margin-top:12px"><h4>Sub-activities</h4>${subs || '<span class="mut x-sm">No sub-activities defined in the template.</span>'}</div>
    <div class="x-card"><h4>Samples / templates (from the service template)</h4>${files(t.samples)}</div>
    <div class="x-card"><h4>Completed documents</h4><div>${files(t.completed, can ? 'rmcomp' : '')}</div>${can ? `<label class="btn x-sm" style="margin-top:6px">${ic('upload', 14)}Upload completed document<input type="file" hidden data-f="comp"></label>` : ''}<div class="x-sm mut" style="margin-top:6px">Saved in: ${esc(j.folderPath)} / ${esc(/^\d+$/.test(t.no) ? ('0' + t.no).slice(-2) : t.no)} ${esc(t.name)} / Completed</div></div>
    <div class="x-card"><h4>Notes</h4><textarea rows="3" data-f="note" ${can ? '' : 'disabled'} placeholder="Add a note for the team">${esc(t.notes)}</textarea></div>${mgr}
    ${can ? (t.done ? `<button class="btn" data-a="reopen">Reopen folder</button>` : `<button class="btn ok" style="width:100%;justify-content:center;padding:6px" data-a="complete">${ic('check', 18)}Mark complete</button>`) : lk ? '' : '<div class="mut x-sm">Only the assignee, the lead or the manager can change this folder.</div>'}</div></div>`;
  }
  function openDrawer(jobId, taskId) {
    V.drawer = { jobId, taskId }; render();
    api('c2xTask', { taskId }).then(r => { setJob(r); if (V.drawer && V.drawer.taskId === taskId) { render(); } }).catch(e => { V.drawer = null; fail(e); render(); });
  }
  const withTask = (fn, msg) => { const c = curTask(); if (!c || busy) return; busy = true; return fn(c).then(r => { busy = false; setJob(r); if (msg) toast(msg); render(); }).catch(e => { fail(e); render(); }); };
  const subsNow = () => Array.prototype.map.call(document.querySelectorAll('#cx-dr [data-f=sub]'), x => x.checked);

  // ---------- modals ----------
  function planPreview(tpl, s, e) {
    const a = tpl.activities, tot = a.reduce((x, k) => x + k.days, 0) || a.length, S = Date.parse(s), span = Math.max(0, Date.parse(e) - S); let c = 0;
    return a.map(k => { const d = tpl.activities.length && !a.reduce((x, y) => x + y.days, 0) ? 1 : k.days, ps = S + span * c / tot, pe = S + span * (c + d) / tot; c += d; return { k, ps, pe }; });
  }
  function assignBody(m) {
    const tp = H.templates.find(t => t.id === m.tpl) || H.templates[0], need = H.needs.find(n => n.oaNo === m.oa) || {}, S = Date.parse(m.s), E = Date.parse(m.e), span = Math.max(1, E - S);
    const opts = [['', '— pick —']].concat(H.templates.filter(t => t.cls === need.cls).map(t => [t.id, LBL[t.cls] + ' · ' + t.name]), H.templates.filter(t => t.cls !== need.cls).map(t => [t.id, LBL[t.cls] + ' · ' + t.name + ' (other class)']));
    const team = H.team.map(x => [x.email, x.name + (x.cons ? '' : ' (' + (x.dept || 'other') + ')')]);
    const byLead = !!need.byLead, pv = tp && m.tpl ? planPreview(tp, m.s, m.e).map(p => Object.assign(p, { vis: byLead && p.k.onsite })) : [];
    return `<h3>${byLead ? 'Pick template' : 'Assign template'} · OA ${esc(m.oa)}</h3><div class="x-sm mut">${esc(need.client || '')} · ${LBL[need.cls] || ''}${need.amount != null ? ' · ' + inr(need.amount) : ''}</div>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin:10px 0"><label class="lab" style="grid-column:1/-1">Template${sel(opts, m.tpl, 'data-f="atpl"')}</label>${byLead ? `<div class="lab">Lead<b style="font-size:14px;color:var(--ink)">${esc(need.leadName || ME.name)}</b></div>` : `<label class="lab">Lead team member${sel([['', '— pick —']].concat(team), m.lead, 'data-f="alead"')}</label>`}<label class="lab">PO start<input type="date" value="${esc(m.s)}" data-f="as1"></label><label class="lab">PO end<input type="date" value="${esc(m.e)}" data-f="ae1"></label></div>
    ${pv.length ? `<h4>Planned dates spread across the PO period</h4><div class="x-sm mut">${pv.length} activities · ${tp.activities.reduce((x, k) => x + k.days, 0)} days of duration stretched over ${Math.round(span / 864e5)} days. Pick a different person for any activity (default: the lead).${byLead ? ' On-site visits get their dates and people from the manager.' : ''}</div><div style="max-height:260px;overflow:auto;margin:6px 0">${pv.map(p => `<div class="x-row" style="flex-wrap:nowrap;padding:2px 0;border-top:1px solid var(--line)"><span class="x-sm" style="flex:1 1 40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.k.no)} ${esc(p.k.name)}</span><div class="gt" style="flex:1 1 30%">${p.vis ? '' : `<i class="${p.k.onsite ? 's' : ''}" style="left:${(p.ps - S) / span * 100}%;width:${Math.max(1.5, (p.pe - p.ps) / span * 100)}%"></i>`}</div><span class="x-sm mut" style="white-space:nowrap">${p.vis ? 'To be scheduled' : fd(new Date(p.ps).toISOString())}</span><select data-f="aas" data-k="${esc(p.k.id)}" ${p.vis ? 'disabled' : ''} style="flex:0 0 28%;min-height:28px;font-size:12px">${[['', 'Lead']].concat(team).map(o => `<option value="${esc(o[0])}"${(m.as || {})[p.k.id] === o[0] ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select></div>`).join('')}</div>` : ''}
    <div class="x-row" style="margin-top:8px"><button class="btn pri" data-a="assignok" ${m.busy ? 'disabled' : ''}>${byLead ? 'Apply template and create work order' : 'Assign and create work order'}</button><button class="btn" data-a="mclose">Cancel</button></div>`;
  }
  function vMd() {
    const m = V.modal; if (!m) return ''; let b = '';
    if (m.t === 'del') b = `<h3>Delete this template?</h3><p>"${esc(m.name)}" will be removed from the list. Work orders already made from it keep their own copy.</p><div class="x-row"><button class="btn dng" data-a="delok">${ic('trash', 16)}Delete</button><button class="btn" data-a="mclose">Cancel</button></div>`;
    else if (m.t === 'discard') b = `<h3>Discard unsaved changes?</h3><p>The template you are editing has changes that are not saved.</p><div class="x-row"><button class="btn dng" data-a="discardok" data-i="${esc(m.to)}">Discard and switch</button><button class="btn" data-a="mclose">Keep editing</button></div>`;
    else if (m.t === 'raise') { const w = jobOf(m.job).job, s = w.stages[m.i]; b = `<h3>${ic('receipt', 18)} Raise invoice</h3><dl class="kv" style="margin:10px 0"><dt>Work order</dt><dd>${esc(w.woNo || w.oaNo)} · ${esc(w.client)}</dd><dt>Milestone</dt><dd>Stage ${m.i + 1}: ${esc(s.name)}</dd><dt>Share</dt><dd>${s.pct}% of the order</dd>${s.amount != null ? `<dt>Amount</dt><dd>${inr(s.amount)} + GST</dd>` : ''}<dt>Requested by</dt><dd>${esc(ME.name)}</dd></dl><p class="mut x-sm">Accounts are emailed with the order, milestone and share. Shreeniwas is copied.</p><div class="x-row"><button class="btn pri" data-a="raiseok" ${m.busy ? 'disabled' : ''}>Send to accounts</button><button class="btn" data-a="mclose">Cancel</button></div>`; }
    else if (m.t === 'tgt') return tgtView(m);
    else if (m.t === 'hcell') b = heatCell(m);
    else if (m.t === 'assign') b = assignBody(m);
    else if (m.t === 'lead') { const n = H.needs.find(x => x.oaNo === m.oa) || {}; b = `<h3>${ic('plus', 18)} Assign lead · OA ${esc(m.oa)}</h3><div class="x-sm mut">${esc(n.client || '')} · ${LBL[n.cls] || ''}</div><p class="x-sm">The lead gets this OA in Mine to do and by email, picks the template himself and plans the office activities. You schedule the on-site visits.</p><label class="lab">Lead team member${sel([['', '— pick —']].concat(H.team.map(x => [x.email, x.name + (x.cons ? '' : ' (' + (x.dept || 'other') + ')')])), m.lead, 'data-f="ldl"')}</label><div class="x-row" style="margin-top:10px"><button class="btn pri" data-a="leadok" ${m.busy ? 'disabled' : ''}>Save lead</button><button class="btn" data-a="mclose">Cancel</button></div>`; }
    else if (m.t === 'replan') { const w = jobOf(m.job).job; b = `<h3>Re-plan · ${esc(w.client)}</h3><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin:10px 0"><label class="lab" style="grid-column:1/-1">Lead${sel(H.team.map(x => [x.email, x.name]), m.lead, 'data-f="rlead"')}</label><label class="lab">PO start<input type="date" value="${esc(m.s)}" data-f="rs"></label><label class="lab">PO end<input type="date" value="${esc(m.e)}" data-f="re"></label></div><label class="x-row" style="flex-wrap:nowrap"><input type="checkbox" style="width:auto;min-height:0" ${m.spread ? 'checked' : ''} data-f="rsp"><span class="x-sm">Spread the activities that are not yet done over this period again</span></label><div class="x-row" style="margin-top:10px"><button class="btn pri" data-a="replanok" ${m.busy ? 'disabled' : ''}>Save plan</button><button class="btn" data-a="mclose">Cancel</button></div>`; }
    return `<div class="ov c" data-a="mbg"><div class="dlg">${b}</div></div>`;
  }


  // ---------- monthly target editor ----------
  const FM = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'], QL = ['Q1 · Apr–Jun', 'Q2 · Jul–Sep', 'Q3 · Oct–Dec', 'Q4 · Jan–Mar'];
  const tgNum = v => { const x = String(v == null ? '' : v).replace(/[,\s₹]/g, ''); if (x === '') return 0; return /^\d+(\.\d{1,2})?$/.test(x) ? +x : NaN; };
  const tgSum = a => Math.round(a.reduce((x, v) => x + (isNaN(tgNum(v)) ? 0 : tgNum(v)), 0) * 100) / 100;
  const tgBad = a => a.some(v => isNaN(tgNum(v)));
  const tgNorm = a => a.map(v => String(tgNum(v)));
  const tgDirtyCls = (m, c) => tgNorm(m.vals[c]).join() !== tgNorm(m.orig[c]).join();
  const tgDirty = m => !m.loading && CLS.some(c => tgDirtyCls(m, c));
  function tgtOpen() {
    const m = { t: 'tgt', ro: !ME.targetsEdit, fy: DASH.fy, fys: [DASH.fy], cls: 'CI', vals: {}, orig: {}, prev: [], prevFy: '', spread: '', loading: true, busy: false, confirm: null }; V.modal = m; render(); tgtLoad(DASH.fy);
  }
  function tgtLoad(fy) {
    const m = V.modal; m.loading = true; m.confirm = null; render();
    return api('c2xTargets', { fy }).then(r => {
      m.fy = r.fy; m.fys = r.fys; m.prevFy = r.prevFy; m.prev = r.prev; m.vals = {}; m.orig = {}; m.spread = ''; m.loading = false;
      r.rows.forEach(x => { m.vals[x.cls] = x.months.map(String); m.orig[x.cls] = x.months.map(String); }); render();
    }).catch(e => { V.modal = null; render(); fail(e); });
  }
  function tgtView(m) {
    if (m.loading) return `<div class="ov c tg" data-a="mbg"><div class="dlg"><h3>Monthly targets</h3><div class="mut">Loading…</div></div></div>`;
    const v = m.vals[m.cls], pv = (m.prev || []).find(x => x.cls === m.cls), dirty = tgDirty(m);
    const q = [0, 1, 2, 3].map(k => `<div class="tgq"><div class="x-row"><b class="x-sm sp">${QL[k]}</b><b class="x-sm" id="tq${k}"></b></div><div class="tgm">${[0, 1, 2].map(j => { const i = k * 3 + j; return `<div><label for="tgm${i}">${FM[i]}</label><input type="text" inputmode="numeric" autocomplete="off" id="tgm${i}" data-f="tgm" data-i="${i}" value="${esc(m.ro ? inr(+v[i] || 0) : v[i])}"${m.ro ? ' readonly' : ''} aria-label="${esc(FM[i] + ' target, ' + LBL[m.cls])}"></div>`; }).join('')}</div></div>`).join('');
    const foot = m.ro ? `<div class="tgf"><div class="x-sm mut" style="margin-bottom:8px">View only · set by Leadership. You cannot change these numbers.</div><div class="x-row"><button class="btn pri" data-a="tgcancel">Close</button></div></div>` : m.confirm ? `<div class="tgf"><b>Discard unsaved changes?</b><div class="x-sm mut" style="margin:2px 0 8px">${m.confirm === 'cancel' ? 'The monthly targets you edited are not saved.' : 'Switching to FY ' + esc(m.confirm.fy) + ' drops the changes you made.'}</div><div class="x-row"><button class="btn dng" data-a="tgdiscard">Discard changes</button><button class="btn" data-a="tgkeep">Keep editing</button></div></div>`
      : `<div class="tgf"><div class="tgerr" id="tgerr" role="alert"></div><div class="x-row"><button class="btn pri" data-a="tgsave" id="tgsave" ${m.busy ? 'disabled' : ''}>${ic('save', 14)}Save</button><button class="btn" data-a="tgcancel">Cancel</button><span class="chip o" id="tgdirty" ${dirty ? '' : 'hidden'}>Unsaved changes</span></div></div>`;
    return `<div class="ov c tg" data-a="mbg"><div class="dlg" role="dialog" aria-label="${m.ro ? 'Monthly targets, view only' : 'Edit monthly targets'}">
    <div class="x-row"><h3 class="sp" style="margin:0">Monthly targets</h3><label class="lab x-sm">FY ${sel(m.fys.map(f => [f, f]), m.fy, 'data-f="tgfy" style="width:auto"')}</label></div>
    <div class="x-chips" style="margin:8px 0 0">${CLS.map(c => `<button class="fc ${c === m.cls ? 'on' : ''}" data-a="tgcls" data-i="${esc(c)}">${esc(LBL[c])}${tgDirtyCls(m, c) ? ' •' : ''}</button>`).join('')}</div>
    <div class="tgg">${q}</div>
    <div class="x-row" style="justify-content:space-between"><b>Annual target ${esc(LBL[m.cls])} · FY ${esc(m.fy)}: <span id="tgann"></span></b><span class="x-sm mut">= sum of the 12 months</span></div>
    ${m.ro ? '' : `<div class="x-row" style="margin-top:8px"><label class="lab x-sm sp" style="min-width:150px">Spread annual evenly (₹)<input type="text" inputmode="numeric" autocomplete="off" data-f="tgsp" value="${esc(m.spread)}" placeholder="annual amount"></label><button class="btn x-sm" data-a="tgspread" style="align-self:flex-end">Spread</button>${pv && pv.saved ? `<button class="btn x-sm" data-a="tgcopy" style="align-self:flex-end">${ic('copy', 14)}Copy from FY ${esc(m.prevFy)}</button>` : ''}</div>
    <div class="x-sm mut" style="margin-top:4px">Spread fills each month with annual ÷ 12 (rounded); the remainder goes to March.</div>`}
    ${foot}</div></div>`;
  }
  function tgtCancel() { const m = V.modal; if (m.busy) return; if (tgDirty(m)) { m.confirm = 'cancel'; return render(); } V.modal = null; render(); }
  function tgtRefresh() {
    const m = V.modal; if (!m || m.t !== 'tgt' || m.loading) return; const v = m.vals[m.cls], set = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
    [0, 1, 2, 3].forEach(k => set('tq' + k, inr(tgSum(v.slice(k * 3, k * 3 + 3))))); set('tgann', inr(tgSum(v)));
    v.forEach((x, i) => { const e = document.getElementById('tgm' + i); if (e) e.classList.toggle('bad', isNaN(tgNum(x))); });
    const bad = tgBad(v), d = document.getElementById('tgdirty'); if (d) d.hidden = !tgDirty(m);
    set('tgerr', bad ? 'Use numbers of zero or more, for example 150000.' : '');
  }
  function tgtSave() {
    const m = V.modal; if (m.busy) return; const dc = CLS.filter(c => tgDirtyCls(m, c));
    const bad = dc.find(c => tgBad(m.vals[c])); if (bad) { m.cls = bad; render(); return tgtRefresh(); }
    if (!dc.length) { V.modal = null; return render(); }
    m.busy = true; render(); let p = Promise.resolve(), last = null;
    dc.forEach(c => { p = p.then(() => api('c2xTargetSave', { fy: m.fy, cls: c, months: m.vals[c].map(tgNum), viewCls: V.cls === 'All' ? '' : V.cls }).then(r => { last = r; m.orig[c] = tgNorm(m.vals[c]); m.vals[c] = m.orig[c].slice(); })); });
    return p.then(() => { if (last) DASH = last; V.modal = null; toast('Monthly targets saved'); render(); }).catch(e => { m.busy = false; render(); tgtRefresh(); fail(e); });
  }

  // ---------- templates ----------
  const clone = o => JSON.parse(JSON.stringify(o));
  function pickTpl(id) { V.tsel = id; const t = H.templates.find(x => x.id === id); V.td = t ? clone(t) : null; V.dirty = false; }
  function tTot() { const t = V.td; return { p: Math.round(t.stages.reduce((x, s) => x + (+s.pct || 0), 0) * 100) / 100, md: t.activities.reduce((x, a) => x + (+a.manDays || 0), 0), dd: t.activities.reduce((x, a) => x + (+a.days || 0), 0) }; }
  function updTot() { const t = V.td; if (!t) return; const x = tTot(), e = $('ptot'), m = $('mdtot'); if (e) { e.className = 'chip ' + (x.p === 100 ? 'g' : 'r'); e.textContent = 'Total ' + x.p + '%' + (x.p === 100 ? ' ✓' : ' (must be 100%)'); } if (m) m.innerHTML = `Planned man-days <b>${x.md}</b> of ${t.allottedDays} allotted · Σ durations ${x.dd} days`; }
  function vTpl() {
    const can = ME.editor, d = can ? '' : ' disabled', t = V.td;
    const list = CLS.map(c => { const l = H.templates.filter(q => q.cls === c); return `<div class="gh"><span>${LBL[c]} · consultancy class</span><span>${l.length}</span></div>` + (l.length ? '' : `<div class="mut x-sm" style="padding:4px">No templates yet.</div>`) + (can ? `<button class="btn" style="width:100%;justify-content:center;margin:4px 0 8px" data-a="tnew" data-c="${c}">${ic('plus', 14)}Add template to ${LBL[c]}</button>` : '') + l.map(q => `<button class="li ${t && q.id === t.id ? 'on' : ''}" data-a="tsel" data-i="${esc(q.id)}"><span>${esc(q.name)}</span><small>${q.activities.length} activities · ${q.stages.length} payment stages${q.seeded ? ' · starting point' : ''}</small></button>`).join(''); }).join('');
    if (!t) return `<h2>Service templates</h2><div class="split"><div class="x-card tlist">${list}</div><div class="x-card mut">Pick a template, or add one.</div></div>`;
    const x = tTot(), stOpts = [['', '—']].concat(t.stages.map((s, i) => [i, (i + 1) + '. ' + s.name.slice(0, 28)]));
    const acts = t.activities.map((a, i) => { const ex = V.tx[a.id || a.k]; return `<div class="ar"><div class="r1"><span class="mut x-sm" style="width:24px">${esc(a.no || '·')}</span><input type="text" class="sp" style="flex:1 1 140px" value="${esc(a.name)}" data-f="an" data-i="${i}"${d}>${can ? `<button class="ib" data-a="aup" data-i="${i}" title="Move up">${ic('up', 15)}</button><button class="ib" data-a="adn" data-i="${i}" title="Move down">${ic('down', 15)}</button>` : ''}<button class="ib" data-a="texp" data-i="${i}" title="Sub-activities and samples">${ic('chev', 15)}</button>${can ? `<button class="ib" data-a="delact" data-i="${i}" title="Delete">${ic('trash', 15)}</button>` : ''}</div>
      <div class="r2"><label class="lab">Days<input class="n" type="number" min="0" value="${a.days}" data-f="ad" data-i="${i}"${d}></label><label class="lab">Man-days<input class="n" type="number" min="0" step="0.5" value="${a.manDays}" data-f="am" data-i="${i}"${d}></label><label class="x-row x-sm" style="gap:4px;flex-wrap:nowrap"><input type="checkbox" style="width:auto;min-height:0" ${a.onsite ? 'checked' : ''} data-f="as" data-i="${i}"${d}>On-site</label><label class="lab sp" style="flex:1 1 140px">Payment stage${sel(stOpts, a.stage == null ? '' : a.stage, `data-f="ast" data-i="${i}"${d}`)}</label></div>
      ${ex ? `<div style="margin-top:6px"><b class="x-sm">Sub-activities</b>${a.subs.length ? '' : ' <span class="mut x-sm">none</span>'}${a.subs.map((s, j) => `<div class="x-row" style="margin:3px 0;flex-wrap:nowrap"><input type="text" class="sp" value="${esc(s.name)}" data-f="sn" data-i="${i}" data-j="${j}"${d}><input class="n" type="number" min="0" value="${s.days}" data-f="sd" data-i="${i}" data-j="${j}"${d} style="width:60px"><span class="x-sm mut">d</span>${can ? `<button class="ib" data-a="delsub" data-i="${i}" data-j="${j}">${ic('x', 14)}</button>` : ''}</div>`).join('')}${can ? `<button class="btn x-sm" data-a="addsub" data-i="${i}">${ic('plus', 13)}Sub-activity</button>` : ''}
        <div class="x-sm" style="margin-top:6px"><b>Sample documents</b> (copied into the job's Samples folder)</div><div>${files(a.samples || [], can ? 'rmsmp' : '', `data-t="${esc(t.id)}"`)}</div>${can ? (a.id && t.id && !String(a.id).startsWith('n') ? `<label class="btn x-sm" style="margin-top:4px">${ic('upload', 14)}Upload sample<input type="file" hidden data-f="asmp" data-i="${i}"></label>` : '<div class="x-sm mut">Save the template first, then upload samples for this activity.</div>') : ''}</div>` : ''}</div>`; }).join('');
    const stg = t.stages.map((s, i) => `<div class="ar"><div class="r1"><span class="mut x-sm">${i + 1}</span><input class="n" type="number" min="0" max="100" value="${s.pct}" data-f="sp" data-i="${i}"${d} style="width:70px"> %<input type="text" class="sp" style="flex:1 1 150px" value="${esc(s.name)}" data-f="st" data-i="${i}"${d}>${sel([['po', 'Raised with the PO'], ['acts', 'When linked activities are complete']], s.trigger, `data-f="stg" data-i="${i}"${d} style="flex:1 1 180px"`)}${can && t.stages.length > 1 ? `<button class="ib" data-a="delstage" data-i="${i}">${ic('trash', 15)}</button>` : ''}</div></div>`).join('');
    return `<div class="x-row" style="margin-bottom:8px"><h2 class="sp" style="margin:0">Service templates</h2><span class="chip ${can ? 'g' : 'o'}">${can ? 'You can edit templates' : 'View only'}</span></div><p class="mut x-sm" style="margin-top:0">Can edit: helpdesk@, marketing@, Shreeniwas Deodhar, Mugdha Kale.</p>
    <div class="split"><div class="x-card tlist">${list}</div><div>
    <div class="x-card"><div class="x-row"><h3 class="sp" style="margin:0">Template details ${t.seeded ? chip('Starting point: edit to match our practice', 'o') : ''}${V.dirty ? ' ' + chip('Unsaved changes', 'r') : ''}</h3>${can ? `<button class="btn pri" data-a="tsave">${ic('save', 16)}Save</button>${t.id ? `<button class="btn" data-a="tdup">${ic('copy', 16)}Duplicate</button><button class="btn dng" data-a="tdel">${ic('trash', 16)}Delete</button>` : ''}` : ''}</div>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-top:8px"><label class="lab" style="grid-column:1/-1">Template name<input type="text" value="${esc(t.name)}" data-f="tn"${d}></label><label class="lab">Class${sel(CLS.map(c => [c, LBL[c]]), t.cls, `data-f="tc"${d}`)}</label><label class="lab">Allotted man-days<input type="number" min="0" value="${t.allottedDays}" data-f="td"${d}></label><label class="lab">Allotted visits<input type="number" min="0" value="${t.allottedVisits}" data-f="tv"${d}></label></div></div>
    <div class="x-card"><div class="x-row"><h3 class="sp" style="margin:0">Payment terms</h3><span id="ptot" class="chip ${x.p === 100 ? 'g' : 'r'}">Total ${x.p}%${x.p === 100 ? ' ✓' : ' (must be 100%)'}</span></div><p class="mut x-sm">Each stage raises an invoice request when its trigger fires. Link activities to a stage below.</p>${stg}${can ? `<button class="btn x-sm" data-a="addstage">${ic('plus', 14)}Add stage</button>` : ''}</div>
    <div class="x-card"><div class="x-row"><h3 class="sp" style="margin:0">Activities (task folders) · ${t.activities.length}</h3>${can ? `<button class="btn pri x-sm" data-a="addact">${ic('plus', 14)}Add activity</button>` : ''}</div><div class="x-sm mut" id="mdtot" style="margin:6px 0">Planned man-days <b>${x.md}</b> of ${t.allottedDays} allotted · Σ durations ${x.dd} days</div>${acts}</div></div></div>`;
  }
  function tplInput(el) {
    const f = el.dataset.f, t = V.td, i = el.dataset.i, a = t && t.activities[i], v = el.type === 'checkbox' ? el.checked : el.value;
    const m = { tn: () => t.name = v, td: () => { t.allottedDays = +v; updTot(); }, tv: () => t.allottedVisits = +v, an: () => a.name = v, ad: () => { a.days = +v; updTot(); }, am: () => { a.manDays = +v; updTot(); }, sp: () => { t.stages[i].pct = +v; updTot(); }, st: () => t.stages[i].name = v,
      sn: () => a.subs[el.dataset.j].name = v, sd: () => a.subs[el.dataset.j].days = +v };
    if (!m[f]) return false; m[f](); V.dirty = true; return true;
  }

  // ---------- events ----------
  function onClick(e) {
    const b = e.target.closest('[data-a]'); if (!b || !root.contains(b)) return; const a = b.dataset.a, i = b.dataset.i, t = V.td;
    if (a === 'mbg') { if (e.target !== b) return; if (V.modal && V.modal.t === 'tgt') return tgtCancel(); V.modal = null; return render(); }
    if (a === 'drbg') { if (e.target !== b) return; V.drawer = null; return render(); }
    switch (a) {
      case 'sub': return go(i);
      case 'dcls': V.cls = i; return loadDash();
      case 'hdays': if (V.hbusy || +i === (DASH && DASH.heat && DASH.heat.days)) return; return heatLoad(+i);
      case 'hcell': V.modal = { t: 'hcell', r: +b.dataset.r, c: +b.dataset.c }; return render();
      case 'hopen': if (lead()) return Q.toast('Work order details stay with the Consultancy team.'); V.modal = null; V.sub = 'wo'; V.exp = b.dataset.j; render(); return (jobOf(b.dataset.j) ? Promise.resolve() : loadJob(b.dataset.j)).then(() => { render(); openDrawer(b.dataset.j, i); }).catch(fail);
      case 'tgopen': return tgtOpen();
      case 'tgcls': V.modal.cls = i; return render();
      case 'tgspread': { const m = V.modal, A = m.spread.trim() === '' ? tgSum(m.vals[m.cls]) : tgNum(m.spread); if (isNaN(A)) return toast('Type the annual amount as a number.'); let each = Math.round(A / 12), mar = Math.round((A - each * 11) * 100) / 100; if (mar < 0) { each = Math.floor(A / 12); mar = Math.round((A - each * 11) * 100) / 100; } m.vals[m.cls] = FM.map((x, k) => String(k === 11 ? mar : each)); m.spread = String(A); return render(); }
      case 'tgcopy': { const m = V.modal, pv = m.prev.find(x => x.cls === m.cls); if (pv && pv.saved) { m.vals[m.cls] = pv.months.map(String); render(); } return; }
      case 'tgsave': return tgtSave();
      case 'tgcancel': return tgtCancel();
      case 'tgkeep': V.modal.confirm = null; return render();
      case 'tgdiscard': { const m = V.modal; if (m.confirm && m.confirm.fy) return tgtLoad(m.confirm.fy); V.modal = null; return render(); }
      case 'wopen': return toggleJob(i);
      case 'asme1': V.asme = V.exp; render(); return window.scrollTo(0, 0);
      case 'wfilter': V.filter = i; return refreshOpen();
      case 'folder': return openDrawer(V.exp, i);
      case 'mytask': if (lead()) return Q.toast('Work order details stay with the Consultancy team.'); V.sub = 'wo'; V.exp = b.dataset.j; render(); return (jobOf(b.dataset.j) ? Promise.resolve() : loadJob(b.dataset.j)).then(() => { render(); openDrawer(b.dataset.j, i); }).catch(fail);
      case 'drclose': V.drawer = null; return render();
      case 'mclose': V.modal = null; return render();
      case 'getfile': { const tid = b.dataset.t, c = curTask(); return api('c2xFile', tid ? { tplId: tid, fileId: i } : { taskId: V.drawer && V.drawer.taskId, fileId: i }).then(r => saveFile(r.file)).catch(fail); }
      case 'complete': return withTask(c => api('c2xTaskDone', { taskId: c.t.id, done: true }), 'Folder marked complete');
      case 'reopen': return withTask(c => api('c2xTaskDone', { taskId: c.t.id, done: false }), 'Folder reopened');
      case 'rmcomp': return withTask(c => api('c2xTaskFileDel', { taskId: c.t.id, fileId: i }), 'Document removed');
      case 'tsave2': { const c = curTask(), as = {}, dates = {}; if (!c) return; as[c.t.id] = $('cx-dr').querySelector('[data-f=tas]').value; dates[c.t.id] = { ps: $('cx-dr').querySelector('[data-f=tps]').value, pe: $('cx-dr').querySelector('[data-f=tpe]').value }; busy = true; return api('c2xReplan', { jobId: c.w.job.id, assignees: as, dates }).then(r => { busy = false; setJob(r); toast('Saved'); render(); }).catch(e2 => { fail(e2); render(); }); }
      case 'raise': V.modal = { t: 'raise', job: V.exp, i: +i }; return render();
      case 'raiseok': { const m = V.modal; if (m.busy) return; m.busy = true; render(); return api('c2xRaise', { jobId: m.job, stage: m.i }).then(r => { V.modal = null; setJob(r); toast('Invoice request sent to accounts'); render(); }).catch(e2 => { m.busy = false; fail(e2); render(); }); }
      case 'replan': { const j = jobOf(V.exp).job; V.modal = { t: 'replan', job: j.id, lead: j.leadEmail, s: j.start, e: j.end, spread: false }; return render(); }
      case 'replanok': { const m = V.modal, args = { jobId: m.job, lead: m.lead }; if (m.spread) { args.start = m.s; args.end = m.e; } m.busy = true; render(); return api('c2xReplan', args).then(r => { V.modal = null; setJob(r); toast('Plan saved'); render(); }).catch(e2 => { m.busy = false; fail(e2); render(); }); }
      case 'lead': { const n = H.needs.find(x => x.oaNo === i) || {}; V.modal = { t: 'lead', oa: i, lead: n.leadEmail || '' }; return render(); }
      case 'leadok': { const m = V.modal; if (!m.lead) return toast('Pick the lead.'); m.busy = true; render(); return api('c2xLead', { oaNo: m.oa, lead: m.lead }).then(r => { V.modal = null; H.needs = r.needs; toast('OA given to the lead'); render(); }).catch(e2 => { m.busy = false; fail(e2); render(); }); }
      case 'assign': { const n = H.needs.find(x => x.oaNo === i), same = H.templates.filter(x => x.cls === n.cls); V.modal = { t: 'assign', oa: i, tpl: same.length ? same[0].id : '', lead: n.byLead ? n.leadEmail : (n.leadEmail || ''), s: n.start || n.poDate || toDay(), e: n.end || '', as: {} }; if (!V.modal.e) V.modal.e = new Date(Date.parse(V.modal.s) + 90 * 864e5).toISOString().slice(0, 10); return render(); }
      case 'assignok': { const m = V.modal; if (!m.tpl || !m.lead) return toast('Pick the template and the lead.'); const as = {}; Object.keys(m.as).forEach(k => { if (m.as[k]) as[k] = m.as[k]; }); m.busy = true; render();
        return api('c2xAssign', { oaNo: m.oa, tplId: m.tpl, lead: m.lead, start: m.s, end: m.e, assignees: as }).then(r => { V.modal = null; JOB[r.job.id] = r; return loadHome().then(() => { V.sub = 'wo'; V.exp = r.job.id; render(); toast('Work order created and assigned to ' + r.job.leadName); const w = $('wox-' + r.job.id); if (w) w.scrollIntoView({ block: 'start' }); }); }).catch(e2 => { m.busy = false; fail(e2); render(); }); }
      case 'tgtsave': { const jobs = Array.prototype.slice.call(document.querySelectorAll('[data-f=tgt]')); let p = Promise.resolve(); jobs.forEach(el => { p = p.then(() => api('c2xTargetSave', { cls: el.dataset.c, annual: +el.value || 0, viewCls: V.cls === 'All' ? '' : V.cls }).then(r => { DASH = r; })); }); return p.then(() => { toast('Targets saved'); render(); }).catch(fail); }
      case 'tsel': if (V.dirty && ME.editor) { V.modal = { t: 'discard', to: i }; return render(); } pickTpl(i); return render();
      case 'discardok': V.modal = null; pickTpl(i); return render();
      case 'tnew': V.td = { id: '', cls: b.dataset.c, name: 'New service template', allottedDays: 30, allottedVisits: 2, seeded: false, stages: [{ pct: 50, name: 'Advance along with PO', trigger: 'po' }, { pct: 50, name: 'On completion', trigger: 'acts' }], activities: [{ id: 'n1', no: '', name: 'First activity', days: 3, manDays: 2, onsite: false, stage: 1, subs: [], samples: [] }] }; V.tsel = ''; V.dirty = true; return render();
      case 'tsave': { if (busy) return; busy = true; return api('c2xTplSave', t).then(r => { busy = false; H.templates = r.templates; pickTpl(r.template.id); toast('Template saved'); render(); }).catch(e2 => { fail(e2); render(); }); }
      case 'tdup': return api('c2xTplDup', { id: t.id }).then(r => { H.templates = r.templates; pickTpl(r.template.id); toast('Template duplicated'); render(); }).catch(fail);
      case 'tdel': V.modal = { t: 'del', name: t.name }; return render();
      case 'delok': return api('c2xTplDel', { id: t.id }).then(r => { H.templates = r.templates; V.modal = null; pickTpl(H.templates.length ? H.templates[0].id : ''); toast('Template deleted'); render(); }).catch(fail);
      case 'texp': { const k = t.activities[i].id; V.tx[k] = !V.tx[k]; return render(); }
      case 'addact': { const n = t.activities.reduce((m, x) => Math.max(m, /^\d+$/.test(x.no) ? +x.no : 0), 0) + 1; t.activities.push({ id: 'n' + Date.now(), no: String(n), name: 'New activity', days: 2, manDays: 1, onsite: false, stage: null, subs: [], samples: [] }); V.dirty = true; toast('Activity added at the end of the list'); return render(); }
      case 'delact': t.activities.splice(+i, 1); V.dirty = true; return render();
      case 'aup': case 'adn': { const j = +i + (a === 'aup' ? -1 : 1); if (j < 0 || j >= t.activities.length) return; const x = t.activities[i]; t.activities[i] = t.activities[j]; t.activities[j] = x; V.dirty = true; return render(); }
      case 'addsub': t.activities[i].subs.push({ id: '', name: 'New sub-activity', days: 1 }); V.dirty = true; return render();
      case 'delsub': t.activities[i].subs.splice(+b.dataset.j, 1); V.dirty = true; return render();
      case 'rmsmp': { const act = t.activities.find(x => (x.samples || []).some(s => s.fileId === i)); return api('c2xSampleDel', { id: t.id, actId: act.id, fileId: i }).then(r => { act.samples = r.template.activities.find(x => x.id === act.id).samples; H.templates = H.templates.map(q => q.id === r.template.id ? r.template : q); toast('Sample removed'); render(); }).catch(fail); }
      case 'addstage': t.stages.push({ pct: 0, name: 'New stage', trigger: 'acts' }); V.dirty = true; return render();
      case 'delstage': { const k = +i; t.stages.splice(k, 1); t.activities.forEach(x => { if (x.stage === k) x.stage = null; else if (x.stage > k) x.stage--; }); V.dirty = true; return render(); }
    }
  }
  function onInput(e) {
    const el = e.target, f = el.dataset.f; if (!f) return;
    if (f === 'tgm') { V.modal.vals[V.modal.cls][+el.dataset.i] = el.value; return tgtRefresh(); }
    if (f === 'tgsp') { V.modal.spread = el.value; return; }
    if (V.sub === 'tpl' && tplInput(el)) { if (f === 'tn' && el.value !== undefined) { /* keep list label in sync on save */ } return; }
    if (f === 'note') { const c = curTask(); if (c) c.t.notes = el.value; }
  }
  function onChange(e) {
    const el = e.target, f = el.dataset.f; if (!f) return; const t = V.td, i = el.dataset.i, m = V.modal;
    if (f === 'tgfy') { if (el.value === m.fy) return; if (tgDirty(m)) { m.confirm = { fy: el.value }; return render(); } m.fy = el.value; return tgtLoad(el.value); }
    if (V.sub === 'tpl' && t) {
      if (f === 'tc') { t.cls = el.value; V.dirty = true; return; }
      if (f === 'as') { t.activities[i].onsite = el.checked; V.dirty = true; return; }
      if (f === 'ast') { t.activities[i].stage = el.value === '' ? null : +el.value; V.dirty = true; return; }
      if (f === 'stg') { t.stages[i].trigger = el.value; V.dirty = true; return; }
      if (f === 'asmp') { const file = el.files[0], act = t.activities[i]; if (!file) return; return b64file(file).then(data => api('c2xSampleUp', { id: t.id, actId: act.id, name: file.name, data })).then(r => { act.samples = r.template.activities.find(x => x.id === act.id).samples; H.templates = H.templates.map(q => q.id === r.template.id ? r.template : q); toast('Sample added'); render(); }).catch(fail); }
    }
    if (f === 'del') return api('c2xRolesSave', { email: el.dataset.e, classes: CLS.filter(c => { const x = document.querySelector('[data-f=del][data-e="' + el.dataset.e.replace(/"/g, '') + '"][data-c=' + c + ']'); return x && x.checked; }) }).then(r => { ROLES = r; toast('Manager rights updated'); }).catch(fail);
    if (f === 'sub') return withTask(c => api('c2xTaskSave', { taskId: c.t.id, subs: subsNow() }));
    if (f === 'note') return withTask(c => api('c2xTaskSave', { taskId: c.t.id, notes: el.value }), 'Note saved');
    if (f === 'comp') { const file = el.files[0]; if (!file) return; return withTask(c => b64file(file).then(data => api('c2xTaskUp', { taskId: c.t.id, name: file.name, data })), 'Uploaded ' + file.name); }
    if (m && m.t === 'assign') { if (f === 'atpl') m.tpl = el.value; else if (f === 'alead') m.lead = el.value; else if (f === 'as1') m.s = el.value; else if (f === 'ae1') m.e = el.value; else if (f === 'aas') { m.as[el.dataset.k] = el.value; return; } if (m.e <= m.s) m.e = new Date(Date.parse(m.s) + 30 * 864e5).toISOString().slice(0, 10); return render(); }
    if (m && m.t === 'lead' && f === 'ldl') { m.lead = el.value; return; }
    if (m && m.t === 'replan') { if (f === 'rlead') m.lead = el.value; else if (f === 'rs') m.s = el.value; else if (f === 're') m.e = el.value; else if (f === 'rsp') m.spread = el.checked; }
  }
  function wire() { if (bound) return; bound = true; root.addEventListener('click', onClick); root.addEventListener('input', onInput); root.addEventListener('change', onChange); }

  // ---------- bridge ----------
  function start() {
    root = $('tab-consultancy'); if (!root) return Promise.resolve();
    root.hidden = false; document.body.classList.add('cx-on'); wire();
    const c = H ? null : cacheRead();   // device cache: show the last result at once, then refresh
    if (c) {
      H = c.H; ME = c.ME; if (!V.sub) V.sub = isTeam() ? 'wo' : 'dash';
      if (c.DASH && c.cls === V.cls && c.hd === V.hd) DASH = c.DASH;
      if (!V.tsel && H.templates && H.templates.length) V.tsel = H.templates[0].id;
    }
    updating = !!H; render();
    const wantDash = () => V.sub === 'dash' || (!V.sub && !(ME && isTeam()));   // Dash does not need Home: fire both together
    const dp = wantDash() ? api('c2xDash', dashArgs()).catch(e => { fail(e); return null; }) : null;
    return loadHome().then(() => {
      updating = false;
      if (!ME) { render(); return; }
      if (!V.sub) V.sub = isTeam() ? 'wo' : 'dash';
      if (V.sub === 'proc' && !ME.procedures) V.sub = 'wo';
      if (V.sub === 'dash') {
        return (dp || api('c2xDash', dashArgs()).catch(e => { fail(e); return null; })).then(r => { if (r) DASH = r; render(); cacheWrite(); return loadRoles(); });
      }
      render(); cacheWrite();
    }).catch(() => { updating = false; render(); }).then(() => { if (V.pending) { const p = V.pending; V.pending = ''; focusRef(p); } });
  }
  /** The tab comes back to the front (or the window gets focus): refresh quietly when the data is older than 60 s; never while a dialog, drawer, template edit or save is open. */
  function softRefresh() {
    if (!root || root.hidden || document.hidden || !H || V.modal || V.drawer || busy || V.dirty || updating || V.sub === 'proc' || V.sub === 'tpl' || V.sub === 'l3' || V.asme || Date.now() - LAST < 60000) return;
    LAST = Date.now(); const sub = V.sub, exp = V.exp, ps = [api('c2xHome')];
    if (sub === 'dash') ps.push(api('c2xDash', dashArgs())); else if (sub === 'wo' && exp) ps.push(api('c2xJob', { jobId: exp }));
    Promise.all(ps).then(r => {
      if (V.modal || V.drawer || busy || V.dirty) return;
      H = r[0]; ME = r[0].me; if (sub === 'dash' && r[1]) DASH = r[1]; if (sub === 'wo' && exp && r[1]) JOB[exp] = r[1];
      if (V.sub === sub) render(); cacheWrite();
    }).catch(() => { });
  }
  const onVis = () => { if (!document.hidden) softRefresh(); };
  function focusRef(ref) {
    if (!H) { V.pending = ref; return; }
    V.asme = '';
    if (H.jobs.some(j => j.id === ref)) { V.sub = 'wo'; render(); V.exp = ''; return toggleJob(ref); }
    const n = H.needs.find(x => x.oaNo === ref); if (n) { V.sub = 'wo'; render(); const row = document.querySelector('[data-a=assign][data-i="' + ref.replace(/"/g, '') + '"]'); if (row) row.click(); return; }
    toast('That work order is not in your list any more.');
  }
  window.QTSConsultancy = {
    attach(bridge) {
      if (Q) return; Q = bridge;
      document.addEventListener('visibilitychange', onVis); window.addEventListener('focus', onVis);
      const s = document.createElement('style'); s.textContent = scopeCss(CSS); document.head.appendChild(s);
      const btn = $('consultancyTab'), S = Q.S();
      if (S.cxAllowed && btn) btn.hidden = false;
      const check = () => { if (!Q.S().token) return; Q.api('c2xHello').then(r => { Q.S().cxAllowed = !!r.allowed; Q.persist(); if (btn) btn.hidden = !r.allowed; if (r.allowed) ME = r.me; }).catch(() => {}); };
      setTimeout(check, 2000); QTSConsultancy.recheck = check;
    },
    show() { return start(); },
    hide() { document.body.classList.remove('cx-on'); if (window.QTSConsult && QTSConsult.unmount) QTSConsult.unmount(); V.drawer = null; V.modal = null; const r = $('tab-consultancy'); if (r) r.hidden = true; },
    /** Mine to do: open a work order (job id) or the assign dialog (OA no) inside this tab. */
    open(ref) {
      const b = $('consultancyTab'); if (!b || b.hidden) return false;
      V.pending = ref; if (H && root && !root.hidden) { V.pending = ''; focusRef(ref); return true; }
      b.click(); return true;
    }
  };
  function scopeCss(c) { return c.replace(/([^{}]+)\{([^{}]*)\}/g, (m, sel, body) => { if (/^\s*@/.test(sel) || /#tab-consultancy|body\.cx-on/.test(sel)) return m; return sel.split(',').map(s => { s = s.trim(); return s.startsWith('.cx') ? s : '.cx ' + s; }).join(',') + '{' + body + '}'; }); }
  if (window.QTS) QTSConsultancy.attach(window.QTS);
})();
