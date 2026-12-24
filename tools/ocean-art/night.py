# Paints the still parts of the Moonlit Ocean background (public/scenes/ocean-night.js): the headland with its lighthouse, the
# sea stacks, and the wave and cloud tiles the page's water and sky are made from.
# python3 tools/ocean-art/night.py <folder> [land|stack|tiles]   (needs numpy, scipy, numba, pillow). Copy the .webp files to public/themes/art/.
# The camera is 14 m above the sea; one unit on screen is 1/1100 of the distance. The page uses the same numbers for the water.
import sys, numpy as np
from math import sqrt, floor, exp, sin, cos
from numba import njit, prange
from scipy.ndimage import gaussian_filter as gf
from PIL import Image
OUT=sys.argv[1]; WHAT=sys.argv[2] if len(sys.argv)>2 else 'all'
F,CAM=1100.,14.
PERM=np.random.default_rng(8).permutation(4096).astype(np.int64)

@njit(cache=False)
def h3(i,j,k): return PERM[(PERM[(PERM[i&4095]+j)&4095]+k)&4095]/4095.
@njit(cache=False)
def n3(x,y,z):
    i,j,k=int(floor(x)),int(floor(y)),int(floor(z)); x-=i;y-=j;z-=k
    x=x*x*x*(x*(x*6-15)+10);y=y*y*y*(y*(y*6-15)+10);z=z*z*z*(z*(z*6-15)+10)
    a=h3(i,j,k)*(1-x)+h3(i+1,j,k)*x; b=h3(i,j+1,k)*(1-x)+h3(i+1,j+1,k)*x
    c=h3(i,j,k+1)*(1-x)+h3(i+1,j,k+1)*x; d=h3(i,j+1,k+1)*(1-x)+h3(i+1,j+1,k+1)*x
    return ((a*(1-y)+b*y)*(1-z)+(c*(1-y)+d*y)*z)*2-1
@njit(cache=False)
def fbm(x,y,z,o):
    s=0.;a=.5
    for _ in range(o): s+=a*n3(x,y,z); x,y,z=x*1.6+y*1.2+7.1,y*1.6-x*1.2+3.7,z*2.03+1.3; a*=.5
    return s
@njit(cache=False)
def ridge(x,y,z,o):
    s=0.;a=.5
    for _ in range(o): n=1-abs(n3(x,y,z)); s+=a*n*n; x,y,z=x*1.6+y*1.2+7.1,y*1.6-x*1.2+3.7,z*2.03+1.3; a*=.5
    return s
@njit(cache=False)
def sst(a,b,x):
    t=min(1.,max(0.,(x-a)/(b-a))); return t*t*(3-2*t)

LX,LD=-93.,172.          # the lighthouse stands here
@njit(cache=False)
def blob(x,d,cx,cd,rx,rd,rot):
    c,s=cos(rot),sin(rot); u=((x-cx)*c+(d-cd)*s)/rx; v=(-(x-cx)*s+(d-cd)*c)/rd
    r=sqrt(u*u+v*v)+1e-6; return (1-r)*min(rx,rd)
@njit(cache=False)
def smax(a,b,k):
    h=max(0.,min(1.,.5+.5*(a-b)/k)); return b*(1-h)+a*h+k*h*(1-h)
@njit(cache=False)
def inside(x,d,scene):   # metres in from the coast (negative = sea)
    wx=x+7*fbm(x*.035,d*.035,.3,3); wd=d+7*fbm(x*.035+9,d*.035,4.3,3)
    if scene==0:
        s=blob(wx,wd,-150.,190.,78.,46.,-.12); s=smax(s,blob(wx,wd,-190.,150.,70.,42.,.3),12.); s=smax(s,blob(wx,wd,-88.,176.,24.,20.,0.),10.)
    else: s=-99.
    g=ridge(x*.085,d*.085,2.,4)
    return s-7*(g-.45)
