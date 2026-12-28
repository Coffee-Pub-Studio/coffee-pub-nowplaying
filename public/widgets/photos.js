/*
 * Photos for displays: the list of a profile's photos (/api/photos), the pictures themselves (/api/photo), and the
 * Photo widget. The Photos background (public/scenes/photos.js) uses the same feed.
 *
 * Pictures are fetched with the display's device token (a header, so it never sits in a URL) and shown from blob URLs.
 *
 *   NPPhotos.env = { api: function(path){ return url; }, token: function(){ return deviceToken; } }   (index.html)
 *   var f = NPPhotos.feed('all');  f.next(width).then(function(p){ p.url, p.w, p.h; ... p.done(); })
 *   feed('art-monet') = art (art.js on the server), feed('covers-top' | 'covers-recent' | 'covers-library') = album covers (window.NPCovers)
 *   f.some(12, 320, function(p){ ... }, skip)  up to 12 different photos, one after another;  f.get(p.id, 1280)  one of them again, larger
 *   var w = NPPhotos.mountWidget(el, { set, secs, size, arr, anim, fit, frame, lite, bg });  w.update(opts);  w.unmount();
 */
(function () {
  var env = { api: function (p) { return p; }, token: function () { return ''; } };
  function hdr() { var o = {}; try { var t = env.token && env.token(); if (t) o['X-Device-Token'] = t; } catch (e) {} return o; }
  function url(p) { return env.api ? env.api(p) : p; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // One list per photo set, shared by every user of it, reloaded every 20 minutes. Photos come in a shuffled order
  // and every photo is shown once before any repeats.
  // F.status says why there is nothing to show: loading (not asked yet, or a source is still being read) | ok |
  // none (this screen's photo set maps to no source) | empty (sources set up, no photos in them) | error (the list
  // could not be read; F.error says why) | locked (the display isn't linked to a profile). F.photoErr is set when the
  // list has photos but the pictures themselves don't load.
  var FEEDS = {};
  function feed(set) {
    set = set || 'all';
    if (FEEDS[set]) return FEEDS[set];
    var F = { set: set, list: [], order: [], at: 0, busy: null, status: 'loading', error: '', photoErr: '', srvLoading: 0 };
    var isArt = /^art-/.test(set), albums = /^covers-/.test(set) ? set.slice(7) : '', what = isArt ? 'art' : albums ? 'album covers' : 'photos';
    // Album covers come from the page itself, a little after it opens.
    function loadCovers(tries) {
      var L = (window.NPCovers && window.NPCovers(albums)) || [];
      if (!L.length && tries < 12) return new Promise(function (r) { setTimeout(r, 600); }).then(function () { return loadCovers(tries + 1); });
      F.list = L; F.status = L.length ? 'ok' : 'empty'; F.at = Date.now(); F.order = [];
    }
    function load() {
      if (F.busy) return F.busy;
      if (albums) return F.busy = Promise.resolve(loadCovers(0)).then(function () { F.busy = null; });
      F.busy = fetch(url('/api/photos?set=' + encodeURIComponent(set)), { cache: 'no-store', credentials: 'same-origin', headers: hdr() })
        .then(function (r) {
          return r.json().catch(function () { throw new Error('the server answered ' + r.status); });
        })
        .then(function (d) {
          F.list = (d && d.photos) || []; F.status = (d && d.status) || (F.list.length ? 'ok' : 'empty'); F.error = (d && d.error) || '';
          F.srvLoading = (d && d.loading) || 0; F.at = Date.now();
          var ids = {}; F.list.forEach(function (p) { ids[p.id] = 1; });
          F.order = F.order.filter(function (id) { return ids[id]; });
        })
        .catch(function (e) {
          if (!F.list.length) { F.status = 'error'; F.error = 'Could not reach the server (' + ((e && e.message) || 'network error') + ')'; }
          F.at = Date.now();
        })
        .then(function () { F.busy = null; });
      return F.busy;
    }
    // How long a list is kept: 20 minutes when it has photos (sooner while a source is still being read), and only
    // a little while when it doesn't, so a slow source or a fixed setting shows up without a restart.
    function ttl() {
      if (F.status === 'loading' || F.srvLoading) return 8000;
      if (F.status === 'ok') return 20 * 60 * 1000;
      return F.status === 'error' ? 30000 : 60000;
    }
    function coverOne(id) {
      var c = F.list.filter(function (x) { return x.id === id; })[0]; if (!c) return Promise.reject(new Error('no such cover'));
      return new Promise(function (res, rej) {
        var im = new Image(); im.onload = function () { res({ id: id, url: c.url, img: im, w: im.naturalWidth, h: im.naturalHeight, date: '', done: function () {} }); };
        im.onerror = function () { rej(new Error('this display could not open the cover')); }; im.src = c.url;
      });
    }
    function fetchOne(id, meta, w) {
      if (albums) return coverOne(id);
      var q = '/api/photo?id=' + encodeURIComponent(id) + '&w=' + Math.round(Math.min(3840, Math.max(320, w || 1920)));
      return fetch(url(q), { credentials: 'same-origin', headers: hdr() })
        .then(function (r) { if (!r.ok) throw new Error('the server answered ' + r.status); return r.blob(); })
        .then(function (b) {
          var u = URL.createObjectURL(b);
          return new Promise(function (res, rej) {
            var im = new Image();
            im.onload = function () { res({ id: id, url: u, img: im, w: im.naturalWidth, h: im.naturalHeight, date: (meta && meta.date) || '', done: function () { URL.revokeObjectURL(u); } }); };
            im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('this display could not open the picture')); };
            im.src = u;
          });
        });
    }
    // One known photo, at the size asked for.
    F.get = function (id, w) { return fetchOne(id, null, w); };
    // Up to n different photos in a random order, for something that shows a set of them (it leaves the turn-by-turn order
    // of next() alone). each(p) gets every one as it arrives; return false to stop. skip = { id: true } to leave out.
    // Resolves to how many were handed over. Pictures that fail to load are passed over, up to eight of them.
    F.some = function (n, w, each, skip) {
      var ready = (!F.at || Date.now() - F.at > ttl()) ? load() : Promise.resolve();
      return ready.then(function () {
        var ids = shuffle(F.list.map(function (p) { return p.id; }).filter(function (id) { return !(skip && skip[id]); })), got = 0, bad = 0;
        function one() {
          if (got >= n || bad >= 8 || !ids.length) return got;
          return fetchOne(ids.shift(), null, w).then(function (p) { got++; return each(p) === false ? got : one(); }, function () { bad++; return one(); });
        }
        return one();
      });
    };
    // The next photo, or null. One picture that fails to load doesn't leave a gap: up to four are tried.
    F.next = function (w) {
      var ready = (!F.at || Date.now() - F.at > ttl()) ? load() : Promise.resolve();
      return ready.then(function () {
        var tries = 0;
        function one() {
          if (!F.list.length) return null;
          if (!F.order.length) F.order = shuffle(F.list.map(function (p) { return p.id; }));
          var id = F.order.shift(), meta = null;
          F.list.forEach(function (p) { if (p.id === id) meta = p; });
          return fetchOne(id, meta, w).then(function (p) { F.photoErr = ''; return p; }, function (e) {
            F.photoErr = (e && e.message) || 'error';
            return ++tries < Math.min(4, F.list.length) ? one() : null;
          });
        }
        return one();
      });
    };
    // Why nothing shows, in words for the screen ('' when photos are showing or about to).
    F.why = function () {
      var where = isArt ? ' on Settings > Sources > Art.' : ' on Settings > Connections > Photos.';
      if (F.list.length) return F.photoErr ? (isArt ? 'Art is' : 'Photos are') + ' set up, but the pictures didn\'t load: ' + F.photoErr + '. Trying again\u2026' : '';
      if (F.status === 'loading') return 'Loading ' + what + '\u2026';
      if (F.status === 'locked') return 'This display isn\'t linked to a profile, so it can\'t show ' + what + '.';
      if (F.status === 'error') return 'The ' + what + ' couldn\'t be loaded: ' + (F.error || 'unknown error') + '. Trying again\u2026';
      if (F.set === 'art-all' && F.status === 'none') return 'No art is turned on for this profile yet. Pick some' + where;
      if (isArt && (F.status === 'none' || F.status === 'empty')) return 'This screen\'s art isn\'t turned on any more, or has no pictures left. Pick some' + where;
      if (F.status === 'none') return F.set === 'all' ? 'No photo sources are turned on for this profile. Pick some' + where
        : 'This screen\'s photo album isn\'t set up any more. Pick another in its Photos settings, or turn it back on' + where;
      return 'The photo sources for this screen have no photos yet' + (F.error ? ' (' + F.error + ')' : '') + '. Add some' + where;
    };
    // How soon to try again when nothing could be shown (ms), or 0 to wait for the normal change.
    F.retryIn = function () { return F.status === 'loading' || F.srvLoading ? 5000 : (F.status === 'error' || F.photoErr) ? 30000 : 60000; };
    F.reload = function () { F.at = 0; };
    FEEDS[set] = F;
    return F;
  }

  // ---- Photo wall: the Photo widget, and (filling the screen) the Photos background ----
  // o: { set, secs (time between changes), size single|large|medium|small|tiny|wall (how big each photo is; the wall
  //      fills its space with as many as fit, so Wall is a dense mosaic; count = old 1-12 setting when size is missing),
  //      arr grid|mosaic|askew|strip, anim fade|slide|zoom|flip|drop|none, fit fill|fit,
  //      frame = '' (automatic) | none (clean = none, print = polaroid) | any album art frame id in the theme registry
  //      (window.NP_THEMES kind 'frame', incl. theme packs), lite, bg (true = the Photos background) }
  // None, plain rounded corners (Automatic), Polaroid, Frosted Glass and Gallery Mat are drawn here; every other frame
  // brings its own photo look (NPFrame.photo, public/frames/engine.js) and is drawn with class 'fx pfr-<id>'.
  // With several photos, one of them changes every `secs`, in turn, so the wall is never all new at once.
  var CSS = '.npph{position:relative;width:100%;height:100%;overflow:hidden}' +
    '.npph .tl{position:absolute;box-sizing:border-box;perspective:1400px}' +
    '.npph.r .tl{overflow:hidden}' +
    '.npph .pf{position:absolute;box-sizing:border-box;overflow:hidden;backface-visibility:hidden;will-change:transform,opacity}' +
    // .pi clips the photo inside the frame, so the slow pan-and-zoom never spills over a border.
    '.npph .pf .pi{position:relative;width:100%;height:100%;overflow:hidden;border-radius:inherit}' +
    '.npph .pf img{display:block;width:100%;height:100%;object-fit:cover;transform-origin:50% 50%}' +
    '.npph .pf .bk{position:absolute;inset:-8%;background-size:cover;background-position:center;filter:blur(30px) brightness(.55)}' +
    '.npph .pf.fitin img{position:relative;object-fit:contain}' +
    // Frames. --pb = border width, --pbb = bottom border (Polaroid), --rad = corner radius, all set per tile size.
    '.npph .pf{padding:var(--pb,0);padding-bottom:var(--pbb,var(--pb,0))}' +
    '.npph.none:not(.bg) .pf{box-shadow:0 .6vmin 2vmin rgba(0,0,0,.4)}' +
    '.npph.soft .pf{border-radius:var(--rad,10px);box-shadow:0 .5vmin 1.6vmin rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.06)}' +
    '.npph.soft .pf .pi{border-radius:inherit}' +
    '.npph.polaroid .pf{background:linear-gradient(170deg,#fdfcf8 0%,#f3f0e8 60%,#ebe7dd 100%);border-radius:2px;box-shadow:0 .25vmin .5vmin rgba(0,0,0,.35),0 1.4vmin 3.2vmin rgba(0,0,0,.42)}' +
    '.npph.polaroid .pf .pi{box-shadow:inset 0 0 0 1px rgba(0,0,0,.18);outline:1px solid rgba(0,0,0,.12);outline-offset:-1px;filter:saturate(1.04) contrast(1.02)}' +
    '.npph.glass .pf{background:linear-gradient(160deg,rgba(255,255,255,.22),rgba(255,255,255,.08)),var(--glass-bg,rgba(255,255,255,.1));-webkit-backdrop-filter:blur(var(--glass-blur,14px)) saturate(1.3);backdrop-filter:blur(var(--glass-blur,14px)) saturate(1.3);border-radius:var(--rad,10px);box-shadow:var(--glass-shadow,0 1vmin 3vmin rgba(0,0,0,.35)),inset 0 0 0 1px rgba(255,255,255,.22)}' +
    '.npph.glass.lite .pf{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(255,255,255,.16)}' +
    '.npph.glass .pf .pi{border-radius:calc(var(--rad,10px)*.55)}' +
    '.npph.mat .pf{background:#f2eee6;border:var(--mb,4px) solid #16130f;box-shadow:0 .8vmin 2.4vmin rgba(0,0,0,.55),inset 0 0 0 1px rgba(255,255,255,.15)}' +
    '.npph.mat .pf .pi{outline:1px solid rgba(0,0,0,.25);box-shadow:0 0 0 calc(var(--mb,4px)*.6 + 1px) #e6e0d4,0 0 0 calc(var(--mb,4px)*.6 + 2px) rgba(0,0,0,.12)}' +
    // A registry frame's photo look (fx): its own CSS on .pfr-<id>; the core only gives it the shape.
    '.npph.fx .pf{border-radius:var(--rad,10px)}' +
    '.npph.fx .pf .pi{border-radius:calc(var(--rad,10px)*.5)}' +
    '.npph .pmsg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;color:rgba(255,255,255,.75);font:500 calc(var(--fu,8px)*4)/1.3 system-ui,sans-serif;padding:8%}' +
    '.npph.bg .pmsg{align-items:flex-end;padding-bottom:5vh;font-size:2.2vmin;color:#fff;text-shadow:0 0 .8em rgba(0,0,0,.6),0 .06em .2em rgba(0,0,0,.6)}' +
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
  // Photo sizes: a photo's height as a share of the screen's short side (the screen, not the slot, so Medium is the
  // same size in a slot as on a whole screen). The space is then filled with as many rows and columns as fit.
  var SIZE_F = { large: 0.5, medium: 0.34, small: 0.25, tiny: 0.17, wall: 0.11 };
  var SIZE_ORDER = ['single', 'large', 'medium', 'small', 'tiny', 'wall'];
  function sizeOf(o) {
    if (SIZE_F[o.size] || o.size === 'single') return o.size;
    var n = Number(o.count) || 1; return n <= 1 ? 'single' : n <= 3 ? 'large' : n <= 6 ? 'medium' : 'small';
  }
  // Rows and columns for a size in W x H (cells a little wider than tall). Lite caps the wall at 24 photos.
  function cells(size, arr, W, H, lite) {
    if (size === 'single' || !SIZE_F[size]) return { rows: 1, cols: 1 };
    var ref = Math.min(window.innerWidth || W, window.innerHeight || H) || Math.min(W, H), i = SIZE_ORDER.indexOf(size), rc;
    for (;;) {
      var t = ref * SIZE_F[SIZE_ORDER[i]];
      if (arr === 'strip') { var wide = W >= H; rc = wide ? { rows: 1, cols: Math.max(2, Math.round(W / (t * 1.1))) } : { rows: Math.max(2, Math.round(H / (t * 1.1))), cols: 1 }; }
      else { var rows = Math.max(1, Math.round(H / t)), ch = H / rows; rc = { rows: rows, cols: Math.max(1, Math.round(W / (ch * 1.3))) }; }
      if (!lite || rc.rows * rc.cols <= 24 || i <= 1) return rc;
      i--;
    }
  }
  // Mosaic: one big photo spanning span x span cells (0 = no big photo).
  function bigSpan(arr, rc) { return arr === 'mosaic' && rc.rows >= 2 && rc.cols >= 3 ? Math.max(2, Math.min(rc.rows, rc.cols - 1, Math.round(rc.rows * 0.67))) : 0; }
  function boxCount(arr, rc) { var s = bigSpan(arr, rc); return rc.rows * rc.cols - (s ? s * s - 1 : 0); }
  // Each box has a key (its cell 'r,c', or 'big:r,c' for Mosaic's big photo at that spot), so photos stay put in the
  // cells that don't change when the big photo moves. at = the big photo's top-left cell.
  function boxes(arr, rc, W, H, g, seeds, at) {
    var n = rc.rows * rc.cols;
    if (n <= 1) { if (arr === 'askew') return [{ k: '0,0', x: W * 0.08, y: H * 0.08, w: W * 0.84, h: H * 0.84, r: seeds[0].r * 0.5 }]; return [{ k: '0,0', x: 0, y: 0, w: W, h: H, r: 0 }]; }
    var cw = (W - g * (rc.cols - 1)) / rc.cols, ch = (H - g * (rc.rows - 1)) / rc.rows, out = [], used = {};
    function cell(r, c, sr, sc) { return { k: (sr > 1 ? 'big:' : '') + r + ',' + c, x: c * (cw + g), y: r * (ch + g), w: sc * cw + (sc - 1) * g, h: sr * ch + (sr - 1) * g, r: 0 }; }
    var s = bigSpan(arr, rc);
    if (s) {
      // One big photo (about two thirds of the height), the rest filling the cells around it.
      var br = Math.min(Math.max(0, (at && at.r) || 0), rc.rows - s), bc = Math.min(Math.max(0, (at && at.c) || 0), rc.cols - s);
      out.push(cell(br, bc, s, s));
      for (var a = 0; a < s; a++) for (var b = 0; b < s; b++) used[(br + a) + ',' + (bc + b)] = 1;
    }
    for (var r = 0; r < rc.rows; r++) for (var c = 0; c < rc.cols; c++) if (!used[r + ',' + c]) out.push(cell(r, c, 1, 1));
    if (arr === 'askew') {
      // Prints tossed on a table: each moved and turned a little, overlapping their neighbours.
      return out.map(function (b, i) { var sd = seeds[i % seeds.length]; return { k: b.k, x: b.x - b.w * 0.06 + sd.dx * b.w * 0.12, y: b.y - b.h * 0.06 + sd.dy * b.h * 0.12, w: b.w * 1.12, h: b.h * 1.12, r: sd.r }; });
    }
    return out;
  }
  // Drawn here. 'soft' (plain rounded corners) is what Automatic and a frame with no photo look use; it can't be picked.
  var FRAMES = ['none', 'polaroid', 'glass', 'mat'];
  // A saved frame value -> { id: one of FRAMES, '' (automatic) or 'fx', fx: the registry frame's photo look }.
  // ready() runs once a registry frame's file has loaded.
  function frameOf(v, ready) {
    v = v === 'print' ? 'polaroid' : v === 'clean' ? 'none' : v === 'theme' ? '' : (v || '');
    if (!v || FRAMES.indexOf(v) >= 0) return { id: v };
    if (!window.NPFrame || !NPFrame.has(v)) return { id: '' };
    var ph = NPFrame.photo(v, ready);
    if (ph && ph.fallback) return { id: 'soft' };
    return { id: 'fx', fx: ph || { pad: 0.012, bottom: 1, cls: 'pfr-' + NPFrame.cssId(v) } };
  }
  // Border width for a frame, as a share of the screen's short side: the same on every photo, big or small (Thomas).
  // Only tiles too small for it (a Wall of tiny photos) get a thinner one, so the photo still shows.
  var FRAME_PAD = { none: 0, soft: 0, polaroid: 0.014, glass: 0.011, mat: 0.03 };
  function scr() { return Math.min(window.innerWidth || 1920, window.innerHeight || 1080) || 1080; }
  function mountWidget(el, o) {
    css();
    var W = { o: o || {}, tiles: [], retry: 0, bigAt: null, sinceBig: 0, timer: 0, gen: 0, dead: false, turn: 0, z: 1, kb: Math.floor(Math.random() * 4), seeds: [] };
    for (var si = 0; si < 40; si++) W.seeds.push({ dx: Math.random() - 0.5, dy: Math.random() - 0.5, r: (Math.random() * 2 - 1) * 9 });
    el.innerHTML = '';
    var box = document.createElement('div'); el.appendChild(box);
    var msg = document.createElement('div'); msg.className = 'pmsg'; msg.style.display = 'none'; box.appendChild(msg);
    function O() { var x = W.o, lite = !!x.lite, anim = x.anim || 'fade'; if (lite && anim !== 'none') anim = 'fade';
      var size = sizeOf(x), arr = x.arr || 'grid', fo = frameOf(x.frame, refit), fr = fo.id;
      if (!fr) fr = arr === 'askew' && size !== 'single' ? 'polaroid' : x.bg ? 'none' : 'soft';
      if (fo.fx && fo.fx.edge && x.bg && size === 'single' && arr !== 'askew') fr = 'none';   // the frame leaves a full-screen photo alone
      var rc = cells(size, arr, el.clientWidth || 1, el.clientHeight || 1, lite);
      return { set: x.set || 'all', secs: Math.max(10, x.secs || 30), size: size, rc: rc, n: boxCount(arr, rc), arr: arr, anim: anim, fit: arr === 'askew' ? 'fit' : (x.fit === 'fit' ? 'fit' : 'fill'), frame: fr, fx: fr === 'fx' ? fo.fx : null, lite: lite, bg: !!x.bg }; }
    function cls() { var q = O(); box.className = 'npph ' + q.frame + (q.fx ? ' ' + q.fx.cls : '') + (q.bg ? ' bg' : '') + (q.lite ? ' lite' : '') + (q.arr === 'askew' ? '' : ' r'); }
    // A registry frame's file has loaded: its border width is known now, so size every photo again.
    function refit() { if (W.dead) return; cls(); layout(); }
    // The gap between photos is the same whatever their size; edge-to-edge photos only get a hairline.
    function gap() { var q = O(); if (q.n <= 1) return 0; var c = Math.min(el.clientWidth / q.rc.cols, el.clientHeight / q.rc.rows);
      return Math.max(1, Math.min(Math.round(c * 0.08), Math.round(scr() * (q.frame === 'none' ? (q.bg ? 0.003 : 0.007) : 0.014)))); }
    // Size a photo inside its tile: a print or 'whole photo' keeps the photo's shape; 'fill' crops it to the tile.
    function fitPf(t, pf) {
      var q = O(), p = pf._p, tw = t.b.w, th = t.b.h; if (!p || !tw || !th) return;
      var bot = q.frame === 'polaroid' ? 3.4 : q.fx ? q.fx.bottom : 1, print = bot > 1;
      var mn = Math.min(tw, th), fp = q.fx ? q.fx.pad : FRAME_PAD[q.frame] || 0, pad = fp ? Math.max(2, Math.min(Math.round(mn * (print ? 0.06 : 0.12)), Math.round(scr() * fp))) : 0;
      var mb = q.frame === 'mat' ? Math.max(2, Math.round(pad * 0.28)) : 0;
      pf.style.setProperty('--pb', (pad - mb) + 'px'); pf.style.setProperty('--mb', mb + 'px'); pf.style.setProperty('--rad', Math.max(3, Math.min(Math.round(mn * 0.06), Math.round(scr() * 0.012))) + 'px');
      pf.style.setProperty('--pbb', print ? Math.round(pad * bot) + 'px' : (pad - mb) + 'px');
      var inset = !q.bg && q.n === 1 && q.arr !== 'askew' && q.frame !== 'none' ? 0.04 : 0;
      if (inset && q.fit === 'fill') { var ix = Math.round(tw * inset), iy = Math.round(th * inset); pf.classList.remove('fitin'); pf.style.left = ix + 'px'; pf.style.top = iy + 'px'; pf.style.width = (tw - ix * 2) + 'px'; pf.style.height = (th - iy * 2) + 'px'; return; }
      if (q.fit === 'fill') { pf.classList.remove('fitin'); pf.style.left = '0'; pf.style.top = '0'; pf.style.width = tw + 'px'; pf.style.height = th + 'px'; return; }
      if (q.fit === 'fit' && !print && q.bg && q.n === 1) { pf.classList.add('fitin'); pf.style.left = '0'; pf.style.top = '0'; pf.style.width = tw + 'px'; pf.style.height = th + 'px'; return; }
      var ew = pad * 2, eh = print ? pad * (1 + bot) : pad * 2, aw = tw * (1 - inset * 2) - ew, ah = th * (1 - inset * 2) - eh;
      var k = Math.min(aw / p.w, ah / p.h), iw = Math.max(10, Math.floor(p.w * k)), ih = Math.max(10, Math.floor(p.h * k));
      pf.classList.remove('fitin');
      pf.style.width = (iw + ew) + 'px'; pf.style.height = (ih + eh) + 'px';
      pf.style.left = ((tw - iw - ew) / 2) + 'px'; pf.style.top = ((th - ih - eh) / 2) + 'px';
    }
    function layout() {
      var q = O(), bw = el.clientWidth, bh = el.clientHeight; if (!bw || !bh) return;
      var bs = boxes(q.arr, q.rc, bw, bh, gap(), W.seeds, W.bigAt), keep = {}, fresh = [];
      bs.forEach(function (b) { keep[b.k] = b; });
      // Tiles whose spot is gone fade away (a moved big photo, the small ones it now covers); new spots get new tiles.
      W.tiles = W.tiles.filter(function (x) { if (keep[x.k]) return true; gone(x); return false; });
      bs.forEach(function (b) { if (W.tiles.some(function (x) { return x.k === b.k; })) return;
        var t = document.createElement('div'); t.className = 'tl'; box.insertBefore(t, msg); var nt = { k: b.k, el: t, cur: null, b: null }; W.tiles.push(nt); fresh.push(nt); });
      W.tiles.forEach(function (t) { var b = keep[t.k]; t.b = b; if (b.k.indexOf('big:') === 0) t.el.style.zIndex = '2';
        t.el.style.left = b.x + 'px'; t.el.style.top = b.y + 'px'; t.el.style.width = b.w + 'px'; t.el.style.height = b.h + 'px';
        t.el.style.transform = b.r ? 'rotate(' + b.r.toFixed(1) + 'deg)' : '';
        [].slice.call(t.el.querySelectorAll('.pf')).forEach(function (pf) { fitPf(t, pf); }); });
      return fresh;
    }
    function gone(x) {
      x.el.style.transition = 'opacity 1.2s ease'; x.el.style.opacity = '0'; x.el.style.zIndex = '1';
      setTimeout(function () { [].slice.call(x.el.querySelectorAll('.pf')).forEach(function (pf) { if (pf._p) pf._p.done(); }); x.el.remove(); }, 1500);
    }
    // Mosaic: now and then the big photo moves to another spot; the small photos it lands on go, and new ones load
    // where it was.
    function moveBig() {
      var q = O(), s = bigSpan(q.arr, q.rc); if (!s) return false;
      var cur = W.bigAt || { r: 0, c: 0 }, opts = [];
      for (var r = 0; r <= q.rc.rows - s; r++) for (var c = 0; c <= q.rc.cols - s; c++) if (Math.abs(r - cur.r) + Math.abs(c - cur.c) >= Math.min(s, Math.max(q.rc.rows, q.rc.cols) - s)) opts.push({ r: r, c: c });
      if (!opts.length) return false;
      W.bigAt = opts[Math.floor(Math.random() * opts.length)];
      var g = W.gen, fresh = layout() || [];
      fresh.forEach(function (t, i) { setTimeout(function () { if (g === W.gen) fill(t, g); }, (t.k.indexOf('big:') === 0 ? 0 : 400 + i * 350)); });
      return true;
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
      var pi = document.createElement('div'); pi.className = 'pi';
      var im = document.createElement('img'); im.alt = ''; im.src = p.url; pi.appendChild(im); pf.appendChild(pi);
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
    // Nothing on screen yet: say why (still loading, nothing set up, an error) and try the empty tiles again soon.
    function say(text) { if (W.tiles.some(function (x) { return x.cur; })) { msg.style.display = 'none'; return; } msg.textContent = text; msg.style.display = text ? '' : 'none'; }
    function retry(F) {
      if (W.retry || W.dead) return;
      var g = W.gen; W.retry = setTimeout(function () { W.retry = 0; if (W.dead || g !== W.gen) return; W.tiles.forEach(function (t) { if (!t.cur) fill(t, g); }); }, F.retryIn());
    }
    function fill(t, g) {
      var F = feed(O().set);
      // Asking takes a moment (a big Plex library): say so instead of showing an empty space.
      var slow = setTimeout(function () { if (!W.dead && g === W.gen && msg.style.display === 'none') say('Loading ' + (/^art-/.test(O().set) ? 'art' : 'photos') + '\u2026'); }, 2500);
      F.next(want(t)).then(function (p) {
        clearTimeout(slow);
        if (W.dead || g !== W.gen) { if (p) p.done(); return; }
        if (!p) { say(F.why() || 'Loading\u2026'); retry(F); return; }
        msg.style.display = 'none'; put(t, p);
      });
    }
    function step() { var q = O(); if (!W.tiles.length) return;
      // Mosaic: every few changes (about as many as the big photo covers) the big photo moves instead.
      var s = bigSpan(q.arr, q.rc); if (s && ++W.sinceBig >= s * s + 1 && moveBig()) { W.sinceBig = 0; return; }
      var t = W.tiles[W.turn % W.tiles.length]; W.turn++; fill(t, W.gen); }
    function start() {
      if (W.timer) clearInterval(W.timer);
      var g = ++W.gen; cls(); layout();
      // Fill every empty tile now (a little apart), then change one photo every `secs`.
      var stg = Math.min(180, 6000 / Math.max(1, W.tiles.length));   // a wall of 100 still fills in a few seconds
      W.tiles.forEach(function (t, i) { if (!t.cur) setTimeout(function () { if (g === W.gen) fill(t, g); }, i * stg); });
      if (!W.tiles.length) setTimeout(function () { layout(); W.tiles.forEach(function (t) { fill(t, g); }); }, 300);
      W.timer = setInterval(function () { if (el.offsetParent !== null || O().bg) if (!document.hidden) step(); }, O().secs * 1000);
    }
    var ro = null;
    if (window.ResizeObserver) { try { ro = new ResizeObserver(function () { var g = W.gen; (layout() || []).forEach(function (t) { fill(t, g); }); }); ro.observe(el); } catch (e) {} }
    start();
    return {
      update: function (n) {
        n = n || {}; var a = W.o, again = n.set !== a.set || n.secs !== a.secs || n.count !== a.count || n.size !== a.size || n.arr !== a.arr || n.lite !== a.lite;
        var refill = n.set !== a.set; W.o = n;
        if (refill) W.tiles.forEach(function (t) { t.cur = null; [].slice.call(t.el.querySelectorAll('.pf')).forEach(function (pf) { if (pf._p) pf._p.done(); pf.remove(); }); });
        if (again) start(); else { cls(); var g0 = W.gen; (layout() || []).forEach(function (t) { fill(t, g0); }); }
      },
      fit: function () { layout(); },
      unmount: function () {
        W.dead = true; W.gen++; if (W.timer) clearInterval(W.timer); if (W.retry) clearTimeout(W.retry); if (ro) ro.disconnect();
        [].slice.call(box.querySelectorAll('.pf')).forEach(function (pf) { if (pf._p) pf._p.done(); });
        el.innerHTML = '';
      }
    };
  }

  window.NPPhotos = { env: env, feed: feed, mountWidget: mountWidget, setEnv: function (e) { if (e) { env.api = e.api || env.api; env.token = e.token || env.token; } } };
})();
