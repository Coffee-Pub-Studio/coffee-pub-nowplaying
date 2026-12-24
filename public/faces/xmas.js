// Clock faces: Christmas Village, Christmas Village Flip and Christmas Village Digital.
// Christmas Village: a holly wreath, glass baubles for the hours, a gold star at 12, candy-cane hands; Jingle Bells (public domain).
// Flip and Digital show figures on a plate with an evergreen garland; all three share the chimes.
// Built-in faces; see public/faces/engine.js for the contract.
(function () {
  var K = NPFace.kit, pol = K.pol, f1 = K.f1, minuteTicks = K.minuteTicks, hourBars = K.hourBars, secHand = K.secHand, capHub = K.capHub, handsSteel = K.handsSteel;
  var CSS = "/* Christmas face: a deep green dial inside a holly wreath. */\nhtml.face-xmas #dial { inset: 6%; background: radial-gradient(circle at 50% 38%, rgba(30,84,62,0.92), rgba(9,38,28,0.96)); -webkit-backdrop-filter: none; backdrop-filter: none; }\nhtml.face-xmas #aweather, html.face-xmas #digital { color: #fbeed2; }\n#xmorn .xb { transform-box: fill-box; transform-origin: 50% 0; }\nhtml.clock-ev.ev-hour #xmorn .xb { animation: xbswing 1.1s ease-in-out infinite alternate; }\nhtml.clock-ev.ev-hour #xmorn .xb:nth-child(2n) { animation-delay: -0.55s; }\nhtml.clock-ev.ev-half #xmorn .xb { animation: xbsway 0.9s ease-in-out 6 alternate; }\nhtml.clock-ev.ev-half #xmorn .xb:nth-child(2n) { animation-delay: -0.45s; }\n@keyframes xbswing { from { transform: rotate(-14deg); } to { transform: rotate(14deg); } }\n@keyframes xbsway { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }\n#xmorn .xb.evp { animation: xbshake 1.5s ease-out 1; }\n@keyframes xbshake { 0% { transform: rotate(0); } 8% { transform: rotate(20deg); } 18% { transform: rotate(-18deg); } 28% { transform: rotate(15deg); } 38% { transform: rotate(-12deg); } 50% { transform: rotate(8deg); } 62% { transform: rotate(-5deg); } 76% { transform: rotate(3deg); } 100% { transform: rotate(0); } }\n#xmstar { transform-box: fill-box; transform-origin: 50% 50%; }\nhtml.clock-ev.ev-hour #xmstar { animation: xmstar 1.6s ease-in-out infinite alternate; }\nhtml.clock-ev.ev-half #xmstar { animation: xmstar 1.2s ease-in-out 4 alternate; }\n@keyframes xmstar { from { transform: scale(1); filter: drop-shadow(0 0 0 rgba(255,220,120,0)); } to { transform: scale(1.35) rotate(18deg); filter: drop-shadow(0 0 1.6px rgba(255,220,120,0.95)); } }\n";
  var SNOW = { hour: 70, half: 24, gold: true, hold: 9 };
  function chimes(C) {
    var Seq = C.Seq, n = C.n, FACES = {};
    // Christmas: "Jingle Bells" (James Lord Pierpont, 1857, public domain) on glockenspiel with sleigh bells.
    // On the hour the whole song (verse and chorus), on the half hour the opening line, and a little bell on the quarters.
    function glockLine(s,notes,b,t0,vol){ notes.forEach(function(x){ var t=t0+x[1]*b; s.note(t,'glock',x[0],Math.max(0.9,x[2]*b*2.2),vol); s.note(t,'glock',n(x[0])*2,0.6,vol*0.2); }); }
    // [note, start beat, length in beats] laid out bar by bar (4 beats a bar).
    function bars(list){ var out=[]; list.forEach(function(bar,i){ var at=0; bar.forEach(function(x){ out.push([x[0],i*4+at,x[1]]); at+=x[1]; }); }); return out; }
    var JB_VERSE=bars([
      [['D4',1],['B4',1],['A4',1],['G4',1]], [['D4',3],['D4',0.5],['D4',0.5]], [['D4',1],['B4',1],['A4',1],['G4',1]], [['E4',4]],
      [['E4',1],['C5',1],['B4',1],['A4',1]], [['F#4',4]], [['D5',1],['D5',1],['C5',1],['A4',1]], [['B4',4]],
      [['D4',1],['B4',1],['A4',1],['G4',1]], [['D4',4]], [['D4',1],['B4',1],['A4',1],['G4',1]], [['E4',3],['E4',1]],
      [['E4',1],['C5',1],['B4',1],['A4',1]], [['D5',1],['D5',1],['D5',1],['D5',1]], [['E5',1],['D5',1],['C5',1],['A4',1]], [['G4',2],['D5',2]]
    ]);
    var JB_CHORUS=bars([
      [['B4',1],['B4',1],['B4',2]], [['B4',1],['B4',1],['B4',2]], [['B4',1],['D5',1],['G4',1.5],['A4',0.5]], [['B4',4]],
      [['C5',1],['C5',1],['C5',1.5],['C5',0.5]], [['C5',1],['B4',1],['B4',1],['B4',0.5],['B4',0.5]], [['B4',1],['A4',1],['A4',1],['B4',1]], [['A4',2],['D5',2]],
      [['B4',1],['B4',1],['B4',2]], [['B4',1],['B4',1],['B4',2]], [['B4',1],['D5',1],['G4',1.5],['A4',0.5]], [['B4',4]],
      [['C5',1],['C5',1],['C5',1.5],['C5',0.5]], [['C5',1],['B4',1],['B4',1],['B4',0.5],['B4',0.5]], [['D5',1],['D5',1],['C5',1],['A4',1]], [['G4',4]]
    ]);
    var JB_CHORDS={G:['G3','D3'],C:['C3','G3'],D:['D3','A3']};
    var JB_VERSE_CH='GGGCCDDGGGGCCDDG', JB_CHORUS_CH='GGGGCGDDGGGGCGDG';
    function bassLine(s,chords,b,t0){ for(var i=0;i<chords.length;i++){ var c=JB_CHORDS[chords[i]], t=t0+i*4*b; s.note(t,'bell',c[0],2.2,0.13); s.note(t,'bell',c[1],2.2,0.07); s.note(t+2*b,'bell',c[1],1.6,0.06); } }
    // The opening line: "Jin-gle bells, jin-gle bells, jin-gle all the way" (was the hour chime, now the half hour).
    function jbOpening(){ var s=new Seq(), b=0.31;
      glockLine(s,JB_CHORUS.slice(0,11),b,0,0.34);
      [0,4,8,12].forEach(function(beat,i){ s.note(beat*b,'bell',i===2?'C3':'G3',2.2,0.13); s.note(beat*b,'bell',i===2?'E3':'D3',2.2,0.07); });
      s.shake(0,24,b/2,0.26); s.shake(12*b,10,0.07,0.32);
      s.note(12*b,'glock','G5',2.4,0.12);
      return s.done(9);
    }
    FACES.xmas={
      hour:function(){ var s=new Seq(), b=0.3, vb=JB_VERSE_CH.length*4, cb=JB_CHORUS_CH.length*4, c0=vb*b;
        glockLine(s,JB_VERSE,b,0,0.3); bassLine(s,JB_VERSE_CH,b,0);
        glockLine(s,JB_CHORUS,b,c0,0.34); bassLine(s,JB_CHORUS_CH,b,c0);
        // Sleigh bells: steady through the verse, busier through the chorus, a flourish on the last note.
        s.shake(0,vb,b,0.16); s.shake(c0,cb*2,b/2,0.24); s.shake(c0+(cb-4)*b,12,0.07,0.32);
        s.note(c0+(cb-4)*b,'glock','G5',2.6,0.12); s.note(c0+(cb-4)*b,'glock','D5',2.6,0.08);
        return s.done();
      },
      half:jbOpening,
      quarter:function(){ var s=new Seq();
        s.note(0,'bell','G6',1.6,0.16,'pos'); s.note(0.42,'bell','D6',1.4,0.08); s.shake(0.02,3,0.08,0.18);
        return s.done(1.8);
      }
    };

    var F = FACES.xmas;
    F.strike = {gap:1.0, fn:function(s,t){ s.note(t,'tower','G3',3,0.3,'hour'); s.note(t,'glock','G5',1.4,0.08); s.shake(t,3,0.07,0.2); }};
    return F;
  }
  // ---- Christmas Village Flip and Christmas Village Digital -------------------------------------------------------
  // Both sit on the dial's deep green, on a plate with an evergreen garland (as on the album art frame) round the edge. A
  // gold star at 12 and eleven baubles hang on it, so the chimes above play on all three clocks and the same marks move.
  // Lettering: Abril Fatface (TypeTogether, SIL Open Font License 1.1, https://openfontlicense.org), basic letters and
  // figures only, embedded so it works offline.
  var FONT = 'data:font/woff2;base64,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';
  var SERIF = '"NP Abril", Georgia, serif';
  var PW = 188, PH = 108;
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function pathEl(d) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); return e; }
  // n points round a rounded rectangle, clockwise from the top middle: {x, y, a = direction in degrees}.
  function ring(inset, r, n) {
    var l = inset, t = inset, R = PW - inset, B = PH - inset, A = 'A' + r + ' ' + r + ' 0 0 1 ', out = [], i;
    var e = pathEl('M' + PW / 2 + ' ' + t + 'H' + (R - r) + A + R + ' ' + (t + r) + 'V' + (B - r) + A + (R - r) + ' ' + B + 'H' + (l + r) + A + l + ' ' + (B - r) + 'V' + (t + r) + A + (l + r) + ' ' + t + 'Z'), L = e.getTotalLength();
    for (i = 0; i < n; i++) { var p = e.getPointAtLength(i / n * L), q = e.getPointAtLength((i / n * L + 0.3) % L); out.push({ x: p.x, y: p.y, a: Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI }); }
    return out;
  }
  function ball(id, a, b, c) { return '<radialGradient id="' + id + '" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>'; }
  var BALLS = [['#ffb0a8', '#d42b36', '#6e0f18'], ['#fff2c4', '#d9a640', '#6d4b14'], ['#ffffff', '#cfd9e0', '#6c7a86'], ['#c4f0e0', '#2f8f78', '#0f3d33']];
  function ballDefs(pre) { return BALLS.map(function (b, i) { return ball(pre + i, b[0], b[1], b[2]); }).join(''); }
  // A bauble hanging from 0,0 (its hook), r = radius.
  function bauble(fill, r) {
    return '<path d="M0 0V' + f1(r * 0.4) + '" stroke="#d9a640" stroke-width=".35"/><rect x="' + f1(-r * 0.33) + '" y="' + f1(r * 0.35) + '" width="' + f1(r * 0.66) + '" height="' + f1(r * 0.42) + '" rx=".3" fill="#d9a640" stroke="#5e4220" stroke-width=".2"/>' +
      '<circle cy="' + f1(r * 1.7) + '" r="' + r + '" fill="url(#' + fill + ')" stroke="rgba(0,0,0,.4)" stroke-width=".25"/>' +
      '<path d="M' + f1(-r * 0.93) + ' ' + f1(r * 1.92) + 'Q0 ' + f1(r * 2.35) + ' ' + f1(r * 0.93) + ' ' + f1(r * 1.92) + '" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="' + f1(r * 0.14) + '"/>' +
      '<ellipse cx="' + f1(-r * 0.36) + '" cy="' + f1(r * 1.3) + '" rx="' + f1(r * 0.28) + '" ry="' + f1(r * 0.17) + '" fill="#fff" fill-opacity=".65" transform="rotate(-30 ' + f1(-r * 0.36) + ' ' + f1(r * 1.3) + ')"/>';
  }
  function star(R1, R2) { var s = '', i; for (i = 0; i < 10; i++) { var r = i % 2 ? R2 : R1, a = (i * 36 - 90) * Math.PI / 180; s += (i ? 'L' : 'M') + f1(r * Math.cos(a)) + ' ' + f1(r * Math.sin(a)); } return s + 'Z'; }
  function plate() {
    var R = rng(41), greens = ['#18492b', '#24603a', '#1f5a34', '#2a6e3f', '#357d48'], defs = '', s = '', trim = '', lights = '', marks = '', flakes = '', i, k, j, p;
    // Five needle sprigs, reused all the way round.
    for (i = 0; i < 5; i++) {
      var d = 'M0 0H7';
      for (j = 0; j < 10; j++) { var x = 0.4 + j * 0.68, y = (1.9 - j * 0.09) * (0.85 + R() * 0.3); d += 'M' + f1(x) + ' 0l1.3 ' + f1(y) + 'M' + f1(x) + ' 0l1.3 ' + f1(-y); }
      defs += '<path id="xpg' + i + '" d="' + d + '" fill="none" stroke="' + greens[i] + '" stroke-width=".5" stroke-linecap="round"/>';
    }
    var pts = ring(10.6, 11, 480);
    for (k = 0; k < 3; k++) for (i = 0; i < 140; i++) {   // three layers, darker underneath; sprigs lean along the ring
      p = pts[Math.floor((i + R()) / 140 * 480) % 480]; var n = (p.a + 90) * Math.PI / 180, o = (R() - 0.5) * 3.4;
      s += '<use href="#xpg' + Math.min(4, k + Math.floor(R() * 3)) + '" transform="translate(' + f1(p.x + Math.cos(n) * o) + ' ' + f1(p.y + Math.sin(n) * o) + ')rotate(' + f1(p.a + (o > 0 ? 1 : -1) * (R() * 40 - 4)) + ')scale(' + f1(0.62 + R() * 0.24) + ')"/>';
    }
    for (i = 0; i < 24; i++) {   // berries and pine cones between the marks
      p = pts[(i * 20 + 10 + Math.round(R() * 4 - 2)) % 480];
      if (i % 6 === 2) trim += '<g transform="translate(' + f1(p.x) + ' ' + f1(p.y) + ')rotate(' + f1(p.a + 60) + ')"><ellipse rx="1.5" ry="2.5" fill="#6b4423" stroke="#3a2412" stroke-width=".2"/><path d="M-1.3 -1Q0 0 1.3 -1M-1.5 .1Q0 1.1 1.5 .1M-1.2 1.2Q0 2.1 1.2 1.2" fill="none" stroke="#a5713f" stroke-width=".3"/></g>';
      else [[-1.1, 0.4], [1, 0.5], [0, -1]].forEach(function (b) { trim += '<circle cx="' + f1(p.x + b[0]) + '" cy="' + f1(p.y + b[1]) + '" r="1.08" fill="url(#xpb)"/>'; });
    }
    for (i = 0; i < 48; i++) {   // warm lights
      p = pts[(i * 10 + 5) % 480]; var c = ['#ffd27a', '#ffe9b0', '#ff9b73', '#ffd27a'][i % 4], o2 = (i % 2 ? 1 : -1) * (1.4 + R()), n2 = (p.a + 90) * Math.PI / 180;
      lights += '<g class="xpl" transform="translate(' + f1(p.x + Math.cos(n2) * o2) + ' ' + f1(p.y + Math.sin(n2) * o2) + ')"><circle r="2.3" fill="url(#xpw)"/><circle r=".68" fill="' + c + '"/></g>';
    }
    for (i = 1; i < 12; i++) {
      p = pts[i * 40]; var r = i % 3 ? 2.9 : 3.7;
      marks += '<g transform="translate(' + f1(p.x) + ' ' + f1(p.y - r * (i === 3 || i === 9 ? 1.7 : i > 3 && i < 9 ? 1.9 : 0.9)) + ')"><g class="xpo" data-h="' + i + '"' + (i % 2 ? ' style="--d:-.55s"' : '') + '>' + bauble('xpo' + i % 4, r) + '</g></g>';
    }
    p = pts[0];
    marks += '<g transform="translate(' + p.x + ' ' + f1(p.y + 0.6) + ')"><circle r="11" fill="url(#xpw)"/><g class="xps" data-h="0"><path d="' + star(6.6, 2.9) + '" fill="url(#xpo1)" stroke="#6d4b14" stroke-width=".35" stroke-linejoin="round"/><path d="' + star(3.4, 1.5) + '" fill="#fff4cd" fill-opacity=".5"/></g></g>';
    for (i = 0; i < 46; i++) flakes += '<circle cx="' + f1(20 + R() * (PW - 40)) + '" cy="' + f1(20 + R() * (PH - 40)) + '" r="' + f1(0.18 + R() * 0.4) + '" fill="#fff" fill-opacity="' + f1(0.1 + R() * 0.22) + '"/>';
    return '<svg class="xpd" aria-hidden="true" viewBox="0 0 ' + PW + ' ' + PH + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><defs>' + defs + ballDefs('xpo') + ball('xpb', '#ff8a80', '#cf1c28', '#6e070d') +
      '<radialGradient id="xpw"><stop offset="0" stop-color="#ffdf96" stop-opacity=".75"/><stop offset=".4" stop-color="#ffc766" stop-opacity=".25"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="xpf" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#1f5a43"/><stop offset=".6" stop-color="#123f2e"/><stop offset="1" stop-color="#09261c"/></radialGradient>' +
      '<linearGradient id="xpr" x2="1" y2="1"><stop offset="0" stop-color="#f6e3b0"/><stop offset=".45" stop-color="#c79a4b"/><stop offset="1" stop-color="#7d5a27"/></linearGradient></defs>' +
      '<rect width="' + PW + '" height="' + PH + '" rx="13" fill="url(#xpr)"/><rect x="1.7" y="1.7" width="' + (PW - 3.4) + '" height="' + (PH - 3.4) + '" rx="11.6" fill="#06180f"/><rect x="2.2" y="2.2" width="' + (PW - 4.4) + '" height="' + (PH - 4.4) + '" rx="11.2" fill="url(#xpf)"/>' + flakes +
      '<g class="xpg">' + s + trim + '</g>' + lights + '<g class="xpm">' + marks + '</g></svg>';
  }

  // Digital: numerals bent from candy canes (the dial's hands). Each is a centre line in a 22 x 38 box; the red stripes
  // are laid across it at a slant, so they follow every curve.
  var SIX = 'M17.8 6.2C16 3.6 13.8 2.6 11.6 2.6C5.6 2.6 2.8 10 2.8 21C2.8 30 5.8 35.4 11 35.4C16 35.4 19.2 31.4 19.2 25.4C19.2 19.6 16 15.8 11.4 15.8C7 15.8 3.8 19 2.9 23.5',
    LINE = ['M11 2.6C3.6 2.6 2.8 11 2.8 19S3.6 35.4 11 35.4S19.2 27 19.2 19S18.4 2.6 11 2.6Z', 'M5.4 9C9 7.6 11.5 5.4 12.6 2.8V35.4', 'M3.4 11C3.4 5.4 7 2.6 11 2.6C15.6 2.6 18.8 5.6 18.8 10.4C18.8 18 7 25 3.4 35.2H19.4',
      'M3.8 8C5 4.4 8 2.6 11 2.6C15.4 2.6 18.2 5.4 18.2 10C18.2 14.8 14.8 17.6 9.6 17.6C15.6 17.6 19.2 21 19.2 26.4C19.2 32 15.6 35.4 10.8 35.4C6.8 35.4 3.8 33.2 2.8 29.2', 'M15 35.4V2.8L2.6 25.6H20',
      'M17.8 2.6H5.8L4.6 16.6C6.4 14.6 8.6 13.8 11 13.8C16 13.8 19.2 18 19.2 24.4C19.2 31.2 15.8 35.4 10.6 35.4C6.8 35.4 3.8 33.2 2.8 29.6', SIX, 'M2.8 2.6H19.2C13 12 9 23 8 35.4',
      'M11 17.6C6.6 17.6 4 14.6 4 10C4 5.4 6.8 2.6 11 2.6C15.2 2.6 18 5.4 18 10C18 14.6 15.4 17.6 11 17.6C5.8 17.6 2.8 21 2.8 26.4C2.8 32 6 35.4 11 35.4C16 35.4 19.2 32 19.2 26.4C19.2 21 16.2 17.6 11 17.6', SIX];
  var cache = {}, uid = 0;
  function stripes(d) {
    var e = pathEl(d), L = e.getTotalLength(), n = Math.max(3, Math.round(L / 5.2)), st = L / n, s = '', i;
    function at(u, side) {   // the point u along the line, on its left (-1) or right (1) edge
      u = Math.max(0, Math.min(L, u)); var p = e.getPointAtLength(u), a = e.getPointAtLength(Math.max(0, u - 0.4)), b = e.getPointAtLength(Math.min(L, u + 0.4)), t = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
      return f1(p.x + Math.cos(t) * 2.9 * side) + ' ' + f1(p.y + Math.sin(t) * 2.9 * side);
    }
    for (i = 0; i < n; i++) { var u = (i + 0.3) * st, w = st * 0.44; s += 'M' + at(u - 1.3, -1) + 'L' + at(u + w - 1.3, -1) + 'L' + at(u + w + 1.3, 1) + 'L' + at(u + 1.3, 1) + 'Z'; }
    return s;
  }
  function digit(n) {
    if (!cache[n]) {
      var d = LINE[n], w = '<path d="' + d + '" fill="none" stroke-linecap="round" stroke-linejoin="round" ';
      cache[n] = function (id) {
        var g = w + 'stroke="#3d0a10" stroke-width="6.1"/>' + w + 'stroke="#fbf5ea" stroke-width="5.2"/><mask id="' + id + '" maskUnits="userSpaceOnUse" x="-2" y="-2" width="26" height="42">' + w + 'stroke="#fff" stroke-width="5.2"/></mask>' +
          '<path d="' + cache[n].s + '" fill="#cf2733" mask="url(#' + id + ')"/>';
        g = n === 9 ? '<g transform="rotate(180 11 19)">' + g + '</g>' : g;
        // the light comes from the top left on every numeral, the turned-over 9 too
        var hi = w + 'stroke="#fff" stroke-opacity=".6" stroke-width=".8" ' + (n === 9 ? 'transform="translate(-1 -1)rotate(180 11 19)"/>' : 'transform="translate(-1 -1)"/>');
        return '<g class="xdn">' + g + hi + '</g>';
      };
      cache[n].s = stripes(d);
    }
    return cache[n]('xdm' + (++uid));   // two of the same numeral can show at once, so each mask has its own name
  }
  var BULBS = 30;   // the string of lights under the time: one more comes on every two seconds
  function wireY(x) { var u = x / 124 * 5; u -= Math.floor(u); return 46.2 + 4 * 2.6 * u * (1 - u); }
  function digitalFace() {
    var d = '', b = '', i, x;
    for (i = 0; i <= 100; i++) { x = i * 1.24; d += (i ? 'L' : 'M') + f1(x + 6) + ' ' + f1(wireY(x)); }
    for (i = 0; i < BULBS; i++) { x = (i + 0.5) * 124 / BULBS;
      b += '<g class="xdb" transform="translate(' + f1(x + 6) + ' ' + f1(wireY(x)) + ')"><circle class="g" cy="1.7" r="3.4" fill="url(#xdg' + i % 4 + ')"/><rect x="-.45" y="-.3" width=".9" height="1" fill="#1b3a2a"/><path class="c" d="M0 3.5C-1.3 2.6 -1.15 .7 0 .6C1.15 .7 1.3 2.6 0 3.5Z" fill="' + ['#ff5a55', '#ffcf5e', '#7fe0a0', '#8cc8ff'][i % 4] + '"/></g>'; }
    function dot(y, k) { return '<g transform="translate(56.4 ' + y + ')">' + bauble('xdo' + k, 2.5) + '</g>'; }
    return '<div class="xd"><svg aria-hidden="true" viewBox="-1 -2 138 55"><defs>' + ballDefs('xdo') +
      ['#ff5a55', '#ffcf5e', '#7fe0a0', '#8cc8ff'].map(function (c, i) { return '<radialGradient id="xdg' + i + '"><stop offset="0" stop-color="' + c + '" stop-opacity=".7"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; }).join('') + '</defs>' +
      '<g class="xdw"><g class="xds">' + [0, 26.5, 64, 90.5].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + (x + 1) + ' 0)"></g>'; }).join('') + '</g>' + dot(8.4, 1) + dot(21.4, 0) +
      '<text class="xap" data-ap="1" x="117.5" y="38"></text></g>' +
      '<path d="' + d + '" fill="none" stroke="#06180f" stroke-width=".7"/><path d="' + d + '" fill="none" stroke="#3f7a58" stroke-width=".4"/>' + b + '</svg><div class="xdt" data-date="1"></div></div>';
  }
  function tickDigital(d) {
    var on = Math.floor(d.getSeconds() / 2);
    document.querySelectorAll('#timeface .xdb').forEach(function (b, i) { b.classList.toggle('on', i <= on); });
  }

  // Flip: the app's own flip cards as red parcels: cream figures, a gold hinge, and snow settled along the top edge.
  function img(vb, s) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" preserveAspectRatio="none">' + s + '</svg>') + '")'; }
  var SNOWCAP = ['M1 7C0 4 2 2.2 6 2C14 .4 24 1.6 33 1C44 .2 56 1.4 66 1C78 .4 88 1 94 2C98 2.2 100 4 99 7C99 11 96 13 92 11C88 9 85 8.6 82 11C79 15 74 15 71 11C67 8 60 8 55 10C51 16 45 17 41 11C36 8 30 8 26 11C23 14 18 14 15 10C12 9 10 9.4 8 11C4 13 1 11 1 7Z',
    'M1 7C0 4 2 2.2 6 2C16 1 28 .6 40 1.2C54 1.6 66 .2 78 1.2C88 1 92 1.4 95 2C98 2.4 100 4 99 7C99 12 94 14 90 10C84 8 78 8 74 12C70 17 64 16 61 10C54 8 44 7.6 38 10C34 13 29 13 26 10C22 8 19 9 16 13C12 17 7 15 6 11C3 11.6 1 10 1 7Z'].map(function (d) {
    return img('0 0 100 20', '<path d="' + d + '" transform="translate(0 1.4)" fill="#3d0a10" fill-opacity=".45"/><path d="' + d + '" fill="#f4f8fb"/><path d="M4 5C20 3 40 4 60 3.4C78 3 90 3.6 96 5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>'); });
  function icon(k) { return img('-3.4 0 6.8 9.4', '<defs>' + ballDefs('i') + '</defs>' + bauble('i' + k, 3)); }

  // .xpd = the plate, so these rules only touch the two time faces.
  var F = 'html.face-xmas-flip ', D = 'html.face-xmas-digital ', art = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  var PLATE_CSS =
    '@font-face { font-family: "NP Abril"; src: url(' + FONT + ') format("woff2"); font-display: block; }\n' +
    '.xpd .xpg { filter: drop-shadow(0 .7px .7px rgba(0,0,0,.55)); } .xpd .xpm { filter: drop-shadow(0 .6px .6px rgba(0,0,0,.5)); }\n' +
    'html.lite .xpd .xpg, html.lite .xpd .xpm { filter: none; }\n' +
    '.xpd .xpo, .xpd .xps { transform-origin: 0 0; }\n' +
    // Chimes: the baubles swing, the star glows, the lights take turns; a struck mark shakes on its hook (keyframes: the dial's).
    'html.ev-hour .xpd .xpo { animation: xbswing 1.1s var(--d, 0s) ease-in-out infinite alternate; }\n' +
    'html.ev-half .xpd .xpo { animation: xbsway .9s var(--d, 0s) ease-in-out 6 alternate; }\n' +
    'html.ev-hour .xpd .xps { animation: xpstar 1.6s ease-in-out infinite alternate; } html.ev-half .xpd .xps { animation: xpstar 1.2s ease-in-out 4 alternate; }\n' +
    '@keyframes xpstar { to { transform: scale(1.28) rotate(18deg); } }\n' +
    'html.clock-ev .xpd .xpo.evp { animation: xbshake 1.5s ease-out 1; } html.clock-ev .xpd .xps.evp { animation: xpring 1.5s ease-out 1; }\n' +
    '@keyframes xpring { 20% { transform: scale(1.5) rotate(36deg); } }\n' +
    'html.clock-ev .xpd .xpl { animation: xptw 1.2s steps(1) infinite; } html.clock-ev .xpd .xpl:nth-of-type(2n) { animation-delay: -.6s; }\n' +
    '@keyframes xptw { 0%, 100% { opacity: 1; } 50% { opacity: .25; } }\n' +
    'html.lite .xpd .xpl { animation: none !important; }\n' +
    F + '#aweather, ' + D + '#aweather { color: #fbeed2; bottom: 21.5%; font-size: ' + art(.031) + '; max-width: 68%; }\n' +
    // On the gift-wrap panel, lift the bow so it sits clear of the star.
    'html.cfill-holiday.face-xmas-flip #aleft::after, html.cfill-holiday.face-xmas-digital #aleft::after { transform: translate(-50%, -78%); }\n';
  var FLIP_CSS =
    F + '.fl { transform: scale(.84); } html.face-xmas-flip.has-wx #timeface { bottom: 10%; }\n' +
    F + '.fc { font-family: ' + SERIF + '; font-weight: 400; font-size: ' + art(.2) + '; color: #fff6e2; filter: drop-shadow(0 ' + art(.008) + ' ' + art(.01) + ' rgba(0,0,0,.55)); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(#d23640, #b3222d); }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(#a01a25, #7c0f1a); box-shadow: inset 0 ' + art(-.003) + ' 0 rgba(246,227,176,.35); }\n' +
    F + '.fc::after { background: #4a0810; height: ' + art(.0042) + '; }\n' +
    F + '.fc::before { content: ""; position: absolute; z-index: 6; left: ' + art(-.005) + '; right: ' + art(-.005) + '; top: ' + art(-.009) + '; bottom: 0; pointer-events: none;' +
      ' background: ' + SNOWCAP[0] + ' center top / 100% ' + art(.036) + ' no-repeat, linear-gradient(90deg, #f6e3b0, #a8741a) left 51.5% / ' + art(.009) + ' ' + art(.022) + ' no-repeat, linear-gradient(90deg, #f6e3b0, #a8741a) right 51.5% / ' + art(.009) + ' ' + art(.022) + ' no-repeat; }\n' +
    F + '.fc:nth-child(2)::before, ' + F + '.fc:nth-child(5)::before { background-image: ' + SNOWCAP[1] + ', linear-gradient(90deg, #f6e3b0, #a8741a), linear-gradient(90deg, #f6e3b0, #a8741a); }\n' +
    F + '.fc.fapc { font-size: ' + art(.044) + '; letter-spacing: .02em; color: #4a2c08; filter: drop-shadow(0 ' + art(.005) + ' ' + art(.007) + ' rgba(0,0,0,.5)); }\n' +
    F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: linear-gradient(#f6e3b0, #dcb560); } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: linear-gradient(#d0a44c, #b0822f); }\n' +
    F + '.fc.fapc::after { background: rgba(125,90,39,.45); height: ' + art(.002) + '; } ' + F + '.fc.fapc::before { top: ' + art(-.006) + '; background: ' + SNOWCAP[1] + ' center top / 100% ' + art(.022) + ' no-repeat; }\n' +
    F + '.fcol { padding: 0; gap: ' + art(.026) + '; } ' + F + '.fcol i { width: ' + art(.036) + '; height: ' + art(.05) + '; border-radius: 0; box-shadow: none; background: ' + icon(1) + ' center / contain no-repeat; } ' + F + '.fcol i + i { background-image: ' + icon(2) + '; }\n' +
    'html.lite.face-xmas-flip .fc { filter: none; }\n';
  var DIGITAL_CSS =
    'html.face-xmas-digital.has-wx #timeface { bottom: 10.5%; } .xd { width: 61%; text-align: center; } .xd svg { display: block; width: 100%; overflow: visible; }\n' +
    '.xds { filter: drop-shadow(0 .8px .7px rgba(0,0,0,.55)); } html.lite .xds { filter: none; }\n' +
    '.xdn { animation: xdin .5s ease-out; } @keyframes xdin { from { opacity: 0; } } html.lite .xdn { animation: none; }\n' +
    '.xap { font: 400 7.4px ' + SERIF + '; fill: #f1cf73; }\n' +
    '.xdb .g { opacity: 0; } .xdb .c { opacity: .32; } .xdb.on .g, .xdb.on .c { opacity: 1; }\n' +
    '.xdt { font-family: ' + SERIF + '; font-size: ' + art(.034) + '; color: #fbeed2; margin-top: ' + art(.004) + '; }\n' +
    '#timeface.h1 .xdw { transform: translate(-9px, 0); }\n';   // a one-figure hour: keep the time centred
  // ---- Christmas Village Flip and Christmas Village Digital -------------------------------------------------------
  // Both sit on the dial's deep green, on a plate with an evergreen garland (as on the album art frame) round the edge. A
  // gold star at 12 and eleven baubles hang on it, so the chimes above play on all three clocks and the same marks move.
  // Lettering: Abril Fatface (TypeTogether, SIL Open Font License 1.1, https://openfontlicense.org), basic letters and
  // figures only, embedded so it works offline.
  var FONT = 'data:font/woff2;base64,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';
  var SERIF = '"NP Abril", Georgia, serif';
  var PW = 188, PH = 108;
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function pathEl(d) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); return e; }
  // n points round a rounded rectangle, clockwise from the top middle: {x, y, a = direction in degrees}.
  function ring(inset, r, n) {
    var l = inset, t = inset, R = PW - inset, B = PH - inset, A = 'A' + r + ' ' + r + ' 0 0 1 ', out = [], i;
    var e = pathEl('M' + PW / 2 + ' ' + t + 'H' + (R - r) + A + R + ' ' + (t + r) + 'V' + (B - r) + A + (R - r) + ' ' + B + 'H' + (l + r) + A + l + ' ' + (B - r) + 'V' + (t + r) + A + (l + r) + ' ' + t + 'Z'), L = e.getTotalLength();
    for (i = 0; i < n; i++) { var p = e.getPointAtLength(i / n * L), q = e.getPointAtLength((i / n * L + 0.3) % L); out.push({ x: p.x, y: p.y, a: Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI }); }
    return out;
  }
  function ball(id, a, b, c) { return '<radialGradient id="' + id + '" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>'; }
  var BALLS = [['#ffb0a8', '#d42b36', '#6e0f18'], ['#fff2c4', '#d9a640', '#6d4b14'], ['#ffffff', '#cfd9e0', '#6c7a86'], ['#c4f0e0', '#2f8f78', '#0f3d33']];
  function ballDefs(pre) { return BALLS.map(function (b, i) { return ball(pre + i, b[0], b[1], b[2]); }).join(''); }
  // A bauble hanging from 0,0 (its hook), r = radius.
  function bauble(fill, r) {
    return '<path d="M0 0V' + f1(r * 0.4) + '" stroke="#d9a640" stroke-width=".35"/><rect x="' + f1(-r * 0.33) + '" y="' + f1(r * 0.35) + '" width="' + f1(r * 0.66) + '" height="' + f1(r * 0.42) + '" rx=".3" fill="#d9a640" stroke="#5e4220" stroke-width=".2"/>' +
      '<circle cy="' + f1(r * 1.7) + '" r="' + r + '" fill="url(#' + fill + ')" stroke="rgba(0,0,0,.4)" stroke-width=".25"/>' +
      '<path d="M' + f1(-r * 0.93) + ' ' + f1(r * 1.92) + 'Q0 ' + f1(r * 2.35) + ' ' + f1(r * 0.93) + ' ' + f1(r * 1.92) + '" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="' + f1(r * 0.14) + '"/>' +
      '<ellipse cx="' + f1(-r * 0.36) + '" cy="' + f1(r * 1.3) + '" rx="' + f1(r * 0.28) + '" ry="' + f1(r * 0.17) + '" fill="#fff" fill-opacity=".65" transform="rotate(-30 ' + f1(-r * 0.36) + ' ' + f1(r * 1.3) + ')"/>';
  }
  function star(R1, R2) { var s = '', i; for (i = 0; i < 10; i++) { var r = i % 2 ? R2 : R1, a = (i * 36 - 90) * Math.PI / 180; s += (i ? 'L' : 'M') + f1(r * Math.cos(a)) + ' ' + f1(r * Math.sin(a)); } return s + 'Z'; }
  function plate() {
    var R = rng(41), greens = ['#18492b', '#24603a', '#1f5a34', '#2a6e3f', '#357d48'], defs = '', s = '', trim = '', lights = '', marks = '', flakes = '', i, k, j, p;
    // Five needle sprigs, reused all the way round.
    for (i = 0; i < 5; i++) {
      var d = 'M0 0H7';
      for (j = 0; j < 10; j++) { var x = 0.4 + j * 0.68, y = (1.9 - j * 0.09) * (0.85 + R() * 0.3); d += 'M' + f1(x) + ' 0l1.3 ' + f1(y) + 'M' + f1(x) + ' 0l1.3 ' + f1(-y); }
      defs += '<path id="xpg' + i + '" d="' + d + '" fill="none" stroke="' + greens[i] + '" stroke-width=".5" stroke-linecap="round"/>';
    }
    var pts = ring(10.6, 11, 480);
    for (k = 0; k < 3; k++) for (i = 0; i < 140; i++) {   // three layers, darker underneath; sprigs lean along the ring
      p = pts[Math.floor((i + R()) / 140 * 480) % 480]; var n = (p.a + 90) * Math.PI / 180, o = (R() - 0.5) * 3.4;
      s += '<use href="#xpg' + Math.min(4, k + Math.floor(R() * 3)) + '" transform="translate(' + f1(p.x + Math.cos(n) * o) + ' ' + f1(p.y + Math.sin(n) * o) + ')rotate(' + f1(p.a + (o > 0 ? 1 : -1) * (R() * 40 - 4)) + ')scale(' + f1(0.62 + R() * 0.24) + ')"/>';
    }
    for (i = 0; i < 24; i++) {   // berries and pine cones between the marks
      p = pts[(i * 20 + 10 + Math.round(R() * 4 - 2)) % 480];
      if (i % 6 === 2) trim += '<g transform="translate(' + f1(p.x) + ' ' + f1(p.y) + ')rotate(' + f1(p.a + 60) + ')"><ellipse rx="1.5" ry="2.5" fill="#6b4423" stroke="#3a2412" stroke-width=".2"/><path d="M-1.3 -1Q0 0 1.3 -1M-1.5 .1Q0 1.1 1.5 .1M-1.2 1.2Q0 2.1 1.2 1.2" fill="none" stroke="#a5713f" stroke-width=".3"/></g>';
      else [[-1.1, 0.4], [1, 0.5], [0, -1]].forEach(function (b) { trim += '<circle cx="' + f1(p.x + b[0]) + '" cy="' + f1(p.y + b[1]) + '" r="1.08" fill="url(#xpb)"/>'; });
    }
    for (i = 0; i < 48; i++) {   // warm lights
      p = pts[(i * 10 + 5) % 480]; var c = ['#ffd27a', '#ffe9b0', '#ff9b73', '#ffd27a'][i % 4], o2 = (i % 2 ? 1 : -1) * (1.4 + R()), n2 = (p.a + 90) * Math.PI / 180;
      lights += '<g class="xpl" transform="translate(' + f1(p.x + Math.cos(n2) * o2) + ' ' + f1(p.y + Math.sin(n2) * o2) + ')"><circle r="2.3" fill="url(#xpw)"/><circle r=".68" fill="' + c + '"/></g>';
    }
    for (i = 1; i < 12; i++) {
      p = pts[i * 40]; var r = i % 3 ? 2.9 : 3.7;
      marks += '<g transform="translate(' + f1(p.x) + ' ' + f1(p.y - r * (i === 3 || i === 9 ? 1.7 : i > 3 && i < 9 ? 1.9 : 0.9)) + ')"><g class="xpo" data-h="' + i + '"' + (i % 2 ? ' style="--d:-.55s"' : '') + '>' + bauble('xpo' + i % 4, r) + '</g></g>';
    }
    p = pts[0];
    marks += '<g transform="translate(' + p.x + ' ' + f1(p.y + 0.6) + ')"><circle r="11" fill="url(#xpw)"/><g class="xps" data-h="0"><path d="' + star(6.6, 2.9) + '" fill="url(#xpo1)" stroke="#6d4b14" stroke-width=".35" stroke-linejoin="round"/><path d="' + star(3.4, 1.5) + '" fill="#fff4cd" fill-opacity=".5"/></g></g>';
    for (i = 0; i < 46; i++) flakes += '<circle cx="' + f1(20 + R() * (PW - 40)) + '" cy="' + f1(20 + R() * (PH - 40)) + '" r="' + f1(0.18 + R() * 0.4) + '" fill="#fff" fill-opacity="' + f1(0.1 + R() * 0.22) + '"/>';
    return '<svg class="xpd" aria-hidden="true" viewBox="0 0 ' + PW + ' ' + PH + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><defs>' + defs + ballDefs('xpo') + ball('xpb', '#ff8a80', '#cf1c28', '#6e070d') +
      '<radialGradient id="xpw"><stop offset="0" stop-color="#ffdf96" stop-opacity=".75"/><stop offset=".4" stop-color="#ffc766" stop-opacity=".25"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="xpf" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#1f5a43"/><stop offset=".6" stop-color="#123f2e"/><stop offset="1" stop-color="#09261c"/></radialGradient>' +
      '<linearGradient id="xpr" x2="1" y2="1"><stop offset="0" stop-color="#f6e3b0"/><stop offset=".45" stop-color="#c79a4b"/><stop offset="1" stop-color="#7d5a27"/></linearGradient></defs>' +
      '<rect width="' + PW + '" height="' + PH + '" rx="13" fill="url(#xpr)"/><rect x="1.7" y="1.7" width="' + (PW - 3.4) + '" height="' + (PH - 3.4) + '" rx="11.6" fill="#06180f"/><rect x="2.2" y="2.2" width="' + (PW - 4.4) + '" height="' + (PH - 4.4) + '" rx="11.2" fill="url(#xpf)"/>' + flakes +
      '<g class="xpg">' + s + trim + '</g>' + lights + '<g class="xpm">' + marks + '</g></svg>';
  }

  // Digital: numerals bent from candy canes (the dial's hands). Each is a centre line in a 22 x 38 box; the red stripes
  // are laid across it at a slant, so they follow every curve.
  var SIX = 'M17.8 6.2C16 3.6 13.8 2.6 11.6 2.6C5.6 2.6 2.8 10 2.8 21C2.8 30 5.8 35.4 11 35.4C16 35.4 19.2 31.4 19.2 25.4C19.2 19.6 16 15.8 11.4 15.8C7 15.8 3.8 19 2.9 23.5',
    LINE = ['M11 2.6C3.6 2.6 2.8 11 2.8 19S3.6 35.4 11 35.4S19.2 27 19.2 19S18.4 2.6 11 2.6Z', 'M5.4 9C9 7.6 11.5 5.4 12.6 2.8V35.4', 'M3.4 11C3.4 5.4 7 2.6 11 2.6C15.6 2.6 18.8 5.6 18.8 10.4C18.8 18 7 25 3.4 35.2H19.4',
      'M3.8 8C5 4.4 8 2.6 11 2.6C15.4 2.6 18.2 5.4 18.2 10C18.2 14.8 14.8 17.6 9.6 17.6C15.6 17.6 19.2 21 19.2 26.4C19.2 32 15.6 35.4 10.8 35.4C6.8 35.4 3.8 33.2 2.8 29.2', 'M15 35.4V2.8L2.6 25.6H20',
      'M17.8 2.6H5.8L4.6 16.6C6.4 14.6 8.6 13.8 11 13.8C16 13.8 19.2 18 19.2 24.4C19.2 31.2 15.8 35.4 10.6 35.4C6.8 35.4 3.8 33.2 2.8 29.6', SIX, 'M2.8 2.6H19.2C13 12 9 23 8 35.4',
      'M11 17.6C6.6 17.6 4 14.6 4 10C4 5.4 6.8 2.6 11 2.6C15.2 2.6 18 5.4 18 10C18 14.6 15.4 17.6 11 17.6C5.8 17.6 2.8 21 2.8 26.4C2.8 32 6 35.4 11 35.4C16 35.4 19.2 32 19.2 26.4C19.2 21 16.2 17.6 11 17.6', SIX];
  var cache = {}, uid = 0;
  function stripes(d) {
    var e = pathEl(d), L = e.getTotalLength(), n = Math.max(3, Math.round(L / 5.2)), st = L / n, s = '', i;
    function at(u, side) {   // the point u along the line, on its left (-1) or right (1) edge
      u = Math.max(0, Math.min(L, u)); var p = e.getPointAtLength(u), a = e.getPointAtLength(Math.max(0, u - 0.4)), b = e.getPointAtLength(Math.min(L, u + 0.4)), t = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
      return f1(p.x + Math.cos(t) * 2.9 * side) + ' ' + f1(p.y + Math.sin(t) * 2.9 * side);
    }
    for (i = 0; i < n; i++) { var u = (i + 0.3) * st, w = st * 0.44; s += 'M' + at(u - 1.3, -1) + 'L' + at(u + w - 1.3, -1) + 'L' + at(u + w + 1.3, 1) + 'L' + at(u + 1.3, 1) + 'Z'; }
    return s;
  }
  function digit(n) {
    if (!cache[n]) {
      var d = LINE[n], w = '<path d="' + d + '" fill="none" stroke-linecap="round" stroke-linejoin="round" ';
      cache[n] = function (id) {
        var g = w + 'stroke="#3d0a10" stroke-width="6.1"/>' + w + 'stroke="#fbf5ea" stroke-width="5.2"/><mask id="' + id + '" maskUnits="userSpaceOnUse" x="-2" y="-2" width="26" height="42">' + w + 'stroke="#fff" stroke-width="5.2"/></mask>' +
          '<path d="' + cache[n].s + '" fill="#cf2733" mask="url(#' + id + ')"/>';
        g = n === 9 ? '<g transform="rotate(180 11 19)">' + g + '</g>' : g;
        // the light comes from the top left on every numeral, the turned-over 9 too
        var hi = w + 'stroke="#fff" stroke-opacity=".6" stroke-width=".8" ' + (n === 9 ? 'transform="translate(-1 -1)rotate(180 11 19)"/>' : 'transform="translate(-1 -1)"/>');
        return '<g class="xdn">' + g + hi + '</g>';
      };
      cache[n].s = stripes(d);
    }
    return cache[n]('xdm' + (++uid));   // two of the same numeral can show at once, so each mask has its own name
  }
  var BULBS = 30;   // the string of lights under the time: one more comes on every two seconds
  function wireY(x) { var u = x / 124 * 5; u -= Math.floor(u); return 46.2 + 4 * 2.6 * u * (1 - u); }
  function digitalFace() {
    var d = '', b = '', i, x;
    for (i = 0; i <= 100; i++) { x = i * 1.24; d += (i ? 'L' : 'M') + f1(x + 6) + ' ' + f1(wireY(x)); }
    for (i = 0; i < BULBS; i++) { x = (i + 0.5) * 124 / BULBS;
      b += '<g class="xdb" transform="translate(' + f1(x + 6) + ' ' + f1(wireY(x)) + ')"><circle class="g" cy="1.7" r="3.4" fill="url(#xdg' + i % 4 + ')"/><rect x="-.45" y="-.3" width=".9" height="1" fill="#1b3a2a"/><path class="c" d="M0 3.5C-1.3 2.6 -1.15 .7 0 .6C1.15 .7 1.3 2.6 0 3.5Z" fill="' + ['#ff5a55', '#ffcf5e', '#7fe0a0', '#8cc8ff'][i % 4] + '"/></g>'; }
    function dot(y, k) { return '<g transform="translate(56.4 ' + y + ')">' + bauble('xdo' + k, 2.5) + '</g>'; }
    return '<div class="xd"><svg aria-hidden="true" viewBox="-1 -2 138 55"><defs>' + ballDefs('xdo') +
      ['#ff5a55', '#ffcf5e', '#7fe0a0', '#8cc8ff'].map(function (c, i) { return '<radialGradient id="xdg' + i + '"><stop offset="0" stop-color="' + c + '" stop-opacity=".7"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; }).join('') + '</defs>' +
      '<g class="xdw"><g class="xds">' + [0, 26.5, 64, 90.5].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + (x + 1) + ' 0)"></g>'; }).join('') + '</g>' + dot(8.4, 1) + dot(21.4, 0) +
      '<text class="xap" data-ap="1" x="117.5" y="38"></text></g>' +
      '<path d="' + d + '" fill="none" stroke="#06180f" stroke-width=".7"/><path d="' + d + '" fill="none" stroke="#3f7a58" stroke-width=".4"/>' + b + '</svg><div class="xdt" data-date="1"></div></div>';
  }
  function tickDigital(d) {
    var on = Math.floor(d.getSeconds() / 2);
    document.querySelectorAll('#timeface .xdb').forEach(function (b, i) { b.classList.toggle('on', i <= on); });
  }

  // Flip: the app's own flip cards as red parcels: cream figures, a gold hinge, and snow settled along the top edge.
  function img(vb, s) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" preserveAspectRatio="none">' + s + '</svg>') + '")'; }
  var SNOWCAP = ['M1 7C0 4 2 2.2 6 2C14 .4 24 1.6 33 1C44 .2 56 1.4 66 1C78 .4 88 1 94 2C98 2.2 100 4 99 7C99 11 96 13 92 11C88 9 85 8.6 82 11C79 15 74 15 71 11C67 8 60 8 55 10C51 16 45 17 41 11C36 8 30 8 26 11C23 14 18 14 15 10C12 9 10 9.4 8 11C4 13 1 11 1 7Z',
    'M1 7C0 4 2 2.2 6 2C16 1 28 .6 40 1.2C54 1.6 66 .2 78 1.2C88 1 92 1.4 95 2C98 2.4 100 4 99 7C99 12 94 14 90 10C84 8 78 8 74 12C70 17 64 16 61 10C54 8 44 7.6 38 10C34 13 29 13 26 10C22 8 19 9 16 13C12 17 7 15 6 11C3 11.6 1 10 1 7Z'].map(function (d) {
    return img('0 0 100 20', '<path d="' + d + '" transform="translate(0 1.4)" fill="#3d0a10" fill-opacity=".45"/><path d="' + d + '" fill="#f4f8fb"/><path d="M4 5C20 3 40 4 60 3.4C78 3 90 3.6 96 5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>'); });
  function icon(k) { return img('-3.4 0 6.8 9.4', '<defs>' + ballDefs('i') + '</defs>' + bauble('i' + k, 3)); }

  // .xpd = the plate, so these rules only touch the two time faces.
  var F = 'html.face-xmas-flip ', D = 'html.face-xmas-digital ', art = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  var PLATE_CSS =
    '@font-face { font-family: "NP Abril"; src: url(' + FONT + ') format("woff2"); font-display: block; }\n' +
    '.xpd .xpg { filter: drop-shadow(0 .7px .7px rgba(0,0,0,.55)); } .xpd .xpm { filter: drop-shadow(0 .6px .6px rgba(0,0,0,.5)); }\n' +
    'html.lite .xpd .xpg, html.lite .xpd .xpm { filter: none; }\n' +
    '.xpd .xpo, .xpd .xps { transform-origin: 0 0; }\n' +
    // Chimes: the baubles swing, the star glows, the lights take turns; a struck mark shakes on its hook (keyframes: the dial's).
    'html.ev-hour .xpd .xpo { animation: xbswing 1.1s var(--d, 0s) ease-in-out infinite alternate; }\n' +
    'html.ev-half .xpd .xpo { animation: xbsway .9s var(--d, 0s) ease-in-out 6 alternate; }\n' +
    'html.ev-hour .xpd .xps { animation: xpstar 1.6s ease-in-out infinite alternate; } html.ev-half .xpd .xps { animation: xpstar 1.2s ease-in-out 4 alternate; }\n' +
    '@keyframes xpstar { to { transform: scale(1.28) rotate(18deg); } }\n' +
    'html.clock-ev .xpd .xpo.evp { animation: xbshake 1.5s ease-out 1; } html.clock-ev .xpd .xps.evp { animation: xpring 1.5s ease-out 1; }\n' +
    '@keyframes xpring { 20% { transform: scale(1.5) rotate(36deg); } }\n' +
    'html.clock-ev .xpd .xpl { animation: xptw 1.2s steps(1) infinite; } html.clock-ev .xpd .xpl:nth-of-type(2n) { animation-delay: -.6s; }\n' +
    '@keyframes xptw { 0%, 100% { opacity: 1; } 50% { opacity: .25; } }\n' +
    'html.lite .xpd .xpl { animation: none !important; }\n' +
    F + '#aweather, ' + D + '#aweather { color: #fbeed2; bottom: 21.5%; font-size: ' + art(.031) + '; max-width: 68%; }\n' +
    // On the gift-wrap panel, lift the bow so it sits clear of the star.
    'html.cfill-holiday.face-xmas-flip #aleft::after, html.cfill-holiday.face-xmas-digital #aleft::after { transform: translate(-50%, -78%); }\n';
  var FLIP_CSS =
    F + '.fl { transform: scale(.84); } html.face-xmas-flip.has-wx #timeface { bottom: 10%; }\n' +
    F + '.fc { font-family: ' + SERIF + '; font-weight: 400; font-size: ' + art(.2) + '; color: #fff6e2; filter: drop-shadow(0 ' + art(.008) + ' ' + art(.01) + ' rgba(0,0,0,.55)); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(#d23640, #b3222d); }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(#a01a25, #7c0f1a); box-shadow: inset 0 ' + art(-.003) + ' 0 rgba(246,227,176,.35); }\n' +
    F + '.fc::after { background: #4a0810; height: ' + art(.0042) + '; }\n' +
    F + '.fc::before { content: ""; position: absolute; z-index: 6; left: ' + art(-.005) + '; right: ' + art(-.005) + '; top: ' + art(-.009) + '; bottom: 0; pointer-events: none;' +
      ' background: ' + SNOWCAP[0] + ' center top / 100% ' + art(.036) + ' no-repeat, linear-gradient(90deg, #f6e3b0, #a8741a) left 51.5% / ' + art(.009) + ' ' + art(.022) + ' no-repeat, linear-gradient(90deg, #f6e3b0, #a8741a) right 51.5% / ' + art(.009) + ' ' + art(.022) + ' no-repeat; }\n' +
    F + '.fc:nth-child(2)::before, ' + F + '.fc:nth-child(5)::before { background-image: ' + SNOWCAP[1] + ', linear-gradient(90deg, #f6e3b0, #a8741a), linear-gradient(90deg, #f6e3b0, #a8741a); }\n' +
    F + '.fc.fapc { font-size: ' + art(.044) + '; letter-spacing: .02em; color: #4a2c08; filter: drop-shadow(0 ' + art(.005) + ' ' + art(.007) + ' rgba(0,0,0,.5)); }\n' +
    F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: linear-gradient(#f6e3b0, #dcb560); } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: linear-gradient(#d0a44c, #b0822f); }\n' +
    F + '.fc.fapc::after { background: rgba(125,90,39,.45); height: ' + art(.002) + '; } ' + F + '.fc.fapc::before { top: ' + art(-.006) + '; background: ' + SNOWCAP[1] + ' center top / 100% ' + art(.022) + ' no-repeat; }\n' +
    F + '.fcol { padding: 0; gap: ' + art(.026) + '; } ' + F + '.fcol i { width: ' + art(.036) + '; height: ' + art(.05) + '; border-radius: 0; box-shadow: none; background: ' + icon(1) + ' center / contain no-repeat; } ' + F + '.fcol i + i { background-image: ' + icon(2) + '; }\n' +
    'html.lite.face-xmas-flip .fc { filter: none; }\n';
  var DIGITAL_CSS =
    'html.face-xmas-digital.has-wx #timeface { bottom: 10.5%; } .xd { width: 61%; text-align: center; } .xd svg { display: block; width: 100%; overflow: visible; }\n' +
    '.xds { filter: drop-shadow(0 .8px .7px rgba(0,0,0,.55)); } html.lite .xds { filter: none; }\n' +
    '.xdn { animation: xdin .5s ease-out; } @keyframes xdin { from { opacity: 0; } } html.lite .xdn { animation: none; }\n' +
    '.xap { font: 400 7.4px ' + SERIF + '; fill: #f1cf73; }\n' +
    '.xdb .g { opacity: 0; } .xdb .c { opacity: .32; } .xdb.on .g, .xdb.on .c { opacity: 1; }\n' +
    '.xdt { font-family: ' + SERIF + '; font-size: ' + art(.034) + '; color: #fbeed2; margin-top: ' + art(.004) + '; }\n' +
    '#timeface.h1 .xdw { transform: translate(-9px, 0); }\n';   // a one-figure hour: keep the time centred

  NPFace.register('xmas', {
    analog: function () { var s = '';
    // Holly wreath around the edge, glass baubles for the hours, a gold star at 12, candy-cane hands.
    var hl='', hb='', ang, P1, j2;
    for(j2=0;j2<72;j2++){ ang=j2*5+(j2%2?2.5:0); P1=pol(43.6+(j2%3-1)*1.1,ang);
      hl+='<path d="M0 -3.4 L1 -1.8 L2.1 -1.9 L1.5 -0.4 L2.2 0.9 L1 1.1 L0 3.4 L-1 1.1 L-2.2 0.9 L-1.5 -0.4 L-2.1 -1.9 L-1 -1.8 Z" fill="'+['#1d6b47','#2a8a5c','#16563a'][j2%3]+'" stroke="rgba(0,0,0,0.35)" stroke-width="0.2" transform="translate('+f1(P1[0])+' '+f1(P1[1])+') rotate('+(ang+(j2%2?62:-58))+') scale(0.95)"/>'; }
    for(j2=0;j2<12;j2++){ for(var bq=0;bq<3;bq++){ P1=pol(43.4+(bq===1?1.3:-0.6),j2*30+15+(bq-1)*2.2); hb+='<circle cx="'+f1(P1[0])+'" cy="'+f1(P1[1])+'" r="0.95" fill="#d42b36" stroke="rgba(0,0,0,0.35)" stroke-width="0.15"/><circle cx="'+f1(P1[0]-0.3)+'" cy="'+f1(P1[1]-0.3)+'" r="0.3" fill="#ffb3b3"/>'; } }
    s+='<circle cx="50" cy="50" r="43.6" fill="none" stroke="#123d2b" stroke-width="5.5"/>'+hl+hb;
    s+='<defs><pattern id="gCane" patternUnits="userSpaceOnUse" width="2.6" height="2.6" patternTransform="rotate(40)"><rect width="2.6" height="2.6" fill="#fbf5ea"/><rect width="1.2" height="2.6" fill="#d42b36"/></pattern>'+
       '<radialGradient id="gXr" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffb0a8"/><stop offset=".5" stop-color="#d42b36"/><stop offset="1" stop-color="#6e0f18"/></radialGradient>'+
       '<radialGradient id="gXg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff2c4"/><stop offset=".5" stop-color="#d9a640"/><stop offset="1" stop-color="#6d4b14"/></radialGradient>'+
       '<radialGradient id="gXs" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfd9e0"/><stop offset="1" stop-color="#6c7a86"/></radialGradient>'+
       '<radialGradient id="gXb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c4f0e0"/><stop offset=".5" stop-color="#2f8f78"/><stop offset="1" stop-color="#0f3d33"/></radialGradient></defs>';
    s+='<g id="xmorn">';
    for(j2=1;j2<12;j2++){ P1=pol(34.5,j2*30); var big=(j2%3===0), br=big?3.3:2.4, gx=['gXr','gXg','gXs','gXb'][j2%4];
      s+='<g class="xb" data-h="'+j2+'"><line x1="'+f1(P1[0])+'" y1="'+f1(P1[1]-br-2.2)+'" x2="'+f1(P1[0])+'" y2="'+f1(P1[1]-br-0.6)+'" stroke="#d9a640" stroke-width="0.25"/>'+
         '<rect x="'+f1(P1[0]-br*0.35)+'" y="'+f1(P1[1]-br-1)+'" width="'+f1(br*0.7)+'" height="1.2" rx="0.3" fill="#d9a640" stroke="rgba(0,0,0,0.4)" stroke-width="0.15"/>'+
         '<circle cx="'+f1(P1[0])+'" cy="'+f1(P1[1])+'" r="'+br+'" fill="url(#'+gx+')" stroke="rgba(0,0,0,0.4)" stroke-width="0.25"/>'+
         '<ellipse cx="'+f1(P1[0]-br*0.35)+'" cy="'+f1(P1[1]-br*0.4)+'" rx="'+f1(br*0.3)+'" ry="'+f1(br*0.18)+'" fill="#fff" fill-opacity="0.55"/></g>'; }
    s+='</g>';
    var st=''; for(j2=0;j2<10;j2++){ var rr=j2%2?2.2:5.2, aa=(j2*36-90)*Math.PI/180; st+=(j2?'L':'M')+f1(50+rr*Math.cos(aa))+' '+f1(15.5+rr*Math.sin(aa)); }
    s+='<path id="xmstar" d="'+st+'Z" fill="url(#gXg)" stroke="#6d4b14" stroke-width="0.3"/>';
    s+=minuteTicks(39.4,40.6,'#fbeed2',0.45,0.3);
    s+='<g class="hlow">'+
       '<g id="hhour" class="hand"><rect x="48.3" y="25" width="3.4" height="30" rx="1.7" fill="url(#gCane)" stroke="rgba(0,0,0,0.5)" stroke-width="0.35"/></g>'+
       '<g id="hmin" class="hand"><rect x="48.8" y="10" width="2.4" height="45" rx="1.2" fill="url(#gCane)" stroke="rgba(0,0,0,0.5)" stroke-width="0.35"/></g></g>'+
       secHand('#e23a3f')+'<circle cx="50" cy="50" r="3.6" fill="url(#gXr)" stroke="rgba(0,0,0,0.5)" stroke-width="0.3"/><circle cx="50" cy="50" r="1.1" fill="#d9a640"/></g>';
      return s;
    },
    snow: SNOW,
    css: CSS,
    chimes: chimes
  });
  NPFace.register('xmas-flip', { dial: plate, snow: SNOW, css: PLATE_CSS + FLIP_CSS, chimes: chimes });
  NPFace.register('xmas-digital', { dial: plate, face: digitalFace, digit: digit, tick: tickDigital, snow: SNOW, css: DIGITAL_CSS, chimes: chimes });
})();
