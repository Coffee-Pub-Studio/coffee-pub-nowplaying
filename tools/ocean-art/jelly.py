# Paints the Ocean theme's jellyfish: 24 steps of one swimming stroke, in two colours, and one still of each.
# python3 tools/ocean-art/jelly.py <folder>   (needs numpy, scipy, pillow). Copy the .webp files it writes to public/themes/art/.
import numpy as np, sys
from scipy.ndimage import gaussian_filter as gf
from PIL import Image
# A jellyfish as light: millions of faint points on the bell, the frilled arms and the threads add up, so the bell's edge
# glows the way a thin clear skin does. One turn of the swimming stroke in N frames that loop.
OUT=sys.argv[1]; N=24; W,H=120,216; S=3
def splat(im,x,y,w):
    x=x*S;y=y*S; ix=np.floor(x).astype(int);iy=np.floor(y).astype(int); fx=x-ix;fy=y-iy
    for dx in(0,1):
        for dy in(0,1):
            a=ix+dx;b=iy+dy; k=(a>=0)&(a<W*S)&(b>=0)&(b<H*S)
            im+=np.bincount(b[k]*W*S+a[k],((fx if dx else 1-fx)*(fy if dy else 1-fy)*w)[k],W*S*H*S).reshape(H*S,W*S)
def frame(i):
    R=np.random.default_rng(5); ph=2*np.pi*i/N; im=np.zeros((H*S,W*S)); arms=np.zeros_like(im); thr=np.zeros_like(im); org=np.zeros_like(im)
    sq=.5-.5*np.cos(ph-.45*np.sin(ph))                # 0 open .. 1 squeezed
    cx=W/2; top=26-5*np.sin(ph-1.1); rad=37*(1-.2*sq); hgt=35*(1+.17*sq); tilt=.28
    def bell(u,t,k=1.):                                # u 0 crown .. 1 rim
        a=u*np.pi*.5; prof=np.sin(a)**.86*(1-.1*sq*u**4)+.05*np.sin(np.pi*u)
        rr=rad*k*prof*(1+.028*np.cos(16*t)*u**5); yy=top+hgt*(1-np.cos(a*1.06)*1.0)*k+(1-k)*4+2.2*np.cos(16*t)*u**8
        return cx+rr*np.sin(t), yy+rr*np.cos(t)*tilt*(.3+.7*u), rr
    n=700000; u=R.random(n)**.62; t=R.random(n)*2*np.pi
    x,y,_=bell(u,t); rib=.62+.75*np.exp(-((((t*16/(2*np.pi))%1)-.5)/.13)**2)*u**1.5; w=rib*(.55+.9*u**6+.8*(1-u)**3)
    splat(im,x,y,w*1.0)
    x,y,_=bell(u[:300000]*.97,t[:300000],.86); splat(im,x,y,np.full(300000,.7))
    m=70000; t=R.random(m)*2*np.pi; x,y,_=bell(.985+.015*R.random(m),t); splat(im,x,y,np.full(m,1.5))        # rim
    m=90000; q=R.integers(0,4,m); a=R.random(m)*2*np.pi; ln=1+.10*R.standard_normal(m)                        # four pale rings inside
    ca=q*np.pi/2+.5; ox=np.cos(ca)*12.5*(1-.15*sq); oy=np.sin(ca)*12.5*.46
    splat(org,cx+ox+5.6*np.cos(a)*ln,top+hgt*.5+oy+3.5*np.sin(a)*ln,np.full(m,.36))
    base=top+hgt*.72
    for k in range(4):                                 # frilled arms
        m=95000; s=R.random(m)**.8; a0=k*np.pi/2+.4; sway=np.sin(ph-s*4.2+k*1.3)*(2+8*s)+np.sin(s*7+k*2)*4*s
        width=(8.5*(1-s)**.7+1.4)*(.65+.35*np.sin(s*46+k+ph)); v=R.random(m)*2-1
        x=cx+np.cos(a0)*7*(1-s*.5)+sway+v*width; y=base+s*(80+k*9)*(1-.07*sq)+np.cos(a0)*1.5+np.sin(v*9+s*60+k)*1.5
        splat(arms,x,y,(1-s)**.8*(.35+.65*np.abs(v)**2.5)*1.25)
    for k in range(20):                                # threads from the rim
        m=11000; s=R.random(m); t0=2*np.pi*(k+.5)/20; bx,by,_=bell(1.,t0); L=95+45*np.sin(k*2.3)
        x=bx+(cx-bx)*s*.42+np.sin(ph-s*5.5+k*.9)*(1+8*s)+np.sin(s*5+k*1.7)*5*s; y=by+s*L*(1-.09*sq)
        splat(thr,x+R.standard_normal(m)*.16,y,(1-s)**1.1*1.0)
    for a,s_ in((im,.55),(org,1.2),(arms,.6),(thr,.45)): a[:]=gf(a,s_*S/2)
    return im,org,arms,thr
def enc(L): return (np.clip(L,0,1)**(1/1.25)*255).round().astype(np.uint8)
def main():
    out={'aqua':np.zeros((H,W*N,3)),'rose':np.zeros((H,W*N,3))}
    e=np.minimum(np.minimum(np.arange(W),np.arange(W)[::-1])/6,1)[None,:]*np.minimum(np.minimum(np.arange(H),np.arange(H)[::-1])/8,1)[:,None]
    # how much red, green and blue the skin, the rings, the arms, the threads and the glow give off
    C={'aqua':((.0042,.0125,.0150),(.018,.020,.019),(.011,.0145,.0165),(.007,.0135,.0165),(.0035,.0085,.0110)),
       'rose':((.0200,.0050,.0100),(.024,.014,.015),(.0195,.0095,.0125),(.0200,.0070,.0115),(.0135,.0028,.0072))}
    for i in range(N):
        b,o,a,t=[z.reshape(H,S,W,S).mean((1,3)) for z in frame(i)]; g=gf(b+o*.8+a*.5,7)
        for k,c in C.items(): out[k][:,i*W:(i+1)*W]=(1-np.exp(-sum(m[...,None]*np.array(q) for m,q in zip((b,o,a,t,g),c))))*e[...,None]
    for k,L in out.items():
        Image.fromarray(enc(L)).save(f'{OUT}/ocean-jelly-{k}.png'); Image.fromarray(enc(L)).save(f'{OUT}/ocean-jelly-{k}.webp',quality=80,method=6)
        f=L[:,W*4:W*5]; al=np.clip(f.max(-1),1e-4,1)**(1/1.25)                                    # one still jelly with a clear background
        Image.fromarray(np.dstack([enc(f/np.clip(f.max(-1),1e-4,1)[...,None]),(al*255).round().astype(np.uint8)])).save(f'{OUT}/ocean-jelly-{k}-one.webp',quality=86,method=6)
main()
