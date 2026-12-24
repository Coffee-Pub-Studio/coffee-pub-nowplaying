# Paints the Ocean theme's water, its shafts of light and the net of light on the frame.
# python3 tools/ocean-art/water.py <folder>   (needs numpy, scipy, pillow). Copy the .webp files it writes to public/themes/art/.
import numpy as np, sys
from scipy.ndimage import gaussian_filter as gf, gaussian_filter1d as g1
from PIL import Image
OUT=sys.argv[1]; n=800; rng=np.random.default_rng(12)
y,x=np.mgrid[0:n,0:n]/(n-1.)
def mix(a,b,t): return a+(b-a)*t[...,None]
def sm(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
# the water: moonlit above, almost black below, a drowned mountain far down
c=mix(np.array([.055,.36,.46]),np.array([.012,.125,.225]),sm(0,.5,y)); c=mix(c,np.array([.004,.030,.075]),sm(.35,1,y))
c=c+np.array([.16,.36,.36])*np.exp(-(((x-.46)/.42)**2+((y+.06)/.30)**2))[...,None]*.75
v=gf(rng.standard_normal((n,n)),60); v/=v.std(); c*=(1+.07*v)[...,None]
def ridge(base,amp,seed):
    r=np.random.default_rng(seed); l=sum(g1(r.standard_normal(n),s,mode='wrap')*s**.5*w for s,w in((70,1.5),(26,.7),(9,.35),(3,.16))); return base-amp*(l-l.mean())/np.abs(l).max()
for base,amp,col,seed in((.80,.10,(.006,.062,.118),3),(.89,.085,(.004,.036,.078),8),(.97,.07,(.002,.016,.040),5)):
    R=ridge(base,amp,seed)[None,:]; m=sm(-.003,.003,y-R); c=mix(c,np.array(col)*1.,m*(1-.35*sm(0,.25,y-R)))
c+=(rng.random((n,n))[...,None]-.5)*.004
def out(c,name,q=82): i=Image.fromarray((np.clip(c,0,1)**(1/2.0)*255).round().astype(np.uint8)); i.save(f'{OUT}/{name}.webp',quality=q,method=6); i.save(f'{OUT}/{name}.png')
c=c*mix(np.array([.20,.235,.29]),np.array([.44,.50,.60]),sm(.1,.8,y)); out(c,'ocean-deep',86)
# shafts of moonlight, fanned from a point above the surface; the page lays two copies over each other and lets them drift
ax,ay=.44,-.55; th=np.arctan2(x-ax,y-ay); d=np.hypot(x-ax,y-ay)
q=np.zeros(3000)
for s,w in((60,1.),(24,.8),(9,.42)): z=g1(rng.standard_normal(3000),s); q+=w*z/z.std()
q=np.clip(q*.42-.05,0,None)**1.25; sh=np.interp(th,np.linspace(-1.2,1.2,3000),q)
sh=gf(sh,1.2)*np.exp(-np.clip(y,0,1)*2.5)*(1-sm(.68,1,y))*sm(1.05,.55,np.abs(th))
out((sh[...,None]*np.array([.16,.42,.46]))**1.05,'ocean-rays',78)
# light dancing on glass: a net of bright lines that tiles
m=512; Y,X=np.mgrid[0:m,0:m]/m*2*np.pi
cell=np.full((m,m),9.); c2=cell.copy(); P=rng.random((44,2))
wx=.018*np.sin(3*X+np.sin(2*Y)); wy=.018*np.cos(2*Y+np.sin(3*X)); U,V=X/(2*np.pi)+wx,Y/(2*np.pi)+wy
for p in P:
    dx=np.abs(U-p[0]);dx=np.minimum(dx%1,1-dx%1);dy=np.abs(V-p[1]);dy=np.minimum(dy%1,1-dy%1); dd=np.hypot(dx,dy); c2=np.where(dd<cell,cell,np.minimum(c2,dd)); cell=np.minimum(cell,dd)
e=c2-cell; net=np.exp(-(e/.012)**1.1)+.45*np.exp(-(e/.04)**1.2)+.12*np.exp(-e/.09); net=gf(net,1.1,mode='wrap'); al=np.clip(net/net.max(),0,1)
Image.fromarray(np.dstack([np.full((m,m),225),np.full((m,m),250),np.full((m,m),255),al*255]).astype(np.uint8)).save(OUT+'/ocean-caustics.webp',quality=70,method=6)
Image.fromarray((al*255).astype(np.uint8)).save(OUT+'/ocean-caustics.png')
