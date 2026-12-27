# How bold a blade is, seen flat between y .30 and 1.20: outline, iron in it, one branch, in mm.  python thick.py a.glb b.glb   (needs trimesh, pillow)
import sys,json,struct,numpy as np
from PIL import Image,ImageDraw
import trimesh
for f in sys.argv[1:]:
    m=trimesh.load(f,force='mesh');P=m.vertices;S=1000
    im=Image.new('1',(700,1800));d=ImageDraw.Draw(im)
    for t in m.faces:
        d.polygon([(350+P[i][0]*S,(1.36-P[i][1])*S) for i in t],fill=1)
    a=np.asarray(im);ys=range(int((1.36-1.20)*S),int((1.36-.30)*S))
    cov=[];runs=[];ext=[]
    for y in ys:
        r=a[y].astype(int);cov.append(r.sum());x=np.flatnonzero(r);ext.append(x[-1]-x[0]+1)
        e=np.flatnonzero(np.diff(np.r_[0,r,0]));runs+=list(e[1::2]-e[::2])
    runs=np.array(runs);depth=np.ptp(P[(P[:,1]>.3)&(P[:,1]<1.2)][:,2])
    print(f.split('/')[-1],'outline mm',round(np.mean(ext)),'covered mm',round(np.mean(cov)),'one branch mm median',np.median(runs),'mean',runs.mean().round(1),'depth mm',round(depth*1000),'area cm2',round(sum(cov)/100))
