# Large flat pieces instead of thousands of splinters: every triangle is seen from one of six sides, splinters go to their neighbours, what would lie over something else becomes a piece of its own. unwrap(P,I,rolled,scale) -> UV in metres per triangle corner, piece numbers
import numpy as np;from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
AX=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],float);UA=[((0,0,-1),(0,1,0)),((0,0,1),(0,1,0)),((1,0,0),(0,0,-1)),((1,0,0),(0,0,1)),((1,0,0),(0,1,0)),((-1,0,0),(0,1,0))]
def neighbours(I):
 e=np.sort(np.stack([I,np.roll(I,-1,1)],2).reshape(-1,2),1);k=e[:,0]*(I.max()+1)+e[:,1];o=np.argsort(k,kind='stable');s=k[o];q=np.nonzero(s[1:]==s[:-1])[0];return o[q]//3,o[q+1]//3,e[o[q]]
def comps(lab,a,b):
 same=lab[a]==lab[b];return connected_components(coo_matrix((np.ones(same.sum()),(a[same],b[same])),shape=(len(lab),)*2),False)[1]
def unwrap(P,I,small=4e-4,least=.09):
 n=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);A=np.linalg.norm(n,axis=1);n/=np.maximum(A,1e-15)[:,None];A/=2;D=n@AX.T;D[A<1e-12]=1;lab=(D+[.02,.02,0,0,.05,.05]).argmax(1);a,b,e=neighbours(I);L=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1)
 for r in range(40):
  c=comps(lab,a,b);ar=np.bincount(c,A);little=ar[c]<(small*min(1,(r+1)/12) if r<25 else 9e-6);w=np.zeros((len(I),6))
  for x,y in((a,b),(b,a)):
   q=little[x]&(ar[c[y]]>ar[c[x]]);np.add.at(w,(x[q],lab[y[q]]),L[q])
  w[D<(least if r<25 else -.35)]=0;go=w.max(1)>0
  if not go.any():
   if r>=25:break
   continue
  lab=np.where(go,w.argmax(1),lab)
 c=comps(lab,a,b);UV=np.empty((len(I),3,2))
 for k,(u,v) in enumerate(UA):
  q=lab==k;UV[q,:,0]=P[I[q]]@np.array(u,float);UV[q,:,1]=P[I[q]]@np.array(v,float)
 # what lies over something else of its own piece: the lower one goes, together with what hangs on it
 cell=.00035;h=np.einsum('ijk,ik->ij',P[I],AX[lab]).mean(1);bad=np.zeros(len(I),bool);best={}
 G=[(x,y,1-x-y) for x in np.linspace(.04,.92,9) for y in np.linspace(.04,.92,9) if x+y<.97]
 pts=np.concatenate([np.concatenate([np.full((len(I),1),0.),(UV*np.array(g)[None,:,None]).sum(1),np.einsum('ijk,ik->ij',P[I],AX[lab])@np.array(g)[:,None],np.arange(len(I))[:,None]],1) for g in G]);f=pts[:,4].astype(int);key=np.stack([c[f],np.floor(pts[:,1]/cell).astype(int),np.floor(pts[:,2]/cell).astype(int)],1);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();hi=np.full(inv.max()+1,-9.);np.maximum.at(hi,inv,pts[:,3]);under=pts[:,3]<hi[inv]-.0016;cnt=np.bincount(f,under,len(I));bad=cnt>len(G)*.25
 lab2=np.where(bad,lab+6,lab);c=comps(lab2,a,b);tiny=np.bincount(c,A)[c]<9e-6;lab2=np.where(bad&tiny,lab,lab2);c=comps(lab2,a,b);print('seen from six sides, under something else',bad.sum(),'pieces',c.max()+1);return UV,c,A
