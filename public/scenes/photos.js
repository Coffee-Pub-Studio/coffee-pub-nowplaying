// Photos background: the profile's photos (Plex photo libraries, uploads, folders, Google copies, Apple albums; see
// photos.js on the server), filling the screen. It is the same photo wall as the Photo widget
// (public/widgets/photos.js NPPhotos.mountWidget), so one photo or several, laid out and changing the same way.
// Per screen (np/am keys): PhotoSet, PhotoSecs (time between changes), PhotoSize (PhotoCount before it), PhotoArr,
// PhotoAnim, PhotoFit, PhotoFrame ('' = automatic: none here, Polaroid for Askew), BgDim (darkening). Lite: changes fade, no pan-and-zoom, no blurred copy.
// Light (still): no motion either; photos still change.
// 'artwall' is the same wall showing the screen's art (ArtSet; art.js on the server) instead: the Art background.
// Until the first photo is up, and whenever there is none to show (nothing connected yet), the background is a view far
// out of focus: evening light through trees, drawn here, drifting slowly. The first photo fades in over it.
(function () {
  'use strict';
  var CSS = '.npphotos{position:absolute;inset:0;overflow:hidden;background:#05070c}' +
    '.npphotos .wall{position:absolute;inset:0}' +
    '.npphotos .soft{position:absolute;inset:0;transition:opacity 1.6s ease .6s,visibility 0s}.npphotos .soft.off{opacity:0;visibility:hidden;transition:opacity 1.6s ease .6s,visibility 0s 2.4s}' +
    '.npphotos .soft canvas{position:absolute;left:-4%;top:-4%;width:108%;height:108%}' +
    '.npphotos .soft .l1{animation:npphA 46s ease-in-out infinite alternate}.npphotos .soft .l2{animation:npphB 34s ease-in-out infinite alternate}' +
    '.npphotos .soft.off canvas,.npphotos .soft.held canvas{animation:none}' +
    '@keyframes npphA{from{transform:translate(-1.6%,.6%) scale(1)}to{transform:translate(1.6%,-.8%) scale(1.03)}}' +
    '@keyframes npphB{from{transform:translate(2.4%,-1%) scale(1.02);opacity:.8}50%{opacity:1}to{transform:translate(-2.4%,1.4%) scale(1);opacity:.85}}' +
    '.npphotos .dim{position:absolute;inset:0;background:#000;pointer-events:none}';
  var S = null;
  function opts(E) {
    var d = (E && E.d) || {}, k = (E && E.key) || 'am', lite = !!(E && E.lite), still = !!(E && E.still);
    var anim = d[k + 'PhotoAnim'] || (d[k + 'PhotoMotion'] === 'still' ? 'fade' : 'zoom');
    if (still && anim === 'zoom') anim = 'fade';
    return { set: E && E.id === 'artwall' ? d[k + 'ArtSet'] || 'art-all' : d[k + 'PhotoSet'] || 'all', secs: Number(d[k + 'PhotoSecs']) || 30, size: d[k + 'PhotoSize'] || '', count: Number(d[k + 'PhotoCount']) || 1, arr: d[k + 'PhotoArr'] || 'grid',
      anim: anim, fit: d[k + 'PhotoFit'] === 'fit' ? 'fit' : 'fill', frame: d[k + 'PhotoFrame'] || '', lite: lite, bg: true,
      dim: d[k + 'BgDim'] != null ? Number(d[k + 'BgDim']) : 0.5 };
  }
  function css() { if (document.getElementById('npphotos-css')) return; var s = document.createElement('style'); s.id = 'npphotos-css'; s.textContent = CSS; document.head.appendChild(s); }
  function rng(q) { return function () { q = q * 16807 % 2147483647; return q / 2147483647; }; }
  function layer(cls, W, H) { var c = document.createElement('canvas'); c.className = cls; c.width = Math.round(W * 1.08); c.height = Math.round(H * 1.08); return c; }
  // One out-of-focus light: a nine-sided disc (the shape of a lens's iris) with a slightly brighter rim.
  function disc(g, x, y, r, rgb, a) {
    var i, gr = g.createRadialGradient(x, y, 0, x, y, r); g.beginPath();
    for (i = 0; i < 9; i++) { var t = i * 0.6981 + 0.3; g[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(t), y + r * Math.sin(t)); } g.closePath();
    gr.addColorStop(0, 'rgba(' + rgb + ',' + a * 0.62 + ')'); gr.addColorStop(0.82, 'rgba(' + rgb + ',' + a * 0.8 + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',' + a + ')');
    g.fillStyle = gr; g.fill(); g.lineJoin = 'round'; g.lineWidth = Math.max(1, r * 0.035); g.strokeStyle = 'rgba(255,250,235,' + a * 0.5 + ')'; g.stroke();
  }
  function soft(E) {
    var W = Math.min(1600, (E && E.W) || window.innerWidth), k = W / ((E && E.W) || window.innerWidth), H = ((E && E.H) || window.innerHeight) * k;
    var box = document.createElement('div'); box.className = 'soft' + ((E && (E.lite || E.still)) ? ' held' : '');
    var a = layer('l1', W, H), b = layer('l2', W, H), g = a.getContext('2d'), w = a.width, h = a.height, u = Math.min(w, h) / 900, R = rng(97), i, gr;
    // sky to meadow, then broad patches of light and leaf laid over each other until nothing has an edge
    gr = g.createLinearGradient(0, 0, 0, h);
    [[0, '#40636f'], [0.3, '#8b9a7c'], [0.5, '#e6b267'], [0.6, '#c78a48'], [0.76, '#696536'], [1, '#2a3222']].forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    function blob(x, y, rx, ry, rgb, al) { g.save(); g.translate(x, y); g.scale(1, ry / rx); var q = g.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, 'rgba(' + rgb + ',' + al + ')'); q.addColorStop(0.5, 'rgba(' + rgb + ',' + al * 0.5 + ')'); q.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); }
    for (i = 0; i < 26; i++) { var e = i % 2, x = (e ? 1 - R() * R() * 0.5 : R() * R() * 0.5) * w; blob(x, h * (R() * 0.62 - 0.02), (150 + R() * 230) * u, (120 + R() * 200) * u, ['24,52,44', '40,66,40', '62,78,36', '22,40,46'][i % 4], 0.5 + R() * 0.3); }
    blob(w * 0.6, h * 0.46, 620 * u, 300 * u, '255,205,120', 0.95); blob(w * 0.6, h * 0.45, 260 * u, 170 * u, '255,236,190', 0.95);
    for (i = 0; i < 14; i++) blob(R() * w, h * (0.72 + R() * 0.3), (170 + R() * 260) * u, (50 + R() * 80) * u, ['30,42,24', '74,70,34', '18,28,24', '112,84,40'][i % 4], 0.6);
    // the lights: thickest where the sun comes through, in two layers so they drift past one another
    var G = b.getContext('2d'), C = ['255,214,140', '255,190,104', '255,232,186', '244,160,92', '206,214,132', '255,176,130'];
    g.globalCompositeOperation = G.globalCompositeOperation = 'screen';
    for (i = 0; i < 74; i++) { var s = (R() + R() + R()) / 3, px = w * (0.6 + (s - 0.5) * 2), py = h * (0.36 + ((R() + R()) / 2 - 0.5) * 0.9), far = i % 3 === 0; disc(far ? g : G, px, py, (far ? 14 + R() * 26 : 26 + R() * 50) * u, C[(R() * 6) | 0], 0.2 + R() * (far ? 0.6 : 0.42)); }
    for (i = 0; i < 12; i++) disc(G, R() * w, h * (0.68 + R() * 0.26), (12 + R() * 22) * u, C[(R() * 6) | 0], 0.16 + R() * 0.24);
    box.appendChild(a); box.appendChild(b); return box;
  }
  // The out-of-focus view shows only while the wall has no photo.
  function look() { if (S && S.soft) S.soft.classList.toggle('off', !!S.wall.querySelector('.pf')); }
  // 0.5 (the default) darkens a little so the clock and widgets stay readable; 0 = the photo as it is.
  function dim() { S.dim.style.opacity = Math.max(0, Math.min(0.85, S.o.dim * 0.6)).toFixed(3); }
  function wallOpts(o) { var w = Object.assign({}, o); delete w.dim; return w; }
  function mount(host, E) {
    css();
    if (S) unmount();
    var box = document.createElement('div'); box.className = 'npphotos';
    var sf = null; try { sf = soft(E); box.appendChild(sf); } catch (e) { sf = null; }
    var wall = document.createElement('div'); wall.className = 'wall'; box.appendChild(wall);
    var dm = document.createElement('div'); dm.className = 'dim'; box.appendChild(dm);
    host.appendChild(box);
    S = { box: box, dim: dm, o: opts(E), w: null, wall: wall, soft: sf, mo: null };
    if (sf && window.MutationObserver) { S.mo = new MutationObserver(look); S.mo.observe(wall, { childList: true, subtree: true }); }
    dim();
    if (window.NPPhotos) S.w = NPPhotos.mountWidget(wall, wallOpts(S.o));
  }
  function update(E) {
    if (!S) return;
    S.o = opts(E); dim();
    if (S.w) S.w.update(wallOpts(S.o));
  }
  function unmount() {
    if (!S) return;
    if (S.mo) S.mo.disconnect();
    if (S.w) S.w.unmount();
    if (S.box.parentNode) S.box.parentNode.removeChild(S.box);
    S = null;
  }
  if (window.NPScene && window.NPScene.register) ['photos', 'artwall'].forEach(function (id) { window.NPScene.register(id, { mount: mount, update: update, unmount: unmount }); });
})();
