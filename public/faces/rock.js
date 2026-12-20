// Clock face: Rock & Roll: a vinyl record dial, guitar-pick hours, a drumstick and a guitar for hands; a power-chord riff.
// Built-in face; see public/faces/engine.js for the contract.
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
})();
