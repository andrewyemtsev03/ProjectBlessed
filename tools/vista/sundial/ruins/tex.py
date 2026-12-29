# The skin of the stone from two CC0 photographs (Poly Haven: rock_2, sandstone_cracks): evened out, brightness 1 on average, so that sculpt.py's colours and bake.py's tint decide. Writes $W/tex/stone_c.png, stone_h.png (2.6 m)
import os,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as g
Image.MAX_IMAGE_PIXELS=None;W=os.environ['W'];D=os.environ['DL'];os.makedirs(W+'/tex',exist_ok=True);S=2048
def im(n,k,s):
    i=Image.open(f'{D}/{n}/{k}');return np.asarray(i.convert('RGB').resize((s,s),3),np.float32)/255 if k!='disp.png' else np.asarray(i.convert('I').resize((s,s),2),np.float32)/65535
lin=lambda c:((c+.055)/1.055)**2.4;w=lambda a,r:g(a,r,mode='wrap')
def flat(c,r):l=c.mean(2);return c*(l.mean()/w(l,r))[...,None]
a=np.tile(flat(lin(im('rock_2','diff.jpg',S//2)),130),(2,2,1));b=flat(lin(im('sandstone_cracks','diff.jpg',S)),150).mean(2);b/=b.mean()
l=a.mean(2,keepdims=True);c=(l+(a-l)*.45)*np.clip(b,.45,1.5)[...,None]**.9;c/=c.mean((0,1));c=c/c.mean(2,keepdims=True)**.25
Image.fromarray((np.clip(c*.45,0,1)**(1/2.2)*255+.5).astype(np.uint8)).save(W+'/tex/stone_c.png')
h=np.tile(im('rock_2','disp.png',S//2),(2,2));k=im('sandstone_cracks','disp.png',S);h=(h-w(h,60))/h.std()*.5+(k-w(k,60))/k.std();h=np.clip(.5+h*.13,0,1);Image.fromarray((h*65535).astype(np.uint16)).save(W+'/tex/stone_h.png')
