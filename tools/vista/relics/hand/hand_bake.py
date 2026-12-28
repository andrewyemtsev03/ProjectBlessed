# The hand's own pictures: unwrapped, its islands packed into the part of the picture the forearm leaves free, and everything of the generated hand (5 million triangles, 8K skin) baked onto it.
#   python hand_bake.py arms.json key hi.glb hi.npz hand_low.npz fore.npz outfolder [size]     Blender as a module, no window
import bpy,sys,os,json,mathutils,numpy as np,xatlas
from scipy.signal import fftconvolve
from scipy.ndimage import binary_dilation
from PIL import Image,ImageDraw
cfg,key,hg,hn,lf,ff,out=sys.argv[1:8];N=int(sys.argv[8]) if len(sys.argv)>8 else 2048;A=json.load(open(cfg))[key];h=np.load(hn);f=np.load(ff);L=np.load(lf);off=f['off'];P=(L['P']+[off[0],0,off[1]]).astype('f4');F=L['F'].astype('u4')
if len(f['c'])>N*.75:raise SystemExit('no room')
top=len(f['c'])+16;W,H=N,N-top                       # the strip lies along the upper edge of the picture
at=xatlas.Atlas();
# the hand is seen from near, its wrist is under the rope: more room for the fingers, less down there
gw=np.interp(P[:,1],[A['join'],A['wrist']-.05,A['wrist']+.35],[.72,.85,1.0]);mid=np.array([P[:,0].mean(),0,P[:,2].mean()])
at.add_mesh(P,F);co=xatlas.ChartOptions();co.max_iterations=6;co.max_cost=float(A['hand'].get('cost',9));co.normal_seam_weight=1;co.roundness_weight=.03;co.straightness_weight=8;po=xatlas.PackOptions();po.resolution=2048;po.padding=2;at.generate(chart_options=co,pack_options=po);vm,ix,uv=at[0];uv=uv*[at.width,at.height] if uv.max()<=1.001 else uv
# islands
up=np.arange(len(vm))
def root(i):
 while up[i]!=i:up[i]=up[up[i]];i=up[i]
 return i
for a,b,c in ix:ra=root(a);up[root(b)]=ra;up[root(c)]=ra
rt=np.array([root(i) for i in range(len(vm))]);isl=[np.flatnonzero(rt==r) for r in np.unique(rt)]
# every island to the true size of what it covers (metres), and lying along its length
E=[];tri_of=rt[ix[:,0]]
for v in isl:
 t=ix[tri_of==rt[v[0]]];q=P[vm[t]];a3=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1).sum();u=uv[t];a2=np.abs(np.cross(u[:,1]-u[:,0],u[:,2]-u[:,0])).sum();U=uv[v]*np.sqrt(a3/max(a2,1e-9))*np.sqrt(np.average(gw[vm[v]]));c=np.linalg.svd(U-U.mean(0),full_matrices=False)[2];U=(U-U.mean(0))@c.T;m={x:i for i,x in enumerate(v)};E.append((U,np.array([[m[x] for x in y] for y in t]),v))
E.sort(key=lambda e:-np.ptp(e[0],0).prod());print('islands',len(E),'square metres',round(sum(np.abs(np.cross(e[0][e[1][:,1]]-e[0][e[1][:,0]],e[0][e[1][:,2]]-e[0][e[1][:,0]])).sum()/2 for e in E),2))
Z=4;gw_,gh=W//Z,H//Z
def mask(U,T,k):
 u=U*k/Z;lo=u.min(0)-2;s=np.ceil(u.max(0)-lo+2).astype(int);im=Image.new('1',(int(s[0]),int(s[1])));d=ImageDraw.Draw(im)
 for t in T:d.polygon([tuple(u[i]-lo) for i in t],fill=1,outline=1)
 return binary_dilation(np.asarray(im),iterations=1),lo
def pack(k):
 G=np.zeros((gh,gw_),'f4');R=[]
 for U,T,v in E:
  best=None
  for r in range(4):
   c,s=[(1,0),(0,1),(-1,0),(0,-1)][r];q=U@np.array([[c,-s],[s,c]]);m,lo=mask(q,T,k);a,b=m.shape
   if a>gh or b>gw_:continue
   ov=fftconvolve(G,m[::-1,::-1].astype('f4'),mode='valid')<.4
   if not ov.any():continue
   y,x=np.nonzero(ov);sc=(x+b)*1.0+(y+a)*.35;j=sc.argmin()
   if best is None or sc[j]<best[0]:best=(sc[j],y[j],x[j],m,lo,q)
  if best is None:return None
  _,y,x,m,lo,q=best;G[y:y+m.shape[0],x:x+m.shape[1]]=np.maximum(G[y:y+m.shape[0],x:x+m.shape[1]],m);R.append((v,(q*k/Z-lo+[x,y])*Z))
 return R,G.mean()
