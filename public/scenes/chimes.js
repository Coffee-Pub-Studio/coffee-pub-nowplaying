// Clock chimes: the sound and the animation cues for each analogue clock face, on the hour, the half hour and the
// quarter hours. Everything is synthesised with Web Audio (no sound files).
//
// NPChimes.get(face, tier, info) returns { dur, ev:[...] } where tier is 'hour' | 'half' | 'quarter' and info is
// { hour: 1-12, pos: 3 | 9 } (pos = the dial position of a quarter: 3 for quarter past, 9 for quarter to).
// Each event is { t (seconds), v (voice, optional), f (Hz), len, vol, p (optional animation cue) } where p is a dial
// position 0-11 (0 = 12 o'clock), 'all', 'hour' (the current hour) or 'pos' (the quarter's position). The display page
// pulses the matching element on the face at time t, so the animation follows the music.
// NPChimes.play(seq, audioContext, level, onStart) plays the sound and returns a function that stops it (see play).
// Each face's songs live in its own file (public/faces/<id>.js) and arrive through NPChimes.register(face, {hour, half,
// quarter, strike?, ownCount?}); Album Covers' songs are here. Faces build songs with NPChimes.kit: new kit.Seq() with
// .note(t, voice, note, len, vol, cue?), .cue(t, cue), .shake(t, count, gap, vol), .hit(t, drum, vol, len?), .done(minDur);
// kit.n('C#4') -> Hz; kit.bars(); kit.voices lists the voices.
(function(){
  function hz(m){ return 440*Math.pow(2,(m-69)/12); }
  var NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  function n(s){ var m=/^([A-G])(#|b)?(-?\d)$/.exec(s); return hz((+m[3]+1)*12+NOTE[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)); }

  // ---- voices: a few partials with an envelope; trem = vibraphone-style tremolo ----
  var VOICES={
    bell:   {p:[[1,1],[2.01,0.45],[2.76,0.3],[4.07,0.18],[5.4,0.1]], a:0.008},
    tower:  {p:[[0.5,0.35],[1,1],[1.19,0.42],[1.5,0.3],[2,0.32],[2.51,0.14],[3.01,0.08]], a:0.006},
    rim:    {p:[[1,1],[1.004,0.7],[2.32,0.07],[4.25,0.025]], a:0.45},   // a wet finger round a wine glass: swells in slowly
    glock:  {p:[[1,1],[2.76,0.22],[5.4,0.07]], a:0.003},
    vib:    {p:[[1,1],[3.98,0.14],[10.2,0.03]], a:0.006, trem:5.6},
    marimba:{p:[[1,1],[3.9,0.22],[9.2,0.04]], a:0.004},
    soft:   {p:[[1,1],[2,0.16],[3,0.05]], a:0.035},
    epiano: {p:[[1,1],[2,0.3],[3,0.07],[7.1,0.025]], a:0.004, trem:4.2},
    piano:  {p:[[1,1],[2,0.42],[3,0.16],[4,0.09],[5,0.04],[6.02,0.02]], a:0.004},
    kantele:{p:[[1,1],[1.0035,0.5],[2,0.5],[3.002,0.26],[4.006,0.13],[5.01,0.08],[6.02,0.05]], a:0.002},   // a plucked northern harp
    zither: {p:[[1,1],[1.002,0.35],[2.001,0.62],[3.004,0.4],[4.01,0.24],[5.02,0.15],[6.03,0.1],[7.05,0.06]], a:0.0015},   // steel strings over a wooden box, plucked with a ring: bright and dancing
    musicbox:{p:[[1,1],[2.004,0.14],[3.01,0.05],[6.27,0.16],[9.4,0.04]], a:0.002},   // a plucked steel comb: a sweet, plain tone with a tick of metal
    uke:    {p:[[1,1],[2,0.55],[3,0.2],[4,0.12],[5.01,0.05]], a:0.003},   // a ukulele's nylon string
    pan:    {p:[[1,1],[2.003,0.6],[3.01,0.16],[4.02,0.1],[1.006,0.25]], a:0.007},   // a steel drum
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
  var STRINGS={};
  var DRUMS={
    // Orchestral brass: three saws a hair apart; the harder and later in the note, the brighter. Holds its note.
    brass:function(c,out,e){ var t=e.t0, L=e.len, lp=c.createBiquadFilter(), g=c.createGain(), lfo=c.createOscillator(), lg=c.createGain(), a=Math.min(0.055,L*0.25); lp.type='lowpass'; lp.Q.value=0.9;
      lp.frequency.setValueAtTime(e.f*1.4,t); lp.frequency.linearRampToValueAtTime(Math.min(6500,e.f*5.5+500),t+a*1.6); lp.frequency.linearRampToValueAtTime(Math.min(4200,e.f*3.4+300),t+a+L*0.45); lp.frequency.linearRampToValueAtTime(e.f*2,t+L+0.2);
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol,t+a); g.gain.linearRampToValueAtTime(e.vol*0.72,t+a+0.14); g.gain.linearRampToValueAtTime(e.vol*0.86,t+L*0.8); g.gain.linearRampToValueAtTime(0.0001,t+L+0.18); lp.connect(g); g.connect(out);
      [[0.045,0.2],[0.097,0.15],[0.163,0.11],[0.241,0.08],[0.337,0.05]].forEach(function(p){ var d=c.createDelay(0.5), v=c.createGain(), f=c.createBiquadFilter(); f.type='lowpass'; f.frequency.value=2200; d.delayTime.value=p[0]; v.gain.value=p[1]; g.connect(d); d.connect(f); f.connect(v); v.connect(out); });   // a big room
      lfo.frequency.value=5.2; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(L>0.7?e.f*0.0035:0,t+Math.min(0.8,L)); lfo.connect(lg); lfo.start(t); lfo.stop(t+L+0.25);
      [[-6,0.36],[0,0.4],[7,0.34]].forEach(function(p){ var o=c.createOscillator(), v=c.createGain(); o.type='sawtooth'; o.detune.value=p[0]; o.frequency.setValueAtTime(e.f*0.985,t); o.frequency.linearRampToValueAtTime(e.f,t+a); lg.connect(o.frequency); v.gain.value=p[1]; o.connect(v); v.connect(lp); o.start(t); o.stop(t+L+0.25); }); },
    // A kettledrum: a tuned skin that sags a little in pitch, and the knock of the stick.
    timp:function(c,out,e){ var t=e.t0, D=0.5+e.len; [[1,1],[1.504,0.45],[1.99,0.22]].forEach(function(p){ var o=c.createOscillator(), g=c.createGain(); o.frequency.setValueAtTime(e.f*p[0]*1.05,t); o.frequency.exponentialRampToValueAtTime(e.f*p[0],t+0.09); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(e.vol*p[1],t+0.007); g.gain.exponentialRampToValueAtTime(0.0001,t+D/p[0]); o.connect(g); g.connect(out); o.start(t); o.stop(t+D+0.05); }); noise(c,out,t,0.06,3,'lowpass',500,0.7,e.vol*0.7); },
    // Engines winding up over len seconds and letting go: a hum that climbs, and rushing air that carries on for a while.
    warp:function(c,out,e){ var t=e.t0, L=e.len, X=4.7, o=c.createOscillator(), o2=c.createOscillator(), g=c.createGain(), lp=c.createBiquadFilter(), s=c.createBufferSource(), f=c.createBiquadFilter(), v=c.createGain(); lp.type='lowpass'; lp.frequency.setValueAtTime(160,t); lp.frequency.exponentialRampToValueAtTime(1300,t+L);
      [o,o2].forEach(function(x,i){ x.type=i?'triangle':'sawtooth'; x.detune.value=i*9; x.frequency.setValueAtTime(e.f*0.75,t); x.frequency.exponentialRampToValueAtTime(e.f*3,t+L); x.frequency.exponentialRampToValueAtTime(e.f*0.6,t+L+0.7); x.connect(lp); x.start(t); x.stop(t+L+0.9); });
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol*0.4,t+L); g.gain.linearRampToValueAtTime(0.0001,t+L+0.75); lp.connect(g); g.connect(out);
      s.buffer=noiseBuf(c,L+X+1,0); f.type='bandpass'; f.Q.value=0.7; f.frequency.setValueAtTime(260,t); f.frequency.exponentialRampToValueAtTime(2300,t+L); f.frequency.exponentialRampToValueAtTime(620,t+L+1); f.frequency.setValueAtTime(620,t+L+X-0.5); f.frequency.exponentialRampToValueAtTime(170,t+L+X+0.8);
      v.gain.setValueAtTime(0.0001,t); v.gain.linearRampToValueAtTime(e.vol*0.75,t+L); v.gain.linearRampToValueAtTime(e.vol*0.42,t+L+1); v.gain.setValueAtTime(e.vol*0.42,t+L+X-0.4); v.gain.linearRampToValueAtTime(0.0001,t+L+X+0.9); s.connect(f); f.connect(v); v.connect(out); s.start(t); },
    // Two blades of light meet: a hard crackle, a splash of high ringing, and a tearing buzz for as long as they stay locked (len).
    zap:function(c,out,e){ var t=e.t0, L=e.len, o=c.createOscillator(), m=c.createOscillator(), mg=c.createGain(), g=c.createGain(), f=c.createBiquadFilter(); noise(c,out,t,0.13,1.4,'highpass',2600,0.8,e.vol*0.9); noise(c,out,t,0.4,3,'bandpass',5200,2.5,e.vol*0.35);
      o.type='sawtooth'; o.frequency.setValueAtTime(620,t); o.frequency.exponentialRampToValueAtTime(190,t+0.09); m.type='square'; m.frequency.setValueAtTime(37,t); m.frequency.linearRampToValueAtTime(61,t+L); mg.gain.value=110; m.connect(mg); mg.connect(o.frequency); f.type='bandpass'; f.Q.value=0.7; f.frequency.setValueAtTime(2600,t); f.frequency.exponentialRampToValueAtTime(1100,t+0.2);
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol*0.8,t+0.006); g.gain.exponentialRampToValueAtTime(e.vol*0.16,t+0.13); g.gain.setValueAtTime(e.vol*0.16,t+Math.max(0.14,L-0.05)); g.gain.exponentialRampToValueAtTime(0.0001,t+L+0.12); o.connect(f); f.connect(g); g.connect(out); o.start(t); m.start(t); o.stop(t+L+0.2); m.stop(t+L+0.2); },
    // A far-off laser shot (f scales the pitch).
    bolt:function(c,out,e){ var t=e.t0, o=c.createOscillator(), g=c.createGain(), f=c.createBiquadFilter(); o.type='triangle'; o.frequency.setValueAtTime(980*e.f,t); o.frequency.exponentialRampToValueAtTime(240*e.f,t+e.len); f.type='lowpass'; f.frequency.value=2400; g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol,t+0.008); g.gain.exponentialRampToValueAtTime(0.0001,t+e.len+0.05); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t+e.len+0.1); noise(c,out,t,0.07,2,'bandpass',1800,1,e.vol*0.7); },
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
    // A songbird's chirp: a short whistle that slides between two pitches (f = [from, to] in Hz).
    chirp:function(c,out,e){ var t=e.t0, o=c.createOscillator(), g=c.createGain(); o.frequency.setValueAtTime(e.f[0],t); o.frequency.exponentialRampToValueAtTime(e.f[1],t+e.len);
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(e.vol,t+e.len*0.3); g.gain.exponentialRampToValueAtTime(0.0001,t+e.len+0.03); o.connect(g); g.connect(out); o.start(t); o.stop(t+e.len+0.05); },
    // An owl's hoot: a soft round tone that swells, then sags in pitch, with a little breath.
    hoot:function(c,out,e){ var t=e.t0, L=e.len, g=c.createGain(), lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=1100;
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol,t+Math.min(0.09,L*0.35)); g.gain.setValueAtTime(e.vol,t+L*0.55); g.gain.linearRampToValueAtTime(0.0001,t+L+0.08); g.connect(lp); lp.connect(out);
      [[1,1],[2,0.12],[3,0.05]].forEach(function(p){ var o=c.createOscillator(), v=c.createGain(); v.gain.value=p[1]; o.frequency.setValueAtTime(e.f*0.93*p[0],t); o.frequency.linearRampToValueAtTime(e.f*p[0],t+Math.min(0.08,L*0.3)); o.frequency.linearRampToValueAtTime(e.f*0.9*p[0],t+L+0.08); o.connect(v); v.connect(g); o.start(t); o.stop(t+L+0.12); });
      noise(c,g,t,L,1.2,'bandpass',e.f*1.6,1.4,0.22); },
    // A champagne cork: a short hollow tone that jumps up, and a breath of gas.
    pop:function(c,out,e){ var t=e.t0, o=c.createOscillator(), g=c.createGain(); o.frequency.setValueAtTime(260,t); o.frequency.exponentialRampToValueAtTime(980,t+0.045);
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(e.vol,t+0.006); g.gain.exponentialRampToValueAtTime(0.0001,t+0.08); o.connect(g); g.connect(out); o.start(t); o.stop(t+0.1);
      noise(c,out,t+0.02,0.5,3,'highpass',4200,0.6,e.vol*0.22); },
    // A firework far off: a low thump that rolls away, then a crackle.
    boom:function(c,out,e){ noise(c,out,e.t0,1.6,2.6,'lowpass',190,0.8,e.vol*2.2); noise(c,out,e.t0+0.45,1.1,1.6,'highpass',5200,0.7,e.vol*0.06); },
    // A wave running up a beach and sliding back, over len seconds: a deep swell, then the hiss of foam.
    surf:function(c,out,e){ var t=e.t0, L=e.len; [['lowpass',420,0.42,1.5],['bandpass',1500,0.5,0.5],['highpass',4200,0.62,0.16]].forEach(function(p){ var s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain();
      s.buffer=noiseBuf(c,L,0); f.type=p[0]; f.frequency.value=p[1]; f.Q.value=0.5; g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol*p[3],t+L*p[2]); g.gain.linearRampToValueAtTime(e.vol*p[3]*0.4,t+L*(p[2]+0.2)); g.gain.linearRampToValueAtTime(0.0001,t+L); s.connect(f); f.connect(g); g.connect(out); s.start(t); }); },
    // A camera shutter: two crisp clicks a tenth of a second apart, over a soft mechanical knock.
    shutter:function(c,out,e){ [[0,1],[0.1,0.75]].forEach(function(p){ var t=e.t0+p[0], o=c.createOscillator(), g=c.createGain(); noise(c,out,t,0.035,3.5,'bandpass',2900,1.6,e.vol*p[1]); noise(c,out,t+0.012,0.05,3,'bandpass',1250,2.2,e.vol*0.7*p[1]);
      o.frequency.setValueAtTime(210,t); o.frequency.exponentialRampToValueAtTime(110,t+0.05); g.gain.setValueAtTime(e.vol*0.45*p[1],t); g.gain.exponentialRampToValueAtTime(0.001,t+0.07); o.connect(g); g.connect(out); o.start(t); o.stop(t+0.09); }); },
    // Winding the film on: a quick run of small ratchet clicks, speeding up a little, for len seconds.
    wind:function(c,out,e){ var k=Math.max(4,Math.round(e.len*22)); for(var i=0;i<k;i++) noise(c,out,e.t0+e.len*Math.pow(i/k,0.85),0.014,4,'bandpass',i%2?3600:3000,3,e.vol*(0.6+0.4*i/k)); },
    // An alphorn: a warm brass note that slides up into place, swells a little and rounds off.
    horn:function(c,out,e){ var t=e.t0, L=e.len, g=c.createGain(), lp=c.createBiquadFilter(), up=Math.min(0.09,L*0.3); lp.type='lowpass'; lp.Q.value=0.7;
      lp.frequency.setValueAtTime(e.f*1.6,t); lp.frequency.linearRampToValueAtTime(e.f*4.2,t+up+0.08); lp.frequency.linearRampToValueAtTime(e.f*2.6,t+L+0.15);
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol*0.85,t+up); g.gain.linearRampToValueAtTime(e.vol,t+up+L*0.35); g.gain.linearRampToValueAtTime(e.vol*0.7,t+L); g.gain.linearRampToValueAtTime(0.0001,t+L+0.22); g.connect(lp); lp.connect(out);
      [[1,0.8],[2,0.5],[3,0.3],[4,0.17],[5,0.1],[6,0.05]].forEach(function(p){ var o=c.createOscillator(), v=c.createGain(); v.gain.value=p[1]; o.frequency.setValueAtTime(e.f*0.965*p[0],t); o.frequency.exponentialRampToValueAtTime(e.f*p[0],t+up); o.connect(v); v.connect(g); o.start(t); o.stop(t+L+0.25); }); },
    // A wooden flute: a breath of air, then a held tone with a little vibrato.
    flute:function(c,out,e){ var t=e.t0, L=e.len, g=c.createGain(), lfo=c.createOscillator(), lg=c.createGain(); lfo.frequency.value=5.1; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(e.f*0.005,t+Math.min(0.5,L)); lfo.connect(lg); lfo.start(t); lfo.stop(t+L+0.2);
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol,t+0.045); g.gain.linearRampToValueAtTime(e.vol*0.8,t+L*0.8); g.gain.linearRampToValueAtTime(0.0001,t+L+0.12); g.connect(out);
      [[1,1],[2,0.22],[3,0.09],[4,0.03]].forEach(function(p){ var o=c.createOscillator(), v=c.createGain(); v.gain.value=p[1]; o.frequency.value=e.f*p[0]; lg.connect(o.frequency); o.connect(v); v.connect(g); o.start(t); o.stop(t+L+0.15); });
      noise(c,out,t,0.09,1.5,'bandpass',Math.min(6000,e.f*3),1.2,e.vol*0.35); },
    // A concertina: two reeds a hair apart, softened, with the bellows swelling and closing. Holds its note.
    concertina:function(c,out,e){ var t=e.t0, L=e.len, g=c.createGain(), lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=Math.min(5200,e.f*6); lp.Q.value=0.4;
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol*0.8,t+0.04); g.gain.linearRampToValueAtTime(e.vol,t+L*0.45); g.gain.linearRampToValueAtTime(e.vol*0.7,t+L); g.gain.linearRampToValueAtTime(0.0001,t+L+0.09); lp.connect(g); g.connect(out);
      [[1,-5,0.3],[1,6,0.3],[2,3,0.1]].forEach(function(p){ var o=c.createOscillator(), v=c.createGain(); o.type='sawtooth'; o.frequency.value=e.f*p[0]; o.detune.value=p[1]; v.gain.value=p[2]; o.connect(v); v.connect(lp); o.start(t); o.stop(t+L+0.12); }); },
    // A whale far off: a round moan that climbs, holds and slides away, with its echo.
    whale:function(c,out,e){ [[0,1],[0.42,0.35],[0.84,0.14]].forEach(function(p){ var t=e.t0+p[0], L=e.len, o=c.createOscillator(), o2=c.createOscillator(), g=c.createGain(), v=c.createGain(); v.gain.value=0.18;
      [[o,1],[o2,2]].forEach(function(q){ q[0].frequency.setValueAtTime(e.f*0.8*q[1],t); q[0].frequency.exponentialRampToValueAtTime(e.f*1.06*q[1],t+L*0.32); q[0].frequency.linearRampToValueAtTime(e.f*q[1],t+L*0.55); q[0].frequency.exponentialRampToValueAtTime(e.f*0.72*q[1],t+L); q[0].start(t); q[0].stop(t+L+0.05); });
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol*p[1],t+L*0.3); g.gain.linearRampToValueAtTime(e.vol*p[1]*0.75,t+L*0.6); g.gain.linearRampToValueAtTime(0.0001,t+L); o.connect(g); o2.connect(v); v.connect(g); g.connect(out); }); },
    // An early-eighties synth: two saws a hair apart through a filter that opens and closes with each note.
    synth:function(c,out,e){ var t=e.t0, L=e.len, lp=c.createBiquadFilter(), g=c.createGain(), top=Math.min(9000,e.f*9+700); lp.type='lowpass'; lp.Q.value=3;
      lp.frequency.setValueAtTime(e.f*2,t); lp.frequency.exponentialRampToValueAtTime(top,t+0.02); lp.frequency.exponentialRampToValueAtTime(Math.max(180,e.f*1.6),t+0.12+L);
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol,t+0.008); g.gain.setValueAtTime(e.vol,t+L*0.5); g.gain.setTargetAtTime(0.0001,t+L*0.5,0.06+L*0.22); lp.connect(g); g.connect(out);
      [-7,7].forEach(function(d){ var o=c.createOscillator(), v=c.createGain(); v.gain.value=0.55; o.type='sawtooth'; o.frequency.value=e.f; o.detune.value=d; o.connect(v); v.connect(lp); o.start(t); o.stop(t+L*2+0.6); }); },
    // A string machine: three soft saws that swell in and hold for len seconds.
    strings:function(c,out,e){ var t=e.t0, L=e.len, lp=c.createBiquadFilter(), g=c.createGain(); lp.type='lowpass'; lp.frequency.value=Math.min(3200,e.f*4.5); lp.Q.value=0.6;
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol,t+Math.min(0.25,L*0.3)); g.gain.setValueAtTime(e.vol,t+L); g.gain.linearRampToValueAtTime(0.0001,t+L+0.5); lp.connect(g); g.connect(out);
      [-11,0,11].forEach(function(d){ var o=c.createOscillator(), v=c.createGain(); v.gain.value=0.4; o.type='sawtooth'; o.frequency.value=e.f; o.detune.value=d; o.connect(v); v.connect(lp); o.start(t); o.stop(t+L+0.55); }); },
    // A gated snare: a big room cut off short.
    gate:function(c,out,e){ var t=e.t0, g=c.createGain(); g.gain.setValueAtTime(1,t); g.gain.setValueAtTime(1,t+0.2); g.gain.linearRampToValueAtTime(0.0001,t+0.225); g.connect(out); DRUMS.snare(c,g,e); noise(c,g,t,0.24,0.35,'bandpass',1900,0.5,e.vol*0.6); },
    // A wah-wah guitar: a bright plucked string through a filter that opens and closes again ("wah").
    wah:function(c,out,e){ var t=e.t0, L=Math.max(0.12,e.len), bp=c.createBiquadFilter(), g=c.createGain(); bp.type='bandpass'; bp.Q.value=3.2;
      bp.frequency.setValueAtTime(420,t); bp.frequency.exponentialRampToValueAtTime(1900,t+L*0.4); bp.frequency.exponentialRampToValueAtTime(520,t+L);
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(e.vol*2,t+0.008); g.gain.setTargetAtTime(e.vol*0.9,t+0.02,0.08); g.gain.setTargetAtTime(0.0001,t+L,0.035); bp.connect(g); g.connect(out);
      [-4,4].forEach(function(d){ var o=c.createOscillator(); o.type='sawtooth'; o.frequency.value=e.f; o.detune.value=d; o.connect(bp); o.start(t); o.stop(t+L+0.3); }); },
    // A steel-string guitar, plucked with a fingertip: a short burst of noise going round and round a string-long loop (Karplus-Strong).
    // Each pitch is worked out once and kept.
    guitar:function(c,out,e){ var sr=c.sampleRate, N=Math.max(2,Math.round(sr/e.f-0.5)), len=Math.min(2.9,e.len), key=sr+'|'+N, b=STRINGS[key], s=c.createBufferSource(), g=c.createGain(), lp=c.createBiquadFilter(), body=c.createBiquadFilter();
      if(!b){ var L=Math.round(sr*3.3), i, y=0, keep=Math.pow(0.001,1/(e.f*3.4)), d, q, P=Math.round(N*0.21); b=STRINGS[key]=c.createBuffer(1,L,sr); d=b.getChannelData(0);
        for(i=0;i<N;i++){ y+=((Math.random()*2-1)-y)*0.42; d[i]=y; } q=d.slice(0,N); for(i=0;i<N;i++) d[i]=q[i]-q[(i+N-P)%N];   // plucked a fifth of the way along
        for(i=N;i<L;i++) d[i]=keep*0.5*(d[i-N]+(i>N?d[i-N-1]:d[0])); }
      s.buffer=b; s.playbackRate.value=e.f*(N+0.5)/sr; lp.type='lowpass'; lp.frequency.value=Math.min(6500,1800+e.f*5); body.type='peaking'; body.frequency.value=190; body.Q.value=1.1; body.gain.value=5;
      g.gain.setValueAtTime(e.vol*1.7,e.t0); g.gain.setValueAtTime(e.vol*1.7,e.t0+len); g.gain.linearRampToValueAtTime(0.0001,e.t0+len+0.35); s.connect(lp); lp.connect(body); body.connect(g); g.connect(out); s.start(e.t0); s.stop(e.t0+len+0.4); },
    // A surf guitar: a bright electric string through a trembling amplifier, with the splashy echo of a spring reverb.
    twang:function(c,out,e){ var t=e.t0, L=Math.max(0.16,e.len), D=L*0.55+0.35, lp=c.createBiquadFilter(), g=c.createGain(), tr=c.createGain(), lfo=c.createOscillator(), lg=c.createGain(), end=t+L+D+0.1;
      lp.type='lowpass'; lp.Q.value=1.6; lp.frequency.setValueAtTime(Math.min(7000,e.f*11+900),t); lp.frequency.exponentialRampToValueAtTime(Math.max(500,e.f*3),t+0.22); lp.frequency.exponentialRampToValueAtTime(Math.max(320,e.f*1.7),t+L+D);
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(e.vol,t+0.004); g.gain.exponentialRampToValueAtTime(Math.max(0.0002,e.vol*0.42),t+Math.min(0.3,L)); if(L>0.3) g.gain.exponentialRampToValueAtTime(Math.max(0.0002,e.vol*0.24),t+L); g.gain.exponentialRampToValueAtTime(0.0001,t+L+D);
      tr.gain.value=0.8; lfo.frequency.value=7.6; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(0.2,t+0.18); lfo.connect(lg); lg.connect(tr.gain); lfo.start(t); lfo.stop(end);
      [['sawtooth',-3,0.34],['triangle',2,0.6]].forEach(function(p){ var o=c.createOscillator(), v=c.createGain(); o.type=p[0]; o.detune.value=p[1]; o.frequency.setValueAtTime(e.f*1.012,t); o.frequency.exponentialRampToValueAtTime(e.f,t+0.05); v.gain.value=p[2]; o.connect(v); v.connect(lp); o.start(t); o.stop(end); });
      lp.connect(g); g.connect(tr); tr.connect(out); [[0.061,0.24],[0.113,0.18],[0.187,0.12],[0.29,0.07]].forEach(function(p){ var d=c.createDelay(0.5), v=c.createGain(), hp=c.createBiquadFilter(); hp.type='bandpass'; hp.frequency.value=1500; hp.Q.value=0.4; d.delayTime.value=p[0]; v.gain.value=p[1]; tr.connect(d); d.connect(hp); hp.connect(v); v.connect(out); }); },
    // Something light dropped in a pool: a slap of water, the spray falling back over len seconds, and a few bubbles.
    splash:function(c,out,e){ var t=e.t0, L=Math.max(0.6,e.len), i; noise(c,out,t,0.28,2.2,'bandpass',700,0.7,e.vol*1.4); noise(c,out,t+0.03,L,2.4,'highpass',2600,0.5,e.vol*0.5);
      for(i=0;i<5;i++){ var o=c.createOscillator(), g=c.createGain(), b=t+0.3+i*0.09+Math.random()*0.04, q=420+Math.random()*420; o.frequency.setValueAtTime(q,b); o.frequency.exponentialRampToValueAtTime(q*1.9,b+0.07); g.gain.setValueAtTime(0.0001,b); g.gain.exponentialRampToValueAtTime(e.vol*0.35,b+0.012); g.gain.exponentialRampToValueAtTime(0.0001,b+0.09); o.connect(g); g.connect(out); o.start(b); o.stop(b+0.1); } },
    // A photo put down on a table: a soft slide of paper and a small tap.
    card:function(c,out,e){ noise(c,out,e.t0,0.07,1.2,'bandpass',2400,0.8,e.vol*0.7); noise(c,out,e.t0+0.05,0.035,4,'lowpass',620,0.9,e.vol*2.2); },
    // Two glass marbles touching: a small hard click with a glassy ring, and a tiny second bounce.
    clink:function(c,out,e){ [[0,1],[0.07,0.3]].forEach(function(p){ var t=e.t0+p[0]; [[3150,1,0.05],[5230,0.6,0.035],[7900,0.35,0.02]].forEach(function(q){ var o=c.createOscillator(), g=c.createGain(); o.frequency.value=q[0];
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(e.vol*p[1]*q[1],t+0.001); g.gain.exponentialRampToValueAtTime(0.0001,t+0.004+q[2]); o.connect(g); g.connect(out); o.start(t); o.stop(t+q[2]+0.03); }); }); },
    // A marble rolling in a glass bowl for len seconds: a soft rumble that rises as it comes nearer the middle and goes round faster.
    roll:function(c,out,e){ var t=e.t0, L=Math.max(0.3,e.len), n=Math.round(c.sampleRate*L), b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0), s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain(), y=0, ph=0;
      for(var i=0;i<n;i++){ var u=i/n; ph+=(0.6+3.4*u*u)*6.2832/c.sampleRate; y+=((Math.random()*2-1)-y)*0.25; d[i]=y*(0.65+0.35*Math.sin(ph))*Math.min(1,u*8,(1-u)*20); }
      s.buffer=b; f.type='bandpass'; f.Q.value=1.4; f.frequency.setValueAtTime(420,t); f.frequency.exponentialRampToValueAtTime(1250,t+L); g.gain.value=e.vol; s.connect(f); f.connect(g); g.connect(out); s.start(t); },
    // A cello: a bowed string that swells in, with a warm wooden body and a slow vibrato that opens up on long notes.
    cello:function(c,out,e){ var t=e.t0, L=e.len, lp=c.createBiquadFilter(), body=c.createBiquadFilter(), g=c.createGain(), lfo=c.createOscillator(), lg=c.createGain(); lp.type='lowpass'; lp.frequency.value=Math.min(2600,e.f*5+500); lp.Q.value=0.4; body.type='peaking'; body.frequency.value=260; body.Q.value=1.1; body.gain.value=5;
      lfo.frequency.value=5.3; lg.gain.setValueAtTime(0,t); lg.gain.setValueAtTime(0,t+Math.min(0.18,L*0.3)); lg.gain.linearRampToValueAtTime(e.f*0.0055,t+Math.min(0.7,L*0.8)); lfo.connect(lg); lfo.start(t); lfo.stop(t+L+0.5);
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol*0.7,t+Math.min(0.09,L*0.25)); g.gain.linearRampToValueAtTime(e.vol,t+L*0.5); g.gain.linearRampToValueAtTime(e.vol*0.75,t+L*0.88); g.gain.linearRampToValueAtTime(0.0001,t+L+0.28); lp.connect(body); body.connect(g); g.connect(out);
      [[0,0.42],[4,0.26]].forEach(function(d){ var o=c.createOscillator(), v=c.createGain(); v.gain.value=d[1]; o.type='sawtooth'; o.frequency.value=e.f; o.detune.value=d[0]; lg.connect(o.frequency); o.connect(v); v.connect(lp); o.start(t); o.stop(t+L+0.32); });
      noise(c,out,t,0.07,2,'bandpass',Math.min(3000,e.f*6),1,e.vol*0.12); },
    // Dry leaves in a gust of wind: a breath of air that rises and falls over len seconds, full of small crackles.
    rustle:function(c,out,e){ var t=e.t0, L=Math.max(0.3,e.len), n=Math.round(c.sampleRate*L), b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0), s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain(), k=0;
      for(var i=0;i<n;i++){ var u=i/n, env=Math.pow(Math.sin(Math.PI*Math.pow(u,0.7)),1.5); if(Math.random()<env*90/c.sampleRate) k=0.5+Math.random()*0.5; k*=0.997; d[i]=(Math.random()*2-1)*(env*0.16+k*0.6*env); }
      s.buffer=b; f.type='bandpass'; f.frequency.setValueAtTime(1500,t); f.frequency.linearRampToValueAtTime(3400,t+L*0.45); f.frequency.linearRampToValueAtTime(1700,t+L); f.Q.value=0.6; g.gain.value=e.vol; s.connect(f); f.connect(g); g.connect(out); s.start(t); },
    // A drawbar organ through a slowly turning speaker. Holds its note.
    organ:function(c,out,e){ var t=e.t0,L=e.len,g=c.createGain(),tr=c.createGain(),lfo=c.createOscillator(),lg=c.createGain(),pg=c.createGain(); lfo.frequency.setValueAtTime(2.2,t); lfo.frequency.linearRampToValueAtTime(L>0.8?6.4:3,t+L); lg.gain.value=0.16; tr.gain.value=0.84; pg.gain.value=e.f*0.004; lfo.connect(lg); lg.connect(tr.gain); lfo.connect(pg); lfo.start(t); lfo.stop(t+L+0.1);
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol,t+0.012); g.gain.setValueAtTime(e.vol,t+L); g.gain.linearRampToValueAtTime(0.0001,t+L+0.05); g.connect(tr); tr.connect(out);
      [[0.5,0.45],[1,0.6],[1.498,0.32],[2,0.36],[3,0.16],[4,0.12]].forEach(function(p){ var o=c.createOscillator(),v=c.createGain(); o.frequency.value=e.f*p[0]; pg.connect(o.frequency); v.gain.value=p[1]*0.5; o.connect(v); v.connect(g); o.start(t); o.stop(t+L+0.1); }); noise(c,out,t,0.012,2,'highpass',2500,0.7,e.vol*0.35); },
    // A conga: f = the pitch of the skin; len under 0.1 is a slap.
    conga:function(c,out,e){ var t=e.t0,s=e.len<0.1,D=s?0.12:0.16+e.len; [[1,1],[1.6,s?0.6:0.28],[2.4,s?0.45:0.1]].forEach(function(p){ var o=c.createOscillator(),g=c.createGain(); o.frequency.setValueAtTime(e.f*p[0]*1.18,t); o.frequency.exponentialRampToValueAtTime(e.f*p[0],t+0.035); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(e.vol*p[1],t+0.002); g.gain.exponentialRampToValueAtTime(0.0001,t+D/p[0]+0.03); o.connect(g); g.connect(out); o.start(t); o.stop(t+D+0.1); }); noise(c,out,t,s?0.05:0.022,2.5,'bandpass',s?2600:1300,1,e.vol*(s?1.1:0.5)); },
    // A singing, sustained electric guitar: slides up into the note, holds, and the vibrato blooms. f may be [from, to] for a bend.
    lead:function(c,out,e){ var t=e.t0,L=e.len,f0=e.f.length?e.f[0]:e.f*0.944,f1=e.f.length?e.f[1]:e.f,pre=c.createGain(),ws=c.createWaveShaper(),lp=c.createBiquadFilter(),pk=c.createBiquadFilter(),env=c.createGain(),lfo=c.createOscillator(),lg=c.createGain(); var N=1024,cv=new Float32Array(N); for(var i=0;i<N;i++){ var x=i*2/N-1; cv[i]=Math.tanh(3.2*x)/Math.tanh(3.2); } ws.curve=cv; ws.oversample='2x';
      pk.type='peaking'; pk.frequency.value=1250; pk.Q.value=0.9; pk.gain.value=7; lp.type='lowpass'; lp.Q.value=0.7; lp.frequency.setValueAtTime(3400,t); lp.frequency.linearRampToValueAtTime(2100,t+L); pre.gain.value=0.5; lfo.frequency.value=5.4; lg.gain.setValueAtTime(0,t); lg.gain.setValueAtTime(0,t+Math.min(0.25,L*0.4)); lg.gain.linearRampToValueAtTime(f1*0.009,t+Math.min(0.9,L)); lfo.connect(lg);
      env.gain.setValueAtTime(0.0001,t); env.gain.linearRampToValueAtTime(e.vol,t+0.018); env.gain.linearRampToValueAtTime(e.vol*0.78,t+L); env.gain.linearRampToValueAtTime(0.0001,t+L+0.16);
      [['sawtooth',0.42,-3],['square',0.2,3]].forEach(function(p){ var o=c.createOscillator(),v=c.createGain(); o.type=p[0]; o.detune.value=p[2]; v.gain.value=p[1]; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+Math.min(e.f.length?0.34:0.07,L*0.5)); lg.connect(o.frequency); o.connect(v); v.connect(pre); o.start(t); o.stop(t+L+0.2); });
      pre.connect(ws); ws.connect(pk); pk.connect(lp); lp.connect(env); env.connect(out); lfo.start(t); lfo.stop(t+L+0.2); },
    // An egg shaker or the hiss of a closed cymbal.
    shaker:function(c,out,e){ noise(c,out,e.t0,0.07,1.6,'bandpass',6800,1.1,e.vol); },
    // The needle meets the record: a soft thump, then the crackle of the run-in groove for len seconds.
    needle:function(c,out,e){ var t=e.t0,o=c.createOscillator(),g=c.createGain(); o.frequency.setValueAtTime(95,t); o.frequency.exponentialRampToValueAtTime(48,t+0.12); g.gain.setValueAtTime(e.vol*2.2,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.2); o.connect(g); g.connect(out); o.start(t); o.stop(t+0.25); noise(c,out,t,0.05,2,'bandpass',900,0.8,e.vol*1.4);
      for(var k=0,x=0.1;x<e.len;k++){ noise(c,out,t+x,0.006,2,'highpass',1800+2500*Math.random(),0.8,e.vol*(0.12+0.5*Math.pow(Math.random(),4))); x+=0.02+Math.random()*0.13; } var s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain(); s.buffer=noiseBuf(c,e.len,0); f.type='lowpass'; f.frequency.value=700; v.gain.setValueAtTime(0.0001,t); v.gain.linearRampToValueAtTime(e.vol*0.05,t+0.2); v.gain.linearRampToValueAtTime(0.0001,t+e.len); s.connect(f); f.connect(v); v.connect(out); s.start(t); },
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
  // [note, start beat, length in beats] laid out bar by bar (4 beats a bar).
  function bars(list){ var out=[]; list.forEach(function(bar,i){ var at=0; bar.forEach(function(x){ out.push([x[0],i*4+at,x[1]]); at+=x[1]; }); }); return out; }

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

  // Hour count ("Chime the Hour" in Settings): after the hour tune, one strike per hour in the face's own voice
  // (STRIKE, or a face file's strike), appended after the tune. Faces whose tune counts the hour itself set ownCount.
  var OWN_COUNT={};
  var MAX_LEN={hour:45,half:20,quarter:8};   // seconds, for theme-pack faces (hour count not included)
  var STRIKE={
    covers:  {gap:0.9, fn:function(s,t){ ['C3','G3','E4'].forEach(function(nt,k){ s.note(t+k*0.03,'epiano',nt,2.2,k?0.1:0.22,k?null:'hour'); }); }}
  };
  // Cover Mosaic's Flip and Digital clocks play the Album Covers songs.
  ['covers-flip','covers-digital'].forEach(function(f){ FACES[f]=FACES.covers; STRIKE[f]=STRIKE.covers; });
  function get(face,tier,info){
    var F=FACES[face], fn=F&&F[tier]; if(!fn) return null;
    info=info||{}; if(!(info.hour>=1&&info.hour<=12)) info.hour=12; if(info.pos!==9) info.pos=3; info.count=info.count!==false;
    var seq=fn(info), st=STRIKE[face];
    // Theme-pack faces ("pack/item") are capped so a long song can't take over the room: notes past the limit are dropped.
    if(String(face).indexOf('/')>0&&seq&&seq.ev){ var cap=MAX_LEN[tier]+(tier==='hour'&&OWN_COUNT[face]?15:0);
      if(seq.dur>cap){ seq={ev:seq.ev.filter(function(e){ return e.t<cap; }),dur:cap}; } }
    if(tier==='hour'&&info.count&&st&&!OWN_COUNT[face]){
      var s=new Seq(), t0=seq.dur+0.5, i; s.ev=seq.ev.slice(); s.end=seq.dur;
      for(i=0;i<info.hour;i++) st.fn(s,t0+i*st.gap);
      seq=s.done();
    }
    return (window.NPChimes.last=seq);   // so that a scene or a face can move with the music (rockkit.js)
  }
  // One note, on context c into out, sounding at t0.
  function sound(c,out,e,t0){ var x={t0:t0,v:e.v,f:e.f,len:e.len,vol:e.vol};
    if(e.v==='jingle') jingle(c,out,x); else if(DRUMS[e.v]) DRUMS[e.v](c,out,x); else tone(c,out,x); }
  function ring(e){ return 2*(e.len||0)+3; }   // seconds after which a note has died away: longer than any voice rings

  // Plays a song. lvl: volume 0..1 (Profile > Sound); squared so the slider sounds even (half way is clearly about half as
  // loud). onStart (optional) is called as the first note sounds, for the animation; it comes a moment after the call.
  // Returns a function that stops the song with a quick fade (a new chime starting while this one still plays).
  //
  // The song is worked out ahead of time, a PIECE at a time, into finished sound (an OfflineAudioContext), and only played
  // back live. Working the notes out live is too much for a TV box while the clock animates: every moment the processor
  // falls behind is a click, and a run of them is static. The first two pieces are ready before the song starts, and the
  // rest stay up to AHEAD seconds in front.
  var PIECE=1.5, AHEAD=10;
  function play(seq,c,lvl,onStart){
    lvl=lvl==null?1:Math.max(0,Math.min(1,+lvl||0));
    var none=function(){}, begin=function(){ if(onStart) onStart(); };
    if(!seq||!c||!lvl){ begin(); return none; }
    var out=c.createGain(), stopped=false, started=false, t=0, srcs=[], k=0, wait=0, OC=window.OfflineAudioContext;
    var notes=seq.ev.filter(function(e){ return e.v; }), count=notes.reduce(function(m,e){ return Math.max(m,Math.floor(e.t/PIECE)+1); },0), ready=[];
    out.gain.value=0.5*lvl*lvl; out.connect(c.destination);
    function stop(){ if(stopped) return; stopped=true; clearTimeout(wait); out.gain.setTargetAtTime(0,c.currentTime,0.05);
      setTimeout(function(){ srcs.forEach(function(s){ try{ s.stop(); }catch(e){} }); out.disconnect(); },500); }
    function put(p){ var s=c.createBufferSource(), at=t+p.at, late=c.currentTime-at; if(late>=p.buf.duration) return;
      s.buffer=p.buf; s.connect(out); s.onended=function(){ srcs=srcs.filter(function(x){ return x!==s; }); s.disconnect(); };
      if(late>0) s.start(0,late); else s.start(at); srcs.push(s); }   // a piece that comes late joins in where the song is by now
    function start(){ started=true; t=c.currentTime+0.06; ready.forEach(put); ready=[];
      wait=setTimeout(begin,Math.min(400,Math.round((c.outputLatency||c.baseLatency||0)*1000))); }   // the sound is heard this much later
    function render(){
      if(stopped||c.state==='closed') return;
      while(k<count&&!notes.some(function(e){ return Math.floor(e.t/PIECE)===k; })) k++;
      if(k>=count){ if(!started) start(); return; }
      if(started&&k*PIECE>c.currentTime-t+AHEAD){ if(c.state==='running') setTimeout(render,500); else c.addEventListener('statechange',function on(){ c.removeEventListener('statechange',on); render(); }); return; }
      var at=k*PIECE, mine=notes.filter(function(e){ return Math.floor(e.t/PIECE)===k; }), end=mine.reduce(function(m,e){ return Math.max(m,e.t-at+ring(e)); },0), o=new OC(1,Math.ceil(end*c.sampleRate),c.sampleRate);
      mine.forEach(function(e){ sound(o,o.destination,e,e.t-at); });
      o.startRendering().then(function(buf){ if(stopped) return; k++; if(started) put({at:at,buf:buf}); else { ready.push({at:at,buf:buf}); if(ready.length>=2) start(); } render(); },failed);
    }
    function failed(){ if(!stopped&&!started){ started=true; live(notes,c,out); begin(); } }
    if(OC&&OC.prototype.startRendering&&window.Promise) render(); else failed();
    return stop;
  }
  // Browsers that can't work a song out ahead (old Safari): the notes are handed over 2 seconds before they sound. Never all
  // at once: the browser works on every note it has been given, even those still waiting, and the sound stops.
  function live(notes,c,out){
    var t=c.currentTime+0.06, i=0, timer=0, on=[], until=Date.now()+120000;
    notes=notes.slice().sort(function(a,b){ return a.t-b.t; });
    function feed(){ var now=c.currentTime;
      on=on.filter(function(n){ if(n.end>now) return true; n.out.disconnect(); return false; });
      for(;i<notes.length&&t+notes[i].t<=now+2;i++){ var e=notes[i], g; if(t+e.t<now-0.15) continue;   // too late: skip it
        g=c.createGain(); g.connect(out); on.push({out:g,end:t+e.t+ring(e)}); sound(c,g,e,t+e.t); }
      if((i>=notes.length&&!on.length)||c.state==='closed'||Date.now()>until) clearInterval(timer); }
    timer=setInterval(feed,250); feed();
  }
  // A clock face file (public/faces/<id>.js) registers its chimes: {hour, half, quarter, strike?, ownCount?}.
  function register(face,F){ if(!F) return; FACES[face]=F; if(F.strike) STRIKE[face]=F.strike; if(F.ownCount) OWN_COUNT[face]=1; }
  window.NPChimes={get:get,play:play,register:register,has:function(face){ return !!FACES[face]; },
    kit:{Seq:Seq,n:n,bars:bars,voices:Object.keys(VOICES).concat(Object.keys(DRUMS),['jingle'])}};
})();
