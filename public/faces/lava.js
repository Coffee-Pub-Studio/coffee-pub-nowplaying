// Clock faces: Lava Lamp, Lava Lamp Flip and Lava Lamp Digital.
// Lava Lamp: the hands and the hour marks are the wax itself. The hands melt together when they cross, and the seconds are a
// bead that runs through the hours. Flip: plum glass flaps lit from below. Digital: wax figures that melt into the next one.
// Flip and Digital sit on a glass plate with the same twelve wax beads round it, so all three share the chimes: a slow
// late-sixties groove; each note swells a bead and drops a blob off it.
// The wax is drawn by the shared kit in public/scenes/wax.js. Built-in faces; see public/faces/engine.js for the contract.
(function () {
  'use strict';
  var K = NPFace.kit, W = window.NPWax, pol = K.pol, f1 = K.f1, TAU = Math.PI * 2;
  // The dial's canvas and case cover the whole clock: #analog's 0-100 box plus the 6% round it.
  var BOX = 113.64, VB = 'viewBox="-6.82 -6.82 113.64 113.64"', PW = 188, PH = 108;

  // ---------------------------------------------------------------- the wax
  var COL = 'vec3 cm=vec3(1.,.44,.10), ch=vec3(1.,.16,.40), cn=vec3(1.,.70,.16);';   // orange, pink, gold
  // Plum liquid, far-off blobs and the bulb's glow. hw, hh = half the width and height.
  function liquid(hw, hh) {
    return ['  begin(4.); for(int i=0;i<6;i++){ float f=float(i); float ph=uT*(.012+h1(f+3.)*.012)+h1(f+7.);',
      '    ball(p,vec2((h1(f+1.)-.5)*' + f1(hw * 1.45) + '+sin(uT*.05+f)*5.,-cos(ph*6.2831)*' + f1(hh * 0.92) + '),6.+h1(f+11.)*6.,vec3(1.)); }',
      '  float far=smoothstep(3.5,-4.5,field()); float v=p.y/' + f1(hh) + '*.5+.5;',
      '  vec3 b=mix(vec3(.40,.03,.27),vec3(.10,.03,.24),clamp(v*1.15,0.,1.)); b+=vec3(.62,.17,.12)*exp(-length(vec2(p.x*' + f1(hh / hw) + ',p.y+' + f1(hh * 1.12) + '))/' + f1(hh * 0.4) + ');',
      '  b+=vec3(.20,.03,.10)*far;'].join('\n');
  }
  var SHOW = '  float d=field(); b+=tint()*.42*exp(-max(d,0.)/3.6); b*=1.-.35*exp(-max(d,0.)/.9); vec3 c=mix(b,wax(),smoothstep(px,-px,d));';
  W.shader('lava-dial', {
    main: ['uniform vec3 uA;',
      'void main(){ vec2 p=(gl_FragCoord.xy/uRes-.5)*' + BOX + '; float px=' + BOX + '/uRes.x;', liquid(50, 50), COL, '  begin(1.25);',
      '  for(int i=0;i<12;i++){ float f=float(i), e=uE[i], hit=hitv(e); vec2 u=dirv(f*.5235988); float big=mod(f,3.)<.5?1.:0.;',
      '    float r=mix(2.35,3.7,big)*(1.+.06*sin(uT*.6+f*2.1)); vec3 c=mix(cm,cn,big);',
      '    ball(p,u*42.,r*(1.+.45*hit),c+hit*.25); if(e>0.) ball(p,u*(42.-22.*hit),2.3*hit+.01,cn); }',
      '  vec2 uh=dirv(uA.x), um=dirv(uA.y), us=dirv(uA.z);',
      '  limb(p,uh*2.,uh*19.5,2.7,3.3,ch); ball(p,uh*20.5,4.2,ch);',                             // hour: short, fat, pink
      '  limb(p,um*2.,um*33.,2.2,1.35,cn); ball(p,um*31.,2.1,cn);',                              // minute: long, slim, gold
      '  ball(p,vec2(0.),4.5+.2*sin(uT*.7),mix(ch,cm,.5));',
      '  ball(p,us*42.,1.55,vec3(1.,.93,.72)); ball(p,dirv(uA.z-.075)*42.,.95,vec3(1.,.85,.5));', // seconds: a bead passing through the hours
      SHOW, '  c*=1.-.5*smoothstep(.86,1.02,length(p)/50.); gl_FragColor=vec4(c,1.); }'].join('\n'),
    set: function (U, d, s) { var m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60; U.f('uA', h / 12 * TAU, m / 60 * TAU, s / 60 * TAU); }
  });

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
    return ['uniform vec2 uB[12]; uniform vec2 uN[12]; uniform vec2 uS; uniform vec2 uS2;', decl,
      'void main(){ vec2 p=(gl_FragCoord.xy/uRes-.5)*vec2(' + PW + '.,' + PH + '.); float px=' + PW + './uRes.x;', liquid(PW / 2, PH / 2), COL, '  begin(1.25);',
      '  for(int i=0;i<12;i++){ float f=float(i), e=uE[i], hit=hitv(e); float big=mod(f,3.)<.5?1.:0.; vec3 c=mix(cm,cn,big);',
      '    ball(p,uB[i],mix(2.3,3.5,big)*(1.+.06*sin(uT*.6+f*2.1))*(1.+.45*hit),c+hit*.25); if(e>0.) ball(p,uB[i]+uN[i]*13.*hit,2.2*hit+.01,cn); }',
      '  ball(p,uS,1.55,vec3(1.,.93,.72)); ball(p,uS2,.95,vec3(1.,.85,.5));', extra || '', SHOW,
      '  vec2 q=abs(p)/vec2(' + PW / 2 + '.,' + PH / 2 + '.); c*=1.-.45*smoothstep(.8,1.05,max(q.x,q.y)); gl_FragColor=vec4(c,1.); }'].join('\n');
  }
  W.shader('lava-plate', { main: plateMain(''), set: function (U, d, s) { setPlate(U, s); } });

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
  W.shader('lava-digits', {
    main: plateMain('uniform vec4 uD[' + (N * 2 + 1) + ']; uniform vec4 uX; uniform vec2 uC;\n' +
      'void near(vec2 p, vec2 a, vec2 b, inout float bd, inout vec2 bv){ vec2 pa=p-a, ba=b-a, v=pa-ba*clamp(dot(pa,ba)/max(dot(ba,ba),1e-4),0.,1.); float l=dot(v,v); if(l<bd){ bd=l; bv=v; } }',
      ['  float bs=field(); vec3 bc=tint(); vec2 bq=Q/max(S,1e-8); begin(.7); add(bs,bq,bc);',
        '  vec3 dc=mix(vec3(1.,.72,.20),vec3(1.,.34,.24),clamp((p.y-uC.y)/44.+.5,0.,1.));',
        '  for(int g=0;g<4;g++){ float x=g==0?uX.x:g==1?uX.y:g==2?uX.z:uX.w; if(abs(p.x-x)<24.&&abs(p.y-uC.y)<36.){ float bd=1e4; vec2 bv=vec2(0.);',
        // one smooth tube per figure: only its nearest stretch counts, then the whole figure joins the rest of the wax
        '    for(int i=0;i<' + N / 2 + ';i++){ vec4 s=uD[g*' + N / 2 + '+i]; near(p,s.xy,s.zw,bd,bv); if(i<' + (N / 2 - 1) + ') near(p,s.zw,uD[g*' + N / 2 + '+i+1].xy,bd,bv); }',
        '    add(sqrt(bd)-3.,bv/3.,dc); } }',
        '  float bo=sin(uT*1.5708); ball(p,uC+vec2(0.,8.+.8*bo),2.7+.25*bo,cn); ball(p,uC+vec2(0.,-8.-.8*bo),2.7-.25*bo,cm);'].join('\n')),
    set: function (U, d, s, now) { setPlate(U, s); setDigits(U, d, now); }
  });

  // ---------------------------------------------------------------- the case
  var DEFS = '<defs>' +
    '<linearGradient id="lvCop" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#ffe3c4"/><stop offset=".22" stop-color="#d98a5a"/><stop offset=".5" stop-color="#8a4326"/><stop offset=".74" stop-color="#e39c6a"/><stop offset="1" stop-color="#5a2414"/></linearGradient>' +
    '<linearGradient id="lvCop2" x1=".9" y1="1" x2=".1" y2="0"><stop offset="0" stop-color="#ffd9b4"/><stop offset=".4" stop-color="#b5653d"/><stop offset="1" stop-color="#4b1c10"/></linearGradient>' +
    '<linearGradient id="lvGl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>';
  function ring(r, w, fill, op) { return '<circle cx="50" cy="50" r="' + f1(r) + '" fill="none" stroke="' + fill + '" stroke-width="' + f1(w) + '"' + (op ? ' stroke-opacity="' + op + '"' : '') + '/>'; }
  function layer(box, s) { return '<svg ' + box + ' style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">' + DEFS + s + '</svg>'; }
  function dial() {
    var r0 = 50.2, w = 56.6 - r0, a = pol(48, -72), b = pol(48, 30), s, i, p;
    s = '<path d="M' + f1(a[0]) + ' ' + f1(a[1]) + 'A48 48 0 0 1 ' + f1(b[0]) + ' ' + f1(b[1]) + 'A63.4 63.4 0 0 0 ' + f1(a[0]) + ' ' + f1(a[1]) + 'Z" fill="url(#lvGl)"/>' +   // window light on the glass
      ring(r0 + w / 2, w, 'url(#lvCop)') + ring(r0 + w * 0.36, w * 0.34, 'url(#lvCop2)') + ring(56.35, 0.5, '#3a140a') + ring(r0 + w * 0.74, 0.35, '#fff0dc', 0.55) + ring(r0, 0.55, '#2a0c0a');
    for (i = 0; i < 60; i++) if (i % 5) { p = pol(48.6, i * 6); s += '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r=".42" fill="#ff9d5c"/>'; }
    return W.canvas('lava-dial') + layer(VB, s);
  }
  // Marks for the chime cues: unseen over the wax, plain dots on a screen without WebGL.
  function mark(h, x, y) { var big = h % 3 === 0; return '<circle class="npwx lvs" data-h="' + h + '" cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + (big ? 3.6 : 2.3) + '" fill="' + (big ? '#ffb42a' : '#ff701a') + '"/>'; }
  function analog() {
    var s = '', i, p;
    for (i = 0; i < 12; i++) { p = pol(42, i * 30); s += mark(i, p[0], p[1]); }
    return s + '<g class="lvs" stroke-linecap="round"><path id="hhour" d="M50 50V30" stroke="#ff2966" stroke-width="7"/><path id="hmin" d="M50 50V17.5" stroke="#ffb329" stroke-width="4"/>' +
      '<circle cx="50" cy="50" r="4.5" fill="#ff4d40"/><g id="hsec"><circle cx="50" cy="8" r="1.6" fill="#ffedb8"/></g></g>';
  }
  function plate(name) {
    function rim(inset, w, fill, op) { return '<rect x="' + inset + '" y="' + inset + '" width="' + (PW - 2 * inset) + '" height="' + (PH - 2 * inset) + '" rx="' + (13 - inset) + '" fill="none" stroke="' + fill + '" stroke-width="' + w + '"' + (op ? ' stroke-opacity="' + op + '"' : '') + '/>'; }
    var s = '<path d="M7 34V16A9 9 0 0 1 16 7H132C92 9 24 14 7 34Z" fill="url(#lvGl)" fill-opacity=".8"/>' + rim(2.1, 4.2, 'url(#lvCop)') + rim(1.7, 1.3, 'url(#lvCop2)') + rim(3.3, 0.35, '#fff0dc', 0.55) + rim(4.4, 0.5, '#2a0c0a') + rim(0.25, 0.5, '#3a140a'), i;
    for (i = 0; i < 12; i++) s += mark(i, PW / 2 + BEAD[i * 2], PH / 2 - BEAD[i * 2 + 1]);
    return '<div class="lvp">' + W.canvas(name) + '</div>' + layer('viewBox="0 0 ' + PW + ' ' + PH + '"', s);
  }

  // Digital's own layer: AM/PM and the date, plus the figures as plain lines for a screen without WebGL.
  function face() {
    var s = '<svg class="lvd" viewBox="0 0 ' + PW + ' ' + PH + '" aria-hidden="true"><g class="lvt"><g class="lvw">', i;
    for (i = 0; i < 4; i++) s += '<g class="lvs" data-d="' + i + '" transform="translate(' + f1(94 + XS[i] - 11 * Z) + ' ' + f1(48 - 19 * Z) + ')scale(' + Z + ')"></g>';
    return s + '<g class="lvs" fill="#ffb329"><circle cx="' + (94 + COLON) + '" cy="40" r="2.7"/><circle cx="' + (94 + COLON) + '" cy="56" r="2.7"/></g>' +
      '<text class="lva" data-ap="1" x="' + (94 + 61) + '" y="' + f1(48 + 18 * Z) + '"></text></g><text class="lvdt" data-date="1" x="94" y="82.5"></text></g></svg>';
  }
  function digit(n) { return '<path d="' + LINE[n] + '" fill="none" stroke="#ff9a2a" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>'; }

  // ---------------------------------------------------------------- chimes
  function chimes(C) {
    var B = 0.56;   // seconds a beat
    function chord(s, b, notes, len, vol) { notes.forEach(function (n, i) { s.note(b * B + i * 0.03, 'epiano', n, len, vol); }); }
    function blub(s, b, lo, hi, p) { s.note(b * B, 'chirp', [C.n(lo), C.n(hi)], 0.17, 0.22, p); }   // a bubble letting go
    return {
      hour: function () {
        var s = new C.Seq();
        [['E2', 0], ['E2', 1.5], ['B2', 3], ['A2', 4], ['A2', 5.5], ['E3', 7], ['E2', 8], ['E2', 9.5], ['D3', 11], ['C3', 12], ['D3', 14], ['E2', 16]].forEach(function (x) { s.note(x[1] * B, 'bass', x[0], 0.9, 0.24); });
        chord(s, 0, ['E3', 'G3', 'B3', 'D4'], 2.2, 0.10); chord(s, 4, ['E3', 'G3', 'A3', 'C#4'], 2.2, 0.10);
        chord(s, 8, ['E3', 'G3', 'B3', 'D4'], 2.2, 0.10); chord(s, 12, ['E3', 'G3', 'C4'], 1.1, 0.10); chord(s, 14, ['F#3', 'A3', 'D4'], 1.1, 0.10);
        [['B4', 0.5, 11], ['D5', 1.5, 0], ['E5', 2, 1], ['G5', 3, 3], ['E5', 4.5, 1], ['C#5', 5.5, 10], ['A4', 6, 8], ['B4', 7, 9],
          ['B4', 8.5, 7], ['D5', 9.5, 6], ['E5', 10, 5], ['A5', 11, 3], ['G5', 12, 2], ['E5', 13, 1], ['F#5', 14, 11], ['D5', 15, 10]]
          .forEach(function (x) { s.note(x[1] * B, 'vib', x[0], 1.1, 0.16, x[2]); });
        [[3.5, 'E3', 'E4', 4], [7.5, 'A3', 'A4', 8], [7.75, 'C#4', 'C#5', 9], [11.5, 'E3', 'E4', 7], [11.75, 'G3', 'G4', 5], [15.5, 'D4', 'D5', 0], [15.75, 'B3', 'B4', 6]].forEach(function (x) { blub(s, x[0], x[1], x[2], x[3]); });
        chord(s, 16, ['E3', 'B3', 'E4', 'G#4', 'C#5'], 3.4, 0.12); s.cue(16 * B, 'all'); s.note(16.5 * B, 'vib', 'E5', 2.4, 0.16);
        return s.done(12);
      },
      half: function () {
        var s = new C.Seq(); s.note(0, 'bass', 'E2', 1, 0.22); chord(s, 0, ['E3', 'G3', 'B3', 'D4'], 2, 0.1);
        [['B4', 0.5, 5], ['D5', 1.5, 6], ['E5', 2, 7]].forEach(function (x) { s.note(x[1] * B, 'vib', x[0], 1.1, 0.16, x[2]); });
        blub(s, 3, 'E3', 'E4', 4); blub(s, 3.25, 'G3', 'G4', 8); s.note(4 * B, 'bass', 'A2', 1, 0.22); chord(s, 4, ['E3', 'A3', 'C#4', 'F#4'], 2.6, 0.12); s.cue(4 * B, 'all');
        return s.done(5);
      },
      quarter: function () { var s = new C.Seq(); blub(s, 0, 'E3', 'E4', 'pos'); blub(s, 0.8, 'A3', 'A4', 'pos'); s.note(1.6 * B, 'vib', 'E5', 1.5, 0.15, 'pos'); return s.done(2.5); },
      strike: { gap: 1.1, fn: function (s, t) { s.note(t, 'epiano', 'E3', 1.4, 0.2, 'hour'); s.note(t, 'bass', 'E2', 1, 0.14); } }
    };
  }

  // ---------------------------------------------------------------- styles
  // Flip's figures: Chango (Fontstage, SIL Open Font License 1.1, https://openfontlicense.org), figures and A M P only.
  var FONT = 'data:font/woff2;base64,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';
  var A = 'html.face-lava ', F = 'html.face-lava-flip ', D = 'html.face-lava-digital ', LIQ = 'radial-gradient(circle at 50% 112%, #d2451f, #5b0f3c 45%, #22082b)';
  var INK = 'color: #fff1d8; text-shadow: 0 0 .5em rgba(40,4,40,.9), 0 0 .3em rgba(40,4,40,.95), 0 .06em .16em rgba(40,4,40,.95);';
  var CSS = W.MARK_CSS + 'html.np-wax .lvs { fill-opacity: 0; stroke-opacity: 0; } html.np-wax .lvs * { fill-opacity: 0; stroke-opacity: 0; }\n' +
    'html:root.face-lava #dial { inset: 0; border-radius: 50%; overflow: hidden; background: ' + LIQ + '; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
    A + '#aweather, ' + A + '#digital { ' + INK + ' }\n';
  var PLATE_CSS = CSS + '.lvp { position: absolute; inset: 0; border-radius: 6.9% / 12%; overflow: hidden; background: ' + LIQ + '; }\n' +
    F + '#aweather, ' + D + '#aweather { ' + INK + ' bottom: 20.5%; font-weight: 600; font-size: calc(var(--art) * .031); max-width: 70%; }\n';
  var G = 'calc(var(--art) * ', FLIP_CSS = PLATE_CSS +
    '@font-face { font-family: "NP Chango"; src: url(' + FONT + ') format("woff2"); font-display: block; }\n' +
    'html.face-lava-flip.has-wx #timeface { bottom: 10%; }\n' + F + '.fl { transform: scale(.84); }\n' +
    F + '.fc { font-family: "NP Chango", Figtree, sans-serif; font-weight: 400; font-size: ' + G + '.168); color: #ffe9c4; filter: drop-shadow(0 ' + G + '.01) ' + G + '.014) rgba(20,0,24,.65)); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(#7a2a72, #4a1450); box-shadow: inset 0 ' + G + '.003) 0 rgba(255,205,230,.55), inset 0 0 0 ' + G + '.0015) rgba(255,190,150,.22); }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(#360d3d, #5e1542 55%, #b23838 100%); box-shadow: inset 0 0 0 ' + G + '.0015) rgba(255,190,150,.22); }\n' +
    F + '.fc::after { background: #1c0522; height: ' + G + '.0042); }\n' +
    F + '.fc::before { content: ""; position: absolute; z-index: 6; left: ' + G + '-.004); right: ' + G + '-.004); top: 50%; height: ' + G + '.02); margin-top: ' + G + '-.01); border-radius: 3px; background: linear-gradient(90deg, #ffd9b4, #8a4326) left / ' + G + '.008) 100% no-repeat, linear-gradient(90deg, #ffd9b4, #8a4326) right / ' + G + '.008) 100% no-repeat; }\n' +
    F + '.fc.fapc { font-family: inherit; font-weight: 700; font-size: ' + G + '.044); color: #ffc65a; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: linear-gradient(#360d3d, #7a1c40); }\n' +
    F + '.fcol { padding: 0; gap: ' + G + '.036); } ' + F + '.fcol i { width: ' + G + '.032); height: ' + G + '.032); background: radial-gradient(circle at 36% 28%, #fff4dc 0 9%, transparent 16%), radial-gradient(circle at 46% 62%, #ffd05a, #ffa01f 60%, #e0561a); box-shadow: 0 0 ' + G + '.02) rgba(255,130,40,.6); }\n' +
    F + '.fcol i + i { background: radial-gradient(circle at 36% 28%, #fff4dc 0 9%, transparent 16%), radial-gradient(circle at 46% 62%, #ff9a5a, #ff4a3a 60%, #c2195a); }\n' +
    'html.lite.face-lava-flip .fc { filter: none; }\n';
  var DIGITAL_CSS = PLATE_CSS +
    'html:root.face-lava-digital #timeface { inset: ' + G + '.03); } .lvd { display: block; width: 100%; height: 100%; overflow: visible; }\n' +
    '.lva { font-size: 8px; font-weight: 800; letter-spacing: .3px; fill: #ffd38a; } .lvdt { font-size: 6.4px; font-weight: 700; text-anchor: middle; fill: #fff1d8; paint-order: stroke; stroke: rgba(40,4,40,.55); stroke-width: 1.2px; }\n' +
    'html.has-wx .lvt { transform: translate(0, -5px); } #timeface.h1 .lvw { transform: translate(-16px, 0); }\n';

  function tick(d) { W.tick(d); }
  NPFace.register('lava', { analog: analog, dial: dial, tick: tick, css: CSS, chimes: chimes });
  NPFace.register('lava-flip', { dial: function () { return plate('lava-plate'); }, tick: tick, css: FLIP_CSS, chimes: chimes });
  NPFace.register('lava-digital', { dial: function () { return plate('lava-digits'); }, face: face, digit: digit, tick: tick, css: DIGITAL_CSS, chimes: chimes });
})();
