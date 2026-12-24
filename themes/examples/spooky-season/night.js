// Haunted Night: a full moon behind drifting mist, stars, and two lines of dark hills. No detail sits anywhere special,
// because clocks, album art and text can cover any part of it.
NPScene.register('spooky-season/night', function (VW, VH, K) {
  var R = K.rng(9), stars = [], mist = [], i;
  for (i = 0; i < (K.lite ? 40 : 90); i++) stars.push({ x: R() * VW, y: R() * VH * 0.55, r: 0.8 + R() * 1.4, c: '#fff6d8' });
  for (i = 0; i < (K.lite ? 5 : 12); i++) mist.push({ x: R() * VW, y: VH * (0.66 + R() * 0.24), r: 180 + R() * 200, v: 5 + R() * 9 });
  function hill(y, h, step, fill) {   // a soft ridge from edge to edge, at any screen shape
    var d = 'M0 ' + VH + 'V' + Math.round(y), x, y2;
    for (x = 0; x < VW; x += step) { y2 = y - R() * h; d += 'Q' + Math.round(x + step / 2) + ' ' + Math.round(y2) + ' ' + Math.round(x + step) + ' ' + Math.round(y); }
    return '<path d="' + d + 'V' + VH + 'Z" fill="' + fill + '"/>';
  }
  return {
    bg: '#120a22',
    defs: '<linearGradient id="ssSky" x2="0" y2="1"><stop offset="0" stop-color="#0d0820"/><stop offset=".6" stop-color="#2c1a48"/><stop offset="1" stop-color="#54305a"/></linearGradient>' +
      '<radialGradient id="ssHalo"><stop offset="0" stop-color="#f6e6c0" stop-opacity=".5"/><stop offset="1" stop-color="#f6e6c0" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="ssMoon" cx=".4" cy=".35"><stop offset="0" stop-color="#fffbe9"/><stop offset="1" stop-color="#d9c79c"/></radialGradient>',
    svg: '<rect width="' + VW + '" height="' + VH + '" fill="url(#ssSky)"/>' +
      '<circle cx="' + VW * 0.78 + '" cy="170" r="260" fill="url(#ssHalo)"/><circle cx="' + VW * 0.78 + '" cy="170" r="62" fill="url(#ssMoon)"/>' +
      hill(VH * 0.8, 120, 320, '#1c1030'),
    drawBack: function (c, t) {   // the mist drifts between the hills and wraps round
      mist.forEach(function (m) { var w = VW + m.r * 2; K.glow(c, (m.x + t * m.v) % w - m.r, m.y, m.r, '#b9a6d8', 0.13); });
    },
    over: hill(VH * 0.92, 90, 230, '#0c0618'),
    draw: function (c, t) { c.globalCompositeOperation = 'lighter'; K.twinkle(c, stars, t); c.globalCompositeOperation = 'source-over'; }
  };
});
