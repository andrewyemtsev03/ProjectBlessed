# What the sculptor got wrong, put right on the full sculpt: two claws too many on the outside of either hind paw (the sheet has four toes there), the paws not quite on one level, the body two centimetres beside its middle.
#   python 2_feet.py W      reads W/high_*.bin, writes W/fix_p.bin (corners, same order) and W/fix_mask.bin (1 where a claw was: its colour is painted over in the bake), W/skin_p,i.bin (one skin)
import sys,numpy as np
from scipy.sparse import coo_matrix,diags;from scipy.sparse.csgraph import dijkstra,connected_components;from scipy.sparse.linalg import splu;from scipy.spatial import cKDTree
W=sys.argv[1]+'/';P=np.fromfile(W+'high_p.bin','f4').reshape(-1,3).astype('f8');I=np.fromfile(W+'high_i.bin','u4').reshape(-1,3)
_,f,inv=np.unique(np.round(P*4e4).astype('i8'),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();q=P[f];t=inv[I];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])];n=len(q);print('one skin',n,len(t))
e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);mask=np.zeros(n)
# tip of the claw, how far over the skin it reaches from there
OFF=(((.981,.051,-2.5),.22),((1.036,.044,-2.707),.20),((-.981,.024,-1.528),.22),((-1.038,.011,-1.728),.20))
for tip,L in OFF:
 near=np.where(np.linalg.norm(q-np.array(tip),axis=1)<L*2.2)[0];loc=np.full(n,-1);loc[near]=np.arange(len(near));k=(loc[e]>=0).all(1);a,b=loc[e[k]].T;m=len(near);w=np.linalg.norm(q[near[a]]-q[near[b]],axis=1)+1e-7
 G=coo_matrix((w,(a,b)),shape=(m,m)).tocsr();s=np.linalg.norm(q[near]-np.array(tip),axis=1).argmin();d=dijkstra(G,directed=False,indices=s);free=d<L;rim=d>=L
 # the skin drawn tight and round over the hole: a drum skin between what stays
 A=coo_matrix((np.ones(len(a)),(a,b)),shape=(m,m)).tocsr();A=((A+A.T)>0).astype('f8');Lp=diags(1/np.asarray(A.sum(1)).ravel())@A-diags(np.ones(m));B=(-Lp).tocsc();X=q[near].copy()
 F=np.where(free)[0];R=np.where(rim)[0];X[F]=splu(B[F][:,F].tocsc()).solve(-(B[F][:,R]@X[R]))
 h=np.clip((L+.13-d)/.11,0,1)[:,None];h=h*h*(3-2*h);nb=np.array((.88,.075,-2.371) if tip[0]>0 else (-.869,.055,-1.416));dn=dijkstra(G,directed=False,indices=np.linalg.norm(q[near]-nb,axis=1).argmin());h*=np.clip((dn-.27)/.06,0,1)[:,None]# the claw next to it stays; and its rim rounded off
 g=np.clip((L*.95-d)/.05,0,1)[:,None]
 for k,c in((h,300),(g,2500),(h,120)):
  for _ in range(c):X+=.7*k*(Lp@X)
 q[near]=X;mask[near]=np.maximum(mask[near],np.clip((L+.035-d)/.05,0,1));print('claw off',tip,len(F),'corners')
q[:,0]-=.02
# each paw down to the ground, faded out up to the knee
for s,z0,z1 in((1,1.1,2.5),(-1,1.1,2.5),(1,-3.3,-2.2),(-1,-2.6,-1.2)):
 m=(q[:,0]*s>.15)&(q[:,2]>z0)&(q[:,2]<z1)&(q[:,1]<1.2);foot=m&(q[:,1]<.3);y=np.percentile(q[foot,1],1.5);print('paw',s,z0,'stands at',round(y,3));u=np.clip((1.15-q[m,1])/.75,0,1);q[m,1]-=(y-.004)*u*u*(3-2*u)
q[inv].astype('f4').tofile(W+'fix_p.bin');mask[inv].astype('f4').tofile(W+'fix_mask.bin');q.astype('f4').tofile(W+'skin_p.bin');t.astype('u4').tofile(W+'skin_i.bin')
