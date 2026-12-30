// Background: Laser Show. Midnight under the dome of a planetarium in 1975: a star projector, rows of seats, a cut-out skyline, and
// lasers. Two fans of beams sweep the haze, and on the dome a figure turns that has one loop for each hour: ten at 10:00.
// On a chime the lasers draw the figure afresh and then everything moves with the music.
// The dome is one picture; the light is drawn over it with WebGL (one small shader, glowing strips), or on a plain canvas where
// there is no WebGL. Built-in scene; see public/scenes/engine.js for the contract. Pictures: tools/rock-art.
(function () {
  'use strict';
  var ART = window.NPRock.art, TAU = Math.PI * 2, S = null, LC = [[1, .25, .72], [.16, .94, .84], [.49, 1, .42], [.58, .40, 1]];   // pink, cyan, green, violet
  // heads = the two lasers in the picture; fig = [centre x, centre y, half width in widths, half height in widths].
  var WIDE = { pic: 'laser-dome', w: 2048, h: 1152, heads: [[.1401, .7931], [.8599, .7931]], fig: [.5, .315, .31, .165] }, TALL = { pic: 'laser-dome-tall', w: 1152, h: 2048, heads: [[.1171, .8019], [.8829, .8019]], fig: [.5, .29, .42, .40] };
  var VS = 'attribute vec2 p;attribute vec4 k;attribute vec3 c;uniform vec2 R;varying vec4 K;varying vec3 C;void main(){K=k;C=c;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);}';
  // K = across the strip (-1..1), along it (0..1), strength, kind (0 = a line on the dome, 1 = a beam in the haze, 2 = a point of light)
  var FS = 'precision mediump float;varying vec4 K;varying vec3 C;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.8);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}' +
    'void main(){float a=abs(K.x),g,w;vec3 c;if(K.w<.5){g=exp(-a*a*110.)+.30*exp(-a*a*12.)*(1.-a);w=exp(-a*a*260.)*.55;}else if(K.w<1.5){vec2 q=gl_FragCoord.xy*.011;float z=n(q+vec2(t*.22,-t*.10))*.65+n(q*2.3-vec2(t*.16,0))*.35;float f=pow(1.-K.y,1.35);g=(exp(-a*a*90.)*.85+.20*exp(-a*a*7.)*(1.-a))*f*(.45+.9*z);w=exp(-a*a*200.)*.35*f;}else{float d=length(vec2(K.x,K.y*2.-1.));g=exp(-d*d*9.)*(1.-smoothstep(.8,1.,d));w=exp(-d*d*60.);}' +
    'c=(C*g+w*step(.001,g))*K.z;c=min(c,1.);gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}';
  function mount(host, o) {
    var D = o.VW < o.VH ? TALL : WIDE, k = Math.max(o.W / D.w, o.H / D.h), W = D.w * k, H = D.h * k, ox = (o.W - W) / 2, oy = (o.H - H) / 2, me, i;
    host.style.cssText = 'position:absolute;inset:0;background:#05061c;overflow:hidden';
    var im = document.createElement('img'); im.alt = ''; im.src = ART(D.pic); im.style.cssText = 'position:absolute;left:' + ox + 'px;top:' + oy + 'px;width:' + W + 'px;height:' + H + 'px'; host.appendChild(im);
    var cv = document.createElement('canvas'), q = Math.min(1, 1200 / Math.max(o.W, o.H)) * (o.lite ? .6 : 1); cv.width = Math.round(o.W * q); cv.height = Math.round(o.H * q); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; host.appendChild(cv);
    me = S = { raf: 0, last: 0, e: .8, t: 40, on: false, timer: 0 };
    var gl = null, P, U, buf, g2 = null; try { gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: !!o.still }); } catch (x) { gl = null; }
    if (gl) {
      P = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(P, s); }); gl.linkProgram(P); gl.useProgram(P); buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      [['p', 2, 0], ['k', 4, 8], ['c', 3, 24]].forEach(function (a) { var l = gl.getAttribLocation(P, a[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, 36, a[2]); });
      U = { R: gl.getUniformLocation(P, 'R'), t: gl.getUniformLocation(P, 't') }; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, o.W, o.H); gl.clearColor(0, 0, 0, 0);
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (S === me) cancelAnimationFrame(me.raf); });
    } else g2 = cv.getContext('2d');
    var N = o.lite ? 260 : 420, V = new Float32Array(9 * 6 * (3 * N + 80)), n = 0, U1 = o.W / 1600 * (D === TALL ? 1.7 : 1), px = new Float32Array(2 * (N + 1));
    function v(x, y, s, u, e, kind, c) { V[n++] = x; V[n++] = y; V[n++] = s; V[n++] = u; V[n++] = e; V[n++] = kind; V[n++] = c[0]; V[n++] = c[1]; V[n++] = c[2]; }
    function quad(a, b, c, d) { v.apply(null, a); v.apply(null, b); v.apply(null, c); v.apply(null, c); v.apply(null, b); v.apply(null, d); }
    function dot(x, y, r, e, c) { quad([x - r, y - r, -1, 0, e, 2, c], [x + r, y - r, 1, 0, e, 2, c], [x - r, y + r, -1, 1, e, 2, c], [x + r, y + r, 1, 1, e, 2, c]); }
    // A line on the dome: a strip as wide as its glow, that follows the points in px.
    function strip(e, c, upto) {
      var w = 11 * U1, i, a = 0, b = 0, ax, ay, bx, by, dx, dy, l, m = Math.floor(N * upto);
      if (g2) { g2.strokeStyle = 'rgb(' + c.map(function (z) { return Math.round(z * 255); }) + ')'; [[w * .7, .16], [w * .2, .8]].forEach(function (z) { g2.lineWidth = z[0]; g2.globalAlpha = Math.min(1, e * z[1]); g2.beginPath(); for (i = 0; i <= m; i++) g2.lineTo(px[2 * i], px[2 * i + 1]); g2.stroke(); }); return; }
      for (i = 0; i <= m; i++) { var p = i ? i - 1 : (upto >= 1 ? N - 1 : 0), q = i < N ? i + 1 : 1; dx = px[2 * q] - px[2 * p]; dy = px[2 * q + 1] - px[2 * p + 1]; l = Math.hypot(dx, dy) || 1; dx *= w / l; dy *= w / l; bx = px[2 * i] - dy; by = px[2 * i + 1] + dx; dx = px[2 * i] + dy; dy = px[2 * i + 1] - (px[2 * q] - px[2 * p]) * w / l;
        if (i) { v(ax, ay, -1, 0, e, 0, c); v(a, b, 1, 0, e, 0, c); v(bx, by, -1, 0, e, 0, c); v(bx, by, -1, 0, e, 0, c); v(a, b, 1, 0, e, 0, c); v(dx, dy, 1, 0, e, 0, c); } ax = bx; ay = by; a = dx; b = dy; }
    }
    function beam(x, y, a, L, w, e, c) {
      var s = Math.sin(a), z = Math.cos(a), X = x + L * z, Y = y + L * s, r = 3 * U1;
      if (g2) { var q = g2.createLinearGradient(x, y, X, Y), h = 'rgba(' + c.map(function (z) { return Math.round(z * 255); }); q.addColorStop(0, h + ',.7)'); q.addColorStop(1, h + ',0)'); g2.fillStyle = q; g2.globalAlpha = Math.min(1, e); g2.beginPath(); g2.moveTo(x, y); g2.lineTo(X - w * .3 * s, Y + w * .3 * z); g2.lineTo(X + w * .3 * s, Y - w * .3 * z); g2.fill(); return; }
      quad([x - r * s, y + r * z, -1, 0, e, 1, c], [x + r * s, y - r * z, 1, 0, e, 1, c], [X - w * s, Y + w * z, -1, 1, e, 1, c], [X + w * s, Y - w * z, 1, 1, e, 1, c]);
    }
    var TW = []; for (i = 0; i < (o.lite ? 10 : 34); i++) TW.push([Math.random() * o.W, Math.random() * o.H * .55, 2.5 + 4 * Math.random(), Math.random() * TAU, .6 + 1.4 * Math.random()]);
    function draw(dt) {
      var song = NPRock.song(), on = song >= 0, lv = NPRock.level(0), live = NPRock.live(), t, h = new Date().getHours() % 12, E, s, j, big = on && NPRock.tier() !== 'quarter';
      me.e += ((on ? .62 + .75 * lv : live ? .66 + .34 * lv : .62) - me.e) * Math.min(1, dt * 7); E = me.e; me.sp = (me.sp || 1) + ((on ? 2.2 : 1) - (me.sp || 1)) * Math.min(1, dt); me.t += dt * o.s * me.sp; t = me.t; n = 0;
      if (g2) { g2.setTransform(q, 0, 0, q, 0, 0); g2.clearRect(0, 0, o.W, o.H); g2.globalCompositeOperation = 'lighter'; }
      if (gl) TW.forEach(function (w) { dot(w[0], w[1], w[2] * U1, .25 + .45 * (.5 + .5 * Math.sin(t * w[4] + w[3])), [.8, .88, 1]); });
      for (s = 0; s < 2; s++) { var x = ox + D.heads[s][0] * W, y = oy + D.heads[s][1] * H, side = s ? -1 : 1, m = o.lite ? 6 : 9; for (j = 0; j < m; j++) beam(x, y, -Math.PI / 2 + side * (.12 + (j - 1.5) * 1.53 / m + .26 * Math.sin(t * .2 + s) + .05 * Math.sin(t * .7 + j * 1.3)), Math.max(W, H) * .8, 34 * U1, E * (.95 + .5 * Math.sin(t * .9 + j * 2.1 + s)), LC[(j + s * 2 + (big ? Math.floor(song / 2) : 0)) % 4]); if (gl) dot(x, y, 60 * U1, .9 * E, LC[s ? 1 : 0]); }
      var qa = t * .12, ca = Math.cos(qa), sa = Math.sin(qa), G = D.fig, B = 1 + (on ? .10 * lv : 0), cx = ox + G[0] * W + .03 * W * Math.sin(t * .11), cy = oy + G[1] * H + .014 * H * Math.sin(t * .17), up = big ? Math.min(1, song / (NPRock.tier() === 'half' ? 2.2 : 3.8)) : 1;
      [[2, 0, 1], [1, .045, .8], [0, -.045, .8]].forEach(function (z) { for (var i = 0; i <= N; i++) { var p = NPRock.figure(h, i / N * TAU); px[2 * i] = cx + (p[0] * ca - p[1] * sa) * W * (G[2] * B + z[1] * .55); px[2 * i + 1] = cy + (p[0] * sa + p[1] * ca) * W * (G[3] * B + z[1] * .55); } strip(z[2] * Math.min(1, .28 + .62 * E), LC[z[0]], up); if (gl && up < 1) { i = Math.floor(N * up); dot(px[2 * i], px[2 * i + 1], 34 * U1, 1, LC[z[0]]); } });
      if (gl) { gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(U.t, t % 500); gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, n), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, n / 9); }
    }
    if (o.still) { draw(0); var hr = new Date().getHours(); me.timer = setInterval(function () { if (new Date().getHours() !== hr) { hr = new Date().getHours(); draw(0); } }, 15000); return; }
    (function loop(z) { if (S !== me) return; me.raf = requestAnimationFrame(loop); if (document.hidden) { me.last = 0; return; } if (z - me.last < 1000 / (o.lite ? 10 : NPRock.song() >= 0 ? 30 : 16) - 2) return; var dt = me.last ? Math.min(.15, (z - me.last) / 1000) : 0; me.last = z; draw(dt); })(performance.now());
  }
  NPScene.register('laser', { mount: mount, unmount: function () { if (S) { cancelAnimationFrame(S.raf); clearInterval(S.timer); } S = null; }, update: function () {} });
})();
