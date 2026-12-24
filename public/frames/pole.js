// Album art frame + photo look: North Pole. A pane of clear glass with Santa's hat hung on one corner, and a strap of
// sleigh bells from the reindeer's harness along the foot. Needs scenes/santa.js.
(function () {
  'use strict';
  var P = window.NPSanta, f = P.f, S = 'html.np-std.af-pole ', a = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  var GLASS = 'linear-gradient(145deg, rgba(232,244,255,0.3), rgba(150,196,220,0.13) 45%, rgba(190,226,240,0.22))', BLUR = 'blur(9px) saturate(1.25) brightness(1.05)';
  function strap(p, w, n, r) {   // a leather strap w units long and 5 deep, with n bells
    var s = '', i; for (i = 0; i < n; i++) s += '<g transform="translate(' + f(w * (i + .5) / n) + ' 3.200)scale(' + r + ')">' + P.bell(p) + '</g>';
    return '<rect y=".35" width="' + w + '" height="4.300" fill="#000" fill-opacity=".35"/><rect width="' + w + '" height="4.200" fill="url(#' + p + 'L)"/><path d="M0 .65H' + w + 'M0 3.550H' + w + '" stroke="#e5b044" stroke-width=".2" stroke-dasharray=".8 .5" stroke-opacity=".9"/>' + s;
  }
  function front() {
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs>' + P.defs('nq') + '<clipPath id="nqc"><rect width="100" height="110" rx="4"/></clipPath></defs>' +
      '<g clip-path="url(#nqc)"><g transform="translate(0 92.600)">' + strap('nq', 100, 9, 2.300) + '</g></g><image href="' + P.hat() + '" x="66" y="-20" width="60" height="60"/></svg>';
  }
  var STRAP = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 6"><defs>' + P.defs('nr') + '</defs>' + strap('nr', 12, 1, 1.900) + '</svg>') + '")';
  NPFrame.register('pole', { front: front,
    css: S + '#art-wrap { padding: ' + a('0.095') + '; overflow: visible; border-radius: ' + a('0.04') + '; background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: 0 1.8vmin 5vmin rgba(0,4,16,0.6); }\n' +
      'html.lite.np-std.af-pole #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(74,108,132,0.9); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + a('0.095') + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + a('0.012') + '; box-shadow: 0 0 0 ' + a('0.003') + ' rgba(255,255,255,0.75), 0 ' + a('0.008') + ' ' + a('0.025') + ' rgba(0,8,24,0.55); }\n' +
      S + '#art-wrap::before { display: none; }\n' +
      S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0) 32%); box-shadow: inset 0 0 0 ' + a('0.003') + ' rgba(255,255,255,0.6), inset ' + a('0.004') + ' ' + a('0.005') + ' ' + a('0.004') + ' rgba(255,255,255,0.5), inset ' + a('-0.005') + ' ' + a('-0.006') + ' ' + a('0.009') + ' rgba(6,30,54,0.45); }\n' +
      S + '#affront { display: block; inset: 0; z-index: 2; }\n' + S + '#affront svg { display: block; width: 100%; height: 100%; overflow: visible; }\n',
    photo: { pad: 0.022, css:
      '.np-photo { background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.6), inset -0.2vmin -0.25vmin 0.4vmin rgba(6,30,54,0.45), 0 1vmin 2.6vmin rgba(0,4,16,0.5); }\n' +
      '.np-photo::before { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: calc(var(--pb) * 1.1); z-index: 1; pointer-events: none; background: ' + STRAP + ' 50% 100% / auto 100% round no-repeat; }\n' +
      '.np-photo::after { content: ""; position: absolute; z-index: 2; pointer-events: none; width: calc(var(--pb) * 4 + 3vmin); height: calc(var(--pb) * 4 + 3vmin); right: calc((var(--pb) * 4 + 3vmin) * -.12); top: calc((var(--pb) * 4 + 3vmin) * -.04); background: url(' + P.hat() + ') center / contain no-repeat; }\n' +
      '.np-photo-img { box-shadow: 0 0 0 1px rgba(255,255,255,0.7), 0 0.4vmin 1.2vmin rgba(0,8,24,0.5); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(74,108,132,0.92); }\n' }
  });
})();
