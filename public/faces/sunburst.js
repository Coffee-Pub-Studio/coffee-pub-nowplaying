// Clock face: Sunburst: mid-century rays with brass balls; a vibraphone arpeggio that runs round the rays.
// Sunburst Flip and Sunburst Digital are its relatives: the same brass rays and balls, round a wide window with a bent brass rim,
// with the same chime. Flip has petrol enamel cards; Digital has brass house numbers, and a small sun that goes round the rim
// once a minute. Their rays and numbers are pictures (themes/art/sunburst-*.webp, made by tools/sunburst-art.py).
// Built-in faces; see public/faces/engine.js for the contract.
(function () {
  var K = NPFace.kit, pol = K.pol, f1 = K.f1, minuteTicks = K.minuteTicks, hourBars = K.hourBars, secHand = K.secHand, capHub = K.capHub, handsSteel = K.handsSteel;
  var CSS = "html.face-sunburst #dial { inset: 28%; }\n/* Sunburst: each ray bursts outward from the centre with its note. */\n#analog .ray { transform-box: view-box; transform-origin: 50px 50px; }\n#analog .ray.evp { animation: rayburst 0.9s cubic-bezier(.2,.7,.3,1) 1; }\n@keyframes rayburst { 0% { transform: scale(1); filter: brightness(1); } 25% { transform: scale(1.09); filter: brightness(1.6) drop-shadow(0 0 1px rgba(255,215,130,0.9)); } 100% { transform: scale(1); filter: brightness(1); } }\nhtml.face-sunburst.face-analog #aweather { top: 34%; max-width: 22%; font-size: 1.3vmin; }\nhtml.face-sunburst.face-analog #digital { top: 55.5%; font-size: 1.8vmin; }\n";
  function chimes(C) {
    var Seq = C.Seq, n = C.n, FACES = {};
    // Sunburst: mid-century vibraphone, a jazzy arpeggio that runs round the rays.
    FACES.sunburst={
      hour:function(){ var s=new Seq(), up=['C4','E4','G4','B4','D5','E5','G5','B5','D6','B5','G5','E5'];
        up.forEach(function(nt,i){ s.note(i*0.17,'vib',nt,2.2,0.2,i); });
        up.forEach(function(nt,i){ s.note(2.3+i*0.17,'vib',nt,2.2,0.17,(i+6)%12); });
        ['C4','E4','G4','B4','D5'].forEach(function(nt,i){ s.note(4.6+i*0.05,'vib',nt,3.6,0.16); });
        s.cue(4.6,'all'); s.cue(5.4,'all');
        return s.done();
      },
      half:function(){ var s=new Seq();
        ['C4','E4','G4','B4','D5','E5','G5'].forEach(function(nt,i){ s.note(i*0.17,'vib',nt,2.2,0.2,i); });
        ['F4','A4','C5','E5'].forEach(function(nt,i){ s.note(1.4+i*0.04,'vib',nt,3,0.15); }); s.cue(1.4,'all');
        return s.done();
      },
      quarter:function(){ var s=new Seq(); s.note(0,'vib','G5',2.4,0.22,'pos'); s.note(0.45,'vib','E5',2.6,0.2,'pos'); return s.done(); }
    };

    var F = FACES.sunburst;
    F.strike = {gap:0.9, fn:function(s,t){ ['C3','G3','E4'].forEach(function(nt,k){ s.note(t+k*0.02,'vib',nt,2.4,k?0.1:0.2,k?null:'hour'); }); }};
    return F;
  }
  NPFace.register('sunburst', {
    analog: function () { var s = '';
    var i,a,b,c;
    for(i=0;i<12;i++){ a=pol(25,i*30); b=pol(41.5,i*30); c=pol(44.6,i*30);
      s+='<g class="ray" data-h="'+i+'"><line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'" stroke="rgba(0,0,0,0.5)" stroke-width="2"/>'+
         '<line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'" stroke="#e0b768" stroke-width="0.9"/>'+
         '<circle cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" r="'+((i%3===0)?3.5:2.6)+'" fill="url(#'+((i===0)?'gBallA':'gCap')+')" stroke="rgba(0,0,0,0.5)" stroke-width="0.3"/></g>';
      a=pol(29,i*30+15); b=pol(37.5,i*30+15); c=pol(39.8,i*30+15);
      s+='<line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'" stroke="rgba(0,0,0,0.5)" stroke-width="1.5"/>'+
         '<line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'" stroke="#e0b768" stroke-width="0.6"/>'+
         '<rect x="'+f1(c[0]-1)+'" y="'+f1(c[1]-1)+'" width="2" height="2" fill="#e0b768" stroke="rgba(0,0,0,0.5)" stroke-width="0.25" transform="rotate('+(i*30+60)+' '+f1(c[0])+' '+f1(c[1])+')"/>';
    }
    s+='<circle cx="50" cy="50" r="24.2" fill="none" stroke="url(#gBrass)" stroke-width="1.3"/>'+handsSteel();
      return s;
    },
    css: CSS,
    chimes: chimes
  });

  // ---- Flip and Digital: the plate, 188 x 112.8 ----
  var V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || ''), ART = '/themes/art/sunburst-', FONT = '"NP Sunburst", "Century Gothic", sans-serif',
    // Josefin Sans SemiBold (SIL Open Font License 1.1, The Josefin Sans Project Authors), basic Latin.
    FILE = 'data:font/woff2;base64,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';
  function f(n) { return Math.round(n * 100) / 100; }
  function N(n) { return 'calc(var(--art) * ' + n + ')'; }
  function svg(cls, s) { return '<svg class="' + cls + '" viewBox="0 0 188 112.8" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">' + s + '</svg>'; }
  // Part of a picture w x h units in size: the piece at x,y, drawn in its own place.
  function piece(name, x, y, w, h, W, H) { return '<svg x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" viewBox="' + [x, y, w, h].map(f).join(' ') + '"><image href="' + ART + name + V + '" width="' + W + '" height="' + H + '" preserveAspectRatio="none"/></svg>'; }
  // The twelve hour rays, from the window out to the middle of the ball (tools/sunburst-art.py places them).
  var RAY = [[94.0, 23.3, 94.0, 8.6], [122.6, 23.3, 135.3, 8.6], [154.8, 26.0, 174.4, 16.2], [160.1, 56.4, 179.4, 56.4], [154.8, 86.8, 174.4, 96.6], [122.6, 89.5, 135.3, 104.2], [94.0, 89.5, 94.0, 104.2], [65.4, 89.5, 52.7, 104.2], [33.2, 86.8, 13.6, 96.6], [27.9, 56.4, 8.6, 56.4], [33.2, 26.0, 13.6, 16.2], [65.4, 23.3, 52.7, 8.6]];
  // The rim, clockwise from the top middle: the little sun's way round.
  var RIM = 'M94 24.2H146.6A12.6 12.6 0 0 1 159.2 36.8V76A12.6 12.6 0 0 1 146.6 88.6H41.4A12.6 12.6 0 0 1 28.8 76V36.8A12.6 12.6 0 0 1 41.4 24.2Z';
  function plate(sun) {
    return svg('sbpl', '<defs><radialGradient id="sbW" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#231c17"/><stop offset="1" stop-color="#0d0a09"/></radialGradient>' +
      '<radialGradient id="sbD" cx=".5" cy="1" r=".95"><stop offset="0" stop-color="#ffb655" stop-opacity=".62"/><stop offset=".45" stop-color="#e2743a" stop-opacity=".26"/><stop offset="1" stop-color="#e2743a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="sbS"><stop offset="0" stop-color="#fffbe8"/><stop offset=".22" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset=".5" stop-color="#ffc861" stop-opacity=".35"/><stop offset="1" stop-color="#ffb545" stop-opacity="0"/></radialGradient></defs>' +
      '<path d="' + RIM + '" fill="url(#sbW)" fill-opacity=".94"/><path class="sbdawn" d="' + RIM + '" fill="url(#sbD)"/>' +
      '<image href="' + ART + 'plate' + V + '" width="188" height="112.8" preserveAspectRatio="none"/>' +
      RAY.map(function (r, i) { var x = Math.min(r[0], r[2]) - 5.4, y = Math.min(r[1], r[3]) - 5.4; return '<g class="sbray" data-h="' + i + '">' + piece('hours', x, y, Math.abs(r[0] - r[2]) + 10.8, Math.abs(r[1] - r[3]) + 11.6, 188, 112.8) + '</g>'; }).join('') +
      (sun ? '<path id="sbtrail" d="' + RIM + '" fill="none" stroke="#fff0bd" stroke-width=".75" stroke-linecap="round" stroke-dasharray="0 999"/><circle id="sbsun" r="4.6" fill="url(#sbS)"/>' : ''));
  }

  // Digital: brass house numbers, cut from one picture of all ten (24 x 38 units each).
  function digit(n) { return '<g class="sbn"><svg width="24" height="38" viewBox="' + n * 24 + ' 0 24 38"><image href="' + ART + 'figures' + V + '" width="240" height="38" preserveAspectRatio="none"/></svg></g>'; }
  function face() {
    return svg('sbdg', '<g class="sbrow">' + [35.4, 57.6, 86.2, 108.4].map(function (x, i) { return '<g data-d="' + i + '" transform="translate(' + x + ' 29.6)scale(.94)"></g>'; }).join('') +
      [42, 54].map(function (y) { return '<circle cx="83.6" cy="' + (y + .5) + '" r="1.9" fill="#000" fill-opacity=".5"/><circle cx="83.2" cy="' + y + '" r="1.9" fill="url(#sbB)"/>'; }).join('') +
      '<text class="sbap" data-ap="1" x="134.5" y="63.6"></text></g><text class="sbdt" data-date="1" x="94" y="75.6" text-anchor="middle"></text><defs><radialGradient id="sbB" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff3cf"/><stop offset=".5" stop-color="#dcae5a"/><stop offset="1" stop-color="#6e4d22"/></radialGradient></defs>');
  }
  function tick(d) {   // the sun moves on once a second and leaves the rim lit behind it, until the minute is full
    var t = document.getElementById('sbtrail'), o = document.getElementById('sbsun'); if (!t || !t.getTotalLength) return;
    var L = t.getTotalLength(), at = L * d.getSeconds() / 60, p = t.getPointAtLength(at);
    t.setAttribute('stroke-dasharray', f(at) + ' 999'); o.setAttribute('cx', f(p.x)); o.setAttribute('cy', f(p.y));
  }

  var F = 'html.face-sunburst-flip ', G = 'html.face-sunburst-digital ', R = N(.014);
  function both(s) { return F + s + ', ' + G + s; }
  var PLATE = '@font-face { font-family: "NP Sunburst"; font-weight: 600; src: url(' + FILE + ') format("woff2"); font-display: block; }\n' +
    'html:root.face-sunburst-flip.face-plate.shape-rect #dial, html:root.face-sunburst-digital.face-plate.shape-rect #dial { inset: 0; overflow: visible; }\n' +
    '.sbray { transform-box: view-box; transform-origin: 94px 56.4px; } .sbray.evp { animation: sbburst .95s cubic-bezier(.2,.7,.3,1) 1; }\n@keyframes sbburst { 0%, 100% { transform: scale(1); filter: brightness(1); } 25% { transform: scale(1.045); filter: brightness(1.75); } }\n' +
    '.sbdawn { opacity: 0; } html.clock-ev .sbdawn { animation: sbdawn var(--ev-dur) ease-in-out 1; } html.clock-ev.ev-quarter .sbdawn { animation-name: sbdawnq; }\n@keyframes sbdawn { 0%, 100% { opacity: 0; } 45%, 80% { opacity: 1; } } @keyframes sbdawnq { 0%, 100% { opacity: 0; } 35% { opacity: .5; } }\n' +
    'html.light .sbdawn, html.light .sbray.evp { animation: none; } html.lite .sbray.evp { animation-name: sbburstl; } @keyframes sbburstl { 0%, 100% { transform: scale(1); } 25% { transform: scale(1.045); } }\n' +
    both('#aweather') + ' { color: #f6ead0; font-family: ' + FONT + '; font-weight: 600; text-shadow: none; font-size: ' + N(.027) + '; bottom: 24%; max-width: 58%; }\n';
  var FLIP = PLATE + 'html:root.face-sunburst-flip.face-time #timeface { bottom: 0; } html:root.face-sunburst-flip.face-time.has-wx #timeface { bottom: 7%; }\n' + F + '.fl { transform: scale(.68); } html.face-sunburst-flip:not(.has-wx) .fl { transform: scale(.7); }\n' +
    F + '.fc { font-family: ' + FONT + '; font-weight: 600; font-size: ' + N(.235) + '; color: #fbf1d9; filter: drop-shadow(0 ' + N(.006) + ' ' + N(.008) + ' rgba(0,0,0,.6)); }\n' + F + '.fc .h span { translate: 0 ' + N(.016) + '; }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(#1f6e6d, #17595a); border-radius: ' + R + ' ' + R + ' 0 0; box-shadow: inset 0 ' + N(.003) + ' 0 rgba(214,250,240,.4); }\n' +
    F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(#124849, #0e3a3c); border-radius: 0 0 ' + R + ' ' + R + '; }\n' + F + '.fc::after { background: linear-gradient(90deg, #8a6227, #f0cf85 45%, #a87a34); height: ' + N(.004) + '; }\n' +
    F + '.fc.fapc { font-size: ' + N(.056) + '; color: #fff6e6; letter-spacing: .02em; } ' + F + '.fc.fapc .h span { translate: 0 ' + N(.005) + '; } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: #f07a59; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: #dd6444; } ' + F + '.fc.fapc::after { height: ' + N(.0025) + '; background: #a8452c; opacity: .55; }\n' +
    F + '.fcol i { width: ' + N(.026) + '; height: ' + N(.026) + '; background: radial-gradient(circle at 35% 30%, #fff3cf, #dcae5a 50%, #6e4d22); }\nhtml.lite.face-sunburst-flip .fc { filter: none; }\n';
  var DIGI = PLATE + 'html:root.face-sunburst-digital.face-time #timeface { inset: 0; } .sbn { animation: sbset .7s cubic-bezier(.2,.8,.3,1); transform-origin: 12px 19px; } @keyframes sbset { from { opacity: 0; transform: scale(1.14); } }\nhtml.lite .sbn { animation: none; }\n' +
    '.sbap, .sbdt { font-family: ' + FONT + '; font-weight: 600; } .sbap { font-size: 10px; fill: #ff8d6e; } .sbdt { font-size: 6.2px; fill: #f6ead0; letter-spacing: .25px; } #timeface.h1 .sbrow { transform: translate(-10.6px, 0); }\n' +
    'html.face-sunburst-digital:not(.has-wx) .sbdg { translate: 0 3.2%; }\n';
  NPFace.register('sunburst-flip', { dial: function () { return plate(false); }, css: FLIP, chimes: chimes });
  NPFace.register('sunburst-digital', { dial: function () { return plate(true); }, face: face, digit: digit, tick: tick, css: DIGI, chimes: chimes });
})();
