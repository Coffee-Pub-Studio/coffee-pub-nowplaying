// Background: Twelve Lamps (own-DOM scene, see engine.js). A late-fifties lounge at night: twelve lava lamps of different heights along a walnut
// sideboard, lighting an atomic-age wallpaper. The room is a still SVG; one WebGL canvas over the lower part of the screen
// draws the lamps, their wax, the light on the wall and the reflections. Without WebGL the room
// gets still SVG lamps.
(function () {
  'use strict';
  var WAX = ['#ff6a1f', '#ffbe2c', '#ff3f82', '#3ce0be'], SHELF = 150;   // SHELF = how far the lamps stand above the bottom edge
  var X = { cv: null, gl: null, raf: 0, last: 0, t: 40, o: null, loc: {} };
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  function wall(W, H) {
    var R = rng(41), s = '', i, y, x, n = 0, top = H - SHELF, step = 210;
    function burst(x, y, r) { var p = '', k; for (k = 0; k < 8; k++) { var a = k * Math.PI / 8, q = k % 2 ? r * 0.62 : r; p += 'M' + (x - Math.sin(a) * q).toFixed(1) + ' ' + (y - Math.cos(a) * q).toFixed(1) + 'L' + (x + Math.sin(a) * q).toFixed(1) + ' ' + (y + Math.cos(a) * q).toFixed(1); }
      var d = ''; for (k = 0; k < 16; k++) { a = k * Math.PI / 8; q = k % 2 ? r * 0.62 : r; d += '<circle cx="' + (x + Math.sin(a) * q).toFixed(1) + '" cy="' + (y + Math.cos(a) * q).toFixed(1) + '" r="' + (k % 2 ? 1.6 : 2.6) + '"/>'; }
      return '<path d="' + p + '" fill="none" stroke="#d9986a" stroke-width="1.3" stroke-opacity=".5"/><g fill="#e8b184" fill-opacity=".62">' + d + '</g>'; }
    function boomerang(x, y, k, turn, c, op) { return '<path transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')rotate(' + turn + ')scale(' + k + ')" d="M-62 30C-70 14 -44 -30 -8 -40C6 -44 14 -38 26 -26C40 -12 62 8 66 26C69 40 54 46 44 36C28 20 14 2 0 -2C-16 -4 -30 20 -42 36C-50 44 -58 40 -62 30Z" fill="' + c + '" fill-opacity="' + op + '"/>'; }
    for (y = 70; y < top + 40; y += step * 0.74, n++) for (x = n % 2 ? 0 : step / 2, i = 0; x < W + step; x += step, i++) {
      var jx = x + (R() - 0.5) * 34, jy = y + (R() - 0.5) * 30, t = (i + n * 2) % 3;
      if (t === 0) s += burst(jx, jy, 40 + R() * 22);
      else { var turn = Math.round(R() * 360), k = 0.62 + R() * 0.35, c = ['#2f8f8c', '#b0483a', '#c98a35', '#7a3f8e'][(i * 3 + n) % 4]; s += boomerang(jx, jy, k, turn, c, 0.26) + '<g transform="translate(5 -6)" fill="none">' + boomerang(jx, jy, k, turn, 'none', 0).replace('/>', ' stroke="#e8b184" stroke-opacity=".38" stroke-width="1.6"/>') + '</g>'; }
    }
    var g = '', gy; for (i = 0; i < 16; i++) { gy = H - 92 + i * 6.2; g += 'M0 ' + gy.toFixed(1); for (x = 0; x < W; x += 260) g += 'q65 ' + (R() * 9 - 4.5).toFixed(1) + ' 130 0t130 0'; }
    var doors = '', dw = W / Math.max(3, Math.round(W / 380)); for (x = dw; x < W - 5; x += dw) doors += '<rect x="' + (x - 1.5).toFixed(1) + '" y="' + (H - 82) + '" width="3" height="82" fill="#120603" fill-opacity=".8"/><rect x="' + (x + 2).toFixed(1) + '" y="' + (H - 82) + '" width="1.2" height="82" fill="#d9986a" fill-opacity=".25"/>';
    for (x = dw / 2; x < W; x += dw) doors += '<circle cx="' + x.toFixed(1) + '" cy="' + (H - 38) + '" r="15" fill="#1c0a05"/><circle cx="' + x.toFixed(1) + '" cy="' + (H - 38) + '" r="15" fill="none" stroke="url(#tlrC)" stroke-width="3.5"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;display:block"><defs>' +
      '<linearGradient id="tlrW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1f33"/><stop offset=".55" stop-color="#1a1a3a"/><stop offset="1" stop-color="#2b1533"/></linearGradient>' +
      '<linearGradient id="tlrS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1c10"/><stop offset="1" stop-color="#5a3019"/></linearGradient><linearGradient id="tlrF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2614"/><stop offset="1" stop-color="#200e07"/></linearGradient>' +
      '<linearGradient id="tlrC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd9b4"/><stop offset=".5" stop-color="#a55a35"/><stop offset="1" stop-color="#5a2414"/></linearGradient>' +
      '<radialGradient id="tlrV" cx=".5" cy=".62" r=".8"><stop offset=".45" stop-color="#05030c" stop-opacity="0"/><stop offset="1" stop-color="#05030c" stop-opacity=".72"/></radialGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#tlrW)"/>' + s + '<rect width="' + W + '" height="' + H + '" fill="url(#tlrV)"/>' +
      '<rect y="' + (top - 26) + '" width="' + W + '" height="26" fill="#0a0410" fill-opacity=".35"/><rect y="' + top + '" width="' + W + '" height="58" fill="url(#tlrS)"/><rect y="' + (top + 57) + '" width="' + W + '" height="2.5" fill="#e0a273" fill-opacity=".6"/>' +
      '<rect y="' + (top + 59) + '" width="' + W + '" height="' + (SHELF - 59) + '" fill="url(#tlrF)"/><path d="' + g + '" fill="none" stroke="#120603" stroke-opacity=".4" stroke-width="1.5"/>' + doors + '<rect y="' + (top + 59) + '" width="' + W + '" height="13" fill="#0a0302" fill-opacity=".55"/></svg>';
  }

  // The same twelve lamps as still SVG, for a screen without WebGL. h1 and place match the shader's.
  function h1(n) { var x = Math.sin(n * 12.9898) * 4375.5453; return x - Math.floor(x); }
  function still(W, H) {
    var s = '', d = '', k, i, LIQ = ['#8f0d4c', '#b22c10', '#4c1284', '#0d3380'];
    for (i = 0; i < 4; i++) d += '<linearGradient id="tlrL' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + LIQ[i] + '"/><stop offset="1" stop-color="' + WAX[i] + '"/></linearGradient><radialGradient id="tlrG' + i + '"><stop offset="0" stop-color="' + WAX[i] + '" stop-opacity=".3"/><stop offset="1" stop-color="' + WAX[i] + '" stop-opacity="0"/></radialGradient>';
    for (k = 0; k < 12; k++) {
      var z = (0.62 + 0.42 * h1(k * 3.7 + 1.3) + 0.1 * (k % 2)) * Math.min(1, W / 1600 + 0.12), x = (k + 0.5 + (h1(k + 5) - 0.5) * 0.22) * W / 12; i = k * 5 % 4;
      s += '<g transform="translate(' + x.toFixed(1) + ' ' + (H - SHELF) + ')scale(' + z.toFixed(3) + ')"><ellipse cy="-205" rx="150" ry="240" fill="url(#tlrG' + i + ')"/><path d="M-41 -96L-21 -330H21L41 -96Z" fill="url(#tlrL' + i + ')"/><path d="M-40 -100C-20 -128 -8 -104 6 -118C20 -130 30 -108 40 -102L41 -94H-41Z" fill="' + WAX[i] + '"/><ellipse cx="-8" cy="-180" rx="13" ry="17" fill="' + WAX[i] + '"/><ellipse cx="7" cy="-262" rx="8" ry="10" fill="' + WAX[i] + '"/>' +
        '<path d="M-47 0C-44 -30 -27 -36 -27 -54C-27 -74 -43 -78 -43 -96H43C43 -78 27 -74 27 -54C27 -36 44 -30 47 0ZM-23 -330L-13 -392Q0 -404 13 -392L23 -330Z" fill="url(#tlrC)"/></g>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;display:block"><defs>' + d + '</defs>' + s + '</svg>';
  }

  var FS = [
    'precision highp float; uniform vec2 uRes; uniform float uT,uW,uB,uSh;',   // uW = units across, uB = units up
    'float h1(float n){ return fract(sin(n*12.9898)*4375.5453); }',
    'vec3 cw(float i){ i=mod(i*5.,4.); return i<.5?vec3(1.,.40,.10):i<1.5?vec3(1.,.72,.16):i<2.5?vec3(1.,.24,.50):vec3(.20,.86,.72); }',
    'vec3 cl(float i){ i=mod(i*5.,4.); return i<.5?vec3(.50,.05,.28):i<1.5?vec3(.62,.15,.06):i<2.5?vec3(.27,.06,.48):vec3(.04,.18,.46); }',
    'float sz(float k){ return (.62+.42*h1(k*3.7+1.3)+.10*mod(k,2.))*min(1.,uW/1600.+.12); }',
    'vec2 place(float k){ float c=uW/12.; return vec2((k+.5+(h1(k+5.)-.5)*.22)*c, sz(k)); }',
    // one lamp in its own units: foot at 0, tip at 400; returns premultiplied colour
    'vec4 lamp(vec2 q,float k,float px){ float x=abs(q.x), y=q.y; if(x>56.||y<-2.||y>404.) return vec4(0.);',
    '  vec3 W=cw(k), L=cl(k); float hw; float part=y<96.?0.:y<330.?1.:2.;',
    '  if(part<.5){ float t=y/96.; hw=t<.56?mix(47.,27.,smoothstep(0.,1.,t/.56)):mix(27.,43.,smoothstep(0.,1.,(t-.56)/.44)); }',
    '  else if(part<1.5) hw=mix(41.,21.,pow((y-96.)/234.,1.15)); else { float t=(y-330.)/70.; hw=mix(23.,13.,t)*sqrt(max(0.,1.-pow(max(0.,(t-.86)/.14),2.))); }',
    '  float a=smoothstep(px,-px,x-hw); if(a<=0.) return vec4(0.); float s=q.x/max(hw,1.); vec3 c;',
    '  if(part!=1.){ float m=.5+.5*s; c=mix(vec3(.30,.11,.06),vec3(.86,.50,.32),smoothstep(0.,.32,m)); c=mix(c,vec3(.42,.18,.10),smoothstep(.36,.72,m)); c=mix(c,vec3(.72,.40,.26),smoothstep(.76,.92,m)*.7);',
    '    c+=vec3(1.,.86,.70)*.75*exp(-pow((m-.30)/.055,2.)); c+=W*.30*(part<.5?smoothstep(50.,96.,y):smoothstep(365.,330.,y)); c*=part<.5?.62+.38*smoothstep(0.,60.,y):1.; c*=.92; return vec4(c*a,a); }',
    '  float S=0.; vec2 Q=vec2(0.); float KK=5.2; float t=(y-96.)/234.;',
    '  for(int i=0;i<6;i++){ float f=float(i)+k*7.; float ph=uT*(.018+h1(f+3.)*.018)+h1(f+7.); float by=212.-cos(ph*6.2831)*104.; float w=mix(41.,21.,(by-96.)/234.); float r=(.24+h1(f+11.)*.24)*w;',
    '    vec2 o=vec2((h1(f+1.)-.5)*w*.95+sin(uT*.17+f)*3.,by); vec2 v=(q-o)*vec2(1.,.88); float g=exp(clamp(-(length(v)-r)/KK,-20.,20.)); S+=g; Q+=g*v/r; }',
    '  float fl=112.+4.*sin(q.x*.09+uT*.25)+3.*sin(q.x*.05-uT*.18); float g=exp(clamp(-(y-fl)/KK,-20.,20.)); S+=g; Q+=g*vec2(0.,clamp(1.+(y-fl)/16.,0.,1.));',
    '  float d=-KK*log(max(S,1e-8)); Q/=max(S,1e-8); Q/=max(1.,length(Q)); float nz=sqrt(max(0.,1.-dot(Q,Q)));',
    '  c=L*(1.15-.45*t)+W*.42*exp(-max(d,0.)/11.)+W*.55*exp(-(y-96.)/40.);',
    '  vec3 b=W*(.64+.36*nz)+W*vec3(1.,.75,.45)*.5*max(0.,-Q.y)+vec3(1.,.93,.82)*.5*pow(max(0.,dot(vec3(Q,nz),normalize(vec3(-.42,.62,.66)))),40.);',
    '  c=mix(c,b,smoothstep(px,-px,d)); c*=1.-.6*abs(s*s*s); c+=vec3(1.)*.20*smoothstep(.15,.02,abs(s+.62)); c+=vec3(1.)*.07*smoothstep(.10,.0,abs(s-.72)); return vec4(c*a,a); }',
    'void main(){ vec2 p=vec2(gl_FragCoord.x/uRes.x*uW, gl_FragCoord.y/uRes.y*uB-uSh); float px=uW/uRes.x; float k=clamp(floor(p.x/(uW/12.)),0.,11.);',
    '  vec2 pl=place(k); float up=p.y>=0.?1.:0.; vec2 q=vec2(p.x-pl.x,up>.5?p.y:-p.y*1.9)/pl.y; vec4 c=lamp(q,k,px/pl.y);',
    '  if(up<.5){ float on=smoothstep(-57.,-55.,p.y); c*=.34*exp(p.y/34.)*on; }',
    '  vec3 g=vec3(0.); for(int j=0;j<12;j++){ float f=float(j); vec2 o=place(f); vec2 v=vec2(p.x-o.x,(p.y-205.*o.y)*.62); float r=length(v)/o.y; float w=.93+.07*sin(uT*.23+f*2.1);',
    '    g+=cw(f)*w*(up>.5?.20*exp(-r/74.):.20*exp(-abs(p.x-o.x)/(46.*o.y))*exp(p.y/40.)*smoothstep(-57.,-55.,p.y)); }',
    '  g*=smoothstep(uB-uSh,uB-uSh-190.,p.y); gl_FragColor=vec4(min(c.rgb+g*(1.-c.a),vec3(1.)),c.a); }'].join('\n');

  function sh(gl, type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); return s; }
  function start() {
    X.gl = null;
    var gl = X.cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); if (!gl) return;
    try {
      var p = gl.createProgram(); gl.attachShader(p, sh(gl, gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, sh(gl, gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      ['uRes', 'uT', 'uW', 'uB', 'uSh'].forEach(function (n) { X.loc[n] = gl.getUniformLocation(p, n); }); X.gl = gl;
    } catch (e) { console.warn('[scene] lounge shader failed', e); X.gl = null; }
  }
  function draw() {
    var gl = X.gl, cv = X.cv, o = X.o; if (!gl || gl.isContextLost() || !cv.clientWidth) return;
    var w = Math.round(Math.min(o.lite ? 720 : 1600, cv.clientWidth * (o.lite ? 0.6 : Math.min(1.5, window.devicePixelRatio || 1)))), h = Math.round(w * cv.clientHeight / cv.clientWidth);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(X.loc.uRes, w, h); gl.uniform1f(X.loc.uT, X.t); gl.uniform1f(X.loc.uW, o.VW); gl.uniform1f(X.loc.uB, 700); gl.uniform1f(X.loc.uSh, SHELF); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) { X.raf = requestAnimationFrame(loop); if (now - X.last < (X.o.lite ? 55 : 32)) return; X.t = (X.t + Math.min(0.25, Math.max(0, now - X.last) / 1000)) % 3600; X.last = now; draw(); }
  function unmount() { cancelAnimationFrame(X.raf); X.raf = 0; if (X.gl) { var x = X.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } X.gl = null; if (X.cv && X.cv.parentNode) X.cv.parentNode.innerHTML = ''; X.cv = null; }
  NPScene.register('lounge', {
    mount: function (host, o) {
      X.o = o; host.innerHTML = wall(Math.round(o.VW), Math.round(o.VH)) + '<canvas style="position:absolute;left:0;bottom:0;width:100%;height:' + (700 / o.VH * 100).toFixed(2) + '%;display:block"></canvas>';
      X.cv = host.lastChild; start();
      if (!X.gl) { host.insertAdjacentHTML('beforeend', still(Math.round(o.VW), Math.round(o.VH))); return; }
      var cv = X.cv;
      cv.addEventListener('webglcontextlost', function (e) { if (cv === X.cv) e.preventDefault(); });
      cv.addEventListener('webglcontextrestored', function () { if (cv === X.cv) { start(); draw(); } });
      if (o.still) draw(); else { X.last = performance.now(); draw(); X.raf = requestAnimationFrame(loop); }
    },
    update: function (o) { if (o) { X.o = o; if (o.still) { cancelAnimationFrame(X.raf); X.raf = 0; draw(); } else if (!X.raf && X.gl) X.raf = requestAnimationFrame(loop); } },
    unmount: unmount
  });
})();
