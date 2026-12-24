// Background: Glass. City lights at dusk, far out of focus, seen through a pane of glass.
// Two panes over the same lights; PANE picks the one the app shows: 'rain' (a misted window with rain beading and running
// down it) or 'reed' (ribbed glass that pulls the lights into tall soft stripes).
(function () {
  'use strict';
  var PANE = 'rain';
  var COL = ['#ffb25e', '#ffd9a0', '#ff7d5c', '#ff5f7e', '#fff1dc', '#5fd0d6', '#7fb4ff'];
  function cv(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function rgba(h, a) { var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
  // One out-of-focus light: an even disc, a slightly brighter rim, a soft halo.
  var SP = {};
  function disc(col) {
    if (SP[col]) return SP[col];
    var c = cv(160, 160), g = c.getContext('2d'), r = g.createRadialGradient(80, 80, 0, 80, 80, 80);
    [[0, .5], [.6, .56], [.7, .74], [.745, .5], [.79, .14], [1, 0]].forEach(function (s) { r.addColorStop(s[0], rgba(col, s[1])); });
    g.fillStyle = r; g.fillRect(0, 0, 160, 160); return (SP[col] = c);
  }
  function soft(col) {   // the same light without its rim, for reflections
    if (SP['s' + col]) return SP['s' + col];
    var c = cv(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, rgba(col, .8)); r.addColorStop(.45, rgba(col, .34)); r.addColorStop(1, rgba(col, 0));
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (SP['s' + col] = c);
  }
  function city(VW, VH, K, q) {   // the view: static part painted once, some lights move
    var R = K.rng(5113), hz = VH * .6, stat = cv(VW * q, VH * q), g = stat.getContext('2d'), i;
    // Soft shapes: drawn tiny and scaled up, which blurs them.
    var t = cv(56, 56 * VH / VW), tg = t.getContext('2d'), TH = t.height, sk = tg.createLinearGradient(0, 0, 0, TH);
    [[0, '#0c1a33'], [.26, '#1f3d60'], [.45, '#5d6a86'], [.56, '#c98577'], [.62, '#7a4d60'], [.72, '#2a2740'], [1, '#0a0f1d']].forEach(function (s) { sk.addColorStop(s[0], s[1]); });
    tg.fillStyle = sk; tg.fillRect(0, 0, 56, TH);
    for (i = 0; i < 26; i++) { tg.fillStyle = 'rgba(20,24,46,' + (.25 + R() * .4) + ')'; var bw = 2 + R() * 4, e = Math.abs(i / 25 - .5) * 2, bh = TH * (.05 + R() * .13 + e * e * .2); tg.fillRect(i / 25 * 56 - bw / 2, TH * .63 - bh, bw, bh); }
    g.imageSmoothingQuality = 'high'; g.drawImage(t, 0, 0, stat.width, stat.height); g.scale(q, q); g.globalCompositeOperation = 'lighter';
    var L = [], n = Math.round(74 * Math.max(.6, VW / 1600));
    for (i = 0; i < n; i++) {
      var near = R(), x = R() * VW, y = hz - 20 + (R() - .62) * VH * (.1 + near * .3), r = 16 + near * near * 62, k = R(), c = COL[k < .32 ? 0 : k < .5 ? 1 : k < .62 ? 2 : k < .7 ? 3 : k < .82 ? 4 : k < .92 ? 5 : 6];
      L.push({ x: x, y: y, r: r, c: c, a: .34 + R() * .5, p: R() * 6.3, live: i % 3 === 0, v: i % 6 === 0 ? (R() < .5 ? -1 : 1) * (5 + R() * 9) : 0 });
    }
    function put(g, l, a, x) { var z = l.r * 2.7; g.globalAlpha = a; g.drawImage(disc(l.c), x - z / 2, l.y - z / 2, z, z);
      g.globalAlpha = a * .42; g.drawImage(soft(l.c), x - z * .42, hz + VH * .06 + (hz - l.y) * .35 + l.r, z * .84, z * 2.6); }   // its reflection in the wet street
    L.forEach(function (l) { if (!l.live) put(g, l, l.a, l.x); });
    var out = cv(stat.width, stat.height), o = out.getContext('2d');
    return { out: out, q: q, paint: function (t) {
      o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.drawImage(stat, 0, 0); o.scale(q, q); o.globalCompositeOperation = 'lighter';
      L.forEach(function (l) { if (!l.live) return; var W = VW + 240, x = ((l.x + l.v * t + 120) % W + W) % W - 120; put(o, l, l.a * (.8 + .2 * Math.sin(t * .5 + l.p)), x); });
      return out; } };
  }

  function rain(VW, VH, K) {
    var C = city(VW, VH, K, .5), R = K.rng(907), px = Math.min(2, K.s * Math.min(window.devicePixelRatio || 1, 1.5)), i;
    var beads = cv(VW * px, VH * px), b = beads.getContext('2d'), mist = cv(VW * .5, VH * .5), m = mist.getContext('2d');
    b.scale(px, px); m.scale(.5, .5); m.fillStyle = '#b9cbdc'; m.fillRect(0, 0, VW, VH); C.paint(0);
    function shape(g, x, y, r, w) { g.beginPath(); g.moveTo(x, y - r * 1.12); g.bezierCurveTo(x + r * (1.1 + w), y - r * 1.05, x + r * 1.25, y + r * .95, x + r * w * .5, y + r); g.bezierCurveTo(x - r * 1.2, y + r * 1.02, x - r * (1.15 - w), y - r * .95, x, y - r * 1.12); g.closePath(); }
    // A bead of water: the view upside down inside it, dark along the top, a bright crescent below and one hard glint.
    function bead(g, x, y, r, w) {
      if (r < 2.6) { g.fillStyle = 'rgba(222,234,246,.34)'; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); g.fillStyle = 'rgba(8,12,26,.4)'; g.beginPath(); g.arc(x, y - r * .35, r * .7, 0, 6.3); g.fill(); return; }
      g.save(); g.fillStyle = 'rgba(4,8,20,.3)'; shape(g, x + r * .06, y + r * .16, r * 1.04, w); g.fill(); shape(g, x, y, r, w); g.clip();
      var q = C.q, sw = Math.min(VW, r * 15), sx = Math.max(0, Math.min(VW - sw, x - sw / 2));
      g.save(); g.translate(x, y); g.scale(-1, -1); g.drawImage(C.out, sx * q, VH * .16 * q, sw * q, VH * .72 * q, -r * 1.3, -r * 1.25, r * 2.6, r * 2.5); g.restore();
      var s = g.createLinearGradient(0, y - r, 0, y + r); s.addColorStop(0, 'rgba(5,9,22,.72)'); s.addColorStop(.42, 'rgba(5,9,22,.12)'); s.addColorStop(.72, 'rgba(190,214,240,.06)'); s.addColorStop(1, 'rgba(225,238,252,.55)');
      g.fillStyle = s; g.fillRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8);
      g.strokeStyle = 'rgba(5,9,22,.45)'; g.lineWidth = Math.max(.6, r * .1); shape(g, x, y, r, w); g.stroke(); g.restore();
      g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.ellipse(x - r * .38, y - r * .48, r * .17, r * .11, -.6, 0, 6.3); g.fill();
    }
    function rnd() { var u = R(); return u < .72 ? .8 + R() * 2.4 : u < .95 ? 3 + R() * 5 : 8 + R() * 9; }
    for (i = 0; i < VW * VH / (K.lite ? 1500 : 620); i++) bead(b, R() * VW, R() * VH, rnd(), (R() - .5) * .4);
    var RUN = [], nR = K.lite ? 4 : 9;
    function start(o, first) { o.x = R() * VW; o.y = first ? R() * VH * .8 : -30; o.r = 8 + R() * 7; o.v = 0; o.w = .4 + R() * 2; o.p = R() * 6; o.d = 0; return o; }
    for (i = 0; i < nR; i++) RUN.push(start({}, true));
    var land = 0, haze = 0;
    function wipe(g, x0, y0, x1, y1, w, a) { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = a; g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = '#000'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    // tracks already on the glass when it opens
    for (i = 0; i < 13; i++) { var tx = R() * VW, ty = -20, tl = VH * (.3 + R() * .65), tw = 6 + R() * 7, yy;
      for (yy = 0; yy < tl; yy += 6) { var xx = tx + Math.sin(yy * .021 + i) * 5, x2 = tx + Math.sin((yy + 6) * .021 + i) * 5; wipe(b, xx, ty + yy, x2, ty + yy + 6, tw * 1.25, 1); wipe(m, xx, ty + yy, x2, ty + yy + 6, tw * 1.5, .5 * yy / tl); }
      for (yy = 0; yy < tl; yy += 9 + R() * 26) bead(b, tx + Math.sin(yy * .021 + i) * 5 + (R() - .5) * 3, ty + yy, 1.4 + R() * 3.2, 0); bead(b, tx + Math.sin(tl * .021 + i) * 5, ty + tl, tw * .8, 0); }
    function back(c, t, dt) {
      c.drawImage(C.paint(t), 0, 0, VW, VH); c.globalAlpha = .13; c.drawImage(mist, 0, 0, VW, VH); c.globalAlpha = 1;
      haze += dt; if (haze > .5) { haze = 0; m.globalAlpha = .012; m.fillStyle = '#b9cbdc'; m.fillRect(0, 0, VW, VH); m.globalAlpha = 1; }
      land += dt * (K.lite ? 5 : 13); while (land > 1) { land--; bead(b, R() * VW, R() * VH, rnd() * .9, (R() - .5) * .3); }
      RUN.forEach(function (o) {
        o.w -= dt; if (o.w > 0) return; if (o.w < -1.1 - o.p * .4) { o.w = .3 + R() * 1.8; o.v *= .2; }   // runs, rests, runs again
        o.v = Math.min(300, o.v + 420 * dt); var y0 = o.y, x0 = o.x; o.y += o.v * dt; o.x += Math.sin(o.y * .022 + o.p) * 18 * dt;
        wipe(b, x0, y0 - o.r * .4, o.x, o.y, o.r * 2, 1); wipe(m, x0, y0, o.x, o.y, o.r * 2.2, .9);
        o.d += o.y - y0; if (o.d > 16) { o.d = -R() * 22; bead(b, o.x + (R() - .5) * 3, y0 - o.r * 2, 1.3 + R() * 3, 0); }
        if (o.y > VH + 40) start(o);
      });
      c.drawImage(beads, 0, 0, VW, VH); RUN.forEach(function (o) { bead(c, o.x, o.y, o.r, 0); });
    }
    return { bg: '#16233b', light: true, drawBack: back };
  }

  function reed(VW, VH, K) {
    var C = city(VW, VH, K, .5), n = Math.round(VW / 50), w = VW / n, i, over = cv(VW, 4), g = over.getContext('2d'), s = g.createLinearGradient(0, 0, w, 0);
    [[0, 'rgba(6,10,26,.62)'], [.07, 'rgba(6,10,26,.28)'], [.16, 'rgba(235,244,255,.3)'], [.22, 'rgba(235,244,255,.09)'], [.5, 'rgba(235,244,255,.02)'], [.78, 'rgba(6,10,26,.1)'], [.95, 'rgba(6,10,26,.42)'], [1, 'rgba(6,10,26,.66)']].forEach(function (x) { s.addColorStop(x[0], x[1]); });
    g.fillStyle = s; for (i = 0; i < n; i++) { g.setTransform(1, 0, 0, 1, i * w, 0); g.fillRect(0, 0, w, 4); }
    function back(c, t) {
      var im = C.paint(t * 1.6), q = C.q, sw = w * 4.4;
      for (var i = 0; i < n; i++) { var cx = (i + .5) * w, x = Math.max(0, Math.min(VW - sw, cx - sw / 2)); c.save(); c.translate(cx, 0); c.scale(-1, 1); c.drawImage(im, x * q, 0, sw * q, im.height, -w / 2 - .3, 0, w + .6, VH); c.restore(); }
      c.drawImage(over, 0, 0, VW, VH);
    }
    return { bg: '#16233b', light: true, drawBack: back };
  }

  NPScene.register('glass', PANE === 'reed' ? reed : rain);
})();
