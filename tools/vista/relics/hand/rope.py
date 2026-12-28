# Rope wound round an arm: laid as a chain of points, drawn tight, pushed out of the arm and out of itself until it lies. Then a mesh. Units metres, Y up, numpy only.
import numpy as np
from scipy.spatial import cKDTree
class Arm:
 """the arm as a radius for every height and angle round its own middle line, from the points of its skin"""
 def __init__(s,P,y0,y1,dy=.02,na=144):
  s.y0,s.dy,s.na=y0,dy,na;n=int((y1-y0)/dy)+1;s.c=np.zeros((n,2));s.R=np.zeros((n,na));i=np.clip(np.round((P[:,1]-y0)/dy).astype(int),-1,n);
  for k in range(n):
   q=P[(i>=k-1)&(i<=k+1)][:,[0,2]];s.c[k]=(q.min(0)+q.max(0))/2
  from scipy.ndimage import gaussian_filter1d as g,maximum_filter
  s.c=g(s.c,4,axis=0,mode='nearest')
  for k in range(n):
   q=P[(i>=k-1)&(i<=k+1)][:,[0,2]]-s.c[k];a=(np.arctan2(q[:,1],q[:,0])/(2*np.pi)*na).astype(int)%na;r=np.hypot(*q.T);np.maximum.at(s.R[k],a,r);z=s.R[k]==0
   if z.any():s.R[k][z]=np.interp(np.flatnonzero(z),np.flatnonzero(~z),s.R[k][~z],period=na)
  s.R=g(g(s.R,1.2,axis=1,mode='wrap'),1.2,axis=0,mode='nearest')
 def mid(s,y):
  f=np.clip((y-s.y0)/s.dy,0,len(s.c)-1.001);i=f.astype(int);w=(f-i)[:,None];return s.c[i]*(1-w)+s.c[i+1]*w
 def rad(s,y,a):
  f=np.clip((y-s.y0)/s.dy,0,len(s.c)-1.001);i=f.astype(int);w=f-i;t=(a/(2*np.pi)*s.na-.5)%s.na;j=t.astype(int);u=t-j;j2=(j+1)%s.na
  return (s.R[i,j]*(1-u)+s.R[i,j2]*u)*(1-w)+(s.R[i+1,j]*(1-u)+s.R[i+1,j2]*u)*w
def settle(P,arm,r,it=500,tight=.985,hold=.02,free=None,press=.25,seed=1):
 """P: points along the rope. free: 0..1 a point that hangs and is not drawn tight"""
 P=P.copy();P0=P.copy();n=len(P);L=np.linalg.norm(np.diff(P,axis=0),axis=1).mean();f=np.zeros(n) if free is None else free;gap=int(np.ceil(2.6*r/L))+1
 for k in range(it):
  want=L*np.where(np.maximum(f[1:],f[:-1])>.5,1,tight if k<it*.7 else 1)
  for _ in range(3):
   for o in(0,1):
    d=P[1+o::2]-P[o:-1:2][:len(P[1+o::2])];l=np.linalg.norm(d,axis=1)[:,None]+1e-9;c=d*(1-want[o::2][:len(d),None]/l)*.5;P[o:-1:2][:len(d)]+=c;P[1+o::2]-=c
  m=(P[:-2]+P[2:])/2;P[1:-1]+=(m-P[1:-1])*.12                      # a thick rope does not kink
  P[:,1]+=(P0[:,1]-P[:,1])*hold
  T=cKDTree(P);q=T.query_pairs(2*r*.97,output_type='ndarray');q=q[abs(q[:,0]-q[:,1])>gap]
  if len(q):
   d=P[q[:,1]]-P[q[:,0]];l=np.linalg.norm(d,axis=1)[:,None]+1e-9;c=d/l*(2*r*.97-l)*.35;np.add.at(P,q[:,0],-c);np.add.at(P,q[:,1],c)
  c=arm.mid(P[:,1]);x=P[:,[0,2]]-c;R=np.hypot(*x.T);need=arm.rad(P[:,1],np.arctan2(x[:,1],x[:,0])%(2*np.pi))+r*(1-press);out=np.maximum(R,need);P[:,[0,2]]=c+x/R[:,None]*out[:,None]
 return P
def resample(P,step):
 l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=max(2,int(round(l[-1]/step))+1);t=np.linspace(0,l[-1],n);from scipy.interpolate import CubicSpline;return CubicSpline(l,P)(t),l[-1]
def tube(P,r,sides,tile,v0=0,flat=None,cap=True):
 """a round tube along P; u round, v along in metres over tile. Gives points, normals, uv, triangles, and which point of P each belongs to"""
 own=np.arange(len(P))
 if cap:      # closed at both ends
  r=np.broadcast_to(r,(len(P),)).astype(float);u=lambda a:a/np.linalg.norm(a);P=np.concatenate([P[:1]-u(P[1]-P[0])*r[0]*.45,P,P[-1:]+u(P[-1]-P[-2])*r[-1]*.45]);r=np.r_[r[0]*.04,r,r[-1]*.04];own=np.r_[0,own,len(own)-1]
 T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];N=np.zeros_like(P);a=np.cross(T[0],[0,1,0]);a=a if np.linalg.norm(a)>.1 else np.cross(T[0],[1,0,0]);N[0]=a/np.linalg.norm(a)
 for i in range(1,len(P)):
  b=N[i-1]-T[i]*(N[i-1]@T[i]);N[i]=b/np.linalg.norm(b)
 B=np.cross(T,N);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];k=np.arange(sides+1)/sides;A=2*np.pi*k;rr=np.broadcast_to(r,(len(P),))
 D=N[:,None]*np.cos(A)[None,:,None]+B[:,None]*np.sin(A)[None,:,None];V=(P[:,None]+D*rr[:,None,None]).reshape(-1,3);UV=np.stack(np.broadcast_arrays(k[None],(v0+l/tile)[:,None]),-1).reshape(-1,2)
 q=sides+1;i=(np.arange(len(P)-1)[:,None]*q+np.arange(sides)[None]).ravel();F=np.stack([i,i+q,i+1,i+1,i+q,i+q+1],1).reshape(-1,3);w=np.repeat(own,q)
 n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);
 if (n*D.reshape(-1,3)[F[:,0]]).sum()<0:F=F[:,[0,2,1]]
 return V,D.reshape(-1,3),UV,F,w
