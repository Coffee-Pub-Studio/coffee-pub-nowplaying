// Photos background: the profile's photos (Plex photo libraries and uploads, see photos.js on the server and
// public/widgets/photos.js), one at a time with a slow cross-fade.
// Per screen (np/am keys): PhotoSet (which photos), PhotoSecs (seconds each), PhotoMotion pan|still (a slow
// pan-and-zoom), PhotoFit fill|fit (fit shows the whole photo over a blurred copy of itself), BgDim (darkening).
// Lite: no pan-and-zoom and no blurred copy. Light (still): no motion either; photos still change.
(function () {
  'use strict';
  var CSS = '.npphotos{position:absolute;inset:0;overflow:hidden;background:#05070c}' +
    '.npphotos .ph{position:absolute;inset:0;opacity:0;transition:opacity 2s ease}' +
    '.npphotos .ph.on{opacity:1}' +
    '.npphotos .ph .bk{position:absolute;inset:-6%;background-size:cover;background-position:center;filter:blur(40px) brightness(.55);transform:scale(1.1)}' +
    '.npphotos .ph .im{position:absolute;inset:0;background-repeat:no-repeat;background-position:center;background-size:cover;transform-origin:50% 50%}' +
    '.npphotos.fit .ph .im{background-size:contain}' +
    '.npphotos .dim{position:absolute;inset:0;background:#000;pointer-events:none}' +
    '.npphotos .msg{position:absolute;left:0;right:0;bottom:6vh;text-align:center;color:rgba(255,255,255,.6);font:500 2.2vmin/1.4 system-ui,sans-serif}' +
    '@keyframes npkb0{from{transform:scale(1.02) translate(0,0)}to{transform:scale(1.14) translate(-2.5%,-1.5%)}}' +
    '@keyframes npkb1{from{transform:scale(1.14) translate(2%,1.5%)}to{transform:scale(1.02) translate(0,0)}}' +
    '@keyframes npkb2{from{transform:scale(1.03) translate(2%,-1%)}to{transform:scale(1.13) translate(-1.5%,1.5%)}}' +
    '@keyframes npkb3{from{transform:scale(1.12) translate(-2%,0)}to{transform:scale(1.03) translate(1.5%,-1%)}}';
  var S = null;
  function opts(E) {
    var d = (E && E.d) || {}, k = (E && E.key) || 'am';
    return { set: d[k + 'PhotoSet'] || 'all', secs: Number(d[k + 'PhotoSecs']) || 30, motion: d[k + 'PhotoMotion'] === 'still' ? 'still' : 'pan',
      fit: d[k + 'PhotoFit'] === 'fit' ? 'fit' : 'fill', dim: d[k + 'BgDim'] != null ? Number(d[k + 'BgDim']) : 0.5, lite: !!(E && E.lite), still: !!(E && E.still) };
  }
  function css() { if (document.getElementById('npphotos-css')) return; var s = document.createElement('style'); s.id = 'npphotos-css'; s.textContent = CSS; document.head.appendChild(s); }
  function apply() {
    var o = S.o;
    S.box.classList.toggle('fit', o.fit === 'fit');
    // 0.5 (the default) darkens a little so the clock and widgets stay readable; 0 = the photo as it is.
    S.dim.style.opacity = Math.max(0, Math.min(0.85, o.dim * 0.6)).toFixed(3);
  }
  function show(p) {
    if (!S) { if (p) p.done(); return; }
    if (!p) { if (!S.cur) S.msg.textContent = 'No photos yet: add some on Settings > Connections > Photos.'; return; }
    S.msg.textContent = '';
    var o = S.o, ph = document.createElement('div'); ph.className = 'ph'; ph._p = p;
    if (o.fit === 'fit' && !o.lite) { var bk = document.createElement('div'); bk.className = 'bk'; bk.style.backgroundImage = 'url("' + p.url + '")'; ph.appendChild(bk); }
    var im = document.createElement('div'); im.className = 'im'; im.style.backgroundImage = 'url("' + p.url + '")'; ph.appendChild(im);
    if (o.motion === 'pan' && !o.lite && !o.still) im.style.animation = 'npkb' + (S.n++ % 4) + ' ' + (o.secs + 3) + 's ease-in-out forwards';
    S.box.insertBefore(ph, S.dim);
    void ph.offsetWidth; ph.classList.add('on');
    var old = S.cur; S.cur = ph;
    if (old) { old.classList.remove('on'); setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); if (old._p) old._p.done(); }, 2200); }
  }
  function step() {
    if (!S || !window.NPPhotos) return;
    var g = ++S.gen, w = Math.round(Math.max(window.innerWidth, window.innerHeight) * Math.min(window.devicePixelRatio || 1, S.o.lite ? 1 : 2));
    NPPhotos.feed(S.o.set).next(Math.min(w, S.o.lite ? 1920 : 3840)).then(function (p) { if (!S || g !== S.gen) { if (p) p.done(); return; } show(p); });
  }
  function start() {
    if (S.timer) clearInterval(S.timer);
    step();
    S.timer = setInterval(function () { if (!document.hidden) step(); }, Math.max(10, S.o.secs) * 1000);
  }
  function mount(host, E) {
    css();
    if (S) unmount();
    var box = document.createElement('div'); box.className = 'npphotos';
    var dim = document.createElement('div'); dim.className = 'dim'; box.appendChild(dim);
    var msg = document.createElement('div'); msg.className = 'msg'; box.appendChild(msg);
    host.appendChild(box);
    S = { host: host, box: box, dim: dim, msg: msg, o: opts(E), cur: null, timer: 0, gen: 0, n: Math.floor(Math.random() * 4) };
    apply(); start();
  }
  function update(E) {
    if (!S) return;
    var o = opts(E), again = o.set !== S.o.set || o.secs !== S.o.secs || o.motion !== S.o.motion || o.fit !== S.o.fit;
    S.o = o; apply(); if (again) start();
  }
  function unmount() {
    if (!S) return;
    if (S.timer) clearInterval(S.timer); S.gen++;
    [].slice.call(S.box.querySelectorAll('.ph')).forEach(function (ph) { if (ph._p) ph._p.done(); });
    if (S.box.parentNode) S.box.parentNode.removeChild(S.box);
    S = null;
  }
  if (window.NPScene && window.NPScene.register) window.NPScene.register('photos', { mount: mount, update: update, unmount: unmount });
})();
