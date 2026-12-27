# How light is each material really? python 51_values.py  : linear reflectance (picture x vertex colour, weighted by area) out of the packed raw data, before any lamp. blue/red < 1 is warm, > 1 is cold
import os,json,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
W=os.environ['W'];lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);T={}
G={'slate floor':['floor:floor_middle','floor:floor_ring'],'edge of the floor':['floor:floor_outer'],'wall stone':['wall:wall_'],'piers':['piers:'],'arches and ribs':['ribs:'],'bone in the wall':['bones_far:','bones_left:','bones_right:'],'earth':['bank:bank'],'roots':['roots:']}
for n,L in G.items():
    s=np.zeros(3);w=0.;v=[]
    for l in L:
        f,p=l.split(':');B=open(f'{W}/paint/{f}.bin','rb').read()
        for o in json.load(open(f'{W}/paint/{f}.json')):
            if not o['object'].startswith(p) or 'backing' in o['object'] or 'stones' in o['object']:continue
            m=o['material'];nv,nf,a=o['nv'],o['nf'],o['at'];g=lambda c,at,t=np.float32:np.frombuffer(B,t,c,at)
            if m not in T:T[m]=lin(np.asarray(Image.open(f'{W}/tex/{m}_col.png').convert('RGB').resize((512,512)),np.float32)/255)
            P=g(nv*3,a).reshape(-1,3);U=g(nv*2,a+nv*24).reshape(-1,2);C=g(nv*4,a+nv*32).reshape(-1,4);F=g(nf*3,a+nv*48,np.uint32).reshape(-1,3);t=P[F];A=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)/2;c=C[F].mean(1)[:,:3];u=U[F].mean(1)%1;x=T[m][(u[:,1]*511).astype(int),(u[:,0]*511).astype(int)]*c;s+=(x*A[:,None]).sum(0);w+=A.sum()
    c=s/w;print(f'{n:20s} {c@[.2126,.7152,.0722]:.3f}   blue/red {c[2]/c[0]:.2f}')
