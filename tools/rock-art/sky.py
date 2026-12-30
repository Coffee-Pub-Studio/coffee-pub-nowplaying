import numpy as np, os; O=os.environ.get('O','out')
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, map_coordinates
import sys; TALL='tall' in sys.argv; W,H=(1152,2048) if TALL else (2048,1152); y,x=np.mgrid[0:H,0:W]/H; ax=W/H; rs=np.random.RandomState(7)
h=lambda c:np.array([int(c[i:i+2],16) for i in (1,3,5)],float)/255
def ramp(t,st): p=[q for q,_ in st]; c=np.array([h(k) for _,k in st]); return np.stack([np.interp(t,p,c[:,i]) for i in range(3)],-1)
def fb(sx,sy,o,seed,dx=0):
    z=0;w=1
    for k in range(o): g=np.random.RandomState(seed+k).rand(256,256); g=blur(g,.6,mode='wrap'); z=z+w*(map_coordinates(g,[(y*sy*2**k).ravel()%256,((x+dx)*sx*2**k).ravel()%256],order=3,mode='grid-wrap').reshape(H,W)-.5); w*=.52
    return z*2.6
st=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
over=lambda b,c,a:b*(1-a[...,None])+c*a[...,None]
def grain(im,k=.022): return im+k*rs.randn(H,W,1)
def save(im,n,q=90): Image.fromarray((np.clip(im,0,1)*255).astype('u1')).save(O+f'/{n}.webp',quality=q,method=6)
# ---- airbrushed dusk ----
hz=.60; t=y/hz
s=ramp(t,[(0,'#141344'),(.22,'#33246e'),(.42,'#7a3387'),(.60,'#cf4a7c'),(.76,'#f9785a'),(.90,'#ffb25a'),(1.02,'#ffdc8c')])
sx,sy,r=.545*ax,.475,.135; d=np.hypot(x-sx,y-sy); s=s+np.exp(-(d/.30)**1.5)[...,None]*h('#ff9a4a')*.42
for i,(rr,c) in enumerate(((.50,'#ff7a6a'),(.385,'#ff8e62'),(.285,'#ffa85c'))): s=over(s,h(c),.16*(1-st(rr-.004,rr+.004,d))*(.45+.55*st(rr-.12,rr,d)))   # airbrushed rings round the sun
s=over(s,ramp((y-sy+r)/(2*r),[(0,'#fff3b8'),(.5,'#ffcf5e'),(1,'#ff8a3c')]),1-st(r-.0015,r+.0015,d))
for k,(cy,th,sd,dn) in enumerate(((.10,.05,5,.55),(.20,.045,15,.75),(.31,.035,25,.9),(.40,.022,35,.95),(.47,.014,45,.8),(.525,.010,55,.8))):
    n=fb(1.5+.5*k,13+5*k,5,sd); e=np.exp(-((y-cy-.012*np.sin(x*3+k))/th)**2); a=st(.02,.75,n+e*1.15-.75); lit=st(.1,.9,n-fb(1.5+.5*k,13+5*k,5,sd,0)*0-np.roll(n,-9,0)*.0+.5*np.roll(n,7,0)-.4*np.roll(n,-7,0)); base=ramp(np.full_like(x,cy/hz),[(0,'#4a2f86'),(.4,'#93397f'),(.75,'#c94866'),(1,'#d8604e')]); top=ramp(np.full_like(x,cy/hz),[(0,'#b45a9c'),(.4,'#ff8f7c'),(.75,'#ffb878'),(1,'#ffe0a0')]); s=over(s,over(base,top,lit),a*dn)
stars=np.zeros((H,W))
for i in range(620):
    u,v=rs.rand()*W,rs.rand()**1.8*.34*H; k=rs.rand()**5; q=int(3+9*k); X,Y=int(u),int(v)
    if Y>q and Y<H-q and q<X<W-q: g=np.mgrid[-q:q+1,-q:q+1]; stars[Y-q:Y+q+1,X-q:X+q+1]+=np.exp(-(g[0]**2+g[1]**2)/(.5+3.5*k))*(.35+.65*k)
s=s+(stars*np.clip(1-y/.36,0,1))[...,None]*np.array([1,.95,.9])
def comp(sky,name,g=1.0):
    im=Image.open(O+f'/{name}.png').convert('RGBA').resize((W,H),Image.LANCZOS); a=np.asarray(im)/255.; return over(sky,a[...,:3],a[...,3])
import sys
if 'land' in sys.argv:
    im=comp(s,'land-tall' if TALL else 'land'); glow=blur(np.clip(im-.72,0,1),(26,26,0)); im=1-(1-im)*(1-glow*.9); save(grain(im,.026),'bg-road-tall' if TALL else 'bg-road',82)
# ---- the planetarium dome ----
if 'dome' in sys.argv:
    s=ramp(y/.8,[(0,'#03041a'),(.45,'#0a0d3a'),(.75,'#1c1c68'),(.92,'#4a2f8e'),(1.05,'#8a4a9e')]); X=(x-ax/2); Yc=y-1.0; x=x+.42 if TALL else x
    u=(x-.2)*.80+(y-.1)*.95; v=-(x-.2)*.62+(y-.1)*.78+.05*fb(2,2,3,71); band=np.exp(-((v+.21)/.17)**2); n=fb(3,3,7,81); n2=fb(6,6,6,91); dust=st(.05,.7,fb(5,5,6,101)+.55*np.exp(-((v+.2)/.055)**2)-.35)
    neb=band*(.55+.55*n)*(1-.8*dust); s=s+np.clip(neb,0,1)[...,None]*(h('#7a7ae0')*.62+h('#ff7ac0')[None,None]*.38*np.clip(n2+.3,0,1)[...,None])*1.0
    pts=np.zeros((H,W,3)); C=[h('#cfe0ff'),h('#fff4e0'),h('#ffd2a8'),h('#a8c4ff')]
    for i in range(5200):
        uu,vv=rs.randint(6,W-6),rs.randint(6,int(H*.86)); p=.3+.9*band[vv,uu]
        if rs.rand()>p: continue
        k=rs.rand()**9; q=2+int(9*k); 
        if vv<=q or uu<=q or uu>=W-q: continue
        g=np.mgrid[-q:q+1,-q:q+1]; b=np.exp(-(g[0]**2+g[1]**2)/(.4+4*k))*(.25+.9*k**.5); pts[vv-q:vv+q+1,uu-q:uu+q+1]+=b[...,None]*C[rs.randint(4)]
    s=s+pts
    # faint meridian lines of the dome's panels
    a=np.arctan2(X,1.35-y); rr=np.hypot(X,1.35-y); s=s*(1-.10*(np.abs(((a*14)%1)-.5)>.488)[...,None])*(1-.08*(np.abs(((rr*9)%1)-.5)>.49)[...,None])
    im=comp(s,'dome-tall' if TALL else 'dome'); glow=blur(np.clip(im-.7,0,1),(18,18,0)); im=1-(1-im)*(1-glow*.8); save(grain(im,.012),'bg-laser-tall' if TALL else 'bg-laser',82)
if 'den' in sys.argv:
    im=np.asarray(Image.open('out/den.png').convert('RGB').resize((W,H),Image.LANCZOS))/255.; g=blur(np.clip(im-.6,0,1),(40,40,0)); im=1-(1-im)*(1-g*np.array([1.1,.7,.4])); q=np.hypot((x/ax-.5)*1.15,(y-.5))*1.0; im=im*(1-.42*st(.35,.85,q))[...,None]; save(grain(im,.016),'bg-den')
