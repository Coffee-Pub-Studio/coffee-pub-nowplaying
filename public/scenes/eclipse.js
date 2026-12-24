// Background: Eclipse. The sky during totality, seen from above the clouds: stars out at midday, sunset all the way round
// the horizon, and slow banks of cloud below. (The eclipse itself is the clock, so there is never a second sun.)
NPScene.register('eclipse', function (VW, VH, K) {
  'use strict';
  var E = window.NPEclipse, R = K.rng(4207), hz = VH * (K.port ? .6 : .56), i, x, y;
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // [crest, body, foot, base below the horizon, height, noise size, drift]; far banks take the sunset, near ones the night
  var B = [['#ffc58c', '#b0697a', '#5a4468', .0, 62, 46, 1.2], ['#f3a07c', '#7d5478', '#40375f', .055, 92, 74, 2.1], ['#cf8a8c', '#524a75', '#2b2d54', .135, 135, 112, 3.6], ['#9a83a6', '#38406a', '#1d244a', .25, 190, 168, 5.6], ['#6f7ba8', '#26315a', '#121a3a', .4, 260, 250, 8.4], ['#48598c', '#18224a', '#0a1028', .62, 340, 370, 12]];
  var BANK = B.map(function (b, n) {
    var q = K.lite ? .3 : .5, per = Math.max(3, Math.round(VW * 1.3 / b[5])), tw = per * b[5], W = Math.round(tw * q), hh = b[4] * 1.5, H = Math.round(hh * q), c = document.createElement('canvas'), g = c.getContext('2d'), im, D, A = rgb(b[0]), M = rgb(b[1]), F = rgb(b[2]); c.width = W; c.height = H; im = g.createImageData(W, H); D = im.data;
    var f = new Float32Array(W * (H + 1));
    for (y = 0; y <= H; y++) for (x = 0; x < W; x++) {   // heaped cloud: folded noise gives round tops with sharp creases
      var u = x / W * per, v = y / q / b[5] * 1.75, s = 0, a = .54, o, sc = 1; for (o = 0; o < 5; o++) { s += a * Math.abs(2 * E.noise(u * sc + (o ? .37 * o * per : 0) , v * sc + n * 17 + o * 5, per * sc) - 1); a *= .5; sc *= 2; }
      f[y * W + x] = y / H * 1.75 - .62 + (E.noise(u * .5, n * 7.7, Math.ceil(per / 2)) - .5) * .55 * (per % 2 ? 0 : 1) + (.36 - s) * 1.15;
    }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var d = f[y * W + x], al = E.step(0, .16, d); if (!al) continue;
      var up = f[Math.max(0, y - 5) * W + x], sd = f[y * W + (x + 4) % W], lit = Math.max(0, Math.min(1, .3 + (d - up) * 2.1 + (d - sd) * .7)), dep = E.step(.1, 1.15, d), C = mix(mix(M, A, lit * (1 - dep * .75)), F, dep * .8), j = (y * W + x) * 4;
      D[j] = C[0]; D[j + 1] = C[1]; D[j + 2] = C[2]; D[j + 3] = 255 * al;
    }
    g.putImageData(im, 0, 0); return { c: c, w: tw, h: hh, y: hz - b[4] * .62 + (VH - hz) * b[3], v: b[6], f: b[2] };
  });
  var st = '', live = [], n = Math.round(VW * hz / 2100);
  for (i = 0; i < n; i++) { x = R() * VW; y = Math.pow(R(), 1.25) * hz * .86; var m = Math.pow(R(), 5), a = (.25 + .75 * R()) * (1 - y / hz * .85), r = .55 + m * 1.6; st += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(2) + '" fill="' + ['#fff', '#dfe9ff', '#ffe9d0'][i % 3] + '" fill-opacity="' + a.toFixed(2) + '"/>'; if (m > .3) live.push({ x: x, y: y, r: 1.4, c: '#dfe9ff' }); }
  // Venus and Jupiter, which do come out beside an eclipse
  [[.13, .47, 13], [.86, .2, 9]].forEach(function (p) { st += '<g transform="translate(' + (VW * p[0]).toFixed(1) + ' ' + (hz * p[1]).toFixed(1) + ')"><circle r="' + p[2] * 1.6 + '" fill="url(#ebS)"/><path d="M0 ' + -p[2] + 'Q0 0 ' + p[2] + ' 0Q0 0 0 ' + p[2] + 'Q0 0 ' + -p[2] + ' 0Q0 0 0 ' + -p[2] + 'Z" fill="#fff" fill-opacity=".55"/><circle r="' + p[2] * .24 + '" fill="#fff"/></g>'; });
  // thin high cloud catching the light just over the horizon
  for (i = 0; i < 15; i++) { var w = VW * (.1 + R() * .26); y = hz * (.72 + R() * .22); st += '<ellipse cx="' + (R() * VW).toFixed(0) + '" cy="' + y.toFixed(0) + '" rx="' + w.toFixed(0) + '" ry="' + (1.6 + R() * 4.5).toFixed(1) + '" fill="url(#ebC)" fill-opacity="' + (.12 + R() * .3).toFixed(2) + '"/>'; }
  var defs = '<linearGradient id="ebA" x2="0" y2="1">' + [[0, '#050817'], [.3, '#0b1533'], [.55, '#1b3157'], [.72, '#3f5478'], [.83, '#8a6f86'], [.91, '#e0906f'], [.965, '#ffc07a'], [1, '#ffe0a6']].map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient>' +
    '<radialGradient id="ebS"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".3" stop-color="#cfe0ff" stop-opacity=".25"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient><radialGradient id="ebC"><stop offset="0" stop-color="#ffd3a6"/><stop offset="1" stop-color="#ffb58c" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="ebH" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a0"/><stop offset=".05" stop-color="#d98a7c"/><stop offset=".16" stop-color="#5a4468"/></linearGradient><radialGradient id="ebV" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#02040c" stop-opacity=".6"/><stop offset="1" stop-color="#02040c" stop-opacity="0"/></radialGradient>';
  var svg = '<rect width="' + VW + '" height="' + hz + '" fill="url(#ebA)"/><rect y="' + (hz - 1) + '" width="' + VW + '" height="' + (VH - hz + 2) + '" fill="url(#ebH)"/><rect width="' + VW + '" height="' + hz + '" fill="url(#ebV)"/>' + st;
  function back(c, t) {
    c.globalCompositeOperation = 'lighter'; K.twinkle(c, live, t); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    BANK.forEach(function (b, i) { var o = -((t * b.v + i * 331) % b.w), y = b.y + Math.sin(t * .05 + i * 1.7) * 2.5 * (i + 1) * .5; c.fillStyle = b.f; c.fillRect(0, y + b.h - 2, VW, VH); for (; o < VW; o += b.w) c.drawImage(b.c, o, y, b.w + 1.5, b.h); });
  }
  return { bg: '#1d244a', svg: svg, defs: defs, drawBack: back, light: true };
});
