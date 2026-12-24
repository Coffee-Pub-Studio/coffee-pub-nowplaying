// Panel: Holiday Plaid. Bottle-green glass with a tartan cloth corner sewn on at the top right and the bottom left, and a
// line of cream stitching round the edge. Dark on purpose: every widget's text is light, and the plaid behind it is busy.
// Built-in panel; see public/panels/engine.js for the contract. The cloth comes from public/scenes/tartan.js.
(function () {
  var P = window.NPTartan;
  function corner(turn) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs>' + P.defs('p', 30) + '</defs><g transform="rotate(' + turn + ' 20 20)"><path d="M0 0H38L0 38Z" fill="#020a05" fill-opacity=".4" transform="translate(.6 1.200)"/><path d="M0 0H37L0 37Z" fill="url(#pred)"/>' + P.whip('M35.200 1.800L1.800 35.200', '#fffaf0', 3, .8, 2.7) + '</g></svg>') + '")';
  }
  // (will-change: with no blur in Lite, it is what keeps the stitching inside its own panel.)
  NPPanel.register('plaid', { css:
    '.np-panel { background-color: rgba(9,40,25,0.74); background-image: ' + corner(90) + ', ' + corner(270) + ', linear-gradient(135deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.03) 28%, rgba(255,255,255,0) 44%); background-repeat: no-repeat; background-size: 6.8vmin 6.8vmin, 6.8vmin 6.8vmin, auto; background-position: 100% 0, 0 100%, 0 0; -webkit-backdrop-filter: blur(16px) saturate(1.1); backdrop-filter: blur(16px) saturate(1.1);' +
    ' box-shadow: 0 2vmin 6vmin rgba(2,12,6,0.55), inset 0 0 0 0.16vmin rgba(255,250,232,0.4); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: 0.75vmin; border: 0.24vmin dashed rgba(246,236,216,0.62); border-radius: 2.2vmin; pointer-events: none; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(13,48,31,0.95); will-change: transform; }\n' +
    // A clock brings its own cloth and stitching: plain glass behind it.
    '.np-panel#clockface { background-color: rgba(9,40,25,0.5); background-image: linear-gradient(135deg, rgba(255,255,255,0.24), rgba(255,255,255,0.05) 45%, rgba(255,255,255,0.12)); background-size: auto; }\n.np-panel#clockface::before { display: none; }\n' });
})();
