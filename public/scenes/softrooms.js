// Background: Soft Corners. One rounded opening inside another, like walls standing in front of each other, each with a
// hidden light behind its edge. The openings slide very slowly and the light drifts through four moods.
// Drawn by one small WebGL shader at reduced size; without WebGL it is a still picture made of plain boxes.
(function () {
  // five colours each: nearest wall first, farthest light last
  var MOOD = [
    ['#152033', '#4b3150', '#a8475a', '#f08a5f', '#ffe2b4'],   // apricot
    ['#1c1a2c', '#1f4560', '#2b8a98', '#86d6bd', '#f3f7d2'],   // lagoon
    ['#122a33', '#27506b', '#8a6f93', '#f09a94', '#ffe7d8'],   // first light
    ['#122a2b', '#3a5a4c', '#a87a45', '#efbb5c', '#fff3c4']];  // honey
  var HOLD = 90, FADE = 25;   // seconds
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  // By the wall clock, so every screen in the house shows the same light.
  function colours() {
    var n = MOOD.length, p = Date.now() / 1000 / HOLD % n, i = Math.floor(p), f = Math.max(0, ((p % 1) * HOLD - (HOLD - FADE)) / FADE); f = f * f * (3 - 2 * f);
    var a = MOOD[i], b = MOOD[(i + 1) % n], o = [];
    for (var k = 0; k < 5; k++) { var x = rgb(a[k]), y = rgb(b[k]); for (var j = 0; j < 3; j++) o.push(x[j] + (y[j] - x[j]) * f); }
    return o;
  }
  var FS = 'precision highp float;uniform vec2 R;uniform float T;uniform vec3 C[5];\n' +
    'vec3 pal(float x){x=clamp(x,0.,1.)*4.;vec3 c=mix(C[0],C[1],clamp(x,0.,1.));c=mix(c,C[2],clamp(x-1.,0.,1.));c=mix(c,C[3],clamp(x-2.,0.,1.));return mix(c,C[4],clamp(x-3.,0.,1.));}\n' +
    'float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}\n' +
    'float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n' +
    'void main(){float m=min(R.x,R.y);vec2 p=(gl_FragCoord.xy-.5*R)/m,h=.5*R/m;vec3 c=pal(0.)*(.78+.3*(p.y+.5));\n' +
    ' for(int i=0;i<6;i++){float k=float(i),s=1.-.075-k*.152,u=k/5.;\n' +
    '  vec2 o=vec2(.055*h.x*k*.55+.016*k*sin(T*.047+k*.5),.012*k+.011*k*cos(T*.039+k*.7));\n' +
    '  float r=min(.24*pow(s,.75),h.x*s),d=box(p-o,h*s,r),g=.86+.14*sin(T*.21-k*.95);\n' +
    '  vec3 n=pal((k+1.)/6.),l=pal((k+2.35)/6.);\n' +
    '  if(d>0.){c+=l*.09*g*exp(-d/.014)+l*.04*g*exp(-d/.08);}\n' +      // a little light creeps round the edge
    '  else{float lit=dot(normalize(p-o+1e-4),vec2(.25,-.97))*.5+.5;\n' +
    '   c=mix(n*.86,l*1.04,(.32+.62*mix(.55,1.,lit))*g*exp(d/(.05+.05*lit)));\n' +   // the hidden light washes the next wall
    '   c*=1.-.34*exp(d/.0045);}\n' +                                      // the thickness of the wall
    ' }\n c+=(hash(gl_FragCoord.xy+fract(T))-.5)/110.;gl_FragColor=vec4(c,1.);}';
  var S = {};
  function still(host) {
    var C = MOOD[0], x = '', i; for (i = 0; i < 5; i++) { var s = 92.5 - i * 17; x += '<div style="position:absolute;left:' + (50 - s / 2 + i * 1.6) + '%;top:' + (50 - s / 2) + '%;width:' + s + '%;height:' + s + '%;border-radius:' + (22 - i * 3) + 'vmin;background:' + C[Math.min(4, i + 1)] + ';box-shadow:inset 0 0 9vmin ' + C[Math.min(4, i + 2)] + '"></div>'; }
    host.style.background = C[0]; host.innerHTML = x;
  }
  function draw() {
    var gl = S.gl; if (!gl) return; var t = (performance.now() - S.t0) / 1000 + 6;
    gl.uniform2f(S.R, S.cv.width, S.cv.height); gl.uniform1f(S.T, t); gl.uniform3fv(S.C, colours()); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(ts) { S.raf = requestAnimationFrame(loop); if (document.hidden || ts - S.last < (S.lite ? 180 : 66)) return; S.last = ts; draw(); }
  NPScene.register('softrooms', {
    light: true,
    mount: function (host, o) {
      var cv = document.createElement('canvas'), gl = null, q = Math.min(1, (o.lite ? 540 : 900) / Math.min(o.W, o.H));
      cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; cv.width = Math.round(o.W * q); cv.height = Math.round(o.H * q);
      try { gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true }); } catch (e) { }
      if (!gl) return still(host);
      function sh(k, s) { var x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error('[softrooms] ' + gl.getShaderInfoLog(x)); return x; }
      var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return still(host);
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); gl.viewport(0, 0, cv.width, cv.height);
      S = { gl: gl, cv: cv, R: gl.getUniformLocation(pr, 'R'), T: gl.getUniformLocation(pr, 'T'), C: gl.getUniformLocation(pr, 'C'), t0: performance.now(), last: 0, lite: o.lite, raf: 0 };
      cv.addEventListener('webglcontextlost', function () { if (S.cv === cv) { cancelAnimationFrame(S.raf); S = {}; still(host); } });
      host.appendChild(cv); draw(); if (!o.still) S.raf = requestAnimationFrame(loop);
    },
    unmount: function () { var x = S.gl && S.gl.getExtension('WEBGL_lose_context'); cancelAnimationFrame(S.raf); S = {}; if (x) x.loseContext(); },
    update: function () { }
  });
})();
