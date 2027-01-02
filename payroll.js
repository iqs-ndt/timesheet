/* Punch check and payroll (QA-5): reading the eSSL report, the rules and the two Excel files. Loaded by admin.html when the tab opens.
 * Runs in the browser only: the punch file is never sent or stored. */
var PunchTool = (function () {
/* ===== Engine: pure functions, no DOM ===== */
const DEFAULTS = {
  lateFrom: 9*60+6,      // 09:06  first minute that is a late mark
  lateTo: 10*60,         // 10:00  last minute that is a late mark (inclusive)
  quarterTo: 11*60,      // 11:00  last minute of the 0.25-day band (inclusive)
  halfAfter: 11*60,      // after 11:00 => half day
  lateAfterHalf: 13*60+30, // after 13:30 => extra late mark
  loneFrom: 13*60,       // lone punch (no out-time) at/after 13:00 => probably an out-punch
  blockSize: 3, blockLeave: 0.5,
  lateBlockSize: 3, lateBlockLeave: 0.5, // rule vii: every 3 late marks = 0.5 day
  quarterValue: 0.25, halfValue: 0.5,
  countLoneInRuleV: true,
  excluded: []
};
const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const DOW = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function normName(s){ return String(s==null?'':s).toLowerCase().replace(/[.,]/g,' ').replace(/\s+/g,' ').trim(); }
function cellStr(v){ return v==null ? '' : String(v).trim(); }
function fmtMin(m){ return m==null ? '' : String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); }
function parseTime(v){
  if (v==null || v==='') return null;
  if (typeof v==='number'){ if (v>=0 && v<1){ return Math.round(v*1440)%1440; } return null; }
  const m = /(\d{1,2}):(\d{2})/.exec(String(v));
  if (!m) return null;
  const h=+m[1], mi=+m[2];
  return (h<24 && mi<60) ? h*60+mi : null;
}

/* ---- Punch report (Work Duration Report) ---- */
function parseWDR(grid){
  const out = {employees:[], dayCols:{}, year:null, month:null, errors:[]};
  let hdrRow=-1;
  for (let r=0;r<Math.min(grid.length,30);r++){
    if (cellStr(grid[r][0]).toLowerCase()==='days'){ hdrRow=r; break; }
  }
  if (hdrRow<0){ out.errors.push('Could not find the "Days" header row in the punch report.'); return out; }
  grid[hdrRow].forEach((v,c)=>{
    if (c===0) return;
    const m=/^\s*(\d{1,2})\s*[A-Za-z]{0,2}\s*$/.exec(cellStr(v));
    if (m) out.dayCols[+m[1]]=c;
  });
  if (!Object.keys(out.dayCols).length) out.errors.push('No day columns found in the punch report header.');
  for (let r=0;r<Math.min(grid.length,10);r++){
    for (const v of grid[r]){
      const m=/([A-Za-z]{3})[a-z]*\s+\d{1,2}\s+(\d{4})\s+to\s+/i.exec(cellStr(v));
      if (m){ const mi=MONTHS.indexOf(m[1].toLowerCase()); if (mi>=0){ out.month=mi; out.year=+m[2]; } }
    }
    if (out.year) break;
  }
  const empRows=[];
  for (let r=hdrRow+1;r<grid.length;r++) if (cellStr(grid[r][0]).toLowerCase()==='employee:') empRows.push(r);
  empRows.forEach((r,i)=>{
    const end = i+1<empRows.length ? empRows[i+1] : grid.length;
    let name=null, id=null;
    for (let c=1;c<7;c++){
      const m=/^\s*(\d+)\s*:\s*(.+?)\s*$/.exec(cellStr(grid[r][c]));
      if (m){ id=m[1]; name=m[2]; break; }
    }
    if (!name){ out.errors.push('Employee name not found in row '+(r+1)); return; }
    const rows={};
    for (let k=r+1;k<end;k++){
      const lab=cellStr(grid[k][0]).toLowerCase();
      if (lab && !(lab in rows) && ['status','intime','outtime','duration','late by','early by','ot','shift'].includes(lab)) rows[lab]=k;
    }
    if (rows.status==null || rows.intime==null){ out.errors.push('Status/InTime rows missing for '+name); return; }
    const days={};
    for (const [d,c] of Object.entries(out.dayCols)){
      days[d]={ status:cellStr(grid[rows.status][c]),
                inT:parseTime(grid[rows.intime][c]),
                outT: rows.outtime!=null ? parseTime(grid[rows.outtime][c]) : null };
    }
    out.employees.push({name, id, norm:normName(name), headerRow:r, rows, firstRow:rows.status,
                        lastRow: rows.shift!=null ? rows.shift : Math.max(...Object.values(rows)), days});
  });
  return out;
}

/* ---- Timesheet ---- */
function serialToYMD(n){
  const d=new Date(Date.UTC(1899,11,30)+Math.floor(n)*864e5);
  return {y:d.getUTCFullYear(), m:d.getUTCMonth(), d:d.getUTCDate()};
}
function parseDateCell(v){
  if (v==null||v==='') return null;
  if (typeof v==='number') return v>20000 && v<80000 ? serialToYMD(v) : null;
  if (v instanceof Date) return {y:v.getFullYear(), m:v.getMonth(), d:v.getDate()};
  const s=String(v).trim();
  let m=/^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s); if (m) return {y:+m[1],m:+m[2]-1,d:+m[3]};
  m=/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/.exec(s); if (m) return {y:+m[3],m:+m[2]-1,d:+m[1]}; // day-first
  const t=Date.parse(s); if (!isNaN(t)){ const d=new Date(t); return {y:d.getFullYear(),m:d.getMonth(),d:d.getDate()}; }
  return null;
}
function parseTimesheet(rows){
  const out={records:[], errors:[], skipped:0};
  let h=-1, col={};
  for (let r=0;r<Math.min(rows.length,20);r++){
    const labs=rows[r].map(v=>cellStr(v).toLowerCase());
    if (labs.includes('date') && labs.includes('name') && labs.includes('day type')){
      h=r; labs.forEach((l,c)=>{ if (l && !(l in col)) col[l]=c; }); break;
    }
  }
  if (h<0){ out.errors.push('Could not find the Date / Name / Day type headers in the timesheet.'); return out; }
  for (let r=h+1;r<rows.length;r++){
    const row=rows[r];
    const name=cellStr(row[col['name']]); const dt=parseDateCell(row[col['date']]);
    if (!name || !dt){ if (row.some(v=>cellStr(v)!=='')) out.skipped++; continue; }
    out.records.push({ name, norm:normName(name), date:dt, dayType:cellStr(row[col['day type']]),
      memberId: col['member id']!=null ? cellStr(row[col['member id']]) : '',
      halfLeave: col['half-day leave']!=null ? cellStr(row[col['half-day leave']]) : '',
      excelRow:r+1 });
  }
  return out;
}

