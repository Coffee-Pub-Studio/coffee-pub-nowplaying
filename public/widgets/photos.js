/*
 * Photos for displays: the list of a profile's photos (/api/photos), the pictures themselves (/api/photo), and the
 * Photo widget. The Photos background (public/scenes/photos.js) uses the same feed.
 *
 * Pictures are fetched with the display's device token (a header, so it never sits in a URL) and shown from blob URLs.
 *
 *   NPPhotos.env = { api: function(path){ return url; }, token: function(){ return deviceToken; } }   (index.html)
 *   var f = NPPhotos.feed('all');  f.next(width).then(function(p){ p.url, p.w, p.h; ... p.done(); })
 *   var w = NPPhotos.mountWidget(el, { set, secs, frame, lite });  w.update(opts);  w.unmount();
 */
(function () {
  var env = { api: function (p) { return p; }, token: function () { return ''; } };
  function hdr() { var o = {}; try { var t = env.token && env.token(); if (t) o['X-Device-Token'] = t; } catch (e) {} return o; }
  function url(p) { return env.api ? env.api(p) : p; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // One list per photo set, shared by every user of it, reloaded every 20 minutes. Photos come in a shuffled order
  // and every photo is shown once before any repeats.
  var FEEDS = {};
  function feed(set) {
    set = set || 'all';
    if (FEEDS[set]) return FEEDS[set];
    var F = { set: set, list: [], order: [], at: 0, busy: null, status: 'loading' };
    function load() {
      if (F.busy) return F.busy;
      F.busy = fetch(url('/api/photos?set=' + encodeURIComponent(set)), { cache: 'no-store', credentials: 'same-origin', headers: hdr() })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          F.list = (d && d.photos) || []; F.status = (d && d.status) || 'empty'; F.at = Date.now();
          var ids = {}; F.list.forEach(function (p) { ids[p.id] = 1; });
          F.order = F.order.filter(function (id) { return ids[id]; });
        })
        .catch(function () { F.status = F.list.length ? 'ok' : 'error'; F.at = Date.now(); })
        .then(function () { F.busy = null; });
      return F.busy;
    }
    F.next = function (w) {
      var ready = (!F.at || Date.now() - F.at > 20 * 60 * 1000) ? load() : Promise.resolve();
      return ready.then(function () {
        if (!F.list.length) return null;
        if (!F.order.length) F.order = shuffle(F.list.map(function (p) { return p.id; }));
        var id = F.order.shift(), meta = null;
        F.list.forEach(function (p) { if (p.id === id) meta = p; });
        var q = '/api/photo?id=' + encodeURIComponent(id) + '&w=' + Math.round(Math.min(3840, Math.max(320, w || 1920)));
        return fetch(url(q), { credentials: 'same-origin', headers: hdr() })
          .then(function (r) { if (!r.ok) throw new Error('photo ' + r.status); return r.blob(); })
          .then(function (b) {
            var u = URL.createObjectURL(b);
            return new Promise(function (res) {
              var im = new Image();
              im.onload = function () { res({ id: id, url: u, w: im.naturalWidth, h: im.naturalHeight, date: (meta && meta.date) || '', done: function () { URL.revokeObjectURL(u); } }); };
              im.onerror = function () { URL.revokeObjectURL(u); res(null); };
              im.src = u;
            });
          })
          .catch(function () { return null; });
      });
    };
    F.reload = function () { F.at = 0; };
    FEEDS[set] = F;
    return F;
  }

  // ---- Photo widget: one photo at a time, centred in its slot, cross-fading to the next ----
  var CSS = '.npph{position:relative;width:100%;height:100%;overflow:hidden}' +
    '.npph .pf{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);opacity:0;transition:opacity 1.2s ease;box-sizing:border-box}' +
    '.npph .pf.on{opacity:1}.npph .pf img{display:block;width:100%;height:100%;object-fit:cover}' +
    '.npph.print .pf{background:#f7f4ee;padding:calc(var(--pb,12px));padding-bottom:calc(var(--pb,12px)*3.2);box-shadow:0 1.2vmin 3.5vmin rgba(0,0,0,.55),0 .2vmin .6vmin rgba(0,0,0,.4)}' +
    '.npph.none .pf{box-shadow:0 1vmin 3vmin rgba(0,0,0,.45)}' +
    '.npph .pmsg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;color:rgba(255,255,255,.75);font:500 calc(var(--fu,8px)*4)/1.3 system-ui,sans-serif;padding:8%}' +
    '.lite .npph .pf{transition:none}';
  function css() { if (document.getElementById('npph-css')) return; var s = document.createElement('style'); s.id = 'npph-css'; s.textContent = CSS; document.head.appendChild(s); }

  function mountWidget(el, o) {
    css();
    var W = { o: o || {}, cur: null, timer: 0, gen: 0, dead: false };
    el.innerHTML = '';
    var box = document.createElement('div'); el.appendChild(box);
    var msg = document.createElement('div'); msg.className = 'pmsg'; msg.style.display = 'none'; box.appendChild(msg);
    function cls() { box.className = 'npph ' + (W.o.frame === 'none' ? 'none' : 'print'); }
    function fit(pf, p) {
      var bw = el.clientWidth, bh = el.clientHeight; if (!bw || !bh || !p) return;
      var print = W.o.frame !== 'none', pad = print ? Math.round(Math.min(bw, bh) * 0.025) : 0;
      var extraW = pad * 2, extraH = print ? pad * 4.2 : 0;
      var k = Math.min((bw * 0.9 - extraW) / p.w, (bh * 0.9 - extraH) / p.h);
      var iw = Math.max(10, Math.floor(p.w * k)), ih = Math.max(10, Math.floor(p.h * k));
      pf.style.setProperty('--pb', pad + 'px');
      pf.style.width = (iw + extraW) + 'px'; pf.style.height = (ih + extraH) + 'px';
    }
    function show(p) {
      if (W.dead) { if (p) p.done(); return; }
      if (!p) { msg.textContent = 'No photos yet. Add some on Settings > Connections > Photos.'; msg.style.display = W.cur ? 'none' : ''; return; }
      msg.style.display = 'none';
      var pf = document.createElement('div'); pf.className = 'pf';
      var im = document.createElement('img'); im.alt = ''; im.src = p.url; pf.appendChild(im);
      box.appendChild(pf); pf._p = p; fit(pf, p);
      void pf.offsetWidth; pf.classList.add('on');
      var old = W.cur; W.cur = pf;
      if (old) { old.classList.remove('on'); setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); if (old._p) old._p.done(); }, 1400); }
    }
    function step() {
      var g = ++W.gen, w = Math.round(Math.max(el.clientWidth, el.clientHeight) * (window.devicePixelRatio || 1));
      feed(W.o.set).next(Math.min(w || 1280, 2560)).then(function (p) { if (g !== W.gen) { if (p) p.done(); return; } show(p); });
    }
    function start() {
      if (W.timer) clearInterval(W.timer);
      cls(); step();
      W.timer = setInterval(function () { if (el.offsetParent !== null) step(); }, Math.max(10, W.o.secs || 30) * 1000);
    }
    var ro = null;
    if (window.ResizeObserver) { try { ro = new ResizeObserver(function () { if (W.cur) fit(W.cur, W.cur._p); }); ro.observe(el); } catch (e) {} }
    start();
    return {
      update: function (n) {
        n = n || {}; var again = n.set !== W.o.set || n.secs !== W.o.secs; W.o = n; cls();
        if (W.cur) fit(W.cur, W.cur._p);
        if (again) start();
      },
      fit: function () { if (W.cur) fit(W.cur, W.cur._p); },
      unmount: function () {
        W.dead = true; W.gen++; if (W.timer) clearInterval(W.timer); if (ro) ro.disconnect();
        [].slice.call(box.querySelectorAll('.pf')).forEach(function (pf) { if (pf._p) pf._p.done(); });
        el.innerHTML = '';
      }
    };
  }

  window.NPPhotos = { env: env, feed: feed, mountWidget: mountWidget, setEnv: function (e) { if (e) { env.api = e.api || env.api; env.token = e.token || env.token; } } };
})();
