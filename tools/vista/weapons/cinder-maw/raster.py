# Triangles drawn into a picture with depth, on the processor. P: x, y, depth (more is nearer); N: whatever goes along.
import numpy as np,numba as nb
@nb.njit(cache=True)
def raster(P,N,f,W,H):
 z=np.full((H,W),-1e9);o=np.zeros((H,W,N.shape[1]))
 for t in range(len(f)):
  a,b,c=P[f[t,0]],P[f[t,1]],P[f[t,2]];D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
  if abs(D)<1e-9:continue
  for y in range(max(0,int(min(a[1],b[1],c[1]))),min(H-1,int(max(a[1],b[1],c[1]))+1)+1):
   for x in range(max(0,int(min(a[0],b[0],c[0]))),min(W-1,int(max(a[0],b[0],c[0]))+1)+1):
    u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/D;v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/D
    if u<-1e-6 or v<-1e-6 or u+v>1+1e-6:continue
    d=a[2]*(1-u-v)+b[2]*u+c[2]*v
    if d>z[y,x]:z[y,x]=d;o[y,x]=N[f[t,0]]*(1-u-v)+N[f[t,1]]*u+N[f[t,2]]*v
 return z,o
