// QInsight Daily Log: offline support.
// Bump VERSION whenever you upload changed app files, so phones pick up the new version.
var VERSION = 'qts-v33';
var SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './logo.png', './claims.js', './tips.js', './loader.js', './hd-widget.js'];

self.addEventListener('install', function (e) {
  // cache: 'reload' skips the browser's own HTTP cache, so a new version never stores an old copy of the app
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// The app page and its scripts: latest version from the network when online (waiting up to 5 s),
// the saved copy when offline. Images and other files: saved copy first, refreshed in the background.
// Calls to the Google backend are never cached; they go straight to the network.
self.addEventListener('fetch', function (e) {
  var req = e.request;
  var u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== self.location.origin) return;
  if (/(review|admin|compoff|accounts|leave|helpdesk|modules|leadership)\.html$/.test(u.pathname)) return;   // approval pages and admin portal: always live, never cached
  var page = req.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname);
  var key = page ? './index.html' : req;
  var fresh = page || /\.(js|webmanifest)$/.test(u.pathname);
  e.respondWith(caches.open(VERSION).then(function (cache) {
    var net = fetch(req, fresh ? { cache: 'no-cache' } : undefined).then(function (res) {
      if (res && res.ok) cache.put(key, res.clone());
      return res;
    });
    var saved = cache.match(key, { ignoreSearch: true });
    if (!fresh) return saved.then(function (hit) { net.catch(function () {}); return hit || net; });
    return new Promise(function (resolve) {
      var done = false;
      var fallback = function () { saved.then(function (hit) { if (!done) { done = true; resolve(hit || net); } }); };
      var t = setTimeout(fallback, 5000);
      net.then(function (res) { if (!done) { done = true; clearTimeout(t); resolve(res); } }, function () { clearTimeout(t); fallback(); });
    }).then(function (r) { return r || saved.then(function (hit) { return hit || cache.match('./index.html'); }); });
  }));
});
// QInsight Daily Log: offline support.
// Bump VERSION whenever you upload changed app files, so phones pick up the new version.
var VERSION = 'qts-v32';
var SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './logo.png', './claims.js', './tips.js', './loader.js', './hd-widget.js'];

self.addEventListener('install', function (e) {
  // cache: 'reload' skips the browser's own HTTP cache, so a new version never stores an old copy of the app
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// The app page and its scripts: latest version from the network when online (waiting up to 5 s),
// the saved copy when offline. Images and other files: saved copy first, refreshed in the background.
// Calls to the Google backend are never cached; they go straight to the network.
self.addEventListener('fetch', function (e) {
  var req = e.request;
  var u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== self.location.origin) return;
  if (/(review|admin|compoff|accounts|leave|helpdesk|modules)\.html$/.test(u.pathname)) return;   // approval pages and admin portal: always live, never cached
  var page = req.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname);
  var key = page ? './index.html' : req;
  var fresh = page || /\.(js|webmanifest)$/.test(u.pathname);
  e.respondWith(caches.open(VERSION).then(function (cache) {
    var net = fetch(req, fresh ? { cache: 'no-cache' } : undefined).then(function (res) {
      if (res && res.ok) cache.put(key, res.clone());
      return res;
    });
    var saved = cache.match(key, { ignoreSearch: true });
    if (!fresh) return saved.then(function (hit) { net.catch(function () {}); return hit || net; });
    return new Promise(function (resolve) {
      var done = false;
      var fallback = function () { saved.then(function (hit) { if (!done) { done = true; resolve(hit || net); } }); };
      var t = setTimeout(fallback, 5000);
      net.then(function (res) { if (!done) { done = true; clearTimeout(t); resolve(res); } }, function () { clearTimeout(t); fallback(); });
    }).then(function (r) { return r || saved.then(function (hit) { return hit || cache.match('./index.html'); }); });
  }));
});
