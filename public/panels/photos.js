// Panel: Photos. Smoked viewfinder glass, dark enough that light text reads over the brightest photo, with bright-line
// corners and a faint lens coating at the edges. The theme's own clocks bring their own case, so the panel steps aside.
(function () {
  'use strict';
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-photos' + x + ' .np-panel#clockface'; });
  var W = 'linear-gradient(#fff, #fff) ', L = '2.4vmin', T = 'max(1px, .17vmin)';
  var corners = ['0 0', '100% 0', '0 100%', '100% 100%'].map(function (p) { return W + p + '/' + L + ' ' + T + ' no-repeat, ' + W + p + '/' + T + ' ' + L + ' no-repeat'; }).join(', ');
  NPPanel.register('photos', { css:
    '.np-panel { isolation: isolate; background: radial-gradient(60% 50% at 4% 0, rgba(168,108,255,.2), rgba(168,108,255,0)), radial-gradient(55% 50% at 98% 100%, rgba(60,214,164,.15), rgba(60,214,164,0)), linear-gradient(160deg, rgba(27,31,40,.7), rgba(10,12,17,.74)); -webkit-backdrop-filter: blur(18px) saturate(1.2); backdrop-filter: blur(18px) saturate(1.2); box-shadow: 0 1.6vmin 4.4vmin rgba(0,0,0,.45), inset 0 0 0 max(1px, .13vmin) rgba(255,255,255,.26), inset 0 .22vmin .1vmin rgba(255,255,255,.16); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: 1.15vmin; pointer-events: none; z-index: -1; opacity: .8; background: ' + corners + '; }\n' +
    // (will-change: without the blur the panel would no longer hold its corner lines)
    '.lite .np-panel { will-change: transform; -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(160deg, #1f232c, #0d0f14); }\n' +
    '.np-panel#clockface::before { background: none; }\n' + own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n'
  });
})();
