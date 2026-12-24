// Album art frame: Lava Lamp. A clear glass border you can see the background through, with wax pooled along the bottom,
// Built-in frame; see public/frames/engine.js for the contract.
// hanging from the top and drifting slowly up and down the two sides. Moves with transforms only (no filters), so it is cheap.
(function () {
  var S = 'html.np-std.af-lava ', B = 9;   // B = border, % of the cover's square
  var css =
    S + '#art-wrap { padding: calc(var(--art) * 0.09); border-radius: calc(var(--art) * 0.055); background: linear-gradient(180deg, rgba(74,20,88,0.30), rgba(150,24,74,0.34)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 6vmin rgba(0,0,0,0.5), 0 0 7vmin rgba(255,92,50,0.20); }\n' +
    S + '#art, ' + S + '#artph { border-radius: calc(var(--art) * 0.016); box-shadow: 0 0 0 calc(var(--art) * 0.004) rgba(255,214,176,0.75), 0 0 calc(var(--art) * 0.035) rgba(30,2,30,0.6); }\n' +
    S + '#artph { inset: calc(var(--art) * 0.09); overflow: hidden; }\n' +
    S + '#art-wrap::after { display: none; }\n' + S + '#affront { display: block; inset: 0; }\n' +
    '.lvb { animation: lvrise 46s ease-in-out infinite alternate; }\n@keyframes lvrise { from { transform: translateY(0); } to { transform: translateY(var(--y)); } }\n' +
    'html.lite .lvb { animation: none; }\n.lite.np-std.af-lava #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(62,14,66,0.72); }\n@media (prefers-reduced-motion: reduce) { .lvb { animation: none; } }\n';
  function blob(x, y, r, k, to, secs, at) {
    var ry = r * 1.18;
    return '<g class="lvb" style="--y:' + to + 'px;animation-duration:' + secs + 's;animation-delay:-' + at + 's"><ellipse cx="' + x + '" cy="' + y + '" rx="' + r * 1.9 + '" ry="' + r * 2.1 + '" fill="url(#lfGlow)"/>' +
      '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + ry + '" fill="url(#lf' + k + ')"/><ellipse cx="' + (x - r * 0.36) + '" cy="' + (y - ry * 0.46) + '" rx="' + r * 0.26 + '" ry="' + r * 0.17 + '" fill="#fff" fill-opacity=".72" transform="rotate(-32 ' + (x - r * 0.36) + ' ' + (y - ry * 0.46) + ')"/></g>';
  }
  function front() {
    function g(id, a, b, c) { return '<radialGradient id="lf' + id + '" cx=".46" cy=".62" r=".68"><stop offset="0" stop-color="' + a + '"/><stop offset=".62" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>'; }
    var pool = 'M0 91C1.5 88.5 3 86.8 4.8 86.8C7.6 86.8 7.6 93.4 12 94.4C18 95.7 21 93.6 26 93.4C31 93.2 33 95.6 39 95.6C46 95.6 47 92.6 53 92.6C59 92.6 60 95.4 66 95.5C72 95.6 74 93.7 79 93.7C85 93.7 89.5 95.2 91.6 91.4C93 88.6 93.4 84.6 95.6 84.6C97.6 84.6 99 87.4 100 89.6V100H0Z';
    var top = 'M0 0H100V7C98.6 9.4 97.4 10.8 95.8 10.8C93.4 10.8 93.6 5.6 90 4.6C84 3 78 4.4 71 3.6C64 2.8 60 4.6 54 4.6C47 4.6 45 2.7 38 2.8C31 2.9 26 4.6 19 4C12 3.4 8.6 3.6 7.2 7.8C6.4 10.4 6 13.6 4.4 13.6C2.6 13.6 1.4 10 0 8Z';
    return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg"><defs>' +
      g('A', '#ffb24a', '#ff6a1f', '#e02f2a') + g('B', '#ff8a9c', '#ff2f6c', '#b3125a') + g('C', '#ffe07a', '#ffb01f', '#e8641a') +
      '<radialGradient id="lfGlow"><stop offset=".35" stop-color="#ff6a3a" stop-opacity=".42"/><stop offset="1" stop-color="#ff6a3a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="lfPool" gradientUnits="userSpaceOnUse" x1="0" y1="84" x2="0" y2="100"><stop offset="0" stop-color="#ff4f2a"/><stop offset=".5" stop-color="#ff8426"/><stop offset="1" stop-color="#ffc552"/></linearGradient>' +
      '<linearGradient id="lfTop" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="14"><stop offset="0" stop-color="#c3165c"/><stop offset="1" stop-color="#ff4a58"/></linearGradient>' +
      '<linearGradient id="lfEdge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".35" stop-color="#fff" stop-opacity=".18"/><stop offset=".7" stop-color="#ffb98a" stop-opacity=".25"/><stop offset="1" stop-color="#ffd9b4" stop-opacity=".7"/></linearGradient>' +
      '<linearGradient id="lfSh" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="lfClip"><path clip-rule="evenodd" d="M5.5 0H94.5A5.5 5.5 0 0 1 100 5.5V94.5A5.5 5.5 0 0 1 94.5 100H5.5A5.5 5.5 0 0 1 0 94.5V5.5A5.5 5.5 0 0 1 5.5 0ZM10.2 8.7A1.5 1.5 0 0 0 8.7 10.2V89.8A1.5 1.5 0 0 0 10.2 91.3H89.8A1.5 1.5 0 0 0 91.3 89.8V10.2A1.5 1.5 0 0 0 89.8 8.7Z"/></clipPath></defs><g clip-path="url(#lfClip)">' +
      '<path d="' + top + '" fill="none" stroke="#ff4a58" stroke-opacity=".28" stroke-width="3"/><path d="' + pool + '" fill="none" stroke="#ff7a3a" stroke-opacity=".3" stroke-width="3.4"/>' +
      '<path d="' + top + '" fill="url(#lfTop)"/><path d="' + top + '" fill="none" stroke="#ff9aa4" stroke-opacity=".5" stroke-width=".9"/>' +
      '<path d="' + pool + '" fill="url(#lfPool)"/><path d="' + pool + '" fill="none" stroke="#c9201f" stroke-opacity=".55" stroke-width="1.5"/><path d="' + pool + '" fill="none" stroke="#ffd98a" stroke-opacity=".55" stroke-width=".6" transform="translate(0 .9)"/>' +
      '<path d="M2 89.6C3 88.2 3.8 87.7 4.8 87.7M94 86.4C94.6 85.6 95 85.4 95.6 85.4M49 93.9C50.6 93.4 51.6 93.3 53 93.3" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".55" stroke-linecap="round"/>' +
      // each blob keeps to its own stretch of the border, so no two ever cross
      blob(4.4, 77, 3, 'A', -17, 38, 14) + blob(4.6, 45, 2, 'B', -14, 44, 30) + blob(4.2, 24, 1.4, 'C', -4, 29, 8) +
      blob(95.7, 77, 1.7, 'C', -16, 41, 30) + blob(95.4, 54, 2.3, 'A', -14, 47, 12) + blob(95.5, 31, 3, 'B', -11, 36, 22) +
      '<path d="M0 0H100V9H9V100H0Z" fill="url(#lfSh)"/></g>' +
      '<rect x=".3" y=".3" width="99.4" height="99.4" rx="5.3" fill="none" stroke="url(#lfEdge)" stroke-width=".6"/></svg>';
  }
  NPFrame.register('lava', { css: css, front: front, photo: { pad: 0.022, css:
    '.np-photo { background: linear-gradient(180deg, rgba(74,20,88,0.42), rgba(255,98,36,0.62)); border-radius: var(--rad); box-shadow: 0 1.4vmin 4vmin rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,220,190,0.45); }\n.np-photo-img { border-radius: calc(var(--rad) * 0.5); }\n' } });
})();
