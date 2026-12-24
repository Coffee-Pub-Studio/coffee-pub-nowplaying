// Album art frame: Christmas Village: the cover set in an evergreen garland with berries, gold baubles, warm lights and a red bow.
// Pack item "christmas-village/garland". License: CC0-1.0.
(function () {
  var CSS = "/* Holiday: the cover set in an evergreen garland with berries, gold baubles, warm lights and a red bow on top.\n   The garland is one SVG (garland()) in #affront, drawn a little past the edges so it looks full. */\n/* The plate behind the garland is the shared frosted glass, so the background shows through. */\nhtml.np-std.af-christmas-village--garland #art-wrap { padding: calc(var(--art) * 0.1); overflow: visible; border-radius: 2vmin;\n  background-color: var(--glass-bg); background-image: var(--glass-sheen); -webkit-backdrop-filter: var(--glass-blur); backdrop-filter: var(--glass-blur);\n  box-shadow: var(--glass-shadow), 0 0 12vmin rgba(255,190,110,0.14); }\n.lite.np-std.af-christmas-village--garland #art-wrap { -webkit-backdrop-filter: none; backdrop-filter: none; background-color: var(--glass-bg-lite); }\nhtml.np-std.af-christmas-village--garland #art, html.np-std.af-christmas-village--garland #artph { border-radius: 0.5vmin; box-shadow: 0 0 0 0.35vmin #c9a24a, 0 0.8vmin 2vmin rgba(0,0,0,0.55); }\nhtml.np-std.af-christmas-village--garland #artph { inset: calc(var(--art) * 0.1); overflow: hidden; }\nhtml.np-std.af-christmas-village--garland #art-wrap::after { display: none; }\nhtml.np-std.af-christmas-village--garland #affront { display: block; inset: calc(var(--art) * -0.035); z-index: 2; }\nhtml.af-christmas-village--garland #affront .hl { animation: hltw 2.8s ease-in-out infinite alternate; }\n.lite.af-christmas-village--garland #affront .hl { animation: none; }\n@keyframes hltw { from { opacity: 0.35; } to { opacity: 1; } }\n";
  // Holiday album-art frame: a square evergreen garland (needle sprigs along the edge band), red berry clusters, gold
  // baubles, twinkling warm lights and a red bow at the top. Drawn into #affront (viewBox 0..100, the frame's
  // band is about 0..13 from each edge since #affront sits 3.5% outside the cover box).
  function garland(){
    var seed=11, R=function(){ seed=(seed*16807)%2147483647; return seed/2147483647; }, f=function(n){ return Math.round(n*100)/100; };
    var greens=['#1f5a34','#2a6e3f','#18492b','#357d48','#24603a'], o=[], lights=[], top=[], i, k;
    // A point on the band's centre line (a rounded square inset ~6.5), t in 0..1 around it.
    function onBand(t){ var s=t*4, side=Math.floor(s)%4, u=s-Math.floor(s), a=6.5, b=93.5, L=b-a;
      return side===0?[a+u*L,a]:side===1?[b,a+u*L]:side===2?[b-u*L,b]:[a,b-u*L]; }
    for(k=0;k<3;k++){   // three passes of sprigs, darker underneath
      for(i=0;i<170;i++){
        var p=onBand((i+R())/170), cx=p[0]+(R()-0.5)*4.5, cy=p[1]+(R()-0.5)*4.5, ang=R()*6.283, len=2.6+R()*2.4, col=greens[(R()*greens.length)|0];
        var g='<g transform="translate('+f(cx)+' '+f(cy)+') rotate('+f(ang*57.3)+')" stroke="'+col+'" stroke-linecap="round" opacity="'+(0.75+k*0.1)+'">';
        g+='<line x1="0" y1="0" x2="'+f(len)+'" y2="0" stroke-width="0.35"/>';
        for(var n=0;n<6;n++){ var x=f(len*(n+0.5)/6); g+='<line x1="'+x+'" y1="0" x2="'+f(x+0.7)+'" y2="'+f(0.9+R()*0.4)+'" stroke-width="0.28"/><line x1="'+x+'" y1="0" x2="'+f(x+0.7)+'" y2="'+f(-0.9-R()*0.4)+'" stroke-width="0.28"/>'; }
        o.push(g+'</g>');
      }
    }
    // Pine cones, berry clusters and gold baubles, spaced around the band.
    for(i=0;i<28;i++){
      var q=onBand((i+0.3+R()*0.4)/28), bx=q[0]+(R()-0.5)*3, by=q[1]+(R()-0.5)*3, kind=i%4;
      if(kind===0||kind===2){ for(k=0;k<3;k++) top.push('<circle cx="'+f(bx+(k-1)*0.9+(R()-0.5)*0.4)+'" cy="'+f(by+(k%2)*0.8)+'" r="0.75" fill="url(#hlberry)"/>'); }
      else if(kind===1){ top.push('<circle cx="'+f(bx)+'" cy="'+f(by)+'" r="1.5" fill="url(#hlgold)"/><rect x="'+f(bx-0.35)+'" y="'+f(by-1.9)+'" width="0.7" height="0.6" fill="#9b8350"/>'); }
      else { top.push('<ellipse cx="'+f(bx)+'" cy="'+f(by)+'" rx="0.9" ry="1.5" fill="#6b4423" transform="rotate('+f(R()*180)+' '+f(bx)+' '+f(by)+')"/>'); }
    }
    for(i=0;i<36;i++){ var l=onBand((i+R())/36), lc=['#ffd27a','#ffe9b0','#ffb35c','#ff8f6b'][i%4];
      lights.push('<circle class="hl" style="animation-delay:-'+f(R()*3)+'s" cx="'+f(l[0]+(R()-0.5)*4)+'" cy="'+f(l[1]+(R()-0.5)*4)+'" r="0.55" fill="'+lc+'" filter="url(#hlglow)"/>'); }
    // Red bow, top centre.
    var bow='<g transform="translate(50 6.2)">'+
      '<path d="M-1.2 1 L-6.5 10 L-4.2 9.4 L-3.4 11.6 L0 2 Z" fill="url(#hlred)"/><path d="M1.2 1 L6.5 10 L4.2 9.4 L3.4 11.6 L0 2 Z" fill="url(#hlred)"/>'+
      '<path d="M0 0 C -3 -4.5 -9.5 -4 -8.6 0.2 C -8 3.2 -3 2.4 0 0 Z" fill="url(#hlred)" stroke="#7a0f17" stroke-width="0.25"/>'+
      '<path d="M0 0 C 3 -4.5 9.5 -4 8.6 0.2 C 8 3.2 3 2.4 0 0 Z" fill="url(#hlred)" stroke="#7a0f17" stroke-width="0.25"/>'+
      '<ellipse cx="0" cy="0.2" rx="1.6" ry="1.4" fill="#b3121f" stroke="#7a0f17" stroke-width="0.25"/>'+
      '<path d="M-6.8 -1.6 C -5 -2.6 -3 -2 -1.6 -0.6" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="0.35" stroke-linecap="round"/></g>';
    return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>'+
      '<radialGradient id="hlberry" cx="0.35" cy="0.35" r="0.7"><stop offset="0" stop-color="#ff6a6a"/><stop offset="0.5" stop-color="#c8141f"/><stop offset="1" stop-color="#6e070d"/></radialGradient>'+
      '<radialGradient id="hlgold" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#fff2c0"/><stop offset="0.45" stop-color="#d9a93e"/><stop offset="1" stop-color="#7d5714"/></radialGradient>'+
      '<linearGradient id="hlred" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2303c"/><stop offset="1" stop-color="#8e0c16"/></linearGradient>'+
      '<filter id="hlglow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="0.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'+
      '<filter id="hlshade" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="0.5" stdDeviation="0.6" flood-color="#000" flood-opacity="0.55"/></filter></defs>'+
      '<g filter="url(#hlshade)">'+o.join('')+top.join('')+'</g>'+lights.join('')+'<g filter="url(#hlshade)">'+bow+'</g></svg>';
  }
  var BOW = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 140 100\'%3E%3Cpath d=\'M70 52 C48 20 14 14 12 34 C10 52 42 58 70 52Z\' fill=\'%23c62b33\'/%3E%3Cpath d=\'M70 52 C92 20 126 14 128 34 C130 52 98 58 70 52Z\' fill=\'%23c62b33\'/%3E%3Cpath d=\'M70 52 C52 30 26 26 24 36 C24 46 46 52 70 52Z\' fill=\'%238f1d24\' opacity=\'0.55\'/%3E%3Cpath d=\'M70 52 C88 30 114 26 116 36 C116 46 94 52 70 52Z\' fill=\'%238f1d24\' opacity=\'0.55\'/%3E%3Cpath d=\'M64 54 L48 94 L58 88 L64 96 L68 56Z\' fill=\'%23b3242c\'/%3E%3Cpath d=\'M76 54 L92 94 L82 88 L76 96 L72 56Z\' fill=\'%23b3242c\'/%3E%3Cellipse cx=\'70\' cy=\'52\' rx=\'11\' ry=\'9\' fill=\'%23e04048\'/%3E%3Cellipse cx=\'67\' cy=\'49\' rx=\'4\' ry=\'2.6\' fill=\'%23fff\' opacity=\'0.3\'/%3E%3C/svg%3E")';
  // Round photos (Photo widget, Photos background): CSS only.
  var photo = { pad: 0.022, css:
    // The wrapped-present paper (green, gold edge) with a red bow on top; the photo has a gold rim.
    '.np-photo { background-color: #123b2a; background-image: repeating-linear-gradient(135deg, rgba(255,255,255,0.035) 0 0.9vmin, rgba(255,255,255,0) 0.9vmin 1.8vmin), radial-gradient(120% 90% at 30% 0%, #1b5a3f 0%, #123b2a 60%, #0c2a1e 100%); box-shadow: 0 2vmin 6vmin rgba(0,0,0,0.5), inset 0 0 0 0.35vmin rgba(232,196,104,0.6), inset 0 0 0 0.9vmin rgba(0,0,0,0.15); }\n' +
    '.np-photo-img { box-shadow: 0 0 0 0.3vmin #c9a24a, 0 0.6vmin 1.4vmin rgba(0,0,0,0.5); }\n' +
    '.np-photo::after { content: ""; position: absolute; left: 50%; top: 0; width: calc(var(--pb) * 3.4 + 2vmin); height: calc(var(--pb) * 2.4 + 1.4vmin);' +
    ' transform: translate(-50%, -18%); background: ' + BOW + ' center / contain no-repeat; pointer-events: none; filter: drop-shadow(0 0.4vmin 0.6vmin rgba(0,0,0,0.45)); }\n' +
    '.lite .np-photo::after { filter: none; }\n' };
  NPFrame.register('christmas-village/garland', { css: CSS, front: garland, photo: photo });
})();
