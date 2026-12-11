/* Consultancy II form kit: draws the prerequisite-form questions and reads the answers back.
 * Used by the customer page (c2-form.html) and by the answer editor in the Procedures tab (consult.js).
 * Field types follow ERPNext names: Data, Small Text, Text, Int, Float, Date, Select, Multi Select, Check, Table, Attach Image. */
(function () {
  if (window.C2F) return;
  var css = '' +
    '.c2f-q{margin:0 0 14px}.c2f-q>label{display:block;font-weight:700;font-size:14px;color:#0e2841;margin:0 0 4px}.c2f-q>label i{color:#b23b2e;font-style:normal}' +
    '.c2f-q .c2f-d{font-size:13px;color:#5a6a7a;margin:-2px 0 5px}' +
    '.c2f-q input[type=text],.c2f-q input[type=number],.c2f-q input[type=date],.c2f-q select,.c2f-q textarea{width:100%;border:1px solid #c5ced8;border-radius:9px;padding:9px 11px;font:inherit;font-size:16px;background:#fff;color:#1f2f3f;min-height:42px;box-sizing:border-box}' +
    '.c2f-q textarea{min-height:76px;resize:vertical}.c2f-q textarea.c2f-long{min-height:120px}' +
    '.c2f-chips{display:flex;flex-wrap:wrap;gap:8px}.c2f-chips label{display:flex;align-items:center;gap:6px;border:1px solid #c5ced8;border-radius:99px;padding:6px 12px;font-size:15px;cursor:pointer;background:#fff;font-weight:400;color:#1f2f3f;margin:0}' +
    '.c2f-chips label.on{background:#0e2841;color:#fff;border-color:#0e2841}.c2f-chips input{display:none}' +
    '.c2f-chk{display:flex;align-items:center;gap:8px;font-size:15px}.c2f-chk input{width:22px;height:22px}' +
    '.c2f-tbl{overflow-x:auto}.c2f-tbl table{width:100%;border-collapse:collapse;min-width:420px}.c2f-tbl th{font-size:12px;color:#5a6a7a;text-align:left;padding:4px;font-weight:700}' +
    '.c2f-tbl td{padding:3px}.c2f-tbl input{width:100%;border:1px solid #c5ced8;border-radius:7px;padding:7px 8px;font:inherit;font-size:15px;min-height:38px;box-sizing:border-box}' +
    '.c2f-tbl .c2f-x{border:0;background:none;color:#b23b2e;font-size:20px;cursor:pointer;padding:0 6px}.c2f-add{border:1px dashed #8aa0b4;background:#fff;color:#0e2841;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer;margin-top:6px;font:inherit;font-size:14px}' +
    '.c2f-q .miss,.c2f-q.miss input,.c2f-q.miss select,.c2f-q.miss textarea{border-color:#e97132!important;background:#fff8f3}.c2f-q.miss>label{color:#b85a1c}' +
    '.c2f-logo{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.c2f-logo img{max-height:56px;max-width:180px;border:1px solid #dde3ea;border-radius:6px;padding:4px;background:#fff}';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function opts(f) { return String(f.options || '').split(/\n|\|/).map(function (s) { return s.trim(); }).filter(String); }
  function colKey(l) { return String(l || '').trim().toUpperCase().replace(/[^A-Z0-9_.:]+/g, '_').replace(/^_+|_+$/g, ''); }
  function cols(f) { return opts(f).map(function (l) { return { label: l, key: colKey(l) }; }); }
  function req(f) { return f.reqd === true || f.reqd === 1 || f.reqd === '1'; }
  function tRow(f, r) {
    return '<tr>' + cols(f).map(function (c) { return '<td><input type="text" data-col="' + c.key + '" value="' + esc((r || {})[c.key]) + '" aria-label="' + esc(c.label) + '"></td>'; }).join('') +
      '<td style="width:30px"><button type="button" class="c2f-x" data-c2fdel title="Remove row">×</button></td></tr>';
  }
  function input(f, v, id) {
    var t = f.fieldtype, a = ' id="' + id + '" data-c2f="' + esc(f.fieldname) + '"';
    if (t === 'Small Text' || t === 'Text') return '<textarea' + a + (t === 'Text' ? ' class="c2f-long" placeholder="One step per line"' : '') + '>' + esc(v) + '</textarea>';
    if (t === 'Int' || t === 'Float') return '<input type="number"' + a + ' value="' + esc(v) + '"' + (t === 'Int' ? ' step="1"' : ' step="any"') + '>';
    if (t === 'Date') return '<input type="date"' + a + ' value="' + esc(v) + '">';
    if (t === 'Select') return '<select' + a + '><option value="">Select…</option>' + opts(f).map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    if (t === 'Multi Select') { var have = Array.isArray(v) ? v : String(v || '').split(/\s*,\s*/); return '<div class="c2f-chips"' + a + '>' + opts(f).map(function (o) { var on = have.indexOf(o) >= 0; return '<label class="' + (on ? 'on' : '') + '"><input type="checkbox" value="' + esc(o) + '"' + (on ? ' checked' : '') + '>' + esc(o) + '</label>'; }).join('') + '</div>'; }
    if (t === 'Check') return '<label class="c2f-chk"><input type="checkbox"' + a + (v === 'Yes' || v === true ? ' checked' : '') + '> Yes</label>';
    if (t === 'Table') { var rows = Array.isArray(v) && v.length ? v : [{}, {}]; return '<div class="c2f-tbl"' + a + '><table><thead><tr>' + cols(f).map(function (c) { return '<th>' + esc(c.label) + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' + rows.map(function (r) { return tRow(f, r); }).join('') + '</tbody></table><button type="button" class="c2f-add" data-c2fadd>+ Add row</button></div>'; }
    if (t === 'Attach Image') return '<div class="c2f-logo"' + a + '><input type="file" accept="image/png,image/jpeg" data-c2flogo><img hidden alt=""><span class="c2f-d" data-c2fname>' + esc(v || '') + '</span></div>';
    return '<input type="text"' + a + ' value="' + esc(v) + '">';
  }
  var uid = 0;
  /** HTML for a list of fields. vals: { fieldname: value }. */
  function html(fields, vals) {
    vals = vals || {};
    return fields.map(function (f) {
      var id = 'c2f' + (++uid);
      return '<div class="c2f-q" data-q="' + esc(f.fieldname) + '"><label for="' + id + '">' + esc(f.label) + (req(f) ? ' <i>*</i>' : '') + '</label>' + (f.description ? '<div class="c2f-d">' + esc(f.description) + '</div>' : '') + input(f, vals[f.fieldname], id) + '</div>';
    }).join('');
  }
  function read(root, fields) {
    var out = {};
    fields.forEach(function (f) {
      var el = root.querySelector('[data-c2f="' + f.fieldname + '"]'); if (!el) return;
      var t = f.fieldtype;
      if (t === 'Multi Select') out[f.fieldname] = Array.prototype.map.call(el.querySelectorAll('input:checked'), function (i) { return i.value; });
      else if (t === 'Check') out[f.fieldname] = el.checked ? 'Yes' : 'No';
      else if (t === 'Table') out[f.fieldname] = Array.prototype.map.call(el.querySelectorAll('tbody tr'), function (tr) { var o = {}; Array.prototype.forEach.call(tr.querySelectorAll('input'), function (i) { o[i.dataset.col] = i.value.trim(); }); return o; }).filter(function (o) { return Object.keys(o).some(function (k) { return o[k]; }); });
      else if (t === 'Attach Image') { }
      else out[f.fieldname] = el.value.trim();
    });
    return out;
  }
  /** Marks required questions that are empty; returns their labels. */
  function missing(root, fields, vals) {
    var miss = [];
    fields.forEach(function (f) {
      var q = root.querySelector('[data-q="' + f.fieldname + '"]'), v = vals[f.fieldname];
      var empty = f.fieldtype !== 'Attach Image' && req(f) && (v == null || v === '' || (Array.isArray(v) && !v.length));
      if (q) q.classList.toggle('miss', empty);
      if (empty) miss.push(f.label);
    });
    return miss;
  }
  function wire(root) {
    if (root.dataset.c2fw) return; root.dataset.c2fw = '1';
    root.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('[data-c2fadd]')) { var box = t.closest('.c2f-tbl'), f = { options: Array.prototype.map.call(box.querySelectorAll('th'), function (th) { return th.textContent; }).filter(String).join('\n') }; box.querySelector('tbody').insertAdjacentHTML('beforeend', tRow(f, {})); var ins = box.querySelectorAll('tbody tr:last-child input'); if (ins[0]) ins[0].focus(); }
      else if (t.closest('[data-c2fdel]')) { var tr = t.closest('tr'), tb = tr.parentNode; if (tb.children.length > 1) tr.remove(); else Array.prototype.forEach.call(tr.querySelectorAll('input'), function (i) { i.value = ''; }); }
    });
    root.addEventListener('change', function (e) { var l = e.target.closest('.c2f-chips label'); if (l) l.classList.toggle('on', e.target.checked); var q = e.target.closest('.c2f-q.miss'); if (q) q.classList.remove('miss'); });
    root.addEventListener('input', function (e) { var q = e.target.closest('.c2f-q.miss'); if (q) q.classList.remove('miss'); });
  }
  function inject() { if (document.getElementById('c2f-css')) return; var s = document.createElement('style'); s.id = 'c2f-css'; s.textContent = css; document.head.appendChild(s); }
  /** Groups common fields by section, in form order. */
  function sections(fields) {
    var out = [], idx = {};
    fields.forEach(function (f) { if (f.method) return; if (idx[f.section] == null) { idx[f.section] = out.length; out.push({ name: f.section, fields: [] }); } out[idx[f.section]].fields.push(f); });
    return out;
  }
  /** Plain-text value for showing an answer. */
  function show(f, v) {
    if (v == null || v === '') return '';
    if (f.fieldtype === 'Multi Select') return (v || []).join(', ');
    if (f.fieldtype === 'Table') return (v || []).map(function (r) { return cols(f).map(function (c) { return r[c.key]; }).filter(String).join(' · '); }).join('\n');
    return String(v);
  }
  window.C2F = { html: html, read: read, missing: missing, wire: wire, inject: inject, sections: sections, show: show, cols: cols, opts: opts, esc: esc, colKey: colKey };
})();
