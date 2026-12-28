// Clock faces that live in their own files, listed in the theme registry (window.NP_THEMES, kind 'face').
// index.html asks NPFace for a face's layers when the face is picked; the face's file is loaded on first use and calls
//
//   NPFace.register(id, {
//     analog: function (K) { return '<g>...</g>'; },  // SVG in a 0-100 box (centre 50,50) for #analog: hour marks and
//                                                     // the hands #hhour / #hmin / #hsec (rotated about 50,50 by the core).
//                                                     // Give hour marks data-h="0".."11" so chime cues can pulse them.
//     dial: function (K) { return '<svg ...>'; },     // optional: static layer in #dial, under the weather + digital time
//     tick: function (date, K) {},                   // optional: called every second (update a caption, a lit panel)
//     css: '...',                                     // optional: every rule scoped to html.face-<id> or to the face's own ids
//                                                     // (a theme pack's "pack/item" id is html.face-pack--item)
//     snow: { hour: 70, half: 24, gold: true, hold: 9 }, // optional: flakes that drift over the face on a chime
//     digital: false, weather: false,                // optional: hide the core's digital time / weather on this face
//     animWithSound: true,                           // optional: play the chime animation only when the sound is on
//     chimes: function (C) { return { hour: fn, half: fn, quarter: fn, strike: {gap, fn}, ownCount: false }; }
//   });
//
// Time faces: a theme can also bring its own Flip and Digital clocks. Their registry entry says which kind (time: 'flip' or
// time: 'digital'), and they register with dial, css, tick, weather and chimes as above, but no analog:
//   dial        = the plate the time sits on: an SVG that fills #dial, viewBox 188 x 108. Give it 12 marks with data-h
//                 round the edge (0 top middle, 3 right, 6 bottom, 9 left) and the theme's chimes play on it unchanged.
//   time 'flip' = the core draws and turns its flip cards on the plate; dress them in css (.fl, .fc with halves .u .l .fu
//                 .fb, .fcol = the colon, .fc.fapc = the AM/PM card).
//   time 'digital' = face: function (K) { return '...'; }      markup for #timeface. The core fills any data-d="0".."3"
//                 (the four figures), data-ap (AM/PM) and data-date; #timeface has class h1 for a one-figure hour.
//                 digit: function (n, K) { return '...'; }     one numeral 0-9, put inside data-d: SVG shapes, LED
//                 segments or plain text. tick(date) can move extras such as a seconds line.
//   covers = covers: function (urls, o) {...}, for a face made of the person's own album covers (any kind of face). Called
//                 when the face is put up and whenever the covers change. urls = up to 60 picture addresses, shuffled, none
//                 twice; it can be short or empty (new listener, no music server), so draw something of your own in the gaps.
//                 o.tiles = 1, 9 or 25 (how many the person likes to see), o.big = the first cover in full size, o.ease =
//                 true when they should change gently in place. The Clock Art settings pick the covers and how often they
//                 change (built-in faces: covers: true in the registry shows them); var(--covers-overlay) = the overlay
//                 they chose. An element with data-tiles gets the class tglow on the chime cue 'tiles'; the cue 'reshuffle'
//                 brings a new set.
// Size things with var(--art), the clock's width. html.has-wx is set while the weather line shows at the bottom.
//
// During a chime html has clock-ev + ev-hour|ev-half|ev-quarter and --ev-dur (the song length) is set on :root.
// Theme-pack faces' songs are capped at hour 45s / half 20s / quarter 8s (chimes.js MAX_LEN).
// The core does the rest: hand rotation, the second hand, Lite mode, Clock Fill (the round frosted backing), where the
// weather and digital time sit (tune them with html.face-<id>.face-analog #aweather / #digital rules), chime timing,
// sound and the "Chime the Hour" count. Chimes: C is NPChimes.kit (see public/scenes/chimes.js): new C.Seq(), C.n(note),
// C.bars(); each fn(info) gets {hour 1-12, pos 3|9, count} and returns seq.done(). Cue p on a note pulses a dial element:
// 0-11 (data-h), 'all', 'hour', 'pos', '#elementId' or 'shake'. strike = one hour-count stroke appended after the
// hour tune (skipped when ownCount: the tune counts the hour itself).
// K = the kit below (shared drawing helpers) + { lite, photoSet, artSet, prints, pictures }. pictures = the screen's Gallery pictures setting
// (paintings | top | recent | library | photos | art), for faces with pictures: true in the registry. photoSet = the photos picked for the screen that is up
// ('' until the display's settings have loaded). A face that shows the person's own photos passes it to NPPhotos.feed()
// (public/widgets/photos.js) and has photos: true in the registry, so Settings offers the choice of photos. Always draw something of your own for people without photos.
(function () {
  'use strict';
  function pol(r,deg){ var a=deg*Math.PI/180; return [50+r*Math.sin(a), 50-r*Math.cos(a)]; }
  function f1(n){ return n.toFixed(2); }
  function svgDefs(){
    return '<defs>'+
      '<linearGradient id="gBrass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e3b0"/><stop offset=".45" stop-color="#c79a4b"/><stop offset="1" stop-color="#7d5a27"/></linearGradient>'+
      '<linearGradient id="gSteel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffdf6"/><stop offset=".55" stop-color="#ddd6c6"/><stop offset="1" stop-color="#9a9484"/></linearGradient>'+
      '<radialGradient id="gCap" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff3cf"/><stop offset=".5" stop-color="#c79a4b"/><stop offset="1" stop-color="#5e4220"/></radialGradient>'+
      '<radialGradient id="gBall" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e8e0cf"/><stop offset="1" stop-color="#8f8774"/></radialGradient>'+
      '<radialGradient id="gBallA" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffd2c4"/><stop offset=".55" stop-color="#ff8264"/><stop offset="1" stop-color="#a8402b"/></radialGradient>'+
      '</defs>';
  }
  function minuteTicks(r1,r2,col,op,w){
    var s='';
    for(var i=0;i<60;i++){ if(i%5===0) continue; var a=pol(r1,i*6), b=pol(r2,i*6);
      s+='<line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'" stroke="'+col+'" stroke-opacity="'+op+'" stroke-width="'+w+'"/>'; }
    return s;
  }
  function hourBars(y,hMajor,hMinor,w,fill,edge){
    var s='';
    for(var i=0;i<12;i++){ var maj=(i%3===0), h=maj?hMajor:hMinor, ww=maj?w*1.35:w;
      s+='<rect class="hb" data-h="'+i+'" x="'+f1(50-ww/2)+'" y="'+y+'" width="'+f1(ww)+'" height="'+h+'" rx="0.4" fill="'+fill+'" stroke="'+edge+'" stroke-width="0.3" transform="rotate('+(i*30)+' 50 50)"/>'; }
    return s;
  }
  function secHand(col){
    return '<g class="hhigh"><g id="hsec" class="hand"><line x1="50" y1="65" x2="50" y2="6" stroke="'+col+'" stroke-width="0.7" stroke-linecap="round"/>'+
      '<circle cx="50" cy="62.5" r="2.2" fill="'+col+'"/><circle cx="50" cy="17" r="1.7" fill="none" stroke="'+col+'" stroke-width="0.6"/></g>';
  }
  function capHub(){
    return '<circle cx="50" cy="50" r="3.6" fill="url(#gCap)" stroke="rgba(0,0,0,0.5)" stroke-width="0.3"/><circle cx="50" cy="50" r="1.3" fill="#2a1f14"/></g>';
  }
  function handsSteel(){
    var E='stroke="rgba(0,0,0,0.55)" stroke-width="0.5" stroke-linejoin="round"';
    return '<g class="hlow">'+
      '<g id="hhour" class="hand"><path d="M50 21 L53.8 46 L50 56 L46.2 46 Z" fill="url(#gSteel)" '+E+'/><path d="M50 26.5 L52 44.5 L50 49.5 L48 44.5 Z" fill="#ffe2a0"/></g>'+
      '<g id="hmin" class="hand"><path d="M50 6 L53.2 46 L50 56 L46.8 46 Z" fill="url(#gSteel)" '+E+'/><path d="M50 11.5 L51.8 44.5 L50 49.5 L48.2 44.5 Z" fill="#ffe2a0"/></g></g>'+
      secHand('#ff8264')+capHub();
  }

  var KIT = { pol: pol, f: f1, f1: f1, defs: svgDefs, minuteTicks: minuteTicks, hourBars: hourBars, secHand: secHand, capHub: capHub, handsSteel: handsSteel };
  var DEFS = {}, LOADING = {}, CSS_DONE = {}, CSS_N = 0, BUILD = window.NP_BUILD || '';
  var listeners = [];
  function entry(id) {
    var L = window.NP_THEMES || [];
    for (var i = 0; i < L.length; i++) if (L[i].kind === 'face' && L[i].id === id) return L[i];
    return null;
  }
  function kit() { var k = {}; for (var x in KIT) k[x] = KIT[x]; k.lite = document.documentElement.classList.contains('lite'); k.photoSet = window.NPFace.photoSet || ''; k.artSet = window.NPFace.artSet || ''; k.prints = window.NPFace.prints || ''; k.pictures = window.NPFace.pictures || 'paintings'; return k; }
  function load(id) {
    var e = entry(id); if (!e || !e.src || LOADING[e.src]) return;
    LOADING[e.src] = true;
    var s = document.createElement('script');
    s.src = e.src + (e.src.indexOf('?') < 0 ? '?v=' : '&v=') + encodeURIComponent(BUILD);
    s.onerror = function () { console.warn('[face] could not load ' + e.src); };
    document.head.appendChild(s);
  }
  function register(id, def) {
    def = def || {}; DEFS[id] = def;
    if (def.css) {   // faces sharing one file can share one stylesheet: inject each distinct css once
      var key = null; for (var k in CSS_DONE) if (CSS_DONE[k] === def.css) key = k;
      if (!key) { var st = document.createElement('style'); st.id = 'npface-' + (++CSS_N); st.textContent = def.css; document.head.appendChild(st); CSS_DONE[st.id] = def.css; }
    }
    if (def.chimes && window.NPChimes && NPChimes.register) {
      try { NPChimes.register(id, def.chimes(NPChimes.kit)); } catch (e) { console.warn('[face] ' + id + ' chimes failed', e); }
    }
    listeners.forEach(function (fn) { fn(id); });
  }
  // The face's #analog markup (with the shared gradients), or '' while its file loads (onReady fires when it has).
  function analog(id) {
    var d = DEFS[id]; if (!d) { load(id); return ''; }
    try { return svgDefs() + (d.analog ? d.analog(kit()) : ''); } catch (e) { console.warn('[face] ' + id + ' failed to draw', e); return ''; }
  }
  function dial(id) { var d = DEFS[id]; try { return d && d.dial ? d.dial(kit()) : ''; } catch (e) { return ''; } }
  // Time faces: the kind ('flip' | 'digital', '' = not one), a digital one's layout and its numerals.
  function time(id) { var e = entry(id); return (e && e.time) || ''; }
  function face(id) { var d = DEFS[id]; try { return d && d.face ? d.face(kit()) : ''; } catch (e) { console.warn('[face] ' + id + ' failed to draw', e); return ''; } }
  function digit(id, n) { var d = DEFS[id]; try { return d && d.digit ? d.digit(n, kit()) : String(n); } catch (e) { return String(n); } }
  function covers(id, urls, o) { var d = DEFS[id]; if (d && d.covers) { try { d.covers(urls, o); } catch (e) { console.warn('[face] ' + id + ' covers failed', e); } } }
  function tick(id, date) { var d = DEFS[id]; if (d && d.tick) { try { d.tick(date, kit()); } catch (e) { /* keep the clock going */ } } }
  window.NPFace = {
    register: register, analog: analog, dial: dial, tick: tick, covers: covers, time: time, face: face, digit: digit, load: load, kit: KIT,
    has: function (id) { return !!entry(id); },
    cssId: function (id) { return String(id).replace(/\//g, '--'); },   // "pack/item" -> "pack--item" for class names
    ready: function (id) { return !!DEFS[id]; },
    get: function (id) { return DEFS[id] || null; },
    onReady: function (fn) { listeners.push(fn); },
    list: function () { return (window.NP_THEMES || []).filter(function (x) { return x.kind === 'face'; }); }
  };
})();
