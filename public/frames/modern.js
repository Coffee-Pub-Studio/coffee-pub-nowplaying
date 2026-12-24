// Album art frame + photo look: Modern. A clear glass border that carries the Modern clock's minute track round the
// cover: a fine mark a minute, a bar an hour, and the one at twelve o'clock in orange. The glass has a little ink in it, so
// the marks also read on a pale colour.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  'use strict';
  var S = 'html.np-std.af-modern ', a = function (n) { return 'calc(var(--art) * ' + n + ')'; }, PAD = .058;
  var GLASS = 'linear-gradient(160deg, rgba(251,246,234,.26), rgba(251,246,234,.13) 55%, rgba(251,246,234,.18)), rgba(27,27,31,.26)', BLUR = 'blur(10px) saturate(1.15)';
  function track() {
    var s = '', i, t, k, h, p = function (r) { return (50 + Math.sin(t) * k * r).toFixed(2) + ' ' + (50 - Math.cos(t) * k * r).toFixed(2); };
    for (i = 0; i < 60; i++) {   // k stretches the circle to a square
      t = i * Math.PI / 30; k = 1 / Math.max(Math.abs(Math.sin(t)), Math.abs(Math.cos(t))); h = i % 5 === 0;
      s += '<path d="M' + p(h ? 48.5 : 48) + 'L' + p(h ? 45.7 : 46.3) + '" stroke="' + (i ? '#fbf6ea' : '#ff9d1c') + '" stroke-opacity="' + (h ? 1 : .6) + '" stroke-width="' + (i ? h ? .8 : .28 : 1.3) + '"/>';
    }
    return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block">' + s + '</svg>';
  }
  NPFrame.register('modern', {
    front: track,
    css: S + '#art-wrap { padding: ' + a(PAD) + '; border-radius: ' + a(.03) + '; background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: 0 1.4vmin 4vmin rgba(0,0,0,.42), 0 .3vmin .9vmin rgba(0,0,0,.25); }\n' +
      S + '#artph { inset: ' + a(PAD) + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + a(.006) + '; box-shadow: 0 0 0 ' + a(.0022) + ' rgba(27,27,31,.55); }\n' +
      S + '#art-wrap::before { display: none; }\n' + S + '#art-wrap::after { border-radius: inherit; background: none; box-shadow: inset 0 0 0 max(1px, ' + a(.0022) + ') rgba(251,246,234,.5); }\n' +
      S + '#affront { display: block; inset: 0; pointer-events: none; }\n' +
      'html.lite.np-std.af-modern #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(74,78,88,.92); }\n',
    photo: { pad: .015, css: '.np-photo { background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; border-radius: calc(var(--rad) * .6); box-shadow: inset 0 0 0 max(1px, .14vmin) rgba(251,246,234,.5), 0 .9vmin 2.6vmin rgba(0,0,0,.42); }\n' +
      '.np-photo::after { content: ""; position: absolute; z-index: 2; pointer-events: none; left: 50%; top: calc(var(--pb) * .2); width: calc(var(--pb) * .24); height: calc(var(--pb) * .6); margin-left: calc(var(--pb) * -.12); background: #ff9d1c; }\n' +
      '.np-photo-img { border-radius: calc(var(--rad) * .15); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(74,78,88,.92); }\n' }
  });
})();
