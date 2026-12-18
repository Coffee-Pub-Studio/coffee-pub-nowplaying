// Haunted Night: a purple sky, a moon and twinkling stars.
NPScene.register('spooky-season/night', function (VW, VH, K) {
  var R = K.rng(9), stars = [];
  for (var i = 0; i < (K.lite ? 40 : 80); i++) stars.push({ x: R() * VW, y: R() * VH * 0.6, r: 1 + R() * 2, c: '#fff6d8' });
  return {
    svg: '<rect width="' + VW + '" height="' + VH + '" fill="#1d0f33"/><circle cx="' + (VW * 0.8) + '" cy="160" r="70" fill="#f6efd0"/>',
    draw: function (c, t) { c.globalCompositeOperation = 'lighter'; K.twinkle(c, stars, t); c.globalCompositeOperation = 'source-over'; }
  };
});
