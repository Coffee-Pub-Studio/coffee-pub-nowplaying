// Three pumpkin clocks in one file: hands, flip cards and digital. They share the lamps, the colours and the chime.
// On the hour a bat flies once round the clock while the lamps light up note by note.
// Original drawing and original tunes (no copyrighted music).
(function () {
  var ID = 'html.face-spooky-season--pumpkin', FLIP = ID + '-flip ', DIGI = ID + '-digital ';
  var GRAD = '<radialGradient id="ssSkin" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#f29a3e"/><stop offset=".6" stop-color="#d9681c"/><stop offset="1" stop-color="#8f3a0c"/></radialGradient>';
  var BAT = '<path d="M0 0C-1 -1.6 -3 -2.6 -6 -2C-5 -1 -5 0 -5 1C-3.6 .2 -2.4 .6 -1.6 1.8L0 .9L1.6 1.8C2.4 .6 3.6 .2 5 1C5 0 5 -1 6 -2C3 -2.6 1 -1.6 0 0Z" fill="#1b0b02"/><path d="M-1 -2L-.4 -1.2H.4L1 -2L1.1 .8Q0 3.4 -1.1 .8Z" fill="#1b0b02"/>';

  function lamp(h, x, y, K) { return '<g data-h="' + h + '" class="sslamp"><circle cx="' + K.f(x) + '" cy="' + K.f(y) + '" r="2.3" fill="#3a1503"/><circle class="ssglow" cx="' + K.f(x) + '" cy="' + K.f(y) + '" r="1.5" fill="#ffd24a"/></g>'; }

  // ---- the round clock ----
  function dial() {   // under the weather, the digital time and the hands
    var ribs = [12, 25, 38].map(function (r) { return '<ellipse cx="50" cy="50" rx="' + r + '" ry="45.6" fill="none" stroke="#7a2f08" stroke-opacity=".28" stroke-width=".9"/>'; }).join('');
    return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%"><defs>' + GRAD + '</defs>' +
      '<circle cx="50" cy="50" r="48" fill="#5b2307"/><circle cx="50" cy="50" r="46" fill="url(#ssSkin)"/>' + ribs + '</svg>';
  }
  function analog(K) {   // hour marks, the bat (hidden until the chime) and the hands
    var s = K.minuteTicks(43, 45, '#3a1503', 0.7, 0.35), i, p;
    for (i = 0; i < 12; i++) { p = K.pol(41, i * 30); s += lamp(i, p[0], p[1], K); }
    return s + '<g id="ssbat"><g transform="translate(50 17) scale(1.1)">' + BAT + '</g></g>' + K.handsSteel();
  }

  // ---- the plate behind the flip cards and the digital figures: the same twelve lamps, clockwise from the top middle ----
  var SPOT = [[94, 8], [137, 8], [180, 8], [180, 54], [180, 100], [137, 100], [94, 100], [51, 100], [8, 100], [8, 54], [8, 8], [51, 8]];
  function plate(K) {
    return '<svg viewBox="0 0 188 108" style="position:absolute;inset:0;width:100%;height:100%"><defs>' + GRAD + '</defs>' +
      '<rect width="188" height="108" rx="14" fill="#5b2307"/><rect x="2" y="2" width="184" height="104" rx="12" fill="url(#ssSkin)"/>' +
      '<rect x="15" y="15" width="158" height="78" rx="8" fill="#1b0b02" fill-opacity=".82"/>' +
      SPOT.map(function (p, i) { return lamp(i, p[0], p[1], K); }).join('') + '</svg>';
  }
  function face() {   // digital: the core fills data-d, data-ap and data-date
    return '<div class="ssdg"><div class="sstime"><b data-d="0"></b><b data-d="1"></b><i>:</i><b data-d="2"></b><b data-d="3"></b><small data-ap></small></div><div class="ssdate" data-date></div></div>';
  }

  var SHARED = '.sslamp .ssglow { opacity: .25; }\n.sslamp.evp .ssglow { animation: sslight 1.2s ease-out 1; }\n' +
    '@keyframes sslight { 0% { opacity: .25; } 20% { opacity: 1; } 100% { opacity: .25; } }\n';
  var ROUND = ID + ' #dial { inset: 2%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
    ID + '.face-analog #aweather, ' + ID + '.face-analog #digital { color: #2a1200; text-shadow: none; }\n' +
    '#ssbat { opacity: 0; transform-origin: 50px 50px; }\n' +
    ID + '.ev-hour #ssbat { animation: ssfly var(--ev-dur) ease-in-out 1; }\n' +
    '@keyframes ssfly { 0% { opacity: 0; transform: rotate(0deg); } 8% { opacity: 1; } 92% { opacity: 1; } 100% { opacity: 0; transform: rotate(360deg); } }\n' +
    'html.light #ssbat { animation: none !important; }\n';
  // Weather on = one line at the bottom of the plate: lift the time and put the line inside the dark window.
  var WX = FLIP + '#aweather, ' + DIGI + '#aweather { bottom: 19%; color: #ffc98a; max-width: 74%; }\n' +
    'html.has-wx.face-spooky-season--pumpkin-flip #timeface, html.has-wx.face-spooky-season--pumpkin-digital #timeface { bottom: 12%; }\n';
  var CARDS = FLIP + '.fl { transform: scale(.82); }\n' + FLIP + '.fc { color: #ffb347; }\n' +
    FLIP + '.fc .u, ' + FLIP + '.fc .fu { background: linear-gradient(#4a2412, #35180a); }\n' + FLIP + '.fc .l, ' + FLIP + '.fc .fb { background: linear-gradient(#2a1207, #1c0b03); }\n' +
    FLIP + '.fcol i { background: #ffb347; }\n';
  var FIGURES = '.ssdg { text-align: center; color: #ffb347; font-family: Georgia, serif; }\n' +
    '.sstime { display: flex; align-items: baseline; justify-content: center; font-size: calc(var(--art) * .23); line-height: 1; font-variant-numeric: lining-nums tabular-nums; }\n' +
    '.sstime i { font-style: normal; } .sstime small { font-size: 20%; margin-left: .5em; }\n.ssdate { font-size: calc(var(--art) * .034); margin-top: calc(var(--art) * .012); opacity: .85; }\n';

  // One motif in three sizes. Cues: 0-11 = that lamp, 'all', 'pos' = the quarter's lamp, 'hour' = the hour's lamp.
  function chimes(C) {
    return {
      hour: function () {
        var s = new C.Seq(), tune = ['E4', 'G4', 'Bb4', 'A4', 'E4', 'G4', 'B4', 'E5'];
        tune.forEach(function (n, i) { s.note(i * 0.6, 'vib', n, 1.6, 0.2, Math.round(i * 1.5) % 12); if (i % 4 === 0) s.note(i * 0.6, 'bass', i ? 'C3' : 'E3', 2.2, 0.16); });
        tune.slice(0, 4).forEach(function (n, i) { s.note(5.4 + i * 0.6, 'marimba', n, 1.2, 0.18, 6 + i); });
        s.note(8.1, 'vib', 'E4', 3, 0.16, 'all'); s.note(8.1, 'vib', 'B4', 3, 0.12);
        return s.done(11);
      },
      half: function () { var s = new C.Seq(); ['E4', 'G4', 'Bb4', 'A4', 'E4'].forEach(function (n, i) { s.note(i * 0.6, 'vib', n, i === 4 ? 2.6 : 1.4, 0.2, i === 4 ? 'all' : i * 3); }); return s.done(5); },
      quarter: function () { var s = new C.Seq(); s.note(0, 'vib', 'Bb4', 1.2, 0.18, 'pos'); s.note(0.5, 'vib', 'A4', 1.8, 0.18, 'pos'); return s.done(2.4); },
      strike: { gap: 1.1, fn: function (s, t) { s.note(t, 'bell', 'E3', 2, 0.22, 'hour'); } }   // "Chime the Hour"
    };
  }

  // The checker looks for each full id written out like this.
  NPFace.register('spooky-season/pumpkin', { dial: dial, analog: analog, css: SHARED + ROUND, chimes: chimes });
  NPFace.register('spooky-season/pumpkin-flip', { dial: plate, css: SHARED + WX + CARDS, chimes: chimes });
  NPFace.register('spooky-season/pumpkin-digital', { dial: plate, face: face, css: SHARED + WX + FIGURES, chimes: chimes });
})();
