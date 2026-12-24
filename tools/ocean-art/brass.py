# Paints the Ocean theme's brass: the porthole, the plate behind Flip and Digital, the frame's corner and the panel's edge.
# python3 tools/ocean-art/brass.py <folder>   (needs numpy, scipy, pillow). Copy the .webp files it writes to public/themes/art/.
import numpy as np, sys
from scipy.ndimage import gaussian_filter as gf, map_coordinates
from PIL import Image
OUT=sys.argv[1]
def plateau(d,w,H,rad):            # d = distance inside the near edge, w = width: a raised strip with rounded edges
    e=np.minimum(d,w-d); q=np.clip(e,0,rad)
    return np.where(e>0,H-rad+np.sqrt(np.maximum(rad*rad-(rad-q)**2,0)),0)
def noise(shape,sig,seed,an=None):
    r=np.random.default_rng(seed).standard_normal(shape).astype(np.float32)
    n=gf(r,sig if an is None else an,mode='wrap'); return n/n.std()
def hexd(x,y,ap):                  # distance inside a hexagon
    a=np.abs(x);b=np.abs(y); return ap-np.maximum(b,a*.8660+b*.5)
def nut(h,X,Y,cx,cy,s,rot,base):
    m=(np.abs(X-cx)<3.4*s)&(np.abs(Y-cy)<3.4*s); x=(X[m]-cx)/s;y=(Y[m]-cy)/s
    c,sn=np.cos(rot),np.sin(rot); u=x*c+y*sn; v=-x*sn+y*c; rr=np.hypot(x,y)
    H=np.where(rr<2.75,plateau(2.75-rr,99,.35,.3),0)                       # washer
    d=hexd(u,v,2.05); hx=np.where(d>0,1.7-np.maximum(0,rr-1.85)**2*.9,0)   # hex with chamfered corners
    hx=np.where(d>0,np.minimum(hx,.45+d*9),0); H=np.maximum(H,hx)
    dm=np.where(rr<1.72,1.55+np.sqrt(np.maximum(1.72**2-rr**2,0))*.95,0); H=np.maximum(H,dm)
    t=h[m]; h[m]=np.where(H>0,base+H*s,t)
def shade(h,px,seed,brush,ink=None):
    """h in units, px = pixels per unit. Returns rgb (linear-ish), seen from straight above."""
    h=gf(h,.09*px); hb=h+brush
    gy,gx=np.gradient(hb*px); nz=1/np.sqrt(1+gx*gx+gy*gy); nx=-gx*nz; ny=-gy*nz   # image y points down
    P=np.mgrid[-1:1:h.shape[0]*1j,-1:1:h.shape[1]*1j].astype(np.float32); rx=2*nz*nx+P[1]*.3; ry=2*nz*ny+P[0]*.36;   # the eye is near, so flat brass is not one flat colour
    rz=2*nz*nz-1
    def lobe(x,y,z,p): l=(x*x+y*y+z*z)**.5; return np.clip((rx*x+ry*y+rz*z)/l,0,1)**p
    up=-ry
    e=np.zeros(h.shape+(3,),np.float32)
    def add(v,c):
        for i in range(3): e[...,i]+=v*c[i]
    add(np.ones_like(h)*.085,(1,1,1.15))
    add(.34*(1/(1+np.exp(-(up-.12)*9))),(1,.95,.88))              # bright sky above a dark horizon
    add(.24*np.exp(-((up+.62)/.16)**2),(1,.86,.62))               # light off the deck, from below
    add(1.35*lobe(-.62,-.72,.62,9),(1,.93,.8))                    # the lamp, upper left
    add(2.6*lobe(-.5,-.62,.72,90),(1,.96,.88))
    add(.55*lobe(.85,-.3,.35,7),(.62,.82,1.2))                    # moonlight, right
    add(.34*lobe(.2,.9,.5,6),(.45,.75,.95))
    # crevices
    ao=np.ones_like(h)
    for s,k in((.35,.9),(1.1,.5),(2.6,.22)): ao*=np.clip(1-k*np.maximum(gf(h,s*px)-h,0)/s**.5,.12,1)
    sh=np.zeros_like(h); H0=h; n=26
    for i in range(1,n):                                          # shadow of the lamp
        t=i*.22*px; s=np.roll(H0,(int(round(t*.62)),int(round(t*.54))),(0,1)); sh=np.maximum(sh,s-H0-i*.22*.95)
    lit=1-.62*np.clip(gf(np.clip(sh/.35,0,1),.12*px),0,1)
    N=noise(h.shape,1.6*px,seed+3); M=noise(h.shape,.35*px,seed+4)
    base=np.array([1.06,.70,.285]); col=e*base*ao[...,None]*lit[...,None]*(1+.05*N[...,None]+.03*M[...,None])
    dirt=np.clip((1-ao)*1.25+.09*N+.05*M-.12,0,1)*.85             # sea air: brown, then green, in the corners
    g=np.clip(.5+.5*N,0,1)[...,None]
    pat=(np.array([.13,.075,.03])*(1-g)+np.array([.085,.17,.145])*g)*(.45+1.1*np.clip(-.35*nx-.55*ny+.6*nz,0,1))[...,None]
    col=col*(1-dirt[...,None])+pat*dirt[...,None]
    if ink is not None: col=col*(1-ink[...,None])+np.array([.012,.02,.03])*ink[...,None]      # black wax in the engraving
    return col
