# The hide's sheet: three sculpted scales (frosted, wet, charred) seen from straight above and one painted belly shield, four tiles of one atlas.
#   python scales.py frost.glb wet.glb char.glb belly.png outfolder [size of a tile]     ->  base normal arm .png:  frost | wet
#                                                                                                                  char  | belly
# Every tile is stretched to the outline js/serpent-body.js cuts its scales with (half): across 0..1, along 0 at the root .. 1 at the tip. So one uv finds the same spot on any of them, and one may turn into the next.
# normal: only what the scale's own shape does not have (grain, growth rings, cracks). arm: shade, roughness, height (.5 is level; the cracks lie deep)
import bpy,sys,os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt,map_coordinates
N=int(sys.argv[6]) if len(sys.argv)>6 else 1024;out=os.path.abspath(sys.argv[5]);os.makedirs(out,exist_ok=True);M=1400;tiles=[]
BACK,NECK,A,B=.30,.66,1.61,2.3# EDGE in js/serpent-body.js
half=lambda v:np.where(v<BACK,.5*(NECK+(1-NECK)*np.sin(np.clip(v/BACK,0,1)*np.pi/2)),.5*np.maximum(0,1-np.clip((v-BACK)/(1-BACK),0,1)**B)**(1/A))
def relief(H,w,h,k=1):# normals of a height field w by h metres-to-one, its broad shape taken out
 D=H-gaussian_filter(H,N*.075);gy,gx=np.gradient(D,1/N);n=np.stack([-gx/w*k,gy/h*k,np.ones_like(D)],2);return n/np.linalg.norm(n,axis=2)[:,:,None]
def shade(H):return np.clip((gaussian_filter(H,N*.018)-H)*42,0,1)*.6+np.clip((gaussian_filter(H,N*.005)-H)*110,0,1)*.6
for kind,f in zip(('frost','wet','char'),sys.argv[1:4]):
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=os.path.abspath(f));o=[o for o in bpy.context.scene.objects if o.type=='MESH'][0];m=o.data;W=np.array(o.matrix_world)
 a=np.empty(len(m.vertices)*3,'f4');m.vertices.foreach_get('co',a);a=a.reshape(-1,3)@W[:3,:3].T+W[:3,3];P=np.stack([a[:,0],a[:,2],-a[:,1]],1)
 vi=np.empty(len(m.loops),'i4');m.loops.foreach_get('vertex_index',vi);uv=np.empty(len(vi)*2,'f4');m.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2);U=np.zeros((len(P),2),'f4');U[vi]=uv
 def pic(w):
  i=next(i for i in bpy.data.images if w in i.name);p=np.empty(i.size[0]*i.size[1]*4,'f4');i.pixels.foreach_get(p);p=p.reshape(i.size[1],i.size[0],4);return p[np.clip((U[:,1]*i.size[1]).astype(int),0,i.size[1]-1),np.clip((U[:,0]*i.size[0]).astype(int),0,i.size[0]-1),:3]
 col,rm=pic('olor'),pic('ORM');# which way it looks: the thinnest axis is its depth, the longest its length
 e=np.ptp(P,axis=0);up=1;dep=0 if e[0]<e[2] else 2;ac=2-dep;print(kind,'extent',e.round(3),flush=True);S=1 if dep==2 else -1
 x=P[:,ac]*(1 if dep==2 else -1);y=1-(P[:,1]-P[:,1].min())/e[1];h=P[:,dep]/e[1]
 b=np.linspace(.15,.85,8);mm=[(h[abs(y-v)<.02].max()+h[abs(y-v)<.02].min())/2 for v in b];h=h-np.polyval(np.polyfit(b,mm,1),y);width=np.ptp(x)/e[1];x=(x-x.min())/np.ptp(x)
 X=np.clip((x*M).astype(int),0,M-1);Y=np.clip((y*M).astype(int),0,M-1);q=np.argsort(h);H=np.full((M,M),np.nan);C=np.zeros((M,M,3));R=np.zeros((M,M));H[Y[q],X[q]]=h[q];C[Y[q],X[q]]=col[q];R[Y[q],X[q]]=rm[q,1]
 ok=~np.isnan(H);inside=gaussian_filter(ok.astype(float),3)>.35;i=tuple(distance_transform_edt(~ok,return_distances=False,return_indices=True));H,C,R=H[i],C[i],R[i]
 med=gaussian_filter(H,2);H=np.where(H<med-.02,med,H);H=gaussian_filter(H,1.2)
 rows=np.arange(M);L=np.full(M,np.nan);E=np.full(M,np.nan)
 for r in rows:
  w=np.where(inside[r])[0]
  if len(w)>8:L[r],E[r]=w.min()+5,w.max()-5
 g=~np.isnan(L);L=gaussian_filter(np.interp(rows,rows[g],L[g]),4);E=gaussian_filter(np.interp(rows,rows[g],E[g]),4)
 v,u=np.mgrid[0:N,0:N];v=(v+.5)/N;u=(u+.5)/N;t=(u-.5)/np.maximum(2*half(v),.02)+.5;yy=(.05+.945*v)*M;l,r=np.interp(yy,rows,L),np.interp(yy,rows,E);t=np.clip(t,.004,.996);at=np.stack([yy,l+t*(r-l)]);g=lambda A:map_coordinates(A,at,order=1,mode='nearest')
 H,R=g(H),g(R);C=np.stack([g(C[:,:,k]) for k in range(3)],2);d=shade(H);n=relief(H,width,1);D=H-gaussian_filter(H,N*.05);tiles.append((C,n*.5+.5,np.stack([np.clip(1-.75*d,0,1),R,np.clip(.5+D*14-d*.30,0,1)],2)));print(kind,'wide',round(float(width),3),'colour',C.mean((0,1)).round(3),'rough',R.mean().round(3),flush=True)
# the belly shield is a painting: its scratches stand a hair above it, and it tiles across
C=np.asarray(Image.open(os.path.abspath(sys.argv[4])).convert('RGB').resize((N,N),Image.LANCZOS)).astype(float)/255;l=C.mean(2);H=(gaussian_filter(l,1)-gaussian_filter(l,N*.03))*.030;n=relief(H,1,1);d=shade(H)*.6;tiles.append((C,n*.5+.5,np.stack([np.clip(1-.6*d,0,1),np.clip(.52-(l-l.mean())*.5,.3,.8),np.clip(.5+H*14,0,1)],2)))
for i,n in enumerate(('base','normal','arm')):
 T=[t[i] for t in tiles];Image.fromarray((np.clip(np.concatenate([np.concatenate(T[:2],1),np.concatenate(T[2:],1)],0),0,1)*255+.5).astype('u1')).save(f'{out}/{n}.png')