/* ---- Name matching ---- */
function lev(a,b){
  const m=a.length,n=b.length; if(!m) return n; if(!n) return m;
  let p=Array.from({length:n+1},(_,i)=>i);
  for (let i=1;i<=m;i++){ const c=[i]; for (let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; }
  return p[n];
}
function nameScore(a,b){
  if (a===b) return 1;
  const ta=a.split(' '), tb=b.split(' ');
  const [s,l]= ta.length<=tb.length ? [ta,tb]:[tb,ta];
  let sub = s.length<l.length && s.every(t=>l.includes(t)) ? 0.9 : 0;
  const r = 1 - lev(a,b)/Math.max(a.length,b.length);
  return Math.max(sub, r);
}
function matchNames(tsNames, wdrEmps, excludedNorm){
  // tsNames: unique {name,norm}; returns {auto:Map norm->wdrNorm, pending:[{name,norm,suggest,score}], wdrFree:[emp]}
  const wdrByNorm=new Map(wdrEmps.map(e=>[e.norm,e]));
  const auto=new Map(), pending=[];
  const usedW=new Set();
  for (const t of tsNames){
    if (excludedNorm.has(t.norm)) continue;
    if (wdrByNorm.has(t.norm)){ auto.set(t.norm,t.norm); usedW.add(t.norm); }
  }
  const free=wdrEmps.filter(e=>!usedW.has(e.norm) && !excludedNorm.has(e.norm));
  for (const t of tsNames){
    if (excludedNorm.has(t.norm) || auto.has(t.norm)) continue;
    let best=null, bs=0;
    for (const e of free){ const s=nameScore(t.norm,e.norm); if (s>bs){bs=s;best=e;} }
    pending.push({name:t.name, norm:t.norm, suggest: bs>=0.75 ? best.norm : '', score:bs});
  }
  return {auto, pending, free};
}

/* ---- Rules ---- */
function classify(day, cfg){
  // day: {status,inT,outT} or null
  if (!day) return {cat:'nodata', note:'Day not present in punch report'};
  const st=(day.status||'').toUpperCase();
  const wo = st==='WO' || st==='H';
  if (day.inT==null){
    if (wo) return {cat:'review_wo', note: st==='H'?'Timesheet says Office, punch report shows Holiday':'Timesheet says Office, punch report shows Weekly Off (no punch)'};
    return {cat:'missing', note:'No in-time punch'};
  }
  if (wo && day.outT==null) return {cat:'review_wo', note:'Weekly off with a single punch at '+fmtMin(day.inT)+'; timesheet says Office'};
  if (day.outT==null && day.inT>=cfg.loneFrom)
    return {cat:'lone', note:'Single punch at '+fmtMin(day.inT)+' with no out-time; likely an out-punch (in-time missing)'};
  const t=day.inT; let cat='ontime', late=0, q=0, half=0, note='';
  if (t<cfg.lateFrom) cat='ontime';
  else if (t<=cfg.lateTo){ cat='late'; late=1; }
  else if (t<=cfg.quarterTo){ cat='quarter'; q=1; }
  else { cat='half'; half=1; }
  if (t>cfg.lateAfterHalf){ late=1; note='In-time after '+fmtMin(cfg.lateAfterHalf)+' also counts as a late mark'; }
  if (day.outT==null) note += (note?'; ':'')+'No out-time punch';
  return {cat, late, q, half, note};
}

function analyze(wdr, ts, mapping, cfg, overrides){
  // mapping: Map tsNorm -> wdrNorm ('' = skip). Returns {summary[], days[], notes}
  const excl=new Set(cfg.excluded.map(normName));
  const wdrByNorm=new Map(wdr.employees.map(e=>[e.norm,e]));
  const byTs=new Map(); let outOfMonth=0, officeRows=0, dupes=0;
  for (const r of ts.records){
    if (excl.has(r.norm)) continue;
    if ((wdr.year!=null && r.date.y!==wdr.year) || (wdr.month!=null && r.date.m!==wdr.month)){ outOfMonth++; continue; }
    if (!byTs.has(r.norm)) byTs.set(r.norm,{name:r.name,recs:new Map()});
    const e=byTs.get(r.norm), k=r.date.d;
    if (e.recs.has(k)){ dupes++; const o=e.recs.get(k); if (r.dayType.toLowerCase()==='office') e.recs.set(k,r); else if (o.dayType.toLowerCase()!=='office') e.recs.set(k,r); }
    else e.recs.set(k,r);
  }
  const days=[], summary=[], skippedTs=[], usedW=new Set();
  const order=[...byTs.entries()].sort((a,b)=>a[1].name.localeCompare(b[1].name));
  for (const [norm,e] of order){
    const wn=mapping.get(norm);
    const w = wn ? wdrByNorm.get(wn) : null;
    if (!w){ skippedTs.push(e.name); continue; }
    usedW.add(w.norm);
    summary.push(summarise(e.name, w, e.recs, cfg, days, wdr, overrides));
  }
  for (const w of wdr.employees){
    if (usedW.has(w.norm) || excl.has(w.norm)) continue;
    summary.push({employee:w.name, punchName:w.name, officeDays:0, withIn:0, late:0, lateAfterHalf:0, quarterN:0, quarterLeave:0,
      halfN:0, halfLeave:0, missing:0, lone:0, ruleV:0, leftover:0, lateLeave:0, lateLeftover:0, edits:0, total:0, reviewWO:0, nodata:0, review:0, noTimesheet:true});
  }
  summary.sort((a,b)=>a.employee.localeCompare(b.employee));
  return {summary, days, skippedTs, outOfMonth, dupes};
}

function summarise(tsName, w, recs, cfg, daysOut, wdr, overrides){
  const s={employee:tsName, punchName:w.name, officeDays:0, withIn:0, late:0, lateAfterHalf:0, quarterN:0, quarterLeave:0,
    halfN:0, halfLeave:0, missing:0, lone:0, ruleV:0, leftover:0, lateLeave:0, lateLeftover:0, edits:0, total:0, reviewWO:0, nodata:0, review:0, noTimesheet:false};
  const keys=[...recs.keys()].sort((a,b)=>a-b);
  for (const d of keys){
    const rec=recs.get(d);
    if (rec.dayType.toLowerCase()!=='office') continue;
    s.officeDays++;
    let day=w.days[d]||null, ed=null;
    const okey=normName(tsName)+'|'+d;
    if (day && overrides){
      const o=overrides.get(okey);
      if (o){ const nd={...day,inT:o.inT,outT:o.outT};
        if (nd.inT!==day.inT || nd.outT!==day.outT){ ed={origIn:day.inT,origOut:day.outT,reason:o.reason||''}; day=nd; } }
    }
    const c=classify(day,cfg);
    const dt=new Date(Date.UTC(wdr.year||rec.date.y, wdr.month!=null?wdr.month:rec.date.m, d));
    const row={employee:tsName, day:d, dateObj:dt, dow:DOW[dt.getUTCDay()], status:day?day.status:'', inT:day?day.inT:null, outT:day?day.outT:null,
      cat:c.cat, late:c.late||0, q:c.q||0, half:c.half||0, note:c.note||'', halfLeaveTs:rec.halfLeave, wdrRow:w, review:false,
      key:okey, editable:!!w.days[d], edited:!!ed, origIn:ed?ed.origIn:(day?day.inT:null), origOut:ed?ed.origOut:(day?day.outT:null), reason:ed?ed.reason:'',
      inEdited:!!ed&&ed.origIn!==day.inT, outEdited:!!ed&&ed.origOut!==day.outT};
    if (ed) s.edits++;
    if (day && day.inT!=null && c.cat!=='review_wo' && c.cat!=='lone') s.withIn++;
    if (row.late){ s.late++; if (day.inT>cfg.lateAfterHalf) s.lateAfterHalf++; }
    if (row.q) s.quarterN++;
    if (row.half) s.halfN++;
    if (c.cat==='missing') s.missing++;
    if (c.cat==='lone'){ s.lone++; row.review=true; }
    if (c.cat==='review_wo'){ s.reviewWO++; row.review=true; }
    if (c.cat==='nodata'){ s.nodata++; row.review=true; }
    daysOut.push(row);
  }
  s.quarterLeave=s.quarterN*cfg.quarterValue;
  s.halfLeave=s.halfN*cfg.halfValue;
  const basis=s.missing+(cfg.countLoneInRuleV?s.lone:0);
  const blocks=Math.floor(basis/cfg.blockSize);
  s.ruleV=blocks*cfg.blockLeave;
  s.leftover=basis-blocks*cfg.blockSize;
  const lb=Math.floor(s.late/cfg.lateBlockSize);
  s.lateLeave=lb*cfg.lateBlockLeave; s.lateLeftover=s.late-lb*cfg.lateBlockSize;
  s.total=s.quarterLeave+s.halfLeave+s.ruleV+s.lateLeave;
  s.review=s.lone+s.reviewWO+s.nodata;
  return s;
}

/* CommonJS export so the engine can be required from Node or a server. Ignored in the browser build. */
if (typeof module!=='undefined' && module.exports){
  module.exports={DEFAULTS,MONTHS,DOW,normName,cellStr,fmtMin,parseTime,parseWDR,parseDateCell,serialToYMD,parseTimesheet,lev,nameScore,matchNames,classify,analyze,summarise};
}

/* ===== Minimal XLSX writer (styles, merges, widths, freeze, filter) ===== */
const XW = (()=>{
  const enc=new TextEncoder();
  const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
  function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
  function zip(files){ // files: [{name, data:Uint8Array}] stored, no compression
    const parts=[], cd=[]; let off=0;
    const u16=v=>[v&255,(v>>8)&255], u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255];
    for (const f of files){
      const nm=enc.encode(f.name), crc=crc32(f.data), sz=f.data.length;
      const lh=new Uint8Array([0x50,0x4b,3,4, ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nm.length), ...u16(0)]);
      parts.push(lh,nm,f.data);
      cd.push(new Uint8Array([0x50,0x4b,1,2, ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nm.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nm);
      off+=lh.length+nm.length+sz;
    }
    let cdSize=0; cd.forEach(x=>cdSize+=x.length);
    const end=new Uint8Array([0x50,0x4b,5,6, ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(off), ...u16(0)]);
    return new Blob([...parts,...cd,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  const esc=s=>String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  function colName(c){let s='';c++;while(c>0){const m=(c-1)%26;s=String.fromCharCode(65+m)+s;c=Math.floor((c-1)/26);}return s;}
  const argb=h=>'FF'+h.replace('#','').toUpperCase();

  class Book{
    constructor(){ this.sheets=[]; this.fonts=[]; this.fills=[]; this.xfs=[]; this.fmts=[]; this.fontKey=new Map(); this.fillKey=new Map(); this.xfKey=new Map(); this.fmtKey=new Map();
      this._font({}); this._fill(null); this._fill('gray125'); this.style({}); }
    _font(o){ const k=JSON.stringify([o.b,o.i,o.color,o.size]); if(!this.fontKey.has(k)){this.fontKey.set(k,this.fonts.length);
      this.fonts.push(`<font>${o.b?'<b/>':''}${o.i?'<i/>':''}<sz val="${o.size||11}"/><color ${o.color?'rgb="'+argb(o.color)+'"':'theme="1"'}/><name val="Calibri"/><family val="2"/></font>`);} return this.fontKey.get(k); }
    _fill(c){ const k=String(c); if(!this.fillKey.has(k)){this.fillKey.set(k,this.fills.length);
      this.fills.push(c==null?'<fill><patternFill patternType="none"/></fill>': c==='gray125'?'<fill><patternFill patternType="gray125"/></fill>':`<fill><patternFill patternType="solid"><fgColor rgb="${argb(c)}"/><bgColor indexed="64"/></patternFill></fill>`);} return this.fillKey.get(k); }
    _fmt(f){ if(!f) return 0; if(!this.fmtKey.has(f)){this.fmtKey.set(f,164+this.fmts.length);this.fmts.push(f);} return this.fmtKey.get(f); }
    style(o){ const k=JSON.stringify(o); if(this.xfKey.has(k)) return this.xfKey.get(k);
      const f=this._font(o), fl=this._fill(o.fill||null), nf=this._fmt(o.fmt);
      const al=(o.wrap||o.h||o.v)?`<alignment${o.h?` horizontal="${o.h}"`:''} vertical="${o.v||'top'}"${o.wrap?' wrapText="1"':''}/>`:'';
      const x=`<xf numFmtId="${nf}" fontId="${f}" fillId="${fl}" borderId="${o.border?1:0}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"${al?' applyAlignment="1">'+al+'</xf>':'/>'}`;
      this.xfKey.set(k,this.xfs.length); this.xfs.push(x); return this.xfs.length-1; }
    sheet(name,opt={}){ const s={name:name.slice(0,31),cells:new Map(),opt,rowH:{}}; s.set=(r,c,v,st)=>{ s.cells.set(r*16384+c,{r,c,v,s:st?this.style(st):0}); }; this.sheets.push(s); return s; }
    build(){
      const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
      const files=[]; const add=(n,t)=>files.push({name:n,data:enc.encode(t)});
      add('[Content_Types].xml',X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+this.sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')+'</Types>');
      add('_rels/.rels',X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
      add('xl/workbook.xml',X+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+this.sheets.map((s,i)=>`<sheet name="${esc(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')+'</sheets></workbook>');
      add('xl/_rels/workbook.xml.rels',X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+this.sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')+`<Relationship Id="rId${this.sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
      add('xl/styles.xml',X+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+(this.fmts.length?`<numFmts count="${this.fmts.length}">${this.fmts.map((f,i)=>`<numFmt numFmtId="${164+i}" formatCode="${esc(f)}"/>`).join('')}</numFmts>`:'')+`<fonts count="${this.fonts.length}">${this.fonts.join('')}</fonts><fills count="${this.fills.length}">${this.fills.join('')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFBFBFBF"/></left><right style="thin"><color rgb="FFBFBFBF"/></right><top style="thin"><color rgb="FFBFBFBF"/></top><bottom style="thin"><color rgb="FFBFBFBF"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${this.xfs.length}">${this.xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
      this.sheets.forEach((s,i)=>{
        const rows=new Map(); let maxR=0,maxC=0;
        for (const c of s.cells.values()){ if(!rows.has(c.r)) rows.set(c.r,[]); rows.get(c.r).push(c); maxR=Math.max(maxR,c.r); maxC=Math.max(maxC,c.c); }
        let x=X+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">';
        if (s.opt.tab) x+=`<sheetPr><tabColor rgb="${argb(s.opt.tab)}"/></sheetPr>`;
        x+=`<dimension ref="A1:${colName(maxC)}${maxR+1}"/>`;
        const fz=s.opt.freeze;
        x+='<sheetViews><sheetView workbookViewId="0"'+(i===0?' tabSelected="1"':'')+(s.opt.zoom?` zoomScale="${s.opt.zoom}"`:'')+'>'+(fz?`<pane${fz.c?` xSplit="${fz.c}"`:''}${fz.r?` ySplit="${fz.r}"`:''} topLeftCell="${colName(fz.c)}${fz.r+1}" activePane="${fz.r&&fz.c?'bottomRight':fz.r?'bottomLeft':'topRight'}" state="frozen"/>`:'')+'</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>';
        if (s.opt.widths) x+='<cols>'+s.opt.widths.map((w,j)=>`<col min="${j+1}" max="${j+1}" width="${w}" customWidth="1"/>`).join('')+'</cols>';
        x+='<sheetData>';
        [...rows.keys()].sort((a,b)=>a-b).forEach(r=>{
          const h=s.rowH[r]; x+=`<row r="${r+1}"${h?` ht="${h}" customHeight="1"`:''}>`;
          rows.get(r).sort((a,b)=>a.c-b.c).forEach(c=>{
            const ref=colName(c.c)+(c.r+1), st=c.s?` s="${c.s}"`:'';
            if (c.v==null||c.v==='') x+=`<c r="${ref}"${st}/>`;
            else if (typeof c.v==='number' && isFinite(c.v)) x+=`<c r="${ref}"${st}><v>${c.v}</v></c>`;
            else x+=`<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${esc(c.v)}</t></is></c>`;
          }); x+='</row>';
        });
        x+='</sheetData>';
        if (s.opt.filter) x+=`<autoFilter ref="A${s.opt.filter.r+1}:${colName(s.opt.filter.c)}${maxR+1}"/>`;
        if (s.opt.merges&&s.opt.merges.length) x+=`<mergeCells count="${s.opt.merges.length}">`+s.opt.merges.map(m=>`<mergeCell ref="${colName(m.s.c)}${m.s.r+1}:${colName(m.e.c)}${m.e.r+1}"/>`).join('')+'</mergeCells>';
        x+='<pageMargins left="0.5" right="0.5" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>';
        add(`xl/worksheets/sheet${i+1}.xml`,x);
      });
      return zip(files);
    }
  }
  return {Book, colName};
})();

/* ===== Excel outputs ===== */
const COL = { office:'#FFF2CC', ontime:'#E2EFDA', late:'#F8CBAD', quarter:'#F4B183', half:'#FF8F8F',
  missing:'#C9B8E8', lone:'#9FC5E8', review_wo:'#BDD7EE', nodata:'#D9D9D9', head:'#1F3A4D', edited:'#FFD966' };
const CAT_LABEL = { ontime:'On time', late:'Late mark', quarter:'0.25 day leave', half:'Half day', missing:'No in-time',
  lone:'Lone late punch (review)', review_wo:'Weekly off / holiday (review)', nodata:'Not in punch report (review)' };
function excelDate(dt){ return (dt.getTime()-Date.UTC(1899,11,30))/864e5; }
function periodLabel(wdr){ return wdr.year!=null && wdr.month!=null ? MONTHS[wdr.month].replace(/^./,c=>c.toUpperCase())+' '+wdr.year : 'period'; }

function addLegend(bk, cfg, wdr, extra){
  const sh=bk.sheet('Legend & rules',{widths:[34,90],tab:'#7F7F7F'});
  const H={b:true,color:'#FFFFFF',fill:COL.head}, W={wrap:true};
  let r=0;
  sh.set(r,0,'Colour legend (punch report sheet and day-wise detail)',H); sh.set(r++,1,'',H);
  const leg=[['Office day (timesheet)',COL.office,'Rule i: every cell of that day in the employee block is shaded.'],
    ['On time',COL.ontime,'In-time up to '+fmtMin(cfg.lateFrom-1)],
    ['Late mark',COL.late,'In-time '+fmtMin(cfg.lateFrom)+' to '+fmtMin(cfg.lateTo)],
    ['0.25 day leave',COL.quarter,'In-time after '+fmtMin(cfg.lateTo)+' up to '+fmtMin(cfg.quarterTo)],
    ['Half day',COL.half,'In-time after '+fmtMin(cfg.halfAfter)+'; also a late mark if after '+fmtMin(cfg.lateAfterHalf)],
    ['No in-time',COL.missing,'Office day with no in-time punch (counts toward rule v)'],
    ['Lone late punch (review)',COL.lone,'Single punch at or after '+fmtMin(cfg.loneFrom)+' with no out-time. Treated as a missing in-time and flagged'],
    ['Weekly off / holiday (review)',COL.review_wo,'Timesheet says Office but punch report shows WO or holiday. Flagged, not counted'],
    ['Manual edit (gold in-time/out-time)',COL.edited,'Time changed by the admin to regularise a dispute. The original time and the reason are in Day-wise detail. In the punch report sheet the changed time shows in bold red.']];
  leg.forEach(l=>{ sh.set(r,0,l[0],{fill:l[1],border:true,b:true}); sh.set(r++,1,l[2],{border:true,wrap:true}); });
  r++;
  sh.set(r,0,'Rules applied',H); sh.set(r++,1,'',H);
  const rules=[
   ['i','Office days in the timesheet (Day type = Office) are highlighted in the punch report.'],
   ['ii','Late mark: in-time '+fmtMin(cfg.lateFrom)+' to '+fmtMin(cfg.lateTo)+' (inclusive).'],
   ['iii','In-time after '+fmtMin(cfg.lateTo)+' up to '+fmtMin(cfg.quarterTo)+' (inclusive): '+cfg.quarterValue+' day of leave.'],
   ['iv','In-time after '+fmtMin(cfg.halfAfter)+': half day ('+cfg.halfValue+' day of leave).'],
   ['v','Every '+cfg.blockSize+' Office days with no in-time = '+cfg.blockLeave+' day of leave. Leftover days that do not complete a block are shown as pending. Lone late punches '+(cfg.countLoneInRuleV?'are included in':'are excluded from')+' this count. Weekly-off days are never counted.'],
   ['vi','In-time after '+fmtMin(cfg.lateAfterHalf)+' also counts as a late mark, on top of the half day.'],
   ['vii','Every '+cfg.lateBlockSize+' late marks = '+cfg.lateBlockLeave+' day of leave. Late marks include those from rule vi. Leftover late marks are shown as pending.'],
   ['Bands','The bands are exclusive of each other: a late mark in-time (09:06 to 10:00) does not also attract 0.25 day. The only overlap is rule vi.'],
   ['Total','Total leave deductible = 0.25-day leave + half-day leave + rule v leave + rule vii leave (from late marks).'],
   ['Excluded',cfg.excluded.join(', ')],
   ['Period',periodLabel(wdr)]];
  rules.concat(extra||[]).forEach(l=>{ sh.set(r,0,l[0],{b:true,border:true,v:'top'}); sh.set(r++,1,l[1],{border:true,wrap:true}); });
}

function buildWDRSheet(bk, grid, merges, wdr, result, name){
  const widths=[]; let maxC=0; grid.forEach(r=>{maxC=Math.max(maxC,r.length);});
  for (let c=0;c<maxC;c++) widths.push(c===0?10:(c===1?4:9));
  const sh=bk.sheet(name,{widths, merges, freeze:{r:0,c:2}, tab:'#BF9000', zoom:90});
  const hdrRowIdx=new Set(wdr.employees.map(e=>e.headerRow));
  const lab0=new Set(['status','intime','outtime','duration','late by','early by','ot','shift','days','employee:','department:','company:']);
  const cell={}; const edv={}; // "r,c" -> fill / edited text
  const officeRows=new Map(); // emp norm -> Map(day -> row)
  const byEmp=new Map(wdr.employees.map(e=>[e.punchKey||e.norm,e]));
  for (const d of result.days){
    const w=d.wdrRow; if(!w) continue;
    const c=wdr.dayCols[d.day]; if (c==null) continue;
    for (let r=w.firstRow;r<=w.lastRow;r++) cell[r+','+c]=COL.office;
    if (w.rows.intime!=null && COL[d.cat]) cell[w.rows.intime+','+c]=COL[d.cat];
    if (d.inEdited && w.rows.intime!=null){ edv[w.rows.intime+','+c]=fmtMin(d.inT)||''; }
    if (d.outEdited && w.rows.outtime!=null){ edv[w.rows.outtime+','+c]=fmtMin(d.outT)||''; if (!cell[w.rows.outtime+','+c]) cell[w.rows.outtime+','+c]=COL.office; }
    if (d.late && d.cat==='half') { /* half colour already; late mark also counted */ }
  }
  grid.forEach((row,r)=>{
    for (let c=0;c<maxC;c++){
      const ek=r+','+c; const edited=(ek in edv);
      const v=edited?edv[ek]:row[c]; const isLab = c===0 && lab0.has(cellStr(v).toLowerCase());
      const fill=cell[r+','+c];
      const st={}; if (fill){st.fill=fill; st.border=true; st.h='center'}
      if (isLab) st.b=true;
      if (edited){ st.b=true; st.color='#C00000'; }
      if (r===0||r===2) st.b=true;
      if (hdrRowIdx.has(r) && c===3) st.b=true;
      if (r===6 && c>0) { st.b=true; st.h='center'; }
      if (v!=='' && v!=null) sh.set(r,c, typeof v==='number'?v:String(v), st);
      else if (fill) sh.set(r,c,'',st);
    }
  });
  return sh;
}

function buildReport(result, grid, merges, wdr, cfg, opts){
  const bk=new XW.Book();
  const H={b:true,color:'#FFFFFF',fill:COL.head,wrap:true,h:'center',v:'center',border:true};
  const B={border:true}, N={border:true,h:'center'};
  // Summary
  const sm=bk.sheet('Summary',{widths:[24,24,9,9,9,10,11,9,10,9,10,10,11,11,10,12,12,12,10],freeze:{r:2,c:1},tab:'#1F3A4D'});
  sm.set(0,0,'Timesheet vs punch report - '+periodLabel(wdr),{b:true,size:14});
  const heads=['Employee','Name in punch report','Office days (timesheet)','Office days with in-time','Late marks (total)','of which in-time after '+fmtMin(cfg.lateAfterHalf),'Leave from late marks (days)',
    '0.25 day instances','Leave from 0.25 day','Half day instances','Leave from half days','No in-time (no punch)','Lone late punches (review)','Rule v leave (days)','Pending no in-time (not yet a block of '+cfg.blockSize+')','TOTAL LEAVE DEDUCTIBLE (days)','Late marks pending (not yet a block of '+cfg.lateBlockSize+')','Items to review','Manual time edits'];
  heads.forEach((h,c)=>sm.set(1,c,h,H)); sm.rowH[1]=62;
  const tot=new Array(19).fill(0);
  result.summary.forEach((s,i)=>{
    const r=i+2;
    const vals=[s.employee,s.punchName+(s.noTimesheet?' (no timesheet entries)':''),s.officeDays,s.withIn,s.late,s.lateAfterHalf,s.lateLeave,s.quarterN,s.quarterLeave,s.halfN,s.halfLeave,s.missing,s.lone,s.ruleV,s.leftover,s.total,s.lateLeftover,s.review,s.edits];
    vals.forEach((v,c)=>{
      const st= c<2 ? B : {...N};
      if (c===6||c===8||c===10||c===13||c===15) st.fmt='0.00';
      if (c===15) {st.b=true; st.fill=s.total>0?'#FCE4D6':'#E2EFDA';}
      if (c===17 && s.review>0) st.fill=COL.review_wo;
      if (c===18 && s.edits>0) st.fill=COL.edited;
      sm.set(r,c,v,st); if (c>=2) tot[c]+=v;
    });
  });
  const tr=result.summary.length+2;
  sm.set(tr,0,'Total',{b:true,border:true,fill:'#EDEDED'}); sm.set(tr,1,'',{border:true,fill:'#EDEDED'});
  for (let c=2;c<19;c++) sm.set(tr,c,tot[c],{b:true,border:true,h:'center',fill:'#EDEDED',fmt:(c===6||c===8||c===10||c===13||c===15)?'0.00':undefined});
  // Day-wise
  const dw=bk.sheet('Day-wise detail',{widths:[24,13,11,9,9,9,30,6,6,6,6,12,60,12,12,40],freeze:{r:1,c:2},filter:{r:0,c:15},tab:'#2E75B6'});
  ['Employee','Date','Day','Punch status','In-time','Out-time','Outcome','Late mark','0.25 day','Half day','No in-time','Review?','Note','Original in-time','Original out-time','Manual edit reason'].forEach((h,c)=>dw.set(0,c,h,H));
  const days=result.days.slice().sort((a,b)=>a.employee.localeCompare(b.employee)||a.day-b.day);
  days.forEach((d,i)=>{
    const r=i+1, f=COL[d.cat]; const S={border:true,fill:f,h:'center'};
    dw.set(r,0,d.employee,{border:true}); dw.set(r,1,excelDate(d.dateObj),{...S,fmt:'dd-mmm-yyyy',fill:undefined}); dw.set(r,2,d.dow,{border:true});
    dw.set(r,3,d.status,{border:true,h:'center'}); dw.set(r,4,fmtMin(d.inT),{border:true,h:'center'}); dw.set(r,5,fmtMin(d.outT),{border:true,h:'center'});
    dw.set(r,6,CAT_LABEL[d.cat]||d.cat,{border:true,fill:f,b:true});
    dw.set(r,7,d.late||0,N); dw.set(r,8,d.q||0,N); dw.set(r,9,d.half||0,N); dw.set(r,10,(d.cat==='missing'||d.cat==='lone')?1:0,N);
    dw.set(r,11,d.review?'REVIEW':'',{border:true,h:'center',b:true,fill:d.review?COL.review_wo:undefined}); dw.set(r,12,d.note,{border:true});
    dw.set(r,13,d.edited?fmtMin(d.origIn):'',{border:true,h:'center'}); dw.set(r,14,d.edited?fmtMin(d.origOut):'',{border:true,h:'center'}); dw.set(r,15,d.edited?(d.reason||'(no reason given)'):'',{border:true});
    if (d.edited){ if (d.inEdited) dw.set(r,4,fmtMin(d.inT),{border:true,h:'center',fill:COL.edited,b:true}); if (d.outEdited) dw.set(r,5,fmtMin(d.outT),{border:true,h:'center',fill:COL.edited,b:true}); }
  });
  // Review list
  const rv=bk.sheet('Needs review',{widths:[24,13,11,9,9,9,30,80],freeze:{r:1,c:0},tab:'#C00000'});
  ['Employee','Date','Day','Punch status','In-time','Out-time','Outcome','What to check'].forEach((h,c)=>rv.set(0,c,h,H));
  days.filter(d=>d.review).forEach((d,i)=>{
    const r=i+1; rv.set(r,0,d.employee,B); rv.set(r,1,excelDate(d.dateObj),{...N,fmt:'dd-mmm-yyyy'}); rv.set(r,2,d.dow,B); rv.set(r,3,d.status,N); rv.set(r,4,fmtMin(d.inT),N); rv.set(r,5,fmtMin(d.outT),N);
    rv.set(r,6,CAT_LABEL[d.cat],{border:true,fill:COL[d.cat],b:true}); rv.set(r,7,d.note,B);
  });
  // WDR
  buildWDRSheet(bk,grid,merges,wdr,result,'Punch report (highlighted)');
  const extra=[];
  if (result.skippedTs.length) extra.push(['Skipped (no match)','Timesheet names with no punch report match: '+result.skippedTs.join(', ')]);
  if (result.outOfMonth) extra.push(['Out of period',result.outOfMonth+' timesheet rows fall outside '+periodLabel(wdr)+' and were ignored.']);
  addLegend(bk,cfg,wdr,extra);
  return bk.build();
}

function buildHighlightedWDR(result, grid, merges, wdr, cfg){
  const bk=new XW.Book();
  buildWDRSheet(bk,grid,merges,wdr,result,'WorkDurationReport');
  addLegend(bk,cfg,wdr,[]);
  return bk.build();
}

return { parseWDR: parseWDR, classify: classify, normName: normName, nameScore: nameScore, XW: XW, COL: COL, buildWDRSheet: buildWDRSheet };
})();
/* Punch check and payroll rules (QA-5). Pure: no page, no server. Uses Amit's tool (tool/engine.js, unchanged) to read the punch
 * report and to judge a normal Office day, and adds half-day leave, concessions, early / short flags and the leave split.
 * Times are minutes after midnight, dates are YYYY-MM-DD. */
var PayRules = (function () {
  var E = typeof PunchTool !== 'undefined' ? PunchTool : require('./tool/engine.js');
  var DEF = {
    lateFrom: 546, lateTo: 600, halfAfter: 660, lateAfterHalf: 810, loneFrom: 780,
    blockSize: 3, blockLeave: 0.5, lateBlockSize: 3, lateBlockLeave: 0.5, quarterValue: 0.25, halfValue: 0.5, countLone: true,
    secondHalfIn: 810,   // first half on leave: expected in by 13:30, later is a late mark
    loneHalf: 930,       // first half on leave: a single punch before 15:30 is read as the in-time
    outBy: 1050, firstHalfOut: 780, shortMin: 505, excluded: []
  };
  var r2 = function (n) { return Math.round((Number(n) || 0) * 100) / 100; };
  var p2 = function (n) { return ('0' + n).slice(-2); };
  var hm = function (m) { return m == null ? '' : p2(Math.floor(m / 60)) + ':' + p2(m % 60); };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var dow = function (d) { return new Date(d + 'T00:00:00Z').getUTCDay(); };
  var dm = function (d) { return +d.slice(8) + ' ' + MON[+d.slice(5, 7) - 1]; };
  var LABEL = { ontime: 'On time', late: 'Late mark', quarter: '0.25 day', half: 'Half day', missing: 'No in-time', lone: 'Single late punch', review_wo: 'Office on a day off', nodata: 'Not in punch report', nolog: 'Nothing logged', nomachine: 'No machine', other: '' };
  var CON = { late: 'Allowed late punch', wfh: 'WFH', early: 'Early punch out' };

  function checkCfg(c) {
    if (!(c.lateFrom <= c.lateTo && c.lateTo < c.halfAfter && c.halfAfter <= c.lateAfterHalf)) return 'The times must run in this order: late mark starts, late mark ends, half day after, also late mark after.';
    if (!(c.blockSize >= 1 && c.lateBlockSize >= 1 && c.blockSize % 1 === 0 && c.lateBlockSize % 1 === 0)) return 'The number of punches or marks in a block must be a whole number, 1 or more.';
    if ([c.blockLeave, c.lateBlockLeave].some(function (v) { return !(v >= 0) || v * 4 % 1; })) return 'Leave must be in steps of 0.25 day.';
    return '';
  }

  /** One Office day. half: '' | 'First' | 'Second' = the half that is on leave / comp-off. */
  function judge(p, half, cfg) {
    var c;
    if (half === 'First' && p && p.inT != null && !/^(WO|H)$/i.test(p.status)) {
      if (p.outT == null && p.inT >= cfg.loneHalf) c = { cat: 'lone', note: 'Single punch at ' + hm(p.inT) + ' with no out-time; likely an out-punch' };
      else if (p.inT > cfg.secondHalfIn) c = { cat: 'late', late: 1, note: 'First half on leave; in after ' + hm(cfg.secondHalfIn) };
      else c = { cat: 'ontime', note: 'First half on leave' };
    } else {
      c = E.classify(p, { lateFrom: cfg.lateFrom, lateTo: cfg.lateTo, quarterTo: cfg.halfAfter, halfAfter: cfg.halfAfter, lateAfterHalf: cfg.lateAfterHalf, loneFrom: cfg.loneFrom });
      if (half === 'Second') c.note = (c.note ? c.note + '; ' : '') + 'second half on leave';
    }
    return { cat: c.cat, late: c.late || 0, q: c.q || 0, half: c.half || 0, note: c.note || '' };
  }

  /* x: { wdr, people:[{id,name,dept,bio,doj,bal}], entries:[{id,date,type,half,halfType,extra,lwp}], holidays:{date:name}, cfg,
   *      map:{memberId: machine code | 'none'}, fixes:{'id|date':{inT,outT,type,reason}}, accepted:{'id|date':1}, cons:[{id,type,time,times,reason}],
   *      over:{memberId:{bal,lwp}} = balances the server sent after a correction } */
  function compute(x) {
    var cfg = Object.assign({}, DEF, x.cfg || {}), ym = x.wdr.year + '-' + p2(x.wdr.month + 1), last = new Date(Date.UTC(x.wdr.year, x.wdr.month + 1, 0)).getUTCDate();
    var byCode = {}, ent = {}, used = {}, out = { ym: ym, last: last, sum: [], days: [], unmapped: [], spare: [], excluded: [] };
    var exN = cfg.excluded.map(E.normName);
    x.wdr.employees.forEach(function (e) { byCode[e.id] = e; });
    x.entries.forEach(function (e) { if (e.date.slice(0, 7) === ym) ent[e.id + '|' + e.date] = e; });
    x.people.slice().sort(function (a, b) { return a.name < b.name ? -1 : 1; }).forEach(function (m) {
      var code = (x.map && x.map[m.id]) || m.bio || '', w = byCode[code];
      if (exN.indexOf(E.normName(m.name)) >= 0) { out.excluded.push(m.name); if (w) used[code] = 1; return; }
      if (!w && code !== 'none') { out.unmapped.push(m); return; }
      if (w) used[code] = 1;
      out.sum.push(person(m, w, x, cfg, ym, last, ent, out.days));
    });
    out.spare = x.wdr.employees.filter(function (e) { return !used[e.id] && exN.indexOf(e.norm) < 0; }).map(function (e) { return { code: e.id, name: e.name }; });
    out.unmapped = out.unmapped.map(function (m) {
      var b = null, s = 0; out.spare.forEach(function (e) { var k = E.nameScore(E.normName(m.name), E.normName(e.name)); if (k > s) { s = k; b = e; } });
      return { id: m.id, name: m.name, suggest: s >= 0.75 ? b.code : '' };
    });
    out.open = out.days.filter(function (d) { return d.review && !d.done; });
    return out;
  }

  function person(m, w, x, cfg, ym, last, ent, daysOut) {
    var s = { id: m.id, name: m.name, dept: m.dept, code: w ? w.id : '', noMachine: !w, calDays: 0, offDays: 0, Office: 0, Site: 0, WFH: 0, Travel: 0, leave: 0, comp: 0, lwpLeave: 0, extra: 0, nolog: 0,
      late: 0, quarter: 0, half: 0, missing: 0, lone: 0, early: 0, short: 0, noOut: 0, waived: 0, review: 0, open: 0, fixes: 0 }, bal = r2(m.bal), lwpFix = 0;
    var cons = (x.cons || []).filter(function (c) { return c.id === m.id; }).map(function (c) { return { c: c, left: c.times || Infinity, used: [] }; }), mine = [];
    var use = function (type, ok, d) { for (var i = 0; i < cons.length; i++) { var k = cons[i]; if (k.c.type === type && k.left > 0 && ok(k.c)) { k.left--; k.used.push(d); return CON[type]; } } return ''; };
    for (var i = 1; i <= last; i++) {
      var d = ym + '-' + p2(i), key = m.id + '|' + d; if (m.doj && d < m.doj) continue;
      var off = x.holidays[d] ? 'Holiday' : dow(d) === 0 ? 'Sunday' : '', en = ent[key], fx = (x.fixes || {})[key], p0 = w ? w.days[i] || null : null, p = p0, type = (fx && fx.type) || (en && en.type) || '', half = en && en.half && !(fx && fx.type === 'Leave') ? en.half : '';
      s.calDays++; if (off) s.offDays++;
      if (p0 && fx && (fx.inT !== p0.inT || fx.outT !== p0.outT)) p = { status: p0.status, inT: fx.inT, outT: fx.outT };
      var r = { key: key, id: m.id, name: m.name, dept: m.dept, date: d, day: i, dow: DOW[dow(d)], off: off, type: type, leaveHalf: half, status: p0 ? p0.status : '', inT: p ? p.inT : null, outT: p ? p.outT : null,
        origIn: p0 ? p0.inT : null, origOut: p0 ? p0.outT : null, origType: en ? en.type : '', fixed: !!fx, reason: fx ? fx.reason : '', wdrRow: w || null, late: 0, q: 0, half: 0, cat: 'other', note: '', waived: '', early: false, short: false, review: false };
      r.inEdited = !!fx && r.inT !== r.origIn; r.outEdited = !!fx && r.outT !== r.origOut;
      if (fx) s.fixes++;
      if (fx && fx.type && (!en || fx.type !== en.type)) {   // the day type is corrected: a leave day more or less changes the balance too
        r.typeFix = true;
        var was = !en ? 0 : en.type === 'Leave' ? 1 : en.half && en.halfType === 'Leave' ? 0.5 : 0, is = type === 'Leave' ? 1 : half && en.halfType === 'Leave' ? 0.5 : 0, ol = en && en.lwp || 0;
        if (is !== was) { bal = r2(bal + was - ol); var pd = Math.min(Math.max(bal, 0), is); bal = r2(bal - pd); lwpFix = r2(lwpFix - ol + is - pd); }
      }
      if (!type) {
        if (off) continue;
        r.cat = 'nolog'; r.note = p && p.inT != null ? 'Punched in at ' + hm(p.inT) + ', but the timesheet is empty' : 'No punch and no timesheet entry'; s.nolog++;
      } else {
        var a = half ? 0.5 : 1;
        s.extra = r2(s.extra + (en && en.extra || 0)); s.lwpLeave = r2(s.lwpLeave + (en && en.lwp || 0));
        if (type === 'Leave') s.leave++; else if (type === 'Comp Off') s.comp++; else s[type] += a;
        if (half) { if (en.halfType === 'Comp Off') s.comp += 0.5; else s.leave += 0.5; }
        if (type === 'Office') {
          if (!w) { r.cat = 'nomachine'; r.note = 'Counted from the timesheet'; }
          else {
            var c = judge(p, half, cfg); r.cat = c.cat; r.late = c.late; r.q = c.q; r.half = c.half; r.note = c.note;
            if (r.late || r.q || r.half) {
              // a number of times covers late marks and 0.25-day arrivals, earliest first; a time covers any arrival up to it
              r.waived = use('late', function (k) { return k.time != null ? r.inT <= k.time : r.cat === 'late' || r.cat === 'quarter'; }, d);
              if (r.waived) { r.late = r.q = r.half = 0; }
            } else if (r.cat === 'missing' || r.cat === 'lone') r.waived = use('wfh', function () { return true; }, d);
            if (r.waived) s.waived++;
            if (r.cat !== 'missing' && r.cat !== 'lone' && r.cat !== 'review_wo' && r.cat !== 'nodata') {
              if (r.outT == null) s.noOut++;
              else if (r.outT < (half === 'Second' ? cfg.firstHalfOut : cfg.outBy)) {
                var ew = use('early', function (k) { return k.time == null || r.outT >= k.time; }, d);
                if (ew) { r.waived = r.waived ? r.waived + ', ' + ew : ew; s.waived++; } else { r.early = true; s.early++; }
              }
              if (!half && r.outT != null && r.outT - r.inT < cfg.shortMin && !/Early/.test(r.waived)) { r.short = true; s.short++; }
            }
          }
        }
      }
      if (r.late) s.late++; if (r.q) s.quarter++; if (r.half) s.half++;
      if (!r.waived) { if (r.cat === 'missing') s.missing++; if (r.cat === 'lone') s.lone++; }
      r.review = /^(lone|review_wo|nodata|nolog)$/.test(r.cat) && !r.waived; r.done = r.review && !!(x.accepted || {})[key];
      if (r.review) { s.review++; if (!r.done) s.open++; }
      mine.push(r); daysOut.push(r);
    }
    s.basis = s.missing + (cfg.countLone ? s.lone : 0);
    s.missLeave = r2(Math.floor(s.basis / cfg.blockSize) * cfg.blockLeave); s.missOver = s.basis % cfg.blockSize;
    s.lateLeave = r2(Math.floor(s.late / cfg.lateBlockSize) * cfg.lateBlockLeave); s.lateOver = s.late % cfg.lateBlockSize;
    s.quarterLeave = r2(s.quarter * cfg.quarterValue); s.halfLeave = r2(s.half * cfg.halfValue);
    s.total = r2(s.missLeave + s.lateLeave + s.quarterLeave + s.halfLeave);
    s.lwpLeave = r2(s.lwpLeave + lwpFix); s.bal = bal; if (x.over && x.over[m.id]) { s.bal = x.over[m.id].bal; s.lwpLeave = x.over[m.id].lwp; }
    s.cons = cons.map(function (k) { return { c: k.c, used: k.used }; }); s.days = mine;
    return s;
  }

  /** How a deduction splits: leave balance first, the rest is leave without pay. */
  function split(s, ded) {
    var paid = r2(Math.min(Math.max(s.bal, 0), ded)), lwp = r2(ded - paid), all = r2(s.lwpLeave + lwp);
    return { ded: r2(ded), paid: paid, lwp: lwp, after: r2(s.bal - paid), lwpAll: all, payable: r2(s.calDays - all) };
  }

  /** The calculation in words, for the employee and for the payroll Excel. */
  function explain(s, cfg) {
    cfg = Object.assign({}, DEF, cfg || {});
    var L = [], list = function (f, t) { return s.days.filter(f).map(function (d) { return dm(d.date) + (t ? ' (' + t(d) + ')' : ''); }).join(', '); }, at = function (d) { return 'in ' + hm(d.inT); }, n = function (k, a, b) { return k + ' ' + (k === 1 ? a : b || a + 's'); };
    if (s.late) L.push({ t: n(s.late, 'late mark') + ': ' + list(function (d) { return d.late; }, at) + '. Every ' + cfg.lateBlockSize + ' late marks = ' + cfg.lateBlockLeave + ' day.', v: s.lateLeave });
    if (s.quarter) L.push({ t: n(s.quarter, 'arrival') + ' after ' + hm(cfg.lateTo) + ' and up to ' + hm(cfg.halfAfter) + ': ' + list(function (d) { return d.q; }, at) + '. Each = ' + cfg.quarterValue + ' day.', v: s.quarterLeave });
    if (s.half) L.push({ t: n(s.half, 'arrival') + ' after ' + hm(cfg.halfAfter) + ': ' + list(function (d) { return d.half; }, at) + '. Each = half a day.', v: s.halfLeave });
    if (s.basis) L.push({ t: n(s.basis, 'Office day') + ' with no in-punch: ' + list(function (d) { return !d.waived && (d.cat === 'missing' || (cfg.countLone && d.cat === 'lone')); }) + '. Every ' + cfg.blockSize + ' = ' + cfg.blockLeave + ' day.', v: s.missLeave });
    s.cons.forEach(function (k) { if (k.used.length) L.push({ t: 'Concession, ' + CON[k.c.type].replace(/^[AE]/, function (c) { return c.toLowerCase(); }) + ': ' + k.used.map(dm).join(', ') + ' not counted.', v: null }); });
    s.days.forEach(function (d) {
      if (d.typeFix) L.push({ t: 'Timesheet of ' + dm(d.date) + ' corrected from ' + (d.origType || 'nothing logged') + ' to ' + d.type + ' (' + d.reason + ').', v: null });
      if (d.inEdited || d.outEdited) L.push({ t: 'Punch times of ' + dm(d.date) + ' corrected to in ' + (hm(d.inT) || 'none') + ', out ' + (hm(d.outT) || 'none') + ' (' + d.reason + ').', v: null });
    });
    return L;
  }
  function conText(c) { return CON[c.type] + (c.time != null ? (c.type === 'early' ? ' from ' : ' up to ') + hm(c.time) : '') + (c.times ? ', ' + c.times + (c.type === 'wfh' ? ' day' : ' time') + (c.times === 1 ? '' : 's') : c.type === 'wfh' ? '' : ', all month'); }
  return { DEF: DEF, LABEL: LABEL, CON: CON, MON: MON, compute: compute, split: split, explain: explain, judge: judge, checkCfg: checkCfg, conText: conText, hm: hm, dm: dm, r2: r2, E: E };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = PayRules;

/* The two Excel files (QA-5), written with the writer from Amit's tool. */
var PayXlsx = (function () {
  var T = PunchTool, R = PayRules, HEAD = '#0E2841', B = { border: true }, N = { border: true, h: 'center' }, Q = { border: true, h: 'center', fmt: '0.00' }, W = { border: true, wrap: true, v: 'top' };
  var H = { b: true, color: '#FFFFFF', fill: HEAD, wrap: true, h: 'center', v: 'center', border: true };
  function sheet(bk, name, title, cols, rows, o) {   // cols: [heading, width, style]
    var sh = bk.sheet(name, Object.assign({ widths: cols.map(function (c) { return c[1]; }), freeze: { r: 2, c: 1 }, tab: HEAD }, o || {}));
    sh.set(0, 0, title, { b: true, size: 14 }); cols.forEach(function (c, i) { sh.set(1, i, c[0], H); }); sh.rowH[1] = 48;
    rows.forEach(function (r, i) { r.forEach(function (v, j) { var x = v && typeof v === 'object' ? v : { v: v }; sh.set(i + 2, j, x.v, Object.assign({}, cols[j][2] || B, x.s || {})); }); });
    return sh;
  }
  var xd = function (d) { return (Date.parse(d + 'T00:00:00Z') - Date.UTC(1899, 11, 30)) / 864e5; }, D = { border: true, h: 'center', fmt: 'dd-mmm-yyyy' };
  function conRows(res) {
    var o = []; res.sum.forEach(function (s) { s.cons.forEach(function (k) { o.push([s.name, R.CON[k.c.type], k.c.time != null ? R.hm(k.c.time) : '', k.c.times || 'All month', k.used.length, k.used.map(R.dm).join(', '), k.c.reason]); }); }); return o;
  }
  var CC = [['Employee', 24], ['Concession', 20], ['Time', 9, N], ['Times allowed', 11, N], ['Times used', 9, N], ['Used on', 40, W], ['Reason', 44, W]];
  function total(cols, rows, from) {
    return cols.map(function (c, j) { return { v: j === 0 ? 'Total' : j < from || typeof (rows[0] || [])[j] !== 'number' ? '' : rows.reduce(function (a, r) { return R.r2(a + (Number(r[j]) || 0)); }, 0), s: { b: true, fill: '#EDEDED' } }; });
  }
  function checker(P) {
    var bk = new T.XW.Book(), res = P.res, c = P.cfg, lab = P.label;
    var cols = [['Employee', 24], ['Department', 20], ['Office days', 9, N], ['Late marks', 9, N], ['Leave from late marks', 11, Q], ['0.25-day arrivals', 10, N], ['Half-day arrivals', 10, N], ['No in-punch', 9, N], ['Single late punches', 10, N], ['Leave from no punch', 11, Q], ['Concessions used', 12, N], ['Early out', 9, N], ['Short hours', 9, N], ['Nothing logged', 9, N], ['Times corrected', 10, N], ['Still to review', 10, N], ['LEAVE DEDUCTIBLE (days)', 14, Q]];
    var rows = res.sum.map(function (s) { return [s.name, s.dept, s.Office, s.late, s.lateLeave, s.quarter, s.half, s.missing, s.lone, s.missLeave, s.waived, s.early, s.short, s.nolog, s.fixes, s.open, s.total]; });
    sheet(bk, 'Late punch checker', 'Late punch checker, ' + lab, cols, rows.concat([total(cols, rows, 2)]));
    var F = T.COL, day = res.days.filter(function (d) { return d.cat !== 'other'; });
    sheet(bk, 'Day by day', 'Office days and days with nothing logged, ' + lab, [['Employee', 24], ['Date', 12, D], ['Day', 6, N], ['Day type', 10, N], ['Half on leave', 10, N], ['In', 8, N], ['Out', 8, N], ['Result', 22], ['Late mark', 8, N], ['0.25 day', 8, N], ['Half day', 8, N], ['Concession', 22], ['Early out', 8, N], ['Short hours', 8, N], ['Note', 46, W], ['Machine in', 9, N], ['Machine out', 9, N], ['Reason for correction', 34, W]],
      day.map(function (d) { var e = { fill: F.edited, b: true }; return [d.name, xd(d.date), d.dow, d.type, d.leaveHalf, { v: R.hm(d.inT), s: d.inEdited ? e : {} }, { v: R.hm(d.outT), s: d.outEdited ? e : {} }, { v: R.LABEL[d.cat], s: { fill: F[d.cat] || '#DBE7F3', b: true } }, d.late, d.q, d.half, d.waived, d.early ? 1 : 0, d.short ? 1 : 0, d.note, d.fixed ? R.hm(d.origIn) || 'none' : '', d.fixed ? R.hm(d.origOut) || 'none' : '', d.reason]; }), { freeze: { r: 2, c: 2 } });
    sheet(bk, 'Needs review', 'Days that needed a person to check, ' + lab, [['Employee', 24], ['Date', 12, D], ['Result', 22], ['In', 8, N], ['Out', 8, N], ['What to check', 56, W], ['Checked', 12, N]], day.filter(function (d) { return d.review; }).map(function (d) { return [d.name, xd(d.date), R.LABEL[d.cat], R.hm(d.inT), R.hm(d.outT), d.note, d.done ? 'Accepted' : 'Open']; }));
    sheet(bk, 'Concessions', 'Concessions, ' + lab, CC, conRows(res));
    T.buildWDRSheet(bk, P.grid, P.merges, P.wdr, { days: res.days.filter(function (d) { return d.type === 'Office' && d.wdrRow; }) }, 'Punch report (marked)');
    sheet(bk, 'Rules', 'Rules used, ' + lab, [['No.', 6, N], ['Rule', 110, W]], P.rules.map(function (t, i) { return [i + 1, t]; }), { freeze: { r: 2, c: 0 } });
    return bk.build();
  }
  function payCols() { return [['Member ID', 10, N], ['Employee', 24], ['Department', 20], ['Days in month', 8, N], ['Sundays and holidays', 10, N], ['Office', 8, N], ['Site', 8, N], ['WFH', 8, N], ['Travel', 8, N], ['Leave taken', 8, Q], ['Comp-off', 9, Q], ['Extra hours', 8, Q], ['Nothing logged', 9, N], ['Deduction calculated', 11, Q], ['Deduction applied', 11, Q], ['From leave balance', 10, Q], ['As LWP', 9, Q], ['LWP from leave', 9, Q], ['LWP TOTAL', 9, Q], ['Leave balance before', 10, Q], ['Leave balance after', 10, Q], ['PAYABLE DAYS', 10, Q], ['Visit reports missing', 18, W], ['Note', 40, W]]; }
  function payroll(P) {
    var bk = new T.XW.Book(), lab = P.label, cols = payCols();
    var rows = P.rows.map(function (r) { var s = r.s, x = r.x; return [s.id, s.name, s.dept, s.calDays, s.offDays, s.Office, s.Site, s.WFH, s.Travel, s.leave, s.comp, s.extra, s.nolog, s.total, { v: x.ded, s: x.ded !== s.total ? { fill: '#FFD966', b: true } : {} }, x.paid, x.lwp, s.lwpLeave, { v: x.lwpAll, s: { b: true } }, s.bal, x.after, { v: x.payable, s: { b: true, fill: '#E2EFDA' } }, P.missing ? P.missing(s.id) : '', r.note]; });
    sheet(bk, 'Final payroll data', 'Final payroll data, ' + lab + (P.submitted ? ' (submitted)' : ' (draft)'), cols, rows, { freeze: { r: 2, c: 2 } });
    var lines = []; P.rows.forEach(function (r) { r.lines.forEach(function (l) { lines.push([r.s.name, l.t, l.v == null ? '' : l.v]); }); if (r.lines.length || r.x.ded) lines.push([{ v: r.s.name, s: { b: true } }, { v: 'Applied' + (r.x.ded !== r.s.total ? ' (changed by HR from ' + r.s.total + ')' : '') + (r.note ? '. ' + r.note : ''), s: { b: true } }, { v: r.x.ded, s: { b: true } }]); });
    sheet(bk, 'How it was calculated', 'How each deduction was calculated, ' + lab, [['Employee', 24], ['Calculation', 100, W], ['Days', 9, Q]], lines);
    sheet(bk, 'Concessions', 'Concessions, ' + lab, CC, conRows(P.res));
    return bk.build();
  }
  return { checker: checker, payroll: payroll };
})();

