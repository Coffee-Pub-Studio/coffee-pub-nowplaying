/* Mountains: snowy peaks catching the last alpenglow over a still alpine lake. Faceted paper-cut peaks in
   three ranges, their reflection in the lake, pines and rocks on the near shore at the edges.
   Motion (canvas): clouds drifting past the peaks, stars coming out, shimmer on the lake, a hawk circling. */
(function () {
  function f(n) { return Math.round(n * 10) / 10; }

  NPScene.register('mountains', function (VW, VH, K) {
    var R = K.rng(4120), o = [], port = VW < VH, i;
    var ly = VH * (port ? 0.66 : 0.64); // lake line
    o.push('<defs><linearGradient id="msky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141a3a"/><stop offset=".45" stop-color="#3d3a66"/><stop offset=".78" stop-color="#b8687a"/><stop offset="1" stop-color="#f0a77c"/></linearGradient>' +
      '<linearGradient id="mlake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d4a74"/><stop offset=".5" stop-color="#2a2d50"/><stop offset="1" stop-color="#151a33"/></linearGradient>' +
      '<clipPath id="mlclip"><rect x="0" y="' + f(ly) + '" width="' + VW + '" height="' + f(VH - ly) + '"/></clipPath></defs>');
    o.push('<rect width="' + VW + '" height="' + f(ly + 2) + '" fill="url(#msky)"/>');
    // Ranges: far (hazy, pink-lit), mid (violet), near (deep blue-slate, larger, snow caps catching light).
    function range(baseY, n, hMin, hMax, lit, shade, snowLit, snowShade, centreDip) {
      var out = '', pk = [], x = -VW * 0.1, k;
      while (x < VW * 1.1) {
        var w = (VW / n) * (0.7 + R() * 0.7), cx = x + w * 0.5, dip = 1 - centreDip * Math.max(0, 1 - Math.abs(cx - VW / 2) / (VW * 0.35));
        pk.push({ x: cx, w: w, h: (hMin + R() * (hMax - hMin)) * dip });
        x += w * (0.55 + R() * 0.25);
      }
      pk.sort(function (a, b) { return a.h - b.h; });
      pk.forEach(function (p) {
        var sx = p.x + (R() - 0.5) * p.w * 0.15, sy = baseY - p.h, L = p.x - p.w * 0.75, Rr = p.x + p.w * 0.75;
        // jagged left and right flanks
        var left = [], right = [], j, steps = 5;
        for (j = 1; j < steps; j++) { var q = j / steps; left.push([sx + (L - sx) * q + (R() - 0.5) * 18, sy + (baseY - sy) * q + (R() - 0.5) * 16]); right.push([sx + (Rr - sx) * q + (R() - 0.5) * 18, sy + (baseY - sy) * q + (R() - 0.5) * 16]); }
        var ridge = [], mx = sx + (R() - 0.3) * p.w * 0.2; // the shadow line runs from the summit down to here
        for (j = 1; j < steps; j++) { var q2 = j / steps; ridge.push([sx + (mx - sx) * q2 + (R() - 0.5) * 22, sy + (baseY - sy) * q2]); }
        var P = function (a) { return a.map(function (v) { return f(v[0]) + ' ' + f(v[1]); }).join('L'); };
        out += '<path d="M' + f(sx) + ' ' + f(sy) + 'L' + P(left) + 'L' + f(L) + ' ' + f(baseY + 4) + 'L' + f(Rr) + ' ' + f(baseY + 4) + 'L' + P(right.slice().reverse()) + 'Z" fill="' + lit + '"/>';
        out += '<path d="M' + f(sx) + ' ' + f(sy) + 'L' + P(ridge) + 'L' + f(mx) + ' ' + f(baseY + 4) + 'L' + f(Rr) + ' ' + f(baseY + 4) + 'L' + P(right.slice().reverse()) + 'Z" fill="' + shade + '"/>';
        if (snowLit && p.h > hMin * 1.05) {
          var sd = 0.3 + R() * 0.15, sl = [], sr = [];
          var lp = [sx + (L - sx) * sd, sy + (baseY - sy) * sd], rp = [sx + (Rr - sx) * sd * 0.9, sy + (baseY - sy) * sd * 0.9], rg = [sx + (mx - sx) * sd, sy + (baseY - sy) * sd];
          // zig-zag snow line: left flank -> ridge -> right flank
          var zig = function (a, b, m) { var s2 = '', z; for (z = 1; z < m; z++) { var q3 = z / m; s2 += 'L' + f(a[0] + (b[0] - a[0]) * q3) + ' ' + f(a[1] + (b[1] - a[1]) * q3 + (z % 2 ? 14 : -6)); } return s2; };
          out += '<path d="M' + f(sx) + ' ' + f(sy) + 'L' + f(lp[0]) + ' ' + f(lp[1]) + zig(lp, rg, 4) + 'L' + f(rg[0]) + ' ' + f(rg[1]) + 'Z" fill="' + snowLit + '"/>';
          out += '<path d="M' + f(sx) + ' ' + f(sy) + 'L' + f(rg[0]) + ' ' + f(rg[1]) + zig(rg, rp, 4) + 'L' + f(rp[0]) + ' ' + f(rp[1]) + 'Z" fill="' + snowShade + '"/>';
        }
      });
      return out;
    }
    var mtn = range(ly + 6, port ? 3 : 4, 198, 324, '#9a6c8c', '#6f5579', '#f6d3c8', '#b49cb8', 0.25) +
      range(ly + 6, port ? 4 : 5, 108, 216, '#5f4f78', '#463d63', '#e8c6c6', '#8d82a8', 0.35) +
      '<path d="M-20 ' + f(ly + 8) + 'L' + (VW + 20) + ' ' + f(ly + 8) + '" stroke="#2c2c4c" stroke-width="2"/>';
    var tl = '', x;
    for (x = -20; x < VW + 20; x += 9 + R() * 12) { var h = 14 + R() * 26; tl += 'M' + f(x) + ' ' + f(ly + 7) + 'L' + f(x + h * 0.22) + ' ' + f(ly + 7 - h) + 'L' + f(x + h * 0.44) + ' ' + f(ly + 7) + 'Z'; }
    mtn += '<path d="' + tl + '" fill="#2a2a4a"/>';
    o.push('<g id="mrange">' + mtn + '</g>');
    o.push('<rect x="0" y="' + f(ly) + '" width="' + VW + '" height="' + f(VH - ly) + '" fill="url(#mlake)"/>');
    o.push('<g clip-path="url(#mlclip)" opacity=".32"><use href="#mrange" transform="translate(0 ' + f(2 * ly + 14) + ') scale(1 -1)"/></g>');
    // Near shore: grassy bank, rocks, and stands of pines at both edges.
    var sy0 = VH - (port ? 120 : 90), bank = 'M-20 ' + VH;
    for (x = -20; x <= VW + 20; x += 20) { var e = Math.abs(x - VW / 2) / (VW / 2); bank += 'L' + x + ' ' + f(sy0 + 40 * (1 - e * e) + Math.sin(x / 60) * 6); }
    o.push('<path d="' + bank + 'L' + (VW + 20) + ' ' + VH + 'Z" fill="#131a2a"/>');
    function rock(x, y, w, h) {
      return '<path d="M' + f(x - w / 2) + ' ' + f(y) + 'L' + f(x - w * 0.38) + ' ' + f(y - h * 0.7) + 'L' + f(x - w * 0.05) + ' ' + f(y - h) + 'L' + f(x + w * 0.35) + ' ' + f(y - h * 0.75) + 'L' + f(x + w / 2) + ' ' + f(y) + 'Z" fill="#2a2f45"/>' +
        '<path d="M' + f(x - w * 0.05) + ' ' + f(y - h) + 'L' + f(x + w * 0.35) + ' ' + f(y - h * 0.75) + 'L' + f(x + w / 2) + ' ' + f(y) + 'L' + f(x + w * 0.05) + ' ' + f(y) + 'Z" fill="#1d2134"/>';
    }
    o.push(rock(VW * 0.27, VH - 30, 120, 60) + rock(VW * 0.33, VH - 18, 60, 30) + rock(VW * 0.7, VH - 26, 90, 46));
    function pine(x, y, h) {
      var w = h * 0.36, d = '', k;
      for (k = 0; k < 6; k++) { var ty = y - h * 0.15 - k * h * 0.14, tw = w * (1 - k / 7); d += 'M' + f(x) + ' ' + f(ty - h * 0.28) + 'L' + f(x + tw / 2) + ' ' + f(ty) + 'L' + f(x - tw / 2) + ' ' + f(ty) + 'Z'; }
      return d + 'M' + f(x - 4) + ' ' + f(y) + 'h8v' + f(-h * 0.2) + 'h-8Z';
    }
    var pd = '';
    [[0.02, 420], [0.07, 330], [0.12, 260], [0.165, 200], [-0.01, 300], [0.98, 400], [0.93, 320], [0.885, 240], [0.85, 180]].forEach(function (p) { pd += pine(VW * p[0], VH + 6, p[1] * (port ? 0.8 : 1)); });
    o.push('<path d="' + pd + '" fill="#0c111d"/>');

    // ---- motion ----
    var stars = [], clouds = [], glints = [];
    for (i = 0; i < (port ? 60 : 100); i++) stars.push({ x: R() * VW, y: R() * ly * 0.45, r: 0.6 + R() * 1.2, w: 0.3 + R(), ph: R() * 6.3 });
    for (i = 0; i < 5; i++) clouds.push({ x: R() * VW, y: ly * (0.25 + R() * 0.45), w: 380 + R() * 360, sp: 4 + R() * 5, a: 0.35 + R() * 0.3 });
    for (i = 0; i < (K.lite ? 40 : 80); i++) glints.push({ x: R() * VW, y: ly + 10 + Math.pow(R(), 1.4) * (VH - ly - 100), w: 8 + R() * 26, ph: R() * 6.3, sp: 0.4 + R() * 0.8 });
    var hawk = { cx: VW * (0.3 + R() * 0.4), cy: ly * 0.35, rx: 160, ry: 40 };
    var spr = null;
    function sprites() {
      function mk(w, h, fn) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d')); return cv; }
      return {
        star: mk(32, 32, function (g) { var gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,248,235,1)'); gr.addColorStop(0.3, 'rgba(255,248,235,.4)'); gr.addColorStop(1, 'rgba(255,248,235,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }),
        cloud: mk(512, 64, function (g) {
          // a thin lenticular streak: a few long, flat, soft ellipses
          [[256, 34, 240, 0.9], [200, 26, 150, 0.6], [320, 40, 170, 0.5]].forEach(function (p) {
            g.save(); g.translate(p[0], p[1]); g.scale(1, 0.09); var gr = g.createRadialGradient(0, 0, 0, 0, 0, p[2]);
            gr.addColorStop(0, 'rgba(255,205,200,' + p[3] + ')'); gr.addColorStop(0.7, 'rgba(240,180,190,' + p[3] * 0.4 + ')'); gr.addColorStop(1, 'rgba(240,180,190,0)');
            g.fillStyle = gr; g.fillRect(-p[2], -p[2], p[2] * 2, p[2] * 2); g.restore();
          });
        })
      };
    }
    return {
      svg: o.join(''),
      drawBack: function (c, t, dt) {
        if (!spr) spr = sprites();
        var k, s;
        for (k = 0; k < stars.length; k++) { s = stars[k]; c.globalAlpha = 0.3 + 0.3 * Math.sin(t * s.w + s.ph); c.drawImage(spr.star, s.x - s.r * 4, s.y - s.r * 4, s.r * 8, s.r * 8); }
        for (k = 0; k < clouds.length; k++) {
          s = clouds[k]; s.x += s.sp * dt; if (s.x - s.w / 2 > VW) s.x = -s.w / 2;
          c.globalAlpha = s.a; c.drawImage(spr.cloud, s.x - s.w / 2, s.y - s.w * 0.0625, s.w, s.w * 0.125);
        }
        // hawk: a slow lazy circle, wings in a gentle glide flap
        var ha = t * 0.12, hx = hawk.cx + Math.cos(ha) * hawk.rx, hy = hawk.cy + Math.sin(ha) * hawk.ry, fl = Math.sin(t * 1.6) * 0.5 + 0.2, sc = 0.8 + 0.2 * Math.sin(ha);
        c.globalAlpha = 0.85; c.fillStyle = '#1b1830'; c.beginPath();
        c.moveTo(hx - 22 * sc, hy - fl * 8 * sc); c.quadraticCurveTo(hx - 10 * sc, hy - 4 * sc, hx, hy); c.quadraticCurveTo(hx + 10 * sc, hy - 4 * sc, hx + 22 * sc, hy - fl * 8 * sc);
        c.quadraticCurveTo(hx + 10 * sc, hy + 1 * sc, hx, hy + 4 * sc); c.quadraticCurveTo(hx - 10 * sc, hy + 1 * sc, hx - 22 * sc, hy - fl * 8 * sc); c.fill();
        c.fillStyle = '#ffd9c4';
        for (k = 0; k < glints.length; k++) {
          s = glints[k]; var a = Math.sin(t * s.sp + s.ph); if (a <= 0) continue;
          c.globalAlpha = a * 0.3 * (1 - (s.y - ly) / (VH - ly)); c.fillRect(s.x + Math.sin(t * 0.3 + s.ph) * 6, s.y, s.w, 1.6);
        }
        c.globalAlpha = 1;
      }
    };
  });
})();
