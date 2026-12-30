// Shared by the 1960s and 70s rock themes (Hi-Fi Den and its neighbours): how loud the music is right now, so that needles,
// lamps and beams move with it, and small helpers.
// NPRock.art(name) = the address of public/themes/art/<name>.webp. Pictures are made by tools/rock-art.
// NPRock.level(k) = 0..1. While a chime plays it follows the chime's own notes; otherwise it is a made-up song, lively on the
// Now Playing screen and low on the Idle screen. k tells one needle's movement from another's.
// NPRock.song() = seconds into the chime, or -1; NPRock.tier() = 'hour' | 'half' | 'quarter' | ''.
// NPRock.on(prefix, fn) calls fn(tier) when a chime starts on a clock whose id begins with prefix, and fn('') when it ends.
(function () {
  'use strict';
  var root = document.documentElement, BUILD = window.NP_BUILD || '', seq = null, t0 = 0, tier = '', subs = [], bd = null;
  function live() { bd = bd || document.getElementById('backdrop'); return !!bd && !bd.classList.contains('ambient'); }
  function song() { return seq ? (performance.now() - t0) / 1000 : -1; }
  function level(k) {
    var t = performance.now() / 1000, s, v, i, e; k = k || 0;
    if (!seq) { v = .5 + .24 * Math.sin(t * 5.1 + k) * Math.sin(t * 2.3 + k * 2) + .14 * Math.sin(t * 11 + k * 3); return live() ? v * .72 : v * .3; }
    s = song(); v = 0; for (i = 0; i < seq.ev.length; i++) { e = seq.ev[i]; if (e.t > s) break; if (e.v && s - e.t < 1.2) v += (e.vol || 0) * Math.exp(-(s - e.t) / .28); }
    return Math.min(1, .08 + v * 1.1 + .04 * Math.sin(t * 13 + k * 3));
  }
  new MutationObserver(function (rec) {
    var m = /\bev-(hour|half|quarter)\b/.exec(root.className), was = rec.some(function (x) { return !/\bev-(hour|half|quarter)\b/.test(x.oldValue || ''); });
    if (!m) { if (tier) { seq = null; tier = ''; subs.forEach(function (s) { if (s.up) { s.up = false; s.fn(''); } }); } return; }
    if (!was) return; seq = window.NPChimes && NPChimes.last || null; t0 = performance.now(); tier = m[1];
    subs.forEach(function (s) { if (root.className.indexOf('face-' + s.p) >= 0 && !root.classList.contains('light')) { s.up = true; s.fn(tier); } });
  }).observe(root, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  window.NPRock = {
    art: function (n) { return '/themes/art/' + n + '.webp' + (BUILD ? '?v=' + encodeURIComponent(BUILD) : ''); },
    level: level, song: song, live: live, tier: function () { return tier; }, on: function (p, fn) { subs.push({ p: p, fn: fn }); },
    // Laser Show's figure for an hour: a closed curve with as many loops as the hour. a = 0..2 pi; gives [x, y] within -1..1.
    figure: function (h, a) { h = h || 12; if (h === 1) return [.5 * Math.cos(a) + .42 * Math.cos(2 * a), .5 * Math.sin(a) + .42 * Math.sin(2 * a)]; if (h === 2) return [Math.cos(a), .62 * Math.sin(2 * a)]; return [.6 * Math.cos(a) + .4 * Math.cos((h - 1) * a), .6 * Math.sin(a) - .4 * Math.sin((h - 1) * a)]; },
    font: function (name, weight, style, data) { return '@font-face { font-family: "' + name + '"; font-weight: ' + weight + '; font-style: ' + style + '; src: url(data:font/woff2;base64,' + data + ') format("woff2"); }\n'; }
  };
})();
