from lib import *
import lib,sys
TALL='tall' in sys.argv; HX=5.4 if TALL else 9.5
fresh(); S=lib.S; R=random.Random(3)
BM=mat('bm','#39404f',.32,.9,vary=.1); BK=mat('bk','#0d1018',.45); CH=mat('ch','#cdd6ea',.12,1); SEAT=mat('seat','#5a1430',.85,bump=.3,scale=30,vary=.2); SK=mat('sky','#04041a',1,emit=.6); LN=mat('lens','#dcecff',.3,emit=5)
# star projector: two star balls joined by a lattice, on a fork
def ball(c,ax,r):
    q=Vector(ax).to_track_quat('Z','Y').to_euler(); P=[(math.sin(math.pi*i/40)*r,-math.cos(math.pi*i/40)*r) for i in range(41)]; lathe(P,BM,c,q,n=80); ax=Vector(ax).normalized()
    for k in range(46):
        z=1-2*(k+.5)/46; a=k*2.39996; v=Vector((math.sqrt(1-z*z)*math.cos(a),math.sqrt(1-z*z)*math.sin(a),z)); p=Vector(c)+v*r*.985; e=v.to_track_quat('Z','Y').to_euler(); lathe([(.125*r,0),(.125*r,.05*r),(.09*r,.06*r),(.085*r,.03*r)],BK,p,e,n=24); lathe([(.08*r,.035*r),(0,.045*r)],LN if k%3 else CH,p,e,n=16)
ax=Vector((.62,-.25,.74)).normalized(); c0=Vector((0,0,4.7)); A=c0+ax*1.75; Bb=c0-ax*1.75
ball(A,ax,1.12); ball(Bb,ax,1.12); q=ax.to_track_quat('Z','Y'); e=q.to_euler()
for z in (-.75,-.38,0,.38,.75): lathe([(.62,-.06),(.7,-.06),(.7,.06),(.62,.06)],CH if z==0 else BM,c0+ax*z,e,n=64)
for k in range(10):
    a=TAU*k/10; b=a+TAU/10*2; f=lambda a,z:tuple(c0+q@Vector((.66*math.cos(a),.66*math.sin(a),z))); tube([f(a,-.8),f(b,.8)],.035,BM); tube([f(b,-.8),f(a,.8)],.035,BM)
s=q@Vector((1,0,0)); s=Vector((s.x,s.y,0)).normalized(); s=Vector((0,1,0)).cross(Vector((0,0,1)))
for k in (-1,1): tube([tuple(c0+Vector((k*.75,0,0))),tuple(c0+Vector((k*1.55,0,-.1))),(k*1.9,.0,3.2),(k*1.9,.0,1.0)],.15,BM); lathe([(0,0),(.3,0),(.3,.3),(0,.3)],CH,tuple(c0+Vector((k*.9,0,0))),(0,k*math.pi/2,0),n=32)
lathe([(0,0),(3.2,0),(3.2,.5),(3.0,.62),(2.6,.62),(2.5,1.1),(0,1.1)],BM,(0,0,0),n=120)
for k in range(24): a=TAU*k/24; lathe([(0,0),(.07,0),(0,.05)],LN,(3.05*math.cos(a),3.05*math.sin(a),.63),n=12)
# laser heads at either side of the pit
for x in (-HX,HX):
    box(x-.8,x+.8,1.6,3.2,0,1.6,BM,.08); lathe([(.3,0),(.3,.5),(.22,.55),(.2,.3)],CH,(x,1.9,1.6),(.5,0,0),n=40)
# dome cove and horizon: skyline cut-out
a=-.05
while a<math.pi+.05:
    w=R.uniform(.35,1.7); r=21; x,y=r*math.cos(a+w/42),r*math.sin(a+w/42)*.8+1; h=1.2+2.4*R.random()**3+(2.2 if R.random()<.07 else 0); o=box(-w/2,w/2,-.1,.1,0,1.2+h,SK,0); o.location=(x,y,0); o.rotation_euler=(0,0,a+w/42+math.pi/2)
    if R.random()<.12: tube([(x,y,1.2+h),(x,y,1.9+h+R.random())],.03,SK)
    a+=w/21*R.choice([.85,.9,1.0])
for i in range(90): a=math.pi*i/89; o=box(-.42,.42,-.2,.2,0,1.9,SK,0); o.location=(20.8*math.cos(a),20.8*math.sin(a)*.8+1,0); o.rotation_euler=(0,0,a+math.pi/2)
box(-40,40,-30,40,-.2,0,mat('fl','#14101c',.35,vary=.2),0)
# rows of seats seen from behind
def seat(x,y,z,a):
    V=[];F=[];n=14;m=12
    for i in range(n+1):
        for j in range(m+1):
            u=-1+2*j/m; v=i/n; w=.62*(1-.18*v**3)*(1 if v<.97 else .9); th=.17*math.sqrt(max(0,1-abs(u)**4))*math.sqrt(max(0,1-(2*v-1)**6)); V.append((u*w,-th-.12*(1-u*u)*.4,v*1.75*(1-.06*u*u*v)))
    k=lambda i,j:i*(m+1)+j; F=[(k(i,j),k(i,j+1),k(i+1,j+1),k(i+1,j)) for i in range(n) for j in range(m)]; mesh(V,F,SEAT,True,(x,y,z),(-.16,0,a))
    for s in (-1,1): c,d=math.cos(a),math.sin(a); o=box(-.07,.07,-.1,.95,.5,.68,BK,.05); o.location=(x+s*.72*c,y+s*.72*d,z); o.rotation_euler=(0,0,a)
for r,z in ((9.4,.9),(11.8,1.6),(14.2,2.55)):
    n=int(TAU*r/1.62); 
    for k in range(n):
        a=TAU*(k+.5*(r>10 and r<13))/n; x,y=r*math.sin(a),-r*math.cos(a)
        if y<-2.5 and abs(x)>.5: seat(x,y,z,a)
ambient('#1c2450',.25); area((0,14,16),(0,0,4),14,'#7a96ff',3600); area((-14,4,3),(0,-2,4),4,'#ff3fb0',1500); area((14,4,3),(0,-2,4),4,'#22e0d0',1500); pt((0,-3.5,1.0),'#8a5cff',160,.5); area((0,-14,14),(0,-9,0),8,'#8a96ff',2600)
if TALL: persp((0,-20.5,5.8),(0,0,9.6),37)
else: persp((0,-20.5,5.8),(0,0,6.5),62)
if __name__=='__main__':
    n='dome-tall' if TALL else 'dome'; P=dict(a=uv(A),b=uv(Bb),heads=[uv((x,1.6,2.2)) for x in (-HX,HX)],c=uv(c0)); json.dump(P,open(OUT+f'/{n}.json','w')); print(P); render(n,*((1152,2048) if TALL else (2048,1152)),80,True,exp=.5)
