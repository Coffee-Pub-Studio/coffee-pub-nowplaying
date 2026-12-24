// Album art frame: Valentine's Day. A pane of rose glass with the cover mounted on a paper lace doily, and a chocolate heart
// in red foil in the corner. Photos sit on rose glass with a fine paper edge.
// Built-in frame; see public/frames/engine.js for the contract. Drawing kit: public/scenes/sweets.js.
(function () {
  var S = 'html.np-std.af-valentine ', K = window.NPSweets;
  var css =
    S + '#art-wrap { padding: calc(var(--art) * 0.085); border-radius: calc(var(--art) * 0.04); background: linear-gradient(140deg, rgba(255,190,205,0.34), rgba(214,60,98,0.24) 45%, rgba(150,20,56,0.34)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 2vmin 5.5vmin rgba(20,0,8,0.55); }\n' +
    S + '#art, ' + S + '#artph { border-radius: calc(var(--art) * 0.008); box-shadow: 0 0 0 calc(var(--art) * 0.007) #fff3ee, 0 0 calc(var(--art) * 0.02) rgba(60,0,16,0.35); }\n' +
    S + '#artph { inset: calc(var(--art) * 0.085); overflow: hidden; }\n' + S + '#art-wrap::after { display: none; }\n' + S + '#afback, ' + S + '#affront { display: block; inset: 0; }\n' +
    '.lite.np-std.af-valentine #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(140deg, #a8405c, #7d1836); }\n';
  function svg(s) { return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg">' + s + '</svg>'; }
  function back() { var l = K.rect(8, 8, 84, 84, 20, 20, 1.42); return svg('<g transform="translate(.3 .7)" opacity=".4">' + K.lace(l, '#3a0012') + '</g>' + K.lace(l, '#fff3ee')); }
  function front() {
    return svg('<defs><linearGradient id="vlfE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="#ffc4d0" stop-opacity=".35"/><stop offset="1" stop-color="#ffd9e0" stop-opacity=".75"/></linearGradient></defs>' +
      '<rect x=".3" y=".3" width="99.4" height="99.4" rx="3.8" fill="none" stroke="url(#vlfE)" stroke-width=".55"/>' +
      '<ellipse cx="94.5" cy="95.2" rx="3.7" ry="3.5" fill="#3a0012" fill-opacity=".45"/><g transform="translate(94.2 94.2)rotate(-14)">' + K.img(K.choc(0), .8, 5) + '</g>');
  }
  NPFrame.register('valentine', { css: css, back: back, front: front, photo: { pad: 0.018, css:
    '.np-photo { border-radius: calc(var(--rad) + var(--pb) * 0.4); background: linear-gradient(140deg, rgba(255,190,205,0.42), rgba(196,40,80,0.42)); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur); box-shadow: 0 1.2vmin 3.4vmin rgba(20,0,8,0.5), inset 0 0 0 1px rgba(255,225,232,0.65); }\n' +
    '.np-photo-img { border-radius: calc(var(--rad) * 0.5); box-shadow: 0 0 0 calc(var(--pb) * 0.2) #fff3ee; }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: #93304c; }\n' } });
})();
