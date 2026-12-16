// New Year's Eve: a city skyline at midnight with a clock tower, gold swags across the top, fireworks rising from
// behind the buildings, slow confetti and champagne bubbling in two flutes. Drawn in units (short side = 900).
NPScene.register('newyear', function (VW, VH, K) {
  var R = K.rng(2027), f = function (n) { return Math.round(n * 10) / 10; }, rn = function (a, b) { return a + R() * (b - a); };
  var o = [], ov = [], i, j, x;
  var defs = '<linearGradient id="nySky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05051a"/><stop offset=".55" stop-color="#110c2c"/><stop offset="1" stop-color="#2c1640"/></linearGradient>' +
    '<radialGradient id="nyHaze" cx=".5" cy="1" r=".6"><stop offset="0" stop-color="#7a3a78" stop-opacity=".45"/><stop offset="1" stop-color="#7a3a78" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="nyGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7dc8c"/><stop offset=".5" stop-color="#c99a3a"/><stop offset="1" stop-color="#f3d27a"/></linearGradient>' +
    '<linearGradient id="nyFizz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#d9a441" stop-opacity=".9"/></linearGradient>';
  o.push('<rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#nySky)"/><rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#nyHaze)"/>');
  var stars = [];
  for (i = 0; i < Math.round(VW * VH / 9000); i++) { var sx = rn(0, VW), sy = rn(0, VH * 0.7); if (R() < 0.25) stars.push({ x: sx, y: sy, r: rn(0.6, 1.2), c: '#fff6e0' }); else o.push('<circle cx="' + f(sx) + '" cy="' + f(sy) + '" r="' + f(rn(0.5, 1.3)) + '" fill="#e8e4ff" fill-opacity="' + f(rn(0.25, 0.7)) + '"/>'); }

  // Skyline (drawn over the fireworks so rockets rise from behind it). Taller at the edges, lower in the middle.
  var base = VH, gy = VH - Math.min(VH * 0.08, 70), lights = [];
  var b = '<path d="M0 ' + f(gy) + 'H' + f(VW) + 'V' + f(VH) + 'H0z" fill="#07060f"/>';
  var tower = { x: VW * (K.port ? 0.72 : 0.8), w: 70 };
  for (x = -10; x < VW + 10;) {
    var w = rn(45, 110), edge = Math.abs(x / VW - 0.5) * 2, h = rn(50, 130) + edge * edge * rn(60, 190);
    if (x < tower.x + tower.w / 2 + 20 && x + w > tower.x - tower.w / 2 - 20) { x = tower.x + tower.w / 2 + 21; continue; }
    var top = gy - h, col = R() < 0.5 ? '#0b0a1a' : '#0e0c20';
    b += '<rect x="' + f(x) + '" y="' + f(top) + '" width="' + f(w) + '" height="' + f(h + 2) + '" fill="' + col + '"/>';
    if (R() < 0.3) b += '<rect x="' + f(x + w * 0.3) + '" y="' + f(top - 14) + '" width="' + f(w * 0.4) + '" height="15" fill="' + col + '"/>';
    if (R() < 0.25) { b += '<rect x="' + f(x + w / 2 - 1) + '" y="' + f(top - 40) + '" width="2" height="40" fill="' + col + '"/>'; lights.push({ x: x + w / 2, y: top - 41, r: 1.6, c: '#ff5a4f' }); }
    for (var wy = top + 12; wy < gy - 14; wy += 17) for (var wx = x + 8; wx < x + w - 12; wx += 13) {
      if (R() < 0.3) b += '<rect x="' + f(wx) + '" y="' + f(wy) + '" width="6" height="8" fill="#f5c96b" fill-opacity="' + f(rn(0.35, 0.8)) + '"/>';
    }
    x += w + rn(-6, 4);
  }
  // Clock tower showing a minute to midnight.
  var tx = tower.x, th = Math.min(VH * 0.5, 380), tt = gy - th, cr = 24;
  b += '<rect x="' + f(tx - 30) + '" y="' + f(tt + 60) + '" width="60" height="' + f(th - 58) + '" fill="#0c0a1c"/>' +
    '<rect x="' + f(tx - 36) + '" y="' + f(tt + 50) + '" width="72" height="14" fill="#0c0a1c"/>' +
    '<path d="M' + f(tx - 28) + ' ' + f(tt + 52) + 'L' + f(tx) + ' ' + f(tt - 30) + 'L' + f(tx + 28) + ' ' + f(tt + 52) + 'z" fill="#0c0a1c"/>' +
    '<rect x="' + f(tx - 1) + '" y="' + f(tt - 52) + '" width="2" height="24" fill="#0c0a1c"/>' +
    '<circle cx="' + f(tx) + '" cy="' + f(tt + 96) + '" r="' + (cr + 4) + '" fill="#1a1530"/><circle cx="' + f(tx) + '" cy="' + f(tt + 96) + '" r="' + cr + '" fill="#f6e3b0"/>';
  for (i = 0; i < 12; i++) { var a = i / 12 * 6.283; b += '<rect x="' + f(tx + Math.sin(a) * (cr - 4) - 1) + '" y="' + f(tt + 96 - Math.cos(a) * (cr - 4) - 2) + '" width="2" height="4" fill="#3a2a18" transform="rotate(' + (i * 30) + ' ' + f(tx + Math.sin(a) * (cr - 4)) + ' ' + f(tt + 96 - Math.cos(a) * (cr - 4)) + ')"/>'; }
  b += '<line x1="' + f(tx) + '" y1="' + f(tt + 96) + '" x2="' + f(tx - 1) + '" y2="' + f(tt + 96 - cr * 0.8) + '" stroke="#2a1d10" stroke-width="2.4" stroke-linecap="round"/>' +
    '<line x1="' + f(tx) + '" y1="' + f(tt + 96) + '" x2="' + f(tx - 3) + '" y2="' + f(tt + 96 - cr * 0.55) + '" stroke="#2a1d10" stroke-width="3.2" stroke-linecap="round"/>';
  for (var ty = tt + 140; ty < gy - 20; ty += 30) { b += '<rect x="' + f(tx - 8) + '" y="' + f(ty) + '" width="16" height="16" rx="8" fill="#f5c96b" fill-opacity=".55"/>'; }
  var clockGlow = { x: tx, y: tt + 96 };
  ov.push(b);

  // Champagne flutes in the bottom corners (one pair, clinking), in front of the skyline.
  var flutes = [], fs = K.port ? 1.0 : 1.15;
  function flute(cx, by, tilt, sc) {
    var g = '<g transform="translate(' + f(cx) + ' ' + f(by) + ') rotate(' + tilt + ') scale(' + sc + ')">' +
      '<ellipse cx="0" cy="0" rx="26" ry="5" fill="#c9d4e4" fill-opacity=".55"/>' +
      '<rect x="-1.6" y="-70" width="3.2" height="70" fill="#d9e2ee" fill-opacity=".6"/>' +
      '<path d="M-19 -200 C-19 -140 -14 -96 -3 -72 L3 -72 C14 -96 19 -140 19 -200z" fill="#dfe8f5" fill-opacity=".16" stroke="#e8eef8" stroke-opacity=".7" stroke-width="1.6"/>' +
      '<path d="M-17.6 -168 C-17 -128 -13 -96 -3 -74 L3 -74 C13 -96 17 -128 17.6 -168z" fill="url(#nyFizz)"/>' +
      '<path d="M-17.6 -168 Q0 -163 17.6 -168 L17.6 -176 Q0 -170 -17.6 -176z" fill="#fff6d8" fill-opacity=".9"/>' +
      '<path d="M-12 -194 C-12 -150 -9 -110 -2 -84" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/></g>';
    flutes.push({ cx: cx, by: by, tilt: tilt * Math.PI / 180, sc: sc });
    return g;
  }
  var fx = K.port ? 90 : 120, fb = VH - 18;
  ov.push(flute(fx - 22 * fs, fb, -9, fs) + flute(fx + 26 * fs, fb, 10, fs));

  // Gold swags across the top with hanging foil stars.
  var sw = '', bulbs = [], nSw = Math.max(3, Math.round(VW / 420)), segW = VW / nSw, sag = 60;
  function star5(cx, cy, r, fill) { var p = []; for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; p.push(f(cx + Math.cos(a) * rr) + ',' + f(cy + Math.sin(a) * rr)); } return '<polygon points="' + p.join(' ') + '" fill="' + fill + '"/>'; }
  for (i = 0; i < nSw; i++) {
    var x0 = i * segW, x1 = x0 + segW, mx = (x0 + x1) / 2;
    for (j = 0; j < 3; j++) sw += '<path d="M' + f(x0) + ' ' + (4 + j * 3) + ' Q' + f(mx) + ' ' + (sag * 2 + j * 6) + ' ' + f(x1) + ' ' + (4 + j * 3) + '" fill="none" stroke="' + ['#e9c46a', '#c8a2e8', '#f4e7c3'][j] + '" stroke-width="' + [6, 3, 2][j] + '" stroke-opacity="' + [0.95, 0.7, 0.8][j] + '" stroke-dasharray="' + ['2 3', '', '1 5'][j] + '"/>';
    for (j = 1; j < 9; j++) { var u = j / 9, bx = x0 + segW * u, byy = 4 + 2 * u * (1 - u) * (sag * 2 - 4) + 2; bulbs.push({ x: bx, y: byy + 3, r: 2.4, c: j % 2 ? '#ffd36b' : '#fff1c9' }); }
    // Hanging star at each swag join
    var hl = 40 + (i % 2) * 34; sw += '<line x1="' + f(x0) + '" y1="4" x2="' + f(x0) + '" y2="' + (hl) + '" stroke="#e9c46a" stroke-width="1.2"/>' + star5(x0, hl + 14, 15, 'url(#nyGold)');
    if (i === nSw - 1) sw += '<line x1="' + f(x1) + '" y1="4" x2="' + f(x1) + '" y2="' + (hl) + '" stroke="#e9c46a" stroke-width="1.2"/>' + star5(x1, hl + 14, 15, 'url(#nyGold)');
  }
  ov.push(sw);

  // Confetti: slow, fluttering paper bits.
  var conf = [], cols = ['#f3d27a', '#e8e4f0', '#e58fb6', '#8fd3e8', '#c8a2e8'];
  for (i = 0; i < (K.lite ? 36 : 70); i++) conf.push({ x: rn(0, VW), y: rn(-VH, VH), vy: rn(18, 34), sw: rn(10, 26), w: rn(0.4, 1.1), ph: rn(0, 6.3), r: rn(0, 6.3), vr: rn(-2, 2), fl: rn(2, 5), c: cols[(R() * cols.length) | 0], s: rn(0.8, 1.3) });
  var bub = [];
  var fw = K.fireworks({ area: { x: VW * 0.06, y: VH * 0.1, w: VW * 0.88, h: VH * 0.3 }, y0: gy - 60, colors: ['#ffd36b', '#ff7aa8', '#8fe3ff', '#d9b8ff', '#fff1c9'], every: [2.2, 4.5], lite: K.lite, size: 1 });

  return {
    bg: '#05051a', defs: defs, svg: o.join(''), over: ov.join(''),
    drawBack: function (c, t, dt) { c.globalCompositeOperation = 'lighter'; fw(c, t, dt); },
    draw: function (c, t, dt) {
      c.globalCompositeOperation = 'lighter';
      K.twinkle(c, stars, t);
      K.twinkle(c, bulbs, t);
      K.twinkle(c, lights, t * 0.6);
      K.glow(c, clockGlow.x, clockGlow.y, 70, '#ffe2a0', 0.35 + 0.05 * Math.sin(t * 0.8));
      // Bubbles rising in each flute.
      if (bub.length < flutes.length * 7 && Math.random() < dt * 5) { var fl = flutes[(Math.random() * flutes.length) | 0]; bub.push({ f: fl, ox: (Math.random() - 0.5) * 10, h: 76, v: 18 + Math.random() * 14, r: 1 + Math.random() * 1.4 }); }
      c.globalCompositeOperation = 'source-over';
      for (var i = bub.length - 1; i >= 0; i--) {
        var p = bub[i]; p.h += p.v * dt; if (p.h > 166) { bub.splice(i, 1); continue; }
        var w = 3 + (p.h - 74) / 94 * 14, lx = Math.max(-w, Math.min(w, p.ox * (w / 8) + Math.sin(t * 3 + p.ox) * 1.2)), F = p.f;
        var cs = Math.cos(F.tilt), sn = Math.sin(F.tilt), px = F.cx + (lx * cs + p.h * sn) * F.sc, py = F.by + (lx * sn - p.h * cs) * F.sc;
        c.globalAlpha = 0.75; c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(px, py, p.r * F.sc, 0, 6.283); c.fill();
      }
      for (i = 0; i < conf.length; i++) {
        var k = conf[i]; k.y += k.vy * dt; k.r += k.vr * dt;
        if (k.y > VH + 10) { k.y = -10; k.x = Math.random() * VW; }
        var cx = k.x + Math.sin(t * k.w + k.ph) * k.sw;
        c.save(); c.translate(cx, k.y); c.rotate(k.r); c.scale(1, Math.cos(t * k.fl + k.ph));
        c.globalAlpha = 0.85; c.fillStyle = k.c; c.fillRect(-4 * k.s, -2 * k.s, 8 * k.s, 4 * k.s); c.restore();
      }
      c.globalAlpha = 1;
    }
  };
});
