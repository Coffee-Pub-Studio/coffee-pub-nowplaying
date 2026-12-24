// Album art frame + photo look: 4th of July. A clear pane of glass in a thin brass edge, hung with pleated bunting like a front
// porch: a row of half fans along the top, and small stars along the foot. Needs scenes/parade.js.
(function () {
  'use strict';
  var P = window.NPParade, f = P.f, S = 'html.np-std.af-july4 ', a = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  var GLASS = 'linear-gradient(170deg, rgba(196,214,255,.26), rgba(60,84,150,.24) 45%, rgba(22,36,84,.36))', BLUR = 'blur(10px) saturate(1.3)';
  function row(n, r, id) {   // half fans side by side, their gathered middles on the top edge
    var s = '', i, w = 100 / n; for (i = 0; i < n; i++) s += '<g transform="translate(' + f(w * (i + .5)) + ' 0)">' + P.fan(r, 90, 270, 14, id) + '</g>'; return s;
  }
  function front() {
    var s = '', i; for (i = 0; i < 9; i++) s += '<g transform="translate(' + f(10 + i * 10) + ' 95.7)">' + P.star(i % 2 ? 1.05 : 1.6, i % 2 ? 'brass' : '') + '</g>';
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs>' + P.gather('jrG', 8.200) + '</defs><g class="jrfan">' + row(6, 7.7, 'jrG') + '</g>' + s + '</svg>';
  }
  var PH = P.uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs>' + P.gather('g', 36) + '</defs>' + P.fan(35, 90, 180, 9, 'g') + '</svg>');
  NPFrame.register('july4', { front: front,
    css: S + '#art-wrap { padding: ' + a(.092) + ' ' + a(.074) + ' ' + a(.082) + '; border-radius: ' + a(.012) + '; background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: 0 1.8vmin 5vmin rgba(2,4,18,.6); }\n' +
      'html.lite.np-std.af-july4 #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(#33446f, #18244c); }\n' +
      S + '#art { position: relative; } ' + S + '#artph { inset: ' + a(.092) + ' ' + a(.074) + ' ' + a(.082) + '; overflow: hidden; } ' + S + '#art, ' + S + '#artph { border-radius: ' + a(.004) + '; box-shadow: 0 0 0 ' + a(.0025) + ' #e6c179, 0 0 0 ' + a(.0045) + ' rgba(8,12,34,.7), 0 ' + a(.006) + ' ' + a(.024) + ' rgba(4,6,24,.55); }\n' +
      S + '#art-wrap::before { display: none; } ' + S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: none; box-shadow: inset 0 0 0 ' + a(.0034) + ' #e6c179, inset 0 0 0 ' + a(.0052) + ' rgba(50,30,6,.5), inset ' + a(.006) + ' ' + a(.006) + ' ' + a(.006) + ' rgba(255,255,255,.22), inset ' + a(-.006) + ' ' + a(-.008) + ' ' + a(.014) + ' rgba(6,10,40,.5); }\n' +
      S + '#affront { display: block; inset: 0; } ' + S + '#affront svg { display: block; width: 100%; height: 100%; } ' + S + '.jrfan { filter: drop-shadow(0 .6px .7px rgba(4,6,24,.6)); } html.lite .jrfan { filter: none; }\n',
    photo: { pad: .02, css: '.np-photo { background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: inset 0 0 0 .2vmin #e6c179, 0 1vmin 2.6vmin rgba(2,4,18,.55); }\n' +
      '.np-photo::before, .np-photo::after { content: ""; position: absolute; z-index: 2; top: 0; width: calc(var(--pb) * 3.1); height: calc(var(--pb) * 3.1); pointer-events: none; background: ' + PH + ' 0 0/100% 100% no-repeat; } .np-photo::before { left: 0; } .np-photo::after { right: 0; transform: scaleX(-1); }\n' +
      '.np-photo-img { box-shadow: 0 0 0 1px rgba(230,193,121,.8), 0 .3vmin 1vmin rgba(4,6,24,.5); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(#33446f, #18244c); }\n' }
  });
})();
