// Panel: Skating Pond. Deep blue ice with the lines of blades in two corners, inside the clock's rim: an ink line, cream paper
// and a red rule. The theme's own clocks bring their own ice, so the panel steps aside there.
// Built-in panel; see public/panels/engine.js for the contract.
(function () {
  'use strict';
  function loops(n) {   // circles and a figure of eight, each skated twice and never quite the same
    var s = '', i, t, d, b; [[52, 40, 46, 0], [120, 34, 40, 1], [36, 104, 34, 0], [8, 8, 78, 0]].forEach(function (k, m) { for (i = 0; i < 2; i++) { d = ''; for (t = 0; t <= 70; t++) { b = t / 70 * 6.7 + m * 1.7 + n; var z = k[2] * (1 - .07 * t / 70 - .1 * i); d += (t ? 'L' : 'M') + (k[0] + (k[3] ? Math.sin(b) : Math.cos(b)) * z).toFixed(1) + ' ' + (k[1] + (k[3] ? Math.sin(2 * b) * .5 : Math.sin(b) * .82) * z).toFixed(1); } s += '<path d="' + d + '" stroke-width="' + (i ? 1 : 1.5) + '"/>'; } });
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160"><g fill="none" stroke="#eaf6f8" stroke-opacity=".2" stroke-linecap="round"' + (n ? ' transform="rotate(180 100 80)"' : '') + '>' + s + '</g></svg>') + '")';
  }
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-pond' + x + ' .np-panel#clockface'; });
  NPPanel.register('pond', { css:
    '.np-panel { background: ' + loops(0) + ' 0 0 / 22vmin auto no-repeat, ' + loops(1) + ' 100% 100% / 22vmin auto no-repeat, linear-gradient(160deg, #2f6076, #23495f 55%, #1b3b50); -webkit-backdrop-filter: none; backdrop-filter: none; color: #fbf6e8;' +
    ' box-shadow: inset 0 0 0 .16vmin #1f1a17, inset 0 .4vmin 1.8vmin rgba(8,26,38,.6), 0 0 0 .5vmin #efe2c2, 0 0 0 .66vmin #c8322b, 0 0 0 .92vmin #efe2c2, 0 0 0 1.2vmin #1f1a17, 0 1.8vmin 4vmin 1vmin rgba(18,30,46,.45); }\n' +
    'html:not(.shape-rect) .np-panel#clockface { background: linear-gradient(160deg, #2f6076, #23495f 55%, #1b3b50); }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; }\n'
  });
})();
