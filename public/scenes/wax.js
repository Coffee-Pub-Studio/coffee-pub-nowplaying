// NPWax: moving lava-lamp wax for clock faces: one small WebGL canvas, drawn by a fragment shader. The Lava Lamp, Liquid Light and Twelve Lamps clocks use it.
//
//   NPWax.shader(name, { main: 'void main(){...}', set: function (U, date, sec) {...} })   a drawing
//   NPWax.canvas(name)       its canvas, as markup for a face's dial()
//   NPWax.tick(date)         call from the face's tick(): (re)starts the drawing when its canvas is new
//
// main gets uRes (canvas pixels), uT (seconds, for drifting) and uE[12] (how far each hour's chime pulse has got: 0 = none,
// 0..1 = running), plus the helpers in GLSL below: begin(softness), then ball() / limb() for each piece of wax, then
// field() (distance to the melted-together surface) and wax() (its lit colour). set() fills any uniforms of its own through
// U.f(name, ...numbers) and U.v2(name, array of x,y pairs), U.v4(name, array of fours); sec = seconds with a fraction, so hands can sweep.
// While a drawing runs, html has np-wax: a face can keep a plain SVG version for screens without WebGL and hide it then.
// Performance: Full 30 frames a second; Lite 20, fewer pixels; Light (and reduced motion) one frame a second, wax at rest.
(function () {
  'use strict';
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var GLSL = [
    'precision highp float;',
    'uniform vec2 uRes; uniform float uT; uniform float uE[12];',
    'float S; vec2 Q; vec3 C; float KK;',                    // soft union: weight, surface direction, colour, softness
    'float h1(float n){ return fract(sin(n*12.9898)*4375.5453); }',
    'vec2 dirv(float a){ return vec2(sin(a),cos(a)); }',
    'float hitv(float e){ return e>0.?sin(e*3.1416):0.; }',
    'void begin(float k){ S=0.; Q=vec2(0.); C=vec3(0.); KK=k; }',
    'void add(float d, vec2 q, vec3 c){ float w=exp(clamp(-d/KK,-20.,20.)); S+=w; Q+=w*q; C+=w*c; }',
    'void ball(vec2 p, vec2 o, float r, vec3 c){ vec2 v=p-o; add(length(v)-r, v/max(r,.01), c); }',
    'void limb(vec2 p, vec2 a, vec2 b, float ra, float rb, vec3 c){ vec2 pa=p-a, ba=b-a; float t=clamp(dot(pa,ba)/max(dot(ba,ba),1e-4),0.,1.);',
    '  vec2 v=pa-ba*t; float r=mix(ra,rb,t); add(length(v)-r, v/r, c); }',
    'float field(){ return -KK*log(max(S,1e-8)); }',
    'vec3 tint(){ return C/max(S,1e-8); }',
    // Rounded, glowing wax: lit by the bulb below, a window highlight above, light leaking through thin edges.
    'vec3 wax(){ vec2 q=Q/max(S,1e-8); q/=max(1.,length(q)); vec3 c=tint(); float nz=sqrt(max(0.,1.-dot(q,q)));',
    '  vec3 n=vec3(q,nz); vec3 o=c*(.62+.38*nz);',
    '  o+=c*vec3(1.,.75,.45)*.55*max(0.,-n.y); o+=vec3(1.,.5,.2)*.16*(1.-nz);',
    '  o*=1.-.22*max(0.,n.y)*(1.-nz);',
    '  float s=max(0.,dot(n,normalize(vec3(-.42,.62,.66)))); return o+vec3(1.,.93,.82)*(.55*pow(s,46.)+.12*pow(s,8.)); }'
  ].join('\n');

  var DRAW = {}, PULSE = 1500;   // ms a chime pulse lasts
  var R = { cv: null, gl: null, prog: null, def: null, loc: {}, raf: 0, last: 0, t: 0, date: null, at: 0, seen: {}, e: new Float32Array(12) };
  var root = document.documentElement;
  function has(c) { return root.classList.contains(c); }
  function still() { return has('light') || matchMedia('(prefers-reduced-motion: reduce)').matches; }

  function compile(gl, type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  }
  function stop() {   // hand the old canvas's context back: browsers allow only a few at once
    if (R.gl) { var x = R.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    R.gl = null; R.cv = null; root.classList.remove('np-wax');
  }
  function start(cv) {
    stop(); R.cv = cv; R.def = DRAW[cv.getAttribute('data-wax')]; R.loc = {}; R.seen = {};
    var gl = null; if (!R.def) return;
    try { gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    if (!gl) return;
    try {
      var p = gl.createProgram();
      gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, GLSL + '\n' + R.def.main));
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      R.gl = gl; R.prog = p; root.classList.add('np-wax');
    } catch (e) { console.warn('[wax] shader failed', e); cv.style.display = 'none'; return; }
    cv.addEventListener('webglcontextlost', function (e) { if (cv !== R.cv) return; e.preventDefault(); root.classList.remove('np-wax'); });
    cv.addEventListener('webglcontextrestored', function () { if (cv === R.cv) { R.gl = null; start(cv); } });
  }
  function loc(n) { return n in R.loc ? R.loc[n] : (R.loc[n] = R.gl.getUniformLocation(R.prog, n)); }
  var U = {
    f: function (n) { var a = Array.prototype.slice.call(arguments, 1); R.gl['uniform' + a.length + 'f'].apply(R.gl, [loc(n)].concat(a)); },
    v2: function (n, a) { R.gl.uniform2fv(loc(n), a); },
    v4: function (n, a) { R.gl.uniform4fv(loc(n), a); }
  };
  // The core marks a chime hit by putting evp on the hour's [data-h] mark (and again, restarting its animation, on the next
  // hit), so a mark needs a CSS animation: NPWax.MARK_CSS gives class npwx one.
  function pulses(now) {
    var marks = document.querySelectorAll('#analog [data-h], #dial [data-h]'), i, x;
    for (i = 0; i < 12; i++) R.e[i] = 0;
    for (i = 0; i < marks.length; i++) {
      var m = marks[i], h = +m.getAttribute('data-h');
      if (m.classList.contains('evp')) { var a = m.getAnimations ? m.getAnimations()[0] : null; if (a) R.seen[h] = now - (a.currentTime || 0); else if (R.seen[h] == null) R.seen[h] = now; }
      if (R.seen[h] != null) { x = (now - R.seen[h]) / PULSE; if (x < 1) R.e[h] = Math.max(0.001, x); else if (!m.classList.contains('evp') || m.getAnimations) delete R.seen[h]; }
    }
  }
  function draw(now) {
    var gl = R.gl, cv = R.cv; if (!gl || gl.isContextLost() || !cv.clientWidth) return;
    var lite = has('lite'), sc = lite ? 0.6 : Math.min(1.5, window.devicePixelRatio || 1);
    var w = Math.max(64, Math.min(lite ? 320 : 900, Math.round(cv.clientWidth * sc))), h = Math.max(32, Math.round(w * cv.clientHeight / cv.clientWidth));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    pulses(now);
    U.f('uRes', w, h); U.f('uT', R.t + 40); gl.uniform1fv(loc('uE'), R.e);
    if (R.def.set) R.def.set(U, R.date, R.date.getSeconds() + (still() ? 0 : Math.min(1.2, (now - R.at) / 1000)), now);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) {
    if (!R.cv || !R.cv.isConnected) { R.raf = 0; stop(); return; }
    if (still()) { R.raf = 0; return; }
    R.raf = requestAnimationFrame(loop);
    if (now - R.last < (has('lite') ? 48 : 31)) return;
    R.t = (R.t + Math.min(0.25, Math.max(0, now - R.last) / 1000)) % 3600; R.last = now;
    draw(now);
  }
  function tick(date) {
    R.date = date; R.at = performance.now();
    var cv = document.querySelector('#dial canvas[data-wax]'); if (!cv) return;
    if (cv !== R.cv) start(cv);
    if (still()) draw(R.at);
    else if (!R.raf) { R.last = R.at; R.raf = requestAnimationFrame(loop); }
  }
  window.NPWax = {
    shader: function (name, def) { DRAW[name] = def; },
    canvas: function (name) { return '<canvas data-wax="' + name + '" width="64" height="64" style="position:absolute;inset:0;width:100%;height:100%;display:block"></canvas>'; },
    tick: tick,
    still: still,   // true when the wax is at rest (Light performance, reduced motion)
    MARK_CSS: '.npwx.evp { animation: npwx 1.5s linear 1; }\n@keyframes npwx { from { opacity: 0.99; } to { opacity: 1; } }\n'
  };
})();
