// Clock face: Modern: a light dial with bold numerals; a soft station-style chime.
// Built-in face; see public/faces/engine.js for the contract.
(function () {
  var K = NPFace.kit, pol = K.pol, f1 = K.f1, minuteTicks = K.minuteTicks, hourBars = K.hourBars, secHand = K.secHand, capHub = K.capHub, handsSteel = K.handsSteel;
  var CSS = "/* Modern: the numerals light up in the accent colour. */\n#analog .mn { transform-box: fill-box; transform-origin: 50% 50%; }\n#analog .mn.evp { animation: mnlit 1.3s ease-out 1; }\n@keyframes mnlit { 0% { fill: #1b1b1f; transform: scale(1); } 15% { fill: #ff9d1c; transform: scale(1.28); } 60% { fill: #ff9d1c; transform: scale(1.05); } 100% { fill: #1b1b1f; transform: scale(1); } }\nhtml.face-modern #dial { background: radial-gradient(circle at 50% 30%, rgba(250,245,233,0.97), rgba(226,218,200,0.95)); -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: inset 0 0 0 0.3vmin rgba(0,0,0,0.12), 0 1.2vmin 3vmin rgba(0,0,0,0.45); }\nhtml.face-modern #aweather, html.face-modern #digital { color: #1b1b1f; text-shadow: none; }\n";
  function chimes(C) {
    var Seq = C.Seq, n = C.n, FACES = {};
    // Modern: a soft, clean station-style chime; the numerals light up in turn.
    FACES.modern={
      hour:function(info){ var s=new Seq(), i;
        ['G4','C5','E5','G5'].forEach(function(nt,i){ s.note(i*0.55,'soft',nt,2.6,0.26); });
        for(i=0;i<12;i++) s.cue(i*0.19,(i+1)%12);
        s.note(2.6,'soft','C5',3.2,0.2,'hour'); s.note(2.6,'soft','E5',3.2,0.14); s.note(2.6,'soft','G5',3.2,0.12);
        s.cue(3.4,'hour');
        return s.done();
      },
      half:function(){ var s=new Seq(), i;
        s.note(0,'soft','E5',2.4,0.26); s.note(0.6,'soft','C5',2.8,0.26);
        for(i=0;i<7;i++) s.cue(i*0.17,i);
        return s.done();
      },
      quarter:function(){ var s=new Seq(); s.note(0,'soft','G5',2.4,0.24,'pos'); return s.done(); }
    };

    var F = FACES.modern;
    F.strike = {gap:1.0, fn:function(s,t){ s.note(t,'soft','C4',2.8,0.28,'hour'); s.note(t,'soft','G4',2.4,0.1); }};
    return F;
  }
  NPFace.register('modern', {
    analog: function () { var s = '';
    for(var n=1;n<=12;n++){ var q=pol(35,n*30);
      s+='<text class="mn" data-h="'+(n%12)+'" x="'+f1(q[0])+'" y="'+f1(q[1]+2.5)+'" text-anchor="middle" font-size="7.4" font-weight="600" fill="#1b1b1f" font-family="Helvetica Neue,Helvetica,Arial,sans-serif">'+n+'</text>'; }
    s+=minuteTicks(44,46.6,'#1b1b1f',0.75,0.34);
    for(var m=0;m<12;m++){ var a1=pol(41.8,m*30), b1=pol(46.8,m*30); s+='<line x1="'+f1(a1[0])+'" y1="'+f1(a1[1])+'" x2="'+f1(b1[0])+'" y2="'+f1(b1[1])+'" stroke="#1b1b1f" stroke-width="0.9"/>'; }
    s+='<g class="hlow">'+
       '<g id="hhour" class="hand"><rect x="48.6" y="23" width="2.8" height="33" rx="0.9" fill="#1b1b1f"/></g>'+
       '<g id="hmin" class="hand"><rect x="49" y="7" width="2" height="49" rx="0.8" fill="#1b1b1f"/></g></g>'+
       secHand('#ff9d1c')+'<circle cx="50" cy="50" r="2.8" fill="#1b1b1f"/><circle cx="50" cy="50" r="1" fill="#ff9d1c"/></g>';
      return s;
    },
    css: CSS,
    chimes: chimes
  });
})();
