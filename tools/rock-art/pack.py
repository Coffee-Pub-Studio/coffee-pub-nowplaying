# grade the rooms and write the app's webp pictures: python3 pack2.py name...
import numpy as np,sys,os
from PIL import Image
from scipy.ndimage import gaussian_filter as blur
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/themes/art/'); O=os.environ.get('O','out')
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def room(src,dst,q=80):
    im=np.asarray(Image.open(f'{O}/{src}.png').convert('RGB'))/255.; h,w=im.shape[:2]; g=blur(np.clip(im-.62,0,1),(40,40,0)); im=1-(1-im)*(1-g*np.array([.9,.55,.3])); y,x=np.mgrid[0:h,0:w]; d=np.hypot((x/w-.5)*(1.15 if w>h else .95),y/h-.5); im*=(1-.42*st(.35,.85,d))[...,None]; im+=np.random.RandomState(1).randn(h,w,1)*.008
    Image.fromarray((np.clip(im,0,1)*255).astype('uint8')).save(A+dst+'.webp',quality=q,method=6)
def cut(src,dst,w,q=86): im=Image.open(f'{O}/{src}.png'); im.resize((w,round(w*im.height/im.width)),Image.LANCZOS).save(A+dst+'.webp',quality=q,method=6)
J={'den':lambda:room('den','hifi-room'),'den-tall':lambda:room('den-tall','hifi-room-tall'),'den-dial':lambda:cut('den-dial','hifi-dial',1040),'den-frame':lambda:cut('den-frame','hifi-frame',900),'den-panel':lambda:cut('den-panel','hifi-panel',1400),'den-reel':lambda:cut('den-reel','hifi-reel',300),'den-flip':lambda:cut('den-flip','hifi-flip',1400),'den-digital':lambda:cut('den-digital','hifi-digital',1400)}
for n in sys.argv[1:]: J[n]()
