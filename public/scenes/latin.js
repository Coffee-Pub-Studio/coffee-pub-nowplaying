// Background: Latin Rock. A hand-inked concert poster of 1970 that never stops moving: ribbons of red, gold, teal and plum with a
// dark ink line swirl slowly out of a sun. On a chime the sun beats with the congas and the ribbons glow.
// Drawn by one WebGL shader, below screen resolution and at a low frame rate (the swirl is slow); where there is no WebGL, and until
// the first frame is drawn, a picture of it stands in. Built-in scene; see public/scenes/engine.js for the contract.
(function () {
  'use strict';
  var ART = window.NPRock.art, S = null;
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}';
  var FS = `#extension GL_OES_standard_derivatives:enable
precision highp float;uniform vec2 R,O;uniform float M;uniform float t,k;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 pal(float i){i=mod(i,7.);if(i<1.)return vec3(.76,.07,.07);if(i<2.)return vec3(.95,.36,.07);if(i<3.)return vec3(.99,.72,.17);if(i<4.)return vec3(.86,.16,.08);if(i<5.)return vec3(.03,.42,.41);if(i<6.)return vec3(.98,.54,.10);return vec3(.70,.04,.26);}
void main(){vec2 p=(gl_FragCoord.xy-O*R)/M;vec2 q=p;float s=t*.10;
 q+=.085*vec2(sin(q.y*6.3+s*1.7),cos(q.x*5.7-s*1.3))*smoothstep(.12,.7,length(p));q+=.052*vec2(sin(q.y*12.1-s*2.1),cos(q.x*11.3+s*1.6))*smoothstep(.2,.8,length(p));q+=.02*vec2(sin(q.y*25.+s*2.),cos(q.x*23.-s*2.));
 float r=length(q),a=atan(q.y,q.x);a+=1.15*sin(r*5.2-s*2.2)*smoothstep(.1,.9,r)+.35*r;
 float v=a*28./6.28318+.33*sin(r*31.-a*3.-s*6.)*smoothstep(.16,.5,r);
 float b=floor(v),f=v-b,w=clamp(length(vec2(dFdx(q.x),dFdy(q.x)))*4.5*(.8+1./max(r,.12)),.004,.35);
 vec3 c=pal(b);vec3 ink=vec3(.13,.02,.03);
 float e=min(f,1.-f);float lw=.055+.075*(.5+.5*sin(r*17.+b*2.4));
 float hl=abs(fract(f*5.)-.5);float hz=smoothstep(.55,1.,f)*(.5+.5*sin(r*23.+b*1.7));c=mix(c,c*.42,smoothstep(.24+w*2.5,.24-w*2.5,hl)*hz*.95);
 float li=smoothstep(.16,.20,f)*smoothstep(.30,.26,f)*(.5+.5*sin(r*19.+b));c=mix(c,vec3(1.,.90,.62),li*.7);
 c=mix(ink,c,smoothstep(lw-w,lw+w,e));
 float d=length(p),pr=.158+.004*k*sin(t*9.),aw=1.5/M;
 float pet=d+.018*cos(atan(p.y,p.x)*24.+s*3.);
 c=mix(c,ink,smoothstep(pr+.035+aw,pr+.035-aw,pet));c=mix(c,vec3(.03,.42,.41),smoothstep(pr+.026+aw,pr+.026-aw,pet));c=mix(c,ink,smoothstep(pr+.006+aw,pr+.006-aw,d));c=mix(c,vec3(.99,.72,.17),smoothstep(pr+aw,pr-aw,d));
 float g1=abs(fract(d*34.-s*2.)-.5);c=mix(c,vec3(.93,.30,.07),smoothstep(.30,.24,g1)*step(d,pr-.012));
 c*=.90+.16*ns(gl_FragCoord.xy*.9)+.05*ns(gl_FragCoord.xy*.013*vec2(1,1.6));c+=k*.10*vec3(1.,.6,.2)*smoothstep(.9,.0,d);
 vec2 u=(gl_FragCoord.xy/R-.5)*(R.x>R.y?vec2(1.46,1.):vec2(1.,1.46));c*=1.-.50*smoothstep(.45,1.0,length(u));gl_FragColor=vec4(c*.93,1.);}`;
  function mount(host, o) {
    var tall = o.VW < o.VH, me; host.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:#5a0e0c url(' + ART('latin-poster' + (tall ? '-tall' : '')) + ') center/cover';
    var cv = document.createElement('canvas'), q = Math.min(1, (o.still ? 1600 : o.lite ? 640 : 960) / Math.max(o.W, o.H)); cv.width = Math.round(o.W * q); cv.height = Math.round(o.H * q); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;visibility:hidden'; host.appendChild(cv);
    me = S = { raf: 0, last: 0, t: 40, k: 0, cv: cv };
    var gl = null, P, U = {}, ok = true; try { gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: !!o.still }); } catch (x) { gl = null; } if (!gl || !gl.getExtension('OES_standard_derivatives')) return;
    P = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { ok = false; console.error('[latin]', gl.getShaderInfoLog(s)); } gl.attachShader(P, s); }); if (!ok) return;
    gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var l = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    ['R', 'O', 'M', 't', 'k'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); }); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.O, tall ? .5 : .545, tall ? .56 : .5); gl.uniform1f(U.M, tall ? cv.width * 1.2 : cv.height);
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); cv.style.visibility = 'hidden'; if (S === me) cancelAnimationFrame(me.raf); });
    function draw(dt) { var on = NPRock.song() >= 0; me.k += ((on ? NPRock.level(0) : 0) - me.k) * Math.min(1, dt * 8); me.sp = (me.sp || 1) + ((on ? 1.8 : 1) - (me.sp || 1)) * Math.min(1, dt); me.t += dt * o.s * me.sp; gl.uniform1f(U.t, me.t % 3600); gl.uniform1f(U.k, me.k); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    draw(0); cv.style.visibility = ''; if (o.still) return;
    (function loop(z) { if (S !== me) return; me.raf = requestAnimationFrame(loop); if (document.hidden) { me.last = 0; return; } if (z - me.last < 1000 / (o.lite ? 8 : NPRock.song() >= 0 ? 18 : 12) - 2) return; var dt = me.last ? Math.min(.2, (z - me.last) / 1000) : 0; me.last = z; draw(dt); })(performance.now());
  }
  NPScene.register('latin', { mount: mount, unmount: function () { if (S) cancelAnimationFrame(S.raf); S = null; }, update: function () {} });
})();
