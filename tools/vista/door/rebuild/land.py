# orthographic pictures with a ruler, to read joints off: blender -b -P land.py -- in.glb out.png axis(x|y|z|-x..) x0 x1 y0 y1   (picture axes in blender units)
import bpy,sys,mathutils,math
a=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=a[0]);s=bpy.context.scene
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=8;s.cycles.use_denoising=True;s.cycles.max_bounces=1;s.render.threads_mode='FIXED';s.render.threads=6
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.5,.5,1)
D={'x':((1,0,0),(0,1,0),(0,0,1)),'-x':((-1,0,0),(0,-1,0),(0,0,1)),'z':((0,0,1),(0,1,0),(-1,0,0)),'-z':((0,0,-1),(0,1,0),(1,0,0)),'-y':((0,-1,0),(1,0,0),(0,0,1))}[a[2]]
d,r,u=[mathutils.Vector(v) for v in D];x0,x1,y0,y1=map(float,a[3:7]);W=1100;s.render.resolution_x=W;s.render.resolution_y=int(W*(y1-y0)/(x1-x0))
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=max(x1-x0,y1-y0);co=bpy.data.objects.new('c',cd);s.collection.objects.link(co);s.camera=co
c=r*(x0+x1)/2+u*(y0+y1)/2;m=mathutils.Matrix((r,u,d)).transposed().to_4x4();m.translation=c+d*3;co.matrix_world=m
l=bpy.data.lights.new('l','SUN');l.energy=3;lo=bpy.data.objects.new('l',l);s.collection.objects.link(lo);lo.rotation_euler=(-(d+u*.8-r*.6)).to_track_quat('-Z','Y').to_euler()
s.render.filepath=a[1];bpy.ops.render.render(write_still=True)
