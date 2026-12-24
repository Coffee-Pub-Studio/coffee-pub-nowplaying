// Background: Mountains at Last Light. The range from the Mountains clocks seen over a still lake: snow, a forest on its feet and
// a lit hut on the far shore. The range and its reflection are one see-through picture, painted twice by tools/mountains-lake.c
// (dusk, and the last sun on the snow); the light comes and goes slowly, and blazes up on the hour with the alphorn. Sky, clouds,
// mist and the glitter on the water are drawn here. The first Mountains background is public/scenes/mountains.js.
NPScene.register('mountains-lake', function (VW, VH, K) {
  'use strict';
  var R = K.rng(1866), hz = VH * (K.port ? .60 : .615), z = Math.max((VH - hz) / 578, K.port ? 1 : .86, VW / 2380), show = VW / z, i, x, y,
    ix = -Math.max(0, Math.min(2400 - show, K.port ? 1357 - .56 * show : 1225 - show / 2)) * z, iy = hz - 470.4 * z, v = '?v=' + encodeURIComponent(window.NP_BUILD || ''),
    art = function (n) { return '/themes/art/mountains-lake-' + n + '.webp' + v; }, st = '', live = [], cl = new Image(), sheet, shown = -1, surge = 0, bird = 0, nextBird = 0;
  cl.src = art('clouds');
  var pw = K.port ? 470 : 560, ph = pw * 900 / 620, px = { l: -pw * (K.port ? .30 : .10), r: VW - pw * (K.port ? .70 : .90) }, near = { l: new Image(), r: new Image() };   // the near pines
  near.l.src = art('pines-l'); near.r.src = art('pines-r');
  for (i = 0; i < VW * hz / 5200; i++) {
    x = R() * VW; y = Math.pow(R(), 1.5) * hz * .7; var m = Math.pow(R(), 6);
    st += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (.55 + m * 1.3).toFixed(2) + '" fill="#fff4ee" fill-opacity="' + ((.2 + .6 * R()) * (1 - 1.35 * y / hz)).toFixed(2) + '"/>';
    if (m > .4) live.push({ x: x, y: y, r: .95, c: '#ffeede' });
  }
  // glitter: short level strokes, small far off and long close by, on a sheet that slides over itself
  sheet = document.createElement('canvas'); sheet.width = 900; sheet.height = 300;
  (function (g) {
    g.strokeStyle = '#ffd9cc'; g.lineCap = 'round';
    for (y = 3; y < 300; y += 1.5 + y / 50) for (i = 0; i < 9 - y / 50; i++) {
      var w = (4 + y * .16) * (.4 + R()), X = R() * 900; g.globalAlpha = (.12 + .5 * R() * R()) * Math.min(1, y / 40) * (1 - y / 330); g.lineWidth = .5 + y / 260;
      [0, -900, 900].forEach(function (d) { g.beginPath(); g.moveTo(X + d - w, y); g.quadraticCurveTo(X + d, y - .6 - y / 300, X + d + w, y); g.stroke(); });
    }
  })(sheet.getContext('2d'));
  var fog = K.sprite('#c9b3d2', 1, .55), mist = [], lamp = K.sprite('#ffb45e', .8, .3), hx = ix + 1085 * z, hy = hz + 24 * z, W = 2400 * z;
  for (i = 0; i < 9; i++) mist.push({ x: R() * 2600 - 100, y: 6 + R() * 22, w: 330 + 420 * R(), h: 26 + 30 * R(), a: .10 + .13 * R(), s: (R() < .5 ? -1 : 1) * (1.4 + 2.4 * R()) });

  function light(t, dt) {   // how much of the last sun is on the snow, 0 to 1
    var on = document.documentElement.classList.contains('ev-hour') ? 1 : 0, g, e;
    surge += (on - surge) * Math.min(1, dt * (on ? .4 : .15)); g = .62 + .22 * Math.sin(t * .021 + 1.2); g += (1 - g) * surge;
    if (Math.abs(g - shown) < .012) return; e = document.getElementById('mlGlow'); if (e) { shown = g; e.setAttribute('opacity', g.toFixed(3)); }
  }
  var cw = 2400 * Math.max(.8, z * .9), ch = hz * .66, first = 1;
  function back(c, t, dt) {
    var n;
    K.twinkle(c, live, t); c.globalAlpha = 1; light(t, dt);
    if (!cl.complete || !cl.naturalWidth) return;
    if (first) { first = 0; n = document.getElementById('mlCl'); if (n) n.remove(); }   // that one stands in where only one frame is drawn
    var X = -((t * 2.2 + cw * .1) % cw);
    for (n = X; n < VW; n += cw) {
      c.globalAlpha = .82; c.drawImage(cl, n, hz * .06, cw, ch);
      c.globalAlpha = .34; c.save(); c.translate(0, hz + (hz - hz * .06)); c.scale(1, -1); c.drawImage(cl, n, 0, cw, ch); c.restore();
    }
    c.globalAlpha = 1;
  }
  function draw(c, t, dt) {
    var n, X, m, a;
    for (i = 0; i < mist.length; i++) { m = mist[i]; X = ((m.x + t * m.s + 500) % 3400 + 3400) % 3400 - 500; c.globalAlpha = m.a * (.75 + .25 * Math.sin(t * .11 + i)); c.drawImage(fog, ix + (X - m.w / 2) * z, hz + (m.y - m.h / 2) * z, m.w * z, m.h * z); }
    for (n = 0; n < (K.lite ? 1 : 2); n++) {   // two sheets passing each other: the glints come and go where they meet
      var w = VW * (n ? 1.35 : 1.1), o = (t * (n ? -6 : 4.5)) % w; if (o > 0) o -= w; c.globalAlpha = .20 + .07 * Math.sin(t * .5 + n * 2.4);
      for (X = o; X < VW; X += w) c.drawImage(sheet, X, hz + 34 * z, w, VH - hz - 34 * z);
    }
    // the near pines stand in front of all that
    c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out';
    ['l', 'r'].forEach(function (k) { var e = near[k]; if (e.complete && e.naturalWidth) c.drawImage(e, px[k], VH - ph + 4, pw, ph); });
    c.globalCompositeOperation = 'source-over';
    // the hut's lamp, and its light on the water
    a = .8 + .07 * Math.sin(t * 2.3) + .05 * Math.sin(t * 5.9 + 1); c.globalAlpha = .55 * a; c.drawImage(lamp, hx - 46 * z, hy - 50 * z, 92 * z, 92 * z);
    for (i = 0; i < 6; i++) { c.globalAlpha = .34 * a * (1 - i / 7) * (.7 + .3 * Math.sin(t * 1.7 + i * 1.9)); c.fillStyle = '#ffbf72'; c.fillRect(hx - (3 - i * .15) * z + Math.sin(t * 1.1 + i * 2.2) * 1.6 * z, hy + (9 + i * 7) * z, (6 - i * .3) * z, 2.4 * z); }
    // now and then the eagle from the clocks goes over, far off
    if (!nextBird) nextBird = t + 14 + R() * 40;
    if (t > nextBird) {
      bird += dt / 46; if (bird > 1) { bird = 0; nextBird = t + 60 + R() * 120; }
      else { var u = bird, bx = VW * (-.06 + 1.12 * u), by = hz * (.40 - .20 * Math.sin(u * 2.6) + .04 * Math.sin(u * 17)), s = 15, f = Math.sin(t * 5) * Math.max(0, Math.sin(t * .55) - .55) * 9, tl = Math.cos(u * 17) * 2.4;
        c.globalAlpha = .72; c.fillStyle = '#171731'; c.beginPath(); c.moveTo(bx - s, by - 3 - f - tl); c.quadraticCurveTo(bx - s * .45, by - 4.4 - f * .4, bx, by - .8); c.quadraticCurveTo(bx + s * .45, by - 4.4 - f * .4, bx + s, by - 3 - f + tl); c.quadraticCurveTo(bx + s * .5, by - 1 - f * .3, bx + 2, by + 2.2); c.lineTo(bx - 2.4, by + 2.2); c.quadraticCurveTo(bx - s * .5, by - 1 - f * .3, bx - s, by - 3 - f - tl); c.fill(); }
    }
    c.globalAlpha = 1;
  }
  var defs = '<linearGradient id="mlS" x2="0" y2="1"><stop offset="0" stop-color="#121736"/><stop offset=".34" stop-color="#2b2c58"/><stop offset=".60" stop-color="#6a4f80"/><stop offset=".80" stop-color="#c47c8c"/><stop offset="1" stop-color="#f0b092"/></linearGradient>' +
    '<linearGradient id="mlW" x2="0" y2="1"><stop offset="0" stop-color="#a4707f"/><stop offset=".34" stop-color="#66507a"/><stop offset=".66" stop-color="#2c2b54"/><stop offset="1" stop-color="#12142e"/></linearGradient>' +
    '<linearGradient id="mlN" x2="0" y2="1"><stop offset="0" stop-color="#0a0c1c" stop-opacity="0"/><stop offset="1" stop-color="#0a0c1c" stop-opacity=".62"/></linearGradient>';
  function pic(n, id, o) { return '<image' + (id ? ' id="' + id + '"' : '') + (o ? ' opacity="' + o + '"' : '') + ' href="' + art(n) + '" x="' + ix.toFixed(1) + '" y="' + iy.toFixed(1) + '" width="' + W.toFixed(1) + '" height="' + (1049.6 * z).toFixed(1) + '" preserveAspectRatio="none"/>'; }
  function pines(k) { return '<image href="' + art('pines-' + k) + '" x="' + px[k].toFixed(1) + '" y="' + (VH - ph + 4).toFixed(1) + '" width="' + pw + '" height="' + ph.toFixed(1) + '"/>'; }
  function P(a) { return a.map(function (p) { return (hx + p[0] * z).toFixed(1) + ' ' + (hy + p[1] * z).toFixed(1); }).join('L'); }
  var hut = '<path d="M' + P([[-9, 2], [-9, -6], [-1, -12], [7, -7], [7, 2]]) + 'Z" fill="#100e1a"/><path d="M' + P([[-11.5, -4.6], [-1, -13], [9.5, -5.6], [8, -5.2], [-1, -11.4], [-10, -4.2]]) + 'Z" fill="#5d5372"/><path d="M' + P([[-3.4, -1.6], [-3.4, -5.4], [.8, -5.4], [.8, -1.6]]) + 'Z" fill="#ffc777"/>';
  return { bg: '#1a1a38', defs: defs, light: true, drawBack: back, draw: draw,
    svg: '<rect width="' + VW + '" height="' + hz.toFixed(1) + '" fill="url(#mlS)"/><rect y="' + (hz - 1).toFixed(1) + '" width="' + VW + '" height="' + (VH - hz + 2).toFixed(1) + '" fill="url(#mlW)"/>' + st +
      '<image id="mlCl" opacity=".82" href="' + art('clouds') + '" x="' + (-cw * .12).toFixed(1) + '" y="' + (hz * .06).toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + ch.toFixed(1) + '" preserveAspectRatio="none"/>',
    over: pic('dusk') + pic('glow', 'mlGlow', .8) + hut + '<rect y="' + (hz + 30 * z).toFixed(1) + '" width="' + VW + '" height="' + (VH - hz - 30 * z).toFixed(1) + '" fill="url(#mlN)"/>' + pines('l') + pines('r') };
});
