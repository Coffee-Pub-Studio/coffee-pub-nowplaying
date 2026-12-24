// Album art frame: Retro Groove. A clear glass pane with round corners and seventies stripes running round two opposite
// corners, each stripe a little longer than the last. Photos get the stripes all the way round.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  var S = 'html.np-std.af-groove ', C = ['#f79a63', '#f3a3bd', '#fff6ea', '#a69fdc', '#8fc6ea'];
  var css =
    S + '#art-wrap { padding: calc(var(--art) * 0.085); border-radius: calc(var(--art) * 0.09); background: linear-gradient(135deg, rgba(255,240,228,0.26), rgba(92,42,78,0.30)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 5.5vmin rgba(34,10,28,0.5); }\n' +
    S + '#art, ' + S + '#artph { border-radius: calc(var(--art) * 0.026); box-shadow: 0 0 0 calc(var(--art) * 0.005) rgba(255,246,234,0.92), 0 calc(var(--art) * 0.008) calc(var(--art) * 0.028) rgba(34,10,28,0.5); }\n' +
    S + '#artph { inset: calc(var(--art) * 0.085); overflow: hidden; }\n' + S + '#art-wrap::after { display: none; }\n' + S + '#affront { display: block; inset: 0; }\n' +
    '.lite.np-std.af-groove #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(104,58,88,0.78); }\n';
  // Stripes round the bottom right corner; along = how far each runs from the corner.
  function corner(along, up) {
    return C.map(function (c, i) {
      var o = 1.9 + i * 1.22, e = 100 - o, r = 11 - o, d = 'M' + (100 - along[i]) + ' ' + e + 'H' + (e - r) + 'A' + r + ' ' + r + ' 0 0 0 ' + e + ' ' + (e - r) + 'V' + (100 - up[i]);
      return '<path d="' + d + '" stroke="#2a1024" stroke-opacity=".3" stroke-width="1.22" transform="translate(.15 .35)"/><path d="' + d + '" stroke="' + c + '" stroke-width="1.24"/><path d="' + d + '" stroke="#fff" stroke-opacity=".38" stroke-width=".2" transform="translate(-.3 -.3)"/>';
    }).join('');
  }
  function front() {
    return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="rgfE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/></linearGradient></defs>' +
      '<g fill="none" stroke-linecap="round">' + corner([74, 68, 62, 56, 50], [58, 52, 46, 40, 34]) + '<g transform="rotate(180 50 50)">' + corner([44, 39, 34, 29, 24], [56, 50, 44, 38, 32]) + '</g></g>' +
      '<rect x=".35" y=".35" width="99.3" height="99.3" rx="8.7" fill="none" stroke="url(#rgfE)" stroke-width=".6"/></svg>';
  }
  NPFrame.register('groove', { css: css, front: front, photo: { pad: 0.02, css:
    '.np-photo { border-radius: calc(var(--rad) + var(--pb)); background: #fff6ea; box-shadow: 0 1.2vmin 3.4vmin rgba(34,10,28,0.45), ' + C.map(function (c, i) { return 'inset 0 0 0 calc(var(--pb) * ' + ((i + 1) * 0.17).toFixed(2) + ') ' + c; }).join(', ') + '; }\n' +
    '.np-photo-img { border-radius: var(--rad); box-shadow: 0 0 0 1px rgba(75,35,56,0.25); }\n' } });
})();
