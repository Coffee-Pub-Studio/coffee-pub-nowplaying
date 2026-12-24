// Background: Sunburst (own-DOM scene, see engine.js). A petrol-green wall hung with brass sunburst sculptures, lit by the time of
// day: morning sun through a window, noon, a low evening sun, and lamps at night. One light fades into the next as the day goes.
// Now and then a sculpture catches the light; when a clock chimes, each note lights up one of them.
// It costs next to nothing to show: still pictures, and a few small elements that only fade (no canvas, no frame loop).
// The pictures (themes/art/sunburst-morning, -noon, -evening, -night) show a square wall, 10 x 10 units, made by
// tools/sunburst-art.py; the screen is a wide or a tall window on the middle of it.
(function () {
  'use strict';
  // Each sculpture: x, y (from the middle, y up), radius, how many rays, and the angle of the first. From WALL in the tool.
  var WALL = [[-3.55, 1.55, 1.72, 12, .02], [3.75, -1.35, 1.62, 12, .1], [3.2, 2.05, 1.18, 12, 0], [-3.1, -1.95, 1.3, 16, .296], [-.75, 2.3, 1.12, 12, .05], [.95, -2.35, 1.02, 12, .2],
    [-.95, -1.15, .62, 12, .1], [1.15, 1.05, .74, 12, .1], [-1.05, -3.75, 1.2, 12, .06], [1.15, 4.05, 1.32, 16, .346], [-1.35, 4.55, .95, 12, .05], [1.5, -4.35, .95, 12, .15],
    [-4.75, -.45, .62, 12, .1], [4.85, .55, .72, 12, .1], [1.95, -.65, .5, 16, .396], [-1.45, .75, .5, 12, .15], [.15, -.35, .42, 12, 0], [2.25, -3.2, .5, 12, .1], [-2.05, 3.1, .42, 12, .1],
    [4.75, 3.1, .5, 12, 0], [-5, 3.1, .5, 12, 0], [-4.8, -3.1, .6, 16, .196]];
  // The day: [hour, light]. Between two different lights the first fades into the second.
  var DAY = [[0, 'night'], [5.5, 'night'], [7.5, 'morning'], [9.5, 'morning'], [12, 'noon'], [14.5, 'noon'], [17, 'evening'], [18.75, 'evening'], [20.75, 'night'], [24, 'night']];
  var CSS = '.sbwall, .sbwall i, .sbwall b { position: absolute; } .sbwall { background: #0c3436; } .sbwall .sbl { inset: 0; background-size: 100% 100%; }\n' +
    '.sbwall .sbf { opacity: 0; background-repeat: no-repeat; -webkit-mask-image: radial-gradient(closest-side, #000 55%, transparent); mask-image: radial-gradient(closest-side, #000 55%, transparent); animation: sbwf var(--t) ease-in-out 1; }\n' +
    '@keyframes sbwf { 0%, 100% { opacity: 0; } 22% { opacity: var(--a); } }\n' +
    '.sbwall .sbg { opacity: 0; background: radial-gradient(closest-side, rgba(255,250,226,1) 0 7%, rgba(255,226,150,.5) 22%, rgba(255,205,110,0) 78%), linear-gradient(90deg, transparent, rgba(255,240,196,.75), transparent) 50% 50% / 100% 3% no-repeat, linear-gradient(transparent, rgba(255,240,196,.75), transparent) 50% 50% / 3% 100% no-repeat; animation: sbwg var(--t) ease-in-out 1; }\n' +
    '@keyframes sbwg { 0%, 100% { opacity: 0; transform: scale(.4) rotate(0deg); } 40% { opacity: var(--a); transform: scale(1) rotate(24deg); } }\n' +
    '.sbdim { position: absolute; inset: 0; background: #041314; }\n.sbdim::before { content: ""; position: absolute; inset: 0; opacity: 0; background: radial-gradient(90% 90% at 50% 50%, rgba(255,214,140,.5), rgba(255,190,110,.12)); } .sbdim.sbloom::before { animation: sbwb 2.6s ease-out 1; }\n@keyframes sbwb { 0%, 100% { opacity: 0; } 14% { opacity: .5; } }\n';
  var X = null;
  function url(n) { return '/themes/art/sunburst-' + n + '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''); }
  function now() { return window.NPClockNow ? window.NPClockNow() : new Date(); }
  function light() {   // -> [picture, the one fading in over it or '', how far]
    var d = now(), h = d.getHours() + d.getMinutes() / 60, i = 0, a, b, u;
    while (h >= DAY[i + 1][0]) i++;
    a = DAY[i]; b = DAY[i + 1]; u = (h - a[0]) / (b[0] - a[0]);
    return a[1] === b[1] ? [a[1], '', 0] : [a[1], b[1], u * u * (3 - 2 * u)];
  }
  function show() {
    var x = X; if (!x) return;
    var L = light();
    x.top = L[2] > .5 ? L[1] : L[0];
    [[x.lo, L[0], 1], [x.hi, L[1], L[2]]].forEach(function (p) {
      if (p[0].name !== p[1]) { p[0].name = p[1]; p[0].style.backgroundImage = p[1] ? 'url(' + url(p[1]) + ')' : 'none'; }
      p[0].style.opacity = p[2].toFixed(3);
    });
  }
  function dim(o) { var v = +o.d[o.key + 'BgDim']; X.dim.style.backgroundColor = 'rgba(4,19,20,' + ((isFinite(v) && o.d[o.key + 'BgDim'] != null ? Math.max(0, Math.min(1, v)) : .5) * .64).toFixed(3) + ')'; }
  function add(host, cls, css) {
    var e = document.createElement('i'); e.className = cls; e.style.cssText = css;
    e.addEventListener('animationend', function () { e.remove(); });
    host.appendChild(e);
  }
  // A sculpture brightens and fades: the same picture again, brighter, through a soft round hole.
  function flash(k, a, t) {
    var x = X, S = x.S, w = x.seen[k], r = w[2] * 1.08 * S / 10, cx = (5 + w[0]) * S / 10, cy = (5 - w[1]) * S / 10;
    if (x.wall.querySelectorAll('.sbf').length > 5) return;
    add(x.wall, 'sbf', 'left:' + (cx - r) + 'px;top:' + (cy - r) + 'px;width:' + 2 * r + 'px;height:' + 2 * r + 'px;background-image:url(' + url(x.top) + ');background-size:' + S + 'px ' + S + 'px;background-position:' + (r - cx) + 'px ' + (r - cy) + 'px;filter:contrast(1.2) brightness(1.9);--a:' + a + ';--t:' + t + 's');
  }
  function glint(k, a, t) {   // a spark on one ray; over the dimming, so it stays bright
    var x = X, S = x.S, w = x.seen[k], q = w[4] + Math.floor(Math.random() * w[3]) * 2 * Math.PI / w[3], d = w[2] * (.45 + Math.random() * .35), z = S * (.012 + .008 * Math.min(1.3, w[2]));
    add(x.sparks, 'sbg', 'left:' + ((5 + w[0] + Math.cos(q) * d) * S / 10 - z) + 'px;top:' + ((5 - w[1] - Math.sin(q) * d) * S / 10 - z) + 'px;width:' + 2 * z + 'px;height:' + 2 * z + 'px;--a:' + a + ';--t:' + t + 's');
  }
  function idle() {
    var x = X; if (!x) return;
    x.t = setTimeout(idle, 2600 + Math.random() * 3200);
    if (document.hidden || document.documentElement.classList.contains('clock-ev')) return;
    var k = Math.floor(Math.random() * x.seen.length);
    if (!x.o.lite && Math.random() < .5) flash(k, .42, 5);
    glint(k, .75, 2.4); if (Math.random() < .5) setTimeout(function () { if (X === x) glint(k, .6, 2); }, 500);
  }
  // Every note a clock's chime plays pulses one of its marks (data-h): the sculpture in the same place round the wall answers.
  function heard(e) {
    var x = X, m = x && e.target && e.target.closest && e.target.closest('#clockface [data-h]'); if (!m) return;
    var h = +m.getAttribute('data-h'); if (x.heard.indexOf(h) < 0) x.heard.push(h);
    if (x.wait) return;
    x.wait = setTimeout(function () {
      var q = x.heard; x.heard = []; x.wait = 0; if (X !== x) return;
      if (q.length > 5) { x.dim.classList.remove('sbloom'); void x.dim.offsetWidth; x.dim.classList.add('sbloom'); }
      else q.forEach(function (h) { if (!x.o.lite) flash(x.ring[h % 12], .95, 1.5); });
      q.forEach(function (h) { glint(x.ring[h % 12], 1, 1.3); });
    }, 24);
  }
  NPScene.register('sunburst', {
    mount: function (host, o) {
      var S = Math.max(o.W, o.H), box = 'left:' + (o.W - S) / 2 + 'px;top:' + (o.H - S) / 2 + 'px;width:' + S + 'px;height:' + S + 'px;overflow:hidden';
      host.innerHTML = '<style>' + CSS + '</style><div class="sbwall" style="' + box + '"><b class="sbl"></b><b class="sbl"></b></div><div class="sbdim"></div><div class="sbwall" style="' + box + ';background:none"></div>';
      var w = host.querySelectorAll('.sbwall'), l = host.querySelectorAll('.sbl'), hx = o.W / S * 5, hy = o.H / S * 5;
      var x = X = { o: o, S: S, wall: w[0], sparks: w[1], lo: l[0], hi: l[1], dim: host.querySelector('.sbdim'), heard: [], wait: 0 };
      x.seen = WALL.filter(function (b) { return Math.abs(b[0]) < hx && Math.abs(b[1]) < hy; });
      // For each hour, the sculpture that lies most nearly that way from the middle; the bigger one when it is close.
      x.ring = []; for (var h = 0; h < 12; h++) { var best = 0, bv = 1e9, a = h * Math.PI / 6;
        x.seen.forEach(function (b, k) { var t = Math.atan2(b[0] / hx, b[1] / hy) - a; t = Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) - b[2] * .12 + (x.ring.indexOf(k) < 0 ? 0 : .3); if (t < bv) { bv = t; best = k; } }); x.ring.push(best); }
      show(); dim(o);
      x.day = setInterval(show, o.still ? 300000 : 30000);
      if (o.still) return;
      document.addEventListener('animationstart', heard);
      x.t = setTimeout(idle, 1500);
    },
    update: function (o) { if (!X) return; X.o = o; dim(o); show(); },
    unmount: function () { var x = X; X = null; document.removeEventListener('animationstart', heard); if (x) { clearInterval(x.day); clearTimeout(x.t); clearTimeout(x.wait); x.wall.parentNode.innerHTML = ''; } }
  });
})();
