# quick look at raw sculpts, on the processor: blender -b -P rast.py -- in.glb out.png [yaw,yaw..]
import bpy,sys,math,mathutils
a=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=a[0])
O=[o for o in bpy.data.objects if o.type=='MESH'];lo=[9]*3;hi=[-9]*3
for o in O:
  print('MESH',o.name,len(o.data.polygons))
  for c in o.bound_box:
    p=o.matrix_world@mathutils.Vector(c)
    for k in range(3):lo[k]=min(lo[k],p[k]);hi[k]=max(hi[k],p[k])
print('BOX',[round(x,3) for x in lo],[round(x,3) for x in hi]);print('IMG',[(i.name[:8],tuple(i.size)) for i in bpy.data.images])
c=(mathutils.Vector(lo)+mathutils.Vector(hi))/2;r=max(hi[k]-lo[k] for k in range(3))
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=12;s.cycles.use_denoising=True;s.cycles.max_bounces=2;s.render.threads_mode='FIXED';s.render.threads=8;s.render.resolution_x=s.render.resolution_y=560;s.view_settings.view_transform='AgX'
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.38,.42,1)
l=bpy.data.lights.new('l','SUN');l.energy=3.5;lo_=bpy.data.objects.new('l',l);s.collection.objects.link(lo_)
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=r*1.05;co=bpy.data.objects.new('c',cd);s.collection.objects.link(co);s.camera=co
for i,y in enumerate((a[2] if len(a)>2 else '0,90,180').split(',')):
  y=math.radians(float(y));d=mathutils.Vector((math.sin(y),-math.cos(y),.12));co.location=c+d*4*r;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();e=mathutils.Vector((math.sin(y-.7),-math.cos(y-.7),.9));lo_.rotation_euler=(-e).to_track_quat('-Z','Y').to_euler()
  s.render.filepath=a[1]+f'_{i}.png';bpy.ops.render.render(write_still=True)
