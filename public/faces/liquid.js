// Clock faces: Liquid Light, Liquid Light Flip and Liquid Light Digital, after the oil-and-water projectors of late-sixties light shows:
// a silver case, and coloured oils drifting under the glass. Drawn by public/scenes/wax.js; without WebGL the case, numerals
// and hands (or plain line figures) show on a still indigo glow.
// "NP Shrikhand" = Shrikhand (SIL Open Font License 1.1), digits only; the round dial's numerals are Chango (same licence) as outlines.
(function () {
  'use strict';
  var K = NPFace.kit, W = window.NPWax, pol = K.pol, f1 = K.f1;
  // The dial's canvas and case cover the whole clock: #analog's 0-100 box plus the 6% round it.
  var BOX = 113.64, VB = 'viewBox="-6.82 -6.82 113.64 113.64"', PW = 188, PH = 108;

  // ---------------------------------------------------------------- the wax
  var COL = 'vec3 cm=vec3(.12,.84,.86), ch=vec3(.52,.30,1.), cn=vec3(1.,.44,.76);';   // teal, violet, pink
  // Coloured oils pressed under glass: drops that touch run together, each with a dark-to-bright rim and beads of another colour inside.
  var OIL = ['vec3 oc(float i){ i=mod(i,4.); return i<.5?vec3(.05,.72,.74):i<1.5?vec3(.42,.20,.95):i<2.5?vec3(.95,.24,.62):vec3(.10,.30,.92); }',
    'vec3 oils(vec2 p, vec2 H, float big, float px){ vec2 q=p/26.; q+=.7*vec2(sin(q.y*1.7+uT*.11),sin(q.x*1.9-uT*.09)); float f=.5+.5*sin(q.x*1.5+1.4*sin(q.y*1.6+uT*.07));',
    '  vec3 b=mix(vec3(.03,.05,.28),vec3(.20,.06,.42),f); float bead=1e3; vec3 bc=vec3(0.); begin(1.5);',
    '  for(int i=0;i<9;i++){ float f=float(i), r=big*(.45+.75*h1(f+21.)); vec2 o=H*vec2(sin(uT*(.021+.012*h1(f+2.))+f*2.4),cos(uT*(.017+.014*h1(f+9.))+f*1.7+.6)); vec2 v=p-o; v*=1.+.16*sin(atan(v.y,v.x)*2.+uT*.13+f)+.08*sin(atan(v.y,v.x)*3.-uT*.17+f*3.); ball(v,vec2(0.),r,oc(f));',
    '    for(int j=0;j<2;j++){ float g=f*2.+float(j); float a=uT*.05+g*2.7; float d=length(p-o-r*.52*vec2(sin(a),cos(a)))-r*(.10+.13*h1(g+4.)); if(d<bead){ bead=d; bc=oc(f+1.+float(j)); } } }',
    '  for(int i=0;i<12;i++){ float e=uE[i]; if(e>0.) ball(p,dirv(float(i)*.5235988)*mix(1.,.2,e)*H,big*.8*hitv(e)+.01,vec3(1.,.55,.85)); }',
    '  float d=field(); vec3 t=tint(); float in_=smoothstep(px,-px,d); vec3 c=mix(b+t*.30*exp(-max(d,0.)/3.),b*.35+t*(.42+.60*smoothstep(-4.5,-.3,d)),in_);',
    '  c+=(t*.5+.35)*exp(-d*d/(.10+px*px)); float bi=in_*smoothstep(px,-px,bead); c=mix(c,bc*(.75+.5*smoothstep(-1.6,0.,bead)),bi*.9); c+=vec3(.35)*in_*exp(-bead*bead/(.05+px*px)); return c; }'].join('\n');
  W.shader('liquid-dial', {  main: [OIL, 'void main(){ vec2 p=(gl_FragCoord.xy/uRes-.5)*' + BOX + '; float px=' + BOX + '/uRes.x, R=34.;',
    '  vec3 c=oils(p,vec2(27.),9.5,px); c*=.62+.38*smoothstep(4.,26.,length(p)); c*=1.-.5*smoothstep(.74,1.02,length(p)/R); gl_FragColor=vec4(min(c,vec3(1.)),1.); }'].join('\n') });

  // A point on the plate's bead line, u = 0..1 clockwise from the top middle; 0,0 = the plate's centre, y up. n = inward.
  function edge(u) {
    var r = 13, w = PW / 2 - 9.5, h = PH / 2 - 9.5, a = w - r, b = 2 * (h - r), q = Math.PI * r / 2, seg = [a, q, b, q, 2 * a, q, b, q, a], s, k, t, c;
    s = ((u % 1) + 1) % 1 * (4 * a + 2 * b + 4 * q);
    for (k = 0; k < 8 && s > seg[k]; k++) s -= seg[k];
    if (k % 2) { t = (k - 1) / 2 * 90 + s / q * 90; c = [[a, h - r], [a, r - h], [-a, r - h], [-a, h - r]][(k - 1) / 2]; t *= Math.PI / 180; return { x: c[0] + r * Math.sin(t), y: c[1] + r * Math.cos(t), n: [-Math.sin(t), -Math.cos(t)] }; }
    if (k === 2) return { x: w, y: h - r - s, n: [-1, 0] };
    if (k === 4) return { x: a - s, y: -h, n: [0, 1] };
    if (k === 6) return { x: -w, y: r - h + s, n: [1, 0] };
    return { x: k ? s - a : s, y: h, n: [0, -1] };
  }
  var BEAD = [], INW = [], i0;
  for (i0 = 0; i0 < 12; i0++) { var e0 = edge(i0 / 12); BEAD.push(e0.x, e0.y); INW.push(e0.n[0], e0.n[1]); }
  function setPlate(U, s) { var a = edge(s / 60), b = edge(s / 60 - 0.009); U.v2('uB', BEAD); U.v2('uN', INW); U.f('uS', a.x, a.y); U.f('uS2', b.x, b.y); }
  function plateMain(decl, extra) {
    return ['uniform vec2 uB[12]; uniform vec2 uN[12]; uniform vec2 uS; uniform vec2 uS2;', decl, OIL,
      'void main(){ vec2 p=(gl_FragCoord.xy/uRes-.5)*vec2(' + PW + '.,' + PH + '.); float px=' + PW + './uRes.x; vec2 H=vec2(' + PW / 2 + '.,' + PH / 2 + '.);', COL,
      '  vec3 b=oils(p,H*.96,17.,px); vec2 q=abs(p)/H; float mid=smoothstep(1.,.45,max(q.x,q.y)); b*=.80-.48*mid;',
      '  for(int i=0;i<12;i++){ float big=mod(float(i),3.)<.5?1.:0., hit=hitv(uE[i]); float r=mix(2.1,3.3,big)*(1.+.5*hit); vec2 v=p-uB[i]; float d=length(v)-r; float in_=smoothstep(px,-px,d);',
      '    b=mix(b,b*.6+vec3(.55,.66,.80)*(.18+.62*smoothstep(-1.5,0.,d))+hit*vec3(.8,.5,.7),in_); b+=vec3(.55)*exp(-d*d/(.06+px*px))+vec3(.9)*exp(-dot(v+vec2(r*.36,-r*.4),v+vec2(r*.36,-r*.4))/.22); }',
      '  begin(1.25); ball(p,uS,1.55,cn); ball(p,uS2,.95,cn);', extra || '', '  float d=field(); vec3 c=b+tint()*.38*exp(-max(d,0.)/3.4); c=mix(c,wax(),smoothstep(px,-px,d));',
      '  c*=1.-.45*smoothstep(.8,1.05,max(q.x,q.y)); gl_FragColor=vec4(min(c,vec3(1.)),1.); }'].join('\n');
  }
  W.shader('liquid-plate', {  main: plateMain(''), set: function (U, d, s) { setPlate(U, s); } });

  // Digital: each figure is one line in a 22 x 38 box, cut into N points; the points move to the next figure's when it changes.
  var LINE = ['M11 2.6C3.6 2.6 2.8 11 2.8 19S3.6 35.4 11 35.4S19.2 27 19.2 19S18.4 2.6 11 2.6', 'M5.4 9.6C9 8 11.5 5.6 12.6 2.8V35.4', 'M3.4 11C3.4 5.4 7 2.6 11 2.6C15.6 2.6 18.8 5.6 18.8 10.4C18.8 18 7 25 3.4 35.2H19.4',
    'M3.8 8C5 4.4 8 2.6 11 2.6C15.4 2.6 18.2 5.4 18.2 10C18.2 14.8 14.8 17.6 9.6 17.6C15.6 17.6 19.2 21 19.2 26.4C19.2 32 15.6 35.4 10.8 35.4C6.8 35.4 3.8 33.2 2.8 29.2', 'M15 35.4V2.8L2.6 25.6H20',
    'M17.8 2.6H5.8L4.6 16.6C6.4 14.6 8.6 13.8 11 13.8C16 13.8 19.2 18 19.2 24.4C19.2 31.2 15.8 35.4 10.6 35.4C6.8 35.4 3.8 33.2 2.8 29.6',
    'M17.8 6.2C16 3.6 13.8 2.6 11.6 2.6C5.6 2.6 2.8 10 2.8 21C2.8 30 5.8 35.4 11 35.4C16 35.4 19.2 31.4 19.2 25.4C19.2 19.6 16 15.8 11.4 15.8C7 15.8 3.8 19 2.9 23.5', 'M2.8 2.6H19.2C13 12 9 23 8 35.4',
    'M11 17.6C6.6 17.6 4 14.6 4 10C4 5.4 6.8 2.6 11 2.6C15.2 2.6 18 5.4 18 10C18 14.6 15.4 17.6 11 17.6C5.8 17.6 2.8 21 2.8 26.4C2.8 32 6 35.4 11 35.4C16 35.4 19.2 32 19.2 26.4C19.2 21 16.2 17.6 11 17.6',
    'M4.2 31.8C6 34.4 8.2 35.4 10.4 35.4C16.4 35.4 19.2 28 19.2 17C19.2 8 16.2 2.6 11 2.6C6 2.6 2.8 6.6 2.8 12.6C2.8 18.4 6 22.2 10.6 22.2C15 22.2 18.2 19 19.1 14.5'];
  var N = 36, Z = 1.14, XS = [-55, -24.5, 14.5, 45], COLON = -5, MELT = 2200, PTS = {};
  function points(n) {
    if (PTS[n]) return PTS[n];
    var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'), L, o = [], i, q; e.setAttribute('d', LINE[n]); L = e.getTotalLength();
    for (i = 0; i < N; i++) { q = e.getPointAtLength(L * i / (N - 1)); o.push((q.x - 11) * Z, (19 - q.y) * Z); }
    return (PTS[n] = o);
  }
  var FIG = [{}, {}, {}, {}], UD = new Float32Array(N * 8), UX = [0, 0, 0, 0];
  function setDigits(U, d, now) {
    var h = d.getHours() % 12 || 12, m = d.getMinutes(), v = [h > 9 ? 1 : -1, h % 10, m / 10 | 0, m % 10], wx = document.documentElement.classList.contains('has-wx');
    var sh = h > 9 ? 0 : -16, y = wx ? 11 : 6, g, i;
    for (g = 0; g < 4; g++) {
      var F = FIG[g], x = v[g] < 0 ? -999 : XS[g] + sh, to, k = 1; UX[g] = x;
      if (v[g] < 0) { F.n = -1; F.pts = null; continue; }
      to = points(v[g]);
      if (F.n !== v[g]) { F.from = !W.still() && F.pts && now - F.last < 3000 ? F.pts.slice() : null; F.t0 = now; F.n = v[g]; }
      F.last = now;
      if (F.from) { k = Math.min(1, (now - F.t0) / MELT); k = k * k * (3 - 2 * k); if (k >= 1) F.from = null; }
      var sag = F.from ? Math.sin(k * Math.PI) : 0; F.pts = F.pts || [];
      for (i = 0; i < N; i++) {
        var a = F.from ? F.from[i * 2] * (1 - k) + to[i * 2] * k : to[i * 2], b = F.from ? F.from[i * 2 + 1] * (1 - k) + to[i * 2 + 1] * k : to[i * 2 + 1];
        F.pts[i * 2] = a; F.pts[i * 2 + 1] = b;
        UD[(g * N + i) * 2] = x + a * (1 - 0.18 * sag); UD[(g * N + i) * 2 + 1] = y + b - sag * (1.5 + 2.5 * Math.abs(Math.sin(i * 2.4)));
      }
    }
    U.v4('uD', UD);   // two points to a vec4
     U.f('uX', UX[0], UX[1], UX[2], UX[3]); U.f('uC', COLON + sh, y);
  }
  W.shader('liquid-digits', { 
    main: plateMain('uniform vec4 uD[' + (N * 2 + 1) + ']; uniform vec4 uX; uniform vec2 uC;\n' +
      'void near(vec2 p, vec2 a, vec2 b, inout float bd, inout vec2 bv){ vec2 pa=p-a, ba=b-a, v=pa-ba*clamp(dot(pa,ba)/max(dot(ba,ba),1e-4),0.,1.); float l=dot(v,v); if(l<bd){ bd=l; bv=v; } }',
      ['  float bs=field(); vec3 bc=tint(); vec2 bq=Q/max(S,1e-8); begin(.7); add(bs,bq,bc);',
        '  vec3 dc=mix(vec3(.16,.90,.86),vec3(1.,.42,.80),clamp((p.y-uC.y)/44.+.5,0.,1.));',
        '  for(int g=0;g<4;g++){ float x=g==0?uX.x:g==1?uX.y:g==2?uX.z:uX.w; if(abs(p.x-x)<24.&&abs(p.y-uC.y)<36.){ float bd=1e4; vec2 bv=vec2(0.);',
        // one smooth tube per figure: only its nearest stretch counts, then the whole figure joins the rest of the wax
        '    for(int i=0;i<' + N / 2 + ';i++){ vec4 s=uD[g*' + N / 2 + '+i]; near(p,s.xy,s.zw,bd,bv); if(i<' + (N / 2 - 1) + ') near(p,s.zw,uD[g*' + N / 2 + '+i+1].xy,bd,bv); }',
        '    add(sqrt(bd)-3.,bv/3.,dc); } }',
        '  float bo=sin(uT*1.5708); ball(p,uC+vec2(0.,8.+.8*bo),2.7+.25*bo,cn); ball(p,uC+vec2(0.,-8.-.8*bo),2.7-.25*bo,cm);'].join('\n')),
    set: function (U, d, s, now) { setPlate(U, s); setDigits(U, d, now); }
  });

  // ---------------------------------------------------------------- the case
  var DEFS = '<defs>' +
    '<radialGradient id="lqPlum" cx=".42" cy=".3" r=".85"><stop offset="0" stop-color="#2b3a94"/><stop offset=".6" stop-color="#1b2468"/><stop offset="1" stop-color="#0c1140"/></radialGradient>' +
    '<linearGradient id="lqNum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4ffff"/><stop offset="1" stop-color="#8fe6ec"/></linearGradient>' +
    '<linearGradient id="lqHand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e6fbff"/><stop offset="1" stop-color="#9cc9e6"/></linearGradient>' +
    '<linearGradient id="lqCop" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".22" stop-color="#a9b9cf"/><stop offset=".5" stop-color="#55657f"/><stop offset=".74" stop-color="#cfdbea"/><stop offset="1" stop-color="#2b3750"/></linearGradient>' +
    '<linearGradient id="lqCop2" x1=".9" y1="1" x2=".1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#8797b0"/><stop offset="1" stop-color="#232d44"/></linearGradient>' +
    '<linearGradient id="lqGl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>';
  function ring(r, w, fill, op) { return '<circle cx="50" cy="50" r="' + f1(r) + '" fill="none" stroke="' + fill + '" stroke-width="' + f1(w) + '"' + (op ? ' stroke-opacity="' + op + '"' : '') + '/>'; }
  function layer(box, s) { return '<svg ' + box + ' style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">' + DEFS + s + '</svg>'; }
  var NUM = ["M-3.41 -4.72Q-2.83 -4.72 -2.64 -4.43Q-2.45 -4.14 -2.41 -3.47Q-2.3 -1.88 -2.3 0.37Q-2.3 2.63 -2.44 4.1Q-2.48 4.42 -2.72 4.67Q-2.96 4.92 -3.36 4.94Q-4.15 5 -5.19 5Q-6.22 5 -7.14 4.94Q-7.56 4.92 -7.81 4.66Q-8.05 4.41 -8.07 4.1Q-8.18 2.21 -8.18 0.5Q-8.18 -1.22 -8.16 -1.79L-8.79 -1.83Q-9.39 -1.87 -9.39 -2.61Q-9.39 -3.34 -9.27 -3.59Q-9.14 -3.83 -8.65 -3.92Q-5.9 -4.49 -3.41 -4.72ZM-0.83 4.45 -0.95 3.69Q-0.98 3.57 -0.98 3.44Q-0.98 2.99 -0.62 2.72Q0.8 1.7 1.91 0.54Q3.02 -0.61 3.02 -1.39Q3.02 -1.92 2.67 -2.26Q2.33 -2.6 1.89 -2.6Q0.88 -2.6 -0.01 -1.8Q-0.15 -1.66 -0.35 -1.7Q-0.95 -1.83 -0.95 -3.04Q-0.95 -3.46 -0.77 -3.69Q-0.58 -3.92 -0.14 -4.14Q1.61 -5 3.87 -5Q6.12 -5 7.23 -4.22Q8.33 -3.44 8.33 -2.21Q8.33 -0.99 7.69 -0.08Q7.05 0.83 5.71 1.91Q5.42 2.13 5.42 2.32Q5.42 2.56 5.81 2.56Q5.83 2.56 5.86 2.56L8.85 2.43Q8.87 2.43 8.88 2.43Q9.12 2.43 9.25 2.73Q9.39 3.03 9.39 3.6Q9.39 4.17 9.2 4.55Q9.01 4.93 8.43 4.94Q6.39 4.99 4.41 4.99Q2.43 4.99 1.24 4.96Q0.05 4.93 -0.08 4.92Q-0.21 4.92 -0.41 4.88Q-0.61 4.83 -0.7 4.73Q-0.79 4.63 -0.83 4.45Z", "M2.51 -5Q3.11 -5 3.3 -4.7Q3.49 -4.4 3.53 -3.71Q3.65 -2.08 3.65 0.24Q3.65 2.56 3.5 4.08Q3.46 4.4 3.21 4.66Q2.96 4.91 2.55 4.94Q1.74 5 0.68 5Q-0.38 5 -1.33 4.94Q-1.76 4.91 -2.01 4.65Q-2.27 4.39 -2.28 4.08Q-2.4 2.13 -2.4 0.37Q-2.4 -1.4 -2.38 -1.98L-3.02 -2.02Q-3.65 -2.06 -3.65 -2.82Q-3.65 -3.58 -3.52 -3.83Q-3.39 -4.08 -2.88 -4.18Q-0.06 -4.76 2.51 -5Z", "M-5.04 4.46 -5.17 3.7Q-5.19 3.58 -5.19 3.45Q-5.19 3 -4.83 2.73Q-3.41 1.71 -2.3 0.55Q-1.19 -0.61 -1.19 -1.38Q-1.19 -1.92 -1.53 -2.26Q-1.88 -2.6 -2.32 -2.6Q-3.33 -2.6 -4.23 -1.8Q-4.36 -1.66 -4.56 -1.7Q-5.17 -1.82 -5.17 -3.04Q-5.17 -3.45 -4.98 -3.69Q-4.79 -3.92 -4.35 -4.14Q-2.6 -5 -0.34 -5Q1.92 -5 3.02 -4.22Q4.13 -3.44 4.13 -2.21Q4.13 -0.98 3.49 -0.07Q2.85 0.84 1.51 1.92Q1.22 2.14 1.22 2.33Q1.22 2.57 1.6 2.57Q1.63 2.57 1.66 2.57L4.65 2.44Q4.67 2.44 4.68 2.44Q4.92 2.44 5.06 2.74Q5.19 3.04 5.19 3.61Q5.19 4.19 5 4.56Q4.81 4.94 4.23 4.96Q2.18 5 0.2 5Q-1.78 5 -2.97 4.97Q-4.16 4.94 -4.29 4.94Q-4.42 4.93 -4.62 4.89Q-4.82 4.85 -4.91 4.74Q-5 4.64 -5.04 4.46Z", "M-3.94 2.24 -2.24 2.3Q-1.48 2.3 -1.06 1.97Q-0.81 1.77 -0.81 1.43Q-0.81 0.57 -1.85 0.57Q-2.22 0.57 -2.71 0.66Q-3.19 0.75 -3.29 0.75Q-3.87 0.75 -3.87 -0.23Q-3.87 -0.65 -3.72 -0.77Q-3.57 -0.89 -3.34 -0.92Q-3.11 -0.94 -2.74 -0.95Q-2.36 -0.96 -2.08 -0.97Q-1.28 -1.04 -0.97 -1.28Q-0.66 -1.52 -0.66 -1.9Q-0.66 -2.28 -0.94 -2.48Q-1.21 -2.68 -1.64 -2.68Q-2.49 -2.68 -3.37 -1.93Q-3.5 -1.82 -3.69 -1.82Q-3.87 -1.82 -4.03 -2.05Q-4.27 -2.36 -4.27 -2.94Q-4.27 -3.52 -4.09 -3.75Q-3.91 -3.98 -3.38 -4.24Q-2.86 -4.5 -1.81 -4.75Q-0.75 -5 0.18 -5Q1.12 -5 1.74 -4.89Q2.36 -4.77 2.96 -4.5Q3.57 -4.23 3.94 -3.72Q4.31 -3.21 4.31 -2.51Q4.31 -1.82 3.95 -1.28Q3.58 -0.74 2.91 -0.55Q3.81 -0.23 4.27 0.42Q4.73 1.06 4.73 1.86Q4.73 3.4 3.52 4.2Q2.32 5 0.51 5Q-2.75 5 -4.02 4.58Q-4.62 4.38 -4.7 3.89Q-4.73 3.73 -4.73 3.4Q-4.73 3.06 -4.7 2.9Q-4.64 2.24 -3.94 2.24Z", "M5.09 2.89 4.77 2.91Q4.75 3.39 4.69 4.08Q4.65 4.4 4.4 4.66Q4.15 4.91 3.74 4.94Q2.93 5 1.86 5Q0.8 5 -0.16 4.94Q-0.57 4.91 -0.82 4.66Q-1.07 4.4 -1.12 3.98Q-1.17 3.55 -1.19 2.91H-4.31Q-5.04 2.88 -5.37 2.72Q-5.7 2.55 -5.7 2.08L-5.72 1.42Q-5.72 0.85 -5.43 0.48Q-3.7 -1.84 -0.8 -4.82Q-0.55 -5 -0.11 -5H3.7Q4.3 -5 4.49 -4.7Q4.68 -4.4 4.74 -3.57Q4.79 -2.74 4.79 0.08V0.65H5.09Q5.39 0.65 5.55 0.85Q5.72 1.06 5.72 1.3V2.13Q5.72 2.87 5.09 2.89ZM-2.92 0.39Q-2.92 0.65 -2.65 0.65H-1.22V-1.74Q-1.51 -1.43 -1.79 -1.1Q-2.06 -0.78 -2.35 -0.43Q-2.65 -0.09 -2.78 0.08Q-2.92 0.25 -2.92 0.39Z", "M3.76 -3.92Q3.76 -2.66 3.12 -2.66L0.13 -2.7Q-0.21 -2.7 -0.26 -2.49Q-0.34 -2.16 -0.34 -1.99Q-0.34 -1.66 -0.06 -1.66Q0.12 -1.68 0.46 -1.68Q2.39 -1.68 3.43 -0.76Q4.46 0.16 4.46 1.51Q4.46 2.86 3.32 3.93Q2.17 5 0.23 5Q-2.68 5 -3.81 4.57Q-4.35 4.38 -4.43 3.88Q-4.46 3.72 -4.46 3.43Q-4.46 3.15 -4.38 2.66Q-4.32 1.94 -3.91 1.94Q-3.72 1.94 -3.19 2.06Q-2.66 2.17 -2.35 2.17Q-0.96 2.17 -0.96 1.11Q-0.96 0.72 -1.28 0.45Q-1.59 0.17 -2.17 0.17Q-2.19 0.17 -3.18 0.26Q-3.61 0.26 -3.79 0.08Q-3.97 -0.09 -3.97 -0.67Q-3.97 -1.25 -3.69 -4.13Q-3.65 -4.56 -3.43 -4.77Q-3.21 -4.97 -2.72 -4.97L0.94 -5Q2.2 -5 2.77 -4.98Q3.33 -4.96 3.51 -4.82Q3.76 -4.63 3.76 -3.92Z", "M5.14 1.5Q5.14 3.17 3.74 4.08Q2.35 5 0.39 5Q-2.46 5 -3.98 3.63Q-4.5 3.17 -4.82 2.42Q-5.14 1.68 -5.14 0.79Q-5.14 -0.09 -4.88 -0.89Q-4.61 -1.69 -4.04 -2.43Q-3.47 -3.18 -2.65 -3.75Q-1.83 -4.32 -0.61 -4.66Q0.6 -5 2.06 -5Q2.56 -5 3.22 -4.93Q3.68 -4.88 3.94 -4.46Q4.2 -4.03 4.2 -3.54Q4.2 -3.04 3.97 -2.66Q3.74 -2.28 3.29 -2.28Q2.86 -2.32 2.46 -2.32Q1.55 -2.32 1.03 -2.03Q0.5 -1.73 0.23 -1Q0.97 -1.29 1.76 -1.29Q3.21 -1.29 4.17 -0.55Q5.14 0.19 5.14 1.5ZM0.88 1.78Q0.88 1.25 0.69 0.91Q0.5 0.57 0.15 0.57Q-0.2 0.57 -0.39 0.94Q-0.59 1.3 -0.59 1.84Q-0.59 2.38 -0.38 2.68Q-0.17 2.99 0.12 2.99Q0.42 2.99 0.65 2.65Q0.88 2.31 0.88 1.78Z", "M-1.23 -5 3.76 -4.97Q4.28 -4.97 4.48 -4.84Q4.79 -4.65 4.79 -3.64Q4.79 -3.14 4.61 -2.78Q4.44 -2.42 3.72 -0.97Q3.01 0.47 2.73 1.02Q1.85 2.78 0.86 4.45Q0.66 4.77 0.49 4.89Q0.31 5 -0.08 5Q-3.06 5 -4.1 4.92Q-4.79 4.86 -4.79 4.38Q-4.79 4.11 -4.56 3.7Q-3.33 1.51 -2.42 0.01Q-1.51 -1.5 -1.3 -1.86Q-1.09 -2.23 -1.09 -2.34Q-1.09 -2.64 -1.41 -2.64Q-1.41 -2.64 -4.14 -2.58Q-4.44 -2.58 -4.58 -2.85Q-4.72 -3.11 -4.72 -3.48Q-4.72 -3.86 -4.68 -4.26Q-4.63 -4.66 -4.45 -4.8Q-4.27 -4.94 -3.44 -4.97Q-2.61 -5 -1.23 -5Z", "M-4.91 1.89Q-4.91 0.18 -3.22 -0.56Q-4.39 -1.31 -4.39 -2.23Q-4.39 -3.16 -3.72 -3.79Q-2.47 -5 0.06 -5Q2.46 -5 3.67 -3.95Q4.29 -3.41 4.29 -2.69Q4.29 -1.51 3.16 -0.83Q4.91 0.07 4.91 1.81Q4.91 2.79 4.13 3.54Q3.36 4.29 2.19 4.64Q1.03 5 -0.24 5Q-1.5 5 -2.52 4.68Q-3.55 4.35 -4.23 3.63Q-4.91 2.91 -4.91 1.89ZM0.76 1.96Q0.76 1.38 -0.4 0.8Q-0.83 1.19 -0.83 1.68Q-0.83 2.17 -0.55 2.38Q-0.26 2.58 0.07 2.58Q0.4 2.58 0.58 2.39Q0.76 2.2 0.76 1.96ZM-0.77 -2.74Q-0.77 -2.2 0.22 -1.84Q0.6 -2.17 0.6 -2.66Q0.6 -2.94 0.42 -3.13Q0.25 -3.32 -0.07 -3.32Q-0.38 -3.32 -0.58 -3.14Q-0.77 -2.97 -0.77 -2.74Z", "M-3.23 2.61 -2.6 2.62Q-1.7 2.62 -1.06 2.25Q-0.43 1.87 -0.08 0.92Q-0.93 1.3 -1.94 1.3Q-3.3 1.3 -4.17 0.6Q-5.03 -0.11 -5.03 -1.36Q-5.03 -2.61 -4.35 -3.43Q-3.04 -5 -0.21 -5Q2.53 -5 3.95 -3.63Q4.44 -3.15 4.74 -2.4Q5.03 -1.66 5.03 -0.65Q5.03 0.37 4.64 1.33Q4.25 2.28 3.43 3.1Q2.6 3.91 1.15 4.42Q-0.31 4.93 -2.27 5H-2.47Q-2.82 5 -3.31 4.97Q-3.8 4.93 -4.07 4.49Q-4.33 4.05 -4.33 3.51Q-4.33 2.97 -4.04 2.79Q-3.74 2.61 -3.23 2.61ZM-1 -1.84Q-1 -1.32 -0.79 -0.96Q-0.58 -0.6 -0.24 -0.61Q0.1 -0.62 0.28 -0.95Q0.46 -1.29 0.46 -1.83Q0.46 -2.36 0.25 -2.69Q0.03 -3.01 -0.26 -3.01Q-0.56 -3.01 -0.78 -2.69Q-1 -2.36 -1 -1.84Z", "M-3.44 -4.7Q-2.88 -4.7 -2.69 -4.42Q-2.51 -4.14 -2.47 -3.48Q-2.36 -1.94 -2.36 0.26Q-2.36 2.46 -2.5 3.9Q-2.54 4.21 -2.77 4.45Q-3.01 4.69 -3.4 4.72Q-4.17 4.77 -5.17 4.77Q-6.18 4.77 -7.08 4.72Q-7.49 4.69 -7.73 4.44Q-7.97 4.19 -7.98 3.9Q-8.09 2.06 -8.09 0.38Q-8.09 -1.29 -8.08 -1.84L-8.68 -1.88Q-9.27 -1.92 -9.27 -2.64Q-9.27 -3.36 -9.15 -3.6Q-9.03 -3.83 -8.55 -3.92Q-5.87 -4.48 -3.44 -4.7ZM2.79 -0.01Q2.79 0.94 3.08 1.65Q3.37 2.37 3.88 2.37Q4.38 2.37 4.67 1.65Q4.96 0.94 4.96 -0Q4.96 -0.94 4.67 -1.61Q4.38 -2.28 3.88 -2.28Q3.37 -2.28 3.08 -1.62Q2.79 -0.95 2.79 -0.01ZM6.24 4.58Q5.19 5 3.9 5Q2.61 5 1.56 4.58Q0.51 4.15 -0.14 3.44Q-0.79 2.73 -1.14 1.85Q-1.48 0.97 -1.48 0.01Q-1.48 -0.94 -1.14 -1.83Q-0.79 -2.72 -0.14 -3.43Q0.51 -4.14 1.56 -4.57Q2.61 -5 3.9 -5Q5.19 -5 6.24 -4.57Q7.28 -4.14 7.94 -3.43Q8.59 -2.72 8.93 -1.83Q9.27 -0.94 9.27 0.01Q9.27 0.97 8.93 1.85Q8.59 2.73 7.94 3.44Q7.28 4.15 6.24 4.58Z", "M-1.6 -5Q-1.01 -5 -0.81 -4.7Q-0.62 -4.4 -0.58 -3.71Q-0.47 -2.08 -0.47 0.24Q-0.47 2.56 -0.61 4.08Q-0.65 4.4 -0.9 4.66Q-1.15 4.91 -1.56 4.94Q-2.37 5 -3.43 5Q-4.5 5 -5.45 4.94Q-5.87 4.91 -6.13 4.65Q-6.38 4.39 -6.4 4.08Q-6.51 2.13 -6.51 0.37Q-6.51 -1.4 -6.5 -1.98L-7.13 -2.02Q-7.76 -2.06 -7.76 -2.82Q-7.76 -3.58 -7.63 -3.83Q-7.5 -4.08 -6.99 -4.18Q-4.17 -4.76 -1.6 -5ZM6.62 -5Q7.22 -5 7.41 -4.7Q7.6 -4.4 7.64 -3.71Q7.76 -2.08 7.76 0.24Q7.76 2.56 7.62 4.08Q7.57 4.4 7.33 4.66Q7.08 4.91 6.67 4.94Q5.86 5 4.79 5Q3.73 5 2.78 4.94Q2.35 4.91 2.1 4.65Q1.84 4.39 1.83 4.08Q1.72 2.13 1.72 0.37Q1.72 -1.4 1.73 -1.98L1.09 -2.02Q0.47 -2.06 0.47 -2.82Q0.47 -3.58 0.59 -3.83Q0.72 -4.08 1.23 -4.18Q4.06 -4.76 6.62 -5Z"];
  var E = ' stroke="#0c1140" stroke-width=".7" stroke-linejoin="round"';
  function bezel(r0) {   // a turned copper rim from r0 out to the clock's edge
    var R1 = 56.6, w = R1 - r0;
    return ring(r0 + w / 2, w, 'url(#lqCop)') + ring(r0 + w * 0.36, w * 0.34, 'url(#lqCop2)') + ring(R1 - 0.25, 0.5, '#10172c') + ring(r0 + w * 0.74, 0.35, '#ffffff', 0.55) + ring(r0, 0.55, '#0a1026');
  }
  function shine(r) {    // window light on the curved glass
    var a = pol(r, -72), b = pol(r, 30), q = f1(r * 1.32);
    return '<path d="M' + f1(a[0]) + ' ' + f1(a[1]) + 'A' + r + ' ' + r + ' 0 0 1 ' + f1(b[0]) + ' ' + f1(b[1]) + 'A' + q + ' ' + q + ' 0 0 0 ' + f1(a[0]) + ' ' + f1(a[1]) + 'Z" fill="url(#lqGl)"/>';
  }
  function paddle(id, len, w, stem) {
    var y = 50 - len, b = y + len * 0.52;
    return '<g id="' + id + '" class="hand"><path d="M50 ' + f1(y) + 'C' + f1(50 + w * 0.3) + ' ' + f1(y + len * 0.14) + ' ' + f1(50 + w) + ' ' + f1(b - len * 0.24) + ' ' + f1(50 + w) + ' ' + f1(b - 3.5) +
      'C' + f1(50 + w) + ' ' + f1(b + 1.5) + ' ' + f1(50 + stem) + ' ' + f1(b + 1) + ' ' + f1(50 + stem) + ' ' + f1(b + 4) + 'L' + f1(50 + stem) + ' 56A' + stem + ' ' + stem + ' 0 0 1 ' + f1(50 - stem) + ' 56L' + f1(50 - stem) + ' ' + f1(b + 4) +
      'C' + f1(50 - stem) + ' ' + f1(b + 1) + ' ' + f1(50 - w) + ' ' + f1(b + 1.5) + ' ' + f1(50 - w) + ' ' + f1(b - 3.5) + 'C' + f1(50 - w) + ' ' + f1(b - len * 0.24) + ' ' + f1(50 - w * 0.3) + ' ' + f1(y + len * 0.14) + ' 50 ' + f1(y) + 'Z" fill="url(#lqHand)"' + E + '/></g>';
  }
  function hands(h, m, s, col) {
    return '<g class="hlow">' + paddle('hhour', h, 3.7, 1.15) + '</g><g class="hlow">' + paddle('hmin', m, 2.6, 0.95) + '</g>' +
      '<g class="hhigh"><g id="hsec" class="hand"><path d="M50 62V' + f1(50 - s) + '" stroke="' + col + '" stroke-width=".75" stroke-linecap="round"/><circle cx="50" cy="' + f1(50 - s + 6) + '" r="1.9" fill="' + col + '"/><circle cx="50" cy="61.5" r="1.6" fill="' + col + '"/></g>' +
      '<circle cx="50" cy="50" r="3.3" fill="url(#lqCop)" stroke="#0c1140" stroke-width=".5"/><circle cx="50" cy="50" r="1.2" fill="#0c1140"/></g>';
  }
  function numerals() {
    var s = '', i, p;
    for (i = 0; i < 12; i++) { p = pol(40.8, i * 30);
      s += '<g transform="translate(' + f1(p[0]) + ' ' + f1(p[1]) + ') scale(' + (i % 3 ? 0.66 : 0.84) + ')"><path class="lqn" data-h="' + i + '" d="' + NUM[i] + '" fill="url(#lqNum)" stroke="#070b2c" stroke-width="1.1" paint-order="stroke" stroke-linejoin="round"/></g>'; }
    return s;
  }
  function minutes(r, col) { var s = '', i, p; for (i = 0; i < 60; i++) if (i % 5) { p = pol(r, i * 6); s += '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r=".42" fill="' + col + '"/>'; } return s; }
  function dial() {
    return W.canvas('liquid-dial') + layer(VB, ring(41.2, 15.4, 'url(#lqPlum)') + shine(31.6) + ring(33.6, 1.5, 'url(#lqCop)') + ring(34.4, 0.3, '#070b2c') + ring(32.8, 0.3, '#070b2c') + bezel(48.4) + minutes(47, '#bfeaf5'));
  }
  // Marks for the chime cues: unseen over the wax, plain dots on a screen without WebGL.
  function mark(h, x, y) { var big = h % 3 === 0; return '<circle class="npwx lqs" data-h="' + h + '" cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + (big ? 3.6 : 2.3) + '" fill="' + (big ? '#ff70c2' : '#2ad6d6') + '"/>'; }
  function analog() { return DEFS + numerals() + hands(21, 32, 34, '#ff7ac0'); }
  function plate(name) {
    function rim(inset, w, fill, op) { return '<rect x="' + inset + '" y="' + inset + '" width="' + (PW - 2 * inset) + '" height="' + (PH - 2 * inset) + '" rx="' + (13 - inset) + '" fill="none" stroke="' + fill + '" stroke-width="' + w + '"' + (op ? ' stroke-opacity="' + op + '"' : '') + '/>'; }
    var s = '<path d="M7 34V16A9 9 0 0 1 16 7H132C92 9 24 14 7 34Z" fill="url(#lqGl)" fill-opacity=".8"/>' + rim(2.1, 4.2, 'url(#lqCop)') + rim(1.7, 1.3, 'url(#lqCop2)') + rim(3.3, 0.35, '#ffffff', 0.55) + rim(4.4, 0.5, '#0a1026') + rim(0.25, 0.5, '#10172c'), i;
    for (i = 0; i < 12; i++) s += mark(i, PW / 2 + BEAD[i * 2], PH / 2 - BEAD[i * 2 + 1]);
    return '<div class="lqp">' + W.canvas(name) + '</div>' + layer('viewBox="0 0 ' + PW + ' ' + PH + '"', s);
  }

  // Digital's own layer: AM/PM and the date, plus the figures as plain lines for a screen without WebGL.
  function face() {
    var s = '<svg class="lqd" viewBox="0 0 ' + PW + ' ' + PH + '" aria-hidden="true"><g class="lqt"><g class="lqw">', i;
    for (i = 0; i < 4; i++) s += '<g class="lqs" data-d="' + i + '" transform="translate(' + f1(94 + XS[i] - 11 * Z) + ' ' + f1(48 - 19 * Z) + ')scale(' + Z + ')"></g>';
    return s + '<g class="lqs" fill="#ff70c2"><circle cx="' + (94 + COLON) + '" cy="40" r="2.7"/><circle cx="' + (94 + COLON) + '" cy="56" r="2.7"/></g>' +
      '<text class="lqa" data-ap="1" x="' + (94 + 61) + '" y="' + f1(48 + 18 * Z) + '"></text></g><text class="lqdt" data-date="1" x="94" y="82.5"></text></g></svg>';
  }
  function digit(n) { return '<path d="' + LINE[n] + '" fill="none" stroke="#4fe0dc" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>'; }

  // ---------------------------------------------------------------- chimes
  function chimes(C) {
    function drop(s, t, n, p) { s.note(t, 'chirp', [C.n(n), C.n(n) * 1.9], 0.09, 0.16, p); }
    function pad(s, t, notes) { notes.forEach(function (n, i) { s.note(t + i * 0.09, 'soft', n, 3.4, 0.1); }); }
    return {
      hour: function () {
        var s = new C.Seq(), T = 0.36;
        pad(s, 0, ['F3', 'C4', 'E4', 'A4']); pad(s, 8 * T, ['G3', 'D4', 'F4', 'B4']); pad(s, 16 * T, ['E3', 'B3', 'D4', 'G4']); pad(s, 24 * T, ['F3', 'C4', 'G4', 'B4']);
        ['A4', 'C5', 'E5', 'B5', 'A5', 'E5', 'G5', null, 'B4', 'D5', 'G5', 'A5', 'F5', 'D5', 'E5', null, 'G4', 'B4', 'D5', 'G5', 'F#5', 'D5', 'B4', null, 'C5', 'E5', 'G5', 'B5', 'C6', 'B5', 'G5', 'E6']
          .forEach(function (n, i) { if (n) s.note(i * T, i % 4 ? 'vib' : 'glock', n, 1.7, 0.13, i % 12); });
        drop(s, 7.3 * T, 'A4', 7); drop(s, 7.7 * T, 'E5', 5); drop(s, 15.3 * T, 'B4', 9); drop(s, 23.3 * T, 'G4', 3); drop(s, 23.7 * T, 'D5', 1);
        pad(s, 32.5 * T, ['F3', 'C4', 'E4', 'B4', 'G5']); s.cue(32.5 * T, 'all'); return s.done(14);
      },
      half: function () { var s = new C.Seq(); pad(s, 0, ['F3', 'C4', 'E4', 'A4']); ['A4', 'C5', 'E5', 'B5', 'G5'].forEach(function (n, i) { s.note(i * 0.36, 'vib', n, 1.7, 0.14, 4 + i); }); drop(s, 2, 'E5', 9); pad(s, 2.4, ['F3', 'C4', 'G4', 'B4']); s.cue(2.4, 'all'); return s.done(5); },
      quarter: function () { var s = new C.Seq(); drop(s, 0, 'A4', 'pos'); s.note(0.3, 'vib', 'E5', 1.6, 0.15, 'pos'); s.note(0.66, 'glock', 'B5', 1.4, 0.1, 'pos'); return s.done(2.4); },
      strike: { gap: 1.2, fn: function (s, t) { s.note(t, 'vib', 'F4', 1.6, 0.2, 'hour'); s.note(t, 'soft', 'F3', 1.4, 0.12); } }
    };
  }

  // ---------------------------------------------------------------- styles
  // Flip's figures: Shrikhand (Fontstage, SIL Open Font License 1.1, https://openfontlicense.org), figures and A M P only.
  var FONT = 'data:font/woff2;base64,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';
  var A = 'html.face-liquid ', F = 'html.face-liquid-flip ', D = 'html.face-liquid-digital ', LIQ = 'radial-gradient(circle at 50% 112%, #5a2fb0, #1b2468 45%, #0a0d33)';
  var INK = 'color: #eefcff; text-shadow: 0 0 .5em rgba(6,10,50,.9), 0 0 .3em rgba(6,10,50,.95), 0 .06em .16em rgba(6,10,50,.95);';
  var CSS = W.MARK_CSS + 'html.np-wax .lqs { fill-opacity: 0; stroke-opacity: 0; } html.np-wax .lqs * { fill-opacity: 0; stroke-opacity: 0; }\n' +
    'html:root.face-liquid #dial { inset: 0; border-radius: 50%; overflow: hidden; background: ' + LIQ + '; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
    A + '#aweather, ' + A + '#digital { ' + INK + ' }\n';
  var PLATE_CSS = CSS + '.lqp { position: absolute; inset: 0; border-radius: 6.9% / 12%; overflow: hidden; background: ' + LIQ + '; }\n' +
    F + '#aweather, ' + D + '#aweather { ' + INK + ' bottom: 20.5%; font-weight: 600; font-size: calc(var(--art) * .031); max-width: 70%; }\n';
  var G = 'calc(var(--art) * ', FLIP_CSS = PLATE_CSS +
    '@font-face { font-family: "NP Shrikhand"; src: url(' + FONT + ') format("woff2"); font-display: block; }\n' +
    'html.face-liquid-flip.has-wx #timeface { bottom: 10%; }\n' + F + '.fl { transform: scale(.84); }\n' +
    F + '.fc { font-family: "NP Shrikhand", Figtree, sans-serif; font-weight: 400; font-size: ' + G + '.168); color: #d8fff8; filter: drop-shadow(0 ' + G + '.01) ' + G + '.014) rgba(2,4,30,.65)); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(#3a55b8, #24307f); box-shadow: inset 0 ' + G + '.003) 0 rgba(205,235,255,.55), inset 0 0 0 ' + G + '.0015) rgba(170,220,255,.22); }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(#1a2468, #3a2a8c 55%, #7b3fc4 100%); box-shadow: inset 0 0 0 ' + G + '.0015) rgba(170,220,255,.22); }\n' +
    F + '.fc::after { background: #070b2c; height: ' + G + '.0042); }\n' +
    F + '.fc::before { content: ""; position: absolute; z-index: 6; left: ' + G + '-.004); right: ' + G + '-.004); top: 50%; height: ' + G + '.02); margin-top: ' + G + '-.01); border-radius: 3px; background: linear-gradient(90deg, #ffffff, #55657f) left / ' + G + '.008) 100% no-repeat, linear-gradient(90deg, #ffffff, #55657f) right / ' + G + '.008) 100% no-repeat; }\n' +
    F + '.fc.fapc { font-family: inherit; font-weight: 700; font-size: ' + G + '.044); color: #ff9ed2; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: linear-gradient(#1a2468, #3a2a8c); }\n' +
    F + '.fcol { padding: 0; gap: ' + G + '.036); } ' + F + '.fcol i { width: ' + G + '.032); height: ' + G + '.032); background: radial-gradient(circle at 36% 28%, #ffffff 0 9%, transparent 16%), radial-gradient(circle at 46% 62%, #ffc0e4, #ff6cc0 60%, #a53ad0); box-shadow: 0 0 ' + G + '.02) rgba(255,110,200,.6); }\n' +
    F + '.fcol i + i { background: radial-gradient(circle at 36% 28%, #ffffff 0 9%, transparent 16%), radial-gradient(circle at 46% 62%, #a8fff2, #2ad6d6 60%, #2a5ad0); }\n' +
    'html.lite.face-liquid-flip .fc { filter: none; }\n';
  var DIGITAL_CSS = PLATE_CSS +
    'html:root.face-liquid-digital #timeface { inset: ' + G + '.03); } .lqd { display: block; width: 100%; height: 100%; overflow: visible; }\n' +
    '.lqa { font-size: 8px; font-weight: 800; letter-spacing: .3px; fill: #ff9ed2; } .lqdt { font-size: 6.4px; font-weight: 700; text-anchor: middle; fill: #eefcff; paint-order: stroke; stroke: rgba(6,10,50,.55); stroke-width: 1.2px; }\n' +
    'html.has-wx .lqt { transform: translate(0, -5px); } #timeface.h1 .lqw { transform: translate(-16px, 0); }\n';

  function tick(d) { W.tick(d); }
  NPFace.register('liquid', { analog: analog, dial: dial, tick: tick, css: CSS, chimes: chimes });
  NPFace.register('liquid-flip', { dial: function () { return plate('liquid-plate'); }, tick: tick, css: FLIP_CSS, chimes: chimes });
  NPFace.register('liquid-digital', { dial: function () { return plate('liquid-digits'); }, face: face, digit: digit, tick: tick, css: DIGITAL_CSS, chimes: chimes });
})();
