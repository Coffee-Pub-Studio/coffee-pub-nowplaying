// Shared Forest drawing kit for the clock, frame and panel: woodland plants as SVG symbols. (The wood and bark behind them
// are pictures in public/themes/art, painted by tools/forest-wood.html.) Plants are about 5 units in radius around 0,0; leaves are 10 long, pointing right.
window.NPForest = (function () {
  function f(n) { return Math.round(n * 100) / 100; }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  // ---- plants ----
  function pt(r, deg) { var a = deg * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; }
  function rad(id, st, cx, cy, r) { return '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + cy + '" r="' + r + '">' + stops(st) + '</radialGradient>'; }
  function lin(id, st, v) { return '<linearGradient id="' + id + '"' + (v ? ' x1="0" y1="0" x2="0" y2="1"' : '') + '>' + stops(st) + '</linearGradient>'; }
  function stops(st) { return st.map(function (s, i) { return '<stop offset="' + f(i / (st.length - 1)) + '" stop-color="' + s + '"/>'; }).join(''); }

  function fern(id, tone) {   // a curved frond, 10 long, leaflets shrinking to the tip
    var s = '', d = 'M0 0', i, n = 17, a = [], b = [];
    for (i = 0; i <= n; i++) { var t = i / n, x = 10 * t, y = -1.5 * t * t; d += 'L' + f(x) + ' ' + f(y); a.push([x, y]); }
    for (i = 1; i <= n; i++) {
      var q = i / n, L = 2.75 * Math.pow(Math.sin(Math.PI * (.14 + .84 * q)), .85) + .14, w = .36 + .12 * (1 - q);
      [-1, 1].forEach(function (k) { b.push('<path transform="translate(' + f(a[i][0]) + ' ' + f(a[i][1]) + ')rotate(' + f(-16 * q + k * (66 - 24 * q)) + ')" d="M0 0Q' + f(L * .35) + ' ' + f(-w) + ' ' + f(L) + ' 0Q' + f(L * .35) + ' ' + f(w) + ' 0 0Z" fill="' + (k < 0 ? tone[0] : tone[1]) + '"/>'); });
    }
    return '<g id="' + id + '">' + b.join('') + '<path d="' + d + '" fill="none" stroke="' + tone[2] + '" stroke-width=".22" stroke-linecap="round"/></g>';
  }
  function oak(id, g, vein) {
    var up = [[1.4, -.45], [2.2, -1.75], [3.3, -1.95], [3.7, -.95], [4.6, -2.65], [6, -2.75], [6.2, -1.25], [7.2, -2.4], [8.4, -2.05], [8.2, -.95], [9.4, -1.05], [10, 0]];
    function side(k) { var d = '', p = k > 0 ? up : up.slice(0, -1).reverse().concat([[0, 0]]), i; for (i = 0; i < p.length; i++) { var c = p[i], n = p[i + 1] || c, y = k > 0 ? 1 : -1; d += i === p.length - 1 ? 'L' + c[0] + ' ' + c[1] * y : 'Q' + c[0] + ' ' + c[1] * y + ' ' + f((c[0] + n[0]) / 2) + ' ' + f((c[1] + n[1]) / 2 * y); } return d; }
    return '<g id="' + id + '"><path d="M-1 0H1" stroke="' + vein + '" stroke-width=".3"/><path d="M0 0' + side(1) + side(-1) + 'Z" fill="url(#' + g + ')" stroke="' + vein + '" stroke-opacity=".7" stroke-width=".16"/>' +
      '<path d="M0 0Q5 .5 10 0L0 0L1.4 .45Q2.2 1.75 3.3 1.95L3.7 .95Q4.6 2.65 6 2.75L6.2 1.25Q7.2 2.4 8.4 2.05L8.2 .95L10 0Z" fill="#000" opacity=".12"/>' +
      '<path d="M0 0H9.2M1.9 0L2.9 -1.4M1.9 0L2.9 1.4M4 0L5.3 -2.1M4 0L5.3 2.1M6.3 0L7.6 -1.7M6.3 0L7.6 1.7" stroke="' + vein + '" stroke-width=".17" fill="none" stroke-linecap="round" opacity=".85"/></g>';
  }
  function pine(id) {
    var R = rng(311), s = ['', '', ''], i, C = ['#1f4030', '#34614a', '#5f8f6d'];
    for (i = 0; i < 66; i++) { var x = .4 + i / 66 * 7.2, k = i % 2 ? 1 : -1, a = k * (30 + R() * 26 - i * .22), L = 2.1 + R() * 1.3, p = pt(L, a); s[i % 3] += 'M' + f(x) + ' 0L' + f(x + p[0]) + ' ' + f(p[1]); }
    return '<g id="' + id + '"><path d="M0 0H7.8" stroke="#5b3d25" stroke-width=".42" stroke-linecap="round"/>' + s.map(function (d, j) { return '<path d="' + d + '" stroke="' + C[j] + '" stroke-width=".2" stroke-linecap="round" fill="none"/>'; }).join('') + '</g>';
  }
  function cone(id) {   // a pine cone from below: scales in a sunflower spiral
    var s = '', i, n = 44;
    for (i = n; i >= 1; i--) { var r = 4.05 * Math.sqrt(i / n), z = .52 + .62 * Math.sqrt(i / n);
      s += '<g transform="rotate(' + f(i * 137.508) + ')translate(' + f(r) + ' 0)scale(' + f(z) + ')"><path d="M-1.6 0C-1 -1.15 .3 -1.3 .95 -.55Q1.35 0 .95 .55C.3 1.3 -1 1.15 -1.6 0Z" fill="url(#' + id + 'cs)" stroke="#2a160b" stroke-width=".17"/><path d="M.18 -.58Q.95 -.5 1.02 0Q.95 .5 .18 .58Q.5 0 .18 -.58Z" fill="#d8a873" opacity=".85"/><circle cx=".62" r=".13" fill="#4a2813"/></g>'; }
    return '<g id="' + id + 'cone"><circle r="4.5" fill="#24130a"/>' + s + '</g>';
  }
  function acorn(id, rot, x, y, sc) {
    var h = '', i, j; for (j = 0; j < 4; j++) for (i = -3; i <= 3; i++) { var X = (i + (j % 2) * .5) * .62, Y = -.25 - j * .5; if (Math.abs(X) < 1.95 - j * .35) h += '<path d="M' + f(X - .34) + ' ' + f(Y - .18) + 'Q' + f(X) + ' ' + f(Y + .55) + ' ' + f(X + .34) + ' ' + f(Y - .18) + '" />'; }
    return '<g transform="translate(' + x + ' ' + y + ')rotate(' + rot + ')scale(' + sc + ')"><path d="M0 -2.2Q-.1 -3 .5 -3.6" stroke="#6b4a2a" stroke-width=".42" fill="none" stroke-linecap="round"/><path d="M-1.7 -.2C-1.9 2 -.9 3.4 -.25 3.75L0 4.25L.25 3.75C.9 3.4 1.9 2 1.7 -.2Z" fill="url(#' + id + 'nut)" stroke="#5b3413" stroke-width=".15"/><path d="M-.95 .5C-1 1.7 -.7 2.6 -.4 3" stroke="#fff1cf" stroke-opacity=".6" stroke-width=".3" fill="none" stroke-linecap="round"/>' +
      '<path d="M-2.1 0C-2.2 -1.5 -1.2 -2.35 0 -2.35S2.2 -1.5 2.1 0Q0 .75 -2.1 0Z" fill="url(#' + id + 'cup)" stroke="#432812" stroke-width=".16"/><g fill="none" stroke="#3d2511" stroke-opacity=".65" stroke-width=".14">' + h + '</g></g>';
  }
  function berry(id, x, y, r) { return '<g transform="translate(' + x + ' ' + y + ')scale(' + r + ')"><circle r="1" fill="url(#' + id + 'ber)" stroke="#6d150d" stroke-width=".09"/><path d="M0 .28L.12 .56L.4 .5L.22 .72L.36 .94L.06 .84L-.12 1L-.14 .74L-.4 .64L-.12 .54Z" fill="#3a0d08" opacity=".8"/><ellipse cx="-.34" cy="-.42" rx=".26" ry=".17" transform="rotate(-35 -.34 -.42)" fill="#fff" opacity=".75"/></g>'; }
  function anemone(id) {
    var s = '', i, a, p; for (i = 0; i < 14; i++) { a = (i % 7) * 51.43 + (i < 7 ? 25 : 0);
      s += '<g transform="rotate(' + f(a) + ')' + (i < 7 ? '' : 'scale(.9)') + '"><path d="M0 -.3C-2 -1.6 -2.1 -4 -.5 -5Q0 -5.25 .5 -5C2.1 -4 2 -1.6 0 -.3Z" fill="url(#' + id + 'ane)" stroke="#a9a59b" stroke-width=".13"/><path d="M0 -1.2V-4.3M-.5 -1.5Q-.95 -3 -.6 -4.1M.5 -1.5Q.95 -3 .6 -4.1" stroke="#b7a9a8" stroke-opacity=".6" stroke-width=".11" fill="none"/></g>'; }
    for (i = 0; i < 18; i++) { p = pt(i % 2 ? 1.75 : 1.35, i * 20); s += '<path d="M0 0L' + f(p[0]) + ' ' + f(p[1]) + '" stroke="#cfc27a" stroke-width=".11"/><circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r=".25" fill="#efc13f" stroke="#a87412" stroke-width=".07"/>'; }
    return '<g id="' + id + 'ane7">' + s + '<circle r=".78" fill="#8ea545"/><circle cx="-.2" cy="-.2" r=".35" fill="#c5d476"/></g>';
  }
  // One toadstool standing at 0,0: h tall, cap w wide each side.
  function toad(id, x, y, h, w, lean, seed) {
    var R = rng(seed), s = '', i, c = 'M' + -w + ' 0C' + f(-w * 1.02) + ' ' + f(-w * .75) + ' ' + f(-w * .55) + ' ' + f(-w * 1.18) + ' 0 ' + f(-w * 1.18) + 'S' + f(w * 1.02) + ' ' + f(-w * .75) + ' ' + w + ' 0', g = '';
    for (i = -7; i <= 7; i++) g += 'M' + f(i * w * .045) + ' ' + f(w * .12) + 'L' + f(i * w * .128) + ' ' + f(w * (.02 + .2 * (1 - i * i / 52)));
    [[-.62, -.32, .1], [-.3, -.72, .13], [.12, -.45, .16], [.45, -.75, .1], [.66, -.28, .12], [-.2, -.2, .1], [.05, -1, .09], [-.68, -.68, .05], [.36, -.14, .07], [-.42, -.45, .06], [.28, -.98, .05], [.84, -.12, .05], [-.86, -.1, .05]].forEach(function (q) { var r = q[2] * w * (.9 + R() * .3), X = q[0] * w, Y = q[1] * w, k = 1 - q[0] * q[0] * .55;
      s += '<g transform="translate(' + f(X) + ' ' + f(Y) + ')rotate(' + f(q[0] * 50) + ')scale(' + f(k) + ' .86)"><ellipse cx="' + f(r * .12) + '" cy="' + f(r * .2) + '" rx="' + f(r) + '" ry="' + f(r) + '" fill="#5c0f0a" opacity=".55"/><path d="M' + f(-r) + ' 0Q' + f(-r * .9) + ' ' + f(-r) + ' 0 ' + f(-r * .95) + 'T' + f(r) + ' ' + f(-r * .05) + 'Q' + f(r * .8) + ' ' + f(r * .95) + ' 0 ' + f(r * .8) + 'T' + f(-r) + ' 0Z" fill="#fbf1dc"/></g>'; });
    var b = w * .24;
    return '<g transform="translate(' + x + ' ' + y + ')rotate(' + lean + ')"><path d="M' + f(-b * .8) + ' ' + f(-h) + 'C' + f(-b * .7) + ' ' + f(-h * .5) + ' ' + f(-b * 1.1) + ' ' + f(-h * .25) + ' ' + f(-b * 1.5) + ' ' + f(-h * .06) + 'Q0 ' + f(h * .08) + ' ' + f(b * 1.5) + ' ' + f(-h * .06) + 'C' + f(b * 1.1) + ' ' + f(-h * .25) + ' ' + f(b * .7) + ' ' + f(-h * .5) + ' ' + f(b * .8) + ' ' + f(-h) + 'Z" fill="url(#' + id + 'stem)" stroke="#8d7650" stroke-width=".12"/>' +
      '<path d="M' + f(-b * 1.35) + ' ' + f(-h * .66) + 'Q0 ' + f(-h * .5) + ' ' + f(b * 1.35) + ' ' + f(-h * .66) + 'L' + f(b * .8) + ' ' + f(-h * .78) + 'H' + f(-b * .8) + 'Z" fill="#efe2c4" stroke="#8d7650" stroke-width=".1"/>' +
      '<g transform="translate(0 ' + f(-h) + ')"><ellipse cy="' + f(w * .02) + '" rx="' + f(w * .97) + '" ry="' + f(w * .24) + '" fill="#d9c49a"/><path d="' + g + '" stroke="#8e7448" stroke-width=".1"/><g transform="scale(' + f(w / 5) + ')"><path d="M-5 0C-5.1 -3.75 -2.75 -5.9 0 -5.9S5.1 -3.75 5 0Q4 .75 2.6 .35Q0 -.35 -2.6 .35Q-4 .75 -5 0Z" fill="url(#' + id + 'cap)" stroke="#6a120c" stroke-width=".18"/><path d="M-3.9 -2.2C-3.2 -4.2 -1.8 -5 -.4 -5.2" stroke="#ffd0b4" stroke-opacity=".6" stroke-width=".45" fill="none" stroke-linecap="round"/></g>' + s + '</g></g>';
  }
  function toads(id) { return '<g id="' + id + 'toad">' + toad(id, -2.7, 3.9, 3.1, 1.75, -12, 5) + toad(id, 2.9, 4.1, 2.5, 1.45, 13, 9) + toad(id, .1, 4.3, 5.3, 2.85, 1, 3) + '<path d="M-4.6 4.2Q-3.8 3 -2.9 3.7Q-1.9 2.9 -.9 3.8Q.2 3 1.2 3.8Q2.4 3 3.2 3.8Q4.2 3.2 4.8 4.3Q0 5.7 -4.6 4.2Z" fill="url(#' + id + 'moss)" stroke="#34481c" stroke-width=".12"/></g>'; }

  // <defs> content; id prefixes every id. Draw with use(id, name, x, y, rot, scale). Names: fa fb (ferns), oa ob oc (oak
  // leaves: green, gold, russet), pin (pine sprig), cone, nuts, bers, ane7 (wood anemone), toad.
  function defs(id) {
    return lin(id + 'oag', ['#3f5f2a', '#86a04a']) + lin(id + 'obg', ['#8a5a1c', '#d79f3e']) + lin(id + 'ocg', ['#6e2c14', '#c2622b']) + lin(id + 'cs', ['#3b1f0f', '#6d4122', '#a8713f']) +
      lin(id + 'nut', ['#8a4f1c', '#dc9d4c', '#c17f35', '#7a4315']) + lin(id + 'cup', ['#a98456', '#7a5630', '#4e321a'], 1) + lin(id + 'stem', ['#d9c8a2', '#fbf4e2', '#e6d6b2', '#b59c6c']) + lin(id + 'moss', ['#9db455', '#4b6626'], 1) +
      rad(id + 'ber', ['#ff8a5c', '#d8321f', '#8a1610'], -.35, -.4, 1.5) + rad(id + 'cap', ['#f4694a', '#d2301f', '#a51d14', '#6f100c'], -1.6, -3.9, 7.4) + rad(id + 'ane', ['#cfd9a8', '#f7f3ea', '#ffffff', '#f3e4e6'], 0, 0, 5.3) +
      fern(id + 'fa', ['#6f9a48', '#4c7a37', '#2f5226']) + fern(id + 'fb', ['#8fb05a', '#658f42', '#3f6129']) + oak(id + 'oa', id + 'oag', '#2f4a1f') + oak(id + 'ob', id + 'obg', '#6d430f') + oak(id + 'oc', id + 'ocg', '#4f1d0b') + pine(id + 'pin') +
      cone(id) + anemone(id) + toads(id) +
      '<g id="' + id + 'nuts">' + use(id, 'oa', .6, -1.6, -148, .62) + use(id, 'ob', .4, -1.7, -28, .58) + acorn(id, 24, -1.75, .2, .98) + acorn(id, -20, 1.75, .5, .92) + '</g>' +
      '<g id="' + id + 'bers">' + use(id, 'oa', 0, 0, 200, .52) + use(id, 'oc', 0, 0, -24, .55) + '<path d="M0 -3.4Q.2 -1.5 0 0M0 -2L-2 0M0 -2L2 .2" stroke="#6b4a2a" stroke-width=".28" fill="none"/>' + [[-2.2, -.5], [2.2, -.4], [0, -1.3], [-1.2, 1.1], [1.25, 1.2], [0, .2], [-.1, 2.7]].map(function (b, i) { return berry(id, b[0], b[1], i === 2 ? 1.25 : 1.36); }).join('') + '</g>';
  }
  function use(id, n, x, y, rot, sc) { return '<use href="#' + id + n + '" transform="translate(' + f(x) + ' ' + f(y) + ')rotate(' + f(rot) + ')scale(' + f(sc) + ')"/>'; }
  // Two twigs twisted together along pts [{x,y,a}] with ferns, pine and oak leaves growing out both sides.
  // o = {id, seed, step (points between leaves), leaf (length), w (twig width), skip(p) -> true leaves a gap}
  function garland(pts, o) {
    var R = rng(o.seed), d = ['', ''], back = '', mid = '', n = 0;
    pts.forEach(function (p, i) {
      var t = (p.a + 90) * Math.PI / 180; [0, 1].forEach(function (k) { var q = Math.sin(i * o.twist + k * Math.PI) * o.w * .9; d[k] += (i ? 'L' : 'M') + f(p.x + Math.cos(t) * q) + ' ' + f(p.y + Math.sin(t) * q); });
      if (i % o.step || (o.skip && o.skip(p))) return; n++;
      var side = n % 2 ? 1 : -1, z = o.leaf * (.85 + R() * .3) / 10, g = p.a + side * (24 + R() * 20);
      back += use(o.id, n % 4 < 2 ? 'fa' : 'fb', p.x, p.y, g, z);
      if (n % 3 === 0) mid += use(o.id, 'pin', p.x, p.y, p.a - side * (26 + R() * 14), z * .92);
      if (n % 5 === 2) mid += use(o.id, ['ob', 'oc', 'oa'][n % 3], p.x, p.y, p.a - side * (40 + R() * 25), z * .62);
    });
    return back + d.map(function (x, k) { return '<path d="' + x + '" fill="none" stroke="#3d2614" stroke-width="' + o.w + '" stroke-linecap="round"/><path d="' + x + '" fill="none" stroke="' + (k ? '#8a6238' : '#75502c') + '" stroke-width="' + f(o.w * .55) + '" stroke-linecap="round"/>'; }).join('') + mid;
  }
  return { f: f, rng: rng, defs: defs, use: use, garland: garland, lin: lin, rad: rad };
})();
