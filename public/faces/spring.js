// Clock faces: Spring, Spring Flip and Spring Digital.
// Spring: a cream dial with a leafy vine around it; twelve blossoms mark the hours. On the hour and the half
// hour the blossoms fold to buds and open again one by one with the tune, and petals drift down.
// Flip and Digital are the same clock with figures, on a cream plate with the same vine; all three share the chimes.
// The tune is the Button Dial's. Two songbirds sing over the hour tune's last chord (BIRDS = false: the tune alone).
// Built-in faces; see public/faces/engine.js for the contract.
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

  // ---- Spring Flip and Spring Digital ---------------------------------------------------------------------------
  // Both sit on a cream plate with the vine and its twelve blossoms round the edge (12 at the top, 3 at the right...), so
  // the same chimes play on all three clocks and the same blossoms fold and open.
  // Lettering: Fraunces (The Fraunces Project Authors, SIL Open Font License 1.1, https://openfontlicense.org), a semibold
  // subset of basic letters and figures, embedded so it works offline.
  var FONT = 'data:font/woff2;base64,d09GMgABAAAAACLYAA8AAAAAR0gAACJ7AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAG5NqHIEkBmA/U1RBVIEqAIEaEQgK6HzUEguBHgABNgIkA4I4BCAFhhQHIAwHGzg7M5K0Wg/JVGdijBv649effz94oG9L38wid7vgiybhnHJxV2gdWkcqcanblzhSUfvqDLWZzURWoHWYVE1IsuLZqofMCdw5/O4IRFpfE+/KAGfyul9/58PTNv+8996BgIrCMApBjATOCrgjRIwjRRswamHUUnvhwmW6KDfd3Ne1vzr324fotH+bmU0Kpj04FYNS2xRihAv6D0J6ND/o/P9zfdpkEdU6zBIIx+jEzn0vb3by8j7McPKJZzn/L83+JjywAKCKBA5QEThgjbauFa5WVvasLQlfIVVt7+XK33G2t556ea3aIGKQjcmB/Nv7jwQB6DTSGTl0+NipuNYu2roeFxbOiFNYac2yzeupekW3vS1IKKvuig5B+ydsv01VN9t/oYkWZFupg7DL6g2+UfVFA8xqAA+aepqZxHgAu139B8A9pC4Aftr0R8CZJOzYcr1b3AI/IYRwJ9RvYgALPFmUB9UboTei9lSCzBtJ7Lnfgd2k/hFjAZ7IwJLFBaUARxN1UB1UFxBlHcwRspyhEkcQUk++Sk8Kw9euM6ej36TYCPG4DKO1kY/RxDfid3lvR71RbRdmviHMTgGFanW49wW1Wn4t99M7JSJy9gWt33AqFxO6X4lTQmrU3q8OqtPq/oDdn2cd5A9SQGgP8n51OjCN3iM34NIVYvP3BcU/qXeQqN+o917pt0+75S+yTGu4eSLoduEnFEzcV9YjVCAOyoaLbcM0ZWm6FhttRpODSAIHFKTyLtAX7ssoxtEHgWQsNgQaAnDOQgWcwsOKDjxU4U+ah3FiYqWaU70PF9VQbCGYY0hIImnCgg593NgxAlFQA3jBUZTvA4JMrcFJi2QtTrRAbYUvT0BdsLYfDyGqiAbaerxEsAu9LwYWYpi4cCBw0xLjHR4Adc8GAmoQgTDQGKgtCCeOoiUxBMY5belRXVM1u1nLfHYz8+qZn0xPOiOoRsOOCy8hwgxmGCMQDFM/YaO/eoOB6h8Gq2sYCtrh6ndGqI+r7utzCHqq+9Hopr6gu/qCnuoLNEPo0179RI8lgoj6yctbkDgDW8hrQ65dtWIR5ubtm8vhE/b3gAa0VulQCFRBS1uqhQaaaUMnHriUds+v2UqcGGF8OBgT3tcEo5E0MQpJHePQqCPBWKBNfBZCg0X7Q8406F5W03K/nIdzkE/TWQ4G7mi7AxPbjIlPGzIVbu55annMfvJ/CdWNchF0EHeVay9bdwKrpSmgAgOBp5X7Ijds3LJ7QM/QlAnDpwqJ2LFi5VYhkDMmjB8jNLRVWxetFSEszGY4nc+oTpOQFOrmk6EDSnIBLc4IopOThlOH0OVM0Ii/QKYluEwghf8YGvkM05bwcTvwa9ntZkchKzUxQ97dwvWPNYwHjSpqaUt7etGb2axkC7u5n8eUGiWU8h2HHcQiVrG1Un2Om8jXLdUL6ilQz6m71fV8TVm+/q5tIs5VJFQ7ejva04GOdEoKpXBX0vFP/MHmO8G7G4L34287VJbjFfNMzWEw8SlfOg4mC4Qdk4vJO+xW8rUiZjAw+rnIShmZggO+i0kVcZarH9wU7h5zBwd2CU6yJA7PV5doqLn7jLGm2cs0Y32DY/qM6tfcv20w3DHYp000GmvTEGsztp3f44o3NsYTjs6OeCiUiNc3pr7oF87jaR2LxYLNI0c2VzfUd6vvGm4fCrXr6Wnp8STq4oNrGkZ1b9evm8cxa49313r3HtcaZ8Q1L5nVHem8SBVCPc5UZuw5cjmez4tUwXBmciSz5sm7I7vuOdeUy3HUrd8X3d1l58EHXu/WlMvtSRZ115c3EJpx5oKoTuXj02s/oc9LJItFvUemVFqvCyNTqYhUuazru5LnjMLztadYLBb19BcfiNSHlYqRKZWMzHPPGZlcYFYua2bzwXK5rKeLxSLJ90tGpjKjUDAyuRli5i6IPQ3vk3zvMxSrbshUPhSpD64ia5x1SHv8iyd1rE4VDG/msTPdtEwbe3aHMwqFQC5nzsxm9fTpR3XP6PqcEXtSp3PvaQZR5ammaTkp5XIdCz1kq3oxdmGlPcmsnn5lhNLjUlDK5XLMf8m9Pu0332TvQWXlJaG1a1JU6tBsljVePPNQOIok95EXCnPqyZPsYpkUS4Ibkv0PipQSNZB8wcic7qVl4aFdDPUTMbZY9KFtgq7rV56MmcaRI0P4cBk9hHAP4918YeNmmXTt3NompEjY0BMZj048lW5if71avAqHe3HOXEbOdD4YFBXQ4ob8GT6Hl0tzVUW+md6nI4crRYyNj1aPzcVvjOFCS1HW883FOU5Wj8FIUUVKuxiWnxYtjm5xDf+GmGMVwyBKCLLOYJu3BcUQ8tFRwshmpx/LOtExVbDeSPxsR3oCkaSnqomFyiKXo7ZIDM9ediY98qT19dJUzaH5Wf1jsH7m9CYVhgvU1IGuK7iMiooPbId4ErXKNVuNMbOWPfRcKqx1OGKkrLglCdcVNBRQkoriOhZ5UpfZIAfi4EILBF136rpD2jk8WXuNfVKyIR7tOpyiUKrqiHcg5yazEie9No6YXKNjFWR24itbJ0sI9p2brFEKZlJFBpNAAmL5DLW5TQ2cN/AUjPXDUZIKoRia4QuF0BYBD4bLCEznOfzGcB1RVcx6FQXQ7RKgqCKfqiITOjcUpwRYflWwSfMaRBQm/rBvDNcWVcXB2srFxO/W3R8+lVBe1RJ1YKcITE9EV/QYog9JyL509mqLfviwaXzQbnNs44MUXyhvyZZuUxkuQ2F55kZ5ZERzGRdVDJBVDz0WB3RJXjReNk3Tvda0W2U1aA7MjlNd7TpFQbGSSU9u81qFO5CxiwYlDQNgs9gQbdYFNiGXlvNniquMAoQWZdLbzqx4O1M1h5K0bK5l1RzE/MwISqrxIKVViprDs0CFE9BiJs6IvVxLSzWwQSJYGHaSESjqE0rAPXFyBiEQ1JbuLKgWfM8G8IKfPWwX5fvH7eNcVNaWfLB/krG8HDUBjpc78q+iucBFlUfws0aJlXQM7dY0R5WkGSiWHYuH1WyYkkYhFIsMy5eEwIwpuxOFou4YRhMUi5dCQvSOtU7EMiiaboQRpuN6fY7iZlpubGyk5XY4hosVjZGsa142dadOuA4jV00TD9+Asr3jqPUJUL1oZ3yUM9EfnKwUKDqOamGUxDuy60Z1N2ATxtqsZochORbCpicJ2g6OOCUiyzjt+a71sUogHsEZYQXIY4umXCgBfGmpdlPDjaWR5AO8pxJ3pdk4ok/nipBz6VeueXUt6APHYX4EtiPNHZSHdV9LOLRXspwfM1pc7XULrVXPtpv9smczAEvVpRiTEh2AsdKKCuTaw9AxqTxH7IB6GdiKIDOt4LtNc62r4DoIWc4qMQBRYsw++g40zW5sPGeT2D2Dr84Ow2jnQHkFI57Z1y1Frv2ORr7yFaLxtbctmCHmUdIwAVaLxYfZNL9GZHtWcF/E1c54f/86lGT0UVJNzVagjSsbV/sirm6Xemq8Ba62Q319G2cetneS7HOiaZAinGaT6vzimZpsoWEIYfdMczoQdQcaqoU92MDtb6nNFlfu3cnu4ialojyFL5SHtqyhH8GhjpzpiVzyi6It6/R6mzIaZl1VlPE1tpOFNFw6tCCvyiUvTlCUiW2yJdtRY1X0RRnHVnTvRRktsxKaXGFjCgo3G6PY44+gur59bXIsG1vY+PPgR+jOfrEmDsWF6pYIP+dYFF9ubNnS+qXoGN53J8ZXZvT1I+Iyns7m3XNvlBdhqe4YXueVNTjHPo2zZwdLT9XE3i3j/fq8Oh/lnPDmcVIP4fw2VuupKE5pSOXsrQlsPUA70xUIOaaoKJVMjagKUVjeBvsiFCn8x9+dqd+Aj34Ee1jfY6ccBFFCziJOAYKfnihrUESurDyIRVhZYVoIxUmltfHIbeoY9jb8Ky50GebS11PiA+T71+VvgqupiZJKOEIGKMm4gWRZph0BXi+IDhMlNboCJkgZ0zyTKke8FvZ4jlaYJyKV1UzWWRKkJlgbWOhX8+WXQ7HNJFC/lIdoKkOYmsI1K747cUNB94kIwUiPSdQvulEA2cqc8oTDhky3wwyHZtwEkZ9sxY8RgKQjcy3c1Hfw4+9/x+wEKYMZVBstcrVlk1Gig5eSjbhvuapaNztAegtab5Z7DNWfFmI5oCxnqmyP+t4qfrf9O9aErOAMT/Vb8NE3v9jprZxSp/9D6fkDRA7PA5HD9Z4YEBkVA8bN+H+BfQe0bLTttW602C5Mivtn32H2GLPpVNWdH6rfWK0H7J/aNlitn1Y8+Mo3fdO7x+b98wdtloO2WttBi+38+T8f1XqnMS0PWOXrmhvae3+e2wBOp55X/6p798L+w2mcmGW4tK/gf943XQx3lsBp9OU9dv3EbI+rdf+T9snT29+2r95ree9h4Qu2Dn3GlvreiqtHnA1lGIoVPRy0z7GBoXfUTU2fx4rVhz2rbce39N2iVjwpmT2c/+rpWv7Vx39t3103FKuLY3PfOoCQjeXaLAp0MhPRqZMbzx02llUcYLqO5n+254vVqW8f3Lb3yZnwQ8JIAEQYjVjHbTzJPzwMsbz/9XN4DRKAgp/OxzW/+WRP+I3H5kT5u14zQtri1X97tD3gg6s674mFezUDZgwl+5J+2OX3OebiQq4bSXF2fHO5UCbmq+gXDLqSoLTIltM4jRyioq0QT0soqxcJI3B1irqpeaTcYA1O+gpDMv+xgEdyV6k2zVfPSjVisb+oeTEhGhBHDocxiMaJWYZLxvMwxOMlKBnuLJYu6xdVrYMgKsFRTwgjcHVk4dDand05qiUMJfPWunq5jBniNMpCNE7MMlwynochHi9ByXBnCZxGxlkPh72Q7UZSUBfPlC+T8cUq8n2NzhCcEowVf4j7FCDujCGWDlvGed4Q3RSm3f6N+9JC9d/7zjUIFx/H2g5ZO+L/5vjePOSFpwQbZhCK4Jsjc4/sv3+prGbNzf0tSZ+8153xyOmeCINALdsTMcZLUHZzGQvAafQAkTignLdeeYaHVR8S+gknLLxsKcOdRYBGPEQDNMsMVCFwugxRplySwyOhfbz0YBEgWVuRixJg932Qyvv1iR35oX9x+7FtB7oqMnK0WQnZmmyT8pAiJZ8pTJG7VSvlm6vn/R72sHE73DjsAoBwAViv5wp4XneokEaZI6QCu/BdzKAwyC0rTMxQKwFQwhOG8hxa5AvPGdJc5ZQ2besLxOOPB/9iaN0zgmgALPAnQANIyUs8P9r834MwrHszZtgrx5dFsrHWl29rRIiGA27JHTKHO6nKuSTQiOXRourFxChAHDkcpmjnWcJS5jwtQtDlfobLIBIHNGPl4Rwh2v1xwFW6lMtQECcRodv/QaLqSrgWXIQ0Z/8J+LWzdD8ElorY4O7at5GwK+Ywz+yjUkJcClcjEocu+cyztxLhp7oqb9WuAs6JnZDt4+A8XYPNIpyEg4jE4amrd+5kPPBOOFq1P30NwMVIQWxqS5g++11G5p13y/m7IE7CQUjicNfV23cyfXkuva5jagMAFCvc25tQaZPgjdi8jOdvV/J3YYl7Jg/81Xz9nhMdPuXkzN37vXHPgb+br91zck4ec6Hrd35rlEhP7JBzbR/3nN9cU1S7o730lQO7kr3tn3Vf3FJb5NreVvwGVkQ3T6x94t32qRUnFLQi9wOrjPGJtk+4S2+Nn3R/cLFnuQ1Dybxggc1LpYY4Db2gBaATNp6Ax8EQm/c/Xu41iCCFvngkamT6WyzxtckD/zQv3KtHh0+5OPP3/mzcd/S/xhv36jjTx+rR/J2/GiVdJ6bkvLJPey5M1hQ5p5aXvnZoV7Jv2ee9lyZri93b20reNihglFisRbHH6p5etXws1pSq4jbdTx1RKjwLXEfmdolLx+juQ40eWPHI9gbHiZPNqwTK3XP+pd0CR1TOtmBjuMUrcejQlfnJxreurF3pwJBE4EszXMYMCQ4P0c7YT4db/+qVhP7j7yTyYaj4I9UXr5tMNDwxPeNJQJNp38TlMKxWWN2bqk7hsT7M/siTWBQZZxDBj3ALLBcO39pjMCwf7O3SZfZsru+LO5J+a9xysrGv/9pL9RPW5TEPfLwKgzioR9RyCSFfvktafvbEwiGDqXl8vNeQNjBa3xk3nXV7rPRQTXvrzJNNGNfW37os5zIEqWF5G0SiCGCRqo60Ha5LkfdjSM7LNuoMYghoZv8BlPcn12a1H1XvkVpABEHkbQjT4rA6BNO9XB3ZE6lQbdfzTUqAk7ALkjiwmJb+TdckS9tTUUt6T/n9JzpOL/7c3D3fHQoqURU//gVuNslw5xBOIx6kcUA5LVwy2Cv2cViEDcY/du7GrlUXqmou99GoCUt/rROngQ6SOFCqjcV5Bj+VMCVNHSHIRTLiAdKiHK8Nbv/rl8yzJ9+9DnEafgVpHJhNJm79vibR9PYQ1bKUlj8iLQa/DDWFZV9nvuVfewckcVVQhlgwFaq4OYEC6+tJh06+J47AcSX+Ca7EEVHu9fFgrt+nb7Sm2dJwEqQD0ZfIrc7XP8Hf3dyUS7ya+ldzJ0/cUSg9wOFZ+QhIgActNnl9NJTr9+jbDb6afXOJBjW/X63ECsT2v4LXuuvM/nmAIYgG0DWow9sfi5t+7s0/K7rqlACYQShSAkA5K9g7N03/z/wqfTOGirVeKlORsk1Usono2TYHlZW1X/j4D1NYtKTk/Y1qCgAaOiENAKW6oo9e+Qv26988ib+0YdWQRy9j2Vrc+6+RGWe/ZPTs2mxctkvxrmhBm1iu8U03KetJqu7us0atZVfEqXmJ9/w5L3slSEu5D0NAElwKcCYu5B++Fq2SN7RW9uc4gooMpk2pK6CMVoiXgczdnukQlj/tdwBIcFyAycca4poNrfLq/tQVF6JdYrkIZdez9RAaFn17cD7ugWNJVZ7nRwuyjRl578WYlFo6IzpJnmqpn1b3T5/cuJ4lXe/nN58JJDguAQJZcZyaKciFe5ZfG300tyTAtzdc65tgZNyVjuKKvDgmavp0PLVf5+iY7MWE80sYWv1KiXwYQivEUB1hZ6kRCSAlDisdqoPIxv/hot4+UWBtP9NcvTQx1fL2rb7V7nXGKDpgoTpfrW625Nw+so28VmnLUTRlYcq5fakvpKTlqvMM+ZQuM9thST7YOmq8PlxlqRwyiexAyQdC4OdunDxocHfMuZse2b5p1euPrxtu35Vb3IKd6USfEXaWGpEACr8WhKHNXleWWoiU0/kjjeK95zOwYe/KN2/3dLnXF8mogIdqVZSqyZJ7++iWlNkqW46yKf1/vK9vLGUYeZ7ntfmO+Armas5rMkxFCUdWP3/xucmmbZ0sJ1B64CRCrsaD58pb1t5c3vL42LbW1x7pG+k446q8iA2mc+7MrvRmzIjwfBNX4oBERu+TBz0Bq6Julb+cCn8pwOSCV9gliTqoVLFm5+bVpU2koiwle2NS0g9pLtmv0tS8AjotribPnFcQR4l58+cIJSSe4E1irbKO4I5oS4DoRzu73LtZkaiJV2SrtpEDQW2ibsVzsakZBauk9uNHpnqTtToNL+ikcHOjReV0vpBx9u3vjq1XZ1TsyGe51R/p74aK/LxHwhI/S87UG9TGhsYo8+9xFbV7r1WuGb1b1XisoaJp12LZ+u7F8tbDDx8qAR2Xeft5k0VndbikrCRziu1mV4VtoYox0fzSNH+DpwiCvQvQOLDWOZau8DAUrZD76EH7H8h3OXaU5lc1dHoPFJaFP/IxGxncs3bQkyBObPrpkTB1vieTbsiQ6SNHMdvMgfym6lOFeve6gaFC/ic/PyCO7IB2fxEN4Cd9FOUlDB1nk9zg/YzgZJjol+7cmYEYuyuZzeydpAXgh195+5rR/BJLTm6JJT+fseTmMBZsxV7av1Fc5m8n63o720pXKjLNZM6BZHmOOrUy6pGQhLcyyNjKHGuuJcYu38Pi1TukdKgD7ZdYsznehFikmWhQP+Xe4sHRd/2LVjeaKAAp2IAoCCx1Bd7D+oPjW8QKKumrX8ddSoAr4RygALCiG10L08+vwfxtS6bgbnKu9VpXLndprmmIIDg7lo53nkU1sDTDeYdVwNYAEgekKozpWAUJveCp/eL6mulCnWvtwJDF64Ol3imC4K1nE8QUIX3IN95qsquSTJK9XuH7fzHaJ0uNVX0DPkOFJeEvLjXKKYDTcJJNEFOE9C1+foynhbbnyNQSEhNdOzn+E+noarv+T82O4+wgCM+kXbw1yA1j4aY7utYTwrXbzVFmB36+vtIUM5o4m+QMJnb3CZ6isTc8d4vwqRn/c4mFu4dHn+npenHjeO+zL3VNjD7d2fnsxETPCy/2cUfGXitpC3qKP8Xfpb/b5FARvxUv93+Kv52/o+BuUwUmEqweZU16XVn6iiHJwL+Zex7N64o/c5GybDNVtZ1qrl4a39v+1s2ebtdqfUxRwK2KvCxNS0nOwrHdqderLDnyllyMfgVSENcgyhO/z7/zql0xBKAVYYjvvfSwgwnfejDcmV603epafrqp8t7IVNu7d9YOOLtUPuzh0gy1rsWStXhwB3mj1kanNuRuxWp/HjVe7S1XF5ZW2Y1afYr8N2F4+Iaw8CORa2sGiz7lLs26fBgpwGl4G1pxvJ5xLM1wPmIVsDU4jQNaHq5xztPfb+wApmX0WbEydUV6SUBP1FhVRqdh3fmJbbnFon0Ex59gQxcrJdw/IEJsEmSuaBtclUYbzYX5cVG0O7MysDl0gyO9Q2cu6R1T2dJLw7wJdPFZNtofGPc7JyAiQiktnTo2gIk+WalldNmxMnVFeklAd9R4VXqnYd25iW25JaJ9BCf6dxZwi1LC2WxxhFmQuaJ1sCONMpqNeXEy2p1ZGdgSut6R0aEzl/SOq2xpTNh/BHHx2cO92seJ/z0wUI1RktKdx/ox4lSx3XcSX2ASOIiRlPt3NKcR0cQqNOWUpAqC3mxau8xT5KPOsDpiVd3rlne2exac4NXHIgqhJ3jYpZARopmws9XwB7dbCy0d6oBIh7K97s22EJqblWRez6e9Hfk9tghcOOd8ke1olaPERMfZpGeSDsibKqeNetf6fuw3DxfrTJTfI6Gm6I83OikAlWDJkwUoEzsw5/Cn7QkVP156Y+aJAlfVDYPKf50xO4kbmd+wfxDtwZ53ssei+Y/EqJI+HleROFTCq1AJcZIpuPZB/91ixYa377O+fYD2JDtZe6P5XRKLx+xnJhpnsS96soDSefu3Gw13y1JHXjr9w7iOzZA4VMKPkRICpalp8ez7H78hGsfcM4/ejryQW3XYZQbQAn9Ebgisq4TfDPU8vu2xtNQfe859pVCREFpZC6xuBOg6PefaK+b7iZEPNv7Vx1/VCIkuNI1oCCTOp/z+f7p90zR3Sai1PqEiAaDRD0gDcLpjIDsOM77ZnbysK3kyh7JPkTikwKNIiQCl0nh2nnkRuN+v+fFhdFHSlt5qogCk4a+IhoBiDFM6f/dzkiplN52WW1xdRSnSoyXPLj7Ufj9AQMa4MLnUFPqLvhGL10cYK5Ks8YzQLOaLRJnyQBlgC8NaAQVAZnoYabjhLb2bXRKplVdFWqBcxE4LCEoDbH4IAygIMrDHfWMeRNKxMTL6j5gYVbSMiomT0Q+wT0pLCtV5TGl+dlldXXn4ZH5Ltf4xphNAnckY4qiSLU/xuybAotCWy3+dG1N99vUW1V/T5678enm9/qs3x7N/uxhM+vKzTANHq+0rB9NEH/pm2QaO1ZSu6sn2x2CDcouH90+Cc6F/jw34vYxgPbGGsEA0t1ZQPxOCoUwfLmxM0wxG9G3GCSuAWmxB0XJndV/J0fnit0aH0g6V60ImoaPT3D1NXlSemJqTm9lh3vu+buvcS829G9Ua5elPzp41HDON3j5vfcak4ImxfcEJpdVZQ6r8A31EhPisrdg/Vl7OqcTtYxMNmVt9h77lVdH64HZHaLQkDwu+KBYMG0o3f1k6ef3ESePPvFYsW3i9QjWnrrCkJTE2R548vlFj6c3vLUhcO+mK4+LYVIGCskrl4v2ucu+Oqsh+UktoEok2jrjkIeXb+bRZhcIPBSXcL28UPZTGCxb6eP1s9aN5hMSzBW4C/tQJwl/e9xQEjdhzMlSUKc4OKoyUxlTVStJqu1TFUlF9hbIgX6p2d2Grqbu3O62lNCEQ5UEZZVXJ4qzizNU57Y1NzX0Pr93re2RM1Yvb6lPrV/LZsfwBLnNdBM+s2cMXhqz2rRx3NjtSWENIHHGf07blQMGskuX+08LT++OmxsgNnQskLTOuKQwnJ8wad+ND/YrJ56qVCxH224KFp0tbp1SWVlbnZzXWlY7N5yq55N7qkpOR0W++z/Uz2+U9Y26+urLohilDl5Vtq/ysuW3OtjLt2BMdvSd5M3hzx917Y3b0f+OYHfouXd1A9yKud8/wDR7DKqIXUwVLElmp0XWtq1zQxwqM2lJ/YUJ7cIOwOjxBVBtZIiqJ8axpKi2qUnVki+bl9ceXw99/+f0q3bLOkrzp6xQzh8sXZG6vOT5lh0pvn9GXm2SwN7aIvml49PU66ztH36gc61/VGbZYeto279XbhOHzcpQh8yrHp+8xNZbla3LT7OWtGcvnmM2hH5Seu2e2jdvzYRt+9Zt/trR1akVxRW0BV9NQZ8zMr88rn7SitCHw+xyh0SZXTbzz9MrcG9o8c1a+rfJ5U8PcbWW2scc7ek7NmDnx3kf25f3fOGaFvktXNwj2wu+zBZw6K81UXJiu16Tn5qkz0wwF8hSTOofz6bLN7FKMndjaMn5Cj3LMdPBCkfonIECq809eAk+AVMiYNQjF/uXrESCAFwUgFIWxQ8YMZ2FMpyVACK0vaRmOs4QHJgT3Vub8nqkgZdAzc5i5vCMQArSbXZF3Jr/0+Iu9F+aPLLbnB4u7hK81eluzX4d3+m8uRPCoxeq3545mhGurnY7//V2/ceFCmb/nFZjxft1L7ebqdDiTXb/ZjTpoOfkSvUz2vaYfO39jvcBRJxLZ1eDoNnA0GdxvI04o7Kco5u0CR9wwgrWAo83g+E3OX9lcBLDnkEw/Acc+hYyNA0f1KKPvYjgbjQZ6xvmHQAJPlo9B9Cp8qBnDySJEkp/AkgIEkT8RQ7QI5EVBSF5gIHVHAPVCAPMBQpgPnJ+RvxDAfIMofgoC+KkIoF4IeHgDk48RTj0xjPyEGOKOQOKJKOIBKa8ZrtQTI4nF+Tvb6vyVLAElq52/kzSEMUuRyqxBPjMVMuY36OkdpPO+hJg2IIWyEFMTPGkIKuhoZJOrSKQpyKITkMWbiHpaDyF1g5AOPLTnJ3A5SIpNy+GAC+7t2zZklMheEeL9PbUF1BWqsYFZ9S4wiGW0Ag9eTKtAkM0Mz6TVAgsZvhb4iMaF/l5IxByJ2bXMzAH8bwDrBYEHH9QKBG4oFtzgg1RBCDdIeL/WocJA+GCgMAgecAsMTm4JqIYJBnTBiCLYkuvWQ4MelMMEIxqSe6LDWNRAjS5YYIYU8YiHj29DDRQwQINcmKBHL+MtmaCEDUYoYIUVDZCqgQpq2FDRDPiDmFQRaqDBOCjKeds1W5EKMcSwogeWAzCuaEUsrNCkgdjwnligghgVkKMUcljQBXtCe8CALHdMmqyHAhYegFEVQbr3G+5S09CCbiQh8emSJehCPKRoq7zw1SEPtUgTxlcnVbBDLzfLRpmidNwibR5MMGPs+LHUkiLIIHm4bCLUQg0FRPyuqxIWmKCFAj3s2hzYYYNaZlClhkO1031FNezoRmwAqqfi5rRXOqCU0a1QwIaxMOcWC6AR++1956f1/zPIkK18inHOPEQXAg==';
  var SERIF = '"NP Fraunces", Georgia, serif';
  var B = window.NPSpring, f = B.f, PW = 188, PH = 108;
  // Points round a rounded rectangle, clockwise from the top middle, evenly spaced; the vine weaves by `wob`.
  function ring(inset, r, n, wob, waves) {
    var w = PW - 2 * inset, h = PH - 2 * inset, a = w / 2 - r, b = h - 2 * r, q = Math.PI * r / 2, P = 2 * (w - 2 * r) + 2 * b + 4 * q, out = [], i;
    for (i = 0; i <= n; i++) {
      var s = (i % n) / n * P, x, y, t, k, c, d = Math.sin(i / n * Math.PI * 2 * waves) * wob, L = PW - inset, R = PH - inset;
      var seg = [a, q, b, q, 2 * a, q, b, q, a]; for (k = 0; k < 8 && s > seg[k]; k++) s -= seg[k];
      if (k % 2) { c = [[L - r, inset + r], [L - r, R - r], [inset + r, R - r], [inset + r, inset + r]][(k - 1) / 2]; t = (k - 1) / 2 * 90 + s / q * 90; x = c[0] + r * Math.sin(t * Math.PI / 180); y = c[1] - r * Math.cos(t * Math.PI / 180); }
      else { t = k / 2 * 90; if (k === 0) { x = PW / 2 + s; y = inset; } else if (k === 2) { x = L; y = inset + r + s; } else if (k === 4) { x = L - r - s; y = R; } else if (k === 6) { x = inset; y = R - r - s; } else { x = inset + r + s; y = inset; } }
      x -= Math.sin(t * Math.PI / 180) * -d; y -= Math.cos(t * Math.PI / 180) * d; out.push({ x: x, y: y, a: t });
    }
    return out;
  }
  function plate() {
    var pts = ring(10, 13, 480, 1.1, 12), s = '', i, p, R = B.rng(63), pet = '';
    for (i = 0; i < 12; i++) { p = pts[i * 40]; var big = i % 3 === 0;
      s += '<g transform="translate(' + f(p.x) + ' ' + f(p.y) + ')rotate(' + (i * 30 + (i * 17) % 24 - 12) + ')scale(' + (big ? 1.18 : .86) + ')"><g class="spf" data-h="' + i + '"><g class="spt">' + B.use('stp', 'f' + i % 4, 0, 0, 0, 1) + '</g></g></g>'; }
    for (i = 0; i < 34; i++) pet += '<g transform="translate(' + f(8 + R() * (PW - 16)) + ' 0)"><path class="spp" style="--x:' + f((R() - .5) * 26) + 'px;--r:' + Math.round(200 + R() * 420) + 'deg;animation-duration:' + f(3 + R() * 1.8) + 's;animation-delay:' + f(R() * 3) + 's" d="M0 0C-1.6 -1 -1.5 -2.7 0 -3.3C1.5 -2.7 1.6 -1 0 0Z" fill="' + ['#f3a9bd', '#fbd3dd', '#f7e3e6', '#e98aa6'][i % 4] + '" stroke="#c8627f" stroke-opacity=".5" stroke-width=".12"/></g>';
    return '<svg class="sptd" aria-hidden="true" viewBox="0 0 ' + PW + ' ' + PH + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><defs>' + B.defs('stp') +
      '<radialGradient id="stF" cx=".45" cy=".38" r=".75"><stop offset="0" stop-color="#fffdf4"/><stop offset=".62" stop-color="#fbf5e1"/><stop offset="1" stop-color="#e6e8c6"/></radialGradient>' +
      '<linearGradient id="stR" x2="1" y2="1"><stop offset="0" stop-color="#a9c795"/><stop offset=".5" stop-color="#6f9a6b"/><stop offset="1" stop-color="#456f4c"/></linearGradient><clipPath id="stC"><rect x="4" y="4" width="' + (PW - 8) + '" height="' + (PH - 8) + '" rx="10"/></clipPath></defs>' +
      '<rect width="' + PW + '" height="' + PH + '" rx="13" fill="url(#stR)"/><rect x="2.7" y="2.7" width="' + (PW - 5.4) + '" height="' + (PH - 5.4) + '" rx="10.6" fill="#3d6545"/><rect x="3.2" y="3.2" width="' + (PW - 6.4) + '" height="' + (PH - 6.4) + '" rx="10.2" fill="url(#stF)"/>' +
      '<g class="spv">' + B.vine(pts, { id: 'stp', seed: 19, step: 7, leaf: 5, w: .62, buds: 5, bud: .7 }) + '</g><g class="spfs">' + s + '</g><g clip-path="url(#stC)">' + pet + '</g></svg>';
  }

  // Digital: numerals grown from a stem. Each is a centre line in a 22 x 38 box.
  var SIX = 'M17.8 6.2C16 3.6 13.8 2.6 11.6 2.6C5.6 2.6 2.8 10 2.8 21C2.8 30 5.8 35.4 11 35.4C16 35.4 19.2 31.4 19.2 25.4C19.2 19.6 16 15.8 11.4 15.8C7 15.8 3.8 19 2.9 23.5',
    LINE = ['M11 2.6C3.6 2.6 2.8 11 2.8 19S3.6 35.4 11 35.4S19.2 27 19.2 19S18.4 2.6 11 2.6Z', 'M5.4 9C9 7.6 11.5 5.4 12.6 2.8V35.4', 'M3.4 11C3.4 5.4 7 2.6 11 2.6C15.6 2.6 18.8 5.6 18.8 10.4C18.8 18 7 25 3.4 35.2H19.4',
      'M3.8 8C5 4.4 8 2.6 11 2.6C15.4 2.6 18.2 5.4 18.2 10C18.2 14.8 14.8 17.6 9.6 17.6C15.6 17.6 19.2 21 19.2 26.4C19.2 32 15.6 35.4 10.8 35.4C6.8 35.4 3.8 33.2 2.8 29.2', 'M15 35.4V2.8L2.6 25.6H20',
      'M17.8 2.6H5.8L4.6 16.6C6.4 14.6 8.6 13.8 11 13.8C16 13.8 19.2 18 19.2 24.4C19.2 31.2 15.8 35.4 10.6 35.4C6.8 35.4 3.8 33.2 2.8 29.6', SIX, 'M2.8 2.6H19.2C13 12 9 23 8 35.4',
      'M11 17.6C6.6 17.6 4 14.6 4 10C4 5.4 6.8 2.6 11 2.6C15.2 2.6 18 5.4 18 10C18 14.6 15.4 17.6 11 17.6C5.8 17.6 2.8 21 2.8 26.4C2.8 32 6 35.4 11 35.4C16 35.4 19.2 32 19.2 26.4C19.2 21 16.2 17.6 11 17.6', SIX];
  // where each numeral's blossom sits (share of the line) and which leaves to skip there
  var BLOOM = [.62, 0, 0, 0, .52, 0, 0, 0, .5, 0], cache = {};
  function digit(n) {
    if (cache[n]) return cache[n];
    var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', LINE[n]);
    var L = e.getTotalLength(), s = '', i, m = Math.round(L / 8.5), d = '<path pathLength="1" class="sdl" d="' + LINE[n] + '" fill="none" stroke-linecap="round" stroke-linejoin="round" ';
    for (i = 1; i < m; i++) { var u = i / m; if (Math.abs(u - BLOOM[n]) < .06) continue; var p = e.getPointAtLength(u * L), q = e.getPointAtLength(Math.min(L, u * L + .4)), a = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI, sd = i % 2 ? 1 : -1, na = (a + sd * 90) * Math.PI / 180;
      s += B.use('std', i % 3 ? 'lb' : 'la', p.x + Math.cos(na) * 1.5, p.y + Math.sin(na) * 1.5, a + sd * 44, .46); }
    var b = e.getPointAtLength(BLOOM[n] * L), g = s + d + 'stroke="#17311f" stroke-width="5.3"/>' + d + 'stroke="url(#stS)" stroke-width="4.5"/>' + d + 'stroke="#9cc486" stroke-opacity=".55" stroke-width=".55" transform="translate(-1.1 -.7)"/>' + B.use('std', 'f' + [0, 3, 1, 2, 0, 1, 2, 0, 3, 1][n], b.x, b.y, n * 31, .74);
    return (cache[n] = n === 9 ? '<g transform="rotate(180 11 19)">' + g + '</g>' : g);
  }
  var VX = 6, VW = 124;   // the minute vine under the time
  function growPts() { var o = [], i; for (i = 0; i <= 120; i++) { var x = VX + VW * i / 120; o.push({ x: x, y: 47.6 + 1.1 * Math.sin(i / 120 * 34), a: 0 }); } return o; }
  function digitalFace() {
    var g = growPts(), d = g.map(function (p, i) { return (i ? 'L' : 'M') + f(p.x) + ' ' + f(p.y); }).join(''), lv = '', i;
    for (i = 3; i < 60; i += 2) { var p = g[i * 2], sd = i % 4 === 1 ? 1 : -1; lv += '<g class="sgl" data-s="' + i + '" transform="translate(' + f(p.x) + ' ' + f(p.y) + ')rotate(' + sd * 42 + ')"><use href="#stdl' + (i % 3 ? 'b' : 'a') + '" transform="scale(.36)"/></g>'; }
    function col(y, k) { return '<g transform="translate(56.4 ' + y + ')scale(.62)"><g class="spc">' + B.use('std', 'f' + k, 0, 0, 12, 1) + '</g></g>'; }
    return '<div class="spd"><svg aria-hidden="true" viewBox="-1 -2 138 55"><defs>' + B.defs('std') + '<linearGradient id="stS" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="14" y2="38"><stop offset="0" stop-color="#47794f"/><stop offset=".5" stop-color="#2f5c3c"/><stop offset="1" stop-color="#1f3f2a"/></linearGradient></defs>' +
      '<g class="sdw"><g class="sds">' + [0, 26.5, 64, 90.5].map(function (x, i) { return '<g class="sdg" data-d="' + i + '" transform="translate(' + (x + 1) + ' 0)"></g>'; }).join('') + '</g>' + col(13, 0) + col(26, 1) +
      '<text class="sap" data-ap="1" x="117.5" y="36.8"></text></g>' +
      '<path d="' + d + '" fill="none" stroke="#4c7d47" stroke-opacity=".2" stroke-width=".7" stroke-linecap="round"/><path class="sgv" pathLength="60" d="' + d + '" fill="none" stroke="#4c7d47" stroke-width=".95" stroke-linecap="round"/>' + lv + '<g class="sgh">' + B.use('std', 'f0', 0, 0, 0, .5) + '</g></svg><div class="sdt" data-date="1"></div></div>';
  }
  var G = growPts();
  function tickDigital(d) {   // the vine under the time grows a leaf at a time through each minute, a blossom at its tip
    var root = document.querySelector('#timeface .spd'), s = d.getSeconds(); if (!root) return;
    var v = root.querySelector('.sgv'); v.style.strokeDasharray = s + ' 60'; v.style.opacity = s ? 1 : 0;
    root.querySelectorAll('.sgl').forEach(function (l) { l.classList.toggle('on', +l.getAttribute('data-s') <= s); });
    root.querySelector('.sgh').setAttribute('transform', 'translate(' + f(G[s * 2].x) + ' ' + f(G[s * 2].y) + ')rotate(' + s * 12 + ')');
  }

  // Flip: the app's own flip cards, recoloured: leaf green flaps, cream serif figures, a pressed sprig in the corner.
  var sprig = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><g fill="none" stroke="#b9d69c" stroke-opacity=".26" stroke-width=".8" stroke-linecap="round"><path d="M2 38C10 26 18 18 36 6"/>' +
    [[8, 30, -95], [14, 23, 8], [15, 22.5, -88], [21, 17, 14], [23, 15.5, -80], [29, 11, 20]].map(function (l) { return '<path transform="translate(' + l[0] + ' ' + l[1] + ')rotate(' + l[2] + ')" d="M0 0C3 -4 8 -4 12 0C8 4 3 4 0 0ZM0 0H10"/>'; }).join('') + '</g></svg>') + '")';
  function icon(k) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5.6 -5.6 11.2 11.2"><defs>' + B.defs('i') + '</defs>' + B.use('i', 'f' + k, 0, 0, 10, 1) + '</svg>') + '")'; }

  // .sptd = the plate, so these rules only touch the two time faces. The keyframes are the dial's (CSS above).
  var F = 'html.face-spring-flip ', D = 'html.face-spring-digital ';
  var PLATE_CSS =
    '@font-face { font-family: "NP Fraunces"; font-weight: 600 700; src: url(' + FONT + ') format("woff2"); font-display: block; }\n' +
    '.sptd .spv, .sptd .spfs { filter: drop-shadow(0 .5px .5px rgba(50,60,30,.35)); }\n' +
    'html.lite .sptd .spv, html.lite .sptd .spfs { filter: none; }\n' +
    '.sptd .spt, .sptd .spf, .sptd .spp { transform-origin: 0 0; } .sptd .spp { opacity: 0; }\n' +
    'html.ev-hour .sptd .spt, html.ev-half .sptd .spt { animation: spfold .35s ease-in forwards; }\n' +
    'html.clock-ev .sptd .spf.evp .spt { animation: spbloom 1.3s cubic-bezier(.2,.8,.3,1) forwards; }\n' +
    'html.ev-quarter .sptd .spf.evp { animation: sppop 1.2s ease-out; }\n' +
    'html.ev-hour .sptd .spp { animation: spfall 4s linear both; }\n' +
    'html.lite .sptd .spp { animation: none !important; }\n' +
    F + '#aweather, ' + D + '#aweather { color: #2c4a35; text-shadow: none; bottom: 21.5%; font-weight: 600; font-size: calc(var(--art) * .031); max-width: 70%; }\n';
  var FLIP_CSS =
    'html.face-spring-flip.has-wx #timeface { bottom: 10%; }\n' +
    F + '.fl { transform: scale(.84); }\n' +
    F + '.fc { font-family: ' + SERIF + '; font-weight: 600; font-size: calc(var(--art) * .218); color: #fbf5e1; font-variant-numeric: lining-nums tabular-nums; filter: drop-shadow(0 calc(var(--art) * .007) calc(var(--art) * .009) rgba(30,50,30,.5)); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(#4f8156, #34633f); box-shadow: inset 0 calc(var(--art) * .003) 0 rgba(210,232,185,.55); }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: ' + sprig + ' left bottom / auto 100% no-repeat, linear-gradient(#2a5236, #1b3a25); }\n' +
    F + '.fc::after { background: #142a1b; height: calc(var(--art) * .0042); }\n' +
    F + '.fc::before { content: ""; position: absolute; z-index: 6; left: calc(var(--art) * -.004); right: calc(var(--art) * -.004); top: 50%; height: calc(var(--art) * .02); margin-top: calc(var(--art) * -.01); border-radius: 3px; background: linear-gradient(90deg, #f0c25a, #a8741a) left / calc(var(--art) * .008) 100% no-repeat, linear-gradient(90deg, #f0c25a, #a8741a) right / calc(var(--art) * .008) 100% no-repeat; }\n' +
    F + '.fc.fapc { font-family: inherit; font-weight: 700; font-size: calc(var(--art) * .046); color: #fbdc74; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: linear-gradient(#2a5236, #1b3a25); }\n' +
    F + '.fcol { padding: 0; gap: calc(var(--art) * .036); } ' + F + '.fcol i { width: calc(var(--art) * .036); height: calc(var(--art) * .036); border-radius: 0; box-shadow: none; background: ' + icon(0) + ' center / contain no-repeat; } ' + F + '.fcol i + i { background-image: ' + icon(1) + '; }\n' +
    'html.lite.face-spring-flip .fc { filter: none; }\n';
  var DIGITAL_CSS =
    'html.face-spring-digital.has-wx #timeface { bottom: 10.5%; } .spd { width: 61%; text-align: center; } .spd svg { display: block; width: 100%; overflow: visible; }\n' +
    '.sds { filter: drop-shadow(0 .5px .45px rgba(40,55,30,.35)); }\n' +
    '.sdl { stroke-dasharray: 1; animation: sgrow 1.1s ease-out; } .sdg use { animation: spop .5s .6s ease-out backwards; }\n' +
    '@keyframes sgrow { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } } @keyframes spop { from { opacity: 0; } }\n' +
    '.sap { font: 700 7.2px ' + SERIF + '; fill: #2c5238; letter-spacing: .3px; }\n' +
    '.spc { transform-origin: 0 0; animation: scol 2s ease-in-out infinite; } @keyframes scol { 50% { transform: scale(1.14) rotate(8deg); } }\n' +
    '.sgl use { transition: opacity .5s; opacity: 0; } .sgl.on use { opacity: 1; }\n' +
    '.sdt { font-family: ' + SERIF + '; font-weight: 600; font-size: calc(var(--art) * .035); color: #2c4a35; margin-top: calc(var(--art) * -.002); }\n' +
    '#timeface.h1 .sdw { transform: translate(-9px, 0); }\n' +   // a one-figure hour: keep the time centred
    'html.light .spc { animation: none; } html.lite .sds { filter: none; } html.lite .spc, html.lite .sdl, html.lite .sdg use { animation: none; } html.lite .sgl use { transition: none; }\n';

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
  NPFace.register('spring-flip', { dial: plate, css: PLATE_CSS + FLIP_CSS, chimes: chimes });
  NPFace.register('spring-digital', { dial: plate, face: digitalFace, digit: digit, tick: tickDigital, css: DIGITAL_CSS, chimes: chimes });
})();
