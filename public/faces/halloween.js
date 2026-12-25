// Clock faces: Halloween, Halloween Flip and Halloween Digital.
// Halloween: a carved jack-o'-lantern with eyes, a nose and a grin lit from inside. Ribbed pumpkin dial, triangle-cut hour marks that glow candle-gold
// as the chime plays, black iron hands with a purple second hand, embers drifting up on the hour.
// Flip (spell-book cards under a harvest moon) and Digital (a jack-o'-lantern with the time shining out of its mouth) share its waltz.
// Original drawing and original tunes. Built-in faces; see public/faces/engine.js for the contract.
(function () {
  var K = NPFace.kit, pol = K.pol, f1 = K.f1;
  // A cut right through the skin: its dark edge, the pale flesh of the wall, and the candle light behind it (shifted, so the
  // wall shows). wall and light are gradient ids.
  var cutN = 0;
  function carve(d, wall, light, dx, dy, edge) {
    var id = 'hcK' + (++cutN);   // clip ids are never reused: a figure is drawn again before the old one is gone
    return '<clipPath id="' + id + '"><path clip-rule="evenodd" d="' + d + '"/></clipPath><path d="' + d + '" fill-rule="evenodd" fill="url(#' + wall + ')" stroke="#4a1a04" stroke-width="' + edge + '" stroke-linejoin="round"/>' +
      '<g clip-path="url(#' + id + ')"><path d="' + d + '" fill-rule="evenodd" fill="url(#' + light + ')" transform="translate(' + dx + ' ' + dy + ')"/></g>';
  }
  function dial() {
    var D = '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true"><defs>' +
      '<radialGradient id="gHwPump" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="#ffac4a"/><stop offset=".5" stop-color="#ec751b"/><stop offset="1" stop-color="#8f3808"/></radialGradient>' +
      '<radialGradient id="gHwRib"><stop offset=".6" stop-color="#5a1c03" stop-opacity="0"/><stop offset=".86" stop-color="#5a1c03" stop-opacity=".24"/><stop offset="1" stop-color="#3a1002" stop-opacity=".62"/></radialGradient>' +
      '<radialGradient id="gHwShade" cx=".45" cy=".38" r=".66"><stop offset=".5" stop-color="#2a0a04" stop-opacity="0"/><stop offset="1" stop-color="#2a0a04" stop-opacity=".5"/></radialGradient>' +
      '<radialGradient id="gHwHalo"><stop offset="0" stop-color="#ffd766" stop-opacity=".8"/><stop offset="1" stop-color="#ffab30" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gHwWall" x2="0" y2="1"><stop offset="0" stop-color="#8f3c08"/><stop offset="1" stop-color="#ffc06a"/></linearGradient>' +
      '<linearGradient id="gHwGlow" x2="0" y2="1"><stop offset="0" stop-color="#ffc63a"/><stop offset=".6" stop-color="#ffe98f"/><stop offset="1" stop-color="#fffbe0"/></linearGradient></defs>' +
      '<path d="M44.8 5.4Q47 3.6 46.4 .2Q49.4 -1.8 53.8 -1Q52.2 .8 52.8 2.8T55.4 5.4Q50 7.4 44.8 5.4Z" fill="#5d5a2a" stroke="#24220c" stroke-width=".5"/><path d="M47.8 5Q49.2 2.6 48.6 -.4M51.2 5Q51 2.4 51.4 -.8" fill="none" stroke="#a7a05a" stroke-width=".4"/>' +
      '<circle cx="50" cy="50" r="47" fill="#5a2105" stroke="#3f1503" stroke-width=".8"/>';
    // Ribs: the outer ones first, each turning away into the grooves beside it.
    [[-32, 15, 35], [32, 15, 35], [-20.5, 18, 42.5], [20.5, 18, 42.5], [-10, 16, 45.6], [10, 16, 45.6], [0, 13.5, 47]].forEach(function (l) {
      var cx = 50 + l[0], e = '<ellipse cx="' + cx + '" cy="50" rx="' + l[1] + '" ry="' + l[2] + '" fill="url(#', k, u;
      D += e + 'gHwPump)" stroke="#5d2004" stroke-opacity=".6" stroke-width=".4"/>' + e + 'gHwRib)"/>';
      for (k = 0; k < 6; k++) { u = -0.75 + k * 0.3;
        D += '<path d="M' + f1(cx + u * l[1] * 0.35) + ' ' + f1(50 - l[2] * 0.86) + 'Q' + f1(cx + u * l[1] * 1.5) + ' 50 ' + f1(cx + u * l[1] * 0.35) + ' ' + f1(50 + l[2] * 0.86) + '" fill="none" stroke="' + (k % 2 ? '#ffd08a' : '#7a2c05') + '" stroke-opacity=".13" stroke-width=".35"/>'; }
      D += '<path d="M' + f1(cx - l[1] * 0.45) + ' ' + f1(50 - l[2] * 0.8) + 'Q' + f1(cx - l[1] * 0.1) + ' ' + f1(50 - l[2] * 0.95) + ' ' + f1(cx + l[1] * 0.3) + ' ' + f1(50 - l[2] * 0.88) + '" fill="none" stroke="#ffe9bd" stroke-opacity=".4" stroke-width=".7" stroke-linecap="round"/>';
    });
    D += '<circle cx="50" cy="50" r="47" fill="url(#gHwShade)"/><g class="hwlit"><circle cx="28" cy="38" r="15" fill="url(#gHwHalo)"/><circle cx="72" cy="38" r="15" fill="url(#gHwHalo)"/><ellipse cx="50" cy="72" rx="33" ry="15" fill="url(#gHwHalo)"/></g>';
    // The face. It keeps clear of the hour marks, the weather (between the eyes) and the digital time (above the grin).
    return D + [
      'M18.6 44.4L24.4 27.6L36.8 42.6Q27.6 46.2 18.6 44.4Z', 'M81.4 44.4L75.6 27.6L63.2 42.6Q72.4 46.2 81.4 44.4Z', 'M50 41.6L55.4 52.4L50 50.8L44.6 52.4Z',
      'M22.6 61.4Q29.6 67 37.4 68.6L39.2 73L44 69.8Q50 70.6 56 69.8L60.8 73L62.6 68.6Q70.4 67 77.4 61.4Q75 71 66.4 76L62 72.8L58.4 79.8Q50 81.8 41.6 79.8L38 72.8L33.6 76Q25 71 22.6 61.4Z'
    ].map(function (d) { return carve(d, 'gHwWall', 'gHwGlow', 0.8, 0.9, 0.9); }).join('') + '</svg>';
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
    'html.face-halloween #aweather, html.face-halloween #digital { color: #fff0cf; text-shadow: 0 0 .25vmin #2a0d02, 0 0 .5vmin #2a0d02, 0 .1vmin 1vmin rgba(42,13,2,.9); }\n' +
    'html.face-halloween.face-analog #digital { top: 56%; font-size: 1.95vmin; } html.face-halloween.face-analog #aweather { top: 21%; max-width: 27%; font-size: 1.5vmin; }\n' +
    'html.face-halloween .hwlit { opacity: .55; } html.clock-ev.face-halloween .hwlit { animation: hwblaze var(--ev-dur) ease-in-out 1; } html.light.face-halloween .hwlit { animation: none; }\n' +
    '@keyframes hwblaze { 0%, 100% { opacity: .55; } 6%, 28%, 52%, 80% { opacity: 1; } 16%, 40%, 66% { opacity: .7; } }\n';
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
  // ---- Halloween Flip and Halloween Digital -----------------------------------------------------------------------
  // Both sit in the album art frame's dark weathered boards, with its cobwebs and its jack-o'-lantern glow. Twelve small
  // jack-o'-lanterns run round the edge for the hours (0 top middle, 3 right, 6 bottom, 9 left): the waltz lights them just
  // like the carved marks on the round dial, and the one for the hour it is now stays lit. On the hour bats cross the plate.
  // Lettering: New Rocker (Pablo Impallari, Brenda Gallo and Rodrigo Fuenzalida, SIL Open Font License 1.1,
  // https://openfontlicense.org), basic letters and figures only, embedded so it works offline.
  var FONT = 'data:font/woff2;base64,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';
  var GOTH = '"NP Hallow", "Palatino Linotype", Georgia, serif';
  var PW = 188, PH = 108, WX = 15, WY = 15, WW = 158, WH = 78;   // the plate and the window in it
  var SPOT = [[94, 8.4], [126, 7.8], [157, 7.8], [180.2, 54], [157, 101], [126, 101], [94, 100.6], [62, 101], [31, 101], [7.8, 54], [31, 7.8], [62, 7.8]];
  function rng(a) { return function () { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; }
  function uri(s) { return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }
  function art(n) { return 'calc(var(--art) * ' + n + ')'; }
  // Four carvings for the small lanterns, in a box about 10 wide: eyes, nose, grin.
  var CARVE = [
    'M-3.4 -.5L-1.9 -2.9L-.7 -.4ZM3.4 -.5L1.9 -2.9L.7 -.4ZM0 -.4L.65 .7H-.65ZM-3.7 1L-2.5 1.7L-1.7 1.2L-.8 2.1L0 1.4L.8 2.1L1.7 1.2L2.5 1.7L3.7 1Q2.4 3.7 0 3.7T-3.7 1Z',
    'M-3.7 -2.3L-.8 -.9Q-1 .2 -2.2 .1T-3.7 -2.3ZM3.7 -2.3L.8 -.9Q1 .2 2.2 .1T3.7 -2.3ZM0 -.1L.5 .8H-.5ZM-3.5 1.3H-1.7L-1.2 2.2L-.7 1.5H.7L1.2 2.2L1.7 1.3H3.5Q2.7 3.6 .7 3.6L0 2.8L-.7 3.6Q-2.7 3.6 -3.5 1.3Z',
    'M-3.1 -.2Q-3.1 -2.8 -1.9 -2.8T-.8 -.2ZM3.1 -.2Q3.1 -2.8 1.9 -2.8T.8 -.2ZM0 -.3L.6 .7H-.6ZM-2.2 2.5Q-2.2 1.2 0 1.2T2.2 2.5Q1.8 3.8 0 3.8T-2.2 2.5Z',
    'M-3.5 -1.5L-2.2 -2.8L-1 -1.5L-2.2 -.2ZM3.5 -1.5L2.2 -2.8L1 -1.5L2.2 -.2ZM0 -.5L.6 .6H-.6ZM-3.8 1.5Q0 3 3.8 .7L3.1 2.3L2.2 2.1L1.7 3.2L.6 2.8L-.1 3.7L-1 2.7L-2.1 2.9L-2.5 2.1Z'];
  function lantern(h) {
    var p = SPOT[h], big = h % 3 === 0;
    return '<g transform="translate(' + p[0] + ' ' + p[1] + ')scale(' + (big ? 1.2 : 0.98) + ')"><g class="hwj" data-h="' + h + '"><circle class="hwo" r="9.5" fill="url(#hpH)"/><use href="#hpJ"/>' +
      '<path d="' + CARVE[[0, 1, 3, 2][h % 4]] + '" transform="translate(.18 .22)" fill="#f59a3c"/><path class="hwc" d="' + CARVE[[0, 1, 3, 2][h % 4]] + '"/></g></g>';
  }
  function web(x, y, turn, size) {   // the frame's corner web, with every other thread a little slack
    var s = '', A = [0, 14, 31, 45, 60, 76, 90], i;
    function P(a, r) { a *= Math.PI / 180; return f1(Math.cos(a) * r) + ' ' + f1(Math.sin(a) * r); }
    A.forEach(function (a, k) { s += 'M0 0L' + P(a, size * (k % 2 ? 0.94 : 1.04)); });
    [0.2, 0.36, 0.53, 0.71, 0.9].forEach(function (k, n) { for (i = 0; i < 6; i++) s += 'M' + P(A[i], size * k) + 'Q' + P((A[i] + A[i + 1]) / 2, size * k * (0.86 - (i + n) % 3 * 0.03)) + ' ' + P(A[i + 1], size * k); });
    return '<path transform="translate(' + x + ' ' + y + ')rotate(' + turn + ')" d="' + s + '" fill="none" stroke="#ebe6f5" stroke-opacity=".62" stroke-width=".28" stroke-linecap="round"/>';
  }
  // A bare tree: each branch forks into thinner, crooked ones.
  function tree(R, x, y, len, a, w, d) {
    if (!d) return '';
    var bx = x + Math.cos(a) * len, by = y + Math.sin(a) * len, k = (R() - 0.5) * len * 0.5;
    var s = '<path d="M' + f1(x) + ' ' + f1(y) + 'Q' + f1((x + bx) / 2 - Math.sin(a) * k) + ' ' + f1((y + by) / 2 + Math.cos(a) * k) + ' ' + f1(bx) + ' ' + f1(by) + '" stroke-width="' + f1(w) + '"/>';
    for (var i = 0, n = d > 3 ? 2 : 3; i < n; i++) s += tree(R, bx, by, len * (0.62 + R() * 0.2), a + (i - (n - 1) / 2) * 0.62 + (R() - 0.5) * 0.5, w * 0.62, d - 1);
    return s;
  }
  var BAT = 'M0 -1.6L.9 -3.2L1.4 -1.5Q5 -4.6 10 -4.2Q8.6 -2.6 8.7 -.3Q6.8 -1.1 5.7 1Q4.3 -.2 2.9 1.4Q1.4 1.4 0 4.2Q-1.4 1.4 -2.9 1.4Q-4.3 -.2 -5.7 1Q-6.8 -1.1 -8.7 -.3Q-8.6 -2.6 -10 -4.2Q-5 -4.6 -1.4 -1.5L-.9 -3.2Z';
  function bats() {   // [start height %, size, delay s, seconds to cross, right to left]
    return '<div class="hwbats">' + [[34, 1, 0, 3.6], [24, .72, .5, 3.9], [46, .6, .9, 3.7], [30, .85, 5.2, 4, 1], [42, .62, 5.8, 3.8, 1], [22, .5, 6.1, 4.2, 1], [36, .9, 10.4, 3.6]].map(function (b) {
      return '<i class="' + (b[4] ? 'rl' : '') + '" style="top:' + b[0] + '%;animation-delay:' + b[2] + 's;animation-duration:' + b[3] + 's"><svg viewBox="-11 -5 22 10" style="width:' + (b[1] * 11) + '%"><path d="' + BAT + '" fill="#07030c" stroke="#ff9a3a" stroke-opacity=".5" stroke-width=".3"/></svg></i>'; }).join('') + '</div>';
  }
  // The plate: scene = what is in the window.
  function plate(scene) {
    var R = rng(311), s = '', i, x, y, k;
    // Weathered boards: long wavering grain, a joint across the top and bottom boards, knots and nails.
    for (i = 0; i < 46; i++) { y = R() * PH; x = R() * 120 - 10; k = 30 + R() * 90;
      s += '<path d="M' + f1(x) + ' ' + f1(y) + 'q' + f1(k / 4) + ' ' + f1(R() * 1.6 - .8) + ' ' + f1(k / 2) + ' 0t' + f1(k / 2) + ' ' + f1(R() - .5) + '" stroke="' + (R() < .55 ? '#000' : '#a88fc0') + '" stroke-opacity="' + f1(.1 + R() * .22) + '" stroke-width="' + f1(.15 + R() * .4) + '"/>'; }
    var boards = '<g fill="none">' + s + '</g>' +
      [[14, 14, 0, 0], [174, 14, 188, 0], [174, 94, 188, 108], [14, 94, 0, 108]].map(function (c) { return '<path d="M' + c[0] + ' ' + c[1] + 'L' + c[2] + ' ' + c[3] + '" stroke="#000" stroke-opacity=".6" stroke-width=".5"/><path d="M' + (c[0] + .5) + ' ' + c[1] + 'L' + (c[2] + .5) + ' ' + c[3] + '" stroke="#b79fce" stroke-opacity=".22" stroke-width=".25"/>'; }).join('');
    return '<svg class="hwpl" aria-hidden="true" viewBox="0 0 ' + PW + ' ' + PH + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><defs>' +
      '<radialGradient id="hpW" cx=".3" cy=".1" r="1.1"><stop offset="0" stop-color="#46335a"/><stop offset=".55" stop-color="#251833"/><stop offset="1" stop-color="#120a1a"/></radialGradient>' +
      '<radialGradient id="hpH"><stop offset="0" stop-color="#ffb648" stop-opacity=".95"/><stop offset=".45" stop-color="#ff8a1e" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a10" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="hpL" cx=".42" cy=".28" r=".8"><stop offset="0" stop-color="#ffac4a"/><stop offset=".45" stop-color="#e8701a"/><stop offset="1" stop-color="#7c2d06"/></radialGradient>' +
      '<linearGradient id="hpS" x2="0" y2="1"><stop offset="0" stop-color="#0a0514"/><stop offset=".55" stop-color="#28123f"/><stop offset="1" stop-color="#6a2c3c"/></linearGradient>' +
      '<radialGradient id="hpM" cx=".4" cy=".36" r=".72"><stop offset="0" stop-color="#fff4d2"/><stop offset=".6" stop-color="#f3d596"/><stop offset="1" stop-color="#c9964e"/></radialGradient>' +
      '<radialGradient id="hpG"><stop offset=".3" stop-color="#ffd58a" stop-opacity=".5"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="hpV" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#06020c" stop-opacity="0"/><stop offset="1" stop-color="#06020c" stop-opacity=".8"/></radialGradient>' +
      // a pumpkin lobe turning away into its grooves, and the whole pumpkin into shadow
      '<radialGradient id="hpR"><stop offset=".6" stop-color="#5a1c03" stop-opacity="0"/><stop offset=".85" stop-color="#5a1c03" stop-opacity=".3"/><stop offset="1" stop-color="#3a1002" stop-opacity=".78"/></radialGradient>' +
      '<radialGradient id="hpQ" cx=".44" cy=".34" r=".72"><stop offset=".4" stop-color="#2a0a04" stop-opacity="0"/><stop offset="1" stop-color="#2a0a04" stop-opacity=".6"/></radialGradient>' +
      '<linearGradient id="hpF" x2="0" y2="1"><stop offset="0" stop-color="#b9a4d6" stop-opacity="0"/><stop offset="1" stop-color="#b9a4d6" stop-opacity=".3"/></linearGradient>' +
      '<clipPath id="hpK"><rect x="' + WX + '" y="' + WY + '" width="' + WW + '" height="' + WH + '" rx="2.4"/></clipPath>' +
      '<clipPath id="hpB"><rect width="188" height="108" rx="4.5"/></clipPath>' +
      // one small pumpkin: five lobes and a dry stem, shaded from the top left
      '<g id="hpJ"><ellipse cy="4.7" rx="5.2" ry="1" fill="#000" fill-opacity=".5"/><g fill="url(#hpL)" stroke="#5d2004" stroke-width=".28"><ellipse cx="-3.5" cy=".5" rx="2.3" ry="3.8"/><ellipse cx="3.5" cy=".5" rx="2.3" ry="3.8"/><ellipse cx="-1.9" cy=".4" rx="2.5" ry="4.3"/><ellipse cx="1.9" cy=".4" rx="2.5" ry="4.3"/><ellipse cy=".4" rx="2.2" ry="4.5"/></g>' +
      '<path d="M-.9 -3.7Q-.4 -4.6 -.7 -5.8Q.3 -6.7 1.5 -6.4Q.7 -5.7 .8 -5T1.2 -3.7Q.1 -3.2 -.9 -3.7Z" fill="#6d6a34" stroke="#2c2a10" stroke-width=".25"/><path d="M-.1 -3.8Q.2 -5 .2 -5.9" fill="none" stroke="#b4ad62" stroke-width=".22"/>' +
      '<path d="M-3.9 -1.9Q-3.2 -3 -2.3 -3.2M-.9 -3.2Q-.3 -3.5 .4 -3.4" fill="none" stroke="#ffe0a8" stroke-opacity=".7" stroke-width=".35" stroke-linecap="round"/></g></defs>' +
      '<rect width="188" height="108" rx="4.5" fill="url(#hpW)"/><g clip-path="url(#hpB)">' + boards + '</g><rect x=".35" y=".35" width="187.3" height="107.3" rx="4.2" fill="none" stroke="#7d6296" stroke-opacity=".75" stroke-width=".6"/><rect x="1.3" y="1.3" width="185.4" height="105.4" rx="3.5" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".7"/>' +
      '<g fill="none" stroke="#ff8018"><rect x="14" y="14" width="160" height="80" rx="3.2" stroke-opacity=".12" stroke-width="7"/><rect x="14" y="14" width="160" height="80" rx="3.2" stroke-opacity=".2" stroke-width="4"/><rect class="hwrim" x="14.4" y="14.4" width="159.2" height="79.2" rx="3" stroke="#ff9a3a" stroke-opacity=".7" stroke-width="1.1"/></g>' +
      '<g clip-path="url(#hpK)">' + scene(R) + '</g><rect x="' + WX + '" y="' + WY + '" width="' + WW + '" height="' + WH + '" rx="2.4" fill="none" stroke="#0a0610" stroke-width="1.2"/>' +
      web(1, 1, 0, 34) + web(187, 107, 180, 27) + SPOT.map(function (p, h) { return lantern(h); }).join('') + '</svg>' + bats();
  }
  // Flip: a harvest moon behind bare trees, mist along the ground and the frame's spider on its thread.
  function night(R) {
    var s = '<rect x="15" y="15" width="158" height="78" fill="url(#hpS)"/>', i;
    for (i = 0; i < 40; i++) s += '<circle cx="' + f1(16 + R() * 156) + '" cy="' + f1(16 + R() * 44) + '" r="' + f1(.12 + R() * .28) + '" fill="#fff" fill-opacity="' + f1(.25 + R() * .6) + '"/>';
    s += '<circle cx="112" cy="48" r="50" fill="url(#hpG)"/><circle cx="112" cy="48" r="27" fill="url(#hpM)"/>' +
      [[-9, -8, 6], [8, 3, 8], [-6, 11, 4.4], [13, -13, 3.4], [-17, 4, 3], [2, -17, 2.6]].map(function (c) { return '<circle cx="' + (112 + c[0]) + '" cy="' + (48 + c[1]) + '" r="' + c[2] + '" fill="#b98a4a" fill-opacity=".22"/>'; }).join('') +
      '<path d="M15 80Q40 70 72 78T128 76T173 72V93H15Z" fill="#1a0c26"/><rect x="15" y="58" width="158" height="26" fill="url(#hpF)"/>' +
      '<g fill="none" stroke="#0a0510" stroke-linecap="round">' + tree(rng(77), 22, 90, 19, -1.35, 3.4, 6) + tree(rng(15), 168, 90, 18, -1.75, 3, 6) + '</g>' +
      '<path d="M15 87Q50 79 94 86T173 83V93H15Z" fill="#0a0510"/><rect x="15" y="15" width="158" height="78" fill="url(#hpV)"/>';
    return s;
  }
  function spider() {
    var leg = '', L = ['M.9 -.6L3.2 -2.5L4.4 -.9', 'M1.1 .1L3.7 -.4L4.8 1.5', 'M1 .8L3.3 2L4 3.9', 'M.7 1.4L2.3 3.4L2.5 5'];
    L.forEach(function (d) { leg += '<path d="' + d + '"/><path d="' + d + '" transform="scale(-1 1)"/>'; });
    return '<div class="hwsp"><svg aria-hidden="true" viewBox="-5.5 -40 11 46"><path d="M0 -40V-2" stroke="#ebe6f5" stroke-opacity=".75" stroke-width=".25"/><g fill="none" stroke="#a58cc0" stroke-width=".42" stroke-linecap="round" stroke-linejoin="round">' + leg + '</g>' +
      '<ellipse cy=".5" rx="1.7" ry="2.2" fill="#1c1028" stroke="#a58cc0" stroke-width=".22"/><path d="M-.5 .1L.5 .1L-.5 1.3H.5Z" fill="#ff7a1a"/><circle cy="-2" r="1.1" fill="#1c1028" stroke="#a58cc0" stroke-width=".22"/><circle cx="-.4" cy="-2.2" r=".26" fill="#ff8a1e"/><circle cx=".4" cy="-2.2" r=".26" fill="#ff8a1e"/></svg></div>';
  }
  function flipDial() { return plate(night) + spider(); }

  // Digital: the round dial's jack-o'-lantern grown wide, with the time shining out of its mouth.
  function pumpkin(R) {
    var s = '<rect x="15" y="15" width="158" height="78" fill="url(#hpS)"/><rect x="15" y="50" width="158" height="43" fill="url(#hpF)"/><g fill="none" stroke="#0a0510" stroke-linecap="round">' + tree(rng(52), 20, 92, 17, -1.45, 3, 6) + tree(rng(29), 169, 92, 17, -1.7, 3, 6) + '</g>' +
      '<path d="M15 84Q50 78 94 82T173 80V93H15Z" fill="#0a0510"/><ellipse cx="94" cy="83" rx="72" ry="4" fill="#ff8a1e" fill-opacity=".22"/><ellipse cx="94" cy="83.5" rx="66" ry="2.6" fill="#000" fill-opacity=".7"/>', i;
    s += '<path d="M88 21Q91.4 19.6 93.4 17.4Q96.4 15.4 103.4 15.9L104.6 18.3Q100.4 18.6 99.8 21Q94 23.4 88 21Z" fill="#5d5a2a" stroke="#24220c" stroke-width=".5"/><path d="M91.4 20.8Q95.4 17 103.6 16.6M95.6 21Q97.4 18.2 103.8 17.6" fill="none" stroke="#a7a05a" stroke-width=".4"/>';
    [[-55, 17, 25.5], [55, 17, 25.5], [-42, 21, 29.5], [42, 21, 29.5], [-25, 22, 32], [25, 22, 32], [0, 21, 33]].forEach(function (l) {
      var cx = 94 + l[0], cy = 51, k, u, r2;
      s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + l[1] + '" ry="' + l[2] + '" fill="url(#hpL)" stroke="#5d2004" stroke-opacity=".8" stroke-width=".5"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + l[1] + '" ry="' + l[2] + '" fill="url(#hpR)"/>';
      // skin: fine lines that follow the lobe, and a few pores
      for (k = 0; k < 9; k++) { u = -0.86 + k * 0.215 + (R() - .5) * .1; r2 = Math.sqrt(1 - u * u * 0.8) * l[2] * (0.86 + R() * .1);
        s += '<path d="M' + f1(cx + u * l[1] * .35) + ' ' + f1(cy - r2) + 'Q' + f1(cx + u * l[1] * 1.5) + ' ' + cy + ' ' + f1(cx + u * l[1] * .35) + ' ' + f1(cy + r2) + '" fill="none" stroke="' + (k % 2 ? '#ffd08a' : '#7a2c05') + '" stroke-opacity="' + f1(.08 + R() * .13) + '" stroke-width="' + f1(.2 + R() * .3) + '"/>'; }
      for (k = 0; k < 7; k++) s += '<circle cx="' + f1(cx + (R() - .5) * l[1] * 1.3) + '" cy="' + f1(cy + (R() - .5) * l[2] * 1.4) + '" r="' + f1(.15 + R() * .22) + '" fill="#7a2c05" fill-opacity=".35"/>';
      s += '<path d="M' + f1(cx - l[1] * .5) + ' ' + f1(cy - l[2] * .72) + 'Q' + f1(cx - l[1] * .2) + ' ' + f1(cy - l[2] * .93) + ' ' + f1(cx + l[1] * .2) + ' ' + f1(cy - l[2] * .9) + '" fill="none" stroke="#ffe9bd" stroke-opacity=".5" stroke-width=".9" stroke-linecap="round"/>';
    });
    return s + '<ellipse cx="94" cy="51" rx="74" ry="34" fill="url(#hpQ)"/>';
  }
  function digitalDial() { return plate(pumpkin); }
  // Numerals cut with a knife: straight edges, sharp corners. A 20 x 32 box; the holes in 0, 4, 6, 8 and 9 stay as islands.
  var SIX = 'M12.4 0L17.6 2.4L10 11.6L15 12L19.6 17L19.4 25.4L14.8 31.4L7 32L1 27.6L0 19.6L3 11ZM9.8 17L6.9 19.2L6.6 23L9 26L12.4 24.6L13.2 20.4Z';
  var CUT = ['M6 0L14.5 .6L20 7L19.4 25.5L14 32L5.6 31.4L0 25L.6 6.4ZM10 8L6.8 11.6L6.4 20.4L9.8 24.6L13.2 21L13.6 12Z', 'M3 7.6L10.4 0L14 .4L13.6 25L18 25.6L17.6 32L2.6 31.4L3 25.4L7 25L7.2 11.2L3.6 13.4Z',
    'M.6 9.4L3.4 2.6L10 0L17 2L19.6 9L17.6 15.4L9.4 24.6L19 24L19.6 32L.4 31.4L.8 25L11.8 12.6L12.6 9L10.4 6.8L7.6 8L6.8 11.4Z', 'M1.4 .6L18.6 0L18.8 6L12.6 12.4L18 15.4L19.6 21.6L17 29L10 32L3 30L.2 23.2L6.4 21.4L8 25L11 25.4L13 21.6L11 18L5.4 17.6L5.2 13L10.4 6.8L1.8 7Z',
    'M10.6 0L16.2 .6L15.8 17.6L19.8 17.4L19.6 23.6L15.8 23.8L16 32L9.6 31.6L9.8 24L.2 24.4L0 18.4ZM9.8 10L5.6 18L10 17.8Z', 'M2 0L18.4 .6L18 7L8.2 6.6L7.8 11.4L13.4 11L19 15L19.8 22L17 29L10 32L3 30.2L.2 24L6.2 21.8L8.4 25.4L11.4 25L13 21L11.2 17.2L7.6 17.4L1.4 19Z',
    SIX, 'M.4 .4L19.6 0L19.2 6.4L11.4 32L4.6 31.2L11.6 7.4L1 7.6Z', 'M10 0L16.6 2L18.6 7.6L15.6 14.6L19.8 20.6L18.4 28.6L12.4 32L6 31.6L1 27.6L.2 20.4L4.4 14.6L1.2 7.8L3.8 2ZM10 5L7.2 8.4L10 11.8L12.6 8.2ZM10 17.6L6.6 22.8L10.4 26.6L13.4 22.6Z', SIX];
  // The figures are candle flame in the dark of the mouth.
  function digit(n) {
    return '<path class="hwn" d="' + CUT[n] + '" fill-rule="evenodd" fill="url(#' + (n === 9 ? 'hcU' : 'hcG') + ')"' + (n === 9 ? ' transform="rotate(180 10 16)"' : '') + '/>';
  }
  // The mouth: a wide grin with teeth in both lips. LIP is the lower lip alone: candle light creeps along it through each minute.
  var LIP = 'M26.6 34.6C26 55 38 69.6 60 72.8Q75 74.6 89.4 74.8L94 70.4L98.6 74.8Q113 74.6 128 72.8C150 69.6 162 55 161.4 34.6';
  var MOUTH = LIP + 'Q147 40.4 125 40.8L121.6 43.8L118 41Q106 41.4 97.6 41.4L94 44.2L90.4 41.4Q82 41.4 70 41L66.4 43.8L63 40.8Q41 40.4 26.6 34.6Z';
  function digitalFace() {
    function dot(y) { return '<path class="hwn" transform="translate(90.9 ' + y + ')" d="M3.1 0L6.2 5.8L0 5.5Z" fill="url(#hcG)"/>'; }
    // The same units as the plate, so the face lines up with it.
    return '<svg class="hwd" aria-hidden="true" viewBox="-6 -6 200 120"><defs>' +
      '<linearGradient id="hcW" x2="0" y2="1"><stop offset="0" stop-color="#8f3c08"/><stop offset="1" stop-color="#ffc06a"/></linearGradient>' +
      '<linearGradient id="hcG" x2="0" y2="1"><stop offset="0" stop-color="#ffc63a"/><stop offset=".6" stop-color="#ffe98f"/><stop offset="1" stop-color="#fffbe0"/></linearGradient>' +
      '<linearGradient id="hcU" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".4" stop-color="#ffe98f"/><stop offset="1" stop-color="#ffc63a"/></linearGradient>' +
      '<radialGradient id="hcM" cx=".5" cy=".9" r=".75"><stop offset="0" stop-color="#7a2a06"/><stop offset=".55" stop-color="#3a1204"/><stop offset="1" stop-color="#180601"/></radialGradient>' +
      '<radialGradient id="hcA"><stop offset="0" stop-color="#ffd766" stop-opacity=".9"/><stop offset="1" stop-color="#ffab30" stop-opacity="0"/></radialGradient></defs>' +
      '<g class="hwa"><ellipse cx="57" cy="29" rx="20" ry="13" fill="url(#hcA)"/><ellipse cx="131" cy="29" rx="20" ry="13" fill="url(#hcA)"/></g>' +
      ['M43.6 32.6L50 20.6L70 33.4Q56 36.6 43.6 32.6Z', 'M144.4 32.6L138 20.6L118 33.4Q132 36.6 144.4 32.6Z', 'M94 27L99.6 36L94 34.6L88.4 36Z'].map(function (d) { return carve(d, 'hcW', 'hcG', 0.9, 1, 1.1); }).join('') +
      carve(MOUTH, 'hcW', 'hcM', 1, 1.2, 1.3) +
      '<path class="hwf" pathLength="100" d="' + LIP + '" fill="none" stroke="#ffd45a" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<g class="hwt">' + [47.2, 67.8, 101.2, 121.8].map(function (x, i) { return '<g transform="translate(' + x + ' 45.4)scale(.83 .7)"><g data-d="' + i + '"></g></g>'; }).join('') + dot(48.6) + dot(59.2) + '</g>' +
      '<text class="hwap" data-ap="1" x="146.4" y="54"></text>' +
      '<text class="hwdt" data-date="1" x="94" y="81.4"></text></svg>';
  }
  function tickTime(d) {
    var on = document.querySelector('.hwpl .hwj.now'), h = d.getHours() % 12;
    if (!on || +on.getAttribute('data-h') !== h) { if (on) on.classList.remove('now'); on = document.querySelector('.hwpl .hwj[data-h="' + h + '"]'); if (on) on.classList.add('now'); }
    var f = document.querySelector('#timeface .hwf'); if (!f) return;
    var s = d.getSeconds(); f.classList.toggle('back', !s); f.style.strokeDashoffset = (100 - 100 * s / 59).toFixed(2);
  }

  var F = 'html.face-halloween-flip ', G = 'html.face-halloween-digital ', B = [F, G];
  function both(sel, body) { return B.map(function (x) { return x + sel; }).join(', ') + ' { ' + body + ' }\n'; }
  var PLATE_CSS =
    '@font-face { font-family: "NP Hallow"; src: url(' + FONT + ') format("woff2"); font-display: block; }\n' +
    '.hwpl .hwj { transform-origin: 0 0; } .hwpl .hwc { fill: #6b2606; } .hwpl .hwo { opacity: 0; }\n' +
    '.hwpl .hwj.now .hwc { fill: #ffdf7a; } .hwpl .hwj.now .hwo { opacity: .7; }\n' +
    // Chimes: a lantern lights on each note; on the hour the window rim and the candle flare and bats cross the plate.
    'html.clock-ev .hwpl .hwj.evp { animation: hwjp 1.2s ease-out 1; } html.clock-ev .hwpl .hwj.evp .hwc { animation: hwjc 1.2s ease-out 1; } html.clock-ev .hwpl .hwj.evp .hwo { animation: hwjo 1.2s ease-out 1; }\n' +
    '@keyframes hwjp { 18% { transform: scale(1.32) rotate(-5deg); } 40% { transform: scale(1.16) rotate(4deg); } }\n' +
    '@keyframes hwjc { 0%, 100% { fill: #6b2606; } 7%, 78% { fill: #ff9a1e; } 15%, 45% { fill: #fff0a6; } } @keyframes hwjo { 15%, 45% { opacity: 1; } }\n' +
    'html.clock-ev .hwpl .hwrim { animation: hwrim var(--ev-dur) ease-in-out 1; } @keyframes hwrim { 8%, 20%, 36%, 60%, 86% { stroke-opacity: 1; } 14%, 28%, 48%, 72% { stroke-opacity: .6; } }\n' +
    '.hwbats { position: absolute; inset: 0; overflow: hidden; border-radius: ' + art(.0225) + '; display: none; pointer-events: none; } html.clock-ev.ev-hour .hwbats, html.clock-ev.ev-half .hwbats { display: block; }\n' +
    '.hwbats i { position: absolute; left: 0; width: 100%; transform: translateX(-20%); animation: hwfly 3.6s linear backwards; } .hwbats i.rl { animation-name: hwflyb; transform: translateX(105%); }\n' +
    '.hwbats svg { display: block; overflow: visible; animation: hwflap .24s ease-in-out infinite alternate; }\n' +
    '@keyframes hwfly { from { transform: translate(-12%, 0); } 25% { transform: translate(18%, -60%); } 50% { transform: translate(48%, 40%); } 75% { transform: translate(77%, -50%); } to { transform: translate(106%, -20%); } }\n' +
    '@keyframes hwflyb { from { transform: translate(104%, 0); } 25% { transform: translate(76%, 50%); } 50% { transform: translate(46%, -50%); } 75% { transform: translate(17%, 30%); } to { transform: translate(-13%, -40%); } }\n' +
    '@keyframes hwflap { from { transform: scaleY(1); } to { transform: scale(.82, -.35); } }\n' +
    'html.light .hwbats { display: none !important; }\n' +
    both('#aweather', 'color: #ffe3b8; font-family: ' + GOTH + '; font-size: ' + art(.031) + '; bottom: 17.6%; max-width: 72%; text-shadow: 0 0 ' + art(.008) + ' #0a0510, 0 0 ' + art(.004) + ' #0a0510;');
  // Flip: the cards are leaves from an old spell book: stained parchment, black letters, a plum card for AM and PM.
  function leaf(seed) {
    return uri('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><filter id="a"><feTurbulence type="fractalNoise" baseFrequency=".018 .03" numOctaves="4" seed="' + seed + '"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .2  0 0 0 0 .05  0 0 0 2.6 -1.05"/></filter><filter id="b"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .15  0 0 0 0 .05  0 0 0 -4 1.9"/></filter><rect width="200" height="200" filter="url(#a)" opacity=".55"/><rect width="200" height="200" filter="url(#b)" opacity=".3"/></svg>');
  }
  var FLIP_CSS =
    F + '.fl { transform: scale(.84); } html.face-halloween-flip.has-wx #timeface { bottom: 9%; }\n' +
    F + '.fc { font-family: ' + GOTH + '; font-weight: 400; font-size: ' + art(.224) + '; color: #1c0d10; filter: drop-shadow(0 ' + art(.008) + ' ' + art(.011) + ' rgba(0,0,0,.75)); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(rgba(74,30,8,.55), transparent 16%), linear-gradient(90deg, rgba(74,30,8,.5), transparent 12%, transparent 88%, rgba(74,30,8,.5)), ' + leaf(3) + ' 0 0 / ' + art(.24) + ', linear-gradient(#efcf8f, #e6bd76); }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(transparent 80%, rgba(74,30,8,.6)), linear-gradient(90deg, rgba(74,30,8,.5), transparent 12%, transparent 88%, rgba(74,30,8,.5)), ' + leaf(9) + ' 0 0 / ' + art(.24) + ', linear-gradient(#dcae64, #e9c27c); }\n' +
    F + '.fc::after { background: #1a0b10; height: ' + art(.004) + '; }\n' +
    F + '.fc.fapc { font-size: ' + art(.052) + '; letter-spacing: .02em; color: #ffd9a0; } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: linear-gradient(#6a3f8c, #53306f); } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: linear-gradient(#472861, #3a2050); } ' + F + '.fc.fapc::after { height: ' + art(.002) + '; }\n' +
    // the colon: two candle-lit triangles, the dial's carved marks
    F + '.fcol { padding: 0; gap: ' + art(.026) + '; } ' + F + '.fcol i { width: ' + art(.036) + '; height: ' + art(.036) + '; border-radius: 0; box-shadow: none; background: ' + uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5 -5 10 10"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#ffc63a"/><stop offset="1" stop-color="#fff2b0"/></linearGradient></defs><path d="M0 -4L4 3.4L-4 3Z" fill="url(#g)" stroke="#4a1a04" stroke-width="1.2" stroke-linejoin="round"/></svg>') + ' center / contain no-repeat; }\n' +
    '.hwsp { position: absolute; top: 13.9%; left: 86.5%; width: 5.8%; transform-origin: 50% 0; animation: hwsway 7s ease-in-out infinite alternate; } .hwsp svg { display: block; width: 100%; transform: translateY(-46%); }\n' +
    '.hwsp { overflow: hidden; } @keyframes hwsway { from { transform: rotate(-2.2deg); } to { transform: rotate(2.2deg); } }\n' +
    'html.clock-ev .hwsp svg { animation: hwdrop var(--ev-dur) ease-in-out 1; } @keyframes hwdrop { 0%, 100% { transform: translateY(-46%); } 12% { transform: translateY(-19%); } 20% { transform: translateY(-28%); } 30%, 78% { transform: translateY(-16%); } }\n' +
    'html.lite.face-halloween-flip .fc { filter: none; } html.light .hwsp, html.light .hwsp svg { animation: none !important; }\n';
  var DIGITAL_CSS =
    'html.face-halloween-digital.has-wx #timeface { bottom: 0; } .hwd { position: absolute; inset: 0; width: 100%; height: 100%; }\n' +
    '.hwap { font: 400 7.4px ' + GOTH + '; } .hwap, .hwdt { fill: #ffe3a0; stroke: #3a1002; stroke-width: 1.1px; stroke-linejoin: round; paint-order: stroke; text-anchor: middle; } .hwdt { font: 400 6px ' + GOTH + '; letter-spacing: .1px; }\n' +
    '#timeface.h1 .hwt, #timeface.h1 .hwap { transform: translate(-10.3px, 0); }\n' +   // a one-figure hour: keep the time centred
    '.hwf { stroke-dasharray: 100 200; stroke-dashoffset: 100; transition: stroke-dashoffset 1s linear; } .hwf.back { transition: stroke-dashoffset .3s ease-out; }\n' +
    '.hwn { stroke: #ff8a1e; stroke-opacity: .55; stroke-width: 1.6; stroke-linejoin: round; paint-order: stroke; }\n' +
    '.hwa { animation: hwcand 5.3s ease-in-out infinite; } @keyframes hwcand { 0%, 100% { opacity: .55; } 11% { opacity: .8; } 17% { opacity: .5; } 34% { opacity: .75; } 52% { opacity: .6; } 63% { opacity: .9; } 71% { opacity: .55; } 86% { opacity: .75; } }\n' +
    'html.clock-ev .hwa { animation: hwblaze var(--ev-dur) ease-in-out 1; }\n' +
    'html.light .hwa { animation: none; opacity: .65; } html.light .hwf { transition: none; }\n';
  NPFace.register('halloween', { analog: analog, dial: dial, css: CSS, chimes: chimes, snow: { hour: 40, half: 14, gold: true, hold: 9 } });
  NPFace.register('halloween-flip', { dial: flipDial, tick: tickTime, css: PLATE_CSS + FLIP_CSS, chimes: chimes });
  NPFace.register('halloween-digital', { dial: digitalDial, face: digitalFace, digit: digit, tick: tickTime, css: PLATE_CSS + DIGITAL_CSS, chimes: chimes });
})();
