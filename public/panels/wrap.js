// Panel: Christmas Wrap. Cranberry glass with a gold edge, tied across the top right corner with satin ribbon and a bow.
// Dark on purpose: every widget's text is light, and the wrapping paper behind it is busy.
// Built-in panel; see public/panels/engine.js for the contract. The bow comes from public/scenes/giftwrap.js.
(function () {
  var P = window.NPWrap;
  var art = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs>' + P.defs('pw') + '<linearGradient id="r" gradientUnits="userSpaceOnUse" x1="22" y1="9" x2="26" y2="5"><stop offset="0" stop-color="#970f1b"/><stop offset=".5" stop-color="#e3434b"/><stop offset="1" stop-color="#a3121e"/></linearGradient></defs>' +
    '<path d="M13 0H21L40 19V27Z" fill="#200207" fill-opacity=".35" transform="translate(-.6 .9)"/><path d="M13 0H21L40 19V27Z" fill="url(#r)"/><path d="M14.300 0L40 25.700M19.700 0L40 20.300" stroke="#ffe0a6" stroke-width=".4"/><g transform="translate(28.700 11.300)rotate(45)scale(.86)">' + P.bow('pw', 'red', true) + '</g></svg>') + '")';
  NPPanel.register('wrap', { css:
    '.np-panel { background-color: rgba(74,5,14,0.68); background-image: ' + art + ', linear-gradient(135deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 28%, rgba(255,255,255,0) 44%); background-repeat: no-repeat; background-size: 10.5vmin 10.5vmin, auto; background-position: 100% 0, 0 0; -webkit-backdrop-filter: blur(16px) saturate(1.15); backdrop-filter: blur(16px) saturate(1.15);' +
    ' box-shadow: 0 2vmin 6vmin rgba(30,0,4,0.5), inset 0 0 0 0.3vmin rgba(233,185,73,0.85), inset 0 0 0 0.45vmin rgba(74,5,14,0.6), inset 0 0 0 0.55vmin rgba(255,240,205,0.28); }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(84,7,17,0.93); }\n' +
    // A clock brings its own twine and ribbon: plain glass behind it.
    '.np-panel#clockface { background-image: linear-gradient(135deg, rgba(255,255,255,0.22), rgba(255,255,255,0.04) 45%, rgba(255,255,255,0.12)); background-size: auto; }\n' });
})();
