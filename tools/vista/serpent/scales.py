# The two sculpted scales (ice, char) as pictures seen from straight above, side by side in one atlas, and as a coarse net of heights the body's scales are cut from.
#   python scales.py ice.glb char.glb outfolder     ->  base normal arm .png (each 2048 x 1024: ice left, char right) and scales.json
# Both are stretched into the unit square: across 0..1, along 0 at the root .. 1 at the tip. So one uv finds the same spot on either.
import bpy,sys,os,json
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt,minimum_filter
N=1024;ROWS,COLS=9,7;out=os.path.abspath(sys.argv[3]);os.makedirs(out,exist_ok=True);tiles=[];info={'rows':ROWS,'cols':COLS,'kinds':[]}
for kind,f in(('ice',sys.argv[1]),('char',sys.argv[2])):
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);o=[o for o in bpy.context.scene.objects if o.type=='MESH'][0];M=o.data;W=np.array(o.matrix_world)
 a=np.empty(len(M.vertices)*3,'f4');M.vertices.foreach_get('co',a);a=a.reshape(-1,3)@W[:3,:3].T+W[:3,3];P=np.stack([a[:,0],a[:,2],-a[:,1]],1)
 vi=np.empty(len(M.loops),'i4');M.loops.foreach_get('vertex_index',vi);uv=np.empty(len(vi)*2,'f4');M.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2);U=np.zeros((len(P),2),'f4');U[vi]=uv
 def pic(w):
  i=next(i for i in bpy.data.images if w in i.name);p=np.empty(i.size[0]*i.size[1]*4,'f4');i.pixels.foreach_get(p);p=p.reshape(i.size[1],i.size[0],4);return p[np.clip((U[:,1]*i.size[1]).astype(int),0,i.size[1]-1),np.clip((U[:,0]*i.size[0]).astype(int),0,i.size[0]-1),:3]
 col,rm=pic('basecolor'),pic('_rm');x=-P[:,2];y=1-(P[:,1]-P[:,1].min())/np.ptp(P[:,1]);h=P[:,0].copy();k=1/np.ptp(P[:,1])
 # lay it flat: the middle of front and back on a level plane
 b=np.linspace(.15,.85,8);m=[(h[abs(y-v)<.02].max()+h[abs(y-v)<.02].min())/2 for v in b];q=np.polyfit(b,m,1);h=(h-np.polyval(q,y))*k;width=np.ptp(x)*k;x=(x-x.min())/np.ptp(x)
 # the front only: the highest thing over every pixel wins
 X=np.clip((x*N).astype(int),0,N-1);Y=np.clip((y*N).astype(int),0,N-1);o_=np.argsort(h);H=np.full((N,N),np.nan);C=np.zeros((N,N,3));R=np.zeros((N,N));H[Y[o_],X[o_]]=h[o_];C[Y[o_],X[o_]]=col[o_];R[Y[o_],X[o_]]=rm[o_,1]
 ok=~np.isnan(H);inside=gaussian_filter(ok.astype(float),3)>.35;i=distance_transform_edt(~ok,return_distances=False,return_indices=True);H=H[tuple(i)];C=C[tuple(i)];R=R[tuple(i)]
 med=gaussian_filter(H,2);H=np.where(H<med-.02,med,H);H=gaussian_filter(H,1.5)# back faces that shone through
 # its outline and the coarse net
 rows=np.linspace(0,1,ROWS);net=[];L=[];Rr=[]
 for r in rows:
  v=int(np.clip(r*N,6,N-7));w=np.where(inside[max(0,v-5):v+6].any(0))[0];l,e=(w.min()+3)/N,(w.max()-3)/N;L.append(l);Rr.append(e)
 S=gaussian_filter(H,14);Z=np.zeros((ROWS,COLS))
 for j,r in enumerate(rows):
  for c in range(COLS):u=L[j]+(Rr[j]-L[j])*c/(COLS-1);Z[j,c]=S[int(np.clip(r*N,8,N-9)),int(np.clip(u*N,8,N-9))]
 # what the net does not have goes into the normals
 gy,gx=np.mgrid[0:N,0:N]/N;j=np.clip(gy*(ROWS-1),0,ROWS-1.001);j0=j.astype(int);fj=j-j0;Lg=np.interp(gy,rows,L);Rg=np.interp(gy,rows,Rr);c=np.clip((gx-Lg)/np.maximum(Rg-Lg,1e-3),0,.999)*(COLS-1);c0=c.astype(int);fc=c-c0
 coarse=(Z[j0,c0]*(1-fc)+Z[j0,c0+1]*fc)*(1-fj)+(Z[j0+1,c0]*(1-fc)+Z[j0+1,c0+1]*fc)*fj;D=H-gaussian_filter(coarse,20);dy,dx=np.gradient(D,1/N);dx/=width;n=np.stack([-dx,dy,np.ones_like(dx)],2);n[~inside]=[0,0,1];n/=np.linalg.norm(n,axis=2)[:,:,None]
 # how deep it lies: cracks, for shade and for the glow
 deep=np.clip((gaussian_filter(H,18)-H)*42,0,1)*.6+np.clip((gaussian_filter(H,5)-H)*110,0,1)*.6;ao=np.clip(1-.75*deep,0,1);crack=np.clip(deep*1.3-.35,0,1)
 j=distance_transform_edt(~inside,return_distances=False,return_indices=True);C=C[tuple(j)];R=R[tuple(j)];ao=ao[tuple(j)];crack=crack[tuple(j)];n=n[tuple(j)]
 tiles.append((C,n*.5+.5,np.stack([ao,R,crack],2)));info['kinds'].append({'name':kind,'width':round(float(width),4),'left':np.round(L,4).tolist(),'right':np.round(Rr,4).tolist(),'height':np.round(Z-Z.mean(),4).tolist()});print(kind,'wide',round(float(width),3),'colour',C[inside].mean(0).round(3),'rough',R[inside].mean().round(3),flush=True)
for i,n in enumerate(('base','normal','arm')):Image.fromarray((np.clip(np.concatenate([t[i] for t in tiles],1),0,1)*255+.5).astype('u1')).save(f'{out}/{n}.png')
json.dump(info,open(f'{out}/scales.json','w'))
