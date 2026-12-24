// Clock face: Ball: an atomic-era ball clock; bouncy marimba, one note per ball.
// Built-in faces; see public/faces/engine.js for the contract. 'ball' is the original dial. 'ball-flip' (ivory cards) and
// 'ball-digital' (figures made of balls that swell out of small dimples) sit on a smoked glass plate ringed by the same twelve
// balls and share its chime; on them the coral ball goes round once a minute. Pictures: tools/ball-art.html.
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

  // ---------------------------------------------------------------- Flip and Digital: a plate of 188 x 108
  var V = '.webp?v=' + encodeURIComponent(window.NP_BUILD || '');
  function url(x) { return '/themes/art/ball-' + x + V; }
  function A(x) { return 'calc(var(--art) * ' + x + ')'; }
  function pic(name, r, extra) { return '<image href="' + url(name) + '" x="' + -r + '" y="' + -r + '" width="' + r * 2 + '" height="' + r * 2 + '"' + (extra || '') + '/>'; }
  function svg(s) { return '<svg viewBox="0 0 188 108" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible" aria-hidden="true">' + s + '</svg>'; }
  var PX = [94, 135, 177, 177, 177, 135, 94, 53, 11, 11, 11, 53], PY = [11, 11, 11, 54, 97, 97, 97, 97, 97, 54, 11, 11];
  function plate() {
    return '<img class="blp" src="' + url('plate') + '" alt="" draggable="false">' + svg(PX.map(function (x, i) {
      var r = i % 3 ? 4.1 : 5.4, dx = x - 94, dy = PY[i] - 54, l = Math.hypot(dx, dy);
      return '<g transform="translate(' + x + ' ' + PY[i] + ')"><ellipse cx="1" cy="2.2" rx="' + r * 1.02 + '" ry="' + r + '" fill="#02040f" fill-opacity=".5"/><g class="blb" data-h="' + i + '" style="--bx:' + f1(dx / l * 5) + 'px;--by:' + f1(dy / l * 5) + 'px">' + pic('ivory', r) + pic('coral', r, ' class="blc"') + '</g></g>';
    }).join(''));
  }
  // The coral ball marks the seconds: it is the one at 12 at the top of the minute, then moves on a place every five seconds.
  function seconds(d) {
    var on = Math.floor(d.getSeconds() / 5);
    document.querySelectorAll('#dial .blb').forEach(function (e, i) { if (e.classList.contains('on') !== (i === on)) e.classList.toggle('on', i === on); });
  }
  // Digital: every figure is a board of 4 x 7 places. digit() only leaves a note of the number; tick() moves the balls.
  var FIG = ['0110100110011001100110010110', '0010011000100010001000100111', '0110100100010010010010001111', '1110000100010110000100011110', '1001100110011111000100010001',
    '1111100010001110000100011110', '0110100010001110100110010110', '1111000100010010001001000100', '0110100110010110100110010110', '0110100110010111000100010110'], STEP = 6.05, DX = [25.5, 54, 95.5, 124], DY = 25.5;
  function face() {
    var s = DX.map(function (x, g) {
      var b = '', i; for (i = 0; i < 28; i++) b += '<g transform="translate(' + f1(i % 4 * STEP) + ' ' + f1(Math.floor(i / 4) * STEP) + ')"><circle class="blh" r="1.05"/><g class="blk" style="transition-delay:' + ((i % 4) * 45 + Math.floor(i / 4) * 35) + 'ms">' + pic('ivory', 3.06) + '</g></g>';
      return '<g class="blg" transform="translate(' + x + ' ' + DY + ')">' + b + '</g><g data-d="' + g + '"></g>';
    }).join('');
    return svg('<g class="blw">' + s + [2, 4].map(function (y) { return '<g transform="translate(83.8 ' + f1(DY + y * STEP) + ')">' + pic('coral', 3.06) + '</g>'; }).join('') +
      '<text class="blt" data-ap="1" x="149" y="' + f1(DY + STEP * 6 + 2.8) + '"></text></g><text class="bld" data-date="1" x="94" y="80" text-anchor="middle"></text>');
  }
  function digit(v) { return '<desc>' + v + '</desc>'; }
  function board(d) {
    seconds(d);
    var G = document.querySelectorAll('#timeface .blg'), D = document.querySelectorAll('#timeface [data-d]');
    G.forEach(function (g, i) {
      var v = D[i] ? D[i].textContent : ''; if (g._v === v) return; g._v = v;
      g.querySelectorAll('.blk').forEach(function (k, j) { k.classList.toggle('on', v !== '' && FIG[+v].charAt(j) === '1'); });
    });
  }
  var PL = ['html.face-ball-flip', 'html.face-ball-digital'], F = PL[0] + ' ', D = PL[1];
  var PLATE = '.blp { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }\n.blc { opacity: 0; transition: opacity .5s; } .blb.on .blc { opacity: 1; }\n' +
    '.blb.evp { animation: blbounce .75s ease-out 1; } @keyframes blbounce { 0%, 58%, 100% { transform: none; } 30% { transform: translate(var(--bx), var(--by)) scale(1.18); } 76% { transform: translate(calc(var(--bx) * .3), calc(var(--by) * .3)) scale(1.03); } }\n' +
    PL.map(function (p) { return p + ' #aweather'; }).join(', ') + ' { color: #fff8e8; font-weight: 600; font-size: ' + A(.031) + '; max-width: 66%; }\nhtml.light .blb, html.light .blk { animation: none !important; transition: none !important; }\n';
  var FLIP = PLATE + F + '.fl { transform: scale(.8); } html.face-ball-flip.has-wx #timeface { bottom: 9%; } html.face-ball-flip.face-plate #aweather { bottom: 23%; }\n' +
    F + '.fc { color: #1a2350; font-size: ' + A(.215) + '; filter: drop-shadow(0 ' + A(.008) + ' ' + A(.01) + ' #0009); }\n' +
    F + '.fc .u, ' + F + '.fc .fu { background: linear-gradient(#fffdf6, #efe7d4); box-shadow: inset 0 ' + A(.002) + ' 0 #fff; }\n' + F + '.fc .l, ' + F + '.fc .fb { background: linear-gradient(#ddd3bd, #f1e9d7 34%, #e6dcc7); box-shadow: inset 0 ' + A(-.003) + ' 0 #b9ae97; }\n' +
    F + '.fc::after { background: #7d7768; height: ' + A(.003) + '; margin-top: ' + A(-.0015) + '; }\n' + F + '.fc.fapc { color: #fff8e8; font-size: ' + A(.05) + '; } ' + F + '.fc.fapc .u, ' + F + '.fc.fapc .fu { background: linear-gradient(#ff8b74, #f4705a); box-shadow: inset 0 ' + A(.0015) + ' 0 #ffc3b2; } ' + F + '.fc.fapc .l, ' + F + '.fc.fapc .fb { background: linear-gradient(#dd5b49, #ea6853); box-shadow: none; } ' + F + '.fc.fapc::after { background: #8f2f2a; height: ' + A(.002) + '; }\n' +
    F + '.fcol i { width: ' + A(.034) + '; height: ' + A(.034) + '; background: url(' + url('ivory') + ') 50% / 100%; box-shadow: ' + A(.002) + ' ' + A(.006) + ' ' + A(.008) + ' #000a; }\nhtml.lite.face-ball-flip .fc { filter: none; }\n';
  var DIG = PLATE + D + ':root.face-plate #timeface { inset: ' + A(.03) + '; bottom: ' + A(.03) + '; } .blw { transform-origin: 94px 24px; } ' + D + '.has-wx .blw { transform: scale(.88); } #timeface.h1 .blw { transform: translate(-14px, 0); } ' + D + '.has-wx #timeface.h1 .blw { transform: translate(-13px, 0) scale(.88); }\n' +
    '.blh { fill: #03050f; fill-opacity: .55; stroke: #cfdcff; stroke-opacity: .22; stroke-width: .22; } .blk { transform: scale(0); transition: transform .42s cubic-bezier(.3,1.5,.5,1); } .blk.on { transform: scale(1); }\n' +
    '#timeface.h1 .blg:first-of-type .blh { opacity: 0; }\n.blt { font-size: 8px; font-weight: 800; fill: #fff8e8; } .bld { font-size: 6.4px; font-weight: 700; letter-spacing: .4px; fill: #fff8e8; } ' + D + '.has-wx .bld { transform: translate(0, -7.5px); font-size: 5.8px; } ' + D + '.face-plate #aweather { bottom: 21%; }\n';
  NPFace.register('ball-flip', { dial: plate, tick: seconds, css: FLIP, chimes: chimes });
  NPFace.register('ball-digital', { dial: plate, face: face, digit: digit, tick: board, css: DIG, chimes: chimes });
})();
