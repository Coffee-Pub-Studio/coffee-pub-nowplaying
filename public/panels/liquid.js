// Panel: Liquid Light. Deep indigo glass with coloured oils pressed into two opposite corners.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  function uri(s) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" ' + s + '</svg>') + '")'; }
  function g(id, a, b, c) { return '<radialGradient id="' + id + '" cx=".42" cy=".4" r=".62"><stop offset="0" stop-color="' + a + '" stop-opacity=".4"/><stop offset=".7" stop-color="' + b + '" stop-opacity=".62"/><stop offset=".94" stop-color="' + c + '" stop-opacity=".9"/><stop offset="1" stop-color="' + b + '" stop-opacity=".7"/></radialGradient>'; }
  var D = '<defs>' + g('t', '#7ff5ea', '#1fc7c4', '#0a8fae') + g('v', '#b79bff', '#7a48ea', '#4a22b8') + g('p', '#ffc2ea', '#ff5fb8', '#d42a96') + '</defs><g stroke="#fff" stroke-opacity=".5" stroke-width=".7">';
  function e(x, y, a, b, k) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="url(#' + k + ')"/>'; }
  var tr = uri('viewBox="0 0 160 90">' + D + e(148, 4, 44, 30, 't') + e(92, 1, 24, 11, 'v') + e(60, 4, 8, 6, 'p') + e(154, 48, 13, 15, 'p') + e(132, 14, 6, 6, 'v') + e(150, 22, 4, 4, 'p') + e(94, 4, 3, 3, 't') + e(138, 40, 3, 3, 't') + '</g>');
  var bl = uri('viewBox="0 0 160 90">' + D + e(10, 88, 42, 28, 'v') + e(66, 90, 24, 10, 'p') + e(98, 86, 7, 5, 't') + e(5, 46, 11, 13, 't') + e(24, 76, 6, 6, 'p') + e(10, 68, 3.5, 3.5, 't') + e(64, 86, 3, 3, 'v') + '</g>');
  NPPanel.register('liquid', { css: '.np-panel { background-color: rgba(14,16,74,0.50); background-image: ' + tr + ', ' + bl + ', linear-gradient(135deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 28%, rgba(255,255,255,0) 44%), linear-gradient(115deg, rgba(20,150,170,0.18), rgba(90,40,200,0.16) 50%, rgba(230,60,160,0.16));' +
    ' background-repeat: no-repeat; background-size: 21vmin auto, 21vmin auto, auto, auto; background-position: 100% 0, 0 100%, 0 0, 0 0; -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 6vmin rgba(0,0,0,0.5), inset 0 0 0 1px rgba(215,232,255,0.32), inset 0 1px 0 rgba(255,255,255,0.5); }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: rgba(14,16,74,0.84); }\n' });
})();
