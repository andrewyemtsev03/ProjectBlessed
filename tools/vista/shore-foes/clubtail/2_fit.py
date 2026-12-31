# The sculpt of the Club-tail made ready to move: the club grows by an eighth (it is what he has to watch), and the beak, open only at its tip and grown together behind it, is cut open along its lips to the corner, with a palate, a floor and the tongue going on backwards.
#   python 2_fit.py W    high_p, mid_p, mid_i.bin -> fit_p.bin, mid_q.bin, mid_i.bin (cut; the first one stays as mid_i0.bin)
import sys,os,numpy as np
W=sys.argv[1]+'/';ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1));CLUB=1.12
LIP=np.array([(3.58,1.775),(3.60,1.762),(3.65,1.737),(3.70,1.720),(3.75,1.722),(3.80,1.736),(3.85,1.752),(3.90,1.772),(3.95,1.789),(4.00,1.792),(4.05,1.779),(4.10,1.764),(4.17,1.744)])# the line between the lips, seen from the side: z, y
def fit(p):
 q=p.astype('f8').copy();c=np.array([0,2.0,-3.62]);k=1+(CLUB-1)*ss((-3.36-p[:,2])/.24);q=c+(q-c)*k[:,None];return q
if __name__=='__main__':
 rd=lambda n,t='f4':np.fromfile(W+n+'.bin',t).reshape(-1,3);q=fit(rd('high_p'));sh=(q[:,2].min()+q[:,2].max())/2;q[:,2]-=0*sh;q.astype('f4').tofile(W+'fit_p.bin');print('high',q.min(0).round(3),q.max(0).round(3))
 if not os.path.exists(W+'mid_i0.bin'):rd('mid_i','u4').tofile(W+'mid_i0.bin')
 p=fit(rd('mid_p'));t=rd('mid_i0','u4');zs=np.linspace(3.585,4.165,48);xs=np.linspace(-.64,.64,65);Z,X=np.meshgrid(zs,xs,indexing='ij');hw=np.interp(Z,[3.6,3.7,3.8,3.9,4.0,4.1,4.17],[.50,.455,.415,.345,.29,.235,.20]);ax=abs(X);tw=np.interp(Z,[3.6,3.9,4.15],[.17,.14,.09]);c=np.interp(Z,*LIP.T);c+=(np.interp(Z,[3.95,4.0,4.1,4.17],[1.789,1.797,1.800,1.788])-c)*(Z>3.95)*ss((tw+.06-ax)/.05)# over the tongue the old gap stays
 deep=ss((hw-.05-ax)/.07)*ss((Z-3.60)/.13)*(1-ss((Z-4.04)/.11));up=c+.005+.075*deep*(1-.35*(ax/hw)**2);dn=c-.006-deep*(.012+.085*ss((ax-tw)/.045))
 n,m=Z.shape;V=np.r_[np.stack([X,up,Z],-1).reshape(-1,3),np.stack([X,dn,Z],-1).reshape(-1,3)];g=np.arange(n*m).reshape(n,m);h=g+n*m;quad=lambda a,b,c_,d:np.r_[np.c_[a.ravel(),b.ravel(),c_.ravel()],np.c_[a.ravel(),c_.ravel(),d.ravel()]];F=[quad(g[:-1,:-1],g[1:,:-1],g[1:,1:],g[:-1,1:]),quad(h[:-1,:-1],h[:-1,1:],h[1:,1:],h[1:,:-1])]
 r=np.r_[g[0,:],g[1:,-1],g[-1,-2::-1],g[-2:0:-1,0]];r2=np.roll(r,-1);F.append(np.r_[np.c_[r,r2,r2+n*m],np.c_[r,r2+n*m,r+n*m]]);F=np.concatenate(F);a,b,c_=V[F[:,0]],V[F[:,1]],V[F[:,2]];vol=(a*np.cross(b,c_)).sum()/6
 if vol<0:F=F[:,::-1]
 e=np.sort(np.r_[F[:,:2],F[:,1:],F[:,[2,0]]],1);print('wedge',round(abs(vol)*1000,2),'litres, closed',(np.unique(e,axis=0,return_counts=True)[1]==2).all())
 import bpy;bpy.ops.wm.read_factory_settings(use_empty=True);O=[]
 for k,(v,f) in {'body':(p,t),'wedge':(V,F)}.items():me=bpy.data.meshes.new(k);me.vertices.add(len(v));me.vertices.foreach_set('co',v.astype('f4').ravel());me.loops.add(f.size);me.loops.foreach_set('vertex_index',f.astype('i4').ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,f.size,3,dtype='i4'));me.update(calc_edges=True);o=bpy.data.objects.new(k,me);bpy.context.scene.collection.objects.link(o);O.append(o)
 b=O[0].modifiers.new('cut','BOOLEAN');b.operation='DIFFERENCE';b.object=O[1];b.solver='EXACT';b.use_self=True;o=O[0].evaluated_get(bpy.context.evaluated_depsgraph_get());me=o.to_mesh();me.calc_loop_triangles();P=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',P);T=np.empty(len(me.loop_triangles)*3,'i4');me.loop_triangles.foreach_get('vertices',T);P=P.reshape(-1,3);T=T.reshape(-1,3);print('raw cut',len(P),len(T),'body',len(O[0].data.vertices),len(O[0].data.polygons),'wedge',len(O[1].data.vertices),len(O[1].data.polygons))
 # splinters of the cut: corners closer than half a millimetre become one
 k,f,i=np.unique(np.round(P/.0005).astype('i8'),axis=0,return_index=True,return_inverse=True);T=i.ravel()[T];P=P[f];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])];u,j=np.unique(T,return_inverse=True);P=P[u];T=j.reshape(-1,3)
 e=np.sort(np.r_[T[:,:2],T[:,1:],T[:,[2,0]]],1);c=np.unique(e,axis=0,return_counts=True)[1];print('cut: corners',len(P),'triangles',len(T),'open edges',(c==1).sum(),'odd',(c>2).sum(),P.min(0).round(3),P.max(0).round(3));P.astype('f4').tofile(W+'mid_q.bin');T.astype('u4').tofile(W+'mid_i.bin')
