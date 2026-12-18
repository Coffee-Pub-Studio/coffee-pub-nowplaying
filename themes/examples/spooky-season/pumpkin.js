// Pumpkin: an orange dial with a jack-o'-lantern grin. The dots glow gold as the chime plays.
// Original drawing and original tunes (no copyrighted music).
NPFace.register('spooky-season/pumpkin', {
  // Static layer under the hands (0-100 box). The core puts the weather and the digital time on top of it.
  dial: function (K) {
    return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%">' +
      '<circle cx="50" cy="50" r="47" fill="#e8731c" stroke="#9c4710" stroke-width="1.2"/>' +
      '<path d="M33 80 Q50 91 67 80 Q50 86 33 80Z" fill="#2a1200"/></svg>';
  },
  // Hour marks + hands. Hour marks carry data-h="0".."11" so chime cues can pulse them.
  analog: function (K) {
    var s = K.minuteTicks(42, 45, '#2a1200', 0.8, 0.4);
    for (var i = 0; i < 12; i++) {
      var p = K.pol(40, i * 30);
      s += '<circle class="ssdot" data-h="' + i + '" cx="' + K.f(p[0]) + '" cy="' + K.f(p[1]) + '" r="2.4" fill="#2a1200"/>';
    }
    return s + K.handsSteel();
  },
  // Every rule is scoped to this face: html.face-<pack>--<item>.
  css: 'html.face-spooky-season--pumpkin #dial { inset: 2%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
       'html.face-spooky-season--pumpkin #analog .ssdot { transform-box: fill-box; transform-origin: 50% 50%; }\n' +
       'html.face-spooky-season--pumpkin #analog .ssdot.evp { animation: ssglow 1s ease-out 1; }\n' +
       '@keyframes ssglow { 0% { fill: #2a1200; transform: scale(1); } 25% { fill: #ffd24a; transform: scale(1.5); } 100% { fill: #2a1200; transform: scale(1); } }\n' +
       'html.face-spooky-season--pumpkin #aweather, html.face-spooky-season--pumpkin #digital { color: #2a1200; text-shadow: none; }\n',
  snow: { hour: 30, half: 10 },
  chimes: function (C) {
    return {
      // A spooky rising arpeggio, one dot lit per note, then a low bell.
      hour: function () {
        var s = new C.Seq();
        ['E4', 'G4', 'Bb4', 'D5', 'Db5', 'Bb4', 'G4', 'E4'].forEach(function (nt, i) { s.note(i * 0.35, 'vib', nt, 1.6, 0.2, (i * 3) % 12); });
        s.note(3, 'tower', 'E3', 3, 0.25, 'all');
        return s.done();
      },
      half: function () { var s = new C.Seq(); s.note(0, 'vib', 'D5', 1.6, 0.2, 'all'); s.note(0.4, 'vib', 'Bb4', 2, 0.2, 'all'); return s.done(); },
      quarter: function () { var s = new C.Seq(); s.note(0, 'glock', 'A5', 1.2, 0.15, 'pos'); return s.done(); },
      // "Chime the Hour": one low bell per hour, after the hour tune.
      strike: { gap: 1.1, fn: function (s, t) { s.note(t, 'bell', 'E3', 2, 0.25, 'hour'); } }
    };
  }
});
