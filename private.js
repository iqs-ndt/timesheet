/* Private daily logs (QT-1). For members whose profile says priv: each day is locked on the device with a phrase that only
 * they know, and the server keeps only the locked text. The phrase never leaves the device; the key made from it stays in
 * this browser (IndexedDB) and cannot be read out. Everybody else: every call goes straight through. */
window.QTSPrivate = (function () {
  'use strict';
  var Q = null, KEY = null, ST = null, mode = 'load', err = '', busy = false, moving = '', L = null, who = 'all', from = '';
  var ITER = 600000, CHECK = 'qts-private-check';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  function S() { return Q.S(); }
  function on() { return !!(Q && S().profile && S().profile.priv); }
  function partner() { return (S().profile || {}).partner || 'the other person'; }
  function fail(msg, code) { var e = new Error(msg); e.code = code || ''; return e; }

  // ---------- locking ----------
  function b64(buf) { var u = new Uint8Array(buf), s = ''; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
  function un(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  var enc = function (s) { return new TextEncoder().encode(s); };
  /** Capitals and double spaces do not matter, because phone keyboards add them. */
  function clean(p) { return String(p || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase(); }
  function makeKey(phrase, salt) {
    return crypto.subtle.importKey('raw', enc(clean(phrase)), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un(salt), iterations: ITER }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  /** label ties a locked text to its person and day, so that rows cannot be swapped. */
  function seal(key, label, obj) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv, additionalData: enc(label) }, key, enc(JSON.stringify(obj))).then(function (c) { return 'v1.' + b64(iv) + '.' + b64(c); });
  }
  function open(key, label, box) {
    var p = String(box).split('.');
    return Promise.resolve().then(function () { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(p[1]), additionalData: enc(label) }, key, un(p[2])); }).then(function (b) { return JSON.parse(new TextDecoder().decode(b)); });
  }

  // ---------- the key on this device ----------
  function db(rw, fn) {
    return new Promise(function (ok, no) {
      var r = indexedDB.open('qts-private', 1); r.onupgradeneeded = function () { r.result.createObjectStore('k'); }; r.onerror = function () { no(r.error); };
      r.onsuccess = function () { var t = r.result.transaction('k', rw ? 'readwrite' : 'readonly'), q = fn(t.objectStore('k')); t.oncomplete = function () { r.result.close(); ok(q && q.result); }; t.onerror = t.onabort = function () { r.result.close(); no(t.error); }; };
    });
  }
  function keep(key, salt) { var rec = { key: key, salt: salt, id: S().profile.id }; return db(true, function (s) { return s.put(rec, 'key'); }).catch(function () {}); }
  function forget() { KEY = null; return db(true, function (s) { return s.delete('key'); }).catch(function () {}); }
  var loaded = null;
  function load() {
    if (loaded) return loaded;
    if (!window.crypto || !crypto.subtle || !window.indexedDB) { mode = 'old'; return (loaded = Promise.resolve()); }
    return (loaded = db(false, function (s) { return s.get('key'); }).catch(function () { return null; }).then(function (r) {
      if (r && r.key && r.id === S().profile.id) { KEY = r; mode = 'open'; }
    }));
  }

  // ---------- server ----------
  function raw(a, x) { return Q.raw(a, x); }
  function need() { return load().then(function () { if (!KEY) throw fail('Type your private phrase first.', 'PV_LOCKED'); return KEY.key; }); }
  function list(a, b) {
    return need().then(function (key) {
      return raw('pvList', { from: a, to: b }).then(function (r) {
        return Promise.all(r.rows.map(function (x) {
          return open(key, x.id + '|' + x.date, x.box).then(function (e) { e.date = x.date; e.updatedAt = x.updatedAt; return { id: x.id, mine: x.id === r.me, date: x.date, e: e }; })
            .catch(function () { return { id: x.id, mine: x.id === r.me, date: x.date, e: null }; });
        }));
      });
    });
  }
  /** Stands in for the app's own calls. Same answers, but the log is locked before it leaves and opened after it arrives. */
  function api(action, x, direct) {
    if (!on() || !/^(save|get|history)$/.test(action)) return direct(action, x);
    if (action === 'save') {
      var e = x.entry, d = e.date; return need().then(function (key) { return seal(key, S().profile.id + '|' + d, e); }).then(function (box) { return raw('pvSave', { date: d, box: box }); })
        .then(function (r) { L = null; return { ok: true, saved: true, date: d, updatedAt: r.updatedAt, hours: e.hours }; });
    }
    if (action === 'get') return list(x.date, x.date).then(function (l) { var m = l.filter(function (r) { return r.mine && r.e; })[0]; return { ok: true, entry: m ? m.e : null }; });
    return list(Q.addDays(Q.today(), -((S().config || {}).editWindowDays || 30)), Q.today()).then(function (l) { return { ok: true, history: l.filter(function (r) { return r.mine && r.e; }).map(function (r) { return r.e; }) }; });
  }

  // ---------- start, phrase, past logs ----------
  function start() {
    if (!on()) return;
    load().then(function () {
      paint(); if (mode === 'old' || !navigator.onLine) return;
      return raw('pvState').then(function (r) {
        ST = r;
        if (!r.setup) { mode = 'new'; return forget(); }
        if (!KEY || KEY.salt !== r.setup.salt) { mode = 'locked'; return KEY && forget(); }
        mode = 'open'; if (r.old) return move();
      });
    }).catch(function () {}).then(paint);
  }
  function opened() { mode = 'open'; err = ''; L = null; paint(); Q.unlocked(); if (ST && ST.old) move(); }
  function setup(p) {
    var salt = b64(crypto.getRandomValues(new Uint8Array(16))), key;
    return makeKey(p, salt).then(function (k) { key = k; return seal(k, 'check', { t: CHECK }); }).then(function (c) { return raw('pvSetup', { salt: salt, check: c }); })
      .then(function (r) { ST = ST || {}; ST.setup = r.setup; KEY = { key: key, salt: salt }; return keep(key, salt); }).then(opened)
      .catch(function (e) { if (e.code !== 'PV_SET') throw e; return raw('pvState').then(function (r) { ST = r; mode = 'locked'; throw e; }); });
  }
  function unlock(p) {
    if (!ST || !ST.setup) throw fail('Please connect to the internet and try again.');
    var s = ST.setup, key;
    return makeKey(p, s.salt).then(function (k) { key = k; return open(k, 'check', s.check); }).catch(function () { throw fail('That is not the phrase. Please check the spelling.'); })
      .then(function () { KEY = { key: key, salt: s.salt }; return keep(key, s.salt); }).then(opened);
  }
  /** Lock the past logs, read the locked copies back, and only then let the server empty the readable rows. */
  function move() {
    if (moving === 'run') return Promise.resolve(); moving = 'run'; paint();
    var id = S().profile.id, key = KEY.key, rows, same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
    return raw('pvOld').then(function (r) {
      rows = r.rows; var c = Promise.resolve();
      for (var i = 0; i < rows.length; i += 25) (function (part) {
        c = c.then(function () { return Promise.all(part.map(function (e) { return seal(key, id + '|' + e.date, e).then(function (b) { return { date: e.date, box: b }; }); })); }).then(function (items) { return raw('pvPut', { items: items }); });
      })(rows.slice(i, i + 25));
      return c;
    }).then(function () {
      if (!rows.length) return;
      var ds = rows.map(function (e) { return e.date; }).sort();
      return raw('pvList', { from: ds[0], to: ds[ds.length - 1] }).then(function (r) {
        var got = {}; r.rows.forEach(function (x) { if (x.id === id) got[x.date] = x; });
        return Promise.all(rows.map(function (e) {
          var x = got[e.date]; if (!x) return null;
          return open(key, id + '|' + e.date, x.box).then(function (v) { return same(v, e) || Date.parse(x.updatedAt) > Date.parse(e.updatedAt) ? e.date : null; }).catch(function () { return null; });
        }));
      }).then(function (ok) { ok = ok.filter(Boolean); if (ok.length) return raw('pvDrop', { dates: ok }); });
    }).then(function () { return raw('pvState'); }).then(function (r) { ST = r; moving = r.old ? 'bad' : ''; L = null; Q.unlocked(); if (!r.old && rows.length) Q.toast(rows.length + ' past day' + (rows.length === 1 ? ' is' : 's are') + ' now private'); })
      .catch(function () { moving = 'bad'; }).then(paint);
  }

  // ---------- screens ----------
  function box(id, label) { return '<label for="' + id + '">' + label + '</label><input id="' + id + '" class="pv-in" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="120">'; }
  var show = '<label class="pv-ck"><input type="checkbox" data-pv="show"> Show what I type</label>';
  function html() {
    var P = esc(partner()), e = err ? '<p class="pv-er" role="alert">' + esc(err) + '</p>' : '', b = function (t, a) { return '<button type="button" class="cobtn" data-pv="' + a + '"' + (busy ? ' disabled' : '') + '>' + (busy ? 'One moment…' : t) + '</button>'; };
    if (mode === 'old') return '<h3>Private log</h3><p>This browser is too old to lock your log. Please update it, or use another phone or computer.</p>';
    if (mode === 'load') return '<h3>Private log</h3><p>' + (navigator.onLine ? 'Checking your private phrase…' : 'Connect to the internet once to open your private log.') + '</p>';
    if (mode === 'new') return '<h3>Set your private phrase</h3><p>Your log can be read only by you and ' + P + '. Choose one phrase for both of you, for example four words that do not belong together. Tell it to ' + P + ' in person.</p>' + box('pvA', 'Private phrase (at least 12 letters)') + box('pvB', 'The same phrase again') + show +
      '<p><b>Nobody can look it up or reset it. If you both forget it, the logs cannot be opened again.</b></p><label class="pv-ck"><input type="checkbox" id="pvC"> I have written it down in a safe place</label>' + e + b('Set the phrase', 'set');
    if (mode === 'locked') return '<h3>Type your private phrase</h3><p>It is the phrase you share with ' + P + '. You type it once on each phone or computer.</p>' + box('pvA', 'Private phrase') + show + e + b('Open my log', 'open');
    return '<h3>Private log</h3><p>Only you and ' + P + ' can read this. It is locked on your device before it is sent.</p>' + (moving === 'run' ? '<p role="status"><b>Making your past logs private. Please keep the app open.</b></p>' : moving === 'bad' ? '<p class="pv-er" role="alert">Your past logs could not all be made private yet.</p><button type="button" class="cobtn" data-pv="move">Try again</button>' : '');
  }
  var drawn = {};
  function paint() {
    if (!Q) return; var is = on();
    ['pvLog', 'pvHist', 'pvOur'].forEach(function (id) {
      var el = $(id); if (!el) return; el.hidden = !is || (id !== 'pvLog' && mode === 'open' && !moving); var h = is ? html() : ''; if (drawn[id] === h) return;
      var v = {}; [].forEach.call(el.querySelectorAll('input[id]'), function (i) { v[i.id] = i.type === 'checkbox' ? i.checked : i.value; });
      el.innerHTML = h; drawn[id] = h; [].forEach.call(el.querySelectorAll('input[id]'), function (i) { if (i.id in v) { if (i.type === 'checkbox') i.checked = v[i.id]; else i.value = v[i.id]; } });
    });
    if (is && Q.tab() === 'priv') our();
  }
  function act(a, el) {
    var v = function (id) { var i = el.querySelector('#' + id); return i ? (i.type === 'checkbox' ? i.checked : i.value) : ''; };
    if (a === 'move') return move();
    if (busy) return; var p = v('pvA'); err = '';
    if (a === 'set') {
      if (clean(p).length < 12) err = 'Please use at least 12 letters.'; else if (clean(p) !== clean(v('pvB'))) err = 'The two phrases are not the same.'; else if (!v('pvC')) err = 'Please write the phrase down first, then tick the box.';
    } else if (!clean(p)) err = 'Please type the phrase.';
    if (err) return paint();
    busy = true; paint();
    Promise.resolve().then(function () { return a === 'set' ? setup(p) : unlock(p); }).catch(function (e) { err = e.network ? 'No connection. Please try again.' : e.message; }).then(function () { busy = false; paint(); });
  }
  function clock(t) { var p = String(t).split(':'), h = +p[0]; return (h % 12 || 12) + (p[1] !== '00' ? ':' + p[1] : '') + (h < 12 ? ' am' : ' pm'); }
  function day(r) {
    var me = S().profile, nm = r.mine ? String(me.name).split(/\s+/)[0] : partner(), e = r.e, h = '<details class="pv-d"><summary><b>' + esc(Q.pretty(r.date, true)) + '</b><span class="pv-w' + (r.mine ? ' me' : '') + '">' + esc(nm) + '</span>';
    if (!e) return h + '<span>Cannot be opened</span></summary><p>This day was locked with another phrase.</p></details>';
    var off = /^(leave|comp)/i.test(e.type), t = off && e.half ? (e.workType || 'Office') + ' + half day leave' : off ? 'Leave' : e.type, m = e.map || {};
    h += '<span>' + esc(t) + (off && !e.half ? '' : ' · ' + esc(Math.round((+e.hours || 0) * 100) / 100) + ' h') + '</span></summary>';
    if (e.dayText) h += '<div class="pv-s"><b>Full day</b><span>' + esc(e.dayText) + '</span></div>';
    var at = function (k) { return ((+k.split(':')[0] * 60 + +k.split(':')[1]) + 1020) % 1440; };   // the log day starts at 7 am
    Object.keys(m).sort(function (a, b) { return at(a) - at(b); }).forEach(function (k) { if (String(m[k]).trim()) h += '<div class="pv-s"><b>' + clock(k) + '</b><span>' + esc(m[k]) + '</span></div>'; });
    if (e.invoiceable) h += '<div class="pv-s"><b>Invoiceable</b><span>' + (e.invoiceable === 'Yes' ? (e.work || []).map(function (w) { return esc(w.md) + ' man-day · ' + esc(w.note); }).join('<br>') || 'Yes' : 'No') + '</span></div>';
    if (e.summary) h += '<div class="pv-s"><b>Note</b><span>' + esc(e.summary) + '</span></div>';
    return h + (r.mine && r.date >= Q.addDays(Q.today(), -((S().config || {}).editWindowDays || 30)) ? '<button type="button" class="cobtn alt" data-pv="edit" data-d="' + r.date + '">Edit this day</button>' : '') + '</details>';
  }
  var asked = false, lerr = '';
  function our(fresh) {
    var el = $('pvList'); if (!el) return; if (mode !== 'open') { el.innerHTML = ''; return; }
    if (!from) from = Q.addDays(Q.today(), -30);
    if ((fresh || !L) && !asked) {
      asked = true; lerr = ''; list(from, Q.today()).then(function (l) { L = l.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : a.mine ? -1 : 1; }); }).catch(function (e) { lerr = e.network ? 'Connect to the internet to see the logs.' : e.message; }).then(function () { asked = false; if (Q.tab() === 'priv') draw(); });
    }
    draw();
  }
  function draw() {
    var el = $('pvList'), seg = [['all', 'Both'], ['me', 'Mine'], ['you', partner()]], l = (L || []).filter(function (r) { return who === 'all' || (who === 'me') === r.mine; });
    el.innerHTML = '<div class="seg">' + seg.map(function (x) { return '<button type="button" data-pv="who" data-d="' + x[0] + '"' + (who === x[0] ? ' class="on"' : '') + '>' + esc(x[1]) + '</button>'; }).join('') + '</div>' +
      (lerr ? '<p class="pv-er">' + esc(lerr) + '</p>' : !L ? '<p class="muted">Opening the logs…</p>' : '<div class="card pv-l">' + (l.map(day).join('') || '<p class="muted">Nothing submitted since ' + esc(Q.pretty(from, true)) + '.</p>') + '</div><button type="button" class="cobtn alt" data-pv="older">Show older days</button>');
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-pv]'); if (!b || !Q) return; var a = b.dataset.pv, d = b.dataset.d;
    if (a === 'show') { var c = b.closest('.pv'); [].forEach.call(c.querySelectorAll('.pv-in'), function (i) { i.classList.toggle('on', b.checked); }); return; }
    if (a === 'who') { who = d; return draw(); } if (a === 'edit') return Q.openDay(d);
    if (a === 'older') { from = Q.addDays(from, -90); L = null; return our(true); }
    act(a, b.closest('.pv'));
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.classList && ev.target.classList.contains('pv-in')) { var b = ev.target.closest('.pv').querySelector('button[data-pv]'); if (b) b.click(); } });

  return { attach: function (q) { Q = q; }, api: api, start: start, paint: paint, on: on, show: function () { paint(); our(true); },
    locked: function () { return on() && mode !== 'open'; }, partner: partner };
})();
