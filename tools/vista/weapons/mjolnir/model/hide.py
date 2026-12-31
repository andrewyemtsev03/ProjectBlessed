# What nobody can see (the sculpt is hollow in places) goes, out of the thin mesh and out of what it is thinned from.   python hide.py work [last]      after thin.mjs, then thin.mjs again
import bpy,sys,os,numpy as np;from mathutils.bvhtree import BVHTree;from scipy.spatial import cKDTree
W=sys.argv[1]+'/';rd=lambda n,t:np.fromfile(W+n,t);V=rd('tripo.low.v','f4').reshape(-1,3).astype('f8');I=rd('tripo.low.i','u4').reshape(-1,3).astype('i8')
norm=lambda V,I:(lambda n:n/(np.linalg.norm(n,axis=1)[:,None]+1e-15))(np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]))
n=norm(V,I);bv=BVHTree.FromPolygons(V.tolist(),I.tolist());d=np.random.default_rng(1).normal(size=(130,3));d/=np.linalg.norm(d,axis=1)[:,None];see=np.zeros(len(I),bool);G=np.array([(.34,.33,.33),(.8,.1,.1),(.1,.8,.1),(.1,.1,.8)]);S=np.einsum('gk,ikj->igj',G,V[I])
for r,k in enumerate(d):
 for i in np.nonzero(~see&(n@k>.04))[0]:
  p=S[i,r%4]+n[i]*2e-5
  if bv.ray_cast(p.tolist(),k.tolist())[0] is None:see[i]=True
m=S.mean(1);see|=(m[:,1]>.27)&(m[:,1]<.412)&(abs(m[:,0])<.134)&((abs(m[:,2])>.06)|(m[:,1]>.398))# the cuts are deep and narrow: none of them goes
print('nobody sees',(~see).sum(),'of',len(I))
if len(sys.argv)>2:I[see].astype('u4').tofile(W+'tripo.low.i');sys.exit()
H=rd('tripo.v','f4').reshape(-1,3).astype('f8');J=rd('tripo.i','u4').reshape(-1,3).astype('i8');c=H[J].mean(1);m=norm(H,J)
pts=S.reshape(-1,3);own=np.repeat(np.arange(len(I)),4);dd,ix=cKDTree(pts).query(c,k=6);f=own[ix];score=np.where((n[f]*m[:,None]).sum(2)>.5,0,1e3)+dd;go=~see[f[np.arange(len(J)),score.argmin(1)]]
print('and of the thick one',go.sum(),'of',len(J));J[~go].astype('u4').tofile(W+'tripo.i')
