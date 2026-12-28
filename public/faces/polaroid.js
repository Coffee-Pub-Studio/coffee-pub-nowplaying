// Clock faces: Polaroid. A page of a photo album: black paper in a cream card edge, with twelve small instant prints for the
// hours, their numbers written by hand on the white border. 'polaroid' has hands over a round photograph that changes with the
// hour; 'polaroid-flip' has four prints that make up one wide picture; 'polaroid-digital' has figures cut out of a photograph.
// The pictures are the person's own photos, or the art or album covers picked for the screen (K.prints): twelve of them, one for each hour,
// with this hour's shown large. An hour that has passed gets a new photo. Without photos they are NPSnap's twelve drawn ones.
// On a chime the prints go milky, then come up again one by one with the notes. Needs scenes/snapshots.js (NPSnap).
(function () {
  'use strict';
  var N = window.NPSnap, HAND = '"NP Snap Hand", "Kalam", "Segoe Print", "Bradley Hand", cursive', A = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  function f(n) { return Math.round(n * 100) / 100; }
  function at(r, d) { d *= Math.PI / 180; return [50 + r * Math.sin(d), 50 - r * Math.cos(d)]; }
  var TILT = [-3, 5, -6, 4, 7, -5, 3, -7, 5, -4, 6, -5];
  var DEFS = '<linearGradient id="snCd" x2=".35" y2="1"><stop offset="0" stop-color="#fdfbf5"/><stop offset=".6" stop-color="#f0ebe0"/><stop offset="1" stop-color="#dfd8c8"/></linearGradient><linearGradient id="snMk" x2=".7" y2="1"><stop offset="0" stop-color="#a9b7ae"/><stop offset=".5" stop-color="#8fa39c"/><stop offset="1" stop-color="#b3b7a2"/></linearGradient><linearGradient id="snSh" x2=".8" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>';

  // ---- the pictures ----
  // PIX.st: 'wait' = still asking (the prints stay milky) | 'mine' = the person's photos, pics[hour] = { id, wide, uri } | 'drawn'.
  // Photos are cut down to the size shown and kept as data URIs, so a large original isn't held in memory.
  var PIX = { set: null, st: '', pics: [] }, BIG = { key: '', uri: '', busy: '' };
  var MILKY = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" preserveAspectRatio="none"><linearGradient id="a" x2=".7" y2="1"><stop stop-color="#a9b7ae"/><stop offset=".5" stop-color="#8fa39c"/><stop offset="1" stop-color="#b3b7a2"/></linearGradient><path fill="url(#a)" d="M0 0h10v10H0z"/></svg>');
  // calm: a bright picture is taken down a little, so the white figures of the Flip cards read over it.
  function crop(im, w, h, calm) {
    var c = N.canvas(w, h), g = c.getContext('2d'), k = Math.max(w / im.naturalWidth, h / im.naturalHeight), W = im.naturalWidth * k, H = im.naturalHeight * k;
    g.imageSmoothingQuality = 'high'; g.drawImage(im, (w - W) / 2, (h - H) * .4, W, H);
    if (calm) {
      var t = N.canvas(16, 6), q = t.getContext('2d'), d, i, s = 0; q.drawImage(c, 0, 0, 16, 6); d = q.getImageData(0, 0, 16, 6).data; for (i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
      s /= 96; if (s > 140) { g.fillStyle = 'rgba(16,18,26,' + (1 - 140 / s).toFixed(2) + ')'; g.fillRect(0, 0, w, h); }
    }
    return c.toDataURL('image/jpeg', .86);
  }
  function small(h) { return PIX.st === 'drawn' ? N.uri(h, 168, 142) : (PIX.pics[h] && PIX.pics[h].uri) || MILKY; }
  // Put hour h's picture in its print, and let it come up.
  function put(h) {
    var im = document.getElementById('sni' + h), m = document.getElementById('snm' + h), u = small(h); if (!im) return;
    im.setAttribute('href', u); if (u === MILKY || !m) return;
    m.classList.remove('snnew'); void m.getBoundingClientRect(); m.classList.add('snnew'); setTimeout(function () { m.classList.remove('snnew'); }, 2400);
  }
  function putAll() { for (var h = 0; h < 12; h++) put(h); }
  function keep(p) { var o = { id: p.id, wide: p.w >= p.h, uri: crop(p.img, 220, 186) }; p.done(); return o; }
  // Ask for photos when the set is new, and again each minute while there are none.
  function photos(K) {
    var set = K.prints, me; if (!window.NPPhotos) { PIX.st = 'drawn'; return; } if (!set) { PIX.st = PIX.st || 'wait'; return; }
    if (PIX.set === set && !(PIX.st === 'drawn' && Date.now() > PIX.again)) return;
    if (PIX.set !== set) { PIX = { set: set, st: 'wait', pics: [] }; putAll(); }
    me = PIX; me.again = Infinity; var h0 = new Date().getHours() % 12, n = 0;   // this hour's comes first
    setTimeout(function () { if (me === PIX && me.st === 'wait') { me.st = 'drawn'; putAll(); } }, 8000);
    NPPhotos.feed(set).some(12, 320, function (p) {
      if (me !== PIX) { p.done(); return false; }
      if (me.st !== 'mine') { me.st = 'mine'; putAll(); }
      var h = (h0 + n++) % 12; me.pics[h] = keep(p); put(h);
    }).catch(function () {}).then(function () {
      if (me !== PIX) return; me.full = n > 0;
      if (!n) { me.again = Date.now() + 60000; if (me.st !== 'drawn') { me.st = 'drawn'; putAll(); } return; }
      for (var i = n; i < 12; i++) { me.pics[(h0 + i) % 12] = me.pics[(h0 + i - n) % 12]; put((h0 + i) % 12); }   // fewer than twelve: they go round again
    });
  }
  // An hour has passed: a new photo for it, one that isn't on the page.
  function renew(h) {
    var me = PIX, F = NPPhotos.feed(PIX.set), on = {}; PIX.pics.forEach(function (p) { on[p.id] = true; });
    F.some(1, 320, function (p) { if (me !== PIX) { p.done(); return; } me.pics[h] = keep(p); put(h); }, on).catch(function () {}).then(function () {
      if (me === PIX && !F.list.length && F.status !== 'error') PIX.set = null;   // the photos were taken away: ask again
    });
  }
  // This hour's picture, large: { key, uri }, or null while it is on its way. The wide clocks take the next photo that is
  // wider than tall, because a tall one would lose most of itself.
  function large(h, wide) {
    if (PIX.st === 'drawn') return { key: 'd' + h, uri: wide ? N.uri(h, 1200, 390) : N.uri(h, 720, 720) };
    var p = PIX.pics[h], i, key; if (!p || (wide && !p.wide && !PIX.full)) return null;
    if (wide) for (i = 0; i < 12; i++) if (PIX.pics[(h + i) % 12].wide) { p = PIX.pics[(h + i) % 12]; break; } else if (i === 11) p = PIX.pics[h];
    key = p.id + (wide ? '|w' : ''); if (BIG.key === key) return BIG; if (BIG.busy === key) return null;
    BIG.busy = key;
    function got(u) { if (BIG.busy === key) BIG = { key: key, uri: u, busy: '' }; }
    NPPhotos.feed(PIX.set).get(p.id, wide ? 1280 : 960).then(function (q) { var u = wide ? crop(q.img, 1200, 390, true) : crop(q.img, 720, 720); q.done(); got(u); }).catch(function () { got(p.uri); });
    return null;
  }

  // Hour h as a print w wide, centred on (x, y).
  function print(h, x, y, w) {
    var H = w * 1.2, b = w * .075, pw = w - 2 * b, ph = w * .72, l = -w / 2, t = -H / 2;
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><g data-h="' + h + '" class="snh"><g transform="rotate(' + TILT[h] + ')">' +
      '<rect x="' + f(l - w * .015) + '" y="' + f(t + w * .02) + '" width="' + f(w * 1.03) + '" height="' + f(H * 1.03) + '" rx=".3" fill="#000" fill-opacity=".28"/><rect x="' + f(l) + '" y="' + f(t) + '" width="' + w + '" height="' + f(H) + '" rx=".16" fill="url(#snCd)"/>' +
      '<image id="sni' + h + '" href="' + small(h) + '" x="' + f(l + b) + '" y="' + f(t + b) + '" width="' + f(pw) + '" height="' + f(ph) + '" preserveAspectRatio="none"/><rect id="snm' + h + '" class="snm" x="' + f(l + b) + '" y="' + f(t + b) + '" width="' + f(pw) + '" height="' + f(ph) + '" fill="url(#snMk)"/><rect x="' + f(l + b) + '" y="' + f(t + b) + '" width="' + f(pw) + '" height="' + f(ph) + '" fill="url(#snSh)" stroke="#3c3428" stroke-opacity=".35" stroke-width=".12"/>' +
      '<text x="0" y="' + f(t + H - w * .055) + '" font-size="' + f(w * .4) + '" text-anchor="middle" class="snn">' + (h || 12) + '</text></g></g></g>';
  }
  var CUR = '', WIDE = false, HOUR = -1;
  // The picture for this hour. The old one stays underneath while the new one comes up.
  function tick(d, K) {
    var h = d.getHours() % 12, box = document.querySelector('#dial .sncur'); if (!box && !WIDE) return;
    photos(K); if (HOUR !== h) { if (HOUR >= 0 && PIX.st === 'mine' && PIX.full) renew(HOUR); HOUR = h; }
    var pic = large(h, WIDE);
    if (WIDE) {
      var r = document.getElementById('timeface'), none = r && !r.style.getPropertyValue('--sn'); if (!r || (!pic && !none)) return; pic = pic || { key: 'milk', uri: MILKY };
      if (CUR !== pic.key || none) { CUR = pic.key; r.style.setProperty('--sn', 'url("' + pic.uri + '")'); var im = document.getElementById('snwide'); if (im) im.setAttribute('href', pic.uri); } return;
    }
    if (!pic || box.getAttribute('data-k') === pic.key) return; var first = !box.hasAttribute('data-k') && PIX.st === 'drawn', n = document.createElement('i'); box.setAttribute('data-k', pic.key);
    n.style.backgroundImage = 'url("' + pic.uri + '")'; if (!first) n.className = 'snin'; box.appendChild(n); if (!first) setTimeout(function () { while (box.children.length > 1) box.removeChild(box.firstChild); }, 5000);
  }

  // ---- the round page ----
  function dial() {
    var s = '', i, w = .3; for (i = 0; i < 60; i++) { var a = at(33.1, i * 6), b = at(i % 5 ? 34 : 34.5, i * 6); s += 'M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]); }
    WIDE = false;
    return '<div class="snd1"><i class="snrim"></i><i class="snpg"></i><i class="snring"></i><div class="sncur"></div><i class="snmilk"></i><i class="sngl"></i><svg viewBox="0 0 100 100"><path d="' + s + '" stroke="#f3ecdc" stroke-opacity=".7" stroke-width="' + w + '" stroke-linecap="round"/></svg></div>';
  }
  function hand(id, tip, w0, w1) {   // a strip cut from print card
    var p = 'M' + f(50 - w0) + ' 58L' + f(50 - w1) + ' ' + (tip + 1.4) + 'L50 ' + tip + 'L' + f(50 + w1) + ' ' + (tip + 1.4) + 'L' + f(50 + w0) + ' 58Z';
    return '<g id="' + id + '" class="hand"><path d="' + p + '" fill="#000" fill-opacity=".3" transform="translate(.35 .5)"/><path d="' + p + '" fill="#fbf8f0" stroke="#17130f" stroke-width=".85" stroke-linejoin="round" paint-order="stroke"/><path d="M50 ' + (tip + .4) + 'L' + f(50 + w1 - .12) + ' ' + (tip + 1.5) + 'L' + f(50 + w0 - .12) + ' 57.8H50Z" fill="#d5ccba"/></g>';
  }
  function analog(K) {
    photos(K);
    var s = '<defs>' + DEFS + '<radialGradient id="snPn" cx=".34" cy=".28" r=".8"><stop offset="0" stop-color="#ffb3a0"/><stop offset=".35" stop-color="#e2492f"/><stop offset="1" stop-color="#8c1d10"/></radialGradient></defs>', i;
    for (i = 0; i < 12; i++) { var p = at(41.05, i * 30); s += print(i, p[0], p[1], 10.4); }
    return s + '<g class="hlow">' + hand('hhour', 27, 1.75, 1.25) + hand('hmin', 17.5, 1.35, .85) + '</g><g class="hhigh"><g id="hsec" class="hand"><path d="M50 60V17.4" stroke="#17130f" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/><path d="M50 60V17.4" stroke="#ef5236" stroke-width=".58" stroke-linecap="round"/></g></g>' +
      '<g id="snpin"><circle cx="50.5" cy="51" r="2.7" fill="#000" fill-opacity=".35"/><circle cx="50" cy="50" r="2.6" fill="url(#snPn)"/><circle cx="50" cy="50" r="1.5" fill="#f0664b" stroke="#a3281a" stroke-width=".2"/><ellipse cx="49.5" cy="49.4" rx=".6" ry=".4" fill="#fff" fill-opacity=".75"/></g>';
  }

  // ---- the wide page (188 x 108) for flip and digital ----
  var AT = [[94, 11.6], [138, 11.6], [175.6, 21], [175.6, 54], [175.6, 87], [138, 96.4], [94, 96.4], [50, 96.4], [12.4, 87], [12.4, 54], [12.4, 21], [50, 11.6]];
  function plate(K) { var s = '', i; WIDE = true; CUR = ''; photos(K); for (i = 0; i < 12; i++) s += print(i, AT[i][0], AT[i][1], 13.6); return '<div class="snd2"><i class="snrim"></i><i class="snpg"></i><svg viewBox="0 0 188 108"><defs>' + DEFS + '</defs>' + s + '</svg></div>'; }

  // ---- digital: figures cut from this hour's photograph ----
  var X = [0, 28.5, 70, 98.5];
  function face() {
    return '<div class="sndg"><svg viewBox="-17 -3 162 53" aria-hidden="true"><defs>' + X.map(function (x, i) { return '<pattern id="snP' + i + '" patternUnits="userSpaceOnUse" x="' + -x + '" y="0" width="127" height="41.3"><use href="#snwide"/></pattern>'; }).join('') + '<image id="snwide" width="127" height="41.3" preserveAspectRatio="none"/></defs><g class="snrow">' +
      X.map(function (x, i) { return '<g transform="translate(' + x + ' 0)rotate(' + [-2, 1.6, -1.4, 2.2][i] + ' 14 20)"><g data-d="' + i + '" class="snf snf' + i + '"></g></g>'; }).join('') + '<g class="sncol"><rect x="60.8" y="11.4" width="4.8" height="4.8" rx=".5" transform="rotate(8 63 14)"/><rect x="60.8" y="24" width="4.8" height="4.8" rx=".5" transform="rotate(-6 63 26)"/></g><text class="snap" data-ap="1" x="129.5" y="35.4"></text></g>' +
      // a white pencil line drawn through each minute
      '<path class="snpc0" d="' + LINE + '"/><path class="snpc" pathLength="60" d="' + LINE + '"/></svg><div class="snct"><span data-date="1"></span></div></div>';
  }
  var LINE = 'M4 46.2C14 44.9 22 46.9 33 46S52 45 63 46.1S82 46.8 92 45.7S112 45.5 121 46.3';
  function digit(n) { var t = function (c) { return '<text x="14" y="36" text-anchor="middle" class="' + c + '">' + n + '</text>'; }; return t('sns') + t('sne') + t('snp') + t('snm snk'); }
  function sweep(d, K) { tick(d, K); var p = document.querySelector('#timeface .snpc'); if (p) p.style.strokeDashoffset = 60 - d.getSeconds() * 60 / 59; }

  var CORE = N.fonts + '.snd1, .snd2, .sncur { position: absolute; inset: 0; } .snd1 i, .snd2 i { position: absolute; inset: 0; } .snd1 svg, .snd2 svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n' +
    '.snn { font-family: ' + HAND + '; font-weight: 700; fill: #2a2c3e; } .snm { opacity: 0; } .snm.snnew { animation: snup 2.2s cubic-bezier(.4,0,.5,1) both; } .sncur { background: ' + N.MILK + '; }\n' +
    '.snrim { background: linear-gradient(150deg, #f7f1e2, #e4dac3 50%, #c9bc9f); box-shadow: 0 ' + A(.004) + ' ' + A(.01) + ' #0007, 0 ' + A(.014) + ' ' + A(.035) + ' #0008; }\n' +
    '.snpg { background: linear-gradient(150deg, rgba(255,240,214,.1), rgba(255,240,214,0) 45%, rgba(0,0,0,.28)), ' + N.paper() + ' 0 0 / ' + A(.28) + ' ' + A(.28) + ', #26262a; box-shadow: 0 0 0 ' + A(.0012) + ' #0006; }\n' +
    // chime: every print goes milky at the start, then #snm<h> brings each one up on its note while the print is lifted
    'html.ev-hour .snm, html.ev-half .snm { animation: snraw .45s ease-out both; } @keyframes snraw { to { opacity: 1; } }\nhtml.clock-ev .snm.evp { animation: snup 2.2s cubic-bezier(.4,0,.5,1) both; } @keyframes snup { 0% { opacity: 1; } 100% { opacity: 0; } }\n' +
    '@keyframes snslow { 0% { opacity: 0; } 7% { opacity: .96; } 30% { opacity: .86; } 85%, 100% { opacity: 0; } }\n.snh { transform-box: fill-box; transform-origin: 50% 50%; } .snh.evp { animation: snlift 1s cubic-bezier(.3,0,.3,1); } @keyframes snlift { 0%, 100% { transform: none; } 24% { transform: scale(1.2) rotate(-6deg); } 55% { transform: scale(1.13) rotate(5deg); } 80% { transform: scale(1.02) rotate(-1deg); } }\n' +
    '#snpin { transform-origin: 50px 50px; } #snpin.evp { animation: snpress .5s ease-out; } @keyframes snpress { 30% { transform: scale(1.35); } }\n';
  var R1 = 'html.face-polaroid ', ROUND = R1 + '#dial { inset: 1%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; } ' + R1 + '#analog { inset: 1%; width: 98%; height: 98%; }\n.snd1 i, .sncur { border-radius: 50%; }\n' +
    '.snd1 .snpg { inset: 1.1%; } .snd1 .snring { inset: 18.4%; background: linear-gradient(150deg, #fbf8f0, #e2dac8); box-shadow: 0 ' + A(.003) + ' ' + A(.008) + ' #0009; } .snd1 .sncur, .snd1 .snmilk, .snd1 .sngl { inset: 19.6%; }\n' +
    '.sncur i { background: #56635e center / cover; box-shadow: none; } .sncur i.snin { animation: snin 4s ease-in-out both; } @keyframes snin { from { opacity: 0; } }\n' +
    // a stop darker towards the middle, so cream hands and white text read over noon as well as midnight
    '.sngl { background: linear-gradient(150deg, rgba(255,255,255,.2), rgba(255,255,255,0) 34%), radial-gradient(closest-side, rgba(12,14,20,.42), rgba(12,14,20,.3) 70%, rgba(12,14,20,.38)); box-shadow: inset 0 0 ' + A(.012) + ' #0008; }\n' +
    '.snmilk { background: ' + N.MILK + '; opacity: 0; } html.ev-hour .snmilk { animation: snslow var(--ev-dur, 12s) linear both; } html.ev-half .snmilk { animation: snslow var(--ev-dur, 6s) linear both; }\n' +
    R1 + '#glass { display: none; } ' + R1 + '#aweather { max-width: 44%; top: 27.5%; } ' + R1 + '#digital { top: 61%; }\n' + R1 + '#aweather, ' + R1 + '#digital { color: #fff; font-family: ' + HAND + '; text-shadow: 0 .05em .12em rgba(0,0,0,.7), 0 0 .5em rgba(0,0,0,.6); } ' + R1 + '#digital .ddt { letter-spacing: .03em; text-transform: none; font-size: .74em; opacity: .95; margin-top: .1em; }\n';
  var P = ['flip', 'digital'].map(function (k) { return 'html.face-polaroid-' + k; });
  var PLATE = '.snd2 .snrim { border-radius: ' + A(.02) + '; } .snd2 .snpg { inset: 1.5% .86%; border-radius: ' + A(.013) + '; }\n' +
    P.map(function (p) { return p + '.face-plate #aweather'; }).join(', ') + ' { color: #f6efdf; font-family: ' + HAND + '; font-weight: 700; bottom: 21.2%; font-size: ' + A(.031) + '; max-width: 66%; text-shadow: 0 .06em .2em #000; }\n';
  var F = 'html.face-polaroid-flip ', B = A(.0095), CR = '#f4efe4';
  function pos(i, x) { return F + '.fl > :nth-child(' + i + ') .h { background-position-x: ' + x + '%; }\n'; }
  var FLIP = 'html.face-polaroid-flip.has-wx #timeface { bottom: 10%; }\n' + F + '.fl { transform: scale(.77); }\n' +
    F + '.fc { font-family: "NP Snap Cut", "Arial Black", sans-serif; font-weight: 400; height: ' + A(.27) + '; font-size: ' + A(.185) + '; color: #fff; filter: drop-shadow(0 ' + A(.004) + ' ' + A(.006) + ' #000b); }\n' + F + '.fc:not(.fapc) .h span { line-height: ' + A(.252) + '; height: ' + A(.27) + '; text-shadow: 0 0 ' + A(.004) + ' rgba(10,14,24,.9), 0 0 ' + A(.007) + ' rgba(10,14,24,.75), 0 ' + A(.004) + ' ' + A(.014) + ' rgba(10,14,24,.8); }\n' +
    F + '.fc:not(.fapc) .h { background: ' + CR + ' var(--sn, none) 0 0 / 452% 184% no-repeat; }\n' + pos(1, 1.5) + pos(2, 28) + pos(4, 72) + pos(5, 98.5) +
    // the white border is part of the card: narrow on three sides, deep at the foot
    F + '.fc:not(.fapc) .u, ' + F + '.fc:not(.fapc) .fu { background-position-y: 5%; border-radius: ' + A(.002) + ' ' + A(.002) + ' 0 0; box-shadow: inset 0 ' + B + ' 0 ' + CR + ', inset ' + B + ' 0 0 ' + CR + ', inset calc(' + B + ' * -1) 0 0 ' + CR + '; }\n' +
    F + '.fc:not(.fapc) .l, ' + F + '.fc:not(.fapc) .fb { background-position-y: 78%; border-radius: 0 0 ' + A(.002) + ' ' + A(.002) + '; box-shadow: inset 0 ' + A(-.03) + ' 0 ' + CR + ', inset ' + B + ' 0 0 ' + CR + ', inset calc(' + B + ' * -1) 0 0 ' + CR + '; }\n' +
    F + '.fc::after { background: rgba(12,10,8,.55); height: ' + A(.0026) + '; }\n' + F + '.fc:nth-child(1) { transform: rotate(-1.6deg); } ' + F + '.fc:nth-child(2) { transform: rotate(1.1deg); } ' + F + '.fc:nth-child(4) { transform: rotate(-.9deg); } ' + F + '.fc:nth-child(5) { transform: rotate(1.7deg); }\n' +
    F + '.fc.fapc { height: ' + A(.1) + '; font-family: ' + HAND + '; font-size: ' + A(.05) + '; color: #2a2c3e; transform: rotate(3deg); } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: #faf6ec; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: #eee7d8; } ' + F + '.fc.fapc::after { background: rgba(60,50,36,.3); }\n' +
    F + '.fcol i { background: #f4efe4; border-radius: ' + A(.002) + '; transform: rotate(7deg); }\n' +
    // the four prints come up together through the song
    F + '.fc:not(.fapc) .h::before { content: ""; position: absolute; left: ' + B + '; right: ' + B + '; top: 0; bottom: 0; background: #9fb0a7; opacity: 0; } ' + F + '.fc:not(.fapc) .u::before, ' + F + '.fc:not(.fapc) .fu::before { top: ' + B + '; } ' + F + '.fc:not(.fapc) .l::before, ' + F + '.fc:not(.fapc) .fb::before { bottom: ' + A(.03) + '; }\n' +
    'html.face-polaroid-flip.ev-hour .fc .h::before { animation: snslow var(--ev-dur, 12s) linear both; } html.face-polaroid-flip.ev-half .fc .h::before { animation: snslow var(--ev-dur, 6s) linear both; }\nhtml.lite.face-polaroid-flip .fc { filter: none; }\n';
  var DIG = 'html.face-polaroid-digital.has-wx #timeface { bottom: 13%; }\n.sndg { width: 71%; } .sndg svg { display: block; width: 100%; overflow: visible; } .snf text { font: 400 45px "NP Snap Cut", "Arial Black", sans-serif; stroke-linejoin: round; paint-order: stroke; }\n' +
    '.sns { fill: #000; stroke: #000; stroke-width: 5.4px; opacity: .42; transform: translate(.5px, 1px); } .sne { fill: #f8f4ea; stroke: #f8f4ea; stroke-width: 4.4px; } .snk { fill: url(#snMk); } ' + X.map(function (x, i) { return '.snf' + i + ' .snp { fill: url(#snP' + i + '); }'; }).join(' ') + '\n' +
    '.snap { font: 700 9px ' + HAND + '; fill: #f6efdf; } .sncol rect { fill: #f8f4ea; } #timeface.h1 .snrow { transform: translate(-14.5px, 0); }\n.snpc, .snpc0 { fill: none; stroke: #f3ecdc; stroke-width: .75; stroke-linecap: round; } .snpc0 { stroke-opacity: .2; } .snpc { stroke-dasharray: 60 61; stroke-opacity: .9; }\n' +
    'html.face-polaroid-digital.ev-hour .snk, html.face-polaroid-digital.ev-half .snk { animation: snslow var(--ev-dur, 12s) linear both; }\n' +
    '.snct { display: flex; justify-content: center; gap: .7em; font: 700 ' + A(.034) + '/1.25 ' + HAND + '; color: #f6efdf; margin-top: ' + A(.004) + '; white-space: nowrap; text-shadow: 0 .06em .2em #000; }\n';

  // The chime: a guitar on the porch, going through a box of pictures. An original tune; each print is put down on its note.
  function chimes(C) {
    function put(s, t, h) { s.hit(Math.max(0, t - .05), 'card', .1, .1); s.cue(t, '#snm' + h); }
    function pick(s, t, n, len, v, c) { s.note(t, 'guitar', n, len, v, c); }
    return {
      hour: function () {
        var s = new C.Seq(), b = .3, z = .9, T = ['B4', 'D5', 'G4', 'A4', 'B4', 'E4', 'G4', 'E5', 'D5', 'C5', 'A4', 'F#4'];
        [['G2', 'D3', 'G3', 'B3'], ['E2', 'B2', 'G3', 'B3'], ['C3', 'G3', 'C4', 'E4'], ['D3', 'A3', 'C4', 'F#3']].forEach(function (c, i) { var t = z + i * 6 * b; pick(s, t, c[0], 2.6, .2); [1, 3, 5].forEach(function (k, j) { pick(s, t + k * b, c[j + 1], 1.5, .1); }); });
        T.forEach(function (n, h) { var t = z + h * 2 * b; pick(s, t, n, 2, .2, h); put(s, t, h); });
        var e = z + 24 * b + .08; ['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4'].forEach(function (n, i) { pick(s, e + i * .055, n, 4, i ? .13 : .2); }); s.cue(e, '#snpin'); return s.done(e + 3.2);
      },
      half: function () { var s = new C.Seq(), z = .5; pick(s, z, 'C3', 2.4, .18); pick(s, z + 1.8, 'G2', 3, .18); [['E4', 0], ['G4', 2], ['E5', 4], ['D5', 6], ['B4', 8], ['G4', 10]].forEach(function (x, i) { var t = z + i * .6; pick(s, t, x[0], 2, .2, x[1]); put(s, t, x[1]); s.cue(t + .3, '#snm' + (x[1] + 1)); pick(s, t + .3, ['C4', 'E4', 'G4', 'B3', 'D4', 'D4'][i], 1.3, .09); }); return s.done(z + 5.6); },
      quarter: function () { var s = new C.Seq(); s.hit(.05, 'card', .1, .1); pick(s, .1, 'G3', 2, .13); pick(s, .1, 'D5', 2, .2, 'pos'); pick(s, .45, 'B4', 2.2, .18); return s.done(2.2); },
      strike: { gap: 1.1, fn: function (s, t) { pick(s, t, 'G2', 2.2, .2, 'hour'); pick(s, t + .02, 'D3', 1.8, .11); s.cue(t, '#snpin'); } }
    };
  }
  NPFace.register('polaroid', { analog: analog, dial: dial, tick: tick, css: CORE + ROUND, chimes: chimes });
  NPFace.register('polaroid-flip', { dial: plate, tick: tick, css: CORE + PLATE + FLIP, chimes: chimes });
  NPFace.register('polaroid-digital', { dial: plate, face: face, digit: digit, tick: sweep, css: CORE + PLATE + DIG, chimes: chimes });
})();
