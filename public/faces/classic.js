// Clock face: Classic: brass bezel, cream hour bars, steel hands; Westminster Quarters on tower bells.
// Also the chime for the plain Flip and Digital clocks, which index.html draws ('flip', 'digital').
// Built-in face; see public/faces/engine.js for the contract.
(function () {
  var K = NPFace.kit, pol = K.pol, f1 = K.f1, minuteTicks = K.minuteTicks, hourBars = K.hourBars, secHand = K.secHand, capHub = K.capHub, handsSteel = K.handsSteel;
  var CSS = "/* Classic: the hour bars catch the light as the Westminster chime plays; the hour bar flares on each strike. */\n#analog .hb.evp { animation: hbglow 1.1s ease-out 1; }\n@keyframes hbglow { 0% { fill: #fff6d8; filter: drop-shadow(0 0 0 rgba(255,214,120,0)); } 18% { fill: #ffd77a; filter: drop-shadow(0 0 1.4px rgba(255,205,110,1)); } 100% { fill: #f6eedd; filter: drop-shadow(0 0 0 rgba(255,214,120,0)); } }\n";
  // four: Flip and Digital have four parts to light (data-h 0-3), one for each note of a phrase; the strikes light them all.
  function chimes(C, four) {
    var Seq = C.Seq, n = C.n, FACES = {};
    // Classic: Westminster Quarters on tower bells, and on the hour the bell strikes the hour.
    var WM=[['G#4','F#4','E4','B3'],['E4','G#4','F#4','B3'],['E4','F#4','G#4','E4'],['G#4','E4','F#4','B3'],['B3','F#4','G#4','E4']];
    function westminster(s,changes,t0,b,pos){
      var k=0, t=t0;
      changes.forEach(function(ci){ WM[ci].forEach(function(nt,j){ var cue=four?j:pos==null?(k%12):pos; s.note(t+j*b,'tower',nt,j===3?3.6:2.4,j===3?0.3:0.25,cue); k++; }); t+=5*b; });
      return t;
    }
    FACES.classic={
      hour:function(info){ var s=new Seq(), b=0.42, t=westminster(s,[1,2,3,4],0,b)+0.6;
        if(info.count) for(var i=0;i<info.hour;i++) s.note(t+i*1.15,'tower','E3',4,0.36,four?'all':'hour');
        return s.done();
      },
      half:function(){ var s=new Seq(); westminster(s,[1,2],0,0.42); return s.done(); },
      quarter:function(){ var s=new Seq(); westminster(s,[0],0,0.42,'pos'); return s.done(); }
    };

    var F = FACES.classic;
    F.ownCount = true;
    return F;
  }
  NPFace.register('classic', {
    analog: function () { var s = '';
    s+='<circle cx="50" cy="50" r="47.3" fill="none" stroke="url(#gBrass)" stroke-width="1.7"/><circle cx="50" cy="50" r="46.1" fill="none" stroke="rgba(0,0,0,0.5)" stroke-width="0.5"/>'+
       minuteTicks(43.6,45.4,'#efe7d6',0.6,0.38)+hourBars(4.4,7.6,5.2,1.7,'#f6eedd','rgba(0,0,0,0.5)')+handsSteel();
      return s;
    },
    css: CSS,
    chimes: chimes
  });

  // Flip and Digital: warm light passes over the cards or figures with each phrase. They were silent until the Classic
  // theme got its chime, so the light only plays along with the sound (animWithSound): with sound off they never change.
  var PLAIN = "/* Classic Flip and Digital: a card or figure warms up with each note of the chime. */\n" +
    "html.face-flip .fc.evp .h { animation: npcwarm 1.1s ease-out 1; }\n" +
    "@keyframes npcwarm { 0%, 100% { color: #f2efe6; text-shadow: 0 0 0 rgba(255,205,110,0); } 18% { color: #ffd77a; text-shadow: 0 0 calc(var(--art) * 0.03) rgba(255,205,110,.7); } }\n" +
    "html.face-digital .dg3 [data-h].evp { animation: npcglow 1.1s ease-out 1; }\n" +
    "@keyframes npcglow { 0%, 100% { filter: sepia(0) saturate(1) drop-shadow(0 0 0 rgba(255,205,110,0)); } 18% { filter: sepia(.75) saturate(2.4) drop-shadow(0 0 calc(var(--art) * 0.02) rgba(255,205,110,.8)); } }\n";
  ['flip', 'digital'].forEach(function (id) {
    NPFace.register(id, { css: PLAIN, animWithSound: true, chimes: function (C) { return chimes(C, true); } });
  });
})();
