# Unwraps a furred body: the pictures are laid out on the same mesh with its fur ironed flat, so that a tuft does not become an island of its own. A strip at the right edge stays free (the mouth, 8_dump.py).   python 6_unwrap.py W    near_i, mid_q, mid_w -> W/low.npz, as ../../shore-foes/6_bake.py makes it
import sys,numpy as np,xatlas;from scipy.sparse import coo_matrix,diags
W=sys.argv[1]+'/';P=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3);w=np.load(W+'mid_w.npy');i=np.fromfile(W+'near_i.bin','u4').reshape(-1,3);v,j=np.unique(i,return_inverse=True);i=j.reshape(-1,3).astype('i8');p=P[v].astype('f8');w=w[v]
k,f,inv=np.unique(np.round(p*5e4).astype('i8'),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();t=inv[i];q=p[f];n=np.zeros_like(q);fn=np.cross(q[t[:,1]]-q[t[:,0]],q[t[:,2]]-q[t[:,0]]);fn/=np.maximum(np.linalg.norm(fn,axis=1),1e-20)[:,None]
for a in range(3):
 u,b,c=q[t[:,a]],q[t[:,(a+1)%3]],q[t[:,(a+2)%3]];d,e=b-u,c-u;an=np.arccos(np.clip((d*e).sum(1)/np.maximum(np.linalg.norm(d,axis=1)*np.linalg.norm(e,axis=1),1e-20),-1,1));np.add.at(n,t[:,a],fn*an[:,None])
n/=np.maximum(np.linalg.norm(n,axis=1),1e-20)[:,None]
e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);m=len(q);A=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(m,m)).tocsr();A.data[:]=1;Q=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A;s=q.copy();soft=np.where((s[:,1]<1.1)&(abs(s[:,0])>2.1)|(s[:,1]<.3)|(s[:,2]>.55)&(s[:,1]>3.5),.25,1)[:,None]
for _ in range(14):s+=.6*soft*(Q@s-s);s-=.62*soft*(Q@s-s)*.55
at=xatlas.Atlas();at.add_mesh(s[inv].astype('f4'),i.astype('u4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=8;co.normal_deviation_weight=1;co.straightness_weight=3;co.normal_seam_weight=1;po=xatlas.PackOptions();po.resolution=2048;po.padding=4;po.bilinear=True;at.generate(co,po);print('islands',at.chart_count,at.width,at.height,'used',at.utilization,'points a metre',at.texels_per_unit)
vm,ix,uv=at[0];np.savez(W+'low.npz',p=p[vm].astype('f4'),n=n[inv][vm].astype('f4'),w=w[vm],uv=(uv*.965).astype('f4'),i=ix);print('corners',len(vm),'triangles',len(ix))
