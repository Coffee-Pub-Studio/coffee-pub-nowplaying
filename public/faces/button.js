// Clock face: Button Dial: a cream dial with coloured buttons for the hours; a bright marimba tune that pops the buttons.
// From Thomas's Neighborhood Notes theme pack. Built-in face; see public/faces/engine.js for the contract.
(function () {
  var COLORS = ['#cf7955', '#6b9e9b', '#e4ae55', '#759a74'];
  var CSS = 'html.face-button #dial { inset: 2%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
    '/* Each button pops with its note. */\n' +
    '#analog .btnmark { transform-box: fill-box; transform-origin: center; }\n' +
    '#analog .btnmark.evp { animation: btnpop 0.8s ease-out 1; }\n' +
    '@keyframes btnpop { 0% { transform: scale(1); opacity: 1; } 35% { transform: scale(1.8); opacity: 0.55; } 100% { transform: scale(1); opacity: 1; } }\n' +
    'html.face-button #aweather, html.face-button #digital { color: #36453e; text-shadow: none; }\n';
  function chimes(C) {
    var Seq = C.Seq;
    return {
      hour: function () {
        var s = new Seq();
        ['D5', 'F#5', 'A5', 'E5', 'G5', 'B5', 'A5', 'D6'].forEach(function (nt, i) { s.note(i * 0.43, 'marimba', nt, 0.9, 0.18, (i * 2) % 12); });
        s.note(3.67, 'vib', 'D5', 2.0, 0.18, 'all');
        s.note(3.67, 'vib', 'F#5', 2.0, 0.13);
        return s.done(5.9);
      },
      half: function () {
        var s = new Seq();
        s.note(0, 'marimba', 'F#5', 1.0, 0.19, 6);
        s.note(0.36, 'marimba', 'A5', 1.1, 0.19, 9);
        s.note(0.72, 'vib', 'D6', 1.7, 0.2, 'all');
        return s.done(2.5);
      },
      quarter: function () {
        var s = new Seq();
        s.note(0, 'glock', 'A5', 0.7, 0.16, 'pos');
        s.note(0.3, 'glock', 'D6', 1.1, 0.15, 'pos');
        return s.done(1.5);
      },
      strike: { gap: 1.1, fn: function (s, t) { s.note(t, 'bell', 'D4', 1.3, 0.2, 'hour'); } }
    };
  }
  NPFace.register('button', {
    dial: function () {
      return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">' +
        '<circle cx="50" cy="50" r="47.5" fill="#f7eccc" stroke="#404a46" stroke-width="1.9"/>' +
        '<circle cx="50" cy="50" r="44" fill="none" stroke="#d1bfa1" stroke-width="0.8" stroke-dasharray="2 3"/></svg>';
    },
    analog: function (K) {
      var s = K.minuteTicks(42, 44, '#53605a', 0.48, 0.35);
      for (var i = 0; i < 12; i++) {
        var p = K.pol(37, i * 30), big = i % 3 === 0;
        s += '<circle class="btnmark" data-h="' + i + '" cx="' + K.f1(p[0]) + '" cy="' + K.f1(p[1]) + '" r="' + (big ? 3.1 : 2.2) +
          '" fill="' + COLORS[i % 4] + '" stroke="#39433e" stroke-width="' + (big ? 0.45 : 0.4) + '"/>';
      }
      return s + K.handsSteel();
    },
    css: CSS,
    chimes: chimes
  });
})();
