// Panel: Gallery. The label beside a picture in a modern museum: a pane of smoked glass standing a little off the wall on four
// brass pins. The theme's own clocks have their own frame, so the panel steps aside there.
(function () {
  'use strict';
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-gallery' + x + ' .np-panel#clockface'; });
  var PIN = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs><radialGradient id="a" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff3cd"/><stop offset=".3" stop-color="#dcb566"/><stop offset=".75" stop-color="#94692c"/><stop offset="1" stop-color="#523713"/></radialGradient><linearGradient id="b" x2="1" y2="1"><stop offset="0" stop-color="#7a5521"/><stop offset="1" stop-color="#ffe9b4"/></linearGradient></defs><ellipse cx="13.6" cy="14.6" rx="8" ry="7.6" fill="#000" fill-opacity=".4"/><circle cx="12" cy="12" r="7.6" fill="url(#a)"/><circle cx="12" cy="12" r="5.3" fill="none" stroke="url(#b)" stroke-width=".9" stroke-opacity=".8"/></svg>') + '")';
  var S = '2.1vmin 2.1vmin no-repeat', I = '.75vmin', J = 'calc(100% - .75vmin)';
  NPPanel.register('gallery', { css:
    '.np-panel { color: #f7f3ea; background: linear-gradient(152deg, rgba(255,250,236,.13), rgba(255,250,236,.03) 32%, rgba(255,250,236,0) 32.3%), rgba(18,21,21,.6); -webkit-backdrop-filter: blur(15px) saturate(1.15); backdrop-filter: blur(15px) saturate(1.15); border: 0; border-radius: .9vmin; box-shadow: .3vmin 1.1vmin 1.8vmin rgba(0,0,0,.34), 0 2.2vmin 5vmin rgba(0,0,0,.42), inset 0 0 0 max(1px, .1vmin) rgba(255,247,226,.26), inset 0 .2vmin 0 rgba(255,255,255,.2); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; background: ' + [[I, I], [J, I], [I, J], [J, J]].map(function (p) { return PIN + ' ' + p[0] + ' ' + p[1] + ' / ' + S; }).join(', ') + '; }\n' +
    '.lite .np-panel { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(152deg, #343938, #1d2221 45%); }\n' +
    '.np-panel.fc-caption::before { display: none; }\nhtml:not(.shape-rect) .np-panel#clockface { border-radius: 50%; } html:not(.shape-rect) .np-panel#clockface::before { display: none; }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\n' + own.map(function (x) { return x + '::before'; }).join(', ') + ' { display: none; }\n'
  });
})();
