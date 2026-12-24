// Panel: North Pole. Santa's coat: red velvet edged with white fur. The theme's own clocks bring their own velvet, so the
// panel steps aside there. Needs scenes/santa.js.
(function () {
  'use strict';
  var S = window.NPSanta, own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-pole' + x + ' .np-panel#clockface'; });
  var NAP = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 184 184"><defs>' + S.defs('x') + '</defs><rect width="184" height="184" fill="url(#xP)"/></svg>') + '")';
  NPPanel.register('pole', { css:
    '.np-panel { isolation: isolate; overflow: visible; background: ' + NAP + ' 50% 50% / 46vmin 46vmin, radial-gradient(120% 110% at 36% 12%, #b01522, #870a15 52%, #4e0309); -webkit-backdrop-filter: none; backdrop-filter: none; border: 0; box-shadow: 0 1.6vmin 4.4vmin rgba(0,3,12,.6); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; border: 2.800vmin solid transparent; border-image: url(' + S.furBorder() + ') 60 / 2.800vmin / 1.100vmin stretch; }\n' +
    '.np-panel.fc-caption::before { border-image: none; border: 0; border-radius: inherit; box-shadow: inset 0 0 0 .5vmin #eef1f7, 0 0 .5vmin .3vmin #fff; }\n' +
    '#awx.pnl-pole { position: relative; } html:not(.shape-rect) #clockface.pnl-pole #glass { border-radius: 50%; }\n' +
    '.lite .np-panel { background: radial-gradient(120% 110% at 36% 12%, #b01522, #870a15 52%, #4e0309); }\n' +
    'html:not(.shape-rect) .np-panel#clockface::before { border: 0; border-image: none; inset: -1.500%; background: url(' + S.furRing(700, .472, .05) + ') center / 100% 100%; }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; }\n' + own.map(function (x) { return x + '::before'; }).join(', ') + ' { display: none; }\n'
  });
})();
