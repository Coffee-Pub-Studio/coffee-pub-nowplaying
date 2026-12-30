# grade the rooms and write the app's webp pictures: python3 pack.py name...
import numpy as np,sys,os
from PIL import Image
from scipy.ndimage import gaussian_filter as blur
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/themes/art/'); O=os.environ.get('O','out')
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def room(src,dst,q=80):
    im=np.asarray(Image.open(O+f'/{src}.png').convert('RGB'))/255.; h,w=im.shape[:2]; g=blur(np.clip(im-.62,0,1),(40,40,0)); im=1-(1-im)*(1-g*np.array([.9,.55,.3])); y,x=np.mgrid[0:h,0:w]; d=np.hypot((x/w-.5)*(1.15 if w>h else .95),y/h-.5); im*=(1-.42*st(.35,.85,d))[...,None]; im+=np.random.RandomState(1).randn(h,w,1)*.008
    Image.fromarray((np.clip(im,0,1)*255).astype('uint8')).save(A+dst+'.webp',quality=q,method=6)
def cut(src,dst,w,q=86): im=Image.open(O+f'/{src}.png'); im.resize((w,round(w*im.height/im.width)),Image.LANCZOS).save(A+dst+'.webp',quality=q,method=6)
J={'den':lambda:room('den','hifi-room'),'den-tall':lambda:room('den-tall','hifi-room-tall'),'den-dial':lambda:cut('den-dial','hifi-dial',1040),'den-frame':lambda:cut('den-frame','hifi-frame',900),'den-panel':lambda:cut('den-panel','hifi-panel',1400),'den-reel':lambda:cut('den-reel','hifi-reel',300),'den-flip':lambda:cut('den-flip','hifi-flip',1400),'den-digital':lambda:cut('den-digital','hifi-digital',1400)}
def sky(t):   # the sky's outline: opaque where the land is not
    im=Image.open(O+f'/land{t}.png').getchannel('A'); im=im.resize((im.width//2,im.height//2)); m=Image.new('RGBA',im.size,(255,255,255,0)); m.putalpha(im.point(lambda v:255-v)); m.save(A+f'road-dusk{t}-sky.webp',quality=70,method=6)
def road(t): Image.open(O+f'/bg-road{t}.webp').save(A+f'road-dusk{t}.webp',quality=80,method=6); sky(t)
J.update({'land':lambda:road(''),'land-tall':lambda:road('-tall'),'road-dial':lambda:cut('road-dial','road-dial',1040),'road-frame':lambda:cut('road-frame','road-frame',900),'road-panel':lambda:cut('road-panel','road-panel',1400),'road-flip':lambda:cut('road-flip','road-flip',1400),'road-digital':lambda:cut('road-digital','road-digital',1400),'road-lamp':lambda:cut('road-lamp','road-lamp',300),'van':lambda:(cut('van-front','road-van',600),cut('van-back','road-van-back',600))})
J.update({'dome':lambda:Image.open(O+f'/bg-laser.webp').save(A+'laser-dome.webp',quality=80,method=6),'dome-tall':lambda:Image.open(O+f'/bg-laser-tall.webp').save(A+'laser-dome-tall.webp',quality=80,method=6),'laser-dial':lambda:cut('laser-dial','laser-dial',1040),'laser-frame':lambda:cut('laser-frame','laser-frame',900),'laser-panel':lambda:cut('laser-panel','laser-panel',1400),'laser-flip':lambda:cut('laser-flip','laser-flip',1400),'laser-digital':lambda:cut('laser-digital','laser-digital',1400)})
J.update({'latin-maraca':lambda:cut('latin-maraca','latin-maraca',240),'latin-hands':lambda:(cut('latin-hour','latin-hour',110),cut('latin-min','latin-min',110)),'latin-dial':lambda:cut('latin-dial','latin-dial',1040),'latin-frame':lambda:cut('latin-frame','latin-frame',900),'latin-panel':lambda:cut('latin-panel','latin-panel',1400),'latin-flip':lambda:cut('latin-flip','latin-flip',1400),'latin-digital':lambda:cut('latin-digital','latin-digital',1400)})
for n in sys.argv[1:]: J[n]()
