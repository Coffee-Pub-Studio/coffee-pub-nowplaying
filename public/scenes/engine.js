// Scene engine for backgrounds that live in their own files (see manifest.js).
// index.html calls NPScene.setup(key, id, opts) from applyBg: key is 'np' or 'am' (which screen is up) or '' to stop,
// id is the background, opts = {lite, still, d} where d is that profile's display settings. still (Light performance
// mode) draws one frame and stops; own-DOM scenes get E.still and should do the same.
// The scene file for an id (its registry src, else manifest "file", default the id) is loaded on first use and calls
// NPScene.register. Theme-pack scenes register their full "pack/item" id.
//
// Two shapes of scene:
//  1. Drawn scene: NPScene.register(id, function (VW, VH, K) { return {svg, defs, over, bg, draw, drawBack, light}; })
//     VW x VH are "village units" (the short side of the screen is always 900). svg/defs: static SVG markup painted
//     once, behind everything. drawBack(c,t,dt,E): optional canvas just above the svg. over: optional static SVG above
//     that. Then the page's dimming scrim. draw(c,t,dt,E): canvas on top, so lights stay bright over the scrim.
//     light: true = a daylight scene: the page's dimming (scrim and vignette) is applied at about half strength.
//     Both canvases are already scaled to units and cleared each frame; 30 fps (18 in Lite); paused while hidden.
//     K = kit: {VW, VH, s, port, lite, rng(seed), sprite(color,a0,mid), glow(c,x,y,r,color,alpha), twinkle(c,list,t), fireworks(o)}.
//     E = {key, d, lite, port, VW, VH}.
//  2. Own-DOM scene: NPScene.register(id, {mount(host, opts), unmount(), update(opts)})
//     host is an empty full-screen div the engine owns; opts = {id, key, d, lite, port, W, H, VW, VH, s}.
//     unmount is called when the background changes or the screen resizes (mount is then called again);
//     update when settings change but the background stays the same. light: true works here too.
(function () {
  'use strict';
  var LIST = window.NP_SCENE_LIST || [];
  var BUILD = window.NP_BUILD || '';
  var DEFS = {}, LOADING = {};
  var S = { id: '', key: '', on: false, host: null, inst: null, own: null, raf: 0, last: 0, W: 0, H: 0, s: 1, dpr: 1, opts: {}, cvF: null, cvB: null };
  function entry(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return null; }

  function rng(seed) { return function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // Fireworks for a scene: rockets rise from the bottom of area and burst into slow, drifting sparks that fade (no flash).
  // o = {area:{x,y,w,h} (burst points), y0 (launch line), colors:['#rrggbb'...], every:[min,max] seconds, size, lite}.
  // Returns draw(c,t,dt); call it with globalCompositeOperation 'lighter'.
  function fireworks(o) {
    var R = rng(o.seed || 77), rockets = [], sparks = [], next = 0, A = o.area, n0 = o.lite ? 34 : 64, size = o.size || 1;
    function burst(x, y, col, col2) {
      var n = n0, sp = (150 + R() * 70) * size, ring = R() < 0.3;
      for (var i = 0; i < n; i++) {
        var a = (i / n) * 6.283 + R() * 0.2, v = ring ? sp : sp * (0.35 + 0.65 * Math.sqrt(R()));
        sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 2.6 + R() * 1.2, c: (col2 && i % 3 === 0) ? col2 : col, tw: R() * 6.3 });
      }
      sparks.push({ x: x, y: y, vx: 0, vy: 0, age: 0, life: 1.1, c: col, big: true });
    }
    return function (c, t, dt) {
      if (!next) next = t + 0.6 + R() * 1.5;
      if (t > next && rockets.length < 3) {
        var tx = A.x + R() * A.w, ty = A.y + R() * A.h, cols = o.colors, col = cols[(R() * cols.length) | 0], col2 = R() < 0.4 ? cols[(R() * cols.length) | 0] : null;
        rockets.push({ x: tx + (R() - 0.5) * 60, y: o.y0, tx: tx, ty: ty, age: 0, life: 1.3 + R() * 0.5, c: col, c2: col2 });
        next = t + o.every[0] + R() * (o.every[1] - o.every[0]);
      }
      var gs = sprite('#fff3d6', 1), i, z;
      for (i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i]; r.age += dt; var u = Math.min(1, r.age / r.life), e = 1 - (1 - u) * (1 - u);
        var x = r.x + (r.tx - r.x) * e, y = r.y + (r.ty - r.y) * e;
        for (var k = 0; k < 5; k++) { var uu = Math.max(0, u - k * 0.025), ee = 1 - (1 - uu) * (1 - uu); c.globalAlpha = 0.5 * (1 - k / 5); z = 7 - k; c.drawImage(gs, r.x + (r.tx - r.x) * ee - z / 2, r.y + (r.ty - r.y) * ee - z / 2, z, z); }
        if (u >= 1) { rockets.splice(i, 1); burst(x, y, r.c, r.c2); }
      }
      for (i = sparks.length - 1; i >= 0; i--) {
        var p = sparks[i]; p.age += dt; if (p.age > p.life) { sparks.splice(i, 1); continue; }
        var q = p.age / p.life, sp = sprite(p.c, 1);
        if (p.big) { c.globalAlpha = 0.45 * (1 - q); z = 240 * size; c.drawImage(sp, p.x - z / 2, p.y - z / 2, z, z); continue; }
        var drag = Math.pow(0.35, dt); p.vx *= drag; p.vy = p.vy * drag + 28 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        var a = Math.pow(1 - q, 1.3) * (q > 0.55 ? 0.65 + 0.35 * Math.sin(t * 9 + p.tw) : 1);
        c.globalAlpha = a; z = 14 * size; c.drawImage(sp, p.x - z / 2, p.y - z / 2, z, z);
        c.globalAlpha = a; z = 5 * size; c.drawImage(gs, p.x - z / 2, p.y - z / 2, z, z);
      }
      c.globalAlpha = 1;
    };
  }
  var SPR = {};
  // Soft round glow, cached per colour. color is 'rgba(r,g,b,A)' (A is replaced) or '#rrggbb'.
  function sprite(color, a0, mid) {
    var key = color + '|' + a0 + '|' + mid; if (SPR[key]) return SPR[key];
    if (color.charAt(0) === '#') { var n = parseInt(color.slice(1), 16); color = 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',A)'; }
    var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    a0 = a0 == null ? 1 : a0;
    gr.addColorStop(0, color.replace('A', a0)); gr.addColorStop(0.4, color.replace('A', a0 * (mid || 0.45))); gr.addColorStop(1, color.replace('A', 0));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (SPR[key] = c);
  }
  function glow(c, x, y, r, color, alpha) { var sp = sprite(color, 1); c.globalAlpha = alpha == null ? 1 : alpha; c.drawImage(sp, x - r, y - r, r * 2, r * 2); }
  // Gentle twinkle (same feel as the Christmas lights): each light slowly brightens and dims on its own rhythm,
  // with a rare soft sparkle. list items: {x, y, r, c:'#rrggbb'}; draw with globalCompositeOperation 'lighter'.
  function twinkle(c, list, t) {
    for (var i = 0; i < list.length; i++) {
      var b = list[i], p = b.p; if (p == null) p = b.p = ((b.x * 12.9898 + b.y * 78.233) % 6.283 + 6.283) % 6.283;
      var u = 0.5 + 0.5 * Math.sin(t * (0.45 + p * 0.06) + p * 7); u = u * u * (3 - 2 * u); var a = 0.4 + 0.6 * u;
      var sp = Math.sin(t * (0.33 + p * 0.04) + p * 23); if (sp > 0.992) a = Math.min(1, a + (sp - 0.992) * 60);
      var r = b.r || 2.6, spr = sprite(b.c || '#ffd36b', 1), z = r * 6.5;
      c.globalAlpha = a; c.drawImage(spr, b.x - z / 2, b.y - z / 2, z, z); c.globalAlpha = a * 0.9; z = r * 2.2; c.drawImage(spr, b.x - z / 2, b.y - z / 2, z, z);
    }
    c.globalAlpha = 1;
  }

  function hostEl() {
    if (S.host) return S.host;
    var h = document.createElement('div'); h.id = 'npscene';
    var x = document.getElementById('xmas'); if (x && x.parentNode) x.parentNode.insertBefore(h, x.nextSibling); else document.body.insertBefore(h, document.body.firstChild);
    return (S.host = h);
  }
  function teardown() {
    if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0;
    if (S.own && S.own.unmount) { try { S.own.unmount(); } catch (e) { console.error('[scene]', e); } }
    S.own = null; S.inst = null; S.cvF = S.cvB = null;
    document.documentElement.classList.remove('scene-light');
    if (S.host) S.host.innerHTML = '';
  }
  function geometry() {
    var W = window.innerWidth, H = window.innerHeight, s = Math.min(W, H) / 900;
    S.W = W; S.H = H; S.s = s; S.dpr = Math.min(window.devicePixelRatio || 1, S.opts.lite ? 1 : 1.5);
    return { W: W, H: H, s: s, VW: W / s, VH: H / s, port: W < H };
  }
  function envFor(g) { return { id: S.id, key: S.key, d: S.opts.d || {}, lite: !!S.opts.lite, still: !!S.opts.still, port: g.port, W: g.W, H: g.H, VW: g.VW, VH: g.VH, s: g.s }; }
  function build() {
    teardown();
    var def = DEFS[S.id]; if (!def) return;
    var host = hostEl(), g = geometry();
    S.built = { id: S.id, W: g.W, H: g.H, lite: !!S.opts.lite, still: !!S.opts.still };
    if (typeof def !== 'function') {
      var box = document.createElement('div'); box.className = 'own'; host.appendChild(box);
      document.documentElement.classList.toggle('scene-light', !!def.light);
      S.own = def; try { def.mount(box, envFor(g)); } catch (e) { console.error('[scene]', e); }
      return;
    }
    var K = { VW: g.VW, VH: g.VH, s: g.s, port: g.port, lite: !!S.opts.lite, rng: rng, sprite: sprite, glow: glow, twinkle: twinkle, fireworks: fireworks };
    var sc; try { sc = def(g.VW, g.VH, K) || {}; } catch (e) { console.error('[scene]', e); return; }
    var vb = '<svg viewBox="0 0 ' + g.VW.toFixed(1) + ' ' + g.VH.toFixed(1) + '" width="100%" height="100%" preserveAspectRatio="none">';
    document.documentElement.classList.toggle('scene-light', !!sc.light);
    host.style.background = sc.bg || '#05070c';
    host.innerHTML = vb + '<defs>' + (sc.defs || '') + '</defs>' + (sc.svg || '') + '</svg>' +
      (sc.drawBack ? '<canvas class="sback"></canvas>' : '') + (sc.over ? vb + sc.over + '</svg>' : '') +
      '<div class="sscrim"></div>' + (sc.draw ? '<canvas class="sfront"></canvas>' : '');
    function mk(sel) { var cv = host.querySelector(sel); if (!cv) return null; cv.width = Math.round(g.W * S.dpr); cv.height = Math.round(g.H * S.dpr); return cv.getContext('2d'); }
    S.cvB = mk('canvas.sback'); S.cvF = mk('canvas.sfront');
    S.inst = sc; S.E = envFor(g);
    if (S.cvB || S.cvF) { S.last = 0; S.raf = requestAnimationFrame(frame); }
  }
  function frame(ts) {
    S.raf = requestAnimationFrame(frame);
    if (document.hidden) { S.last = 0; return; }
    if (ts - S.last < 1000 / (S.opts.lite ? 18 : 30) - 2) return;
    var dt = S.last ? Math.min(0.1, (ts - S.last) / 1000) : 0; S.last = ts;
    var t = ts / 1000, k = S.dpr * S.s, sc = S.inst;
    if (S.opts.still) {
      // Still (Light mode): run the scene's clock forward a few seconds in one go so falling things are spread
      // out and anything that fades in has arrived, draw that one frame, and stop.
      cancelAnimationFrame(S.raf); S.raf = 0;
      [[S.cvB, sc.drawBack], [S.cvF, sc.draw]].forEach(function (p) { var c = p[0]; if (!c) return;
        c.setTransform(k, 0, 0, k, 0, 0); for (var i = 0; i < 30; i++) { try { p[1](c, 20 + i * 0.2, 0.2, S.E); } catch (e) { return; } } });
      t = 26; dt = 0.2;
    }
    [[S.cvB, sc.drawBack], [S.cvF, sc.draw]].forEach(function (p) {
      var c = p[0]; if (!c) return;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height);
      c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      try { p[1](c, t, dt, S.E); } catch (e) { console.error('[scene]', e); cancelAnimationFrame(S.raf); S.raf = 0; }
    });
  }
  function load(id, cb) {
    if (DEFS[id]) return cb();
    var e = entry(id); if (!e) return;
    // src = the file's URL from the theme registry (theme packs live under /themes/packs/); else /scenes/<file>.js.
    var file = e.src || ('/scenes/' + (e.file || id) + '.js');
    if (!LOADING[file]) {
      LOADING[file] = [];
      var sc = document.createElement('script'); sc.src = file + (BUILD ? (file.indexOf('?') < 0 ? '?v=' : '&v=') + encodeURIComponent(BUILD) : '');
      sc.onload = sc.onerror = function () { var q = LOADING[file]; LOADING[file] = true; (q || []).forEach(function (f) { f(); }); };
      document.head.appendChild(sc);
    }
    if (LOADING[file] === true) { if (DEFS[id]) cb(); return; }
    LOADING[file].push(function () { if (DEFS[id]) cb(); });
  }
  function setup(key, id, opts) {
    var on = !!(key && entry(id));
    document.documentElement.classList.toggle('show-npscene', on);
    if (!on) { if (S.on) teardown(); S.on = false; S.id = ''; S.key = ''; if (S.host) S.host.style.background = ''; return; }
    var prev = S.built || {};
    S.on = true; S.key = key; S.id = id; S.opts = opts || {};
    load(id, function () {
      if (!S.on || S.id !== id) return;
      var same = prev.id === id && prev.W === window.innerWidth && prev.H === window.innerHeight && prev.lite === !!S.opts.lite && prev.still === !!S.opts.still && (S.own || S.inst);
      if (!same) return build();
      var g = geometry();
      if (S.own) { if (S.own.update) { try { S.own.update(envFor(g)); } catch (e) { console.error('[scene]', e); } } }
      else S.E = envFor(g);
    });
  }
  var RS = 0;
  window.addEventListener('resize', function () {
    if (!S.on) return; clearTimeout(RS);
    RS = setTimeout(function () { if (S.on) { S.built = null; setup(S.key, S.id, S.opts); } }, 300);
  });
  window.NPScene = {
    list: LIST,
    has: function (id) { return !!entry(id); },
    register: function (id, def) { DEFS[id] = def; },
    setup: setup,
  };
})();
