// Panel: Forest. A dark plank with its bark still on along the top and bottom, and plants growing in two corners.
// Dark on purpose: every widget's text is light. The wood is painted by tools/forest-wood.html.
// Built-in panel; see public/panels/engine.js for the contract. Plants come from the kit in public/scenes/woodland.js.
(function () {
  var W = window.NPForest;
  // flip = the small sprig, drawn for a top left corner and mirrored to the top right, clear of left-aligned song titles.
  function corner(flip) {
    var s = '', u = function (m, x, y, r, z) { s += W.use('p', m, x, y, r, z); };
    if (flip) { u('fa', 8, 14, 4, 4.4); u('fb', 12, 10, 84, 3.6); u('fa', 10, 12, 42, 3.4); u('pin', 8, 10, 22, 3.4); u('pin', 10, 10, 64, 2.7); u('ob', 12, 12, 8, 1.9); u('oc', 12, 12, 76, 1.8); u('cone', 15, 15, 0, 2.2); u('ane7', 34, 14, 10, 1.45); u('ane7', 14, 34, 40, 1.2); }
    else { u('fa', 90, 94, 184, 5); u('fb', 94, 92, 268, 3.7); u('fa', 90, 94, 212, 3.2); u('fb', 78, 95, 200, 3); u('pin', 90, 94, 205, 3.6); u('oc', 72, 92, 190, 1.7); u('bers', 60, 92, 0, 1.6); u('toad', 82, 85, 0, 2.8); }
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>' + W.defs('p') + '</defs><g' + (flip ? ' transform="translate(100 0) scale(-1 1)"' : '') + '>' + s + '</g></svg>') + '")';
  }
  function img(n) { return 'url("/themes/art/forest-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || '') + '")'; }
  NPPanel.register('forest', {
    css: '.np-panel { background-color: #2f1f14; background-image: ' + corner(false) + ', ' + corner(true) + ', ' + img('bark-top') + ', ' + img('bark-bottom') + ', linear-gradient(180deg, rgba(0,0,0,0.05), rgba(0,0,0,0.38)), ' + img('plank') + ';' +
      ' background-repeat: no-repeat, no-repeat, repeat-x, repeat-x, no-repeat, no-repeat; background-size: min(13.5vmin, 32%) auto, min(13vmin, 32%) auto, auto 3.2vmin, auto 3.2vmin, 100% 100%, cover; background-position: right bottom, right top, 0 0, 40% 100%, 0 0, 50% 50%;' +
      ' -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: 0 0 0 0.2vmin #170d07, inset 0 0 4vmin rgba(0,0,0,0.35), 0 1.6vmin 4vmin rgba(2,6,8,0.6); }\n'
  });
})();