def tone(c): c=np.clip(c*1.12,0,None); c=c*(1+c/5.5)/(1+c*.62); return np.clip(c,0,1)**(1/2.05)
def save(rgb,a,name,k,q=90):
    im=np.dstack([tone(rgb)*255,np.clip(a,0,1)*255]).round().astype(np.uint8)
    # shrink with the colour weighted by alpha
    f=im.astype(np.float32); A=f[...,3:]/255; P=np.dstack([f[...,:3]*A,A]); H,W=P.shape[0]//k,P.shape[1]//k
    P=P[:H*k,:W*k].reshape(H,k,W,k,4).mean((1,3)); o=np.dstack([P[...,:3]/np.maximum(P[...,3:],1e-4),P[...,3:]*255])
    Image.fromarray(np.clip(o,0,255).round().astype(np.uint8)).save(f'{OUT}/{name}.png'); Image.fromarray(np.clip(o,0,255).round().astype(np.uint8)).save(f'{OUT}/{name}.webp',quality=q,method=6)
def grid(w,h,px): y,x=np.mgrid[0:round(h*px),0:round(w*px)].astype(np.float32); return (x+.5)/px,(y+.5)/px
def cover(rgb,metal,inside,d,px):
    """metal = 0..1 mask, inside = mask of the glass, d = distance in from the rim. Adds the rim's shadow on the glass."""
    sh=np.exp(-np.maximum(d,0)/2.1)*.78+np.exp(-np.maximum(d,0)/7)*.3
    a=np.where(inside,np.clip(sh,0,.93),0); a=np.maximum(a,metal); return rgb*metal[...,None],a

def porthole(px=24,k=2):
    X,Y=grid(100,100,px); x=X-50;y=Y-50; r=np.hypot(x,y); th=np.arctan2(x,-y)
    h=plateau(r-39.6,8.6,2.1,.85); h=np.maximum(h,np.where((r>35.8)&(r<41),plateau(r-35.8,5.1,3.7,2.5),0))
    g=np.exp(-((r-41.55)/.2)**2)*.35+np.exp(-((r-46.95)/.13)**2)*.22
    m=(th/(2*np.pi)*60)%60; f=np.abs((m+.5)%1-.5)*(2*np.pi/60)*r; hour=np.abs((m+2.5)%5-2.5)<.5
    g+=np.where((r>42.4)&(r<45.4)&~hour,np.clip((.17-f)/.1,0,1)*.42*np.clip(np.minimum(r-42.4,45.4-r)/.12,0,1),0)
    ink=np.clip((np.where((r>42.4)&(r<45.4)&~hour,np.clip((.17-f)/.1,0,1),0)),0,1)*.85; h-=g
    for i in range(12):
        t=i*np.pi/6; nut(h,X,Y,50+43.95*np.sin(t),50-43.95*np.cos(t),1.0,t+.3*np.sin(i*7.3),2.1)
    # turned on a lathe: fine rings, and a few knocks
    rng=np.random.default_rng(4); p=rng.standard_normal(4096); ring=np.interp(r*30,np.arange(4096),gf(p,1.2)); br=ring*.004+noise(h.shape,.9*px,8)*.012+noise(h.shape,.12*px,9)*.0016
    met=np.clip((r-35.8)*px*.8,0,1)*np.clip((48.2-r)*px*.8,0,1)
    c,a=cover(shade(h,px,1,br*(met>0),ink),met,r<36.2,35.9-r,px); save(c,a,'ocean-porthole',k)
