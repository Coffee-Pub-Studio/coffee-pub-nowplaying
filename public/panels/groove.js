// Panel: Retro Groove. Plum glass with seventies stripes running round two opposite corners; a round clock gets the
// stripes as rings.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  var C = ['#f79a63', '#f3a3bd', '#fff6ea', '#a69fdc', '#8fc6ea'];
  // Bottom left corner in tenths of a vmin, turned round for the top right. The panel's own corner radius is about 2.4vmin.
  function stripes(turn) {
    var s = C.map(function (c, i) { var o = 5 + i * 3.6, r = 34 - o, L = 210 - i * 26, U = 150 - i * 20;
      return '<path d="M' + o + ' ' + (240 - U) + 'V' + (240 - o - r) + 'A' + r + ' ' + r + ' 0 0 0 ' + (o + r) + ' ' + (240 - o) + 'H' + L + '" stroke="' + c + '"/>'; }).join('');
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><g fill="none" stroke-width="3.7" stroke-linecap="round"' + (turn ? ' transform="rotate(180 120 120)"' : '') + '>' + s + '</g></svg>') + '")';
  }
  NPPanel.register('groove', { css:
    '.np-panel { background-color: rgba(62,28,54,0.60); background-image: ' + stripes(1) + ', ' + stripes(0) + ', linear-gradient(150deg, rgba(255,240,228,0.20), rgba(255,240,228,0.03) 34%, rgba(255,240,228,0) 60%); background-repeat: no-repeat; background-size: min(24vmin, 58%) auto, min(24vmin, 58%) auto, auto; background-position: 100% 0, 0 100%, 0 0;' +
    ' -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 5.5vmin rgba(34,10,28,0.45), inset 0 0 0 1px rgba(255,236,224,0.30), inset 0 1px 0 rgba(255,255,255,0.45); }\n' +
    'html:not(.shape-rect) .np-panel#clockface { background-image: none; box-shadow: 0 2vmin 5.5vmin rgba(34,10,28,0.45), inset 0 0 0 .4vmin #f79a63, inset 0 0 0 .8vmin #f3a3bd, inset 0 0 0 1.2vmin #fff6ea, inset 0 0 0 1.6vmin #a69fdc, inset 0 0 0 2vmin #8fc6ea; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(62,28,54,0.88); }\n' });
})();
