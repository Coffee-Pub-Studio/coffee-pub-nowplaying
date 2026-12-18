// Clock face: Halloween: a carved jack-o'-lantern. Ribbed pumpkin dial, triangle-cut hour marks that glow candle-gold
// as the chime plays, a carved grin, black iron hands with a purple second hand, embers drifting up on the hour.
// Original drawing and original tunes. Built-in face; see public/faces/engine.js for the contract.
(function () {
  var K = NPFace.kit, pol = K.pol, f1 = K.f1;
  function dial() {
    var D = '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><defs>' +
      '<radialGradient id="gHwPump" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="#ffa13a"/><stop offset=".65" stop-color="#e2650f"/><stop offset="1" stop-color="#9c3d07"/></radialGradient>' +
      '<radialGradient id="gHwGlow" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#ffe07a"/><stop offset="1" stop-color="#ff8a1e"/></radialGradient></defs>' +
      '<circle cx="50" cy="50" r="47" fill="url(#gHwPump)" stroke="#6e2a05" stroke-width="1"/>';
    // Ribs: soft darker arcs from top to bottom.
    [-34, -20, -7, 7, 20, 34].forEach(function (dx) {
      D += '<path d="M' + f1(50 + dx * 0.5) + ' 3.6 Q' + f1(50 + dx * 1.32) + ' 50 ' + f1(50 + dx * 0.5) + ' 96.4" fill="none" stroke="#a8450a" stroke-opacity="0.45" stroke-width="1.1"/>';
    });
    // Carved grin (glowing inside), low on the dial under the digital time.
    D += '<path d="M31 77 Q50 92 69 77 L65 79.5 L62 76.6 L58 81.8 L54 78.2 L50 83 L46 78.2 L42 81.8 L38 76.6 L35 79.5 Z" fill="url(#gHwGlow)" stroke="#3a1602" stroke-width="0.8" stroke-linejoin="round"/>';
    return D + '</svg>';
  }
  function analog() {
    var s = K.minuteTicks(42.5, 44.5, '#3a1602', 0.7, 0.45), i;
    // Hour marks: carved triangles (point toward the centre), bigger at 12, 3, 6 and 9.
    for (i = 0; i < 12; i++) {
      var big = i % 3 === 0, r0 = big ? 41.5 : 41, h = big ? 6 : 4.4, w = big ? 3.4 : 2.5, a = i * 30;
      var tip = pol(r0 - h, a), l = pol(r0, a - w * 1.1), r = pol(r0, a + w * 1.1);
      s += '<path class="hwm" data-h="' + i + '" d="M' + f1(tip[0]) + ' ' + f1(tip[1]) + 'L' + f1(l[0]) + ' ' + f1(l[1]) + 'L' + f1(r[0]) + ' ' + f1(r[1]) + 'Z" fill="#2a1002" stroke="#3a1602" stroke-width="0.4" stroke-linejoin="round"/>';
    }
    var E = 'stroke="rgba(255,190,110,0.35)" stroke-width="0.35" stroke-linejoin="round"';
    s += '<g class="hlow">' +
      '<g id="hhour" class="hand"><path d="M50 24 L53 31 L51.4 31 L52.2 52 L47.8 52 L48.6 31 L47 31 Z" fill="#160a04" ' + E + '/></g>' +
      '<g id="hmin" class="hand"><path d="M50 8 L52.4 15 L51.1 15 L51.6 53 L48.4 53 L48.9 15 L47.6 15 Z" fill="#160a04" ' + E + '/></g></g>' +
      K.secHand('#8a4dff') + K.capHub();
    return s;
  }
  var CSS =
    '/* Halloween: the pumpkin is the whole dial; carved marks glow candle-gold on each note. */\n' +
    'html.face-halloween #dial { inset: 2.5%; background: none; box-shadow: 0 1.2vmin 3vmin rgba(0,0,0,0.5); -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
    'html.face-halloween #analog .hwm { transform-box: fill-box; transform-origin: 50% 50%; }\n' +
    'html.face-halloween #analog .hwm.evp { animation: hwglow 1.2s ease-out 1; }\n' +
    '@keyframes hwglow { 0% { fill: #2a1002; transform: scale(1); } 20% { fill: #ffd760; transform: scale(1.35); filter: drop-shadow(0 0 1.2px rgba(255,200,80,1)); } 100% { fill: #2a1002; transform: scale(1); } }\n' +
    'html.lite.face-halloween #analog .hwm.evp { animation-name: hwglowlite; }\n' +
    '@keyframes hwglowlite { 0% { fill: #2a1002; } 20% { fill: #ffd760; } 100% { fill: #2a1002; } }\n' +
    'html.face-halloween #aweather, html.face-halloween #digital { color: #2a1002; text-shadow: 0 0 0.6vmin rgba(255,190,90,0.5); }\n' +
    'html.face-halloween.face-analog #digital { top: 54%; }\n';
  function chimes(C) {
    // An original, slightly spooky waltz in D minor on vibraphone over a deep tower bell, one carved mark lit per note.
    var M = [['D5', 1], ['F5', 1], ['A5', 1], ['G#5', 2], ['A5', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['C#5', 2], ['D5', 1],
             ['A4', 1], ['Bb4', 1], ['C#5', 1], ['E5', 2], ['G5', 1], ['F5', 1], ['E5', 1], ['C#5', 1], ['D5', 3]];
    function tune(s, t0, beat, notes) {
      var t = t0, k = 0;
      notes.forEach(function (n) { s.note(t, 'vib', n[0], n[1] * beat * 1.6, 0.2, (k++ * 5) % 12); t += n[1] * beat; });
      return t;
    }
    return {
      hour: function () {
        var s = new C.Seq(), beat = 0.42;
        [0, 3, 6, 9].forEach(function (b, i) { s.note(b * beat * 3, 'tower', i % 2 ? 'A2' : 'D3', 3, 0.22, 'all'); });
        var t = tune(s, 0, beat, M);
        s.note(t, 'tower', 'D3', 4, 0.26, 'all'); s.note(t, 'vib', 'D5', 3, 0.18);
        return s.done(t + 2);
      },
      half: function () { var s = new C.Seq(); var t = tune(s, 0, 0.42, M.slice(0, 10)); s.note(t, 'tower', 'D3', 3, 0.22, 'all'); return s.done(t + 1.5); },
      quarter: function (info) { var s = new C.Seq(); s.note(0, 'vib', 'A5', 1.4, 0.18, 'pos'); s.note(0.42, 'vib', 'D5', 2, 0.18, 'pos'); return s.done(); },
      strike: { gap: 1.2, fn: function (s, t) { s.note(t, 'tower', 'D3', 2.4, 0.24, 'hour'); } }
    };
  }
  NPFace.register('halloween', { analog: analog, dial: dial, css: CSS, chimes: chimes, snow: { hour: 40, half: 14, gold: true, hold: 9 } });
})();
