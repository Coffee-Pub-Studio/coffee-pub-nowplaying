# The cloud bank of the Raven Post theme: white clouds on a clear ground that join up left to right.
# python3 tools/ravenpost-clouds.py    Needs numpy, scipy, Pillow.
import os
import numpy as np; from PIL import Image; from scipy.ndimage import zoom
W,H=1200,504; r=np.random.RandomState(12)
def n(cy,cx,seed):   # one octave, joined at the sides
    g=np.random.RandomState(seed).rand(cy+3,cx); g=np.concatenate([g,g[:,:4]],1); y=np.linspace(1,cy+1,H,endpoint=False); x=np.linspace(0,cx,W,endpoint=False); i,j=y.astype(int),x.astype(int); u,v=(y-i)[:,None],(x-j)[None]; u,v=u*u*(3-2*u),v*v*(3-2*v); a=lambda p,q:g[(i+p)[:,None],(j+q)[None]]
    return (a(0,0)*(1-v)+a(0,1)*v)*(1-u)+(a(1,0)*(1-v)+a(1,1)*v)*u
def f(k0,o,s): 
    t=0;w=0;a=1
    for k in range(o): t=t+a*n(int(k0*1.6*2**k),k0*2**k,s+k); w+=a; a*=.55
    return t/w
d=f(4,7,3); y=np.linspace(0,1,H)[:,None]; env=np.clip(y*3,0,1)**.5*np.clip((1-y)*2.6,0,1); a=np.clip((d-.53+.05*(env-1)*3)/.17,0,1)*env; a=a*a*(3-2*a)
up=np.roll(d,9,0); sh=np.clip(.80+(d-up)*3.4+.10*(f(9,5,30)-.5)*2,.55,1); im=np.dstack([sh*255*.985,sh*255*.99,np.clip(sh*255*1.02,0,255),a*235]).astype('uint8'); Image.fromarray(im,'RGBA').save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'themes', 'art', 'ravenpost-clouds.webp'),quality=80)
