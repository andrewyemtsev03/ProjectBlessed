# Noise laid in space, so that no edge of a picture shows in it. Points (n,3) -> 0..1
import numpy as np,os
from concurrent.futures import ThreadPoolExecutor
_pool=ThreadPoolExecutor(min(10,os.cpu_count() or 4))
def _parts(f):
 """in pieces that fit the processor's own memory, several at a time"""
 def g(P,*a,**k):
  P=np.asarray(P,'f4');n=len(P)
  if n<70000:return f(P,*a,**k)
  R=list(_pool.map(lambda i:f(P[i:i+50000],*a,**k),range(0,n,50000)));return tuple(np.concatenate(r) for r in zip(*R)) if isinstance(R[0],tuple) else np.concatenate(R)
 return g
def _h(x,y,z,s):
 h=(x.astype(np.uint32)*np.uint32(374761393))^(y.astype(np.uint32)*np.uint32(668265263))^(z.astype(np.uint32)*np.uint32(1274126177))^np.uint32(s*2654435761&0xffffffff);h=(h^(h>>np.uint32(13)))*np.uint32(1103515245);return ((h^(h>>np.uint32(16)))&np.uint32(0xffffff)).astype('f4')/16777215
@_parts
def ns(P,f,s=0):
 """value noise, f: how many bumps a metre, one number or one for each direction"""
 q=(np.asarray(P,'f4')*np.asarray(f,'f4'))+np.float32(17.31*s+100);i=np.floor(q);t=(q-i).astype('f4');i=i.astype(np.int64);t=t*t*(3-2*t);x,y,z=i.T;a,b,c=t.T;H=lambda p,r,o:_h(x+p,y+r,z+o,s)
 return ((H(0,0,0)*(1-a)+H(1,0,0)*a)*(1-b)+(H(0,1,0)*(1-a)+H(1,1,0)*a)*b)*(1-c)+((H(0,0,1)*(1-a)+H(1,0,1)*a)*(1-b)+(H(0,1,1)*(1-a)+H(1,1,1)*a)*b)*c
def fbm(P,f,s=0,n=3):
 v=0;k=.5;t=0
 for o in range(n):v=v+k*ns(P,np.asarray(f,'f4')*2.03**o,s+o*7);t+=k;k*=.5
 return v/t
@_parts
def cells(P,f,s=0):
 """distance to the nearest and second nearest seed, and the number of the nearest one"""
 q=np.asarray(P,'f4')*np.asarray(f,'f4')+100;i=np.floor(q).astype(np.int64);d1=np.full(len(q),9.,'f4');d2=d1.copy();n=np.zeros(len(q),'f4')
 for a in(-1,0,1):
  for b in(-1,0,1):
   for c in(-1,0,1):
    x,y,z=i[:,0]+a,i[:,1]+b,i[:,2]+c;p=np.stack([x+_h(x,y,z,s),y+_h(x,y,z,s+1),z+_h(x,y,z,s+2)],1)-q;d=np.sqrt((p*p).sum(1));m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));n=np.where(m,_h(x,y,z,s+3),n);d1=np.where(m,d,d1)
 return d1,d2,n
