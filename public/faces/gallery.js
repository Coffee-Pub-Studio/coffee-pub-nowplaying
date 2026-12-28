// Clock faces: Gallery. A picture in a thin black frame and a wide cream mat, like the theme's Gallery Mat. The picture is an oil
// painting that is painted as the hour goes by: a bare canvas with a chalk sketch on the hour, broad strokes in the first
// minutes, the last fine ones just before the next hour, and another painting for each of the twelve hours. Twelve round
// windows cut in the mat hold the painter's colour wheel, one paint for each hour. 'gallery' has hands; 'gallery-flip' has
// cards of mat board with the figures cut out of them; 'gallery-digital' has figures painted with a broad flat brush.
// On a chime the windows are wiped clean and painted again one by one with the notes, and the finished picture is lit.
// The picture can also be the person's own (K.pictures: photos, or a pool of album covers), a new one each hour, painted on the
// same way until it is the photo or the cover itself. The wide clocks take a photo that is wider than tall, or two covers
// side by side. Without any to show they fall back to the oil paintings.
// Needs scenes/atelier.js (NPAtelier).
(function () {
  'use strict';
  var N = window.NPAtelier, FAT = '"NP Atelier Fat", "Bodoni 72", Didot, Georgia, serif', TXT = '"NP Atelier Text", Georgia, "Noto Serif", serif', A = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  function f(n) { return Math.round(n * 100) / 100; }
  function at(r, d) { d *= Math.PI / 180; return [50 + r * Math.sin(d), 50 - r * Math.cos(d)]; }
  var DEFS = '<linearGradient id="gaBv" x2=".7" y2="1"><stop offset="0" stop-color="#b3a88f"/><stop offset=".5" stop-color="#e9e1cf"/><stop offset="1" stop-color="#fffefa"/></linearGradient><linearGradient id="gaIn" x2=".6" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".45" stop-color="#000" stop-opacity="0"/></linearGradient><clipPath id="gaCl"><circle r="1"/></clipPath>';
  // The window of hour h: a bevelled hole in the mat, bare linen behind it, and the stroke of paint.
  function mark(h, x, y, r) {
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ')"><g data-h="' + h + '" class="gamk"><circle class="garg" r="' + f(r + 1.05) + '"/><circle r="' + f(r + .42) + '" fill="url(#gaBv)" stroke="#a99d84" stroke-opacity=".5" stroke-width=".1"/>' +
      '<g transform="scale(' + r + ')" clip-path="url(#gaCl)"><circle r="1.05" fill="#cfc0a2"/><path d="M-1 -.5H1M-1 0H1M-1 .5H1M-.5 -1V1M0 -1V1M.5 -1V1" stroke="#a8977a" stroke-width=".05" stroke-opacity=".6"/><g id="gaw' + h + '" class="gawp">' + N.dab(h, 0, 0, 1) + '</g><circle r="1" fill="url(#gaIn)"/></g></g></g>';
  }

  // ---- the painting ----
  var P = null, URL0 = '', LAST = -1, MADE = 0;
  function cls(c) { return document.documentElement.classList.contains(c); }
  function share(d) { return Math.min(1, (d.getMinutes() * 60 + (Math.floor(d.getSeconds() / 15) + 1) * 15) / 3480); }
  // The person's own picture for hour h: { id, canvas }, null while it is on its way, or undefined when the painting is an original.
  var PIC = { key: '', h: -1, cur: null, none: false, seen: [], again: 0, busy: false };
  function pick(K, h, wide, w, ht) {
    var kind = K.pictures || 'paintings', mine = kind === 'photos' ? K.photoSet : kind === 'art' ? K.artSet : 'covers', key = [kind, mine, wide, Math.round(w)].join('|'); if (kind === 'paintings') return undefined;
    if (PIC.key !== key) PIC = { key: key, h: -1, cur: null, none: false, seen: [], again: 0, busy: false };
    if (!mine) return null;
    if (PIC.h !== h && !PIC.busy && Date.now() >= PIC.again) ask(PIC, N.pictures(kind, mine), kind, h, wide, Math.round(w), Math.round(ht));
    return PIC.h === h ? PIC.cur : PIC.none ? undefined : null;
  }
  // A bright picture is taken down a little, so the figures of the wide clocks read against it.
  function calm(c) {
    var d = N.crop(c, 16, 8).getContext('2d').getImageData(0, 0, 16, 8).data, s = 0, i; for (i = 0; i < d.length; i += 4) s += (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 128;
    if (s > 140) { var g = c.getContext('2d'); g.fillStyle = 'rgba(16,12,14,' + (1 - 140 / s).toFixed(2) + ')'; g.fillRect(0, 0, c.width, c.height); }
  }
  function ask(me, from, kind, h, wide, w, ht) {
    var two = wide && kind !== 'photos' && kind !== 'art', got = [], skip = {}; me.busy = true; me.seen.forEach(function (id) { skip[id] = true; });
    setTimeout(function () { if (me.busy) me.none = true; }, 9000);   // slow: an original meanwhile
    function each(p) { got.push(p); return two ? got.length < 2 : wide && p.w < p.h * 1.2; }
    function look(skip) { return from.some(two ? 2 : wide ? 5 : 1, wide ? 1024 : 800, each, skip); }
    look(skip).then(function (n) { if (!n && me.seen.length) { me.seen = []; return look(); } }).catch(function () {}).then(function () {   // all of them seen: start again
      me.busy = false; if (!got.length) { me.none = true; me.again = Date.now() + 60000; return; }
      var c, use = two ? got : [got.reduce(function (a, b) { return b.w / b.h > a.w / a.h ? b : a; })]; if (!wide) use = [got[0]];
      if (use.length === 2) { c = N.canvas(w, ht); var g = c.getContext('2d'), half = Math.round(w / 2); use.forEach(function (p, i) { g.drawImage(N.crop(p.img, half, ht), i * half, 0); }); g.fillStyle = 'rgba(12,10,8,.7)'; g.fillRect(half - 1, 0, 2, ht); } else c = N.crop(use[0].img, w, ht);
      if (wide) calm(c);
      use.forEach(function (p) { me.seen.push(p.id); }); me.seen = me.seen.slice(-24); got.forEach(function (p) { p.done(); });
      me.h = h; me.none = false; me.cur = { id: use.map(function (p) { return p.id; }).join('+') + '@' + h, canvas: c };
    });
  }
  function hangUp(box, q) {   // puts the painting's canvas in the window; the old one goes once the new one has faded in
    if (q.canvas.parentNode === box) return; var first = !box.firstChild; q.canvas.className = first ? '' : 'gain'; box.appendChild(q.canvas);
    if (!first) setTimeout(function () { while (box.children.length > 1 && box.lastChild === q.canvas) box.removeChild(box.firstChild); q.canvas.className = ''; }, 2600);
  }
  // Flip shows the painting through its figures as well: give it to the css as a picture.
  function toCss() {
    var r = document.getElementById('timeface'), q = P; if (!r || !cls('face-gallery-flip') || !q) return;
    q.canvas.toBlob(function (b) { if (!b || q !== P) return; var u = URL.createObjectURL(b), im = new Image(); im.onload = function () { r.style.setProperty('--ga', 'url("' + u + '")'); var old = URL0; URL0 = u; if (old) setTimeout(function () { URL.revokeObjectURL(old); }, 1500); }; im.src = u; }, 'image/jpeg', .86);
  }
  function tick(d, K) {
    var box = document.querySelector('#dial .gapic'); if (!box) return;
    var h = d.getHours() % 12, wide = box.classList.contains('gawd'), s = d.getSeconds(), i = Math.floor(s / 5), ev = cls('ev-hour') || cls('ev-half');
    if (wide && i !== LAST) { LAST = i; [].forEach.call(document.querySelectorAll('#dial .gamk'), function (m) { m.classList.toggle('ganow', +m.getAttribute('data-h') === i); }); }
    var key = (wide ? 'w' : 'r') + (cls('lite') ? 'l' : ''), fresh = P && P.key === key, z = cls('lite') ? .68 : 1, pw = (wide ? 760 : 520) * z, ph = (wide ? 760 * 69 / 146 : 520) * z, pic = pick(K, h, wide, pw, ph);
    // the finished picture stays for the hour's chime; the new canvas is put up after it
    var stay = fresh && (ev || (P.k === (h + 11) % 12 && d.getMinutes() === 0 && s < 4)), p = ev ? 1 : stay ? P.want : pic ? Math.sqrt(share(d)) : share(d);   // the person's own can be made out within minutes
    if (!stay && (!fresh || P.k !== h || P.id !== (pic ? pic.id : '') || P.want > p + .02)) {
      if (pic === null) { if (fresh) hangUp(box, P); return; }   // the next one is on its way: the last one stays up until then
      if (P) P.stop(); P = N.painting(h, pw, ph, pic && pic.canvas); P.key = key; P.id = pic ? pic.id : ''; P.want = -1;
    }
    if (P.want !== p) { P.want = p; P.work(p, toCss); if (P.at() === 0) toCss(); }
    hangUp(box, P);
    if (wide && !document.getElementById('timeface').style.getPropertyValue('--ga') && Date.now() - MADE > 3000) { MADE = Date.now(); toCss(); }
  }

  // ---- the round clock ----
  function dial() {
    var s = '', i; for (i = 0; i < 60; i++) { if (i % 5 === 0) continue; var a = at(35.5, i * 6), b = at(36.5, i * 6); s += 'M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]); }
    return '<div class="gad1"><i class="gafm"></i><i class="gama"></i><i class="gabe"></i><div class="gapic"></div><i class="gavl"></i><i class="gali"></i><svg viewBox="0 0 100 100"><path d="' + s + '" stroke="#5d523f" stroke-opacity=".75" stroke-width=".22" stroke-linecap="round"/></svg></div>';
  }
  function hand(id, tip, w) {   // ivory, with a black edge so it reads on any painting
    var p = 'M50 ' + tip + 'L' + f(50 + w) + ' ' + f(tip + 8) + 'L' + f(50 + w * .55) + ' 57H' + f(50 - w * .55) + 'L' + f(50 - w) + ' ' + f(tip + 8) + 'Z';
    return '<g id="' + id + '" class="hand"><path d="' + p + '" fill="#000" fill-opacity=".35" stroke="#000" stroke-opacity=".3" stroke-width="1.4" stroke-linejoin="round" transform="translate(.4 .6)"/><path d="' + p + '" fill="#fbf6ea" stroke="#14110d" stroke-width=".9" stroke-linejoin="round" paint-order="stroke"/><path d="M50 ' + f(tip + .5) + 'L' + f(50 + w - .1) + ' ' + f(tip + 8) + 'L' + f(50 + w * .55 - .1) + ' 56.8H50Z" fill="#d6cbb4"/></g>';
  }
  function analog() {
    var s = '<defs>' + DEFS + '<radialGradient id="gaBr" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff1c6"/><stop offset=".4" stop-color="#d9b05e"/><stop offset="1" stop-color="#6e4b1b"/></radialGradient></defs>', i;
    for (i = 0; i < 12; i++) { var p = at(41.7, i * 30); s += mark(i, p[0], p[1], i % 3 ? 3.1 : 4); }
    return s + '<g class="hlow">' + hand('hhour', 29.5, 1.85) + hand('hmin', 19.5, 1.35) + '</g><g class="hhigh"><g id="hsec" class="hand"><path d="M50 59V19" stroke="#14110d" stroke-opacity=".65" stroke-width="1" stroke-linecap="round"/><path d="M50 59V19" stroke="#e7bd66" stroke-width=".55" stroke-linecap="round"/></g></g><g id="gapin"><circle cx="50.4" cy="50.8" r="2.5" fill="#000" fill-opacity=".4"/><circle cx="50" cy="50" r="2.4" fill="url(#gaBr)" stroke="#2c1d0a" stroke-width=".25"/></g>';
  }

  // ---- the wide plate (188 x 108) for flip and digital ----
  var AT = [[94, 11.2], [137, 11.2], [177.4, 20], [177.4, 54], [177.4, 88], [137, 96.8], [94, 96.8], [51, 96.8], [10.6, 88], [10.6, 54], [10.6, 20], [51, 11.2]];
  function plate(kind) { var s = '', i; LAST = -1; for (i = 0; i < 12; i++) s += mark(i, AT[i][0], AT[i][1], i % 3 ? 3.5 : 4.4); return '<div class="gad2 ga' + kind + '"><i class="gafm"></i><i class="gama"></i><i class="gabe"></i><div class="gapic gawd"></div><i class="gavl"></i><i class="gali"></i><svg viewBox="0 0 188 108"><defs>' + DEFS + '</defs>' + s + '</svg></div>'; }

  // ---- digital: figures painted with a flat brush ----
  // The brush is held at a slant, so a figure is its path drawn many times, each hair of the brush a little further along.
  var PATH = ['M14 3C5 3 3 13 3 22S5 41 14 41S25 31 25 22S23 3 14 3', 'M6.5 10.5L15.5 4V41', 'M4 12C5 5 10 3 14.5 3C21 3 24 7 24 12.5C24 21 9 30 4 40.5H25.5', 'M5 7C8 4 11 3 14.5 3C20 3 23.5 6.5 23.5 11.5C23.5 17 19 20.5 12 20.5C20 20.5 25 24 25 30.5C25 37 20 41 13.5 41C9 41 6 39.5 3.5 36.5', 'M18.5 3L3.5 29.5H26.5M19 15V42', 'M23.5 4H8L6 19.5C8.5 17.5 11 17 14 17C21 17 25 21.5 25 28.5C25 36 20 41 13 41C9 41 6 39.5 3.5 36.5', 'M21 4C12 5 3.5 15 3.5 28C3.5 36.5 8 41 14.5 41C21 41 25 36.5 25 29.5C25 23 21 18.5 15 18.5C9 18.5 4.5 23 3.7 28.5', 'M3.5 4.5H25C18 14 12.5 26 11 41.5', 'M14 20.5C8 18.5 5 15.5 5 11.5C5 6.5 9 3 14 3S23 6.5 23 11.5C23 15.5 20 18.5 14 20.5C7 23 3.5 26.5 3.5 31.5C3.5 37 8 41 14 41S24.5 37 24.5 31.5C24.5 26.5 21 23 14 20.5', 'M24.5 16C23.7 21.5 19 25.5 13.5 25.5C7.5 25.5 3.5 21 3.5 14.5C3.5 8 8 3 14 3C20.5 3 25 7.5 25 16C25 29 16.5 39 8 41'];
  var X = [0, 30.5, 72.5, 103], HAIR = ['#cbbb98', '#fbf4e4', '#efe4cb', '#fffaf0', '#fffdf7', '#f0e6d0', '#fdf7ea', '#e2d5b9', '#fffaf0', '#f6edda', '#d8caa9', '#fbf3e2', '#c4b38f'];
  function digit(n) {
    var p = PATH[n], R = N.rng(n * 7 + 2), m = HAIR.length, i, s = ''; for (i = 0; i < m; i++) { var u = (i / (m - 1) - .5) * 5.4, a = R() * 1.6, dry = 76 + R() * 16, w = .5 + R() * .4;   // each hair starts and lifts at its own moment, and skips once where it runs dry
      s += '<path d="' + p + '" pathLength="100" stroke="' + HAIR[(i * 5 + n) % m] + '" stroke-width="' + f(w + .35) + '" transform="translate(' + f(u) + ' ' + f(-u * .62) + ')" stroke-dasharray="0 ' + f(a) + ' ' + f(dry - a) + ' ' + f(.4 + R() * 1.6) + ' ' + f(97.5 + R() * 2.4 - dry - 1) + ' 200"/>'; }
    return '<g class="gabr" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '" class="gasd"/><path d="' + p + '" class="gaun"/>' + s + '</g>';
  }
  function face() {
    return '<div class="gadg"><svg viewBox="-19 -5 172 53" aria-hidden="true"><g class="garow">' + X.map(function (x, i) { return '<g transform="translate(' + x + ' 0)"><g data-d="' + i + '"></g></g>'; }).join('') +
      '<g class="gacol">' + [14, 29].map(function (y) { return '<path d="M62.6 ' + (y + 1) + 'q2.6 -1.4 5 -.4" class="gasd"/><path d="M62.6 ' + (y + 1) + 'q2.6 -1.4 5 -.4" stroke="#fdf6e8" stroke-width="4"/><path d="M62.8 ' + (y - .2) + 'q2.2 -1 4.4 -.3" stroke="#d9ccb0" stroke-width="1"/>'; }).join('') + '</g><text class="gaap" data-ap="1" x="134.5" y="42"></text></g></svg><div class="gact"><span data-date="1"></span></div></div>';
  }

  var CORE = N.fonts + '.gad1, .gad2 { position: absolute; inset: 0; } .gad1 i, .gad2 i, .gapic { position: absolute; inset: 0; } .gad1 svg, .gad2 svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n' +
    '.gapic { overflow: hidden; background: #56392a; } .gapic canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; } .gapic canvas.gain { animation: gain 2.4s ease-in-out both; } @keyframes gain { from { opacity: 0; } }\n' +
    '.gafm { background: linear-gradient(150deg, #453f37, #15120f 30%, #0c0a08 62%, #302a23); box-shadow: 0 ' + A(.004) + ' ' + A(.01) + ' #0008, 0 ' + A(.016) + ' ' + A(.04) + ' #0009, inset 0 0 0 ' + A(.0015) + ' rgba(255,240,214,.16); }\n' +
    '.gama { background: linear-gradient(155deg, #fbf7ee, #efe9dc 55%, #ddd4c1); box-shadow: inset ' + A(.002) + ' ' + A(.004) + ' ' + A(.009) + ' rgba(0,0,0,.5), inset 0 0 ' + A(.003) + ' #000; }\n' +
    '.gabe { background: linear-gradient(150deg, #b0a48a, #e6decb 45%, #fffefa); box-shadow: 0 0 0 ' + A(.0012) + ' rgba(120,106,80,.4); }\n' +
    '.gavl { transition: opacity 1.6s; box-shadow: inset ' + A(.003) + ' ' + A(.005) + ' ' + A(.012) + ' rgba(0,0,0,.6); } .gali { opacity: 0; background: radial-gradient(75% 70% at 50% 0, rgba(255,226,160,.5), rgba(255,214,140,.14) 55%, rgba(255,214,140,0)); mix-blend-mode: screen; }\n' +
    '.garg { fill: none; stroke: #b98a3a; stroke-width: .45; opacity: 0; transition: opacity .5s; } .ganow .garg { opacity: 1; }\n' +
    // chime: the windows are wiped clean, #gaw<h> brings each paint back in one stroke, and the picture's lamp comes on
    '.gawp { transform-origin: -1.4px 0; } html.ev-hour .gawp, html.ev-half .gawp { animation: gawipe .5s ease-out both; } @keyframes gawipe { to { opacity: 0; } }\nhtml.clock-ev .gawp.evp { animation: gastroke .5s cubic-bezier(.3,0,.3,1) both; } @keyframes gastroke { 0% { transform: scale(0,.8); opacity: 1; } 100% { transform: scale(1,1); opacity: 1; } }\n' +
    '.gamk.evp { animation: gapop .7s ease-out; } @keyframes gapop { 0%, 100% { transform: scale(1); } 30% { transform: scale(1.16); } }\nhtml.ev-hour .gali { animation: galamp var(--ev-dur, 14s) ease-in-out both; } html.ev-half .gali { animation: galamp var(--ev-dur, 6s) ease-in-out both; } @keyframes galamp { 0%, 100% { opacity: 0; } 30%, 82% { opacity: 1; } }\n' +
    'html.ev-hour .gavl, html.ev-half .gavl { opacity: .45; }\n#gapin { transform-origin: 50px 50px; } #gapin.evp { animation: gapin .5s ease-out; } @keyframes gapin { 30% { transform: scale(1.4); } }\n';
  var R1 = 'html.face-gallery ', ROUND = R1 + '#dial { inset: 1%; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; } ' + R1 + '#analog { inset: 1%; width: 98%; height: 98%; }\n.gad1 i, .gad1 .gapic { border-radius: 50%; }\n' +
    '.gad1 .gama { inset: 2.1%; } .gad1 .gabe { inset: 15.9%; } .gad1 .gapic, .gad1 .gavl, .gad1 .gali { inset: 16.9%; }\n' +
    // darker behind the weather and the digital time, whatever has been painted there
    '.gad1 .gavl { background: radial-gradient(46% 24% at 50% 27%, rgba(12,10,12,.5), rgba(12,10,12,0)), radial-gradient(42% 20% at 50% 76%, rgba(12,10,12,.5), rgba(12,10,12,0)), rgba(12,10,12,.2); }\n' +
    R1 + '#glass { display: none; } ' + R1 + '#aweather { max-width: 44%; top: 26.5%; } ' + R1 + '#digital { top: 63%; }\n' + R1 + '#aweather, ' + R1 + '#digital { color: #fffaf0; font-family: ' + TXT + '; font-weight: 400; text-shadow: 0 .05em .14em rgba(0,0,0,.85), 0 0 .5em rgba(0,0,0,.75); } ' + R1 + '#aweather .wt { font-weight: 400; } ' + R1 + '#digital .ddt { letter-spacing: .02em; text-transform: none; font-size: .74em; opacity: .95; margin-top: .1em; }\n';
  var PL = ['flip', 'digital'].map(function (k) { return 'html.face-gallery-' + k; });
  var PLATE = '.gad2 .gafm { border-radius: ' + A(.003) + '; } .gad2 .gama { inset: 2.05% 1.18%; } .gad2 .gabe { inset: 17.6% 10.7%; } .gad2 .gapic, .gad2 .gavl, .gad2 .gali { inset: 18.4% 11.2%; }\n.gaflip .gavl { background: rgba(12,10,12,.12); } html.has-wx .gaflip .gavl { background: linear-gradient(0deg, rgba(12,10,12,.68), rgba(12,10,12,.45) 14%, rgba(12,10,12,.12) 30%); } .gadigital .gavl { background: radial-gradient(70% 90% at 50% 46%, rgba(14,11,13,.66), rgba(14,11,13,.5)); }\n' +
    PL.map(function (p) { return p + '.face-plate #aweather'; }).join(', ') + ' { color: #fffaf0; font-family: ' + TXT + '; font-weight: 400; bottom: 23%; font-size: ' + A(.029) + '; max-width: 66%; text-shadow: 0 .06em .16em #000, 0 0 .5em rgba(0,0,0,.9); } ' + PL.map(function (p) { return p + ' #aweather .wt'; }).join(', ') + ' { font-weight: 400; }\n';
  var F = 'html.face-gallery-flip ', C = F + '.fc:not(.fapc) ';
  function pos(i, x) { return F + '.fl > :nth-child(' + i + ') .h span { background-position: 0 0, ' + x + '% 50%; }\n'; }
  var FLIP = 'html.face-gallery-flip.has-wx #timeface { bottom: 9%; }\n' + F + '.fl { transform: scale(.77); }\n' +
    F + '.fc { font-family: ' + FAT + '; font-weight: 400; height: ' + A(.25) + '; font-size: ' + A(.232) + '; filter: drop-shadow(0 ' + A(.004) + ' ' + A(.007) + ' rgba(0,0,0,.6)); }\n' +
    C + '.u, ' + C + '.fu { background: linear-gradient(#fbf7ee, #f3eddf); border-radius: ' + A(.003) + ' ' + A(.003) + ' 0 0; box-shadow: inset 0 ' + A(.0012) + ' 0 #fff; }\n' + C + '.l, ' + C + '.fb { background: linear-gradient(#ece5d5, #e2d9c6); border-radius: 0 0 ' + A(.003) + ' ' + A(.003) + '; box-shadow: inset 0 ' + A(-.0016) + ' 0 #b9ad94; }\n' +
    // the figure is a hole: the painting shows through, darkened a little, with the cut edge of the board round it
    C + '.h span { color: transparent; background-image: linear-gradient(rgba(24,14,16,.56), rgba(24,14,16,.56)), var(--ga, linear-gradient(#56392a, #56392a)); background-size: auto, 460% 150%; -webkit-background-clip: text; background-clip: text; filter: drop-shadow(' + A(.0016) + ' ' + A(.002) + ' 0 #fffefa) drop-shadow(' + A(-.0011) + ' ' + A(-.0014) + ' 0 #a5987c); }\n' + pos(1, 2) + pos(2, 30) + pos(4, 70) + pos(5, 98) +
    F + '.fc::after { background: rgba(70,58,38,.55); height: ' + A(.0022) + '; }\n' +
    F + '.fc.fapc { height: ' + A(.1) + '; font-family: ' + FAT + '; font-size: ' + A(.042) + '; color: #2a231a; letter-spacing: .02em; } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: #f8f3e8; border-radius: ' + A(.002) + ' ' + A(.002) + ' 0 0; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: #e8e0cf; border-radius: 0 0 ' + A(.002) + ' ' + A(.002) + '; }\n' +
    F + '.fcol i { background: radial-gradient(circle at 36% 30%, #fff1c6, #d9b05e 45%, #6e4b1b); box-shadow: 0 ' + A(.002) + ' ' + A(.005) + ' #000a; }\nhtml.lite.face-gallery-flip .fc, html.lite.face-gallery-flip .fc .h span { filter: none; }\n';
  var DIG = 'html.face-gallery-digital.has-wx #timeface { bottom: 13%; }\n.gadg { width: 72%; } .gadg svg { display: block; width: 100%; overflow: visible; } #timeface.h1 .garow { transform: translate(-15.5px, 0); }\n' +
    '.gabr .gasd, .gacol .gasd { stroke: #17100f; stroke-opacity: .7; stroke-width: 7.6; } .gabr .gaun { stroke: #d9ccae; stroke-width: 3.6; } .gacol path { fill: none; stroke-linecap: round; } .gacol .gasd { stroke-width: 6; }\n' +
    '.gabr { animation: gabrush .9s ease-out both; } @keyframes gabrush { from { opacity: 0; } } html.light .gabr { animation: none; }\n' +
    '.gaap { font: 400 8px ' + FAT + '; fill: #fdf6e8; paint-order: stroke; stroke: rgba(23,16,15,.7); stroke-width: 1.2px; }\n' +
    '.gact { display: flex; justify-content: center; font: 400 ' + A(.034) + '/1.25 ' + TXT + '; color: #fffaf0; margin-top: ' + A(.006) + '; white-space: nowrap; text-shadow: 0 .06em .16em #000, 0 0 .5em rgba(0,0,0,.8); }\n';

  // The chime: the Promenade that leads from picture to picture in Mussorgsky's Pictures at an Exhibition (1874, public domain),
  // in our own setting: the piano walks in alone, one stroke of paint to a note, and the full chords answer.
  var TUNE = [['G4', 0, 1], ['F4', 1, 1], ['Bb4', 2, 1], ['C5', 3, .5], ['F5', 3.5, .5], ['D5', 4, 1], ['C5', 5, .5], ['F5', 5.5, .5], ['D5', 6, 1], ['Bb4', 7, 1], ['C5', 8, 1], ['G4', 9, 1], ['F4', 10, 1]];
  var UNDER = [['Eb3', 'G3', 'Bb3', 'Eb4'], ['Bb2', 'F3', 'Bb3', 'D4'], ['G2', 'D3', 'G3', 'D4'], ['F2', 'C4', 'F4'], ['A4', 'C5'], ['Bb2', 'F3', 'F4', 'Bb4'], ['F2', 'C4', 'F4'], ['A4', 'C5'], ['Bb2', 'F3', 'F4', 'Bb4'], ['G2', 'D3', 'D4', 'G4'], ['F2', 'C3', 'F4', 'A4'], ['C3', 'G3', 'C4', 'E4'], ['F2', 'C3', 'F3', 'A3', 'C4']];
  function chimes(K) {
    var B = .56;
    function dab(s, t, h) { s.hit(Math.max(0, t - .04), 'brush', .035, .22); s.cue(t, '#gaw' + h); s.cue(t, h); }
    function key(s, t, n, len, v) { s.note(t, 'piano', n, len, v); }
    return {
      hour: function () {
        var s = new K.Seq(), z = .7, z2 = z + 11 * B; TUNE.forEach(function (x, i) { key(s, z + x[1] * B, x[0], x[2] * B * 2.1, .24); if (i < 12) dab(s, z + x[1] * B, i); }); s.cue(z + 10 * B, '#gapin');
        TUNE.forEach(function (x, i) { var t = z2 + x[1] * B; key(s, t, x[0], x[2] * B * 2.3, .2); UNDER[i].forEach(function (n, j) { key(s, t, n, x[2] * B * 2.2, j ? .075 : .13); }); s.cue(t, i % 12); });
        var e = z2 + 11.3 * B; ['Bb1', 'F2', 'Bb2', 'F3', 'D4', 'F4', 'Bb4'].forEach(function (n, i) { key(s, e + i * .03, n, 4, i < 2 ? .14 : .1); }); s.cue(e, 'all'); return s.done(e + 2.8);
      },
      half: function () { var s = new K.Seq(), z = .55; TUNE.slice(6).forEach(function (x, i) { var t = z + (x[1] - 5) * B; key(s, t, x[0], x[2] * B * 2.2, .23); UNDER[i + 6].forEach(function (n, j) { key(s, t, n, x[2] * B * 2.1, j ? .06 : .11); }); if (i < 6) { dab(s, t, i); s.cue(t + .06, '#gaw' + (i + 6)); s.cue(t + .06, i + 6); } }); return s.done(z + 8.2 * B); },
      quarter: function (o) { var s = new K.Seq(), h = o && o.pos === 9 ? 9 : 3; s.hit(.02, 'brush', .035, .22); key(s, .06, 'G4', 1.1, .22); key(s, .06 + B, 'F4', 1.1, .2); key(s, .06 + 2 * B, 'Bb4', 2.2, .24); key(s, .06 + 2 * B, 'D4', 2, .1); key(s, .06 + 2 * B, 'Bb3', 2, .1); s.cue(.06, '#gaw' + h); s.cue(.06, 'pos'); return s.done(2.8); },
      strike: { gap: 1.1, fn: function (s, t) { ['Bb1', 'Bb2', 'F3', 'Bb3'].forEach(function (n, i) { s.note(t, 'piano', n, 2.4, [.2, .16, .08, .07][i], i ? null : 'hour'); }); } }
    };
  }
  NPFace.register('gallery', { analog: analog, dial: dial, tick: tick, css: CORE + ROUND, chimes: chimes });
  NPFace.register('gallery-flip', { dial: function () { return plate('flip'); }, tick: tick, css: CORE + PLATE + FLIP, chimes: chimes });
  NPFace.register('gallery-digital', { dial: function () { return plate('digital'); }, face: face, digit: digit, tick: tick, css: CORE + PLATE + DIG, chimes: chimes });
})();
