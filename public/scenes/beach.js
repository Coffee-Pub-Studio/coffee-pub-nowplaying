/* Summer (id beach): a tropical beach at sunset. A low sun sinking into the sea, a glittering sun path, wet sand, and palms
   leaning in from both edges so the middle stays open.
   Motion (canvas): waves washing up the sand and sliding back, palm fronds swaying in the breeze, sun-path
   glitter, a sailboat crossing the horizon very slowly, and a few gulls gliding. */
(function () {
  function f(n) { return Math.round(n * 10) / 10; }

  NPScene.register('beach', function (VW, VH, K) {
    var R = K.rng(2207), o = [], port = VW < VH, i, x;
    var hy = VH * (port ? 0.55 : 0.56), shore = VH * (port ? 0.72 : 0.74); // horizon and where the sand starts
    var sx = VW * (port ? 0.5 : 0.62), sr = 70; // sun
    o.push('<defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2350"/><stop offset=".4" stop-color="#5a3a72"/><stop offset=".72" stop-color="#d0607a"/><stop offset=".9" stop-color="#f39a6a"/><stop offset="1" stop-color="#fbc77e"/></linearGradient>' +
      '<linearGradient id="bsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b0607a"/><stop offset=".2" stop-color="#5f4a80"/><stop offset="1" stop-color="#1f3b63"/></linearGradient>' +
      '<linearGradient id="bsand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a6a"/><stop offset="1" stop-color="#4a3a48"/></linearGradient>' +
      '<radialGradient id="bsun"><stop offset="0" stop-color="#fff0c0" stop-opacity=".7"/><stop offset=".3" stop-color="#ffc28a" stop-opacity=".25"/><stop offset="1" stop-color="#ff9a7a" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="bsunclip"><rect width="' + VW + '" height="' + f(hy) + '"/></clipPath><clipPath id="bsunc"><circle cx="' + f(sx) + '" cy="' + f(hy + 16) + '" r="' + sr + '"/></clipPath></defs>');
    o.push('<rect width="' + VW + '" height="' + f(hy + 2) + '" fill="url(#bsky)"/>');
    o.push('<circle cx="' + f(sx) + '" cy="' + f(hy) + '" r="380" fill="url(#bsun)"/>');
    // sun with the classic banded bottom as it sinks
    var bands = '';
    for (i = 0; i < 5; i++) bands += '<rect x="' + f(sx - sr - 2) + '" y="' + f(hy - sr * 0.42 + i * 11) + '" width="' + (sr * 2 + 4) + '" height="' + (2 + i * 1.4) + '" fill="#e87f74"/>';
    o.push('<g clip-path="url(#bsunclip)"><circle cx="' + f(sx) + '" cy="' + f(hy + 16) + '" r="' + sr + '" fill="#ffd79a"/><g clip-path="url(#bsunc)">' + bands + '</g></g>');
    // a few flat paper clouds lit from below
    function cloud(cx, cy, w) {
      var d = 'M' + f(cx - w / 2) + ' ' + f(cy), k, n = 4 + Math.floor(R() * 3), step = w / n;
      for (k = 0; k < n; k++) { var r = step * (0.5 + R() * 0.5); d += 'a' + f(r * 0.6) + ' ' + f(r * 0.45) + ' 0 0 1 ' + f(step) + ' 0'; }
      return '<path d="' + d + 'Z" fill="#6c4a7c"/><path d="M' + f(cx - w / 2 + 10) + ' ' + f(cy) + 'H' + f(cx + w / 2 - 10) + '" stroke="#f3a07c" stroke-width="3" stroke-linecap="round"/>';
    }
    o.push(cloud(VW * 0.18, hy * 0.42, 260) + cloud(VW * 0.3, hy * 0.55, 160) + cloud(VW * 0.82, hy * 0.33, 300) + cloud(VW * 0.7, hy * 0.62, 140));
    o.push('<rect y="' + f(hy) + '" width="' + VW + '" height="' + f(shore - hy + 30) + '" fill="url(#bsea)"/>');
    // distant island silhouette
    var ix = port ? VW * 0.12 : VW * 0.16;
    o.push('<path d="M' + f(ix - 160) + ' ' + f(hy + 1) + 'Q' + f(ix - 90) + ' ' + f(hy - 30) + ' ' + f(ix - 30) + ' ' + f(hy - 46) + 'Q' + f(ix + 30) + ' ' + f(hy - 56) + ' ' + f(ix + 80) + ' ' + f(hy - 20) + 'Q' + f(ix + 130) + ' ' + f(hy - 6) + ' ' + f(ix + 190) + ' ' + f(hy + 1) + 'Z" fill="#4a3460"/>');
    // sea texture: faint horizontal swell lines that thicken towards the shore
    var sw = '';
    for (i = 0; i < 26; i++) { var yy = hy + Math.pow(i / 26, 1.6) * (shore - hy), xx = R() * VW, ww = 30 + R() * 160 * (0.3 + i / 26); sw += 'M' + f(xx) + ' ' + f(yy) + 'h' + f(ww); }
    o.push('<path d="' + sw + '" stroke="#c88a9a" stroke-opacity=".25" stroke-width="1.6" stroke-linecap="round"/>');
    // Sand: gentle dune line, darker wet band at the waterline, scattered shells and a starfish.
    var sd = 'M-20 ' + VH;
    for (x = -20; x <= VW + 20; x += 20) sd += 'L' + x + ' ' + f(shore + Math.sin(x / 210) * 8 + Math.sin(x / 77) * 3);
    o.push('<path d="' + sd + 'L' + (VW + 20) + ' ' + VH + 'Z" fill="url(#bsand)"/>');
    o.push('<rect y="' + f(shore - 4) + '" width="' + VW + '" height="34" fill="#5c4458" opacity=".55"/>');
    var dots = '';
    for (i = 0; i < 260; i++) dots += '<circle cx="' + f(R() * VW) + '" cy="' + f(shore + 40 + R() * (VH - shore - 40)) + '" r="' + f(0.8 + R() * 1.4) + '" fill="#a98a86" fill-opacity=".35"/>';
    o.push(dots);
    function star(cx, cy, r, rot) { var d = '', k; for (k = 0; k < 10; k++) { var a = rot + k * Math.PI / 5, rr = k % 2 ? r * 0.42 : r; d += (k ? 'L' : 'M') + f(cx + Math.cos(a) * rr) + ' ' + f(cy + Math.sin(a) * rr); } return '<path d="' + d + 'Z" fill="#d77a5a" stroke="#b55e48" stroke-width="2" stroke-linejoin="round"/>'; }
    function shell(cx, cy, s) { var d = 'M' + f(cx) + ' ' + f(cy) + 'L' + f(cx - s) + ' ' + f(cy - s * 0.9) + 'A' + f(s * 1.05) + ' ' + f(s * 0.9) + ' 0 0 1 ' + f(cx + s) + ' ' + f(cy - s * 0.9) + 'Z', k, l = ''; for (k = -2; k <= 2; k++) l += 'M' + f(cx) + ' ' + f(cy) + 'L' + f(cx + k * s * 0.42) + ' ' + f(cy - s * 1.25); return '<path d="' + d + '" fill="#e8c8b4"/><path d="' + l + '" stroke="#b8968a" stroke-width="1.6"/>'; }
    o.push(star(VW * 0.36, VH - 46, 22, 0.3) + shell(VW * 0.62, VH - 30, 16) + shell(VW * 0.66, VH - 54, 10) + shell(VW * 0.3, VH - 90, 9));
    // Palm trunks (fronds are drawn on the canvas so they can sway). Each palm: base, top, crown point.
    var palms = [];
    function palm(bx, by, tx, ty, w) {
      var d = '', k, segs = 14, pts = [];
      for (k = 0; k <= segs; k++) { var q = k / segs, cx = bx + (tx - bx) * q + Math.sin(q * Math.PI) * (tx - bx) * 0.25, cy = by + (ty - by) * q; pts.push([cx, cy, w * (1 - q * 0.45)]); }
      var L = pts.map(function (p) { return f(p[0] - p[2] / 2) + ' ' + f(p[1]); }), Rr = pts.map(function (p) { return f(p[0] + p[2] / 2) + ' ' + f(p[1]); }).reverse();
      d = '<path d="M' + L.join('L') + 'L' + Rr.join('L') + 'Z" fill="#2a1a2c"/>';
      var rings = '';
      for (k = 1; k < segs; k++) { var p = pts[k]; rings += 'M' + f(p[0] - p[2] / 2) + ' ' + f(p[1]) + 'q' + f(p[2] / 2) + ' 5 ' + f(p[2]) + ' 0'; }
      d += '<path d="' + rings + '" stroke="#3d2a3a" stroke-width="2.4" fill="none"/>';
      // coconuts
      d += '<circle cx="' + f(tx - 8) + '" cy="' + f(ty + 10) + '" r="9" fill="#24152a"/><circle cx="' + f(tx + 7) + '" cy="' + f(ty + 12) + '" r="8" fill="#24152a"/>';
      palms.push({ x: tx, y: ty, s: w / 30, ph: R() * 6.3 });
      return d;
    }
    var ps = port ? 0.8 : 1;
    o.push(palm(VW * 0.02, VH + 10, VW * (port ? 0.2 : 0.14), VH * 0.16, 34 * ps) + palm(VW * 0.1, VH + 10, VW * (port ? 0.26 : 0.2), VH * 0.42, 26 * ps) +
      palm(VW * 0.97, VH + 10, VW * (port ? 0.8 : 0.86), VH * 0.22, 32 * ps));
    // a little beach umbrella and towel on the right
    if (!port) {
      var ux = VW * 0.76, uy = VH - 60;
      o.push('<g transform="translate(' + f(ux) + ' ' + f(uy + 30) + ') scale(.62) translate(' + f(-ux) + ' ' + f(-uy - 30) + ')">' + '<path d="M' + f(ux - 60) + ' ' + f(uy + 30) + 'l120 -12l18 26l-120 12Z" fill="#3d6a7a"/><path d="M' + f(ux - 40) + ' ' + f(uy + 28) + 'l120 -12" stroke="#e8d2b0" stroke-width="5" opacity=".7"/>' +
        '<path d="M' + f(ux + 4) + ' ' + f(uy + 10) + 'L' + f(ux + 26) + ' ' + f(uy - 170) + '" stroke="#2a1a2c" stroke-width="5"/>' +
        '<path d="M' + f(ux - 90) + ' ' + f(uy - 150) + 'Q' + f(ux + 26) + ' ' + f(uy - 250) + ' ' + f(ux + 142) + ' ' + f(uy - 150) + 'Z" fill="#c25a5a"/>' +
        '<path d="M' + f(ux - 30) + ' ' + f(uy - 150) + 'Q' + f(ux + 10) + ' ' + f(uy - 230) + ' ' + f(ux + 26) + ' ' + f(uy - 205) + 'Q' + f(ux + 50) + ' ' + f(uy - 230) + ' ' + f(ux + 82) + ' ' + f(uy - 150) + 'Z" fill="#e8d2b0"/></g>');
    }

    // ---- motion ----
    var waves = [], glints = [], gulls = [], boat = { x: VW * 0.35, sp: 2.2 };
    for (i = 0; i < 3; i++) waves.push({ ph: i * 2.1, per: 9 + i * 1.7, reach: 40 + i * 12, wob: R() * 6.3 });
    for (i = 0; i < (K.lite ? 30 : 60); i++) { var gy = hy + 4 + Math.pow(R(), 1.5) * (shore - hy - 10), spread = 18 + (gy - hy) * 0.9; glints.push({ x: sx + (R() - 0.5) * 2 * spread, y: gy, w: 6 + (gy - hy) * 0.18 + R() * 12, ph: R() * 6.3, sp: 0.6 + R() * 1.2 }); }
    for (i = 0; i < 3; i++) gulls.push({ x: R() * VW, y: hy * (0.3 + R() * 0.3), sp: 10 + R() * 8, ph: R() * 6.3, s: 0.7 + R() * 0.5 });
    // one frond, pointing along +x, in "crown" units
    function frondPath(len) {
      var p = new Path2D(), k, n = 16;
      p.moveTo(0, 0);
      for (k = 1; k <= n; k++) { var q = k / n, x2 = len * q, y2 = len * 0.28 * q * q, ll = len * 0.28 * Math.sin(q * Math.PI) + 4; p.lineTo(x2 + ll * 0.25, y2 - ll * 0.55); p.lineTo(x2 + len / n * 0.5, y2); }
      for (k = n; k >= 1; k--) { var q2 = k / n, x3 = len * q2, y3 = len * 0.28 * q2 * q2, l2 = len * 0.3 * Math.sin(q2 * Math.PI) + 4; p.lineTo(x3 + l2 * 0.35, y3 + l2 * 0.6); p.lineTo(x3 - len / n * 0.5, y3 + 3); }
      p.closePath(); return p;
    }
    var FR = null;
    return {
      svg: o.join(''),
      drawBack: function (c, t, dt) {
        if (!FR) FR = frondPath(150);
        var k, s;
        // sun-path glitter
        c.fillStyle = '#ffe2b0';
        for (k = 0; k < glints.length; k++) { s = glints[k]; var a = Math.sin(t * s.sp + s.ph); if (a <= 0) continue; c.globalAlpha = a * 0.55; c.fillRect(s.x - s.w / 2, s.y, s.w, 1.4 + (s.y - hy) * 0.012); }
        // sailboat on the horizon
        boat.x += boat.sp * dt; if (boat.x > VW + 60) boat.x = -60;
        var bx = boat.x, by = hy - 2 + Math.sin(t * 0.8) * 0.8;
        c.globalAlpha = 0.9; c.fillStyle = '#3a2a4a';
        c.beginPath(); c.moveTo(bx - 20, by); c.lineTo(bx + 20, by); c.lineTo(bx + 14, by + 6); c.lineTo(bx - 14, by + 6); c.fill();
        c.beginPath(); c.moveTo(bx - 1, by - 2); c.lineTo(bx - 1, by - 44); c.lineTo(bx - 22, by - 4); c.fill();
        c.beginPath(); c.moveTo(bx + 2, by - 2); c.lineTo(bx + 2, by - 36); c.lineTo(bx + 18, by - 4); c.fill();
        // gulls
        c.strokeStyle = '#2a2040'; c.lineWidth = 2.2; c.lineCap = 'round';
        for (k = 0; k < gulls.length; k++) {
          s = gulls[k]; s.x += s.sp * dt; if (s.x > VW + 40) { s.x = -40; s.y = hy * (0.3 + Math.random() * 0.3); }
          var gx = s.x, gyy = s.y + Math.sin(t * 0.4 + s.ph) * 10, fl = Math.sin(t * 2.2 + s.ph) * 5 * s.s, w = 14 * s.s;
          c.globalAlpha = 0.8; c.beginPath(); c.moveTo(gx - w, gyy - fl); c.quadraticCurveTo(gx - w * 0.4, gyy - 6 * s.s, gx, gyy); c.quadraticCurveTo(gx + w * 0.4, gyy - 6 * s.s, gx + w, gyy - fl); c.stroke();
        }
        // waves washing in: each one swells up the sand, then slides back
        for (k = 0; k < waves.length; k++) {
          s = waves[k]; var ph = ((t + s.ph * s.per / 6.283) % s.per) / s.per, up = ph < 0.45 ? Math.sin(ph / 0.45 * Math.PI / 2) : Math.cos((ph - 0.45) / 0.55 * Math.PI / 2);
          var edge = shore - 6 + up * s.reach, fade = ph < 0.45 ? 1 : 1 - (ph - 0.45) / 0.55;
          c.beginPath(); c.moveTo(-20, shore - 30);
          for (var xx = -20; xx <= VW + 20; xx += 40) c.lineTo(xx, edge + Math.sin(xx / 90 + s.wob + t * 0.2) * 7 + Math.sin(xx / 37 + s.wob) * 3);
          c.lineTo(VW + 20, shore - 30); c.closePath();
          var wg = c.createLinearGradient(0, shore - 30, 0, edge + 8); wg.addColorStop(0, 'rgba(111,127,168,0)'); wg.addColorStop(1, 'rgba(111,127,168,1)');
          c.globalAlpha = 0.3 * fade + 0.08; c.fillStyle = wg; c.fill();
          c.globalAlpha = 0.65 * fade; c.strokeStyle = '#f4e6e0'; c.lineWidth = 3; c.beginPath();
          for (xx = -20; xx <= VW + 20; xx += 40) { var yy = edge + Math.sin(xx / 90 + s.wob + t * 0.2) * 7 + Math.sin(xx / 37 + s.wob) * 3; if (xx === -20) c.moveTo(xx, yy); else c.lineTo(xx, yy); }
          c.stroke();
        }
        // palm fronds
        c.fillStyle = '#1f1424';
        for (k = 0; k < palms.length; k++) {
          s = palms[k];
          for (var j = 0; j < 8; j++) {
            var base = -Math.PI * 0.95 + j * (Math.PI * 1.9 / 7), droop = 0.35 * Math.cos(base) * 0, sway = Math.sin(t * 0.7 + s.ph + j * 0.6) * 0.06 + Math.sin(t * 0.23 + s.ph) * 0.04;
            var len = s.s * (0.85 + 0.15 * Math.sin(j * 2.1));
            c.save(); c.translate(s.x, s.y); c.rotate(base + sway + droop); c.scale(len, len * (Math.cos(base) < 0 ? -1 : 1));
            c.globalAlpha = 1; c.fill(FR); c.restore();
          }
        }
        c.globalAlpha = 1;
      }
    };
  });
})();
