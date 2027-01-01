# The moss on a sculpt's picture comes out of Tripo as bright as lime: brought to the olive of the moss on the other rocks, its light and shade kept. Before thin.mjs; so far the rock of the glade alone (grotto).
#   python -I moss.py <raw folder of the sculpt>   base_raw.jpeg (as it came; the first time base.jpeg is renamed to that) -> base.jpeg, 4096 wide
import sys,os,numpy as np
from PIL import Image,ImageFilter
Image.MAX_IMAGE_PIXELS=None
d=sys.argv[1];raw=d+'/base_raw.jpeg'
if not os.path.exists(raw):os.rename(d+'/base.jpeg',raw)
q=np.asarray(Image.open(raw).convert('RGB').resize((4096,4096),Image.LANCZOS)).astype(np.float32)/255
lin=np.where(q<=.04045,q/12.92,((q+.055)/1.055)**2.4).astype(np.float32);r,g,b=lin[...,0],lin[...,1]+1e-4,lin[...,2]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# what is green, and not the dark of a crack
m=ss(1.26,1.05,r/g)*ss(.50,.72,1-b/g)*ss(.004,.012,g)
m=np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)/255
l=lin@np.array([.2126,.7152,.0722],np.float32);mean=float((l*m).sum()/m.sum())
# light and dark of it a little nearer to each other, then an olive that carries them; the brightest goes to dry yellow
k=(l/mean)**.85;dry=ss(1.2,1.9,k);olive=np.stack([.074*k*(1+.20*dry),.086*k*(1+.10*dry),.024*k],-1)
out=lin*(1-m[...,None])+olive*m[...,None];o=np.where(out<=.0031308,out*12.92,1.055*np.clip(out,1e-6,1)**(1/2.4)-.055)
Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8)).save(d+'/base.jpeg',quality=96,subsampling=0)
print('moss on',round(float(m.mean()),3),'of it, now',out[m>.9].mean(0).round(4))
