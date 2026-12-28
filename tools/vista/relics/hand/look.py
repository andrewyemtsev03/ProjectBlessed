# Close looks at a model, warm light low from the right as from a burning field. python look.py in.glb out.jpg view[;view...]   view = az,el,cx,cy,cz,height  (middle and height as parts of the model's height, az 0 = back of the hand). CPU=1: leaves the graphics card alone
import bpy,sys,math,mathutils,os
import numpy as np
f,out=map(os.path.abspath,sys.argv[1:3]);V=[tuple(map(float,v.split(','))) for v in sys.argv[3].split(';')];TURN=float(os.environ.get('TURN','-90'));bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);S=bpy.context.scene
M=[o for o in S.objects if o.type=='MESH' and o.name!='Icosphere'];R=mathutils.Matrix.Rotation(math.radians(TURN),4,'Z');bpy.context.view_layer.update()
for o in M:
 if not o.parent or o.parent.type!='ARMATURE':m=o.matrix_world.copy();o.parent=None;o.matrix_world=R@m
bpy.context.view_layer.update();P=[o.matrix_world@mathutils.Vector(c) for o in M for c in o.bound_box];lo=[min(p[i] for p in P) for i in range(3)];hi=[max(p[i] for p in P) for i in range(3)];H=hi[2]-lo[2];c=[(lo[i]+hi[i])/2 for i in range(3)]
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.055,.07,1)
def sun(az,el,p,col,an=8):
 l=bpy.data.lights.new('s','SUN');l.energy=p;l.color=col;l.angle=math.radians(an);o=bpy.data.objects.new('s',l);S.collection.objects.link(o);o.rotation_euler=(math.radians(90-el),0,math.radians(az))
sun(65,18,5,(1,.62,.34));sun(-60,50,.9,(.6,.7,1));cam=bpy.data.cameras.new('c');cam.type='ORTHO';C=bpy.data.objects.new('c',cam);S.collection.objects.link(C);S.camera=C;S.render.engine='CYCLES';S.cycles.samples=24;S.cycles.use_denoising=True;S.render.use_persistent_data=True
if not os.environ.get('CPU'):
 q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices();[setattr(d,'use',True) for d in q.devices];S.cycles.device='GPU'
S.view_settings.view_transform='AgX';S.view_settings.exposure=.6;S.render.resolution_x=S.render.resolution_y=1000;I=[]
for az,el,x,y,z,h in V:
 a,e=math.radians(az),math.radians(el);t=mathutils.Vector((c[0]+x*H,c[1]+y*H,lo[2]+z*H));C.location=t+mathutils.Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*4*H;C.rotation_euler=(math.pi/2-e,0,a);cam.clip_end=10*H;cam.ortho_scale=h*H;S.render.filepath=out+'.t.png';S.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True);i=bpy.data.images.load(S.render.filepath,check_existing=False);p=np.empty(4*10**6,'f4');i.pixels.foreach_get(p);I.append(p.reshape(1000,1000,4));bpy.data.images.remove(i)
A=np.concatenate(I,1);i=bpy.data.images.new('o',A.shape[1],A.shape[0]);i.pixels.foreach_set(A.ravel());i.filepath_raw=out;i.file_format='JPEG';i.save();os.remove(out+'.t.png')
