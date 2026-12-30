// Background: Hi-Fi Den. A walnut listening room of the 1970s: a turntable, a receiver with a lit tuner, a tape deck, two tall
// speakers and shelves of records. The room is one picture; on it the tape reels turn, the meter needles and the lamps follow
// the music (lively on Now Playing, low on Idle, and the clock's own tune during a chime) and dust drifts through the light.
// Only small parts move, each on its own little layer, so a display never has to draw the whole room again.
// Built-in scene; see public/scenes/engine.js for the contract. Pictures: tools/rock-art (den.py prints the places below).
(function () {
  'use strict';
  var ART = window.NPRock.art, S = null;
  // Where things are in the two pictures (0..1; lengths are shares of the width): needles [x, y, length], reels and record [x, y, radius].
  var WIDE = /*WIDE*/{"pic": "hifi-room", "w": 2048, "h": 1152, "meters": [[0.4218, 0.5829, 0.0146], [0.4524, 0.5829, 0.0146], [0.7149, 0.6006, 0.0132], [0.7496, 0.6006, 0.0132]], "reels": [[0.7282, 0.4652, 0.0374], [0.7896, 0.4652, 0.0374]], "lamps": [[0.083, 0.3406], [0.917, 0.3406]], "tuner": [0.4949, 0.5634, 0.16146000000000002], "disc": [0.2595, 0.5777, 0.0516, 0.014]}, TALL = /*TALL*/{"pic": "hifi-room-tall", "w": 1152, "h": 2048, "meters": [[0.1079, 0.6295, 0.0303], [0.1712, 0.6295, 0.0303], [0.7157, 0.6409, 0.0273], [0.7873, 0.6409, 0.0273]], "reels": [[0.7398, 0.5525, 0.0771], [0.8665, 0.5525, 0.0772]], "lamps": [[1.1371, 0.4701]], "tuner": [0.2595, 0.6167, 0.33408]};
  function el(host, css, cls) { var d = document.createElement(cls || 'div'); d.style.cssText = 'position:absolute;' + css; host.appendChild(d); return d; }
  function pc(n) { return (n * 100).toFixed(3) + '%'; }
  function mount(host, o) {
    var D = o.VW < o.VH ? TALL : WIDE, k = Math.max(o.W / D.w, o.H / D.h), W = D.w * k, H = D.h * k, me, i;
    host.style.cssText = 'position:absolute;inset:0;background:#120804;overflow:hidden';
    var room = el(host, 'left:' + ((o.W - W) / 2) + 'px;top:' + ((o.H - H) / 2) + 'px;width:' + W + 'px;height:' + H + 'px'), im = el(room, 'inset:0;width:100%;height:100%', 'img'); im.alt = ''; im.src = ART(D.pic);
    function disc(x, y, r, css) { return el(room, 'left:' + (x * W - r * W) + 'px;top:' + (y * H - r * W) + 'px;width:' + 2 * r * W + 'px;height:' + 2 * r * W + 'px;' + css); }
    me = S = { o: o, raf: 0, last: 0, n: 0, a: 0, nd: [], lit: -1 };
    var lamps = D.lamps.map(function (p) { return disc(p[0], p[1], .15, 'background:radial-gradient(closest-side,rgba(255,150,60,.55),rgba(255,120,40,.2) 45%,rgba(255,110,30,0));opacity:.4'); });
    var tuner = disc(D.tuner[0], D.tuner[1], D.tuner[2], 'background:radial-gradient(closest-side,rgba(90,235,220,.5),rgba(60,200,200,.14) 50%,rgba(60,200,200,0));opacity:.4');
    var reels = D.reels.map(function (p) { var b = disc(p[0], p[1], p[2] * .86, ''); b.innerHTML = '<img alt="" style="width:100%;height:100%;display:block" src="' + ART('hifi-reel') + '">'; return b; });
    var needles = D.meters.map(function (m, i) { me.nd[i] = .1; return el(room, 'left:' + (m[0] * W - W * .0006) + 'px;bottom:' + (1 - m[1]) * H + 'px;width:' + W * .0012 + 'px;height:' + m[2] * 1.1 * W + 'px;background:#1c0c04;transform-origin:50% 100%;border-radius:1px'); });
    var rec = null; if (D.disc) { var q = D.disc, f = el(room, 'left:' + (q[0] - q[2]) * W + 'px;top:' + (q[1] * H - q[2] * W) + 'px;width:' + 2 * q[2] * W + 'px;height:' + 2 * q[2] * W + 'px;transform:scaleY(' + q[3] * H / (q[2] * W) + ')');
      rec = el(f, 'inset:0;border-radius:50%;background:radial-gradient(circle at 50% 21%,#ffe9c0 0 1.6%,transparent 1.8%),conic-gradient(from 0deg,rgba(255,220,180,0) 0 4%,rgba(255,220,180,.13) 7%,rgba(255,220,180,0) 10% 54%,rgba(255,220,180,.13) 57%,rgba(255,220,180,0) 60%)'); }
    var motes = [], mn = o.still ? 0 : o.lite ? 7 : 16; for (i = 0; i < mn; i++) { var z = .4 + .6 * Math.random(); motes.push({ z: z, x: Math.random() * o.W, y: Math.random() * o.H, p: Math.random() * 6.3, e: el(host, 'left:0;top:0;width:' + (z * .42).toFixed(2) + 'vmin;height:' + (z * .42).toFixed(2) + 'vmin;border-radius:50%;background:#ffd9a8;opacity:' + (.12 + .24 * z).toFixed(2)) }); }
    function pose(dt, t) {
      var song = NPRock.song() >= 0, L = NPRock.level(0); me.a += dt * (NPRock.live() || song ? 86 : 40);
      reels.forEach(function (r, i) { r.style.transform = 'rotate(' + (-me.a * (i ? .93 : 1) % 360).toFixed(1) + 'deg)'; });
      needles.forEach(function (n, i) { me.nd[i] += (NPRock.level(i * 1.7) - me.nd[i]) * Math.min(1, dt * 9); n.style.transform = 'rotate(' + (-46 + 92 * me.nd[i]).toFixed(1) + 'deg)'; });
      if (rec) rec.style.transform = 'rotate(' + (me.a * 2.2 % 360).toFixed(1) + 'deg)';
      motes.forEach(function (m) { m.x = (m.x + dt * o.s * 9 * m.z) % o.W; m.y = (m.y - dt * o.s * 5 * m.z + o.H) % o.H; m.e.style.transform = 'translate(' + (m.x + 14 * Math.sin(t * .3 + m.p)).toFixed(1) + 'px,' + (m.y + 9 * Math.sin(t * .4 + m.p)).toFixed(1) + 'px)'; });
      // The lamps' light covers a lot of the picture: it breathes only while a chime plays.
      var lit = song ? Math.round((.34 + .6 * L) * 12) / 12 : .42; if (lit !== me.lit && (!song || me.n % 2 === 0)) { me.lit = lit; lamps.forEach(function (x) { x.style.opacity = lit; }); tuner.style.opacity = lit; }
    }
    pose(0, 0); if (o.still) return;
    (function loop(n) { if (S !== me) return; me.raf = requestAnimationFrame(loop); if (document.hidden) { me.last = 0; return; } if (n - me.last < 1000 / (o.lite ? 10 : 20) - 2) return; var dt = me.last ? Math.min(.15, (n - me.last) / 1000) : 0; me.last = n; me.n++; pose(dt, n / 1000); })(performance.now());
  }
  NPScene.register('hifi', { mount: mount, unmount: function () { if (S) cancelAnimationFrame(S.raf); S = null; }, update: function () {} });
})();
