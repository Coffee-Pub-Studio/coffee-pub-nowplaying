# Paints the Ocean theme's humpback.
# python3 tools/ocean-art/whale.py <folder>   (needs numpy, scipy, pillow). Copy the .webp files it writes to public/themes/art/.
import numpy as np, sys
from scipy.ndimage import gaussian_filter as gf, map_coordinates
from PIL import Image
# A humpback, swimming to the left: surfaces laid down as dense points with a depth buffer. The page bends it as it swims.
OUT=sys.argv[1]; W,H,S=960,500,2; PX=80*S/1.0; CX,CY=W*S*.455,H*S*.45
rng=np.random.default_rng(3)
tex=gf(rng.standard_normal((512,1024)).astype(np.float32),2,mode='wrap'); tex/=tex.std(); big=gf(rng.standard_normal((512,1024)).astype(np.float32),14,mode='wrap'); big/=big.std()
def T(a,u,v): return map_coordinates(a,[np.mod(v,1)*512,np.mod(u,1)*1024],order=1,mode='wrap')
KS=np.array([0,.015,.05,.1,.17,.25,.34,.44,.54,.64,.74,.83,.9,.95,.985,1.])
UP=np.array([.03,.12,.2,.30,.44,.60,.72,.75,.70,.58,.43,.29,.19,.13,.09,.05])
DN=np.array([.03,.16,.34,.56,.78,.94,1.0,.95,.80,.60,.41,.26,.17,.115,.08,.05])
WD=np.array([.03,.17,.34,.52,.70,.84,.90,.88,.78,.62,.43,.26,.16,.105,.07,.04])
from scipy.interpolate import PchipInterpolator as P
UP,DN,WD=P(KS,UP),P(KS,DN),P(KS,WD)
L=9.6
def spine(s): return -L/2+L*s, .16*np.sin(np.pi*s*.95)-.35*np.clip(s-.62,0,1)**1.6*1.2
def body(s,t):                          # t: 0 top, +-pi bottom
    x,y0=spine(s); c=np.cos(t); up=UP(s); dn=DN(s); sn=np.sin(t)
    fl=np.clip((np.abs(t)-1.75)/.25,0,1)*np.clip((s-.025)/.03,0,1)*np.clip((.56-s)/.08,0,1)
    g=1-.028*fl*(np.abs(np.sin(t*15))**.45<.55)*1.0 -.02*fl*(1-np.abs(np.sin(t*15)))
    y=y0+np.where(c>0,up*np.abs(c)**.92,-dn*np.abs(c)**.92)*g; z=WD(s)*np.sign(sn)*np.abs(sn)**.9*g
    df=np.exp(-((s-.655)/.022)**2)*.17*np.exp(-(t/.16)**2)+np.exp(-((s-.68)/.035)**2)*.09*np.exp(-(t/.16)**2)
    return x,y+df,z
def fin(side):                          # long flipper, knobbed on its leading edge
    def f(u,v):                         # u along 0..1, v around 0..2pi
        ch=.44*(1-.55*u**1.5)*np.minimum(1,((1-u)/.09)**.5)*np.minimum(1,.72+u*3); lead=.055*np.abs(np.sin(u*24))**.7*(u>.12)*(u<.97)
        a=np.cos(v); th=.085*(1-u*.7)*np.sin(v)*(1-a*.35)
        cxx=-L/2+L*.285+u*1.75+.5*u*u; cy=-.62-u*1.35-.12*np.sin(u*3); cz=side*(.62+u*(1.55 if side>0 else 1.5))
        return cxx+np.where(a<0,(ch+lead)*a,ch*a), cy+ch*a*.12+th*.8, cz+th*.6+ch*a*.1*side
    return f
def fluke(u,v):                         # u -1..1 across, v 0..2pi round the section
    x0,y0=spine(1.); w=np.abs(u); le=-.50+.92*w**1.05+.18*w**3; te=.34+.40*np.sin(np.minimum(1,w*1.03)*np.pi)**.8*.42+.66*w**2.0-.17*np.exp(-(w/.045)**2)+.018*np.sin(w*40)*w
    te=np.maximum(te,le+.012); a=.5-.5*np.cos(v); th=.055*(1-w)**.7*np.sin(v)
    return x0+le+(te-le)*a, y0-.03+th+.26*w**1.4+.06*np.sin(a*2)+.42*a, u*1.95
def view(x,y,z):
    a=np.deg2rad(-24); X=x*np.cos(a)-z*np.sin(a); Z=x*np.sin(a)+z*np.cos(a); b=np.deg2rad(-25)
    return X, y*np.cos(b)-Z*np.sin(b)*1.0, y*np.sin(b)+Z*np.cos(b)
