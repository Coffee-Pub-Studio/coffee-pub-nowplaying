// Album art frame + photo look: Sliding Tiles. A tray of clear glass tiles round the cover, one place left empty. Every so often the
// tile beside the gap slides into it and back.
(function () {
  'use strict';
  var S = 'html.np-std.af-slide ', a = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  var TRAY = 'linear-gradient(145deg, rgba(38,92,108,.42), rgba(12,44,55,.5) 55%, rgba(9,34,43,.56))', BLUR = 'blur(9px) saturate(1.25)';
  // Square tiles in the corners, five long ones along each side; the fourth along the bottom is the gap.
  var C = 8.4, L = (100 - 2 * C) / 5;
  function back() {
    var s = '', i, k;
    function put(x, y, w, h, c) { s += '<i class="' + (c || '') + '" style="left:' + x.toFixed(3) + '%;top:' + y.toFixed(3) + '%;width:' + w.toFixed(3) + '%;height:' + h.toFixed(3) + '%"></i>'; }
    [[0, 0], [100 - C, 0], [0, 100 - C], [100 - C, 100 - C]].forEach(function (p, k) { put(p[0], p[1], C, C, k === 3 ? 'stfc' : ''); });
    for (i = 0; i < 5; i++) {
      k = C + i * L; put(k, 0, L, C); put(0, k, C, L); put(100 - C, k, C, L);
      if (i !== 3) put(k, 100 - C, L, C, i === 2 ? 'stfm' : '');
    }
    return s;
  }
  NPFrame.register('slide', { back: back,
    css: S + '#art-wrap { padding: ' + a(.085) + '; overflow: visible; border-radius: ' + a(.022) + '; background: ' + TRAY + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: 0 1.8vmin 5vmin rgba(2,12,16,.6), 0 0 0 ' + a(.003) + ' rgba(190,227,234,.5), inset 0 0 ' + a(.012) + ' rgba(2,14,19,.6); }\n' +
      'html.lite.np-std.af-slide #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(20,58,70,.94); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + a(.085) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + a(.01) + '; box-shadow: 0 0 0 ' + a(.0026) + ' rgba(214,238,243,.5), 0 ' + a(.006) + ' ' + a(.02) + ' rgba(2,12,16,.65); }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art-wrap::after { border-radius: inherit; background: none; box-shadow: none; }\n' +
      S + '#afback { display: block; position: absolute; inset: ' + a(.004) + '; pointer-events: none; }\n' +
      S + '#afback i { position: absolute; padding: ' + a(.0024) + '; box-sizing: border-box; }\n' +
      S + '#afback i::before { content: ""; display: block; width: 100%; height: 100%; border-radius: ' + a(.012) + '; background: linear-gradient(145deg, rgba(255,255,255,.3), rgba(255,255,255,.09) 45%, rgba(255,255,255,.04)); box-shadow: inset 0 ' + a(.0016) + ' 0 rgba(255,255,255,.55), inset 0 0 0 ' + a(.0012) + ' rgba(255,255,255,.2), 0 ' + a(.002) + ' ' + a(.005) + ' rgba(0,0,0,.35); }\n' +
      S + '#afback .stfc::before { background: linear-gradient(145deg, #f58a6b, #dd5a3c 50%, #a83a23); }\n' +
      S + '#afback .stfm { animation: stfm 24s cubic-bezier(.6,0,.3,1) infinite; } @keyframes stfm { 0%, 44% { transform: none; } 48%, 94% { transform: translateX(100%); } 98%, 100% { transform: none; } }\nhtml.lite.af-slide #afback .stfm { animation: none; } @media (prefers-reduced-motion: reduce) { ' + S + '#afback .stfm { animation: none; } }\n',
    photo: { pad: .015, css: '.np-photo { background: ' + TRAY + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; border-radius: calc(var(--rad) * .5); box-shadow: inset 0 0 0 .16vmin rgba(214,238,243,.6), 0 1vmin 2.6vmin rgba(2,12,16,.55); }\n' +
      '.np-photo::after { content: ""; position: absolute; z-index: 2; pointer-events: none; right: calc(var(--pb) * .16); bottom: calc(var(--pb) * .16); width: calc(var(--pb) * .7); height: calc(var(--pb) * .7); border-radius: 18%; background: linear-gradient(145deg, #f58a6b, #dd5a3c 50%, #a83a23); box-shadow: inset 0 .1vmin 0 rgba(255,255,255,.5); }\n' +
      '.np-photo-img { border-radius: calc(var(--rad) * .3); box-shadow: 0 0 0 1px rgba(214,238,243,.4); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(20,58,70,.94); }\n' }
  });
})();
