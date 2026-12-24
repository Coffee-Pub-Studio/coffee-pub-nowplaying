// Album art frame: Twelve Lamps. A clear glass border with a fine copper line and twelve small lit lamps set into it, one for each hour.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  var S = 'html.np-std.af-lamps ', WAX = ['#ff6a1f', '#ffbe2c', '#ff3f82', '#3ce0be'], LIQ = ['#8f0d4c', '#b22c10', '#4c1284', '#0d3380'];
  var css =
    S + '#art-wrap { padding: calc(var(--art) * 0.09); border-radius: calc(var(--art) * 0.075); background: linear-gradient(160deg, rgba(30,34,72,0.34), rgba(74,26,62,0.36)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 6vmin rgba(0,0,0,0.5); }\n' +
    S + '#art, ' + S + '#artph { border-radius: calc(var(--art) * 0.02); box-shadow: 0 0 0 calc(var(--art) * 0.005) #d08a5c, 0 0 calc(var(--art) * 0.03) rgba(20,4,24,0.6); }\n' +
    S + '#artph { inset: calc(var(--art) * 0.09); overflow: hidden; }\n' + S + '#art-wrap::after { display: none; }\n' + S + '#affront { display: block; inset: 0; }\n' +
    '.tlg { animation: tlglow 9s ease-in-out infinite alternate; }\n@keyframes tlglow { from { opacity: .55; } to { opacity: 1; } }\nhtml.lite .tlg { animation: none; }\n' +
    '.lite.np-std.af-lamps #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(38,24,58,0.76); }\n@media (prefers-reduced-motion: reduce) { .tlg { animation: none; } }\n';
  // a lamp lying along the border: copper foot and cap, wax in the glass
  function lamp(x, y, turn, k, n) {
    return '<g transform="translate(' + x + ' ' + y + ')rotate(' + turn + ')"><ellipse class="tlg" style="animation-delay:-' + n * 1.7 + 's" rx="7.5" ry="4.3" fill="url(#tfG' + k + ')"/><path d="M-3.3 -1.500L3.200 -.95V.95L-3.3 1.500Z" fill="' + LIQ[k] + '"/><path d="M-3.3 -1.500C-2.3 -1.3 -2.5 -.5 -1.7 -.4C-.9 -.3 -.9 .6 -1.7 .6C-2.5 .7 -2.3 1.3 -3.3 1.500Z" fill="' + WAX[k] + '"/><ellipse cx=".35" cy="' + (n % 2 ? 0.2 : -0.2) + '" rx=".95" ry=".72" fill="' + WAX[k] + '"/><circle cx="2.1" cy="' + (n % 2 ? -0.25 : 0.25) + '" r=".42" fill="' + WAX[k] + '"/>' +
      '<path d="M-3 -1L3 -.6" stroke="#fff" stroke-opacity=".55" stroke-width=".2"/><path d="M-3.3 -1.600L-4.3 -1.100L-5.5 -1.750V1.750L-4.3 1.100L-3.3 1.600ZM3.200 -1.050L5 -.6V.6L3.200 1.050Z" fill="url(#tfC)" stroke="#3a140a" stroke-width=".12"/></g>';
  }
  function star(x, y) { var s = '', i, a, q; for (i = 0; i < 8; i++) { a = i * Math.PI / 4; q = i % 2 ? 1.7 : 2.9; s += '<path d="M0 0L' + (Math.sin(a) * q).toFixed(2) + ' ' + (Math.cos(a) * q).toFixed(2) + '"/><circle cx="' + (Math.sin(a) * q).toFixed(2) + '" cy="' + (Math.cos(a) * q).toFixed(2) + '" r=".3" fill="#ffd9b4" stroke="none"/>'; } return '<g transform="translate(' + x + ' ' + y + ')" stroke="#e8b184" stroke-width=".22">' + s + '<circle r=".6" fill="#ffd9b4" stroke="none"/></g>'; }
  function front() {
    var s = '', i, P = [[23, 4.5, 0], [50, 4.5, 0], [77, 4.5, 0], [95.5, 23, 90], [95.5, 50, 90], [95.5, 77, 90], [77, 95.5, 180], [50, 95.5, 180], [23, 95.5, 180], [4.5, 77, 270], [4.5, 50, 270], [4.5, 23, 270]];
    for (i = 0; i < 12; i++) s += lamp(P[i][0], P[i][1], P[i][2], i % 4, i);
    return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg"><defs>' + WAX.map(function (c, i) { return '<radialGradient id="tfG' + i + '"><stop offset="0" stop-color="' + c + '" stop-opacity=".75"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; }).join('') +
      '<linearGradient id="tfC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4326"/><stop offset=".3" stop-color="#ffe0bd"/><stop offset=".6" stop-color="#c97a4b"/><stop offset="1" stop-color="#5a2414"/></linearGradient><linearGradient id="tfE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe3c4"/><stop offset=".35" stop-color="#b5653d"/><stop offset=".7" stop-color="#e39c6a"/><stop offset="1" stop-color="#7a3a20"/></linearGradient>' +
      '<linearGradient id="tfS" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      s + star(5.2, 5.2) + star(94.8, 5.2) + star(94.8, 94.8) + star(5.2, 94.8) + '<path d="M7.500 0H92.500A7.500 7.5 0 0 1 100 7.500V8.500H11A2.500 2.5 0 0 0 8.5 11V100H7.500A7.500 7.5 0 0 1 0 92.500V7.500A7.500 7.5 0 0 1 7.5 0Z" fill="url(#tfS)"/><rect x=".35" y=".35" width="99.3" height="99.3" rx="7.2" fill="none" stroke="url(#tfE)" stroke-width=".7"/></svg>';
  }
  NPFrame.register('lamps', { css: css, front: front, photo: { pad: 0.022, css: '.np-photo { background: linear-gradient(160deg, rgba(34,36,76,0.60), rgba(96,34,66,0.60)); border-radius: var(--rad); box-shadow: 0 1.4vmin 4vmin rgba(0,0,0,0.5), inset 0 0 0 2px #c07a50; }\n.np-photo-img { border-radius: calc(var(--rad) * 0.5); }\n' } });
})();
