from lib import *
import lib,sys
fresh(); S=lib.S; R=random.Random(5)
wal=lambda n,st,a='#2a1409',b='#7a4320',sc=2.2,rough=.38:mat(n,a,rough,bump=.12,scale=sc,stretch=st,col2=b,contrast=.24,coat=.25)
PV=wal('wv',(5,5,.28)); PH=wal('wh',(.28,5,5),'#36190b','#91542a'); PC=wal('wc',(5,5,.3),'#36190b','#8c4f26')
AL=mat('alu','#cfcac2',.27,1,bump=.05,scale=30,stretch=(.05,8,8),vary=.12); DK=mat('dark','#0b0a0a',.35); BLK=mat('blk','#141210',.5); CHR=mat('chr','#e8e4dc',.12,1); RUB=mat('rub','#171413',.8)
CONE=mat('cone','#1a1715',.75,bump=.2,scale=20); GR=mat('grille','#241a14',.95,bump=.9,scale=60,vary=.35); BRS=mat('brass','#c9954a',.25,1)
FL=mat('shag','#8a3410',.95,bump=1,scale=14,col2='#d8722a',contrast=.18,dist=.2)
# room: wall of vertical boards with grooves
x=-19
while x<19:
    w=R.choice([1.5,1.9,2.4]); k=R.uniform(-.02,.02); box(x+.04,x+w-.04,.0+k,.5,-1,27,mat('wv%d'%R.randrange(4),['#25110a','#2c150a','#201009','#301809'][R.randrange(4)],.36,bump=.12,scale=1.9,stretch=(5,5,.26),col2=['#6d3a1b','#7d4522','#633417','#874d28'][R.randrange(4)],contrast=.24,coat=.25),.05); x+=w
box(-20,20,.3,.4,-1,21,DK,0); box(-20,20,-.25,.2,-1,.8,PH,.08)
# floor
n=220; xs=np.linspace(-22,22,n); ys=np.linspace(-20,.4,120); rs=np.random.RandomState(3); Z=rs.rand(120,n)*.32; mesh([(xs[j],ys[i],-.1+Z[i,j]) for i in range(120) for j in range(n)],[(i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j) for i in range(119) for j in range(n-1)],FL,True)
# sideboard
T=6.0; X=10.6; Y0,Y1=-4.6,-.3
box(-X,X,Y0,Y1,T-.35,T,PH,.08); box(-X,X,Y0,Y1,1.3,1.6,PH,.08)
for q in (-X,-3.7,3.5,X-.35): box(q,q+.35,Y0+.02,Y1,1.5,T-.2,PC,.05)
box(-X,X,Y1-.1,Y1,1.4,T,BLK,0)
for q in (-X+1,X-1):
    for y in (Y0+.6,Y1-.6): lathe([(0,0),(.13,0),(.24,1.5),(0,1.5)],PC,(q,y,-.1),n=24)
# record spines
PAL=['#a8321c','#d9822b','#e8c27a','#254b4a','#1c2a44','#6b1f24','#ece0c8','#38301f','#7c8a4a','#15130f','#c45a2c','#4a2a55','#b8b0a0']
def lps(a,b,z,y=Y0+.35,h=3.35):
    x=a
    while x<b-.12:
        t=R.uniform(.06,.15); c=R.choice(PAL); hh=h*R.uniform(.965,1); l=R.uniform(-.03,.03); box(x,x+t*.92,y+R.uniform(-.08,.08),y+3,z,z+hh,mat('lp'+c,c,.55,vary=.1),.012,1); x+=t
        if R.random()<.02: x+=.25
