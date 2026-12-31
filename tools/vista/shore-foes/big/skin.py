# What the last hand on a big animal needs (tyrant/7_paint.py, clubtail/7_paint.py): where on it every point of the pictures lies, and scales laid over it
import os,numpy as np;from scipy import ndimage as nd;from scipy.spatial import cKDTree;from concurrent.futures import ThreadPoolExecutor
ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
def places(W,S):# X: metres; part: number of the piece; cov: covered
 L=np.load(W+'low.npz');f=W+f'places_{S}.npz';key=float(L['uv'].sum())+float(L['p'].sum())
 if os.path.exists(f):
  q=np.load(f)
  if float(q['key'])==key:return L,q['X'],q['part'],q['cov']
 X=np.zeros((S,S,3),'f4');cov=np.zeros((S,S),bool);part=np.zeros((S,S),'i1');Pt=L['part'][L['i'][:,0]]
 for q,p,k in zip(L['uv'][L['i']]*S-.5,L['p'][L['i']],Pt):
  a,b,c=q;D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
  if abs(D)<1e-9:continue
  x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+1,S);v,u=np.mgrid[y0:y1,x0:x1];s=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(v-a[1]))/D;t=((b[0]-a[0])*(v-a[1])-(u-a[0])*(b[1]-a[1]))/D;m=(s>=-.02)&(t>=-.02)&(s+t<=1.02);X[v[m],u[m]]=p[0]+s[m][:,None]*(p[1]-p[0])+t[m][:,None]*(p[2]-p[0]);cov[v[m],u[m]]=True;part[v[m],u[m]]=k
 i=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);X=X[i[0],i[1]];part=part[i[0],i[1]];np.savez(f,X=X,part=part,cov=cov,key=key);return L,X,part,cov
def scales(L,X,cov,size,W=None,many=420000,seed=2):# W: remembered there
 # evenly thrown seeds, none nearer to another than its own size; every texel belongs to the nearest. Back: how deep inside its scale (0 in the groove, 1 in the middle), a lot for every scale
 g=np.random.RandomState(seed);b=L['part'][L['i'][:,0]]==0;tri=L['p'][L['i'][b]].astype('f8');ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)/2;sz=size(*tri.mean(1).T);w=ar/sz**2;key=float(sz.sum())+float(L['uv'].sum())+cov.shape[0];f=W and W+f'scales_{cov.shape[0]}.npz'
 if f and os.path.exists(f):
  q=np.load(f)
  if float(q['key'])==key:return q['e'],q['t']
 k=g.choice(len(tri),many,p=w/w.sum());u,v=g.rand(2,many);m=u+v>1;u[m],v[m]=1-u[m],1-v[m];q=tri[k];Z=q[:,0]+u[:,None]*(q[:,1]-q[:,0])+v[:,None]*(q[:,2]-q[:,0]);sz=sz[k]*(.75+.5*g.rand(many))
 E=cKDTree(Z).query_pairs(sz.max(),output_type='ndarray');E=E[np.linalg.norm(Z[E[:,0]]-Z[E[:,1]],axis=1)<.80*.5*(sz[E[:,0]]+sz[E[:,1]])];alive=np.ones(many,bool);keep=np.zeros(many,bool);pr=g.rand(many)+(sz/sz.max())*.5
 for _ in range(30):
  best=np.where(alive,pr,-1.);np.maximum.at(best,E[:,0],np.where(alive[E[:,1]],pr[E[:,1]],-1));np.maximum.at(best,E[:,1],np.where(alive[E[:,0]],pr[E[:,0]],-1));new=alive&(best==pr);keep|=new;alive&=~new;alive[E[new[E[:,0]],1]]=False;alive[E[new[E[:,1]],0]]=False
  if not alive.any():break
 Z,sz=Z[keep],sz[keep];S=cov.shape[0];c=nd.binary_dilation(cov,iterations=5);d,i=cKDTree(Z).query(X[c],k=2,workers=10);e=np.zeros((S,S),'f4');e[c]=(d[:,1]-d[:,0])/sz[i[:,0]];t=np.zeros((S,S),'f4');t[c]=g.normal(size=len(Z))[i[:,0]];print('scales',len(Z),flush=True);f and np.savez(f,e=e,t=t,key=key);return e,t
def noises(W,X,key,*a):# several at once, remembered
 f=W+f'noise_{X.shape[0]}.npz';key=float(key)+sum(c*(i+1)+s for i,(c,s) in enumerate(a))
 if os.path.exists(f):
  q=np.load(f)
  if float(q['key'])==key:return [q[f'n{i}'] for i in range(len(a))]
 with ThreadPoolExecutor(len(a)) as x:r=list(x.map(lambda q:noise3(X,*q),a))
 np.savez(f,key=key,**{f'n{i}':v for i,v in enumerate(r)});return r
def noise3(X,cell,seed):# soft noise in the space of the body: no seams between the islands
 g=np.random.RandomState(seed);lo=X.reshape(-1,3).min(0)-1;n=np.ceil((X.reshape(-1,3).max(0)+1-lo)/cell).astype(int)+2;V=g.normal(size=n).astype('f4');return nd.map_coordinates(V,[(X[...,k]-lo[k])/cell for k in range(3)],order=1,output='f4')
def relief(h,cov):
 m=nd.binary_erosion(cov,iterations=2);return nd.gaussian_filter(h,.7,order=(0,1))*m,nd.gaussian_filter(h,.7,order=(1,0))*m
