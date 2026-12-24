// Background: Skating Pond. A village pond late on a winter afternoon with everyone out on the ice (no holiday decorations):
// skaters go round, pass each other, hold hands and cut figures in the middle, smoke rises from the warming hut and a little
// snow comes down. The view is a picture in ink and watercolour (themes/art/pond-wide.webp and pond-tall.webp, painted by
// tools/pond-art.html); the skaters come from public/scenes/pondkit.js.
NPScene.register('pond', function (VW, VH, K) {
  'use strict';
  var R = K.rng(1871), port = VW < VH, F = window.NPPond, i;
  // Fractions of the picture: the pond's middle and half size, the chimney's top, and which part to keep when the sides are cut off.
  var P = port ? { w: 1350, h: 1800, cx: .5, cy: .725, rx: .53, ry: .205, sx: .775, sy: .281, u: .5, v: .8 } : { w: 2400, h: 1350, cx: .5, cy: .73, rx: .455, ry: .215, sx: .777, sy: .281, u: .5, v: .75 };
  var z = Math.max(VW / P.w, VH / P.h), iw = P.w * z, ih = P.h * z, x0 = (VW - iw) * P.u, y0 = (VH - ih) * P.v;
  var cx = x0 + iw * P.cx, cy = y0 + ih * P.cy, rx = iw * P.rx, ry = ih * P.ry, far = 5.9 * z, near = 13.6 * z;   // size of one of the kit's units at the two shores
  var LEVELS = 7, dpr = Math.min(window.devicePixelRatio || 1, K.lite ? 1 : 1.5), px = near * K.s * dpr, cells = {}, crowd = [], puffs = [], flakes = [], fk = K.sprite('#ffffff', 1, .6), sm = K.sprite('#eceff2', .7, .6);
  function unit(y) { return far + (near - far) * Math.max(0, Math.min(1, (y - cy + ry) / (2 * ry))); }
  // One drawing of a skater, made when it is first needed.
  function cell(who, view, lv) {
    var k = who + view + lv; if (cells[k]) return cells[k];
    var v = document.createElement('canvas'), g; v.width = Math.ceil(px * 12); v.height = Math.ceil(px * 12.6); g = v.getContext('2d'); g.scale(px, px); g.translate(6, 12); F.paint(g, F.PEOPLE[who], view, lv / (LEVELS - 1) / 2); return (cells[k] = v);
  }
  function add(who, o) { o.who = who; o.p = R() * 2; o.r = .42 + R() * .3; o.tail = []; crowd.push(o); return o; }
  // round the pond in lanes; `by` = a friend alongside, holding hands
  [[1, .86, .2], [0, .74, 1.1], [8, .9, 2.1], [3, .62, 2.9], [4, .8, 3.8], [5, .88, 4.7], [7, .56, 5.5], [2, .7, .6], [9, .82, 5.2], [6, .5, 4.2]].slice(0, K.lite ? 7 : 10).forEach(function (q) { add(q[0], { lane: q[1], a: q[2], v: .8 + R() * .45 }); });
  if (!K.lite) { var pa = add(7, { lane: .68, a: 3.3, v: .78 }), ch = add(6, { lane: .68, a: 3.3, v: .78, by: pa }); ch.p = pa.p; var pb = add(1, { lane: .78, a: 1.7, v: .92 }), pc = add(3, { lane: .78, a: 1.7, v: .92, by: pb }); pc.p = pb.p; pc.r = pb.r; ch.r = pa.r; }
  // and in the middle: figures of eight and circles
  add(0, { eight: 1, x: -.16, y: -.08, w: .16, a: 0, v: .75 }); add(9, { eight: 0, x: .22, y: .16, w: .1, a: 2, v: .7 }); if (!K.lite) add(4, { eight: 1, x: .1, y: -.3, w: .13, a: 3, v: .85 });
  for (i = 0; i < 9; i++) puffs.push({ q: i / 9, s: R() });
  for (i = 0; i < (K.lite ? 40 : 100); i++) { var q = Math.pow(R(), 2); flakes.push({ x: R() * VW, y: R() * VH, r: 1 + q * 3.4, v: 16 + q * 40, w: R() * 6.3, a: .8 - q * .3 }); }

  function move(m, dt) {   // steps along the path at a walking-to-running pace for the skater's own size, so far ones cross slower
    var X, Y, dx, dy, u, s;
    if (m.by) { u = m.by.u; s = Math.abs(m.by.dx) > .55 * m.by.sp ? 2.9 : 3.3; m.x1 = m.by.x1 - (m.by.dx < 0 ? -1 : 1) * u * s; m.y1 = m.by.y1 - u * .25; m.dx = m.by.dx; m.dy = m.by.dy; m.sp = m.by.sp; m.u = unit(m.y1); m.p = m.by.p; return; }
    if (m.lane) { X = cx + rx * m.lane * Math.cos(m.a); Y = cy + ry * (m.lane * .92 * Math.sin(m.a) + .01); dx = rx * m.lane * Math.sin(m.a); dy = -ry * m.lane * Math.cos(m.a) * 2.4; }
    else if (m.eight) { X = cx + rx * (m.x + m.w * Math.sin(m.a)); Y = cy + ry * (m.y + m.w * .62 * Math.sin(2 * m.a)); dx = rx * m.w * Math.cos(m.a); dy = ry * m.w * 1.24 * Math.cos(2 * m.a) * 2.4; }
    else { X = cx + rx * (m.x + m.w * Math.cos(m.a)); Y = cy + ry * (m.y + m.w * 1.05 * Math.sin(m.a)); dx = -rx * m.w * Math.sin(m.a); dy = ry * m.w * 1.05 * Math.cos(m.a) * 2.4; }
    m.u = unit(Y); m.x1 = X; m.y1 = Y; m.dx = dx; m.dy = dy; m.sp = Math.hypot(dx, dy) || 1;
    m.a += (m.lane ? -1 : 1) * m.v * 8.4 * m.u / m.sp * dt; m.p += m.r * dt * 2;
  }
  return {
    light: true, bg: '#8ba6b8',
    svg: '<image href="/themes/art/pond-' + (port ? 'tall' : 'wide') + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + '" x="' + x0.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + iw.toFixed(1) + '" height="' + ih.toFixed(1) + '" preserveAspectRatio="none"/>',
    drawBack: function (c, t, dt) {
      dt = Math.min(dt || 0, .2); var k, m, g, u, lv, view, w, h, sx = x0 + iw * P.sx, sy = y0 + ih * P.sy;
      for (k = 0; k < puffs.length; k++) { m = puffs[k]; m.q += dt * .085; if (m.q > 1) m.q -= 1; w = (7 + 44 * m.q) * z * 1.5; c.globalAlpha = .62 * Math.min(1, m.q * 9) * (1 - m.q); c.drawImage(sm, sx + (m.q * m.q * 90 + Math.sin(m.q * 8 + m.s * 6) * 9) * z - w, sy - m.q * 200 * z - w, w * 2, w * 2); }
      for (k = 0; k < crowd.length; k++) move(crowd[k], dt);
      crowd.sort(function (a, b) { return a.y1 - b.y1; });
      // the lines their blades leave
      c.strokeStyle = '#f7fbfb'; c.lineCap = 'round';
      for (k = 0; k < crowd.length; k++) {
        m = crowd[k]; g = m.tail; if (!g.length || Math.hypot(g[g.length - 1][0] - m.x1, g[g.length - 1][1] - m.y1) > m.u * 1.6) { g.push([m.x1, m.y1]); if (g.length > 22) g.shift(); }
        c.lineWidth = m.u * .13; for (i = 0; i < 2; i++) { c.globalAlpha = i ? .38 : .3; c.beginPath(); for (lv = i ? g.length >> 1 : 0; lv < g.length; lv++) lv ? c.lineTo(g[lv][0], g[lv][1]) : c.moveTo(g[lv][0], g[lv][1]); c.lineTo(m.x1, m.y1); c.stroke(); }
      }
      for (k = 0; k < crowd.length; k++) {
        m = crowd[k]; u = m.u; view = Math.abs(m.dx) > .5 * m.sp ? 'side' : m.dy > 0 ? 'front' : 'back';
        lv = m.p % 1; lv = Math.round((1 - Math.abs(2 * lv - 1)) * (LEVELS - 1)); g = cell(m.who, view, lv); w = 12 * u; h = 12.6 * u;
        c.save(); c.translate(m.x1, m.y1); if (view === 'side' ? m.dx < 0 : (m.p % 2) > 1) c.scale(-1, 1);
        c.globalAlpha = .2; c.save(); c.scale(1, -.5); c.drawImage(g, -w / 2, -12 * u, w, h); c.restore();
        c.globalAlpha = 1; c.drawImage(g, -w / 2, -12 * u, w, h); c.restore();
      }
      c.globalAlpha = 1;
    },
    draw: function (c, t, dt) {
      dt = Math.min(dt || 0, .2); var k, p;
      for (k = 0; k < flakes.length; k++) { p = flakes[k]; p.y += p.v * dt; p.x += (Math.sin(t * .6 + p.w) * 9 + 5) * dt; if (p.y > VH + 6) { p.y = -6; p.x = R() * VW; } if (p.x > VW + 6) p.x = -6; c.globalAlpha = p.a; c.drawImage(fk, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
      c.globalAlpha = 1;
    }
  };
});
