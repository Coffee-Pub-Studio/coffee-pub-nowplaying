// Comic clock faces: 'funnies' (The Sunday Strip, Sunday Funnies theme), 'pond' (The Skating Pond) and the Christmas Comics
// theme's 'panels' (Four Panels), 'panels-flip' and 'panels-digital'.
// Original designs in the spirit of a vintage Sunday comic page: hand-inked wobbly lines, newsprint dot screens and a
// cream-and-red palette. No characters or artwork from any existing comic.
//
// Registered with NPFace (public/faces/engine.js). dial -> SVG for the #dial layer (paper, dot screens, scene, ink lines; static, under the weather and
// the digital time). analog -> SVG for #analog (hour lettering with data-h for the chime cues, and the
// hands #hhour/#hmin/#hsec). tick(date) updates the date caption (Sunday Strip) and the lit panel
// (Four Panels).
//
// Hand lettering: 'NP Hand', from public/scenes/comickit.js.
(function(){
  var HAND="'NP Hand','Segoe Print','Comic Sans MS',cursive";
  var INK='#1f1a17', RED='#c8322b', CREAM='#f6ecd3', PAPER='#efe2c2';
  function pol(r,deg){ var a=deg*Math.PI/180; return [50+r*Math.sin(a), 50-r*Math.cos(a)]; }
  function f(n){ return n.toFixed(2); }
  // Seeded jitter so the "hand-drawn" wobble is the same every time the face is drawn.
  var seed=7; function rnd(){ seed=(seed*16807)%2147483647; return seed/2147483647; }
  function dots(id,bg,dot,r,size,rot){ return '<pattern id="'+id+'" width="'+size+'" height="'+size+'" patternUnits="userSpaceOnUse" patternTransform="rotate('+rot+')"><rect width="'+size+'" height="'+size+'" fill="'+bg+'"/><circle cx="'+(size/2)+'" cy="'+(size/2)+'" r="'+r+'" fill="'+dot+'"/></pattern>'; }
  function defs(){
    return '<defs><filter id="fnwob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="1" seed="3"/><feDisplacementMap in="SourceGraphic" scale="0.55"/></filter>'+
      dots('fnR','#f3d9c6','#e0675a',0.62,2.1,45)+dots('fnP',CREAM,'#e8c9a8',0.32,1.8,15)+dots('fnB','#dfe6e6','#9fb6c4',0.5,1.9,45)+
      dots('fnY','#f7e7b4','#e9be55',0.55,1.9,45)+dots('fnG','#dfe8cf','#7fa36a',0.52,1.9,45)+dots('fnRp','#f6dcd6','#e47f74',0.52,1.9,45)+
      '<clipPath id="fnin"><circle cx="50" cy="50" r="40"/></clipPath></defs>';
  }
  function svg(inner){ return '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">'+inner+'</svg>'; }
  // Cream paper with a double inked rim.
  // A clean, crisp ring is the outside of the clock; the hand-drawn line just inside it starts the drawing.
  function rim(band){ return '<circle cx="50" cy="50" r="47.6" fill="'+PAPER+'" stroke="'+INK+'" stroke-width="1.3"/><circle cx="50" cy="50" r="46.2" fill="none" stroke="'+RED+'" stroke-width="0.35"/>'+
    (band?'':'<g class="fnink" filter="url(#fnwob)" fill="none" stroke="'+INK+'"><circle cx="50" cy="50" r="44.6" stroke-width="0.6"/></g>'); }
  function wob(inner){ return '<g class="fnink" filter="url(#fnwob)">'+inner+'</g>'; }

  // ---- The Sunday Strip: newsprint dial, red dot band, a caption box for the date ----
  function stripDial(){ seed=7; var s=defs()+rim(), i, p, q, t='';
    s+='<circle cx="50" cy="50" r="44.4" fill="url(#fnR)"/><circle cx="50" cy="50" r="35.2" fill="url(#fnP)"/>';
    s+=wob('<circle cx="50" cy="50" r="35.2" fill="none" stroke="'+INK+'" stroke-width="0.7"/>');
    for(i=0;i<60;i++){ if(i%5===0) continue; p=pol(33.4,i*6); q=pol(31.8+rnd()*0.4,i*6);
      t+='<line x1="'+f(p[0])+'" y1="'+f(p[1])+'" x2="'+f(q[0])+'" y2="'+f(q[1])+'" stroke-width="0.45"/>'; }
    s+=wob('<g stroke="'+INK+'" stroke-linecap="round">'+t+'</g>');
    for(i=1;i<=12;i++){ p=pol(39.8,i*30); s+=wob('<circle cx="'+f(p[0])+'" cy="'+f(p[1])+'" r="4.1" fill="'+CREAM+'" stroke="'+INK+'" stroke-width="0.55"/>'); }
    s+='<g id="fncapg"><g transform="rotate(-3 50 28)">'+wob('<rect x="35" y="23.5" width="30" height="8" fill="#f7e7a6" stroke="'+INK+'" stroke-width="0.55"/>')+
       '<text id="fncap" x="50" y="29.4" text-anchor="middle" font-family="'+HAND+'" font-size="5" fill="'+INK+'"></text></g></g>';
    // "DING!" burst, hidden until the chime pops it.
    var bp=[], k; for(k=0;k<16;k++){ var r=k%2?6.2:9.6, a=k*22.5*Math.PI/180; bp.push(f(70+r*Math.sin(a))+' '+f(42-r*Math.cos(a)*0.8)); }
    s+='<g id="fnburst"><path d="M'+bp.join(' L')+'Z" fill="#ffe066" stroke="'+INK+'" stroke-width="0.6" stroke-linejoin="round"/>'+
       '<text x="70" y="43.9" text-anchor="middle" font-family="'+HAND+'" font-size="5.2" fill="'+RED+'" transform="rotate(-8 70 42)">DING!</text></g>';
    return svg(s);
  }
  function stripAnalog(){ seed=19; var s='', i, p;
    for(i=1;i<=12;i++){ p=pol(39.8,i*30);
      s+='<g transform="translate('+f(p[0])+' '+f(p[1])+') rotate('+f((rnd()-0.5)*14)+')"><text class="fnn" data-h="'+(i%12)+'" y="2.45" text-anchor="middle" font-family="'+HAND+'" font-size="'+(i%3===0?7.2:6.2)+'" fill="'+(i===12?RED:INK)+'">'+i+'</text></g>'; }
    return s+hands(RED);
  }

  // ---- The Skating Pond: a snowy scene in the lower half, skaters on a pond ----
  function pine(x,y,h){ var P=[[0,-1],[0.32,-0.55],[0.18,-0.55],[0.42,-0.15],[0.24,-0.15],[0.5,0],[-0.5,0],[-0.24,-0.15],[-0.42,-0.15],[-0.18,-0.55],[-0.32,-0.55]];
    return wob('<path d="M'+P.map(function(a){ return f(x+a[0]*h)+' '+f(y+a[1]*h); }).join(' L')+'Z" fill="#3f6b4a" stroke="'+INK+'" stroke-width="0.45"/>'+
      '<path d="M'+f(x-h*0.3)+' '+f(y-h*0.5)+' Q'+x+' '+f(y-h*0.62)+' '+f(x+h*0.3)+' '+f(y-h*0.5)+'" stroke="#fff" stroke-width="0.7" fill="none"/>'); }
  function skater(id,x,y,coat,hat,lean,flip){
    return '<g class="fnsk" id="'+id+'"><g transform="translate('+x+' '+y+') scale('+(flip?-1:1)+' 1) rotate('+lean+')">'+wob(
      '<path d="M-1.6 0 L-0.4 -4.6 L1.6 -4.6 L2 0Z" fill="'+coat+'" stroke="'+INK+'" stroke-width="0.35"/>'+
      '<line x1="-0.6" y1="0" x2="-1.3" y2="2.3" stroke="'+INK+'" stroke-width="0.55"/><line x1="1.2" y1="0" x2="2.4" y2="2" stroke="'+INK+'" stroke-width="0.55"/>'+
      '<line x1="-2.3" y1="2.5" x2="-0.2" y2="2.5" stroke="'+INK+'" stroke-width="0.35"/><line x1="1.5" y1="2.3" x2="3.5" y2="1.9" stroke="'+INK+'" stroke-width="0.35"/>'+
      '<line x1="0" y1="-3.8" x2="-2.8" y2="-2.2" stroke="'+coat+'" stroke-width="0.7" stroke-linecap="round"/><line x1="1.2" y1="-3.8" x2="3.6" y2="-4.8" stroke="'+coat+'" stroke-width="0.7" stroke-linecap="round"/>'+
      '<circle cx="0.5" cy="-5.9" r="1.35" fill="#f1d2b8" stroke="'+INK+'" stroke-width="0.3"/>'+
      '<path d="M-0.9 -6.1 Q0.5 -8.4 1.9 -6.1Z" fill="'+hat+'" stroke="'+INK+'" stroke-width="0.3"/><circle cx="0.5" cy="-7.9" r="0.55" fill="'+hat+'"/>'+
      '<path d="M-0.4 -4.5 L-2.2 -3.6" stroke="'+hat+'" stroke-width="0.55"/>')+'</g></g>'; }
  function pondDial(){ seed=11; var s=defs()+rim(true), i;
    s+='<g clip-path="url(#fnin)"><rect x="0" y="0" width="100" height="100" fill="url(#fnB)"/>'+
      '<path d="M0 62 Q22 52 44 58 Q66 64 100 54 L100 100 L0 100Z" fill="#f4f1ea"/>'+
      wob('<path d="M0 62 Q22 52 44 58 Q66 64 100 54" fill="none" stroke="'+INK+'" stroke-width="0.55"/>'+
        '<rect x="66" y="52.5" width="8" height="5.6" fill="'+RED+'" stroke="'+INK+'" stroke-width="0.45"/><path d="M65 53 L70 48.6 L75 53Z" fill="#fbfaf5" stroke="'+INK+'" stroke-width="0.45"/>'+
        '<rect x="69" y="54.6" width="2" height="3.5" fill="#f2cc6b" stroke="'+INK+'" stroke-width="0.3"/>')+
      '<path id="fnsmoke" d="M72.5 49.8 q1.5-2 0-3.5 q-1.5-1.6 0.5-3.4" fill="none" stroke="#8c8f94" stroke-width="0.45" opacity="0.8"/>';
    s+='<g class="fnpine">'+pine(19,61,12)+'</g><g class="fnpine">'+pine(26,60,9)+'</g><g class="fnpine">'+pine(84,58,10)+'</g>';
    s+='<path d="M0 70 Q30 64 50 66 Q74 68 100 64 L100 100 L0 100Z" fill="#fbfaf5"/>'+
      wob('<path d="M0 70 Q30 64 50 66 Q74 68 100 64" fill="none" stroke="'+INK+'" stroke-width="0.55"/><ellipse cx="50" cy="79" rx="30" ry="9" fill="#cfe1ea" stroke="'+INK+'" stroke-width="0.6"/>')+
      '<g stroke="#fff" stroke-width="0.5" fill="none" opacity="0.9"><path d="M30 79 q10 -4 20 0 t18 -1"/><path d="M36 83 q8 2 16 0"/><path d="M58 76 q6 -1.5 10 1"/></g>';
    s+=skater('fnsk1',38,78.5,RED,'#2f5d8a',8,false)+skater('fnsk2',58,77,'#2f6b45',RED,-6,true)+skater('fnsk3',48,83.5,'#e6b23a',RED,10,false);
    for(i=0;i<40;i++) s+='<circle cx="'+f(8+rnd()*84)+'" cy="'+f(8+rnd()*58)+'" r="'+f(0.35+rnd()*0.45)+'" fill="#fff"/>';
    s+='</g>'+wob('<circle cx="50" cy="50" r="40" fill="none" stroke="'+INK+'" stroke-width="0.8"/>');
    return svg(s);
  }
  function pondAnalog(){ seed=23; var s='', i, p;
    for(i=1;i<=12;i++){ p=pol(43.2,i*30);
      if(i%3===0) s+='<g transform="translate('+f(p[0])+' '+f(p[1])+') rotate('+f((rnd()-0.5)*6)+')"><text class="fnn" data-h="'+(i%12)+'" y="2.1" text-anchor="middle" font-family="'+HAND+'" font-size="6.2" fill="'+RED+'">'+i+'</text></g>';
      else s+='<circle class="fnd" data-h="'+i+'" cx="'+f(p[0])+'" cy="'+f(p[1])+'" r="0.9" fill="'+INK+'"/>'; }
    return s+hands(RED);
  }

  // ---- Four Panels: the dial is a four-panel strip, one winter moment per quarter hour ----
  var PANEL_FILL=['url(#fnY)','url(#fnB)','url(#fnG)','url(#fnRp)'];
  function panelPath(k){ // k = 0 (12-3), 1 (3-6), 2 (6-9), 3 (9-12); inner corner at the gutter
    var a=[[52.4,10.1,89.9,47.6,52.4,47.6],[89.9,52.4,52.4,89.9,52.4,52.4],[47.6,89.9,10.1,52.4,47.6,52.4],[10.1,47.6,47.6,10.1,47.6,47.6]][k];
    return 'M'+a[0]+' '+a[1]+' A40 40 0 0 1 '+a[2]+' '+a[3]+' L'+a[4]+' '+a[5]+'Z'; }
  // The strip's four pictures, one per quarter hour, each round 0,0. The Flip and Digital clocks use them too.
  var ICONS=[
    // 12-3: a mug of cocoa with marshmallows
    '<path d="M-6 -3 L6 -3 L5 6 Q5 7.5 3.5 7.5 L-3.5 7.5 Q-5 7.5 -5 6Z" fill="'+RED+'"/><path d="M6 -1 Q10 -1 9.5 2.5 Q9 5 5.4 4.5" fill="none" stroke-width="0.9"/>'+
      '<ellipse cx="0" cy="-3" rx="6" ry="1.3" fill="#6b3f26"/><circle cx="-2" cy="-3.6" r="1.1" fill="#fff"/><circle cx="1" cy="-3.9" r="1" fill="#fff"/>'+
      '<path id="fnsteam" d="M-2 -6 q-1.5-2 0-4 q1.5-2 0-4 M2 -6 q-1.5-2 0-4 q1.5-2 0-4" fill="none" stroke="#8a7f74" stroke-width="0.5"/><path d="M-3 2 h6 M-3 4 h6" stroke="#fff" stroke-width="0.6"/>',
    // 3-6: a wooden sled
    '<rect x="-8" y="-2.5" width="16" height="3" rx="0.6" fill="#b5653a"/><path d="M-6 0.5 v2.5 M0 0.5 v2.5 M6 0.5 v2.5" stroke-width="0.7"/>'+
      '<path d="M-9 3.2 L8 3.2 Q11 3.2 11 0.2" fill="none" stroke="'+RED+'" stroke-width="1"/><path d="M-8 -1 h16" stroke="#e7a874" stroke-width="0.4"/>'+
      '<path d="M8 -1 Q12 -4 14 -8" fill="none" stroke="#6a5a4a" stroke-width="0.45"/>',
    // 6-9: a snowman in a top hat
    '<circle cx="0" cy="4" r="5.2" fill="#fbfaf5"/><circle cx="0" cy="-3.2" r="3.6" fill="#fbfaf5"/>'+
      '<path d="M-3.6 -1.6 Q0 0 3.6 -1.6 L3.9 -0.6 Q0 1 -3.9 -0.6Z" fill="'+RED+'" stroke-width="0.35"/><path d="M2.6 -1 l1.2 3.5 l-1.2 0.2" fill="'+RED+'" stroke-width="0.3"/>'+
      '<circle cx="-1.2" cy="-4" r="0.42" fill="'+INK+'"/><circle cx="1.2" cy="-4" r="0.42" fill="'+INK+'"/><path d="M0 -3.2 l2.4 0.6 l-2.4 0.3Z" fill="#e8892e" stroke-width="0.25"/>'+
      '<circle cx="0" cy="2.6" r="0.45" fill="'+INK+'"/><circle cx="0" cy="5" r="0.45" fill="'+INK+'"/>'+
      '<path d="M-5 1 L-9 -2 M-8 -1.2 l-0.6 -1.8 M5 1 L9 -2.4" fill="none" stroke="#6a4a2e" stroke-width="0.6"/><path d="M-3 -6.2 h6 l-0.8 -3.6 h-4.4Z" fill="'+INK+'"/>',
    // 9-12: a bobble hat and a scarf
    '<path d="M-6.5 1.5 Q-6.5 -7 0 -7 Q6.5 -7 6.5 1.5Z" fill="#2f5d8a"/><rect x="-7.2" y="0.5" width="14.4" height="3.2" rx="1" fill="'+CREAM+'"/>'+
      '<path d="M-6 3 v-1 M-3 3 v-1 M0 3 v-1 M3 3 v-1 M6 3 v-1" stroke-width="0.35"/><circle cx="0" cy="-8.4" r="2.2" fill="'+CREAM+'"/>'+
      '<path d="M-4.5 -4 h9 M-5.6 -1.6 h11.2" stroke="'+RED+'" stroke-width="0.9"/>'+
      '<path d="M-9 7 Q0 4 9 7 L9 9.6 Q0 7 -9 9.6Z" fill="'+RED+'"/><path d="M4 8 l1.5 6 l2.5 -0.4 l-1.2 -5.8" fill="'+RED+'"/><path d="M5.5 14 l-0.3 1.2 M6.8 13.8 l0 1.3 M8 13.6 l0.3 1.2" stroke-width="0.35"/>'];
  var ICON_AT=['translate(70 33) scale(0.9)','translate(70 70) rotate(-14) scale(0.9)','translate(30 69) scale(0.9)','translate(30 33) scale(0.9)'];
  function panelsDial(){ seed=5; var s=defs()+rim(true), k;
    for(k=0;k<4;k++){ var p0=pol(40,k*90), p1=pol(40,k*90+90);
      s+='<g class="fnpanel" id="fp'+k+'"><path d="M50 50 L'+f(p0[0])+' '+f(p0[1])+' A40 40 0 0 1 '+f(p1[0])+' '+f(p1[1])+' Z" fill="'+PANEL_FILL[k]+'"/></g>'; }
    s+='<rect x="47.6" y="10" width="4.8" height="80" fill="'+PAPER+'"/><rect x="10" y="47.6" width="80" height="4.8" fill="'+PAPER+'"/>';
    s+=wob('<g fill="none" stroke="'+INK+'" stroke-width="0.7">'+[0,1,2,3].map(function(k){ return '<path d="'+panelPath(k)+'"/>'; }).join('')+'</g>');
    for(k=0;k<4;k++) s+='<path class="fnlit" id="fpl'+k+'" d="'+panelPath(k)+'" fill="none" stroke="'+RED+'" stroke-width="1.3" filter="url(#fnwob)"/>';
    var ic='<g stroke="'+INK+'" stroke-width="0.5" stroke-linejoin="round">';
    for(k=0;k<4;k++) ic+='<g id="fi'+k+'" class="fni"><g transform="'+ICON_AT[k]+'">'+ICONS[k]+'</g></g>';
    s+=wob(ic+'</g>');
    s+=wob('<circle cx="50" cy="50" r="6.5" fill="'+PAPER+'" stroke="'+INK+'" stroke-width="0.5"/>');
    return svg(s);
  }
  function panelsAnalog(){ seed=29; var s='', i, p;
    for(i=1;i<=12;i++){ p=pol(43.2,i*30);
      if(i%3===0) s+='<g transform="translate('+f(p[0])+' '+f(p[1])+') rotate('+f((rnd()-0.5)*6)+')"><text class="fnn" data-h="'+(i%12)+'" y="2.1" text-anchor="middle" font-family="'+HAND+'" font-size="6.2" fill="'+(i===12?RED:INK)+'">'+i+'</text></g>';
      else s+='<circle class="fnd" data-h="'+i+'" cx="'+f(p[0])+'" cy="'+f(p[1])+'" r="0.8" fill="'+INK+'"/>'; }
    return s+hands(RED);
  }

  // ---- Four Panels as a Flip and a Digital clock ('panels-flip', 'panels-digital') ----
  // Both sit on a comic page 188 x 108 with the dial's four panels as a strip (the current quarter is lit) and a string of
  // twelve lights, one lit for every hour. Flip has cards with snow on top; Digital has title lettering, and a robin that
  // hops along the strip once a minute. Drawing kit: public/scenes/comickit.js.
  var NC=window.NPComic;
  function strip(y,h){ var x0=8, g=3, w=(172-3*g)/4, s='', k, x;
    for(k=0;k<4;k++){ x=x0+k*(w+g);
      s+='<g class="fnpanel" id="fp'+k+'"><rect x="'+f(x)+'" y="'+y+'" width="'+f(w)+'" height="'+h+'" fill="'+PANEL_FILL[k]+'"/><path d="M'+f(x)+' '+f(y+h*0.8)+'Q'+f(x+w*0.3)+' '+f(y+h*0.7)+' '+f(x+w*0.6)+' '+f(y+h*0.79)+'T'+f(x+w)+' '+f(y+h*0.76)+'V'+(y+h)+'H'+f(x)+'Z" fill="#fbfaf5" stroke="'+INK+'" stroke-width="0.5"/></g>'+
        '<g id="fi'+k+'" class="fni" stroke="'+INK+'" stroke-width="0.5" stroke-linejoin="round"><g transform="translate('+f(x+w/2+[-1,-1,0,0][k])+' '+f(y+h*[0.56,0.66,0.54,0.47][k])+') scale('+f(h/30*[1.2,1.2,1.2,0.98][k])+')'+(k===1?' rotate(-6)':'')+'">'+ICONS[k]+'</g></g>'+
        '<rect x="'+f(x)+'" y="'+y+'" width="'+f(w)+'" height="'+h+'" fill="none" stroke="'+INK+'" stroke-width="1"/><rect class="fnlit" id="fpl'+k+'" x="'+f(x)+'" y="'+y+'" width="'+f(w)+'" height="'+h+'" fill="none" stroke="'+RED+'" stroke-width="1.6"/>'; }
    return s; }
  // Twelve bulbs on a cord, three to a swag; bulb n is lit from n o'clock on.
  function lights(y){ var s='<defs>'+NC.BULBS.map(function(c,i){ return '<radialGradient id="fnG'+i+'"><stop offset=".15" stop-color="'+c+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>'; }).join('')+'</defs>', k, j, n=0;
    for(k=0;k<4;k++){ var a=[8+k*43,y], b=[51+k*43,y], w=NC.swag(a,b,1.6); s+='<path d="'+w.d+'" fill="none" stroke="'+INK+'" stroke-width="0.6"/>';
      for(j=0;j<3;j++){ var p=w.at((j+0.5)/3), c=NC.BULBS[n%5]; n++;
        s+='<g transform="translate('+f(p[0])+' '+f(p[1])+') scale(1.12)"><g class="fnbulb" id="fnb'+n+'" data-h="'+(n%12)+'"><circle class="fnglow" cx="0" cy="2.7" r="5.2" fill="url(#fnG'+(n-1)%5+')"/>'+NC.bulb(c,0.42,'fnglass')+'</g></g>'; } }
    for(k=0;k<5;k++) s+='<circle cx="'+(8+k*43)+'" cy="'+y+'" r="0.9" fill="'+RED+'" stroke="'+INK+'" stroke-width="0.35"/>';
    return s; }
  function page(inner){ return '<svg viewBox="0 0 188 108" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">'+defs()+
      '<rect x="0.8" y="0.8" width="186.4" height="106.4" rx="4" fill="'+PAPER+'" stroke="'+INK+'" stroke-width="1.6"/><rect x="2.9" y="2.9" width="182.2" height="102.2" rx="2.4" fill="url(#fnP)" fill-opacity="0.55" stroke="'+RED+'" stroke-width="0.5"/>'+inner+'</svg>'; }
  function flipPlate(){ return page(strip(7,27)+lights(36.2)); }
  function digitalPlate(){ return page(lights(6)+strip(73,29)); }

  // Digital's figures: fat title lettering. Each is a line in a 24 x 38 box, drawn wide in ink, then in colour, with snow
  // lying on its upper edge.
  var FIG=['M12 4.8C6 4.8 4.8 11 4.8 19S6 33.2 12 33.2S19.2 27 19.2 19S18 4.8 12 4.8Z','M6.5 10.4L13.6 5V33.2','M5 12C5 7.200 8 4.800 12 4.800C16.500 4.800 19 7.600 19 11.500C19 18 10.500 24 5.400 33H19.500',
    'M5.200 8.700C7 5.900 9.500 4.800 12 4.800C16 4.800 18.800 7.200 18.800 11C18.800 15 15.500 17.700 10.800 17.900C16.500 17.900 19.300 21 19.300 25.500C19.300 30.400 16 33.200 11.500 33.200C8.500 33.200 6 32 4.600 29.400','M14.800 33.400V5L4.700 24.600H20.300',
    'M18.200 4.900H7L5.900 17C7.500 15.500 9.800 14.900 12 14.900C16.800 14.900 19.300 18.500 19.300 24C19.300 30 16 33.200 11.500 33.200C8.500 33.200 6 32 4.600 29.400','M16.800 5.200C10 6.700 4.700 13.700 4.700 23.700C4.700 30 7.500 33.200 12 33.200C16.500 33.200 19.300 30 19.300 25.400C19.300 20.700 16.500 17.700 12.300 17.700C8.500 17.700 5.700 20 4.800 23.700',
    'M4.700 5H19.200C14 13 10.800 22 10.300 33.400','M12 17.600C8 17.600 5.800 14.600 5.800 11.200S8 4.800 12 4.800S18.200 7.800 18.200 11.200S16 17.600 12 17.600C7.300 17.600 4.700 21 4.700 25.400S7.500 33.200 12 33.200S19.300 30 19.300 25.400S16.700 17.600 12 17.600Z','M7.200 32.800C14 31.300 19.300 24.300 19.300 14.300C19.300 8 16.500 4.800 12 4.800C7.500 4.800 4.700 8 4.700 12.600C4.700 17.300 7.500 20.300 11.700 20.300C15.500 20.300 18.300 18 19.200 14.300'];
  var FW=[7.4,8,7.4,7.4,7.4,7.4,7.2,8,6.8,7.2], DRIFT='M-4 -4H28V5.600C26 7.600 24.500 5.400 22.800 5.400C21 5.400 21 8.400 19 8.400C17.200 8.400 17.200 5.800 15.400 5.800C13.400 5.800 13.600 7.400 11.800 7.400C10 7.400 10 5.200 8.200 5.200C6.400 5.200 6.600 8.600 4.600 8.600C2.600 8.600 2.400 6 -4 6.400Z';
  function figure(n){ var d=FIG[n], w=FW[n], L=function(c,sw,more){ return '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+f(sw)+'" stroke-linejoin="round" stroke-linecap="round"'+(more||'')+'/>'; };
    return '<g transform="translate(1.5 1.7)">'+L(INK,w+2.6)+'</g>'+L(INK,w+2.6)+L('currentColor',w)+L('url(#fnFd)',w)+'<g mask="url(#fnFm'+n+')"><path d="'+DRIFT+'" fill="#fff" stroke="'+INK+'" stroke-width="0.9"/></g>'; }
  function digitalFace(){ var i, m=''; for(i=0;i<10;i++) m+='<mask id="fnFm'+i+'" maskUnits="userSpaceOnUse" x="-6" y="-6" width="38" height="50"><path d="'+FIG[i]+'" fill="none" stroke="#fff" stroke-width="'+FW[i]+'" stroke-linejoin="round" stroke-linecap="round"/></mask>';
    var X=[23,52,97,126];
    return '<div class="fnd4"><svg viewBox="-6 -6 200 120" aria-hidden="true"><defs>'+m+'<pattern id="fnFd" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.1" cy="1.1" r="0.55" fill="#fff" fill-opacity="0.3"/></pattern></defs>'+
      '<g class="fnfg">'+X.map(function(x,k){ return '<g transform="translate('+x+' 13) rotate('+[-3,2,-2,3][k]+' 12 19)" color="'+(k<2?RED:NC.GREEN)+'"><g data-d="'+k+'"></g></g>'; }).join('')+
      [24.5,39.5].map(function(y){ return '<circle cx="87.9" cy="'+(y+0.9)+'" r="4.2" fill="'+INK+'"/><circle cx="87" cy="'+y+'" r="4.2" fill="'+INK+'"/><circle cx="87" cy="'+y+'" r="2.9" fill="#ffc933"/><path d="M85.200 '+(y-0.6)+'A2 2 0 0 1 86.800 '+(y-1.8)+'" stroke="#fff" stroke-width="0.7" fill="none" stroke-linecap="round"/>'; }).join('')+
      '<g transform="rotate(4 163 44)"><rect x="155" y="38.500" width="17" height="9.500" fill="#f7e7a6" stroke="'+INK+'" stroke-width="0.9"/><text data-ap="1" x="163.500" y="45.900" text-anchor="middle" font-family="'+HAND+'" font-size="7.500" fill="'+INK+'"></text></g></g>'+
      '<g class="fnrob"><g class="fnhop"><g transform="scale(-0.76 0.76)">'+NC.robin(0.6)+'</g></g></g></svg><div class="fndate" data-date="1"></div></div>'; }
  var ROB={s:-1};
  function stripTick(d){ var q=Math.floor(d.getMinutes()/15), h=(d.getHours()%12)||12, k, e;
    for(k=0;k<4;k++){ e=document.getElementById('fp'+k); if(e) e.classList.toggle('on',k===q); e=document.getElementById('fpl'+k); if(e) e.classList.toggle('on',k===q); }
    for(k=1;k<=12;k++){ e=document.getElementById('fnb'+k); if(e) e.classList.toggle('on',k<=h); }
    var r=document.querySelector('#timeface .fnrob'); if(!r) return; var s=d.getSeconds();
    r.setAttribute('transform','translate('+f(13+162*s/59)+' 72.4)');
    if(s!==ROB.s){ ROB.s=s; var j=r.firstChild; j.style.animation='none'; void j.getBoundingClientRect(); j.style.animation=''; } }

  // Brush-ink hands: tapered black strokes; the second hand is red with a knitted pom-pom for a counterweight.
  function hands(col){
    return '<g class="hlow">'+
      '<g id="hhour" class="hand"><path d="M48.6 51.8 Q47.6 40 49.3 27.5 Q50 25.6 50.7 27.5 Q52.4 40 51.4 51.8 Z" fill="'+INK+'"/></g>'+
      '<g id="hmin" class="hand"><path d="M49 52.2 Q48.2 33 49.6 13 Q50 11.5 50.4 13 Q51.8 33 51 52.2 Z" fill="'+INK+'"/></g></g>'+
      '<g class="hhigh"><g id="hsec" class="hand"><line x1="50" y1="58" x2="50" y2="12" stroke="'+col+'" stroke-width="0.7" stroke-linecap="round"/>'+
      '<circle cx="50" cy="60.2" r="2.2" fill="'+col+'" stroke="'+INK+'" stroke-width="0.45"/><circle cx="49.4" cy="59.5" r="0.6" fill="#fff" opacity="0.6"/></g>'+
      '<circle cx="50" cy="50" r="2.6" fill="'+INK+'"/><circle cx="50" cy="50" r="1" fill="'+col+'"/></g>';
  }

  var DIALS={funnies:stripDial, pond:pondDial, panels:panelsDial}, ANALOG={funnies:stripAnalog, pond:pondAnalog, panels:panelsAnalog};
  var LAST={cap:'', q:-1};
  function tick(face,d){
    if(face==='funnies'){ var c=document.getElementById('fncap'); if(!c) return;
      var s=''; try{ s=d.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'}); }catch(e){ s=d.toDateString().slice(0,10); }
      if(c.textContent!==s) c.textContent=s; }
    else if(face==='panels'){ var q=Math.floor(d.getMinutes()/15);
      for(var k=0;k<4;k++){ var e=document.getElementById('fp'+k), l=document.getElementById('fpl'+k);
        if(e) e.classList.toggle('on',k===q); if(l) l.classList.toggle('on',k===q); } }
  }
  var CSS = "/* Sunday Funnies faces (public/faces/funnies.js): newsprint paper drawn in #dial (same 0-100 box as #analog), hand\n   lettering + brush-ink hands in #analog. The weather and the digital time are lettered in ink: a speech bubble and a\n   line under the date caption on the Sunday Strip, the sky on the Skating Pond, caption tags in the gutters on Four Panels. */\nhtml.face-funnies #dial, html.face-pond #dial, html.face-panels #dial { inset: 6%; overflow: visible; background: none; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }\nhtml.lite #dial .fnink, html.lite #dial .fnlit { filter: none; }\nhtml.face-funnies #analog .hlow, html.face-funnies #analog .hhigh, html.face-pond #analog .hlow, html.face-pond #analog .hhigh,\nhtml.face-panels #analog .hlow, html.face-panels #analog .hhigh { filter: none; }\nhtml.face-funnies #aweather, html.face-funnies #digital, html.face-pond #aweather, html.face-pond #digital, html.face-panels #aweather, html.face-panels #digital {\n  font-family: 'NP Hand', 'Segoe Print', 'Comic Sans MS', cursive; font-weight: 400; color: #1f1a17; text-shadow: none; }\nhtml.face-funnies #aweather .wt, html.face-pond #aweather .wt, html.face-panels #aweather .wt { font-weight: 400; }\nhtml.face-funnies.face-analog #digital { top: 35.5%; font-size: 2.3vmin; }\nhtml.face-funnies.face-analog #aweather { top: 61%; max-width: 30%; font-size: 1.75vmin; line-height: 1.15; padding: 0.5vmin 1.4vmin; background: #fffaf0; border: 0.22vmin solid #1f1a17; border-radius: 2.2vmin; }\n/* Speech-bubble tail: an ink triangle with a paper triangle inside it, joined to the bubble's edge. */\nhtml.face-funnies.face-analog #aweather::before, html.face-funnies.face-analog #aweather::after { content: ''; position: absolute; left: 38%; width: 0; height: 0; border-style: solid; }\nhtml.face-funnies.face-analog #aweather::before { bottom: -1.5vmin; border-width: 1.5vmin 0 0 1.5vmin; border-color: #1f1a17 transparent transparent transparent; }\nhtml.face-funnies.face-analog #aweather::after { bottom: -1.05vmin; margin-left: 0.22vmin; border-width: 1.1vmin 0 0 1.1vmin; border-color: #fffaf0 transparent transparent transparent; }\nhtml.face-funnies #aweather.evp { animation: fnpop 0.7s cubic-bezier(.3,1.6,.5,1) 1; }\n@keyframes fnpop { 0% { transform: translateX(-50%) scale(1); } 35% { transform: translateX(-50%) scale(1.22) rotate(-3deg); } 100% { transform: translateX(-50%) scale(1); } }\nhtml.face-pond.face-analog #aweather { top: 15.5%; max-width: 46%; font-size: 1.7vmin; color: #26384a; }\nhtml.face-pond.face-analog #digital { top: 28.5%; font-size: 2.3vmin; color: #26384a; }\nhtml.face-panels.face-analog #aweather { top: 18.5%; max-width: none; font-size: 1.1vmin; white-space: nowrap; line-height: 1.1; padding: 0.35vmin 0.8vmin; background: #fffaf0; border: 0.2vmin solid #1f1a17; }\nhtml.face-panels.face-analog #digital { top: 68%; font-size: 1.9vmin; padding: 0.2vmin 0.9vmin; background: #fffaf0; border: 0.2vmin solid #1f1a17; }\n/* Chime cues: lettering hops, dots swell, the skaters glide round the pond, the panels flash in turn. */\n#analog .fnn, #analog .fnd { transform-box: fill-box; transform-origin: 50% 50%; }\n#analog .fnn.evp { animation: fnhop 0.8s ease-out 1; }\n@keyframes fnhop { 0% { transform: translateY(0) scale(1); } 30% { transform: translateY(-14%) scale(1.35); fill: #c8322b; } 100% { transform: translateY(0) scale(1); } }\n#analog .fnd.evp { animation: fndot 0.7s ease-out 1; }\n@keyframes fndot { 0% { transform: scale(1); } 30% { transform: scale(2.2); fill: #c8322b; } 100% { transform: scale(1); } }\n/* Sunday Strip: the page bounces to the stride beat, the caption box wiggles, a DING! burst pops on the last chord and on each hour strike. */\nhtml.clock-ev.face-funnies #dial, html.clock-ev.face-funnies #analog { animation: fnbob 0.64s ease-in-out infinite; }\n@keyframes fnbob { 0%,100% { transform: translateY(0) rotate(0); } 25% { transform: translateY(-0.9%) rotate(-0.6deg); } 50% { transform: translateY(0) rotate(0); } 75% { transform: translateY(-0.9%) rotate(0.6deg); } }\n#fnburst { opacity: 0; transform-box: fill-box; transform-origin: 50% 50%; }\n#fnburst.evp { animation: fnburst 1.3s cubic-bezier(.3,1.7,.5,1) 1; }\n@keyframes fnburst { 0% { opacity: 0; transform: scale(0.2) rotate(-25deg); } 18% { opacity: 1; transform: scale(1.15) rotate(6deg); } 30% { transform: scale(1) rotate(0); } 75% { opacity: 1; } 100% { opacity: 0; transform: scale(1.05); } }\n#fncapg { transform-box: fill-box; transform-origin: 50% 50%; }\n#fncapg.evp { animation: fnwiggle 0.9s ease-in-out 1; }\n@keyframes fnwiggle { 0%,100% { transform: rotate(0) scale(1); } 20% { transform: rotate(-5deg) scale(1.08); } 45% { transform: rotate(4deg) scale(1.05); } 70% { transform: rotate(-2deg); } }\n/* Skating Pond: the skaters skate loops round the pond, the pines shiver off snow, the chimney puffs; snow falls (script). */\n#dial .fnsk, #dial .fnpine { transform-box: fill-box; transform-origin: 50% 100%; }\nhtml.clock-ev.face-pond #fnsk1 { animation: fnloop 4.8s linear infinite; }\nhtml.clock-ev.face-pond #fnsk2 { animation: fnloop2 4.2s linear infinite; }\nhtml.clock-ev.face-pond #fnsk3 { animation: fnloop 5.4s linear -2.6s infinite reverse; }\n@keyframes fnloop { 0% { transform: translate(0,0) rotate(0); } 25% { transform: translate(12px,-3px) rotate(8deg); } 50% { transform: translate(18px,1px) scaleX(-1) rotate(-6deg); } 75% { transform: translate(6px,4px) scaleX(-1) rotate(4deg); } 100% { transform: translate(0,0) rotate(0); } }\n@keyframes fnloop2 { 0% { transform: translate(0,0) rotate(0); } 25% { transform: translate(-12px,4px) rotate(-8deg); } 50% { transform: translate(-20px,0) scaleX(-1) rotate(6deg); } 75% { transform: translate(-8px,-3px) scaleX(-1) rotate(-4deg); } 100% { transform: translate(0,0) rotate(0); } }\nhtml.clock-ev.face-pond .fnpine { animation: fnshiver 1.2s ease-in-out infinite; }\nhtml.clock-ev.face-pond .fnpine:nth-of-type(2n) { animation-delay: -0.6s; }\n@keyframes fnshiver { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-3deg); } 75% { transform: rotate(3deg); } }\n#fnsmoke { transform-box: fill-box; transform-origin: 50% 100%; }\nhtml.clock-ev.face-pond #fnsmoke { animation: fnsmoke 1.6s ease-out infinite; }\n@keyframes fnsmoke { 0% { transform: translateY(0) scale(1); opacity: 0.8; } 100% { transform: translateY(-6px) scale(1.5,1.3); opacity: 0; } }\n/* Four Panels: each panel's picture comes to life with its bar: the mug steams and jiggles, the sled zooms across,\n   the snowman hops, the bobble hat bounces. */\n#dial .fni { transform-box: fill-box; transform-origin: 50% 100%; }\n#fi0.evp { animation: fnmug 1.1s ease-in-out 1; }\n@keyframes fnmug { 0%,100% { transform: rotate(0); } 20% { transform: rotate(-8deg) translateY(-3%); } 45% { transform: rotate(7deg); } 70% { transform: rotate(-3deg); } }\n#fi1.evp { animation: fnsled 1.3s cubic-bezier(.5,0,.3,1) 1; }\n@keyframes fnsled { 0% { transform: translate(0,0); } 35% { transform: translate(-7px,2px); } 60% { transform: translate(5px,-1.5px); } 100% { transform: translate(0,0); } }\n#fi2.evp { animation: fnhopper 1.1s ease-out 1; }\n@keyframes fnhopper { 0%,100% { transform: translateY(0) scale(1,1); } 15% { transform: translateY(0) scale(1.08,0.9); } 40% { transform: translateY(-22%) scale(0.95,1.06); } 65% { transform: translateY(0) scale(1.06,0.94); } 80% { transform: translateY(-6%); } }\n#fi3.evp { animation: fnhat 1.2s ease-in-out 1; }\n@keyframes fnhat { 0%,100% { transform: translateY(0) rotate(0); } 25% { transform: translateY(-14%) rotate(-10deg); } 50% { transform: translateY(0) rotate(8deg); } 75% { transform: translateY(-6%) rotate(-4deg); } }\n#fnsteam { animation: fnsteam 2.4s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }\n@keyframes fnsteam { from { transform: translateY(0) skewX(-6deg); opacity: 0.55; } to { transform: translateY(-8%) skewX(6deg); opacity: 1; } }\nhtml.lite #fnsteam, html.lite.clock-ev .fnsk, html.lite.clock-ev .fnpine, html.lite.clock-ev.face-funnies #dial, html.lite.clock-ev.face-funnies #analog { animation: none; }\n#dial .fnpanel { opacity: 0.62; transition: opacity 1.2s; }\n#dial .fnpanel.on { opacity: 1; }\n#dial .fnlit { opacity: 0; transition: opacity 1.2s; }\n#dial .fnlit.on { opacity: 1; }\n#dial .fnpanel.evp { animation: fnflash 0.9s ease-out 1; }\n@keyframes fnflash { 0% { opacity: 0.62; filter: brightness(1); } 25% { opacity: 1; filter: brightness(1.25); } 100% { opacity: 0.62; filter: brightness(1); } }\n#dial .fnpanel.on.evp { animation-name: fnflashon; }\n@keyframes fnflashon { 0% { filter: brightness(1); } 25% { filter: brightness(1.3); } 100% { filter: brightness(1); } }\nhtml.face-funnies #digital .ddt, html.face-panels #digital .ddt { display: none; }\nhtml.face-panels.face-analog #digital .dtm { font-size: 1em; }\nhtml.face-panels.face-analog #digital .dap { font-size: 1em; vertical-align: baseline; letter-spacing: 0; }\n/* Panels keeps its one-line caption box. */\nhtml.face-panels.face-analog #aweather .wt, html.face-panels.face-analog #aweather .wsub { display: inline; font-size: 1em; margin: 0; letter-spacing: 0; vertical-align: baseline; }\nhtml.face-panels.face-analog #aweather .wsub > .wsep:first-child { display: inline; }\nhtml.face-panels.face-analog #aweather .wt .wic, html.face-panels.face-analog #aweather .wt .wun { font-size: 1em; vertical-align: baseline; margin: 0; }\n";
  function a(n){ return 'calc(var(--art) * '+n+')'; }
  var TF='html.face-panels-flip ', TD='html.face-panels-digital ';
  var CAP='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 9">'+NC.snowOn(1.4,34.6,4.6,3.7,0.9,3,null,0.8,true)+'</svg>')+'")';
  var CSS2='#dial .fnbulb .fnglow { opacity: 0; } #dial .fnbulb:not(.on) .fnglass { fill: #b9ad93; } #dial .fnbulb.on .fnglow { opacity: 0.7; }\n'+
    '#dial .fnbulb.evp { animation: fnbulb 0.8s ease-out 1; } @keyframes fnbulb { 0%,100% { transform: scale(1); } 30% { transform: scale(1.55); filter: brightness(1.25); } }\n'+
    'html.face-panels-flip #aweather, html.face-panels-digital #aweather { font-family: '+HAND+'; font-weight: 400; color: #1f1a17; text-shadow: none; font-size: '+a(0.036)+'; line-height: 1.15; padding: '+a(0.003)+' '+a(0.014)+'; background: #fffaf0; border: '+a(0.0042)+' solid #1f1a17; }\n'+
    TF+'#aweather { bottom: 9.5%; max-width: 82%; }\n'+TD+'#aweather { left: 70.5%; bottom: 42%; max-width: 45%; font-size: '+a(0.031)+'; }\n'+
    // Flip: inked cards with snow on top, hours in red, minutes in green
    TF+'#timeface { --fnfs: .86; top: '+a(0.18)+'; bottom: 0; }\nhtml.face-panels-flip.has-wx #timeface { --fnfs: .75; top: '+a(0.125)+'; bottom: 0; }\n'+TF+'.fl { transform: scale(var(--fnfs)); gap: '+a(0.02)+'; }\n'+
    TF+'.fc { font-family: '+HAND+'; font-weight: 400; font-size: '+a(0.262)+'; color: #c8322b; -webkit-text-stroke: '+a(0.009)+' currentColor; filter: drop-shadow('+a(0.007)+' '+a(0.008)+' 0 #1f1a17); }\n'+TF+'.fcol ~ .fc { color: #2f7d4a; }\n'+
    TF+'.fc .h { box-sizing: border-box; border: '+a(0.0055)+' solid #1f1a17; } '+TF+'.fc .h span { line-height: '+a(0.236)+'; left: '+a(-0.01)+'; right: '+a(-0.01)+'; }\n'+
    TF+'.fc .u, '+TF+'.fc .fu { border-bottom: 0; border-radius: '+a(0.012)+' '+a(0.012)+' 0 0; background: radial-gradient(rgba(233,190,85,0.5) 27%, transparent 31%) 0 0 / '+a(0.0095)+' '+a(0.0095)+' #fffaf0; } '+TF+'.fc .u span, '+TF+'.fc .fu span { height: calc(200% + '+a(0.0055)+'); }\n'+
    TF+'.fc .l, '+TF+'.fc .fb { border-top: 0; border-radius: 0 0 '+a(0.012)+' '+a(0.012)+'; background: #fdf3dc; } '+TF+'.fc .l span, '+TF+'.fc .fb span { height: calc(200% + '+a(0.0055)+'); bottom: '+a(-0.0055)+'; }\n'+
    TF+'.fc::after { background: #1f1a17; height: '+a(0.0035)+'; margin-top: '+a(-0.0018)+'; }\n'+
    TF+'.fc::before { content: ""; position: absolute; z-index: 6; left: '+a(-0.008)+'; right: '+a(-0.008)+'; top: '+a(-0.022)+'; height: '+a(0.0453)+'; background: '+CAP+' center / 100% 100% no-repeat; }\n'+
    TF+'.fc.fapc { font-size: '+a(0.066)+'; letter-spacing: 0; color: #1f1a17; -webkit-text-stroke: 0; } '+TF+'.fc.fapc::before, '+TF+'.fc.fapc::after { display: none; } '+TF+'.fc.fapc .h span { line-height: '+a(0.098)+'; } '+TF+'.fc.fapc .u, '+TF+'.fc.fapc .fu, '+TF+'.fc.fapc .l, '+TF+'.fc.fapc .fb { background: #f7e7a6; border-radius: 0; }\n'+
    TF+'.fcol { gap: '+a(0.045)+'; padding: 0 '+a(0.002)+'; } '+TF+'.fcol i { box-sizing: border-box; width: '+a(0.034)+'; height: '+a(0.034)+'; background: #ffc933; border: '+a(0.0055)+' solid #1f1a17; box-shadow: '+a(0.004)+' '+a(0.005)+' 0 #1f1a17; }\nhtml.lite.face-panels-flip .fc { filter: none; }\n'+
    // Digital: title lettering, a caption box for the date, the robin
    TD+'#timeface, html.face-panels-digital.has-wx #timeface { inset: 0; } .fnd4 { position: absolute; inset: 0; } .fnd4 svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n#timeface.h1 .fnfg { transform: translate(-13px, 0); }\n'+
    '.fnd4 [data-d] > * { transform-box: fill-box; } .fnd4 [data-d] { animation: none; }\n'+
    '.fndate { position: absolute; left: 50%; bottom: 42%; transform: translateX(-50%); font: 400 '+a(0.036)+'/1.15 '+HAND+'; color: #1f1a17; white-space: nowrap; padding: '+a(0.003)+' '+a(0.014)+'; background: #f7e7a6; border: '+a(0.0042)+' solid #1f1a17; } html.has-wx .fndate { left: 7%; transform: none; font-size: '+a(0.031)+'; }\n'+
    '.fnhop { animation: fnrob 0.42s ease-out 1; } @keyframes fnrob { 0% { transform: translate(-2.700px,0); } 45% { transform: translate(-1.200px,-2.600px) rotate(-5deg); } 100% { transform: none; } } html.lite .fnhop { animation: none; }\n'+
    'html.clock-ev .fnfg g[data-d] { animation: fnswing 0.84s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; } .fnfg g:nth-child(2n) g[data-d] { animation-direction: reverse !important; } @keyframes fnswing { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg) translateY(-3%); } } html.lite .fnfg g[data-d] { animation: none !important; }\n'+
    'html.face-panels-flip.clock-ev:not(.lite) .fl { animation: fnsway 0.84s ease-in-out infinite; } @keyframes fnsway { 0%,100% { transform: scale(var(--fnfs)) rotate(-0.7deg); } 50% { transform: scale(var(--fnfs)) rotate(0.7deg); } }\n';
  function chimes(C) {
    var Seq = C.Seq, n = C.n, FACES = {};
    // Sunday Funnies faces: each has its own short, original tune on piano with upright bass (and brushes).
    //  Sunday Strip: a bouncy stride-piano strip in C that ends on a "ta-da" (the DING! burst pops).
    //  Skating Pond: a gliding waltz in B-flat, like skaters going round the pond.
    //  Four Panels: a four-bar cool-jazz phrase in F, one bar per panel.
    // On the hour the tune then soft low chords count the hour; the half hour plays the tune's opening; the quarters a
    // little figure. tune() lays out [chord per bar] + [melody per bar: [note, beat, beats]] and returns the end time.
    var SW=2/3;   // swung offbeat
    var V={C:['E3','G3','C4'],A7:['E3','G3','C#4'],Dm7:['F3','A3','C4'],G7:['F3','B3','D4'],C6:['E3','A3','C4'],
      Bb:['D4','F4','Bb4'],Gm:['D4','G4','Bb4'],Eb:['Eb4','G4','Bb4'],F7:['Eb4','F4','A4'],
      Gm7:['Bb3','F4','A4'],C7:['E3','Bb3','D4'],F:['A3','E4','G4'],D7:['F#3','C4','E4'],F69:['A3','D4','G4','C5']};
    var ROOT={C:['C2','G2'],A7:['A1','E2'],Dm7:['D2','A2'],G7:['G1','D2'],C6:['C2','G2'],Bb:['Bb1','F2'],Gm:['G1','D2'],Eb:['Eb2','Bb2'],F7:['F1','C2']};
    function chordAt(s,t,ch,len,vol,roll){ V[ch].forEach(function(nt,i){ s.note(t+i*(roll||0.012),'piano',nt,len,vol); }); }
    function melody(s,mel,b,beats,t0,cue){ mel.forEach(function(bar,i){ bar.forEach(function(x,k){ s.note(t0+(i*beats+x[1])*b,'piano',x[0],Math.max(0.45,x[2]*b*1.4),0.2,cue?cue(i,k):null); }); }); }
    function hourCount(s,t,info,low,cue,extra){ if(!info.count) return t; for(var i=0;i<info.hour;i++){ var tt=t+i*0.75; low.forEach(function(nt,k){ s.note(tt+k*0.02,k?'piano':'bass',nt,1.3,k?0.08:0.24,k===1?cue:null); }); if(extra) s.cue(tt,extra); } return t+info.hour*0.75; }

    // ---- Sunday Strip: stride piano (bass note on 1 and 3, chord on 2 and 4), 4 bars ----
    var ST_CH=['C','A7','Dm7|G7','C6'];
    var ST_MEL=[
      [['E5',0,0.5],['D5',0.5,0.5],['C5',1,1],['G4',2,0.5],['A4',2.5,0.5],['C5',3,1]],
      [['C#5',0,1],['E5',1,0.5],['G5',1.5,1.5],['E5',3,1]],
      [['F5',0,1],['A4',1,1],['B4',2,0.5],['D5',2.5,0.5],['F5',3,1]],
      [['E5',0,0.5],['C5',0.5,0.5],['C6',1,3]]
    ];
    function stride(s,b,bars,t0){ bars.forEach(function(bar,i){ var t=t0+i*4*b, ch=bar.split('|');
      if(i===bars.length-1&&bar==='C6'){ s.note(t,'bass','C2',2.2,0.28); chordAt(s,t+b,'C6',2.6,0.11,0.05); s.hit(t+b,'brush',0.1,0.6); return; }
      for(var k=0;k<4;k++){ var c=ch[k>=2&&ch[1]?1:0];
        if(k%2===0) s.note(t+k*b,'bass',ROOT[c][k?1:0],b*1.5,0.26); else chordAt(s,t+k*b,c,b*0.8,0.07);
        s.hit(t+k*b,'brush',k%2?0.1:0.05,0.18); } }); return t0+bars.length*4*b; }
    FACES.funnies={
      hour:function(info){ var s=new Seq(), b=0.32, n=0, end=stride(s,b,ST_CH,0);
        melody(s,ST_MEL,b,4,0,function(){ return (n++%12+1)%12; });
        s.cue(13*b,'#fnburst'); s.cue(13*b,'#aweather'); s.cue(13*b,'#fncapg');
        hourCount(s,end+0.4,info,['C2','E3','G3'],'hour','#fnburst');
        return s.done(); },
      half:function(){ var s=new Seq(), b=0.32;
        stride(s,b,['C'],0); melody(s,[ST_MEL[0]],b,4,0,function(i,k){ return k+1; });
        s.note(4*b,'bass','C2',2,0.28); chordAt(s,4*b,'C6',2.4,0.11,0.05); s.note(4*b,'piano','C6',2,0.18);
        s.cue(4*b,'#fnburst'); s.cue(4*b,'#aweather'); s.cue(4*b,'#fncapg');
        return s.done(); },
      quarter:function(){ var s=new Seq(); s.note(0,'piano','G5',0.6,0.2,'pos'); s.note(0.2,'piano','E5',0.6,0.18); s.note(0.4,'piano','C6',1.2,0.2,'pos'); s.note(0.4,'bass','C2',1.4,0.22); s.cue(0.4,'#fncapg'); return s.done(1.6); }
    };

    // ---- Skating Pond: a waltz (bass on 1, chord on 2 and 3), 5 bars of 3 ----
    var PD_CH=['Bb','Gm','Eb','F7','Bb'];
    var PD_MEL=[[['F5',0,2],['D5',2,1]],[['G5',0,2],['D5',2,1]],[['Eb5',0,1],['G5',1,1],['Bb5',2,1]],[['A5',0,2],['Eb5',2,1]],[['D5',0,3]]];
    function waltz(s,b,bars,t0){ bars.forEach(function(c,i){ var t=t0+i*3*b;
      s.note(t,'bass',ROOT[c][0],b*2,0.26);
      if(i===bars.length-1){ chordAt(s,t,c,3,0.1,0.06); s.note(t+0.2,'piano','Bb5',2.6,0.1); s.note(t+0.35,'piano','F6',2.4,0.07); return; }
      chordAt(s,t+b,c,b*0.9,0.06); chordAt(s,t+2*b,c,b*0.9,0.05); s.hit(t,'brush',0.06,0.5); }); return t0+bars.length*3*b; }
    FACES.pond={
      hour:function(info){ var s=new Seq(), b=0.4, n=0, end=waltz(s,b,PD_CH,0);
        melody(s,PD_MEL,b,3,0,function(){ return (n++*2)%12; }); s.cue(12*b,'all');
        hourCount(s,end+0.3,info,['Bb1','F3','D4'],'hour');
        return s.done(); },
      half:function(){ var s=new Seq(), b=0.4; waltz(s,b,['Bb','Gm','Bb'],0); melody(s,PD_MEL.slice(0,2),b,3,0,function(i,k){ return (i*2+k)*3%12; }); s.cue(6*b,'all'); return s.done(); },
      quarter:function(){ var s=new Seq(); s.note(0,'piano','F6',1.2,0.14,'pos'); s.note(0.3,'piano','D6',1.4,0.13,'pos'); s.note(0.3,'bass','Bb1',1.4,0.2); return s.done(1.8); }
    };

    // ---- Four Panels: cool jazz, swung, walking bass; a bar per panel, then a rolled F6/9 ----
    var PN_CH=['Gm7','C7','F|D7','Gm7|C7'];
    var PN_WALK={Gm7:['G2','Bb2','D3','Db3'],C7:['C2','E2','G2','E2'],'F|D7':['F2','C3','D2','F#2'],'Gm7|C7':['G2','D2','C2','E2']};
    var PN_MEL=[
      [['D5',0,1],['F5',1,SW],['A5',1+SW,1.3],['G5',3,1]],
      [['E5',0,SW],['D5',SW,0.4],['Bb4',1,1],['G4',2,2]],
      [['A4',0,1],['C5',1,SW],['F5',1+SW,0.4],['E5',2,1],['C5',3,1]],
      [['Bb4',0,SW],['A4',SW,0.4],['G4',1,1],['Db5',2,SW],['C5',2+SW,1.3]]
    ];
    function jazzBars(s,b,bars,t0,cue){ bars.forEach(function(bar,i){ var t=t0+i*4*b, ch=bar.split('|');
        PN_WALK[bar].forEach(function(nt,k){ s.note(t+k*b,'bass',nt,b*1.6,0.28); });
        chordAt(s,t,ch[0],b*1.1,0.075); if(ch[1]) chordAt(s,t+2*b,ch[1],b*1.1,0.075); else chordAt(s,t+(1+SW)*b,ch[0],b*0.8,0.06);
        for(var k=0;k<4;k++){ s.hit(t+k*b,'brush',k%2?0.12:0.07,0.22); s.hit(t+(k+SW)*b,'brush',0.04,0.12); }
        if(cue){ s.cue(t,'#fp'+i); s.cue(t,'#fi'+i); } });
      var t=t0+bars.length*4*b; chordAt(s,t,'F69',3.6,0.13,0.07); s.note(t,'bass','F2',3,0.3); s.hit(t,'brush',0.1,0.8);
      if(cue) [0,1,2,3].forEach(function(k){ s.cue(t,'#fp'+k); s.cue(t+0.15*k,'#fi'+k); });
      return t; }
    FACES.panels={
      hour:function(info){ var s=new Seq(), b=0.42, end=jazzBars(s,b,PN_CH,0,true);
        melody(s,PN_MEL,b,4,0,null); s.note(end+0.3,'piano','A4',2.6,0.15);
        hourCount(s,end+2.2,info,['F2','A3','D4','G4'],'hour');
        return s.done(); },
      half:function(){ var s=new Seq(), b=0.42; jazzBars(s,b,PN_CH.slice(2),0,false); melody(s,PN_MEL.slice(2),b,4,0,null);
        s.cue(0,'#fp2'); s.cue(0,'#fi2'); s.cue(4*b,'#fp3'); s.cue(4*b,'#fi3'); [0,1,2,3].forEach(function(k){ s.cue(8*b,'#fp'+k); });
        return s.done(); },
      quarter:function(){ var s=new Seq(); s.note(0,'piano','Ab4',0.25,0.14); s.note(0.12,'piano','A4',1.2,0.2,'pos'); s.note(0.36,'piano','C5',1.4,0.18,'pos'); s.note(0.36,'bass','F2',1.6,0.22); return s.done(1.8); }
    };
    return FACES;
  }
  var CH = null;
  ['funnies', 'pond', 'panels'].forEach(function (id) {
    NPFace.register(id, {
      dial: DIALS[id], analog: ANALOG[id], tick: function (d) { tick(id, d); }, css: CSS,
      snow: id === 'pond' ? { hour: 50, half: 18, hold: 9 } : null,
      chimes: function (C) { if (!CH) CH = chimes(C); var F = CH[id]; F.ownCount = true; return F; }
    });
  });
  // Both play the Four Panels tune: its cues light the strip's panels and set their pictures going.
  function strips(C) { if (!CH) CH = chimes(C); CH.panels.ownCount = true; return CH.panels; }
  NPFace.register('panels-flip', { dial: flipPlate, tick: stripTick, css: CSS + CSS2, chimes: strips });
  NPFace.register('panels-digital', { dial: digitalPlate, face: digitalFace, digit: figure, tick: stripTick, css: CSS + CSS2, chimes: strips });
})();
