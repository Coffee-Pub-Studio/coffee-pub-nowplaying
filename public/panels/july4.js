// Panel: 4th of July. Navy glass with the soft folds of a flag hanging in it, a fine brass edge, and pleated bunting in two
// corners. The theme's own clocks bring their own case, so the panel steps aside there. Needs scenes/parade.js.
(function () {
  'use strict';
  var P = window.NPParade, f = P.f, own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-july4' + x + ' .np-panel#clockface'; });
  function corner(a0) { var x = a0 === 180 ? 40 : 0, y = a0 === 180 ? 0 : 40; return P.uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs>' + P.gather('g', 38) + '</defs><g transform="translate(' + x + ' ' + y + ')">' + P.fan(37, a0, a0 + 90, 9, 'g') + '</g></svg>'); }
  // Stripes that rise and fall like cloth on a pole, very faint, with the light on each fold.
  var s = '', i; for (i = 0; i < 7; i++) { var y = 4 + i * 28; s += '<path d="M0 ' + y + 'C50 ' + (y - 16) + ' 80 ' + (y + 14) + ' 130 ' + (y + 2) + 'S230 ' + (y - 14) + ' 300 ' + (y + 6) + 'V' + (y + 20) + 'C230 ' + y + ' 180 ' + (y + 4) + ' 130 ' + (y + 16) + 'S50 ' + (y - 2) + ' 0 ' + (y + 14) + 'Z" fill="' + (i % 2 ? '#dfe6ff' : '#e0333f') + '" fill-opacity="' + (i % 2 ? .055 : .13) + '"/>'; }
  var FLAG = P.uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" preserveAspectRatio="none"><defs><linearGradient id="l" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".2" stop-color="#fff" stop-opacity=".07"/><stop offset=".36" stop-color="#000" stop-opacity=".16"/><stop offset=".58" stop-color="#fff" stop-opacity=".06"/><stop offset=".78" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/></linearGradient></defs>' + s + '<path d="M0 0H300V200H0Z" fill="url(#l)"/></svg>');
  NPPanel.register('july4', { css:
    '.np-panel { background: linear-gradient(160deg, rgba(30,48,106,.72), rgba(12,20,54,.8)); -webkit-backdrop-filter: blur(14px) saturate(1.25); backdrop-filter: blur(14px) saturate(1.25); box-shadow: 0 1.6vmin 4.4vmin rgba(2,4,18,.5), inset 0 0 0 .2vmin #dcb263, inset 0 0 0 .34vmin rgba(40,24,6,.5); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: .2vmin; border-radius: inherit; overflow: hidden; pointer-events: none; z-index: -1; background: ' + corner(180) + ' 100% 0/6.4vmin 6.4vmin no-repeat, ' + corner(0) + ' 0 100%/4.6vmin 4.6vmin no-repeat, ' + FLAG + ' 0 0/100% 100% no-repeat; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(160deg, #1e306a, #0c1436); }\n' +
    'html:not(.shape-rect) .np-panel#clockface::before { background: ' + FLAG + ' 0 0/100% 100% no-repeat; }\n' + own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n' + own.map(function (x) { return x + '::before'; }).join(', ') + ' { display: none; }\n'
  });
})();
