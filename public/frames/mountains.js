// Album art frame + photo look: Mountains. A clear pane with the last colour of the sky in it and the range etched along its
// foot, in front of the cover's edge, with a few contour lines cut into the top right corner.
// Pictures: public/themes/art/mountains-range.webp, made by tools/mountains.py.
(function () {
  'use strict';
  var S = 'html.np-std.af-mountains ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; }, R = 'url(/themes/art/mountains-range.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + ')';
  var GLASS = 'background: linear-gradient(180deg, rgba(120,116,180,.24), rgba(150,100,140,.2) 52%, rgba(236,140,104,.36)); -webkit-backdrop-filter: blur(10px) saturate(1.25); backdrop-filter: blur(10px) saturate(1.25);';
  // Contour lines round a summit in the top right corner of the box.
  var LINES = [[3, 2.6], [6, 4.6], [9.5, 6.8], [13.5, 9.2], [18.5, 11.8]].map(function (p, i) { return '<path d="M' + (100 - p[0] * 2.3) + ' 0C' + (100 - p[0] * 2) + ' ' + p[1] * .55 + ' ' + (100 - p[0] * 1.2) + ' ' + p[1] * .5 + ' ' + (100 - p[0] * .8) + ' ' + p[1] + 'S' + (100 - p[1] * .7) + ' ' + p[0] * 1.3 + ' 100 ' + p[0] * 2 + '" fill="none" stroke="#ffe0cb" stroke-opacity="' + (i % 4 ? .3 : .6) + '" stroke-width="' + (i % 4 ? .16 : .28) + '"/>'; }).join('');
  NPFrame.register('mountains', {
    css: S + '#art-wrap { padding: ' + N(.09) + '; border-radius: ' + N(.03) + '; ' + GLASS + ' box-shadow: 0 1.8vmin 5vmin rgba(6,4,16,.55); }\n' +
      'html.lite.np-std.af-mountains #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(180deg, #34325a, #5c4468 52%, #a06664); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + N(.09) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + N(.01) + '; box-shadow: 0 0 0 ' + N(.0025) + ' rgba(255,226,206,.7), 0 ' + N(.006) + ' ' + N(.022) + ' rgba(6,4,16,.5); }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 3; background: linear-gradient(135deg, rgba(255,255,255,.12), rgba(255,255,255,0) 28%); box-shadow: inset 0 0 0 ' + N(.003) + ' rgba(255,232,216,.5), inset ' + N(.004) + ' ' + N(.005) + ' ' + N(.004) + ' rgba(255,255,255,.32), inset ' + N(-.004) + ' ' + N(-.005) + ' ' + N(.009) + ' rgba(40,18,40,.5); }\n' +
      S + '#afback { display: block; position: absolute; inset: 0; border-radius: inherit; overflow: hidden; pointer-events: none; }\n' + S + '#affront { display: block; inset: 0; z-index: 2; border-radius: inherit; overflow: hidden; }\n' +
      '.mtfr { position: absolute; left: 0; right: 0; bottom: 0; height: ' + N(.108) + '; background: ' + R + ' 50% 100%/auto 104% repeat-x; }\n',
    back: function () { return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%">' + LINES + '</svg>'; },
    front: function () { return '<i class="mtfr"></i>'; },
    photo: { pad: .022, css: '.np-photo { ' + GLASS + ' box-shadow: 0 1vmin 2.6vmin rgba(6,4,16,.5), inset 0 0 0 .14vmin rgba(255,232,216,.5); overflow: hidden; }\n.np-photo::before { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: calc(var(--pb) * 1.35); z-index: 1; pointer-events: none; background: ' + R + ' 50% 100%/auto 104% repeat-x; }\n.np-photo-img { box-shadow: 0 0 0 .14vmin rgba(255,226,206,.65); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(180deg, #34325a, #5c4468 52%, #a06664); }\n' }
  });
})();
