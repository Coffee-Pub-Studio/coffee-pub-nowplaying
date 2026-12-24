// Album art frame: Christmas Comics. Clear glass in crisp ink, snow lying along the top with a robin on it, a string of
// coloured lights round the glass and the album title in a caption box with holly. Original design.
// Built-in frame; see public/frames/engine.js for the contract. Drawing kit: public/scenes/comickit.js.
(function () {
  var C = window.NPComic, INK = C.INK, S = 'html.np-std.af-comics ', a = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  var GLASS = 'linear-gradient(140deg, rgba(255,255,255,0.46), rgba(236,246,255,0.2) 42%, rgba(255,255,255,0.36))', BLUR = 'blur(11px) saturate(1.25) brightness(1.06)';
  var css =
    S + '#art-wrap { padding: ' + a('0.1') + '; overflow: visible; border-radius: ' + a('0.02') + '; background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + ';' +
    ' box-shadow: 0 0 0 ' + a('0.009') + ' ' + INK + ', inset 0 0 0 ' + a('0.005') + ' rgba(255,255,255,0.85), 0 1.4vmin 2.4vmin rgba(0,0,0,0.35), 0 3vmin 7vmin rgba(0,0,0,0.4); }\n' +
    'html.lite.np-std.af-comics #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(226,238,246,0.93); }\n' +
    S + '#art, ' + S + '#artph { position: relative; border-radius: ' + a('0.006') + '; box-shadow: 0 0 0 ' + a('0.008') + ' ' + INK + '; }\n' +
    S + '#artph { position: absolute; inset: ' + a('0.1') + '; overflow: hidden; }\n' + S + '#art-wrap::after { display: none; }\n' +
    S + '#affront { display: block; inset: 0; }\n' + S + '#affront svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n' +
    S + '#afcap { display: block; left: 50%; bottom: ' + a('0.02') + '; transform: translateX(-50%); max-width: 44%; padding: ' + a('0.006') + ' ' + a('0.03') + '; background: #fffaf0; border: ' + a('0.006') + ' solid ' + INK + '; z-index: 3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;' +
    ' text-shadow: none; text-transform: uppercase; letter-spacing: 0.04em; font-family: ' + C.HAND.replace(/'/g, '"') + '; font-size: ' + a('0.038') + '; line-height: 1.2; color: ' + INK + '; }\n' +
    // The lights take turns; a slow step, so the picture is redrawn only now and then.
    S + '.cxg { opacity: .42; animation: cxglow 4.8s steps(1) infinite; } ' + S + '.cxg.b { animation-delay: -1.6s; } ' + S + '.cxg.c { animation-delay: -3.2s; }\n@keyframes cxglow { 0% { opacity: .75; } 34% { opacity: .25; } 67% { opacity: .42; } }\nhtml.lite.np-std.af-comics .cxg { animation: none; }\n';
  function front() {
    var n = 0, s = '', cords = '', glow = ['', '', ''];
    // Cords from hook to hook; turn = which way the bulbs hang.
    function run(A, B, sag, cnt, turn) {
      var w = C.swag(A, B, 0), mx = (A[0] + B[0]) / 2 + (turn ? sag * 2 : 0), my = (A[1] + B[1]) / 2 + (turn ? 0 : sag * 2), i;
      cords += 'M' + A[0] + ' ' + A[1] + 'Q' + mx + ' ' + my + ' ' + B[0] + ' ' + B[1];
      for (i = 0; i < cnt; i++) {
        var t = (i + .5) / cnt, u = 1 - t, x = u * u * A[0] + 2 * u * t * mx + t * t * B[0], y = u * u * A[1] + 2 * u * t * my + t * t * B[1], c = C.BULBS[n % 5], r = turn ? (i % 2 ? 24 : -24) : 0;
        glow[n % 3] += '<circle cx="' + C.f(x - Math.sin(r * .01745) * 2.7) + '" cy="' + C.f(y + 2.7) + '" r="4" fill="url(#cx' + n % 5 + ')"/>';
        s += '<g transform="translate(' + C.f(x) + ' ' + C.f(y) + ')rotate(' + r + ')scale(.86)">' + C.bulb(c, .42) + '</g>'; n++;
      }
    }
    run([4.6, 5.2], [35, 4.400], .7, 4); run([35, 4.4], [66, 4.4], .7, 4); run([66, 4.4], [95.4, 5.2], .7, 4);
    run([95.4, 5.2], [95.4, 48], -.9, 4, 1); run([95.4, 48], [95.4, 92.500], -.9, 4, 1); run([95.4, 92.5], [79, 93], .3, 1);
    run([4.6, 92.5], [21, 93], .3, 1); run([4.6, 48], [4.6, 92.5], .9, 4, 1); run([4.6, 5.2], [4.6, 48], .9, 4, 1);
    var defs = C.BULBS.map(function (c, i) { return '<radialGradient id="cx' + i + '"><stop offset="0" stop-color="' + c + '"/><stop offset=".45" stop-color="' + c + '" stop-opacity=".55"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; }).join('') +
      C.dots('cxd', 1.150, .3, '#ffffff', 1) + '<linearGradient id="cxl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#000"/></linearGradient><mask id="cxm"><path d="M0 0H100V100H0ZM9.500 9.500V90.500H90.500V9.500Z" fill="url(#cxl)" fill-rule="evenodd"/></mask>';
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs>' + defs + '</defs><rect x=".6" y=".6" width="98.800" height="98.800" rx="1.600" fill="url(#cxd)" mask="url(#cxm)"/>' +
      '<g class="cxg">' + glow[0] + '</g><g class="cxg b">' + glow[1] + '</g><g class="cxg c">' + glow[2] + '</g>' +
      '<path d="' + cords + '" fill="none" stroke="' + INK + '" stroke-width=".55" stroke-linecap="round"/><path d="' + cords + '" fill="none" stroke="#5aa872" stroke-width=".2" stroke-linecap="round"/>' + s +
      C.snowOn(-.7, 100.7, .8, 2.9, .75, 12, null, .75) + '<g transform="translate(83 -1.800)scale(1.120)">' + C.robin(.5) + '</g></svg>' +
      '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="z-index:4"><g transform="translate(26.500 94.500)rotate(-8)scale(.62)">' + C.holly(.6) + '</g><g transform="translate(73.500 94.500)rotate(8)scale(.62)">' + C.holly(.6) + '</g></svg>';
  }
  // Photos: the same glass and ink, with snow along the top and holly in a corner.
  function img(w, h, d) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' + d + '</svg>') + '")'; }
  var photo = { pad: 0.022, css:
    '.np-photo { background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: 0 0 0 0.32vmin ' + INK + ', inset 0 0 0 0.2vmin rgba(255,255,255,0.85), 0 1.2vmin 2.8vmin rgba(0,0,0,0.45); }\n' +
    '.np-photo::before { content: ""; position: absolute; z-index: 1; pointer-events: none; left: calc(var(--pb) * -0.2); right: calc(var(--pb) * -0.2); top: calc(var(--pb) * -0.75); height: calc(var(--pb) * 1.35); background: ' + img(200, 7, C.snowOn(1, 199, 4.4, 3.1, .75, 8, null, .6)) + ' center / 100% 100% no-repeat; }\n' +
    '.np-photo::after { content: ""; position: absolute; z-index: 1; pointer-events: none; right: calc(var(--pb) * -0.35); bottom: calc(var(--pb) * -0.35); width: calc(var(--pb) * 2.6); height: calc(var(--pb) * 1.5); background: ' + img(20, 11, '<g transform="translate(10 6)">' + C.holly(.7) + '</g>') + ' center / contain no-repeat; }\n' +
    '.np-photo-img { border-radius: 2px; box-shadow: 0 0 0 0.28vmin ' + INK + '; }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(226,238,246,0.93); }\n' };
  NPFrame.register('comics', { css: css, front: front, photo: photo });
})();
