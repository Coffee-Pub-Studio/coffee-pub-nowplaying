// Clock faces: Rock & Roll, Rock & Roll Flip and Rock & Roll Digital.
// Rock & Roll: a vinyl record dial, guitar-pick hours, a drumstick and a guitar for hands; a power-chord riff.
// Flip and Digital are the same clock with figures, on the front of a guitar amp; all three share the chimes.
// Built-in faces; see public/faces/engine.js for the contract.
(function () {
  var K = NPFace.kit, pol = K.pol, f1 = K.f1, minuteTicks = K.minuteTicks, hourBars = K.hourBars, secHand = K.secHand, capHub = K.capHub, handsSteel = K.handsSteel;
  function dial(){
    var D='<svg viewBox="4 4 92 92" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><defs>'+
      '<radialGradient id="gRkLab" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#e8453c"/><stop offset=".7" stop-color="#b01d22"/><stop offset="1" stop-color="#6d0f14"/></radialGradient>'+
      '<linearGradient id="gRkSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+
      '<circle class="rkdisc" cx="50" cy="50" r="46.6" fill="#0e0e10"/>', ii;
      for(ii=19;ii<46;ii+=0.9) D+='<circle cx="50" cy="50" r="'+ii.toFixed(1)+'" fill="none" stroke="#fff" stroke-opacity="0.045" stroke-width="0.22"/>';
      [27.5,33.8,39.6].forEach(function(r){ D+='<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="#000" stroke-opacity="0.7" stroke-width="0.7"/>'; });
      function wedge(a0,a1){ var A=pol(46,a0), B=pol(46,a1); return '<path d="M50 50 L'+f1(A[0])+' '+f1(A[1])+' A46 46 0 0 1 '+f1(B[0])+' '+f1(B[1])+' Z" fill="url(#gRkSheen)"/>'; }
      D+=wedge(300,335)+wedge(120,155);
      D+='<g id="rklabel"><circle cx="50" cy="50" r="16.5" fill="url(#gRkLab)"/><circle cx="50" cy="50" r="15.4" fill="none" stroke="#f6d98c" stroke-width="0.35"/><circle cx="50" cy="50" r="10.5" fill="none" stroke="#f6d98c" stroke-opacity="0.5" stroke-width="0.2"/>'+
         '</g>';
    // Weather and time are printed round the label like a record's own lettering: weather along the top arc, the
    // time and date along the bottom arc (both read left to right). tick() fills them in.
    D+='<path id="rkArcT" d="M38.2 50 A11.8 11.8 0 0 1 61.8 50" fill="none"/><path id="rkArcB" d="M36.2 50 A13.8 13.8 0 0 0 63.8 50" fill="none"/>'+
       '<text id="rkwx" class="rkarc"><textPath href="#rkArcT" startOffset="50%"></textPath></text>'+
       '<text id="rktm" class="rkarc"><textPath href="#rkArcB" startOffset="50%"></textPath></text>';
    return D+'</svg>';
  }
  var CSS = "/* Rock & Roll: the record label spins on the hour, the picks light up like stage lights, the dial shakes on a power chord. */\nhtml.face-rock #dial { inset: 4%; background: #0b0b0d; -webkit-backdrop-filter: none; backdrop-filter: none; }\n#rklabel { transform-box: view-box; transform-origin: 50px 50px; }\nhtml.clock-ev.ev-hour.face-rock #rklabel { animation: rkspin 1.333s linear 5; }\n@keyframes rkspin { to { transform: rotate(360deg); } }\n#analog .pk { transform-box: fill-box; transform-origin: 50% 50%; }\n#analog .pk.evp { animation: pklit 0.8s ease-out 1; }\n@keyframes pklit { 0% { transform: scale(1); filter: brightness(1); } 22% { transform: scale(1.5); filter: brightness(1.8) drop-shadow(0 0 1.2px rgba(255,230,160,1)); } 100% { transform: scale(1); filter: brightness(1); } }\nhtml.face-rock #analog.rkhit { animation: rkshake 0.45s ease-out 1; }\n@keyframes rkshake { 0%,100% { transform: translate(0,0); } 15% { transform: translate(-0.6%,0.4%) rotate(-0.6deg); } 35% { transform: translate(0.5%,-0.3%) rotate(0.5deg); } 55% { transform: translate(-0.3%,0.2%); } 75% { transform: translate(0.2%,0); } }\nhtml.face-rock #aweather, html.face-rock #digital { color: #fbe9c0; }\n/* The core weather and time are hidden: the face letters them round the label itself (#rkwx, #rktm). */\nhtml.face-rock.face-analog #aweather, html.face-rock.face-analog #digital { display: none !important; }\n#dial .rkarc { font: 700 2.05px/1 system-ui, 'Segoe UI', sans-serif; letter-spacing: 0.32px; fill: #f6d98c; text-anchor: middle; text-transform: uppercase; }\n#dial .rkarc .rkb { font-weight: 800; fill: #fff3d6; }\n.no-weather #rkwx, .no-digital #rktm { display: none; }\n";
  function chimes(C) {
    var Seq = C.Seq, n = C.n, FACES = {};
    // Rock & Roll: on the hour a drumstick count-in, a crunchy power-chord riff and a big ringing chord with a crash;
    // on the half hour two power chords; on the quarters a cowbell. The picks light up with the riff.
    FACES.rock={
      hour:function(){ var s=new Seq(), b=0.4, t0=4*b, i;
        for(i=0;i<4;i++) s.hit(i*b,'stick',0.5);
        // [time in eighths, root, length in eighths]
        var RIFF=[[0,'E2',1],[1,'E2',1],[2,'G2',1],[3,'A2',2],[5,'E2',1],[6,'E2',1],[7,'D3',1],[8,'C3',1],[9,'A2',2],[11,'B2',1]];
        RIFF.forEach(function(x,k){ s.note(t0+x[0]*b/2,'gtr',x[1],x[2]*b/2*0.92,0.18,(k%11)+1); });
        for(i=0;i<6;i++){ s.hit(t0+i*b,'kick',0.42); if(i%2) s.hit(t0+i*b,'snare',0.32); }
        var tEnd=t0+12*b/2;
        s.note(tEnd,'gtr','E2',3.2,0.20,'all'); s.hit(tEnd,'kick',0.51); s.hit(tEnd,'crash',0.3,3.2); s.cue(tEnd,'shake');
        s.hit(tEnd+0.9,'snare',0.18); s.hit(tEnd+1.0,'snare',0.22); s.hit(tEnd+1.1,'snare',0.26); s.hit(tEnd+1.2,'kick',0.48); s.hit(tEnd+1.2,'crash',0.26,2.6);
        s.note(tEnd+1.2,'gtr','E2',2.6,0.19,'all'); s.cue(tEnd+1.2,'shake');
        return s.done();
      },
      half:function(){ var s=new Seq();
        s.note(0,'gtr','A2',0.4,0.18,'all'); s.hit(0,'kick',0.45); s.hit(0,'snare',0.25); s.cue(0,'shake');
        s.note(0.45,'gtr','E2',2.4,0.19,'all'); s.hit(0.45,'kick',0.48); s.hit(0.45,'crash',0.26,2.4); s.cue(0.45,'shake');
        return s.done();
      },
      quarter:function(){ var s=new Seq();
        s.hit(0,'cowbell',0.32); s.hit(0,'kick',0.36); s.cue(0,'pos'); s.hit(0.3,'cowbell',0.26); s.cue(0.3,'pos');
        return s.done(1.2);
      }
    };

    var F = FACES.rock;
    F.strike = {gap:0.75,fn:function(s,t){ s.note(t,'gtr','E2',0.5,0.16,'hour'); s.hit(t,'kick',0.45); s.cue(t,'shake'); }};
    return F;
  }
  // ---- Rock & Roll Flip and Rock & Roll Digital -------------------------------------------------------------------
  // Both sit on the front of a guitar amp, the same cabinet as the album art frame: black tolex, chrome corners, two
  // speakers behind the grille cloth. The dial's bolt and eleven picks run round it (0 top middle, 3 right, 6 bottom,
  // 9 left), so the riff lights the same marks on all three clocks, and the speakers thump on each power chord.
  // Lettering: Alfa Slab One (The Alfa Slab One Project Authors, SIL Open Font License 1.1, https://openfontlicense.org),
  // basic letters and figures only, embedded so it works offline.
  var FONT = 'data:font/woff2;base64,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';
  var SLAB = '"NP Rock Slab", Rockwell, Georgia, serif';
  var PW = 188, PH = 108;
  var PICK = 'M0 2.7C-.9 1.7 -2.5 -.5 -2.3 -1.6C-2.1 -2.7 2.1 -2.7 2.3 -1.6C2.5 -.5 .9 1.7 0 2.7Z', PICKS = ['#d42b36', '#f1e6cf', '#2c6fd1', '#e7a826'];
  // Where the marks sit on the tolex, by hour: [x, y, which way the tip points].
  var SPOT = [[94, 9, 0], [125, 9, 0], [156, 9, 0], [179.6, 54, 90], [156, 99.4, 180], [125, 99.4, 180], [94, 99.4, 180], [63, 99.4, 180], [32, 99.4, 180], [8.4, 54, 270], [32, 9, 0], [63, 9, 0]];
  function uri(s) { return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }
  function pick(fill, turn, k) {
    return '<g transform="rotate(' + turn + ')scale(' + k + ')"><path d="' + PICK + '" fill="' + fill + '" stroke="#000" stroke-opacity=".6" stroke-width=".25"/>' +
      '<path d="M-1.75 -1.5C-1.5 -2.15 1.5 -2.15 1.75 -1.5" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".32" stroke-linecap="round"/></g>';
  }
  function corner(x, y, turn) {   // the frame's chrome corner protector
    return '<g transform="translate(' + x + ' ' + y + ')rotate(' + turn + ')scale(1.2)"><path d="M0 5.6Q0 0 5.6 0L13 0Q14.2 0 13.6 1.1L11.2 4.6Q10.6 5.6 9.4 5.6L7.4 5.6Q5.6 5.6 5.6 7.4L5.6 9.4Q5.6 10.6 4.6 11.2L1.1 13.6Q0 14.2 0 13Z" fill="url(#rpC)" stroke="#1c1c20" stroke-width=".25"/>' +
      [[9.6, 2.7, 25], [2.7, 9.6, -40]].map(function (s) { return '<g transform="translate(' + s[0] + ' ' + s[1] + ')rotate(' + s[2] + ')"><circle r=".95" fill="#8d8d96" stroke="#3a3a40" stroke-width=".16"/><path d="M-.6 0H.6M0 -.6V.6" stroke="#2c2c32" stroke-width=".24"/></g>'; }).join('') + '</g>';
  }
  function speaker(x) {
    var s = '<g transform="translate(' + x + ' 54)"><circle r="35.5" fill="#050506"/><circle r="35.5" fill="none" stroke="#3a3a42" stroke-width=".9"/><g class="rkcone"><circle r="32.5" fill="url(#rpS)"/>', r;
    for (r = 13; r < 31; r += 3.4) s += '<circle r="' + f1(r) + '" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".5"/>';
    return s + '<circle r="10.5" fill="url(#rpD)" stroke="#000" stroke-opacity=".6" stroke-width=".4"/></g></g>';
  }
  function plate() {
    var marks = '', i, p, big;
    for (i = 1; i < 12; i++) { p = SPOT[i]; big = i % 3 === 0; marks += '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><g class="rkm" data-h="' + i + '">' + pick(big ? 'url(#rpG)' : PICKS[i % 4], p[2], big ? 1.55 : 1.25) + '</g></g>'; }
    marks += '<g transform="translate(94 8.6)"><rect x="-13.5" y="-4.9" width="27" height="9.8" rx="2" fill="url(#rpC)" stroke="#1c1c20" stroke-width=".25"/><rect x="-12.5" y="-3.9" width="25" height="7.8" rx="1.3" fill="#121116"/>' +
      '<circle cx="-9" r=".95" fill="#ff3d8b"/><circle cx="9" r=".95" fill="#3fd6ff"/><g class="rkm" data-h="0"><path d="M1.9 -6.6L-3.7 .9H-.4L-1.9 6.4L4 -1.5H.6L3.1 -6.6Z" fill="url(#rpG)" stroke="#5a3605" stroke-width=".3" stroke-linejoin="round"/></g></g>';
    return '<svg class="rkpl" aria-hidden="true" viewBox="0 0 ' + PW + ' ' + PH + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><defs>' +
      '<linearGradient id="rpT" x2=".5" y2="1"><stop offset="0" stop-color="#2b2930"/><stop offset=".6" stop-color="#121116"/><stop offset="1" stop-color="#08080a"/></linearGradient>' +
      '<linearGradient id="rpC" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".42" stop-color="#b4b4be"/><stop offset=".62" stop-color="#eeeef2"/><stop offset="1" stop-color="#6d6d76"/></linearGradient>' +
      '<linearGradient id="rpG" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".5" stop-color="#f2b31c"/><stop offset="1" stop-color="#9a5d08"/></linearGradient>' +
      '<radialGradient id="rpS"><stop offset=".3" stop-color="#17171b"/><stop offset=".8" stop-color="#34343c"/><stop offset=".9" stop-color="#101013"/><stop offset="1" stop-color="#2a2a30"/></radialGradient>' +
      '<radialGradient id="rpD" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#6b6b76"/><stop offset=".5" stop-color="#2c2c33"/><stop offset="1" stop-color="#0c0c0f"/></radialGradient>' +
      '<radialGradient id="rpV" cx=".5" cy=".5" r=".72"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".72"/></radialGradient>' +
      // tolex: small raised pebbles; grille cloth: a basket weave with a silver thread
      '<pattern id="rpP" width="2.2" height="1.8" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><path d="M.1 .5Q.6 .1 1 .5M1.2 1.4Q1.7 1 2.1 1.4" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width=".22"/><path d="M.1 .85Q.6 .5 1 .85M1.2 1.75Q1.7 1.4 2.1 1.75" fill="none" stroke="#000" stroke-opacity=".6" stroke-width=".25"/></pattern>' +
      '<pattern id="rpW" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><path d="M0 .3H1.2M0 .9H1.2M1.2 1.5H2.4M1.2 2.1H2.4" stroke="#8b8794" stroke-opacity=".3" stroke-width=".32"/><path d="M1.5 0V1.2M2.1 0V1.2M.3 1.2V2.4M.9 1.2V2.4" stroke="#000" stroke-opacity=".55" stroke-width=".36"/></pattern>' +
      '<clipPath id="rpK"><rect x="17" y="17" width="154" height="74" rx="3"/></clipPath></defs>' +
      '<rect width="188" height="108" rx="7" fill="url(#rpT)"/><rect width="188" height="108" rx="7" fill="url(#rpP)"/><rect x=".3" y=".3" width="187.4" height="107.4" rx="6.7" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width=".5"/>' +
      '<g fill="none"><rect class="rkglow" x="16" y="16" width="156" height="76" rx="4" stroke="#ff3d8b" stroke-opacity=".28" stroke-width="4.4"/><rect class="rkglow" x="16" y="16" width="156" height="76" rx="4" stroke="#ff3d8b" stroke-opacity=".4" stroke-width="2.8"/></g>' +
      '<g clip-path="url(#rpK)"><rect x="17" y="17" width="154" height="74" fill="#0f0e12"/>' + speaker(54) + speaker(134) + '<rect x="17" y="17" width="154" height="74" fill="url(#rpW)"/><rect x="17" y="17" width="154" height="74" fill="url(#rpV)"/></g>' +
      '<rect x="16.6" y="16.6" width="154.8" height="74.8" rx="3.4" fill="none" stroke="#2a2a30" stroke-width="1.7"/><rect x="16.4" y="16.4" width="155.2" height="75.2" rx="3.6" fill="none" stroke="url(#rpC)" stroke-width="1"/>' +
      corner(0, 0, 0) + corner(PW, 0, 90) + corner(PW, PH, 180) + corner(0, PH, 270) + '<g class="rkms">' + marks + '</g></svg>';
  }

  // Digital: marquee letters, red metal channels full of bulbs. Each numeral is a centre line in a 22 x 38 box.
  var SIX = 'M17.8 6.2C16 3.6 13.8 2.6 11.6 2.6C5.6 2.6 2.8 10 2.8 21C2.8 30 5.8 35.4 11 35.4C16 35.4 19.2 31.4 19.2 25.4C19.2 19.6 16 15.8 11.4 15.8C7 15.8 3.8 19 2.9 23.5',
    LINE = ['M11 2.6C3.6 2.6 2.8 11 2.8 19S3.6 35.4 11 35.4S19.2 27 19.2 19S18.4 2.6 11 2.6Z', 'M5.4 9C9 7.6 11.5 5.4 12.6 2.8V35.4', 'M3.4 11C3.4 5.4 7 2.6 11 2.6C15.6 2.6 18.8 5.6 18.8 10.4C18.8 18 7 25 3.4 35.2H19.4',
      'M3.8 8C5 4.4 8 2.6 11 2.6C15.4 2.6 18.2 5.4 18.2 10C18.2 14.8 14.8 17.6 9.6 17.6C15.6 17.6 19.2 21 19.2 26.4C19.2 32 15.6 35.4 10.8 35.4C6.8 35.4 3.8 33.2 2.8 29.2', 'M15 35.4V2.8L2.6 25.6H20',
      'M17.8 2.6H5.8L4.6 16.6C6.4 14.6 8.6 13.8 11 13.8C16 13.8 19.2 18 19.2 24.4C19.2 31.2 15.8 35.4 10.6 35.4C6.8 35.4 3.8 33.2 2.8 29.6', SIX, 'M2.8 2.6H19.2C13 12 9 23 8 35.4',
      'M11 17.6C6.6 17.6 4 14.6 4 10C4 5.4 6.8 2.6 11 2.6C15.2 2.6 18 5.4 18 10C18 14.6 15.4 17.6 11 17.6C5.8 17.6 2.8 21 2.8 26.4C2.8 32 6 35.4 11 35.4C16 35.4 19.2 32 19.2 26.4C19.2 21 16.2 17.6 11 17.6', SIX];
  var cache = {};
  function digit(n) {
    if (cache[n]) return cache[n];
    var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', LINE[n]);
    var L = e.getTotalLength(), m = Math.round(L / 3.7), pts = [], i, b = '', w = '<path d="' + LINE[n] + '" fill="none" stroke-linecap="round" stroke-linejoin="round" ';
    for (i = 0; i <= m; i++) { var p = e.getPointAtLength(i / m * L); if (!pts.some(function (q) { return Math.hypot(q.x - p.x, q.y - p.y) < 2.5; })) pts.push(p); }
    pts.forEach(function (q, k) { b += '<g class="rdb" style="animation-delay:' + (k * 0.022).toFixed(2) + 's"><use href="#rdB" x="' + f1(q.x) + '" y="' + f1(q.y) + '"/></g>'; });
    var g = w + 'stroke="#000" stroke-opacity=".55" stroke-width="8.2" transform="translate(.5 .9)"/>' + w + 'stroke="url(#rdE)" stroke-width="7.6"/>' + w + 'stroke="#4d0a10" stroke-width="6.5"/>' + w + 'stroke="#b01d22" stroke-width="5.4"/>' + b;
    return (cache[n] = n === 9 ? '<g transform="rotate(180 11 19)">' + g + '</g>' : g);
  }
  // The guitar neck under the time: a pick slides from the nut to the last fret through each minute.
  var NX = 13, NW = 121, FRETS = 15;
  function fret(n) { return NX + NW * (1 - Math.pow(2, -n / 12)) / (1 - Math.pow(2, -FRETS / 12)); }
  function digitalFace() {
    var s = '', i, x, y;
    for (i = 1; i <= FRETS; i++) s += '<path d="M' + f1(fret(i)) + ' 45V53.4" stroke="#000" stroke-opacity=".5" stroke-width="1"/><path d="M' + f1(fret(i)) + ' 45V53.4" stroke="#dcd8cc" stroke-width=".6"/>';
    [3, 5, 7, 9, 12, 15].forEach(function (n) { x = (fret(n) + fret(n - 1)) / 2; (n === 12 ? [47, 51.4] : [49.2]).forEach(function (cy) { s += '<circle cx="' + f1(x) + '" cy="' + cy + '" r="1" fill="url(#rdP)"/>'; }); });
    for (i = 0; i < 6; i++) { y = 45.9 + i * 1.32; s += '<path class="rds" style="animation-delay:-' + (i * 0.013).toFixed(3) + 's" d="M' + (3.4 + (i % 3) * 2.6) + ' ' + f1(i < 3 ? 44.3 + i * 0.9 : 54.1 - (5 - i) * 0.9) + 'L' + NX + ' ' + f1(y) + 'H' + (NX + NW) + '" fill="none" stroke="#f4efe0" stroke-width="' + (0.44 - i * 0.05).toFixed(2) + '"/>'; }
    var pegs = '', k; for (k = 0; k < 3; k++) pegs += '<rect x="' + f1(2.3 + k * 3.4) + '" y="40.6" width="1.9" height="2.4" rx=".7" fill="url(#rdE)"/><rect x="' + f1(2.3 + k * 3.4) + '" y="55.4" width="1.9" height="2.4" rx=".7" fill="url(#rdE)"/>';
    function dot(y) { return '<g transform="translate(57.5 ' + y + ')"><circle r="3.4" cx=".3" cy=".6" fill="#000" fill-opacity=".5"/><circle r="3.3" fill="url(#rdE)"/><circle r="2.7" fill="#8f161c"/><g class="rdc"><use href="#rdB" transform="scale(1.35)"/></g></g>'; }
    return '<div class="rd"><svg aria-hidden="true" viewBox="-1 -3 138 62"><defs>' +
      '<radialGradient id="rdH"><stop offset="0" stop-color="#ffd98a" stop-opacity=".85"/><stop offset=".4" stop-color="#ffb347" stop-opacity=".32"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="rdL" cx=".42" cy=".38" r=".65"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff0bd"/><stop offset="1" stop-color="#f7b23c"/></radialGradient>' +
      '<radialGradient id="rdP" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#d9e6e4"/><stop offset="1" stop-color="#9fb0b4"/></radialGradient>' +
      '<linearGradient id="rdE" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="10" y2="38"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#b9b9c2"/><stop offset=".65" stop-color="#ededf2"/><stop offset="1" stop-color="#74747e"/></linearGradient>' +
      '<linearGradient id="rdN" x2="0" y2="1"><stop offset="0" stop-color="#6b4024"/><stop offset=".5" stop-color="#4a2a16"/><stop offset="1" stop-color="#2b170b"/></linearGradient>' +
      '<g id="rdB"><circle r="2.9" fill="url(#rdH)"/><circle r="1.22" fill="url(#rdL)" stroke="#7a3d0a" stroke-width=".14"/></g></defs>' +
      '<g class="rdw">' + [0, 27, 64.5, 91.5].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + (x + 1) + ' 0)"></g>'; }).join('') + dot(11.6) + dot(26.6) + '<text class="rdap" data-ap="1" x="118.6" y="38.6"></text></g>' +
      '<g class="rdn">' + pegs + '<path d="M' + NX + ' 44.6L10.8 42.6Q6 41.8 .6 42.6Q-.6 49.2 .6 55.8Q6 56.6 10.8 55.8L' + NX + ' 53.8Z" fill="#c8944f" stroke="#5a3512" stroke-width=".35"/>' +
      '<rect x="' + NX + '" y="44.6" width="' + (NW + 1.4) + '" height="9.2" rx=".5" fill="url(#rdN)" stroke="#e9d9b0" stroke-width=".45"/><rect x="' + (NX - .7) + '" y="44.6" width="1.3" height="9.2" rx=".3" fill="#f3ead2"/>' + s +
      '<g class="rdk"><ellipse cx=".5" cy="1" rx="3.2" ry="3.6" fill="#000" fill-opacity=".4"/>' + pick('#ff3d8b', 0, 1.6) + '</g></g></svg><div class="rdt" data-date="1"></div></div>';
  }
  function tickDigital(d) {
    var k = document.querySelector('#timeface .rdk'); if (!k) return;
    var s = d.getSeconds(); k.classList.toggle('back', !s);
    k.style.transform = 'translate(' + f1(NX + 2 + (NW - 4) * s / 59) + 'px,49.2px)';
  }

  // Flip: the core's flip cards as gig posters: black wood type on a pink-to-yellow split-fountain print with a paper edge.
  var INK = uri('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .82  0 0 0 -7 3.1"/></filter><rect width="160" height="160" filter="url(#g)" opacity=".34"/></svg>');
  function knob(fill) { return uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3.2 -3.4 6.4 6.8">' + pick(fill, 0, 1.1) + '</svg>'); }
  var art = function (n) { return 'calc(var(--art) * ' + n + ')'; };
  // .rkpl = the plate, so these rules only touch the two time faces.
  var F = 'html.face-rock-flip ', D = 'html.face-rock-digital ';
  var PLATE_CSS =
    '@font-face { font-family: "NP Rock Slab"; src: url(' + FONT + ') format("woff2"); font-display: block; }\n' +
    '.rkpl .rkm, .rkpl .rkcone { transform-origin: 0 0; } .rkpl .rkms { filter: drop-shadow(0 .6px .5px rgba(0,0,0,.7)); } html.lite .rkpl .rkms { filter: none; }\n' +
    'html.clock-ev .rkpl .rkm.evp { animation: rkmlit .8s ease-out 1; }\n' +
    '@keyframes rkmlit { 0%, 100% { transform: none; filter: brightness(1); } 22% { transform: scale(1.55); filter: brightness(1.7) drop-shadow(0 0 2px rgba(255,230,160,1)); } }\n' +
    // Power chords: the speakers thump, the pink light flares and the time jolts.
    '#dial.rkhit .rkcone { animation: rkthump .5s ease-out 1; } @keyframes rkthump { 0%, 100% { transform: none; } 12% { transform: scale(1.09); } 34% { transform: scale(.96); } 58% { transform: scale(1.03); } }\n' +
    '#dial.rkhit .rkglow { animation: rkflare .9s ease-out 1; } @keyframes rkflare { 12% { stroke-opacity: 1; } }\n' +
    F + '#timeface.rkhit, ' + D + '#timeface.rkhit { animation: rkshake .45s ease-out 1; }\n' +
    '@keyframes rkshake { 0%, 100% { transform: translate(0,0); } 15% { transform: translate(-.6%,.4%) rotate(-.6deg); } 35% { transform: translate(.5%,-.3%) rotate(.5deg); } 55% { transform: translate(-.3%,.2%); } 75% { transform: translate(.2%,0); } }\n' +
    F + '#aweather, ' + D + '#aweather { color: #fbe9c0; bottom: 20.5%; font-size: ' + art(.031) + '; font-weight: 600; max-width: 70%; text-shadow: 0 0 ' + art(.008) + ' #000, 0 0 ' + art(.004) + ' #000; }\n';
  var FLIP_CSS =
    F + '.fl { transform: scale(.8); } html.face-rock-flip.has-wx #timeface { bottom: 9%; }\n' +
    F + '.fc { font-family: ' + SLAB + '; font-weight: 400; font-size: ' + art(.196) + '; color: #17110f; filter: drop-shadow(0 ' + art(.008) + ' ' + art(.01) + ' rgba(0,0,0,.7)); }\n' +
    F + '.fc .h { box-sizing: border-box; border: ' + art(.0065) + ' solid #f6ecd2; } ' + F + '.fc .h span { left: ' + art(-.0065) + '; right: ' + art(-.0065) + '; }\n' +
    F + '.fc .u, ' + F + '.fc .fu { border-bottom: 0; background: ' + INK + ' 0 0 / ' + art(.2) + ', linear-gradient(#ff3d8b, #ff6f4f); } ' + F + '.fc .u span, ' + F + '.fc .fu span { top: ' + art(-.0065) + '; }\n' +
    F + '.fc .l, ' + F + '.fc .fb { border-top: 0; background: ' + INK + ' 40% 60% / ' + art(.2) + ', linear-gradient(#ff8040, #ffd23f); } ' + F + '.fc .l span, ' + F + '.fc .fb span { bottom: ' + art(-.0065) + '; }\n' +
    F + '.fc .u, ' + F + '.fc .fu, ' + F + '.fc .l, ' + F + '.fc .fb { background-origin: border-box; }\n' +
    F + '.fc::after { background: #1b0c10; height: ' + art(.0042) + '; }\n' +
    F + '.fc.fapc { font-size: ' + art(.042) + '; letter-spacing: .02em; color: #17110f; } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: linear-gradient(#5fdcff, #3fd6ff); } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: linear-gradient(#34c3ec, #2ba9d6); } ' + F + '.fc.fapc::after { height: ' + art(.002) + '; background: rgba(0,0,0,.45); }\n' +
    F + '.fcol { padding: 0; gap: ' + art(.03) + '; } ' + F + '.fcol i { width: ' + art(.042) + '; height: ' + art(.045) + '; border-radius: 0; box-shadow: none; background: ' + knob('#f1e6cf') + ' center / contain no-repeat; } ' + F + '.fcol i + i { background-image: ' + knob('#ffd23f') + '; }\n' +
    'html.lite.face-rock-flip .fc { filter: none; }\n';
  var DIGITAL_CSS =
    'html.face-rock-digital.has-wx #timeface { bottom: 7.4%; } .rd { width: 57%; text-align: center; } .rd svg { display: block; width: 100%; overflow: visible; }\n' +
    '.rdb { animation: rdon .25s ease-out backwards; } @keyframes rdon { from { opacity: 0; } }\n' +
    '.rdap { font: 400 7.4px ' + SLAB + '; fill: #ffd23f; } .rdt { font-family: ' + SLAB + '; font-size: ' + art(.0315) + '; letter-spacing: .02em; color: #fbe9c0; margin-top: ' + art(.004) + '; text-shadow: 0 0 ' + art(.008) + ' #000, 0 ' + art(.002) + ' ' + art(.004) + ' #000; }\n' +
    '.rdk { transition: transform 1s linear; } .rdk.back { transition: transform .3s ease-out; } .rdc { animation: rdblink 2s ease-in-out infinite; } @keyframes rdblink { 50% { opacity: .45; } }\n' +
    '#timeface.h1 .rdw { transform: translate(-9px, 0); }\n' +   // a one-figure hour: keep the time centred
    // Chimes: the bulbs chase round the numerals and the strings ring.
    'html.clock-ev .rdb { animation: rdchase .48s steps(1) infinite; animation-delay: 0s !important; } html.clock-ev .rdb:nth-of-type(3n+1) { animation-delay: -.16s !important; } html.clock-ev .rdb:nth-of-type(3n+2) { animation-delay: -.32s !important; }\n' +
    '@keyframes rdchase { 0% { opacity: .38; } 34% { opacity: 1; } }\n' +
    'html.clock-ev .rds { animation: rdring .08s linear infinite alternate; } @keyframes rdring { from { transform: translateY(-.28px); } to { transform: translateY(.28px); } }\n' +
    'html.light .rdc { animation: none; } html.lite .rdb, html.lite .rdc, html.lite .rds { animation: none !important; } html.lite .rdk { transition: none; }\n';

  NPFace.register('rock', {
    analog: function () { var s = '';
    // Rock & Roll: a black vinyl record for the dial (grooves, a red label), guitar picks for the hours with a
    // lightning bolt at 12, a drumstick hour hand and an electric guitar for the minute hand.
    var R='', ii, pp;
    R+='<defs><radialGradient id="gRkLab" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#e8453c"/><stop offset=".7" stop-color="#b01d22"/><stop offset="1" stop-color="#6d0f14"/></radialGradient>'+
       '<linearGradient id="gRkSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
       '<radialGradient id="gRkBody" cx=".45" cy=".45" r=".7"><stop offset="0" stop-color="#ffcf5a"/><stop offset=".55" stop-color="#d8561e"/><stop offset="1" stop-color="#3a0d08"/></radialGradient>'+
       '<linearGradient id="gRkWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9c48a"/><stop offset=".5" stop-color="#c99a5b"/><stop offset="1" stop-color="#8a6233"/></linearGradient>'+
       '<linearGradient id="gRkGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".5" stop-color="#f2b31c"/><stop offset="1" stop-color="#9a5d08"/></linearGradient></defs>';
    // The record (disc, grooves, sheen, label) is drawn in the dial layer (rockRecord), under the weather and the
    // digital time; the picks and hands stay on top.
    R+='<circle cx="50" cy="50" r="46.6" fill="none" stroke="#000" stroke-width="0.6"/>';
    var PICK='M0 2.7 C-0.9 1.7 -2.5 -0.5 -2.3 -1.6 C-2.1 -2.7 2.1 -2.7 2.3 -1.6 C2.5 -0.5 0.9 1.7 0 2.7 Z', PC=['#d42b36','#f1e6cf','#2c6fd1','#e7a826'];
    for(ii=0;ii<12;ii++){ pp=pol(41.2,ii*30);
      if(ii===0){ R+='<g class="pk" data-h="0"><path id="rkbolt" d="M51.2 3.6 L46.6 10.4 L49.6 10.4 L48.2 15.2 L53.6 8.2 L50.4 8.2 L52.4 3.6 Z" fill="url(#gRkGold)" stroke="#5a3605" stroke-width="0.3" stroke-linejoin="round"/></g>'; continue; }
      var big=(ii%3===0), col=big?'url(#gRkGold)':PC[ii%4];
      R+='<g class="pk" data-h="'+ii+'"><path d="'+PICK+'" fill="'+col+'" stroke="rgba(0,0,0,0.55)" stroke-width="0.25" transform="translate('+f1(pp[0])+' '+f1(pp[1])+') rotate('+(ii*30)+') scale('+(big?1.25:0.95)+')"/></g>'; }
    R+=minuteTicks(44.6,45.8,'#e9e2d2',0.35,0.25);
    var frets=''; for(ii=0;ii<14;ii++){ var fy=14+ii*2.4-ii*ii*0.04; frets+='<line x1="49.15" y1="'+f1(fy)+'" x2="50.85" y2="'+f1(fy)+'" stroke="#d9d4c8" stroke-width="0.16"/>'; }
    R+='<g class="hlow">'+
       '<g id="hhour" class="hand"><rect x="49" y="26.5" width="2" height="29" rx="1" fill="url(#gRkWood)" stroke="rgba(0,0,0,0.5)" stroke-width="0.3"/><ellipse cx="50" cy="26.2" rx="1.35" ry="1.9" fill="#f0d3a0" stroke="rgba(0,0,0,0.5)" stroke-width="0.3"/></g>'+
       '<g id="hmin" class="hand">'+
         '<path d="M49 12.4 L48.4 6.2 Q48.6 4.6 50.2 4.4 Q52 4.4 51.9 6 L51 12.4 Z" fill="#1c1c1f" stroke="rgba(255,255,255,0.25)" stroke-width="0.2"/>'+
         '<circle cx="48.2" cy="6.6" r="0.45" fill="#d9d4c8"/><circle cx="48.4" cy="8.6" r="0.45" fill="#d9d4c8"/><circle cx="48.6" cy="10.6" r="0.45" fill="#d9d4c8"/>'+
         '<circle cx="51.9" cy="6.6" r="0.45" fill="#d9d4c8"/><circle cx="51.7" cy="8.6" r="0.45" fill="#d9d4c8"/><circle cx="51.5" cy="10.6" r="0.45" fill="#d9d4c8"/>'+
         '<rect x="49.15" y="12.2" width="1.7" height="38" fill="#4a2c16" stroke="rgba(0,0,0,0.6)" stroke-width="0.2"/>'+frets+
         '<path d="M50 48.6 C46.4 48.4 44.6 50.6 45.1 53.2 C45.5 55.2 43.9 56.3 43.9 58.6 C43.9 61.8 46.9 63.4 50 63.4 C53.1 63.4 56.1 61.8 56.1 58.6 C56.1 56.3 54.5 55.2 54.9 53.2 C55.4 50.6 53.6 48.4 50 48.6 Z" fill="url(#gRkBody)" stroke="rgba(0,0,0,0.6)" stroke-width="0.3"/>'+
         '<path d="M47.2 54.5 C46.6 57.5 47.6 61.4 50.8 61.6 C53.2 61.6 54.2 59.6 53.6 57.6 Z" fill="#f4efe4" fill-opacity="0.85"/>'+
         '<rect x="48.4" y="55.2" width="3.2" height="0.9" rx="0.2" fill="#2a2a2e"/><rect x="48.4" y="58.4" width="3.2" height="0.7" rx="0.2" fill="#c9c9cf"/>'+
         '<line x1="49.55" y1="6.8" x2="49.55" y2="58.6" stroke="#eee" stroke-width="0.07"/><line x1="50" y1="6.4" x2="50" y2="58.6" stroke="#eee" stroke-width="0.07"/><line x1="50.45" y1="6.8" x2="50.45" y2="58.6" stroke="#eee" stroke-width="0.07"/>'+
       '</g></g>'+
       '<g class="hhigh"><g id="hsec" class="hand"><line x1="50" y1="66" x2="50" y2="6" stroke="#ff3b3b" stroke-width="0.55" stroke-linecap="round"/>'+
       '<path d="'+PICK+'" fill="#ff3b3b" transform="translate(50 64.5) rotate(180) scale(0.9)"/></g>'+
       '<circle cx="50" cy="50" r="2.4" fill="#16161a" stroke="#c9c9cf" stroke-width="0.4"/><circle cx="50" cy="50" r="0.8" fill="#c9c9cf"/></g>';
    s+=R;
      return s;
    },
    dial: dial,
    tick: function (d) {
      // Each arc holds what fits: a long forecast ("Freezing drizzle") first drops the high/low, then the lettering
      // shrinks a little. Checked every tick, because the font and the weather can arrive after the text is set.
      function fit(el, max) {
        try { var n = el.getComputedTextLength(); if (n <= max) return;
          // Only a little too long (and fully measured, so shorter than its arc): shrink it rather than drop anything.
          if (el._alt && !el._short && !el.style.fontSize && n < max * 1.06 && n > max * 0.5) { el.style.fontSize = (2.05 * max / n * 0.97).toFixed(2) + 'px'; return; }
          if (el._alt && !el._short) { el._short = 1; el.style.fontSize = ''; el.firstChild.innerHTML = el._alt; if (el.getComputedTextLength() <= max) return; }
          var f = parseFloat(el.style.fontSize) || 2.05;
          // Glyphs past the end of the arc aren't measured, so this may take a few ticks to settle.
          el.style.fontSize = Math.max(1.3, f * max / el.getComputedTextLength() * 0.97).toFixed(2) + 'px'; } catch (e) {} }
      function set(el, html, alt) { if (el._t === html) return; el._t = html; el._alt = alt; el._short = 0; el.style.fontSize = ''; el.firstChild.innerHTML = html; }
      var wx = document.getElementById('rkwx'), tm = document.getElementById('rktm'); if (!wx || !tm) return;
      var h = d.getHours(), m = d.getMinutes(), ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12, ds = '';
      try { ds = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).replace(/,/g, ''); } catch (e) {}
      set(tm, '<tspan class="rkb">' + h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + ap + '</tspan>' + (ds ? '  \u00b7  ' + ds : ''), '');
      fit(tm, 40);
      // The weather comes from the core's (hidden) weather line, so it follows the same data and settings.
      var aw = document.getElementById('aweather'), on = aw && aw.classList.contains('show'), w = '', ws = '';
      if (on) { var a = aw.querySelector('.wt'), b = aw.querySelector('.wsub');
        var esc = function (x) { return String(x || '').replace(/[&<>]/g, function (c) { return c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;'; }); };
        var parts = b ? [].filter.call(b.childNodes, function (c) { return !(c.classList && c.classList.contains('wsep')) && c.textContent.trim(); }) : [];
        var head = '<tspan class="rkb">' + esc(a ? a.textContent.trim() : '') + '</tspan>';
        w = head + parts.map(function (c) { return '  \u00b7  ' + esc(c.textContent.trim().replace(/^H:\s*(\S+)\s+L:\s*(\S+)$/, '$1 / $2')); }).join('');
        ws = head + parts.filter(function (c) { return !(c.classList && c.classList.contains('whl2')); }).map(function (c) { return '  \u00b7  ' + esc(c.textContent.trim()); }).join(''); }
      set(wx, w, ws !== w ? ws : ''); fit(wx, 35);
    },
    css: CSS,
    chimes: chimes
  });
  NPFace.register('rock-flip', { dial: plate, css: PLATE_CSS + FLIP_CSS, chimes: chimes });
  NPFace.register('rock-digital', { dial: plate, face: digitalFace, digit: digit, tick: tickDigital, css: PLATE_CSS + DIGITAL_CSS, chimes: chimes });
})();
