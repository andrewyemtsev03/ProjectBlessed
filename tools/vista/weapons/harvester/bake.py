# A Tripo generation stood upright in metres, its thin mesh unwrapped and everything of the thick one baked onto it.
#   python bake.py thick.glb thin.glb outfolder scythe|death [size]      -> low.glb and base, normal, rm, ao .png     then finish.mjs
# Blender: Z up, front to -Y; in glTF that is +Y and +Z. scythe: grip at the origin, haft along Z, points of the blades to +X. death: his whole height 1, the tip of the shroud at 0
import bpy,sys,os,math,mathutils
import numpy as np
f,t,out=map(os.path.abspath,sys.argv[1:4]);kind=sys.argv[4];N=int(sys.argv[5]) if len(sys.argv)>5 else 2048;os.makedirs(out,exist_ok=True);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def load(p,n):
 bpy.ops.import_scene.gltf(filepath=p);o=[o for o in bpy.context.selected_objects if o.type=='MESH'][0];M=o.matrix_world.copy();o.parent=None;o.matrix_world=M;o.name=n;return o
H=load(f,'thick');L=load(t,'thin');bpy.context.view_layer.update()
def get(o):
 a=np.empty(len(o.data.vertices)*3,'f4');o.data.vertices.foreach_get('co',a);W=np.array(o.matrix_world);return a.reshape(-1,3).astype('f8')@W[:3,:3].T+W[:3,3]
turn=lambda Q:np.stack([Q[:,1],-Q[:,0],Q[:,2]],1)   # front +X to -Y
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
P=turn(get(H))
if kind=='death':
 lo,hi=P.min(0),P.max(0);k=1/(hi[2]-lo[2]);mid=np.array([(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]]);fit=lambda Q:(turn(Q)-mid)*k
else:
 LEN,GRIP=2.05,.80     # metres from pommel to the highest blade; where his right fist is, from the pommel
 # the picture lies slanted: the long axis of the haft (the narrow lower part) becomes upright
 q=P[:,[0,2]]-P[:,[0,2]].mean(0);w,v=np.linalg.eigh(np.cov(q[::7].T));d=v[:,1]*(1 if v[1,1]>0 else -1)
 a=math.atan2(d[0],d[1])
 rot=lambda Q,a:np.stack([Q[:,0]*math.cos(a)-Q[:,2]*math.sin(a),Q[:,1],Q[:,0]*math.sin(a)+Q[:,2]*math.cos(a)],1)
 A=rot(P,a);h=np.ptp(A[:,2]);z0=A[:,2].min()
 for _ in range(4):
  z0=A[:,2].min();h=np.ptp(A[:,2]);zs=np.linspace(.10,.42,14);c=np.array([[np.median(A[abs(A[:,2]-z0-s*h)<.01*h][:,0]),z0+s*h] for s in zs]);b=np.polyfit(c[:,1],c[:,0],1)[0];a+=math.atan(b);A=rot(P,a)
 z0=A[:,2].min();h=np.ptp(A[:,2]);ring=A[(A[:,2]>z0+.10*h)&(A[:,2]<z0+.42*h)];c=np.median(ring[:,:2],0);k=LEN/h;rad=np.percentile(np.hypot(ring[:,0]-c[0],ring[:,1]-c[1]),60)*k;sgn=1 if (A[:,0].max()-c[0])>(c[0]-A[:,0].min()) else -1;slim=.0225/rad;print('haft radius',rad,'slim',slim,'side',sgn)
 def fit(Q):
  B=rot(turn(Q),a);X=np.stack([(B[:,0]-c[0])*k*sgn,(B[:,1]-c[1])*k*sgn,(B[:,2]-z0)*k-GRIP],1)
  w=1-ss(.36,.60,X[:,2]);r=np.hypot(X[:,0],X[:,1]);w*=1-ss(.07,.11,r);X[:,:2]*=(1+(slim-1)*w)[:,None]
  up=ss(.55,.80,X[:,2]);X[:,1]*=1+.45*up;return X   # the blades thicker, or they vanish seen from above
def put(o):
 Q=fit(get(o));o.matrix_world=mathutils.Matrix();o.data.vertices.foreach_set('co',Q.astype('f4').ravel());o.data.update();return Q
put(H);Q=put(L);print('size',np.ptp(Q,0).round(3),'from',Q.min(0).round(3),'to',Q.max(0).round(3))
for o in(H,L):
 o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
 if 'custom_normal' in o.data.attributes:bpy.context.view_layer.objects.active=o;bpy.ops.mesh.customdata_custom_splitnormals_clear()
bpy.ops.object.select_all(action='DESELECT');L.select_set(True);bpy.context.view_layer.objects.active=L
import xatlas
tri=np.empty(len(L.data.polygons)*3,'i4');L.data.polygons.foreach_get('vertices',tri);at=xatlas.Atlas();at.add_mesh(Q.astype('f4'),tri.reshape(-1,3).astype('u4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=3.0;po=xatlas.PackOptions();po.resolution=N;po.padding=4;po.bilinear=True;po.rotate_charts=True;at.generate(chart_options=co,pack_options=po);_,ix,uv=at[0];print('islands',at.chart_count,'pages',at.atlas_count,at.width,at.height)
uv=uv/ (1 if uv.max()<=1.001 else np.array([at.width,at.height]));ul=L.data.uv_layers.new(name='UVMap');ul.data.foreach_set('uv',uv[ix.ravel()].astype('f4').ravel())
m=bpy.data.materials.new('thin');m.use_nodes=True;L.data.materials.clear();L.data.materials.append(m);nt=m.node_tree;tn=nt.nodes.new('ShaderNodeTexImage');nt.nodes.active=tn
S.render.engine='CYCLES';S.cycles.use_denoising=False;S.render.use_persistent_data=True
q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices()
for d in q.devices:d.use=True
S.cycles.device='GPU'
hm=H.data.materials[0];hn=hm.node_tree;bs=next(n for n in hn.nodes if n.type=='BSDF_PRINCIPLED');om=next(n for n in hn.nodes if n.type=='OUTPUT_MATERIAL');em=hn.nodes.new('ShaderNodeEmission')
tex=lambda w:next(n for n in hn.nodes if n.type=='TEX_IMAGE' and w in n.image.name)
H.select_set(True);L.select_set(True);bpy.context.view_layer.objects.active=L
def bake(name,type_,src=None,spp=4,col=False):
 i=bpy.data.images.new(name,N,N,alpha=False,float_buffer=False);i.colorspace_settings.name='sRGB' if col else 'Non-Color';tn.image=i;S.cycles.samples=spp
 hn.links.new((em if src else bs).outputs[0],om.inputs['Surface'])
 if src:hn.links.new(src,em.inputs[0])
 bpy.ops.object.bake(type=type_,use_selected_to_active=True,cage_extrusion=.004,max_ray_distance=.012,margin=10,margin_type='EXTEND',normal_g='POS_Y');i.filepath_raw=os.path.join(out,name+'.png');i.file_format='PNG';i.save();print('baked',name,flush=True)
bake('base','EMIT',tex('basecolor').outputs[0],col=True);bake('rm','EMIT',tex('_rm').outputs[0]);bake('normal','NORMAL')
w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.06 if kind=='death' else .10;bake('ao','AO',spp=48)
bpy.ops.object.select_all(action='DESELECT');L.select_set(True);bpy.ops.export_scene.gltf(filepath=os.path.join(out,'low.glb'),use_selection=True,export_tangents=False,export_materials='NONE')
