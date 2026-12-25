// Panel: Space Opera. Dark cabin glass with an amber line along the foot and a worn steel clamp in two opposite corners, away from
// where titles start.
// Pictures: public/themes/art/spaceopera-tr and -bl.webp, made by tools/spaceopera-art.py.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  var A = function (k) { return '/themes/art/spaceopera-' + k + '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''); }, F = 'html.face-spaceopera', BARE = [F, F + '-flip', F + '-digital'].map(function (x) { return x + ' .np-panel#clockface'; }).join(', ');
  NPPanel.register('spaceopera', { css:
    '.np-panel { color: #f3ead7; background-color: rgba(10,16,20,.6); background-image: url(' + A('tr') + '), url(' + A('bl') + '), linear-gradient(90deg, rgba(255,160,70,0), rgba(255,170,80,.85) 30%, rgba(255,170,80,.85) 70%, rgba(255,160,70,0)), linear-gradient(135deg, rgba(200,224,232,.14), rgba(200,224,232,.02) 40%); background-repeat: no-repeat; background-size: 8.6vmin 8.6vmin, 8.6vmin 8.6vmin, 64% .22vmin, 100% 100%; background-position: right .5vmin top .5vmin, left .5vmin bottom .5vmin, 50% calc(100% - .5vmin), 0 0;' +
    ' -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: inset 0 0 0 .14vmin rgba(214,226,230,.34), 0 1.6vmin 4.5vmin rgba(0,0,0,.5); }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(12,18,23,.93); }\n' +
    'html:not(.shape-rect) .np-panel#clockface { background-image: linear-gradient(135deg, rgba(200,224,232,.14), rgba(200,224,232,.02) 40%); }\n' +
    BARE + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' });
})();
