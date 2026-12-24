// Drawing kit of the Sliding Tiles theme (clocks, frame, panel): the toy it is named after, a sliding number puzzle. Ivory tiles
// with engraved figures and one coral tile, in a petrol blue enamel tray. All SVG strings; nothing runs by itself.
(function () {
  'use strict';
  function f(n) { return +n.toFixed(2) + ''; }
  // Figures: one rounded line each in a 20 x 30 box, engraved: a pale lower lip, then the dark cut.
  var LINE = ['M10 2.500C5.200 2.5 3 6 3 10.5V19.500C3 24 5.2 27.5 10 27.5S17 24 17 19.5V10.500C17 6 14.8 2.5 10 2.5Z', 'M5 7.500L11.500 2.5V27.500', 'M3.500 9C3.500 5 6.3 2.5 10 2.5S16.500 5 16.5 8.8C16.500 14.5 3.5 20 3.5 27.5H17', 'M3.500 2.5H16L9.800 11.6C14 11.6 17 14.8 17 19.3C17 24 14 27.5 9.7 27.5C6.400 27.5 4.2 26 3 23.3',
    'M13.500 27.5V2.500L2.500 20.5H17.500', 'M15.800 2.5H5.300L4 13.2C5.600 11.8 7.5 11 9.7 11C14 11 17 14.4 17 19.1C17 24 14 27.5 9.6 27.5C6.400 27.5 4.2 26 3 23.5', 'M14 2.500L5.200 14.2C3.800 16 3 17.5 3 19.8C3 24.3 6 27.5 10 27.5S17 24.300 17 19.8S14 12.200 10 12.2C7.500 12.2 5.5 13.2 4.2 15', 'M3 2.500H17L8 27.5',
    'M10 13.700C6.400 13.7 4.2 11.4 4.2 8.100S6.400 2.5 10 2.5S15.800 4.800 15.8 8.100S13.600 13.7 10 13.7C5.800 13.7 3 16.5 3 20.600S5.800 27.5 10 27.5S17 24.700 17 20.600S14.200 13.7 10 13.7Z', ''];
  function figure(d, w) {
    var p = '<path d="' + LINE[d === 9 ? 6 : d] + '" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="' + w + '" ';
    if (d === 9) p = '<path transform="rotate(180 10 15)" ' + p.slice(6);
    return '<g transform="translate(.45 .75)">' + p + 'stroke="#fffdf4" stroke-opacity=".85"/></g>' + p + 'stroke="#16262c"/>';
  }
  // A number centred on (x, y), h high.
  function num(n, x, y, h, w) {
    var s = String(n), k = h / 30, step = 21, wd = s.length * step - 1, o = '', i;
    for (i = 0; i < s.length; i++) o += '<g transform="translate(' + (i * step) + ' 0)">' + figure(+s[i], w || 4.4) + '</g>';
    return '<g transform="translate(' + f(x - wd * k / 2) + ' ' + f(y - h / 2) + ')scale(' + k.toFixed(4) + ')">' + o + '</g>';
  }
  // Gradients; p = a prefix of your own for their ids.
  function defs(p) {
    function g(id, a, b, c, x) { return '<linearGradient id="' + p + id + '" ' + (x || 'x2=".55" y2="1"') + '><stop offset="0" stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>'; }
    return g('I', '#fffaec', '#efe5cd', '#d3c4a1') + g('J', '#e6dabd', '#f1e8d2', '#faf3e2') + g('C', '#f58a6b', '#dd5a3c', '#a83a23') + g('D', '#cf5135', '#dc6044', '#ec7c5e') + g('E', '#2f6373', '#1b4350', '#0d2a34') + g('F', '#081a21', '#0e2832', '#14343f');
  }
  // One tile: body, a lit bevel, and a face that dips a little. c = 'coral' for the odd one out.
  function tile(p, x, y, w, h, c) {
    var r = Math.min(w, h) * .16, b = Math.min(w, h) * .1, o = c === 'coral';
    function rc(x, y, w, h, r, a) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + f(r) + '" ' + a + '/>'; }
    return rc(x + b * .12, y + b * .55, w, h, r, 'fill="#000" fill-opacity=".45"') + rc(x, y, w, h, r, 'fill="url(#' + p + (o ? 'C' : 'I') + ')"') +
      rc(x + b * .16, y + b * .16, w - b * .32, h - b * .32, r * .9, 'fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="' + f(b * .22) + '"') + rc(x + b, y + b, w - 2 * b, h - 2 * b, r * .7, 'fill="url(#' + p + (o ? 'D' : 'J') + ')"');
  }
  function uri(w, h, s, vb) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + (vb || '0 0 ' + w + ' ' + h) + '">' + s + '</svg>') + '")'; }
  window.NPSlide = { f: f, num: num, defs: defs, tile: tile, uri: uri };
})();
