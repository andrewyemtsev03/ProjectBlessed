# Looks at a model: front, back, side, turned, close. python look.py in.glb out.png   (Blender as a Python module, no window)
import bpy,sys,math,mathutils,os
import numpy as np
f,out=map(os.path.abspath,sys.argv[-2:]);bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);S=bpy.context.scene
M=[o for o in S.objects if o.type=='MESH'];bpy.context.view_layer.update()
# as Tripo gives it: its front to +X, lying as in the picture. Front to -Y, point up
def pts(o):
 a=np.empty(len(o.data.vertices)*3,'f4');o.data.vertices.foreach_get('co',a);W=np.array(o.matrix_world);return a.reshape(-1,3)@W[:3,:3].T+W[:3,3]
Q=np.concatenate([pts(o) for o in M]);e=np.ptp(Q,0)
if e[0]<e[1]:
 R=mathutils.Matrix.Rotation(-math.pi/2,4,'Z');Q=Q@np.array(R)[:3,:3].T;q=Q[:,[0,2]]-Q[:,[0,2]].mean(0);w,v=np.linalg.eigh(q[::7].T@q[::7]);d=v[:,1]*(1 if v[1,1]>0 else -1);R=mathutils.Matrix.Rotation(-math.atan2(d[0],d[1]),4,'Y')@R
 for o in M:o.parent=None;o.matrix_world=R@o.matrix_world
 bpy.context.view_layer.update()
P=[o.matrix_world@mathutils.Vector(c) for o in M for c in o.bound_box];lo=[min(p[i] for p in P) for i in range(3)];hi=[max(p[i] for p in P) for i in range(3)]
print('size',[round(hi[i]-lo[i],3) for i in range(3)],'tris',sum(len(o.data.loop_triangles) or (o.data.calc_loop_triangles() or len(o.data.loop_triangles)) for o in M),[(o.name,[m.name for m in o.data.materials]) for o in M],[(i.name,tuple(i.size)) for i in bpy.data.images])
c=mathutils.Vector([(lo[i]+hi[i])/2 for i in range(3)]);H=hi[2]-lo[2]
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.32,.33,.36,1)
for a,e,p in((40,45,3.2),(-120,20,1.5)):
 l=bpy.data.lights.new('s','SUN');l.energy=p;o=bpy.data.objects.new('s',l);S.collection.objects.link(o);o.rotation_euler=(math.radians(90-e),0,math.radians(a))
cam=bpy.data.cameras.new('c');cam.type='ORTHO';C=bpy.data.objects.new('c',cam);S.collection.objects.link(C);S.camera=C
S.render.engine='CYCLES';S.cycles.samples=10;S.render.use_persistent_data=True;S.cycles.use_denoising=True
try:
 q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices();[setattr(d,'use',True) for d in q.devices];S.cycles.device='GPU'
except Exception as x:print(x)
S.view_settings.view_transform='AgX';S.render.image_settings.file_format='PNG';W=[]
def shot(az,z,h,rw,rh):
 a=math.radians(az);C.location=c+mathutils.Vector((math.sin(a)*4*H,-math.cos(a)*4*H,z*H));C.rotation_euler=(math.pi/2,0,a);cam.ortho_scale=h*H*max(1,rw/rh);S.render.resolution_x=rw;S.render.resolution_y=rh;S.render.filepath=out+'.t.png';bpy.ops.render.render(write_still=True);i=bpy.data.images.load(out+'.t.png',check_existing=False);b=np.empty(rw*rh*4,'f4');i.pixels.foreach_get(b);W.append(b.reshape(rh,rw,4));bpy.data.images.remove(i)
for az in(0,180,90,45):shot(az,0,1.04,440,1000)
shot(0,-.08,.34,900,1000)
A=np.concatenate(W,1);i=bpy.data.images.new('o',A.shape[1],A.shape[0]);i.pixels.foreach_set(A.ravel());i.filepath_raw=out;i.file_format='PNG';i.save();os.remove(out+'.t.png')
