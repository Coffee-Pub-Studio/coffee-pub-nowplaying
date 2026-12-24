// Album art frame + photo look: Northern Lights. A pane of clear glass that lets the background through, with a curtain of
// aurora caught inside it, rising off the edge of the cover, and a few stars. Needs scenes/polar.js.
(function () {
  'use strict';
  var A = window.NPAurora, S = 'html.np-std.af-fjord ', N = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  var GLASS = 'background: linear-gradient(150deg, rgba(120,190,205,.2), rgba(20,60,80,.16) 45%, rgba(40,110,115,.24)); -webkit-backdrop-filter: blur(10px) saturate(1.3) brightness(.92); backdrop-filter: blur(10px) saturate(1.3) brightness(.92);';
  NPFrame.register('fjord', {
    css: S + '#art-wrap { padding: ' + N(.1) + '; border-radius: ' + N(.05) + '; ' + GLASS + ' box-shadow: 0 1.8vmin 5vmin rgba(0,4,12,.55), 0 0 6vmin rgba(70,255,180,.14); }\n' +
      'html.lite.np-std.af-fjord #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(14,44,60,.86); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + N(.1) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + N(.012) + '; box-shadow: 0 0 0 ' + N(.0025) + ' rgba(214,255,238,.75), 0 0 ' + N(.02) + ' rgba(110,255,196,.45); }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(135deg, rgba(255,255,255,.13), rgba(255,255,255,0) 30%); box-shadow: inset 0 0 0 ' + N(.003) + ' rgba(222,248,255,.5), inset ' + N(.004) + ' ' + N(.005) + ' ' + N(.004) + ' rgba(255,255,255,.4), inset ' + N(-.005) + ' ' + N(-.006) + ' ' + N(.01) + ' rgba(4,36,48,.6); }\n' +
      S + '#afback { display: block; position: absolute; inset: 0; border-radius: inherit; overflow: hidden; pointer-events: none; }\n.nlfr { position: absolute; inset: 0; background-size: 100% 100%; } .nlfr + .nlfr { animation: nlfr 11s ease-in-out infinite; } @keyframes nlfr { 0%, 100% { opacity: 0; } 50% { opacity: .85; } }\n' +
      'html.lite .nlfr + .nlfr { animation: none; } @media (prefers-reduced-motion: reduce) { .nlfr + .nlfr { animation: none; } }\n' + S + '#affront { display: block; inset: 0; }\n',
    back: function () { return [3, 9].map(function (n) { return '<i class="nlfr" style="background-image:url(' + A.around('fr' + n, 80, 80, 1.4, 10, { seed: n, side: .62, a: .62, fold: 1.7, wob: .35 }, 8) + ')"></i>'; }).join(''); },
    front: function () {
      var R = A.rng(77), s = '', i, st = [[95, 5.2, 2.9], [90.4, 3.4, 1], [96.6, 11.4, 1.2], [5, 94.6, 2.2], [10.4, 96.4, .95], [3.5, 88.5, 1]];
      for (i = 0; i < 46; i++) { var a = R() * 98 + 1, b = 1.6 + R() * 6.6, e = i % 4, x = e === 0 ? a : e === 1 ? 100 - b : e === 2 ? a : b, y = e === 0 ? b : e === 1 ? a : e === 2 ? 100 - b : a; s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (.1 + .16 * R()).toFixed(2) + '" fill="#fff" fill-opacity="' + (.4 + .5 * R()).toFixed(2) + '"/>'; }
      st.forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] * 1.5 + '" fill="url(#nlFs)"/><path d="' + A.star(p[0], p[1], p[2], .2) + '" fill="#fff"/>'; });
      return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block;overflow:visible"><defs><radialGradient id="nlFs"><stop offset="0" stop-color="#e6fff5" stop-opacity=".8"/><stop offset="1" stop-color="#7dffc4" stop-opacity="0"/></radialGradient></defs>' + s + '</svg>';
    },
    photo: { pad: .022, css: '.np-photo { ' + GLASS + ' box-shadow: 0 1vmin 2.6vmin rgba(0,4,12,.5), 0 0 3vmin rgba(70,255,180,.16), inset 0 0 0 .14vmin rgba(222,248,255,.5); }\n.np-photo::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: url(' + A.around('ph', 91, 91, 1, 4.5, { seed: 5, side: .7, a: .7, fold: 1, wob: .2 }, 7) + ') 0 0/100% 100%; }\n.np-photo-img { box-shadow: 0 0 0 .16vmin rgba(214,255,238,.75); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(14,44,60,.9); }\n' }
  });
})();
