# A generation of millions of triangles onto a thin mesh in the same frame: unwraps the thin one and bakes everything of the thick one onto it.
#   python bake.py thick.glb thin.glb outfolder size     (Blender as a Python module, no window)  ->  low.glb and base, rm, normal, ao .png
import bpy,sys,os
import numpy as np,xatlas
f,t,out=map(os.path.abspath,sys.argv[1:4]);N=int(sys.argv[4]);os.makedirs(out,exist_ok=True);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def load(p,n):
 bpy.ops.import_scene.gltf(filepath=p);o=[o for o in bpy.context.selected_objects if o.type=='MESH'][0];M=o.matrix_world.copy();o.parent=None;o.matrix_world=M;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.transform_apply();o.name=n
 o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
 if 'custom_normal' in o.data.attributes:bpy.ops.mesh.customdata_custom_splitnormals_clear()
 return o
H=load(f,'thick');L=load(t,'thin');P=np.empty(len(L.data.vertices)*3,'f4');L.data.vertices.foreach_get('co',P);P=P.reshape(-1,3);big=float(np.ptp(P,0).max())
# box corners stay corners: a smooth normal over an edge of 90 degrees would have to be bent back by the picture
bpy.ops.object.select_all(action='DESELECT');L.select_set(True);bpy.context.view_layer.objects.active=L;bpy.ops.object.shade_smooth_by_angle(angle=float(os.environ.get('SHARP','55'))*np.pi/180)
tri=np.empty(len(L.data.polygons)*3,'i4');L.data.polygons.foreach_get('vertices',tri);at=xatlas.Atlas();at.add_mesh(P,tri.reshape(-1,3).astype('u4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=3.0;po=xatlas.PackOptions();po.resolution=N;po.padding=4;po.bilinear=True;po.rotate_charts=True;at.generate(chart_options=co,pack_options=po);_,ix,uv=at[0]
uv=uv/(1 if uv.max()<=1.001 else np.array([at.width,at.height]));ul=L.data.uv_layers.active or L.data.uv_layers.new(name='UVMap');ul.data.foreach_set('uv',uv[ix.ravel()].astype('f4').ravel());T=uv[ix.ravel()].reshape(-1,3,2);a,b=T[:,1]-T[:,0],T[:,2]-T[:,0];print('islands',at.chart_count,'pages',at.atlas_count,'of the picture used',round(float(abs(a[:,0]*b[:,1]-a[:,1]*b[:,0]).sum()/2),3),'size',np.ptp(P,0).round(3))
m=bpy.data.materials.new('thin');m.use_nodes=True;L.data.materials.clear();L.data.materials.append(m);tn=m.node_tree.nodes.new('ShaderNodeTexImage');m.node_tree.nodes.active=tn
S.render.engine='CYCLES';S.cycles.use_denoising=False;S.render.use_persistent_data=True;q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices()
for d in q.devices:d.use=True
S.cycles.device='GPU'
# every material of the thick one gets a switch: its surface, or one of its pictures as plain light
W=[]
for h in H.data.materials:
 n=h.node_tree;W.append(dict(n=n,bs=next(q for q in n.nodes if q.type=='BSDF_PRINCIPLED'),om=next(q for q in n.nodes if q.type=='OUTPUT_MATERIAL'),em=n.nodes.new('ShaderNodeEmission'),geo=n.nodes.new('ShaderNodeNewGeometry')))
def pic(w,*names):return next(q for q in w['n'].nodes if q.type=='TEX_IMAGE' and any(x in q.image.name for x in names)).outputs[0]
H.select_set(True);L.select_set(True);bpy.context.view_layer.objects.active=L
def bake(name,kind,src=None,spp=4,col=False):
 i=bpy.data.images.new(name,N,N,alpha=False,float_buffer=False);i.colorspace_settings.name='sRGB' if col else 'Non-Color';tn.image=i;S.cycles.samples=spp
 for w in W:
  w['n'].links.new(w['em' if src else 'bs'].outputs[0],w['om'].inputs['Surface'])
  if src:w['n'].links.new(src(w),w['em'].inputs[0])
 bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=.006*big,max_ray_distance=.016*big,margin=12,margin_type='EXTEND',normal_g='POS_Y');i.filepath_raw=os.path.join(out,name+'.png');i.file_format='PNG';i.save();print('baked',name,flush=True)
bake('base','EMIT',lambda w:pic(w,'base'),col=True);bake('rm','EMIT',lambda w:pic(w,'_rm','_orm'));bake('proud','EMIT',lambda w:w['geo'].outputs['Pointiness']);bake('normal','NORMAL')
w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.05*big;bake('ao','AO',spp=48)
bpy.ops.object.select_all(action='DESELECT');L.select_set(True);bpy.ops.export_scene.gltf(filepath=os.path.join(out,'low.glb'),use_selection=True,export_tangents=False,export_materials='NONE')
