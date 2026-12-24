// Background: Moonlit Ocean. The Ocean theme's view of the open sea, painted: a lighthouse on a rocky headland, broken cloud
// passing the full moon, and long swells coming in under it. Every so often a whale comes up in the moonlight, and it always
// does on the hour, together with the clock's chime.
// The land, the moon and the wave and cloud tiles are pictures (themes/art/ocean-night-*.webp, tools/ocean-art/night.py). The
// water and the clouds are worked out live from the two tiles by one small WebGL shader; without WebGL a still picture of them
// (ocean-night-still.webp) stands in, with a moving glitter on it.
(function () {
  'use strict';
  var ART = '/themes/art/ocean-night-', V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''), F = 1100, CAM = 14, LAMP = { x: -594.8, y: -187.1, X: -93, D: 172 };
  // The land pictures: where each sits, in units from the point on the horizon straight ahead.
  var LAND = [-1160, -262, 1010, 512], STACK = [330, -110, 390, 230];
  var VS = 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}';
  var FS = 'precision highp float;varying vec2 v;uniform vec4 uV;uniform vec2 uC;uniform float uT;uniform vec3 uM;uniform vec2 uB;uniform vec4 uL,uK;uniform sampler2D tW,tC,tL,tK;\n' +
    'const float F=1100.,CAM=14.;\n' +
    'vec3 sky(vec3 r){float e=clamp(r.z,0.,1.);vec3 c=mix(vec3(.050,.108,.205),vec3(.0052,.0135,.040),1.-exp(-e*4.6));float m=max(dot(r,uM),0.);return c+vec3(.62,.74,1.)*(.10*pow(m,14.)+.16*pow(m,90.));}\n' +
    'vec4 clouds(vec3 r){float e=r.z;vec2 p=r.xy/(e+.085)*.115+vec2(uT*.0011,0.);vec3 a=texture2D(tC,p).rgb;float g=texture2D(tC,p*3.1+vec2(uT*.0016,.3)).g;\n' +
    ' float ang=acos(clamp(dot(r,uM),-1.,1.));float n=a.r*.80+(g-.5)*.34;float d=smoothstep(.34,.86,n+.05-.10*exp(-ang*7.));d*=smoothstep(.0,.07,e);\n' +
    ' vec2 q=uM.xy/(uM.z+.085)*.115+vec2(uT*.0011,0.)-p;float o=texture2D(tC,p+q/(length(q)+.02)*.022).b;\n' +
    ' float thin=exp(-d*2.3),glow=.95*exp(-ang*8.5)+.20*exp(-ang*2.6)+.035;vec3 c=vec3(.0085,.017,.040)+vec3(.56,.76,1.)*glow*(.18+1.15*thin)*(.55+.9*clamp(a.r-o+.42,0.,1.));\n' +
    ' return vec4(c,min(d*.93,.93-.42*exp(-ang*16.)));}\n' +
    'vec3 wave(vec2 p,vec2 k,float a,float ph){float w=sqrt(9.8*length(k)),h=dot(p,k)+uT*w+ph,s=sin(h);float c=cos(h);return vec3(a*c*k*(1.+.55*s),a*(s+.27*s*s));}\n' +
    'vec3 swell(vec2 p){return wave(p,vec2(.030,.150),.60,0.)+wave(p,vec2(-.075,.205),.27,2.)+wave(p,vec2(.17,.31),.13,4.4)+wave(p,vec2(-.33,.42),.065,1.1);}\n' +
    'vec3 tex(vec2 p,float s){return (texture2D(tW,p*s).rgb-.5)*2.;}\n' +
    'vec4 land(sampler2D t,vec4 b,vec2 s){vec2 u=(s-b.xy)/b.zw;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return texture2D(t,vec2(u.x,u.y));}\n' +
    // the lighthouse beam as we see it: r = metres out from the lamp, read back from where the pixel falls along it
    'float beam(vec2 s,float an){float ca=cos(an),sa=sin(an);vec2 o=F*vec2(-93.,-29.2)/172.;float R=sa<0.?min(300.,-136./sa):300.;vec2 e=F*vec2(-93.+R*ca,-29.2)/(172.+R*sa)-o;float L=length(e);if(L<1.)return 0.;e/=L;vec2 q=s-o;float a=dot(q,e);if(a<0.)return 0.;vec2 m=o+e*a;\n' +
    ' float r=abs(ca)>abs(sa)*.6?(m.x*172.+F*93.)/(F*ca-m.x*sa):(F*29.2/max(.01,-m.y)-172.)/sa;if(r<0.||r>R+60.)r=R+60.;float w=(.55+.020*r)*F/max(30.,172.+r*sa),k=dot(q,vec2(-e.y,e.x))/w;return exp(-k*k*1.6)*exp(-r/85.)*min(1.,L/60.)*(1.-smoothstep(R*.55,R,r));}\n' +
    'float grain(){return (fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;}\n' +
    'void main(){vec2 s=vec2(v.x*.5+.5,.5-v.y*.5)*uV.xy-uC;vec3 V=normalize(vec3(s.x,F,-s.y));\n' +
    ' if(s.y<0.){vec4 c=clouds(V);vec3 k=pow(1.-exp(-c.rgb*1.7),vec3(1./2.2));float b=beam(s,uB.x)+beam(s,uB.x+3.14159);gl_FragColor=vec4(k*c.a+vec3(1.,.86,.60)*b*.50+grain(),c.a);return;}\n' +
    ' float z=max(s.y,.35),d=F*CAM/z;vec2 p=vec2(s.x*d/F,d);float far=smoothstep(60.,700.,d),h=0.;\n' +
    ' for(int i=0;i<3;i++){h=mix(h,swell(p).z*(1.-far),.75);d=F*(CAM-h)/z;p=vec2(s.x*d/F,d);}\n' +
    ' vec3 w=swell(p)*(1.-.75*far);mat2 R=mat2(.86,.51,-.51,.86);\n' +
    ' vec3 a=tex(p+vec2(uT*.5,uT*1.9),1./41.),b=tex(R*p+vec2(-uT*.9,uT*1.1),1./17.3),c=tex(p*R+vec2(uT*.5,uT*.7),1./6.1),e=tex(p+vec2(-uT*.25,uT*.45),1./2.3);\n' +
    ' vec2 sl=w.xy+a.xy*.17+(R*b.xy)*.15+(c.xy*R)*.12*(1.-.6*far)+e.xy*.07*(1.-smoothstep(30.,140.,d));\n' +
    ' float gust=.72+.56*texture2D(tC,p*.0016+uT*.0008).b;sl*=gust;\n' +
    ' vec3 N=normalize(vec3(-sl,1.)),r=reflect(V,N);r.z=abs(r.z)+.01;r=normalize(r);float cs=max(dot(-V,N),.02),fr=.02+.90*pow(1.-cs,5.)/(1.+2.2*far);\n' +
    ' vec4 l=max(land(tL,uL,s),land(tK,uK,s));vec2 j=s+vec2(sl.x*70.,abs(sl.y)*30.)*smoothstep(0.,60.,s.y);l.g=.8*max(land(tL,uL,j).g,land(tK,uK,j).g);float hh=w.z+a.z*.35;\n' +
    ' vec3 col=vec3(.0022,.0085,.0175)+vec3(.002,.021,.027)*clamp(hh*.5+.42,0.,1.4)*gust;vec3 sk=sky(r);vec4 cl=clouds(r);sk=mix(sk,cl.rgb,cl.a*.55);\n' +
    ' col=mix(col,sk*(1.-.86*l.g),fr);\n' +
    ' vec3 H=normalize(uM-V);vec2 need=-H.xy/H.z;float v2=.0011+.011*smoothstep(25.,420.,d);vec2 q=sl-need;float sp=exp(-dot(q,q)/(2.*v2))/(v2*620.);\n' +
    ' float veil=1.-.55*uB.y;col+=vec3(1.,.97,.90)*sp*fr*(3.4+6.*smoothstep(200.,40.,d))*(1.-l.g)*veil;\n' +
    ' float lace=texture2D(tC,R*p*.055+vec2(uT*.004,0.)).g*.6+texture2D(tC,p*.21).g*.4;float surge=.5+.5*sin(uT*.55+p.x*.11+p.y*.05);\n' +
    ' float shore=smoothstep(.86-.26*surge,1.16,l.r+(lace-.5)*1.3)+.75*smoothstep(.72,.95,l.r)*(.45+.55*surge);\n' +
    ' float cap=smoothstep(1.02,1.75,a.z*.95+b.z*.42+w.z*.55+(lace-.5)*1.1)*(1.-far);float fo=clamp(shore*.75+cap*.55,0.,1.);\n' +
    ' col=mix(col,vec3(.21,.29,.41)*(.55+.9*clamp(-sl.x+.5,0.,1.)),fo);\n' +
    ' vec2 lp=p-vec2(-93.,172.);float az=atan(lp.y,lp.x),rr=length(lp);for(int i=0;i<2;i++){float g=mod(az-uB.x-float(i)*3.14159+3.14159,6.28318)-3.14159;col+=vec3(1.,.80,.46)*exp(-g*g*260.)*exp(-rr/120.)*(.018+.16*fo+.10*clamp(sl.x*lp.x/rr+sl.y*lp.y/rr,0.,1.))*(1.-l.g);}\n' +
    ' col=mix(col,vec3(.050,.108,.205)+vec3(.62,.74,1.)*.17*exp(-abs(s.x-uM.x/uM.y*F)*.0042),.80*exp(-s.y*.10));\n' +
    ' gl_FragColor=vec4(pow(1.-exp(-col*1.7),vec3(1./2.2))+grain(),1.);}';

  // One WebGL canvas for the life of the page: the engine rebuilds a scene often (resize, settings), and contexts are scarce.
  var G = null;
  function start() {
    if (G) return G; G = { ok: false, ready: 0, wait: [] };
    if (/(?:^|[?&])amb2d=1/.test(location.search)) return G;
    var cv = document.createElement('canvas'), gl; G.cv = cv;
    try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    var hp = gl && gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); if (!gl || !hp || !hp.precision) return G;
    G.gl = gl;
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); G.ready = 0; });
    cv.addEventListener('webglcontextrestored', init);
    G.ok = true; init(); return G;
  }
  function init() {
    var gl = G.gl, p = gl.createProgram(), ok = true;
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (s) { var h = gl.createShader(s[0]); gl.shaderSource(h, s[1]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { ok = false; console.warn('[ocean-night]', gl.getShaderInfoLog(h)); } gl.attachShader(p, h); });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!ok || !gl.getProgramParameter(p, gl.LINK_STATUS)) { G.ok = false; return; }
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    G.u = {}; ['uV', 'uC', 'uT', 'uM', 'uB', 'uL', 'uK', 'tW', 'tC', 'tL', 'tK'].forEach(function (n) { G.u[n] = gl.getUniformLocation(p, n); });
    G.ready = 0; var an = gl.getExtension('EXT_texture_filter_anisotropic');
    ['waves', 'clouds', 'land-shore', 'stack-shore'].forEach(function (n, i) {
      var im = new Image(); im.onload = function () {
        if (gl.isContextLost()) return; var tile = i < 2; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, tile ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, tile ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, tile ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        if (tile) { gl.generateMipmap(gl.TEXTURE_2D); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
        if (++G.ready === 4) { var w = G.wait; G.wait = []; w.forEach(function (f) { f(); }); }
      }; im.src = ART + n + V;
    });
  }

  NPScene.register('ocean-night', function (VW, VH, K) {
    var R = K.rng(2207), f = function (n) { return Math.round(n * 10) / 10; }, port = K.port, hz = Math.round(VH * (port ? .47 : .52)), i;
    // cx = straight ahead. In portrait the view is turned to the left, so the lighthouse stays in.
    var cx = port ? VW * .27 - LAMP.x : VW / 2, mx = port ? VW * .70 : Math.min(VW * .64, VW / 2 + 260), my = hz * (port ? .30 : .32), mr = 43, lx = cx + LAMP.x, ly = hz + LAMP.y;
    var ml = Math.hypot(mx - cx, F, hz - my), M = [(mx - cx) / ml, F / ml, (hz - my) / ml], g = start(), st = '', still = null;
    function hex(e) { var a = Math.exp(-e * 4.6), t = [[.0052, .05], [.0135, .108], [.04, .205]]; return 'rgb(' + t.map(function (q) { return Math.round(255 * Math.pow(1 - Math.exp(-1.7 * (q[0] + (q[1] - q[0]) * a)), 1 / 2.2)); }).join(',') + ')'; }
    for (i = 0; i <= 8; i++) { var y = hz * i / 8, u = (hz - y); st += '<stop offset="' + i / 8 + '" stop-color="' + hex(u / Math.hypot(u, F)) + '"/>'; }
    var defs = '<linearGradient id="onS" x2="0" y2="1">' + st + '</linearGradient><linearGradient id="onW" x2="0" y2="1"><stop offset="0" stop-color="#4a6f98"/><stop offset=".08" stop-color="#1b3350"/><stop offset="1" stop-color="#0a1a2c"/></linearGradient>' +
      '<radialGradient id="onH"><stop offset="0" stop-color="#dfeaff" stop-opacity=".9"/><stop offset=".145" stop-color="#c3d6f8" stop-opacity=".42"/><stop offset=".4" stop-color="#8fb0e6" stop-opacity=".10"/><stop offset="1" stop-color="#7ea2dd" stop-opacity="0"/></radialGradient>';
    var stars = ''; for (i = 0; i < VW * hz / 2600; i++) { var x = R() * VW, sy = R() * hz * .93, m = Math.pow(R(), 7), q = Math.hypot(x - mx, sy - my); if (q < 90) continue; stars += '<circle cx="' + f(x) + '" cy="' + f(sy) + '" r="' + (.5 + m * 1.3).toFixed(2) + '" fill="' + ['#fff', '#d6e6ff', '#ffeeda'][i % 3] + '" fill-opacity="' + ((.22 + .6 * R()) * (1 - .55 * sy / hz) * Math.min(1, q / 330)).toFixed(2) + '"/>'; }
    var pic = function (n, b) { return '<image href="' + ART + n + V + '" x="' + f(cx + b[0]) + '" y="' + f(hz + b[1]) + '" width="' + b[2] + '" height="' + b[3] + '" preserveAspectRatio="none"/>'; };
    // the still sea and clouds, for a browser without WebGL
    var flat = g.ok ? '' : pic('still', [-1150, -480, 2300, 1400]);

    var ship = { x: VW * (port ? .5 : .80), v: -1.5 }, whale = { t0: -1, next: 0, x: 0 }, spray = [], beam = 0, glints = [];
    if (!g.ok) for (i = 0; i < 170; i++) { var gy = Math.pow(R(), 1.5) * (VH - hz) * .8; glints.push({ x: mx + (R() - .5) * (30 + gy * .7), y: hz + 5 + gy, w: 3 + gy * .035 + R() * 6, p: R() * 6.3, s: .6 + R() }); }

    var q = 1, slow = 0, seen = 0;
    function water(c, t, dt) {
      if (!g.ok) { c.fillStyle = '#eef3ff'; glints.forEach(function (o) { var a = Math.sin(t * o.s + o.p); if (a > 0) { c.globalAlpha = a * .5; c.beginPath(); c.ellipse(o.x, o.y, o.w / 2, .8 + (o.y - hz) * .004, 0, 0, 7); c.fill(); } }); c.globalAlpha = 1; return; }
      if (g.ready < 4) return;
      // a screen that can't keep up gets a coarser sea, step by step
      if (dt) { slow += dt; if (++seen === 60) { if (slow / 60 > (K.lite ? .08 : .05) && q > .5) q *= .84; slow = seen = 0; } }
      var gl = g.gl, w = c.canvas.width, h = c.canvas.height, k = q * Math.min(K.lite ? .5 : .8, Math.sqrt((K.lite ? 420000 : 1150000) / (w * h))); w = Math.round(w * k); h = Math.round(h * k);
      if (g.cv.width !== w || g.cv.height !== h) { g.cv.width = w; g.cv.height = h; } gl.viewport(0, 0, w, h);
      gl.uniform4f(g.u.uV, VW, VH, 0, 0); gl.uniform2f(g.u.uC, cx, hz); gl.uniform1f(g.u.uT, t % 5400 + 60); gl.uniform3f(g.u.uM, M[0], M[1], M[2]); gl.uniform2f(g.u.uB, beam, 0); gl.uniform4fv(g.u.uL, LAND); gl.uniform4fv(g.u.uK, STACK);
      ['tW', 'tC', 'tL', 'tK'].forEach(function (n, i) { gl.uniform1i(g.u[n], i); });
      gl.drawArrays(gl.TRIANGLES, 0, 3); c.drawImage(g.cv, 0, 0, VW, VH);
    }
    // The light goes round on a level; seen from the boat it opens towards us and closes away from us.
    function beams(c) {
      c.globalCompositeOperation = 'lighter';
      for (var n = 0; n < 2; n++) {
        var a = beam + n * Math.PI, ca = Math.cos(a), sa = Math.sin(a), P = [], r;
        for (r = 0; r <= 300; r += 20) { var D = LAMP.D + r * sa; if (D < 34) break; var z = F / D; P.push([cx + (LAMP.X + r * ca) * z, hz - (43.2 - CAM) * z, (.7 + r * .026) * z]); }
        if (P.length < 2) continue; var e = P[P.length - 1], L = Math.hypot(e[0] - lx, e[1] - ly), edge = Math.min(1, L / 60), cl = c.createRadialGradient(lx, ly, 0, lx, ly, Math.max(40, L)), al = .021 * (1 - .35 * sa);
        cl.addColorStop(0, 'rgba(255,232,176,' + (al * 1.7).toFixed(3) + ')'); cl.addColorStop(.3, 'rgba(255,228,170,' + (al * .62).toFixed(3) + ')'); cl.addColorStop(1, 'rgba(255,224,160,0)'); c.fillStyle = cl; c.globalAlpha = edge;
        [1.5, 1.32, 1.17, 1.04, .92, .81, .7, .6, .5, .41, .32, .22].forEach(function (w) { c.beginPath(); P.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1] - p[2] * w); }); for (var i = P.length - 1; i >= 0; i--) c.lineTo(P[i][0], P[i][1] + P[i][2] * w); c.fill(); });
      }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    }
    function steamer(c, t, dt) {
      ship.x += ship.v * dt; if (ship.x < -60) ship.x = VW + 60; var x = ship.x, y = hz + 1.5;
      c.fillStyle = '#0b1526'; c.beginPath(); c.moveTo(x - 31, y - 6.5); c.lineTo(x - 26, y); c.lineTo(x + 27, y); c.lineTo(x + 30, y - 5.5); c.closePath(); c.fill(); c.fillRect(x - 6, y - 11, 25, 6); c.fillRect(x - 2, y - 14, 13, 4); c.fillRect(x + 6, y - 19, 5, 6); c.fillRect(x - 20, y - 16, .9, 11);
      c.fillStyle = '#ffd48a'; for (var k = 0; k < 7; k++) c.fillRect(x - 4 + k * 3.2, y - 9.2, 1.5, 1.4); for (k = 0; k < 5; k++) c.fillRect(x - 18 + k * 8, y - 4, 1.2, 1.1);
      c.globalCompositeOperation = 'lighter'; K.glow(c, x + 6, y - 8, 20, '#ffb860', .30); K.glow(c, x - 19.5, y - 17, 5, '#fff0d0', .8); c.globalAlpha = .22; for (k = 0; k < 7; k++) { c.fillRect(x - 6 + k * 4 + Math.sin(t * 1.3 + k * 2) * 1.5, y + 3 + (k * 5 % 9), 5, 1); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    // The whale, about 75 m out: it blows, rolls its back over, lifts its tail and goes down.
    function tail(c, x, y, s, lift, bend) {
      c.save(); c.beginPath(); c.rect(x - 90 * s, y - 130 * s, 180 * s, 130 * s + 2); c.clip(); c.translate(x, y + (1 - lift) * 82 * s); c.scale(s, s); c.rotate(bend * .10);
      function half(d) { c.moveTo(0, -61); c.bezierCurveTo(d * 6, -66, d * 12, -67, d * 20, -68); c.bezierCurveTo(d * 34, -70, d * 46, -72 - bend * 6, d * 55, -80 - bend * 9); c.bezierCurveTo(d * 52, -66 - bend * 5, d * 42, -56, d * 28, -51); c.bezierCurveTo(d * 17, -47, d * 9, -43, d * 6.5, -34); c.bezierCurveTo(d * 8, -18, d * 12, 0, d * 17, 22); c.lineTo(0, 22); }
      var gr = c.createLinearGradient(0, -80, 0, 6); gr.addColorStop(0, '#24374f'); gr.addColorStop(.35, '#111f32'); gr.addColorStop(1, '#070f1b'); c.fillStyle = gr; c.beginPath(); half(-1); half(1); c.fill('nonzero'); c.fillRect(-1, -58, 2, 80);
      c.lineCap = 'round'; [-1, 1].forEach(function (d) { c.strokeStyle = 'rgba(214,228,255,' + (d > 0 ? .75 : .5) + ')'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(d * 1.5, -61.5); c.bezierCurveTo(d * 6, -66, d * 12, -67, d * 20, -68); c.bezierCurveTo(d * 34, -70, d * 46, -72 - bend * 6, d * 55, -80 - bend * 9); c.stroke(); });
      c.strokeStyle = 'rgba(200,218,255,.35)'; c.beginPath(); c.moveTo(6.5, -34); c.bezierCurveTo(8, -18, 12, 0, 17, 22); c.stroke(); c.restore();
    }
    function whales(c, t, dt, E) {
      var hour = document.documentElement.classList.contains('ev-hour'); if (!whale.next) whale.next = t + 20 + R() * 25;
      if (whale.t0 < 0 && !E.still && (t > whale.next || (hour && !whale.hour))) { whale.t0 = t; whale.x = mx + (R() - .5) * 60 - (port ? 40 : 0); spray = []; } whale.hour = hour; if (whale.t0 < 0) return;
      var u = t - whale.t0, y = hz + 196, x = whale.x, s = 1.0; if (u > 16) { whale.t0 = -1; whale.next = t + 70 + R() * 80; return; }
      var bob = Math.sin(t * .8) * 2; y += bob;
      // the blow: a leaning plume that hangs and drifts off
      if (u > .9 && u < 1.8) for (var k = 0; k < 3; k++) { var up0 = R(); spray.push({ x: x - 44 * s, y: y - 14, vx: (R() - .5) * 26 * (.3 + up0) - 3, vy: -(60 + up0 * 165), a: 0, l: 2 + R() * 2.2, r: 3 + R() * 6 }); }
      // the back: a long low curve that turns over, with the small fin near its end
      if (u < 7.4) {
        var p = u / 7.4, up = Math.pow(Math.sin(p * Math.PI), .8) * 19 * s, off = (p - .5) * 34; c.save(); c.beginPath(); c.rect(x - 140, y - 60, 280, 61); c.clip(); c.translate(x + off, y);
        var gr = c.createLinearGradient(0, -up * 1.6, 0, 0); gr.addColorStop(0, '#22354e'); gr.addColorStop(.5, '#13223a'); gr.addColorStop(1, '#08121f'); c.fillStyle = gr;
        c.beginPath(); c.moveTo(-88 * s, 4); c.bezierCurveTo(-62 * s, -up * 1.15, -10 * s, -up * 1.32, 26 * s, -up * .92); c.bezierCurveTo(32 * s, -up * 1.5, 38 * s, -up * 1.62, 44 * s, -up * 1.52); c.bezierCurveTo(42 * s, -up * 1.1, 46 * s, -up * .8, 54 * s, -up * .62); c.bezierCurveTo(70 * s, -up * .3, 80 * s, 0, 92 * s, 4); c.fill();
        c.strokeStyle = 'rgba(214,228,255,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-70 * s, -up * .52); c.bezierCurveTo(-48 * s, -up * 1.08, -10 * s, -up * 1.3, 26 * s, -up * .95); c.bezierCurveTo(32 * s, -up * 1.5, 38 * s, -up * 1.62, 44 * s, -up * 1.52); c.stroke(); c.restore();
      }
      var q = (u - 6.6) / 6.8, lift = q > 0 && q < 1 ? Math.sin(Math.pow(q, .85) * Math.PI) : 0; if (lift > 0) { tail(c, x + 46, y, s, Math.min(1, lift * 1.12), Math.cos(q * Math.PI) * 1.2); if (q < .75 && R() < .8) spray.push({ x: x + 46 + (R() - .5) * 96, y: y - lift * 62, vx: (R() - .5) * 6, vy: 0, a: 0, l: 1, r: .9, d: 1 }); }
      // white water where it breaks the surface
      var wh = Math.min(1, u / 1.2) * Math.min(1, (15 - u) / 3); if (wh > 0) { c.globalCompositeOperation = 'lighter'; for (k = 0; k < 9; k++) { var wx = x + (u > 7 ? 46 : 0) + Math.sin(k * 2.4 + 1) * (u > 7 ? 44 : 88), ww = 16 + 10 * Math.sin(t * 1.7 + k); c.globalAlpha = wh * (.10 + .10 * Math.sin(t * 2.1 + k * 1.7)); c.fillStyle = '#d5e4ff'; c.beginPath(); c.ellipse(wx, y + 1.5 + (k % 3) * 2.6, ww, 1.7, 0, 0, 7); c.fill(); } }
      c.globalCompositeOperation = 'lighter';
      spray = spray.filter(function (o) { o.a += dt; if (o.a > o.l || (o.d && o.y > y)) return false; o.vy += (o.d ? 90 : 46) * dt; if (!o.d) { o.vy *= Math.pow(.25, dt); o.vx += -5 * dt; } o.x += o.vx * dt; o.y += o.vy * dt; var w = o.a / o.l; if (o.d) { c.globalAlpha = .7; c.fillStyle = '#e4edff'; c.fillRect(o.x, o.y, 1.2, 3.2); } else K.glow(c, o.x, o.y, o.r * (1 + 3.4 * w), '#c9dcff', .105 * Math.sin(Math.min(1, w * 4 + .1) * 1.57) * (1 - w)); return true; });
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    function back(c, t, dt, E) { water(c, t, dt); steamer(c, t, dt); if (!g.ok) beams(c); whales(c, t, dt, E); }
    return {
      bg: '#0a1a2c', light: true, defs: defs,
      svg: '<rect width="' + f(VW) + '" height="' + (hz + 1) + '" fill="url(#onS)"/>' + stars + '<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="300" fill="url(#onH)"/><image href="' + ART + 'moon' + V + '" x="' + f(mx - mr) + '" y="' + f(my - mr) + '" width="' + mr * 2 + '" height="' + mr * 2 + '"/>' +
        '<rect y="' + hz + '" width="' + f(VW) + '" height="' + f(VH - hz) + '" fill="url(#onW)"/>' + flat,
      over: pic('land', LAND) + pic('stack', STACK),
      drawBack: function (c, t, dt, E) {
        if (E.still) {   // Light: one picture, drawn again once the tiles are in
          if (t < 26) return; beam = .35; if (g.ok && g.ready < 4 && !still) { still = 1; g.wait.push(function () { if (c.canvas.isConnected) { c.clearRect(0, 0, VW, VH); back(c, t, 0, E); } }); }
        } else beam = t * .30 % (Math.PI * 2);
        back(c, t, dt || 0, E);
      },
      draw: function (c, t, dt, E) {   // the moon keeps its light over the dimming, and
        c.globalCompositeOperation = 'lighter'; K.glow(c, mx, my, 170, '#a9c4f5', .16); K.glow(c, mx, my, 58, '#fff6e6', .22);
        // the lamp itself is brightest as the light swings past us
        var to = Math.max(0, -Math.sin(beam)), to2 = Math.max(0, Math.sin(beam)), a = Math.pow(Math.max(to, to2), 14); c.globalCompositeOperation = 'lighter'; K.glow(c, lx, ly, 34, '#ffd68a', .55 + .25 * a); K.glow(c, lx, ly, 100 + 60 * a, '#ffc873', .16 + .22 * a); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      }
    };
  });
})();
