// Album art frame: Christmas Wrap. Clear glass tied like a present: satin ribbon over two corners, and a bow with a
// kraft gift tag. The wrapping paper shows through the glass.
// Built-in frame; see public/frames/engine.js for the contract. Ribbon and bows come from public/scenes/giftwrap.js.
(function () {
  var P = window.NPWrap, S = 'html.np-std.af-wrap ', a = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  var GLASS = 'linear-gradient(145deg, rgba(255,255,255,0.34), rgba(255,236,226,0.14) 45%, rgba(255,214,206,0.24))', BLUR = 'blur(9px) saturate(1.2) brightness(1.12)';
  var css =
    S + '#art-wrap { padding: ' + a('0.085') + '; overflow: visible; border-radius: ' + a('0.035') + '; background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: 0 1.8vmin 5vmin rgba(40,0,4,0.55); }\n' +
    'html.lite.np-std.af-wrap #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(158,58,60,0.9); }\n' +
    S + '#art { position: relative; }\n' + S + '#artph { inset: ' + a('0.085') + '; overflow: hidden; }\n' +
    S + '#art, ' + S + '#artph { border-radius: ' + a('0.012') + '; box-shadow: 0 0 0 ' + a('0.003') + ' rgba(255,244,226,0.75), 0 ' + a('0.008') + ' ' + a('0.025') + ' rgba(50,0,6,0.55); }\n' +
    S + '#art-wrap::before { display: none; }\n' +
    S + '#art-wrap::after { content: ""; display: block; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0) 32%); box-shadow: inset 0 0 0 ' + a('0.003') + ' rgba(255,255,255,0.6), inset ' + a('0.004') + ' ' + a('0.005') + ' ' + a('0.004') + ' rgba(255,255,255,0.5), inset ' + a('-0.005') + ' ' + a('-0.006') + ' ' + a('0.009') + ' rgba(96,6,14,0.45); }\n' +
    S + '#affront { display: block; inset: 0; z-index: 2; }\n' + S + '#affront svg { overflow: visible; filter: drop-shadow(0.05vmin 0.3vmin 0.35vmin rgba(40,0,4,0.6)); }\nhtml.lite.np-std.af-wrap #affront svg { filter: none; }\n';
  // Ribbon over a corner: a band along x + y = d, clipped to the frame's rounded square.
  function band(p, d, w, turn) {
    var o = d - w, i = d + w, e = function (k, c, sw, op) { return '<path d="M' + k + ' 0L0 ' + k + '" stroke="' + c + '" stroke-width="' + sw + '" stroke-opacity="' + op + '"/>'; };
    return '<g' + (turn ? ' transform="rotate(180 50 50)"' : '') + '><g clip-path="url(#' + p + 'c)"><path d="M' + o + ' 0H' + i + 'L0 ' + i + 'V' + o + 'Z" fill="url(#' + p + 'r)"/>' + e(o + .7, '#ffe0a6', .28, .95) + e(i - .7, '#ffe0a6', .28, .95) + '</g></g>';
  }
  function tag() {
    return '<path d="M0 0C1.500 2 3 3 4.600 3.600" stroke="#fbf3e2" stroke-width=".45" fill="none"/><path d="M0 0C1.500 2 3 3 4.600 3.600" stroke="#c9202c" stroke-width=".45" stroke-dasharray=".5 .6" fill="none"/>' +
      '<g transform="translate(4.600 3.600)rotate(14)"><path d="M-1 0L.8 -2.300H11.400V2.300H.8Z" fill="#ddb47a" stroke="#7a4d20" stroke-width=".18" stroke-linejoin="round"/><path d="M1.300 -1.750H10.850V1.750H1.300" fill="none" stroke="#fffaf0" stroke-opacity=".75" stroke-width=".16"/><circle cx=".5" r=".55" fill="#6b3f17" stroke="#e9b949" stroke-width=".25"/>' +
      '<path d="M6.200 -1.350L7.200 -.2H6.700L7.500 .85H4.900L5.700 -.2H5.200Z" fill="#1d6b43"/><path d="M5.950 .85H6.450V1.350H5.950Z" fill="#6b3f17"/><path d="M8.900 -.7L9.050 -.2L9.550 0L9.050 .2L8.900 .7L8.750 .2L8.250 0L8.750 -.2ZM3.300 -.7L3.450 -.2L3.950 0L3.450 .2L3.300 .7L3.150 .2L2.650 0L3.150 -.2Z" fill="#b3141f"/></g>';
  }
  function front() {
    return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" xmlns="http://www.w3.org/2000/svg"><defs>' + P.defs('wf') + '<clipPath id="wfc"><rect width="100" height="100" rx="3.500"/></clipPath>' +
      '<linearGradient id="wfr" gradientUnits="userSpaceOnUse" x1="6" y1="6" x2="12" y2="12"><stop offset="0" stop-color="#970f1b"/><stop offset=".45" stop-color="#e3434b"/><stop offset="1" stop-color="#a3121e"/></linearGradient></defs>' +
      band('wf', 17.5, 3, 0) + band('wf', 17.5, 3, 1) + '<g transform="translate(9.200 9.200)">' + tag() + '<g transform="rotate(-45)scale(.98)">' + P.bow('wf', 'red', true) + '</g></g></svg>';
  }
  // Round photos: the same glass, a bow on one corner and ribbon over the opposite one.
  function corner(turn) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs>' + P.defs('wp') + '</defs><g' + (turn ? ' transform="rotate(180 20 20)"' : '') + '><path d="M22.500 0H31.500L0 31.500V22.500Z" fill="#c4202c"/><path d="M23.800 0L0 23.800M30.200 0L0 30.200" stroke="#ffe0a6" stroke-width=".5"/></g>' + (turn ? '' : '<g transform="translate(13.500 13.500)rotate(-45)scale(1.080)">' + P.bow('wp', 'red', true) + '</g>') + '</svg>') + '")';
  }
  var photo = { pad: 0.022, css:
    '.np-photo { background: ' + GLASS + '; -webkit-backdrop-filter: ' + BLUR + '; backdrop-filter: ' + BLUR + '; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.6), inset -0.2vmin -0.25vmin 0.4vmin rgba(96,6,14,0.45), 0 1vmin 2.6vmin rgba(40,0,4,0.5); }\n' +
    '.np-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: ' + corner(0) + ' left top no-repeat, ' + corner(1) + ' right bottom no-repeat; background-size: calc(var(--pb) * 3.2 + 2.4vmin) calc(var(--pb) * 3.2 + 2.4vmin); }\n' +
    '.np-photo-img { box-shadow: 0 0 0 1px rgba(255,244,226,0.7), 0 0.4vmin 1.2vmin rgba(50,0,6,0.5); }\n' +
    '.lite .np-photo { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(158,58,60,0.92); }\n' };
  NPFrame.register('wrap', { css: css, front: front, photo: photo });
})();
