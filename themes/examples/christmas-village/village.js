// Christmas Village background, as a theme pack item (pack "christmas-village", item "village").
// A paper-cut village at night, drawn in code (no images). It is the built-in Christmas Village background, moved
// into one self-contained file to show what a full scene looks like as a pack: an "own-DOM" scene that builds its
// own layers (static SVG, swaying ornaments, a canvas for snow, window glow, twinkling lights, chimney smoke,
// shooting stars, drifting clouds and Santa's flyby) in the host div the scene engine gives it.
// Snow, extras and Santa follow the profile's Christmas settings for that screen (np/am XmasSnow, XmasExtras, XmasSanta).
// License: CC0-1.0 (public domain). Original artwork by Coffee Pub.
(function () {
  'use strict';
  var XMAS={wins:[],sc:{},scene:'xmas',embers:[],deers:[],on:false,key:'',raf:0,last:0,host:null,cv:null,ctx:null,W:0,H:0,s:1,dpr:1,flakes:[],glows:[],bulbs:[],stars:[],chims:[],puffs:[],shoot:null,nextShoot:0,spr:null,snow:'normal',extras:true,nFlakes:-1,lite:false,still:false,mountEl:null};
  var XMAS_SNOW={off:0,light:0.5,normal:1,heavy:1.8};
  var CSS=".npxv { position: absolute; inset: 0; overflow: hidden; background: #03131a; }\n.npxv .xstage { position: absolute; inset: 0; will-change: transform; }\n.npxv .xstage > svg { position: absolute; inset: 0; display: block; }\n.npxv .xorn { position: absolute; transform-origin: 50% 0; animation: npxvsway 5s ease-in-out infinite alternate; will-change: transform; }\n.npxv .xorn svg { display: block; overflow: visible; }\n@keyframes npxvsway { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }\n.npxv .xsock { animation-name: npxvsock; }\n@keyframes npxvsock { from { transform: rotate(-2deg); } to { transform: rotate(2deg); } }\n.npxv .xscrim { position: absolute; inset: 0; opacity: var(--scrimo,1); background: radial-gradient(ellipse at 50% 45%, rgba(3,14,17,0.45) 0%, rgba(3,14,17,0.18) 42%, rgba(3,14,17,0) 68%); }\n.npxv canvas { position: absolute; inset: 0; width: 100%; height: 100%; }\n.npxv .xover { position: absolute; inset: 0; will-change: transform; }\n.npxv .xover > svg { position: absolute; inset: 0; display: block; }\nhtml.light .npxv * { animation: none !important; }";
  function xmasFire(){}           // (the built-in Fireside scene's fire; not used by the village)
  function xmasOverLights(){}     // (the built-in Window View's frame lights; not used by the village)
  function xrng(seed){ return function(){ seed=seed+0x6D2B79F5|0; var t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
  // Builds the scene in "village units": the short side of the screen is always 900 units, so it fits any shape.
  // Snow texture for open ground (so it doesn't read as a flat white bar): soft blue drift shadows with bright
  // crests, a few faint specks, and sparkles that glint on the canvas. Returns SVG; sparkles go into S.
  function xsnowTex(R,y0,y1,VW,S,tint){
    var o=[], f=function(n){ return Math.round(n*10)/10; }, rn=function(a,b){ return a+R()*(b-a); }, h=y1-y0, n=Math.max(2,Math.round(h/26)), i, x;
    for(i=0;i<n;i++){
      var by=y0+h*(i+0.6)/(n+0.4), amp=rn(3,7), ph=rn(0,6.3), th=rn(5,10)+h*0.02, wl=rn(140,260), top='', bot='';
      for(x=-20;x<=VW+20;x+=20){ var yy=by+Math.sin(x/wl*6.283+ph)*amp+Math.sin(x/(wl*0.37)+ph*2)*amp*0.35; top+=(x<0?'M':'L')+f(x)+' '+f(yy); bot=' L'+f(x)+' '+f(yy+th*(0.6+0.4*Math.sin(x/(wl*0.6)+ph)))+bot; }
      o.push('<path d="'+top+bot+'z" fill="'+(tint||'#a9c3d2')+'" fill-opacity="'+f(rn(0.18,0.3))+'"/>');
      o.push('<path d="'+top+'" fill="none" stroke="#ffffff" stroke-opacity=".85" stroke-width="2"/>');
    }
    for(i=0;i<Math.round(VW*h/2500);i++) o.push('<circle cx="'+f(rn(0,VW))+'" cy="'+f(rn(y0+4,y1))+'" r="'+f(rn(0.6,1.4))+'" fill="#8fa9b8" fill-opacity=".35"/>');
    for(i=0;i<Math.round(VW*h/4000);i++) S.push({x:rn(0,VW),y:rn(y0+4,y1),r:rn(0.8,1.5),w:rn(0.8,2.2),ph:rn(0,6.3),c:'w'});
    return o.join('');
  }
  var XBOFF=['#9a7a3c','#9a3f36','#4f8577','#a09684']; // unlit bulb glass; the canvas lights them
  // Twinkle: each bulb slowly brightens and dims on its own rhythm, with a rare soft sparkle.
  function xmasBulbs(c,list,t,s,spr){
    list.forEach(function(b){ var p=b.p; if(p==null) p=b.p=((b.x*12.9898+b.y*78.233)%6.283+6.283)%6.283;
      var u=0.5+0.5*Math.sin(t*(0.45+p*0.06)+p*7+b.g*2.094); u=u*u*(3-2*u); var a=0.4+0.6*u;
      var sp=Math.sin(t*(0.33+p*0.04)+p*23); if(sp>0.992) a=Math.min(1,a+(sp-0.992)*60); // a rare, soft sparkle
      var r=b.r||2.6, z=r*6.5*s; c.globalAlpha=a; c.drawImage(spr.bulb[b.c],b.x*s-z/2,b.y*s-z/2,z,z); c.globalAlpha=a*0.9; z=r*2.2*s; c.drawImage(spr.bulb[b.c],b.x*s-z/2,b.y*s-z/2,z,z); });
  }
  function xmasScene(VW,VH,opt){
    var R=xrng(1225), P=[], G=[], B=[], S=[], C=[], O=[], Wn=[];
    function rn(a,b){ return a+R()*(b-a); }
    function pick(a){ return a[(R()*a.length)|0]; }
    function f(n){ return Math.round(n*10)/10; }
    function pts(a){ return a.map(function(p){ return f(p[0])+','+f(p[1]); }).join(' '); }
    function poly(a,fill,extra){ P.push('<polygon points="'+pts(a)+'" fill="'+fill+'"'+(extra||'')+'/>'); }
    function rect(x,y,w,h,fill,extra){ P.push('<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+fill+'"'+(extra||'')+'/>'); }
    function circ(x,y,r,fill,extra){ P.push('<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+fill+'"'+(extra||'')+'/>'); }
    function shift(a,dx,dy){ return a.map(function(p){ return [p[0]+dx,p[1]+dy]; }); }
    var SH=' fill-opacity=".3"', SNOW='#eef5f6', GLASS='#ffd36e', DARKGLASS='#1d3237';
    var BULB=XBOFF;
    P.push('<rect width="'+f(VW)+'" height="'+f(VH)+'" fill="url(#xsky)"/>');
    // Stars: most are fixed and faint; some twinkle on the canvas.
    var nStar=Math.round(VW*(VH-260)/7000);
    for(var i=0;i<nStar;i++){
      var sx=rn(0,VW), sy=rn(0,VH-300), sr=rn(0.6,1.7);
      if(R()<0.22) S.push({x:sx,y:sy,r:sr*1.4,w:rn(0.6,1.8),ph:rn(0,6.3),c:'w'}); else circ(sx,sy,sr,'#fff4d8',' fill-opacity="'+f(rn(0.35,0.8))+'"');
    }
    // Moon
    var mx=VW*(VW>VH?0.69:0.74), my=Math.min(VH*0.2,190);
    circ(mx,my,120,'url(#xmoon)'); circ(mx,my,36,'#f5ebcf'); var MOON={x:mx,y:my}; circ(mx-11,my-8,7,'#e5d7b5'); circ(mx+12,my+9,5,'#e5d7b5'); circ(mx+4,my-15,3.5,'#e5d7b5');
    // Mountains: two paper layers with snowy caps.
    function range(baseY,minH,maxH,n,col,cap){
      var step=(VW+120)/n, p=[[-60,VH]], peaks=[], x=-60, prevV=[-60,baseY-rn(0.2,0.4)*maxH];
      p.push(prevV);
      for(var i=0;i<n;i++){
        var px=x+step*rn(0.35,0.65), ph=rn(minH,maxH), pk=[px,baseY-ph];
        var vx=x+step, vy=baseY-ph*rn(0.25,0.5), v=[vx,vy];
        p.push(pk); p.push(v); peaks.push([pk,prevV,v]); prevV=v; x=vx;
      }
      p.push([VW+60,VH]);
      poly(shift(p,6,5),'#000',SH); poly(p,col);
      peaks.forEach(function(q){
        var pk=q[0], L=q[1], Rr=q[2], h=Math.min(L[1],Rr[1])-pk[1], d=h*rn(0.22,0.32);
        function on(a,t){ t=Math.min(0.92,d/(a[1]-pk[1])*t); return [pk[0]+(a[0]-pk[0])*t,pk[1]+(a[1]-pk[1])*t]; }
        var r1=on(Rr,1), l1=on(L,1), cap2=[pk,r1];
        for(var j=1;j<4;j++){ var u=j/4; cap2.push([r1[0]+(l1[0]-r1[0])*u, r1[1]+(l1[1]-r1[1])*u+(j%2?-d*0.35:d*0.12)]); }
        cap2.push(l1); poly(cap2,cap);
      });
    }
    var backN=P.length; // sky, stars and moon sit behind the clouds/Santa canvas
    range(VH-150,190,330,Math.max(3,Math.round(VW/330)),'#14414a','#c8dcdf');
    range(VH-140,110,210,Math.max(4,Math.round(VW/240)),'#0e3239','#e1edef');
    // Houses: gable fronts in paper colours, snow on the roofs, warm windows.
    var BODY=['#8e2a35','#1f5a5c','#e6d5b0','#5a3a2e','#2f6b55','#a8453a','#d9c39a','#6b2430'], ROOF=['#2b1d22','#3a2a2a','#1c2f33','#4a2a2e'];
    function win(x,y,w,h,k){
      // Most windows stay lit; about a third switch on and off now and then (drawn on the canvas), a few stay dark.
      var q=R(), lit=q<0.62, tog=!lit&&q<0.94;
      rect(x,y,w,h,lit?GLASS:DARKGLASS,' stroke="#4a2c18" stroke-width="'+f(2*k)+'"');
      P.push('<path d="M'+f(x+w/2)+' '+f(y)+'v'+f(h)+'M'+f(x)+' '+f(y+h*0.5)+'h'+f(w)+'" stroke="#4a2c18" stroke-width="'+f(1.4*k)+'"/>');
      if(tog) Wn.push({x:x,y:y,w:w,h:h,k:k,on:R()<0.6});
      if(lit||tog) G.push({x:x+w/2,y:y+h/2,r:w*2.3,w:rn(0.5,1.3),ph:rn(0,6.3),win:tog?Wn.length-1:-1});
    }
    function roofSnow(x,top,w,rh,ov,k){
      var t=rh*0.3+3*k, apex=[x+w/2,top-rh-3*k], le=[x-ov-2*k,top+3], re=[x+w+ov+2*k,top+3], s=[le,apex,re], m=5, j;
      for(j=0;j<=m;j++){ var u=j/m; s.push([re[0]+(apex[0]-re[0])*u-(j?0:2*k), (re[1]+t*0.4)+((top-rh+t)-(re[1]+t*0.4))*u+(j%2?rn(2,6)*k:0)]); }
      for(j=1;j<=m;j++){ var u2=j/m; s.push([apex[0]+(le[0]-apex[0])*u2+(j===m?2*k:0), (top-rh+t)+((le[1]+t*0.4)-(top-rh+t))*u2+(j%2?rn(2,6)*k:0)]); }
      poly(s,SNOW);
    }
    var eaves=[], lastBody='';
    function house(x,base,w,h,rh,k,front){
      var body=pick(BODY); while(body===lastBody) body=pick(BODY); lastBody=body; var roof=pick(ROOF), top=base-h, ov=w*0.09;
      var roofPts=[[x-ov,top+2],[x+w/2,top-rh],[x+w+ov,top+2]];
      poly([[x+5*k,top+4*k],[x+w+5*k,top+4*k],[x+w+5*k,base],[x+5*k,base]],'#000',SH);
      poly(shift(roofPts,5*k,4*k),'#000',SH);
      if(R()<0.65){
        var cw=w*0.12, cx=x+w*rn(0.62,0.74), sy=top-rh+((cx+cw)-(x+w/2))/(w/2+ov)*(rh+2), ct=top-rh-rh*0.15;
        rect(cx,ct,cw,sy-ct+4,'#4b2f2a'); rect(cx-2*k,ct-4*k,cw+4*k,6*k,SNOW,' rx="'+f(2*k)+'"');
        C.push({x:cx+cw/2,y:ct-4*k,k:k});
      }
      rect(x,top,w,h,body); poly(roofPts,roof);
      rect(x+w*0.55,top,w*0.45,h,'#000',' fill-opacity=".12"');
      roofSnow(x,top,w,rh,ov,k);
      if(rh>30*k){ var gr=w*0.075; circ(x+w/2,top-rh*0.38,gr,GLASS,' stroke="#4a2c18" stroke-width="'+f(1.6*k)+'"'); G.push({x:x+w/2,y:top-rh*0.38,r:gr*3.2,w:rn(0.5,1.3),ph:rn(0,6.3)}); }
      var cols=w>95*k?3:2, ww=w*0.17, wh=ww*1.25, gx=(w-cols*ww)/(cols+1), dw=w*0.2, dh=Math.min(h*0.48,dw*1.8);
      var rows=h>78*k?2:1, bottomY=base-dh-2*k;
      if(rows===2){ for(var c=0;c<cols;c++) win(x+gx+c*(ww+gx),top+h*0.14,ww,wh,k); }
      win(x+gx,bottomY+dh-wh-dh*0.25,ww,wh,k); win(x+w-gx-ww,bottomY+dh-wh-dh*0.25,ww,wh,k);
      var dx=x+w/2-dw/2, dy=base-dh;
      P.push('<path d="M'+f(dx)+' '+f(base)+'V'+f(dy+dw/2)+'a'+f(dw/2)+' '+f(dw/2)+' 0 0 1 '+f(dw)+' 0V'+f(base)+'z" fill="#3b2320"/>');
      if(R()<0.92){ P.push('<circle cx="'+f(x+w/2)+'" cy="'+f(dy+dw*0.55)+'" r="'+f(dw*0.26)+'" fill="none" stroke="#2f6b45" stroke-width="'+f(3*k)+'"/>'); circ(x+w/2,dy+dw*0.55+dw*0.26,2.4*k,'#c8323c'); }
      if(front) eaves.push([[x-ov,top+2],[x+w/2,top-rh],[x+w+ov,top+2]]);
    }
    function tree(x,base,h,col,snowy){
      var w=h*0.56, i, tiers=[];
      for(i=0;i<3;i++){ var ty=base-h+i*h*0.27, by=ty+h*0.42, hw=w*(0.24+i*0.13); tiers.push([[x,ty],[x+hw,by],[x-hw,by]]); }
      rect(x-h*0.035,base-h*0.08,h*0.07,h*0.08,'#3d2a22');
      tiers.forEach(function(t){ poly(shift(t,4,3),'#000',SH); });
      tiers.forEach(function(t){
        poly(t,col); poly([t[0],t[1],[x,t[1][1]]],'#000',' fill-opacity=".14"');
        if(snowy){ var a=t[2], b=t[1], sb=[], n=5; for(var j=0;j<=n;j++){ var u=j/n; sb.push([a[0]+(b[0]-a[0])*u, a[1]-2-(j%2?3:0)]); } sb.push([b[0],b[1]+1]); sb.push([a[0],a[1]+1]); poly(sb,SNOW,' fill-opacity=".9"'); }
      });
    }
    // Back hill, then the back row (smaller) with the church.
    var hb=VH-188;
    var backHill='M-20 '+f(hb)+' Q'+f(VW*0.25)+' '+f(hb-24)+' '+f(VW*0.5)+' '+f(hb+4)+' T'+f(VW+20)+' '+f(hb-6)+' V'+f(VH)+' H-20z';
    P.push('<path d="'+backHill+'" fill="#000" fill-opacity=".25" transform="translate(0,-5)"/><path d="'+backHill+'" fill="#cddfe2"/>');
    var chx=VW*(VW>VH?0.61:0.66), chb=VH-158;
    var x=-20+rn(0,30);
    while(x<VW+20){
      var k=0.6, w=rn(70,110)*k, gap=rn(8,30);
      if(x+w>chx-200 && x<chx+95){ x=chx+95; continue; }
      if(R()<0.35){ tree(x+w/2,VH-150+rn(-6,4),rn(60,90),pick(['#1d4d43','#2a6a58','#245a4d']),true); x+=w*0.7+gap; continue; }
      house(x,VH-150+rn(-6,4),w,rn(55,85)*k,rn(28,48)*k,k,false); x+=w+gap;
    }
    // Church: tall steeple against the mountains.
    (function(){
      var k=1, nw=120, nh=70, top=chb-nh, rh=44, tw=36, tx=chx-tw/2, tt=chb-150, sp=tt-120;
      poly([[chx-nw/2+6,top+5],[chx+nw/2+6,top+5],[chx+nw/2+6,chb],[chx-nw/2+6,chb]],'#000',SH);
      rect(chx-nw/2,top,nw,nh,'#e4d6b8'); poly([[chx-nw/2-8,top+2],[chx,top-rh],[chx+nw/2+8,top+2]],'#2b1d22');
      roofSnow(chx-nw/2,top,nw,rh,8,1);
      rect(chx+6,top,nw/2-6,nh,'#000',' fill-opacity=".1"');
      [-1,1].forEach(function(sd){ var wx=chx+sd*38-6; P.push('<path d="M'+f(wx)+' '+f(chb-12)+'v-26a6 6 0 0 1 12 0v26z" fill="'+GLASS+'" stroke="#4a2c18" stroke-width="1.6"/>'); G.push({x:wx+6,y:chb-26,r:26,w:rn(0.4,0.9),ph:rn(0,6.3)}); });
      poly([[tx+5,tt+4],[tx+tw+5,tt+4],[tx+tw+5,chb],[tx+5,chb]],'#000',SH);
      rect(tx,tt,tw,chb-tt,'#efe3c8'); rect(chx,tt,tw/2,chb-tt,'#000',' fill-opacity=".1"');
      poly([[tx-6,tt+2],[chx,sp],[tx+tw+6,tt+2]],'#3a2a2e'); poly([[chx,sp],[tx+tw+6,tt+2],[chx,tt+2]],'#000',' fill-opacity=".2"');
      poly([[chx,sp-2],[chx-7,sp+28],[chx-3,sp+24],[chx,sp+34],[chx+3,sp+22],[chx+7,sp+26]],SNOW);
      poly([[tx-8,tt+4],[tx+tw+8,tt+4],[tx+tw+6,tt-3],[tx-6,tt-3]],SNOW);
      rect(chx-1.6,sp-26,3.2,26,'#d9a54a'); rect(chx-8,sp-19,16,3.2,'#d9a54a');
      P.push('<path d="M'+f(chx-7)+' '+f(tt+38)+'v-16a7 7 0 0 1 14 0v16z" fill="'+GLASS+'" stroke="#4a2c18" stroke-width="1.6"/>'); G.push({x:chx,y:tt+28,r:30,w:0.5,ph:1});
      circ(chx,tt+70,8,GLASS,' stroke="#4a2c18" stroke-width="1.6"'); G.push({x:chx,y:tt+70,r:24,w:0.7,ph:2});
      P.push('<path d="M'+f(chx-9)+' '+f(chb)+'v-20a9 9 0 0 1 18 0v20z" fill="#3b2320"/>');
    })();
    // Town tree beside the church, a wreath over the church door and lights along its roof.
    var KV=xkit(321);
    KV.xtree(chx-140,VH-150,170,true);
    KV.wreath(chx,chb-36,9,false);
    KV.lights([chx-68,chb-68],[chx-18,chb-102],3,12); KV.lights([chx+18,chb-102],[chx+68,chb-68],3,12);
    P.push(KV.P.join('')); KV.B.forEach(function(b){ B.push(b); }); KV.G.forEach(function(g){ G.push(g); });
    // Front hill and the front row.
    var hf=VH-112;
    var frontHill='M-20 '+f(hf)+' Q'+f(VW*0.2)+' '+f(hf+14)+' '+f(VW*0.42)+' '+f(hf-6)+' T'+f(VW+20)+' '+f(hf+4)+' V'+f(VH)+' H-20z';
    P.push('<path d="'+frontHill+'" fill="#000" fill-opacity=".25" transform="translate(0,-5)"/><path d="'+frontHill+'" fill="#dceaec"/>');
    P.push(xsnowTex(R,hf+16,VH-60,VW,S));
    x=-40+rn(0,40);
    var fr=[];
    while(x<VW+40){
      var w2=rn(85,130), gap2=rn(18,46);
      if(R()<0.22){ tree(x+30,VH-50,rn(95,130),pick(['#1d4d43','#2a6a58','#3c7f69']),true); x+=60+gap2; continue; }
      house(x,VH-52+rn(-4,4),w2,rn(62,100),rn(34,56),1,true); x+=w2+gap2;
    }
    // String lights: between neighbouring front houses, and along some rooflines.
    function lights(a,b,sag){
      var n=Math.max(4,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/16)), mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2+sag;
      P.push('<path d="M'+f(a[0])+' '+f(a[1])+'Q'+f(mx)+' '+f(my)+' '+f(b[0])+' '+f(b[1])+'" fill="none" stroke="#14120f" stroke-opacity=".7" stroke-width="1.3"/>');
      for(var j=1;j<n;j++){ var u=j/n, bx=(1-u)*(1-u)*a[0]+2*u*(1-u)*mx+u*u*b[0], by=(1-u)*(1-u)*a[1]+2*u*(1-u)*my+u*u*b[1]+3, c=BULB[(j+B.length)%4];
        circ(bx,by,2.6,c); B.push({x:bx,y:by,c:(j+B.length)%4,g:j%3}); }
    }
    for(i=0;i<eaves.length-1;i++){ var ea=eaves[i][2], eb=eaves[i+1][0]; if(eb[0]-ea[0]<90 && eb[0]>ea[0]) lights([ea[0]-4,ea[1]+6],[eb[0]+4,eb[1]+6],rn(14,24)); }
    eaves.forEach(function(e){ if(R()<0.75){ lights([e[0][0]+4,e[0][1]+2],[e[1][0],e[1][1]+4],2); lights([e[1][0],e[1][1]+4],[e[2][0]-4,e[2][1]+2],2); } });
    // Foreground snow bank, with big paper trees at the edges.
    var fb=VH-58;
    var bank='M-20 '+f(fb)+' C'+f(VW*0.15)+' '+f(fb-18)+' '+f(VW*0.3)+' '+f(fb+12)+' '+f(VW*0.5)+' '+f(fb-2)+' S'+f(VW*0.85)+' '+f(fb-16)+' '+f(VW+20)+' '+f(fb+2)+' V'+f(VH)+' H-20z';
    P.push('<path d="'+bank+'" fill="#000" fill-opacity=".22" transform="translate(0,-6)"/><path d="'+bank+'" fill="#f1f7f8"/>');
    P.push(xsnowTex(R,fb+14,VH+4,VW,S));
    var FG=['#1d4d43','#b23a3e','#9fc2a6','#e9dcc0','#2a6a58','#7a2a33'];
    [[0.015,230],[0.07,170],[0.115,120],[0.885,130],[0.93,190],[0.985,250]].forEach(function(t,j){ tree(VW*t[0],VH+6,t[1]*Math.min(1,VH/900+0.15),FG[(j*2+1)%FG.length],j%2===0); });
    // Gold flecks near the corners.
    for(i=0;i<26;i++){ var side=i%2, bx2=side?VW-rn(0,VW*0.3):rn(0,VW*0.3), by2=rn(60,VH*0.5); if(R()<0.35) S.push({x:bx2,y:by2,r:rn(2,4),w:rn(0.5,1.2),ph:rn(0,6.3),c:'g'}); else circ(bx2,by2,rn(1.5,4.5),'#e2b25c',' fill-opacity="'+f(rn(0.5,0.9))+'"'); }
    // Pine branches across the top corners, with hanging ornaments.
    var NEEDLE=['#1c4d40','#26614f','#357761','#4a8c72'], npaths=['','','',''], stems='';
    function branch(x0,y0,ang,len,nl,depth,dir){
      var px=x0, py=y0, a=ang, steps=Math.round(len/9), pts2=[[px,py]];
      for(var j=0;j<steps;j++){
        var u=j/steps; a+=dir*0.006; px+=Math.cos(a)*9; py+=Math.sin(a)*9; pts2.push([px,py]);
        var L=nl*(u<0.85?1:(1-u)/0.15*0.7+0.3)*rn(0.8,1.1);
        [-1,1].forEach(function(sd){ var na=a+sd*rn(0.6,1.0), ci=(R()*4)|0; npaths[ci]+='M'+f(px)+' '+f(py)+'l'+f(Math.cos(na)*L)+' '+f(Math.sin(na)*L); });
        if(depth<1 && j>4 && j%7===0 && u<0.7) branch(px,py,a+dir*rn(0.5,0.8)*(R()<0.5?-1:1),len*rn(0.3,0.45),nl*0.8,depth+1,dir);
        if(depth===0 && u>0.3 && u<0.85 && j%Math.max(5,Math.round(steps/3.2))===0) O.push({x:px,y:py+4,len:rn(30,110),r:rn(13,22),t:R()<0.2?'star':'ball',c:pick(['#d8a24a','#b52f3b','#efe2c4','#3d8c86','#d8a24a','#b52f3b'])});
      }
      stems+='<polyline points="'+pts(pts2)+'" fill="none" stroke="#3a2a22" stroke-width="'+(depth?3:5)+'" stroke-linecap="round"/>';
    }
    var bl=Math.min(420,VW*0.3);
    if(!(opt&&opt.window)){
    branch(-30,-10,0.34,bl,44,0,1); branch(-30,70,0.08,bl*0.7,36,0,1); branch(40,-30,1.05,bl*0.5,36,0,-1);
    branch(VW+30,-10,Math.PI-0.34,bl,44,0,-1); branch(VW+30,80,Math.PI-0.1,bl*0.7,36,0,-1); branch(VW-40,-30,Math.PI-1.05,bl*0.5,36,0,1);
    P.push(stems);
    npaths.forEach(function(d,j){ P.push('<path d="'+d+'" stroke="'+NEEDLE[j]+'" stroke-width="3.2" stroke-linecap="round" fill="none"/>'); });
    }
    var CL=[]; for(i=0;i<Math.max(3,Math.round(VW/380));i++) CL.push({x:rn(0,VW),y:rn(VH*0.08,Math.min(VH*0.4,VH-420)),w:rn(180,320),v:rn(3,7),seed:i});
    return {back:P.slice(0,backN).join(''),svg:P.slice(backN).join(''),glows:G,bulbs:B,stars:S,chims:C,orn:O,wins:Wn,moon:MOON,clouds:CL,santa:true};
  }
  // ---- Window View: the whole screen is a paned window looking out on the snowy village; frost in the corners ----
  function xkit(seed){
    var K={R:xrng(seed),P:[],G:[],B:[],S:[],C:[],O:[],Wn:[]};
    K.rn=function(a,b){ return a+K.R()*(b-a); };
    K.f=function(n){ return Math.round(n*10)/10; };
    K.pts=function(a){ return a.map(function(p){ return K.f(p[0])+','+K.f(p[1]); }).join(' '); };
    K.poly=function(a,fill,extra){ K.P.push('<polygon points="'+K.pts(a)+'" fill="'+fill+'"'+(extra||'')+'/>'); };
    K.rect=function(x,y,w,h,fill,extra){ K.P.push('<rect x="'+K.f(x)+'" y="'+K.f(y)+'" width="'+K.f(w)+'" height="'+K.f(h)+'" fill="'+fill+'"'+(extra||'')+'/>'); };
    K.circ=function(x,y,r,fill,extra){ K.P.push('<circle cx="'+K.f(x)+'" cy="'+K.f(y)+'" r="'+K.f(r)+'" fill="'+fill+'"'+(extra||'')+'/>'); };
    K.shift=function(a,dx,dy){ return a.map(function(p){ return [p[0]+dx,p[1]+dy]; }); };
    // Paper-cut pine: stacked tiers with a fold shadow, optional snow along each tier.
    K.tree=function(x,base,h,col,snowy,tiers){
      var n=tiers||3, w=h*0.56, i, T=[];
      for(i=0;i<n;i++){ var ty=base-h+i*h*(0.8/n), by=ty+h*(1.25/n), hw=w*(0.22+i*(0.4/n)); T.push([[x,ty],[x+hw,by],[x-hw,by]]); }
      K.rect(x-h*0.035,base-h*0.08,h*0.07,h*0.08,'#3d2a22');
      T.forEach(function(t){ K.poly(K.shift(t,4,3),'#000',' fill-opacity=".3"'); });
      T.forEach(function(t){
        K.poly(t,col); K.poly([t[0],t[1],[x,t[1][1]]],'#000',' fill-opacity=".14"');
        if(snowy){ var a=t[2], b=t[1], sb=[]; for(var j=0;j<=5;j++){ var u=j/5; sb.push([a[0]+(b[0]-a[0])*u, a[1]-2-(j%2?3:0)]); } sb.push([b[0],b[1]+1]); sb.push([a[0],a[1]+1]); K.poly(sb,'#eef5f6',' fill-opacity=".9"'); }
      });
      return T;
    };
    K.star=function(cx,cy,r,fill){ var p=[]; for(var i=0;i<10;i++){ var a=-Math.PI/2+i*Math.PI/5, rr=i%2?r*0.45:r; p.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr]); } K.poly(p,fill); };
    // Pine garland: needles along a sagging curve, with string-light bulbs.
    K.garland=function(a,b,sag,nl,bulbs){
      var NE=['#1c4d40','#26614f','#357761','#4a8c72'], np=['','','',''], n=Math.max(6,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/7)), mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2+sag*2;
      for(var j=0;j<=n;j++){ var u=j/n, px=(1-u)*(1-u)*a[0]+2*u*(1-u)*mx+u*u*b[0], py=(1-u)*(1-u)*a[1]+2*u*(1-u)*my+u*u*b[1];
        for(var q=0,nq=Math.max(3,Math.round(nl/5));q<nq;q++){ var na=K.rn(0,6.283), L=nl*K.rn(0.6,1.1); np[(K.R()*4)|0]+='M'+K.f(px)+' '+K.f(py)+'l'+K.f(Math.cos(na)*L)+' '+K.f(Math.sin(na)*L*0.7); }
        if(bulbs && j%3===1){ var c=(j/3|0)%4; var br=Math.max(2.8,nl*0.2); K.circ(px,py+nl*0.4,br,XBOFF[c]); K.B.push({x:px,y:py+nl*0.4,c:c,g:j%3,r:br}); } }
      np.forEach(function(d,i){ K.P.push('<path d="'+d+'" stroke="'+NE[i]+'" stroke-width="'+K.f(Math.max(3,nl*0.2))+'" stroke-linecap="round" fill="none"/>'); });
    };
    // String lights on a sagging wire (bulbs twinkle on the canvas).
    K.lights=function(a,b,sag,sp){
      var n=Math.max(3,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/(sp||15))), mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2+sag;
      K.P.push('<path d="M'+K.f(a[0])+' '+K.f(a[1])+'Q'+K.f(mx)+' '+K.f(my)+' '+K.f(b[0])+' '+K.f(b[1])+'" fill="none" stroke="#14120f" stroke-opacity=".7" stroke-width="1.3"/>');
      for(var j=1;j<n;j++){ var u=j/n, bx=(1-u)*(1-u)*a[0]+2*u*(1-u)*mx+u*u*b[0], by=(1-u)*(1-u)*a[1]+2*u*(1-u)*my+u*u*b[1]+3, c=(j+K.B.length)%4;
        K.circ(bx,by,2.6,XBOFF[c]); K.B.push({x:bx,y:by,c:c,g:j%3}); }
    };
    K.bow=function(x,y,r,col){ col=col||'#c8323c';
      K.P.push('<g fill="'+col+'"><path d="M'+K.f(x)+' '+K.f(y)+'l'+K.f(-r*0.35)+' '+K.f(r*1.1)+'l'+K.f(r*0.2)+' '+K.f(-r*0.15)+'l'+K.f(r*0.12)+' '+K.f(r*0.2)+'z"/><path d="M'+K.f(x)+' '+K.f(y)+'l'+K.f(r*0.35)+' '+K.f(r*1.1)+'l'+K.f(-r*0.2)+' '+K.f(-r*0.15)+'l'+K.f(-r*0.12)+' '+K.f(r*0.2)+'z"/>'+
        '<ellipse cx="'+K.f(x-r*0.45)+'" cy="'+K.f(y-r*0.1)+'" rx="'+K.f(r*0.5)+'" ry="'+K.f(r*0.3)+'" transform="rotate(-20 '+K.f(x-r*0.45)+' '+K.f(y-r*0.1)+')"/><ellipse cx="'+K.f(x+r*0.45)+'" cy="'+K.f(y-r*0.1)+'" rx="'+K.f(r*0.5)+'" ry="'+K.f(r*0.3)+'" transform="rotate(20 '+K.f(x+r*0.45)+' '+K.f(y-r*0.1)+')"/>'+
        '<circle cx="'+K.f(x)+'" cy="'+K.f(y)+'" r="'+K.f(r*0.2)+'"/></g><circle cx="'+K.f(x)+'" cy="'+K.f(y)+'" r="'+K.f(r*0.2)+'" fill="#000" fill-opacity=".2"/>');
    };
    // Wreath: a ring of needles with berries, a red bow and (optionally) lights.
    K.wreath=function(cx,cy,r,lit){
      var NE=['#1c4d40','#26614f','#357761','#14402f'], np=['','','',''], n=Math.max(24,Math.round(r*3));
      K.P.push('<circle cx="'+K.f(cx+2)+'" cy="'+K.f(cy+3)+'" r="'+K.f(r*0.85)+'" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="'+K.f(r*0.45)+'"/><circle cx="'+K.f(cx)+'" cy="'+K.f(cy)+'" r="'+K.f(r*0.85)+'" fill="none" stroke="#1c4d40" stroke-width="'+K.f(r*0.42)+'"/>');
      for(var j=0;j<n;j++){ var a=j/n*6.283, rr=r*K.rn(0.68,1.0), px=cx+Math.cos(a)*rr, py=cy+Math.sin(a)*rr, na=a+K.rn(-1.2,1.2)+1.57, L=r*K.rn(0.2,0.32); np[(K.R()*4)|0]+='M'+K.f(px)+' '+K.f(py)+'l'+K.f(Math.cos(na)*L)+' '+K.f(Math.sin(na)*L); }
      np.forEach(function(d,i){ K.P.push('<path d="'+d+'" stroke="'+NE[i]+'" stroke-width="'+K.f(Math.max(1.4,r*0.07))+'" stroke-linecap="round" fill="none"/>'); });
      for(j=0;j<9;j++){ var b=j/9*6.283+0.3; for(var q=0;q<3;q++) K.circ(cx+Math.cos(b)*r*0.85+K.rn(-1,1)*r*0.08,cy+Math.sin(b)*r*0.85+K.rn(-1,1)*r*0.08,Math.max(1.2,r*0.06),'#c8323c'); }
      var nb=Math.max(10,Math.round(r/6)); if(lit) for(j=0;j<nb;j++){ var b2=j/nb*6.283, c=j%4, bx=cx+Math.cos(b2)*r*0.95, by=cy+Math.sin(b2)*r*0.95, br=Math.max(1.6,r*0.05); K.circ(bx,by,br,XBOFF[c]); K.B.push({x:bx,y:by,c:c,g:j%3,r:br}); }
      K.bow(cx,cy+r*0.8,r*0.42);
    };
    // A fully dressed tree: sawtooth tiers, bead garlands, ornaments, candy canes, lots of lights and a glowing star.
    K.xtree=function(x,base,h,snowy){
      var q=h/540, n=6, w=h*0.62, T=[], i, j, OC=['#b52f3b','#d8a24a','#efe2c4','#3d8c86','#c8323c','#e9b84f'];
      K.rect(x-h*0.04,base-h*0.16,h*0.08,h*0.16,'#3d2a22');
      for(i=0;i<n;i++){ var ty=base-h+i*h*(0.78/n), by=ty+h*(1.3/n), hw=w*(0.16+i*(0.36/n)), pts=[[x,ty]];
        for(j=0;j<=8;j++){ var u=j/8; pts.push([x+hw-2*hw*u, by-(j%2?h*0.025:0)]); } T.push({p:pts,ty:ty,by:by,hw:hw}); }
      T.forEach(function(t){ K.poly(K.shift(t.p,5*q+2,4*q+2),'#000',' fill-opacity=".3"'); });
      T.forEach(function(t,ti){
        K.poly(t.p,ti%2?'#1f5a4a':'#226352'); K.poly([[x,t.ty],[x+t.hw,t.by],[x,t.by]],'#000',' fill-opacity=".13"');
        if(snowy){ var sb=[]; for(j=0;j<=6;j++){ var u=j/6; sb.push([x-t.hw+2*t.hw*u, t.by-3-(j%2?4:0)]); } sb.push([x+t.hw,t.by+1]); sb.push([x-t.hw,t.by+1]); K.poly(sb,'#eef5f6',' fill-opacity=".9"'); }
      });
      T.forEach(function(t,ti){
        var yb=t.by-h*0.03, hw=t.hw*0.92;
        K.P.push('<path d="M'+K.f(x-hw)+' '+K.f(yb-h*0.06)+' Q'+K.f(x)+' '+K.f(yb+h*0.02)+' '+K.f(x+hw)+' '+K.f(yb-h*0.1)+'" stroke="#e9b84f" stroke-width="'+K.f(3.2*q+1)+'" stroke-dasharray="0.1 '+K.f(7*q+3)+'" stroke-linecap="round" fill="none"/>');
        if(ti%2) K.P.push('<path d="M'+K.f(x-hw*0.8)+' '+K.f(yb-h*0.11)+' Q'+K.f(x)+' '+K.f(yb-h*0.03)+' '+K.f(x+hw*0.85)+' '+K.f(yb-h*0.07)+'" stroke="#c8323c" stroke-width="'+K.f(3*q+1)+'" stroke-dasharray="0.1 '+K.f(6*q+3)+'" stroke-linecap="round" fill="none"/>');
        var no=2+Math.round(ti*1.3); for(j=0;j<no;j++){ var u=(j+0.5)/no, ox=x-hw+2*hw*u, oy=t.by-K.rn(h*0.03,h*0.11)*(1-Math.abs(u-0.5)*0.8), orr=K.rn(5,9)*q+2, oc=OC[(j+ti*2)%OC.length];
          if((j+ti)%5===3){ K.P.push('<path d="M'+K.f(ox)+' '+K.f(oy+orr*1.6)+'V'+K.f(oy)+'a'+K.f(orr*0.5)+' '+K.f(orr*0.5)+' 0 0 0 '+K.f(-orr)+' 0" stroke="#f3ece0" stroke-width="'+K.f(orr*0.45)+'" fill="none" stroke-linecap="round"/><path d="M'+K.f(ox)+' '+K.f(oy+orr*1.6)+'V'+K.f(oy)+'a'+K.f(orr*0.5)+' '+K.f(orr*0.5)+' 0 0 0 '+K.f(-orr)+' 0" stroke="#c8323c" stroke-width="'+K.f(orr*0.45)+'" stroke-dasharray="'+K.f(orr*0.3)+' '+K.f(orr*0.3)+'" fill="none"/>'); continue; }
          K.circ(ox+1.5,oy+2,orr,'#000',' fill-opacity=".25"'); K.circ(ox,oy,orr,oc); K.circ(ox-orr*0.35,oy-orr*0.35,orr*0.28,'#fff',' fill-opacity=".5"'); K.rect(ox-orr*0.3,oy-orr-2.5*q,orr*0.6,3*q+1,'#c9a04f'); }
        var nb=4+ti*3; for(var r2=0;r2<2;r2++) for(j=0;j<nb;j++){ var u2=(j+0.5)/nb, bx=x-hw*(r2?0.75:0.95)+2*hw*(r2?0.75:0.95)*u2, by2=t.by-h*(r2?0.1:0.035)-Math.sin(u2*Math.PI)*h*0.02*(r2?-1:1), c=(j+ti+r2)%4;
          K.circ(bx,by2,2.2*q+1.2,XBOFF[c]); K.B.push({x:bx,y:by2,c:c,g:(j+r2)%3,r:2.2*q+1.2}); }
      });
      var sy=base-h-8*q; K.G.push({x:x,y:sy,r:90*q+20,w:0.9,ph:1}); K.star(x,sy,30*q+6,'#e9b84f'); K.star(x+3*q,sy+2*q,(30*q+6)*0.5,'#ffe7a0');
      K.bow(x,base-h*0.55,12*q+4);
    };
    K.out=function(extra){ var o={svg:K.P.join(''),glows:K.G,bulbs:K.B,stars:K.S,chims:K.C,orn:K.O,wins:K.Wn}; for(var k in extra) o[k]=extra[k]; return o; };
    return K;
  }
  // ---- Fireside: a cozy room at night, fire crackling, stockings on the mantel, tree in the corner, snow at the window ----
  // Reindeer silhouette (100x100 box, facing right).
  var XDEER='M18 56C18 46 28 42 42 42L66 42C70 42 73 40 75 36L79 26C80 22 84 20 88 22L95 26C97 28 96 31 93 31L88 31L85 41C83 48 80 53 76 55L76 80L72 80L70 60L62 60L60 80L56 80L56 60L36 60L33 80L29 80L29 62L25 80L21 80L23 59C20 58 18 57 18 56Z'+
    'M84 22L80 12L74 8L76 6L81 10L80 2L83 2L84 11L90 6L91 8L85 14L86 21Z M20 50L14 44L16 42L22 47Z';
  function xmasOrnament(o,VW,VH){
    var bw=o.r*2+8, bh=o.len+o.r*2+12, cx=bw/2, cy=o.len+o.r+5, inner;
    if(o.t==='stocking'){
      var r=o.r, L=o.len; bw=r*3.4; bh=L+r*3.4; cx=bw/2;
      inner='<path d="M'+(cx-r*0.5)+' '+(L+r*0.5)+'V'+(L+r*2.3)+'q0 '+(r*0.7)+' '+(r*0.7)+' '+(r*0.7)+'H'+(cx+r*1.1)+'q'+(r*0.5)+' 0 '+(r*0.5)+' '+(-r*0.45)+'q0 '+(-r*0.45)+' '+(-r*0.5)+' '+(-r*0.45)+'H'+(cx+r*0.5)+'V'+(L+r*0.5)+'z" fill="'+o.c+'"/>'+
        '<rect x="'+(cx)+'" y="'+(L+r*0.5)+'" width="'+(r*0.5)+'" height="'+(r*2.2)+'" fill="#000" fill-opacity=".14"/>'+
        '<rect x="'+(cx-r*0.5)+'" y="'+(L+r*1.5)+'" width="'+(r)+'" height="'+(r*0.28)+'" fill="#efe2c4" fill-opacity=".85"/>'+
        '<rect x="'+(cx-r*0.68)+'" y="'+(L)+'" width="'+(r*1.36)+'" height="'+(r*0.62)+'" rx="'+(r*0.18)+'" fill="#f3ece0"/>';
      var st0='left:'+((o.x-bw/2)/VW*100).toFixed(3)+'%;top:'+(o.y/VH*100).toFixed(3)+'%;width:'+(bw/VW*100).toFixed(3)+'%;height:'+(bh/VH*100).toFixed(3)+'%;animation-duration:'+(5+Math.random()*3).toFixed(2)+'s;animation-delay:-'+(Math.random()*6).toFixed(2)+'s';
      return '<div class="xorn xsock" style="'+st0+'"><svg viewBox="0 0 '+bw+' '+bh+'" width="100%" height="100%"><line x1="'+cx+'" y1="0" x2="'+cx+'" y2="'+L+'" stroke="#d8c08a" stroke-width="1.5"/>'+inner+'</svg></div>';
    }
    if(o.t==='star'){
      var p=[]; for(var i=0;i<10;i++){ var a=-Math.PI/2+i*Math.PI/5, rr=i%2?o.r*0.45:o.r*1.05; p.push((cx+Math.cos(a)*rr).toFixed(1)+','+(cy+Math.sin(a)*rr).toFixed(1)); }
      inner='<polygon points="'+p.join(' ')+'" fill="'+o.c+'"/><polygon points="'+p.join(' ')+'" fill="#000" fill-opacity=".15" transform="translate(2,2)" style="mix-blend-mode:multiply"/>';
    } else {
      inner='<circle cx="'+cx+'" cy="'+cy+'" r="'+o.r+'" fill="'+o.c+'"/><path d="M'+(cx)+' '+(cy-o.r)+'a'+o.r+' '+o.r+' 0 0 1 0 '+(o.r*2)+'z" fill="#000" fill-opacity=".14"/>'+
        '<circle cx="'+(cx-o.r*0.35)+'" cy="'+(cy-o.r*0.35)+'" r="'+(o.r*0.22)+'" fill="#fff" fill-opacity=".45"/>'+
        '<rect x="'+(cx-o.r*0.28)+'" y="'+(cy-o.r-5)+'" width="'+(o.r*0.56)+'" height="7" rx="1.5" fill="#c9a04f"/>';
    }
    var st='left:'+((o.x-bw/2)/VW*100).toFixed(3)+'%;top:'+(o.y/VH*100).toFixed(3)+'%;width:'+(bw/VW*100).toFixed(3)+'%;height:'+(bh/VH*100).toFixed(3)+'%;'+
      'animation-duration:'+(4+Math.random()*3).toFixed(2)+'s;animation-delay:-'+(Math.random()*6).toFixed(2)+'s';
    return '<div class="xorn" style="'+st+'"><svg viewBox="0 0 '+bw+' '+bh+'" width="100%" height="100%"><line x1="'+cx+'" y1="0" x2="'+cx+'" y2="'+(cy-o.r-4)+'" stroke="#d8c08a" stroke-width="1.2"/>'+inner+'</svg></div>';
  }
  // Aurora curtain strip: brightest near the bottom, green fading to violet at the top.
  function xmasStrip(){
    var c=document.createElement('canvas'); c.width=2; c.height=128; var g=c.getContext('2d'), gr=g.createLinearGradient(0,0,0,128);
    gr.addColorStop(0,'rgba(150,90,220,0)'); gr.addColorStop(0.35,'rgba(120,120,230,0.25)'); gr.addColorStop(0.75,'rgba(70,240,170,0.8)'); gr.addColorStop(0.9,'rgba(110,255,190,1)'); gr.addColorStop(1,'rgba(110,255,190,0)');
    g.fillStyle=gr; g.fillRect(0,0,2,128); return c;
  }
  function xmasSprite(col,a0,mid){
    var c=document.createElement('canvas'); c.width=c.height=64; var g=c.getContext('2d'), gr=g.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,col.replace('A',a0)); gr.addColorStop(0.4,col.replace('A',a0*(mid||0.45))); gr.addColorStop(1,col.replace('A',0));
    g.fillStyle=gr; g.fillRect(0,0,64,64); return c;
  }
  function xmasBuild(){
    var host=XMAS.mountEl; if(!host) return;
    var W=window.innerWidth, H=window.innerHeight, s=Math.min(W,H)/900, VW=W/s, VH=H/s;
    var sc=xmasScene(VW,VH);
    var vb='<svg viewBox="0 0 '+VW.toFixed(1)+' '+VH.toFixed(1)+'" width="100%" height="100%" preserveAspectRatio="none">';
    var defs='<defs><linearGradient id="xsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03131a"/><stop offset="0.55" stop-color="#0a2a31"/><stop offset="1" stop-color="#18494d"/></linearGradient>'+
      '<radialGradient id="xmoon"><stop offset="0" stop-color="#f7ecd0" stop-opacity=".35"/><stop offset="1" stop-color="#f7ecd0" stop-opacity="0"/></radialGradient>'+(sc.defs||'')+'</defs>';
    host.innerHTML='<div class="xstage">'+(sc.back?vb+defs+sc.back+'</svg><canvas class="xback"></canvas>':'')+vb+(sc.back?'':defs)+
      sc.svg+'</svg>'+sc.orn.map(function(o){ return xmasOrnament(o,VW,VH); }).join('')+'</div><div class="xscrim"></div><canvas class="xfront"></canvas>'+(sc.over?'<div class="xover">'+vb+'<defs>'+sc.overDefs+'</defs>'+sc.over+'</svg></div><canvas class="xlights"></canvas>':'');
    XMAS.sc=sc; XMAS.embers=[]; XMAS.deers=[]; XMAS.santa=null; XMAS.cloudSpr=null; XMAS.nextDeer=performance.now()/1000+8+Math.random()*20;
    XMAS.bctx=null; if(sc.back){ var bc=host.querySelector('canvas.xback'), bd=Math.min(window.devicePixelRatio||1,1); bc.width=Math.round(W*bd); bc.height=Math.round(H*bd); XMAS.bctx=bc.getContext('2d'); XMAS.bdpr=bd; }
    XMAS.W=W; XMAS.H=H; XMAS.s=s; XMAS.dpr=Math.min(window.devicePixelRatio||1, XMAS.lite?1:1.5);
    XMAS.lctx=null; if(sc.over){ var lc=host.querySelector('canvas.xlights'); lc.width=Math.round(W*XMAS.dpr); lc.height=Math.round(H*XMAS.dpr); XMAS.lctx=lc.getContext('2d'); }
    XMAS.cv=host.querySelector('canvas.xfront'); XMAS.cv.width=Math.round(W*XMAS.dpr); XMAS.cv.height=Math.round(H*XMAS.dpr); XMAS.ctx=XMAS.cv.getContext('2d');
    XMAS.glows=sc.glows; XMAS.bulbs=sc.bulbs; XMAS.stars=sc.stars; XMAS.puffs=[]; XMAS.wins=[]; XMAS.shoot=null;
    var now=performance.now()/1000;
    XMAS.wins=sc.wins.map(function(w){ return {x:w.x,y:w.y,w:w.w,h:w.h,k:w.k,on:w.on,fade:w.on?1:0,next:now+4+Math.random()*40}; });
    // Most chimneys smoke steadily (already mid-plume when the scene appears); the rest puff now and then.
    XMAS.chims=sc.chims.map(function(c,i){ var steady=(i%5)<3, n=steady?now:now+2+Math.random()*14; return {x:c.x,y:c.y,k:c.k,steady:steady,next:n,until:steady?Infinity:n+6+Math.random()*6,emit:0}; });
    XMAS.chims.forEach(function(ch){ if(!ch.steady) return; for(var a=0;a<7;a+=0.65){ var p=xmasPuff(ch); p.age=a; p.x+=p.vx*a; p.y+=p.vy*a; if(a<p.life) XMAS.puffs.push(p); } });
    XMAS.nextShoot=now+6+Math.random()*14;
    if(!XMAS.spr){ var b=['rgba(255,211,107,A)','rgba(255,90,79,A)','rgba(143,230,207,A)','rgba(255,241,201,A)'];
      XMAS.spr={glow:xmasSprite('rgba(255,190,90,A)',0.9),star:xmasSprite('rgba(255,246,222,A)',1),gold:xmasSprite('rgba(236,190,100,A)',1),smoke:xmasSprite('rgba(222,232,234,A)',1,0.75),fire:xmasSprite('rgba(255,140,50,A)',0.9,0.4),ember:xmasSprite('rgba(255,170,70,A)',1,0.5),deer:(typeof Path2D!=='undefined')?new Path2D(XDEER):null,aur:xmasStrip(),bulb:b.map(function(c){ return xmasSprite(c,1); })}; }
    XMAS.nFlakes=-1; xmasFlakes(); XMAS.host=host;
  }
  function xmasFlakes(){
    var s=XMAS.s, sb=XMAS.sc&&XMAS.sc.snowBox, bx=sb?{x:sb.x*s,y:sb.y*s,w:sb.w*s,h:sb.h*s}:{x:0,y:0,w:XMAS.W,h:XMAS.H}; XMAS.box=bx;
    var W=bx.w, H=bx.h, n=Math.round(Math.min(260,Math.max(sb?50:0,W*H/8000))*(XMAS_SNOW[XMAS.snow]||0)*(XMAS.lite?0.5:1));
    if(n===XMAS.nFlakes) return; XMAS.nFlakes=n; XMAS.flakes=[];
    for(var i=0;i<n;i++){
      var q=Math.random(), L=q<0.45?0:(q<0.8?1:2);
      XMAS.flakes.push({L:L,x:bx.x+Math.random()*W,y:bx.y+Math.random()*H,r:[[0.8,1.6],[1.6,2.6],[2.8,4.4]][L].reduce(function(a,b){ return a+Math.random()*(b-a); })*s,
        vy:[[18,30],[35,55],[60,90]][L].reduce(function(a,b){ return a+Math.random()*(b-a); })*s,amp:(6+Math.random()*14)*s,w:0.3+Math.random()*0.8,ph:Math.random()*6.3});
    }
  }
  function xmasPuff(ch){ var s=XMAS.s; return {x:(ch.x+(Math.random()-0.5)*3)*s,y:ch.y*s,k:ch.k,age:0,life:6.5+Math.random()*2,vx:(5+Math.random()*6)*s,vy:-(11+Math.random()*5)*s*ch.k}; }
  function xmasDraw(t,dt){
    var c=XMAS.ctx, W=XMAS.W, H=XMAS.H, s=XMAS.s, spr=XMAS.spr, i, a, z;
    c.setTransform(XMAS.dpr,0,0,XMAS.dpr,0,0); c.clearRect(0,0,W,H);
    c.globalCompositeOperation='lighter';
    XMAS.stars.forEach(function(st){ a=0.5+0.5*Math.sin(t*st.w+st.ph); c.globalAlpha=0.15+0.7*a*a; z=st.r*s*(st.c==='g'?5:6); c.drawImage(st.c==='g'?spr.gold:spr.star,st.x*s-z/2,st.y*s-z/2,z,z); });
    XMAS.wins.forEach(function(w){
      if(t>w.next){ w.on=!w.on; w.next=t+(w.on?25+Math.random()*65:12+Math.random()*45); }
      w.fade=Math.max(0,Math.min(1,w.fade+(w.on?dt:-dt)/1.4));
    });
    XMAS.glows.forEach(function(g){ var m=(g.win>=0&&g.win!=null)?XMAS.wins[g.win].fade:1; if(!m) return; c.globalAlpha=g.fire?0.45+0.12*Math.sin(t*7.3)+0.08*Math.sin(t*13.1):m*Math.max(0,0.5+0.1*Math.sin(t*g.w+g.ph)+0.06*Math.sin(t*g.w*3.1+g.ph*2)+(g.fast?0.12*Math.sin(t*23+g.ph):0)); z=g.r*s*2; c.drawImage(spr.glow,g.x*s-z/2,g.y*s-z/2,z,z); });
    c.globalCompositeOperation='source-over';
    // Window panes that switch on and off: warm glass fades in over the dark pane, with the frame bars on top.
    XMAS.wins.forEach(function(w){ if(!w.fade) return; var x=w.x*s, y=w.y*s, ww=w.w*s, hh=w.h*s, k=w.k*s;
      c.globalAlpha=w.fade; c.fillStyle='#ffd36e'; c.fillRect(x+k,y+k,ww-2*k,hh-2*k);
      c.fillStyle='#4a2c18'; c.fillRect(x+ww/2-0.7*k,y,1.4*k,hh); c.fillRect(x,y+hh/2-0.7*k,ww,1.4*k); });
    c.globalCompositeOperation='lighter';
    xmasBulbs(c,XMAS.bulbs,t,s,spr);
    c.globalCompositeOperation='source-over';
    if(XMAS.extras){
      XMAS.chims.forEach(function(ch){
        if(t>ch.until){ ch.next=t+10+Math.random()*22; ch.until=ch.next+6+Math.random()*6; }
        if(t>ch.next && t<ch.until && t>ch.emit && XMAS.puffs.length<(XMAS.lite?50:100)){ ch.emit=t+0.55+Math.random()*0.3; XMAS.puffs.push(xmasPuff(ch)); }
      });
      for(i=XMAS.puffs.length-1;i>=0;i--){ var p=XMAS.puffs[i]; p.age+=dt; if(p.age>p.life){ XMAS.puffs.splice(i,1); continue; }
        p.x+=p.vx*dt; p.y+=p.vy*dt; z=(8+p.age*6.5)*s*p.k*2; c.globalAlpha=0.55*(1-p.age/p.life)*Math.min(1,p.age*1.5); c.drawImage(spr.smoke,p.x-z/2,p.y-z/2,z,z); }
      if(!XMAS.shoot && !XMAS.sc.noShoot && t>XMAS.nextShoot){ XMAS.shoot={x:W*(0.25+Math.random()*0.5),y:H*(0.05+Math.random()*0.2),d:Math.random()<0.5?-1:1,a:0.3+Math.random()*0.25,v:900*s,life:0.8+Math.random()*0.4,age:0}; XMAS.nextShoot=t+18+Math.random()*24; }
      var sh=XMAS.shoot;
      if(sh){ sh.age+=dt; if(sh.age>sh.life) XMAS.shoot=null; else {
        var hx=sh.x+sh.d*Math.cos(sh.a)*sh.v*sh.age, hy=sh.y+Math.sin(sh.a)*sh.v*sh.age, ln=Math.min(160*s,sh.v*sh.age), tx=hx-sh.d*Math.cos(sh.a)*ln, ty=hy-Math.sin(sh.a)*ln;
        var gr=c.createLinearGradient(hx,hy,tx,ty); gr.addColorStop(0,'rgba(255,248,225,0.95)'); gr.addColorStop(1,'rgba(255,248,225,0)');
        c.globalAlpha=Math.min(1,(sh.life-sh.age)*4); c.strokeStyle=gr; c.lineWidth=2*s; c.lineCap='round'; c.beginPath(); c.moveTo(hx,hy); c.lineTo(tx,ty); c.stroke(); } }
    }
    xmasFire(c,t,dt);
    xmasDeer(c,t,dt);
    var fl=XMAS.flakes, wind=12*s, bx=XMAS.box, x0=bx.x-6, x1=bx.x+bx.w+6, y0=bx.y-6, y1=bx.y+bx.h+6;
    if(XMAS.sc.snowBox){ c.save(); c.beginPath(); c.rect(bx.x,bx.y,bx.w,bx.h); c.clip(); }
    c.fillStyle='#ffffff';
    for(var L=0;L<3;L++){
      c.globalAlpha=[0.5,0.72,0.9][L]; c.beginPath();
      for(i=0;i<fl.length;i++){ var k=fl[i]; if(k.L!==L) continue;
        k.y+=k.vy*dt; k.x+=(wind*(L+1)/2+Math.cos(t*k.w+k.ph)*k.amp*k.w)*dt;
        if(k.y>y1){ k.y=y0; k.x=bx.x+Math.random()*bx.w; } if(k.x>x1) k.x=x0; else if(k.x<x0) k.x=x1;
        c.moveTo(k.x+k.r,k.y); c.arc(k.x,k.y,k.r,0,6.2832); }
      c.fill();
    }
    if(XMAS.sc.snowBox) c.restore();
    c.globalAlpha=1;
    if(XMAS.bctx) xmasBack(t,dt);
    if(XMAS.lctx) xmasOverLights(t);
  }
  // Window View: halos for the lights, wreath and candles that sit on the window frame (above the glass and snow).
  function xmasDeer(c,t,dt){
    var D=XMAS.sc.deer; if(!D||!XMAS.extras||!XMAS.spr.deer) return; var s=XMAS.s, W=XMAS.W;
    if(!XMAS.deers.length && t>XMAS.nextDeer){ var dir=Math.random()<0.5?1:-1, n=1+((Math.random()*3)|0), sp=(14+Math.random()*8)*s;
      for(var i=0;i<n;i++) XMAS.deers.push({x:dir>0?-60*s-i*70*s:W+60*s+i*70*s,d:dir,v:sp,ph:Math.random()*6}); XMAS.nextDeer=t+40+Math.random()*50; }
    c.fillStyle='#0b1f26'; c.globalAlpha=0.92;
    for(var j=XMAS.deers.length-1;j>=0;j--){ var r=XMAS.deers[j]; r.x+=r.d*r.v*dt;
      if((r.d>0&&r.x>W+80*s)||(r.d<0&&r.x<-80*s)){ XMAS.deers.splice(j,1); continue; }
      var ux=r.x/s, gi=Math.max(0,Math.min(D.ridge.length-1,Math.round(ux/10))), gy=D.ridge[gi]*s, sc=0.42*s, bob=Math.sin(t*4+r.ph)*0.8*s;
      c.save(); c.translate(r.x,gy+bob+1*s); c.scale(r.d*sc,sc); c.translate(-50,-80); c.fill(XMAS.spr.deer); c.restore(); }
    c.globalAlpha=1;
  }
  // The back canvas (between the sky and the land): moon glow, drifting clouds, the aurora, and Santa's flyby.
  function xmasBack(t,dt){
    var c=XMAS.bctx, s=XMAS.s, W=XMAS.W, H=XMAS.H, sc=XMAS.sc, z;
    c.setTransform(XMAS.bdpr,0,0,XMAS.bdpr,0,0); c.clearRect(0,0,W,H);
    if(sc.moon){ c.globalCompositeOperation='lighter'; c.globalAlpha=0.32+0.1*Math.sin(t*0.45)+0.04*Math.sin(t*1.3); z=(300+24*Math.sin(t*0.45))*s; c.drawImage(XMAS.spr.star,sc.moon.x*s-z/2,sc.moon.y*s-z/2,z,z); c.globalCompositeOperation='source-over'; }
    if(sc.clouds){ if(!XMAS.cloudSpr) XMAS.cloudSpr=xmasCloud(); var cs=XMAS.cloudSpr, VW=W/s;
      sc.clouds.forEach(function(cl){ cl.x+=cl.v*dt; if(cl.x>VW+cl.w) cl.x=-cl.w; var near=sc.moon?Math.max(0,1-Math.hypot(cl.x-sc.moon.x,cl.y-sc.moon.y)/400):0;
        c.globalAlpha=0.55+0.3*near; c.drawImage(cs[cl.seed%cs.length],(cl.x-cl.w/2)*s,(cl.y-cl.w*0.22)*s,cl.w*s,cl.w*0.44*s); }); c.globalAlpha=1; }
    if(sc.aurora) xmasAurora(t);
    if(sc.santa) xmasSanta(c,t,dt);
  }
  // Soft paper clouds: overlapping puffs, moonlit on top.
  function xmasCloud(){
    var out=[]; for(var v=0;v<3;v++){ var c=document.createElement('canvas'); c.width=256; c.height=112; var g=c.getContext('2d'), P=[];
      for(var i=0;i<7;i++){ var u=i/6; P.push([30+u*196+(Math.random()-0.5)*16, 70-Math.sin(u*Math.PI)*28+(Math.random()-0.5)*8, 18+Math.sin(u*Math.PI)*22+Math.random()*6]); }
      g.fillStyle='#4f7178'; P.forEach(function(p){ g.beginPath(); g.arc(p[0],p[1]-3,p[2],0,6.283); g.fill(); });
      g.fillStyle='#2a4a52'; P.forEach(function(p){ g.beginPath(); g.arc(p[0],p[1]+2,p[2],0,6.283); g.fill(); }); g.fillRect(30,70,196,14);
      out.push(c); } return out;
  }
  // Santa: sleigh and four reindeer cross the sky on the chosen schedule (and once on load with ?santa=1).
  var XSANTA={off:0,'60':60,'30':30,'15':15}, XSANTA_TEST=false, XSANTA_SLOT=-1;
  var XSLEIGH='M5 40L70 40C80 40 85 34 85 28L89 28C89 38 81 46 70 46L10 46C6 46 4 44 5 40Z M10 38L14 18L30 18L34 26L62 26C66 26 68 30 66 38Z M30 20C29 10 33 3 40 3C46 3 49 8 46 12L51 15L45 26L32 26Z M13 20C9 12 15 5 21 7C28 5 31 13 27 20Z';
  function xmasSanta(c,t,dt){
    var s=XMAS.s, W=XMAS.W, sc=XMAS.sc, every=XSANTA[XMAS.santaEvery]||0;
    if(!XMAS.santa){
      var n=new Date(), slot=every?Math.floor((n.getHours()*60+n.getMinutes())/every):-1, go=false;
      if(XSANTA_TEST){ XSANTA_TEST=false; go=true; }
      if(every && slot!==XSANTA_SLOT){ if(XSANTA_SLOT>=0 && n.getMinutes()%every===0) go=true; XSANTA_SLOT=slot; }
      if(go && XMAS.spr.deer){ var dir=Math.random()<0.5?1:-1; XMAS.santa={age:0,life:16,d:dir,y:(sc.moon?sc.moon.y+10:(sc.santaY||250))*s}; XMAS.trail=[]; }
      if(!XMAS.santa) return;
    }
    var S=XMAS.santa; S.age+=dt; if(S.age>S.life){ XMAS.santa=null; XMAS.trail=[]; return; }
    var u=S.age/S.life, span=W+700*s, x=S.d>0?-350*s+span*u:W+350*s-span*u, y=S.y-70*s*Math.sin(Math.PI*u)+30*s, k=0.85*s;
    // Gold sparkle trail behind the sleigh
    if(Math.random()<dt*30) XMAS.trail.push({x:x-S.d*10*s,y:y+12*s,age:0});
    c.globalCompositeOperation='lighter';
    for(var i=XMAS.trail.length-1;i>=0;i--){ var p=XMAS.trail[i]; p.age+=dt; if(p.age>1.6){ XMAS.trail.splice(i,1); continue; } p.y+=10*s*dt; c.globalAlpha=0.8*(1-p.age/1.6); var z=(6+p.age*4)*s; c.drawImage(XMAS.spr.gold,p.x-z/2,p.y-z/2,z,z); }
    c.globalCompositeOperation='source-over'; c.globalAlpha=1;
    c.save(); c.translate(x,y); c.scale(S.d,1);
    // Team level with the sleigh's front (deer body ~ sleigh dash height), gently rising toward the lead deer.
    var reins=[[49*k,19*k]];
    for(var r=0;r<4;r++){ var rx=(110+r*52)*k, ry=(22+Math.sin(t*9+r*1.3)*3-r*3)*k; reins.push([rx+13.5*k,ry-6.5*k]);
      c.save(); c.translate(rx,ry); c.scale(0.55*k,0.55*k); c.translate(-50,-60);
      c.lineWidth=4; c.strokeStyle='rgba(255,226,170,0.5)'; c.stroke(XMAS.spr.deer); c.fillStyle='#120b0c'; c.fill(XMAS.spr.deer); c.restore();
      if(r===3){ c.globalCompositeOperation='lighter'; c.globalAlpha=0.6+0.4*Math.sin(t*6); var nz=18*s; c.drawImage(XMAS.spr.bulb[1],rx+24.5*k-nz/2,ry-17*k-nz/2,nz,nz); c.globalCompositeOperation='source-over'; c.globalAlpha=1; } }
    // Reins: from the sleigh's dash through each reindeer's harness, drawn over them.
    c.strokeStyle='rgba(255,226,170,0.75)'; c.lineWidth=1.3*s; c.beginPath(); reins.forEach(function(p,i){ if(i) c.lineTo(p[0],p[1]); else c.moveTo(p[0],p[1]); }); c.stroke();
    c.fillStyle='rgba(255,226,170,0.9)'; for(var hi=1;hi<reins.length;hi++){ c.beginPath(); c.arc(reins[hi][0],reins[hi][1],1.6*s,0,6.283); c.fill(); }
    if(!XMAS.spr.sleigh) XMAS.spr.sleigh=new Path2D(XSLEIGH);
    c.save(); c.scale(k,k); c.translate(-40,-10); c.lineWidth=3; c.strokeStyle='rgba(255,226,170,0.45)'; c.stroke(XMAS.spr.sleigh); c.fillStyle='#120b0c'; c.fill(XMAS.spr.sleigh); c.restore();
    c.restore(); c.globalAlpha=1;
  }
  function xmasAurora(t){
    var c=XMAS.bctx, s=XMAS.s, W=XMAS.W, H=XMAS.H, step=(XMAS.lite?12:6)*s, st=XMAS.spr.aur;
    c.globalCompositeOperation='lighter';
    var bands=[{y:0.3,a:46,h:230,al:0.75,f:0.0021,w:0.11,o:0},{y:0.44,a:34,h:170,al:0.55,f:0.0033,w:-0.08,o:2},{y:0.2,a:28,h:150,al:0.22,f:0.0015,w:0.06,o:4}];
    bands.forEach(function(b){
      for(var x=0;x<W;x+=step){ var ux=x/s, env=Math.sin(Math.PI*Math.min(1,Math.max(0,(x/W)*1.05-0.02)));
        var yb=(Math.min(H,900/ (H>W?0.62:1))*b.y)*s/s*(H>W?0.7:1)+b.a*s*Math.sin(ux*b.f+t*b.w+b.o)+b.a*0.5*s*Math.sin(ux*b.f*2.7-t*b.w*1.7+b.o*2);
        var hh=b.h*s*(0.75+0.25*Math.sin(ux*0.006+t*0.2+b.o)), al=b.al*env*(0.6+0.4*Math.sin(ux*0.012-t*0.35+b.o*3))*(0.85+0.15*Math.sin(ux*0.05+t*1.3));
        if(al<=0.01) continue; c.globalAlpha=al; c.drawImage(st,x,yb*1-hh,step+1,hh);
      }
    });
    c.globalCompositeOperation='source-over'; c.globalAlpha=1;
  }
  function xmasFrame(ts){
    XMAS.raf=requestAnimationFrame(xmasFrame);
    if(ts-XMAS.last<1000/(XMAS.lite?18:30)-2) return;
    var dt=XMAS.last?Math.min(0.1,(ts-XMAS.last)/1000):0; XMAS.last=ts;
    if(XMAS.still){ // Light mode: run a few seconds in one go (so the snow is spread out), keep that frame and stop
      cancelAnimationFrame(XMAS.raf); XMAS.raf=0;
      for(var i=0;i<30;i++) xmasDraw(20+i*0.2,0.2);
      return;
    }
    xmasDraw(ts/1000,dt);
  }
  function cfg(o){ var d=o.d||{}, k=o.key==='np'?'np':'am';
    XMAS.snow=XMAS_SNOW[d[k+'XmasSnow']]!=null?d[k+'XmasSnow']:'normal'; XMAS.extras=d[k+'XmasExtras']!==false;
    XMAS.santaEvery=XSANTA[d[k+'XmasSanta']]?String(d[k+'XmasSanta']):'off'; XMAS.lite=!!o.lite; XMAS.still=!!o.still; }
  NPScene.register('christmas-village/village', {
    mount: function (host, o) {
      if (!document.getElementById('npxv-css')) { var st=document.createElement('style'); st.id='npxv-css'; st.textContent=CSS; document.head.appendChild(st); }
      host.classList.add('npxv'); XMAS.mountEl=host; XMAS.on=true; XMAS.key=o.key; cfg(o);
      xmasBuild(); XMAS.last=0; XMAS.raf=requestAnimationFrame(xmasFrame);
    },
    update: function (o) { cfg(o); xmasFlakes(); if (!XMAS.extras) { XMAS.puffs=[]; XMAS.deers=[]; } },
    unmount: function () { if (XMAS.raf) cancelAnimationFrame(XMAS.raf); XMAS.raf=0; XMAS.on=false; if (XMAS.mountEl) XMAS.mountEl.innerHTML=''; XMAS.mountEl=null; XMAS.host=null; }
  });
})();
