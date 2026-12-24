// Album art frame: Liquid Light. Two sheets of clear glass with coloured oils pressed between them, like a projector slide. Moves with transforms only.
// Built-in frame; see public/frames/engine.js for the contract.
(function () {
  var S = 'html.np-std.af-liquid ';
  var css =
    S + '#art-wrap { padding: calc(var(--art) * 0.085); border-radius: calc(var(--art) * 0.02); background: linear-gradient(135deg, rgba(26,40,120,0.30), rgba(80,24,140,0.30)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 6vmin rgba(0,0,0,0.5), 0 0 7vmin rgba(90,110,255,0.20); }\n' +
    S + '#art, ' + S + '#artph { border-radius: calc(var(--art) * 0.008); box-shadow: 0 0 0 calc(var(--art) * 0.004) rgba(225,240,255,0.8), 0 0 calc(var(--art) * 0.03) rgba(4,8,44,0.65); }\n' +
    S + '#artph { inset: calc(var(--art) * 0.085); overflow: hidden; }\n' + S + '#art-wrap::after { display: none; }\n' + S + '#affront { display: block; inset: 0; }\n' +
    '.lqo { animation: lqdrift 52s ease-in-out infinite alternate; }\n@keyframes lqdrift { from { transform: translate(0,0); } to { transform: translate(var(--x),var(--y)); } }\nhtml.lite .lqo { animation: none; }\n' +
    '.lite.np-std.af-liquid #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(20,22,84,0.74); }\n@media (prefers-reduced-motion: reduce) { .lqo { animation: none; } }\n';
  // one drop of oil: a clear body, a bright rim where the edge bends the light, and a few beads of another colour inside
  function oil(x, y, rx, ry, k, dx, dy, secs, beads) {
    var i, s = '<g class="lqo" style="--x:' + dx + 'px;--y:' + dy + 'px;animation-duration:' + secs + 's;animation-delay:-' + secs * 0.4 + 's"><ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="url(#lq' + k + ')"/><ellipse cx="' + x + '" cy="' + y + '" rx="' + (rx - 0.25) + '" ry="' + (ry - 0.25) + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".3"/><path d="M' + (x - rx * .72) + ' ' + (y - ry * .28) + 'A' + rx * .8 + ' ' + ry * .8 + ' 0 0 1 ' + (x - rx * .1) + ' ' + (y - ry * .78) + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="' + Math.min(.7, ry * .14) + '" stroke-linecap="round"/>';
    for (i = 0; i < (beads || []).length; i++) { var b = beads[i]; s += '<circle cx="' + (x + b[0]) + '" cy="' + (y + b[1]) + '" r="' + b[2] + '" fill="url(#lq' + b[3] + ')" stroke="#fff" stroke-opacity=".6" stroke-width=".22"/>'; }
    return s + '</g>';
  }
  function front() {
    function g(id, a, b, c) { return '<radialGradient id="lq' + id + '" cx=".42" cy=".4" r=".62"><stop offset="0" stop-color="' + a + '" stop-opacity=".55"/><stop offset=".7" stop-color="' + b + '" stop-opacity=".72"/><stop offset=".93" stop-color="' + c + '" stop-opacity=".95"/><stop offset="1" stop-color="' + b + '" stop-opacity=".75"/></radialGradient>'; }
    return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg"><defs>' + g('T', '#7ff5ea', '#1fc7c4', '#0a8fae') + g('V', '#b79bff', '#7a48ea', '#4a22b8') + g('P', '#ffc2ea', '#ff5fb8', '#d42a96') + g('B', '#8fb8ff', '#2f63e6', '#173aa8') +
      '<linearGradient id="lqfE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".22"/><stop offset=".7" stop-color="#a9d8ff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity=".75"/></linearGradient>' +
      '<linearGradient id="lqfS" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="lqfC"><path clip-rule="evenodd" d="M2 0H98A2 2 0 0 1 100 2V98A2 2 0 0 1 98 100H2A2 2 0 0 1 0 98V2A2 2 0 0 1 2 0ZM8.200 8.200V91.800H91.800V8.200Z"/></clipPath></defs><g clip-path="url(#lqfC)">' +
      oil(3, 90, 15, 13, 'V', 4, -5, 58, [[4, 5, 1.6, 'P'], [-1, -5, 1, 'T']]) + oil(21, 97, 12, 6, 'T', 6, 1, 49, [[-3, -1.4, 1.1, 'B'], [5, -0.6, 0.7, 'V']]) + oil(40, 95.5, 6, 3.3, 'P', 5, 0, 44, [[1, 0, 0.8, 'T']]) +
      oil(2.5, 66, 4.5, 9, 'T', 0, -6, 55, [[1.6, 3, 0.9, 'P'], [2, -3, 0.6, 'B']]) + oil(4.5, 46, 2.5, 3, 'P', 0, -4, 41) +
      oil(97, 9, 14, 12, 'T', -4, 5, 61, [[-6, -5, 1.5, 'V'], [-1, 6, 1.1, 'P'], [-9, -3, 0.7, 'P']]) + oil(77, 3, 11, 5, 'V', -5, 0, 47, [[-3, 1.4, 1, 'T'], [3, 1, 0.6, 'P']]) + oil(57, 4, 5.5, 2.8, 'B', -5, 0, 43, [[-1, 0, 0.7, 'P']]) +
      oil(97, 33, 4.5, 8, 'P', 0, 5, 53, [[-1.6, 3, 0.9, 'V'], [-1, -3, 0.6, 'T']]) + oil(95.5, 53, 2.3, 3, 'V', 0, 4, 40) + oil(5, 5, 2, 2, 'B', 3, 1, 38) + oil(94.5, 95, 2.6, 2.2, 'B', -4, 0, 45, [[0.4, 0.2, 0.6, 'P']]) + oil(95.5, 80, 1.4, 1.5, 'T', 0, -4, 36) + oil(22, 4, 1.5, 1.4, 'P', 4, 0, 37) + oil(68, 95.8, 1.7, 1.5, 'V', 5, 0, 39) +
      '<path d="M0 0H100V8.500H8.500V100H0Z" fill="url(#lqfS)"/></g><rect x=".3" y=".3" width="99.4" height="99.4" rx="1.8" fill="none" stroke="url(#lqfE)" stroke-width=".6"/></svg>';
  }
  NPFrame.register('liquid', { css: css, front: front, photo: { pad: 0.022, css: '.np-photo { background: linear-gradient(135deg, rgba(40,200,200,0.45), rgba(110,60,230,0.50) 50%, rgba(255,90,180,0.45)); border-radius: calc(var(--rad) * 0.5); box-shadow: 0 1.4vmin 4vmin rgba(0,0,0,0.5), inset 0 0 0 1px rgba(230,242,255,0.55); }\n.np-photo-img { border-radius: calc(var(--rad) * 0.25); }\n' } });
})();
