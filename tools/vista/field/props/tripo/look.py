# Any model from six sides, as it stands in the file. python look.py in.glb out.png [clay]
import bpy,sys,math,mathutils,os
import numpy as np
f,out=map(os.path.abspath,sys.argv[1:3]);bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);S=bpy.context.scene;M=[o for o in S.objects if o.type=='MESH'];bpy.context.view_layer.update()
P=[o.matrix_world@mathutils.Vector(c) for o in M for c in o.bound_box];lo=[min(p[i] for p in P) for i in range(3)];hi=[max(p[i] for p in P) for i in range(3)];c=mathutils.Vector([(lo[i]+hi[i])/2 for i in range(3)]);R=(mathutils.Vector(hi)-mathutils.Vector(lo)).length/2
print('size (glTF x,y,z)',round(hi[0]-lo[0],3),round(hi[2]-lo[2],3),round(hi[1]-lo[1],3),'from',round(lo[0],3),round(lo[2],3),round(-hi[1],3),'triangles',sum(len(o.data.polygons) for o in M),[(i.name,tuple(i.size)) for i in bpy.data.images])
if 'clay' in sys.argv:
 for o in M:o.data.materials.clear()
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.32,.33,.36,1)
for a,e,p in((40,45,3.2),(-120,20,1.5)):
 l=bpy.data.lights.new('s','SUN');l.energy=p;o=bpy.data.objects.new('s',l);S.collection.objects.link(o);o.rotation_euler=(math.radians(90-e),0,math.radians(a))
cam=bpy.data.cameras.new('c');cam.type='ORTHO';C=bpy.data.objects.new('c',cam);S.collection.objects.link(C);S.camera=C;S.render.engine='CYCLES';S.cycles.samples=12;S.render.use_persistent_data=True;S.cycles.use_denoising=True;q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices();[setattr(d,'use',True) for d in q.devices];S.cycles.device='GPU';S.view_settings.view_transform='AgX';W=[]
def shot(az,el):
 a,e=math.radians(az),math.radians(el);C.location=c+mathutils.Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*4*R;C.rotation_euler=(math.pi/2-e,0,a);cam.ortho_scale=2*R;S.render.resolution_x=S.render.resolution_y=620;S.render.filepath=out+'.t.png';bpy.ops.render.render(write_still=True);i=bpy.data.images.load(out+'.t.png',check_existing=False);b=np.empty(620*620*4,'f4');i.pixels.foreach_get(b);W.append(b.reshape(620,620,4));bpy.data.images.remove(i)
for az,el in((0,0),(90,0),(180,0),(35,30),(-145,30),(0,80)):shot(az,el)
A=np.concatenate([np.concatenate(W[3:],1),np.concatenate(W[:3],1)],0);i=bpy.data.images.new('o',A.shape[1],A.shape[0]);i.pixels.foreach_set(A.ravel());i.filepath_raw=out;i.file_format='PNG';i.save();os.remove(out+'.t.png')