@njit(cache=False)
def height(x,d,scene):
    if scene==0:
        s=inside(x,d,0)
        top=20+5.5*sst(0.,60.,s)+2.6*fbm(x*.03,d*.03,8.,4)
        q=sqrt((x-LX)**2+(d-LD)**2); top=top*sst(8.,24.,q)+21.6*(1-sst(8.,24.,q))
        t=sst(-1.,15.,s+1.6*fbm(x*.22,d*.22,1.,3))
        t=.30*t+.70*sst(.12,.9,t)
        led=.055*sin(t*17+2*fbm(x*.05,d*.05,3.,2))*t*(1-t)*4
        h=(t+led)*top-2.2
        b=.5+.9*fbm(x*.15,d*.15,11.,2)+.12*fbm(x*.6,d*.6,11.,2); h=max(h,-4.6+9.*b*sst(-22.,-2.,s)*(1-sst(4.,9.,s))-3.*(1-sst(-20.,-6.,s)))       # boulders at the foot
        h+=(.9*fbm(x*.45,d*.45,5.,4))*(1-.8*sst(.85,1.,t))
        r=blob(x+3*fbm(x*.12,d*.12,1.,3),d+3*fbm(x*.12,d*.12,7.,3),-43.,163.,9.,8.,.3); h=max(h,-3+13.*sst(-1.,7.,r)+2.2*fbm(x*.3,d*.3,2.,4)*sst(-2.,2.,r)-6*(1-sst(-4.,0.,r)))
        r=blob(x+3*fbm(x*.12,d*.12,1.,3),d+3*fbm(x*.12,d*.12,7.,3),-27.,150.,6.,5.,.0); h=max(h,-3+6.*sst(-1.,5.,r)+2*fbm(x*.3,d*.3,2.,4)*sst(-2.,2.,r)-6*(1-sst(-4.,0.,r)))
        return h
    wx=x+3*fbm(x*.09,d*.09,1.,4); wd=d+3*fbm(x*.09,d*.09,7.,4)
    h=-9.
    for (cx,cd,rx,rd,H) in ((146.,330.,24.,18.,42.),(176.,338.,15.,13.,21.),(119.,322.,10.,8.,11.),(196.,330.,8.,8.,7.)):
        r=blob(wx,wd,cx,cd,rx,rd,.15)-3*(ridge(x*.12,d*.12,2.,4)-.45); t=sst(-1.,min(rx,rd)*.95,r+1.5*fbm(x*.2,d*.2,4.,3))
        h=max(h,-3-6*(1-sst(-5.,0.,r))+(H+3)*(.62*t+.38*sst(.15,.6,t)+.05*sin(t*15+x*.2)*t*(1-t)*4)+2.6*fbm(x*.16,d*.16,2.,4)*sst(-2.,3.,r))
    b=.5+.9*fbm(x*.13,d*.13,11.,2)+.12*fbm(x*.6,d*.6,11.,2); s=blob(wx,wd,155.,328.,56.,20.,0.); h=max(h,-6.+8.5*b*sst(-8.,6.,s))
    return h

