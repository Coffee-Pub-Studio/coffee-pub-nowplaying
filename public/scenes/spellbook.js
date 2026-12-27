// Background: Spell Book. A wizard's library at night. Each hour a different spell is loose in the room: moths at one, snow at
// two, paper birds at three, and so on round the clock (spellkit.js has the twelve). They drift past the shelves all hour, and on
// the hour the clock lets the next one out. Every few minutes a book leaves its shelf and flies across. The room is one picture
// with a see-through window; the moon behind it shows tonight's real phase. Only the light moves.
// Built-in scene; see public/scenes/engine.js for the contract. Pictures: tools/spellbook-art.
(function () {
  'use strict';
  var ART = window.NPSpellKit.art, TAU = Math.PI * 2, S = null, IMG = {};
  // The two pictures: their size, and where the flames, the glowing bottles and the window are in them (0..1).
  var LAND = {w: 2048, h: 1152, flames: [[0.2716, 0.7306, 0.992], [0.651, 0.4707, 0.992], [0.4503, 0.7178, 1.005], [0.4699, 0.7392, 1.001], [0.075, 0.8114, 1.115], [0.0039, 0.8377, 1.126], [0.8577, 0.8647, 1.122], [0.479, 0.8927, 1.122]], glows: [[0.2967, 1.0166, 0.84, '#e0405a'], [0.3204, 1.0131, 0.84, '#58d44a'], [0.344, 1.0115, 0.93, '#e0405a'], [0.2295, 0.5338, 0.91, '#1fc7a8'], [0.256, 0.5317, 1.03, '#1fc7a8'], [0.0846, 1.0137, 1.1, '#38a0ff'], [0.1176, 1.0094, 1.24, '#58d44a'], [0.877, 0.3725, 1.25, '#8ac6ff'], [0.1338, 0.9433, 1.35, '#1fc7a8'], [0.1685, 0.9507, 1.05, '#7a4bff'], [0.9394, 0.8892, 2.33, '#8ac6ff'], [0.7887, 0.9076, 0.95, '#e0405a'], [0.5179, 0.9484, 1.0, '#38a0ff']], win: [0.424, 0.1977, 0.576, 0.7649]}, PORT = {w: 1080, h: 1800, flames: [[0.3961, 0.6827, 1.005], [0.4436, 0.7003, 1.001], [0.2129, 0.845, 1.115], [0.6615, 0.88, 1.122]], glows: [[0.942, 0.9907, 1.42, '#8ac6ff'], [0.3522, 0.9526, 1.25, '#1fc7a8'], [0.7872, 0.919, 1.88, '#8ac6ff'], [0.9034, 0.9588, 1.1, '#7a4bff']], win: [0.341, 0.1787, 0.659, 0.7211]};
  // col = colours of light, how = the way they move, n = how many, z = size, flap = beats a second
  var SP = [
    { col: ['#ffe2a6', '#ffd084'], how: 'glide', n: 9, z: 62, flap: 1.5 }, { col: ['#ffeec4', '#f9cd80'], how: 'flutter', n: 13, z: 46, flap: 3.4 }, { col: ['#e4f3ff', '#b9dcff'], how: 'fall', n: 34, z: 27, spin: .5 },
    { col: ['#fff3dc', '#ffd3c4', '#cfe6ff'], how: 'glide', n: 11, z: 58, tip: 1 }, { col: ['#a8e6ff', '#ffc4f0', '#c9ffd9'], how: 'rise', n: 16, z: 52 }, { col: ['#d8ff7a', '#ffe66a'], how: 'flutter', n: 26, z: 25, pulse: 1 },
    { col: ['#ffb04a', '#ff7f3e', '#ffd76a'], how: 'fall', n: 20, z: 44, spin: 1 }, { col: ['#fff3c4', '#bfe0ff'], how: 'streak', n: 9, z: 50 }, { col: ['#6fe9ff', '#8affd0', '#ffb38a'], how: 'swim', n: 15, z: 54 },
    { col: ['#6fb4ff', '#9a94ff', '#7fe0ff'], how: 'flutter', n: 17, z: 44, flap: 2.2 }, { col: ['#ff9a3a', '#ffd05a', '#ff6a42'], how: 'fall', n: 15, z: 52, spin: .35, slow: 1 }, { col: ['#7affd6', '#8ad0ff'], how: 'flutter', n: 12, z: 48, pulse: 1, slow: 1 }
  ];
  function now() { return window.NPClockNow ? window.NPClockNow() : new Date(); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  var DOT = {};
  function dot(rgb) { if (DOT[rgb]) return DOT[rgb]; var c0 = cv(64, 64), c = c0.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(' + rgb + ',1)'); g.addColorStop(.35, 'rgba(' + rgb + ',.4)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return (DOT[rgb] = c0); }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255); }
  // One spell in one colour, painted once: the shape with its lines in brighter light, over its own glow.
  function shape(h, col) {
    var k = h + col; if (IMG[k]) return IMG[k]; var c0 = cv(128, 128), im = new Image(), g = NPSpells.svg(h, col, 'rgba(20,24,60,.55)', 1.15); IMG[k] = c0;
    im.onload = function () { var c = c0.getContext('2d'); c.globalAlpha = .34; c.drawImage(dot(rgb(col)), 0, 0, 128, 128); c.globalAlpha = 1; c.drawImage(im, 0, 0, 128, 128); if (S && S.o.still) S.frame(0); };
    im.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="-20 -20 40 40"><defs><filter id="b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.2"/></filter></defs><g filter="url(#b)" opacity=".8">' + g + '</g>' + g + '</svg>');
    return c0;
  }
  function pic(src, fn) { var i = new Image(); i.onload = fn || null; i.src = src; return i; }

  // The moon, lit as it is tonight.
  function moon(c, x, y, r, p) {
    c.save(); c.translate(x, y); c.globalAlpha = .5; c.drawImage(dot('150,190,255'), -r * 5, -r * 5, r * 10, r * 10); c.globalAlpha = 1; c.fillStyle = '#26365f'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    var w = p <= .5, k = Math.cos(p * TAU), i; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, !w); c.ellipse(0, 0, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, w ? k > 0 : k < 0); c.closePath(); c.fillStyle = '#f4efdc'; c.fill(); c.clip(); c.fillStyle = 'rgba(150,150,165,.35)'; [[-.3, -.3, .26], [.25, -.05, .2], [-.1, .35, .3], [.45, .4, .14], [-.55, .15, .13]].forEach(function (q) { c.beginPath(); c.arc(q[0] * r, q[1] * r, q[2] * r, 0, TAU); c.fill(); }); c.restore();
  }

  function mount(host, o) {
    var port = o.VW < o.VH, D = port ? PORT : LAND, k = Math.max(o.VW / D.w, o.VH / D.h), ox = (o.VW - D.w * k) / 2, oy = (o.VH - D.h * k) / 2, X = function (u) { return ox + u * D.w * k; }, Y = function (v) { return oy + v * D.h * k; };
    host.style.cssText = 'position:absolute;inset:0;background:#070b18;overflow:hidden';
    var dpr = Math.min(window.devicePixelRatio || 1, o.lite ? 1 : 1.25), sky = cv(o.W * dpr, o.H * dpr), room = new Image(), soft = dpr * (o.lite ? .5 : .75), live = cv(o.W * soft, o.H * soft), me, css = 'position:absolute;inset:0;width:100%;height:100%;';
    sky.style.cssText = live.style.cssText = css; room.alt = ''; room.style.cssText = css + 'object-fit:cover'; room.src = ART(port ? 'library-tall' : 'library'); host.appendChild(sky); host.appendChild(room); host.appendChild(live);
    me = S = { o: o, P: [], sparks: [], book: null, spell: -1, raf: 0, last: 0, t: 0, min: -1, nextFly: rnd(50, 110), due: 0 };
    var c = live.getContext('2d'), U = o.s * dpr, V = o.s * soft, W = o.VW, H = o.VH, few = o.lite ? .55 : 1, stars = [], i, win = { x: X(D.win[0]), y: Y(D.win[1]), w: X(D.win[2]) - X(D.win[0]), h: Y(D.win[3]) - Y(D.win[1]) };
    for (i = 0; i < 130; i++) stars.push([win.x + Math.random() * win.w, win.y + Math.random() * win.h, Math.pow(Math.random(), 3) * 1.7 + .5, Math.random()]);
    function paintSky() { var q = sky.getContext('2d'), d = now(), f = (d.getMinutes() + 5) / 70, g, a = Math.PI * (.12 + .76 * f); q.setTransform(U, 0, 0, U, 0, 0); g = q.createLinearGradient(0, win.y, 0, win.y + win.h); g.addColorStop(0, '#0a1436'); g.addColorStop(.6, '#1b3570'); g.addColorStop(1, '#3f5f9c'); q.fillStyle = g; q.fillRect(0, 0, W, H); stars.forEach(function (s) { q.globalAlpha = .35 + .65 * s[3]; q.fillStyle = '#eaf2ff'; q.beginPath(); q.arc(s[0], s[1], s[2], 0, TAU); q.fill(); }); q.globalAlpha = 1; moon(q, win.x + win.w * (.5 - .42 * Math.cos(a)), win.y + win.h * (.62 - .34 * Math.sin(a)), win.w * .115, window.NPSpellKit.phase(d)); }

    // ---- the spell of the hour ----
    function born(first, at) {
      var h = me.spell, s = SP[h], z = rnd(.55, 1.25), p = { h: h, s: s, im: shape(h, s.col[Math.random() * s.col.length | 0]), z: s.z * z, near: z, a: 0, ph: Math.random() * TAU, dir: Math.random() < .5 ? -1 : 1, rot: rnd(-.4, .4), wob: rnd(.6, 1.4), out: 0, life: 1e9 }, v = (s.slow ? .6 : 1) * (.6 + .5 * z);
      p.x = Math.random() * W; p.y = Math.random() * H;
      if (s.how === 'fall') { p.vx = rnd(-8, 8); p.vy = 32 * v; if (!first) p.y = -60; } else if (s.how === 'rise') { p.vx = 0; p.vy = -30 * v; if (!first) p.y = H + 60; }
      else if (s.how === 'glide' || s.how === 'swim') { p.vx = p.dir * (s.how === 'swim' ? 34 : 48) * v; p.vy = 0; if (!first) p.x = p.dir > 0 ? -70 : W + 70; }
      else if (s.how === 'streak') { p.vx = -rnd(210, 330); p.vy = rnd(100, 170); p.x = rnd(.2, 1.4) * W; p.y = -60; p.wait = first ? rnd(0, 5) : rnd(1, 9); }
      else { p.vx = rnd(-26, 26) * v; p.vy = rnd(-18, 18) * v; }
      if (at) { var a = Math.random() * TAU, sp = rnd(90, 330); p.x = at.x + Math.cos(a) * at.r * .7; p.y = at.y + Math.sin(a) * at.r * .7; p.bx = Math.cos(a) * sp; p.by = Math.sin(a) * sp - 40; p.life = rnd(5, 9); p.wait = 0; p.a = .5; }
      return p;
    }
    function setSpell(h) { me.P.forEach(function (p) { p.out = 1; }); me.spell = h; for (var i = 0, n = Math.round(SP[h].n * few * Math.min(1.3, W * H / 1.44e6)); i < n; i++) me.P.push(born(true)); }
    function step(p, dt, t) {
      var s = p.s, q; if (p.wait > 0) { p.wait -= dt; return true; }
      if (p.bx) { p.x += p.bx * dt; p.y += p.by * dt; q = Math.pow(.25, dt); p.bx *= q; p.by *= q; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; p.a += ((p.out || p.life < 1.6 ? 0 : 1) - p.a) * Math.min(1, dt * 1.4); if ((p.out || p.life < 1.6) && p.a < .03) return false;
      if (s.how === 'fall') { p.x += Math.sin(t * p.wob + p.ph) * 22 * dt; p.rot += (s.spin || 0) * p.dir * p.wob * dt * .8; } else if (s.how === 'rise') p.x += Math.sin(t * p.wob + p.ph) * 14 * dt; else if (s.how === 'glide') p.y += Math.sin(t * .6 * p.wob + p.ph) * 13 * dt; else if (s.how === 'swim') p.y += Math.sin(t * .8 * p.wob + p.ph) * 11 * dt;
      else if (s.how === 'flutter') { p.vx += (Math.sin(t * .7 * p.wob + p.ph) * 30 + (p.x < 40 ? 40 : p.x > W - 40 ? -40 : 0)) * dt; p.vy += (Math.cos(t * .9 * p.wob + p.ph * 2) * 26 + (p.y < 40 ? 40 : p.y > H - 60 ? -40 : 0)) * dt; q = Math.hypot(p.vx, p.vy); if (q > 44) { p.vx *= 44 / q; p.vy *= 44 / q; } }
      var m = 80; if (p.x < -m || p.x > W + m * (s.how === 'streak' ? 9 : 1) || p.y > H + m || p.y < -m) { if (p.out || p.life < 1e8) return false; var b = born(false); b.a = s.how === 'streak' ? 0 : 1; for (q in b) p[q] = b[q]; } return true;
    }
    function draw(p, t) {
      if (p.wait > 0) return; var s = p.s, z = p.z * 2, sx = 1, sy = 1, r = 0, al = p.a * (s.how === 'streak' ? .95 : .55 + .42 * p.near);
      if (s.flap) sx = .28 + .72 * Math.abs(Math.cos(t * s.flap * Math.PI * p.wob + p.ph)); if (s.how === 'flutter' && s.flap) r = Math.max(-.6, Math.min(.6, p.vx * .014)); if (s.how === 'fall') { r = p.rot * 2; if (s.spin === 1) sx = .35 + .65 * Math.abs(Math.cos(t * .9 * p.wob + p.ph)); }
      if (s.how === 'swim') { sx = p.dir * (1 + .07 * Math.sin(t * 5 * p.wob + p.ph)); r = .08 * Math.sin(t * .8 * p.wob + p.ph) * p.dir; } if (s.tip) { sx = -p.dir; sy = .78 + .24 * Math.sin(t * 4.4 * p.wob + p.ph); r = -.05 * p.dir; } if (s.pulse) al *= .35 + .65 * Math.pow(.5 + .5 * Math.sin(t * 1.5 * p.wob + p.ph), 1.5);
      if (s.how === 'rise') { sx = 1 + .04 * Math.sin(t * 2.2 + p.ph); sy = 2 - sx; } if (s.how === 'streak') r = 3.46;
      c.save(); c.globalAlpha = Math.max(0, Math.min(1, al)); c.translate(p.x, p.y); c.rotate(r); c.scale(sx, sy);
      c.drawImage(p.im, -z / 2, -z / 2, z, z); c.restore();
    }
    function spark(x, y, vx, vy, l, r, col) { if (me.sparks.length < (o.lite ? 60 : 160)) me.sparks.push({ x: x, y: y, vx: vx, vy: vy, a: 0, l: l, r: r, c: col }); }

    // ---- a book on the wing ----
    var BK = pic(ART('flying'));
    function fly(from) { if (me.book || o.still) return; var d = Math.random() < .5 ? -1 : 1, y = H * rnd(.24, .5), a = from ? [from.x, from.y] : [d > 0 ? -120 : W + 120, H * rnd(.3, .6)], b = d > 0 ? W + 160 : -160; me.book = { t: 0, d: d, l: from ? 7 : 9, P: [a, [W * (.5 - .32 * d), y - H * .34], [W * (.5 + .1 * d), y + H * .42], [W * (.5 + .3 * d), y - H * .3], [b, H * rnd(.05, .4)]], from: !!from }; }
    function drawBook(dt) {
      var b = me.book, u, i, x = 0, y = 0, P = b.P, C = [1, 4, 6, 4, 1], u2, x2 = 0, y2 = 0; b.t += dt; u = b.t / b.l; if (u >= 1) { me.book = null; return; } u2 = u + .01; for (i = 0; i < 5; i++) { var w = C[i] * Math.pow(u, i) * Math.pow(1 - u, 4 - i), w2 = C[i] * Math.pow(u2, i) * Math.pow(1 - u2, 4 - i); x += P[i][0] * w; y += P[i][1] * w; x2 += P[i][0] * w2; y2 += P[i][1] * w2; }
      if (!BK.width) return; var fw = BK.width / 10, f = Math.floor(b.t * 11) % 10, z = 1 + .5 * Math.sin(Math.PI * u), dx = Math.sign(x2 - x) || 1; c.save(); c.globalAlpha = 1; c.translate(x, y); c.rotate(Math.max(-.5, Math.min(.5, Math.atan2(y2 - y, Math.abs(x2 - x)) * .5)) * dx); c.scale(dx * z * (b.from ? Math.min(1, .3 + u * 5) : 1), z * (b.from ? Math.min(1, .3 + u * 5) : 1)); c.drawImage(BK, f * fw, 0, fw, BK.height, -92, -80, 184, 184 * BK.height / fw); c.restore();
      if (Math.random() < .6) spark(x + rnd(-40, 40), y + rnd(-10, 40), rnd(-12, 12), rnd(6, 34), rnd(.8, 1.8), rnd(2, 5), '255,214,130');
    }
    // On the hour the old spell stays until the clock lets the next one out; without this theme's chime it changes by itself.
    function chiming() { var k = document.documentElement.className; return /\bev-hour\b/.test(k) && /\bface-spellbook/.test(k) && me.t < me.due + 12; }
    function next() { me.due = 0; var h = now().getHours() % 12; if (me.want == null && h !== me.spell) setSpell(h); }
    function burst(at) { next(); var i, h = me.spell, n = Math.round((SP[h].z < 30 ? 46 : 32) * few), col = rgb(SP[h].col[0]); if (o.still) return; for (i = 0; i < n; i++) me.P.push(born(false, at)); for (i = 0; i < 90 * few; i++) { var a = Math.random() * TAU, v = rnd(80, 420); spark(at.x + Math.cos(a) * at.r * .9, at.y + Math.sin(a) * at.r * .9, Math.cos(a) * v, Math.sin(a) * v, rnd(1, 2.6), rnd(2, 6), col); } me.wave = { x: at.x, y: at.y, r: at.r, a: 0, c: col }; }

    me.frame = function (dt) {
      var t = me.t += dt, d = now(), i, p, q; if (d.getMinutes() !== me.min) { me.min = d.getMinutes(); paintSky(); }
      if (me.spell < 0) setSpell(me.want == null ? d.getHours() % 12 : me.want); else if (me.want == null && me.spell !== d.getHours() % 12) { if (!me.due) me.due = t + 3; if (t > me.due && !chiming()) next(); }
      c.setTransform(V, 0, 0, V, 0, 0); c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
      D.flames.forEach(function (f, i) { var fl = .8 + .2 * Math.sin(t * 7.3 + i * 2) * Math.sin(t * 3.1 + i * 5), x = X(f[0]), y = Y(f[1]), z = 120 * f[2] * fl; c.globalAlpha = .30 * fl; c.drawImage(dot('255,160,70'), x - z, y - z, 2 * z, 2 * z); z = 20 * f[2]; c.globalAlpha = .75 * fl; c.drawImage(dot('255,226,160'), x - z * .6, y - z * (1.15 + .12 * Math.sin(t * 9 + i)), z * 1.2, z * 2.2); });
      D.glows.forEach(function (g, i) { var a = .5 + .5 * Math.sin(t * .6 + i * 1.9), x = X(g[0]), y = Y(g[1]), z = 62 * g[2]; c.globalAlpha = .10 + .16 * a; c.drawImage(dot(rgb(g[3])), x - z, y - z, 2 * z, 2 * z); });
      if ((p = me.wave)) { p.a += dt; q = p.a / 1.6; if (q >= 1) me.wave = null; else { c.globalAlpha = (1 - q) * .55; q = p.r * (1 + q * 1.6); c.drawImage(dot(p.c), p.x - q * 1.3, p.y - q * 1.3, q * 2.6, q * 2.6); } }
      c.globalCompositeOperation = 'source-over'; me.P = me.P.filter(function (p) { return step(p, dt, t); }); me.P.forEach(function (p) { draw(p, t); });
      if (me.book) drawBook(dt); else if (t > me.nextFly) { me.nextFly = t + rnd(150, 300); fly(); }
      c.globalCompositeOperation = 'lighter'; for (i = me.sparks.length - 1; i >= 0; i--) { p = me.sparks[i]; p.a += dt; q = p.a / p.l; if (q >= 1) { me.sparks.splice(i, 1); continue; } p.vx *= Math.pow(.3, dt); p.vy = p.vy * Math.pow(.3, dt) + 24 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = (1 - q) * (.6 + .4 * Math.sin(p.a * 20 + i)); c.drawImage(dot(p.c), p.x - p.r * 2, p.y - p.r * 2, p.r * 4, p.r * 4); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    };
    me.fly = fly; me.burst = burst; me.set = function (h) { me.want = h; if (h !== me.spell) setSpell(h); if (o.still) { me.P = me.P.filter(function (p) { return !p.out; }); me.P.forEach(function (p) { p.a = 1; }); me.frame(0); } };
    if (o.still) { me.frame(0); me.P.forEach(function (p) { p.a = 1; if (p.wait) { p.wait = 0; p.y = rnd(0, H); } }); me.frame(0); me.clock = setInterval(function () { var h = me.spell; me.frame(0); if (me.spell !== h) { me.P = me.P.filter(function (p) { return !p.out; }); me.P.forEach(function (p) { p.a = 1; }); me.frame(0); } }, 60000); return; }
    (function loop(n) { if (S !== me) return; me.raf = requestAnimationFrame(loop); if (document.hidden) { me.last = 0; return; } if (n - me.last < 1000 / (o.lite ? 12 : 24) - 2) return; var dt = me.last ? Math.min(.1, (n - me.last) / 1000) : 0; me.last = n; me.frame(dt); })(performance.now());
  }
  window.NPLibrary = {
    spells: NPSpells.list.map(function (s) { return s.n; }), spell: function () { return S && S.spell >= 0 ? S.spell : now().getHours() % 12; }, set: function (h) { if (S) S.set(h); },
    at: function () { var e = document.getElementById('clockface'), b, h; if (!S || !e || !(b = e.getBoundingClientRect()).width) return null; h = (document.getElementById('npscene') || document.body).getBoundingClientRect(); return { x: (b.left + b.width / 2 - h.left) / S.o.s, y: (b.top + b.height / 2 - h.top) / S.o.s, r: Math.min(b.width, b.height) / 2 / S.o.s }; },
    burst: function () { var a = this.at(); if (S && a) S.burst(a); }, fly: function (fromClock) { if (S) S.fly(fromClock ? this.at() : null); }
  };
  NPScene.register('spellbook', { mount: mount, unmount: function () { if (S) { cancelAnimationFrame(S.raf); clearInterval(S.clock); } S = null; }, update: function () {} });
})();