a,b=150.,900.;best=None
for _ in range(9):
 k=(a+b)/2;r=pack(k)
 if r:best=(k,*r);a=k
 else:b=k
k,R,full=best;print('pixels a metre',round(k),'filled',round(float(full),2),flush=True)
UV=np.zeros((len(vm),2),'f8')
for v,u in R:UV[v]=u+[0,top]
UV/=N
# ---- bake
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=os.path.abspath(hg));HI=[o for o in S.objects if o.type=='MESH'][0]
n=len(HI.data.vertices);a=np.empty(n*3,'f4');HI.data.vertices.foreach_get('co',a);M=np.array(HI.matrix_world);a=a.reshape(-1,3)@M[:3,:3].T+M[:3,3];a=np.stack([a[:,0],a[:,2],-a[:,1]],1);a=np.stack([-a[:,2],a[:,1],a[:,0]],1);lo,hh=h['lo'],h['hi'];a=(a-[(lo[0]+hh[0])/2,lo[1],(lo[2]+hh[2])/2])*h['k']
s=A['hand']['scale'];a=a*s;a[:,1]+=A['tip']-s;c=A['hand'].get('off',[0,0]);a[:,0]+=c[0]+off[0];a[:,2]+=c[1]+off[1]
bl=lambda p:np.stack([p[:,0],-p[:,2],p[:,1]],1).astype('f4')      # Y up to Blender's
HI.parent=None;HI.matrix_world.identity();HI.data.vertices.foreach_set('co',bl(a).ravel());HI.data.update()
if 'custom_normal' in HI.data.attributes:bpy.context.view_layer.objects.active=HI;bpy.ops.mesh.customdata_custom_splitnormals_clear()
HI.data.polygons.foreach_set('use_smooth',[True]*len(HI.data.polygons))
me=bpy.data.meshes.new('low');me.from_pydata(bl(P).tolist(),[],F.tolist());me.polygons.foreach_set('use_smooth',[True]*len(F));LO=bpy.data.objects.new('low',me);S.collection.objects.link(LO);ul=me.uv_layers.new(name='UVMap');fl=UV[ix.ravel()].copy();fl[:,1]=1-fl[:,1];ul.data.foreach_set('uv',fl.astype('f4').ravel());me.update();NN=np.array([v.normal[:] for v in me.vertices]);NN=np.stack([NN[:,0],NN[:,2],-NN[:,1]],1)
assert (np.asarray([p.vertices[:] for p in me.polygons])==vm[ix]).all()
m=bpy.data.materials.new('low');m.use_nodes=True;me.materials.append(m);nt=m.node_tree;tn=nt.nodes.new('ShaderNodeTexImage');nt.nodes.active=tn;S.render.engine='CYCLES';S.cycles.use_denoising=False;S.render.use_persistent_data=True;q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices()
for d in q.devices:d.use=True
S.cycles.device='GPU';hn=HI.data.materials[0].node_tree;bs=next(n for n in hn.nodes if n.type=='BSDF_PRINCIPLED');om=next(n for n in hn.nodes if n.type=='OUTPUT_MATERIAL');em=hn.nodes.new('ShaderNodeEmission');
def tex(w):      # by its name, or by what it is plugged into
 for n in hn.nodes:
  if n.type=='TEX_IMAGE' and w in n.image.name:return n
 q=bs.inputs['Base Color' if w=='basecolor' else 'Roughness'].links[0].from_node
 while q.type!='TEX_IMAGE':q=next(i for i in q.inputs if i.links).links[0].from_node
 return q
bpy.ops.object.select_all(action='DESELECT');HI.select_set(True);LO.select_set(True);bpy.context.view_layer.objects.active=LO
RAY=A['hand'].get('ray',1)*A['hand']['scale']/3.5     # how far the skin may lie from the light mesh
def bake(name,kind,src=None,spp=4,col=False):
 i=bpy.data.images.new(name,N,N,alpha=False);i.colorspace_settings.name='sRGB' if col else 'Non-Color';tn.image=i;S.cycles.samples=spp;hn.links.new((em if src else bs).outputs[0],om.inputs['Surface'])
 if src:hn.links.new(src,em.inputs[0])
 bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=.05*RAY,max_ray_distance=.12*RAY,margin=10,margin_type='EXTEND',normal_g='POS_Y');i.filepath_raw=os.path.join(out,name+'.png');i.file_format='PNG';i.save();print('baked',name,flush=True)
bake('base','EMIT',tex('basecolor').outputs[0],col=True);bake('rm','EMIT',tex('_rm').outputs[0]);bake('normal','NORMAL')
w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.30;bake('ao','AO',spp=32)
np.savez(os.path.join(out,'hand.npz'),P=P[vm],N=NN[vm],U=UV,F=ix.astype('i4'),vm=vm,P0=P,F0=F,top=top)
