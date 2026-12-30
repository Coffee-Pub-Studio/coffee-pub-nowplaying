import sys
from lib import *
import lib
from scipy.ndimage import gaussian_filter as blur
PX=float(os.environ.get('PX','90'))
C=lambda h:np.array(srgb(h)[:3])
def mix(a,b,t): t=np.clip(t,0,1)[...,None]; return a*(1-t)+b*t
def step(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def noise(sh,sy,sx,o=4,seed=0):
    r=np.random.RandomState(int(seed*10)); z=np.zeros(sh); w=1.
    for k in range(o): n=blur(r.randn(*sh),(max(.6,sy*PX/2**k),max(.6,sx*PX/2**k)),mode='wrap'); z+=w*n/n.std(); w*=.55
    return z/1.3
class Rel:   # heightfield: x right, y up
    def __init__(s,w,h):
        s.w,s.h=w,h; s.n,s.m=round(h*PX),round(w*PX); s.y,s.x=np.mgrid[0:s.n,0:s.m]/PX; s.x=s.x-w/2; s.y=h/2-s.y; s.sh=(s.n,s.m); s.z=np.zeros(s.sh); s.col=np.ones(s.sh+(3,)); s.met=np.zeros(s.sh); s.ro=np.full(s.sh,.5); s.on=np.ones(s.sh,bool)
    def box(s,hw,hh,r=0): a=np.abs(s.x)-hw+r; b=np.abs(s.y)-hh+r; return np.hypot(np.maximum(a,0),np.maximum(b,0))+np.minimum(np.maximum(a,b),0)-r
    def build(s,coat=0):
        V=np.stack([s.x,s.y,s.z],-1).reshape(-1,3); i=np.arange(s.n*s.m).reshape(s.sh); k=s.on[:-1,:-1]&s.on[1:,:-1]&s.on[:-1,1:]&s.on[1:,1:]
        F=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1)[k]; me=bpy.data.meshes.new('r'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype('f').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel().astype('i')); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype='i')); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',[True]*len(F))
        for nm,d in (('c',s.col),('g',np.stack([s.met,s.ro,s.ro*0],-1))): a=me.color_attributes.new(nm,'FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([np.clip(d,0,1),np.ones(s.sh+(1,))],-1).astype('f').ravel())
        m=bpy.data.materials.new('r'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; c=N.new('ShaderNodeVertexColor'); c.layer_name='c'; g=N.new('ShaderNodeVertexColor'); g.layer_name='g'; sp=N.new('ShaderNodeSeparateColor'); L.new(c.outputs[0],b.inputs['Base Color']); L.new(g.outputs[0],sp.inputs[0]); L.new(sp.outputs[0],b.inputs['Metallic']); L.new(sp.outputs[1],b.inputs['Roughness']); b.inputs['Coat Weight'].default_value=coat
        me.materials.append(m); return link(bpy.data.objects.new('r',me))
def sun(d,col,e,a=6): l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=srgb(col)[:3]; l.angle=math.radians(a); o=link(bpy.data.objects.new('s',l)); o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector(d).to_track_quat('Z','Y')
def stage(w,world,k=1,suns=()):
    fresh(); ortho(w); gradworld(world,k); [sun(*q) for q in suns]
WARM=([(0,'#080403'),(.4,'#2a1a12'),(.55,'#8a6a50'),(.72,'#fff0d8'),(.85,'#b89878'),(1,'#5a4636')],1.6,[((-.6,.7,.6),'#fff0dc',3.4)])
DUSK=([(0,'#07040a'),(.38,'#1d1016'),(.485,'#38161c'),(.5,'#ff7a3a'),(.56,'#ff9e78'),(.68,'#f7a6b4'),(.85,'#7a6aa8'),(1,'#2c3166')],1.35,[((-.5,.75,.6),'#ffd9b8',3)])
NIGHT=([(0,'#020208'),(.45,'#0a0c1c'),(.6,'#2b3a70'),(.7,'#b8d0ff'),(.76,'#3a4680'),(1,'#2a3474')],2.6,[((-.5,.75,.6),'#b8ccff',5),((.8,-.5,.5),'#d060ff',2.2),((-.8,-.6,.4),'#28e0d0',1.4)])
FIRE=([(0,'#140402'),(.42,'#3a140a'),(.58,'#a06038'),(.72,'#fff0d0'),(.86,'#d8a068'),(1,'#6a3418')],1.0,[((-.6,.7,.55),'#ffeccb',3)])
crc=lambda r,n=240:(lambda i:[((r-i)*math.cos(TAU*k/n),(r-i)*math.sin(TAU*k/n)) for k in range(n)])
def rr(w,h,r): return lambda i:rbox(w-i,h-i,max(.02,r-i),16)
def stitches(path_r,z,m,gap=.23,L=.15,r=.024,circle=None,half=None):
    if circle:
        n=round(TAU*circle/gap); pts=[(circle*math.cos(TAU*i/n),circle*math.sin(TAU*i/n),TAU*i/n+math.pi/2) for i in range(n)]
    else:
        P=np.array(rbox(*path_r,24)); P=np.vstack([P,P[:1]]); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; n=round(d[-1]/gap); t=np.linspace(0,d[-1],n,endpoint=False); X=np.interp(t,d,P[:,0]); Y=np.interp(t,d,P[:,1]); X2=np.interp((t+.02)%d[-1],d,P[:,0]); Y2=np.interp((t+.02)%d[-1],d,P[:,1]); pts=list(zip(X,Y,np.arctan2(Y2-Y,X2-X)))
    for x,y,a in pts: c,s=math.cos(a+.12),math.sin(a+.12); tube([(x-c*L*.5,y-s*L*.5,z-.03),(x-c*L*.35,y-s*L*.35,z+.012),(x,y,z+.022),(x+c*L*.35,y+s*L*.35,z+.012),(x+c*L*.5,y+s*L*.5,z-.03)],r,m)
def hide(R,a,b,seed=2):
    g=noise(R.sh,.028,.028,2,seed); cr=np.abs(noise(R.sh,.06,.06,2,seed+2)); big=noise(R.sh,1.2,1.2,4,seed+1); return .004*g+.011*np.clip(cr,0,.8),mix(mix(C(a),C(b),.5+.22*big),C(a)*.35,step(.2,0,cr)*.4)
def screw(x,y,z,r,m,dk,a=.6): lathe([(r,0),(r,.03),(r*.8,.06),(0,.075)],m,(x,y,z),n=32); tube([(x-r*.6*math.cos(a),y-r*.6*math.sin(a),z+.07),(x+r*.6*math.cos(a),y+r*.6*math.sin(a),z+.07)],r*.09,dk)

# ---------- Hi-Fi Den ----------
def den_mats(): return mat('alu','#d6d0c6',.26,1,bump=.03,scale=20,vary=.05),mat('chr','#f0ece4',.1,1),mat('bk','#070505',.18,coat=.6),mat('dk','#120c08',.5)
def den_dial():
    stage(10.4,*WARM); A,CH,BK,DK=den_mats(); W=mat('wal','#2c150a',.34,bump=.1,scale=1.6,stretch=(.35,4.5,4.5),col2='#85491f',contrast=.24,coat=.4)
    lathe([(5.1,0),(5.1,.2),(5.0,.32),(4.5,.34),(4.46,.3),(4.46,0)],W,n=220)
    lathe([(4.48,.2),(4.48,.52),(4.42,.6),(4.18,.66),(4.12,.62)],A,n=720,rf=lambda t,z:1+(.006*(1 if math.cos(180*t)>0 else -1) if .25<z<.61 else 0),smooth=False)
    lathe([(4.14,.63),(4.08,.67),(4.0,.62),(3.9,.3)],CH,n=220); lathe([(3.92,.32),(0,.32)],BK,n=120)
    for i in range(4): a=TAU*(i+.5)/4; screw(4.78*math.cos(a),4.78*math.sin(a),.34,.12,CH,DK,a)
    render('den-dial',1040,1040,90,True)
def den_frame():
    stage(10,*WARM); A,CH,BK,DK=den_mats(); V=mat('wv','#2c150a',.34,bump=.1,scale=1.6,stretch=(4.5,.35,4.5),col2='#85491f',contrast=.24,coat=.4); H=mat('wh','#2c150a',.34,bump=.1,scale=1.6,stretch=(.35,4.5,4.5),col2='#85491f',contrast=.24,coat=.4)
    o=4.95; k=4.05
    for s in (-1,1):
        for m,f in ((H,lambda x,y:(x,s*y)),(V,lambda x,y:(s*y,x))):   # mitred rails
            P=[(-o,o,0),(o,o,0),(o,o,.36),(-o,o,.36),(-k,k,.36),(k,k,.36),(-k,k,0),(k,k,0),(-o+.1,o-.1,.44),(o-.1,o-.1,.44),(-k-.07,k+.07,.44),(k+.07,k+.07,.44)]
            mesh([(*f(x,y),z) for x,y,z in P],[(0,1,2,3),(3,2,9,8),(8,9,11,10),(10,11,5,4),(4,5,7,6)],m)
    sweep(rr(4.1,4.1,.02),[(0,.42),(.05,.52),(.12,.54),(.2,.48),(.24,.2)],CH); sweep(rr(3.86,3.86,.02),[(0,.3),(.08,.3),(.1,.05)],DK)
    for a in (-1,1):
        for b in (-1,1): screw(a*4.5,b*4.5,.44,.13,CH,DK,a*b*.8)
    render('den-frame',1000,1000,90,True)
def den_panel():
    stage(16,*WARM); A,CH,BK,DK=den_mats(); W=mat('wal','#2c150a',.34,bump=.1,scale=1.6,stretch=(4.5,.35,4.5),col2='#85491f',contrast=.24,coat=.4); H=mat('walh','#2c150a',.34,bump=.1,scale=1.6,stretch=(.35,4.5,4.5),col2='#85491f',contrast=.24,coat=.4)
    for s in (-1,1): box(min(s*7.95,s*7.2),max(s*7.95,s*7.2),-4.45,4.45,0,.6,W,.12)
    box(-7.25,7.25,-4.3,4.3,0,.36,A,.05); box(-6.85,6.85,-3.9,3.9,.2,.42,CH,.05)
    box(-6.75,6.75,-3.8,3.8,.3,.44,BK,.04)
    for a in (-1,1):
        for b in (-1,1): screw(a*7.04,b*4.08,.36,.11,CH,DK,a+b)
    render('den-panel',1600,900,80,True)
def den_case():   # a walnut case, front on; marks get a chrome socket
    stage(19.6,*WARM); A,CH,BK,DK=den_mats(); H=mat('walh','#2c150a',.34,bump=.1,scale=1.6,stretch=(.35,4.5,4.5),col2='#85491f',contrast=.24,coat=.45)
    sweep(rr(9.4,5.4,.5),[(0,0),(0,.42),(.1,.56),(.22,.6),(1.2,.6)],H); box(-8.4,8.4,-4.4,4.4,0,.3,DK,0)
    for x,y in [(x,y) for y in (4.9,-4.9) for x in (-6.6,-3.3,0,3.3,6.6)]+[(-8.9,0),(8.9,0)]: lathe([(.27,.55),(.27,.68),(.22,.72),(.17,.68),(.17,.55)],CH,(x,y,0),n=48); lathe([(.18,.6),(0,.6)],DK,(x,y,0),n=24)
    return A,CH,BK,DK
def well(w,h,cx,cy,r,CH,BK,z=.55):   # a chrome-rimmed window with black glass
    p=lambda i:[(x+cx,y+cy) for x,y in rr(w,h,r)(i)]; sweep(p,[(-.1,z-.1),(-.08,z+.1),(0,z+.16),(.07,z+.1),(.1,z-.25)],CH); box(cx-w+.02,cx+w-.02,cy-h+.02,cy+h-.02,z-.3,z-.12,BK,0)
def dknob(x,y,r,A,CH,DK,z=.5):
    lathe([(r*1.16,z),(r*1.16,z+.06),(r*1.04,z+.09)],CH,(x,y,0),n=90); lathe([(r,z+.05),(r*.97,z+.62),(r*.9,z+.7),(r*.82,z+.7),(r*.78,z+.66),(0,z+.66)],A,(x,y,0),n=288,rf=lambda t,q:1+(.022*math.cos(48*t) if z+.05<q<z+.65 else 0)); tube([(x+r*.18,y+r*.45,z+.7),(x+r*.32,y+r*.8,z+.7)],.045,DK)
def den_flip():
    A,CH,BK,DK=den_case(); BR=mat('brushed','#d9d4cb',.3,1,bump=.22,scale=26,stretch=(.04,7,7),vary=.1); box(-8.32,8.32,-4.32,4.32,.2,.5,BR,.05)
    sweep(rr(8.36,4.36,.25),[(0,.45),(.03,.6),(.1,.62),(.16,.5)],CH); well(7.35,2.45,0,1.42,.22,CH,BK,.76); well(4.9,1.02,0,-2.75,.2,CH,BK,.76)
    for s in (-1,1): dknob(s*6.65,-2.75,.86,A,CH,DK)
    render('den-flip',1568,928,90,True)
def den_digital():
    A,CH,BK,DK=den_case(); box(-8.32,8.32,-4.32,4.32,.2,.44,BK,.03); sweep(rr(8.36,4.36,.25),[(0,.45),(.03,.6),(.1,.62),(.16,.45)],CH); well(6.4,.72,0,-3.18,.18,CH,BK,.5)
    G=mat('tube','#160b06',.07,coat=1); M=mat('mesh','#3a2a1c',.4,.6)
    for x in (-5.65,-2.75,2.75,5.65):
        P=[(1.2,0),(1.27,.2),(1.27,3.7)]+[(1.27*math.cos(a),3.7+1.05*math.sin(a)) for a in [math.pi/2*i/16 for i in range(1,16)]]+[(.16,4.78),(.1,4.95),(0,5.0)]
        lathe(P,G,(x,-1.35,.62),(-math.pi/2,0,0),n=160); lathe([(1.36,-.32),(1.4,-.2),(1.4,.22),(1.32,.32),(1.25,.32)],CH,(x,-1.35,.62),(-math.pi/2,0,0),n=160); lathe([(1.42,-.62),(1.42,-.32),(1.2,-.3)],DK,(x,-1.35,.62),(-math.pi/2,0,0),n=80)
    render('den-digital',1568,928,110,True)
def den_reel():
    stage(2.6,*WARM); A,CH,BK,DK=den_mats(); TP=mat('tape','#2a1810',.35,.1)
    lathe([(.82,0),(.82,.2),(.3,.2)],TP,n=120); n=720
    # three-spoke metal flange
    P=[];N=240
    lathe([(1.2,.22),(1.2,.27),(1.05,.28),(1.05,.22)],A,n=160); lathe([(.42,.22),(.42,.29),(.12,.3),(.12,.2)],A,n=80)
    for k in range(3):
        a=TAU*k/3; q=[]
        for r,w in ((.38,.30),(.6,.17),(.85,.17),(1.1,.36)): q.append((r,w))
        up=[(math.cos(a)*r-math.sin(a)*w,math.sin(a)*r+math.cos(a)*w) for r,w in q]; dn=[(math.cos(a)*r+math.sin(a)*w,math.sin(a)*r-math.cos(a)*w) for r,w in q]; V=[(x,y,.27) for x,y in up]+[(x,y,.27) for x,y in dn]; mesh(V,[(4+i,5+i,1+i,i) for i in range(3)],A)
        lathe([(.045,.29),(.045,.33),(0,.34)],DK,(.27*math.cos(a+1),.27*math.sin(a+1),0),n=16)
    render('den-reel',300,300,60,True)

# ---------- Desert Highway ----------
SAD=('#5a2a10','#b0662c')
def sad_mats(): return mat('chr','#f4f0ee',.07,1),mat('thr','#f3e2be',.7),mat('bk','#050406',.2,coat=.5),mat('dk','#0c0a0c',.4)
def road_dial():
    stage(10.4,*DUSK); CH,TH,BK,DK=sad_mats(); R=Rel(10.4,10.4); r=np.hypot(R.x,R.y); h,c=hide(R,*SAD); e=np.minimum(5.12-r,r-4.1); R.z=h+.36*np.sqrt(np.clip(1-(1-np.clip(e/.34,0,1))**2,0,1)); R.col=c; R.ro[:]=.46; R.z-=.05*step(.05,.015,np.abs(r-4.74)); R.on=(r<5.1)&(r>4.1); R.build(.15)
    stitches(None,.33,TH,circle=4.74); lathe([(4.44,.2),(4.42,.5),(4.3,.66),(4.12,.7),(3.98,.62),(3.92,.5),(3.86,.52),(3.78,.42),(3.74,.1)],CH,n=260); lathe([(3.78,.12),(0,.12)],BK,n=120)
    render('road-dial',1040,1040,90,True)
def road_frame():
    stage(10,*DUSK); CH,TH,BK,DK=sad_mats(); R=Rel(10,10); o=R.box(4.9,4.9,.7); i=R.box(3.98,3.98,.12); h,c=hide(R,*SAD,5); e=np.minimum(-o,i); R.z=h+.4*np.sqrt(np.clip(1-(1-np.clip(e/.32,0,1))**2,0,1)); R.col=c; R.ro[:]=.46
    # tooled sun rays at the corners
    for a in (-1,1):
        for b in (-1,1):
            X,Y=a*R.x-4.08,b*R.y-4.08; q=np.hypot(X,Y); t=np.arctan2(Y,X); k=(q<.62)&(X>-.05)&(Y>-.05)|((q<.3)); 
    R.z-=.05*step(.05,.015,np.abs(R.box(4.62,4.62,.5))); R.on=(o<0)&(i>0); R.build(.15); stitches((4.62,4.62,.5),.36,TH)
    sweep(rr(4.12,4.12,.16),[(0,.3),(.02,.46),(.09,.55),(.18,.52),(.25,.38),(.28,.1)],CH); sweep(rr(3.86,3.86,.03),[(0,.2),(.07,.2),(.09,.0)],DK)
    render('road-frame',1000,1000,90,True)
def road_panel():
    stage(16,*DUSK); CH,TH,BK,DK=sad_mats(); R=Rel(16,9); o=R.box(7.9,4.4,.7); i=R.box(7.08,3.58,.3); h,c=hide(R,*SAD,9); e=np.minimum(-o,i); R.z=h+.4*np.sqrt(np.clip(1-(1-np.clip(e/.3,0,1))**2,0,1)); R.col=c; R.ro[:]=.46; R.z-=.05*step(.05,.015,np.abs(R.box(7.62,4.12,.5))); R.on=(o<0)&(i>0); R.build(.15); stitches((7.62,4.12,.5),.36,TH)
    sweep(rr(7.2,3.7,.34),[(0,.3),(.02,.44),(.08,.52),(.16,.48),(.22,.36),(.25,.1)],CH)
    render('road-panel',1600,900,80,True)

def road_case(z=.36):   # stitched leather round a dashboard; the hour marks get a chrome socket, as on the walnut case
    stage(19.6,*DUSK); CH,TH,BK,DK=sad_mats(); R=Rel(19.6,11.6); o=R.box(9.4,5.4,.95); i=R.box(8.2,4.2,.3); h,c=hide(R,*SAD,7); e=np.minimum(-o,i); R.z=h+.4*np.sqrt(np.clip(1-(1-np.clip(e/.32,0,1))**2,0,1)); R.col=c; R.ro[:]=.46; R.z-=.05*step(.05,.015,np.abs(R.box(8.42,4.42,.42))); R.on=(o<0)&(i>-.1); R.build(.15); stitches((8.42,4.42,.42),.36,TH,gap=.25,L=.16)
    sweep(rr(8.3,4.3,.34),[(0,.3),(.02,.46),(.08,.54),(.16,.5),(.22,.38),(.25,.1)],CH)
    for x,y in [(x,y) for y in (4.9,-4.9) for x in (-6.6,-3.3,0,3.3,6.6)]+[(-8.9,0),(8.9,0)]: lathe([(.27,.3),(.27,.48),(.22,.53),(.17,.48),(.17,.3)],CH,(x,y,0),n=48); lathe([(.18,.42),(0,.42)],DK,(x,y,0),n=24)
    return CH,TH,BK,DK
def road_flip():   # machine-turned aluminium
    CH,TH,BK,DK=road_case(); R=Rel(16.3,8.3); p=.62; z=np.zeros(R.sh); jj=np.random.RandomState(3)
    for row in range(int(8.6/p)+3):
        for col in range(int(16.6/p)+3):
            cx,cy=-8.4+col*p+(row%2)*p/2,4.4-row*p; r=np.hypot(R.x-cx,R.y-cy); k=r<.46; a=np.arctan2(R.y-cy,R.x-cx); z=np.where(k,.0045*np.sin(r*95)+.02*r+.003*np.cos(a*2+.4),z)
    R.z=.2+z; n=noise(R.sh,.5,.5,3,4); R.col=mix(C('#c4c4cc'),C('#ffffff'),.5+.2*n); R.met[:]=1; R.ro[:]=.3; R.build()
    well(7.35,2.45,0,1.42,.22,CH,BK,.42); well(4.9,1.02,0,-2.75,.3,CH,BK,.42)
    for s in (-1,1): lathe([(.98,.3),(.98,.42),(.9,.5),(.8,.46),(.76,.3)],CH,(s*6.65,-2.75,0),n=120); lathe([(.8,.32),(0,.32)],BK,(s*6.65,-2.75,0),n=60)
    render('road-flip',1568,928,90,True)
def road_digital():   # black crackle paint and a row of number drums
    CH,TH,BK,DK=road_case(); R=Rel(16.3,8.3); g=noise(R.sh,.05,.05,3,14); R.z=.2+.022*np.clip(np.abs(g),0,1.4); R.col[:]=C('#17121a'); R.ro[:]=.34; R.build(.2)
    well(6.95,2.6,0,1.12,.3,CH,BK,.42); well(5.0,.8,0,-2.95,.26,CH,BK,.42)
    for s in (-1,1): lathe([(.88,.3),(.88,.42),(.8,.5),(.7,.46),(.66,.3)],CH,(s*6.3,-2.95,0),n=120); lathe([(.7,.32),(0,.32)],BK,(s*6.3,-2.95,0),n=60)
    render('road-digital',1568,928,90,True)
def road_lamp():   # a round headlamp, lit
    stage(2.6,*DUSK); CH,TH,BK,DK=sad_mats(); lathe([(1.22,-.4),(1.22,.1),(1.14,.26),(1.0,.3),(.93,.2),(.9,.05)],CH,n=200)
    R=Rel(2,2); r=np.hypot(R.x,R.y); R.z=.06+.22*np.sqrt(np.clip(1-(r/1.15)**2,0,1))+.012*np.abs(np.sin(R.x*17))+.006*np.sin(R.y*12); w=np.exp(-(r/.42)**2); R.col=mix(C('#c8b89a'),C('#fffdf0'),w); R.ro[:]=.12; R.on=r<.93; o=R.build(1); m=o.data.materials[0]; N=m.node_tree.nodes; b=N['Principled BSDF']; em=[n for n in N if n.type=='VERTEX_COLOR'][0]; m.node_tree.links.new(em.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.55
    render('road-lamp',360,360,80,True)
def van(front):   # a long-distance van, nobody's make in particular
    fresh(); P1=mat('paint','#8a3a1e',.25,.1,coat=.8); P2=mat('cream','#e8cfa0',.3,coat=.6); OR=mat('or','#e07a24',.3,coat=.6); GL=mat('glass','#120c18',.06,coat=1); CH=mat('chr','#f0eaea',.12,1); DK=mat('dk','#0a080a',.6); s=1 if front else -1
    box(-1.0,1.0,-2.2,2.2,.38,1.02,P1,.13,6); box(-1.012,1.012,-2.19,2.19,.9,.99,P2,.03); box(-1.014,1.014,-2.195,2.195,.80,.88,OR,.03)
    a=(-1.72 if front else -2.12); V=[(-.97,-2.12,.98),(.97,-2.12,.98),(.97,2.1,.98),(-.97,2.1,.98),(-.83,a,1.92),(.83,a,1.92),(.83,2.0,1.92),(-.83,2.0,1.92)]; o=mesh(V,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7),(3,2,1,0)],P2); b=o.modifiers.new('b','BEVEL'); b.width=.12; b.segments=6
    k=(a+2.12)/.94; f=lambda x,z,d=.02:(x*(1-.149*(z-.98)/.94*.97),-2.12+k*(z-.98)-d,z)
    def pane(x0,x1,z0,z1,m,d,r=.08):
        cx,cz=(x0+x1)/2,(z0+z1)/2; P=[f(cx+x,cz+z,d) for x,z in rbox((x1-x0)/2,(z1-z0)/2,r)]; mesh(P,[tuple(range(len(P)))[::1]],m)
    if front: pane(-.86,.86,1.1,1.78,DK,.006,.12); pane(-.82,.82,1.14,1.74,GL,.012,.1); [tube([f(x,1.16,.03),f(x+.34,1.42,.03)],.009,DK) for x in (-.5,.12)]
    else:
        for q in (-1,1): c=sorted((q*.07,q*.8)); pane(*c,1.16,1.68,DK,.006); c=sorted((q*.1,q*.77)); pane(*c,1.19,1.65,GL,.012)
        box(-.006,.006,-2.235,-2.1,.5,1.85,DK,0)
    box(-.8,.8,-1.3,1.7,1.9,2.0,P1,.06)
    for x in (-.72,-.24,.24,.72): tube([(x,-1.2,2.06),(x,1.4,2.06)],.018,CH)
    for y in (-1.2,.1,1.4): tube([(-.76,y,2.0),(-.74,y,2.1),(.74,y,2.1),(.76,y,2.0)],.02,CH)
    box(-.55,.2,-.9,.3,2.1,2.32,mat('bag','#5a3a22',.7),.07); tube([(-.6+.0,-.3,2.33),(.25,-.3,2.33)],.012,DK); lathe([(.13,-.5),(.15,-.45),(.15,.45),(.13,.5),(0,.5)],mat('roll','#3a5a5a',.8),(.48,-.3,2.24),(math.pi/2,0,0),n=32)
    box(-1.06,1.06,-2.36,-2.2,.40,.56,CH,.05)
    for q in (-1,1):
        lathe([(.33,-.13),(.36,-.1),(.36,.1),(.33,.13),(0,.13)],DK,(q*.82,-1.5,.36),(0,math.pi/2,0),n=48)
        tube([(q*.98,-1.75,1.2),(q*1.14,-1.8,1.24)],.014,CH); box(min(q*1.1,q*1.26),max(q*1.1,q*1.26),-1.84,-1.78,1.16,1.42,CH if not front else DK,.03)
        if front: lathe([(.17,0),(.17,.05),(.145,.06)],CH,(q*.74,-2.2,.72),(math.pi/2,0,0),n=48); lathe([(.146,.04),(.1,.07),(0,.08)],mat('hl','#fff0c4',.2,emit=7),(q*.74,-2.2,.72),(math.pi/2,0,0),n=32); box(min(q*.68,q*.82),max(q*.68,q*.82),-2.225,-2.19,.585,.635,mat('am','#ff8a20',.3,emit=1.5),.01)
        else: box(min(q*.80,q*.95),max(q*.80,q*.95),-2.225,-2.19,.62,1.0,mat('tl','#ff2410',.3,emit=2.6),.02); box(min(q*.82,q*.93),max(q*.82,q*.93),-2.235,-2.2,.66,.72,mat('wl','#ffe0b0',.3,emit=.8),.01)
    if front:
        box(-.52,.52,-2.215,-2.18,.62,.84,DK,.04)
        for j in range(5): box(-.5,.5,-2.23,-2.2,.64+.042*j,.655+.042*j,CH,.004)
    else: box(-.2,.2,-2.38,-2.35,.41,.55,mat('pl','#d8c8a0',.5),.01)
    ambient('#7a5490',.55); sun((.3,.8,.35),'#ff9a5a',7,3); sun((-.5,.5,.6),'#ff7a8a',2,20); area((-3,-8,3),(0,0,1),5,'#ffc8a0',420)
    persp((0,-26,1.5),(0,0,1.2),6.2); render('van-front' if front else 'van-back',600,600,80,True,exp=.35)
def road_van(): van(True); van(False)

# ---------- Laser Show ----------
def las_mats(): return mat('bm','#5a6078',.3,.85,bump=.05,scale=20),mat('gl','#0c1230',.12,coat=1),mat('chr','#c8d0e4',.12,1),mat('dk','#04040a',.5)
def laser_dial():
    stage(10.4,*NIGHT); B,G,CH,DK=las_mats(); lathe([(3.66,.05),(3.66,.2),(0,.2)],G,n=160)
    for r,z in ((4.98,.3),(3.74,.3),(4.98,.02),(3.74,.02)): tube([(r*math.cos(TAU*i/240),r*math.sin(TAU*i/240),z) for i in range(240)],.075,B,True)
    for i in range(48): a,b=TAU*i/48,TAU*(i+1)/48; p,q=(4.98,3.74) if i%2 else (3.74,4.98); tube([(p*math.cos(a),p*math.sin(a),.16),(q*math.cos(b),q*math.sin(b),.16)],.035,B)
    for i in range(12):
        a=TAU*i/12; x,y=4.36*math.cos(a),4.36*math.sin(a); lathe([(.0,.2),(.56,.2),(.6,.3),(.6,.95),(.55,1.0),(.5,.95),(.46,.7)],B,(x,y,0),n=64); lathe([(.47,.72)]+[(.46-.04*j,.72+.035*(j%2)+.012*j) for j in range(11)]+[(0,.86)],mat('lens','#20263c',.06,.3,coat=1),(x,y,0),n=64)
        for s in (-1,1): X,Y=x-s*.62*math.sin(a),y+s*.62*math.cos(a); lathe([(.1,.3),(.1,.72),(0,.75)],CH,(X,Y,0),n=20)
    render('laser-dial',1040,1040,90,True)
def laser_frame(w=5,h=5,name='laser-frame',res=(1000,1000)):
    stage(2*w,*NIGHT); B,G,CH,DK=las_mats(); T=.86 if w==5 else .5
    sweep(rr(w-.12,h-.12,.42),[(0,0),(0,.3),(.2,.52),(T-.28,.52),(T-.12,.38),(T-.1,.1)],G)
    for a in (-1,1):
        for b in (-1,1): lathe([(.13,0),(.13,.12),(.1,.16),(0,.17)],CH,(a*(w-.12-T*.45),b*(h-.12-T*.45),.5),n=6,smooth=False)
    render(name,*res,90,True)

def laser_case(z=.5):   # a flight case for stage gear: black laminate, aluminium edges, ball corners and twelve small stage lamps
    stage(19.6,*NIGHT); B,G,CH,DK=las_mats(); AL=mat('al','#aab4cc',.28,1,bump=.04,scale=20,vary=.06); LM=mat('lam','#10142a',.42,bump=.35,scale=34,vary=.25,coat=.3); LE=mat('lens','#20263c',.06,.3,coat=1)
    box(-9.2,9.2,-5.2,5.2,0,.42,LM,.1); sweep(rr(9.4,5.4,.3),[(0,0),(0,.4),(.06,.5),(.3,.52),(.34,.46),(.36,.38)],AL); sweep(rr(8.44,4.44,.22),[(-.1,.35),(-.08,.5),(0,.56),(.08,.5),(.12,.2)],AL)
    for a in (-1,1):
        for b in (-1,1):
            lathe([(.62*math.sin(math.pi/2*i/20),.62*math.cos(math.pi/2*i/20)) for i in range(21)][::-1],CH,(a*8.95,b*4.95,.3),n=64)
    for x,y in [(x,y) for y in (4.9,-4.9) for x in (-6.6,-3.3,0,3.3,6.6)]+[(-8.9,0),(8.9,0)]:
        lathe([(.44,.3),(.44,.72),(.38,.78),(.32,.72),(.31,.5)],B,(x,y,0),n=48); lathe([(.32,.55)]+[(.31-.05*j,.55+.03*(j%2)+.012*j) for j in range(6)]+[(0,.62)],LE,(x,y,0),n=48)
    return B,G,CH,DK
def laser_flip():
    B,G,CH,DK=laser_case(); box(-8.36,8.36,-4.36,4.36,.2,.44,mat('blk','#0a0d20',.35,.5,bump=.1,scale=22,stretch=(.04,7,7)),.03); well(7.35,2.45,0,1.42,.22,CH,G,.5); well(6.6,1.0,0,-2.75,.2,CH,G,.5)
    render('laser-flip',1568,928,90,True)
def laser_digital():
    B,G,CH,DK=laser_case(); box(-8.36,8.36,-4.36,4.36,.2,.44,G,.03); render('laser-digital',1568,928,90,True)

# ---------- Latin Rock ----------
def flame(x,y,seed=0,f=1.0):   # the poster's swirl, as a field
    for k,(a,b) in enumerate(((.62,1.15),(.36,2.1),(.17,4.1))): x,y=x+a*np.sin(b*f*y+1.3*k+seed)/f,y+a*np.cos(b*f*x+2.1*k+seed)/f
    return x,y
PAL=['#8e1210','#e2491a','#f3a51f','#0f6a68','#b3123c','#f6cf5a']
def carve(R,u,seed,f=1.0,dens=1.55):
    X,Y=flame(R.x+3.1,R.y-1.7,seed,f); v=(X*.8+Y*.55)*dens*f; b=np.floor(v); q=v-b; bev=np.sqrt(np.clip(1-(2*q-1)**2,0,1)); groove=step(.13,.0,np.minimum(q,1-q)); ln=.5+.5*np.cos(TAU*q*3)
    wd=noise(R.sh,.9,.05,4,seed+8); col=np.zeros(R.sh+(3,)); i=b.astype(int)%len(PAL)
    for k,c in enumerate(PAL): col[i==k]=C(c)
    worn=step(.2,1.5,noise(R.sh,.16,.16,4,seed+4)+bev*.7-.2); wood=mix(C('#4a1d0c'),C('#a65a26'),.5+.25*wd); col=mix(col*(.85+.25*ln[...,None]),wood,worn*.42); col=mix(col,C('#1d0603'),groove*.8); return .2*bev**.8+.02*ln*bev-.05*groove+.004*wd,col
def gold(R,d,z,hgt,bev):
    k=d<0; q=hgt*np.sqrt(np.clip(1-np.clip(1+d/bev,0,1)**2,0,1)); R.z=np.where(k,z+q,R.z); n=noise(R.sh,.12,.12,4,31); R.col=np.where(k[...,None],mix(C('#a8641a'),C('#f0bd55'),.5+.25*n),R.col); R.met=np.where(k,.85,R.met); R.ro=np.where(k,.32,R.ro)
def latin_frame(W=5,H=5,name='latin-frame',res=(1000,1000),B=1.0):
    stage(2*W,*FIRE); R=Rel(2*W,2*H); o=R.box(W-.08,H-.08,.3); i=R.box(W-.08-B,H-.08-B,.08); h,c=carve(R,0,1.7 if W==5 else 4.1,1.25); e=np.minimum(-o,i); R.z=h+.3*np.sqrt(np.clip(1-(1-np.clip(e/.2,0,1))**2,0,1)); R.col=c; R.ro[:]=.42
    gold(R,np.abs(R.box(W-.18,H-.18,.25))-.09,.24,.14,.09); gold(R,np.abs(R.box(W-.02-B,H-.02-B,.08))-.1,.24,.18,.1)
    rp=np.arctan2(R.y,R.x); R.on=(o<0)&(i>-.02); R.build(.35)
    render(name,*res,90,True)
def latin_dial():
    stage(10.4,*FIRE); R=Rel(10.4,10.4); r=np.hypot(R.x,R.y); t=np.arctan2(R.y,R.x)
    # barrel: painted staves
    st=(t/TAU*28)%1; bar=(r>4.35)&(r<5.12); ww=noise(R.sh,.5,.5,4,3); i=np.floor(t/TAU*28).astype(int)%2; col=np.where((i==0)[...,None],C('#9c1512'),C('#c4231a')); R.col=mix(col,C('#1d0603'),step(.05,.0,np.minimum(st,1-st))*.85)*(1+.12*ww[...,None]); R.z=np.where(bar,.05+.45*np.sqrt(np.clip(1-((r-4.3)/.84)**2,0,1))-.02*step(.05,0,np.minimum(st,1-st)),0); R.ro[:]=.22
    g=np.abs(r-4.93)<.05; R.col=np.where(g[...,None],C('#f0b43c'),R.col)
    skin=r<=4.05; m1=noise(R.sh,1.1,1.1,5,12); m2=noise(R.sh,.09,.09,3,13); sk=mix(C('#c89558'),C('#f0d5a4'),.55+.2*m1+.04*m2); sk=mix(sk,C('#8a4f22'),step(2.6,4.05,r+.18*m1)*.55); sk=mix(sk,C('#a86a34'),.0*r); R.col=np.where(skin[...,None],sk,R.col); R.z=np.where(skin,.72-.16*(1-(r/4.05)**2)*.4+.0035*m2+.006*m1,R.z); R.ro=np.where(skin,.62,R.ro); R.on=r<5.12; R.build(.3)
    ST=mat('st','#f2dfb8',.14,1); lathe([(4.36,.3),(4.38,.8),(4.3,.95),(4.18,.97),(4.06,.9),(4.02,.68)],ST,n=240)
    for k in range(12):
        a=TAU*k/12; ca,sa=math.cos(a),math.sin(a); P=lambda r,s,z:(r*ca-s*sa,r*sa+s*ca,z)
        tube([P(4.2,0,.97),P(4.32,0,1.05),P(4.55,0,.98),P(4.72,0,.75),P(4.8,0,.45)],.09,ST); lathe([(.2,0),(.2,.14),(.16,.2),(.09,.2),(.09,.32),(0,.34)],ST,P(4.72,0,.6),n=6,smooth=False)
    render('latin-dial',1040,1040,90,True)
def stick(name,L,brass):   # hand, pointing up; image is 1.2 x L+?
    stage(1.2,*FIRE); W=mat('hick','#d9a45c',.35,bump=.05,scale=3,stretch=(6,.5,6),col2='#f0c98a',coat=.5) if not brass else mat('mah','#7a1f10',.3,bump=.05,scale=3,stretch=(6,.5,6),col2='#b8431c',coat=.6); G=mat('g','#f0b43c',.2,1)
    lib.CAM.data.sensor_fit='VERTICAL'; lib.CAM.data.ortho_scale=6; H=3.0
    prof=[(0,-1.0),(.11,-.98),(.13,-.85),(.12,0),(.1,L*.6),(.075,L-.32),(.06,L-.25),(.11,L-.12),(.1,L-.02),(0,L)] if not brass else [(0,-.8),(.14,-.78),(.17,-.6),(.13,-.3),(.15,0),(.2,L*.45),(.25,L*.68),(.16,L*.9),(0,L)]
    lathe(prof,W,(0,-1.6,.3),(-math.pi/2,0,0),n=48)
    for y in ((-.3,.0) if not brass else (-.32,L*.3)): lathe([(.135,0),(.16,.02),(.16,.09),(.135,.11)],G,(0,-1.6+y,.3),(-math.pi/2,0,0),n=48)
    render(name,120,600,64,True)
def latin_hands(): stick('latin-min',3.35,False); stick('latin-hour',2.35,True)
def latin_panel(): latin_frame(8,4.5,'latin-panel',(1600,900),.72)
def laser_panel(): laser_frame(8,4.5,'laser-panel',(1600,900))
def studs(ST,z=.4):   # the hour marks on a plate: brass tension lugs
    for x,y in [(x,y) for y in (4.9,-4.9) for x in (-6.6,-3.3,0,3.3,6.6)]+[(-8.9,0),(8.9,0)]: lathe([(.33,z-.2),(.33,z+.06),(.27,z+.12),(.2,z+.12)],ST,(x,y,0),n=6,smooth=False); lathe([(.19,z+.08),(.19,z+.2),(.14,z+.29),(0,z+.32)],ST,(x,y,0),n=40)
def gwell(w,h,cx,cy,r,z=.55):
    GD=mat('gd','#f0b43c',.2,1); BK=mat('bk','#120404',.3,coat=.5); p=lambda i:[(x+cx,y+cy) for x,y in rr(w,h,r)(i)]; sweep(p,[(-.14,z-.1),(-.1,z+.12),(0,z+.18),(.07,z+.12),(.1,z-.25)],GD); box(cx-w+.02,cx+w-.02,cy-h+.02,cy+h-.02,z-.3,z-.1,BK,0)
def latin_flip():   # lacquered drum staves with gold lines
    stage(19.6,*FIRE); R=Rel(19.6,11.6); o=R.box(9.4,5.4,.7); s=(R.x/.94+.5)%1; i=np.floor(R.x/.94+.5).astype(int)%2; e=np.clip(-o,0,1); ww=noise(R.sh,.9,.05,4,3); gap=np.minimum(s,1-s)
    col=np.where((i==0)[...,None],C('#9c1512'),C('#c4231a')); R.col=mix(col,C('#1d0603'),step(.045,.0,gap)*.85)*(1+.12*ww[...,None]); R.z=.05+.4*np.sqrt(np.clip(1-(1-np.clip(e/.4,0,1))**2,0,1))+.035*np.sqrt(np.clip(1-(2*s-1)**2,0,1))-.03*step(.05,0,gap); R.ro[:]=.2
    for d in (4.62,4.44): g=np.abs(R.box(d+3.98,d,.3))<(.045 if d>4.5 else .02); R.col=np.where(g[...,None],C('#f0b43c'),R.col)
    R.on=o<0; R.build(.5); ST=mat('st','#f2dfb8',.14,1); studs(ST,.5); gwell(7.35,2.45,0,1.42,.22,.6); gwell(6.6,1.0,0,-2.75,.3,.6)
    render('latin-flip',1568,928,90,True)
def latin_digital():   # a hand-printed poster in the carved frame
    stage(19.6,*FIRE); R=Rel(19.6,11.6); o=R.box(9.4,5.4,.5); i=R.box(8.4,4.4,.1); h,c=carve(R,0,2.6,1.2); e=np.minimum(-o,i); m1=noise(R.sh,1.3,1.3,5,12); m2=noise(R.sh,.05,.05,3,13); fold=np.exp(-((R.x+.02*m1)/.05)**2)+np.exp(-((R.y-.02*m1)/.05)**2)
    pap=mix(C('#dfc48e'),C('#f7e8c6'),.62+.16*m1+.05*m2); pap=mix(pap,C('#a8763c'),step(1.1,.0,-i)*.35+.22*np.clip(fold,0,1)); k=i<0
    R.z=np.where(k,.12+.012*m1+.002*m2-.02*fold,h+.3*np.sqrt(np.clip(1-(1-np.clip(e/.2,0,1))**2,0,1))); R.col=np.where(k[...,None],pap,c); R.ro=np.where(k,.8,.42)
    gold(R,np.abs(R.box(9.3,5.3,.42))-.09,.24,.14,.09); gold(R,np.abs(R.box(8.42,4.42,.1))-.1,.24,.18,.1); R.on=o<0; R.build(.3); studs(mat('st','#f2dfb8',.14,1),.5)
    render('latin-digital',1568,928,90,True)
def latin_maraca():
    stage(2.6,*FIRE); lib.CAM.data.sensor_fit='VERTICAL'; lib.CAM.data.ortho_scale=6; M=[mat('m'+str(i),c,.22,coat=.8) for i,c in enumerate(('#b01a16','#f0b43c','#0f6a68','#e2551c','#1d0603'))]; W=mat('hick','#8a4a1c',.35,bump=.05,scale=3,stretch=(6,.5,6),col2='#d08a44',coat=.5); G=mat('g','#f0b43c',.2,1)
    pr=lambda t:(1.12*math.sin(math.pi*t)**.72*(1-.16*math.cos(math.pi*t)),1.55*(1-math.cos(math.pi*t))/1)   # gourd, bottom to top
    cuts=[(.02,.25,0),(.25,.28,4),(.28,.36,1),(.36,.385,4),(.385,.60,2),(.60,.625,4),(.625,.70,1),(.70,.73,4),(.73,.98,0)]; at=(0,-.35,.0); rot=(-math.pi/2,0,0)
    for a,b,k in cuts: lathe([pr(a+(b-a)*j/14) for j in range(15)]+([(0,3.1)] if b>.97 else []),M[k],at,rot,n=140)
    for k in range(9):   # painted suns round the belt
        a=TAU*(k+.25)/9; r,z=pr(.49); n=Vector((math.cos(a),math.sin(a),.02)); e=n.to_track_quat('Z','Y'); P=[(((.27 if j%2 else .19)*math.cos(TAU*j/24)),(.27 if j%2 else .19)*math.sin(TAU*j/24)) for j in range(24)]; q=Vector((r*math.cos(a),r*math.sin(a),z)); V=[]
        for x,y in P+[(0,0)]:
            p=q+e@Vector((x,y,0)); rr2=math.hypot(p.x,p.y); t=max(.02,min(.98,math.acos(max(-1,min(1,1-p.z/1.55)))/math.pi)); R0=pr(t)[0]+.012; V.append((p.x/rr2*R0,p.y/rr2*R0,p.z))
        o=mesh(V,[(j,(j+1)%24,24) for j in range(24)],M[1],True,at,rot)
    lathe([(.17,-2.45),(.23,-2.38),(.24,-2.2),(.15,-1.9),(.14,-.6),(.19,.06)],W,at,rot,n=60)
    for z in (-.02,-2.05): lathe([(.17,z-.06),(.24,z-.04),(.24,z+.06),(.17,z+.1)],G,at,rot,n=60)
    render('latin-maraca',260,600,80,True)
for f in sys.argv[1:]: globals()[f]()
