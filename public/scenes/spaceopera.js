// Background: Space Opera (own-DOM scene, see engine.js). The view from a long-haul ship: twelve worlds, one for each
// hour of the clock. On the hour the ship jumps: the stars stretch into lines, and it arrives at the next world.
// Every world is painted once by a shader (in strips, so a slow TV never stalls), then it is only a picture that drifts.
// A light canvas on top holds the twinkling, the far-off traffic and the jump. JUMP and LAND match the hour song in
// the clock's file.
(function () {
  'use strict';
  var JUMP = 4.68, LAND = 9.36;
  // Kinds of world: 0 banded giant, 1 dry rock, 2 sea and cloud, 3 ice, 4 embers. at = centre (share of the screen), r = radius
  // (share of the short side), sun = where its light comes from, ring = [inner, outer, how open, strength], neb = the gas cloud
  // [angle, offset, width, strength] in two colours.
  var WORLDS = [
    { name: 'Old Lantern', kind: 0, seed: 3.1, at: [.8, .4], r: .47, tilt: -.42, sun: [-.75, .5, .45], c: ['#4a1f14', '#a8552a', '#e0a65c', '#f7e2b4'], air: '#ffb36b', ring: [1.32, 2.25, .3, .9], ringc: '#d9b58a', moon: [.2, .24, .035], neb: [.5, -.15, .5, .7], n1: '#1c4a5a', n2: '#7a2f3a' },
    { name: 'Low Harbour', kind: 2, seed: 7.7, at: [.42, 1.42], r: .82, tilt: .3, sun: [.86, .32, .06], c: ['#04162c', '#0c3a5c', '#3d6b4c', '#a48a5c'], air: '#6cc4ff', city: 1, cloud: .4, moon: [.78, .26, .06], neb: [-.35, .1, .4, .55], n1: '#17305e', n2: '#5a3a6a' },
    { name: 'Cinder Row', kind: 4, seed: 12.4, at: [.17, .62], r: .42, tilt: .2, sun: [.7, .45, .25], c: ['#120c0d', '#2a1c1b', '#4a3029', '#6e4a3a'], air: '#ff6a3c', moon: [.72, .3, .05], neb: [.9, .1, .55, .8], n1: '#5e2418', n2: '#1b3b4a' },
    { name: 'Thistle Deep', kind: 0, seed: 21.9, at: [.24, .3], r: .3, tilt: .5, sun: [.6, -.5, .5], c: ['#2a1440', '#5b3a86', '#a77cc0', '#ecd2e4'], air: '#c9a0ff', ring: [1.45, 1.95, .18, .55], ringc: '#cdb6d8', moon: [.82, .7, .09], neb: [-.6, 0, .7, 1.1], n1: '#12555c', n2: '#5f2c66' },
    { name: 'Pale Anchor', kind: 3, seed: 5.3, at: [.88, .86], r: .6, tilt: -.2, sun: [-.6, .7, .3], c: ['#3d5a70', '#8fb0c0', '#d3e4e8', '#ffffff'], air: '#a8e4ff', moon: [.2, .28, .07], neb: [.2, -.2, .4, .6], n1: '#1d5560', n2: '#33306e' },
    { name: 'Copper Gate', kind: 1, seed: 9.2, at: [.72, .52], r: .5, tilt: .15, sun: [-.85, .25, .2], c: ['#4d2416', '#9c4f2a', '#cf8a4e', '#efcb94'], air: '#ffbe8a', cloud: .3, moon: [.16, .7, .04], neb: [1.1, .1, .45, .6], n1: '#5b2f1c', n2: '#174652' },
    { name: 'Far Orchard', kind: 2, seed: 31.5, at: [.14, .84], r: .56, tilt: .4, sun: [.5, .7, .45], c: ['#07303a', '#0f6065', '#4f7d3a', '#b9b26a'], air: '#8ff0d8', cloud: .4, moon: [.8, .24, .055], neb: [-.2, -.1, .5, .7], n1: '#0f5a4a', n2: '#5c4a1c' },
    { name: 'Saltmarch', kind: 1, seed: 17.8, at: [.56, 1.5], r: .95, tilt: -.1, sun: [-.55, .7, .25], c: ['#6e5a4c', '#b49c84', '#e2d2b8', '#fbf4e2'], air: '#ffe0c0', cloud: .34, moon: [.26, .26, .05], neb: [.7, -.15, .4, .7], n1: '#4c2f55', n2: '#1a4b63' },
    { name: 'Glasswater', kind: 0, seed: 44.4, at: [.78, .5], r: .36, tilt: 1.25, sun: [-.6, .4, .55], c: ['#0c3e66', '#2f86a8', '#7fc9d2', '#e2fbf6'], air: '#8fe8ff', ring: [1.5, 2.1, .22, .7], ringc: '#bfe0e6', moon: [.18, .74, .03], neb: [.3, .15, .5, .6], n1: '#16406e', n2: '#2a6a5c' },
    { name: 'Long Quiet', kind: 1, seed: 27.1, at: [.3, .5], r: .52, tilt: .1, sun: [.72, .3, -.42], c: ['#2a2426', '#57494a', '#8a7670', '#c4b0a2'], air: '#ffcf9a', city: 1, moon: [.86, .3, .03], neb: [-.9, .2, .5, .55], n1: '#3b2350', n2: '#5a3520' },
    { name: 'Marrow Bay', kind: 0, seed: 52.6, at: [.2, .7], r: .5, tilt: .28, sun: [.75, .45, .4], c: ['#5a1d33', '#b4506a', '#e8a08e', '#ffe3cd'], air: '#ff9fa8', ring: [1.28, 1.7, .26, .6], ringc: '#f0c9b0', moon: [.8, .34, .06], neb: [.1, -.2, .45, .8], n1: '#6a2440', n2: '#144a5e' },
    { name: 'Last Light', kind: 2, seed: 63.2, at: [.66, -.44], r: .84, tilt: -.3, sun: [-.75, -.42, .12], c: ['#0c1026', '#26284e', '#5a3c52', '#a86a5a'], air: '#ff8f6a', city: 1, cloud: .34, moon: [.22, .7, .07], neb: [-.4, .2, .55, .8], n1: '#6e2a2a', n2: '#2a2a66' }
  ];
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(function (x) { return Math.pow(x, 2.2); }); }

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 R;uniform float S,K,CITY,CLOUD;uniform vec3 P,U,M,cA,cB,cC,cD,AIR,RC,N1,N2;uniform float TILT;uniform vec4 G,NB;',
    'float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
    'vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}',
    'float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}',
    'float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);',
    ' return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}',
    'const mat3 m=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);',
    'float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<8;i++){s+=a*ns(p);p=m*p*2.03+.37;a*=.5;}return s;}',
    'float rg(vec3 p){float a=.5,s=0.;for(int i=0;i<7;i++){float n=1.-abs(ns(p)*2.-1.);s+=a*n*n;p=m*p*2.07+.71;a*=.5;}return s;}',
    // craters: bowls of a few sizes
    'float cr(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.,k=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z);vec3 o=vec3(h(i+g),h(i+g+17.),h(i+g+41.));float r=.25+.55*h(i+g+7.);float e=length(g+o-f)/r;if(e<d){d=e;}}',
    ' return d<1.?-.7*(1.-d*d):.35*exp(-(d-1.)*6.);}',
    // height of the ground on kinds 1 to 4
    'float gnd(vec3 n){vec3 p=n*1.7+S;vec3 w=vec3(fb(p+1.3),fb(p+7.1),fb(p+3.7))-.5;',
    ' if(K<1.5)return fb(p*1.3+w*1.6)*.75+rg(p*2.2+w)*.3+cr(n*5.+S)*.05+cr(n*13.+S)*.025;',
    ' if(K<2.5)return fb(p*1.25+w*1.5)+rg(p*3.)*.1-.06;',
    ' if(K<3.5)return fb(p*1.6+w)*.4+pow(rg(p*1.5+w*2.2),2.)*.5+cr(n*7.+S)*.03;',
    ' return fb(p*2.+w*1.4)*.6+rg(p*2.6+w*2.)*.35;}',
    'float ringd(float q){float t=(q-G.x)/(G.y-G.x);if(t<0.||t>1.)return 0.;float a=.35+.65*fb(vec3(q*9.,S,1.));a*=.55+.45*ns(vec3(q*70.,S,4.));a*=.72+.28*ns(vec3(q*240.,S,9.));',
    ' a*=smoothstep(0.,.06,t)*smoothstep(1.,.9,t);a*=1.-.9*smoothstep(.018,.0,abs(t-.62));a*=1.-.6*smoothstep(.01,.0,abs(t-.31));return clamp(a*1.25,0.,1.);}',
    'vec3 stars(vec2 p,float c,float den,float w){vec2 i=floor(p/c),f=fract(p/c)-.5;vec3 k=h3(i+S*13.);if(k.x>den)return vec3(0.);vec2 o=(h3(i+S*5.+91.).xy-.5)*.7;float d=length(f-o)*c;',
    ' float b=pow(k.y,9.)*2.6+.05;vec3 t=mix(vec3(1.,.72,.48),vec3(.62,.78,1.),smoothstep(.2,.8,k.z));return t*b*(exp(-d*d/(w*w))+.012*b*exp(-d/(w*4.)))*smoothstep(.5,.32,max(abs(f.x),abs(f.y)));}',
    'void main(){float sh=min(R.x,R.y);vec2 fr=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),u=fr/sh;vec3 col=vec3(.0012,.0018,.0035);',
    ' float px=1.35/min(sh,1100.);',
    // the gas cloud, folded over itself, with dust lanes
    ' vec2 c=u-R/sh*.5;vec2 e=vec2(cos(NB.x),sin(NB.x));float al=dot(c,e),ac=dot(c,vec2(-e.y,e.x))-NB.y;vec3 q=vec3(u*1.35,S);vec3 w=vec3(fb(q+2.),fb(q+5.2),fb(q+8.4))-.5;',
    ' float f=fb(q*1.2+w*2.6),f2=fb(q*2.1+w*3.4+4.);float env=exp(-pow((ac+w.x*.55)/NB.z,2.));float dust=smoothstep(.42,.7,fb(q*2.6+w*3.+9.));',
    ' vec3 neb=N1*pow(f*1.5,3.)*1.25+N2*pow(f2*1.5,3.4)*1.2;neb+=(N1+N2)*pow(max(0.,f+f2-.86),2.)*3.;neb*=env*(1.-.88*dust)*NB.w;col+=neb*.42+(N1+N2)*.008;',
    ' float den=.1+.42*env*(1.-.7*dust);col+=(stars(u,.011,den*.7,px*.6)*.6+stars(u+3.1,.031,den*.7,px*.75)+stars(u+7.7,.13,.42,px*1.1)*1.5)*(1.-.4*dust);',
    ' vec3 L=normalize(vec3(U.x,-U.y,U.z));L.y=-L.y;',
    // a small moon
    ' {vec2 d=(u-M.xy*R/sh)/M.z;d.y=-d.y;float r=length(d);float aa=px/M.z;if(r<1.+aa){vec3 n=vec3(d,sqrt(max(0.,1.-r*r)));float g0=fb(n*3.+S*3.)*.7+cr(n*3.+S)*.12+cr(n*8.+S)*.05;vec3 ex=normalize(vec3(n.z,0.,-n.x)+1e-4),ey=cross(n,ex);',
    '  float gx=fb((n+ex*.02)*3.+S*3.)*.7+cr((n+ex*.02)*3.+S)*.12+cr((n+ex*.02)*8.+S)*.05,gy=fb((n+ey*.02)*3.+S*3.)*.7+cr((n+ey*.02)*3.+S)*.12+cr((n+ey*.02)*8.+S)*.05;vec3 b=normalize(n-(ex*(gx-g0)+ey*(gy-g0))/.02*.35);',
    '  float l=max(0.,dot(b,L))*smoothstep(-.05,.2,dot(n,L));vec3 s=mix(vec3(.11,.105,.1),vec3(.42,.39,.36),smoothstep(.2,.55,g0))*mix(vec3(1.),AIR,.25);col=mix(col,s*l*1.7+s*N1*.05,smoothstep(1.+aa,1.-aa,r));}}',
    // the world and its rings
    ' vec2 d=(u-P.xy*R/sh)/P.z;d.y=-d.y;float r2=dot(d,d),r=sqrt(r2),aa=px/P.z;float ct=cos(TILT),st=sin(TILT);vec3 ax=normalize(vec3(st,ct,G.w>0.?G.z:.25)),az=normalize(cross(vec3(1.,0.,0.),ax)),axx=cross(ax,az);',
    ' vec4 ring=vec4(0.);float rz=-9.;if(G.w>0.){rz=-(ax.x*d.x+ax.y*d.y)/ax.z;vec3 X=vec3(d,rz);float q=length(X);float a=ringd(q)*G.w;if(a>0.){float b=dot(X,L);float s=b<0.?smoothstep(.97,1.03,length(X-b*L)):1.;float fw=.65+.5*pow(max(0.,dot(normalize(X),-L)*.5+.5),2.);',
    '  vec3 rc=RC*mix(.75,1.25,ns(vec3(q*30.,S,2.)));ring=vec4(rc*(s*fw*1.05+.012),a);}}',
    ' float lim=dot(normalize(d+1e-5),normalize(L.xy+1e-5));',
    ' if(ring.a>0.&&rz<0.)col=mix(col,ring.rgb,ring.a);',
    ' float out_=max(0.,r-1.);float day=smoothstep(-.35-.5*max(0.,-L.z),.9,lim*length(L.xy)+max(0.,L.z)*.35);col+=AIR*(exp(-out_*60.)*.6+exp(-out_*13.)*.075)*day*step(1.,r);',
    ' if(r<1.+aa){vec3 n=vec3(d,sqrt(max(0.,1.-r2)));n=normalize(n);vec3 o=vec3(dot(n,axx),dot(n,ax),dot(n,az));vec3 s;vec3 b=n;float em=0.;float sp=0.;float nl=dot(n,L);',
    '  if(K<.5){float w1=fb(vec3(o.x*1.6,o.y*5.,o.z*1.6)+S)-.5;float w2=fb(vec3(o.x*3.2,o.y*13.,o.z*3.2)+S+w1*3.)-.5;float la=o.y+w1*.1+w2*.045;float ba=fb(vec3(S,la*7.,1.))*.75+ns(vec3(S,la*23.,3.))*.25;float fi=fb(vec3(o.x*2.5+w2*2.,la*46.,o.z*2.5)+S);',
    '   ba+=(fi-.5)*.2;vec2 so=vec2(atan(o.x,o.z)-.35,(o.y+.28)*2.4);float sd=length(so)*3.6;float sw=smoothstep(1.,.2,sd);ba=mix(ba,.72+.18*sin(sd*9.+atan(so.y,so.x)*2.+w2*5.),sw*.75);',
    '   s=mix(cA,cB,smoothstep(.28,.44,ba));s=mix(s,cC,smoothstep(.42,.56,ba));s=mix(s,cD,smoothstep(.55,.74,ba));s=mix(s,s*vec3(.75,.8,.9),smoothstep(.55,1.,abs(o.y)));}',
    '  else{float g0=gnd(o);float ee=.0035;vec3 ex=normalize(vec3(o.z,0.,-o.x)+1e-4),ey=cross(o,ex);float gx=gnd(normalize(o+ex*ee)),gy=gnd(normalize(o+ey*ee));vec2 gr=vec2(gx-g0,gy-g0)/ee;float sea=0.;float am=K<1.5?.17:K<2.5?.14:K<3.5?.1:.16;',
    '   if(K<1.5){s=mix(cA,cB,smoothstep(.34,.5,g0));s=mix(s,cC,smoothstep(.47,.62,g0));s=mix(s,cD,smoothstep(.6,.78,g0));}',
    '   else if(K<2.5){float ld=smoothstep(.515,.525,g0);sea=1.-ld;s=mix(mix(cA,cB,smoothstep(.36,.52,g0)),mix(cC,cD,smoothstep(.55,.68,g0+(fb(o*6.+S)-.5)*.25)),ld);s=mix(s,vec3(.8,.86,.9),smoothstep(.95,1.02,abs(o.y)+(g0-.5)*.5));gr*=ld;}',
    '   else if(K<3.5){float k=rg(o*3.1+S+vec3(fb(o*2.+S))*1.4);s=mix(cB,cD,smoothstep(.2,.55,g0));s=mix(s,cA,smoothstep(.62,.8,k)*.75);s=mix(s,cC,.25);}',
    '   else{float k=rg(o*2.4+S+vec3(fb(o*3.+S))*.9);s=mix(cA,cB,smoothstep(.35,.55,g0));s=mix(s,cC,smoothstep(.55,.75,g0));em=pow(smoothstep(.56,.86,k),2.2)*smoothstep(.66,.38,g0);}',
    '   vec3 wx=ex.x*axx+ex.y*ax+ex.z*az,wy=ey.x*axx+ey.y*ax+ey.z*az;b=normalize(n-(wx*gr.x+wy*gr.y)*am);if(sea>.0){sp=pow(max(0.,dot(reflect(-L,n),vec3(0.,0.,1.))),60.)*sea*.35;}',
    '   if(CITY>0.){float cl=smoothstep(.52,.74,fb(o*5.+S*2.))*smoothstep(.4,.6,fb(o*17.+S));vec2 gp=vec2(atan(o.x,o.z)*70.,o.y*78.);float pt=pow(ns(vec3(gp*2.2,S)),8.)*3.+pow(ns(vec3(gp*5.,S)),11.)*7.;em=cl*pt*(1.-sea*.97)*smoothstep(.1,-.14,nl)*.85;}',
    '   if(CLOUD>0.){vec3 cp=o*2.2+S*1.7;vec3 cw=vec3(fb(cp+3.),fb(cp*vec3(1.,1.6,1.)+6.),fb(cp+11.))-.5;float cl=fb(vec3(cp.x,cp.y*1.7,cp.z)*1.3+cw*2.6);float cs=fb(vec3(cp.x,cp.y*1.7,cp.z)*1.3+cw*2.6+L*.05);float a=smoothstep(1.-CLOUD-.02,1.-CLOUD+.24,cl+.07);vec3 cc=vec3(.86,.88,.9)*(1.+(cl-cs)*5.);s=mix(s,mix(cc,cc*AIR,.18),a*.94);b=normalize(mix(b,n,a*.8));em*=1.-a*.85;sp*=1.-a;}}',
    '  float lt=max(0.,dot(b,L))*smoothstep(-.06,.16,nl);if(G.w>0.){float t=-dot(ax,n)/dot(ax,L);if(t>0.)lt*=1.-.72*ringd(length(n+t*L))*G.w;}',
    '  vec3 warm=mix(vec3(1.25,.55,.3),vec3(1.),smoothstep(0.,.34,nl));vec3 pc=s*lt*warm*.98+s*(N1+N2)*.05+sp*vec3(1.,.9,.75)*step(0.,nl);pc+=K>3.5?em*vec3(3.4,.72,.12)*(1.15-.5*lt):em*vec3(1.9,1.15,.5);',
    '  float fz=1.-n.z;pc+=AIR*(pow(fz,3.6)*.62+pow(fz,1.2)*.05)*smoothstep(-.25-.4*max(0.,-L.z),.6,nl);col=mix(col,pc,smoothstep(1.+aa,1.-aa,r));}',
    ' if(ring.a>0.&&rz>0.)col=mix(col,ring.rgb,ring.a);',
    ' col*=1.05;col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);col=pow(clamp(col,0.,1.),vec3(1./2.2));col+=(h1(gl_FragCoord.xy+S)-.5)/170.;gl_FragColor=vec4(col,1.);}'
  ].join('\n');

  // One hidden WebGL canvas paints the worlds; the finished picture is copied to a plain canvas.
  var GLX = null, noGL = false;   // noGL: this screen can't draw the worlds with WebGL, so don't ask again
  function painter() {
    if (GLX && GLX.gl.isContextLost()) GLX = null; if (GLX || noGL) return GLX; noGL = true;
    var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, alpha: false }); if (!gl) return null;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn('[spaceopera]', gl.getShaderInfoLog(o)); return o; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    noGL = false; return (GLX = { cv: cv, gl: gl, u: function (n) { return gl.getUniformLocation(p, n); }, busy: false });
  }
  function fallback(c, w, W, H) {   // no WebGL: a plain planet and stars
    var x = c.getContext('2d'), s = Math.min(W, H), g, i, r = w.r * s, cx = w.at[0] * W, cy = w.at[1] * H; x.fillStyle = '#04060c'; x.fillRect(0, 0, W, H);
    for (i = 0; i < 500; i++) { x.globalAlpha = Math.random() * .8; x.fillStyle = '#fff'; x.fillRect(Math.random() * W, Math.random() * H, 1.4, 1.4); } x.globalAlpha = 1;
    g = x.createRadialGradient(cx + w.sun[0] * r * .8, cy - w.sun[1] * r * .8, 0, cx, cy, r * 1.3); g.addColorStop(0, w.c[3]); g.addColorStop(.4, w.c[1]); g.addColorStop(1, '#04060c'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  }
  // Paints world i on canvas c, a strip at a time; cb when it is done. Returns a function that calls it off.
  function paint(i, c, W, H, cb) {
    var w = WORLDS[i], P = painter(), off = false, t = 0; c.width = W; c.height = H;
    function plain() { fallback(c, w, W, H); t = setTimeout(cb, 0); }   // always answers later, so the caller has stored its cancel first
    if (!P) { plain(); return function () { clearTimeout(t); }; }
    function go() {
      if (off) return; if (P.busy) { t = setTimeout(go, 60); return; } P.busy = true;
      var gl = P.gl, n = 10, k = 0; P.cv.width = W; P.cv.height = H; gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST);
      function v3(u, a) { gl.uniform3f(P.u(u), a[0], a[1], a[2]); } function f1(u, a) { gl.uniform1f(P.u(u), a); }
      gl.uniform2f(P.u('R'), W, H); f1('S', w.seed); f1('K', w.kind); f1('CITY', w.city || 0); f1('CLOUD', w.cloud || 0); f1('TILT', w.tilt); v3('P', [w.at[0], w.at[1], w.r]); v3('U', w.sun); v3('M', w.moon);
      ['cA', 'cB', 'cC', 'cD'].forEach(function (u, j) { v3(u, rgb(w.c[j])); }); v3('AIR', rgb(w.air)); v3('RC', rgb(w.ringc || '#ffffff')); v3('N1', rgb(w.n1)); v3('N2', rgb(w.n2));
      var g = w.ring || [2, 3, .3, 0]; gl.uniform4f(P.u('G'), g[0], g[1], g[2], g[3]); gl.uniform4f(P.u('NB'), w.neb[0], w.neb[1], w.neb[2], w.neb[3]);
      (function strip() {
        if (off) { P.busy = false; return; } if (gl.isContextLost()) { P.busy = false; plain(); return; }
        var y = Math.floor(H * k / n), y2 = Math.floor(H * (k + 1) / n); gl.scissor(0, y, W, y2 - y); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush();
        if (++k < n) t = setTimeout(strip, 24); else { c.getContext('2d').drawImage(P.cv, 0, 0); P.busy = false; cb(); }
      })();
    }
    go(); return function () { off = true; P.busy = false; clearTimeout(t); };
  }

  function now() { return window.NPClockNow ? window.NPClockNow() : new Date(); }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function css(el, o) { for (var k in o) el.style[k] = o[k]; }
  var Z = null;
  function sprite(col) { var c = document.createElement('canvas'), g; c.width = c.height = 48; c = c.getContext('2d'); g = c.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, '#fff'); g.addColorStop(.12, col); g.addColorStop(.35, col + '33'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, 48, 48); return c.canvas; }

  NPScene.register('spaceopera', {
    worlds: WORLDS,
    mount: function (host, o) {
      unmount(); var s = Z = { o: o, host: host, W: o.W, H: o.H, s: o.s, cancel: null, next: null, at: -1, raf: 0, last: 0, ev: null, dim: null }, i, R = rnd(41);
      s.k = Math.min(window.devicePixelRatio || 1, o.lite ? 1 : 1.5); s.pw = Math.round(Math.min(2560, o.W * s.k)); s.ph = Math.round(s.pw * o.H / o.W);
      css(host, { position: 'absolute', inset: 0, background: '#03050a', overflow: 'hidden' });
      s.pic = [0, 1].map(function () { var c = document.createElement('canvas'); css(c, { position: 'absolute', inset: '-1.5%', width: '103%', height: '103%', opawillChange: 'transform, opacity' }); host.appendChild(c); return c; });
      s.fx = document.createElement('canvas'); s.fx.width = Math.round(o.W * Math.min(s.k, 1.25)); s.fx.height = Math.round(o.H * Math.min(s.k, 1.25)); css(s.fx, { position: 'absolute', inset: 0, width: '100%', height: '100%' }); host.appendChild(s.fx); s.c = s.fx.getContext('2d');
      s.shade = document.createElement('div'); css(s.shade, { position: 'absolute', inset: 0 }); host.appendChild(s.shade); dim(o);
      s.tw = []; for (i = 0; i < (o.lite ? 16 : 34); i++) s.tw.push([R() * o.VW, R() * o.VH, .5 + R() * .7, R() * 6.3, i % 3]);
      s.st = []; for (i = 0; i < (o.lite ? 240 : 620); i++) { var a = R() * 6.283, d = .08 + Math.pow(R(), .7) * 1.5; s.st.push([Math.cos(a) * d, Math.sin(a) * d, R(), R(), .5 + R()]); }
      s.sp = ['#ffd9a8', '#a9ccff', '#ffffff'].map(sprite); s.t0 = performance.now() / 1000; pic('runner'); pic('hunter');
      show(now().getHours() % 12, true);
      if (!o.still) s.raf = requestAnimationFrame(frame);
    },
    update: function (o) { if (Z) { Z.o = o; dim(o); } },
    unmount: unmount
  });
  function rnd(a) { return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function unmount() { if (!Z) return; cancelAnimationFrame(Z.raf); if (Z.cancel) Z.cancel(); clearTimeout(Z.tm); Z = null; }
  function dim(o) { var v = o.d[o.key + 'BgDim']; v = v == null ? .5 : +v; Z.shade.style.background = 'rgba(3,5,11,' + (v * .5).toFixed(3) + ')'; }
  // Bring world i up in place of the one on show: straight away (first), or faded in.
  function show(i, first) {
    var s = Z; s.at = i; if (s.cancel) s.cancel();
    s.cancel = paint(i, s.pic[1], s.pw, s.ph, function () { if (Z !== s) return; s.cancel = null; css(s.pic[1], { transition: 'opacity ' + (first ? .8 : 3) + 's', opacity: 1 }); css(s.pic[0], { transition: 'opacity 3s', opacity: 0 }); s.pic.reverse(); s.ready = -1; s.tm = setTimeout(ahead, 3500); });
  }
  // Have the next world painted before it is needed.
  function ahead() { var s = Z; if (!s || s.cancel) return; var i = (s.at + 1) % 12; if (s.ready === i) return; s.cancel = paint(i, s.pic[1], s.pw, s.ph, function () { if (Z === s) { s.cancel = null; s.ready = i; } }); }

  window.NPSpaceOpera = { worlds: WORLDS, at: function () { return Z ? Z.at : 0; }, go: function (i) { if (Z && !(Z.ev && Z.ev.k === 'hour')) show((i + 12) % 12); } };   // for the mockup page
  var root = document.documentElement;
  function frame(ts) {
    var s = Z; if (!s) return; s.raf = requestAnimationFrame(frame); if (document.hidden) { s.last = 0; return; } if (ts - s.last < 1000 / (s.o.lite ? 18 : s.ev ? 60 : 30) - 3) return; s.last = ts;
    var t = ts / 1000 - s.t0, c = s.c, q = s.fx.width / s.o.VW, cl = root.classList, kind = cl.contains('ev-hour') ? 'hour' : cl.contains('ev-half') ? 'half' : cl.contains('ev-quarter') ? 'quarter' : '';
    if (kind && s.was !== kind) { s.ev = { k: kind, t: t, half: rndPath() }; if (kind === 'hour') { s.to = now().getHours() % 12; if (s.to === s.at) s.to = (s.at + 1) % 12; if (s.ready !== s.to && !(s.cancel && s.to === (s.at + 1) % 12)) { if (s.cancel) s.cancel(); s.cancel = paint(s.to, s.pic[1], s.pw, s.ph, function () { s.cancel = null; s.ready = s.to; }); } } }
    s.was = kind;   // once per chime: the hour's music plays on a little after the landing
    if (!kind && s.ev && s.ev.k !== 'hour') s.ev = null;
    var e = s.ev ? t - s.ev.t : 0, hour = s.ev && s.ev.k === 'hour'; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, s.fx.width, s.fx.height); c.setTransform(q, 0, 0, q, 0, 0); c.globalCompositeOperation = 'lighter';
    if (hour) {
      if (e > LAND && !s.ev.sw && s.ready !== s.to) {   // a slow screen stays under way until the next world is painted, for six seconds at most: then it gets a plain one
        s.ev.wait = (s.ev.wait || 0) + e - LAND; s.ev.t += e - LAND; e = LAND;
        if (s.ev.wait > 6) { if (s.cancel) s.cancel(); s.cancel = null; fallback(s.pic[1], WORLDS[s.to], s.pw, s.ph); s.ready = s.to; }
      }
      jump(s, c, e); if (e > LAND + 3) { s.ev = null; css(s.pic[0], { opacity: 1, transform: '', maskImage: '', webkitMaskImage: '' }); s.tm = setTimeout(ahead, 3000); }
    } else {
      var x = Math.sin(t * .012) * .7, y = Math.cos(t * .009) * .6; s.pic[0].style.transform = 'translate(' + x.toFixed(3) + '%,' + y.toFixed(3) + '%)';
      if (!s.hr || ts - s.hr > 5000) { s.hr = ts; var h = now().getHours() % 12; if (s.hh != null && h !== s.hh && h !== s.at && !kind) s.due = ts + 4000; s.hh = h; } if (s.due && ts > s.due) { s.due = 0; if (s.hh !== s.at) show(s.hh); }   // chimes off: no jump, just a slow fade
    }
    var a = hour ? 1 - ease(e / 2) + ease((e - LAND - 1) / 2) : 1; s.tw.forEach(function (p) { var u = .5 + .5 * Math.sin(t * p[2] + p[3]), z = 9 + 9 * u; c.globalAlpha = a * (.15 + .75 * u * u); c.drawImage(s.sp[p[4]], p[0] - z / 2, p[1] - z / 2, z, z); });
    if (s.ev && s.ev.k === 'quarter' && e < 6.3) { dogfight(s, c, e); }
    c.globalAlpha = 1;
  }
  // The jump. Before JUMP the stars begin to draw out; then a tunnel of long lines, each split a little into its colours; at
  // LAND they fall back to points and the new world comes up.
  function jump(s, c, e) {
    var A = s.pic[0], B = s.pic[1], w = WORLDS[s.to], VW = s.o.VW, VH = s.o.VH, m = Math.max(VW, VH) * .62, i, a, len, v, al;
    var pre = ease((e - 1.6) / (JUMP - 1.6)), go = Math.max(0, Math.min(1, (e - JUMP) / .55)), inn = Math.max(0, (e - LAND) / 2.1);
    if (!s.ev.sw) { A.style.transition = B.style.transition = 'none'; A.style.transform = 'scale(' + (1 + pre * pre * .12 + go * go * 1.6).toFixed(4) + ')'; A.style.opacity = 1 - ease(go * 1.15); B.style.opacity = 0; }
    if (e >= LAND && (s.ev.sw || s.ready === s.to)) { if (!s.ev.sw) { s.ev.sw = 1; s.at = s.to; s.pic.reverse(); s.ready = -1; A = s.pic[0]; } else A = s.pic[0]; var k = 1 - Math.pow(1 - Math.min(1, inn), 4), o = ease((inn - .25) / .7), mk = o >= 1 ? '' : 'radial-gradient(ellipse closest-side, #000 ' + (35 + o * 115).toFixed(1) + '%, #0000 ' + (100 + o * 110).toFixed(1) + '%)'; A.style.opacity = ease(inn * 5); A.style.transform = 'scale(' + (.62 + .38 * k).toFixed(4) + ')'; A.style.webkitMaskImage = A.style.maskImage = mk; s.pic[1].style.opacity = 0; }   // the soft edge hides the rim of the picture until it fills the screen
    len = .02 + pre * pre * .22 + go * .75; v = pre * .06 + go * 1.15; al = pre * .5 + go * .5;
    if (e > LAND) { var b = Math.min(1, (e - LAND) / .8); len = .8 * Math.pow(1 - b, 2); v = 1.1 * Math.pow(1 - b, 2); al = 1 - ease(b); }
    s.ph0 = (s.ph0 || 0) + v * Math.min(.05, e - (s.le == null ? e : s.le)); s.le = e; if (al <= .01) return;
    var cx = VW / 2, cy = VH / 2, g, mid = go * (e > LAND ? 1 - Math.min(1, (e - LAND) / .7) : 1);
    if (mid > .01) { g = c.createRadialGradient(cx, cy, 0, cx, cy, m * 1.2); g.addColorStop(0, w.air + '77'); g.addColorStop(.1, w.n1 + 'cc'); g.addColorStop(.5, w.n2 + '88'); g.addColorStop(1, w.n1 + '33'); c.globalAlpha = mid * (.8 + .1 * Math.sin(e * 3)); c.fillStyle = g; c.fillRect(0, 0, VW, VH); }
    c.lineCap = 'round'; var cols = ['#ff9a5e', '#ffe9c4', w.air, '#7fb4ff'];
    for (i = 0; i < s.st.length; i++) {
      a = s.st[i]; var z = 1 - ((a[2] + s.ph0) % 1), z1 = z * .94 + .06, z2 = z1 + len * (.35 + .65 * a[3]) * .5, x1 = cx + a[0] * m * .16 / z1, y1 = cy + a[1] * m * .16 / z1, x2 = cx + a[0] * m * .16 / z2, y2 = cy + a[1] * m * .16 / z2;
      if ((x2 < 0 || x2 > VW || y2 < 0 || y2 > VH)) continue; var fa = Math.min(1, (1 - z) * 3) * al * a[4]; if (fa < .02) continue; var wd = Math.min(4.4, .55 / z1);
      if (go > 0 && !s.o.lite) { c.globalAlpha = fa * .35; c.strokeStyle = cols[i % 4]; c.lineWidth = wd * 2.8; line(c, x1, y1, x2, y2); }
      c.globalAlpha = Math.min(1, fa * .8); c.strokeStyle = i % 3 ? '#fff4e2' : cols[i % 4]; c.lineWidth = wd; line(c, x1, y1, x2, y2);
    }
  }
  function line(c, a, b, d, e) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
  function rndPath() { return Math.random() < .5 ? 1 : -1; }
  // ---- the dogfight, at each quarter: a courier with two hunters on its tail loops round behind them and hits one. Paths are
  // [time, x, y, size] in parts of the screen; the whole thing is mirrored half the time. ----
  // They keep to the rim of the screen, where no layout puts much: along the foot, up the side, back along the top.
  var RUN = [[-.3, -.2, .7, .8], [.1, -.05, .86, .8], [.6, .09, .92, .85], [1.3, .35, .94, .95], [2, .64, .93, 1], [2.6, .87, .85, 1], [3, .95, .64, 1], [3.3, .965, .44, .95], [3.58, .915, .35, .9], [3.84, .87, .46, .9], [4.1, .92, .56, .95], [4.35, .965, .38, 1], [4.7, .9, .13, 1], [5.2, .66, .07, 1], [5.7, .34, .075, 1.05], [6.3, -.12, .02, 1.1]];
  var HUNT = [[[.1, -.2, .74, .75], [.5, -.05, .87, .8], [.95, .08, .92, .85], [1.6, .33, .95, .95], [2.3, .61, .94, 1], [2.9, .86, .87, 1], [3.35, .95, .62, 1], [3.8, .95, .3, 1], [4.25, .84, .1, .95], [4.75, .64, .07, .95], [5.4, .44, .2, .7], [6.1, .3, .5, .1]], [[.5, -.2, .72, .7], [.95, -.05, .85, .75], [1.4, .08, .9, .8], [2.05, .33, .92, .9], [2.7, .6, .92, .95], [3.25, .85, .85, .95], [3.7, .94, .6, .95], [4.15, .94, .28, .95], [4.55, .82, .1, .9], [5, .58, .1, .95], [5.5, .3, .03, .95], [6.1, -.02, -.2, .9]]];
  var HIT = 4.75, SHOTS = [[1.25, 0], [1.45, 0], [1.9, 1], [2.1, 0], [2.3, 1], [2.62, 0], [2.82, 0], [3, 1], [4.32, 2], [4.45, 2], [4.58, 2]], BOLT = .3;   // who fires: hunter 0 or 1, or the courier (2)
  window.NPSpaceOpera.shots = SHOTS.map(function (q) { return [q[0], q[1] < 2]; });
  function along(P, t) { var i = 1; while (i < P.length - 2 && t > P[i + 1][0]) i++; var a = P[i - 1], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], h = c[0] - b[0], u = (t - b[0]) / h, r = [0]; for (var k = 1; k < 4; k++) { var m0 = (c[k] - a[k]) / (c[0] - a[0]) * h, m1 = d === c ? c[k] - b[k] : (d[k] - b[k]) / (d[0] - b[0]) * h, u2 = u * u, u3 = u2 * u; r[k] = (2 * u3 - 3 * u2 + 1) * b[k] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[k] + (u3 - u2) * m1; } return r; }
  function pic(k) { var s = Z, o = s.im || (s.im = {}); if (!o[k]) { o[k] = new Image(); o[k].src = '/themes/art/spaceopera-' + k + '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''); } return o[k]; }
  function dogfight(s, c, e) {
    var VW = s.o.VW, VH = s.o.VH, m = Math.min(VW, VH * 1.5); c.save(); if (s.ev.half < 0) { c.translate(VW, 0); c.scale(-1, 1); }
    function at(P, t) { var p = along(P, t); return [p[1] * VW, p[2] * VH, p[3]]; }
    function ship(P, k, col, spin) {
      if (e < P[0][0] + .05) return; var p = at(P, e), q = at(P, e + .03), o = at(P, e - .12), a = Math.atan2(q[1] - p[1], q[0] - p[0]), a0 = Math.atan2(p[1] - o[1], p[0] - o[0]), tn = Math.atan2(Math.sin(a - a0), Math.cos(a - a0)), z = p[2] * m * .125, i, im = pic(k);
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; var L = p; for (i = 1; i < 12; i++) { var b = at(P, e - i * .035); c.globalAlpha = .5 * Math.pow(1 - i / 12, 1.6); c.strokeStyle = col; c.lineWidth = z * .075 * (1 - i / 14); line(c, L[0], L[1], b[0], b[1]); L = b; }
      c.save(); c.translate(p[0], p[1]); c.rotate(a); var n = ((Math.round((tn * 3.2 + spin) / 6.2832 * 24) % 24) + 24) % 24; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; if (im.complete && im.naturalWidth) c.drawImage(im, n % 6 * 240, (n / 6 | 0) * 200, 240, 200, -z / 2, -z * .4167, z, z * .8333);
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .8 + .2 * Math.sin(e * 50); var g = z * .34; c.drawImage(s.sp[k === 'runner' ? 1 : 0], -z * (k === 'runner' ? .29 : .27) - g / 2, -g / 2, g, g); c.restore();
    }
    var dead = e > HIT ? e - HIT : 0; ship(HUNT[1], 'hunter', '#ff8a4a', e * .8 + 6.28 * ease((e - 4.8) / .7)); ship(HUNT[0], 'hunter', '#ff8a4a', .4 + dead * 9); ship(RUN, 'runner', '#7fc4ff', 6.283 * ease((e - 1.55) / .75) + 6.283 * ease((e - 5.1) / .6));
    if (dead) for (var i = 0; i < 16; i++) { var tp = HIT + i * .06, u = (e - tp) / .9; if (u < 0 || u > 1) continue; var q = at(HUNT[0], tp), r = m * (.012 + .03 * u); c.globalCompositeOperation = 'source-over'; c.globalAlpha = .32 * (1 - u); c.fillStyle = u < .2 ? '#d98a4a' : '#4b4644'; c.beginPath(); c.arc(q[0], q[1] - u * 8, r, 0, 7); c.fill(); }
    c.globalCompositeOperation = 'lighter';
    SHOTS.forEach(function (h, i) {   // near misses, until the last
      var u = (e - h[0]) / BOLT, me = h[1] === 2, win = i === SHOTS.length - 1; if (u < 0 || u > (win ? .6 : 1.7)) return; var a = at(me ? RUN : HUNT[h[1]], h[0]), b = at(me ? HUNT[0] : RUN, h[0] + BOLT * (win ? .57 : 1)), o = win ? 0 : (i % 2 ? 1 : -1) * m * (.035 + .012 * (i % 3)), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; b = [b[0] - dy / d * o, b[1] + dx / d * o]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = Math.hypot(dx, dy) || 1;
      var k = win ? 1 / .57 : 1, x = a[0] + dx * u * k, y = a[1] + dy * u * k, l = m * .04, vx = dx / d * l, vy = dy / d * l, al = 1 - ease((u - 1.2) / .5); [[me ? '#2f9dff' : '#ff3a1a', 11, .22], [me ? '#6fd0ff' : '#ff6a3a', 5, .6], ['#fff', 2, 1]].forEach(function (w) { c.globalAlpha = w[2] * al; c.strokeStyle = w[0]; c.lineWidth = w[1] * m / 1500; line(c, x - vx, y - vy, x, y); });
    });
    if (dead && dead < 1.1) { var p = at(HUNT[0], HIT), k = m * .34 * (.4 + ease(dead / .25) * .6) * (1 - ease(dead / .7)) + .1; c.globalAlpha = 1; c.drawImage(s.sp[0], p[0] - k / 2, p[1] - k / 2, k, k); c.lineWidth = m * .0022; for (i = 0; i < 26; i++) { var an = i * 2.4, v = m * (.06 + .13 * ((i * 7) % 11) / 11), w = 1 - Math.pow(1 - dead / 1.1, 2), x = p[0] + Math.cos(an) * v * w, y = p[1] + Math.sin(an) * v * w + dead * dead * m * .03; c.globalAlpha = 1 - dead / 1.1; c.strokeStyle = i % 3 ? '#ffb766' : '#fff2d6'; line(c, x, y, x - Math.cos(an) * v * .16 * (1 - w), y - Math.sin(an) * v * .16 * (1 - w)); } }
    c.restore();
  }
})();