L=np.array([.80,.34,.50]); L/=np.linalg.norm(L)
@njit(cache=False,parallel=True)
def render(x0,x1,y0,y1,ppu,ss,scene,dn,df,Lx,Ld,Lz):
    W=int((x1-x0)*ppu);H=int((y1-y0)*ppu); im=np.zeros((H,W,4)); foam=np.zeros((H,W,3))
    for iy in prange(H):
        for ix in range(W):
            for sm in range(ss*ss):
                sx=x0+(ix+(sm%ss+.5)/ss)/ppu; sy=y0+(iy+(sm//ss+.5)/ss)/ppu
                rx,rz=sx/F,-sy/F; d=dn; pd=d; hit=False
                dsea=CAM/max(1e-6,-rz) if rz<0 else 1e9
                while d<min(df,dsea):
                    z=CAM+rz*d; g=z-height(rx*d,d,scene)
                    if g<0: hit=True;break
                    pd=d; d+=max(.10,min(2.5,g*.22))
                if not hit:
                    if sm==0 and dsea<df+60:            # open water: how far to the rocks, and does the land stand in the way of the sky it mirrors
                        X=rx*dsea; w=99.
                        for a in range(20):
                            for r in range(1,14):
                                if height(X+cos(a*.314)*r*1.3,dsea+sin(a*.314)*r*1.3,scene)>0.: w=min(w,r*1.3);break
                        m=0.; dd=dsea
                        while dd<df: 
                            dd+=1.2
                            if height(rx*dd,dd,scene)>-rz*(dd-dsea)*1.: m=1.;break
                        foam[iy,ix,0]=max(0.,1-w/17.); foam[iy,ix,1]=m
                    continue
                a,b=pd,d
                for _ in range(9):
                    m=(a+b)*.5
                    if CAM+rz*m-height(rx*m,m,scene)<0: b=m
                    else: a=m
                d=b; X=rx*d; Z=CAM+rz*d; e=.12
                nx=height(X-e,d,scene)-height(X+e,d,scene); nd=height(X,d-e,scene)-height(X,d+e,scene); nz=2*e
                l=sqrt(nx*nx+nd*nd+nz*nz); nx/=l;nd/=l;nz/=l; flat=nz
                # rock grain and beds on the steep faces, which a height map can't hold
                q=.35; bx=fbm((X+q)*.9,d*.9,Z*1.5,4)-fbm((X-q)*.9,d*.9,Z*1.5,4); bz=fbm(X*.9,d*.9,(Z+q)*1.5,4)-fbm(X*.9,d*.9,(Z-q)*1.5,4)
                bed=Z*.62+1.7*fbm(X*.05,d*.05,Z*.05,3); cr=1-abs(n3(X*.13,d*.13,bed*1.7)); cr=cr**7
                nx+=-bx*.75;nz+=-bz*.7+.30*(n3(X*.12,d*.12,bed*2.1));nd-=.25*fbm(X*.6,d*.6,Z*1.1,3); l=sqrt(nx*nx+nd*nd+nz*nz); nx/=l;nd/=l;nz/=l
                lam=max(0.,nx*Lx+nd*Ld+nz*Lz)
                sh=1.
                if lam>0:
                    k=.5
                    while k<70:
                        g=Z+.25+Lz*k-height(X+Lx*k,d+Ld*k,scene)
                        if g<0: sh=0.;break
                        sh=min(sh,.5+g*6/k); k+=max(.4,g*.5)
                ao=0.
                for k in (1.5,4.,9.):
                    ao+=max(0.,min(1.,(height(X+k*.5,d-k*.6,scene)-Z)/k))+max(0.,min(1.,(height(X-k*.6,d-k*.5,scene)-Z)/k))
                ao=1/(1+ao*.8)
                gr=sst(.62,.86,flat+.18*fbm(X*.3,d*.3,1.,4))*sst(9.,14.,Z) if scene==0 else sst(.6,.8,flat+.2*fbm(X*.2,d*.2,1.,3))*sst(22.,30.,Z)*.8
                v=.75+.5*fbm(X*.35,d*.35,Z*.9,5)+.22*n3(X*.08,d*.08,bed*1.3); v*=1-.45*cr
                r0,g0,b0=.30*v,.31*v,.335*v
                gv=.8+.9*fbm(X*1.1,d*1.1,2.,5); r0=r0*(1-gr)+.15*gv*gr;g0=g0*(1-gr)+.225*gv*gr;b0=b0*(1-gr)+.16*gv*gr
                wet=1-sst(1.2,5.5,Z+1.6*fbm(X*.2,d*.2,3.,3)); r0*=1-.62*wet;g0*=1-.58*wet;b0*=1-.52*wet
                am=(.5+.5*nz)*ao; front=max(0.,-nd)*.35+.65
                R=r0*(.036*am*front+.40*lam*sh);G=g0*(.072*am*front+.53*lam*sh);B=b0*(.160*am*front+.74*lam*sh)
                # wet shine
                hx,hd,hz=Lx,Ld-1,Lz+.0; l=sqrt(hx*hx+hd*hd+hz*hz); sp=max(0.,(nx*hx+nd*hd+nz*hz)/l)**26*sh*(.08+.55*wet); R+=sp*.62;G+=sp*.78;B+=sp
                if scene==0:                              # the lamps of the house and the tower warm the grass round them
                    q=sqrt((X-LX-5)**2+(d-LD+4)**2+(Z-24)**2); w=exp(-(q/9.)**2)*.30*(.4+.6*max(0.,nz)); R+=r0*w*3.2;G+=g0*w*1.9;B+=b0*w*.8
                hz_=1-exp(-(d-60)/ (900. if scene==0 else 620.)); mist=.42*exp(-max(0.,Z)/2.2)
                a=min(1.,hz_+mist*(.35 if scene==0 else .6)); R=R*(1-a)+.030*a;G=G*(1-a)+.066*a;B=B*(1-a)+.125*a
                im[iy,ix,0]+=R;im[iy,ix,1]+=G;im[iy,ix,2]+=B;im[iy,ix,3]+=1
            im[iy,ix]/=ss*ss
    return im,foam
def srgb(a): a=np.clip(a,0,1); return np.where(a<.0031308,a*12.92,1.055*a**(1/2.4)-.055)
def tone(a): return 1-np.exp(-a*1.55)

# ---- the lighthouse and the keeper's house, drawn in metres seen square on
def tower(k):
    W,H=int(34*k),int(38*k); Y,X=np.mgrid[0:H,0:W]; x=(X+.5)/k-20.; z=34.-(Y+.5)/k; C=np.zeros((H,W,4)); rng=np.random.default_rng(4)
    big=gf(rng.standard_normal((H,W)),k*.5); big/=big.std(); fine=gf(rng.standard_normal((H,W)),(k*.35,k*.05)); fine/=fine.std()
    aa=lambda s: np.clip(s*k+.5,0,1)
    def put(m,c):
        c=np.broadcast_to(np.asarray(c,float),(H,W,3)); a=m[...,None]; C[...,:3]=C[...,:3]*(1-a)+c*a; C[...,3]=C[...,3]*(1-m)+m
    amb=np.array([.030,.054,.108]); key=np.array([.50,.62,.80])
    def cyl(r,alb,z0,z1,rough=1.):
        u=np.clip(x/np.maximum(r,1e-3),-1,1); n=np.sqrt(1-u*u); lam=np.clip(u*.90-n*.10+.10,0,1)**1.1; a=np.asarray(alb,float)
        col=a*(amb*(1.25-.35*np.abs(u))[...,None]+key*(lam*.80)[...,None]); return np.minimum(r-np.abs(x),np.minimum(z-z0,z1-z)),col
    # house first (it stands behind and to the left)
    def poly(p,c,g=None):
        s=np.full((H,W),1e9); n=len(p)
        for i in range(n):
            (ax,az),(bx,bz)=p[i],p[(i+1)%n]; ex,ez=bx-ax,bz-az; q=np.hypot(ex,ez); s=np.minimum(s,((x-ax)*ez-(z-az)*ex)/q)
        c=np.asarray(c,float); cc=np.broadcast_to(c,(H,W,3)).copy()
        if g is not None: cc*=g[...,None]
        put(aa(s),cc)
    wall=1+.07*big+.05*fine; course=1-.28*(np.abs(((z*3.1)%1)-.5)>.40)-.10*(np.sin(np.floor(z*3.1)*9.1+np.floor(x*2.4+np.floor(z*3.1)*.5)*4.7)>.4)
    poly([(-17,-3),(-17,4.2),(-7.2,4.2),(-7.2,-3)],[.034,.048,.082],wall)
    poly([(-7.2,-3),(-7.2,4.2),(-5.1,7.4),(-3.0,4.2),(-3.0,-3)],[.20,.255,.345],wall)
    poly([(-17.5,3.9),(-15.2,7.7),(-5.1,7.7),(-7.4,3.9)],[.026,.034,.060],course)
    poly([(-7.4,3.9),(-5.1,7.75),(-2.8,3.9),(-3.1,3.75),(-5.1,7.1),(-7.1,3.75)],[.16,.20,.28])
    for cx in (-14.3,-7.6): poly([(cx-.55,7.2),(cx-.55,9.3),(cx+.55,9.3),(cx+.55,7.2)],[.045,.06,.095],wall); poly([(cx+.1,7.2),(cx+.1,9.3),(cx+.55,9.3),(cx+.55,7.2)],[.18,.23,.31],wall); poly([(cx-.7,9.2),(cx-.7,9.55),(cx+.7,9.55),(cx+.7,9.2)],[.16,.19,.27])
    def win(cx,cz,w,h,c=(1.55,.88,.30)):
        poly([(cx-w-.14,cz-h-.14),(cx-w-.14,cz+h+.14),(cx+w+.14,cz+h+.14),(cx+w+.14,cz-h-.14)],[.10,.12,.17])
        poly([(cx-w,cz-h),(cx-w,cz+h),(cx+w,cz+h),(cx+w,cz-h)],c,1+.35*(z-cz)/h*-.6)
        for a in (0.,): put(aa(np.minimum(.05-np.abs(x-cx),h-np.abs(z-cz))),[.10,.07,.05]); put(aa(np.minimum(.05-np.abs(z-cz),w-np.abs(x-cx))),[.10,.07,.05])
    win(-14.6,1.9,.62,.85); win(-12.,1.9,.62,.85,(1.2,.66,.22)); win(-9.4,1.9,.62,.85); win(-5.1,2.0,.5,.8,(.24,.17,.12)); 
    # tower: a gently curved taper, white with two red bands
    zt=22.; r=2.35+1.75*np.clip(1-z/zt,0,1.2)**1.7
    st=1+.05*big+.07*np.clip(fine,-1.5,1.5); joint=1-.13*(np.abs(((z*1.45)%1)-.5)>.455)
    alb=np.ones((H,W,3))*np.array([.80,.79,.76]); red=((z>6.4)&(z<10.6))|((z>14.8)&(z<18.6)); alb[red]=[.50,.075,.060]; alb*=(st*joint)[...,None]
    drip=np.clip(gf(rng.standard_normal((H,W)),(k*2.2,k*.10)),0,None); drip/=drip.max(); alb*=(1-.5*drip*np.clip((z-2)/20,0,1))[...,None]
    s,c=cyl(r,alb,-3.,zt); put(aa(s),c)
    s,c=cyl(r*0+4.45,np.array([.5,.5,.49])*st[...,None],-3.,.8); put(aa(s),c)
    for cz,cx in ((4.4,-.7),(12.6,.5),(20.3,-.4)): win(cx,cz,.30,.55,(1.35,.76,.26))
    win(.2,1.3,.62,1.25,(.10,.045,.03))
    s,c=cyl(2.35+.55*np.clip((z-21)/1.3,0,1)**1.5,np.array([.62,.61,.60]),21.,22.3); put(aa(s),c)
    s,c=cyl(z*0+3.55,np.array([.20,.21,.24]),22.3,22.75); put(aa(s),c)
    # lantern room: lit glass between thin bars, then a copper dome
    g=np.exp(-((x/1.0)**2+((z-24.3)/1.5)**2)); put(aa(np.minimum(1.75-np.abs(x),np.minimum(z-22.7,26.1-z))),np.array([1.5,1.05,.50])*(.30+1.5*g)[...,None]+np.array([.9,.85,.6])*(g**5)[...,None])
    for a in np.linspace(-1.2,1.2,6): put(aa(np.minimum(.055-np.abs(x-1.75*np.sin(a)),np.minimum(z-22.7,26.1-z))),[.05,.055,.075])
    for b in (23.75,25.0): put(aa(np.minimum(.045-np.abs(z-b),1.75-np.abs(x))),[.05,.055,.075])
    s,c=cyl(z*0+2.1,np.array([.20,.21,.24]),26.0,26.35); put(aa(s),c)
    s,c=cyl(1.95*np.sqrt(np.clip(1-((z-26.3)/2.0)**2,0,1)),np.array([.30,.085,.07]),26.3,28.3); put(aa(s),c)
    s,c=cyl(np.sqrt(np.clip(.32**2-(z-28.5)**2,0,1)),np.array([.5,.5,.5]),28.1,28.9); put(aa(s),c)
    put(aa(np.minimum(.05-np.abs(x),np.minimum(z-28.6,31-z))),[.10,.12,.17]); put(aa(np.minimum(.05-np.abs(z-30),.7-np.abs(x))),[.10,.12,.17])
    for a in np.linspace(-1.45,1.45,13): xx=3.45*np.sin(a); put(aa(np.minimum(.045-np.abs(x-xx),np.minimum(z-22.7,23.95-z)))*.95,np.array([.10,.12,.18])*(1+2.4*max(0,np.sin(a))))
    for b in (23.3,23.95): put(aa(np.minimum(.045-np.abs(z-b),3.5-np.abs(x)))*.95,np.array([.10,.12,.18])*(1+1.6*np.clip(x/3.5,0,1))[...,None])
    return C,k
def save(im,name,q=90): Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8),'RGBA' if im.shape[2]==4 else 'RGB').save(OUT+'/'+name+'.webp',quality=q,method=6,alpha_quality=95)

