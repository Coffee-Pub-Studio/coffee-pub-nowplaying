// Album art frame: Holiday Plaid. Clear glass with the cover held by four tartan cloth corners, blanket-stitched, and two
// felt ornaments (a Scottie in a tartan coat and a star) hanging from the top. The plaid behind shows through the glass.
// Built-in frame; see public/frames/engine.js for the contract. Cloth and ornaments come from public/scenes/tartan.js.
(function () {
  var P = window.NPTartan, S = 'html.np-std.af-plaid ', a = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  var GLASS = 'linear-gradient(145deg, rgba(255,255,255,0.36), rgba(240,250,238,0.16) 45%, rgba(226,240,226,0.26))', BLUR = 'blur(9px) saturate(1.15) brightness(1.15)';
  var css =
    S + '#art-wrap { padding: ' + a('0.085') + '; overflow: visible; border-radius: ' + a('0.035') + '; background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: 0 1.8vmin 5vmin rgba(4,16,8,0.6); }\n' +
    'html.lite.np-std.af-plaid #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(74,112,88,0.92); }\n' +
    S + '#art { position: relative; }\n' + S + '#artph { inset: ' + a('0.085') + '; overflow: hidden; }\n' +
    S + '#art, ' + S + '#artph { border-radius: ' + a('0.008') + '; box-shadow: 0 0 0 ' + a('0.003') + ' rgba(255,248,230,0.8), 0 ' + a('0.008') + ' ' + a('0.025') + ' rgba(4,20,10,0.6); }\n' +
    S + '#art-wrap::before { display: none; }\n' +
    S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0) 32%); box-shadow: inset 0 0 0 ' + a('0.003') + ' rgba(255,255,255,0.6), inset ' + a('0.004') + ' ' + a('0.005') + ' ' + a('0.004') + ' rgba(255,255,255,0.5), inset ' + a('-0.005') + ' ' + a('-0.006') + ' ' + a('0.009') + ' rgba(8,44,24,0.45); }\n' +
    S + '#affront { display: block; inset: 0; z-index: 2; }\n' + S + '#affront svg { overflow: visible; filter: drop-shadow(0.05vmin 0.25vmin 0.3vmin rgba(4,16,8,0.6)); }\nhtml.lite.np-std.af-plaid #affront svg { filter: none; }\n';
  // A cloth corner k units along each side, for the top left of a box whose corner radius is r.
  function corner(p, k, r, u) {
    var d = 'M0 ' + k + 'V' + r + 'A' + r + ' ' + r + ' 0 0 1 ' + r + ' 0H' + k + 'Z', e = 'M' + (k - 1.1 * u) + ' ' + 1.1 * u + 'L' + 1.1 * u + ' ' + (k - 1.1 * u);
    return '<path d="' + d + '" fill="url(#' + p + 'red)"/><path d="' + d + '" fill="none" stroke="#3a0a0c" stroke-opacity=".5" stroke-width="' + .3 * u + '"/>' + P.run('M' + (k - 3.4 * u) + ' ' + 1.1 * u + 'H' + r + 'A' + (r - 1.1 * u) + ' ' + (r - 1.1 * u) + ' 0 0 0 ' + 1.1 * u + ' ' + r + 'V' + (k - 3.4 * u), P.CREAM, .34 * u, 1 * u, .8 * u) + P.whip(e, '#fffaf0', 1.5 * u, .4 * u, 1.35 * u);
  }
  function hang(x, y, h, sc, turn) { return '<path d="M' + x + ' .2V' + y + '" stroke="#8f1820" stroke-width=".42"/><g transform="translate(' + x + ' ' + y + ')rotate(' + turn + ')scale(' + sc + ')translate(0 4.200)"><path d="M0 -4.200V' + (P.tie(h) + .2) + '" stroke="#8f1820" stroke-width="' + P.f(.42 / sc) + '"/>' + P.orn('fo', h) + '</g>'; }
  function front() {
    var i, s = ''; for (i = 0; i < 4; i++) s += '<g transform="rotate(' + i * 90 + ' 50 50)">' + corner('fp', 18.6, 3.5, 1) + '</g>';
    return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg"><defs>' + P.defs('fp', 15) + P.defs('fo', 6) + '</defs>' + s + hang(28, 1.8, 8, 1.3, -4) + hang(39.5, 1.5, 0, .78, 6) + '</svg>';
  }
  // Round photos: the same glass and cloth corners.
  function photoCorner(turn) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs>' + P.defs('q', 28) + '</defs><g transform="rotate(' + turn + ' 20 20)">' + corner('q', 36, 4, 2) + '</g></svg>') + '")'; }
  var photo = { pad: 0.022, css:
    '.np-photo { background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.6), inset -0.2vmin -0.25vmin 0.4vmin rgba(8,44,24,0.45), 0 1vmin 2.6vmin rgba(4,16,8,0.55); }\n' +
    '.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: ' + photoCorner(0) + ' left top no-repeat, ' + photoCorner(90) + ' right top no-repeat, ' + photoCorner(180) + ' right bottom no-repeat, ' + photoCorner(270) + ' left bottom no-repeat; background-size: calc(var(--pb) * 2.6 + 1vmin) calc(var(--pb) * 2.6 + 1vmin); }\n' +
    '.np-photo-img { box-shadow: 0 0 0 1px rgba(255,248,230,0.75), 0 0.4vmin 1.2vmin rgba(4,20,10,0.55); }\n' +
    '.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(74,112,88,0.92); }\n' };
  NPFrame.register('plaid', { css: css, front: front, photo: photo });
})();
