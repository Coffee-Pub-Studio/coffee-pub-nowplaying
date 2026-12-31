// Custom layouts: slots placed on a grid of 12 columns and 12 rows. One set of rules shared by the server (checks what is
// saved), the display (draws it) and Settings (the editor, layout-editor.js). A slot is still only a position.
//
// A custom layout: { slots:[widget], rotate:[[widget]], at:[[x,y,w,h] | [0,0,12,12,1] | null], tall:null | {slots,rotate,at} }
//   at    where each slot is, in grid cells. A fifth value of 1 = fills the screen behind the other slots (at most one).
//   tall  the arrangement on a screen that stands upright. null = made from the wide one (makeTall).
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.NPLayoutGrid = make();
})(typeof self !== 'undefined' ? self : this, function () {
  var N = 12, MAX = 8, CRAWL = ['news', 'sports', 'stocks'], CRAWL_W = 900;
  // The smallest readable size of each widget, in pixels of a 1920 x 1080 screen (1080 x 1920 upright). Only the editor
  // holds people to these; anything saved is drawn.
  var MIN = { art: [360, 360], info: [360, 250], lyrics: [480, 440], clock: [360, 360], facts: [360, 260], weather: [320, 180], events: [360, 260],
    week: [640, 350], month: [640, 440], photo: [300, 260], photo2: [300, 260], photo3: [300, 260], artpic: [300, 260],
    news: [360, 260], sports: [360, 260], stocks: [360, 260], apps: [360, 180] };
  // The other layouts as places on the grid, in each one's own slot order.
  var SHAPES = {
    single: [[0, 0, 12, 12]], dual: [[0, 0, 6, 12], [6, 0, 6, 12]],
    bigright: [[0, 0, 4, 12], [4, 0, 8, 12]], bigleft: [[0, 0, 8, 12], [8, 0, 4, 12]],
    rightsplit: [[4, 0, 8, 12], [0, 0, 4, 6], [0, 6, 4, 6]], leftsplit: [[0, 0, 8, 12], [8, 0, 4, 6], [8, 6, 4, 6]],
    hero: [[0, 0, 3, 12], [3, 0, 6, 12], [9, 0, 3, 12]], triple: [[0, 0, 4, 12], [4, 0, 4, 12], [8, 0, 4, 12]],
    corner: [[9, 8, 3, 4], [0, 0, 3, 4], [9, 0, 3, 4], [0, 8, 3, 4]],
    fullcorner: [[0, 0, 12, 12, 1], [9, 8, 3, 4], [0, 0, 3, 4], [9, 0, 3, 4], [0, 8, 3, 4]],
    crawls: [[0, 1, 12, 10], [0, 0, 12, 1], [0, 11, 12, 1]],
    quad: [[0, 0, 6, 6], [6, 0, 6, 6], [0, 6, 6, 6], [6, 6, 6, 6]]
  };
  function size(r, tall) { return tall ? [r[2] * 1080 / N, r[3] * 1920 / N] : [r[2] * 1920 / N, r[3] * 1080 / N]; }
  // Too short for a list: News, Sports and Stocks show as a ticker there.
  function short(r, tall) { return !r[4] && size(r, tall)[1] < MIN.news[1] - 1; }
  function fitsOne(w, r, tall) {
    var m = MIN[w], s = size(r, tall); if (!m || r[4]) return true;
    return (s[0] >= m[0] && s[1] >= m[1] - 2) || (CRAWL.indexOf(w) >= 0 && s[0] >= CRAWL_W);
  }
  function fits(w, list, r, tall) {
    return w === 'rotate' ? (list || []).every(function (x) { return fitsOne(x, r, tall); }) : fitsOne(w, r, tall);
  }
  function hit(a, b) { return a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]; }
  function rect(v) {
    if (!Array.isArray(v)) return null;
    if (v[4]) return [0, 0, N, N, 1];
    var r = v.slice(0, 4).map(Number);
    if (r.length < 4 || r.some(function (n) { return n !== Math.floor(n) || n < 0 || n > N; }) || !r[2] || !r[3] || r[0] + r[2] > N || r[1] + r[3] > N) return null;
    return r;
  }
  // One arrangement, checked: known widgets, each once, places on the grid that don't overlap (earlier slots win).
  function part(p, ok, okRot) {
    var out = { slots: [], rotate: [], at: [] }, seen = {}, back = false;
    if (!p || !Array.isArray(p.slots) || !Array.isArray(p.at)) return out;
    p.slots.slice(0, MAX).forEach(function (w, i) {
      var r = rect(p.at[i]), list = [];
      if (!r || (r[4] ? back : out.at.some(function (q) { return !q[4] && hit(q, r); }))) return;
      if (w === 'rotate') {
        (Array.isArray(p.rotate) && Array.isArray(p.rotate[i]) ? p.rotate[i] : []).forEach(function (x) { if (okRot(x) && !seen[x]) { seen[x] = 1; list.push(x); } });
        if (!list.length) w = 'none';
      } else if (w !== 'none') { if (!ok(w) || seen[w]) w = 'none'; else seen[w] = 1; }
      if (r[4]) back = true;
      out.slots.push(w); out.rotate.push(list); out.at.push(r);
    });
    return out;
  }
  // A whole layout, checked. null = nothing usable.
  function clean(c, widgets, rotW) {
    function ok(x) { return !widgets || widgets.indexOf(x) >= 0; }
    function okRot(x) { return (!rotW || rotW.indexOf(x) >= 0) && x !== 'none' && x !== 'rotate' && x !== 'lyrics'; }
    var o = part(c, ok, okRot); if (!o.slots.length) return null;
    o.tall = c.tall && typeof c.tall === 'object' ? part(c.tall, ok, okRot) : null;
    if (o.tall && !o.tall.slots.length) o.tall = null;
    return o;
  }
  // The upright arrangement made from the wide one: turned on its side like the other layouts, or, when that would make
  // something too small to read, stacked in rows.
  function makeTall(c) {
    var turned = c.at.map(function (r) { return r[4] ? r.slice() : [r[1], r[0], r[3], r[2]]; });
    var o = { slots: c.slots.slice(), rotate: c.rotate.map(function (l) { return (l || []).slice(); }), at: turned };
    // Corners and quarters keep their place: when every slot has a turned place close to where it was, it takes that one.
    function mid(r) { return [r[0] + r[2] / 2, r[1] + r[3] / 2]; }
    var stay = [], taken = {};
    c.at.forEach(function (r, i) {
      var m = mid(r);
      turned.forEach(function (t, j) { var n = mid(t); if (stay[i] == null && !taken[j] && !t[4] === !r[4] && Math.abs(m[0] - n[0]) <= 2 && Math.abs(m[1] - n[1]) <= 2 && t[2] * t[3] === r[2] * r[3]) { stay[i] = j; taken[j] = 1; } });
    });
    if (c.at.every(function (r, i) { return stay[i] != null; })) o.at = turned = stay.map(function (j) { return turned[j].slice(); });
    function fit(i, r) { return fits(c.slots[i], c.rotate[i], r, true); }
    if (turned.every(function (r, i) { return fit(i, r); })) return o;
    var idx = c.at.map(function (r, i) { return i; }).filter(function (i) { return !c.at[i][4]; })
      .sort(function (a, b) { return (c.at[a][1] - c.at[b][1]) || (c.at[a][0] - c.at[b][0]); });
    function minH(i, w) { for (var h = 1; h <= N; h++) if (fit(i, [0, 0, w, h])) return h; return 99; }
    function rowH(row) { return Math.max.apply(null, row.map(function (i) { return minH(i, N / row.length); })); }
    var rows = idx.map(function (i) { return [i]; });
    function total() { return rows.reduce(function (a, r) { return a + rowH(r); }, 0); }
    while (total() > N) {   // pair up the two neighbours that save the most height
      var best = -1, gain = 0;
      for (var i = 0; i < rows.length - 1; i++) if (rows[i].length + rows[i + 1].length === 2) {
        var g = rowH(rows[i]) + rowH(rows[i + 1]) - rowH(rows[i].concat(rows[i + 1])); if (g > gain) { gain = g; best = i; }
      }
      if (best < 0) return o;
      rows.splice(best, 2, rows[best].concat(rows[best + 1]));
    }
    var hs = rows.map(rowH), share = rows.map(function (r) { return r.reduce(function (a, i) { return a + c.at[i][2] * c.at[i][3]; }, 0); });
    for (var left = N - total(); left > 0; left--) { var b = 0; share.forEach(function (v, i) { if (v / hs[i] > share[b] / hs[b]) b = i; }); hs[b]++; }
    var y = 0;
    rows.forEach(function (r, i) { r.forEach(function (s, j) { o.at[s] = [j * N / r.length, y, N / r.length, hs[i]]; }); y += hs[i]; });
    return o;
  }
  // What a screen shows.
  function pick(c, tall) { return tall ? (c.tall || makeTall(c)) : c; }
  // A layout as a custom one; slots with nothing in them are left out.
  function fromShape(shape, slots, rotate) {
    var o = { slots: [], rotate: [], at: [], tall: null };
    (SHAPES[shape] || SHAPES.dual).forEach(function (r, i) {
      var w = (slots && slots[i]) || 'none'; if (w === 'none') return;
      o.slots.push(w); o.rotate.push(((rotate && rotate[i]) || []).slice()); o.at.push(r.slice());
    });
    return o;
  }
  // Every widget in it, wide and upright.
  function used(c) {
    var out = [];
    [c, c && c.tall].forEach(function (p) {
      if (p && Array.isArray(p.slots)) p.slots.forEach(function (w, i) {
        (w === 'rotate' ? ((p.rotate || [])[i] || []) : [w]).forEach(function (x) { if (x !== 'none' && out.indexOf(x) < 0) out.push(x); });
      });
    });
    return out;
  }
  return { N: N, MAX: MAX, MIN: MIN, CRAWL: CRAWL, SHAPES: SHAPES, size: size, short: short, fitsOne: fitsOne, fits: fits, hit: hit, clean: clean, makeTall: makeTall, pick: pick, fromShape: fromShape, used: used };
});