def tiles():
    # the sea: a wind-sea spectrum, saved as slope across, slope along and height; it repeats every 64 m
    n=512; S=64.; k=np.fft.fftfreq(n,S/n)*2*np.pi; KX,KY=np.meshgrid(k,k); K=np.hypot(KX,KY); K[0,0]=1e9
    rng=np.random.default_rng(5); lw=9.; P=np.exp(-1/(K*lw/ (2*np.pi)*2.2)**2)/K**3.7*(.12+.88*np.abs((KX*.35+KY*.94)/K)**2.)*np.exp(-(K*.10)**2); P[0,0]=0
    Z=np.fft.fft2(rng.standard_normal((n,n)))*np.sqrt(P); hh=np.real(np.fft.ifft2(Z)); q=hh.std(); 
    dx=-np.real(np.fft.ifft2(1j*KX/K*Z))/q; dy=-np.real(np.fft.ifft2(1j*KY/K*Z))/q   # pull the crests together so they are sharp
    from scipy.ndimage import map_coordinates
    I,J=np.mgrid[0:n,0:n].astype(float); hh=map_coordinates(hh/q,[I+dy*3.2,J+dx*3.2],order=1,mode='wrap')
    sx=(np.roll(hh,-1,1)-np.roll(hh,1,1)); sy=(np.roll(hh,-1,0)-np.roll(hh,1,0)); m=3.2*max(sx.std(),sy.std()); print('slope',m)
    save(np.stack([.5+sx/m*.5,.5+sy/m*.5,.5+hh/3.2*.5],-1),'ocean-night-waves',94)
    # the clouds: thickness, and a second, finer layer
    n=1024; f=np.fft.fftfreq(n)*n; KX,KY=np.meshgrid(f,f); 
    def fb(seed,p,ax,lo,hi=1e9):
        r=np.random.default_rng(seed); K=np.hypot(KX*ax,KY); K[0,0]=1e9; g=np.real(np.fft.ifft2(np.fft.fft2(r.standard_normal((n,n)))*K**-p*(K>lo)*np.exp(-(K/hi)**2))); return g/g.std()
    a=fb(3,1.55,.75,1.5); w=fb(9,1.9,1,1.5); b=1-np.abs(fb(4,1.5,1,5))*.9; 
    J2,I2=np.meshgrid(np.arange(n),np.arange(n)); a=map_coordinates(a,[I2+w*9,J2+np.roll(w,200,1)*9],order=1,mode='wrap'); b=map_coordinates(b,[I2+w*9,J2+np.roll(w,200,1)*9],order=1,mode='wrap')
    d=a*.34+b*.12+.33; save(np.stack([np.clip(d,0,1),np.clip(.5+.22*fb(6,1.35,1,6),0,1),np.clip(gf(d,14,mode='wrap'),0,1)],-1),'ocean-night-clouds',80)
