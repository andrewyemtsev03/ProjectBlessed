import numpy as np
def noise(P,seed=0):
 P=np.asarray(P,'f8');i=np.floor(P).astype('i8');f=P-i;f=f*f*(3-2*f)
 def h(x,y,z):
  v=(x*374761393^y*668265263^z*1274126177^seed*2246822519)&0xffffffff;v=((v^(v>>13))*1103515245)&0xffffffff;return((v^(v>>16))&0xffff)/65535.
 r=0
 for a in(0,1):
  for b in(0,1):
   for c in(0,1):r=r+h(i[:,0]+a,i[:,1]+b,i[:,2]+c)*(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2])
 return r
def fbm(P,seed=0,o=4):
 from concurrent.futures import ThreadPoolExecutor as T
 P=np.asarray(P)
 if len(P)>2e5:
  with T(8) as t:return np.concatenate(list(t.map(lambda p:fbm1(p,seed,o),np.array_split(P,64))))
 return fbm1(P,seed,o)
def fbm1(P,seed=0,o=4):
 r=0;w=.5;s=0
 for k in range(o):r=r+w*noise(P*2.03**k+k*17.3,seed+k);s+=w;w*=.5
 return r/s