lps(-X+.45,-3.8,1.62); lps(3.95,X-.4,1.62)
# centre bay: amber glass door with glow
box(-3.3,3.45,Y0+.25,Y0+.4,1.65,T-.4,PC,.04)
for i in range(26): box(-3.2+i*.255,-3.05+i*.255,Y0+.14,Y0+.3,1.72,T-.45,PC,.05)
lathe([(0,0),(.16,.0),(.2,.18),(0,.2)],BRS,(.1,Y0+.14,3.6),(math.pi/2,0,0),32)
# receiver
rx0,rx1,rz=-3.1,4.3,T+.12; H=2.3; ry=Y0+.7
box(rx0-.18,rx0,ry-.05,Y1-.4,rz-.05,rz+H+.12,PC,.05); box(rx1,rx1+.18,ry-.05,Y1-.4,rz-.05,rz+H+.12,PC,.05); box(rx0,rx1,ry+.1,Y1-.4,rz+H,rz+H+.1,PH,.03); box(rx0,rx1,ry,ry+.3,rz,rz+H,AL,.04)
W0,W1,Z0,Z1=rx0+.25,rx1-1.75,rz+1.2,rz+H-.18; box(W0-.05,W1+.05,ry-.04,ry+.1,Z0-.05,Z1+.05,CHR,.03); box(W0,W1,ry-.06,ry+.05,Z0,Z1,mat('glass','#041a20',.1,emit=.0),.01)
TEAL=mat('teal','#5ff0e0',.5,emit=5); AMB=mat('amb','#ffb45a',.5,emit=6); RED=mat('red','#ff4a1c',.5,emit=9)
box(W0+.02,W1-.02,ry-.055,ry-.05,Z0+.02,Z1-.02,mat('back','#0d6a74',.5,emit=.55),0)
Sx=W0+1.9
for i in range(56):
    x=Sx+.1+i*(W1-Sx-.2)/55; box(x-.006,x+.006,ry-.075,ry-.07,Z0+.36,Z0+(.58 if i%5==0 else .48),TEAL,0)
    if i%2==0: box(x-.006,x+.006,ry-.075,ry-.07,Z0+(.13 if i%4 else .1),Z0+.22,AMB,0)
box(Sx+.1,W1-.1,ry-.075,ry-.07,Z0+.34,Z0+.352,TEAL,0); box(Sx+.1,W1-.1,ry-.075,ry-.07,Z0+.22,Z0+.232,AMB,0); box(Sx+1.62,Sx+1.65,ry-.085,ry-.08,Z0+.05,Z1-.05,RED,0)
MET=[]
for k in range(2):   # meters
    x=W0+.1+k*.92; box(x,x+.8,ry-.07,ry-.06,Z0+.1,Z1-.1,mat('mface','#ff9a3c',.5,emit=.9),.01)
    for j in range(9): a=math.radians(140-j*12.5); tube([(x+.4+.42*math.cos(a),ry-.08,Z0+.14+.42*math.sin(a)),(x+.4+.48*math.cos(a),ry-.08,Z0+.14+.48*math.sin(a))],.007,DK if j<6 else mat('r2','#b01808',.5))
    MET.append((x+.4,ry-.09,Z0+.14,.44))
def knob(x,z,r,y=ry): lathe([(r*1.12,0),(r*1.12,.05),(r,.06),(r*.96,.32*r/.3+.05),(r*.85,.36*r/.3+.05),(0,.36*r/.3+.05)],AL,(x,y,z),(math.pi/2,0,0),72,rf=lambda t,z:1+(.018*math.cos(36*t) if .07<z else 0)); tube([(x,y-.36*r/.3-.06,z+r*.3),(x,y-.36*r/.3-.06,z+r*.8)],.018,DK)
knob(rx1-.85,rz+1.55,.55)
for i,x in enumerate((-2.6,-1.75,-.9,-.05,.8,1.65)): knob(x,rz+.5,.24 if i%2 else .3)
for i in range(5): lathe([(.05,0),(.05,.22),(.075,.24),(.075,.3),(0,.32)],CHR,(2.45+i*.32,ry,rz+.42),(math.pi/2,0,0),20)
lathe([(.05,0),(.05,.02),(0,.02)],RED,(rx1-.85,ry-.0,rz+.72),(math.pi/2,0,0),16)
# turntable
tx,ty=-7.0,-2.5; box(tx-2.7,tx+2.7,ty-1.95,ty+1.95,T+.22,T+.95,PH,.07); box(tx-2.6,tx+2.6,ty-1.85,ty+1.85,T+.95,T+1.02,AL,.03)
for a in (-1,1):
    for b in (-1,1): lathe([(0,0),(.26,0),(.26,.22),(0,.22)],RUB,(tx+a*2.2,ty+b*1.5,T),n=24)