def moon():
    n=360; Y,X=np.mgrid[0:n,0:n]; x=(X+.5)/n*2-1; y=(Y+.5)/n*2-1; x*=1.02;y*=1.02; r=np.hypot(x,y); z=np.sqrt(np.clip(1-r*r,0,1)); rng=np.random.default_rng(12)
    def no(s): g=gf(rng.standard_normal((n,n)),s); return g/g.std()
    wx,wy=x+.05*no(14)+.02*no(5),y+.05*no(14)+.02*no(5); mare=np.zeros((n,n))      # the dark seas, roughly where they are
    for cx,cy,rx,ry,a in ((-.30,-.38,.27,.24,1),(.20,-.34,.17,.16,.95),(.36,-.10,.21,.17,.95),(.62,-.22,.09,.12,.9),(.58,.08,.13,.17,.8),(.42,.24,.12,.11,.7),(-.62,.02,.24,.42,.8),(-.28,.30,.20,.14,.75),(-.52,.36,.11,.11,.7),(-.02,-.70,.42,.05,.55),(-.12,-.05,.18,.10,.5)):
        mare=np.maximum(mare,a*np.clip((1.12-np.hypot((wx-cx)/rx,(wy-cy)/ry))/.34,0,1))
    al=.93-.33*mare+.035*no(3)+.025*no(1.2)+.03*no(20)
    for cx,cy,s,ra in ((-.14,.70,.055,.75),(-.30,-.10,.05,.28),(-.55,-.13,.03,.18),(.12,.02,.02,0),(.3,.55,.03,0),(.05,.45,.04,0),(-.2,.52,.035,0),(.45,.62,.03,0),(.62,.45,.025,0),(.7,-.5,.02,.12)):
        q=np.hypot((x-cx)/max(.3,sqrt(1-cx*cx)),(y-cy)/max(.3,sqrt(1-cy*cy))); al+=.16*np.exp(-((q-s)/(s*.22))**2)-.07*(q<s*.85)
        if ra: th=np.arctan2(y-cy,x-cx); ray=gf(rng.standard_normal(720),2.2,mode='wrap'); ray/=ray.std(); al+=.13*np.clip(ray[((th+np.pi)/2/np.pi*719).astype(int)],0,2)*np.exp(-q/ra*1.8)*(q>s)
    lim=.60+.40*z**.6; c=np.clip(al*lim,0,1.1)[...,None]*np.array([1.,.965,.90]); save(np.concatenate([c,np.clip((1-r)*n/2/1.02+.5,0,1)[...,None]],-1),'ocean-night-moon',90)

