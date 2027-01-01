# As ../bake.py, but the pieces lie in the left three quarters of the picture: the last quarter is the blade's (finish.mjs).   python bake.py work [size]
import bpy,sys,os,mathutils,bmesh,xatlas,numpy as np
W=os.path.abspath(sys.argv[1]);N=int(sys.argv[2]) if len(sys.argv)>2 else 2048;bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def load(p):
 bpy.ops.import_scene.gltf(filepath=W+'/'+p);o=[o for o in bpy.context.selected_objects if o.type=='MESH'][0];M=o.matrix_world.copy();o.parent=None;o.matrix_world=mathutils.Matrix();o.data.transform(M)
 if 'custom_normal' in o.data.attributes:bpy.context.view_layer.objects.active=o;bpy.ops.mesh.customdata_custom_splitnormals_clear()
 o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));return o
H=load('shape.glb');L=load('thin.glb');CUT=-.0004
# the thick one's own copies along the seams of its picture become one point again, or each would be a hard edge
b=bmesh.new();b.from_mesh(H.data);bmesh.ops.remove_doubles(b,verts=b.verts[:],dist=2e-6);b.to_mesh(H.data);b.free();H.data.set_sharp_from_angle(angle=np.radians(62))
b=bmesh.new();b.from_mesh(L.data);bmesh.ops.remove_doubles(b,verts=b.verts[:],dist=1e-6);bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,0,CUT),plane_no=(0,0,1),clear_inner=True);bmesh.ops.triangulate(b,faces=b.faces[:])
R=[v for v in b.verts if abs(v.co.z-CUT)<1e-6];rad=float(np.median([np.hypot(v.co.x,v.co.y) for v in R]));print('ring',len(R),'points, radius',round(rad*1000,2),'mm')
for v in R:q=rad/np.hypot(v.co.x,v.co.y);v.co.x*=q;v.co.y*=q   # a true circle: turned about, the other half meets it
b.to_mesh(L.data);b.free();m=L.data;nv=len(m.vertices);Q=np.empty(nv*3,'f4');m.vertices.foreach_get('co',Q);Q=Q.reshape(-1,3);T=np.empty(len(m.polygons)*3,'i4');m.polygons.foreach_get('vertices',T);T=T.reshape(-1,3)
for tpu in range(3600,1000,-60):
 at=xatlas.Atlas();at.add_mesh(Q,T.astype('u4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=3.;po=xatlas.PackOptions();po.resolution=int(N*.745);po.texels_per_unit=tpu*N/2048;po.padding=5;po.bilinear=True;po.rotate_charts=True;at.generate(chart_options=co,pack_options=po);_,ix,uv=at[0];sz=np.array([at.width,at.height]);uv=uv*(sz if uv.max()<=1.001 else 1)
 if at.atlas_count==1 and uv[:,0].max()<=N*.745 and uv[:,1].max()<=N-3:break
print('islands',at.chart_count,sz,'pixels to the metre',tpu);uv=uv/N
UV=uv[ix].astype('f8');m.uv_layers.new(name='UVMap').data.foreach_set('uv',UV.astype('f4').ravel());print('of the picture used',round(float(abs(np.cross(UV[:,1]-UV[:,0],UV[:,2]-UV[:,0])).sum()/2),3))
fn=np.empty(len(T)*3,'f4');m.polygons.foreach_get('normal',fn);fn=fn.reshape(-1,3);ed={}
for f in range(len(T)):
 for a in range(3):i,j=int(T[f,a]),int(T[f,(a+1)%3]);p,q=UV[f,a],UV[f,(a+1)%3];ed.setdefault((min(i,j),max(i,j)),[]).append((f,p if i<j else q,q if i<j else p))
ev=np.empty(len(m.edges)*2,'i4');m.edges.foreach_get('vertices',ev);sh=np.zeros(len(m.edges),bool)
for e,(i,j) in enumerate(ev.reshape(-1,2)):
 q=ed[(min(i,j),max(i,j))]
 if len(q)==2:sh[e]=fn[q[0][0]]@fn[q[1][0]]<.72 and (abs(q[0][1]-q[1][1]).max()>1e-5 or abs(q[0][2]-q[1][2]).max()>1e-5)
m.attributes.new('sharp_edge','BOOLEAN','EDGE').data.foreach_set('value',sh);m.update();cn=np.empty(len(T)*9,'f4');m.corner_normals.foreach_get('vector',cn);cn=cn.reshape(-1,3);print('hard edges',sh.sum(),'triangles',len(T))
P=Q[T].reshape(-1,3);g=lambda v:np.stack([v[:,0],v[:,2],-v[:,1]],1);X=np.concatenate([g(P),g(cn),np.stack([UV.reshape(-1,2)[:,0],1-UV.reshape(-1,2)[:,1]],1)],1).astype('f4');_,f,v=np.unique(np.round(X*1e5).astype('i8'),axis=0,return_index=True,return_inverse=True);X=X[f]
X[:,:3].tofile(W+'/low.P');X[:,3:6].tofile(W+'/low.N');X[:,6:].tofile(W+'/low.U');v.ravel().astype('u4').tofile(W+'/low.I')
lm=bpy.data.materials.new('thin');lm.use_nodes=True;m.materials.clear();m.materials.append(lm);tn=lm.node_tree.nodes.new('ShaderNodeTexImage');lm.node_tree.nodes.active=tn
S.render.engine='CYCLES';S.cycles.use_denoising=False;S.render.use_persistent_data=True;q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices()
for d in q.devices:d.use=True
S.cycles.device='GPU';hm=H.data.materials[0];hn=hm.node_tree;bs=next(n for n in hn.nodes if n.type=='BSDF_PRINCIPLED');om=next(n for n in hn.nodes if n.type=='OUTPUT_MATERIAL');em=hn.nodes.new('ShaderNodeEmission');tex=lambda w:next(n for n in hn.nodes if n.type=='TEX_IMAGE' and w in n.image.name).outputs[0]
bpy.ops.object.select_all(action='DESELECT');H.select_set(True);L.select_set(True);bpy.context.view_layer.objects.active=L
def bake(name,kind,src=None,spp=6,col=False):
 i=bpy.data.images.new(name,N,N,alpha=False);i.colorspace_settings.name='sRGB' if col else 'Non-Color';tn.image=i;S.cycles.samples=spp;hn.links.new((em if src else bs).outputs[0],om.inputs['Surface'])
 if src:hn.links.new(src,em.inputs[0])
 # the blade is thin: a longer reach would take the other face's
 bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=.0012,max_ray_distance=.004,margin=12,margin_type='EXTEND',normal_g='POS_Y');i.filepath_raw=W+'/'+name+'.png';i.file_format='PNG';i.save()
bake('base','EMIT',tex('basecolor'),col=True);bake('rm','EMIT',tex('_rm'));bake('normal','NORMAL');w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.05;bake('ao','AO',spp=48)
