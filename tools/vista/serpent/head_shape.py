# The ice head for the game, its shape: stood in the frame of her skull (skull.py), thinned, told apart into skull, lower jaw, fangs, soft flesh; the tongue; unwrapped.
#   python head_shape.py dump out [triangles=45000]      dump: p.bin i.bin of Tripo's mesh (dump.mjs)  ->  out/head.npz. Then head_bake.py paints it
import sys,os,subprocess
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from skull import frame,ICE
D,out=map(os.path.abspath,sys.argv[1:3]);want=int(sys.argv[3]) if len(sys.argv)>3 else 45000;os.makedirs(out,exist_ok=True);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
p=np.fromfile(D+'/p.bin','f4').reshape(-1,3);i=np.fromfile(D+'/i.bin','u4').reshape(-1,3);k=np.round(p.astype('f8')*4e5).astype('i8');k-=k.min(0);key=(k[:,0]<<42)|(k[:,1]<<21)|k[:,2];_,first,inv=np.unique(key,return_index=True,return_inverse=True);p=p[first];i=inv[i];i=i[(i[:,0]!=i[:,1])&(i[:,1]!=i[:,2])&(i[:,0]!=i[:,2])]
Q=frame(p);BACK=-.46;i=i[(Q[i][:,:,2]>BACK).all(1)];u,inv=np.unique(i,return_inverse=True);Q=Q[u];i=inv.reshape(-1,3);print('thick',len(Q),len(i),Q.min(0).round(2),Q.max(0).round(2),flush=True)
# loose crumbs go
from scipy.sparse import coo_matrix,diags;from scipy.sparse.csgraph import connected_components
def edges(i):return np.concatenate([i[:,[0,1]],i[:,[1,2]],i[:,[2,0]]])
e=edges(i);nc,lab=connected_components(coo_matrix((np.ones(len(e),'i1'),(e[:,0],e[:,1])),shape=(len(Q),)*2),directed=False);cnt=np.bincount(lab);big=cnt>len(Q)*.0015;print('pieces',nc,'kept',cnt[big]);i=i[big[lab[i[:,0]]]];u,inv=np.unique(i,return_inverse=True);Q=Q[u];i=inv.reshape(-1,3)
# from a place in the picture the head was measured in (side.png, 1543.4 to one of Tripo's) to the frame of the skull
Z=lambda x:((np.asarray(x,float)/1543.4-.53297)-ICE['seat'])*ICE['k'];Y=lambda y:(.48085-np.asarray(y,float)/1543.4-ICE['mid'])*ICE['k']
HINGE=(-.25,.30)
# the line between upper and lower jaw through the open mouth, seen from the side
GAP=(Z([700,820,960,1000,1080,1200,1300,1345,1400,1700]),Y([386,390,398,402,415,460,520,612,640,700]))
# the fangs: root, tip
FANG=[(np.array([.069,.238,.410]),np.array([.0835,.094,.357])),(np.array([-.068,.238,.410]),np.array([-.0665,.088,.371]))];FANG=[tuple(np.array([a[0]*ICE['k'],(a[1]-ICE['mid'])*ICE['k'],(a[2]-ICE['seat'])*ICE['k']]) for a in f) for f in FANG]
# the eyes: the ball Tripo sculpted (middle, how thick) and where it looks
EYE=[(np.array([.0664,.3499,.2631]),.055,np.array([.1146,.353,.2851])),(np.array([-.0602,.3496,.2763]),.0564,np.array([-.1132,.3528,.2884]))];fr=lambda a:np.array([a[0]*ICE['k'],(a[1]-ICE['mid'])*ICE['k'],(a[2]-ICE['seat'])*ICE['k']]);EYE=[(fr(c),r*ICE['k'],fr(m)-fr(c)) for c,r,m in EYE];EYE=[(c,r,d/np.linalg.norm(d)) for c,r,d in EYE];print('eyes',[(c.round(3),round(r,3),d.round(2)) for c,r,d in EYE],'fangs',[(a.round(2),b.round(2)) for a,b in FANG])
def fang(Q):# how far out on a fang (0 root .. 1 tip), 0 where there is none. They bend back: a parabola through root and tip
 o=np.zeros(len(Q))
 for a,b in FANG:
  t=(a[1]-Q[:,1])/(a[1]-b[1]);T=np.clip(t,0,1);c=a+(b-a)*T[:,None];c[:,2]+=.075*4*T*(1-T);r=np.hypot(Q[:,0]-c[:,0],Q[:,2]-c[:,2]);w=(.135-.075*T);o=np.maximum(o,np.where((r<w)&(t>-.02)&(t<1.08),np.clip(t,.001,1),0))
 return o
