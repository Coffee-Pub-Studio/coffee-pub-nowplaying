// Clock face: Sunburst: mid-century rays with brass balls; a vibraphone arpeggio that runs round the rays.
// Built-in face; see public/faces/engine.js for the contract.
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
})();
