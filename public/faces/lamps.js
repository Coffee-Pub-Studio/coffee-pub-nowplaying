// Clock faces: Twelve Lamps, Twelve Lamps Flip and Twelve Lamps Digital. A starburst of little lava lamps; the Flip and Digital
// clocks have twelve coloured bulbs round a walnut and copper case, and Digital's figures are built from lamp tubes.
// The starburst's glass and wax are drawn by public/scenes/wax.js; without WebGL plain SVG lamps (.tls) show instead.
// "NP Righteous" = Righteous (SIL Open Font License 1.1), digits and AM/PM only.
(function () {
  'use strict';
  var K = NPFace.kit, W = window.NPWax, pol = K.pol, f1 = K.f1, BOX = 113.64, VB = 'viewBox="-6.82 -6.82 113.64 113.64"', PW = 188, PH = 108;
  W.shader('lamps-dial', { main: ['uniform float uH;', 'vec3 cw(float i){ i=mod(i,4.); return i<.5?vec3(1.,.40,.10):i<1.5?vec3(1.,.74,.16):i<2.5?vec3(1.,.24,.50):vec3(.22,.88,.74); }',
     'vec3 cl(float i){ i=mod(i,4.); return i<.5?vec3(.56,.05,.30):i<1.5?vec3(.70,.17,.06):i<2.5?vec3(.30,.07,.52):vec3(.05,.20,.50); }',
     'void main(){ vec2 p=(gl_FragCoord.xy/uRes-.5)*' + BOX + '; float px=' + BOX + '/uRes.x; float a=atan(p.x,p.y); float k=mod(floor(a/.5235988+.5),12.);',
     '  float L=length(p); vec2 u=dirv(k*.5235988); vec2 q=vec2(p.x*u.y-p.y*u.x, dot(p,u));',
     '  float e=0.; for(int i=0;i<12;i++) if(abs(float(i)-k)<.5) e=uE[i]; float hit=e>0.?sin(sqrt(e)*3.1416):0.;',
     '  float now=abs(k-uH)<.5?1.:0.; float lit=.68+.46*now+.75*hit; vec3 W=cw(k), Lq=cl(k);',
     '  float t=clamp((q.y-29.)/15.,0.,1.), hw=mix(4.7,2.5,t*t*.35+t*.65); float edge=abs(q.x)-hw; float gl=max(edge,max(29.-q.y,q.y-44.));',
     '  begin(.62); for(int i=0;i<5;i++){ float f=float(i)+k*7.; float ph=uT*(.030+h1(f+3.)*.03)*(1.+0.*hit)+h1(f+7.); float y=36.5-cos(ph*6.2831)*6.8;',
     '    float w=mix(4.7,2.5,clamp((y-29.)/15.,0.,1.)); float r=(.26+h1(f+11.)*.22)*w*(1.+.5*hit); ball(q,vec2((h1(f+1.)-.5)*w*.9+sin(uT*.2+f)*.4,y),r,W); }',
     '  float fl=30.7+.4*sin(q.x*.9+uT*.3)+1.2*hit; add(q.y-fl,vec2(0.,clamp(1.+(q.y-fl)/2.,0.,1.)),W);',
     '  float d=field(); vec3 b=Lq*(1.1-.35*t)+W*.45*exp(-max(d,0.)/1.4)+W*.25*exp(-(q.y-29.)/4.);',
     '  vec3 c=mix(b,wax(),smoothstep(px,-px,d)); float s=abs(q.x)/hw; c*=1.-.55*s*s*s; c+=vec3(1.)*.20*smoothstep(.16,.0,abs(q.x/hw+.58)); c*=lit;',
     '  vec3 bg=mix(vec3(.17,.05,.17),vec3(.07,.02,.10),clamp((L-20.)/30.,0.,1.));',
     '  for(int j=0;j<12;j++){ float fj=float(j), ej=uE[j], hj=ej>0.?sin(sqrt(ej)*3.1416):0., nj=abs(fj-uH)<.5?1.:0.; vec2 uj=dirv(fj*.5235988);',
     '    float yj=dot(p,uj), xj=abs(p.x*uj.y-p.y*uj.x); vec2 dj=vec2(max(xj-3.4,0.),max(max(29.-yj,yj-44.),0.)); bg+=cw(fj)*(.10+.30*nj+.45*hj)*exp(-length(dj)/mix(2.2,4.2,max(nj,hj))); }',
     '  c=mix(bg,c,smoothstep(px,-px,gl)); c*=1.-.5*smoothstep(47.,51.,L); gl_FragColor=vec4(min(c,vec3(1.)),1.); }'].join('\n'), set: function (U, d) { U.f('uH', d.getHours() % 12); } });
  var WAX = ['#ff6a1f', '#ffbe2c', '#ff3f82', '#3ce0be'], LIQ = ['#8f0d4c', '#b22c10', '#4c1284', '#0d3380'];
  var DEFS = '<defs>' +
    '<linearGradient id="tlCop" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#ffe3c4"/><stop offset=".22" stop-color="#d98a5a"/><stop offset=".5" stop-color="#8a4326"/><stop offset=".74" stop-color="#e39c6a"/><stop offset="1" stop-color="#5a2414"/></linearGradient>' +
    '<linearGradient id="tlCop2" x1=".9" y1="1" x2=".1" y2="0"><stop offset="0" stop-color="#ffd9b4"/><stop offset=".4" stop-color="#b5653d"/><stop offset="1" stop-color="#4b1c10"/></linearGradient>' +
    '<linearGradient id="tlCap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a3a20"/><stop offset=".28" stop-color="#ffe0bd"/><stop offset=".5" stop-color="#c97a4b"/><stop offset="1" stop-color="#4b1c10"/></linearGradient>' +
    '<radialGradient id="tlPlum" cx=".42" cy=".3" r=".85"><stop offset="0" stop-color="#5a1c56"/><stop offset=".6" stop-color="#3a1040"/><stop offset="1" stop-color="#1f0726"/></radialGradient>' +
    '<linearGradient id="tlHand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffaf0"/><stop offset=".5" stop-color="#ffeccb"/><stop offset="1" stop-color="#e8bd84"/></linearGradient>' +
    '<linearGradient id="tlWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5230"/><stop offset=".5" stop-color="#5f331b"/><stop offset="1" stop-color="#3b1d0e"/></linearGradient>' +
    '<linearGradient id="tlGl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    WAX.map(function (c, i) { return '<radialGradient id="tlB' + i + '" cx=".4" cy=".34" r=".72"><stop offset="0" stop-color="#fff6e0"/><stop offset=".3" stop-color="' + c + '"/><stop offset="1" stop-color="' + LIQ[i] + '"/></radialGradient><radialGradient id="tlG' + i + '"><stop offset="0" stop-color="' + c + '" stop-opacity=".7"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="tlT' + i + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + LIQ[i] + '"/><stop offset=".5" stop-color="' + c + '"/><stop offset="1" stop-color="' + LIQ[i] + '"/></linearGradient>'; }).join('') + '</defs>';
  function ring(r, w, fill, op) { return '<circle cx="50" cy="50" r="' + f1(r) + '" fill="none" stroke="' + fill + '" stroke-width="' + f1(w) + '"' + (op ? ' stroke-opacity="' + op + '"' : '') + '/>'; }
  function layer(box, s) { return '<svg ' + box + ' style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">' + DEFS + s + '</svg>'; }
  function star(x, y, r, col, op, turn) { var s = '', i; for (i = 0; i < 8; i++) { var q = i % 2 ? r * 0.55 : r; s += '<path transform="rotate(' + (i * 45 + (turn || 0)) + ')" d="M-.5 0L0 ' + -q + 'L.5 0Z"/>' + (i % 2 ? '<circle transform="rotate(' + (i * 45 + (turn || 0)) + ')" cy="' + -q + '" r=".7"/>' : ''); } return '<g transform="translate(' + x + ' ' + y + ')" fill="' + col + '" fill-opacity="' + op + '">' + s + '</g>'; }
  function dial() {
    var s = '', i, r0 = 50.6, w = 6;
    for (i = 0; i < 12; i++) s += '<g transform="rotate(' + i * 30 + ' 50 50)"><path class="tls" d="M45.3 21L47.5 6H52.5L54.7 21Z" fill="url(#tlT' + i % 4 + ')"/><path d="M45.1 23.4Q50 24.6 54.9 23.4L53.3 27.6L54.3 29.6Q50 30.4 45.7 29.6L46.7 27.6Z" fill="url(#tlCap)" stroke="#2a0c0a" stroke-width=".25" transform="translate(0 -2.9)"/>' +
      '<path d="M47.45 6.4L48.35 2.2Q50 1.3 51.65 2.2L52.55 6.4Q50 7.1 47.45 6.4Z" fill="url(#tlCap)" stroke="#2a0c0a" stroke-width=".25"/></g>';
    return W.canvas('lamps-dial') + layer(VB, s + '<circle cx="50" cy="50" r="24.6" fill="url(#tlPlum)"/>' + ring(24.6, 1.4, 'url(#tlCop)') + ring(25.3, 0.3, '#1c0522') + ring(23.9, 0.3, '#1c0522') +
      ring(r0 + w / 2, w, 'url(#tlCop)') + ring(r0 + w * 0.36, w * 0.34, 'url(#tlCop2)') + ring(56.35, 0.5, '#3a140a') + ring(r0 + w * 0.74, 0.35, '#fff0dc', 0.55) + ring(r0, 0.55, '#2a0c0a'));
  }
  function needle(id, len, w) { return '<g id="' + id + '" class="hand"><path d="M50 ' + (50 - len) + 'L' + (50 + w) + ' ' + f1(50 - len * 0.38) + 'L50.7 47V57H49.3V47L' + (50 - w) + ' ' + f1(50 - len * 0.38) + 'Z" fill="url(#tlHand)" stroke="#3a0f33" stroke-width=".6" stroke-linejoin="round"/></g>'; }
  function analog() {
    var s = DEFS, i, p; for (i = 0; i < 12; i++) { p = pol(36, i * 30); s += '<circle class="npwx" data-h="' + i + '" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="4" fill="none"/>'; }
    return s + '<g class="hlow">' + needle('hhour', 21, 2.9) + '</g><g class="hlow">' + needle('hmin', 40, 2.1) + '</g><g class="hhigh"><g id="hsec"><path d="M50 61V7" stroke="#ffc83d" stroke-width=".7"/><circle cx="50" cy="12" r="1.9" fill="#ffc83d"/><circle cx="50" cy="61" r="1.6" fill="#ffc83d"/></g><circle cx="50" cy="50" r="3" fill="url(#tlCop)" stroke="#3a0f33" stroke-width=".5"/></g>';
  }
  function plate() {
    var s = '<rect width="188" height="108" rx="13" fill="url(#tlWood)"/>', i, P = [[94, 11], [130, 11], [166, 11], [177, 54], [166, 97], [130, 97], [94, 97], [58, 97], [22, 97], [11, 54], [22, 11], [58, 11]];
    for (i = 0; i < 9; i++) s += '<path d="M0 ' + (8 + i * 12) + 'C50 ' + (4 + i * 12 + i % 3 * 3) + ' 120 ' + (14 + i * 12) + ' 188 ' + (6 + i * 12) + '" fill="none" stroke="#2a1208" stroke-opacity=".35" stroke-width=".6"/>';
    s += '<rect x="18.5" y="18.5" width="151" height="71" rx="9" fill="#1c0826"/><rect x="18.5" y="18.5" width="151" height="71" rx="9" fill="url(#tlPlum)" fill-opacity=".75"/><rect x="18.5" y="18.5" width="151" height="71" rx="9" fill="none" stroke="url(#tlCop)" stroke-width="1.8"/><rect x=".6" y=".6" width="186.8" height="106.8" rx="12.5" fill="none" stroke="url(#tlCop)" stroke-width="1.6"/>';
    for (i = 0; i < 12; i++) { var b = i % 3 ? 3.4 : 4.4, c = i % 4; s += '<g transform="translate(' + P[i][0] + ' ' + P[i][1] + ')"><g class="tlb" data-h="' + i + '"><circle r="' + b * 2.3 + '" fill="url(#tlG' + c + ')"/><circle r="' + (b + 0.9) + '" fill="url(#tlCop)"/><circle r="' + b + '" fill="url(#tlB' + c + ')"/></g></g>'; }
    return layer('viewBox="0 0 188 108"', s);
  }
  // Seven tubes a figure: a top, b c right, d foot, e f left, g middle. Box 24 x 42.
  var SEG = { a: [12, 3, 90], b: [21, 12, 0], c: [21, 30, 0], d: [12, 39, 90], e: [3, 30, 0], f: [3, 12, 0], g: [12, 21, 90] }, ON = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
  function tube(k, on, c) {
    var q = SEG[k], cap = '<path d="M-2.4 -8.300H2.400L2.900 -6H-2.900ZM-2.4 8.300H2.400L2.900 6H-2.900Z" fill="url(#tlCap)"/>', body = '<path d="M-2.9 -6.400Q0 -7.2 2.9 -6.400V6.400Q0 7.2 -2.9 6.400Z" ';
    return '<g transform="translate(' + q[0] + ' ' + q[1] + ')rotate(' + q[2] + ')">' + (on ? '<ellipse class="tlg0" rx="6.5" ry="11" fill="url(#tlG' + c + ')" fill-opacity=".75"/>' + body + 'class="tlt0" fill="url(#tlT' + c + ')"/><g class="tlw" style="animation-delay:-' + (q[0] * 3 + q[1]) % 7 + 's"><ellipse cy="-2.4" rx="1.3" ry="1.9" fill="#fff4d2" fill-opacity=".85"/><circle cy="3" r="1" fill="#fff4d2" fill-opacity=".7"/></g><path d="M-1.3 -5V5" stroke="#fff" stroke-opacity=".5" stroke-width=".5" stroke-linecap="round"/>' : body + 'fill="#fff" fill-opacity=".045" stroke="#fff" stroke-opacity=".10" stroke-width=".3"/>') + (on ? cap : '<g opacity=".28">' + cap + '</g>') + '</g>';
  }
  function figure(n, c) { return 'abcdefg'.split('').map(function (k) { return tube(k, ON[n].indexOf(k) >= 0, c); }).join(''); }
  function face() {
    var X = [27, 56, 95, 124];
    return '<svg class="tld" viewBox="0 0 188 108" aria-hidden="true"><g class="tlt"><g class="tlw0">' + X.map(function (x, i) { return '<g data-d="' + i + '" class="tlc' + i + '" transform="translate(' + x + ' 24.5)"></g>'; }).join('') +
      '<g transform="translate(87.5 38)"><circle r="2.6" fill="url(#tlB1)"/></g><g transform="translate(87.5 52)"><circle r="2.6" fill="url(#tlB2)"/></g><text class="tla" data-ap="1" x="153" y="66"></text></g><text class="tldt" data-date="1" x="94" y="77.5"></text></g></svg>';
  }
  // Drawn in a colour of its own; the css then gives each place on the clock its colour.
  function draw(n) { return figure(n, [0, 1, 2, 3, 0, 2, 1, 3, 2, 0][n]); }
  function chimes(C) {   // a space-age lounge cha-cha
    var B = 0.44;
    function comp(s, b, notes) { [0, 1.5, 3].forEach(function (o) { notes.forEach(function (n) { s.note((b + o) * B, 'epiano', n, 0.45, 0.075); }); }); }
    function perc(s, b) { for (var i = 0; i < 4; i++) s.hit((b + i) * B, 'brush', i % 2 ? 0.09 : 0.05, 0.16); s.hit((b + 3) * B, 'cowbell', 0.035); s.hit((b + 3.5) * B, 'cowbell', 0.045); }
    return {
      hour: function () {
        var s = new C.Seq(), b, CH = [['E4', 'G4', 'B4', 'D5'], ['F4', 'A4', 'C5', 'D5'], ['F4', 'G4', 'B4', 'D5'], ['E4', 'G4', 'A4', 'B4'], ['E4', 'G4', 'A4', 'C#5'], ['F4', 'A4', 'C5', 'E5'], ['F4', 'G4', 'B4', 'D5']], BS = ['C3', 'D3', 'G2', 'C3', 'A2', 'D3', 'G2'];
        for (b = 0; b < 7; b++) { comp(s, b * 4, CH[b]); perc(s, b * 4); s.note(b * 4 * B, 'bass', BS[b], 0.8, 0.22); s.note((b * 4 + 2.5) * B, 'bass', BS[b], 0.5, 0.16); }
        [['G5', 0], ['E5', 1], ['G5', 1.5], ['B5', 3], ['A5', 4], ['F5', 5.5], ['D5', 7], ['B4', 8], ['D5', 9], ['F5', 10], ['A5', 11], ['G5', 12], ['E5', 14.5], ['G5', 16], ['A5', 17.5], ['C#6', 19], ['A5', 20], ['F5', 21.5], ['E5', 23], ['D5', 24], ['F5', 25], ['B5', 26], ['D6', 27]].forEach(function (x, i) { s.note(x[1] * B, 'marimba', x[0], 0.9, 0.17, i % 12); s.note(x[1] * B, 'vib', x[0], 0.8, 0.05); });
        ['C3', 'E4', 'G4', 'B4', 'D5', 'G5'].forEach(function (n, i) { s.note(28 * B + i * 0.05, i ? 'vib' : 'bass', n, 2.4, 0.13); }); s.cue(28 * B, 'all'); return s.done(14);
      },
      half: function () { var s = new C.Seq(); comp(s, 0, ['F4', 'A4', 'C5', 'E5']); perc(s, 0); [['A5', 0, 4], ['F5', 1.5, 5], ['G5', 3, 6]].forEach(function (x) { s.note(x[1] * B, 'marimba', x[0], 0.9, 0.18, x[2]); }); ['C3', 'E4', 'G4', 'B4', 'D5'].forEach(function (n, i) { s.note(4 * B + i * 0.05, i ? 'vib' : 'bass', n, 2, 0.13); }); s.cue(4 * B, 'all'); return s.done(4); },
      quarter: function () { var s = new C.Seq(); s.note(0, 'marimba', 'G5', 0.8, 0.18, 'pos'); s.note(1.5 * B, 'marimba', 'B5', 0.8, 0.17, 'pos'); s.note(3 * B, 'vib', 'D6', 1.2, 0.12, 'pos'); return s.done(2.4); },
      strike: { gap: 1.1, fn: function (s, t) { s.note(t, 'marimba', 'C4', 1, 0.22, 'hour'); s.note(t, 'vib', 'G4', 1.1, 0.09); } }
    };
  }
  var A = 'html.face-lamps ', F = 'html.face-lamps-flip ', D = 'html.face-lamps-digital ', INK = 'color:#fff1d8;text-shadow:0 0 .4em rgba(30,4,36,.9);', G = 'calc(var(--art) * ';
  var CSS = W.MARK_CSS + 'html.np-wax .tls{display:none}html:root.face-lamps #dial{inset:0;border-radius:50%;overflow:hidden;background:#22082b;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}\n' + A + '#aweather,' + A + '#digital{' + INK + '}\n' +
    A + '#aweather{top:32.5%;font-size:' + G + '.0205)}' + A + '#digital{top:59.5%;font-size:' + G + '.029)}\n';
  var PC = '.tlb{transform-origin:0 0}.tlb.evp{animation:tlpop 1.1s ease-out}@keyframes tlpop{0%,100%{transform:scale(1);filter:none}22%{transform:scale(1.6);filter:brightness(1.5)}}\n' +
    F + '#aweather,' + D + '#aweather{' + INK + 'bottom:23.5%;font-weight:600;font-size:' + G + '.029);max-width:68%}\n';
  var FC = PC + '@font-face{font-family:"NP Righteous";src:url(data:font/woff2;base64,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) format("woff2")}\nhtml.face-lamps-flip.has-wx #timeface{bottom:9%}' + F + '.fl{transform:scale(.70)}\n' +
    F + '.fc{font-family:"NP Righteous",sans-serif;font-weight:400;font-size:' + G + '.21);color:#3a1040;filter:drop-shadow(0 ' + G + '.008) ' + G + '.012) rgba(10,0,14,.7))}\n' +
    F + '.fc .u,' + F + '.fc .fu{background:linear-gradient(#fff3da,#f4d9ab)}' + F + '.fc .l,' + F + '.fc .fb{background:linear-gradient(#e9c48c,#f7dfb4)}' + F + '.fc::after{background:#5a2414}\n' +
    F + '.fc.fapc{font-size:' + G + '.05);color:#b22c10}' + F + '.fcol i{background:radial-gradient(circle at 38% 32%,#fff6e0,#ff6a1f 45%,#8f0d4c);width:' + G + '.036);height:' + G + '.036);box-shadow:0 0 ' + G + '.03) #ff6a1f}' + F + '.fcol i+i{background:radial-gradient(circle at 38% 32%,#fff6e0,#3ce0be 45%,#0d3380);box-shadow:0 0 ' + G + '.03) #3ce0be}\n';
  var DC = PC + 'html:root.face-lamps-digital #timeface{inset:' + G + '.03)}.tld{display:block;width:100%;height:100%;overflow:visible}.tla{font-size:7px;font-weight:800;fill:#ffd38a}.tldt{font-size:5.600px;font-weight:700;text-anchor:middle;fill:#fff1d8}\n' +
    'html:not(.has-wx) .tlt{transform:translate(0,3px)}#timeface.h1 .tlw0{transform:translate(-13px,0)}.tlw{animation:tlbob 7s ease-in-out infinite alternate}@keyframes tlbob{from{transform:translateY(1.600px)}to{transform:translateY(-1.600px)}}html.light .tlw,html.lite .tlw{animation:none}\n';
  // each place has its own colour of wax
  DC += [0, 1, 2, 3].map(function (i) { return D + '.tlc' + i + ' .tlt0{fill:url(#tlT' + i + ')}' + D + '.tlc' + i + ' .tlg0{fill:url(#tlG' + i + ')}'; }).join('') + '\n';
  NPFace.register('lamps', { analog: analog, dial: dial, tick: W.tick, css: CSS, chimes: chimes });
  NPFace.register('lamps-flip', { dial: plate, css: FC, chimes: chimes });
  NPFace.register('lamps-digital', { dial: plate, face: face, digit: draw, css: DC, chimes: chimes });
})();
