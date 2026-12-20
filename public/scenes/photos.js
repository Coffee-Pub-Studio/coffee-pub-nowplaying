// Photos background: the profile's photos (Plex photo libraries, uploads, folders, Google copies, Apple albums; see
// photos.js on the server), filling the screen. It is the same photo wall as the Photo widget
// (public/widgets/photos.js NPPhotos.mountWidget), so one photo or several, laid out and changing the same way.
// Per screen (np/am keys): PhotoSet, PhotoSecs (time between changes), PhotoCount, PhotoArr, PhotoAnim, PhotoFit,
// PhotoFrame ('' = no frame here), BgDim (darkening). Lite: changes fade, no pan-and-zoom, no blurred copy.
// Light (still): no motion either; photos still change.
(function () {
  'use strict';
  var CSS = '.npphotos{position:absolute;inset:0;overflow:hidden;background:#05070c}' +
    '.npphotos .wall{position:absolute;inset:0}' +
    '.npphotos .dim{position:absolute;inset:0;background:#000;pointer-events:none}';
  var S = null;
  function opts(E) {
    var d = (E && E.d) || {}, k = (E && E.key) || 'am', lite = !!(E && E.lite), still = !!(E && E.still);
    var anim = d[k + 'PhotoAnim'] || (d[k + 'PhotoMotion'] === 'still' ? 'fade' : 'zoom');
    if (still && anim === 'zoom') anim = 'fade';
    return { set: d[k + 'PhotoSet'] || 'all', secs: Number(d[k + 'PhotoSecs']) || 30, count: Number(d[k + 'PhotoCount']) || 1, arr: d[k + 'PhotoArr'] || 'grid',
      anim: anim, fit: d[k + 'PhotoFit'] === 'fit' ? 'fit' : 'fill', frame: (d[k + 'PhotoFrame'] === 'print' || (!d[k + 'PhotoFrame'] && d[k + 'PhotoArr'] === 'askew' && Number(d[k + 'PhotoCount']) > 1)) ? 'print' : 'none', lite: lite, bg: true,
      dim: d[k + 'BgDim'] != null ? Number(d[k + 'BgDim']) : 0.5 };
  }
  function css() { if (document.getElementById('npphotos-css')) return; var s = document.createElement('style'); s.id = 'npphotos-css'; s.textContent = CSS; document.head.appendChild(s); }
  // 0.5 (the default) darkens a little so the clock and widgets stay readable; 0 = the photo as it is.
  function dim() { S.dim.style.opacity = Math.max(0, Math.min(0.85, S.o.dim * 0.6)).toFixed(3); }
  function wallOpts(o) { var w = Object.assign({}, o); delete w.dim; return w; }
  function mount(host, E) {
    css();
    if (S) unmount();
    var box = document.createElement('div'); box.className = 'npphotos';
    var wall = document.createElement('div'); wall.className = 'wall'; box.appendChild(wall);
    var dm = document.createElement('div'); dm.className = 'dim'; box.appendChild(dm);
    host.appendChild(box);
    S = { box: box, dim: dm, o: opts(E), w: null };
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
    if (S.w) S.w.unmount();
    if (S.box.parentNode) S.box.parentNode.removeChild(S.box);
    S = null;
  }
  if (window.NPScene && window.NPScene.register) window.NPScene.register('photos', { mount: mount, update: update, unmount: unmount });
})();
