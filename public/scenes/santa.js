// Drawing kit for the North Pole theme (faces/pole.js, frames/pole.js, panels/pole.js): Santa's red velvet, white fur
// trim, black leather, brass sleigh bells, and the sleigh with its reindeer. The fur is painted once on a canvas, hair
// by hair, and kept as a picture, so it costs nothing after that. window.NPSanta.
(function () {
  'use strict';
  var memo = {};
  function f(n) { return String(Math.round(n * 100) / 100); }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function once(key, fn) { return memo[key] || (memo[key] = fn()); }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; }

  // ---- fur ----
  // Paints fur along the points P = [[x, y], ...] (evenly spaced), w = its width. Hairs grow out from the middle in three
  // coats: a blue-grey undercoat, a pale one, and white tips lit from the top left.
  function fur(x, P, w, seed) {
    var R = rng(seed || 7), n = P.length, coats = [['#9aa5be', .98, .34, .16], ['#d6dce8', .96, .32, .05], ['#f0f3f8', .94, .28, -.03], ['#ffffff', .9, .25, -.09]], per = Math.max(9, Math.round(1400 / Math.max(60, n)) + 9);
    x.lineCap = 'round';
    x.strokeStyle = '#ccd3e1'; x.lineWidth = w * .76; x.lineJoin = 'round'; x.beginPath(); P.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke();
    coats.forEach(function (c) {
      x.strokeStyle = c[0]; x.lineWidth = Math.max(.6, w * .024); x.globalAlpha = .7; x.beginPath();
      P.forEach(function (p) {
        for (var k = 0; k < per; k++) {
          var a = R() * 6.283, r = Math.sqrt(R()) * w * .36 * c[1], hx = p[0] + Math.cos(a) * r + c[3] * w * .5, hy = p[1] + Math.sin(a) * r + c[3] * w * .6, b = a + (R() - .5) * 1.7, l = w * c[2] * (.35 + R() * .5);
          x.moveTo(hx, hy); x.quadraticCurveTo(hx + Math.cos(b) * l * .6, hy + Math.sin(b) * l * .6, hx + Math.cos(b + .5) * l, hy + Math.sin(b + .5) * l);
        }
      });
      x.stroke();
    });
    x.globalAlpha = 1;
  }
  // Points every `step` along straight or curved pieces: [[x, y], ...] with 'M' between separate lines.
  function along(pts, step, closed) {
    var out = [], i, m = closed ? pts.length : pts.length - 1;
    for (i = 0; i < m; i++) { var a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step)), j; for (j = 0; j < n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); }
    if (!closed) out.push(pts[pts.length - 1]); else out.push(out[0]);
    return out;
  }
  function circlePts(cx, cy, r, n) { var o = [], i; for (i = 0; i <= n; i++) o.push([cx + r * Math.sin(i / n * 6.28319), cy - r * Math.cos(i / n * 6.28319)]); return o; }
  // A rounded rectangle, clockwise from the top left corner's end.
  function rectPts(l, t, r, b, q, step) {
    var c = [], arc = function (x, y, a0) { for (var i = 0; i <= 8; i++) { var a = (a0 + i * 11.25) * Math.PI / 180; c.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } };
    arc(r - q, t + q, -90); arc(r - q, b - q, 0); arc(l + q, b - q, 90); arc(l + q, t + q, 180);
    return along(c, step, true);
  }
  // A round fur trim as a square picture. r = where its middle runs and w = its width, as shares of the picture.
  function furRing(px, r, w) { return once('ring' + [px, r, w], function () { var c = canvas(px, px); fur(c.getContext('2d'), circlePts(px / 2, px / 2, px * r, Math.round(px * r * .8)), px * w, 11); return c.toDataURL(); }); }
  // The same round a plate of W x H units, k pixels a unit.
  function furPlate(W, H, k, inset, q, w) { return once('plate' + [W, H, k, inset], function () { var c = canvas(W * k, H * k); fur(c.getContext('2d'), rectPts(inset * k, inset * k, (W - inset) * k, (H - inset) * k, q * k, w * k * .14), w * k, 23); return c.toDataURL(); }); }
  // A nine-piece fur border for CSS border-image (slice 60). The straight pieces are long, so stretching them doesn't show.
  function furBorder() {
    return once('border', function () {
      var c = canvas(760, 760);
      fur(c.getContext('2d'), rectPts(30, 30, 730, 730, 26, 4), 34, 5);
      return c.toDataURL();
    });
  }

  // ---- brass sleigh bells, velvet, leather (SVG). p = an id prefix, so two drawings on one page don't share ids. ----
  function defs(p) {
    return '<radialGradient id="' + p + 'B" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#fffbe0"/><stop offset=".22" stop-color="#ffe189"/><stop offset=".55" stop-color="#d99a2b"/><stop offset=".85" stop-color="#8a5410"/><stop offset="1" stop-color="#5b3307"/></radialGradient>' +
      '<linearGradient id="' + p + 'G" x2="1" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".35" stop-color="#e5b044"/><stop offset=".6" stop-color="#a56c17"/><stop offset=".8" stop-color="#f3cf72"/><stop offset="1" stop-color="#8a5410"/></linearGradient>' +
      '<radialGradient id="' + p + 'V" cx=".4" cy=".28" r=".95"><stop offset="0" stop-color="#c51c28"/><stop offset=".5" stop-color="#980c18"/><stop offset="1" stop-color="#520309"/></radialGradient>' +
      '<linearGradient id="' + p + 'L" x2="0" y2="1"><stop offset="0" stop-color="#4b4650"/><stop offset=".16" stop-color="#26232a"/><stop offset=".8" stop-color="#141216"/><stop offset="1" stop-color="#050506"/></linearGradient>' +
      // the velvet's pattern: snowflakes pressed into the nap
      '<pattern id="' + p + 'P" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><g fill="none" stroke-linecap="round" stroke-width=".5"><path id="' + p + 'pf" d="M6.500 3.100V9.900M3.550 4.800L9.450 8.200M9.450 4.800L3.550 8.200M5.700 3.700L6.500 4.500L7.300 3.700M5.700 9.300L6.500 8.500L7.300 9.300" stroke="#4d020a" stroke-opacity=".24"/><path d="M6.500 3.100V9.900M3.550 4.800L9.450 8.200M9.450 4.800L3.550 8.200" transform="translate(-.25 -.25)" stroke="#ff8a86" stroke-opacity=".17" stroke-width=".28"/></g><circle r=".5" fill="#4d020a" fill-opacity=".3"/><circle cx="13" r=".5" fill="#4d020a" fill-opacity=".3"/><circle cy="13" r=".5" fill="#4d020a" fill-opacity=".3"/><circle cx="13" cy="13" r=".5" fill="#4d020a" fill-opacity=".3"/></pattern>';
  }
  // A sleigh bell of radius 1 round 0,0: a loop, a ball in two halves with a raised seam, and the slot it sings through.
  function bell(p) {
    return '<path d="M-.32 -.92C-.36 -1.42 .36 -1.42 .32 -.92" fill="none" stroke="#7a4a0c" stroke-width=".24"/><path d="M-.32 -.92C-.36 -1.42 .36 -1.42 .32 -.92" fill="none" stroke="#ffdf86" stroke-width=".11"/>' +
      '<circle r="1" fill="url(#' + p + 'B)" stroke="#4a2905" stroke-width=".07"/><path d="M-.99 -.06Q0 .24 .99 -.06L.98 .13Q0 .45 -.98 .13Z" fill="#fbd673" stroke="#6d410b" stroke-width=".05"/>' +
      '<path d="M0 .4V.8" stroke="#2c1502" stroke-width=".13" stroke-linecap="round"/><circle cy=".44" r=".13" fill="#2c1502"/><circle cx="-.46" cy=".36" r=".1" fill="#2c1502"/><circle cx=".46" cy=".36" r=".1" fill="#2c1502"/>' +
      '<path d="M-.66 -.3A.74 .74 0 0 1 -.2 -.7" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".15" stroke-linecap="round"/><path d="M.5 .72A.9 .9 0 0 0 .86 .3" fill="none" stroke="#ffcf73" stroke-opacity=".6" stroke-width=".07" stroke-linecap="round"/>';
  }

  // ---- Santa: the same sleigh and reindeer that cross the North Pole background, in gold ----
  var DEER = 'M18 56C18 46 28 42 42 42L66 42C70 42 73 40 75 36L79 26C80 22 84 20 88 22L95 26C97 28 96 31 93 31L88 31L85 41C83 48 80 53 76 55L76 80L72 80L70 60L62 60L60 80L56 80L56 60L36 60L33 80L29 80L29 62L25 80L21 80L23 59C20 58 18 57 18 56ZM84 22L80 12L74 8L76 6L81 10L80 2L83 2L84 11L90 6L91 8L85 14L86 21ZM20 50L14 44L16 42L22 47Z',
    SLEIGH = 'M5 40L70 40C80 40 85 34 85 28L89 28C89 38 81 46 70 46L10 46C6 46 4 44 5 40ZM10 38L14 18L30 18L34 26L62 26C66 26 68 30 66 38ZM30 20C29 10 33 3 40 3C46 3 49 8 46 12L51 15L45 26L32 26ZM13 20C9 12 15 5 21 7C28 5 31 13 27 20Z';
  // One team: the sleigh, three reindeer (the first with a red nose), reins and a trail of sparks. place() moves it.
  function team(cls) {
    var i, s = '<g class="' + cls + '" fill="#ffe9b0" stroke-linejoin="round">';
    for (i = 0; i < 12; i++) s += '<path class="sk" d="M0 -.62L.15 -.15L.62 0L.15 .15L0 .62L-.15 .15L-.62 0L-.15 -.15Z" fill="' + (i % 3 ? '#ffd873' : '#fff') + '"/>';
    s += '<path class="sr" d="" fill="none" stroke="#ffe6a6" stroke-opacity=".8" stroke-width=".16"/><g class="sp"><path transform="scale(.078)translate(-45 -27)" d="' + SLEIGH + '" stroke="#061226" stroke-opacity=".7" stroke-width="5" paint-order="stroke"/><path d="M-1.150 -1.200L.3 -1.250L.15 -.5L-.95 -.5Z" fill="#d3202c"/><path d="M-.95 -1.950C-.5 -2.200 .1 -2 .15 -1.300L-.95 -1.250Z" fill="#d3202c"/></g>';
    for (i = 0; i < 3; i++) s += '<g class="sp"><path transform="scale(.052)translate(-52 -50)" d="' + DEER + '" stroke="#061226" stroke-opacity=".7" stroke-width="7" paint-order="stroke"/>' + (i === 2 ? '<circle cx="2.300" cy="-1.180" r=".85" fill="#ff3b30" fill-opacity=".4"/><circle cx="2.300" cy="-1.180" r=".42" fill="#ff4a3d"/>' : '') + '</g>';
    return s + '</g>';
  }
  // at(u) = [x, y, dx, dy]: where the path is at u and which way it runs. gap = how far apart they fly, in u. k = size.
  function place(g, at, u, gap, k) {
    if (!g) return;
    var P = g.querySelectorAll('.sp'), S = g.querySelectorAll('.sk'), r = '', i, p;
    for (i = 0; i < 4; i++) {
      p = at(u + (i - 3) * gap - (i ? 0 : gap * .28)); var left = p[2] < 0, a = Math.atan2(p[3], p[2]) * 57.2958 + (left ? 180 : 0), h = (i ? -.3 : -.45) * k, q = a / 57.2958;
      P[i].setAttribute('transform', 'translate(' + f(p[0]) + ' ' + f(p[1]) + ')rotate(' + f(a) + ')scale(' + (left ? -k : k) + ' ' + k + ')');
      r += (i ? 'L' : 'M') + f(p[0] - Math.sin(q) * h) + ' ' + f(p[1] + Math.cos(q) * h);
    }
    g.querySelector('.sr').setAttribute('d', r);
    for (i = 0; i < S.length; i++) { p = at(u - gap * (4.1 + i * .48)); var z = k * (1.15 - i * .075) * (.75 + .25 * Math.sin(i * 2.4 + u * 9)), o = Math.sin(i * 5.1) * .8 * k; S[i].setAttribute('transform', 'translate(' + f(p[0] + (p[3] ? -p[3] * o : 0)) + ' ' + f(p[1] + p[2] * o) + ')scale(' + f(Math.max(.12, z)) + ')'); S[i].setAttribute('opacity', f(1 - i / 13)); }
  }
  // A lap round an ellipse, u in turns, clockwise from the top.
  function lap(cx, cy, rx, ry) { return function (u) { var a = u * 6.28319, dx = rx * Math.cos(a), dy = ry * Math.sin(a), l = Math.hypot(dx, dy) || 1; return [cx + rx * Math.sin(a), cy - ry * Math.cos(a), dx / l, dy / l]; }; }

  // ---- Santa's hat, for the corner of a frame: a 60 x 60 unit picture whose frame corner is at 34, 20 ----
  function hat() {
    return once('hat', function () {
      var k = 10, c = canvas(60 * k, 60 * k), x = c.getContext('2d'), g; x.scale(k, k);
      x.shadowColor = 'rgba(20,0,6,.55)'; x.shadowBlur = 1.6 * k; x.shadowOffsetX = -.3 * k; x.shadowOffsetY = .9 * k;
      g = x.createLinearGradient(20, 8, 48, 34); g.addColorStop(0, '#e6303a'); g.addColorStop(.4, '#c01522'); g.addColorStop(.75, '#8d0915'); g.addColorStop(1, '#5e030c');
      x.fillStyle = g; x.beginPath(); x.moveTo(13.5, 19.5); x.bezierCurveTo(16, 8, 26, 3, 34, 5.500); x.bezierCurveTo(44, 8.500, 49, 20, 47.800, 38); x.bezierCurveTo(47, 40.500, 44, 40.500, 43.300, 38); x.bezierCurveTo(43.300, 31, 42, 26, 39.800, 23.800); x.bezierCurveTo(39.500, 30, 38, 36, 34.500, 40.500); x.closePath(); x.fill();
      x.shadowColor = 'transparent'; x.lineCap = 'round';
      // soft folds where the cap bends over and falls
      x.save(); x.clip(); x.filter = 'blur(' + 1.1 * k + 'px)';
      [['rgba(74,0,10,.75)', 2.4, 0], ['rgba(255,140,132,.4)', 1.5, -1.9]].forEach(function (q) {
        x.strokeStyle = q[0]; x.lineWidth = q[1]; x.beginPath();
        x.moveTo(37 + q[2], 34); x.quadraticCurveTo(41 + q[2], 25, 37.500 + q[2], 15); x.moveTo(30 + q[2], 31); x.quadraticCurveTo(33 + q[2], 24, 31.500 + q[2], 18); x.moveTo(46.800 + q[2], 37); x.quadraticCurveTo(47 + q[2], 24, 42 + q[2], 14); x.stroke();
      });
      x.restore();
      x.setTransform(1, 0, 0, 1, 0, 0);
      // The band lies over the corner, sagging a little; then the bobble.
      var B = [], i; for (i = 0; i <= 46; i++) { var u = i / 46, s = Math.sin(u * Math.PI) * 1.8; B.push([(12.500 + u * 23 - s) * k, (18.500 + u * 23 + s) * k]); }
      x.shadowColor = 'rgba(20,0,6,.5)'; x.shadowBlur = .9 * k; x.shadowOffsetY = .5 * k; x.strokeStyle = '#8a93ab'; x.lineWidth = 5 * k; x.lineCap = 'round'; x.beginPath(); x.moveTo(B[0][0], B[0][1]); B.forEach(function (p) { x.lineTo(p[0], p[1]); }); x.stroke();
      x.beginPath(); x.arc(45.600 * k, 41.500 * k, 3.300 * k, 0, 7); x.fillStyle = '#8a93ab'; x.fill(); x.shadowColor = 'transparent';
      fur(x, B, 6.600 * k, 31); fur(x, circlePts(45.600 * k, 41.500 * k, 1.300 * k, 26), 6.200 * k, 47);
      return c.toDataURL();
    });
  }
  window.NPSanta = { f: f, rng: rng, once: once, canvas: canvas, fur: fur, along: along, furRing: furRing, furPlate: furPlate, furBorder: furBorder, defs: defs, bell: bell, team: team, place: place, lap: lap, hat: hat };
})();
