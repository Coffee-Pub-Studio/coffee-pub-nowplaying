// Panel: Valentine's Day. Deep rose glass with a narrow paper lace edge.
// Built-in panel; see public/panels/engine.js for the contract. Drawing kit: public/scenes/sweets.js.
(function () {
  // The lace is a border image: one scallop to a tile (points inwards), and a little heart in each corner.
  var K = window.NPSweets, T = 4, i, s = '', q = '<g fill="#ffe9e6" fill-rule="evenodd">';
  function lobe(x, y, r) { return '<path transform="translate(' + x + ' ' + y + ')rotate(' + r + ')scale(1.01 1.08)" d="' + K.SCALLOP + '"/>'; }
  for (i = 0; i < 3; i++) { var c = T * (i + 1.5); s += lobe(c, .3, 180) + lobe(c, 5 * T - .3, 0) + lobe(.3, c, 90) + lobe(5 * T - .3, c, 270); }
  [[2.2, 2.2, -45], [17.8, 2.2, 45], [17.8, 17.8, 135], [2.2, 17.8, 225]].forEach(function (p) { s += '<path transform="translate(' + p[0] + ' ' + p[1] + ')rotate(' + p[2] + ')scale(1.25)" d="' + K.HEART + '"/>'; });
  var LACE = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 20 20">' + q + s + '</g></svg>') + '")';
  NPPanel.register('valentine', { css:
    '.np-panel { background: linear-gradient(150deg, rgba(255,176,194,0.20), rgba(255,176,194,0.03) 36%, rgba(255,176,194,0) 60%), rgba(94,10,38,0.58); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 5.5vmin rgba(20,0,8,0.5), inset 0 0 0 1px rgba(255,205,214,0.45); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: .5vmin; z-index: -1; pointer-events: none; border: 1.7vmin solid transparent; border-image: ' + LACE + ' 80 / calc(var(--k) * 1.7) / 0 round; opacity: .82; }\n' +
    NPPanel.rim(2.3, 2.3) + '.np-panel:not(#clockface)::before { inset: calc(var(--k) * .5); }\n' +
    'html:not(.shape-rect) .np-panel#clockface::before { display: none; } html:not(.shape-rect) .np-panel#clockface { box-shadow: 0 2vmin 5.5vmin rgba(20,0,8,0.5), inset 0 0 0 1px rgba(255,205,214,0.45), inset 0 0 0 .7vmin rgba(94,10,38,0.5), inset 0 0 0 1vmin rgba(255,233,230,0.7); }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(150deg, #7c1d3d, #4a0a22 60%); }\n' });
})();
