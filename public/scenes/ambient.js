/* Ambient backgrounds: slow psychedelic swirls and a lava lamp, drawn by a WebGL fragment shader
 * (one full-screen triangle, rendered below screen resolution and scaled up), with a small 2D-canvas
 * fallback for devices without WebGL. Lite mode drops resolution, noise octaves and frame rate.
 *
 *   NPAmbient.mount(host, {id, speed, dim, lite})   host = an empty full-screen element
 *   NPAmbient.update({speed, dim, lite})             change settings without a rebuild
 *   NPAmbient.unmount()
 *
 * speed: 'slow' | 'normal' | 'fast';  dim: 0..1 (0.5 = default look);  lite: boolean.
 */
(function () {
  'use strict';

  var LIST = [
    { id: 'amb-neon', label: 'Neon Swirl' },
    { id: 'amb-psyche', label: 'Psychedelic' },
    { id: 'amb-groove', label: 'Retro Groove' },
    { id: 'amb-lava', label: 'Lava Lamp' },
    { id: 'amb-liquid', label: 'Liquid Light' }
  ];
  var MODE = { 'amb-neon': 0, 'amb-psyche': 1, 'amb-groove': 2, 'amb-lava': 3, 'amb-liquid': 4 };
  var SPEED = { slow: 0.5, normal: 1, fast: 1.9 };

  // ---------------------------------------------------------------- shaders
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

  var FS_COMMON = [
    'uniform vec2 uRes; uniform float uT; uniform float uB;',
    'float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }',
    'float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }',
    'float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);',
    '  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x), u.y); }',
    'float fbm(vec2 p){ float v=0., a=.5; mat2 m=mat2(1.6,1.2,-1.2,1.6);',
    '  for(int i=0;i<OCT;i++){ v+=a*noise(p); p=m*p+vec2(3.1,1.7); a*=.5; } return v/(1.-pow(.5,float(OCT))); }',
    'vec3 hue(float h){ return clamp(abs(fract(h+vec3(0.,2./3.,1./3.))*6.-3.)-1.,0.,1.); }',
    'vec2 rot(vec2 d,float a){ float c=cos(a), s=sin(a); return vec2(c*d.x-s*d.y, s*d.x+c*d.y); }'
  ].join('\n');

  // Each mode sets vec3 col from uv (short side = 1, centred) and t (scaled time in seconds).
  var FS_MODE = [
    // 0 Neon Swirl: marbled rainbow ink with two slow vortices.
    [
      'vec3 pal(vec2 uv,float t){',
      '  vec2 p=uv*1.5;',
      '  vec2 c1=vec2(sin(t*.031)*.55, cos(t*.023)*.3), c2=vec2(cos(t*.019+2.)*.6, sin(t*.027+1.)*.35);',
      '  vec2 d=p-c1; float r=dot(d,d); p=c1+rot(d,3.2*exp(-r*4.)*sin(t*.05+.6));',
      '  d=p-c2; r=dot(d,d); p=c2+rot(d,-2.8*exp(-r*3.5)*cos(t*.04));',
      '  float s=t*.045;',
      '  vec2 q=vec2(fbm(p+vec2(0.,s)), fbm(p+vec2(5.2,1.3)-s));',
      '  vec2 w=vec2(fbm(p+2.6*q+vec2(1.7,9.2)+s*1.3), fbm(p+2.6*q+vec2(8.3,2.8)-s));',
      '  float v=fbm(p+2.4*w);',
      '  float h=v*3.1+length(q)*.9+t*.012;',
      '  vec3 c=hue(h);',
      '  c=mix(c,vec3(1.),.10*smoothstep(.55,1.,fract(h*2.)));',
      '  return c*(.80+.25*v);',
      '}'
    ].join('\n'),
    // 1 Psychedelic: warped contour bands with dark outlines that slowly ripple outward.
    [
      'vec3 pc(float i){ i=mod(i,7.);',
      '  if(i<1.) return vec3(.42,.08,.72); if(i<2.) return vec3(1.,.25,.78); if(i<3.) return vec3(.12,.95,.55);',
      '  if(i<4.) return vec3(1.,.52,.08); if(i<5.) return vec3(.98,.94,.62); if(i<6.) return vec3(.2,.55,1.); return vec3(.25,.09,.05); }',
      'vec3 pal(vec2 uv,float t){',
      '  vec2 p=uv*1.25; float s=t*.03;',
      '  vec2 q=vec2(fbm(p+vec2(s*.8,s*.5)), fbm(p+vec2(3.1,7.4)-s*.6));',
      '  float v=fbm(p*1.1+1.8*q+vec2(s*.3,-s*.2));',
      '  float b=v*22.+t*.12;',
      '  float id=floor(b), f=fract(b), e=min(f,1.-f);',
      '  float aa=clamp(16./min(uRes.x,uRes.y),.04,.2);',
      '  vec3 c=mix(pc(id),pc(id+1.),step(.5,f));',
      '  return mix(vec3(.04,.02,.05),c,smoothstep(aa*.3,aa*1.3,e));',
      '}'
    ].join('\n'),
    // 2 Retro Groove: soft pastel 70s waves, slowly undulating.
    [
      'vec3 pc(float i){ i=mod(i,8.);',
      '  if(i<1.) return vec3(.97,.64,.42); if(i<2.) return vec3(.96,.70,.78); if(i<3.) return vec3(.99,.84,.79);',
      '  if(i<4.) return vec3(1.,.97,.94); if(i<5.) return vec3(.73,.71,.86); if(i<6.) return vec3(.69,.82,.92);',
      '  if(i<7.) return vec3(1.,.97,.94); return vec3(.93,.62,.72); }',
      'vec3 pal(vec2 uv,float t){',
      '  vec2 p=uv; float s=t*.05;',
      '  float w=sin(p.x*2.4+s*1.3+sin(p.y*2.1-s)*1.5)*.26',
      '        +sin(p.x*3.9-s*.9+p.y*1.4)*.13',
      '        +(fbm(p*1.1+vec2(s*.35,-s*.2))-.5)*.75;',
      '  float b=(p.y+w+p.x*.35)*(8.5+2.5*sin(p.x*.9+s*.4))+s*1.6;',
      '  float id=floor(b), f=fract(b);',
      '  float aa=clamp(22./min(uRes.x,uRes.y),.03,.2);',
      '  return mix(pc(id),pc(id+1.),smoothstep(1.-aa,1.,f));',
      '}'
    ].join('\n'),
    // 3 Lava Lamp: warm wax blobs rising, merging and sinking in a glowing tube.
    [
      'vec3 pal(vec2 uv,float t){',
      '  vec2 ex=.5*uRes/min(uRes.x,uRes.y);',
      '  vec2 p=uv+(vec2(noise(uv*3.+t*.05),noise(uv*3.+7.-t*.05))-.5)*.05;',
      '  float fld=0.;',
      '  for(int i=0;i<NB;i++){ float fi=float(i);',
      '    float ph=t*(.018+h1(fi+3.)*.016)+h1(fi+7.);',
      '    vec2 c=vec2((h1(fi)-.5)*ex.x*1.5+sin(t*.05*(1.+fi*.17)+fi*2.)*.08*ex.x, -cos(ph*6.2831)*ex.y*1.05);',
      '    float r=(.07+h1(fi+11.)*.07)*(1.+.25*sin(t*.07+fi));',
      '    vec2 d=p-c; fld+=r*r/(dot(d,d)+1e-4); }',
      '  fld+=smoothstep(-ex.y*.6,-ex.y*1.08,p.y)*1.3+smoothstep(ex.y*.8,ex.y*1.1,p.y)*1.1;',
      '  float g=uv.y/ex.y*.5+.5;',
      '  vec3 bg=mix(vec3(.55,.06,.22),vec3(.10,.02,.20),g);',
      '  bg+=vec3(1.,.35,.12)*clamp(fld*.18,0.,.45);',
      '  bg*=1.-.35*pow(abs(uv.x/ex.x),2.);',
      '  float aa=clamp(6./min(uRes.x,uRes.y),.01,.08)*4.;',
      '  float inside=smoothstep(1.-aa,1.+aa,fld);',
      '  vec3 wax=mix(vec3(.93,.20,.12),vec3(1.,.58,.16),smoothstep(1.,2.4,fld));',
      '  wax*=.9+.15*smoothstep(-ex.y,ex.y,-uv.y);',
      '  return mix(bg,wax,inside);',
      '}'
    ].join('\n'),
    // 4 Liquid Light: calm oil-projector glow in deep blues, teal and violet.
    [
      'vec3 pal(vec2 uv,float t){',
      '  vec2 p=uv*1.3; float s=t*.03;',
      '  vec2 q=vec2(fbm(p+vec2(s,0.)), fbm(p+vec2(4.,2.)-s));',
      '  vec2 w=vec2(fbm(p+2.*q+vec2(1.3,-s)), fbm(p+2.*q+vec2(s,5.1)));',
      '  float v=fbm(p+2.2*w);',
      '  vec3 c=mix(vec3(.03,.06,.2),vec3(0.,.62,.72),smoothstep(.3,.62,v));',
      '  c=mix(c,vec3(.55,.24,.9),.85*smoothstep(.2,.6,q.x*q.y*2.2));',
      '  c+=vec3(1.,.45,.68)*.7*pow(smoothstep(.5,.75,v),2.);',
      '  return c;',
      '}'
    ].join('\n')
  ];

  var OCTS = [[4, 3], [3, 2], [3, 2], [2, 2], [4, 3]]; // noise octaves per mode [full, lite]

  function fragSrc(mode, lite, hp) {
    return [
      'precision ' + (hp ? 'highp' : 'mediump') + ' float;',
      '#define OCT ' + OCTS[mode][lite ? 1 : 0],
      '#define NB ' + (lite ? 6 : 8),
      FS_COMMON,
      FS_MODE[mode],
      'void main(){ vec2 uv=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y);',
      '  vec3 c=pal(uv,uT);',
      '  gl_FragColor=vec4(c*uB,1.); }'
    ].join('\n');
  }

  // ---------------------------------------------------------------- state
  var S = {
    host: null, cv: null, gl: null, ctx2: null, img: null, id: '', mode: 0,
    speed: 1, bright: 0.6, lite: false, raf: 0, last: 0, t: 0, progs: {}, prog: null, buf: null,
    hp: false, lost: false, rsT: 0
  };

  function brightFromDim(d) { d = (d == null || !isFinite(+d)) ? 0.5 : Math.max(0, Math.min(1, +d)); return 1 - 0.8 * d; }

  function sizeCanvas() {
    if (!S.cv) return;
    var W = window.innerWidth, H = window.innerHeight, sc, maxPix;
    if (S.gl) { sc = S.lite ? 0.34 : 0.5; maxPix = S.lite ? 260000 : 560000; }
    else { sc = 1 / 10; maxPix = 16000; }
    var w = Math.max(32, Math.round(W * sc)), h = Math.max(32, Math.round(H * sc));
    var k = Math.sqrt(maxPix / (w * h)); if (k < 1) { w = Math.round(w * k); h = Math.round(h * k); }
    if (S.cv.width !== w || S.cv.height !== h) { S.cv.width = w; S.cv.height = h; S.img = null; }
    if (S.gl) S.gl.viewport(0, 0, w, h);
  }
  function onResize() { clearTimeout(S.rsT); S.rsT = setTimeout(function () { sizeCanvas(); if (S.still) render(); }, 200); }

  function compile(gl, type, src) {
    var sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { var e = gl.getShaderInfoLog(sh); gl.deleteShader(sh); throw new Error(e); }
    return sh;
  }
  function program(mode) {
    var key = mode + (S.lite ? 'L' : 'F');
    if (S.progs[key]) return S.progs[key];
    var gl = S.gl, p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fragSrc(mode, S.lite, S.hp)));
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var o = { p: p, res: gl.getUniformLocation(p, 'uRes'), t: gl.getUniformLocation(p, 'uT'), b: gl.getUniformLocation(p, 'uB') };
    S.progs[key] = o; return o;
  }
  function initGL() {
    var gl = null, opts = { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'low-power' };
    try { gl = S.cv.getContext('webgl', opts) || S.cv.getContext('experimental-webgl', opts); } catch (e) { gl = null; }
    if (!gl) return false;
    S.gl = gl;
    var f = gl.getShaderPrecisionFormat && gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    S.hp = !!(f && f.precision > 0);
    S.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, S.buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    S.progs = {};
    try { S.prog = program(S.mode); } catch (e) { if (window.console) console.warn('[ambient] shader failed, using 2D fallback', e); S.gl = null; return false; }
    return true;
  }

  // ---------------------------------------------------------------- 2D fallback (cheap sine-plasma versions)
  var PAL2 = {
    1: [[107, 20, 184], [255, 64, 199], [31, 242, 140], [255, 133, 20], [250, 240, 158], [51, 140, 255], [64, 23, 13]],
    2: [[247, 163, 107], [245, 179, 199], [252, 214, 201], [255, 247, 240], [186, 181, 219], [176, 209, 235], [255, 247, 240], [237, 158, 184]]
  };
  function hsv(h) {
    h = h - Math.floor(h);
    var r = Math.abs(h * 6 - 3) - 1, g = 2 - Math.abs(h * 6 - 2), b = 2 - Math.abs(h * 6 - 4);
    return [Math.max(0, Math.min(1, r)) * 255, Math.max(0, Math.min(1, g)) * 255, Math.max(0, Math.min(1, b)) * 255];
  }
  function draw2D(t) {
    var cv = S.cv, w = cv.width, h = cv.height, c = S.ctx2;
    if (!S.img) S.img = c.createImageData(w, h);
    var d = S.img.data, m = Math.min(w, h), B = S.bright, mode = S.mode, i = 0, x, y, u, v, wx, wy, f, col, id, s = t * 0.05;
    var balls = [];
    if (mode === 3) for (var k = 0; k < 6; k++) {
      var ph = t * (0.018 + ((k * 0.37) % 1) * 0.016) + k * 0.61;
      balls.push([((k * 0.53) % 1 - 0.5) * (w / m) * 0.75, -Math.cos(ph * 6.2831) * 0.52, 0.08 + ((k * 0.29) % 1) * 0.06]);
    }
    for (y = 0; y < h; y++) {
      v = (h * 0.5 - y) / m;
      for (x = 0; x < w; x++) {
        u = (x - w * 0.5) / m;
        if (mode === 3) {
          f = 0; for (var b = 0; b < balls.length; b++) { var dx = u - balls[b][0], dy = v - balls[b][1]; f += balls[b][2] * balls[b][2] / (dx * dx + dy * dy + 1e-4); }
          if (v < -0.4) f += (-0.4 - v) * 12;
          var g = v + 0.5;
          col = f > 1 ? [255, 90 + Math.min(1, (f - 1) / 3) * 100, 40] : [140 - g * 110 + f * 60, 15 + f * 30, 55 - g * 5];
        } else {
          wx = u * 1.6 + 0.6 * Math.sin(v * 2.3 + s * 1.7) + 0.3 * Math.sin(v * 4.1 - s * 1.3 + u * 2);
          wy = v * 1.6 + 0.6 * Math.sin(u * 2.1 - s * 1.1) + 0.3 * Math.cos(u * 3.7 + s * 1.5);
          f = 0.5 + 0.25 * (Math.sin(wx * 2.1 + s * 0.7) + Math.sin(wy * 1.9 - s * 0.6));
          if (mode === 0) col = hsv(f * 2.4 + s * 0.2);
          else if (mode === 1) { f = f * 9 + t * 0.09; id = Math.floor(f); col = PAL2[1][((id % 7) + 7) % 7]; if (f - id < 0.08 || f - id > 0.92) col = [13, 5, 15]; }
          else if (mode === 2) { f = (v + 0.3 * Math.sin(u * 2.2 + s * 1.3 + Math.sin(v * 1.8 - s) * 1.3) + u * 0.35) * 7.5 + s * 1.6; id = Math.floor(f); col = PAL2[2][((id % 8) + 8) % 8]; }
          else col = [5 + f * 60 + Math.max(0, f - 0.6) * 300, 10 + f * 110, 33 + f * 140];
        }
        d[i++] = col[0] * B; d[i++] = col[1] * B; d[i++] = col[2] * B; d[i++] = 255;
      }
    }
    c.putImageData(S.img, 0, 0);
  }

  // ---------------------------------------------------------------- loop
  function frame(ts) {
    S.raf = requestAnimationFrame(frame);
    var fps = S.gl ? (S.lite ? 20 : 30) : (S.lite ? 8 : 12);
    if (S.last && ts - S.last < 1000 / fps - 2) return;
    var dt = S.last ? Math.min(0.25, (ts - S.last) / 1000) : 0; S.last = ts;
    S.t += dt * S.speed;
    if (S.t > 36000) S.t -= 36000; // keep the shader's time small enough for mediump-only devices
    render();
  }
  function render() {
    if (S.gl) {
      if (S.lost) return;
      var gl = S.gl, p = S.prog; gl.useProgram(p.p);
      gl.uniform2f(p.res, S.cv.width, S.cv.height); gl.uniform1f(p.t, S.t + 40); gl.uniform1f(p.b, S.bright);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else if (S.ctx2) draw2D(S.t + 40);
  }

  function build() {
    var cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    S.host.innerHTML = ''; S.host.appendChild(cv); S.cv = cv; S.gl = null; S.ctx2 = null; S.img = null; S.lost = false;
    var force2d = /(?:^|[?&])amb2d=1/.test(location.search);
    if (force2d || !initGL()) {
      if (!force2d && cv.getContext('webgl')) { // a failed shader leaves a GL context on this canvas: start over
        cv = document.createElement('canvas'); cv.style.cssText = S.cv.style.cssText; S.host.innerHTML = ''; S.host.appendChild(cv); S.cv = cv;
      }
      S.ctx2 = cv.getContext('2d');
    }
    // Only this canvas's own events count: unmount() deliberately loses the old canvas's context, and that
    // "lost" event arrives a moment later, after the new canvas is up (it used to freeze the new one).
    cv.addEventListener('webglcontextlost', function (e) { if (cv !== S.cv) return; e.preventDefault(); S.lost = true; });
    cv.addEventListener('webglcontextrestored', function () { if (cv !== S.cv || !S.host) return; build(); render(); });
    sizeCanvas();
  }

  function apply(o) {
    o = o || {};
    if (o.speed != null) S.speed = SPEED[o.speed] != null ? SPEED[o.speed] : (isFinite(+o.speed) ? +o.speed : 1);
    if (o.dim !== undefined) S.bright = brightFromDim(o.dim);
    var lite = o.lite != null ? !!o.lite : S.lite, rebuildProg = lite !== S.lite;
    S.lite = lite;
    if (o.id && MODE[o.id] != null && o.id !== S.id) { S.id = o.id; S.mode = MODE[o.id]; rebuildProg = true; }
    if (rebuildProg && S.gl) { try { S.prog = program(S.mode); } catch (e) { build(); } sizeCanvas(); }
    // still (Light performance mode): one frame, no animation loop.
    if (o.still != null) S.still = !!o.still;
    if (S.still) { if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; render(); }
    else if (S.host && !S.raf) { S.last = 0; S.raf = requestAnimationFrame(frame); }
  }

  function mount(host, o) {
    if (!host) return;
    o = o || {};
    var fresh = host !== S.host || !S.cv || !S.cv.parentNode;
    if (fresh) { S.host = host; S.id = o.id && MODE[o.id] != null ? o.id : 'amb-neon'; S.mode = MODE[S.id]; S.lite = !!o.lite; build(); }
    apply(o);
    window.removeEventListener('resize', onResize); window.addEventListener('resize', onResize);
    render();
  }
  function unmount() {
    if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0;
    window.removeEventListener('resize', onResize);
    if (S.gl) { var ext = S.gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); }
    if (S.host) S.host.innerHTML = '';
    S.host = null; S.cv = null; S.gl = null; S.ctx2 = null; S.img = null; S.progs = {}; S.prog = null; S.id = '';
  }

  // Scene engine hookup (public/scenes/engine.js): one own-DOM scene per id, all sharing this renderer.
  function optsFrom(E) {
    var d = (E && E.d) || {}, k = (E && E.key) || 'np';
    return { id: E && E.id, speed: d[k + 'AmbSpeed'] || 'normal', dim: d[k + 'BgDim'] != null ? d[k + 'BgDim'] : 0.5, lite: !!(E && E.lite), still: !!(E && E.still) };
  }
  if (window.NPScene && window.NPScene.register) {
    LIST.forEach(function (x) {
      window.NPScene.register(x.id, {
        mount: function (host, E) { mount(host, optsFrom(E)); },
        update: function (E) { apply(optsFrom(E)); },
        unmount: unmount
      });
    });
  }

  window.NPAmbient = {
    list: LIST,
    ids: LIST.map(function (x) { return x.id; }),
    has: function (id) { return MODE[id] != null; },
    mount: mount,
    update: apply,
    unmount: unmount,
    // For screenshots/tests: jump the clock and draw one frame.
    _seek: function (t) { S.t = t; render(); },
    _info: function () { return { webgl: !!S.gl, highp: S.hp, w: S.cv && S.cv.width, h: S.cv && S.cv.height, id: S.id }; }
  };
})();
