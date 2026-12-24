// Panel: Christmas Comics. A comic caption box in pine-green glass: an ink edge with a cream line inside it, dots that fade
// up from the foot, a little snow under the top edge and a sprig of holly in the corner. Dark, because widget text is light.
// Built-in panel; see public/panels/engine.js for the contract. Drawing kit: public/scenes/comickit.js.
(function () {
  var C = window.NPComic, INK = C.INK;
  function img(w, h, d) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '">' + d + '</svg>') + '")'; }
  var holly = img(24, 14, '<g transform="translate(12 7.500)rotate(6)">' + C.holly(.6) + '</g>');
  // Snow that repeats along the top: the same height at both ends of the tile.
  var snow = img(120, 9, '<path d="M-2 -3H122V3.400C117 3.400 117 5.600 113 5.600S107 3.100 102 3.300S96 7 91 7S86 3.400 81 3.400S75 5 70 5S65 2.900 60 3.100S54 6.300 49 6.300S44 3.200 39 3.200S33 5.400 28 5.400S22 3.100 17 3.300S12 6 7 6S3 3.400 -2 3.400Z" fill="#fff" stroke="' + INK + '" stroke-width="1"/>');
  var dots = img(100, 100, '<defs>' + C.dots('d', 5, .3, '#8fe0a8', .3) + '<linearGradient id="g" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="m"><rect width="100" height="100" fill="url(#g)"/></mask></defs><rect width="100" height="100" fill="url(#d)" mask="url(#m)"/>');
  NPPanel.register('comics', { css:
    '.np-panel { border: 0; background-color: rgba(12,52,34,0.78); background-image: ' + holly + ', ' + snow + ', ' + dots + ', linear-gradient(135deg, rgba(255,255,255,0.17), rgba(255,255,255,0) 40%);' +
    ' background-repeat: no-repeat, repeat-x, repeat-x, no-repeat; background-size: 8.4vmin 4.9vmin, 18vmin 1.35vmin, 14vmin 14vmin, auto; background-position: right 0.7vmin top 0.8vmin, 0 0, 0 100%, 0 0;' +
    ' -webkit-backdrop-filter: blur(13px) saturate(1.2); backdrop-filter: blur(13px) saturate(1.2); box-shadow: 0 0 0 0.42vmin ' + INK + ', inset 0 0 0 0.26vmin rgba(255,250,240,0.85), 0 2.4vmin 5vmin rgba(0,0,0,0.45); }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(16,62,41,0.94); }\n' +
    // The clocks bring their own page: clear glass behind them.
    '.np-panel#clockface { background-color: rgba(240,248,255,0.26); background-image: linear-gradient(135deg, rgba(255,255,255,0.4), rgba(255,255,255,0.06) 50%, rgba(255,255,255,0.28)); background-size: auto; background-position: 0 0; }\n' });
})();
