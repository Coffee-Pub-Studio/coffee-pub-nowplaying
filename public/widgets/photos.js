/*
 * Photos for displays: the list of a profile's photos (/api/photos), the pictures themselves (/api/photo), and the
 * Photo widget. The Photos background (public/scenes/photos.js) uses the same feed.
 *
 * Pictures are fetched with the display's device token (a header, so it never sits in a URL) and shown from blob URLs.
 *
 *   NPPhotos.env = { api: function(path){ return url; }, token: function(){ return deviceToken; } }   (index.html)
 *   var f = NPPhotos.feed('all');  f.next(width).then(function(p){ p.url, p.w, p.h; ... p.done(); })
 *   var w = NPPhotos.mountWidget(el, { set, secs, count, arr, anim, fit, frame, lite, bg });  w.update(opts);  w.unmount();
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

  // ---- Photo wall: the Photo widget, and (filling the screen) the Photos background ----
  // o: { set, secs (time between changes), count (photos at once), arr grid|mosaic|askew|strip, anim fade|slide|zoom|
  //      flip|drop|none, fit fill|fit, frame print|none, lite, bg (true = the Photos background) }
  // With several photos, one of them changes every `secs`, in turn, so the wall is never all new at once.
  var CSS = '.npph{position:relative;width:100%;height:100%;overflow:hidden}' +
    '.npph .tl{position:absolute;box-sizing:border-box;perspective:1400px}' +
    '.npph.r .tl{overflow:hidden}' +
    '.npph .pf{position:absolute;box-sizing:border-box;overflow:hidden;backface-visibility:hidden;will-change:transform,opacity}' +
    '.npph .pf img{display:block;width:100%;height:100%;object-fit:cover;transform-origin:50% 50%}' +
    '.npph .pf .bk{position:absolute;inset:-8%;background-size:cover;background-position:center;filter:blur(30px) brightness(.55)}' +
    '.npph .pf.fitin img{position:relative;object-fit:contain}' +
    '.npph.print .pf{background:#f7f4ee;padding:var(--pb,10px);padding-bottom:calc(var(--pb,10px)*3.2);box-shadow:0 1.2vmin 3.5vmin rgba(0,0,0,.55),0 .2vmin .6vmin rgba(0,0,0,.4)}' +
    '.npph.none:not(.bg) .pf{box-shadow:0 1vmin 3vmin rgba(0,0,0,.45)}' +
    '.npph .pmsg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;color:rgba(255,255,255,.75);font:500 calc(var(--fu,8px)*4)/1.3 system-ui,sans-serif;padding:8%}' +
    '.npph.bg .pmsg{align-items:flex-end;padding-bottom:6vh;font-size:2.2vmin;color:rgba(255,255,255,.6)}' +
    '@keyframes npzA{from{transform:scale(1.02) translate(0,0)}to{transform:scale(1.15) translate(-2.5%,-1.5%)}}' +
    '@keyframes npzB{from{transform:scale(1.15) translate(2%,1.5%)}to{transform:scale(1.02) translate(0,0)}}' +
    '@keyframes npzC{from{transform:scale(1.03) translate(2%,-1%)}to{transform:scale(1.14) translate(-1.5%,1.5%)}}' +
    '@keyframes npzD{from{transform:scale(1.13) translate(-2%,0)}to{transform:scale(1.03) translate(1.5%,-1%)}}';
  function css() { if (document.getElementById('npph-css')) return; var s = document.createElement('style'); s.id = 'npph-css'; s.textContent = CSS; document.head.appendChild(s); }
  // Where each photo goes, as boxes {x,y,w,h,r(otation deg)} inside W x H.
  function grid(n, X, Y, W, H, g) {
    var cols = Math.max(1, Math.min(n, Math.round(Math.sqrt(n * W / H)) || 1)), rows = Math.ceil(n / cols), out = [];
    var cw = (W - g * (cols - 1)) / cols, ch = (H - g * (rows - 1)) / rows;
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols, c = i - r * cols, off = (cols - inRow) * (cw + g) / 2;
      out.push({ x: X + off + c * (cw + g), y: Y + r * (ch + g), w: cw, h: ch, r: 0 });
    }
    return out;
  }
  function boxes(arr, n, W, H, g, seeds) {
    if (n <= 1) { if (arr === 'askew') return [{ x: W * 0.08, y: H * 0.08, w: W * 0.84, h: H * 0.84, r: seeds[0].r * 0.5 }]; return [{ x: 0, y: 0, w: W, h: H, r: 0 }]; }
    var wide = W >= H;
    if (arr === 'strip') { var out = [], k = (wide ? W : H), sz = (k - g * (n - 1)) / n; for (var i = 0; i < n; i++) out.push(wide ? { x: i * (sz + g), y: 0, w: sz, h: H, r: 0 } : { x: 0, y: i * (sz + g), w: W, h: sz, r: 0 }); return out; }
    if (arr === 'mosaic') {
      // One big photo, the rest in a grid beside it (below it on a tall screen).
      var big = n <= 3 ? 0.6 : 0.62, first = wide ? { x: 0, y: 0, w: W * big - g / 2, h: H, r: 0 } : { x: 0, y: 0, w: W, h: H * big - g / 2, r: 0 };
      var rest = wide ? grid(n - 1, W * big + g / 2, 0, W * (1 - big) - g / 2, H, g) : grid(n - 1, 0, H * big + g / 2, W, H * (1 - big) - g / 2, g);
      return [first].concat(rest);
    }
    if (arr === 'askew') {
      // Prints tossed on a table: a loose grid, each moved and turned a little, overlapping their neighbours.
      return grid(n, 0, 0, W, H, 0).map(function (b, i) { var s = seeds[i]; return { x: b.x - b.w * 0.06 + s.dx * b.w * 0.12, y: b.y - b.h * 0.06 + s.dy * b.h * 0.12, w: b.w * 1.12, h: b.h * 1.12, r: s.r }; });
    }
    return grid(n, 0, 0, W, H, g);
  }
  function mountWidget(el, o) {
    css();
    var W = { o: o || {}, tiles: [], timer: 0, gen: 0, dead: false, turn: 0, z: 1, kb: Math.floor(Math.random() * 4), seeds: [] };
    for (var si = 0; si < 12; si++) W.seeds.push({ dx: Math.random() - 0.5, dy: Math.random() - 0.5, r: (Math.random() * 2 - 1) * 9 });
    el.innerHTML = '';
    var box = document.createElement('div'); el.appendChild(box);
    var msg = document.createElement('div'); msg.className = 'pmsg'; msg.style.display = 'none'; box.appendChild(msg);
    function O() { var x = W.o, lite = !!x.lite, anim = x.anim || 'fade'; if (lite && anim !== 'none') anim = 'fade';
      return { set: x.set || 'all', secs: Math.max(10, x.secs || 30), n: Math.max(1, Math.min(12, x.count || 1)), arr: x.arr || 'grid', anim: anim, fit: x.arr === 'askew' ? 'fit' : (x.fit === 'fit' ? 'fit' : 'fill'), frame: x.frame === 'print' ? 'print' : 'none', lite: lite, bg: !!x.bg }; }
    function cls() { var q = O(); box.className = 'npph ' + q.frame + (q.bg ? ' bg' : '') + (q.arr === 'askew' ? '' : ' r'); }
    function gap() { var q = O(), m = Math.min(el.clientWidth, el.clientHeight); return q.n <= 1 ? 0 : Math.round(m * (q.bg && q.frame === 'none' ? 0.006 : 0.02)); }
    // Size a photo inside its tile: a print or 'whole photo' keeps the photo's shape; 'fill' crops it to the tile.
    function fitPf(t, pf) {
      var q = O(), p = pf._p, tw = t.b.w, th = t.b.h; if (!p || !tw || !th) return;
      var print = q.frame === 'print', pad = print ? Math.max(3, Math.round(Math.min(tw, th) * (q.n > 1 ? 0.035 : 0.025))) : 0;
      pf.style.setProperty('--pb', pad + 'px');
      var inset = (!q.bg || q.n > 1) && q.arr !== 'askew' && q.n === 1 ? 0.05 : 0;
      if (q.fit === 'fill' && !(print && q.n === 1 && !q.bg)) { pf.classList.remove('fitin'); pf.style.left = '0'; pf.style.top = '0'; pf.style.width = tw + 'px'; pf.style.height = th + 'px'; return; }
      if (q.fit === 'fit' && !print && q.bg && q.n === 1) { pf.classList.add('fitin'); pf.style.left = '0'; pf.style.top = '0'; pf.style.width = tw + 'px'; pf.style.height = th + 'px'; return; }
      var ew = pad * 2, eh = print ? pad * 4.2 : 0, aw = tw * (1 - inset * 2) - ew, ah = th * (1 - inset * 2) - eh;
      var k = Math.min(aw / p.w, ah / p.h), iw = Math.max(10, Math.floor(p.w * k)), ih = Math.max(10, Math.floor(p.h * k));
      pf.classList.remove('fitin');
      pf.style.width = (iw + ew) + 'px'; pf.style.height = (ih + eh) + 'px';
      pf.style.left = ((tw - iw - ew) / 2) + 'px'; pf.style.top = ((th - ih - eh) / 2) + 'px';
    }
    function layout() {
      var q = O(), bw = el.clientWidth, bh = el.clientHeight; if (!bw || !bh) return;
      var bs = boxes(q.arr, q.n, bw, bh, gap(), W.seeds);
      while (W.tiles.length < q.n) { var t = document.createElement('div'); t.className = 'tl'; box.insertBefore(t, msg); W.tiles.push({ el: t, cur: null, b: null }); }
      while (W.tiles.length > q.n) { var x = W.tiles.pop(); [].slice.call(x.el.querySelectorAll('.pf')).forEach(function (pf) { if (pf._p) pf._p.done(); }); x.el.remove(); }
      W.tiles.forEach(function (t, i) { var b = bs[i]; t.b = b;
        t.el.style.left = b.x + 'px'; t.el.style.top = b.y + 'px'; t.el.style.width = b.w + 'px'; t.el.style.height = b.h + 'px';
        t.el.style.transform = b.r ? 'rotate(' + b.r.toFixed(1) + 'deg)' : '';
        [].slice.call(t.el.querySelectorAll('.pf')).forEach(function (pf) { fitPf(t, pf); }); });
    }
    // How a new photo arrives and the old one leaves.
    var IN = { fade: ['opacity:0', 'opacity:1', 1.2], zoom: ['opacity:0', 'opacity:1', 1.8], slide: ['transform:translateX(105%)', 'transform:translateX(0)', 1.1],
      flip: ['transform:rotateY(-90deg)', 'transform:rotateY(0)', 0.6], drop: ['opacity:0;transform:scale(1.35) translateY(-6%)', 'opacity:1;transform:scale(1) translateY(0)', 0.9], none: ['', '', 0] };
    var OUT = { fade: 'opacity:0', zoom: 'opacity:0', slide: 'transform:translateX(-105%)', flip: 'transform:rotateY(90deg)', drop: 'opacity:0', none: '' };
    function css2(e, t) { t.split(';').forEach(function (kv) { if (!kv) return; var i = kv.indexOf(':'); e.style[kv.slice(0, i)] = kv.slice(i + 1); }); }
    function put(t, p) {
      var q = O(), a = IN[q.anim] || IN.fade, dur = a[2], old = t.cur;
      var pf = document.createElement('div'); pf.className = 'pf'; pf._p = p;
      if (q.fit === 'fit' && q.bg && q.n === 1 && q.frame === 'none' && !q.lite) { var bk = document.createElement('div'); bk.className = 'bk'; bk.style.backgroundImage = 'url("' + p.url + '")'; pf.appendChild(bk); }
      var im = document.createElement('img'); im.alt = ''; im.src = p.url; pf.appendChild(im);
      if (q.anim === 'zoom' && !q.lite) im.style.animation = 'npz' + 'ABCD'.charAt(W.kb++ % 4) + ' ' + (q.secs * q.n + 4) + 's ease-in-out forwards';
      t.el.appendChild(pf); fitPf(t, pf); t.cur = pf;
      if (q.arr === 'askew') t.el.style.zIndex = String(++W.z);
      var flipDelay = q.anim === 'flip' && old ? dur : 0;
      if (dur) { css2(pf, a[0]); void pf.offsetWidth; pf.style.transition = 'opacity ' + dur + 's ease, transform ' + dur + 's ' + (q.anim === 'slide' ? 'cubic-bezier(.6,0,.25,1)' : 'ease-out') + (flipDelay ? ' ' + flipDelay + 's' : '');
        if (flipDelay) pf.style.transitionDelay = flipDelay + 's'; css2(pf, a[1]); }
      if (old) {
        if (dur) { old.style.transition = 'opacity ' + dur + 's ease, transform ' + dur + 's ' + (q.anim === 'slide' ? 'cubic-bezier(.6,0,.25,1)' : 'ease-in'); css2(old, OUT[q.anim] || OUT.fade); }
        setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); if (old._p) old._p.done(); }, (dur + flipDelay) * 1000 + 300);
      }
    }
    function want(t) { var r = window.devicePixelRatio || 1, q = O(); return Math.min(q.lite ? 1920 : 3840, Math.round(Math.max((t.b && t.b.w) || 800, (t.b && t.b.h) || 600) * Math.min(r, 2) * (q.arr === 'askew' ? 1.1 : 1))); }
    function fill(t, g) {
      feed(O().set).next(want(t)).then(function (p) {
        if (W.dead || g !== W.gen) { if (p) p.done(); return; }
        if (!p) { if (!W.tiles.some(function (x) { return x.cur; })) { msg.textContent = 'No photos yet. Add some on Settings > Connections > Photos.'; msg.style.display = ''; } return; }
        msg.style.display = 'none'; put(t, p);
      });
    }
    function step() { var q = O(); if (!W.tiles.length) return; var t = W.tiles[W.turn % W.tiles.length]; W.turn++; fill(t, W.gen); }
    function start() {
      if (W.timer) clearInterval(W.timer);
      var g = ++W.gen; cls(); layout();
      // Fill every empty tile now (a little apart), then change one photo every `secs`.
      W.tiles.forEach(function (t, i) { if (!t.cur) setTimeout(function () { if (g === W.gen) fill(t, g); }, i * 180); });
      if (!W.tiles.length) setTimeout(function () { layout(); W.tiles.forEach(function (t) { fill(t, g); }); }, 300);
      W.timer = setInterval(function () { if (el.offsetParent !== null || O().bg) if (!document.hidden) step(); }, O().secs * 1000);
    }
    var ro = null;
    if (window.ResizeObserver) { try { ro = new ResizeObserver(function () { layout(); }); ro.observe(el); } catch (e) {} }
    start();
    return {
      update: function (n) {
        n = n || {}; var a = W.o, again = n.set !== a.set || n.secs !== a.secs || n.count !== a.count || n.arr !== a.arr;
        var refill = n.set !== a.set; W.o = n;
        if (refill) W.tiles.forEach(function (t) { t.cur = null; [].slice.call(t.el.querySelectorAll('.pf')).forEach(function (pf) { if (pf._p) pf._p.done(); pf.remove(); }); });
        if (again) start(); else { cls(); layout(); }
      },
      fit: function () { layout(); },
      unmount: function () {
        W.dead = true; W.gen++; if (W.timer) clearInterval(W.timer); if (ro) ro.disconnect();
        [].slice.call(box.querySelectorAll('.pf')).forEach(function (pf) { if (pf._p) pf._p.done(); });
        el.innerHTML = '';
      }
    };
  }

  window.NPPhotos = { env: env, feed: feed, mountWidget: mountWidget, setEnv: function (e) { if (e) { env.api = e.api || env.api; env.token = e.token || env.token; } } };
})();
