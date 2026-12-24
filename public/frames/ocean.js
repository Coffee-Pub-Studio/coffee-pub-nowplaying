// Album art frame + photo look: Ocean. A pane of clear sea glass bolted at the corners with brass, light from the waves
// dancing in it, water standing in the lower half, and a jellyfish drifting up past one side.
(function () {
  'use strict';
  var U = function (n) { return '/themes/art/ocean-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''); };
  var S = 'html.np-std.af-ocean ', a = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  var GLASS = 'linear-gradient(160deg, rgba(206,244,246,0.30), rgba(110,196,208,0.16) 42%, rgba(30,110,140,0.30))', BLUR = 'blur(9px) saturate(1.3) brightness(1.08)';
  var NET = 'url(' + U('caustics') + ')', TL = U('corner');
  function front(K) {
    var R = K.rng(41), i, s = '', b = '', side; function bub(x, y, r) { b += '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="' + r.toFixed(2) + '" fill="url(#ofb)" stroke="#eafdff" stroke-opacity=".8" stroke-width=".14"/><circle cx="' + (x - r * .35).toFixed(2) + '" cy="' + (y - r * .4).toFixed(2) + '" r="' + (r * .22).toFixed(2) + '" fill="#fff"/>'; }
    for (i = 0; i < 26; i++) { side = i % 2; bub(side ? 92.6 + R() * 5.4 : 2 + R() * 5.4, 60 + R() * 26, .28 + R() * R() * 1.0); }
    for (i = 0; i < 12; i++) bub(18 + R() * 60, 93 + R() * 5, .25 + R() * .6);
    ['', 'translate(100 0)scale(-1 1)', 'translate(0 100)scale(1 -1)', 'translate(100 100)scale(-1 -1)'].forEach(function (t, k) { s += '<g class="ofc' + k + '" transform="' + t + '"><image href="' + TL + '" x="-1.300" y="-1.300" width="17" height="17"/></g>'; });
    var wave = 'M0 57.500C6 55.800 9 59.200 15 57.500S28 56 34 57.700S50 59 56 57.300S72 55.900 78 57.600S92 59.200 100 57';
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="ofb" cx=".6" cy=".65" r=".7"><stop offset="0" stop-color="#d8fbff" stop-opacity=".05"/><stop offset="1" stop-color="#bff4fb" stop-opacity=".5"/></radialGradient><linearGradient id="ofw" x2="0" y2="1"><stop offset="0" stop-color="#1c8fa8" stop-opacity=".42"/><stop offset="1" stop-color="#062c50" stop-opacity=".82"/></linearGradient>' +
      '<clipPath id="ofh"><path clip-rule="evenodd" d="M4 0H96A4 4 0 0 1 100 4V96A4 4 0 0 1 96 100H4A4 4 0 0 1 0 96V4A4 4 0 0 1 4 0ZM9.300 9.300V90.700H90.700V9.300Z"/></clipPath></defs>' +
      '<g clip-path="url(#ofh)"><path d="' + wave + 'V100H0Z" fill="url(#ofw)"/><path d="' + wave + '" fill="none" stroke="#e6fdff" stroke-opacity=".85" stroke-width=".45"/>' + b + '</g>' +
      '<image class="ofj" href="' + U('jelly-aqua-one') + '" x="83" y="58" width="21" height="37.800" transform="rotate(14 93 74)"/><image class="ofj" href="' + U('jelly-rose-one') + '" x="-1.500" y="63" width="12" height="21.600" transform="rotate(-9 4 74)"/>' + s + '</svg>';
  }
  var CORNERS = 'url(' + TL + ')';
  NPFrame.register('ocean', { front: front,
    css: S + '#art-wrap { padding: ' + a('0.093') + '; overflow: visible; border-radius: ' + a('0.04') + '; background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: 0 1.8vmin 5vmin rgba(0,4,16,0.6); }\n' +
      'html.lite.np-std.af-ocean #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(160deg, #4f8c98, #1b4f68); }\n' +
      S + '#art { position: relative; }\n' + S + '#artph { inset: ' + a('0.093') + '; overflow: hidden; }\n' + S + '#art, ' + S + '#artph { border-radius: ' + a('0.01') + '; box-shadow: 0 0 0 ' + a('0.003') + ' rgba(230,252,255,0.8), 0 ' + a('0.008') + ' ' + a('0.028') + ' rgba(0,10,26,0.6); }\n' +
      S + '#art-wrap::before { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; background: ' + NET + ' 0 0 / ' + a('0.34') + ' auto; opacity: 0.13; }\n' +
      S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0) 30%); box-shadow: inset 0 0 0 ' + a('0.003') + ' rgba(226,252,255,0.6), inset ' + a('0.004') + ' ' + a('0.005') + ' ' + a('0.004') + ' rgba(255,255,255,0.5), inset ' + a('-0.005') + ' ' + a('-0.006') + ' ' + a('0.009') + ' rgba(2,40,60,0.5); }\n' +
      S + '#affront { display: block; inset: 0; z-index: 2; }\n' + S + '#affront svg { display: block; width: 100%; height: 100%; overflow: visible; }\n',
    photo: { pad: 0.021, css:
      '.np-photo { background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: inset 0 0 0 1px rgba(226,252,255,0.6), inset -0.2vmin -0.25vmin 0.4vmin rgba(2,40,60,0.5), 0 1vmin 2.6vmin rgba(0,4,16,0.5); }\n' +
      '.np-photo::before, .np-photo::after { content: ""; position: absolute; z-index: 2; pointer-events: none; width: calc(var(--pb) * 1.2 + 2vmin); height: calc(var(--pb) * 1.2 + 2vmin); background: ' + CORNERS + ' center / contain no-repeat; }\n' +
      '.np-photo::before { left: 0.12vmin; top: 0.12vmin; } .np-photo::after { right: 0.12vmin; bottom: 0.12vmin; transform: rotate(180deg); }\n' +
      '.np-photo-img { box-shadow: 0 0 0 1px rgba(230,252,255,0.75), 0 0.4vmin 1.2vmin rgba(0,8,24,0.5); }\n.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(160deg, #4f8c98, #1b4f68); }\n' }
  });
})();
