// Clock chimes: the sound and the animation cues for each analogue clock face, on the hour, the half hour and the
// quarter hours. Everything is synthesised with Web Audio (no sound files).
//
// NPChimes.get(face, tier, info) returns { dur, ev:[...] } where tier is 'hour' | 'half' | 'quarter' and info is
// { hour: 1-12, pos: 3 | 9 } (pos = the dial position of a quarter: 3 for quarter past, 9 for quarter to).
// Each event is { t (seconds), v (voice, optional), f (Hz), len, vol, p (optional animation cue) } where p is a dial
// position 0-11 (0 = 12 o'clock), 'all', 'hour' (the current hour) or 'pos' (the quarter's position). The display page
// pulses the matching element on the face at time t, so the animation follows the music.
// NPChimes.play(seq, audioContext) schedules the sound.
(function(){
  function hz(m){ return 440*Math.pow(2,(m-69)/12); }
  var NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  function n(s){ var m=/^([A-G])(#|b)?(-?\d)$/.exec(s); return hz((+m[3]+1)*12+NOTE[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)); }

  // ---- voices: a few partials with an envelope; trem = vibraphone-style tremolo ----
  var VOICES={
    bell:   {p:[[1,1],[2.01,0.45],[2.76,0.3],[4.07,0.18],[5.4,0.1]], a:0.008},
    tower:  {p:[[0.5,0.35],[1,1],[1.19,0.42],[1.5,0.3],[2,0.32],[2.51,0.14],[3.01,0.08]], a:0.006},
    glock:  {p:[[1,1],[2.76,0.22],[5.4,0.07]], a:0.003},
    vib:    {p:[[1,1],[3.98,0.14],[10.2,0.03]], a:0.006, trem:5.6},
    marimba:{p:[[1,1],[3.9,0.22],[9.2,0.04]], a:0.004},
    soft:   {p:[[1,1],[2,0.16],[3,0.05]], a:0.035},
    epiano: {p:[[1,1],[2,0.3],[3,0.07],[7.1,0.025]], a:0.004, trem:4.2},
    piano:  {p:[[1,1],[2,0.42],[3,0.16],[4,0.09],[5,0.04],[6.02,0.02]], a:0.004},
    bass:   {p:[[1,1],[2,0.38],[3,0.1]], a:0.012}
  };
  function tone(c,out,e){
    var V=VOICES[e.v]; if(!V) return;
    var dest=out, t=e.t0;
    if(V.trem){ var tg=c.createGain(), lfo=c.createOscillator(), lg=c.createGain(); tg.gain.value=0.78; lfo.frequency.value=V.trem; lg.gain.value=0.22;
      lfo.connect(lg); lg.connect(tg.gain); tg.connect(out); lfo.start(t); lfo.stop(t+e.len*1.6); dest=tg; }
    V.p.forEach(function(p){ var o=c.createOscillator(), g=c.createGain(), d=e.len/Math.max(1,p[0])*1.4;
      o.type='sine'; o.frequency.value=e.f*p[0];
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002,e.vol*p[1]),t+V.a); g.gain.exponentialRampToValueAtTime(0.0001,t+V.a+d);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t+V.a+d+0.05); });
  }
  // A sleigh-bell / tiny jingle: a short burst of filtered noise.
  function jingle(c,out,e){
    var len=Math.round(c.sampleRate*0.12), b=c.createBuffer(1,len,c.sampleRate), d=b.getChannelData(0);
    for(var i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);
    var s=c.createBufferSource(), bp=c.createBiquadFilter(), g=c.createGain();
    s.buffer=b; bp.type='bandpass'; bp.frequency.value=6500+Math.random()*2500; bp.Q.value=2.5; g.gain.value=e.vol;
    s.connect(bp); bp.connect(g); g.connect(out); s.start(e.t0);
  }

  // ---- rock voices: a distorted power chord, kick, snare, crash, drumstick click and cowbell ----
  var DIST=null;
  function distCurve(){ if(DIST) return DIST; var k=14, N=2048; DIST=new Float32Array(N); for(var i=0;i<N;i++){ var x=i*2/N-1; DIST[i]=Math.tanh(k*x)/Math.tanh(k); } return DIST; }
  function noiseBuf(c,secs,shape){ var len=Math.max(1,Math.round(c.sampleRate*secs)), b=c.createBuffer(1,len,c.sampleRate), d=b.getChannelData(0);
    for(var i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,shape); return b; }
  function noise(c,out,t,secs,shape,type,freq,q,vol){ var s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain();
    s.buffer=noiseBuf(c,secs,shape); f.type=type; f.frequency.value=freq; f.Q.value=q; g.gain.value=vol; s.connect(f); f.connect(g); g.connect(out); s.start(t); }
  var DRUMS={
    gtr:function(c,out,e){ var t=e.t0, pre=c.createGain(), ws=c.createWaveShaper(), hp=c.createBiquadFilter(), lp=c.createBiquadFilter(), env=c.createGain();
      pre.gain.value=0.5; ws.curve=distCurve(); ws.oversample='4x'; hp.type='highpass'; hp.frequency.value=90; lp.type='lowpass'; lp.frequency.value=e.len<0.4?1500:2800; lp.Q.value=0.8;
      pre.connect(ws); ws.connect(hp); hp.connect(lp); lp.connect(env); env.connect(out);
      [[1,0],[1,7],[1.4983,-5],[2,4]].forEach(function(p){ var o=c.createOscillator(); o.type='sawtooth'; o.frequency.value=e.f*p[0]; o.detune.value=p[1]; o.connect(pre); o.start(t); o.stop(t+e.len+0.4); });
      env.gain.setValueAtTime(0.0001,t); env.gain.exponentialRampToValueAtTime(e.vol,t+0.006);
      env.gain.setTargetAtTime(e.vol*0.55,t+0.05,0.15); env.gain.setTargetAtTime(0.0001,t+e.len,0.08); },
    kick:function(c,out,e){ var t=e.t0, o=c.createOscillator(), g=c.createGain(); o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(42,t+0.13);
      g.gain.setValueAtTime(e.vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.38); o.connect(g); g.connect(out); o.start(t); o.stop(t+0.4); },
    snare:function(c,out,e){ var t=e.t0, o=c.createOscillator(), g=c.createGain(); o.type='triangle'; o.frequency.setValueAtTime(220,t); o.frequency.exponentialRampToValueAtTime(160,t+0.08);
      g.gain.setValueAtTime(e.vol*0.6,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.12); o.connect(g); g.connect(out); o.start(t); o.stop(t+0.15);
      noise(c,out,t,0.22,2,'highpass',1600,0.7,e.vol); },
    crash:function(c,out,e){ noise(c,out,e.t0,e.len,1.6,'highpass',5200,0.5,e.vol); noise(c,out,e.t0,e.len*0.6,2.5,'bandpass',3400,0.8,e.vol*0.5); },
    stick:function(c,out,e){ noise(c,out,e.t0,0.04,4,'bandpass',2600,3,e.vol); },
    // Jazz brushes: a soft swish of filtered noise.
    brush:function(c,out,e){ noise(c,out,e.t0,e.len||0.2,1.3,'bandpass',3800,0.6,e.vol); },
    cowbell:function(c,out,e){ var t=e.t0, bp=c.createBiquadFilter(), g=c.createGain(); bp.type='bandpass'; bp.frequency.value=1100; bp.Q.value=1.2;
      g.gain.setValueAtTime(e.vol,t); g.gain.exponentialRampToValueAtTime(e.vol*0.35,t+0.05); g.gain.exponentialRampToValueAtTime(0.001,t+0.45);
      [562,835].forEach(function(f){ var o=c.createOscillator(); o.type='square'; o.frequency.value=f; o.connect(bp); o.start(t); o.stop(t+0.5); }); bp.connect(g); g.connect(out); }
  };

  // ---- helpers to build a sequence ----
  function Seq(){ this.ev=[]; this.end=0; }
  Seq.prototype.note=function(t,v,f,len,vol,p){ this.ev.push({t:t,v:v,f:typeof f==='string'?n(f):f,len:len,vol:vol,p:p}); this.end=Math.max(this.end,t+len*0.6); return this; };
  Seq.prototype.cue=function(t,p){ this.ev.push({t:t,p:p}); this.end=Math.max(this.end,t+0.6); return this; };
  Seq.prototype.shake=function(t,count,gap,vol){ for(var i=0;i<count;i++) this.ev.push({t:t+i*gap+(i%2?gap*0.18:0),v:'jingle',vol:(i%4===0?1:0.6)*vol}); this.end=Math.max(this.end,t+count*gap); return this; };
  Seq.prototype.hit=function(t,v,vol,len){ this.ev.push({t:t,v:v,vol:vol,len:len||0.3}); this.end=Math.max(this.end,t+(len||0.3)); return this; };
Seq.prototype.done=function(min){ return {ev:this.ev.sort(function(a,b){ return a.t-b.t; }),dur:Math.max(this.end,min||0)}; };

  var FACES={};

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

  // Classic: Westminster Quarters on tower bells, and on the hour the bell strikes the hour.
  var WM=[['G#4','F#4','E4','B3'],['E4','G#4','F#4','B3'],['E4','F#4','G#4','E4'],['G#4','E4','F#4','B3'],['B3','F#4','G#4','E4']];
  function westminster(s,changes,t0,b,pos){
    var k=0, t=t0;
    changes.forEach(function(ci){ WM[ci].forEach(function(nt,j){ var cue=pos==null?(k%12):pos; s.note(t+j*b,'tower',nt,j===3?3.6:2.4,j===3?0.3:0.25,cue); k++; }); t+=5*b; });
    return t;
  }
  FACES.classic={
    hour:function(info){ var s=new Seq(), b=0.42, t=westminster(s,[1,2,3,4],0,b)+0.6;
      for(var i=0;i<info.hour;i++) s.note(t+i*1.15,'tower','E3',4,0.36,'hour');
      return s.done();
    },
    half:function(){ var s=new Seq(); westminster(s,[1,2],0,0.42); return s.done(); },
    quarter:function(){ var s=new Seq(); westminster(s,[0],0,0.42,'pos'); return s.done(); }
  };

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

  // Album Covers: warm electric-piano chords, like the last bars of a record; the markers light up and, on the hour,
  // the covers shuffle to a new set.
  function chord(s,t,notes,len,vol,gap){ notes.forEach(function(nt,i){ s.note(t+i*(gap||0.035),'epiano',nt,len,vol); }); }
  FACES.covers={
    hour:function(info){ var s=new Seq(), i;
      chord(s,0,['D3','F4','A4','C5','E5'],2.2,0.23);
      chord(s,1.1,['G2','F4','A4','B4','E5'],2.2,0.23);
      chord(s,2.2,['C3','E4','G4','B4','D5'],4.2,0.23,0.06);
      ['E5','G5','B5','D6'].forEach(function(nt,k){ s.note(2.8+k*0.16,'epiano',nt,2.6,0.1); });
      for(i=0;i<12;i++) s.cue(i*0.2,(i+1)%12);
      s.cue(2.2,'tiles'); s.cue(2.6,'reshuffle'); s.cue(3.4,'hour');
      return s.done();
    },
    half:function(){ var s=new Seq(), i;
      chord(s,0,['F3','E4','A4','C5'],2,0.23); chord(s,0.9,['C3','E4','G4','B4','D5'],3.4,0.23,0.05);
      for(i=0;i<7;i++) s.cue(i*0.18,i);
      s.cue(0.9,'tiles');
      return s.done();
    },
    quarter:function(){ var s=new Seq(); s.note(0,'epiano','E5',2,0.29,'pos'); s.note(0.28,'epiano','G5',2.4,0.27,'pos'); return s.done(); }
  };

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

  // Sunday Funnies (Sunday Strip, Skating Pond, Four Panels): an original, mellow cool-jazz piano trio (soft piano, upright
  // bass, brushes) in F, swung. On the hour an 8-bar tune then soft low chords count the hour; on the half hour a
  // 2-bar turnaround lick; on the quarters a little blue-note figure. Each face maps the music to its own cues.
  var SW=2/3;   // swung offbeat
  var JZ_V={F:['A3','E4','G4'],D7:['F#3','C4','E4'],Gm:['Bb3','F4','A4'],C7:['E3','Bb3','D4'],Am:['C4','G4','B4'],Bb7:['Ab3','D4','G4'],F69:['A3','D4','G4','C5']};
  var JZ_R={F:'F2',D7:'D2',Gm:'G2',C7:'C2',Am:'A2',Bb7:'Bb2',F69:'F2'};
  // Walking bass, four quarter notes per bar (or two per chord in split bars).
  var JZ_WALK={F:['F2','A2','C3','C#3'],D7:['D2','F#2','A2','Ab2'],Gm:['G2','Bb2','D3','Db3'],C7:['C2','E2','G2','E2'],
    'Am|D7':['A2','E2','D2','F#2'],'Gm|C7':['G2','D2','C2','E2'],'F|Bb7':['F2','C3','Bb2','Ab2']};
  var JZ_BARS=['F','D7','Gm','C7','Am|D7','Gm|C7','F|Bb7','F69'];
  // The tune: [note, beat in bar, length in beats] per bar.
  var JZ_MEL=[
    [['E5',0,1.5],['D5',1+SW,0.4],['C5',2,1],['A4',3,1]],
    [['C5',0,1],['A4',1,SW],['F#4',1+SW,0.4],['A4',2,2]],
    [['Bb4',0,1],['D5',1,SW],['F5',1+SW,1.3],['E5',3,1]],
    [['D5',0,SW],['Bb4',SW,0.4],['G4',1,1],['E4',2,2]],
    [['C5',0,1],['E5',1,SW],['D5',1+SW,0.4],['C5',2,SW],['A4',2+SW,1.3]],
    [['Bb4',0,SW],['A4',SW,0.4],['G4',1,1],['Bb4',2,SW],['Db5',2+SW,0.4],['C5',3,1]],
    [['A4',0,1],['C5',1,SW],['F5',1+SW,1.3],['D5',3,1]],
    [['F5',0,4]]
  ];
  function comp(s,t,ch,b,vol){ JZ_V[ch].forEach(function(nt,i){ s.note(t+i*0.012,'piano',nt,b*1.1,vol); }); }
  // cue(bar, index of the note in the bar) -> a cue for the face, or null.
  function jazzTune(s,b,t0,cue){
    JZ_BARS.forEach(function(bar,i){ var t=t0+i*4*b, ch=bar.split('|'), walk=JZ_WALK[bar]||[JZ_R[ch[0]]];
      if(bar==='F69'){ JZ_V.F69.forEach(function(nt,k){ s.note(t+k*0.07,'piano',nt,4.5,0.13); }); s.note(t,'bass','F2',3.4,0.3); s.hit(t,'brush',0.1,0.9); return; }
      walk.forEach(function(nt,k){ s.note(t+k*b,'bass',nt,b*1.6,0.28); });
      // Charleston comping: on 1 and the swung "and" of 2 (second chord of a split bar on 3).
      comp(s,t,ch[0],b,0.075); if(ch[1]) comp(s,t+2*b,ch[1],b,0.075); else comp(s,t+(1+SW)*b,ch[0],b*0.7,0.06);
      for(var k=0;k<4;k++){ s.hit(t+k*b,'brush',k%2?0.12:0.07,0.22); s.hit(t+(k+SW)*b,'brush',0.04,0.12); }
    });
    JZ_MEL.forEach(function(bar,i){ bar.forEach(function(x,k){ s.note(t0+(i*4+x[1])*b,'piano',x[0],Math.max(0.5,x[2]*b*1.4),0.2,cue?cue(i,k):null); }); });
    return t0+JZ_BARS.length*4*b;
  }
  function jazzHour(cue,info,hourCue,endCue){ var s=new Seq(), b=0.46, t=jazzTune(s,b,0,cue)+0.5;
    if(endCue) s.cue(t-0.5-4*b,endCue);
    for(var i=0;i<info.hour;i++){ var tt=t+i*1.2; s.note(tt,'bass','F2',1.6,0.24); s.note(tt+0.02,'piano','A3',1.6,0.09,hourCue); s.note(tt+0.03,'piano','D4',1.6,0.08); s.note(tt+0.04,'piano','G4',1.6,0.07); s.hit(tt,'brush',0.05,0.4); }
    return s.done();
  }
  // Half hour: Gm7 - C7 turnaround, then a rolled F6/9 with a blue-note grace.
  function jazzHalf(cue,endCue){ var s=new Seq(), b=0.46, mel=[['D5',0,SW],['F5',SW,0.4],['E5',1,SW],['D5',1+SW,0.4],['Db5',2,SW],['C5',2+SW,0.4],['Bb4',3,SW],['G4',3+SW,0.5]];
    comp(s,0,'Gm',b,0.075); comp(s,2*b,'C7',b,0.075); s.note(0,'bass','G2',b*1.6,0.28); s.note(b,'bass','D2',b*1.6,0.26); s.note(2*b,'bass','C2',b*1.6,0.28); s.note(3*b,'bass','E2',b*1.6,0.26);
    for(var k=0;k<4;k++) s.hit(k*b,'brush',k%2?0.12:0.07,0.22);
    mel.forEach(function(x,i){ s.note(x[1]*b,'piano',x[0],0.8,0.2,cue?cue(i):null); });
    var t=4*b; JZ_V.F69.forEach(function(nt,k){ s.note(t+k*0.07,'piano',nt,3.6,0.13); }); s.note(t-0.06,'piano','G#4',0.2,0.1); s.note(t+0.3,'piano','A4',3,0.14);
    s.note(t,'bass','F2',3,0.3); s.hit(t,'brush',0.1,0.8); if(endCue) s.cue(t,endCue);
    return s.done();
  }
  function jazzQuarter(cue){ var s=new Seq(); s.note(0,'piano','Ab4',0.25,0.14); s.note(0.12,'piano','A4',1.2,0.2,cue); s.note(0.36,'piano','C5',1.4,0.18,cue); s.note(0.36,'bass','F2',1.6,0.22); s.note(0.36,'piano','E4',1.4,0.07); return s.done(1.8); }
  // Sunday Strip: the lettered hours hop along with the tune; the speech bubble pops at the end.
  FACES.funnies={
    hour:function(info){ var n=0; return jazzHour(function(){ return (n++%12+1)%12; },info,'hour','#aweather'); },
    half:function(){ return jazzHalf(function(i){ return (i+1)%12; },'#aweather'); },
    quarter:function(){ return jazzQuarter('pos'); }
  };
  // Skating Pond: the dots and numbers twinkle round the dial while snow falls and the skaters glide (index.html).
  FACES.pond={
    hour:function(info){ var n=0; return jazzHour(function(){ return (n++)%12; },info,'hour','all'); },
    half:function(){ return jazzHalf(function(i){ return i%12; },'all'); },
    quarter:function(){ return jazzQuarter('pos'); }
  };
  // Four Panels: the panels flash in turn, one per bar, all four on the last chord.
  FACES.panels={
    hour:function(info){ var s=jazzHour(function(bar,k){ return k===0?'#fp'+(bar%4):null; },info,'hour');
      ['#fp0','#fp1','#fp2','#fp3'].forEach(function(id){ s.ev.push({t:7*4*0.46,p:id}); }); s.ev.sort(function(a,b){ return a.t-b.t; }); return s; },
    half:function(){ var s=jazzHalf(function(i){ return i%2?null:'#fp'+(i/2); }); ['#fp0','#fp1','#fp2','#fp3'].forEach(function(id){ s.ev.push({t:4*0.46,p:id}); }); s.ev.sort(function(a,b){ return a.t-b.t; }); return s; },
    quarter:function(){ return jazzQuarter('pos'); }
  };

  function get(face,tier,info){
    var F=FACES[face], fn=F&&F[tier]; if(!fn) return null;
    info=info||{}; if(!(info.hour>=1&&info.hour<=12)) info.hour=12; if(info.pos!==9) info.pos=3;
    return fn(info);
  }
  function play(seq,c){
    if(!seq||!c) return;
    var t=c.currentTime+0.06, out=c.createGain(); out.gain.value=0.5; out.connect(c.destination);
    seq.ev.forEach(function(e){ if(!e.v) return; var x={t0:t+e.t,v:e.v,f:e.f,len:e.len,vol:e.vol};
      if(e.v==='jingle') jingle(c,out,x); else if(DRUMS[e.v]) DRUMS[e.v](c,out,x); else tone(c,out,x); });
  }
  window.NPChimes={faces:Object.keys(FACES),get:get,play:play};
})();