px,py=tx-.55,ty; lathe([(0,0),(1.72,0),(1.74,.06),(1.74,.2),(1.68,.24),(0,.24)],CHR,(px,py,T+1.02),n=120)
lathe([(0,.0),(1.62,0),(1.62,.04)]+[(1.6-.012*i,.045+.006*(i%2)) for i in range(86)]+[(.56,.05),(.55,.045),(0,.045)],mat('vinyl','#0a0909',.22,coat=.4),(px,py,T+1.27),n=120)
lathe([(.0,.0),(.54,0),(.54,.01),(0,.012)],mat('label','#d2571c',.5),(px,py,T+1.32),n=64); lathe([(0,0),(.04,0),(.04,.2),(0,.22)],CHR,(px,py,T+1.3),n=16)
ax,ay=tx+2.0,ty+1.2; lathe([(0,0),(.34,0),(.34,.2),(.2,.26),(.2,.55),(0,.6)],CHR,(ax,ay,T+1.02),n=40)
tube([(ax,ay+.55,T+1.62),(ax,ay,T+1.62),(ax-.05,ay-1.4,T+1.6),(ax-.35,ay-2.2,T+1.52),(ax-1.15,ay-2.55+.25,T+1.42)],.05,CHR); lathe([(0,0),(.17,0),(.17,.4),(0,.4)],CHR,(ax,ay+.9,T+1.62),(math.pi/2,0,0),32); box(ax-1.45,ax-1.1,ay-2.42,ay-2.2,T+1.33,T+1.47,BLK,.03)
# tape deck
dx0,dx1,dz=5.6,9.9,T+.1; dy=Y0+1.0; Hd=4.9
box(dx0,dx1,dy,Y1-.5,dz,dz+Hd,PC,.07); box(dx0+.18,dx1-.18,dy-.08,dy+.1,dz+.18,dz+Hd-.18,AL,.05); box(dx0+.3,dx1-.3,dy-.1,dy,dz+1.75,dz+Hd-.3,mat('pl','#2a2624',.4,.6),.04)
RE=[(dx0+1.23,dy-.3,dz+3.35),(dx1-1.23,dy-.3,dz+3.35)]
if not os.environ.get('NOREEL'): pass
for c in RE: lathe([(0,0),(.12,0),(.12,.3),(0,.32)],CHR,(c[0],dy-.1,c[2]),(math.pi/2,0,0),24)
for k in (-1,1): lathe([(0,0),(.16,0),(.16,.2),(0,.2)],CHR,((dx0+dx1)/2+k*.7,dy-.1,dz+2.1),(math.pi/2,0,0),24)
box((dx0+dx1)/2-.42,(dx0+dx1)/2+.42,dy-.28,dy-.08,dz+1.85,dz+2.3,CHR,.05)
for k in range(2):
    x=dx0+.45+k*1.05; box(x,x+.92,dy-.12,dy-.05,dz+.95,dz+1.55,BLK,.03); box(x+.06,x+.86,dy-.13,dy-.12,dz+1.0,dz+1.5,mat('mface','#ffe2ac'),0); MET.append((x+.46,dy-.15,dz+1.02,.4))
for i in range(5): box(dx0+.45+i*.42,dx0+.8+i*.42,dy-.2,dy-.05,dz+.42,dz+.66,BLK if i!=4 else mat('rb','#a81f10',.4),.03)
knob(dx1-.8,dz+1.25,.34,dy-.08); knob(dx1-.8,dz+.55,.22,dy-.08)
# speakers
CONES=[]
def spk(cx):
    w,h,y=2.15,9.2,-4.0; box(cx-w,cx+w,y,-.4,.1,h,PC,.09); box(cx-w+.2,cx+w-.2,y-.03,y+.1,.3,h-.2,BLK,.04)
    def drv(z,r,dome):
        lathe([(r*1.18,0),(r*1.18,.05),(r*1.05,.08),(r*1.02,.06)],CHR if r<.8 else AL,(cx,y-.03,z),(math.pi/2,0,0),80); lathe([(r*1.03,.05),(r*.98,.12),(r*.9,.05)],RUB,(cx,y-.03,z),(math.pi/2,0,0),80); lathe([(r*.9,.05),(r*.36,-.28*r),(r*.34,-.28*r),(r*.3,-.16*r),(r*.17,-.05*r),(0,-.02*r)],CONE if not dome else mat('dome','#c8a878',.4),(cx,y-.02,z),(math.pi/2,0,0),80)
        for i in range(6): a=TAU*i/6+.3; lathe([(0,.05),(.045,.05),(.04,.085),(0,.09)],DK,(cx+r*1.11*math.cos(a),y-.03,z+r*1.11*math.sin(a)),(math.pi/2,0,0),10)
        CONES.append((cx,y,z,r))
    drv(2.55,1.55,0); drv(5.55,.95,0); drv(7.45,.5,1)
    lathe([(.22,.0),(.22,.08),(0,.09)],AL,(cx+1.4,y-.03,7.9),(math.pi/2,0,0),24); lathe([(.22,.0),(.22,.08),(0,.09)],AL,(cx+1.4,y-.03,7.1),(math.pi/2,0,0),24)
