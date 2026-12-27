// Background: Tabletop Quest. A dungeon map on a candlelit table, inked as the day goes on. Twelve rooms, one for each hour:
// the four party tokens walk from this hour's room to the next as the minutes pass, and the map behind them is inked and
// coloured in while the way ahead is still pencil. Noon and midnight start a fresh dungeon. When the
// theme's own clock chimes the hour, a dragon's shadow crosses the table. Everything still is painted once; only the tokens, two candle glows and the shadow ever move.
// Built-in scene; see public/scenes/engine.js for the contract. Dice, lettering and pictures: public/scenes/tabletopkit.js.
(function () {
  'use strict';
  window.NPTable.fonts();
  var ART = window.NPTable.art, ROOMS = window.NPTable.rooms;
  var INK = '#2a1a10', G = 24, TAU = Math.PI * 2, S = null;
  function rng(s) { return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function now() { return window.NPClockNow ? window.NPClockNow() : new Date(); }

  // ---- the plan: twelve rooms round the sheet, and the way between them ----
  function plan(VW, VH, seed) {
    var R = rng(seed), port = VW < VH, nx = port ? 3 : 5, ny = port ? 5 : 3, mx = 92, my = 92, cells = [], i, rooms = [], W = VW - 2 * mx, H = VH - 2 * my;
    for (i = 0; i < nx; i++) cells.push([i, 0]); for (i = 1; i < ny; i++) cells.push([nx - 1, i]); for (i = nx - 2; i >= 0; i--) cells.push([i, ny - 1]); for (i = ny - 2; i > 0; i--) cells.push([0, i]);
    var cw = W / nx, ch = H / ny;
    for (i = 0; i < 12; i++) { // room for hour i+1
      var c = cells[i], h = (i + 1) % 12, w = Math.min(cw * .74, 200 + R() * 34), t = Math.min(ch * .70, 158 + R() * 20);
      rooms[h] = { h: h, x: mx + cw * (c[0] + .5) + (R() - .5) * Math.max(0, cw - w - 40), y: my + ch * (c[1] + .5) + (R() - .5) * Math.max(0, ch - t - 34), w: w, t: t };
    }
    var ways = []; // from room h to the next
    for (i = 1; i < 12; i++) { var a = rooms[i], b = rooms[(i + 1) % 12], hz = Math.abs(b.x - a.x) > Math.abs(b.y - a.y), m = .5, p; if (hz) { m = (a.x + Math.sign(b.x - a.x) * a.w / 2 + b.x - Math.sign(b.x - a.x) * b.w / 2) / 2; p = [[a.x, a.y], [m, a.y], [m, b.y], [b.x, b.y]]; } else { m = (a.y + Math.sign(b.y - a.y) * a.t / 2 + b.y - Math.sign(b.y - a.y) * b.t / 2) / 2; p = [[a.x, a.y], [a.x, m], [b.x, m], [b.x, b.y]]; } ways[i] = p; }
    return { rooms: rooms, ways: ways, VW: VW, VH: VH, seed: seed, mid: { x: VW / 2, y: VH / 2, w: W - 2 * cw, t: H - 2 * ch } };
  }
  function shape(p, r, h) { // outline of a room
    var x = r.x, y = r.y, w = r.w / 2, t = r.t / 2, i, a, q;
    if (h === 3 || h === 9) { q = Math.min(w, t) * 1.04; p.moveTo(x + q, y); p.arc(x, y, q, 0, TAU); }
    else if (h === 5 || h === 11 || h === 0) { for (i = 0; i <= 40; i++) { a = i / 40 * TAU; q = 1 + .09 * Math.sin(a * 3 + h) + .06 * Math.sin(a * 7 + h * 2) + .03 * Math.sin(a * 13); p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * w * 1.04 * q, y + Math.sin(a) * t * 1.02 * q); } p.closePath(); }
    else if (h === 1) { q = 26; p.moveTo(x - w + q, y - t); p.lineTo(x + w - q, y - t); p.lineTo(x + w, y - t + q); p.lineTo(x + w, y + t - q); p.lineTo(x + w - q, y + t); p.lineTo(x - w + q, y + t); p.lineTo(x - w, y + t - q); p.lineTo(x - w, y - t + q); p.closePath(); }
    else if (h === 7) { p.rect(x - w, y - t * .62, 2 * w, t * 1.24); p.rect(x - w * .5, y - t, w, 2 * t); }
    else p.rect(x - w, y - t, 2 * w, 2 * t);
  }

  // ---- furniture, seen from above, in ink and thin colour ----
  function furnish(c, r, h, R) {
    var x = r.x, y = r.y, w = r.w / 2, t = r.t / 2, i, a, k;
    function ink(l) { c.strokeStyle = INK; c.lineWidth = l || 1.8; c.stroke(); } function wash(col, al) { c.save(); c.globalAlpha *= al == null ? .8 : al; c.fillStyle = col; c.fill(); c.restore(); }
    function box(X, Y, W, H, col, an) { c.save(); c.translate(X, Y); c.rotate(an || 0); c.beginPath(); c.rect(-W / 2, -H / 2, W, H); wash(col); ink(); c.restore(); }
    function disc(X, Y, q, col) { c.beginPath(); c.arc(X, Y, q, 0, TAU); wash(col); ink(); }
    function line(x0, y0, x1, y1, l) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); ink(l); }
    function blob(X, Y, rx, ry, col, f) { c.beginPath(); for (var j = 0; j <= 36; j++) { var b = j / 36 * TAU, q = 1 + .1 * Math.sin(b * 3 + f) + .06 * Math.sin(b * 5 + f * 2); c[j ? 'lineTo' : 'moveTo'](X + Math.cos(b) * rx * q, Y + Math.sin(b) * ry * q); } c.closePath(); wash(col); ink(); }
    if (h === 1) { for (i = 0; i < 7; i++) line(x - 26 + i * 2.6, y - t + 8 + i * 8, x + 26 - i * 2.6, y - t + 8 + i * 8, 2); line(x - 28, y - t + 4, x - 10, y - t + 62); line(x + 28, y - t + 4, x + 10, y - t + 62); [-1, 1].forEach(function (s) { box(x + s * w * .62, y - t * .4, 26, 26, '#8d8a80'); disc(x + s * w * .62, y - t * .4, 8, '#e0872e'); box(x + s * w * .62, y + t * .5, 26, 26, '#8d8a80'); disc(x + s * w * .62, y + t * .5, 8, '#e0872e'); }); }
    if (h === 2) { box(x - 8, y + 6, 74, 40, '#a8743c', .06); for (i = 0; i < 4; i++) disc(x - 46 + i * 26, y + (i % 2 ? 42 : -30), 9, '#8a5a2c'); disc(x - 20, y + 4, 6, '#d9b45a'); disc(x + 8, y + 10, 5, '#b33a2a'); for (i = 0; i < 6; i++) line(x + w - 24, y - t + 18 + i * 17, x + w - 6, y - t + 12 + i * 17, 2.6); box(x - w + 20, y - t + 26, 26, 38, '#7c2a22'); }
    if (h === 3) { disc(x, y, 44, '#9a978c'); disc(x, y, 32, '#2c6f7c'); for (i = 0; i < 16; i++) { a = i / 16 * TAU; line(x + Math.cos(a) * 32, y + Math.sin(a) * 32, x + Math.cos(a) * 44, y + Math.sin(a) * 44, 1.3); } c.beginPath(); c.arc(x - 4, y + 2, 16, .4, 2.4); c.arc(x + 4, y - 2, 22, 3.4, 5.2); ink(1.2); for (i = 0; i < 6; i++) disc(x + (R() - .5) * 40, y + (R() - .5) * 40, 2.4, '#ffd35a'); for (i = 0; i < 4; i++) { a = i / 4 * TAU + .785; disc(x + Math.cos(a) * 64, y + Math.sin(a) * 64, 7, '#5d7f3b'); } }
    if (h === 4) { for (k = 0; k < 2; k++) for (i = 0; i < 3; i++) { var X = x - w * .58 + i * w * .58, Y = y - t * .55 + k * t * 1.12; box(X, Y, w * .46, 22, '#8a5a30'); for (a = 0; a < 7; a++) { c.beginPath(); c.rect(X - w * .21 + a * w * .06, Y - 8, w * .05, 16); wash(['#8c2f26', '#2f5a4c', '#c79a3e', '#34457c'][(a + i + k) % 4]); ink(1); } } box(x + 6, y, 56, 26, '#a8743c'); c.beginPath(); c.moveTo(x + 6, y - 8); c.quadraticCurveTo(x + 18, y - 12, x + 28, y - 7); c.lineTo(x + 28, y + 8); c.quadraticCurveTo(x + 18, y + 3, x + 6, y + 8); c.quadraticCurveTo(x - 6, y + 3, x - 16, y + 8); c.lineTo(x - 16, y - 7); c.quadraticCurveTo(x - 6, y - 12, x + 6, y - 8); wash('#f6e8c4', 1); ink(1.3); line(x + 6, y - 8, x + 6, y + 8, 1.2); }
    if (h === 5) { for (i = 0; i < 11; i++) { a = i * 2.4; k = 16 + i * 6; X = x + Math.cos(a) * k * w / 82; Y = y + Math.sin(a) * k * t / 86; var q = 8 + R() * 10; disc(X, Y, q, ['#b0402e', '#c98a34', '#6d5b8c'][i % 3]); for (var m = 0; m < 4; m++) { c.beginPath(); c.arc(X + Math.cos(m * 1.7 + i) * q * .5, Y + Math.sin(m * 1.7 + i) * q * .5, q * .14, 0, TAU); c.fillStyle = '#fff1cd'; c.fill(); } } }
    if (h === 6) { c.beginPath(); for (i = 0; i <= 14; i++) c[i ? 'lineTo' : 'moveTo'](x - 40 + 10 * Math.sin(i * 2.1), y - t + i * 2 * t / 14); for (i = 14; i >= 0; i--) c.lineTo(x + 38 + 10 * Math.sin(i * 1.7 + 1), y - t + i * 2 * t / 14); c.closePath(); c.fillStyle = '#1b120c'; c.save(); c.globalAlpha *= .92; c.fill(); c.restore(); ink(2.2); box(x, y, 104, 28, '#a8743c'); for (i = -5; i < 6; i++) line(x + i * 9.4, y - 14, x + i * 9.4, y + 14, 1.4); line(x - 56, y - 18, x + 56, y - 18, 1.6); line(x - 56, y + 18, x + 56, y + 18, 1.6); }
    if (h === 7) { for (i = 0; i < 4; i++) { X = x + (i - 1.5) * w * .48; c.save(); c.translate(X, y); c.beginPath(); c.moveTo(-13, -28); c.lineTo(13, -28); c.lineTo(17, -14); c.lineTo(11, 30); c.lineTo(-11, 30); c.lineTo(-17, -14); c.closePath(); wash('#a5a196'); ink(); c.beginPath(); c.moveTo(0, -20); c.lineTo(0, 16); c.moveTo(-8, -8); c.lineTo(8, -8); ink(1.6); c.restore(); } disc(x, y - t + 18, 7, '#e0872e'); disc(x, y + t - 18, 7, '#e0872e'); }
    if (h === 8) { box(x - w * .5, y - t * .3, 52, 48, '#8d8a80'); blob(x - w * .5, y - t * .3, 17, 15, '#d8641c', 1); box(x + 16, y + 10, 44, 18, '#5e6166'); c.beginPath(); c.moveTo(x + 38, y + 1); c.lineTo(x + 58, y + 10); c.lineTo(x + 38, y + 19); wash('#5e6166'); ink(); box(x + 14, y + 40, 34, 9, '#a8743c', -.4); box(x + 30, y + 34, 12, 18, '#5e6166', -.4); box(x + w - 24, y - t + 30, 26, 38, '#7a4f2a'); disc(x - w * .5, y + t * .62, 15, '#2c6f7c'); }
    if (h === 9) { k = Math.min(w, t) * .8; disc(x, y, k, '#3a4684'); disc(x, y, k * .86, '#2a3468'); c.beginPath(); for (i = 0; i <= 7; i++) { a = i * 3 / 7 * TAU - TAU / 4; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k * .84, y + Math.sin(a) * k * .84); } c.strokeStyle = '#f2cf78'; c.lineWidth = 2; c.stroke(); for (i = 0; i < 7; i++) { a = i / 7 * TAU - TAU / 4; disc(x + Math.cos(a) * k * .93, y + Math.sin(a) * k * .93, 5, '#ffd35a'); } }
    if (h === 10) { for (i = 0; i < 4; i++) [-1, 1].forEach(function (s) { disc(x + (i - 1.5) * w * .5, y + s * t * .56, 12, '#b9b3a2'); c.beginPath(); c.arc(x + (i - 1.5) * w * .5, y + s * t * .56, 7, 0, TAU); ink(1.2); }); c.beginPath(); c.rect(x - w, y - 13, w * 1.5, 26); wash('#8c2f26', .75); ink(1.3); box(x + w * .72, y, 28, 40, '#c79a3e'); box(x + w * .84, y, 8, 48, '#8a5a30'); }
    if (h === 11) { blob(x, y, w * .8, t * .72, '#1f5663', 2); [[-30, -18], [24, 22], [36, -24]].forEach(function (p) { c.beginPath(); c.arc(x + p[0], y + p[1], 13, .3, 2.6); c.strokeStyle = 'rgba(230,240,225,.6)'; c.lineWidth = 1.5; c.stroke(); }); c.save(); c.translate(x - 4, y + 4); c.rotate(-.35); c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(0, -24, 34, 0); c.quadraticCurveTo(0, 24, -34, 0); wash('#a8743c', 1); ink(); line(-12, -9, -12, 9, 3); line(12, -9, 12, 9, 3); c.restore(); }
    if (h === 0) { blob(x, y + 6, w * .82, t * .72, '#d9a53a', 4); for (i = 0; i < 90; i++) { a = R() * TAU; k = Math.sqrt(R()); c.beginPath(); c.arc(x + Math.cos(a) * k * w * .76, y + 6 + Math.sin(a) * k * t * .66, 3 + R() * 1.6, 0, TAU); c.fillStyle = i % 6 ? '#ffd766' : '#e6e6e0'; c.fill(); ink(.8); }
      // the dragon asleep on it
      c.save(); c.translate(x, y); c.lineCap = 'round'; [[INK, 0], ['#a02318', 3.4]].forEach(function (z) { for (var j = 0; j < 60; j++) { var u = j / 59, b = .3 + u * 5.2, q = 36 - u * 2, th = (u < .5 ? 5 + 26 * u : 18 - 9 * (u - .5)) + 2; c.beginPath(); c.arc(Math.cos(b) * q * 1.12, Math.sin(b) * q * .86, Math.max(.5, th / 1.1 - z[1] / 1.6), 0, TAU); c.fillStyle = z[0]; c.fill(); } }); c.beginPath(); c.ellipse(29, -26, 17, 9, .75, 0, TAU); c.fillStyle = '#a02318'; c.fill(); ink(1.8); c.beginPath(); c.moveTo(18, -36); c.lineTo(2, -44); c.moveTo(24, -39); c.lineTo(14, -52); ink(3); c.beginPath(); c.moveTo(-34, 10); c.quadraticCurveTo(-26, -20, 6, -8); c.quadraticCurveTo(-4, 2, -2, 12); c.quadraticCurveTo(-12, 8, -14, 20); c.quadraticCurveTo(-22, 12, -34, 10); c.fillStyle = '#c23a24'; c.fill(); ink(1.6); c.restore(); }
  }

  // ---- all the ink on its own sheet ----
  function inkSheet(D, dpr) {
    var c0 = cv(D.VW * dpr, D.VH * dpr), c = c0.getContext('2d'), R = rng(D.seed + 9), i, h; c.scale(dpr, dpr); c.lineCap = 'round'; c.lineJoin = 'round';
    var floor = new Path2D(), halls = new Path2D(); D.rooms.forEach(function (r) { shape(floor, r, r.h); }); D.ways.forEach(function (p) { p.forEach(function (q, j) { halls[j ? 'lineTo' : 'moveTo'](q[0], q[1]); }); }); D.floor = floor; D.halls = halls;
    // a lake in the middle of the sheet, fed by a stream
    var M = D.mid, lake = new Path2D(); for (i = 0; i <= 60; i++) { var a = i / 60 * TAU, q = 1 + .12 * Math.sin(a * 3 + D.seed) + .07 * Math.sin(a * 5 + 1) + .03 * Math.sin(a * 11); lake[i ? 'lineTo' : 'moveTo'](M.x + Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .72) * M.w * .36 * q, M.y + Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .72) * M.t * .32 * q); } lake.closePath();
    // hatching round the walls: little fans of strokes, thrown wherever solid rock meets a room
    var mk = cv(D.VW / 4, D.VH / 4), g = mk.getContext('2d', { willReadFrequently: true }); g.scale(.25, .25); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#000'; g.lineWidth = 52; g.stroke(floor); g.fill(floor); g.lineWidth = 48 + 52; g.stroke(halls); g.lineWidth = 34; g.stroke(lake); g.fill(lake);
    var px = g.getImageData(0, 0, mk.width, mk.height).data; c.strokeStyle = INK; c.lineWidth = 1.25; c.globalAlpha = .82;
    for (var y = 6; y < D.VH; y += 11) for (var x = 6; x < D.VW; x += 11) { var X = x + (R() - .5) * 9, Y = y + (R() - .5) * 9, o = ((Y / 4 | 0) * mk.width + (X / 4 | 0)) * 4 + 3; if (!(px[o] > 120)) continue; var an = R() * Math.PI, ca = Math.cos(an), sa = Math.sin(an); c.beginPath(); for (i = -1; i < 2; i++) { var l = 6 + R() * 3; c.moveTo(X - sa * i * 4 - ca * l, Y + ca * i * 4 - sa * l); c.lineTo(X - sa * i * 4 + ca * l, Y + ca * i * 4 + sa * l); } c.stroke(); }
    c.globalAlpha = 1; c.save(); c.globalAlpha = 1; c.fillStyle = '#4f8790'; c.fill(lake); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(lake); c.clip(lake); c.strokeStyle = 'rgba(20,50,58,.55)'; c.lineWidth = 1.4; [.86, .74, .62].forEach(function (k) { c.save(); c.translate(M.x * (1 - k), M.y * (1 - k)); c.scale(k, k); c.stroke(lake); c.restore(); });
      var up = M.t > M.w, z = Math.min(M.w * (up ? .55 : .36), M.t * (up ? .36 : .55)) / 100; c.save(); c.translate(M.x, M.y); c.scale(z, z); c.fillStyle = '#c9a468'; c.strokeStyle = INK; c.lineWidth = 2.2; c.lineJoin = 'round'; // the old mapmaker's joke
      c.beginPath(); c.moveTo(-52, 6); c.bezierCurveTo(-54, -30, -46, -46, -32, -44); c.lineTo(-16, -37); c.lineTo(-17, -32); c.lineTo(-30, -31); c.bezierCurveTo(-42, -28, -40, -10, -36, 6); c.closePath(); c.fill(); c.stroke(); [[-26, 24, 26], [8, 19, 20], [35, 14, 14]].forEach(function (h) { c.beginPath(); c.moveTo(h[0], 6); c.bezierCurveTo(h[0], 6 - h[2] * 1.35, h[0] + h[1], 6 - h[2] * 1.35, h[0] + h[1] + 2, 6); c.lineTo(h[0] + h[1] - 6, 6); c.bezierCurveTo(h[0] + h[1] - 7, 6 - h[2] * .6, h[0] + 8, 6 - h[2] * .6, h[0] + 8, 6); c.closePath(); c.fill(); c.stroke(); }); c.beginPath(); c.moveTo(56, 6); c.quadraticCurveTo(58, -8, 70, -13); c.lineTo(66, -4); c.lineTo(74, 0); c.quadraticCurveTo(64, 0, 62, 6); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(-31, -39, 1.7, 0, TAU); c.fillStyle = INK; c.fill();
      c.lineWidth = 1.4; [[-60, 11, 60], [0, 12, 40], [44, 10, 36]].forEach(function (w) { c.beginPath(); c.moveTo(w[0], w[1]); for (var x = 0; x < w[2]; x += 10) c.quadraticCurveTo(w[0] + x + 5, w[1] - 4, w[0] + x + 10, w[1]); c.stroke(); }); c.font = '17px "NP Fell", Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#f0dcae'; c.fillText('Here be dragons', 6, 34); c.restore(); c.restore();
    // walls, floors, squares
    c.strokeStyle = INK; c.lineWidth = 8; c.stroke(floor); c.lineWidth = 48; c.stroke(halls); c.fillStyle = '#ecd6a4'; c.fill(floor); c.strokeStyle = '#ecd6a4'; c.lineWidth = 40; c.stroke(halls);
    var f2 = cv(c0.width, c0.height), k2 = f2.getContext('2d'); k2.scale(dpr, dpr); k2.fill(floor); k2.lineWidth = 40; k2.stroke(halls); k2.setTransform(1, 0, 0, 1, 0, 0); k2.globalCompositeOperation = 'source-in'; k2.scale(dpr, dpr); k2.strokeStyle = 'rgba(90,58,28,.42)'; k2.lineWidth = 1; k2.beginPath(); for (x = G / 2; x < D.VW; x += G) { k2.moveTo(x, 0); k2.lineTo(x, D.VH); } for (y = G / 2; y < D.VH; y += G) { k2.moveTo(0, y); k2.lineTo(D.VW, y); } k2.stroke(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(f2, 0, 0); c.restore();
    D.rooms.forEach(function (r) { furnish(c, r, r.h, R); });
    // doors half way along, and names on little ribbons
    D.ways.forEach(function (p) { var m = [(p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2], v = Math.abs(p[0][0] - p[1][0]) > 1; c.save(); c.translate(m[0], m[1]); if (Math.hypot(p[1][0] - p[2][0], p[1][1] - p[2][1]) > 50) v = !v; if (!v) c.rotate(Math.PI / 2); c.fillStyle = '#a8743c'; c.strokeStyle = INK; c.lineWidth = 2; c.fillRect(-6, -20, 12, 40); c.strokeRect(-6, -20, 12, 40); c.restore(); });
    D.rooms.forEach(function (r) { var n = ROOMS[r.h], y = r.y + r.t / 2 + 4; c.font = '600 21px "NP Fell", "Palatino Linotype", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; var w = c.measureText(n).width / 2 + 13; c.beginPath(); c.moveTo(r.x - w - 11, y - 13); c.lineTo(r.x + w + 11, y - 13); c.lineTo(r.x + w + 3, y); c.lineTo(r.x + w + 11, y + 13); c.lineTo(r.x - w - 11, y + 13); c.lineTo(r.x - w - 3, y); c.closePath(); c.fillStyle = '#f7e9c6'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.7; c.stroke(); c.fillStyle = INK; c.fillText(n, r.x, y + 1); });
    return c0;
  }

  // ---- the table: planks, the sheet, candlelight ----
  function table(D, dpr) {
    var c0 = cv(D.VW * dpr, D.VH * dpr), c = c0.getContext('2d'), R = rng(41), VW = D.VW, VH = D.VH, i, x, y; c.scale(dpr, dpr);
    for (i = 0, y = 0; y < VH; i++) { var h = 104 + R() * 30, b = 30 + R() * 12; c.fillStyle = 'rgb(' + [b + 22, b, b * .56 | 0] + ')'; c.fillRect(0, y, VW, h); for (var k = 0; k < 46; k++) { var yy = y + R() * h, a = 2 + R() * 5, f = .002 + R() * .004, ph = R() * 6; c.beginPath(); for (x = 0; x <= VW + 40; x += 40) c[x ? 'lineTo' : 'moveTo'](x, Math.min(y + h - 2, Math.max(y + 1, yy + a * Math.sin(x * f + ph)))); c.strokeStyle = R() < .5 ? 'rgba(12,6,2,.34)' : 'rgba(180,120,66,.12)'; c.lineWidth = .6 + R() * 1.8; c.stroke(); } c.fillStyle = 'rgba(4,2,0,.75)'; c.fillRect(0, y + h - 3, VW, 3); c.fillStyle = 'rgba(230,170,100,.10)'; c.fillRect(0, y, VW, 1.6); y += h; }
    // the sheet, torn and scorched at the edge
    var m = 34, P = [], seg = 9; function edge(x0, y0, x1, y1) { var n = Math.round(Math.hypot(x1 - x0, y1 - y0) / seg), nx = (y1 - y0) / (n * seg), ny = -(x1 - x0) / (n * seg), d = 0; for (var j = 0; j < n; j++) { d += (R() - .5) * 3 - d * .12; var bite = Math.pow(Math.max(0, Math.sin(j * .11 + x0 + y1)), 9) * -10; P.push([x0 + (x1 - x0) * j / n + nx * (d + bite), y0 + (y1 - y0) * j / n + ny * (d + bite)]); } }
    edge(m, m, VW - m, m); edge(VW - m, m, VW - m, VH - m); edge(VW - m, VH - m, m, VH - m); edge(m, VH - m, m, m); var S0 = new Path2D(); P.forEach(function (p, j) { S0[j ? 'lineTo' : 'moveTo'](p[0], p[1]); }); S0.closePath();
    c.save(); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 30 * dpr; c.shadowOffsetY = 9 * dpr; c.fillStyle = '#d2b27a'; c.fill(S0); c.restore(); c.save(); c.clip(S0);
    // stains, fibres, folds
    var q = cv(256, 256), z = q.getContext('2d'), im = z.createImageData(256, 256); for (i = 0; i < 65536; i++) { var v = R() * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } z.putImageData(im, 0, 0); c.globalAlpha = .10; c.globalCompositeOperation = 'overlay'; [[1, 1], [3.5, 2.5], [9, 8], [26, 20]].forEach(function (s) { c.save(); c.scale(s[0], s[1]); c.fillStyle = c.createPattern(q, 'repeat'); c.imageSmoothingEnabled = true; c.fillRect(0, 0, VW, VH); c.restore(); }); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    for (i = 0; i < 34; i++) { x = R() * VW; y = R() * VH; var r = 60 + R() * 210, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, R() < .6 ? 'rgba(126,78,30,.13)' : 'rgba(255,238,196,.16)'); g.addColorStop(1, 'rgba(126,78,30,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    c.beginPath(); c.arc(VW * .60, VH * .34, 52, 0, TAU); c.strokeStyle = 'rgba(96,50,14,.22)'; c.lineWidth = 7; c.stroke(); c.lineWidth = 2; c.stroke();
    [VW / 3, VW * 2 / 3].forEach(function (X) { fold(X, 0, 12, VH, 1); }); fold(0, VH / 2, VW, 12, 0); function fold(X, Y, w, h, up) { var g = up ? c.createLinearGradient(X - 6, 0, X + 6, 0) : c.createLinearGradient(0, Y - 6, 0, Y + 6); g.addColorStop(0, 'rgba(70,40,12,0)'); g.addColorStop(.48, 'rgba(70,40,12,.22)'); g.addColorStop(.52, 'rgba(255,240,205,.34)'); g.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = g; c.fillRect(up ? X - 6 : 0, up ? 0 : Y - 6, w, h); }
    c.lineJoin = 'round'; [[60, .05], [34, .08], [16, .16], [6, .4]].forEach(function (e) { c.strokeStyle = 'rgba(60,26,6,' + e[1] + ')'; c.lineWidth = e[0]; c.stroke(S0); }); c.restore(); D.sheet = S0; return c0;
  }
  function props(c, D, IMG) { // what lies on the table: always at the edges, never where it matters
    var VW = D.VW, VH = D.VH;
    function put(im, x, y, w, an) { var h = w * im.naturalHeight / im.naturalWidth; c.save(); c.translate(x, y); c.rotate(an || 0); c.shadowColor = 'rgba(8,3,0,.75)'; c.shadowBlur = 16 * D.dpr; c.shadowOffsetX = 7 * D.dpr; c.shadowOffsetY = 9 * D.dpr; c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); }
    function die(k, n, x, y, r, look, sp) { c.save(); var g = c.createRadialGradient(x + r * .3, y + r * .42, r * .4, x + r * .3, y + r * .42, r * 1.35); g.addColorStop(0, 'rgba(10,4,0,.8)'); g.addColorStop(1, 'rgba(10,4,0,0)'); c.fillStyle = g; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); NPDice.draw(c, k, x, y, r, NPDice.mul(NPDice.axis([1, .6, 0], .2), NPDice.rest(k, n, sp)), look); c.restore(); }
    put(IMG.coins, 66, VH - 34, 236, -.2); put(IMG.candle, VW - 62, 58, 168); put(IMG.candle, 42, 62, 120, 2);
    die(20, 20, VW - 50, VH - 96, 40, 'ruby', .2); die(8, 7, VW - 128, VH - 38, 28, 'jade', -.5); die(6, 5, 214, VH - 26, 24, 'bone', .5); die(12, 11, VW - 188, 24, 27, 'night', -.3); die(4, 3, VW - 26, VH - 196, 26, 'gold', .3);
  }
  function light(c, D) { // the pool of candlelight and the dark round it
    var VW = D.VW, VH = D.VH, g; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(222,200,178)'; c.fillRect(0, 0, VW, VH); [[VW / 2, VH / 2, Math.hypot(VW, VH) * .56]].forEach(function (p) { g = c.createRadialGradient(p[0], p[1], p[2] * .3, p[0], p[1], p[2]); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgb(112,74,58)'); c.fillStyle = g; c.fillRect(0, 0, VW, VH); }); c.globalCompositeOperation = 'screen'; [[VW - 62, 58, 520, .30], [42, 62, 380, .22]].forEach(function (p) { g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], p[2]); g.addColorStop(0, 'rgba(255,170,80,' + p[3] + ')'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(0, 0, VW, VH); }); c.restore();
  }

  function along(p, u) { var L = [], T = 0, i; for (i = 1; i < p.length; i++) { L[i] = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); T += L[i]; } u = Math.max(0, Math.min(1, u)) * T; for (i = 1; i < p.length; i++) { if (u <= L[i] || i === p.length - 1) { var k = L[i] ? u / L[i] : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; } u -= L[i]; } }
  function span(p) { var T = 0; for (var i = 1; i < p.length; i++) T += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return T; }
  function trail(p, u) { var o = []; for (var i = 0; i <= 24; i++) o.push(along(p, u * i / 24)); return o; }

  // One finished picture: the table, the pencil plan, and the ink as far as the party has got.
  function compose(D, h, u) {
    var c0 = cv(D.VW * D.dpr, D.VH * D.dpr), c = c0.getContext('2d'), m = cv(c0.width / 4, c0.height / 4), g = m.getContext('2d'), i, k = D.dpr / 4; c.drawImage(D.table, 0, 0); c.globalAlpha = .2; c.drawImage(D.ink, 0, 0); c.globalAlpha = 1;
    g.scale(k, k); g.filter = 'blur(' + 9 * k + 'px)'; g.lineJoin = g.lineCap = 'round'; g.lineWidth = 118; var n = h || 12; for (i = 1; i <= n; i++) { var r = D.rooms[i % 12], q = new Path2D(); shape(q, r, r.h); g.fill(q); g.lineWidth = 84; g.stroke(q); if (D.ways[i] && (i < n || u > 0)) { g.lineWidth = 104; g.beginPath(); (i < n ? D.ways[i] : trail(D.ways[i], u)).forEach(function (p, j) { g[j ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); } }
    g.filter = 'none'; g.beginPath(); g.ellipse(D.mid.x, D.mid.y, D.mid.w * .5, D.mid.t * .48, 0, 0, TAU); g.globalAlpha = Math.min(1, n / 6); g.fill();
    var s = cv(c0.width, c0.height), z = s.getContext('2d'); z.drawImage(m, 0, 0, s.width, s.height); z.globalCompositeOperation = 'source-in'; z.drawImage(D.ink, 0, 0); c.drawImage(s, 0, 0);
    c.save(); c.scale(D.dpr, D.dpr); light(c, D); props(c, D, S.img); c.restore(); return c0;
  }

  // ---- the dragon's shadow ----
  function shadow() {
    var s = S; if (!s || s.still || s.fly) return; var W = s.W, H = s.H, z = Math.min(W, H), c0 = cv(300, 216), c = c0.getContext('2d'); c0.className = 'dqsh'; c0.style.cssText = 'width:' + z * 1.1 + 'px;height:' + z * .79 + 'px'; s.box.appendChild(c0); s.fly = c0; var t0 = performance.now(), K = c0.width / 100;
    function wing(f, sd) { var r = 33 * f; function p(x, k) { return [x, 36 + sd * k * r]; } var a = p(60, .06), w = p(65, .52), t = p(44, 1.04), e = [p(33, .80), p(27, .55), p(26, .30), p(30, .05)], b = p(51, .9);
      c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(66, p(0, .25)[1], w[0], w[1]); c.lineTo(68, p(0, .55)[1]); c.quadraticCurveTo(61, p(0, .92)[1], t[0], t[1]); [[43, .80], [39, .58], [38, .32], [38, .12]].forEach(function (q, i) { var m = p(q[0], q[1] + .04); c.quadraticCurveTo(m[0], m[1], e[i][0], e[i][1]); }); c.lineTo(44, 36); c.closePath(); c.fill(); }
    (function step(n) { var t = (n - t0) / 1000, u = t / 4.6; if (u >= 1 || S !== s) { c0.remove(); if (S === s) s.fly = null; return; } requestAnimationFrame(step); if (c0._t && n - c0._t < 30) return; c0._t = n;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c0.width, c0.height); c.scale(K, K); c.fillStyle = '#0d0402'; var f = .72 + .28 * Math.sin(t * 4.2), w = Math.sin(t * 4.2 - 1) * 1.6; wing(f, -1); wing(f, 1); c.beginPath(); c.ellipse(49, 36, 18, 4.2, 0, 0, TAU); c.fill(); c.lineCap = 'round'; for (var i = 0; i < 40; i++) { var k = i / 39; c.beginPath(); c.arc(62 + k * 24, 36 + Math.sin(k * 3 + t * 2) * 1.6 * k, 3.6 - k * 1.5, 0, TAU); c.fill(); c.beginPath(); c.arc(34 - k * 31, 36 + Math.sin(k * 5 - t * 3) * 4 * k + w * k, 3.6 * (1 - k) + .4, 0, TAU); c.fill(); }
      c.beginPath(); c.moveTo(85, 33.4); c.lineTo(97, 35.2); c.lineTo(97, 37); c.lineTo(85, 39); c.lineTo(78, 42); c.lineTo(83, 37); c.lineTo(83, 35); c.lineTo(78, 30.4); c.closePath(); c.fill(); var e = u; c0.style.transform = 'translate(' + (-z * 1.2 + (W + z * 1.3) * e) + 'px,' + (H * .86 - (H * .92) * e - z * .1) + 'px) rotate(' + (-Math.atan2(H * .92, W + z * 1.3) * 57.3) + 'deg)'; c0.style.opacity = .55; })(t0);
  }

  function party(s, instant) { // where the four stand
    var d = now(), h = (d.getHours() + s.jump) % 12, u = s.jump ? 0 : d.getMinutes() / 60 + d.getSeconds() / 3600, D = s.D; if (s.at != null) { h = s.at; u = s.u; } var w = D.ways[h], r = D.rooms[h];
    s.tok.forEach(function (e, i) { var o = [[-26, -24], [26, -20], [-22, 26], [27, 27]][i], p, k; if (!w) { p = [r.x + o[0] * 2, r.y + o[1] * 2]; } else { k = Math.max(0, u - i * 36 / span(w)); p = along(w, k); var f = Math.min(1, Math.max(0, .16 - k) / .12) + Math.min(1, Math.max(0, k - .84) / .12); p = [p[0] + o[0] * 1.3 * f, p[1] + o[1] * 1.3 * f]; } e.style.transition = instant ? 'none' : 'transform 1.6s ease-in-out'; e.style.transform = 'translate(' + (p[0] * s.k - s.tz / 2) + 'px,' + (p[1] * s.k - s.tz / 2) + 'px)'; if (!i) s.lamp.style.cssText += ';transition:' + e.style.transition + ';transform:translate(' + p[0] * s.k + 'px,' + p[1] * s.k + 'px)'; });
    return { h: h, u: u };
  }
  function paint(s, fade) { var p = party(s, !fade), key = p.h + ':' + Math.floor(p.u * 12) + ':' + s.D.seed; if (key === s.key) return; s.key = key; var c = compose(s.D, p.h, Math.floor(p.u * 12) / 12 + (p.u ? .06 : 0)), old = s.pic; c.className = 'dqpic'; s.pics.appendChild(c); s.pic = c; if (old) { if (fade) { c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1800, easing: 'ease-in-out' }).onfinish = function () { old.remove(); }; } else old.remove(); } }
  function seedOf(d) { return d.getFullYear() * 800 + d.getMonth() * 62 + d.getDate() * 2 + (d.getHours() > 11 ? 1 : 0); }
  function build(s) { var E = s.E, D = plan(s.W / s.k, s.H / s.k, s.seed); D.dpr = s.k * s.dpr; D.ink = inkSheet(D, D.dpr); D.table = table(D, D.dpr); s.D = D; }

  NPScene.register('tabletop', {
    light: true,   // paper: less shade over it than a night scene gets
    mount: function (host, E) {
      var s = S = { E: E, box: host, W: E.W, H: E.H, k: E.s, dpr: Math.min(window.devicePixelRatio || 1, E.lite ? 1 : 1.5), still: E.still, lite: E.lite, jump: 0, img: {}, seed: seedOf(now()), at: null, u: 0 };
      host.innerHTML = '<style>.own .dqpic,.own .dqpics{position:absolute;inset:0;width:100%;height:100%}.own .dqt,.own .dqlamp,.own .dqsh{position:absolute;left:0;top:0;will-change:transform}.own .dqt{filter:drop-shadow(0 3px 3px rgba(20,6,0,.7))}.own .dqlamp i{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,196,96,.55),rgba(255,150,50,.2) 45%,rgba(255,130,30,0) 70%)}.own .dqfl{position:absolute;border-radius:50%;background:radial-gradient(circle,#fffbe0 0,#ffe08a 5%,rgba(255,160,50,.75) 9%,rgba(255,130,40,.26) 26%,rgba(255,110,30,0) 70%)}' +
        (E.still ? '' : '@keyframes dqf{0%,100%{opacity:.86}17%{opacity:1}33%{opacity:.8}48%{opacity:.95}61%{opacity:.76}80%{opacity:.98}}.own .dqfl,.own .dqlamp i{animation:dqf 3.1s steps(' + (E.lite ? 3 : 5) + ',end) infinite}.own .dqfl+.dqfl{animation-duration:3.9s}') + '</style><div class="dqpics"></div><div class="dqlamp"><i></i></div>';
      s.pics = host.querySelector('.dqpics'); s.lamp = host.querySelector('.dqlamp'); var z = 250 * s.k, i = s.lamp.firstChild; i.style.cssText = 'left:' + -z / 2 + 'px;top:' + -z / 2 + 'px;width:' + z + 'px;height:' + z + 'px'; s.tz = 40 * s.k;
      s.tok = [4, 3, 2, 1].map(function (n) { var e = new Image(); e.src = ART('t' + n); e.alt = ''; e.className = 'dqt'; e.width = e.height = s.tz; host.appendChild(e); return e; }).reverse();
      [[E.VW - 57, 55, 300], [45, 60, 220]].forEach(function (p) { var e = document.createElement('div'), r = p[2] * s.k; e.className = 'dqfl'; e.style.cssText = 'left:' + (p[0] * s.k - r / 2) + 'px;top:' + (p[1] * s.k - r / 2) + 'px;width:' + r + 'px;height:' + r + 'px'; host.appendChild(e); });
      var wait = ['coins', 'candle'].map(function (n) { return new Promise(function (ok) { var im = s.img[n] = new Image(); im.onload = im.onerror = ok; im.src = ART(n); }); }); if (document.fonts) wait.push(document.fonts.load('600 21px "NP Fell"'), document.fonts.load('700 21px "NP Metamorphous"'));
      Promise.all(wait).then(function () { if (S !== s) return; build(s); paint(s, false); s.timer = setInterval(function () { var q = seedOf(now()); if (s.at == null && q !== s.seed && !s.jump) { s.seed = q; build(s); } paint(s, true); }, 20000); });
    },
    unmount: function () { if (S) { clearInterval(S.timer); S = null; } }, update: function () {}
  });
  window.NPTabletop = { rooms: ROOMS, shadow: shadow, room: function () { return S && S.at != null ? S.at : now().getHours() % 12; },
    go: function (h, u) { if (!S || !S.D) return; S.at = h == null ? null : (h + 12) % 12; S.u = u || 0; paint(S, true); }, fresh: function () { if (!S) return; S.seed += 977; S.key = ''; build(S); paint(S, true); } };
})();