xs,ys,zs,cs=[],[],[],[]
def put(f,u,v,n,shader,flip=1):
    e=1e-3; p=np.array(view(*f(u,v))); du=np.array(view(*f(u+e,v)))-p; dv=np.array(view(*f(u,v+e)))-p
    N=np.cross(du,dv,axis=0); N/=np.linalg.norm(N,axis=0)+1e-12; N*=np.sign(N[2]+1e-9)     # facing us
    w=f(u,v); q=np.array(view(0,1,0)); l=np.clip(N[0]*-.25+N[1]*.88+N[2]*.40,-1,1)
    lit=.10+.95*np.clip(l*.62+.38,0,1)**1.7; rim=(1-np.clip(N[2],0,1))**3*np.clip(N[1]+.3,0,1)*.4
    cau=np.abs(T(big,w[0]*.075+w[1]*.02,w[2]*.13+.3))+.45*np.abs(T(big,w[0]*.12+.4,w[2]*.2+.7)); cau=np.exp(-cau*4.2)*np.clip(N[1],0,1)**1.3*1.05
    alb=shader(u,v,w); c=alb*(lit+cau)[:,None]*np.array([.62,.92,1.08])+rim[:,None]*np.array([.12,.26,.34])
    xs.append(CX+p[0]*PX);ys.append(CY-p[1]*PX);zs.append(p[2]);cs.append(c)
def sh_body(s,t,w):
    a=np.abs(t); pale=np.clip((a-1.72-.16*T(big,s*.6,t*.1))/.28,0,1)*np.clip((.60-s)/.14,0,1); 
    k=np.array([.105,.135,.165])*(1+.2*T(tex,s*1.7,t*.25)+.22*T(big,s*.8,t*.2))[:,None]; b=np.array([.52,.56,.58])*(1+.09*T(tex,s*3,t*.5))[:,None]
    gro=pale*(np.abs(np.sin(t*15))**.45<.55)*np.clip((s-.03)/.03,0,1)*.62; c=k*(1-pale[:,None])+b*pale[:,None]; c=c*(1-gro)[:,None]
    ln=np.abs(a-(1.50+.55*np.clip(s-.10,0,1)*4.5))<.028; c[ln&(s<.175)]*=.22                                   # the mouth
    d=((s-.183)/.0062)**2+((a-1.86)/.052)**2; c[d<1]*=.12; c[(d>=1)&(d<2.6)]*=.62                             # eye
    sp=(T(tex,s*6.1+.2,t*.9)>1.9)&((s>.88)|(s<.12)|(np.abs(s-.3)<.05)); c[sp]=c[sp]*.4+np.array([.36,.38,.36])  # barnacles
    kn=(s<.13)&(a<1.2)&(np.sin(s*230)*np.sin(t*7.5)>.86); c[kn]*=1.9
    return c
def sh_fin(u,v,w):
    k=np.array([.40,.45,.48])*(1+.16*T(tex,u*2,v*.1)+.2*T(big,u*.9,v*.1))[:,None]; d=np.clip(np.sin(v)*1.2-.05+.35*T(big,u*1.5,v*.2),0,1)[:,None]; return k*(1-d*.62)
def sh_flu(u,v,w): return np.array([.125,.155,.185])*(1+.2*T(tex,u*1.2,v*.2)+.22*T(big,u,v*.1))[:,None]
n=6000000; put(body,rng.random(n)*.998+.001,(rng.random(n)*2-1)*np.pi,n,sh_body)
for sd in(1,-1): m=1700000; put(fin(sd),rng.random(m)*.998+.001,rng.random(m)*2*np.pi,m,sh_fin)
m=2200000; put(fluke,(rng.random(m)*2-1)*.997,rng.random(m)*2*np.pi,m,sh_flu)
x,y,z,c=map(np.concatenate,(xs,ys,zs,cs)); ix=x.astype(int);iy=y.astype(int); k=(ix>=0)&(iy>=0)&(ix<W*S)&(iy<H*S); id=iy[k]*W*S+ix[k]; z=z[k]; c=c[k]
zb=np.full(W*H*S*S,-1e9); np.maximum.at(zb,id,z); f=z>zb[id]-.05                      # average everything near the front
cnt=np.bincount(id[f],minlength=zb.size); im=np.stack([np.bincount(id[f],c[f,i],zb.size) for i in range(3)],-1)/np.maximum(cnt,1)[:,None]
a=(cnt>0).astype(np.float32).reshape(H*S,W*S); im=im.reshape(H*S,W*S,3)
print('fill',a.mean(), x.min()/S,x.max()/S,y.min()/S,y.max()/S)
P_=np.dstack([im*a[...,None],a]).reshape(H,S,W,S,4).mean((1,3)); A=P_[...,3:]; rgb=P_[...,:3]/np.maximum(A,1e-3)
rgb=1-np.exp(-rgb*1.75); rgb=np.clip(rgb,0,1)**(1/2.1)
o=np.dstack([rgb*255,A*255]).round().astype(np.uint8); I=Image.fromarray(o); I.save(OUT+'/ocean-whale.png'); I.save(OUT+'/ocean-whale.webp',quality=82,method=6)
