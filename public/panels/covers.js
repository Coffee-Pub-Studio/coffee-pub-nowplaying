// Panel: Cover Mosaic. The back of a record sleeve in smoked glass: a spine down the left, the faint ring a record wears
// into its sleeve, and the record itself sliding out at the right. The theme's own clocks keep their frosted glass rim.
(function () {
  'use strict';
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-covers' + x + ' .np-panel#clockface'; });
  function all(s) { return own.map(function (o) { return s.replace('@', o); }).join(', '); }
  var OUT = '2.4vmin', EDGE = 'box-shadow: 0 1.4vmin 4vmin rgba(0,0,0,.5), inset 0 0 0 max(1px, .12vmin) rgba(255,255,255,.17), inset 0 .2vmin .1vmin rgba(255,255,255,.14);';
  // spine: a paler strip, its fold, and an amber catalogue line
  var SPINE = 'linear-gradient(90deg, rgba(255,255,255,.13), rgba(255,255,255,.05) .95vmin, rgba(0,0,0,.5) 1vmin, rgba(0,0,0,.12) 1.25vmin, rgba(255,255,255,.05) 1.35vmin, rgba(255,255,255,0) 2.6vmin)';
  var LINE = 'linear-gradient(#ffb020, #ffb020) .38vmin 2.4vmin / max(1px, .22vmin) 3.4vmin no-repeat';
  NPPanel.register('covers', { css:
    '.np-panel { background: ' + LINE + ', ' + SPINE + ', linear-gradient(155deg, rgba(48,44,46,.76), rgba(17,15,18,.82)); -webkit-backdrop-filter: blur(18px) saturate(1.2); backdrop-filter: blur(18px) saturate(1.2); border-radius: .9vmin; ' + EDGE + ' }\n' +
    // the record: a whole disc as tall as the panel, cut so only the part outside the sleeve shows
    '.np-panel::before { content: ""; position: absolute; z-index: -1; pointer-events: none; height: 90%; aspect-ratio: 1; top: 5%; right: -' + OUT + '; border-radius: 50%; clip-path: inset(0 0 0 calc(100% - ' + OUT + '));' +
    ' background: conic-gradient(from 60deg, rgba(255,255,255,0) 0deg, rgba(255,255,255,.34) 26deg, rgba(255,255,255,0) 52deg, rgba(255,255,255,0) 360deg), repeating-radial-gradient(closest-side, #0c0c0e 0, #0c0c0e .22vmin, #232327 .3vmin, #0c0c0e .4vmin); box-shadow: inset 0 0 0 .18vmin #2c2c31; }\n' +
    // ring wear
    '.np-panel::after { content: ""; position: absolute; z-index: -1; pointer-events: none; inset: 0; background: radial-gradient(circle closest-side at 50% 50%, rgba(255,255,255,0) 86%, rgba(255,255,255,.055) 88%, rgba(255,255,255,.02) 91%, rgba(255,255,255,.05) 93%, rgba(255,255,255,0) 95%); }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: ' + LINE + ', ' + SPINE + ', linear-gradient(155deg, #2b282a, #131114); }\n' +
    // a round clock has no spine or corners: plain dark sleeve board
    'html:not(.shape-rect) .np-panel#clockface { border-radius: 50%; background: radial-gradient(circle, rgba(17,15,18,.8), rgba(48,44,46,.8)); }\n' +
    '.np-panel#clockface::before { display: none; }\n' + all('@::after') + ' { display: none; }\n' +
    all('html:root @').replace(/html:root html/g, 'html:root') + ' { background: var(--glass-bg); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: var(--glass-shadow); }\n' +
    own.map(function (o) { return o.replace('html', 'html.lite'); }).join(', ') + ' { background: var(--glass-bg-lite); -webkit-backdrop-filter: none; backdrop-filter: none; }\n' +
    own.slice(1).join(', ') + ' { border-radius: 3vmin; }\n'
  });
})();