def rr(X,Y,x0,y0,x1,y1,R):
    qx=np.abs(X-(x0+x1)/2)-(x1-x0)/2+R; qy=np.abs(Y-(y0+y1)/2)-(y1-y0)/2+R
    return R-np.hypot(np.maximum(qx,0),np.maximum(qy,0))-np.minimum(np.maximum(qx,qy),0)      # distance inside
AT=[[94,8.1],[131,8.1],[171.5,11],[180,54],[171.5,97],[131,99.9],[94,99.9],[57,99.9],[16.5,97],[8,54],[16.5,11],[57,8.1]]
def plate(px=20,k=2):
    X,Y=grid(188,108,px); d=rr(X,Y,3.6,3.6,184.4,104.4,13)
    h=plateau(d,8.6,2.0,.8); h=np.maximum(h,np.where((d>7.2)&(d<11.6),plateau(d-7.2,4.3,3.2,2.1),0))
    h-=np.exp(-((d-7.05)/.18)**2)*.3+np.exp(-((d-1.25)/.13)**2)*.22
    for i,p in enumerate(AT): nut(h,X,Y,p[0],p[1],.92 if i%3 else 1.0,i*1.7,2.0)
    br=noise(h.shape,None,5,(.05*px,2.2*px))*.0022+noise(h.shape,.9*px,8)*.012
    met=np.clip(d*px*.8,0,1)*np.clip((11.5-d)*px*.8,0,1)
    c,a=cover(shade(h,px,2,br*(met>0)),met,d>11.1,d-11.4,px); save(c,a,'ocean-plate',k)
def corner(px=60,k=3):
    """A cast corner bracket with one nut, top left; the frame turns it for the other three."""
    X,Y=grid(24,24,px); S=np.minimum(X,Y); L=np.maximum(X,Y)
    dd=rr(X,Y,1,1,60,60,5.2); arm=np.minimum(np.minimum(dd,6.4-dd),21.5-L); lobe=3.7-np.hypot(X-21.2+3.9,Y-4.2); lob2=3.7-np.hypot(X-4.2,Y-21.2+3.9)
    d=np.maximum(np.maximum(arm,lobe),lob2); h=np.where(d>0,plateau(np.clip(d,0,99),999,1.3,.7),0)
    h-=np.exp(-((d-1.05)/.13)**2)*.2
    nut(h,X,Y,5.6,5.6,1.0,.4,1.25); nut(h,X,Y,17.3,4.2,.62,.1,1.25); nut(h,X,Y,4.2,17.3,.62,.8,1.25)
    met=np.clip(d*px*.8,0,1); br=noise(h.shape,.9*px,8)*.012+noise(h.shape,.1*px,9)*.0012
    save(shade(h,px,3,br*(met>0)),met,'ocean-corner',k)
def bead(px=20,k=2):
    """The panel's edge: one slim brass bead, cut in nine for border-image (24 px corners)."""
    X,Y=grid(30,30,px); d=rr(X,Y,.3,.3,29.7,29.7,6.6); h=plateau(d,2.2,1.5,1.1); br=noise(h.shape,.9*px,8)*.008
    met=np.clip(d*px*.8,0,1)*np.clip((2.2-d)*px*.8,0,1); save(shade(h,px,3,br*(met>0)),met,'ocean-bead',k)
if __name__=='__main__':
    w=sys.argv[2:] or ['porthole','plate','corner','bead']
    for n in w: globals()[n]()
