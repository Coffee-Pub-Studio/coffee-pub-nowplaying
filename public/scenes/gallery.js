// Background: Gallery. A museum room after hours: a deep green wall hung with oil paintings in black frames and cream mats
// (the theme's Gallery Mat), an oak floor that catches their light, and a bench. The lamp over one picture after another
// comes up, as if somebody were walking along the wall; now and then a lamp goes out and another painting hangs there when it
// comes back. The paintings are original, made by scenes/atelier.js.
// The Gallery pictures setting (np/amGalleryArt) can hang the person's own photos, album covers or art instead, just as they are:
// each frame takes the shape of its picture. Frames there is no picture for hold an original painting.
// Balanced (lite): smaller paintings, no reflections. Light (still): one picture lit, nothing moves.
(function () {
  'use strict';
  var N = window.NPAtelier, S = null, STEP = 15000;
  var CSS = '.gapw { transition: opacity 1.4s ease-in-out; } .gapw.bare { opacity: 0; } .gabg, .gabg .gaw0, .gabg .gad { position: absolute; inset: 0; } .gabg { overflow: hidden; background: #1a2b28; } .gabg canvas { position: absolute; display: block; } .gabg .gaw0 canvas { inset: 0; width: 100%; height: 100%; }\n' +
    '.gapw { position: absolute; } .gapw > * { position: absolute; }\n' +
    '.gacone { left: 50%; top: -30%; width: 230%; height: 190%; margin-left: -115%; background: radial-gradient(50% 50% at 50% 42%, rgba(255,218,150,.6), rgba(255,208,134,.24) 50%, rgba(255,205,128,0)); opacity: .3; transition: opacity 5s ease-in-out; }\n' +
    '.gafr { inset: 0; background: linear-gradient(160deg, #35302a, #0e0c0a 30%, #17130f 70%, #2c2620); box-shadow: 0 .5em .5em -.1em rgba(0,0,0,.5), 0 1.5em 2.4em rgba(0,0,0,.5); }\n' +
    '.gamt { background: linear-gradient(172deg, #f8f3e8, #e9e2d3); box-shadow: inset 0 .22em .4em rgba(0,0,0,.45), inset 0 0 .1em #000; }\n' +
    '.gawn { overflow: hidden; background: #4a3424; box-shadow: 0 0 0 .13em #fffdf6, 0 -.05em 0 .19em rgba(90,78,58,.55); } .gawn canvas { inset: 0; width: 100%; height: 100%; } .gawn::after { content: ""; position: absolute; inset: 0; box-shadow: inset .1em .16em .3em rgba(0,0,0,.5); }\n' +
    // what the lamp does not reach: most at the foot of the picture
    '.gash { inset: 0; background: linear-gradient(180deg, rgba(10,18,18,.34), rgba(8,14,14,.58)); transition: opacity 5s ease-in-out; }\n' +
    '.galm { left: 50%; top: -1.75em; width: 34%; height: .55em; margin-left: -17%; border-radius: .28em; background: linear-gradient(180deg, #f1d391, #a97b35 55%, #5e4015); box-shadow: 0 .3em .5em rgba(0,0,0,.4); } .galm::before { content: ""; position: absolute; left: 49%; top: .3em; width: .22em; height: 1.6em; background: linear-gradient(90deg, #d9b368, #6b4a1c); z-index: -1; } .galm::after { content: ""; position: absolute; left: 5%; right: 5%; bottom: -.12em; height: .16em; border-radius: 50%; background: #fff0c4; box-shadow: 0 0 .7em .2em rgba(255,220,150,.75); opacity: .35; transition: opacity 5s ease-in-out; }\n' +
    '.garf { opacity: .1; filter: blur(5px); transition: opacity 5s ease-in-out; -webkit-mask: radial-gradient(50% 100% at 50% 0, #000 30%, transparent); mask: radial-gradient(50% 100% at 50% 0, #000 30%, transparent); } .garf canvas { inset: 0; width: 100%; height: 100%; transform: scaleY(-1); }\n' +
    '.gapw.on .gacone { opacity: 1; } .gapw.on .gash { opacity: 0; } .gapw.on .galm::after { opacity: 1; } .gapw.on .garf { opacity: .34; }\n.gapw.off .gacone, .gapw.off .galm::after, .gapw.off .garf { opacity: 0; } .gapw.off .gash { opacity: 1; background: #0c1614; }\n' +
    '.gabg.lite .garf { display: none; } .gabg.still * { transition: none !important; } .gabg .gad { background: #070c0b; }\n';
  function css() { if (document.getElementById('gabg-css')) return; var s = document.createElement('style'); s.id = 'gabg-css'; s.textContent = CSS; document.head.appendChild(s); }

  // The empty room: painted plaster, a moulding, a skirting board, and an oak floor laid in a herringbone, seen at a low angle.
  function room(E, FY) {
    var k = Math.min(1, (E.lite ? 960 : 1600) / Math.max(E.W, E.H)), c = N.canvas(E.W * k, E.H * k), g = c.getContext('2d'), w = c.width, h = c.height, u = h / E.VH, fy = Math.round(FY * u), R = N.rng(12), x, y, i;
    var q = g.createLinearGradient(0, 0, 0, fy); q.addColorStop(0, '#26443d'); q.addColorStop(.35, '#38615a'); q.addColorStop(1, '#2c4d46'); g.fillStyle = q; g.fillRect(0, 0, w, fy);
    for (i = 0; i < 900; i++) { g.fillStyle = R() < .5 ? 'rgba(255,240,210,.012)' : 'rgba(0,10,8,.022)'; g.beginPath(); g.ellipse(R() * w, R() * fy, (20 + 60 * R()) * u, (12 + 40 * R()) * u, R() * 3, 0, 7); g.fill(); }
    function bar(y0, hh, a, b) { var t = g.createLinearGradient(0, y0 * u, 0, (y0 + hh) * u); t.addColorStop(0, a); t.addColorStop(1, b); g.fillStyle = t; g.fillRect(0, y0 * u, w, hh * u + 1); }
    bar(26, 5, '#51746a', '#2a4841'); bar(31, 3, '#12211e', '#1c332e'); bar(34, 8, '#2f5148', '#27443d'); bar(42, 12, 'rgba(0,0,0,.3)', 'rgba(0,0,0,0)');
    bar(FY - 62, 4, '#5b7d72', '#31524a'); bar(FY - 58, 3, '#14241f', '#223c36'); bar(FY - 55, 47, '#2c4b44', '#213933'); bar(FY - 8, 8, '#16282a', '#0c1514');
    // floor, one pixel at a time: each lands on a board of the herringbone
    var fh = h - fy, im = g.createImageData(w, fh), d = im.data, T = []; for (i = 0; i < 1024; i++) T.push(R()); var HOR = E.VH * .12 + 260, BW = 30, BL = 5;
    for (y = 0; y < fh; y++) { var z = HOR / (HOR + (y / u) * 3.1), depth = 1500 * z, sc = z * 1.25; for (x = 0; x < w; x++) {
      var X = ((x / u) - E.VW / 2) * sc, a = (X + depth) * .7071 / BW, b = (depth - X) * .7071 / BW, ia = Math.floor(a), ib = Math.floor(b), fa = a - ia, fb = b - ib, m = ((ia - ib) % (2 * BL) + 2 * BL) % (2 * BL), id, across, along;
      if (m < BL) { id = ib * 71 + (ia - m) * 13; across = fb; along = m + fa; } else { id = ia * 53 + (ib + m - 2 * BL + 1) * 29 + 500; across = fa; along = 2 * BL - 1 - m + fb; }
      var t = T[(id * 37 & 1023)], gr = T[(Math.floor(across * 9) * 131 + id * 7 & 1023)], L = .5 + .32 * t + .1 * gr + .04 * Math.sin(along * 2.2 + t * 9), edge = Math.min(across, 1 - across, along * 1, BL - along); if (edge < .07) L *= .55 + edge * 6; L *= .62 + .34 * (y / fh); i = (y * w + x) * 4;
      d[i] = 124 * L; d[i + 1] = 84 * L; d[i + 2] = 51 * L; d[i + 3] = 255; } }
    g.putImageData(im, 0, fy); q = g.createLinearGradient(0, fy, 0, fy + fh * .35); q.addColorStop(0, 'rgba(6,12,11,.6)'); q.addColorStop(1, 'rgba(6,12,11,0)'); g.fillStyle = q; g.fillRect(0, fy, w, fh * .35);
    q = g.createRadialGradient(w / 2, h * .42, Math.min(w, h) * .3, w / 2, h * .46, Math.hypot(w, h) * .62); q.addColorStop(0, 'rgba(4,9,8,0)'); q.addColorStop(1, 'rgba(4,9,8,.5)'); g.fillStyle = q; g.fillRect(0, 0, w, h); return c;
  }

  // The bench: a leather seat on a dark steel frame.
  function bench(E, FY) {
    var bw = Math.min(430, E.VW * .52), bx = bw * .12, by = 6, u = E.s * Math.min(1.5, window.devicePixelRatio || 1), w = bw * 1.24 * u, c = N.canvas(w, 124 * u), g = c.getContext('2d'), q, i, sh = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    sh.addColorStop(0, 'rgba(0,0,0,.6)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(w / 2, (by + 82) * u); g.scale(bw * .62 * u, 22 * u); g.fillStyle = sh; g.fillRect(-1, -1, 2, 2); g.restore();
    [[14, 0], [bw - 22, 0]].forEach(function (p) { g.fillStyle = '#0d0e0e'; g.fillRect((bx + p[0]) * u, (by + 22) * u, 8 * u, 62 * u); g.fillStyle = 'rgba(255,240,210,.16)'; g.fillRect((bx + p[0]) * u, (by + 22) * u, 1.6 * u, 62 * u); }); g.fillStyle = '#0d0e0e'; g.fillRect((bx + 14) * u, (by + 78) * u, (bw - 28) * u, 6 * u);
    q = g.createLinearGradient(0, by * u, 0, (by + 30) * u); q.addColorStop(0, '#9a5f38'); q.addColorStop(.28, '#6f4024'); q.addColorStop(1, '#2f190e'); g.fillStyle = q; g.beginPath(); if (g.roundRect) g.roundRect(bx * u, by * u, bw * u, 30 * u, 7 * u); else g.rect(bx * u, by * u, bw * u, 30 * u); g.fill();
    for (i = 1; i < 5; i++) { g.fillStyle = 'rgba(20,8,2,.5)'; g.fillRect((bx + bw * i / 5) * u, (by + 1) * u, 1.8 * u, 28 * u); g.fillStyle = 'rgba(255,214,160,.16)'; g.fillRect((bx + bw * i / 5 + 2) * u, (by + 1) * u, 1.4 * u, 28 * u); }
    c.style.cssText = 'left:' + ((E.VW - bw * 1.24) / 2 * E.s).toFixed(1) + 'px;top:' + ((FY + (E.VH - FY) * .3 - by) * E.s).toFixed(1) + 'px;width:' + (bw * 1.24 * E.s).toFixed(1) + 'px;height:' + (124 * E.s).toFixed(1) + 'px'; return c;
  }

  // Where the pictures hang: rows of groups, set out from the middle of the wall until they run off both ends.
  // A group is its width and its pictures [x, y, w, h] (outside size, y from the middle of the row).
  var G = [
    [440, [[0, -160, 440, 320]]], [236, [[0, -196, 236, 186], [18, 34, 200, 190]]], [276, [[0, -182, 276, 364]]], [330, [[0, -165, 330, 330]]], [250, [[0, -186, 250, 214], [0, 74, 250, 172]]], [470, [[0, -140, 470, 280]]]
  ];
  // Album covers are square, so their frames are too.
  var SQ = [
    [340, [[0, -170, 340, 340]]], [204, [[0, -214, 204, 204], [0, 14, 204, 204]]], [284, [[0, -142, 284, 284]]], [452, [[0, -158, 214, 214], [238, -62, 214, 214]]], [384, [[0, -192, 384, 384]]]
  ];
  function hang(E, FY, G) {
    var top = 62, room = FY - 70 - top, n = Math.max(1, Math.round(room / 560)), L = [], r, i; for (r = 0; r < n; r++) {
      var cy = top + room * (r + .5) / n + 8, z = Math.min(1.12, room / n / 505), gap = 92 * z, k = r * 2, x = E.VW / 2 - G[k % G.length][0] * z / 2, l = x, j = k;
      function put(g, x0) { g[1].forEach(function (p) { L.push({ x: x0 + p[0] * z, y: cy + p[1] * z, w: p[2] * z, h: p[3] * z, foot: r === n - 1 }); }); }
      put(G[k % G.length], x); x += G[k % G.length][0] * z + gap; for (i = 1; x < E.VW && i < 9; i++) { var a = G[(k + i) % G.length]; put(a, x); x += a[0] * z + gap; }
      for (i = 1; l > gap && i < 9; i++) { j = ((k - i) % G.length + G.length) % G.length; l -= gap + G[j][0] * z; put(G[j], l); }
    }
    return L;
  }
  function next() { return S.order[S.turn++ % 12]; }
  function paint(p, k, done) {   // hangs painting k in frame p
    var me = S, q = N.painting(k, p.pw, p.ph); S.jobs.push(q); q.work(1, function () { if (S !== me) return; S.jobs.splice(S.jobs.indexOf(q), 1); p.k = k; p.win.innerHTML = ''; p.win.appendChild(q.canvas); mirror(p, q.canvas); if (done) done(); });
  }
  // Sets frame p to w x h (outside size) in the middle of its place on the wall.
  function size(p, w, h) {
    var E = S.E, s = E.s, e = p.el, m = Math.min(w, h), mt = m * .15, x = p.x + (p.w - w) / 2, y = p.y + (p.h - h) / 2, I = function (v) { return (v * s).toFixed(1) + 'px'; };
    e.style.left = I(x); e.style.top = I(y); e.style.width = I(w); e.style.height = I(h); e.children[2].style.inset = I(m * .04); p.win.style.inset = I(mt);
    var f = Math.min(1.4, window.devicePixelRatio || 1) * (E.lite ? .7 : 1); p.pw = Math.max(40, (w - 2 * mt) * s * f); p.ph = Math.max(40, (h - 2 * mt) * s * f);
    if (p.rf) { p.rf.style.top = I(S.fy + 6 - y); p.rf.style.height = I(Math.min(h * .5, E.VH - S.fy)); }
  }
  function mirror(p, c0) { if (!p.rf) return; var c = N.canvas(48, 48 * p.ph / p.pw); c.getContext('2d').drawImage(c0, 0, 0, c.width, c.height); p.rf.innerHTML = ''; p.rf.appendChild(c); }
  // The person's own picture q in frame p. Very wide and very tall ones lose a little at the ends.
  function own(p, q) {
    var a = Math.max(.6, Math.min(1.8, q.w / q.h)), A = a >= 1 ? .7 * a + .3 : 1 / (.7 / a + .3), w = Math.min(p.w, p.h * A);   // A: the frame's shape for an opening of shape a
    size(p, w, w / A); var c = N.crop(q.img, p.pw, p.ph); p.k = -1; p.id = q.id; p.win.innerHTML = ''; p.win.appendChild(c); mirror(p, c); q.done();
  }
  // Pictures arrive one after another; each takes the free frame that suits its shape best, those near the middle first.
  function fill(mid) {
    var me = S, left = mid.slice(), late = setTimeout(function () { if (S === me && left.length === mid.length) { left = []; me.none = true; originals(mid); } }, 9000);
    me.src.some(mid.length, me.pxw, function (q) {
      if (S !== me || !left.length) { q.done(); return false; }
      var a = Math.log(q.w / q.h), best = 0, low = 1e9; left.forEach(function (p, i) { var v = Math.abs(Math.log(p.w / p.h) - a) + i * .07; if (v < low) { low = v; best = i; } });
      var p = left.splice(best, 1)[0]; own(p, q); show(p); return left.length > 0;
    }).catch(function () {}).then(function () { clearTimeout(late); if (S !== me || !left.length) return; if (left.length === mid.length) me.none = true; originals(left); });
  }
  function show(p) { p.el.className = 'gapw' + (S.pics[S.at] === p ? ' on' : ''); }
  function originals(L) { var me = S; (function more(i) { if (S !== me || i >= L.length) return; if (me.src) L[i].el.className = 'gapw off'; paint(L[i], next(), function () { show(L[i]); more(i + 1); }); })(0); }
  // No pictures yet: look again every minute, and hang them all once there are some.
  function retry() { var me = S; if (!me || !me.none || document.hidden) return; me.src.some(1, 320, function (q) { q.done(); if (S === me) { me.none = false; mount(me.host, me.E); } return false; }).catch(function () {}); }
  // The frame p goes dark and another picture hangs there when its lamp comes back.
  function swap(p) {
    var me = S; p.busy = true;
    function off(then) { p.el.className = 'gapw off'; me.t = setTimeout(function () { if (S === me) then(); }, 5600); }
    function back() { p.busy = false; p.el.className = 'gapw'; }
    function original() { off(function () { paint(p, next(), back); }); }
    if (!me.src || me.none) return original();
    var skip = {}, got = null; me.pics.forEach(function (q) { if (q.id) skip[q.id] = true; });
    me.src.some(1, me.pxw, function (q) { got = q; return false; }, skip).catch(function () {}).then(function () {
      if (S !== me) { if (got) got.done(); return; }
      if (!got) { if (p.id) p.busy = false; else original(); return; }   // every picture there is hangs already
      off(function () { p.el.className = 'gapw off bare'; me.t = setTimeout(function () { if (S !== me) { got.done(); return; } own(p, got); back(); }, 1500); });
    });
  }
  function build(p, E) {
    var e = document.createElement('div'); e.className = 'gapw off' + (S.src ? ' bare' : ''); e.style.fontSize = (14 * E.s).toFixed(2) + 'px';
    e.innerHTML = '<div class="gacone"></div><div class="gafr"></div><div class="gamt"></div><div class="gawn"></div><div class="gash"></div><div class="galm"></div>'; p.el = e; p.win = e.children[3];
    if (p.foot && !E.lite) { var rf = document.createElement('div'); rf.className = 'garf'; rf.style.cssText = 'left:0;width:100%'; e.appendChild(rf); p.rf = rf; }
    size(p, p.w, p.h);
    S.box.children[1].appendChild(e);
  }
  function light(i) { S.at = i; S.pics.forEach(function (p, j) { if (p.k != null && !p.busy) p.el.className = 'gapw' + (j === i ? ' on' : ''); }); }
  function step() {
    if (!S || document.hidden) return; var n = S.pics.length, was = S.at; S.n++;
    light((S.at + 1 + (S.n % 3 === 0 ? 1 : 0)) % n);
    if (S.n % 4 === 0 && n > 2) { var p = S.pics[(was + n - 1) % n]; if (p.busy || p === S.pics[S.at] || p.k == null) return; swap(p); }
  }
  function opts(E) { var d = E.d || {}, k = E.key || 'am', v = Number(d[k + 'BgDim']); return { art: d[k + 'GalleryArt'] || 'paintings', set: d[k + 'GalleryArt'] === 'art' ? d[k + 'ArtSet'] || 'art-all' : d[k + 'PhotoSet'] || 'all', dim: d[k + 'BgDim'] != null && isFinite(v) ? v : .5 }; }
  function dim(E) { S.box.children[3].style.opacity = Math.max(0, Math.min(.88, opts(E).dim * .26)).toFixed(3); }
  function own1(a) { return a === 'photos' || a === 'art'; }   // whole pictures of any shape; album covers are square
  function wants(E) { var o = opts(E); return own1(o.art) ? o.art + '|' + o.set : o.art; }
  function mount(host, E) {
    css(); if (S) unmount(); var box = document.createElement('div'), FY = Math.round(E.VH - Math.max(150, Math.min(250, E.VH * .17))); box.className = 'gabg' + (E.lite ? ' lite' : '') + (E.still ? ' still' : ''); box.innerHTML = '<div class="gaw0"></div><div></div><div></div><div class="gad"></div>'; host.appendChild(box);
    var o = opts(E), src = o.art === 'paintings' ? null : N.pictures(o.art, o.set);
    S = { box: box, host: host, E: E, src: src, wants: wants(E), none: false, pxw: E.lite ? 480 : 800, iv2: 0, fy: FY, pics: hang(E, FY, src && !own1(o.art) ? SQ : G).filter(function (p) { return p.x < E.VW - 12 && p.x + p.w > 12; }), jobs: [], n: 0, at: 0, turn: 0, order: [5, 8, 10, 0, 6, 9, 1, 7, 11, 3, 2, 4], iv: 0, t: 0 }; dim(E); box.children[0].appendChild(room(E, FY)); box.children[2].appendChild(bench(E, FY));
    // the one nearest the middle is lit first; they are painted one after another, from the middle out
    var mid = S.pics.slice().sort(function (a, b) { function r(p) { return Math.hypot(p.x + p.w / 2 - E.VW / 2, p.y + p.h / 2 - E.VH * .4); } return r(a) - r(b); }); S.pics.forEach(function (p) { build(p, E); }); S.at = S.pics.indexOf(mid[0]);
    if (src) { fill(mid); S.iv2 = setInterval(retry, 60000); } else originals(mid);
    if (!E.still) S.iv = setInterval(step, STEP);
  }
  function unmount() { if (!S) return; clearInterval(S.iv); clearInterval(S.iv2); clearTimeout(S.t); S.jobs.forEach(function (q) { q.stop(); }); var b = S.box; S = null; if (b.parentNode) b.parentNode.removeChild(b); }
  NPScene.register('gallery', { mount: mount, update: function (E) { if (!S) return; if (S.wants !== wants(E)) mount(S.host, E); else dim(E); }, unmount: unmount });
})();