spk(-13.0); spk(13.0)
# mushroom lamps on the speakers, fern, shelf
def lamp(x,y,z,s,e=120):
    lathe([(0,0),(.75,0),(.78,.08),(.3,.35),(.16,.8),(.16,1.5),(.0,1.5)],CHR,(x,y,z),sc=s,n=64); GL=mat('lampg','#e23c04',.22,emit=.32,coat=.6)
    P=[(1.40,1.34),(1.46,1.33),(1.51,1.40)]+[(1.52*math.cos(a)**.82,1.42+1.2*math.sin(a)) for a in [math.pi/2*i/40 for i in range(1,40)]]+[(0,2.62)]
    lathe(P,GL,(x,y,z),sc=s,n=160); pt((x,y,z+1.0*s),'#ff9a48',e,.4); pt((x,y-1.9*s,z+2.2*s),'#ff8a3a',e*.18,.8)
lamp(-13.0,-2.3,9.2,1.15); lamp(13.0,-2.3,9.2,1.15)
sz=14.6; box(-10.5,10.5,-1.9,.1,sz-.3,sz,PH,.06)
lps(-9.6,-4.4,sz,-1.7,3.3); lps(4.6,9.5,sz,-1.7,3.3)
G1=mat('leaf','#1d4a1c',.45,col2='#5d8a2e',vary=.1,scale=3); POT=mat('pot','#d8c9a8',.35,vary=.08); lathe([(0,0),(.8,0),(1.0,.5),(1.02,1.3),(.9,1.35),(.85,1.1),(0,1.1)],POT,(2.2,-.9,sz))
def leaf(p,d,s):   # a heart leaf
    V=[];n=10
    for i in range(n+1):
        t=i/n; w=.5*math.sin(math.pi*min(1,t*1.02))**.8*(1.25-.7*t); V+=[(-w,-t*.0+.12*w,-t),(0,0,-t),(w,.12*w,-t)]
    o=mesh(V,[(i*3+j,i*3+j+1,i*3+j+4,i*3+j+3) for i in range(n) for j in (0,1)],G1,True,p,(R.uniform(-.7,.2),R.uniform(-.3,.3),d),(s,s,s)); return o
for v in range(22):
    a=R.uniform(-math.pi,0); L=R.uniform(1,6.5); x,y,z=2.2,-.9,sz+1.4; pts=[(x,y,z)]; vx,vy=math.cos(a)*.35,math.sin(a)*.16; k=int(L/.28)
    for i in range(k): f=i/6; vz=.22-.28*min(1.6,f); x+=vx*max(.1,1-f*.55)+R.uniform(-.05,.05); y=max(-2.6,y+vy*max(0,1-f*.5)); z+=max(-.3,vz); pts.append((x,y,z)); leaf((x+R.uniform(-.1,.1),y-.05,z),R.uniform(-.9,.9),R.uniform(.38,.62))
    tube(pts,.022,G1)
# sunburst mirror? a ring of brass cups instead: a wall lamp
for i,(x,z,r) in enumerate(((-1.6,16.1,.0),)): pass
# candles of glass on the sideboard
for x,c in ((10.15,'#d2571c'),): pass
# lights
ambient('#6a6480',.35); area((-7,-17,17),(-3,0,8),7,'#ffd9b0',3600); area((9,-15,12),(6,0,6),5,'#ffb988',1700); area((0,-6,20),(0,0,9),9,'#ffdcb0',900,2)
pt(((W0+W1)/2,ry-1.0,rz+1.7),'#5fd8d0',26,.5)
for x in (-9,0,9): spot((x,-1.6,20.5),(x,-.3,8),'#ffc78a',650,58,.9,.2)
TALL='tall' in sys.argv
persp(*(((3.35,-37,13.2),(3.35,-1,10.6),24.6) if TALL else ((0,-37,12.4),(0,-1,8.55),48.5)))
lib.S.render.resolution_x,lib.S.render.resolution_y=(1152,2048) if TALL else (2048,1152)
if __name__=='__main__':
    P=[uv(m[:3])+[round(uv((m[0]+m[3],m[1],m[2]))[0]-uv(m[:3])[0],4)] for m in MET]; Q=lambda c,r:uv(c)+[round(uv((c[0]+r,c[1],c[2]))[0]-uv(c)[0],4)]
    rc=uv((px,py,T+1.33)); json.dump(dict(meters=P,reels=[Q(c,1.12) for c in RE],cones=[Q(c[:3],c[3]) for c in CONES],disc=rc+[round(uv((px+1.62,py,T+1.33))[0]-rc[0],4),round(uv((px,py-1.62,T+1.33))[1]-rc[1],4)],lamps=[uv((s*13.0,-2.3,11.5)) for s in (-1,1)],dial=uv((W0,ry,Z1))+uv((W1,ry,Z0))),open(OUT+('/den-tall.json' if TALL else '/den.json'),'w'))
    render(*(('den-tall',1152,2048) if TALL else ('den',2048,1152)),110,exp=.15)
