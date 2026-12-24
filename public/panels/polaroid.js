// Panel: Polaroid. A page of black album paper held at its corners by paper photo corners, as in an old photo album. The
// theme's own clocks bring their own page, so the panel steps aside there. Needs scenes/snapshots.js.
(function () {
  'use strict';
  var own = ['', '-flip', '-digital'].map(function (x) { return 'html.face-polaroid' + x + ' .np-panel#clockface'; });
  function corner(r) {   // one photo corner, for the top left, turned r degrees
    return "url('data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><linearGradient id="a" x2="1" y2="1"><stop offset="0" stop-color="#d8c9a6"/><stop offset=".5" stop-color="#efe5cc"/><stop offset=".52" stop-color="#b9a883"/></linearGradient></defs><g transform="rotate(' + r + ' 20 20)"><path d="M0 0H37L0 37Z" fill="#000" fill-opacity=".45" transform="translate(1 1.6)"/><path d="M0 0H36L0 36Z" fill="url(#a)"/><path d="M36 0L0 36" stroke="#fff8e6" stroke-width="1.1" stroke-opacity=".8"/><path d="M4 4H26.5L4 26.5Z" fill="none" stroke="#a4926a" stroke-width=".8" stroke-opacity=".6"/></g></svg>').replace(/'/g, '%27') + "')"; }
  NPPanel.register('polaroid', { css:
    '.np-panel { color: #f6f1e6; background: linear-gradient(150deg, rgba(255,240,214,.09), rgba(255,240,214,0) 45%, rgba(0,0,0,.24)), ' + NPSnap.paper() + ' 0 0 / 26vmin 26vmin, #26262a; -webkit-backdrop-filter: none; backdrop-filter: none; border: 0; box-shadow: 0 .3vmin .6vmin rgba(0,0,0,.4), 0 1.6vmin 4vmin rgba(0,0,0,.5), inset 0 0 0 max(1px, .12vmin) rgba(255,246,226,.2); }\n' +
    '.np-panel::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; background: ' + corner(0) + ' 0 0 / 3.1vmin 3.1vmin no-repeat, ' + corner(90) + ' 100% 0 / 3.1vmin 3.1vmin no-repeat, ' + corner(180) + ' 100% 100% / 3.1vmin 3.1vmin no-repeat, ' + corner(270) + ' 0 100% / 3.1vmin 3.1vmin no-repeat; }\n' +
    '.np-panel.fc-caption::before, html:not(.shape-rect) .np-panel#clockface::before { display: none; }\n' +
    own.join(', ') + ' { background: none; box-shadow: none; }\n' + own.map(function (x) { return x + '::before'; }).join(', ') + ' { display: none; }\n'
  });
})();
