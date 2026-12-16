// Halloween: a full moon over a haunted hill. Bare twisted trees, a house with flickering windows, tombstones and a
// crooked fence, jack-o'-lanterns glowing in front, a spider web and a dangling spider, bats now and then and low fog.
NPScene.register('halloween', function (VW, VH, K) {
  var R = K.rng(1031), f = function (n) { return Math.round(n * 10) / 10; }, rn = function (a, b) { return a + R() * (b - a); }, i, j, x;
  var defs = '<linearGradient id="hwSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06030c"/><stop offset=".55" stop-color="#170a26"/><stop offset="1" stop-color="#2e1238"/></linearGradient>' +
    '<radialGradient id="hwMoon" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#fff3cf"/><stop offset="1" stop-color="#e8c98a"/></radialGradient>' +
    '<radialGradient id="hwPump" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ff9a2a"/><stop offset="1" stop-color="#b84a0a"/></radialGradient>';
  var o = ['<rect width="' + f(VW) + '" height="' + f(VH) + '" fill="url(#hwSky)"/>'], stars = [];
  for (i = 0; i < Math.round(VW * VH / 14000); i++) { var sx = rn(0, VW), sy = rn(0, VH * 0.6); if (R() < 0.25) stars.push({ x: sx, y: sy, r: rn(0.5, 1), c: '#f0e6ff' }); else o.push('<circle cx="' + f(sx) + '" cy="' + f(sy) + '" r="' + f(rn(0.4, 1.1)) + '" fill="#e6dcff" fill-opacity="' + f(rn(0.2, 0.5)) + '"/>'); }
  var moon = { x: VW * (K.port ? 0.7 : 0.76), y: VH * (K.port ? 0.2 : 0.26), r: 86 };
  o.push('<circle cx="' + f(moon.x) + '" cy="' + f(moon.y) + '" r="' + moon.r + '" fill="url(#hwMoon)"/>');
  [[-24, -18, 16], [20, 10, 22], [-10, 34, 11], [34, -30, 9], [-40, 20, 8]].forEach(function (c) { o.push('<circle cx="' + f(moon.x + c[0]) + '" cy="' + f(moon.y + c[1]) + '" r="' + c[2] + '" fill="#d8b878" fill-opacity=".35"/>'); });
  function hill(y, amp, wl, ph, col) { var d = 'M-10 ' + f(VH + 10); for (var xx = -10; xx <= VW + 20; xx += 20) d += 'L' + f(xx) + ' ' + f(hy(xx, y, amp, wl, ph)); return '<path d="' + d + 'L' + f(VW + 20) + ' ' + f(VH + 10) + 'z" fill="' + col + '"/>'; }
  function hy(xx, y, amp, wl, ph) { return y + Math.sin(xx / wl + ph) * amp + Math.sin(xx / (wl * 0.43) + ph * 2) * amp * 0.35; }
  var ov = [], wins = [];
  // Far hill with the haunted house under the moon.
  var h1 = VH * 0.72;
  var hill1 = hill(h1, 30, 300, 2.2, '#140a1c');
  var hx = moon.x - (K.port ? 20 : 60), hby = hy(hx, h1, 30, 300, 2.2) + 6, house = '';
  house += '<rect x="' + f(hx - 70) + '" y="' + f(hby - 110) + '" width="140" height="112" fill="#0c0612"/><path d="M' + f(hx - 82) + ' ' + f(hby - 108) + 'L' + f(hx) + ' ' + f(hby - 178) + 'L' + f(hx + 82) + ' ' + f(hby - 108) + 'z" fill="#0c0612"/>' +
    '<rect x="' + f(hx + 48) + '" y="' + f(hby - 200) + '" width="44" height="200" fill="#0c0612"/><path d="M' + f(hx + 40) + ' ' + f(hby - 198) + 'L' + f(hx + 70) + ' ' + f(hby - 262) + 'L' + f(hx + 100) + ' ' + f(hby - 198) + 'z" fill="#0c0612"/>' +
    '<rect x="' + f(hx - 52) + '" y="' + f(hby - 158) + '" width="14" height="34" fill="#0c0612"/>';
  [[hx - 46, hby - 92], [hx - 14, hby - 92], [hx + 18, hby - 92], [hx - 10, hby - 140], [hx + 62, hby - 170], [hx + 62, hby - 120], [hx - 46, hby - 52], [hx + 62, hby - 66]].forEach(function (w, k) {
    house += '<rect x="' + f(w[0]) + '" y="' + f(w[1]) + '" width="' + (k === 3 ? 20 : 16) + '" height="' + (k === 3 ? 20 : 22) + '" fill="#3a2a10"/>'; wins.push({ x: w[0], y: w[1], w: k === 3 ? 20 : 16, h: k === 3 ? 20 : 22, ph: R() * 6.3, sp: 0.6 + R() * 1.2 });
  });
  house += '<rect x="' + f(hx - 8) + '" y="' + f(hby - 40) + '" width="18" height="40" fill="#050208"/>';
  // Bare twisted trees (recursive branches).
  function tree(x0, y0, len, ang, w, d) {
    if (d === 0 || len < 6) return '';
    var x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len, cx = (x0 + x1) / 2 + rn(-len, len) * 0.2, cy = (y0 + y1) / 2 + rn(-len, len) * 0.2;
    var s = '<path d="M' + f(x0) + ' ' + f(y0) + 'Q' + f(cx) + ' ' + f(cy) + ' ' + f(x1) + ' ' + f(y1) + '" stroke="#07030a" stroke-width="' + f(w) + '" fill="none" stroke-linecap="round"/>';
    var n = d > 4 ? 2 : (R() < 0.5 ? 2 : 3);
    for (var k = 0; k < n; k++) s += tree(x1, y1, len * rn(0.62, 0.8), ang + rn(-0.75, 0.75) + (k - (n - 1) / 2) * 0.45, w * 0.64, d - 1);
    return s;
  }
  var trees = tree(K.port ? 60 : 110, VH - 40, Math.min(170, VH * 0.2), -Math.PI / 2 + 0.12, 22, 7) + tree(K.port ? -20 : 10, VH - 20, Math.min(120, VH * 0.15), -Math.PI / 2 - 0.2, 16, 6);
  var treeR = tree(hx - (K.port ? 170 : 260), hy(hx - 260, h1, 30, 300, 2.2) + 4, 80, -Math.PI / 2 + 0.2, 9, 6);
  o.push(hill1 + house + treeR);
  // Graveyard hill in the middle distance.
  var h2 = VH * 0.85;
  var g = hill(h2, 14, 220, 0.6, '#0e0614');
  for (i = 0; i < 7; i++) { x = VW * (0.3 + i * 0.07) + rn(-14, 14); var gy = hy(x, h2, 14, 220, 0.6) + 6, th = rn(30, 48), tw = rn(22, 30), tilt = rn(-8, 8);
    g += '<path d="M' + f(x - tw / 2) + ' ' + f(gy) + 'V' + f(gy - th + tw / 2) + 'A' + f(tw / 2) + ' ' + f(tw / 2) + ' 0 0 1 ' + f(x + tw / 2) + ' ' + f(gy - th + tw / 2) + 'V' + f(gy) + 'z" fill="#2a2238" transform="rotate(' + f(tilt) + ' ' + f(x) + ' ' + f(gy) + ')"/>';
    if (i % 3 === 1) g += '<path d="M' + f(x - 1.5) + ' ' + f(gy - th - 22) + 'h3v42h-3zM' + f(x - 12) + ' ' + f(gy - th - 10) + 'h24v3h-24z" fill="#241c30"/>'; }
  // Crooked fence
  for (x = VW * 0.26; x < VW * 0.82; x += 22) { var fy = hy(x, h2, 14, 220, 0.6) + 10; g += '<path d="M' + f(x - 3) + ' ' + f(fy) + 'V' + f(fy - 30) + 'l3 -8l3 8V' + f(fy) + 'z" fill="#0a0410" transform="rotate(' + f(rn(-6, 6)) + ' ' + f(x) + ' ' + f(fy) + ')"/>'; }
  o.push(g);
  // Near ground with trees and jack-o'-lanterns.
  ov.push('<path d="M-10 ' + f(VH + 10) + 'L-10 ' + f(VH - 34) + 'Q' + f(VW * 0.25) + ' ' + f(VH - 60) + ' ' + f(VW * 0.5) + ' ' + f(VH - 30) + 'T' + f(VW + 10) + ' ' + f(VH - 40) + 'V' + f(VH + 10) + 'z" fill="#07030a"/>' + trees);
  var lan = '', lanterns = [];
  function jack(px, py, r, k) {
    var h = r * 1.5, s = '';
    for (var q = -2; q <= 2; q++) s += '<ellipse cx="' + f(px + q * r * 0.38) + '" cy="' + f(py - h / 2) + '" rx="' + f(r * (0.62 - Math.abs(q) * 0.06)) + '" ry="' + f(h / 2) + '" fill="url(#hwPump)" stroke="#7a2a06" stroke-width="1.2"/>';
    s += '<path d="M' + f(px - 3) + ' ' + f(py - h + 2) + 'q-2 -14 8 -18" stroke="#3a4a1a" stroke-width="5" fill="none" stroke-linecap="round"/>';
    var fc = '#2a0e02', ey = py - h * 0.62, mw = r * 0.62;
    var face = 'M' + f(px - r * 0.42) + ' ' + f(ey + r * 0.16) + 'l' + f(r * 0.16) + ' ' + f(-r * 0.3) + 'l' + f(r * 0.16) + ' ' + f(r * 0.3) + 'z M' + f(px + r * 0.1) + ' ' + f(ey + r * 0.16) + 'l' + f(r * 0.16) + ' ' + f(-r * 0.3) + 'l' + f(r * 0.16) + ' ' + f(r * 0.3) + 'z' +
      'M' + f(px - 4) + ' ' + f(ey + r * 0.38) + 'l4 -8l4 8z M' + f(px - mw) + ' ' + f(py - h * 0.3) + 'Q' + f(px) + ' ' + f(py - h * 0.05) + ' ' + f(px + mw) + ' ' + f(py - h * 0.3) + 'L' + f(px + mw * 0.6) + ' ' + f(py - h * 0.22) + 'L' + f(px + mw * 0.4) + ' ' + f(py - h * 0.3) + 'L' + f(px) + ' ' + f(py - h * 0.2) + 'L' + f(px - mw * 0.4) + ' ' + f(py - h * 0.3) + 'L' + f(px - mw * 0.6) + ' ' + f(py - h * 0.22) + 'z';
    s += '<path d="' + face + '" fill="' + fc + '"/>';
    lanterns.push({ x: px, y: py - h * 0.45, r: r, d: face, ph: k * 1.7 });
    return s;
  }
  var lj = VW - (K.port ? 110 : 190);
  lan += jack(lj, VH - 10, 62, 0) + jack(lj + 112, VH - 6, 40, 1) + jack(K.port ? 230 : 330, VH - 12, 44, 2);
  ov.push(lan);
  // Spider web in the top-left corner.
  var web = '', wr = Math.min(260, VW * 0.22), spokes = 7;
  for (i = 0; i < spokes; i++) { var a = i / (spokes - 1) * Math.PI / 2; web += '<line x1="0" y1="0" x2="' + f(Math.cos(a) * wr) + '" y2="' + f(Math.sin(a) * wr) + '" stroke="#cfc6e0" stroke-opacity=".45" stroke-width="1.1"/>'; }
  for (j = 1; j <= 6; j++) { var rr = wr * j / 6.4, d = ''; for (i = 0; i < spokes; i++) { var a2 = i / (spokes - 1) * Math.PI / 2, px = Math.cos(a2) * rr, py = Math.sin(a2) * rr; if (!i) d += 'M' + f(px) + ' ' + f(py); else { var am = (i - 0.5) / (spokes - 1) * Math.PI / 2; d += 'Q' + f(Math.cos(am) * rr * 0.86) + ' ' + f(Math.sin(am) * rr * 0.86) + ' ' + f(px) + ' ' + f(py); } } web += '<path d="' + d + '" fill="none" stroke="#cfc6e0" stroke-opacity=".4" stroke-width="1"/>'; }
  ov.push(web);
  // Orange and purple pennants across the top (right of the web).
  var bnt = '', bx0 = wr * 0.9, bw = VW - bx0, m = Math.round(bw / 46);
  bnt += '<path d="M' + f(bx0) + ' 0 Q' + f(bx0 + bw / 2) + ' 80 ' + f(VW) + ' 0" fill="none" stroke="#6a5a7a" stroke-width="1.4"/>';
  for (j = 0; j < m; j++) { var u0 = (j + 0.15) / m, u1 = (j + 0.85) / m, ax = bx0 + bw * u0, bx2 = bx0 + bw * u1, ay = 2 * u0 * (1 - u0) * 80, by2 = 2 * u1 * (1 - u1) * 80; bnt += '<path d="M' + f(ax) + ' ' + f(ay) + 'L' + f(bx2) + ' ' + f(by2) + 'L' + f((ax + bx2) / 2) + ' ' + f((ay + by2) / 2 + 30) + 'z" fill="' + ['#e8701a', '#6a2a8a', '#1a1220'][j % 3] + '"/>'; }
  ov.push(bnt);

  var spider = { x: VW - (K.port ? 70 : 120), top: 0, len: VH * 0.28 }, bats = [], nextBats = 0, fog = [];
  for (i = 0; i < (K.lite ? 4 : 7); i++) fog.push({ x: rn(0, VW), y: rn(VH * 0.8, VH * 0.95), w: rn(220, 380), v: rn(4, 10) * (R() < 0.5 ? -1 : 1), ph: rn(0, 6.3) });
  var fogSpr = K.sprite('#b8a8d0', 1, 0.6), clouds = [];
  for (i = 0; i < 3; i++) clouds.push({ x: rn(0, VW), y: moon.y + rn(-60, 60), w: rn(180, 300), v: rn(5, 9) });
  var cloudSpr = K.sprite('#20142e', 1, 0.75);

  return {
    bg: '#06030c', defs: defs, svg: o.join(''), over: ov.join(''),
    drawBack: function (c, t, dt) {
      c.globalCompositeOperation = 'lighter'; K.twinkle(c, stars, t);
      K.glow(c, moon.x, moon.y, 260, '#f3dca0', 0.22 + 0.04 * Math.sin(t * 0.4));
      c.globalCompositeOperation = 'source-over';
      for (var k = 0; k < clouds.length; k++) { var cl = clouds[k]; cl.x += cl.v * dt; if (cl.x > VW + cl.w) cl.x = -cl.w; c.globalAlpha = 0.8; c.drawImage(cloudSpr, cl.x - cl.w / 2, cl.y - cl.w * 0.12, cl.w, cl.w * 0.24); }
      c.globalAlpha = 1;
      // Bats: a small group flaps across now and then.
      if (!nextBats) nextBats = t + 3 + Math.random() * 6;
      if (!bats.length && t > nextBats) { var dir = Math.random() < 0.5 ? 1 : -1, by = VH * (0.15 + Math.random() * 0.3); for (k = 0; k < 4; k++) bats.push({ x: dir > 0 ? -40 - k * 50 : VW + 40 + k * 50, y: by + (Math.random() - 0.5) * 80, d: dir, v: 80 + Math.random() * 40, ph: Math.random() * 6, s: 0.8 + Math.random() * 0.5 }); nextBats = t + 25 + Math.random() * 30; }
      c.fillStyle = '#05020a';
      for (k = bats.length - 1; k >= 0; k--) {
        var b = bats[k]; b.x += b.d * b.v * dt; if (b.x < -120 || b.x > VW + 120) { bats.splice(k, 1); continue; }
        var y = b.y + Math.sin(t * 2 + b.ph) * 14, fl = Math.sin(t * 12 + b.ph), s = b.s * 1.4;
        c.beginPath(); c.moveTo(b.x, y);
        c.quadraticCurveTo(b.x - 10 * s, y - 12 * s * fl, b.x - 22 * s, y - 4 * s * fl); c.quadraticCurveTo(b.x - 16 * s, y + 2 * s, b.x - 12 * s, y + 1 * s); c.quadraticCurveTo(b.x - 6 * s, y + 4 * s, b.x, y + 3 * s);
        c.quadraticCurveTo(b.x + 6 * s, y + 4 * s, b.x + 12 * s, y + 1 * s); c.quadraticCurveTo(b.x + 16 * s, y + 2 * s, b.x + 22 * s, y - 4 * s * fl); c.quadraticCurveTo(b.x + 10 * s, y - 12 * s * fl, b.x, y); c.fill();
        c.beginPath(); c.arc(b.x, y + 1 * s, 3.2 * s, 0, 6.283); c.fill();
      }
    },
    draw: function (c, t, dt) {
      c.globalCompositeOperation = 'lighter';
      // House windows: warm, flickering, one turns green now and then.
      for (var k = 0; k < wins.length; k++) {
        var w = wins[k], fk = 0.55 + 0.25 * Math.sin(t * w.sp + w.ph) + 0.12 * Math.sin(t * w.sp * 5.3 + w.ph * 2);
        c.globalAlpha = Math.max(0, fk); c.fillStyle = k === 3 ? '#9aff8a' : '#ffb84a'; c.fillRect(w.x, w.y, w.w, w.h);
        K.glow(c, w.x + w.w / 2, w.y + w.h / 2, 26, k === 3 ? '#7aff6a' : '#ffa83a', 0.25 * fk);
      }
      for (k = 0; k < lanterns.length; k++) {
        var L = lanterns[k], fl = 0.75 + 0.15 * Math.sin(t * 7 + L.ph) + 0.1 * Math.sin(t * 13.3 + L.ph * 2);
        K.glow(c, L.x, L.y, L.r * 2.6, '#ff8a1a', 0.35 * fl);
        if (!L.p && typeof Path2D !== 'undefined') L.p = new Path2D(L.d);
        if (L.p) { c.globalAlpha = fl; c.fillStyle = '#ffcf5a'; c.fill(L.p); }
      }
      c.globalAlpha = 1;
      for (k = 0; k < fog.length; k++) { var fg = fog[k]; fg.x += fg.v * dt; if (fg.x > VW + fg.w) fg.x = -fg.w; if (fg.x < -fg.w) fg.x = VW + fg.w; c.globalAlpha = 0.07 + 0.03 * Math.sin(t * 0.3 + fg.ph); c.drawImage(fogSpr, fg.x - fg.w / 2, fg.y - fg.w * 0.15, fg.w, fg.w * 0.3); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      // Dangling spider: slowly lowers and climbs back on its thread.
      var sy = spider.top + spider.len * (0.55 + 0.45 * Math.sin(t * 0.25)), sx = spider.x + Math.sin(t * 0.7) * 3;
      c.strokeStyle = 'rgba(220,210,235,0.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(spider.x, 0); c.lineTo(sx, sy); c.stroke();
      c.fillStyle = '#0a0410'; c.strokeStyle = '#0a0410'; c.lineWidth = 2;
      for (k = 0; k < 4; k++) { var lw = Math.sin(t * 3 + k) * 1.5; [-1, 1].forEach(function (sd) { c.beginPath(); c.moveTo(sx, sy + 6); c.quadraticCurveTo(sx + sd * 12, sy - 4 + k * 5, sx + sd * (16 + lw), sy + 6 + k * 6); c.stroke(); }); }
      c.beginPath(); c.ellipse(sx, sy + 8, 8, 10, 0, 0, 6.283); c.fill(); c.beginPath(); c.arc(sx, sy - 2, 5, 0, 6.283); c.fill();
      c.fillStyle = '#ff6a2a'; c.fillRect(sx - 3, sy - 3, 1.6, 1.6); c.fillRect(sx + 1.4, sy - 3, 1.6, 1.6);
    }
  };
});
