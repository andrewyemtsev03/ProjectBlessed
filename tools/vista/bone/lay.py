# The thin mesh gets a picture of its own, and everything of the thick one is baked onto it.   python lay.py <shape> thick.glb thin.glb outfolder [size] [--no] (python with bpy, xatlas; no window)  ->  low.npz (p n uv i), base rm ao .png, normal .png and flat .png (the shape alone, without the generation's own normal picture)
import bpy,sys,os,mathutils
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from shape import SHAPES
a=[x for x in sys.argv[1:] if not x.startswith('--')];name=a[0];f,t,out=map(os.path.abspath,a[1:4]);N=int(a[4]) if len(a)>4 else 4096;os.makedirs(out,exist_ok=True);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def load(p,n):
 bpy.ops.import_scene.gltf(filepath=p);o=[o for o in bpy.context.selected_objects if o.type=='MESH'][0];M=np.array(o.matrix_world);o.parent=None;o.name=n;d=o.data
 q=np.empty(len(d.vertices)*3,'f4');d.vertices.foreach_get('co',q);q=q.reshape(-1,3)@M[:3,:3].T+M[:3,3];raw=np.stack([q[:,0],q[:,2],-q[:,1]],1);Q=SHAPES[name](raw)
 # a shape may take a piece away (nan) or turn left into right
 o.matrix_world=mathutils.Matrix();d.vertices.foreach_set('co',np.stack([Q[:,0],-Q[:,2],Q[:,1]],1).astype('f4').ravel())
 e=raw[:4000:40]+np.array([1e-4,0,0]),raw[:4000:40]+np.array([0,1e-4,0]),raw[:4000:40]+np.array([0,0,1e-4]);b=SHAPES[name](raw[:4000:40]);J=np.stack([SHAPES[name](x)-b for x in e],2)
 if np.nanmedian(np.linalg.det(J))<0:d.flip_normals();print(n,'mirrored',flush=True)
 d.polygons.foreach_set('use_smooth',[True]*len(d.polygons));d.update()
 if 'custom_normal' in d.attributes:bpy.context.view_layer.objects.active=o;bpy.ops.mesh.customdata_custom_splitnormals_clear()
 return o,Q
H,_=load(f,'thick');L,Q=load(t,'thin');tri=np.empty(len(L.data.polygons)*3,'i4');L.data.polygons.foreach_get('vertices',tri);tri=tri.reshape(-1,3);n=len(Q)
# triangles nobody ever sees (steel inside the bone, the back of a shell) go: looked at from eighty sides
from look import raster
seen=np.zeros(len(tri),bool)
for k in range(80):
 g=np.arccos(1-2*(k+.5)/80);h=np.pi*(1+5**.5)*k;f=np.array([np.cos(h)*np.sin(g),np.sin(h)*np.sin(g),np.cos(g)]);r=np.cross(f,[.1,.2,.97]);r/=np.linalg.norm(r);w=np.cross(f,r);X=np.stack([Q@r,Q@w,Q@f],1);X[:,:2]-=X[:,:2].min(0);X*=1500/X[:,:2].max();W,G=(int(np.ceil(v))+1 for v in X[:,:2].max(0));T,_,_=raster(X,tri,W,G);seen[np.unique(T[T>=0])]=True
print('never seen',(~seen).sum(),'of',len(tri),flush=True)
if (~seen).any():
 # their neighbours stay, so that no hole opens at the rim
 v=np.zeros(n,bool);v[tri[seen].ravel()]=True;keep=seen|v[tri].all(1);tri=tri[keep];u,ix=np.unique(tri,return_inverse=True);tri=ix.reshape(-1,3).astype('i4');Q=Q[u];n=len(Q);bpy.data.objects.remove(L);d=bpy.data.meshes.new('thin');d.from_pydata(np.stack([Q[:,0],-Q[:,2],Q[:,1]],1).tolist(),[],tri.tolist());d.polygons.foreach_set('use_smooth',[True]*len(tri));d.update();L=bpy.data.objects.new('thin',d);S.collection.objects.link(L);bpy.context.view_layer.update()
print(name,Q.min(0).round(3),Q.max(0).round(3),len(tri),flush=True)
import xatlas
at=xatlas.Atlas();at.add_mesh(Q.astype('f4'),tri.astype('u4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=3.0;po=xatlas.PackOptions();po.resolution=N;po.padding=6 if N>2048 else 4;po.bilinear=True;po.rotate_charts=True;at.generate(chart_options=co,pack_options=po);vm,ix,uv=at[0];uv=uv/(1 if uv.max()<=1.001 else np.array([at.width,at.height]));print('islands',at.chart_count,'pages',at.atlas_count,flush=True)
L.data.uv_layers.new(name='UVMap').data.foreach_set('uv',uv[ix.ravel()].astype('f4').ravel());nr=np.empty(n*3,'f4');L.data.vertices.foreach_get('normal',nr);nr=nr.reshape(-1,3);nr=np.stack([nr[:,0],nr[:,2],-nr[:,1]],1)
# uv as in glTF, its origin at the top left, like the pictures
np.savez(os.path.join(out,'low.npz'),p=Q[vm].astype('f4'),n=nr[vm].astype('f4'),uv=np.stack([uv[:,0],1-uv[:,1]],1).astype('f4'),i=ix.astype('u4'),same=vm.astype('u4'))
if '--no' not in sys.argv:
 m=bpy.data.materials.new('thin');m.use_nodes=True;L.data.materials.clear();L.data.materials.append(m);nt=m.node_tree;tn=nt.nodes.new('ShaderNodeTexImage');nt.nodes.active=tn;S.render.engine='CYCLES';S.cycles.use_denoising=False;S.render.use_persistent_data=True;cpu='--cpu' in sys.argv
 if not cpu:q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices();[setattr(d,'use',True) for d in q.devices]
 S.cycles.device='CPU' if cpu else 'GPU';hm=H.data.materials[0];hn=hm.node_tree;bs=next(n for n in hn.nodes if n.type=='BSDF_PRINCIPLED');om=next(n for n in hn.nodes if n.type=='OUTPUT_MATERIAL');em=hn.nodes.new('ShaderNodeEmission');tex=lambda w:next(n for n in hn.nodes if n.type=='TEX_IMAGE' and w in n.image.name);bpy.ops.object.select_all(action='DESELECT');H.select_set(True);L.select_set(True);bpy.context.view_layer.objects.active=L
 def bake(k,kind,src=None,spp=4,col=False):
  i=bpy.data.images.new(k,N,N,alpha=False,float_buffer=False);i.colorspace_settings.name='sRGB' if col else 'Non-Color';tn.image=i;S.cycles.samples=spp;hn.links.new((em if src else bs).outputs[0],om.inputs['Surface'])
  if src:hn.links.new(src,em.inputs[0])
  bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=.02,max_ray_distance=.05,margin=16,margin_type='EXTEND',normal_g='POS_Y');i.filepath_raw=os.path.join(out,k+'.png');i.file_format='PNG';i.save();print('baked',k,flush=True)
 bake('base','EMIT',tex('basecolor').outputs[0],col=True);bake('rm','EMIT',tex('_rm').outputs[0]);bake('normal','NORMAL');nk=[l for l in hn.links if l.to_socket==bs.inputs['Normal']];[hn.links.remove(l) for l in nk];bake('flat','NORMAL');w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.6;bake('ao','AO',spp=24)
