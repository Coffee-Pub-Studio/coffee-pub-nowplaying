// Panel: New Year's Eve. Midnight-blue glass with a double line of gold, a faint sunrise of deco rays from the foot and a gold fan
// in two corners. The theme's own clocks bring their own case, so the panel steps aside there. Needs scenes/gala.js.
(function () {
  'use strict';
  var G = window.NPGala, f = G.f, own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-newyear' + x + ' .np-panel#clockface'; }), s = '', i;
  for (i = 0; i < 30; i += 2) { var a = Math.PI * i / 30, b = Math.PI * (i + 1) / 30; s += '<path d="M50 104L' + f(50 - 160 * Math.cos(a)) + ' ' + f(104 - 160 * Math.sin(a)) + 'L' + f(50 - 160 * Math.cos(b)) + ' ' + f(104 - 160 * Math.sin(b)) + 'Z"/>'; }
  var RAYS = G.uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><radialGradient id="r" gradientUnits="userSpaceOnUse" cx="50" cy="104" r="100"><stop offset="0" stop-color="#ffd98f" stop-opacity=".2"/><stop offset="1" stop-color="#ffd98f" stop-opacity=".035"/></radialGradient></defs><g fill="url(#r)">' + s + '</g></svg>');
  function corner(t) { return G.uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><defs>' + G.gold('g') + '</defs><g transform="' + t + '">' + G.fan(50, 'g', 1.5) + '</g></svg>'); }
  NPPanel.register('newyear', { css:
    '.np-panel { isolation: isolate; background: linear-gradient(rgba(20,24,62,.66), rgba(9,11,34,.74)); -webkit-backdrop-filter: blur(16px) saturate(1.25); backdrop-filter: blur(16px) saturate(1.25); box-shadow: 0 1.6vmin 4.4vmin rgba(3,4,16,.5), inset 0 0 0 .18vmin #dcb263, inset 0 0 0 .52vmin rgba(8,9,24,.55), inset 0 0 0 .62vmin rgba(220,178,99,.55); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: -1; background: ' + corner('translate(5 5)') + ' 0 0/5.4vmin 5.4vmin no-repeat, ' + corner('translate(55 55)rotate(180)') + ' 100% 100%/5.4vmin 5.4vmin no-repeat, ' + RAYS + ' 0 0/100% 100% no-repeat; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(#171b45, #0a0c26); }\n' +
    'html:not(.shape-rect) .np-panel#clockface::before { background: ' + RAYS + ' 0 0/100% 100% no-repeat; }\n' + own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; overflow: visible; }\n' + own.map(function (x) { return x + '::before'; }).join(', ') + ' { display: none; }\n'
  });
})();
