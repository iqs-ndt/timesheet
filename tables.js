/* QInsight tables (OA-5, Amit, 1 Jan 2027). One file for every page: each table with a heading row, also one added later, gets
 *  - its heading row frozen while the rows scroll, inside a box no taller than the screen, with the up/down slider starting at its top;
 *  - column widths that follow the content: short columns only as wide as they need, long texts share the rest and wrap;
 *  - a fit to the screen: tighter spacing first, then a left/right slider just below the headings, with the first column frozen;
 *  - on phones a card per row in place of a table that does not fit;
 *  - long texts cut to three lines with "More", and a tap on a heading sorts.
 * Left alone: report sheets and printed documents (.vrf .gt .kv), tables without headings, and cells with boxes to type in. */
(function () {
  if (window.QTables) return;
  var SKIP = '.vrf,.gt,.kv,.oa-doc,.dp-v,.no-tt', GRID = '.sch,.hm,.heat,.tr-fac', PHONE = 600, all = new Set(), sorts = {}, due = 0;
  var css = '.tt-box{overflow:auto!important;position:relative;overscroll-behavior-x:contain;scrollbar-gutter:auto}' +
    '.tt-box::-webkit-scrollbar{width:13px;height:0}.tt-box::-webkit-scrollbar-track{background:#e8ecf1}.tt-box::-webkit-scrollbar-thumb{background:#8d9cad;border-radius:7px;border:2px solid #e8ecf1}.tt-box::-webkit-scrollbar-thumb:hover{background:#5a6a7a}' +
    '.tt>thead{position:sticky!important;top:0;z-index:4;background:#fff;box-shadow:0 1px 0 #c5ced8,0 3px 6px rgba(14,40,65,.08)}.tt>thead th{position:static!important;vertical-align:bottom}' +
    ':where(.tt>tbody>tr:nth-child(even)>td){background:#f7f9fb}.tt td{overflow-wrap:break-word}.tt>thead th:not(.sch *,.hm *,.tr-fac *),.tt>thead th:not(.sch *,.hm *,.tr-fac *) *{white-space:nowrap!important}' +
    '.tt.tt-fit{table-layout:fixed!important;min-width:0!important}.tt.tt-fit>*>tr>*{min-width:0!important;max-width:none!important}' +
    '.tt.tt-m1{width:max-content!important;min-width:0!important;table-layout:auto!important}.tt.tt-m1>thead{display:none!important}.tt.tt-m1>tbody>tr>*,.tt.tt-m1>tbody>tr>* *{white-space:nowrap!important;max-width:none!important}.tt.tt-m1 .tt-clip{display:block!important}.tt.tt-m2{width:1px!important;min-width:0!important;table-layout:auto!important}.tt.tt-m1>*>tr>*,.tt.tt-m2>*>tr>*{min-width:0!important}' +
    '.tt.tt-tight:not(.sch){min-width:0!important}.tt.tt-tight>*>tr>*{padding-left:5px!important;padding-right:5px!important}' +
    /* the slider below the headings */
    '.tt>thead>tr.tt-bar{display:none}.tt-slide>thead>tr.tt-bar{display:table-row}.tt.tt-slide>thead>tr.tt-bar>th{padding:0!important;background:#e8ecf1!important;border:0;line-height:0}' +
    '.tt-bar input{-webkit-appearance:none;appearance:none;display:block;position:sticky;left:0;height:16px;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:#e8ecf1!important;cursor:grab;touch-action:none}' +
    '.tt-bar input::-webkit-slider-runnable-track{height:16px;background:transparent}.tt-bar input::-webkit-slider-thumb{-webkit-appearance:none;width:var(--tw,80px);height:12px;margin-top:2px;border-radius:7px;background:#5a6a7a;border:0}.tt-bar input::-moz-range-track{height:16px;background:transparent}.tt-bar input::-moz-range-thumb{width:var(--tw,80px);height:12px;border-radius:7px;background:#5a6a7a;border:0}.tt-bar input:focus-visible{outline:2px solid #e97132;outline-offset:-2px}' +
    '.tt-slide .tt-f1{position:sticky!important;left:0;z-index:2;box-shadow:1px 0 0 #c5ced8}.tt-slide .tt-f2{position:sticky!important;left:var(--f2,0);z-index:2;box-shadow:1px 0 0 #c5ced8}:where(.tt-slide>*>tr>.tt-f1,.tt-slide>*>tr>.tt-f2){background:#fff}:where(.tt-slide>tbody>tr:nth-child(even)>.tt-f1,.tt-slide>tbody>tr:nth-child(even)>.tt-f2){background:#f7f9fb}' +
    /* sort */
    '.tt th.tt-s{cursor:pointer;user-select:none;-webkit-user-select:none}.tt th.tt-s:is([aria-sort=ascending],[aria-sort=descending]){text-decoration:underline #e97132 2px;text-underline-offset:4px}.tt th.tt-s:focus-visible{outline:2px solid #e97132;outline-offset:-2px}' +
    /* long texts */
    '.tt-clip{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:8;overflow:hidden}.tt-clip.on{display:block}.tt-more{border:0!important;background:none!important;padding:2px 0!important;min-height:0!important;color:#156082!important;font-weight:700;cursor:pointer;text-decoration:underline}' +
    /* phones: a card per row */
    '.tt-cards{display:block!important;min-width:0!important;width:100%!important}.tt-cards>thead,.tt-cards>colgroup{display:none!important}.tt-cards>tbody{display:block}.tt-cards>tbody>tr{display:block;border:1px solid #dde3ea;border-radius:10px;margin:0 0 10px;padding:8px 12px;background:#fff}.tt-cards>tbody>tr>td{display:block!important;border:0!important;padding:4px 0!important;text-align:left!important;white-space:normal!important;background:none!important;width:auto!important;min-width:0!important;max-width:none!important}.tt-cards>tbody>tr>td[data-tl]{display:flow-root!important;padding-left:40%!important;overflow-wrap:anywhere}.tt-cards>tbody>tr>td[data-tl]::before{content:attr(data-tl);float:left;width:62%;margin-left:-67%;color:#5a6a7a;font-weight:700;overflow-wrap:normal}.tt-cards>tbody>tr>td.tt-e{display:none!important}' +
    /* room for the tables: pages use the screen, side panels go below on smaller screens */
    '#tab-training,#tab-consult,#tab-consultancy{max-width:1800px!important}.vr .wrap,main.wrap.tt-page,.wrap.tt-page{max-width:1800px!important}' +
    '@media (min-width:1000px) and (max-width:1799px){.lay.on.tt-lay{grid-template-columns:1fr 1fr!important}.lay.on.tt-lay>main{grid-column:1/-1;order:-1}.lay.on.tt-lay>.side{position:static!important;max-height:none!important}}' +
    '@media print{.tt-box{max-height:none!important;overflow:visible!important}.tt-bar{display:none!important}.tt>thead{position:static!important}.tt-clip{display:block}.tt-more{display:none}}';

  // ---------- money: always the symbol, never the code (Amit, 1 Jan 2027). AED has no sign that every phone and PC can show, so it stays AED ----------
  var SIGN = { INR: '₹', USD: '$', EUR: '€', GBP: '£' };
  window.QSym = function (c) { return SIGN[c] || c; };
  function signs(n) {   // also for amounts that the server sends as ready text, such as "INR 4,15,360"
    var p = n.parentNode, s = n.nodeValue; if (!p || !/INR|USD|EUR|GBP|[₹$€£] [\d−-]/.test(s) || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) || p.isContentEditable) return;
    var v = s.replace(/\b(INR|USD|EUR|GBP)\b( (?=[\d−-]))?/g, function (x, c, sp) { return SIGN[c] + (sp ? '\u00a0' : ''); }).replace(/([₹$€£]) (?=[\d−-])/g, '$1\u00a0');
    if (v === s) return; if (p.nodeName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', p.value); n.nodeValue = v;
  }
  function sweep(el) { if (el.nodeType === 3) return signs(el); if (el.nodeType !== 1) return; var w = document.createTreeWalker(el, 4), n, L = []; while ((n = w.nextNode())) L.push(n); L.forEach(signs); }

  function set(el, k, v) { if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v, 'important'); }
  function cls(el, c, on) { if (el.classList.contains(c) !== !!on) el.classList.toggle(c, !!on); }
  function heads(t) { var r = [].filter.call(t.tHead.rows, function (x) { return !x.classList.contains('tt-bar'); }); return [].slice.call((r[r.length - 1] || { cells: [] }).cells); }
  function label(th) { return (th.innerText || th.textContent || '').replace(/[↕↑↓]/g, '').replace(/\s+/g, ' ').trim(); }
  function rows(t) { return [].concat.apply([], [].map.call(t.tBodies, function (b) { return [].slice.call(b.rows); })); }

  function setup(t) {
    if (all.has(t) || t.closest(SKIP) || t.parentNode.closest('.tt')) return;
    if (!t.tHead) {   // some screens write the heading as an ordinary first row
      var r = t.rows[0]; if (!r || r.cells.length < 2 || [].some.call(r.cells, function (c) { return c.tagName !== 'TH'; })) return;
      t.createTHead().appendChild(r);
    }
    if (heads(t).length < 2) return;
    all.add(t); t.classList.add('tt');
    var p = t.parentNode, o = getComputedStyle(p).overflowX, box = p;
    if (!(/auto|scroll/.test(o) && p.children.length === 1 && !p.matches('main,body,.dlg,.drw,.sh'))) { box = document.createElement('div'); p.insertBefore(box, t); box.appendChild(t); }
    box.classList.add('tt-box'); t.ttBox = box;
    var tr = document.createElement('tr'), th = document.createElement('th'), s = document.createElement('input'); tr.className = 'tt-bar'; s.type = 'range'; s.min = 0; s.step = 1; s.value = 0; s.setAttribute('aria-label', 'Slide the table left or right');
    th.appendChild(s); tr.appendChild(th); t.tHead.appendChild(tr); t.ttS = s;
    s.addEventListener('input', function (e) { e.stopPropagation(); box.scrollLeft = +s.value; }); ['change', 'click', 'mousedown', 'keydown'].forEach(function (n) { s.addEventListener(n, function (e) { e.stopPropagation(); }); });
    box.addEventListener('scroll', function () { s.value = box.scrollLeft; }, { passive: true });
    if (ro) { ro.observe(box); ro.observe(t); }
  }

  /** Long plain texts: three lines and "More". */
  function clip(t) {
    rows(t).forEach(function (r) { [].forEach.call(r.cells, function (c) {
      if (c.ttc) return; c.ttc = 1; if (c.tagName !== 'TD') return;
      var plain = [].every.call(c.childNodes, function (n) { return n.nodeType === 3 || n.nodeName === 'BR'; });
      if (!(c.hasAttribute('data-long') || plain) || c.textContent.length < 110) return;
      var d = document.createElement('div'); d.className = 'tt-clip'; while (c.firstChild) d.appendChild(c.firstChild); c.appendChild(d);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tt-more'; b.textContent = 'More'; b.hidden = true; c.appendChild(b);
    }); });
    [].forEach.call(t.querySelectorAll('.tt-clip:not(.on)'), function (d) { var h = !(d.scrollHeight > d.clientHeight + 2), b = d.nextSibling; if (b && d.clientHeight && b.hidden !== h) b.hidden = h; });
  }

  // ---------- sort ----------
  var MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  function value(c) {
    var s = ((c && c.innerText) || '').trim().split('\n')[0].trim(), m;
    if (!s || /^[–—-]$/.test(s)) return null;
    if ((m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s))) return Date.UTC(m[1], m[2] - 1, m[3]);
    if ((m = /^(?:[A-Za-z]{3},\s*)?(\d{1,2})[ -]([A-Za-z]{3})[a-z]*\.?(?:,?[ -](\d{4}))?\b/.exec(s)) && MON[m[2].toLowerCase()] != null) {
      var y = +m[3], mo = MON[m[2].toLowerCase()], now = new Date();
      if (!y) { y = now.getFullYear(); var df = (Date.UTC(y, mo, +m[1]) - now) / 864e5; if (df > 183) y--; else if (df < -183) y++; }   // no year shown: the nearest one
      return Date.UTC(y, mo, +m[1]);
    }
    if ((m = /^(?:[A-Z]{3}|[₹$€£]|Rs\.?)?\s*([-−]?[\d,]+(?:\.\d+)?)\s*(Cr|L|%|days?|h|d)?(?:\s*[\/·+(].*)?$/.exec(s))) return Number(m[1].replace(/,/g, '').replace('−', '-')) * (m[2] === 'Cr' ? 1e7 : m[2] === 'L' ? 1e5 : 1);
    return s.toLowerCase();
  }
  function cmp(a, b) { if (a === null || b === null) return a === b ? 0 : a === null ? 2 : -2; if (typeof a === 'number' && typeof b === 'number') return a - b; return String(a).localeCompare(String(b), 'en', { numeric: true }); }
  function sortable(t, H, R) {
    if (t.matches(GRID) || t.tBodies.length !== 1 || R.length < 3 || H.some(function (h) { return h.querySelector('button,a,select') || h.colSpan > 1; })) return false;
    return R.every(function (r) { return r.cells.length === H.length && !/\b(tot|total)\b/.test(r.className) && !/^total\b/i.test(r.cells[0].textContent.trim()) && !r.querySelector('td[rowspan],input:not([type=checkbox]),select,textarea'); });
  }
  function key(H) { return location.pathname + '|' + H.map(label).join('|'); }
  function sort(t, H, R) {
    var q = sorts[key(H)], b = t.tBodies[0]; if (!q) return;
    var x = R.map(function (r, i) { return { r: r, i: i, v: value(r.cells[q.i]) }; });
    x.sort(function (a, c) { var d = cmp(a.v, c.v); return (Math.abs(d) === 2 && (a.v === null || c.v === null) ? d : d * q.d) || a.i - c.i; });
    if (x.some(function (y, i) { return y.r !== R[i]; })) x.forEach(function (y) { b.appendChild(y.r); });
  }

  // ---------- column widths ----------
  function measure(t, H, R) {   // per column: the width with nothing wrapped, and the narrowest without breaking a word
    var r = R.filter(function (x) { return x.cells.length === H.length; })[0], g = function (c) { return c.getBoundingClientRect().width; }, nat, min;
    t.classList.add('tt-m1'); nat = [].map.call(r.cells, g); t.classList.remove('tt-m1');
    t.classList.add('tt-m2'); min = H.map(g); t.classList.remove('tt-m2');
    return { nat: nat.map(function (n, i) { return Math.ceil(Math.max(n, min[i])) + 1; }), min: min.map(Math.ceil),
      len: H.map(function (h, i) { return Math.max.apply(null, [1].concat(R.map(function (r) { return r.cells.length === H.length ? r.cells[i].textContent.length : 0; }))); }) };
  }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  /** Columns up to `short` px keep their full width; longer ones share what is left by the length of their text. null = no room. */
  function share(m, w, short) {
    var f = function (k) { return m.nat.map(function (n, i) { return n <= short ? n : Math.min(n, Math.max(m.min[i], Math.min(n, 110, short), k * Math.sqrt(m.len[i]))); }); };
    if (sum(f(0)) > w) return null;
    var lo = 0, hi = w; for (var j = 0; j < 30; j++) { var k = (lo + hi) / 2; if (sum(f(k)) > w) hi = k; else lo = k; } return f(lo);
  }
  function canFit(t, H, R) {
    return !t.matches(GRID) && !t.querySelector('colgroup:not(.tt-cols)') && t.tHead.rows.length === 2 && !H.some(function (h) { return h.colSpan > 1; }) && R.some(function (r) { return r.cells.length === H.length; }) &&
      !R.some(function (r) { return r.querySelector('td[rowspan],input:not([type=checkbox]),select,textarea'); });
  }
  function cols(t, ws) {
    var g = t.querySelector('colgroup.tt-cols'); if (!ws) { if (g) g.remove(); return; }
    if (!g) { g = document.createElement('colgroup'); g.className = 'tt-cols'; t.insertBefore(g, t.tHead); }
    while (g.children.length < ws.length) g.appendChild(document.createElement('col')); while (g.children.length > ws.length) g.lastChild.remove();
    ws.forEach(function (x, i) { g.children[i].style.width = x + 'px'; });
  }

  // ---------- layout ----------
  function room(t) {   // height left for the table below the page's own bars
    var h = document.querySelector('header'), top = h && /sticky|fixed/.test(getComputedStyle(h).position) ? h.offsetHeight : 0, n = document.getElementById('qhBot'), bot = n ? n.offsetHeight : 0;
    return Math.max(280, innerHeight - top - bot - 20);
  }
  function layout(t, force) {
    var box = t.ttBox; if (!t.isConnected) { all.delete(t); if (ro) { ro.unobserve(t); ro.unobserve(box); } return; }
    if (!box.clientWidth) return;
    var sig = box.clientWidth + 'x' + innerWidth + 'x' + room(t); if (!force && !t.ttDirty && t.ttSig === sig) return; t.ttDirty = false;
    var H = heads(t), R = rows(t), bar = t.ttS.parentNode, w = box.clientWidth;
    if (bar.colSpan !== H.length) bar.colSpan = H.length;
    clip(t);
    var ok = sortable(t, H, R), q = ok && sorts[key(H)];
    H.forEach(function (h, i) { var on = ok && label(h) !== '' && !h.querySelector('input'); cls(h, 'tt-s', on); if (on) { var a = q && q.i === i ? (q.d > 0 ? 'ascending' : 'descending') : 'none'; if (h.getAttribute('aria-sort') !== a) h.setAttribute('aria-sort', a); if (h.tabIndex !== 0) h.tabIndex = 0; } else if (h.hasAttribute('aria-sort')) h.removeAttribute('aria-sort'); });
    if (ok) sort(t, H, R);
    // the width it needs, from the widest layout to the tightest
    var was = t.className, sl = t.ttS; t.classList.remove('tt-tight', 'tt-slide', 'tt-cards', 'tt-fit'); t.style.removeProperty('width'); cols(t, null); t.style.removeProperty('--f2'); if (sl.style.width) sl.style.width = '0px';
    var over = function () { return t.offsetWidth > w + 1 || box.scrollWidth > w + 1; }, own = getComputedStyle(t.tHead).display === 'none', tight = false, slide = false, cards = false;
    var fit = null, wide = 0;
    if (!own && canFit(t, H, R)) {
      var m = measure(t, H, R), n = sum(m.nat);
      if (n > w) { tight = true; t.classList.add('tt-tight'); m = measure(t, H, R); n = sum(m.nat); }
      if (n <= w) fit = m.nat.map(function (x) { return x + (w - n) * x / n; });
      else fit = share(m, w, 130) || share(m, w, 90) || share(m, w, 60) || share(m, w, 0);
      if (!fit) { slide = true; fit = m.nat.map(function (x, i) { return Math.max(m.min[i], Math.min(x, 180)); }); wide = Math.ceil(sum(fit)); if (wide <= w) { slide = false; wide = 0; } }
    } else if (!own && over()) { tight = true; t.classList.add('tt-tight'); slide = over(); }
    if (slide && innerWidth <= PHONE && !t.matches(GRID) && R.every(function (r) { return !r.querySelector('td[rowspan],input:not([type=checkbox]),select,textarea'); }) && !H.some(function (h) { return h.querySelector('button,select'); })) { cards = true; slide = false; tight = false; fit = null; }
    if (cards) R.forEach(function (r) { if (r.cells.length === H.length) [].forEach.call(r.cells, function (c, i) {
      if (c.dataset.tl === undefined && label(H[i])) c.dataset.tl = label(H[i]); cls(c, 'tt-e', !c.textContent.trim() && !c.querySelector('input,button,svg,img')); }); });
    if (fit) { cols(t, fit); if (wide) set(t, 'width', wide + 'px'); } cls(t, 'tt-fit', !!fit); cls(t, 'tt-cards', cards); cls(t, 'tt-tight', tight); cls(t, 'tt-slide', slide);
    if (slide) {
      var a = H[0].offsetWidth, two = a < 60 && H[1], fw = a + (two ? H[1].offsetWidth : 0), fr = fw < w * .45, sw = box.scrollWidth;
      [H].concat(R.map(function (r) { return r.cells.length === H.length ? r.cells : []; })).forEach(function (c) { if (c[0]) cls(c[0], 'tt-f1', fr); if (c[1]) cls(c[1], 'tt-f2', fr && two); });
      if (two) t.style.setProperty('--f2', a + 'px');
      sl.style.width = w + 'px'; sl.max = sw - w; sl.style.setProperty('--tw', Math.max(48, Math.round(w * w / sw)) + 'px'); sl.value = box.scrollLeft;
    }
    // height: the whole screen below the page's bars; a dialog or a list that is meant to be short keeps its own
    if (!cards && !own && !box.closest('.dlg,.drw,.sheet,.oa-modal,.qhd,.tr-modal,.c2-modal')) { if (box.ttMax === undefined) { var m = parseFloat(getComputedStyle(box).maxHeight); box.ttMax = m && m < 440 ? 0 : 1; } if (box.ttMax) set(box, 'max-height', room(t) + 'px'); }
    else if (cards || own) set(box, 'max-height', 'none');
    if (H.length > 4) { var pg = t.closest('.wrap'); if (pg && !pg.closest('header')) cls(pg, 'tt-page', true); var la = t.closest('.lay'); if (la) cls(la, 'tt-lay', true); }
    clip(t); t.ttSig = box.clientWidth + 'x' + innerWidth + 'x' + room(t);
  }
  function run() { due = 0; [].forEach.call(document.querySelectorAll('table:not(.tt)'), setup); all.forEach(function (t) { layout(t); }); if (mo) mo.takeRecords(); }
  function changed(rec) { rec.forEach(function (r) { var t = r.target.closest && r.target.closest('.tt'); if (t) t.ttDirty = true; }); soon(); }
  function redo() { all.forEach(function (t) { t.ttDirty = true; }); soon(); }
  function soon() { if (!due) due = requestAnimationFrame(run); }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.tt-more');
    if (b) { e.preventDefault(); e.stopPropagation(); var on = b.previousSibling.classList.toggle('on'); b.textContent = on ? 'Less' : 'More'; return; }
    var h = e.target.closest && e.target.closest('th.tt-s'); if (h && !e.target.closest('button,a,input,[role=button]')) { e.stopPropagation(); flip(h); }
  }, true);
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('th.tt-s')) { e.preventDefault(); e.stopPropagation(); flip(e.target); } }, true);
  function flip(h) { var t = h.closest('table'), H = heads(t), i = H.indexOf(h), k = key(H), q = sorts[k]; sorts[k] = q && q.i === i ? { i: i, d: -q.d } : { i: i, d: 1 }; layout(t, true); if (mo) mo.takeRecords(); t.ttBox.scrollTop = 0; }

  var ro = window.ResizeObserver ? new ResizeObserver(soon) : null, mo = null;
  function start() { var s = document.createElement('style'); s.id = 'tt-css'; s.textContent = css; document.head.appendChild(s); sweep(document.body); new MutationObserver(function (rec) { rec.forEach(function (r) { if (r.type === 'characterData') signs(r.target); else r.addedNodes.forEach(sweep); }); }).observe(document.body, { childList: true, subtree: true, characterData: true }); mo = new MutationObserver(changed); mo.observe(document.body, { childList: true, subtree: true }); addEventListener('resize', soon); if (document.fonts && document.fonts.ready) document.fonts.ready.then(redo); run(); }
  window.QTables = { run: run };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