def picture(name,x0,x1,y0,y1,ppu,ss,scene,dn,df):
    im,fo=render(x0,x1,y0,y1,ppu,ss,scene,dn,df,*L); H,W=im.shape[:2]; a=im[...,3:]; rgb=im[...,:3]
    if scene==0:
        zb=height(LX,LD,0)-.5; m=F/LD; k=24; T,_=tower(k)                      # pixels per metre on the picture: m*ppu
        sc=m*ppu/k; tw,th=int(T.shape[1]*sc),int(T.shape[0]*sc)
        P=np.stack([np.asarray(Image.fromarray(T[...,c].astype(np.float32)).resize((tw,th),Image.LANCZOS)) for c in range(4)],-1)
        P=np.clip(P,0,None); px=int((LX*m-x0)*ppu-20*m*ppu); py=int((-(zb-CAM)*m-y0)*ppu-34*m*ppu)
        fr=np.clip((np.arange(th)/ (m*ppu)-31.0)/2.6,0,1)[:,None,None]; fr=1-fr*fr   # its foot sinks into the grass
        print('lamp at',LX*m,-(zb+24.4-CAM)*m); pa=np.clip(P[...,3:],0,1)*fr; pc=P[...,:3]/np.maximum(P[...,3:],1e-3)*pa
        sl=(slice(py,py+th),slice(px,px+tw)); rgb[sl]=rgb[sl]*(1-pa)+pc; a[sl]=a[sl]*(1-pa)+pa
    col=np.where(a>0,srgb(tone(rgb/np.maximum(a,1e-4))),0); save(np.concatenate([col,a],-1),name)
    n=4; m=fo[:H//n*n,:W//n*n].reshape(H//n,n,W//n,n,3).mean((1,3)); inv=im[...,3][:H//n*n,:W//n*n].reshape(H//n,n,W//n,n).mean((1,3))
    m[...,0]=np.maximum(m[...,0],inv); m[...,1]=np.clip(gf(np.maximum(m[...,1],inv),(3,2))*.55+gf(np.maximum(m[...,1],inv),(16,8))*.6,0,1)*np.clip((m.shape[0]-1-np.arange(m.shape[0]))/(m.shape[0]*.3),0,1)[:,None]; m[...,0]=gf(m[...,0],1.); save(m,name+'-shore',80); print(name,W,H)

PPU,SS=(1,1) if len(sys.argv)>3 else (2,2)      # a third argument = a quick look at half size
if WHAT in ('all','tiles'): tiles(); moon()
if WHAT in ('all','land'): picture('ocean-night-land',-1160,-150,-262,250,PPU,SS,0,55.,290.)
if WHAT in ('all','stack'): picture('ocean-night-stack',330,720,-110,120,PPU,SS+1,1,270.,380.)
