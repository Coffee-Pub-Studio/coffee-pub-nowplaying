// Clock face: Ball: an atomic-era ball clock; bouncy marimba, one note per ball.
// Built-in face; see public/faces/engine.js for the contract.
(function () {
  var K = NPFace.kit, pol = K.pol, f1 = K.f1, minuteTicks = K.minuteTicks, hourBars = K.hourBars, secHand = K.secHand, capHub = K.capHub, handsSteel = K.handsSteel;
  var CSS = "/* Ball: the balls bounce outward, one per marimba note. */\n#analog .bb { transform-box: fill-box; transform-origin: 50% 50%; }\n#analog .bb.evp { animation: bbounce 0.75s ease-out 1; }\n@keyframes bbounce { 0% { transform: translate(0,0) scale(1); } 30% { transform: translate(var(--bx),var(--by)) scale(1.2); } 58% { transform: translate(0,0) scale(0.95); } 76% { transform: translate(calc(var(--bx) * 0.3),calc(var(--by) * 0.3)) scale(1.04); } 100% { transform: translate(0,0) scale(1); } }\n";
  function chimes(C) {
    var Seq = C.Seq, n = C.n, FACES = {};
    // Ball (atomic clock): bouncy marimba, one note per ball going round the dial.
    var PENTA=['C5','D5','E5','G5','A5','C6','D6','E6','G6','A6','C7','D7'];
    FACES.ball={
      hour:function(){ var s=new Seq(), g=0.13, i;
        for(i=0;i<12;i++) s.note(i*g,'marimba',PENTA[i],0.7,0.3,i);
        for(i=0;i<12;i++) s.note(1.75+i*g,'marimba',PENTA[11-i],0.7,0.28,(12-i)%12);
        ['C5','E5','G5','C6'].forEach(function(nt){ s.note(3.5,'marimba',nt,1.2,0.22); }); s.cue(3.5,'all');
        s.note(3.85,'marimba','C6',1.2,0.2); s.cue(3.85,'all');
        return s.done();
      },
      half:function(){ var s=new Seq();
        for(var i=0;i<7;i++) s.note(i*0.13,'marimba',PENTA[i],0.7,0.3,i);
        ['G5','C6'].forEach(function(nt,i){ s.note(1.1+i*0.18,'marimba',nt,1,0.25,6); });
        return s.done();
      },
      quarter:function(){ var s=new Seq(); s.note(0,'marimba','G5',0.8,0.3,'pos'); s.note(0.2,'marimba','C6',1,0.3,'pos'); return s.done(); }
    };

    var F = FACES.ball;
    F.strike = {gap:0.7, fn:function(s,t){ s.note(t,'marimba','C4',1.2,0.32,'hour'); s.note(t,'marimba','G4',1,0.14); }};
    return F;
  }
  NPFace.register('ball', {
    analog: function () { var s = '';
    for(var k=0;k<12;k++){ var p=pol(41.5,k*30), big=(k%3===0);
      s+='<circle class="bb" data-h="'+k+'" style="--bx:'+f1(Math.sin(k*Math.PI/6)*4.5)+'px;--by:'+f1(-Math.cos(k*Math.PI/6)*4.5)+'px" cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="'+(big?3.4:2.5)+'" fill="url(#'+(k===0?'gBallA':'gBall')+')" stroke="rgba(0,0,0,0.45)" stroke-width="0.3"/>'; }
    s+='<g class="hlow">'+
       '<g id="hhour" class="hand"><rect x="48.3" y="24" width="3.4" height="33" rx="1.7" fill="url(#gSteel)" stroke="rgba(0,0,0,0.5)" stroke-width="0.4"/></g>'+
       '<g id="hmin" class="hand"><rect x="48.8" y="9" width="2.4" height="48" rx="1.2" fill="url(#gSteel)" stroke="rgba(0,0,0,0.5)" stroke-width="0.4"/></g></g>'+
       secHand('#ff8264')+'<circle cx="50" cy="50" r="3.8" fill="url(#gBall)" stroke="rgba(0,0,0,0.5)" stroke-width="0.3"/><circle cx="50" cy="50" r="1.2" fill="#ff8264"/></g>';
      return s;
    },
    css: CSS,
    chimes: chimes
  });
})();
