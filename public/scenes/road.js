// Background: Desert Highway. A two-lane road at dusk, painted like the side of an airbrushed van: red rocks, a low sun with
// rings round it, first stars. Now and then a van drives by, one way or the other, or a star falls; on a chime a van comes over
// the horizon with its headlamps on, and the sun sends out rings of light in time with the guitars.
// The road is one picture; what moves are a few small layers, so a display never has to draw it all again.
// Built-in scene; see public/scenes/engine.js for the contract. Pictures: tools/rock-art.
(function () {
  'use strict';
  var ART = window.NPRock.art, S = null, HZ = .6, EYE = 2.2;
  // f = the camera's focal length in picture widths; sun = [x, y, radius] (x, y 0..1, radius in picture heights).
  var WIDE = { pic: 'road-dusk', w: 2048, h: 1152, f: .8321, sun: [.545, .475, .135], stars: .19 }, TALL = { pic: 'road-dusk-tall', w: 1152, h: 2048, f: 1.5388, sun: [.545, .475, .135], stars: .3 };
  function el(host, css, tag) { var d = document.createElement(tag || 'div'); d.style.cssText = 'position:absolute;' + css; host.appendChild(d); return d; }
  function mount(host, o) {
    var D = o.VW < o.VH ? TALL : WIDE, k = Math.max(o.W / D.w, o.H / D.h), W = D.w * k, H = D.h * k, F = D.f * W, me, i;
    host.style.cssText = 'position:absolute;inset:0;background:#3a1c4a;overflow:hidden';
    var room = el(host, 'left:' + (o.W - W) / 2 + 'px;top:' + (o.H - H) / 2 + 'px;width:' + W + 'px;height:' + H + 'px'), im = el(room, 'inset:0;width:100%;height:100%', 'img'); im.alt = ''; im.src = ART(D.pic);
    if (o.still) { S = null; return; }
    me = S = { raf: 0, last: 0, n: 0, t: 0, van: null, next: 6, way: 0, star: 14, on: false };
    var sx = D.sun[0] * W, sy = D.sun[1] * H, sr = D.sun[2] * H;
    // Behind the rocks: the picture's own outline of the sky keeps the rings of light off the land.
    var sky = el(room, 'inset:0;overflow:hidden;display:none;-webkit-mask:url(' + ART(D.pic + '-sky') + ') 0 0/100% 100%;mask:url(' + ART(D.pic + '-sky') + ') 0 0/100% 100%'), rings = [];
    for (i = 0; i < 3; i++) rings.push(el(sky, 'left:' + (sx - sr) + 'px;top:' + (sy - sr) + 'px;width:' + 2 * sr + 'px;height:' + 2 * sr + 'px;border-radius:50%;box-sizing:border-box;border:' + sr * .05 + 'px solid #ffc88a;opacity:0'));
    var glow = el(room, 'left:' + (sx - sr * 3) + 'px;top:' + (sy - sr * 3) + 'px;width:' + sr * 6 + 'px;height:' + sr * 6 + 'px;background:radial-gradient(closest-side,rgba(255,190,110,.75),rgba(255,130,80,.25) 45%,rgba(255,110,80,0));opacity:0');
    var stars = []; for (i = 0; i < (o.lite ? 8 : 18); i++) { var r = W * (.0016 + .0016 * Math.random()) * (D === TALL ? 1.6 : 1); stars.push({ p: Math.random() * 6.3, s: .8 + Math.random(), e: el(room, 'left:' + Math.random() * W + 'px;top:' + Math.random() * D.stars * H + 'px;width:' + 2 * r + 'px;height:' + 2 * r + 'px;background:radial-gradient(closest-side,#fff,rgba(255,240,230,.4) 40%,rgba(255,240,230,0))') }); }
    var fall = el(room, 'left:0;top:0;width:' + W * .1 + 'px;height:' + Math.max(1.5, W * .0014) + 'px;background:linear-gradient(90deg,#fff,rgba(255,255,255,0));transform-origin:0 50%;opacity:0');
    // The van, from the front and from behind, 2.82 m of road wide, with a lamp's glare at each side.
    var size = 2.82 * F / 5, van = el(room, 'left:0;top:0;width:' + size + 'px;height:' + size + 'px;transform-origin:0 0;display:none'), pics = ['road-van', 'road-van-back'].map(function (n) { var p = el(van, 'inset:0;width:100%;height:100%', 'img'); p.alt = ''; p.src = ART(n); return p; });
    var shade = el(van, 'left:6%;right:6%;top:90%;height:9%;border-radius:50%;background:radial-gradient(closest-side,rgba(20,6,24,.75),rgba(20,6,24,0))'); van.insertBefore(shade, van.firstChild);
    var glare = [0, 1].map(function () { return el(room, 'left:0;top:0;width:100px;height:100px;transform-origin:0 0;display:none'); });
    function go(front) { me.van = { front: front, t: 0 }; pics[0].style.display = front ? '' : 'none'; pics[1].style.display = front ? 'none' : ''; van.style.display = ''; glare.forEach(function (g) { g.style.display = ''; g.style.background = front ? 'radial-gradient(closest-side,rgba(255,250,225,.95),rgba(255,226,150,.5) 22%,rgba(255,190,110,.14) 55%,rgba(255,170,90,0))' : 'radial-gradient(closest-side,rgba(255,110,70,.9),rgba(255,50,30,.35) 35%,rgba(255,40,20,0))'; }); }
    function drive(dt) {
      var v = me.van, z, X, s, y, x; v.t += dt; z = v.front ? 185 - v.t * 15 : 5.5 + 1.2 * v.t + .85 * v.t * v.t; if (v.front ? z < 3.4 : z > 230) { me.van = null; van.style.display = 'none'; glare.forEach(function (g) { g.style.display = 'none'; }); return; }
      X = v.front ? -1.85 : 1.85; x = .5 * W + F * X / z; y = HZ * H + F * EYE / z; s = 2.82 * F / z; van.style.transform = 'translate(' + (x - s / 2).toFixed(2) + 'px,' + (y - s * .955).toFixed(2) + 'px) scale(' + (s / size).toFixed(4) + ')'; van.style.opacity = Math.min(1, v.front ? v.t : (230 - z) / 40, v.front ? 1 : v.t * 1.5);
      glare.forEach(function (g, i) { var q = i ? 1 : -1, gx = x + q * F * (v.front ? .74 : .87) / z, gy = y - F * (v.front ? .72 : .8) / z, d = Math.max(W * (v.front ? .016 : .007), s * (v.front ? .62 : .3)); g.style.transform = 'translate(' + (gx - d / 2).toFixed(2) + 'px,' + (gy - d / 2).toFixed(2) + 'px) scale(' + (d / 100).toFixed(4) + ')'; g.style.opacity = Math.min(1, v.t) * (v.front ? 1 : .8); });
    }
    function pose(dt, t) {
      var song = NPRock.song(), on = song >= 0; me.t += dt;
      if (on !== me.on) { me.on = on; sky.style.display = on ? '' : 'none'; if (!on) glow.style.opacity = 0; else if (NPRock.tier() !== 'quarter' && !me.van) go(true); }
      if (on) { rings.forEach(function (r, i) { var p = ((song * .107 + i / 3) % 1); r.style.transform = 'scale(' + (1 + 4 * p).toFixed(3) + ')'; r.style.opacity = (Math.min(1, song) * .42 * (1 - p)).toFixed(3); }); if (me.n % 2) glow.style.opacity = (.12 + .5 * NPRock.level(0)).toFixed(2); }
      if (!me.van && me.t > me.next) { go(me.way++ % 2 === 0); me.next = me.t + 34 + Math.random() * 22; }
      if (me.van) drive(dt);
      if (me.t > me.star) { var p = (me.t - me.star) / 1.1; if (p >= 1) { fall.style.opacity = 0; me.star = me.t + 38 + Math.random() * 40; me.fx = 0; } else { me.fx = me.fx || (.35 + .55 * Math.random()) * W; fall.style.transform = 'translate(' + (me.fx - p * W * .3) + 'px,' + (.03 + .12 * p) * H + 'px) rotate(' + (-Math.atan2(.12 * H, .3 * W)).toFixed(3) + 'rad)'; fall.style.opacity = Math.sin(p * Math.PI).toFixed(2); } }
      if (me.n % 4 === 0) stars.forEach(function (s) { s.e.style.opacity = (.45 + .5 * Math.sin(t * 1.5 * s.s + s.p)).toFixed(2); });
    }
    (function loop(n) {
      if (S !== me) return; me.raf = requestAnimationFrame(loop); if (document.hidden) { me.last = 0; return; }
      var near = me.van && (me.van.front ? me.van.t > 8 : me.van.t < 5), busy = me.on || me.van || me.t > me.star;   // smooth when something passes close by, slow when only the stars twinkle
      if (n - me.last < 1000 / (o.lite ? busy ? 15 : 4 : near ? 60 : busy ? 25 : 8) - 2) return; var dt = me.last ? Math.min(.25, (n - me.last) / 1000) : 0; me.last = n; me.n++; pose(dt, n / 1000);
    })(performance.now());
  }
  NPScene.register('road', { mount: mount, unmount: function () { if (S) cancelAnimationFrame(S.raf); S = null; }, update: function () {} });
})();
