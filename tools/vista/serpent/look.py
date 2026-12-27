# Looks at a model from several sides, no window. python look.py in.glb out.png [az,el,height ...]   (python with bpy). Views in degrees round the model, 0 is from its front (glTF +Z)
import bpy,sys,math,mathutils,os
import numpy as np
f,out=map(os.path.abspath,sys.argv[1:3]);V=[tuple(map(float,a.split(','))) for a in sys.argv[3:]] or [(0,0,1),(90,0,1),(180,0,1),(-90,0,1),(45,25,1),(90,80,1)]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);S=bpy.context.scene;M=[o for o in S.objects if o.type=='MESH'];bpy.context.view_layer.update()
P=[o.matrix_world@mathutils.Vector(c) for o in M for c in o.bound_box];lo=[min(p[i] for p in P) for i in range(3)];hi=[max(p[i] for p in P) for i in range(3)]
print('size x,y,z (glTF)',round(hi[0]-lo[0],3),round(hi[2]-lo[2],3),round(hi[1]-lo[1],3),'tris',sum(len(o.data.polygons) for o in M),[(o.name,[m.name for m in o.data.materials]) for o in M][:6],[(i.name,tuple(i.size)) for i in bpy.data.images])
c=mathutils.Vector([(lo[i]+hi[i])/2 for i in range(3)]);D=(mathutils.Vector(hi)-mathutils.Vector(lo)).length
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.43,.46,1)
sun=[]
for a,e,p in((40,45,3.0),(-120,20,1.4)):
 l=bpy.data.lights.new('s','SUN');l.energy=p;o=bpy.data.objects.new('s',l);S.collection.objects.link(o);sun.append((o,a,e))
cam=bpy.data.cameras.new('c');cam.type='ORTHO';C=bpy.data.objects.new('c',cam);S.collection.objects.link(C);S.camera=C;cam.clip_end=100*D
S.render.engine='CYCLES';S.cycles.samples=12;S.cycles.use_denoising=True;S.render.use_persistent_data=True
try:
 q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices();[setattr(d,'use',True) for d in q.devices];S.cycles.device='GPU'
except Exception as x:print(x)
S.view_settings.view_transform='AgX';S.render.image_settings.file_format='PNG';W=[];rw,rh=int(os.environ.get('W',760)),int(os.environ.get('H',560));S.render.resolution_x=rw;S.render.resolution_y=rh
for az,el,k in V:
 a,e=math.radians(az),math.radians(el)
 for o,b,h in sun:o.rotation_euler=(math.radians(90-h),0,a+math.radians(b))
 C.location=c+mathutils.Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*3*D;C.rotation_euler=(math.pi/2-e,0,a);cam.ortho_scale=D*k*.98
 S.render.filepath=out+'.t.png';bpy.ops.render.render(write_still=True);i=bpy.data.images.load(out+'.t.png',check_existing=False);b=np.empty(rw*rh*4,'f4');i.pixels.foreach_get(b);W.append(b.reshape(rh,rw,4));bpy.data.images.remove(i)
n=int(os.environ.get('N',3));
while len(W)%n:W.append(np.ones_like(W[0]))
A=np.concatenate([np.concatenate(W[i:i+n],1) for i in range(0,len(W),n)][::-1],0);i=bpy.data.images.new('o',A.shape[1],A.shape[0]);i.pixels.foreach_set(A.ravel());i.filepath_raw=out;i.file_format='PNG';i.save();os.remove(out+'.t.png')
