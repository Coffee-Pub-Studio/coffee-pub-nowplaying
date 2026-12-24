// Background: Spring. A cherry orchard at sunrise: hazy hills, trees in bloom, a wildflower meadow, and blossoming
// branches reaching in from both top corners. Motion: the front flowers sway, petals drift down, two butterflies wander.
// Drawn with the shared kit in public/scenes/botany.js.
(function () {
  var B = window.NPSpring, f = B.f;
  function wave(R, amp) { var p = [R() * 6, R() * 6, R() * 6]; return function (x) { return amp * (0.6 * Math.sin(x / 310 + p[0]) + 0.3 * Math.sin(x / 130 + p[1]) + 0.1 * Math.sin(x / 47 + p[2])); }; }
  function hill(VW, VH, y, w, fill) { var d = 'M-20 ' + VH, x; for (x = -20; x <= VW + 20; x += 16) d += 'L' + x + ' ' + f(y + w(x)); return '<path d="' + d + 'L' + (VW + 20) + ' ' + VH + 'Z" fill="' + fill + '"/>'; }

  function tree(R, x, y, h, tone) {   // a cherry tree in bloom, built from soft puffs: shadow, body, light
    var T = tone, s = '<path d="M' + f(x - h * .035) + ' ' + f(y) + 'C' + f(x - h * .01) + ' ' + f(y - h * .3) + ' ' + f(x - h * .1) + ' ' + f(y - h * .45) + ' ' + f(x - h * .22) + ' ' + f(y - h * .62) + 'L' + f(x - h * .02) + ' ' + f(y - h * .42) + 'L' + f(x + h * .2) + ' ' + f(y - h * .64) + 'C' + f(x + h * .09) + ' ' + f(y - h * .42) + ' ' + f(x + h * .03) + ' ' + f(y - h * .3) + ' ' + f(x + h * .045) + ' ' + f(y) + 'Z" fill="' + T[3] + '"/>', k, i, L;
    for (L = 0; L < 3; L++) for (i = 0; i < (L ? 46 : 34); i++) {
      var a = R() * 6.283, q = Math.sqrt(R()), cx = x + Math.cos(a) * q * h * (.42 - L * .03) - L * h * .035, cy = y - h * .68 + Math.sin(a) * q * h * (.27 - L * .03) + (1 - L) * h * .035;
      k = h * (.085 - L * .022) * (.7 + R() * .6); s += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(k) + '" fill="' + T[L] + '" fill-opacity="' + (L === 2 ? .75 : .9) + '"/>';
    }
    return s;
  }
  function branch(R, x, y, ang, len, w, depth, out) {   // walks outward, tapering, with side twigs and blossom clusters
    var n = 9, st = len / n, i, d = 'M' + f(x) + ' ' + f(y), pts = [[x, y, w]];
    for (i = 1; i <= n; i++) {
      ang += (R() - .5) * 22 + (depth ? 0 : 1.2); x += Math.cos(ang * Math.PI / 180) * st; y += Math.sin(ang * Math.PI / 180) * st;
      pts.push([x, y, w * (1 - i / n * .8)]);
      if (depth < 2 && i > 1 && i < n && R() < (depth ? .5 : .82)) branch(R, x, y, ang + (i % 2 ? 1 : -1) * (32 + R() * 28), len * (depth ? .42 : .36) * (1.15 - i / n * .5), w * (1 - i / n * .7) * .55, depth + 1, out);
      if ((depth && i % 3 === 0) || i === n) cluster(R, x, y, out, i === n ? 4 : 3);
    }
    for (i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i]; out.w.push('<path d="M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + '" stroke-width="' + f(b[2] + .8) + '"/>'); out.h.push('<path d="M' + f(a[0]) + ' ' + f(a[1] - b[2] * .25) + 'L' + f(b[0]) + ' ' + f(b[1] - b[2] * .25) + '" stroke-width="' + f(b[2] * .3) + '"/>'); }
  }
  function cluster(R, x, y, out, n) {
    var i, a, r;
    for (i = 0; i < 2; i++) { a = R() * 360; out.l.push(B.use('sb', R() > .4 ? 'lb' : 'la', x, y, a, 1.7 + R() * 1.3)); }
    if (R() < .6) out.l.push('<path d="M' + f(x) + ' ' + f(y) + 'l4 24" stroke="#7d9a52" stroke-width="1.4"/>' + B.use('sb', 'b0', x + 4, y + 24, 172, 2.3));
    for (i = 0; i < n; i++) { a = R() * 6.283; r = i ? 9 + R() * 12 : 0; out.f.push(B.use('sb', R() < .74 ? 'f0' : 'f3', x + Math.cos(a) * r, y + Math.sin(a) * r, R() * 360, 2 + R() * 1.5)); }
  }

  NPScene.register('spring', function (VW, VH, K) {
    var R = B.rng(4177), o = [], port = VW < VH, i, x, y, hy = VH * (port ? .58 : .56), my = VH * (port ? .72 : .71), sx = VW * .3;
    o.push('<defs>' + B.defs('sb') +
      '<linearGradient id="sbSky" x2="0" y2="1"><stop offset="0" stop-color="#4a86a8"/><stop offset=".34" stop-color="#9cc6cc"/><stop offset=".68" stop-color="#ffdcb8"/><stop offset="1" stop-color="#ffd09a"/></linearGradient>' +
      '<radialGradient id="sbSun"><stop offset="0" stop-color="#fff3cf"/><stop offset=".12" stop-color="#ffe6b0" stop-opacity=".85"/><stop offset=".45" stop-color="#ffd09a" stop-opacity=".32"/><stop offset="1" stop-color="#ffc58c" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="sbMist" x2="0" y2="1"><stop offset="0" stop-color="#f9dcc0" stop-opacity="0"/><stop offset=".5" stop-color="#f9dcc0" stop-opacity=".6"/><stop offset="1" stop-color="#f9dcc0" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="sbMead" x2="0" y2="1"><stop offset="0" stop-color="#8fa964"/><stop offset=".35" stop-color="#5d8549"/><stop offset="1" stop-color="#1f3f2a"/></linearGradient>' +
      '<filter id="sbS1" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6"/></filter><filter id="sbS2" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="16 5"/></filter><filter id="sbS3" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter></defs>');
    o.push('<rect width="' + f(VW) + '" height="' + f(hy + 90) + '" fill="url(#sbSky)"/>');
    var cl = ''; for (i = 0; i < 26; i++) { x = R() * VW; y = VH * (.12 + R() * .3); cl += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(60 + R() * 150) + '" ry="' + f(4 + R() * 9) + '" fill="' + (R() < .5 ? '#ffe3cd' : '#fff4e6') + '" fill-opacity="' + f(.22 + R() * .32) + '"/>'; }
    o.push('<g filter="url(#sbS2)">' + cl + '</g><circle cx="' + f(sx) + '" cy="' + f(hy - 34) + '" r="' + f(VH * .42) + '" fill="url(#sbSun)"/>');
    [[-46, 34, '#a9b7b0'], [-12, 26, '#8fa89c'], [22, 20, '#7b9a80']].forEach(function (h) {
      o.push(hill(VW, VH, hy + h[0], wave(R, h[1]), h[2]) + '<rect y="' + f(hy + h[0] + 6) + '" width="' + f(VW) + '" height="80" fill="url(#sbMist)"/>'); });
    // The orchard: a far row in the haze, then nearer trees standing to the sides.
    var far = '', near = '', FT = ['#c79aa3', '#dcb0b6', '#efcdca', '#7d7068'], NT = ['#b06680', '#dd8fa6', '#f7c6d0', '#4a3732'];
    for (x = -20; x < VW + 40; x += 62 + R() * 44) far += tree(R, x, hy + 74 + R() * 12, 74 + R() * 34, FT);
    o.push('<g filter="url(#sbS1)">' + far + '</g><rect y="' + f(hy + 26) + '" width="' + f(VW) + '" height="90" fill="url(#sbMist)"/>');
    o.push(hill(VW, VH, my - 46, wave(R, 12), 'url(#sbMead)'));
    (port ? [[.05, 250], [.9, 230], [.7, 150]] : [[.035, 300], [.17, 205], [.29, 150], [.73, 160], [.85, 220], [.975, 310]]).forEach(function (t) { var ty = my - 60 + t[1] * .22; near += '<ellipse cx="' + f(VW * t[0] + 14) + '" cy="' + f(ty + 2) + '" rx="' + f(t[1] * .4) + '" ry="' + f(t[1] * .035) + '" fill="#29482c" fill-opacity=".45"/>' + tree(R, VW * t[0], ty, t[1], NT); });
    o.push('<g filter="url(#sbS1)">' + near + '</g>');
    // Meadow: grass and flowers grow with nearness.
    var G = ['', '', ''], GC = ['#a3bb6c', '#5f8c4a', '#2f5a35'], fl = '', top = my - 26, H = VH - top;
    for (i = 0; i < 1500; i++) { var q = Math.pow(R(), .8); x = R() * VW; y = top + q * H; var L = 6 + q * 46 * (.6 + R() * .6), b = (R() - .5) * L * .6; G[Math.min(2, (q * 2.4 + R() * .7) | 0)] += 'M' + f(x) + ' ' + f(y) + 'q' + f(b * .2) + ' ' + f(-L * .6) + ' ' + f(b) + ' ' + f(-L); }
    for (i = 0; i < 3; i++) o.push('<path d="' + G[i] + '" fill="none" stroke="' + GC[i] + '" stroke-width="' + (1.1 + i * .8) + '" stroke-opacity=".75" stroke-linecap="round"/>');
    var DOT = ['#f3a9bd', '#f6cf5a', '#a5b3ec', '#fff6ee'], list = [];
    for (i = 0; i < 520; i++) list.push([Math.pow(R(), 1.25), R() * VW, R() * 4 | 0, R() * 360]);
    list.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (p) { y = top + 8 + p[0] * H * .92;
      if (p[0] < .3) fl += '<circle cx="' + f(p[1]) + '" cy="' + f(y) + '" r="' + f(1.3 + p[0] * 7) + '" fill="' + DOT[p[2]] + '"/>';
      else fl += '<g transform="translate(' + f(p[1]) + ' ' + f(y) + ')scale(1 .78)">' + B.use('sb', 'f' + p[2], 0, 0, p[3], .55 + p[0] * 1.5) + '</g>'; });
    o.push(fl);
    // Branches from the top corners; a softer set behind for depth.
    function boughs(seed, list, fil) { var r = B.rng(seed), out = { w: [], h: [], l: [], f: [] }; list.forEach(function (a) { branch(r, a[0], a[1], a[2], a[3], a[4], 0, out); });
      return '<g' + (fil || '') + '><g stroke="#4b342d" stroke-linecap="round" fill="none">' + out.w.join('') + '</g><g stroke="#8a6656" stroke-linecap="round" fill="none">' + out.h.join('') + '</g>' + out.l.join('') + out.f.join('') + '</g>'; }
    var W = Math.min(VW, 1700), u = port ? 1.1 : 1;
    var over = boughs(91, [[-20, 150, -12, W * .24 * u, 9], [VW + 20, 190, 196, W * .2 * u, 9]], ' filter="url(#sbS3)" opacity=".75"') +
      boughs(port ? 23 : 57, [[-30, 30, 14, W * .36 * u, 17], [VW + 30, 10, 164, W * .33 * u, 16], [-30, 210, 4, W * .15 * u, 9]]);

    // Moving front: swaying flowers, drawn from sprites.
    var SP = [], PX = 200;
    function sprite(fn) { var c = document.createElement('canvas'); c.width = c.height = PX; var g = c.getContext('2d'); g.translate(PX / 2, PX / 2); g.scale(PX / 11.5, PX / 11.5); fn(g); return c; }
    B.KIND.forEach(function (k, n) { SP.push(sprite(function (g) {
      var gr = g.createRadialGradient(0, 0, 0, 0, 0, 5.4), p = new Path2D(k.p), i, a; k.g.forEach(function (c, j) { gr.addColorStop([0, .45, 1][j], c); });
      for (i = 0; i < k.n; i++) { g.save(); g.rotate(i * 2 * Math.PI / k.n); g.fillStyle = gr; g.fill(p); g.strokeStyle = k.edge; g.lineWidth = .16; g.stroke(p); g.globalAlpha = .35; g.beginPath(); g.moveTo(0, -1.6); g.lineTo(0, -3.8); g.stroke(); g.restore(); }
      function dot(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
      if (n === 1) { for (i = 0; i < 9; i++) dot(1.45 * Math.cos(i * .7), 1.45 * Math.sin(i * .7), .62, '#ee8f1f'); dot(0, 0, 1.6, '#e27a12'); dot(0, 0, .95, '#a94f08'); }
      else if (n === 2) { dot(0, 0, 1.35, '#fdfbf0'); dot(0, 0, .9, '#eeb72f'); dot(0, 0, .35, '#a86a10'); }
      else { for (i = 0; i < 8; i++) { a = i * .785 + .2; dot(1.8 * Math.cos(a), 1.8 * Math.sin(a), .3, '#f0b93a'); } dot(0, 0, .55, n ? '#a9bd63' : '#8f2a4c'); }
    })); });
    ['#d9486e', '#fbc44d', '#f3b6c6'].forEach(function (c, n) { SP.push(sprite(function (g) {   // tulips
      var dk = ['#9c2347', '#e08a22', '#cf7690'][n], gr = g.createLinearGradient(0, -5, 0, 4); gr.addColorStop(0, c); gr.addColorStop(1, dk);
      g.lineWidth = .14; g.strokeStyle = dk; g.fillStyle = dk;
      g.fill(new Path2D('M-2.2 3C-3.4 0 -2 -3.8 -.6 -4.8L0 -3L.6 -4.8C2 -3.8 3.4 0 2.2 3Z')); g.fillStyle = gr;
      ['M0 4C-4.2 3.6 -4 -1.6 -2.9 -4.6C-1.2 -3 .2 0 0 4Z', 'M0 4C4.2 3.6 4 -1.6 2.9 -4.6C1.2 -3 -.2 0 0 4Z', 'M0 4C-2.6 2 -1.9 -2.4 0 -4.3C1.9 -2.4 2.6 2 0 4Z'].forEach(function (d) { var p = new Path2D(d); g.fill(p); g.stroke(p); });
      g.globalAlpha = .3; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-.4, 2.4); g.quadraticCurveTo(-.9, -1, 0, -3.2); g.stroke();
    })); });
    var ST = [], n = Math.round(VW / (K.lite ? 44 : 25));
    for (i = 0; i < n; i++) { x = (i + R()) / n; var e = Math.pow(Math.abs(x - .5) * 2, 1.4), kd = R() * 7 | 0; ST.push({ x: x * VW, h: 46 + e * 150 + R() * 62, k: kd, z: (kd > 3 ? 46 : 40) + R() * 18, p: R() * 6.3, b: (R() - .5) * 34, r: (R() - .5) * .7 }); }
    ST.sort(function (a, b) { return b.h - a.h; });
    function leaf(c, x, y, a, l, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -l * .2, l, 0); c.quadraticCurveTo(l * .5, l * .12, 0, 0); c.fill(); c.restore(); }
    function back(c, t) {
      ST.forEach(function (s, i) {
        var g = Math.sin(t * .8 + s.x * .006 + s.p * .3) * .7 + Math.sin(t * 1.9 + s.p) * .3, y0 = VH + 8, hx = s.x + s.b + g * s.h * .055, hy = VH - s.h, mx = s.x + s.b * .15, m = VH - s.h * .5;
        c.strokeStyle = i % 2 ? '#4f8348' : '#3b6a3d'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(s.x, y0); c.quadraticCurveTo(mx, m, hx, hy); c.stroke();
        leaf(c, s.x, y0, -1.95 + g * .03, s.h * .68, '#3f7343'); leaf(c, s.x, y0, -1.2 + g * .03, s.h * .6, '#5d924f');
        c.save(); c.translate(hx, hy); c.rotate(s.r * (s.k > 3 ? .4 : 1) + g * .07); if (s.k < 4) c.scale(1, .88); c.drawImage(SP[s.k], -s.z / 2, s.k > 3 ? -s.z * .8 : -s.z / 2, s.z, s.z); c.restore();
      });
    }
    var P = []; for (i = 0; i < (K.lite ? 14 : 34); i++) P.push({ x: R() * VW, y: R() * VH, v: 22 + R() * 26, s: 5 + R() * 6, p: R() * 6.3, c: ['#f6b9c9', '#fbd9e0', '#fff0f1', '#ee9db4'][i % 4] });
    var BF = [{ x: .3, y: .62, p: 0, c: '#f7e7a6', d: '#c99a3a' }, { x: .72, y: .58, p: 3, c: '#a9b9f0', d: '#5a68b4' }];
    function draw(c, t, dt) {
      P.forEach(function (p) { p.y += p.v * dt; p.x += (14 + 26 * Math.sin(t * .7 + p.p)) * dt; if (p.y > VH + 10) { p.y = -10; p.x = R() * VW; } if (p.x > VW + 10) p.x = -10;
        c.save(); c.translate(p.x, p.y); c.rotate(t * .9 + p.p); c.scale(1, .45 + .55 * Math.abs(Math.sin(t * 1.3 + p.p))); c.globalAlpha = .9; c.fillStyle = p.c; c.beginPath(); c.moveTo(0, p.s); c.bezierCurveTo(-p.s, p.s * .3, -p.s * .8, -p.s, 0, -p.s * .7); c.bezierCurveTo(p.s * .8, -p.s, p.s, p.s * .3, 0, p.s); c.fill(); c.restore(); });
      BF.forEach(function (b) { var u = t * .16 + b.p, x = VW * (b.x + .13 * Math.sin(u) + .03 * Math.sin(u * 3.1)), y = VH * (b.y + .06 * Math.sin(u * 1.7) + .012 * Math.sin(t * 2.2)), w = .25 + .75 * Math.abs(Math.sin(t * 5.5 + b.p));
        c.save(); c.translate(x, y); c.rotate(.35 * Math.cos(u)); [-1, 1].forEach(function (s) { c.save(); c.scale(s * w, 1); c.fillStyle = b.c; c.strokeStyle = b.d; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(5, -15, 19, -15, 16, -4); c.bezierCurveTo(15, 1, 6, 2, 0, 0); c.bezierCurveTo(9, 1, 14, 6, 10, 11); c.bezierCurveTo(6, 14, 1, 7, 0, 0); c.fill(); c.stroke(); c.restore(); });
        c.strokeStyle = '#3a2c26'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -5); c.lineTo(0, 7); c.stroke(); c.restore(); });
    }
    return { bg: '#6f98a0', light: true, svg: o.join(''), drawBack: back, over: over, draw: draw };
  });
})();
