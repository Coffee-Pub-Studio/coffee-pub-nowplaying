// Clock face: Spring. A cream dial with a leafy vine around it; twelve blossoms mark the hours. On the hour and the half
// hour the blossoms fold to buds and open again one by one with the tune, and petals drift down.
// The tune is the Button Dial's. Two songbirds sing over the hour tune's last chord (BIRDS = false: the tune alone).
// Built-in face; see public/faces/engine.js for the contract.
(function () {
  var BIRDS = true;
  var K = NPFace.kit, pol = K.pol, f1 = K.f1;
  // Small repeatable random numbers, so the vine is the same every time.
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  function defs() {
    function rad(id, a, b, c) { return '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="5.4"><stop offset="0" stop-color="' + a + '"/><stop offset=".45" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>'; }
    return '<defs>' +
      rad('spPink', '#c9446f', '#ee94ae', '#fbd3dd') + rad('spGold', '#d98a12', '#f4bd34', '#fbdc74') +
      rad('spBlue', '#4a55a8', '#7f8fd8', '#b3c0f0') + rad('spWhite', '#d98aa0', '#f8e4e4', '#ffffff') +
      '<linearGradient id="spLeafA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f7343"/><stop offset="1" stop-color="#82ad62"/></linearGradient>' +
      '<linearGradient id="spLeafB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#54874c"/><stop offset="1" stop-color="#a3c479"/></linearGradient>' +
      '<linearGradient id="spHand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3d6b48"/><stop offset=".5" stop-color="#2c5238"/><stop offset=".5" stop-color="#1f3f2a"/><stop offset="1" stop-color="#17311f"/></linearGradient>' +
      '<clipPath id="spClip"><circle cx="50" cy="50" r="46.6"/></clipPath></defs>';
  }

  // Petal outlines pointing up from 0,0, for a flower of radius 5.
  var PETAL = {
    cherry: 'M0 -.5 C-2.7 -1.6 -3 -4.1 -.95 -5.1 L0 -4.35 L.95 -5.1 C3 -4.1 2.7 -1.6 0 -.5Z',
    daff: 'M0 -.5 C-2 -1.8 -2 -3.7 0 -5.3 C2 -3.7 2 -1.8 0 -.5Z',
    round: 'M0 -.4 C-2.9 -1.2 -3.2 -4.9 0 -5 C3.2 -4.9 2.9 -1.2 0 -.4Z'
  };
  var KIND = [
    { p: 'cherry', n: 5, fill: 'spPink', edge: '#c8627f' },
    { p: 'daff', n: 6, fill: 'spGold', edge: '#bf7d14' },
    { p: 'round', n: 5, fill: 'spBlue', edge: '#5561ad' },
    { p: 'round', n: 5, fill: 'spWhite', edge: '#b08d92' }
  ];
  function heart(kind) {
    var s = '', i, a;
    if (kind === 1) {   // daffodil trumpet
      for (i = 0; i < 9; i++) { a = i * 40 * Math.PI / 180; s += '<circle cx="' + f1(1.45 * Math.cos(a)) + '" cy="' + f1(1.45 * Math.sin(a)) + '" r=".62" fill="#ee8f1f"/>'; }
      return s + '<circle r="1.6" fill="#e27a12"/><circle r=".95" fill="#a94f08"/>';
    }
    if (kind === 2) return '<circle r="1.35" fill="#fdfbf0"/><circle r=".9" fill="#eeb72f"/><circle r=".35" fill="#a86a10"/>';
    for (i = 0; i < 8; i++) {   // stamens
      a = (i * 45 + 12) * Math.PI / 180; var r = i % 2 ? 1.95 : 1.55, x = f1(r * Math.cos(a)), y = f1(r * Math.sin(a));
      s += '<line x1="0" y1="0" x2="' + x + '" y2="' + y + '" stroke="' + (kind ? '#c98a96' : '#a32f56') + '" stroke-width=".16"/><circle cx="' + x + '" cy="' + y + '" r=".28" fill="#f0b93a" stroke="#a9700f" stroke-width=".07"/>';
    }
    return s + '<circle r=".55" fill="' + (kind ? '#a9bd63' : '#8f2a4c') + '"/>';
  }
  function flower(h) {
    var k = KIND[h % 4], big = h % 3 === 0, p = pol(38.4, h * 30), step = 360 / k.n, s = '', i;
    for (i = 0; i < k.n; i++) s += '<g transform="rotate(' + f1(i * step) + ')"><path d="' + PETAL[k.p] + '" fill="url(#' + k.fill + ')" stroke="' + k.edge + '" stroke-width=".2" stroke-linejoin="round"/>' +
      '<path d="M0 -1.6 L0 -3.7" stroke="' + k.edge + '" stroke-opacity=".35" stroke-width=".16" stroke-linecap="round"/></g>';
    return '<g transform="translate(' + f1(p[0]) + ' ' + f1(p[1]) + ') rotate(' + (h * 30 + (h * 17) % 24 - 12) + ') scale(' + (big ? 1.06 : 0.74) + ')">' +
      '<g class="spf" data-h="' + h + '"><g class="spt">' + s + heart(h % 4) + '</g></g></g>';
  }

  function vineR(deg) { return 39.6 + 1.5 * Math.sin(deg * Math.PI / 180 * 9 + 0.6); }
  function leaf(x, y, rot, len, alt) {
    var w = len * 0.3;
    return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(rot) + ')"><path d="M0 0 C' + f1(len * 0.25) + ' ' + f1(-w * 1.25) + ' ' + f1(len * 0.7) + ' ' + f1(-w) + ' ' + f1(len) + ' 0 C' + f1(len * 0.7) + ' ' + f1(w) + ' ' + f1(len * 0.25) + ' ' + f1(w * 1.25) + ' 0 0Z" fill="url(#spLeaf' + (alt ? 'B' : 'A') + ')" stroke="#35613a" stroke-width=".14"/>' +
      '<path d="M.2 0 L' + f1(len * 0.86) + ' 0" stroke="#dbe8b8" stroke-opacity=".6" stroke-width=".15"/></g>';
  }
  function vine() {
    var R = rng(4021), d = '', a, p, s = '', buds = '', i;
    for (a = 0; a <= 360; a += 3) { p = pol(vineR(a), a); d += (a ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); }
    for (i = 0; i < 72; i++) {
      a = i * 5 + (R() - 0.5) * 2.4; p = pol(vineR(a), a);
      var out = i % 2 === 0, room = out ? 43.6 - vineR(a) : 6, len = Math.min(3.3 + R() * 1.6, out ? room * 1.35 + 0.6 : 9);
      // Leaves lean clockwise along the stem; svg angle of "clockwise along the ring" at a is just a.
      s += leaf(p[0], p[1], a + (out ? -1 : 1) * (34 + R() * 22), len, R() > 0.5);
    }
    for (i = 0; i < 12; i++) {   // a bud on a short stalk, inside the vine between each pair of hours
      a = i * 30 + 15; p = pol(vineR(a), a); var q = pol(35.4, a + 1.6), k = KIND[(i + 1) % 4];
      buds += '<path d="M' + f1(p[0]) + ' ' + f1(p[1]) + 'L' + f1(q[0]) + ' ' + f1(q[1]) + '" stroke="#4c7d47" stroke-width=".32"/>' +
        '<g transform="translate(' + f1(q[0]) + ' ' + f1(q[1]) + ') rotate(' + f1(a + 180) + ') scale(.42)"><path d="M0 .6 C-2 -.6 -1.7 -3 0 -4 C1.7 -3 2 -.6 0 .6Z" fill="url(#' + k.fill + ')" stroke="' + k.edge + '" stroke-width=".3"/><path d="M-1.5 -.9 Q0 1.9 1.5 -.9 Q.6 -.2 0 -1.5 Q-.6 -.2 -1.5 -.9Z" fill="#4c7d47"/></g>';
    }
    return '<g class="spv"><path d="' + d + 'Z" fill="none" stroke="#4c7d47" stroke-width=".55"/>' + buds + s + '</g>';
  }
  function petals() {   // hidden until a chime
    var R = rng(977), s = '', i;
    for (i = 0; i < 26; i++) s += '<g transform="translate(' + f1(8 + R() * 84) + ' 0)"><path class="spp" style="--x:' + f1((R() - 0.5) * 26) + 'px;--r:' + Math.round(200 + R() * 420) + 'deg;animation-duration:' + f1(3 + R() * 1.8) + 's;animation-delay:' + f1(R() * 3) + 's" d="M0 0 C-1.3 -.8 -1.2 -2.2 0 -2.7 C1.2 -2.2 1.3 -.8 0 0Z" fill="' + ['#f3a9bd', '#fbd3dd', '#f7e3e6', '#e98aa6'][i % 4] + '" stroke="#c8627f" stroke-opacity=".5" stroke-width=".1"/></g>';
    return '<g clip-path="url(#spClip)">' + s + '</g>';
  }

  function dial() {
    return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true"><defs>' +
      '<radialGradient id="spFace" cx=".45" cy=".38" r=".7"><stop offset="0" stop-color="#fffdf4"/><stop offset=".62" stop-color="#fbf5e1"/><stop offset="1" stop-color="#e6e8c6"/></radialGradient>' +
      '<linearGradient id="spRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9c795"/><stop offset=".5" stop-color="#6f9a6b"/><stop offset="1" stop-color="#456f4c"/></linearGradient></defs>' +
      '<circle cx="50" cy="50" r="50.6" fill="url(#spRim)"/><circle cx="50" cy="50" r="48" fill="#3d6545"/><circle cx="50" cy="50" r="47.6" fill="url(#spFace)"/></svg>';
  }
  function analog() {
    var s = defs() + K.minuteTicks(45, 46.4, '#3d6545', 0.75, 0.32), i, a, b;
    for (i = 0; i < 12; i++) { a = pol(44.6, i * 30); b = pol(46.4, i * 30); s += '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(b[0]) + '" y2="' + f1(b[1]) + '" stroke="#2c5238" stroke-width=".7"/>'; }
    s += vine() + '<g class="spfs">';
    for (i = 0; i < 12; i++) s += flower(i);
    s += '</g>' + petals();
    var E = ' fill="url(#spHand)" stroke="#f6f3dc" stroke-opacity=".55" stroke-width=".3" stroke-linejoin="round"/>';
    // Hands: two long leaves.
    s += '<g class="hlow"><g id="hhour" class="hand"><path d="M50 23 C53.7 31 53.3 40 50.9 47 Q51.3 53 50 57 Q48.7 53 49.1 47 C46.7 40 46.3 31 50 23Z"' + E + '</g>' +
      '<g id="hmin" class="hand"><path d="M50 7.5 C52.6 19 52.5 35 50.7 46 Q51.1 54 50 59 Q48.9 54 49.3 46 C47.5 35 47.4 19 50 7.5Z"' + E + '</g></g>' +
      '<g class="hhigh"><g id="hsec" class="hand"><line x1="50" y1="61" x2="50" y2="7" stroke="#d6486f" stroke-width=".6" stroke-linecap="round"/><circle cx="50" cy="61" r="1.7" fill="#d6486f"/></g></g>' +
      '<circle cx="50" cy="50" r="3" fill="#e9a92c" stroke="#8a5a0c" stroke-width=".35"/><circle cx="50" cy="50" r="1.2" fill="#8a5a0c"/>';
    return s;
  }

  var H = 'html.face-spring ';
  var CSS =
    H + '#dial { inset: 6%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
    H + '#analog .spv, ' + H + '#analog .spfs { filter: drop-shadow(0 .5px .5px rgba(50,60,30,.35)); }\n' +
    // Tighter hand shadows than the core's, which smudge on a cream dial.
    H + '#analog .hlow { filter: drop-shadow(.3px .55px .5px rgba(0,0,0,.4)); }\n' + H + '#analog .hhigh { filter: drop-shadow(.45px .85px .6px rgba(0,0,0,.32)); }\n' +
    'html.lite.face-spring #analog .spv, html.lite.face-spring #analog .spfs, html.lite.face-spring #analog .hlow, html.lite.face-spring #analog .hhigh { filter: none; }\n' +
    H + '#aweather, ' + H + '#digital { color: #2c4a35; text-shadow: none; }\n' +
    H + '.spt, ' + H + '.spf, ' + H + '.spp { transform-origin: 0 0; }\n' +
    // Hour and half: every blossom folds to a bud, then opens on its own note and stays open.
    'html.face-spring.ev-hour .spt, html.face-spring.ev-half .spt { animation: spfold .35s ease-in forwards; }\n' +
    'html.face-spring.clock-ev .spf.evp .spt { animation: spbloom 1.3s cubic-bezier(.2,.8,.3,1) forwards; }\n' +
    'html.face-spring.ev-quarter .spf.evp { animation: sppop 1.2s ease-out; }\n' +
    '@keyframes spfold { to { transform: scale(.42) rotate(-50deg); } }\n' +
    '@keyframes spbloom { 0% { transform: scale(.42) rotate(-50deg); } 40% { transform: scale(1.42) rotate(10deg); } 100% { transform: none; } }\n' +
    '@keyframes sppop { 30% { transform: scale(1.35); } }\n' +
    H + '.spp { opacity: 0; }\n' +
    'html.face-spring.ev-hour .spp { animation: spfall 4s linear both; }\n' +
    '@keyframes spfall { 0% { transform: translate(0,0) rotate(0); opacity: 0; } 12% { opacity: .95; } 80% { opacity: .95; } 100% { transform: translate(var(--x),100px) rotate(var(--r)); opacity: 0; } }\n' +
    'html.lite.face-spring .spp { animation: none !important; }\n';

  function chimes(C) {
    // Two songbirds answering each other while the last chord rings: [start, from Hz, to Hz, length, loudness].
    var SONG = [[4.05, 3300, 4300, .09, .05], [4.19, 4300, 3500, .11, .055], [4.36, 3500, 4600, .08, .05], [4.48, 4600, 3700, .13, .055],
      [4.86, 2700, 3200, .13, .035], [5.04, 3200, 2600, .16, .035],
      [5.42, 3900, 4700, .06, .04], [5.51, 3900, 4700, .06, .045], [5.6, 3900, 4700, .06, .045], [5.69, 3900, 4700, .06, .04], [5.8, 4700, 3300, .2, .045]];
    return {
      hour: function () {
        var s = new C.Seq();
        ['D5', 'F#5', 'A5', 'E5', 'G5', 'B5', 'A5', 'D6'].forEach(function (n, i) { s.note(i * .43, 'marimba', n, .9, .18, (i * 2) % 12); });
        s.note(3.67, 'vib', 'D5', 2.0, .18, 'all'); s.note(3.67, 'vib', 'F#5', 2.0, .13);
        if (BIRDS) SONG.forEach(function (b) { s.note(b[0], 'chirp', [b[1], b[2]], b[3], b[4] * 2); });
        return s.done(6.1);
      },
      half: function () { var s = new C.Seq(); s.note(0, 'marimba', 'F#5', 1.0, .19, 6); s.note(.36, 'marimba', 'A5', 1.1, .19, 9); s.note(.72, 'vib', 'D6', 1.7, .2, 'all'); return s.done(2.5); },
      quarter: function () { var s = new C.Seq(); s.note(0, 'glock', 'A5', .7, .16, 'pos'); s.note(.3, 'glock', 'D6', 1.1, .15, 'pos'); return s.done(1.5); },
      strike: { gap: 1.1, fn: function (s, t) { s.note(t, 'bell', 'D4', 1.3, .2, 'hour'); } }
    };
  }
  NPFace.register('spring', { analog: analog, dial: dial, css: CSS, chimes: chimes });
})();
