/* ASME (C II) File 1, "NDE Level III Qualification", inside the Consultancy tab (consultancy.js calls window.ASME1.mount).
 * Two screens: "Level III" (profiles with their scanned documents + the two Word templates) and the File 1 panel of one work order
 * (client, stamps, Level III per method, contract, cover sheets, checklist, compile). The final PDF is merged here in the browser with pdf-lib
 * and uploaded to the work order's folder. Backend: actions c2N… (NdeFile1.gs). Uses the .cx styles of consultancy.js. No alert/confirm. */
(function () {
  if (window.ASME1) return;
  const PDFLIB = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
  const METHODS = ['PT', 'RT', 'MT', 'VT', 'UT'], STAMPS = ['U', 'U2', 'R', 'S'];
  const STAMP_MAP = { 'U': 'PT,RT', 'U,U2': 'PT,RT,MT,UT', 'U,R': 'PT,RT', 'U,U2,R': 'PT,RT,MT,UT', 'U,U2,S': 'PT,RT,MT,UT,VT', 'U,R,S': 'PT,RT,VT', 'U,U2,R,S': 'PT,RT,MT,UT,VT' };   // Table 1 (the server checks it again)
  const COMMON = ['1', '3', '4', '5', '6', '7', '8', '9', '10'], PM = ['11', '12', '13'], DATED = ['6', '7', '10'];
  const DOCS = { 1: 'QINSIGHT Consol Pvt. Ltd. Written Practice', 2: 'Contract Agreement for NDE Level III services', 3: 'Qualified Personnel List', 4: 'Education certificate', 5: 'CV', 6: 'ASNT Level III certificate', 7: 'QINSIGHT Level III certificate', 8: 'Level III Experience certificate', 9: 'Level III Training certificate', 10: 'Vision examination', 11: 'Specific examination', 12: 'Level II practical examination', 13: 'Procedure making examination' };
  const SECT = { 11: 'Specific exam cover sheet', 12: 'Level II practical examination cover sheet', 13: 'Procedure making examination cover sheet' };
  const COVERS = [['specific', '11'], ['practical', '12'], ['procedure', '13']];
  const CSS = `
.n1{font-size:13px}.n1 h2{font-size:17px}.n1 h3{font-size:14px}
.n1 .head{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.n1 .head h2{margin:0}
.n1 .l3row{display:grid;grid-template-columns:minmax(0,1fr) 300px 110px 190px;gap:10px;align-items:center;width:100%;text-align:left;border:0;border-top:1px solid var(--line);background:none;padding:8px 4px;font-size:13px}.n1 .l3row:first-of-type{border-top:0}.n1 .l3row:hover{background:var(--soft)}.n1 .l3row b{color:var(--hd);font-size:14px;display:block}
.n1 .chips{display:flex;gap:4px;flex-wrap:wrap}
.n1 .form{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 10px}.n1 .form label,.n1 .lab{display:block;font-size:12px;font-weight:700;color:var(--mut)}.n1 .form label>input,.n1 .form label>select,.n1 .form label>textarea{display:block;margin-top:2px;font-weight:400;color:var(--ink)}.n1 .form .w2{grid-column:span 2}.n1 .form .w4{grid-column:1/-1}
.n1 .tog{display:inline-flex;flex-direction:row;margin:0;align-items:center;gap:6px;border:1px solid var(--line);border-radius:99px;padding:4px 12px;font-weight:700;color:var(--hd);cursor:pointer;min-height:32px}.n1 .tog.on{background:var(--hd);border-color:var(--hd);color:#fff}.n1 .tog input{margin:0;width:14px;height:14px;min-height:0;padding:0;flex:none}
.n1 .slot{display:grid;grid-template-columns:26px 210px minmax(0,1fr) 150px 172px;gap:8px;align-items:center;padding:6px 4px;border-top:1px solid var(--line)}.n1 .slot.drag{background:rgba(233,113,50,.12);outline:2px dashed var(--or)}.n1 .slot .no{font-weight:700;color:var(--mut)}.n1 .slot .acts{display:flex;gap:6px;justify-content:flex-end}
.n1 .fl{display:inline-flex;align-items:center;gap:2px;background:var(--soft);border-radius:6px;padding:1px 4px 1px 7px;margin:2px 4px 2px 0;max-width:100%}.n1 .fl button.nm{border:0;background:none;padding:2px 0;font-size:12px;overflow-wrap:anywhere;text-align:left;color:var(--ink)}
.n1 .l3pick{display:grid;grid-template-columns:46px 280px minmax(0,1fr);gap:8px;align-items:center;padding:4px 0;border-top:1px solid var(--line)}
.n1 .lg{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.n1 .lg .box{width:120px;height:56px;border:1px solid var(--line);border-radius:6px;display:grid;place-items:center;background:#fff;color:var(--mut);font-weight:700;overflow:hidden}.n1 .lg img{max-width:112px;max-height:50px}
.n1 table.ck{table-layout:fixed}.n1 table.ck th.m,.n1 table.ck td.m{width:52px;text-align:center}.n1 table.ck th.no,.n1 table.ck td.no{width:34px}.n1 table.ck td{vertical-align:top;padding:4px 5px}.n1 table.ck tr.sect td{background:var(--soft);font-weight:700;color:var(--hd);font-size:12px}
.n1 .st{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;font-weight:700;font-size:13px}.n1 .st.ok{background:rgba(46,157,111,.16);color:var(--gr)}.n1 .st.missing,.n1 .st.expired{background:rgba(192,57,43,.14);color:var(--rd)}.n1 .st.expiring,.n1 .st.stale{background:rgba(233,113,50,.2);color:#b8501a}
.n1 .why{font-size:11.5px;color:var(--rd)}.n1 .why.o{color:#b8501a}.n1 .why.g{color:var(--mut)}
.n1 .msg{border-radius:6px;padding:6px 10px;margin:6px 0}.n1 .msg.r{background:rgba(192,57,43,.1);color:var(--rd)}.n1 .msg.o{background:rgba(233,113,50,.12);color:#8f3f14}.n1 .msg.g{background:rgba(46,157,111,.14);color:#1f6e4d}.n1 .msg ul{margin:4px 0 0;padding-left:18px}
.n1 .cov{display:grid;grid-template-columns:46px repeat(3,minmax(0,200px));gap:6px;align-items:center;padding:3px 0}
.n1 .x-bar{margin:6px 0}
@media(max-width:860px){.n1 .l3row{grid-template-columns:minmax(0,1fr)}.n1 .form{grid-template-columns:repeat(2,minmax(0,1fr))}.n1 .slot{grid-template-columns:22px minmax(0,1fr)}.n1 .slot>:nth-child(n+3){grid-column:2}.n1 .slot .acts{justify-content:flex-start}.n1 .l3pick{grid-template-columns:36px minmax(0,1fr)}.n1 .l3pick>:nth-child(3){grid-column:2}}
@media(max-width:560px){.n1 .form{grid-template-columns:minmax(0,1fr)}.n1 .form .w2{grid-column:auto}.n1 table.ck th.m,.n1 table.ck td.m{width:32px;padding-left:1px;padding-right:1px}.n1 table.ck th.no,.n1 table.ck td.no{width:24px}.n1 .st{width:19px;height:19px;font-size:11px}.n1 .cov{grid-template-columns:34px repeat(3,minmax(0,1fr))}.n1 .cov .btn{padding:0 4px;justify-content:center}}
@media(min-width:861px){.n1 .cam{display:none}}`;

  let Q = null, styled = false, el = null, onBack = null;
  const N = { job: '', home: null, view: null, views: {}, pe: null, stamps: null, draft: {}, dlg: null, busy: '', q: Promise.resolve(), cp: {}, logos: {}, loadedAt: {}, err: '' };

  // ---------- helpers ----------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = id => document.getElementById(id);
  const toast = m => Q.toast(m);
  const chip = (t, c) => `<span class="chip ${c || ''}">${esc(t)}</span>`;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fd = s => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? +m[3] + ' ' + MON[+m[2] - 1] + ' ' + m[1] : String(s || ''); };
  const today = () => { try { return Q.today(); } catch (e) { return new Date().toISOString().slice(0, 10); } };
  const daysLeft = d => Math.round((Date.parse(d) - Date.parse(today())) / 864e5);
  /** Like QTS.api but patient: document generation and big uploads take longer than the usual 30 seconds. */
  function api(action, args) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 330000);
    return fetch((window.QTS_CONFIG || {}).API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token: Q.S().token, args: args || {} }), redirect: 'follow', signal: ctl.signal })
      .then(r => r.json()).catch(() => { throw new Error('Could not reach the server. Check the connection and try again.'); })
      .then(j => { clearTimeout(t); if (!j.ok) { const e = new Error(j.error || 'Something went wrong'); e.code = j.code; throw e; } return j; });
  }
  const fail = e => { N.busy = ''; toast(e && e.message ? e.message : 'Something went wrong'); draw(); };
  const b64Of = bytes => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(new Blob([bytes])); });
  const bytesOf = b64 => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  function download(bytes, name, mime) {
    const url = URL.createObjectURL(new Blob([bytes], { type: mime || 'application/octet-stream' })), a = document.createElement('a');
    a.href = url; a.download = name || 'file'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 4000);
  }
  let libP = null;
  function pdfLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    return libP || (libP = new Promise((res, rej) => { const s = document.createElement('script'); s.src = PDFLIB; s.onload = () => res(window.PDFLib); s.onerror = () => { libP = null; s.remove(); rej(new Error('The PDF tool could not be loaded. Check the internet connection.')); }; document.head.appendChild(s); }));
  }
  /** The thin black page border of the client look (Google's PDF conversion drops Word page borders, so it is drawn here). */
  function border(L, page) { const s = page.getSize(); page.drawRectangle({ x: 24, y: 24, width: s.width - 48, height: s.height - 48, borderColor: L.rgb(0, 0, 0), borderWidth: 1 }); }
  async function withBorder(bytes) { const L = await pdfLib(), d = await L.PDFDocument.load(bytes); d.getPages().forEach(p => border(L, p)); return d.save(); }
  async function getFile(args, asPdfBorder) {
    const f = (await api('c2NFile', args)).file; let bytes = bytesOf(f.b64);
    if (asPdfBorder) { try { bytes = await withBorder(bytes); } catch (e) { /* download it without the border */ } }
    download(bytes, f.name, f.mime);
  }
  /** Phone photos: turn them upright and shrink very large ones before sending (also turns HEIC / WebP into JPG where the phone can read them). */
  async function shrink(file, max, limit) {
    const img = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const g = c.getContext('2d'); if (!limit) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
    g.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(res => c.toBlob(res, limit ? 'image/png' : 'image/jpeg', 0.88));
    return { blob, w: c.width, h: c.height };
  }
  async function prepare(file) {
    let name = file.name, blob = file;
    const img = /^image\//.test(file.type) || /\.(jpe?g|png|heic|heif|webp)$/i.test(name);
    if (img && (!/\.(jpe?g|png)$/i.test(name) || file.size > 2.5 * 1048576)) {
      try { blob = (await shrink(file, 2480)).blob; name = name.replace(/\.[^.]+$/, '') + '.jpg'; }
      catch (e) { if (!/\.(jpe?g|png)$/i.test(name)) throw new Error(name + ': this picture type cannot be read here. Save it as JPG and upload again.'); }
    }
    if (blob.size > 10 * 1048576) throw new Error('Please keep ' + name + ' under 10 MB.');
    if (/\.pdf$/i.test(name)) {   // catch locked or damaged PDFs now, not at compile time
      let L = null; try { L = await pdfLib(); } catch (e) { }
      if (L) { try { await L.PDFDocument.load(await blob.arrayBuffer()); } catch (e) { throw new Error(name + ' is password-protected or damaged. Upload an unlocked copy.'); } }
    }
    return { name, data: await b64Of(blob) };
  }

  // ---------- data ----------
  function loadHome() { return api('c2NHome').then(r => { N.home = r; N.loadedAt[''] = Date.now(); draw(); }); }
  function setView(r) { N.views[r.job.id] = r; if (N.job === r.job.id) N.view = r; }
  function loadJob(id) { return api('c2NJob', { job_id: id }).then(r => { setView(r); N.loadedAt[id] = Date.now(); if (N.job === id) draw(); }); }
  function load() {
    const k = N.job;
    if ((k ? N.view : N.home) && Date.now() - (N.loadedAt[k] || 0) < 5000) return;
    N.err = ''; (k ? loadJob(k) : loadHome()).catch(e => { N.err = e.message; draw(); });
  }
  const editor = () => !!(N.job ? N.view && N.view.editor : N.home && N.home.me.editor);
  const profiles = () => (N.job ? N.view && N.view.profiles : N.home && N.home.profiles) || [];
  const templates = () => (N.job ? N.view && N.view.templates : N.home && N.home.templates) || {};
  const have = (p, key) => ((p.docs || {})[key] || []).length > 0;
  const commonCount = p => COMMON.filter(s => have(p, s)).length;
  const methodCount = (p, m) => PM.filter(s => have(p, s + '-' + m)).length;
  function expiry(p) {
    return DATED.map(s => { const d = (p.valid_until || {})[s]; if (!d) return ''; const n = daysLeft(d); return n < 0 ? chip(DOCS[s].replace(' certificate', '').replace(' examination', '') + ' expired ' + fd(d), 'r') : n <= 60 ? chip(DOCS[s].replace(' certificate', '').replace(' examination', '') + ' expires ' + fd(d), 'o') : ''; }).join('');
  }
  const completeness = (p, ms) => chip('Common ' + commonCount(p) + '/9', commonCount(p) === 9 ? 'g' : 'o') + ms.map(m => chip(m + ' ' + methodCount(p, m) + '/3', methodCount(p, m) === 3 ? 'g' : 'o')).join('');

  // ---------- Level III screen ----------
  function vList() {
    const h = N.home, rows = h.profiles.map(p => `<button class="l3row" data-n="open" data-i="${p.id}"><div><b>${esc(p.name)}</b><span class="mut">${esc(p.education)}</span></div><div class="chips">${p.methods.map(m => chip(m + ' ' + methodCount(p, m) + '/3', methodCount(p, m) === 3 ? 'g' : 'o')).join('')}</div><div>${chip('Common ' + commonCount(p) + '/9', commonCount(p) === 9 ? 'g' : 'o')}</div><div class="chips">${expiry(p)}</div></button>`).join('');
    return `<div class="head"><h2>NDE Level III profiles</h2><span class="sp"></span>${h.me.editor ? '<button class="btn pri" data-n="new">Add Level III</button>' : ''}</div>
    <div class="x-card">${rows || '<div class="mut">No Level III profile yet.' + (h.me.editor ? ' Add the first one.' : '') + '</div>'}</div>${h.me.editor ? vTemplates() : ''}`;
  }
  function tplLine(kind) {
    const t = templates()[kind];
    if (!t) return kind === 'cover' ? chip('Default cover sheet · upload QInsight’s template', 'o') : chip('Contract draft not uploaded yet', 'r');
    return `${chip('Version ' + t.version, 'g')} <b>${esc(t.name)}</b> <span class="mut">uploaded by ${esc(t.by)} on ${fd(t.at)}</span>`;
  }
  const tplBtn = (kind, label) => editor() ? `<label class="btn x-sm">${label}<input type="file" hidden accept=".docx" data-k="tpl" data-i="${kind}"></label>` : '';
  function vTemplates() {
    return `<div class="x-card"><h3>Templates</h3>${[['contract', 'Contract draft (joint letterhead)'], ['cover', 'Cover-sheet template']].map(([k, label]) => { const t = templates()[k];
      return `<div style="border-top:1px solid var(--line);padding:8px 0"><div class="x-row"><div class="sp" style="min-width:220px"><div class="lab">${label}</div>${tplLine(k)}</div>${t ? `<button class="btn x-sm" data-n="tplget" data-i="${k}">Download</button>` : ''}${tplBtn(k, N.busy === 'tpl-' + k ? 'Uploading…' : t ? 'Upload new version (.docx)' : 'Upload (.docx)')}</div>
      ${t ? `<div class="x-sm mut" style="margin-top:4px">Tags found: ${t.tags.length ? t.tags.map(g => '{{' + esc(g) + '}}').join(' ') : 'none'}</div>${t.unknown.length ? `<div class="msg o x-sm">${k === 'contract' ? 'These become extra boxes on the contract form: ' : 'Not known for a cover sheet (they will print empty): '}${t.unknown.map(g => '{{' + esc(g) + '}}').join(' ')}</div>` : ''}` : ''}</div>`; }).join('')}</div>`;
  }
  function slotRow(p, no, method, can) {
    const key = method ? no + '-' + method : no, list = (p.docs || {})[key] || [], until = (p.valid_until || {})[no] || '', busy = N.busy === 'up-' + key;
    return `<div class="slot" data-slot="${no}" data-m="${method || ''}"><span class="no">${no}</span><span>${esc(DOCS[no])}</span>
      <div>${list.map(f => `<span class="fl"><button class="nm" data-n="pfile" data-i="${esc(f.file_id)}" title="Download · uploaded ${fd(f.uploaded_on)} by ${esc(f.uploaded_by)}">${esc(f.name)}</button>${can ? `<button class="ib" data-n="pdel" data-i="${esc(f.file_id)}" data-nm="${esc(f.name)}" title="Remove">✕</button>` : ''}</span>`).join('') || chip('Missing', 'r')}</div>
      <div>${DATED.indexOf(no) >= 0 && !method ? `<label class="x-sm mut">Valid until<input type="date" data-k="valid" data-i="${no}" value="${esc(until)}" ${can ? '' : 'disabled'}></label>` : ''}</div>
      <div class="acts">${can ? (busy ? '<span class="mut">Uploading…</span>' : `<label class="btn x-sm cam">Camera<input type="file" hidden accept="image/*" capture="environment" data-k="up"></label><label class="btn x-sm">Upload files<input type="file" hidden multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,image/*" data-k="up"></label>`) : ''}</div></div>`;
  }
  function vProfile() {
    const d = N.pe, p = d.id ? profiles().find(x => x.id === d.id) : null, can = editor();
    const team = (N.home.team || []).map(m => `<option value="${esc(m.id)}"${m.id === d.member_id ? ' selected' : ''}>${esc(m.name)}</option>`).join('');
    return `<div class="head"><button class="btn x-sm" data-n="list">‹ All Level IIIs</button><h2>${p ? esc(p.name) : 'New Level III'}</h2><span class="sp"></span>${p ? `<span class="chips">${completeness(p, p.methods)}${expiry(p)}</span>` : ''}</div>
    <div class="x-card"><div class="form"><label>Name<input type="text" data-k="pe" data-i="name" value="${esc(d.name)}" ${can ? '' : 'disabled'}></label><label class="w2">Educational qualification<input type="text" data-k="pe" data-i="education" value="${esc(d.education)}" ${can ? '' : 'disabled'}></label>
      <label>Team member (optional)<select data-k="pe" data-i="member_id" ${can ? '' : 'disabled'}><option value="">Not in the team list</option>${team}</select></label>
      <div class="w4"><div class="lab">Holds Level III certificate in</div><div class="x-row">${METHODS.map(m => `<label class="tog ${d.methods.indexOf(m) >= 0 ? 'on' : ''}"><input type="checkbox" data-k="pem" value="${m}" ${d.methods.indexOf(m) >= 0 ? 'checked' : ''} ${can ? '' : 'disabled'}>${m}</label>`).join('')}</div></div></div>
      ${can ? `<div class="x-row" style="margin-top:10px"><button class="btn pri" data-n="psave" ${N.busy === 'psave' ? 'disabled' : ''}>${p ? 'Save changes' : 'Save and add documents'}</button><span class="sp"></span>${p ? '<button class="btn dng x-sm" data-n="premove">Remove profile</button>' : ''}</div>` : ''}</div>
    ${p ? `<div class="x-card"><h3>Common documents</h3>${can ? '<div class="x-sm mut">Scanned copies, used as they are. Drag files onto a row, or use the buttons.</div>' : ''}${COMMON.map(s => slotRow(p, s, '', can)).join('')}</div>
    ${p.methods.map(m => `<div class="x-card"><h3>${m} method documents</h3>${PM.map(s => slotRow(p, s, m, can)).join('')}</div>`).join('')}` : ''}`;
  }

  // ---------- File 1 panel ----------
  const val = k => k in N.draft ? N.draft[k] : N.view.file1[k];
  function secClient() {
    const f = N.view.file1, dis = N.view.can_edit ? '' : 'disabled', src = f.logo_file_id && N.logos[f.logo_file_id];
    const inp = (k, label, cls) => `<label class="${cls || ''}">${label}<input type="text" data-k="client" data-i="${k}" value="${esc(val(k))}" ${dis}></label>`;
    return `<div class="x-card"><h3>Client</h3><div class="form">${inp('client_name', 'Client name', 'w2')}${inp('client_city', 'City')}${inp('client_code', 'Client code')}${inp('client_address', 'Address', 'w2')}
      <div class="w2"><div class="lab">Logo (PNG or JPG)</div><div class="lg"><div class="box">${src ? `<img alt="Client logo" src="${src}">` : f.logo_file_id ? '…' : esc(f.client_code || 'No logo')}</div>${N.view.can_edit ? `<label class="btn x-sm">${N.busy === 'logo' ? 'Uploading…' : f.logo_file_id ? 'Replace' : 'Upload logo'}<input type="file" hidden accept="image/png,image/jpeg" data-k="logo"></label>${f.logo_file_id ? '<button class="btn x-sm dng" data-n="nologo">Remove</button>' : ''}` : ''}</div></div></div></div>`;
  }
  function secStamps() {
    const f = N.view.file1, sel = N.stamps || f.stamps, key = STAMPS.filter(s => sel.indexOf(s) >= 0).join(','), bad = key && !STAMP_MAP[key], dis = N.view.can_edit ? '' : 'disabled';
    const picks = f.methods.map(m => {
      const list = profiles().filter(p => p.methods.indexOf(m) >= 0), id = f.level3_by_method[m] || '', p = list.find(x => x.id === id);
      return `<div class="l3pick"><b>${m}</b><select data-k="l3" data-i="${m}" ${dis} aria-label="Level III for ${m}"><option value="">Pick the Level III…</option>${list.map(x => `<option value="${x.id}"${x.id === id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
        <div class="chips">${p ? completeness(p, [m]) + expiry(p) : list.length ? '' : chip('No profile holds ' + m + ' · add one under Level III', 'r')}</div></div>`;
    }).join('');
    return `<div class="x-card"><h3>Stamps and Level III</h3><div class="x-row">${STAMPS.map(s => `<label class="tog ${sel.indexOf(s) >= 0 ? 'on' : ''}"><input type="checkbox" data-k="stamp" value="${s}" ${sel.indexOf(s) >= 0 ? 'checked' : ''} ${dis}>${s}</label>`).join('')}
      <span class="mut">Methods required:</span> ${bad ? '' : f.methods.map(m => chip(m, 'b')).join(' ') || '<span class="mut">tick the stamps</span>'}</div>
      ${bad ? `<div class="msg r" role="alert">${esc(key.replace(/,/g, ' + '))} is not a valid combination (Table 1). Valid: ${Object.keys(STAMP_MAP).map(k => k.replace(/,/g, '+')).join(' · ')}. Nothing is saved until the combination is valid.</div>` : picks}</div>`;
  }
  function secContract() {
    const f = N.view.file1, c = f.contract, t = templates().contract, can = N.view.can_edit;
    const fields = f.contract_fields.map(x => { const v = 'c:' + x.key in N.draft ? N.draft['c:' + x.key] : x.value, a = `data-k="contract" data-i="${esc(x.key)}" ${can ? '' : 'disabled'}`;
      return `<label class="${x.type === 'area' ? 'w2' : ''}">${esc(x.label)}${x.type === 'area' ? `<textarea rows="2" ${a}>${esc(v)}</textarea>` : `<input type="${x.type === 'date' ? 'date' : 'text'}" value="${esc(v)}" ${a}>`}</label>`; }).join('');
    return `<div class="x-card"><h3>Contract (joint letterhead)</h3><div class="x-row" style="margin-bottom:8px"><div class="sp" style="min-width:220px">${tplLine('contract')}</div>${tplBtn('contract', N.busy === 'tpl-contract' ? 'Uploading…' : t ? 'New version' : 'Upload contract draft')}</div>
      <div class="form">${fields}</div><div class="x-row" style="margin-top:10px">${can ? `<button class="btn pri" data-n="cgen" ${!t || N.busy ? 'disabled' : ''}>${N.busy === 'cgen' ? 'Generating…' : c ? 'Generate again' : 'Generate contract'}</button>` : ''}
      ${c ? `<button class="btn x-sm" data-n="jfile" data-i="${c.file_id}">Download .docx</button><button class="btn x-sm" data-n="jfile" data-i="${c.pdf_id}" data-b="${c.border ? 1 : ''}">Download PDF</button>${c.stale ? chip('Details changed: generate again', 'o') : chip('Generated ' + fd(c.at) + ' by ' + c.by, 'g')}` : ''}</div></div>`;
  }
  function secCovers() {
    const f = N.view.file1, can = N.view.can_edit;
    const rows = f.methods.map(m => `<div class="cov"><b>${m}</b>${COVERS.map(([k, no]) => { const g = f.covers[k + '-' + m]; return g ? `<button class="btn x-sm" data-n="jfile" data-i="${g.pdf_id}" data-b="${g.border ? 1 : ''}" title="Download PDF">${no} ${k}${g.stale ? ' ' + chip('old', 'o') : ''}</button>` : `<span class="mut x-sm">${no} ${k}: not made</span>`; }).join('')}</div>`).join('');
    return `<div class="x-card"><h3>Cover sheets (client’s name and logo)</h3><div class="x-row" style="margin-bottom:8px"><div class="sp" style="min-width:220px">${tplLine('cover')}</div>${tplBtn('cover', N.busy === 'tpl-cover' ? 'Uploading…' : templates().cover ? 'New version' : 'Upload QInsight’s template')}</div>
      ${rows}${can ? `<button class="btn pri" style="margin-top:6px" data-n="covgen" ${!f.methods.length || N.busy ? 'disabled' : ''}>${/^cov/.test(N.busy) ? 'Generating ' + N.busy.slice(4) + '…' : 'Generate cover sheets for all methods'}</button>` : ''}</div>`;
  }
  function secCheck() {
    const s = N.view.status, ms = s.methods, mark = { ok: '✓', missing: '✗', expired: '✗', expiring: '!', stale: '!' };
    const body = s.rows.map(r => {
      const whys = {}; ms.forEach(m => { const c = r.per_method[m]; if (c.state !== 'ok') (whys[c.why + '|' + c.state] = whys[c.why + '|' + c.state] || []).push(m); });
      const reason = Object.keys(whys).map(k => { const [w, st] = k.split('|'); return `<div class="why ${st === 'expiring' || st === 'stale' ? 'o' : ''}">${whys[k].join(', ')}: ${esc(w)}</div>`; }).join('');
      return (SECT[r.no] ? `<tr class="sect"><td colspan="${ms.length + 2}">${SECT[r.no]}</td></tr>` : '') + `<tr data-row="${r.no}"><td class="no">${r.no}</td><td>${esc(r.title)}${reason}</td>${ms.map(m => { const c = r.per_method[m]; return `<td class="m" data-m="${m}" data-s="${c.state}"><span class="st ${c.state}" title="${esc(c.why)}">${mark[c.state]}</span></td>`; }).join('')}</tr>`;
    }).join('');
    return `<div class="x-card"><div class="x-row"><h3 class="sp">File 1 checklist</h3>${N.view.can_edit && ms.length ? `<button class="btn x-sm" data-n="ckgen" ${N.busy ? 'disabled' : ''}>${N.busy === 'ckgen' ? 'Making…' : 'Checklist page (PDF)'}</button>` : ''}</div>
      ${ms.length ? `<table class="ck"><thead><tr><th class="no">Sr</th><th>Document</th>${ms.map(m => `<th class="m">${m}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>` : '<div class="mut">Tick the client’s stamps to see what is needed.</div>'}</div>`;
  }
  function secCompile() {
    const s = N.view.status, f = N.view.file1, cp = N.cp[N.job] || {}, can = N.view.can_edit, running = cp.state === 'run';
    const list = (a, c, t) => a.length ? `<div class="msg ${c}"><b>${t}</b><ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
    let prog = '';
    if (running) prog = `<div class="msg o" role="status"><b id="n1-pt">${esc(cp.text)}</b> · <span id="n1-el">${secs(cp.t0)}</span> s<div class="x-bar"><i id="n1-bar" style="width:${cp.pct || 0}%"></i></div></div>`;
    else if (cp.state === 'done') prog = `<div class="msg g" role="status"><b>File 1 compiled in ${cp.secs} s</b> · ${cp.pages} pages from ${cp.files} files, saved in the work order folder. <button class="btn ok x-sm" data-n="dlfinal">Download</button></div>`;
    else if (cp.state === 'err') prog = `<div class="msg r" role="alert">${esc(cp.text)}${cp.bytes ? ' <button class="btn x-sm" data-n="dlfinal">Download the merged PDF</button>' : ''}</div>`;
    const c = f.compiled;
    return `<div class="x-card"><h3>Final File</h3>${list(s.errors, 'r', 'Expired')}${list(s.warnings, 'o', 'Expiring within 60 days')}${list(s.missing, 'r', 'Still missing (' + s.missing.length + ')')}
      ${c && cp.state !== 'done' ? `<div class="x-row" style="margin:6px 0"><span><b>${esc(c.name)}</b> <span class="mut">compiled ${fd(c.on)}</span></span>${c.stale ? chip('Something changed since: compile again', 'o') : chip('Up to date', 'g')}<button class="btn x-sm" data-n="jfile" data-i="${c.file_id}">Download</button></div>` : ''}
      ${prog}${can ? `<button class="btn pri" data-n="compile" ${!s.ready || running || N.busy ? 'disabled' : ''}>Compile File 1 (PDF)</button>` : ''}</div>`;
  }
  const SECS = { client: secClient, stamps: secStamps, contract: secContract, cover: secCovers, check: secCheck, compile: secCompile };
  function vPanel() {
    const j = N.view.job;
    return `<div class="head"><button class="btn x-sm" data-n="back">‹ Work orders</button><h2>ASME File 1 · NDE Level III Qualification</h2><span class="sp"></span>${chip('OA ' + j.oa_no, 'b')}<span class="mut">${esc(j.client)}</span></div>
    ${j.locked ? '<div class="msg o">This OA is cancelled or closed: File 1 is read only.</div>' : !N.view.can_edit ? '<div class="msg o">Read only: the manager or lead of this work order fills File 1.</div>' : ''}
    ${Object.keys(SECS).map(k => `<div id="n1-${k}">${SECS[k]()}</div>`).join('')}`;
  }

  // ---------- drawing ----------
  const typing = box => { const a = document.activeElement; return a && box.contains(a) && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !/^(checkbox|file)$/.test(a.type); };
  function draw() {
    if (!el || !el.isConnected) return;
    const ready = N.job ? N.view : N.home;
    if (!ready) { el.innerHTML = `<div class="cx n1"><div class="x-card mut">${N.err ? esc(N.err) + ' <button class="btn x-sm" data-n="retry">Try again</button>' : 'Loading…'}</div>${N.err && N.job ? '<button class="btn x-sm" data-n="back">‹ Work orders</button>' : ''}</div>`; return; }
    const root = el.firstElementChild, key = N.job ? 'job ' + N.job : N.pe ? 'p ' + N.pe.id : 'list';
    // refresh section by section so that a box being typed in is never replaced under the cursor
    if (N.job && root && root.dataset.key === key) Object.keys(SECS).forEach(k => { const b = $('n1-' + k); if (b && !typing(b)) b.innerHTML = SECS[k](); });
    else if (!(root && root.dataset.key === key && typing(el))) el.innerHTML = `<div class="cx n1" data-key="${esc(key)}">${N.job ? vPanel() : N.pe ? vProfile() : vList()}</div>`;
    let d = el.querySelector('.n1-dlg'); if (d) d.remove();
    if (N.dlg) el.firstElementChild.insertAdjacentHTML('beforeend', `<div class="ov c n1-dlg" data-n="dlgno"><div class="dlg" role="dialog" aria-modal="true" style="max-width:380px"><h3>${esc(N.dlg.title)}</h3><p>${esc(N.dlg.text)}</p><div class="x-row" style="justify-content:flex-end"><button class="btn" data-n="dlgcancel">Keep it</button><button class="btn pri" data-n="dlgok">${esc(N.dlg.ok)}</button></div></div></div>`);
    if (N.job) logo();
  }
  function logo() {
    const id = N.view && N.view.file1.logo_file_id, job = N.job; if (!id || id in N.logos) return;
    N.logos[id] = ''; api('c2NFile', { job_id: job, file_id: id }).then(r => { N.logos[id] = 'data:' + r.file.mime + ';base64,' + r.file.b64; draw(); }).catch(() => { delete N.logos[id]; });
  }

  // ---------- actions ----------
  /** Saves run one after the other, so a slow reply never overwrites a newer one. */
  function queue(fn) { N.q = N.q.then(fn).catch(fail); return N.q; }
  function jobCall(action, args) { const job = N.job; return api(action, Object.assign({ job_id: job }, args)).then(r => { setView(r); return r; }); }
  function saveClient(k, v) { queue(() => jobCall('c2NJobSave', { [k]: v }).then(r => { if (N.draft[k] === v) delete N.draft[k]; draw(); return r; })); }
  function contractValues() { const out = {}; N.view.file1.contract_fields.forEach(x => { out[x.key] = 'c:' + x.key in N.draft ? N.draft['c:' + x.key] : x.value; }); return out; }
  function setStamps(list) {
    N.stamps = list; const key = STAMPS.filter(s => list.indexOf(s) >= 0).join(',');
    if (key && !STAMP_MAP[key]) return draw();
    queue(() => jobCall('c2NJobSave', { stamps: list }).then(r => {
      N.stamps = null; const f = r.file1, sel = Object.assign({}, f.level3_by_method); let added = false;
      f.methods.forEach(m => { const c = r.profiles.filter(p => p.methods.indexOf(m) >= 0); if (!sel[m] && c.length === 1) { sel[m] = c[0].id; added = true; } });   // only one Level III holds it: picked for you
      return added ? jobCall('c2NJobSave', { level3_by_method: sel }) : r;
    }).then(() => draw()));
    draw();
  }
  function genCovers() {
    const job = N.job, ms = N.view.file1.methods.slice();
    N.busy = 'cov '; draw();
    queue(() => ms.reduce((p, m, i) => p.then(() => { N.busy = 'cov ' + m + ' (' + (i + 1) + ' of ' + ms.length + ')'; draw(); return api('c2NCoverGen', { job_id: job, method: m }).then(setView); }), Promise.resolve())
      .then(() => { N.busy = ''; toast('Cover sheets ready'); draw(); }));
  }
  function uploadTpl(kind, file) {
    N.busy = 'tpl-' + kind; draw();
    b64Of(file).then(data => api('c2NTplUp', { kind, name: file.name, data })).then(r => { N.busy = ''; if (N.home) N.home.templates = r.templates; toast('Template uploaded'); if (N.job) return loadJob(N.job); draw(); }).catch(fail);
  }
  function uploadDocs(slot, method, files) {
    const id = N.pe.id, key = method ? slot + '-' + method : slot, list = Array.from(files); if (!list.length) return;
    N.busy = 'up-' + key; draw();
    list.reduce((p, file, i) => p.then(() => prepare(file)).then(f => api('c2NL3Up', { profile_id: id, slot, method, files: [f] })).then(r => { putProfile(r.profile); if (list.length > 1) toast('Uploaded ' + (i + 1) + ' of ' + list.length); }), Promise.resolve())
      .then(() => { N.busy = ''; toast('Uploaded'); draw(); }).catch(fail);
  }
  function putProfile(p) { const a = N.home.profiles, i = a.findIndex(x => x.id === p.id); if (i >= 0) a[i] = p; else a.push(p); }
  function openProfile(id) { const p = profiles().find(x => x.id === id); N.pe = p ? { id: p.id, name: p.name, education: p.education, methods: p.methods.slice(), member_id: p.member_id } : { id: '', name: '', education: '', methods: [], member_id: '' }; draw(); window.scrollTo(0, 0); }

  // ---------- compile ----------
  const secs = t0 => Math.round((Date.now() - t0) / 1000);
  async function addImage(L, out, bytes, mime) {
    const s = await shrink(new Blob([bytes], { type: mime }), 2480), img = await out.embedJpg(await s.blob.arrayBuffer());   // redraw: turns phone photos upright
    const land = img.width > img.height, W = land ? 841.89 : 595.28, H = land ? 595.28 : 841.89, k = Math.min((W - 72) / img.width, (H - 72) / img.height), page = out.addPage([W, H]);
    page.drawImage(img, { x: (W - img.width * k) / 2, y: (H - img.height * k) / 2, width: img.width * k, height: img.height * k });
  }
  async function compile() {
    const job = N.job, cp = N.cp[job] = { state: 'run', text: 'Checking what goes in', pct: 2, t0: Date.now() };
    const show = (text, pct) => { cp.text = text; cp.pct = pct; if (N.job === job && $('n1-pt')) { $('n1-pt').textContent = text; $('n1-bar').style.width = pct + '%'; $('n1-el').textContent = secs(cp.t0); } };
    draw();
    const tick = setInterval(() => { const e = $('n1-el'); if (e && N.job === job) e.textContent = secs(cp.t0); }, 1000);
    try {
      await N.q;
      const [list, L] = await Promise.all([api('c2NCompileList', { job_id: job }), pdfLib()]);
      const out = await L.PDFDocument.create(), items = list.items, got = [];
      // download three at a time, add strictly in order
      const fetchOne = i => got[i] || (got[i] = api('c2NFile', { job_id: job, file_id: items[i].file_id }).then(r => r.file));
      for (let i = 0; i < items.length; i++) {
        for (let k = i; k < Math.min(items.length, i + 3); k++) fetchOne(k).catch(() => { });
        show('Merging ' + (i + 1) + ' of ' + items.length, 5 + Math.round(85 * i / items.length));
        const it = items[i], f = await fetchOne(i), bytes = bytesOf(f.b64); got[i] = null;
        try {
          if (/pdf/.test(it.mime)) {
            const src = await L.PDFDocument.load(bytes);
            (await out.copyPages(src, src.getPageIndices())).forEach(p => { out.addPage(p); if (it.border) border(L, p); });
          } else await addImage(L, out, bytes, it.mime);
        } catch (e) { throw new Error(it.label + ': "' + it.name + '" could not be added (password-protected or damaged). Upload a fresh copy and compile again.'); }
      }
      show('Saving the File', 92);
      cp.pages = out.getPageCount(); cp.files = items.length; cp.name = list.file_name; cp.bytes = await out.save();
      if (cp.bytes.length > 30 * 1048576) throw new Error('The merged File is ' + Math.round(cp.bytes.length / 1048576) + ' MB; the server accepts 30 MB. Replace the largest scans with smaller ones, or download it below and put it in the folder by hand.');
      show('Uploading ' + (cp.bytes.length / 1048576).toFixed(1) + ' MB', 95);
      setView(await api('c2NCompiledUp', { job_id: job, sig: list.sig, data: await b64Of(cp.bytes) }));
      cp.state = 'done'; cp.secs = secs(cp.t0);
    } catch (e) { cp.state = 'err'; cp.text = e.message || 'Compiling failed'; }
    clearInterval(tick); draw();
  }

  // ---------- events ----------
  function onClick(e) {
    const b = e.target.closest('[data-n]'); if (!b) return; const a = b.dataset.n, i = b.dataset.i;
    if (a === 'dlgno') { if (e.target !== b) return; N.dlg = null; return draw(); }
    switch (a) {
      case 'back': N.job = ''; N.view = null; if (onBack) onBack(); return;
      case 'retry': N.err = ''; N.loadedAt = {}; draw(); return load();
      case 'list': N.pe = null; return draw();
      case 'new': return openProfile('');
      case 'open': return openProfile(i);
      case 'psave': {
        const d = N.pe; if (!d.name.trim() || !d.education.trim() || !d.methods.length) return toast('Fill the name, the qualification and tick at least one method.');
        N.busy = 'psave'; draw();
        return api('c2NL3Save', d).then(r => { N.busy = ''; N.home.profiles = r.profiles; toast('Profile saved'); openProfile(r.id); }).catch(fail);
      }
      case 'premove': N.dlg = { title: 'Remove this profile?', text: N.pe.name + ' will no longer be offered for new work. The files stay in Drive.', ok: 'Remove', run: () => api('c2NL3Del', { id: N.pe.id }).then(r => { N.home.profiles = r.profiles; N.pe = null; toast('Profile removed'); draw(); }) }; return draw();
      case 'pdel': { const id = N.pe.id; N.dlg = { title: 'Remove this file?', text: b.dataset.nm, ok: 'Remove', run: () => api('c2NL3FileDel', { profile_id: id, file_id: i }).then(r => { putProfile(r.profile); toast('File removed'); draw(); }) }; return draw(); }
      case 'dlgcancel': N.dlg = null; return draw();
      case 'dlgok': { const d = N.dlg; N.dlg = null; draw(); return d.run().catch(fail); }
      case 'pfile': toast('Downloading…'); return getFile({ profile_id: N.pe.id, file_id: i }).catch(fail);
      case 'jfile': toast('Downloading…'); return getFile({ job_id: N.job, file_id: i }, !!b.dataset.b).catch(fail);
      case 'tplget': return getFile({ template: i }).catch(fail);
      case 'nologo': return queue(() => jobCall('c2NLogoUp', { remove: true }).then(() => draw()));
      case 'cgen': {
        const fields = contractValues(); N.busy = 'cgen'; draw();
        return queue(() => jobCall('c2NContractSave', { fields }).then(() => jobCall('c2NContractGen')).then(() => { N.busy = ''; N.draft = {}; toast('Contract generated'); draw(); }));
      }
      case 'covgen': return genCovers();
      case 'ckgen': N.busy = 'ckgen'; draw(); return queue(() => jobCall('c2NChecklistGen').then(r => { N.busy = ''; draw(); return getFile({ job_id: N.job, file_id: r.file1.checklist.pdf_id }, true); }));
      case 'compile': return compile();
      case 'dlfinal': { const cp = N.cp[N.job]; return download(cp.bytes, cp.name, 'application/pdf'); }
    }
  }
  function onInput(e) {
    const t = e.target, k = t.dataset.k, i = t.dataset.i;
    if (k === 'pe') N.pe[i] = t.value;
    else if (k === 'client') N.draft[i] = t.value;
    else if (k === 'contract') N.draft['c:' + i] = t.value;
  }
  function onChange(e) {
    const t = e.target, k = t.dataset.k, i = t.dataset.i; if (!k) return;
    if (k === 'pe') N.pe[i] = t.value;
    else if (k === 'pem') { N.pe.methods = METHODS.filter(m => m === t.value ? t.checked : N.pe.methods.indexOf(m) >= 0); t.parentNode.classList.toggle('on', t.checked); }
    else if (k === 'client') { N.draft[i] = t.value; saveClient(i, t.value); }
    else if (k === 'contract') { N.draft['c:' + i] = t.value; const fields = contractValues(); queue(() => jobCall('c2NContractSave', { fields }).then(() => draw())); }
    else if (k === 'stamp') { const sel = N.stamps || N.view.file1.stamps; setStamps(STAMPS.filter(s => s === t.value ? t.checked : sel.indexOf(s) >= 0)); }
    else if (k === 'l3') { const sel = Object.assign({}, N.view.file1.level3_by_method); sel[i] = t.value; t.blur(); queue(() => jobCall('c2NJobSave', { level3_by_method: sel }).then(() => draw())); }
    else if (k === 'logo') {
      const file = t.files[0]; if (!file) return; N.busy = 'logo'; draw();
      queue(() => shrink(file, 800, true).then(async s => { const data = await b64Of(s.blob); await jobCall('c2NLogoUp', { name: 'logo.png', data, w: s.w, h: s.h }); N.busy = ''; draw(); }));
    }
    else if (k === 'tpl') { if (t.files[0]) uploadTpl(i, t.files[0]); }
    else if (k === 'up') { const row = t.closest('.slot'); uploadDocs(row.dataset.slot, row.dataset.m, t.files); }
    else if (k === 'valid') { const id = N.pe.id, v = t.value; api('c2NL3Up', { profile_id: id, slot: i, files: [], valid_until: v }).then(r => { putProfile(r.profile); toast('Date saved'); t.blur(); draw(); }).catch(fail); }
  }
  const slotOf = e => N.pe && !N.job && editor() && e.target.closest && e.target.closest('.slot');
  function onDrag(e) { const s = slotOf(e); if (!s) return; e.preventDefault(); if (e.type === 'dragleave') { if (!s.contains(e.relatedTarget)) s.classList.remove('drag'); return; } s.classList.add('drag'); if (e.type === 'drop') { s.classList.remove('drag'); uploadDocs(s.dataset.slot, s.dataset.m, e.dataTransfer.files); } }

  window.ASME1 = {
    /** Draws into box. opts: { job: work order id ('' = the Level III screen), onBack } */
    mount(box, opts) {
      Q = window.QTS; if (!box || !Q) return;
      if (!styled) { const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); styled = true; }
      const job = opts.job || '';
      if (job !== N.job) { N.job = job; N.view = N.views[job] || null; N.draft = {}; N.stamps = null; N.dlg = null; N.busy = ''; N.err = ''; }
      if (el !== box) { el = box; el.addEventListener('click', onClick); el.addEventListener('input', onInput); el.addEventListener('change', onChange); ['dragover', 'dragleave', 'drop'].forEach(n => el.addEventListener(n, onDrag)); }
      onBack = opts.onBack || null;
      draw(); load();
    },
    /** The sub-tab was chosen again: go back to the list of profiles. */
    home() { N.pe = null; }
  };
})();