x,y,z=Q.T;gap=y-np.interp(z,*GAP);W=np.full(len(Q),.9);
for c,r,d in EYE:W=np.maximum(W,2.2*ss(.62,.30,np.linalg.norm(Q-c,axis=1)))
W=np.maximum(W,1.7*ss(.22,.06,np.abs(gap))*ss(.4,.7,z));W=np.maximum(W,2.4*(fang(Q)>0));W=np.maximum(W,1.35*ss(2.2,2.6,z))
Q.astype('f4').tofile(out+'/p.bin');i.astype('u4').tofile(out+'/i.bin');W.astype('f4').tofile(out+'/w.bin');print(subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'thin_head.mjs'),out,str(want)],capture_output=True,text=True),flush=True)
t=np.fromfile(out+'/t.bin','u4').reshape(-1,3);u,inv=np.unique(t,return_inverse=True);Q=Q[u].astype('f8');tri=inv.reshape(-1,3);[os.remove(f'{out}/{n}.bin') for n in 'piwt']
n=len(Q);x,y,z=Q.T;gap=y-np.interp(z,*GAP);F=fang(Q);d=np.hypot(y-HINGE[0],z-HINGE[1]);phi=np.degrees(np.arctan2(HINGE[0]-y,z-HINGE[1]))
# JAW: 0 skull .. 1 lower jaw, spread over throat and cheek like warmth between what is surely the one and surely the other
skull=(z<-.22)|(y>.02)|((gap>.07)&(z>.95))|(F>0);jaw=((gap<-.07)&(z>1.25))|((phi>38)&(z>.80));jaw&=~skull
e=edges(tri);w=1/np.maximum(np.linalg.norm(Q[e[:,0]]-Q[e[:,1]],axis=1),1e-3);A=coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();L=diags(np.asarray(A.sum(1)).ravel())-A
from scipy.sparse.linalg import cg
fix=skull|jaw;free=~fix;J=np.where(jaw,1.,0.);b=-(L[free][:,fix]@J[fix]);v,info=cg(L[free][:,free]+diags(np.full(free.sum(),1e-6)),b,rtol=1e-5,maxiter=4000);J[free]=np.clip(v,0,1);J=J*J*(3-2*J);print('thin',n,len(tri),'jaw',jaw.sum(),'skull',skull.sum(),'between',free.sum(),info,'fang',(F>0).sum(),flush=True)
# SOFT: the skin of throat and lower jaw that fills | the muscle that shuts the jaw | the upper jaw that tilts up, its fangs | brow and the rim of the eye
eye=np.min([np.linalg.norm(Q-c,axis=1)-r for c,r,_ in EYE],0);S=np.stack([ss(-.15,-.75,y)*ss(2.0,1.0,z),np.exp(-((z-.25)**2+(y+.02)**2)/.22)*ss(.35,.75,np.abs(x)),(1-J)*ss(.1,1.5,z),ss(.38,.05,eye)*(1-J)],1)
# corner normals of the thin one, by area
fn=np.cross(Q[tri[:,1]]-Q[tri[:,0]],Q[tri[:,2]]-Q[tri[:,0]]);N=np.zeros((n,3));[np.add.at(N,tri[:,k],fn) for k in range(3)];N/=np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None]
import xatlas
at=xatlas.Atlas();at.add_mesh(Q.astype('f4'),tri.astype('u4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=3.0;po=xatlas.PackOptions();po.resolution=4096;po.padding=6;po.bilinear=True;po.rotate_charts=True;at.generate(chart_options=co,pack_options=po);vm,ix,uv=at[0];uv=uv/(1 if uv.max()<=1.001 else np.array([at.width,at.height]));print('islands',at.chart_count,'pages',at.atlas_count,'fills',round(at.utilization,3),flush=True)
np.savez(out+'/thin.npz',p=Q,i=tri,uvc=uv[ix.ravel()])
np.savez(out+'/head.npz',p=Q[vm].astype('f4'),n=N[vm].astype('f4'),uv=uv.astype('f4'),i=ix.astype('u4'),jaw=J[vm].astype('f4'),soft=S[vm].astype('f4'),fang=F[vm].astype('f4'),hinge=np.array(HINGE,'f4'),fangs=np.array(FANG,'f4'),eyes=np.array([[*c,r,*d] for c,r,d in EYE],'f4'))
