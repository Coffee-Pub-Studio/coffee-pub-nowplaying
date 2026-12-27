// Background: Raven Post. A castle above a misty valley, lit by the hour of the day, with ravens carrying letters to and
// from the tallest tower. Three pictures of the same view (day, dusk, night) fade into each other; the sky, stars, clouds,
// pennants and birds are drawn live. Own-DOM scene. When the theme's own clock chimes the hour, five ravens leave the tower.
// The pictures come from tools/ravenpost-land.py, the ravens from scenes/ravenkit.js.
(function () {
  'use strict';
  var RAVEN = window.NPRaven, ART = RAVEN.art, raven = RAVEN.draw, flap = RAVEN.flap, S = null, TAU = Math.PI * 2;
  // Where the flagpoles and the ravens' window are in the pictures, as a part of their width and height.
  var PINS = { land: { flags: [[0.4923, 0.432], [0.6099, 0.432], [0.5016, 0.2575], [0.4689, 0.093]], rook: [0.469, 0.2379] },
    port: { flags: [[0.4159, 0.4831], [0.6123, 0.4831], [0.4313, 0.3908], [0.3763, 0.3039]], rook: [0.3766, 0.3804] } };
  function now() { return window.NPClockNow ? window.NPClockNow() : new Date(); }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; } function sm(a, b, x) { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }
  function rng(q) { return function () { q = (q * 16807) % 2147483647; return q / 2147483647; }; }
  // How much night and day there is at h o'clock; what is left over is dawn or dusk.
  function light(h) { return { night: 1 - sm(5.4, 6.8, h) + sm(19.2, 20.8, h), day: sm(7.2, 8.8, h) * (1 - sm(16.4, 18, h)), dawn: h < 12 }; }
  var SKY = { day: ['#4f86bd', '#8db6d9', '#cfdfe6'], dusk: ['#43508c', '#a87a9c', '#f3b183'], dawn: ['#5a6fa8', '#c39bb4', '#f8cdae'], night: ['#070d24', '#13214a', '#33487c'] };
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function sky(L, i) { var a = hex(SKY.night[i]), b = hex(SKY.day[i]), c = hex(SKY[L.dawn ? 'dawn' : 'dusk'][i]), k = 1 - L.night - L.day; return 'rgb(' + a.map(function (x, j) { return Math.round(x * L.night + b[j] * L.day + c[j] * k); }).join(',') + ')'; }

  // ---- one flight: a curve from a to b, s0 and s1 = size at each end ----
  function fly(s, o) { s.birds.push({ a: o.a, m: o.m, b: o.b, s0: o.s0, s1: o.s1, d: o.d, t: -(o.wait || 0), p: s.R() * 9, letter: o.letter }); }
  function courier(s, out, wait) {
    var R = s.R, k = s.rook, W = s.W, H = s.H, L = R() < .5, far = [L ? -W * .08 : W * 1.08, H * (.06 + R() * .5)], big = Math.min(W, H) * (.045 + R() * .07), mid = [(k[0] + far[0]) / 2 + (R() - .5) * W * .2, Math.min(k[1], far[1]) - H * R() * .16];
    fly(s, out ? { a: k, m: mid, b: far, s0: s.u * 5, s1: big, d: 9 + R() * 4, letter: 1, wait: wait } : { a: far, m: mid, b: k, s0: big, s1: s.u * 5, d: 10 + R() * 4, letter: 1, wait: wait });
  }
  function box(s, x, y, w, h) { s.dirty.push([x - 3, y - 3, w + 6, h + 6]); }
  function frame(s, t, dt) {
    var c = s.c1, i, b, B = s.near; if (t - s.slow > .062) { s.slow = t; c.clearRect(B[0], B[1], B[2], B[3]); // the castle's own little canvas, at a gentle pace
    s.pins.flags.forEach(function (f, n) { // pennants
      var x = f[0], y = f[1], w = s.u * (n === s.pins.flags.length - 1 ? 15 : 9), h = w * .36, j, q; c.fillStyle = s.L.night > .5 ? '#6a1220' : '#b3202a'; c.beginPath(); c.moveTo(x, y);
      for (j = 1; j <= 6; j++) { q = j / 6; c.lineTo(x + w * q, y + h * (.5 * q) + Math.sin(t * 5.2 - q * 5 + n) * h * .22 * q); } for (j = 5; j >= 0; j--) { q = j / 6; c.lineTo(x + w * q, y + h * (1 - .5 * q) + Math.sin(t * 5.2 - q * 5 + n) * h * .22 * q); } c.fill(); });
    for (i = 0; i < 2; i++) { var a = t * (.34 + i * .07) + i * 2.6, z = s.u * (4.6 + i), x = s.rook[0] + Math.cos(a) * s.u * (30 + i * 16), y = s.rook[1] - s.u * (8 - i * 13) + Math.sin(a) * s.u * 7; raven(c, x, y, z, flap(t, i * .4), Math.sin(a) > 0 ? -1 : 1, 0, 0); } }
    if (t > s.next) { courier(s, s.R() < .5); s.next = t + (s.lite ? 16 : 8) + s.R() * 9; }
    c = s.c; s.dirty.forEach(function (r) { c.clearRect(r[0], r[1], r[2], r[3]); }); s.dirty = []; i = s.birds.some(function (q) { return q.t + dt >= 0; }); if (i !== s.up) { s.up = i; s.cv.style.display = i ? '' : 'none'; }
    for (i = s.birds.length - 1; i >= 0; i--) { b = s.birds[i]; b.t += dt; if (b.t < 0) continue; var q = b.t / b.d; if (q >= 1) { s.birds.splice(i, 1); continue; } var e = b.s1 > b.s0 ? q * q * .6 + q * .4 : 1 - ((1 - q) * (1 - q) * .6 + (1 - q) * .4), v = 1 - e, px = v * v * b.a[0] + 2 * v * e * b.m[0] + e * e * b.b[0], py = v * v * b.a[1] + 2 * v * e * b.m[1] + e * e * b.b[1], dx = v * (b.m[0] - b.a[0]) + e * (b.b[0] - b.m[0]), dy = v * (b.m[1] - b.a[1]) + e * (b.b[1] - b.m[1]), zz = b.s0 + (b.s1 - b.s0) * e, dir = dx < 0 ? -1 : 1, f = flap(t, b.p);
      raven(c, px, py + f * zz * .05, zz, f, dir, Math.max(-.5, Math.min(.5, Math.atan2(dy, Math.abs(dx)))) * .7, b.letter); box(s, px - zz * 1.2, py - zz * 1.4, zz * 2.4, zz * 2.8); }
  }
  // ---- what changes with the clock ----
  function clouds(s) { // the cloud bank, tinted by the light
    var c0 = s.cloud, im = s.img; if (!im || !im.width) return; var c = c0.getContext('2d'), L = s.L, k = 1 - L.night - L.day; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, c0.width, c0.height); c.drawImage(im, 0, 0, c0.width / 2, c0.height); c.drawImage(im, c0.width / 2, 0, c0.width / 2, c0.height); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(' + [255 * L.day + 255 * k + 74 * L.night, 252 * L.day + 188 * k + 92 * L.night, 248 * L.day + 170 * k + 142 * L.night].map(Math.round).join(',') + ')'; c.fillRect(0, 0, c0.width, c0.height); c.globalCompositeOperation = 'destination-in'; c.drawImage(im, 0, 0, c0.width / 2, c0.height); c.drawImage(im, c0.width / 2, 0, c0.width / 2, c0.height); c0.style.opacity = .92 * L.day + .85 * k + .55 * L.night; }
  function paint(s) {
    var d = now(), h = d.getHours() + d.getMinutes() / 60, L = s.L = light(h); s.sky.style.background = 'linear-gradient(' + sky(L, 0) + ',' + sky(L, 1) + ' 26%,' + sky(L, 2) + ' ' + (s.port ? 40 : 34) + '%)'; s.stars.style.opacity = L.night; s.pic.dusk.style.opacity = L.night > .99 || L.day > .99 ? 0 : 1; s.pic.day.style.opacity = L.day; s.pic.night.style.opacity = L.night; s.mist.style.opacity = .30 * L.day + .34 * (1 - L.day - L.night) + .16 * L.night; s.mist.style.setProperty('--m', L.night > .5 ? '120,146,200' : L.day > .5 ? '236,242,246' : '244,206,200'); clouds(s);
  }
  function starfield(s) { var c0 = s.stars, c = c0.getContext('2d'), R = rng(41), i, W = c0.width = s.W, H = c0.height = s.H * .45, x, y, r, m = s.u * 14, mx = W * (s.port ? .76 : .60), my = s.H * (s.port ? .12 : .075); for (i = 0; i < 260; i++) { x = R() * W; y = Math.pow(R(), 1.3) * H; r = s.u * (.3 + R() * R() * 1.1); c.fillStyle = 'rgba(' + (R() < .2 ? '255,226,190' : '214,228,255') + ',' + (.35 + R() * .6) + ')'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    var g = c.createRadialGradient(mx, my, m * .6, mx, my, m * 6); g.addColorStop(0, 'rgba(190,212,255,.42)'); g.addColorStop(.3, 'rgba(150,180,240,.13)'); g.addColorStop(1, 'rgba(150,180,240,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); g = c.createRadialGradient(mx - m * .3, my - m * .3, m * .1, mx, my, m); g.addColorStop(0, '#fbfaf0'); g.addColorStop(1, '#d3dcea'); c.fillStyle = g; c.beginPath(); c.arc(mx, my, m, 0, TAU); c.fill(); c.fillStyle = 'rgba(150,164,190,.30)'; [[-.3, -.15, .26], [.25, .2, .2], [.05, -.45, .14], [-.15, .42, .17], [.45, -.2, .12]].forEach(function (q) { c.beginPath(); c.ellipse(mx + q[0] * m, my + q[1] * m, q[2] * m, q[2] * m * .8, .4, 0, TAU); c.fill(); }); }

  NPScene.register('ravenpost', {
    light: true,
    mount: function (host, E) {
      var s = S = { host: host, W: E.W, H: E.H, u: Math.min(E.W, E.H) / 540, port: E.H > E.W, lite: E.lite, still: E.still, R: rng(now().getMinutes() * 977 + 5), birds: [], dirty: [], next: 3, pic: {} }, P = s.port ? 'port' : 'land', iw = s.port ? 9 : 16, ih = s.port ? 16 : 9, k = Math.max(s.W / iw, s.H / ih);
      host.innerHTML = '<style>.own .rpl{position:absolute;inset:0;width:100%;height:100%}.own .rppic{object-fit:cover;object-position:50% 100%;transition:opacity 2s}.own .rpcl{position:absolute;left:0;top:0;width:200%;height:' + (s.port ? 34 : 40) + '%;will-change:transform}.own .rpm{position:absolute;left:-60%;right:-60%;top:' + (s.port ? 50 : 52) + '%;height:20%;background:radial-gradient(ellipse 22% 42% at 22% 55%,rgb(var(--m)),rgba(var(--m),0)),radial-gradient(ellipse 26% 34% at 52% 64%,rgb(var(--m)),rgba(var(--m),0)),radial-gradient(ellipse 20% 40% at 80% 48%,rgb(var(--m)),rgba(var(--m),0))}' + (E.still || E.lite ? '' : '@keyframes rpc{to{transform:translateX(-50%)}}@keyframes rpm{from{transform:translateX(-9%)}to{transform:translateX(9%)}}.own .rpcl{animation:rpc 420s steps(1680) infinite}.own .rpm{animation:rpm 70s steps(280) infinite alternate}') +
        '</style><div class="rpl"></div><canvas class="rpl" style="height:45%"></canvas><canvas class="rpcl"></canvas>' + ['dusk', 'day', 'night'].map(function (n) { return '<img alt="" class="rpl rppic" data-n="' + n + '" src="' + ART(P + '-' + n) + '">'; }).join('') + '<div class="rpm"></div><canvas style="position:absolute"></canvas><canvas class="rpl" style="display:none"></canvas>';
      var q = host.children; s.sky = q[1]; s.stars = q[2]; s.cloud = q[3]; host.querySelectorAll('.rppic').forEach(function (e) { s.pic[e.dataset.n] = e; }); s.mist = q[7]; s.cv1 = q[8]; s.cv = q[9];
      var pin = PINS[P], ox = (s.W - iw * k) / 2, oy = s.H - ih * k, to = function (p) { return [ox + p[0] * iw * k, oy + p[1] * ih * k]; }; s.pins = { flags: pin.flags.map(to) }; s.rook = to(pin.rook);
      s.cloud.width = Math.min(2400, s.W * 1.5); s.cloud.height = s.cloud.width / 2 * .42; starfield(s); s.img = new Image(); s.img.onload = function () { if (S === s) clouds(s); }; s.img.src = ART('clouds'); paint(s); s.timer = setInterval(function () { paint(s); }, 30000);
      s.dpr = Math.min(window.devicePixelRatio || 1, E.lite ? 1 : 1.5); s.cv.width = s.W * s.dpr; s.cv.height = s.H * s.dpr; s.c = s.cv.getContext('2d'); s.c.scale(s.dpr, s.dpr); s.slow = -1; s.up = false;
      var n = s.near = [s.rook[0] - 56 * s.u, s.rook[1] - 90 * s.u, 190 * s.u, 180 * s.u].map(Math.round); s.cv1.style.cssText += ';left:' + n[0] + 'px;top:' + n[1] + 'px;width:' + n[2] + 'px;height:' + n[3] + 'px'; s.cv1.width = n[2] * s.dpr; s.cv1.height = n[3] * s.dpr; s.c1 = s.cv1.getContext('2d'); s.c1.scale(s.dpr, s.dpr); s.c1.translate(-n[0], -n[1]);
      RAVEN.flock = function (n) { if (!s.still) for (var i = 0; i < n; i++) courier(s, true, i * .38); };
      if (E.still) { s.next = 1e9; frame(s, 1, .03); return; }
      var t0 = performance.now(), last = 0, gap = E.lite ? 54 : 32; courier(s, true, 1); (function step(n) { if (S !== s) return; s.raf = requestAnimationFrame(step); if (document.hidden || n - last < gap) return; var dt = Math.min(.1, (n - last) / 1000); last = n; frame(s, (n - t0) / 1000, dt); })(t0);
    },
    unmount: function () { if (S) { cancelAnimationFrame(S.raf); clearInterval(S.timer); S = null; RAVEN.flock = null; } }, update: function () {}
  });
})();
