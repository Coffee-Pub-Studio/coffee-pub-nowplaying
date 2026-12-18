// Clock face: Christmas Village: a holly wreath, glass baubles for the hours, a gold star at 12, candy-cane hands.
// Chimes: Jingle Bells (James Lord Pierpont, 1857, public domain). Pack item "christmas-village/clock". License: CC0-1.0.
(function () {
  var K = NPFace.kit, pol = K.pol, f1 = K.f1, minuteTicks = K.minuteTicks, hourBars = K.hourBars, secHand = K.secHand, capHub = K.capHub, handsSteel = K.handsSteel;
  var CSS = "/* Christmas face: a deep green dial inside a holly wreath. */\nhtml.face-christmas-village--clock #dial { inset: 6%; background: radial-gradient(circle at 50% 38%, rgba(30,84,62,0.92), rgba(9,38,28,0.96)); -webkit-backdrop-filter: none; backdrop-filter: none; }\nhtml.face-christmas-village--clock #aweather, html.face-christmas-village--clock #digital { color: #fbeed2; }\n#xmorn .xb { transform-box: fill-box; transform-origin: 50% 0; }\nhtml.clock-ev.ev-hour #xmorn .xb { animation: xbswing 1.1s ease-in-out infinite alternate; }\nhtml.clock-ev.ev-hour #xmorn .xb:nth-child(2n) { animation-delay: -0.55s; }\nhtml.clock-ev.ev-half #xmorn .xb { animation: xbsway 0.9s ease-in-out 6 alternate; }\nhtml.clock-ev.ev-half #xmorn .xb:nth-child(2n) { animation-delay: -0.45s; }\n@keyframes xbswing { from { transform: rotate(-14deg); } to { transform: rotate(14deg); } }\n@keyframes xbsway { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }\n#xmorn .xb.evp { animation: xbshake 1.5s ease-out 1; }\n@keyframes xbshake { 0% { transform: rotate(0); } 8% { transform: rotate(20deg); } 18% { transform: rotate(-18deg); } 28% { transform: rotate(15deg); } 38% { transform: rotate(-12deg); } 50% { transform: rotate(8deg); } 62% { transform: rotate(-5deg); } 76% { transform: rotate(3deg); } 100% { transform: rotate(0); } }\n#xmstar { transform-box: fill-box; transform-origin: 50% 50%; }\nhtml.clock-ev.ev-hour #xmstar { animation: xmstar 1.6s ease-in-out infinite alternate; }\nhtml.clock-ev.ev-half #xmstar { animation: xmstar 1.2s ease-in-out 4 alternate; }\n@keyframes xmstar { from { transform: scale(1); filter: drop-shadow(0 0 0 rgba(255,220,120,0)); } to { transform: scale(1.35) rotate(18deg); filter: drop-shadow(0 0 1.6px rgba(255,220,120,0.95)); } }\n";
  function chimes(C) {
    var Seq = C.Seq, n = C.n, FACES = {};
    // Christmas: "Jingle Bells" (James Lord Pierpont, 1857, public domain) on glockenspiel with sleigh bells.
    // On the hour the whole song (verse and chorus), on the half hour the opening line, and a little bell on the quarters.
    function glockLine(s,notes,b,t0,vol){ notes.forEach(function(x){ var t=t0+x[1]*b; s.note(t,'glock',x[0],Math.max(0.9,x[2]*b*2.2),vol); s.note(t,'glock',n(x[0])*2,0.6,vol*0.2); }); }
    // [note, start beat, length in beats] laid out bar by bar (4 beats a bar).
    function bars(list){ var out=[]; list.forEach(function(bar,i){ var at=0; bar.forEach(function(x){ out.push([x[0],i*4+at,x[1]]); at+=x[1]; }); }); return out; }
    var JB_VERSE=bars([
      [['D4',1],['B4',1],['A4',1],['G4',1]], [['D4',3],['D4',0.5],['D4',0.5]], [['D4',1],['B4',1],['A4',1],['G4',1]], [['E4',4]],
      [['E4',1],['C5',1],['B4',1],['A4',1]], [['F#4',4]], [['D5',1],['D5',1],['C5',1],['A4',1]], [['B4',4]],
      [['D4',1],['B4',1],['A4',1],['G4',1]], [['D4',4]], [['D4',1],['B4',1],['A4',1],['G4',1]], [['E4',3],['E4',1]],
      [['E4',1],['C5',1],['B4',1],['A4',1]], [['D5',1],['D5',1],['D5',1],['D5',1]], [['E5',1],['D5',1],['C5',1],['A4',1]], [['G4',2],['D5',2]]
    ]);
    var JB_CHORUS=bars([
      [['B4',1],['B4',1],['B4',2]], [['B4',1],['B4',1],['B4',2]], [['B4',1],['D5',1],['G4',1.5],['A4',0.5]], [['B4',4]],
      [['C5',1],['C5',1],['C5',1.5],['C5',0.5]], [['C5',1],['B4',1],['B4',1],['B4',0.5],['B4',0.5]], [['B4',1],['A4',1],['A4',1],['B4',1]], [['A4',2],['D5',2]],
      [['B4',1],['B4',1],['B4',2]], [['B4',1],['B4',1],['B4',2]], [['B4',1],['D5',1],['G4',1.5],['A4',0.5]], [['B4',4]],
      [['C5',1],['C5',1],['C5',1.5],['C5',0.5]], [['C5',1],['B4',1],['B4',1],['B4',0.5],['B4',0.5]], [['D5',1],['D5',1],['C5',1],['A4',1]], [['G4',4]]
    ]);
    var JB_CHORDS={G:['G3','D3'],C:['C3','G3'],D:['D3','A3']};
    var JB_VERSE_CH='GGGCCDDGGGGCCDDG', JB_CHORUS_CH='GGGGCGDDGGGGCGDG';
    function bassLine(s,chords,b,t0){ for(var i=0;i<chords.length;i++){ var c=JB_CHORDS[chords[i]], t=t0+i*4*b; s.note(t,'bell',c[0],2.2,0.13); s.note(t,'bell',c[1],2.2,0.07); s.note(t+2*b,'bell',c[1],1.6,0.06); } }
    // The opening line: "Jin-gle bells, jin-gle bells, jin-gle all the way" (was the hour chime, now the half hour).
    function jbOpening(){ var s=new Seq(), b=0.31;
      glockLine(s,JB_CHORUS.slice(0,11),b,0,0.34);
      [0,4,8,12].forEach(function(beat,i){ s.note(beat*b,'bell',i===2?'C3':'G3',2.2,0.13); s.note(beat*b,'bell',i===2?'E3':'D3',2.2,0.07); });
      s.shake(0,24,b/2,0.26); s.shake(12*b,10,0.07,0.32);
      s.note(12*b,'glock','G5',2.4,0.12);
      return s.done(9);
    }
    FACES.xmas={
      hour:function(){ var s=new Seq(), b=0.3, vb=JB_VERSE_CH.length*4, cb=JB_CHORUS_CH.length*4, c0=vb*b;
        glockLine(s,JB_VERSE,b,0,0.3); bassLine(s,JB_VERSE_CH,b,0);
        glockLine(s,JB_CHORUS,b,c0,0.34); bassLine(s,JB_CHORUS_CH,b,c0);
        // Sleigh bells: steady through the verse, busier through the chorus, a flourish on the last note.
        s.shake(0,vb,b,0.16); s.shake(c0,cb*2,b/2,0.24); s.shake(c0+(cb-4)*b,12,0.07,0.32);
        s.note(c0+(cb-4)*b,'glock','G5',2.6,0.12); s.note(c0+(cb-4)*b,'glock','D5',2.6,0.08);
        return s.done();
      },
      half:jbOpening,
      quarter:function(){ var s=new Seq();
        s.note(0,'bell','G6',1.6,0.16,'pos'); s.note(0.42,'bell','D6',1.4,0.08); s.shake(0.02,3,0.08,0.18);
        return s.done(1.8);
      }
    };

    var F = FACES.xmas;
    F.strike = {gap:1.0, fn:function(s,t){ s.note(t,'tower','G3',3,0.3,'hour'); s.note(t,'glock','G5',1.4,0.08); s.shake(t,3,0.07,0.2); }};
    return F;
  }
  NPFace.register('christmas-village/clock', {
    analog: function () { var s = '';
    // Holly wreath around the edge, glass baubles for the hours, a gold star at 12, candy-cane hands.
    var hl='', hb='', ang, P1, j2;
    for(j2=0;j2<72;j2++){ ang=j2*5+(j2%2?2.5:0); P1=pol(43.6+(j2%3-1)*1.1,ang);
      hl+='<path d="M0 -3.4 L1 -1.8 L2.1 -1.9 L1.5 -0.4 L2.2 0.9 L1 1.1 L0 3.4 L-1 1.1 L-2.2 0.9 L-1.5 -0.4 L-2.1 -1.9 L-1 -1.8 Z" fill="'+['#1d6b47','#2a8a5c','#16563a'][j2%3]+'" stroke="rgba(0,0,0,0.35)" stroke-width="0.2" transform="translate('+f1(P1[0])+' '+f1(P1[1])+') rotate('+(ang+(j2%2?62:-58))+') scale(0.95)"/>'; }
    for(j2=0;j2<12;j2++){ for(var bq=0;bq<3;bq++){ P1=pol(43.4+(bq===1?1.3:-0.6),j2*30+15+(bq-1)*2.2); hb+='<circle cx="'+f1(P1[0])+'" cy="'+f1(P1[1])+'" r="0.95" fill="#d42b36" stroke="rgba(0,0,0,0.35)" stroke-width="0.15"/><circle cx="'+f1(P1[0]-0.3)+'" cy="'+f1(P1[1]-0.3)+'" r="0.3" fill="#ffb3b3"/>'; } }
    s+='<circle cx="50" cy="50" r="43.6" fill="none" stroke="#123d2b" stroke-width="5.5"/>'+hl+hb;
    s+='<defs><pattern id="gCane" patternUnits="userSpaceOnUse" width="2.6" height="2.6" patternTransform="rotate(40)"><rect width="2.6" height="2.6" fill="#fbf5ea"/><rect width="1.2" height="2.6" fill="#d42b36"/></pattern>'+
       '<radialGradient id="gXr" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffb0a8"/><stop offset=".5" stop-color="#d42b36"/><stop offset="1" stop-color="#6e0f18"/></radialGradient>'+
       '<radialGradient id="gXg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff2c4"/><stop offset=".5" stop-color="#d9a640"/><stop offset="1" stop-color="#6d4b14"/></radialGradient>'+
       '<radialGradient id="gXs" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfd9e0"/><stop offset="1" stop-color="#6c7a86"/></radialGradient>'+
       '<radialGradient id="gXb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c4f0e0"/><stop offset=".5" stop-color="#2f8f78"/><stop offset="1" stop-color="#0f3d33"/></radialGradient></defs>';
    s+='<g id="xmorn">';
    for(j2=1;j2<12;j2++){ P1=pol(34.5,j2*30); var big=(j2%3===0), br=big?3.3:2.4, gx=['gXr','gXg','gXs','gXb'][j2%4];
      s+='<g class="xb" data-h="'+j2+'"><line x1="'+f1(P1[0])+'" y1="'+f1(P1[1]-br-2.2)+'" x2="'+f1(P1[0])+'" y2="'+f1(P1[1]-br-0.6)+'" stroke="#d9a640" stroke-width="0.25"/>'+
         '<rect x="'+f1(P1[0]-br*0.35)+'" y="'+f1(P1[1]-br-1)+'" width="'+f1(br*0.7)+'" height="1.2" rx="0.3" fill="#d9a640" stroke="rgba(0,0,0,0.4)" stroke-width="0.15"/>'+
         '<circle cx="'+f1(P1[0])+'" cy="'+f1(P1[1])+'" r="'+br+'" fill="url(#'+gx+')" stroke="rgba(0,0,0,0.4)" stroke-width="0.25"/>'+
         '<ellipse cx="'+f1(P1[0]-br*0.35)+'" cy="'+f1(P1[1]-br*0.4)+'" rx="'+f1(br*0.3)+'" ry="'+f1(br*0.18)+'" fill="#fff" fill-opacity="0.55"/></g>'; }
    s+='</g>';
    var st=''; for(j2=0;j2<10;j2++){ var rr=j2%2?2.2:5.2, aa=(j2*36-90)*Math.PI/180; st+=(j2?'L':'M')+f1(50+rr*Math.cos(aa))+' '+f1(15.5+rr*Math.sin(aa)); }
    s+='<path id="xmstar" d="'+st+'Z" fill="url(#gXg)" stroke="#6d4b14" stroke-width="0.3"/>';
    s+=minuteTicks(39.4,40.6,'#fbeed2',0.45,0.3);
    s+='<g class="hlow">'+
       '<g id="hhour" class="hand"><rect x="48.3" y="25" width="3.4" height="30" rx="1.7" fill="url(#gCane)" stroke="rgba(0,0,0,0.5)" stroke-width="0.35"/></g>'+
       '<g id="hmin" class="hand"><rect x="48.8" y="10" width="2.4" height="45" rx="1.2" fill="url(#gCane)" stroke="rgba(0,0,0,0.5)" stroke-width="0.35"/></g></g>'+
       secHand('#e23a3f')+'<circle cx="50" cy="50" r="3.6" fill="url(#gXr)" stroke="rgba(0,0,0,0.5)" stroke-width="0.3"/><circle cx="50" cy="50" r="1.1" fill="#d9a640"/></g>';
      return s;
    },
    snow: { hour: 70, half: 24, gold: true, hold: 9 },
    css: CSS,
    chimes: chimes
  });
})();
