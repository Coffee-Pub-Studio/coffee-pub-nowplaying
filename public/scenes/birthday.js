// Birthday: a party room at night. Pennant bunting and string lights across the top, balloon bunches bobbing at
// both sides (tied to gifts), a cake with flickering candles, curly streamers and slow confetti.
NPScene.register('birthday', function (VW, VH, K) {
  var R = K.rng(1984), f = function (n) { return Math.round(n * 10) / 10; }, rn = function (a, b) { return a + R() * (b - a); }, i, j;
  var PAL = ['#ff6b8b', '#ffc857', '#5fd3c6', '#9d7bff', '#ff9f5a', '#7fd17f'];
  var defs = '<linearGradient id="bdWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1022"/><stop offset=".6" stop-color="#151a33"/><stop offset="1" stop-color="#22203d"/></linearGradient>' +
    '<pattern id="bdDots" width="46" height="46" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="3" fill="#ffffff" fill-opacity=".035"/><circle cx="34" cy="34" r="3" fill="#ffffff" fill-opacity=".035"/></pattern>' +
    '<linearGradient id="bdIcing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4f8"/><stop offset="1" stop-color="#f6d6e2"/></linearGradient>' +
    '<linearGradient id="bdCake" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8577a"/><stop offset=".5" stop-color="#e48aa8"/><stop offset="1" stop-color="#a84a6c"/></linearGradient>';
  var o = ['<rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#bdWall)"/><rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#bdDots)"/>'];
  // Floor / table edge
  var fy = VH - Math.min(90, VH * 0.1);
  o.push('<rect x="0" y="' + f(fy) + '" width="' + f(VW) + '" height="' + f(VH - fy) + '" fill="#120d1c"/><rect x="0" y="' + f(fy) + '" width="' + f(VW) + '" height="4" fill="#2c2340"/>');
  var ov = [], bulbs = [];
  // Two rows of pennant bunting.
  function bunting(y0, sag, n, size, off) {
    var s = '', seg = VW / n;
    for (var k = 0; k < n; k++) {
      var x0 = k * seg, x1 = x0 + seg, cy = function (u) { return y0 + 4 * sag * u * (1 - u); };
      s += '<path d="M' + f(x0) + ' ' + f(y0) + ' Q' + f(x0 + seg / 2) + ' ' + f(y0 + 2 * sag) + ' ' + f(x1) + ' ' + f(y0) + '" fill="none" stroke="#e8dcc8" stroke-opacity=".7" stroke-width="1.6"/>';
      var m = Math.max(4, Math.round(seg / (size * 1.5)));
      for (var q = 0; q < m; q++) {
        var u0 = (q + 0.15) / m, u1 = (q + 0.85) / m, ax = x0 + seg * u0, bx = x0 + seg * u1, ay = cy(u0), by = cy(u1), mx = (ax + bx) / 2, my = (ay + by) / 2 + size * 1.25, col = PAL[(k * m + q + off) % PAL.length];
        s += '<path d="M' + f(ax) + ' ' + f(ay) + 'L' + f(bx) + ' ' + f(by) + 'L' + f(mx) + ' ' + f(my) + 'z" fill="' + col + '"/><path d="M' + f(mx) + ' ' + f((ay + by) / 2) + 'L' + f(bx) + ' ' + f(by) + 'L' + f(mx) + ' ' + f(my) + 'z" fill="#000" fill-opacity=".14"/>';
      }
    }
    return s;
  }
  ov.push(bunting(-4, 34, Math.max(2, Math.round(VW / 520)), 22, 0));
  // String lights between the buntings.
  var nL = Math.max(3, Math.round(VW / 380)), segL = VW / nL, ls = '';
  for (i = 0; i < nL; i++) {
    var x0 = i * segL; ls += '<path d="M' + f(x0) + ' 70 Q' + f(x0 + segL / 2) + ' 130 ' + f(x0 + segL) + ' 70" fill="none" stroke="#2a2a3a" stroke-width="1.4"/>';
    for (j = 1; j < 8; j++) { var u = j / 8, bx = x0 + segL * u, by = 70 + 2 * u * (1 - u) * 60; ls += '<circle cx="' + f(bx) + '" cy="' + f(by + 3) + '" r="2.6" fill="#806a4a"/>'; bulbs.push({ x: bx, y: by + 4, r: 2.4, c: ['#ffd36b', '#ff8fa3', '#8fe6cf', '#fff1c9'][(i * 8 + j) % 4] }); }
  }
  ov.push(ls);
  // Curly streamers hanging from the top corners.
  function streamer(x, len, col, dir) { var d = 'M' + f(x) + ' 0', y = 0; for (var k = 0; k < len; k++) { d += ' q' + f(dir * 14) + ' 9 0 18 q' + f(-dir * 14) + ' 9 0 18'; } return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="3.2" stroke-linecap="round" stroke-opacity=".85"/>'; }
  ov.push(streamer(26, 6, PAL[0], 1) + streamer(52, 4, PAL[2], -1) + streamer(VW - 30, 6, PAL[1], -1) + streamer(VW - 58, 4, PAL[3], 1));
  // Gifts (bottom left) and a cake on a stand (bottom right).
  function gift(x, w, h, col, rib) {
    var y = fy - h + 6;
    return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="3" fill="' + col + '"/><rect x="' + f(x + w * 0.55) + '" y="' + f(y) + '" width="' + f(w * 0.45) + '" height="' + f(h) + '" rx="3" fill="#000" fill-opacity=".12"/>' +
      '<rect x="' + f(x - 3) + '" y="' + f(y - 2) + '" width="' + f(w + 6) + '" height="' + f(h * 0.22) + '" rx="3" fill="' + col + '"/><rect x="' + f(x - 3) + '" y="' + f(y - 2) + '" width="' + f(w + 6) + '" height="' + f(h * 0.22) + '" rx="3" fill="#fff" fill-opacity=".08"/>' +
      '<rect x="' + f(x + w / 2 - 5) + '" y="' + f(y - 2) + '" width="10" height="' + f(h + 2) + '" fill="' + rib + '"/>' +
      '<path d="M' + f(x + w / 2) + ' ' + f(y - 2) + 'c-24 -22 -30 2 0 0c30 2 24 -22 0 0z" fill="' + rib + '" stroke="' + rib + '" stroke-width="3"/>';
  }
  var gx = K.port ? 20 : 40;
  ov.push(gift(gx, 96, 74, '#9d7bff', '#ffc857') + gift(gx + 110, 70, 104, '#ff6b8b', '#fff1c9') + gift(gx + 60, 64, 48, '#5fd3c6', '#ff6b8b'));
  var cx = VW - (K.port ? 120 : 170), cw = 150, ch = 92, cyTop = fy - 34 - ch;
  var cake = '<path d="M' + f(cx - 100) + ' ' + f(fy - 34) + 'h200l-14 10h-172z" fill="#d9cfe6"/><rect x="' + f(cx - 8) + '" y="' + f(fy - 24) + '" width="16" height="22" fill="#cfc4dd"/><ellipse cx="' + f(cx) + '" cy="' + f(fy - 2) + '" rx="46" ry="6" fill="#cfc4dd"/>' +
    '<rect x="' + f(cx - cw / 2) + '" y="' + f(cyTop) + '" width="' + cw + '" height="' + ch + '" rx="6" fill="url(#bdCake)"/>' +
    '<rect x="' + f(cx - cw / 2) + '" y="' + f(cyTop + ch * 0.52) + '" width="' + cw + '" height="8" fill="#fff4f8" fill-opacity=".85"/>';
  var drip = 'M' + f(cx - cw / 2 - 2) + ' ' + f(cyTop - 4) + 'h' + (cw + 4) + 'v14';
  for (i = 0; i < 9; i++) { var dx = cw / 9, dl = 10 + R() * 18; drip += 'q' + f(-dx * 0.25) + ' ' + f(dl) + ' ' + f(-dx * 0.5) + ' 0q' + f(-dx * 0.25) + ' ' + f(-dl * 0.4) + ' ' + f(-dx * 0.5) + ' 0'; }
  cake += '<path d="' + drip + 'z" fill="url(#bdIcing)"/>';
  for (i = 0; i < 14; i++) cake += '<rect x="' + f(cx - cw / 2 + 8 + R() * (cw - 16)) + '" y="' + f(cyTop + 30 + R() * (ch - 40)) + '" width="5" height="2" rx="1" fill="' + PAL[i % PAL.length] + '"/>';
  var flames = [];
  for (i = 0; i < 5; i++) { var kx = cx - 48 + i * 24, kh = 34; cake += '<rect x="' + f(kx - 3) + '" y="' + f(cyTop - 4 - kh) + '" width="6" height="' + kh + '" fill="' + PAL[i] + '"/><rect x="' + f(kx - 3) + '" y="' + f(cyTop - 4 - kh) + '" width="6" height="' + kh + '" fill="url(#bdStripe)"/><line x1="' + f(kx) + '" y1="' + f(cyTop - 4 - kh) + '" x2="' + f(kx) + '" y2="' + f(cyTop - 10 - kh) + '" stroke="#2a1a10" stroke-width="1.4"/>'; flames.push({ x: kx, y: cyTop - 12 - kh, ph: R() * 6.3 }); }
  defs += '<pattern id="bdStripe" width="6" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="4" fill="#fff" fill-opacity=".55"/></pattern>';
  ov.push(cake);

  // Balloon bunches: anchored at the gifts (left) and beside the cake (right), drawn on the back canvas so they bob.
  function balloonSprite(col) {
    var c = document.createElement('canvas'); c.width = 100; c.height = 130; var g = c.getContext('2d');
    g.fillStyle = col; g.beginPath(); g.ellipse(50, 56, 40, 50, 0, 0, 6.283); g.fill();
    g.beginPath(); g.moveTo(44, 108); g.lineTo(56, 108); g.lineTo(50, 100); g.fill();
    var gr = g.createRadialGradient(36, 36, 2, 50, 56, 52); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(50, 56, 40, 50, 0, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(34, 34, 6, 11, -0.5, 0, 6.283); g.fill();
    return c;
  }
  var bs = PAL.map(balloonSprite), balloons = [];
  function bunch(ax, ay, n, spread, top) {
    for (var k = 0; k < n; k++) { var u = n > 1 ? k / (n - 1) - 0.5 : 0; balloons.push({ ax: ax, ay: ay, bx: ax + u * spread + rn(-20, 20), by: top + rn(-40, 50) + Math.abs(u) * 60, sc: rn(0.85, 1.15), c: (k + (ax > VW / 2 ? 3 : 0)) % bs.length, ph: rn(0, 6.3), w: rn(0.35, 0.6) }); }
    balloons.sort(function (a, b) { return a.by - b.by; });
  }
  var topY = K.port ? VH * 0.62 : VH * 0.32;
  bunch(gx + 145, fy - 104, 4, 200, topY);
  bunch(cx - 96, fy - 36, 3, 150, topY + 40);

  var conf = [];
  for (i = 0; i < (K.lite ? 30 : 60); i++) conf.push({ x: rn(0, VW), y: rn(-VH, VH), vy: rn(16, 30), sw: rn(8, 22), w: rn(0.4, 1), ph: rn(0, 6.3), r: rn(0, 6.3), vr: rn(-2, 2), fl: rn(2, 5), c: PAL[(R() * PAL.length) | 0], round: R() < 0.35 });

  return {
    bg: '#0c1022', defs: defs, svg: o.join(''), over: ov.join(''),
    drawBack: function (c, t) {
      for (var k = 0; k < balloons.length; k++) {
        var b = balloons[k], sx = Math.sin(t * b.w + b.ph) * 14, sy = Math.sin(t * b.w * 1.3 + b.ph * 2) * 8, x = b.bx + sx, y = b.by + sy;
        c.strokeStyle = 'rgba(230,220,210,0.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y + 54 * b.sc); c.quadraticCurveTo(x + (b.ax - x) * 0.3 + Math.sin(t + b.ph) * 12, (y + b.ay) / 2, b.ax, b.ay); c.stroke();
        c.save(); c.translate(x, y); c.rotate(sx * 0.006); c.drawImage(bs[b.c], -50 * b.sc, -56 * b.sc, 100 * b.sc, 130 * b.sc); c.restore();
      }
    },
    draw: function (c, t, dt) {
      c.globalCompositeOperation = 'lighter';
      K.twinkle(c, bulbs, t);
      for (var k = 0; k < flames.length; k++) {
        var fl = flames[k], fk = 0.85 + 0.1 * Math.sin(t * 9 + fl.ph) + 0.06 * Math.sin(t * 17 + fl.ph * 2);
        K.glow(c, fl.x, fl.y, 40, '#ffb347', 0.35 * fk);
        c.globalAlpha = 1; c.fillStyle = 'rgba(255,190,80,0.9)'; c.beginPath(); c.moveTo(fl.x, fl.y - 13 * fk); c.quadraticCurveTo(fl.x + 5, fl.y - 2, fl.x, fl.y + 4); c.quadraticCurveTo(fl.x - 5, fl.y - 2, fl.x, fl.y - 13 * fk); c.fill();
        c.fillStyle = 'rgba(255,250,220,0.9)'; c.beginPath(); c.ellipse(fl.x, fl.y, 2, 4 * fk, 0, 0, 6.283); c.fill();
      }
      c.globalCompositeOperation = 'source-over';
      for (k = 0; k < conf.length; k++) {
        var p = conf[k]; p.y += p.vy * dt; p.r += p.vr * dt; if (p.y > VH + 10) { p.y = -10; p.x = Math.random() * VW; }
        c.save(); c.translate(p.x + Math.sin(t * p.w + p.ph) * p.sw, p.y); c.rotate(p.r); c.scale(1, Math.cos(t * p.fl + p.ph));
        c.globalAlpha = 0.85; c.fillStyle = p.c; if (p.round) { c.beginPath(); c.arc(0, 0, 3.2, 0, 6.283); c.fill(); } else c.fillRect(-4, -2, 8, 4); c.restore();
      }
      c.globalAlpha = 1;
    }
  };
});
