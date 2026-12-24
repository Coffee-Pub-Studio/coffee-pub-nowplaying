// Album art frame + photo look: New Wave. Smoked glass with a pink and teal neon tube round it and pieces of acrylic stuck on two
// corners, the shapes of the New Wave background. Needs scenes/newwave.js.
(function () {
  'use strict';
  var W = window.NPWave, S = 'html.np-std.af-newwave ', a = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  var GLASS = 'linear-gradient(140deg, rgba(74,72,140,.42), rgba(20,22,58,.5) 45%, rgba(16,40,72,.46))', BLUR = 'blur(8px) saturate(1.3) brightness(.92)';
  function put(p, k, c, r, x, y, rot) { return '<g transform="translate(' + x + ' ' + y + ')rotate(' + (rot || 0) + ')">' + W.shape(p, k, c, r) + '</g>'; }
  var TUBE = 'M7 2.6H93A4.4 4.4 0 0 1 97.4 7V93A4.4 4.4 0 0 1 93 97.4H7A4.4 4.4 0 0 1 2.6 93V7A4.4 4.4 0 0 1 7 2.6Z';
  function top(p) { return put(p, 'half', 'mint', 7, 97, 7.5, 45) + put(p, 'tri', 'pink', 6.2, 88, 1.6, -14) + put(p, 'squig', 'yellow', 5.6, 98.5, 19, 78) + put(p, 'ring', 'cyan', 3, 78.2, 2.4); }
  function foot(p) { return put(p, 'square', 'lilac', 5.6, 3.6, 95.5, 14) + put(p, 'zig', 'yellow', 6, 16.5, 97.6, -4) + put(p, 'ring', 'pink', 4, 2.6, 83.5) + put(p, 'plus', 'cyan', 3.2, 27.6, 97.4, 20); }
  function front() { return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs>' + W.defs('nf') + '</defs>' + W.neon(TUBE, 'url(#nfN)', 'url(#nfM)', .62) + top('nf') + foot('nf') + '</svg>'; }
  function bit(vb, s) { return W.uri(100, 100, '<defs>' + W.defs('nf') + '</defs>' + s, vb); }
  NPFrame.register('newwave', { front: front,
    css: S + '#art-wrap { padding: ' + a('0.07') + '; overflow: visible; border-radius: ' + a('0.06') + '; background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: 0 1.8vmin 5vmin rgba(4,4,22,.6), ' + a('-0.02') + ' ' + a('-0.02') + ' ' + a('0.09') + ' rgba(255,79,147,.22), ' + a('0.02') + ' ' + a('0.02') + ' ' + a('0.09') + ' rgba(34,214,214,.22); }\n' +
      'html.lite.np-std.af-newwave #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(28,30,72,.94); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + a('0.07') + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + a('0.012') + '; box-shadow: 0 0 0 ' + a('0.0026') + ' rgba(255,255,255,.5), 0 ' + a('0.006') + ' ' + a('0.022') + ' rgba(4,4,22,.65); }\n' +
      S + '#art-wrap::before { display: none; }\n' +
      S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(135deg, rgba(255,255,255,.16), rgba(255,255,255,0) 30%); box-shadow: inset 0 0 0 ' + a('0.002') + ' rgba(255,255,255,.3); }\n' +
      S + '#affront { display: block; inset: 0; z-index: 2; }\n' + S + '#affront svg { display: block; width: 100%; height: 100%; overflow: visible; }\n',
    photo: { pad: 0.018, edge: true, css:   // photos are clipped at their edge, so the corner pieces stay inside it
      '.np-photo { background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: 0 0 0 .24vmin #ff6fa8, .1vmin .1vmin 0 .3vmin #22d6d6, 0 0 1.6vmin rgba(167,123,255,.55), 0 1vmin 2.6vmin rgba(4,4,22,.55); }\n' +
      '.np-photo::before, .np-photo::after { content: ""; position: absolute; z-index: 2; pointer-events: none; width: calc(var(--pb) * 2 + 5vmin); height: calc(var(--pb) * 2 + 5vmin); background: center / contain no-repeat; }\n' +
      '.np-photo::before { right: 0; top: 0; background-image: ' + bit('71 -7 34 34', top('nf')) + '; }\n.np-photo::after { left: 0; bottom: 0; background-image: ' + bit('-5 70 37 37', foot('nf')) + '; }\n' +
      '.np-photo-img { box-shadow: 0 0 0 1px rgba(255,255,255,.45), 0 .3vmin 1vmin rgba(4,4,22,.6); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(28,30,72,.94); }\n' }
  });
})();
