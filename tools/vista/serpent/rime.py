# The sheet her frost grows from: painted rime (ref/rime.png) made to go on into itself. r: how thick it lies, g and b: which way it slopes.   python rime.py work/coat
import sys;from pathlib import Path;import numpy as np;from PIL import Image;from scipy.ndimage import gaussian_filter as G
n=1024;m=170;a=np.asarray(Image.open(Path(__file__).parent/'ref/rime.png').convert('L').resize((n+m,n+m),Image.LANCZOS)).astype(np.float32)/255
# where it meets itself the thicker of the two wins, as frost grows over frost
def fold(a):
 o=a[:n].copy();k=np.linspace(0,1,m)[:,None];k=k*k*(3-2*k);o[:m]=np.maximum(a[:m]*np.clip(k*1.6,0,1),a[n:]*np.clip((1-k)*1.6,0,1));return o
a=fold(fold(a).T).T;h=np.clip((a-.05)/.85,0,1);s=G(h,1.0,mode='wrap');b=G(h,5,mode='wrap');z=s*.6+b*2.2;dx=(np.roll(z,-1,1)-np.roll(z,1,1))*4.2;dy=(np.roll(z,-1,0)-np.roll(z,1,0))*4.2;l=np.sqrt(dx*dx+dy*dy+1)
Image.fromarray((np.clip(np.dstack([h,.5-dx/l*.5,.5-dy/l*.5]),0,1)*255+.5).astype(np.uint8)).save(sys.argv[1]+'/rime.png');print('rime',(h>.03).mean().round(2),'of it white')
