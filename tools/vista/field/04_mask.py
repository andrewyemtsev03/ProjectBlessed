# ground_mask.webp: the inner square once more as plain numbers for the renderer. Red ash and char, green wet, blue straw. The edge of the burn is the painted one (03_soil.py)
import os,sys,numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter as G
import plan as p
from importlib import import_module
W=os.environ['W'];M=np.load(W+'/mask/all.npy',mmap_mode='r');n=M.shape[1];S=2048;v=((np.arange(S)+.5)/S*2-1)*p.HALF;X,Z=np.meshgrid(v,v);gu=(X+15.6)/31.2*n-.5;gv=(Z+15.6)/31.2*n-.5;f=lambda a:map_coordinates(np.asarray(a),[gv,gu],order=1,mode='nearest')
B=import_module('03_soil').ash_edge(X,Z,f(G(np.asarray(M[1]),20)).astype(np.float32));u=lambda a:(np.clip(a,0,1)*255+.5).astype(np.uint8)
Image.fromarray(np.dstack([u(B),u(f(M[2])),u(f(M[3]))])).save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../game/vista/assets/field/ground_mask.webp'),quality=88,method=5)
