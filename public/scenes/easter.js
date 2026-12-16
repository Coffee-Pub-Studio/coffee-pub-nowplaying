// Easter: a spring meadow at twilight. Pastel bunting, blossom branches in the top corners, tulips and daisies along
// the bottom, decorated eggs in the grass and a basket, butterflies, drifting petals and a bunny that hops by now and then.
NPScene.register('easter', function (VW, VH, K) {
  var R = K.rng(412), f = function (n) { return Math.round(n * 10) / 10; }, rn = function (a, b) { return a + R() * (b - a); }, i, j, x;
  var PAS = ['#f7a8c4', '#a8d8f7', '#c8f0a8', '#f7e3a0', '#cdb3f5', '#ffc29e'];
  var defs = '<linearGradient id="eaSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e0c22"/><stop offset=".55" stop-color="#231d3e"/><stop offset="1" stop-color="#4a3b5e"/></linearGradient>' +
    '<radialGradient id="eaDawn" cx=".5" cy="1" r=".65"><stop offset="0" stop-color="#ffb3a0" stop-opacity=".28"/><stop offset="1" stop-color="#ffb3a0" stop-opacity="0"/></radialGradient>';
  var o = ['<rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#eaSky)"/><rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#eaDawn)"/>'], stars = [];
  for (i = 0; i < Math.round(VW * VH / 20000); i++) stars.push({ x: rn(0, VW), y: rn(0, VH * 0.45), r: rn(0.5, 1), c: '#fff4e8' });
  var mx = VW * (K.port ? 0.78 : 0.84), my = VH * (K.port ? 0.2 : 0.26);
  o.push('<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="34" fill="#fff3d8"/><circle cx="' + f(mx + 14) + '" cy="' + f(my - 8) + '" r="30" fill="#17142e"/>');
  function hill(y, amp, wl, ph, col) { var d = 'M-10 ' + f(VH + 10); for (var xx = -10; xx <= VW + 20; xx += 20) d += 'L' + f(xx) + ' ' + f(y + Math.sin(xx / wl + ph) * amp + Math.sin(xx / (wl * 0.43) + ph * 2) * amp * 0.35); return '<path d="' + d + 'L' + f(VW + 20) + ' ' + f(VH + 10) + 'z" fill="' + col + '"/>'; }
  var h1 = VH * 0.72, h2 = VH * 0.82;
  function hy(xx, y, amp, wl, ph) { return y + Math.sin(xx / wl + ph) * amp + Math.sin(xx / (wl * 0.43) + ph * 2) * amp * 0.35; }
  o.push(hill(h1, 24, 280, 0.5, '#1d3a33') + hill(h2, 16, 200, 2, '#25503d'));
  var ground = [], ov = [];
  for (x = 0; x <= VW + 10; x += 10) ground.push(hy(x, h2, 16, 200, 2));
  // Grass blades along the front.
  var gr = '';
  for (i = 0; i < VW / 4; i++) { x = rn(0, VW); var gy = VH - rn(0, 26), gh = rn(16, 40); gr += '<path d="M' + f(x - 2) + ' ' + f(VH + 2) + 'Q' + f(x) + ' ' + f(gy - gh * 0.5) + ' ' + f(x + rn(-8, 8)) + ' ' + f(gy - gh) + 'Q' + f(x + 1) + ' ' + f(gy - gh * 0.5) + ' ' + f(x + 2) + ' ' + f(VH + 2) + 'z" fill="' + (R() < 0.5 ? '#2f6a48' : '#3a7f55') + '"/>'; }
  // Tulips and daisies.
  function tulip(xx, yy, h, col) { return '<path d="M' + f(xx) + ' ' + f(yy) + 'q' + f(rn(-6, 6)) + ' ' + f(-h * 0.5) + ' 0 ' + f(-h) + '" stroke="#2f6a48" stroke-width="3" fill="none"/><path d="M' + f(xx - 2) + ' ' + f(yy - h * 0.3) + 'q-16 -6 -14 -28q10 14 14 26z" fill="#2f6a48"/>' +
    '<path d="M' + f(xx - 11) + ' ' + f(yy - h - 16) + 'L' + f(xx - 7) + ' ' + f(yy - h - 4) + 'Q' + f(xx) + ' ' + f(yy - h + 4) + ' ' + f(xx + 7) + ' ' + f(yy - h - 4) + 'L' + f(xx + 11) + ' ' + f(yy - h - 16) + 'L' + f(xx + 5) + ' ' + f(yy - h - 10) + 'L' + f(xx) + ' ' + f(yy - h - 20) + 'L' + f(xx - 5) + ' ' + f(yy - h - 10) + 'z" fill="' + col + '"/>'; }
  function daisy(xx, yy, r) { var g = '<line x1="' + f(xx) + '" y1="' + f(yy) + '" x2="' + f(xx) + '" y2="' + f(yy + 30) + '" stroke="#2f6a48" stroke-width="2"/>'; for (var k = 0; k < 10; k++) g += '<ellipse cx="' + f(xx) + '" cy="' + f(yy - r * 0.6) + '" rx="' + f(r * 0.24) + '" ry="' + f(r * 0.6) + '" fill="#fbf7ee" transform="rotate(' + (k * 36) + ' ' + f(xx) + ' ' + f(yy) + ')"/>'; return g + '<circle cx="' + f(xx) + '" cy="' + f(yy) + '" r="' + f(r * 0.32) + '" fill="#f5c542"/>'; }
  var fl = '';
  for (i = 0; i < Math.round(VW / 60); i++) { x = rn(0, VW); if (R() < 0.55) fl += tulip(x, VH + 4, rn(50, 100), ['#ff7aa2', '#ffb35c', '#f7e36a', '#c79bff', '#ff5c6a'][i % 5]); else fl += daisy(x, VH - rn(14, 50), rn(12, 17)); }
  // Decorated eggs in the grass.
  var eg = '', clip = 0;
  function egg(xx, yy, s, col, deco, col2) {
    var id = 'eaE' + (clip++), d = 'M' + f(xx) + ' ' + f(yy - 30 * s) + 'C' + f(xx + 22 * s) + ' ' + f(yy - 30 * s) + ' ' + f(xx + 24 * s) + ' ' + f(yy + 14 * s) + ' ' + f(xx) + ' ' + f(yy + 14 * s) + 'C' + f(xx - 24 * s) + ' ' + f(yy + 14 * s) + ' ' + f(xx - 22 * s) + ' ' + f(yy - 30 * s) + ' ' + f(xx) + ' ' + f(yy - 30 * s) + 'z';
    defs += '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>';
    var g = '<path d="' + d + '" fill="' + col + '"/><g clip-path="url(#' + id + ')">';
    if (deco === 0) for (var k = -2; k < 3; k++) g += '<rect x="' + f(xx - 30 * s) + '" y="' + f(yy - 8 * s + k * 10 * s) + '" width="' + f(60 * s) + '" height="' + f(4 * s) + '" fill="' + col2 + '"/>';
    else if (deco === 1) { var zz = 'M' + f(xx - 30 * s) + ' ' + f(yy - 6 * s); for (k = 0; k < 8; k++) zz += 'l' + f(7.5 * s) + ' ' + f((k % 2 ? 8 : -8) * s); g += '<path d="' + zz + '" fill="none" stroke="' + col2 + '" stroke-width="' + f(3.5 * s) + '"/>'; }
    else for (k = 0; k < 9; k++) g += '<circle cx="' + f(xx + rn(-18, 18) * s) + '" cy="' + f(yy + rn(-26, 10) * s) + '" r="' + f(3 * s) + '" fill="' + col2 + '"/>';
    return g + '<rect x="' + f(xx + 4 * s) + '" y="' + f(yy - 32 * s) + '" width="' + f(30 * s) + '" height="' + f(50 * s) + '" fill="#000" fill-opacity=".12"/></g><ellipse cx="' + f(xx - 7 * s) + '" cy="' + f(yy - 14 * s) + '" rx="' + f(3.5 * s) + '" ry="' + f(7 * s) + '" fill="#fff" fill-opacity=".35"/>';
  }
  var ex = [rn(0.25, 0.32), rn(0.4, 0.45), rn(0.55, 0.6), rn(0.7, 0.76)];
  ex.forEach(function (u, k) { eg += egg(VW * u, VH - rn(16, 30), rn(1.35, 1.7), PAS[k % PAS.length], k % 3, PAS[(k + 3) % PAS.length]); });
  // Basket of eggs bottom-left.
  var bx = K.port ? 140 : 190, by = VH - 16, bk = '<path d="M' + f(bx - 90) + ' ' + f(by - 44) + 'Q' + f(bx) + ' ' + f(by - 180) + ' ' + f(bx + 90) + ' ' + f(by - 44) + '" fill="none" stroke="#a8743c" stroke-width="9"/>';
  bk += egg(bx - 46, by - 52, 0.95, PAS[0], 0, PAS[3]) + egg(bx + 4, by - 60, 1.05, PAS[1], 1, PAS[5]) + egg(bx + 50, by - 50, 0.9, PAS[4], 2, PAS[2]) + egg(bx - 20, by - 46, 0.85, PAS[2], 2, PAS[0]);
  bk += '<path d="M' + f(bx - 100) + ' ' + f(by - 50) + 'H' + f(bx + 100) + 'L' + f(bx + 78) + ' ' + f(by) + 'H' + f(bx - 78) + 'z" fill="#b07a3e"/>';
  for (i = 0; i < 4; i++) bk += '<path d="M' + f(bx - 96 + i * 2) + ' ' + f(by - 40 + i * 11) + 'H' + f(bx + 96 - i * 2) + '" stroke="#7a4f22" stroke-width="3"/>';
  for (i = 0; i < 9; i++) bk += '<path d="M' + f(bx - 84 + i * 21) + ' ' + f(by - 50) + 'l' + f(-2 + (i - 4) * -0.6) + ' 50" stroke="#7a4f22" stroke-width="2.5"/>';
  bk += '<path d="M' + f(bx - 104) + ' ' + f(by - 52) + 'H' + f(bx + 104) + '" stroke="#c99254" stroke-width="7" stroke-linecap="round"/>';
  ov.push(gr + eg + '<g transform="translate(' + f(bx) + ' ' + f(by) + ') scale(1.35) translate(' + f(-bx) + ' ' + f(-by) + ')">' + bk + '</g>' + fl);
  // Blossom branches in the top corners and pastel bunting between.
  function branch(x0, dir) {
    var g = '', pts = [[x0, 0]], xx = x0, yy = 0;
    for (var k = 0; k < 7; k++) { xx += dir * rn(30, 50); yy += rn(8, 26); pts.push([xx, yy]); }
    g += '<path d="M' + pts.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join('L') + '" fill="none" stroke="#3a2a24" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
    pts.forEach(function (p, k) { if (k === 0) return; var tx = p[0] + dir * rn(10, 30), ty = p[1] + rn(16, 40); g += '<path d="M' + f(p[0]) + ' ' + f(p[1]) + 'L' + f(tx) + ' ' + f(ty) + '" stroke="#3a2a24" stroke-width="3" stroke-linecap="round"/>'; [[p[0], p[1]], [tx, ty]].forEach(function (q) { for (var m = 0; m < 3; m++) { var cx = q[0] + rn(-12, 12), cy = q[1] + rn(-10, 10), r = rn(5, 8); for (var pp = 0; pp < 5; pp++) g += '<circle cx="' + f(cx + Math.cos(pp * 1.2566) * r * 0.7) + '" cy="' + f(cy + Math.sin(pp * 1.2566) * r * 0.7) + '" r="' + f(r * 0.55) + '" fill="#f9c6d8"/>'; g += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r * 0.25) + '" fill="#e0607e"/>'; } }); });
    return g;
  }
  ov.push(branch(-10, 1) + branch(VW + 10, -1));
  var bnt = '', bw = VW * 0.56, bx0 = (VW - bw) / 2, m = Math.round(bw / 40);
  bnt += '<path d="M' + f(bx0) + ' 0 Q' + f(VW / 2) + ' 90 ' + f(bx0 + bw) + ' 0" fill="none" stroke="#e8dcc8" stroke-opacity=".6" stroke-width="1.6"/>';
  for (j = 0; j < m; j++) { var u0 = (j + 0.15) / m, u1 = (j + 0.85) / m, ax = bx0 + bw * u0, bx2 = bx0 + bw * u1, ay = 2 * u0 * (1 - u0) * 90, by2 = 2 * u1 * (1 - u1) * 90; bnt += '<path d="M' + f(ax) + ' ' + f(ay) + 'L' + f(bx2) + ' ' + f(by2) + 'L' + f((ax + bx2) / 2) + ' ' + f((ay + by2) / 2 + 28) + 'z" fill="' + PAS[j % PAS.length] + '" fill-opacity=".85"/>'; }
  ov.push(bnt);

  var BUN = typeof Path2D !== 'undefined' ? new Path2D('M10 60C4 60 0 54 2 48C4 40 12 34 22 32C24 22 20 8 24 2C27 -2 31 2 31 10C31 18 30 26 31 30C33 24 36 10 40 6C44 3 46 8 44 16C42 24 38 30 38 34C46 36 52 42 52 50C52 56 48 60 42 60Z M54 52C58 50 62 52 60 56C58 59 55 58 54 56Z') : null;
  var bunny = null, nextBunny = 0, flies = [], petals = [];
  for (i = 0; i < (K.lite ? 3 : 5); i++) flies.push({ x: rn(0, VW), y: rn(VH * 0.45, VH * 0.85), vx: rn(-18, 18) || 10, ph: rn(0, 6.3), c: PAS[(i + 1) % PAS.length], s: rn(1.5, 2.1) });
  for (i = 0; i < (K.lite ? 10 : 20); i++) petals.push({ x: rn(0, VW), y: rn(-VH, VH), v: rn(12, 22), r: rn(0, 6.3), vr: rn(-1.5, 1.5), ph: rn(0, 6.3), sw: rn(12, 28) });

  return {
    bg: '#0e0c22', defs: defs, svg: o.join(''), over: ov.join(''),
    drawBack: function (c, t, dt) {
      if (!BUN) return;
      if (!nextBunny) nextBunny = t + 6 + Math.random() * 10;
      if (!bunny && t > nextBunny) { var d = Math.random() < 0.5 ? 1 : -1; bunny = { x: d > 0 ? -60 : VW + 60, d: d, hop: 0 }; }
      if (bunny) {
        bunny.x += bunny.d * 46 * dt; bunny.hop += dt * 2.2;
        if (bunny.x < -80 || bunny.x > VW + 80) { bunny = null; nextBunny = t + 25 + Math.random() * 30; return; }
        var gi = Math.max(0, Math.min(ground.length - 1, Math.round(bunny.x / 10))), ph = bunny.hop % 1, jump = Math.sin(Math.PI * Math.min(1, ph / 0.6)) * (ph < 0.6 ? 22 : 0);
        c.save(); c.translate(bunny.x, ground[gi] + 6 - jump); c.scale(-bunny.d * 0.9, 0.9); c.translate(-28, -60); c.fillStyle = '#16202a'; c.fill(BUN); c.restore();
      }
    },
    draw: function (c, t, dt) {
      c.globalCompositeOperation = 'lighter'; K.twinkle(c, stars, t); K.glow(c, mx - 6, my + 4, 110, '#ffe9c0', 0.14 + 0.03 * Math.sin(t * 0.5)); c.globalCompositeOperation = 'source-over';
      for (var k = 0; k < flies.length; k++) {
        var b = flies[k]; b.x += b.vx * dt; if (b.x < -30) b.x = VW + 30; if (b.x > VW + 30) b.x = -30;
        var y = b.y + Math.sin(t * 0.7 + b.ph) * 30, fl = Math.abs(Math.sin(t * 7 + b.ph)), s = b.s;
        c.save(); c.translate(b.x, y); c.rotate(Math.sin(t * 0.9 + b.ph) * 0.2); c.fillStyle = b.c; c.globalAlpha = 0.9;
        [-1, 1].forEach(function (sd) { c.save(); c.scale(sd * (0.25 + 0.75 * fl), 1); c.beginPath(); c.ellipse(7 * s, -5 * s, 8 * s, 6 * s, -0.4, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(6 * s, 5 * s, 5 * s, 4 * s, 0.4, 0, 6.283); c.fill(); c.restore(); });
        c.fillStyle = '#2a2030'; c.fillRect(-1 * s, -8 * s, 2 * s, 16 * s); c.restore();
      }
      for (k = 0; k < petals.length; k++) {
        var p = petals[k]; p.y += p.v * dt; p.r += p.vr * dt; if (p.y > VH + 20) { p.y = -20; p.x = Math.random() * VW; }
        c.save(); c.translate(p.x + Math.sin(t * 0.6 + p.ph) * p.sw, p.y); c.rotate(p.r); c.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(t * 1.2 + p.ph)));
        c.globalAlpha = 0.8; c.fillStyle = '#fbd3e0'; c.beginPath(); c.ellipse(0, 0, 5, 3.5, 0, 0, 6.283); c.fill(); c.restore();
      }
      c.globalAlpha = 1;
    }
  };
});
