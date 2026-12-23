/* Pattern backgrounds ("animated wrapping paper") for the Now Playing page.
 *
 * Each pattern paints ONE seamless square tile, once, on an offscreen canvas (code-drawn, no artwork files).
 * The tile is used as a repeating CSS background on a layer that a CSS transform animation slides by exactly
 * one tile, forever. No per-frame JavaScript: the GPU just moves a texture, which keeps it light on the Shield.
 *
 * API (window.NPPatterns):
 *   NPPatterns.list            [[id, label], ...]
 *   NPPatterns.has(id)         true for a pattern background id (pat-*)
 *   NPPatterns.setup(id, opt)  show pattern `id` ('' hides it); opt = {speed:'still'|'slow'|'normal'|'fast', dir:'diag'|'left'|'right'|'up'|'down', lite:bool}
 * The page's Background dimming applies through the --saverb variable the page already sets.
 */
(function () {
  'use strict';
  var U = 1000; // tile drawing units
  var SPEEDS = { still: 0, slow: 9, normal: 20, fast: 42 }; // CSS px per second
  var DIRS = { diag: [-1, 1], left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

  // ---- small helpers ----------------------------------------------------------------------------------------
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  // Draw fn at (x,y) and at its wrapped copies so anything crossing a tile edge continues on the other side.
  function wrap(c, x, y, rot, sc, fn) {
    for (var ox = -U; ox <= U; ox += U) for (var oy = -U; oy <= U; oy += U) {
      c.save(); c.translate(x + ox, y + oy); if (rot) c.rotate(rot); if (sc && sc !== 1) c.scale(sc, sc); fn(c); c.restore();
    }
  }
  function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
  function poly(c, pts, fill) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = fill; c.fill(); }
  function star(c, r, ri, n, fill) {
    c.beginPath();
    for (var i = 0; i < n * 2; i++) { var a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? ri : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = fill; c.fill();
  }
  function line(c, pts, w, col, cap) {
    c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.lineWidth = w; c.strokeStyle = col; c.lineCap = cap || 'round'; c.lineJoin = 'round'; c.stroke();
  }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  // Lay motifs on a half-drop grid (n x n cells, odd columns dropped half a cell), cycling through `order`.
  function halfDrop(c, n, order, R, size, jitter) {
    var cell = U / n, k = 0;
    for (var col = 0; col < n; col++) for (var row = 0; row < n; row++) {
      var fn = order[k % order.length];
      var x = (col + 0.5) * cell + (R() - 0.5) * cell * 0.12, y = (row + 0.5 + (col % 2) * 0.5) * cell + (R() - 0.5) * cell * 0.12;
      wrap(c, x, y, (R() - 0.5) * jitter, size * (0.9 + R() * 0.2), fn); k++;
    }
  }
  function confetti(c, R, count, draw) { for (var i = 0; i < count; i++) { var x = R() * U, y = R() * U, r = R(), rot = R() * Math.PI * 2; wrap(c, x, y, rot, 1, function (cc) { draw(cc, r); }); } }

  // ---- Christmas wrap ---------------------------------------------------------------------------------------
  function xTree(c) {
    c.fillStyle = '#5b3a1e'; c.fillRect(-9, 48, 18, 22);
    poly(c, [0, -70, 34, -22, 18, -22, 48, 16, 28, 16, 62, 56, -62, 56, -28, 16, -48, 16, -18, -22, -34, -22], '#1f8a45');
    poly(c, [0, -70, 34, -22, 18, -22, 48, 16, 28, 16, 62, 56, 0, 56], 'rgba(0,0,0,0.12)');
    line(c, [-26, -8, 22, -20], 4, '#f6e7b0'); line(c, [-40, 34, 42, 18], 4, '#f6e7b0');
    [[-14, 2, '#ffd34d'], [16, 8, '#e8f4ff'], [-30, 44, '#e8f4ff'], [8, 40, '#ffd34d'], [36, 46, '#ff8fa3'], [-4, -34, '#ff8fa3']].forEach(function (o) { circ(c, o[0], o[1], 5.5, o[2]); });
    c.save(); c.translate(0, -74); star(c, 15, 6.5, 5, '#ffd34d'); c.restore();
  }
  function xSanta(c) {
    // hat
    c.beginPath(); c.moveTo(-40, -14); c.quadraticCurveTo(-26, -66, 18, -70); c.quadraticCurveTo(46, -64, 52, -34); c.lineTo(38, -30); c.quadraticCurveTo(30, -48, 18, -46); c.lineTo(40, -14); c.closePath(); c.fillStyle = '#d61f2c'; c.fill();
    circ(c, 46, -32, 11, '#ffffff');
    circ(c, 0, 6, 34, '#f5c9a6');
    // beard + moustache
    c.beginPath(); c.moveTo(-38, 4); c.quadraticCurveTo(-44, 52, 0, 66); c.quadraticCurveTo(44, 52, 38, 4); c.quadraticCurveTo(20, 30, 0, 26); c.quadraticCurveTo(-20, 30, -38, 4); c.fillStyle = '#ffffff'; c.fill();
    c.beginPath(); c.ellipse(-11, 20, 13, 7, -0.25, 0, Math.PI * 2); c.ellipse(11, 20, 13, 7, 0.25, 0, Math.PI * 2); c.fillStyle = '#f2f2f2'; c.fill();
    rrect(c, -44, -20, 88, 18, 9); c.fillStyle = '#ffffff'; c.fill();
    circ(c, -12, 4, 4, '#2b1b14'); circ(c, 12, 4, 4, '#2b1b14');
    circ(c, -21, 13, 6, 'rgba(230,90,90,0.45)'); circ(c, 21, 13, 6, 'rgba(230,90,90,0.45)');
    circ(c, 0, 12, 6, '#e98f7d');
  }
  function xGinger(c) {
    var b = '#c0773a';
    line(c, [-20, 0, -48, -14], 22, b); line(c, [20, 0, 48, -14], 22, b);
    line(c, [-12, 34, -26, 66], 24, b); line(c, [12, 34, 26, 66], 24, b);
    rrect(c, -26, -14, 52, 58, 22); c.fillStyle = b; c.fill();
    circ(c, 0, -40, 26, b);
    var ic = '#ffffff';
    line(c, [-40, -18, -44, -6, -48, -16, -52, -4], 3, ic); line(c, [40, -18, 44, -6, 48, -16, 52, -4], 3, ic);
    line(c, [-30, 58, -24, 62, -32, 66, -26, 70], 3, ic); line(c, [30, 58, 24, 62, 32, 66, 26, 70], 3, ic);
    circ(c, -9, -44, 3.6, '#3a2010'); circ(c, 9, -44, 3.6, '#3a2010');
    c.beginPath(); c.arc(0, -36, 10, 0.25, Math.PI - 0.25); c.lineWidth = 3; c.strokeStyle = ic; c.lineCap = 'round'; c.stroke();
    circ(c, 0, 0, 5, '#d61f2c'); circ(c, 0, 14, 5, '#1f8a45'); circ(c, 0, 28, 5, '#d61f2c');
  }
  function xCane(c) {
    c.beginPath(); c.moveTo(10, 70); c.lineTo(10, -30); c.arc(-12, -30, 22, 0, Math.PI, true);
    c.lineWidth = 17; c.lineCap = 'round'; c.strokeStyle = '#ffffff'; c.stroke();
    c.setLineDash([11, 11]); c.lineDashOffset = 2; c.strokeStyle = '#e11d2e'; c.lineWidth = 17; c.lineCap = 'butt'; c.stroke(); c.setLineDash([]);
    c.beginPath(); c.moveTo(14, 66); c.lineTo(14, -30); c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.12)'; c.stroke();
    // little bow
    poly(c, [10, 18, -14, 6, -14, 30], '#1f8a45'); poly(c, [10, 18, 34, 6, 34, 30], '#1f8a45'); circ(c, 10, 18, 6, '#17703a');
  }
  function xFlake(c) {
    c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.lineCap = 'round';
    for (var i = 0; i < 6; i++) {
      c.save(); c.rotate(i * Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -46);
      c.moveTo(0, -20); c.lineTo(-12, -32); c.moveTo(0, -20); c.lineTo(12, -32);
      c.moveTo(0, -34); c.lineTo(-8, -43); c.moveTo(0, -34); c.lineTo(8, -43); c.stroke(); c.restore();
    }
    circ(c, 0, 0, 7, '#ffffff');
  }
  function xBauble(c) {
    c.fillStyle = '#c9a54b'; c.fillRect(-9, -50, 18, 12);
    c.beginPath(); c.arc(0, -56, 7, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = '#c9a54b'; c.stroke();
    circ(c, 0, 0, 40, '#1f8a45');
    c.save(); c.beginPath(); c.arc(0, 0, 40, 0, Math.PI * 2); c.clip();
    c.fillStyle = '#ffd34d'; c.fillRect(-42, -8, 84, 14);
    for (var i = -36; i <= 36; i += 18) circ(c, i, -1, 3.2, '#d61f2c');
    circ(c, 14, 18, 40, 'rgba(0,0,0,0.14)'); c.restore();
    c.beginPath(); c.ellipse(-14, -18, 8, 13, 0.6, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill();
  }
  function patXmas(c) {
    var R = rng(1225);
    c.fillStyle = '#b5161f'; c.fillRect(0, 0, U, U);
    // faint diagonal pinstripes (period divides U, so it wraps)
    c.strokeStyle = 'rgba(0,0,0,0.10)'; c.lineWidth = 10;
    for (var d = -U; d < 2 * U; d += 50) { c.beginPath(); c.moveTo(d, 0); c.lineTo(d + U, U); c.stroke(); }
    confetti(c, R, 70, function (cc, r) { if (r < 0.55) circ(cc, 0, 0, 3 + r * 4, 'rgba(255,255,255,0.75)'); else star(cc, 9, 4, 5, 'rgba(255,211,77,0.85)'); });
    halfDrop(c, 4, [xTree, xSanta, xGinger, xCane, xFlake, xBauble], R, 1.25, 0.5);
  }

  // ---- Rock and Roll ----------------------------------------------------------------------------------------
  var NEON = ['#ff3d8b', '#ffd23f', '#3fd6ff', '#9dff6a', '#ff8a3d', '#ffffff'];
  function rNote(col) {
    return function (c) {
      c.save(); c.translate(-8, 34); c.rotate(-0.4); c.beginPath(); c.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.restore();
      line(c, [7, 30, 7, -52], 6, col, 'butt');
      c.beginPath(); c.moveTo(7, -52); c.bezierCurveTo(14, -30, 40, -26, 30, 2); c.bezierCurveTo(32, -18, 18, -24, 7, -28); c.closePath(); c.fillStyle = col; c.fill();
    };
  }
  function rBeamed(col) {
    return function (c) {
      [[-26, 30], [26, 20]].forEach(function (p) { c.save(); c.translate(p[0], p[1]); c.rotate(-0.4); c.beginPath(); c.ellipse(0, 0, 15, 11, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.restore(); });
      line(c, [-13, 27, -13, -44], 5.5, col, 'butt'); line(c, [39, 17, 39, -54], 5.5, col, 'butt');
      poly(c, [-15.75, -44, 41.75, -54, 41.75, -40, -15.75, -30], col);
      poly(c, [-15.75, -26, 41.75, -36, 41.75, -24, -15.75, -14], col);
    };
  }
  function rClef(col) {
    return function (c) {
      c.beginPath();
      c.moveTo(6, 74); c.bezierCurveTo(-18, 80, -22, 56, -4, 54);
      c.moveTo(4, 70); c.lineTo(-6, -58); c.bezierCurveTo(-8, -80, 22, -84, 14, -56); c.bezierCurveTo(8, -36, -36, -18, -34, 14);
      c.bezierCurveTo(-32, 44, 22, 46, 24, 16); c.bezierCurveTo(26, -8, -10, -10, -10, 12); c.bezierCurveTo(-10, 24, 4, 28, 8, 22);
      c.lineWidth = 7; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
      circ(c, -8, 58, 8, col);
    };
  }
  function rGuitar(col) {
    return function (c) {
      c.rotate(0.55);
      // neck + headstock
      c.fillStyle = '#e9c48a'; c.fillRect(-5, -86, 10, 70);
      rrect(c, -9, -110, 18, 28, 5); c.fillStyle = '#20151f'; c.fill();
      for (var i = 0; i < 3; i++) { circ(c, -12, -104 + i * 9, 3, '#dddddd'); circ(c, 12, -104 + i * 9, 3, '#dddddd'); }
      for (var f = 0; f < 6; f++) { c.fillStyle = '#b0b0b0'; c.fillRect(-5, -80 + f * 10, 10, 1.6); }
      // double-cut body
      c.beginPath(); c.moveTo(-10, -18); c.bezierCurveTo(-24, -40, -44, -26, -36, -4); c.bezierCurveTo(-56, 20, -44, 64, 0, 64);
      c.bezierCurveTo(44, 64, 56, 20, 36, -4); c.bezierCurveTo(46, -28, 26, -40, 10, -18); c.closePath(); c.fillStyle = col; c.fill();
      c.beginPath(); c.moveTo(-6, -10); c.bezierCurveTo(-30, 10, -30, 50, 6, 54); c.bezierCurveTo(-18, 40, -18, 14, -6, -10); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
      c.fillStyle = '#1a1a1a'; c.fillRect(-12, 4, 24, 8); c.fillRect(-12, 20, 24, 8);
      c.fillStyle = '#d0d0d0'; c.fillRect(-10, 40, 20, 4);
      circ(c, 24, 40, 5, '#1a1a1a'); circ(c, 30, 26, 4, '#1a1a1a');
      line(c, [-2, -100, -2, 42], 0.8, 'rgba(255,255,255,0.7)'); line(c, [2, -100, 2, 42], 0.8, 'rgba(255,255,255,0.7)');
    };
  }
  function rRecord(col) {
    return function (c) {
      circ(c, 0, 0, 56, '#0b0b0d');
      c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 1.4;
      for (var r = 24; r < 54; r += 4) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke(); }
      c.beginPath(); c.arc(0, 0, 46, -2.4, -1.5); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,0.13)'; c.stroke();
      circ(c, 0, 0, 20, col); circ(c, 0, 0, 3.5, '#0b0b0d');
      c.beginPath(); c.arc(0, 0, 13, 0.4, 1.6); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,0.35)'; c.stroke();
    };
  }
  function rBolt(col) { return function (c) { poly(c, [10, -62, -30, 8, -4, 8, -14, 62, 30, -10, 4, -10], col); }; }
  function rStar(col) { return function (c) { star(c, 40, 17, 5, col); star(c, 22, 9, 5, 'rgba(255,255,255,0.25)'); }; }
  function rMic(col) {
    return function (c) {
      c.rotate(-0.5);
      rrect(c, -10, 8, 20, 64, 8); c.fillStyle = '#2a2a33'; c.fill();
      c.fillStyle = col; c.fillRect(-12, 6, 24, 10);
      circ(c, 0, -18, 28, '#c8c8d0');
      c.save(); c.beginPath(); c.arc(0, -18, 28, 0, Math.PI * 2); c.clip(); c.strokeStyle = 'rgba(60,60,70,0.55)'; c.lineWidth = 2;
      for (var g = -46; g < 46; g += 8) { c.beginPath(); c.moveTo(g, -50); c.lineTo(g + 40, 14); c.stroke(); c.beginPath(); c.moveTo(g + 40, -50); c.lineTo(g, 14); c.stroke(); }
      c.restore();
    };
  }
  function rPick(col) { return function (c) { c.beginPath(); c.moveTo(0, 44); c.bezierCurveTo(-30, 10, -40, -36, 0, -38); c.bezierCurveTo(40, -36, 30, 10, 0, 44); c.fillStyle = col; c.fill(); star(c, 12, 5, 5, 'rgba(0,0,0,0.35)'); }; }
  function patRock(c) {
    var R = rng(1977), i;
    var g = c.createLinearGradient(0, 0, 0, U); g.addColorStop(0, '#1a1030'); g.addColorStop(0.5, '#140c22'); g.addColorStop(1, '#1a1030');
    c.fillStyle = g; c.fillRect(0, 0, U, U);
    // faint halftone dots
    for (var y = 0; y < U; y += 25) for (var x = (y / 25) % 2 ? 12.5 : 0; x < U; x += 25) circ(c, x, y, 2.2, 'rgba(255,255,255,0.05)');
    confetti(c, R, 46, function (cc, r) { var col = NEON[Math.floor(r * 5)]; if (r < 0.5) star(cc, 7, 2.2, 4, col); else circ(cc, 0, 0, 3, col); });
    var set = [];
    var kinds = [rNote, rGuitar, rRecord, rBeamed, rBolt, rClef, rStar, rMic, rPick, rRecord, rNote, rGuitar, rBolt, rBeamed, rStar, rClef];
    for (i = 0; i < kinds.length; i++) set.push(kinds[i](NEON[(i * 2 + 1) % 5]));
    halfDrop(c, 4, set, R, 1.4, 0.7);
  }

  // ---- Geometric (Memphis-style shapes) ---------------------------------------------------------------------
  var POP = ['#ff6b9a', '#ffd166', '#4cc9f0', '#80ed99', '#f4f1de', '#b388ff'];
  function gSquiggle(col) { return function (c) { line(c, [-50, 0, -35, -18, -15, 18, 5, -18, 25, 18, 45, -18, 55, 0], 9, col); }; }
  function gTri(col) { return function (c) { poly(c, [0, -38, 40, 30, -40, 30], col); poly(c, [0, -14, 18, 18, -18, 18], 'rgba(0,0,0,0.25)'); }; }
  function gRing(col) { return function (c) { c.beginPath(); c.arc(0, 0, 30, 0, Math.PI * 2); c.lineWidth = 12; c.strokeStyle = col; c.stroke(); }; }
  function gDots(col) { return function (c) { for (var i = -2; i <= 2; i++) for (var j = -2; j <= 2; j++) circ(c, i * 16, j * 16, 4.5, col); }; }
  function gHalf(col) { return function (c) { c.beginPath(); c.arc(0, 10, 38, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill(); for (var r = 10; r < 38; r += 10) { c.beginPath(); c.arc(0, 10, r, Math.PI, 0); c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.22)'; c.stroke(); } }; }
  function gZig(col) { return function (c) { line(c, [-50, 10, -30, -12, -10, 10, 10, -12, 30, 10, 50, -12], 8, col, 'square'); line(c, [-50, 30, -30, 8, -10, 30, 10, 8, 30, 30, 50, 8], 8, col, 'square'); }; }
  function gSquare(col) { return function (c) { c.fillStyle = col; c.fillRect(-26, -26, 52, 52); c.strokeStyle = '#11131f'; c.lineWidth = 4; c.strokeRect(-16, -16, 52, 52); }; }
  function gPlus(col) { return function (c) { c.fillStyle = col; c.fillRect(-30, -9, 60, 18); c.fillRect(-9, -30, 18, 60); }; }
  function patShapes(c) {
    var R = rng(808);
    c.fillStyle = '#1f2547'; c.fillRect(0, 0, U, U);
    confetti(c, R, 90, function (cc, r) { var col = POP[Math.floor(r * 6)]; if (r < 0.5) circ(cc, 0, 0, 4 + r * 6, col); else { cc.fillStyle = col; cc.fillRect(-2, -9, 4, 18); } });
    var kinds = [gSquiggle, gTri, gRing, gDots, gHalf, gZig, gSquare, gPlus], set = [];
    for (var i = 0; i < kinds.length * 2; i++) set.push(kinds[i % kinds.length](POP[(i * 5 + 1) % 6]));
    halfDrop(c, 5, set, R, 1.25, 1.6);
  }

  // ---- Waves (overlapping scallops) -------------------------------------------------------------------------
  function patWaves(c) {
    var Rr = 125, step = Rr / 2, cols = ['#0e2a47', '#1b4f72', '#2a7f9e', '#7fc8d6', '#e8f4f2'];
    c.fillStyle = '#0e2a47'; c.fillRect(0, 0, U, U);
    // rows are periodic in U (16 rows, 4 scallops each); painting top to bottom keeps the overlaps seamless.
    for (var k = -4; k <= 20; k++) {
      var y = k * step, off = (k & 1) ? Rr : 0;
      for (var x = -2 * Rr + off; x <= U + 2 * Rr; x += 2 * Rr) {
        for (var ring = 0; ring < 5; ring++) {
          var r = Rr * (1 - ring * 0.19);
          c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.lineTo(x + r, y + Rr); c.lineTo(x - r, y + Rr); c.closePath();
          c.fillStyle = cols[(ring + ((k >> 1) & 1)) % 2 ? 1 + (ring % 4) : (ring === 0 ? 0 : 2 + (ring % 3))]; c.fill();
          c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.lineWidth = 4; c.strokeStyle = ring === 0 ? '#e8f4f2' : 'rgba(232,244,242,0.45)'; c.stroke();
        }
      }
    }
  }

  // ---- Wrapping Paper (tartan; id pat-plaid) ---------------------------------------------------------------------------------------
  function patPlaid(c) {
    c.fillStyle = '#163d2a'; c.fillRect(0, 0, U, U);
    // sett, repeated twice across the tile: [start, width, colour]
    var sett = [[0, 120, 'rgba(160,20,30,0.62)'], [150, 16, 'rgba(255,214,90,0.7)'], [190, 70, 'rgba(10,20,50,0.55)'], [300, 120, 'rgba(160,20,30,0.62)'], [372, 6, 'rgba(255,255,255,0.6)'], [440, 26, 'rgba(10,20,50,0.55)']];
    for (var rep = 0; rep < 2; rep++) sett.forEach(function (s) {
      var o = rep * 500 + s[0]; c.fillStyle = s[2]; c.fillRect(0, o, U, s[1]); c.fillRect(o, 0, s[1], U);
    });
    // twill texture: fine diagonal hatch (period 10 divides U)
    c.strokeStyle = 'rgba(0,0,0,0.13)'; c.lineWidth = 2.5;
    for (var d = -U; d < 2 * U; d += 10) { c.beginPath(); c.moveTo(d, 0); c.lineTo(d + U, U); c.stroke(); }
  }

  var PATS = {
    'pat-xmas': { label: 'Christmas Wrap', draw: patXmas, size: 0.62 },
    'pat-rock': { label: 'Rock & Roll', draw: patRock, size: 0.62 },
    'pat-shapes': { label: 'New Wave', draw: patShapes, size: 0.62 },
    'pat-waves': { label: 'Waves', draw: patWaves, size: 0.5 },
    'pat-plaid': { label: 'Wrapping Paper', draw: patPlaid, size: 0.7 }
  };

  // ---- the layer ---------------------------------------------------------------------------------------------
  var S = { id: '', key: '', host: null, url: '', W: 0, H: 0 };
  function css() {
    if (document.getElementById('patcss')) return;
    var st = document.createElement('style'); st.id = 'patcss';
    st.textContent = '#patbg{display:none;position:fixed;inset:0;z-index:0;overflow:hidden;background:#000}' +
      'html.show-pat #patbg{display:block}html.show-pat #backdrop{display:none}' +
      '#patbg .ptile{position:absolute;background-repeat:repeat;will-change:transform;backface-visibility:hidden}' +
      // Background dimming: the page sets --saverb = 1 - 0.8 x dimming.
      '#patbg .pdim{position:absolute;inset:0;background:#000;opacity:calc(1 - var(--saverb,0.6))}' +
      'html.show-pat #ambient #spages{background:rgba(10,8,8,0.5);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-radius:2vmin;padding:2vmin}';
    document.head.appendChild(st);
  }
  function host() {
    var h = document.getElementById('patbg');
    if (!h) {
      h = document.createElement('div'); h.id = 'patbg';
      var v = document.getElementById('vignette'); if (v && v.parentNode) v.parentNode.insertBefore(h, v); else document.body.insertBefore(h, document.body.firstChild);
    }
    return h;
  }
  function tileFor(id, T, lite) {
    var dpr = lite ? 1 : Math.min(2, window.devicePixelRatio || 1), px = Math.max(64, Math.round(T * dpr));
    var cv = document.createElement('canvas'); cv.width = px; cv.height = px;
    var c = cv.getContext('2d'); c.scale(px / U, px / U); PATS[id].draw(c);
    return cv;
  }
  function setup(id, opt) {
    opt = opt || {};
    var cl = document.documentElement.classList;
    if (!id || !PATS[id]) { cl.remove('show-pat'); var h0 = document.getElementById('patbg'); if (h0) h0.innerHTML = ''; S.id = ''; S.key = ''; return; }
    css(); cl.add('show-pat');
    var W = window.innerWidth, H = window.innerHeight;
    var T = Math.round(Math.max(200, Math.min(760, Math.min(W, H) * PATS[id].size)));
    var speed = SPEEDS[opt.speed] != null ? opt.speed : 'normal', dir = DIRS[opt.dir] ? opt.dir : 'diag';
    var key = [id, T, speed, dir, !!opt.lite].join('|');
    if (key === S.key && S.host && S.host.firstChild) return;
    S.key = key; S.id = id; var h = host(); S.host = h;
    var cv = tileFor(id, T, !!opt.lite), pps = SPEEDS[speed], d = DIRS[dir];
    var lay = '<div class="ptile" style="left:' + (-T) + 'px;top:' + (-T) + 'px;width:' + (W + 2 * T) + 'px;height:' + (H + 2 * T) + 'px;background-size:' + T + 'px ' + T + 'px"></div><div class="pdim"></div>';
    h.innerHTML = lay;
    var tile = h.firstChild;
    function apply(url) {
      if (S.url && S.url.indexOf('blob:') === 0) { try { URL.revokeObjectURL(S.url); } catch (e) {} }
      S.url = url; tile.style.backgroundImage = 'url(' + url + ')';
    }
    if (cv.toBlob && window.URL && URL.createObjectURL) cv.toBlob(function (b) { if (S.key === key && b) apply(URL.createObjectURL(b)); else if (S.key === key) apply(cv.toDataURL()); });
    else apply(cv.toDataURL());
    var ks = document.getElementById('patkf'); if (!ks) { ks = document.createElement('style'); ks.id = 'patkf'; document.head.appendChild(ks); }
    if (pps > 0) {
      // Slide exactly one tile (both axes for diagonal) so the loop point is invisible.
      var dur = (T * Math.sqrt(d[0] * d[0] + d[1] * d[1])) / pps;
      ks.textContent = '@keyframes npPatScroll{from{transform:translate3d(0,0,0)}to{transform:translate3d(' + (d[0] * T) + 'px,' + (d[1] * T) + 'px,0)}}' +
        '#patbg .ptile{animation:npPatScroll ' + dur.toFixed(2) + 's linear infinite}';
    } else ks.textContent = '';
  }
  var RS = 0;
  window.addEventListener('resize', function () { if (!S.id) return; clearTimeout(RS); RS = setTimeout(function () { var k = S.key.split('|'); if (S.id) setup(S.id, { speed: k[2], dir: k[3], lite: k[4] === 'true' }); }, 300); });

  window.NPPatterns = {
    list: Object.keys(PATS).map(function (k) { return [k, PATS[k].label]; }),
    has: function (id) { return !!PATS[id]; },
    setup: setup,
    // For tests/tools: draw a pattern's tile onto a canvas of the given pixel size.
    tile: function (id, px) { return PATS[id] ? tileFor(id, px, true) : null; }
  };
})();
