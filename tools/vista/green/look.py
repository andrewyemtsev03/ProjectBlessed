# The kit as the game's camera sees it, no window (Blender's own renderer; bpy in a venv).
#   python look.py <out.png> <width,height> <pitch> <distance> <fov> <tx,ty,tz> name:x,z,turn[,size[,lift]] ..      plain copies (../shore/props/plain.mjs) from PLAIN=<folder>; a flat pale ground, a man of 1.9 m for scale with `man:x,z,0`
import bpy,sys,math,os
from mathutils import Vector
a=sys.argv[1:];out=a[0];W,H=map(int,a[1].split(','));pitch,dist,fov=map(float,a[2:5]);tx,ty,tz=map(float,a[5].split(','));S=bpy.context.scene
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
S.render.engine='CYCLES';S.cycles.samples=int(os.environ.get('SAMPLES','48'));S.cycles.use_denoising=True;S.cycles.transparent_max_bounces=24
p=bpy.context.preferences.addons['cycles'].preferences
for k in('OPTIX','CUDA'):
    try:p.compute_device_type=k;p.get_devices();break
    except TypeError:pass
for d in p.devices:d.use=d.type!='CPU'
S.cycles.device='GPU'
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.42,.52,.66,1);bg.inputs[1].default_value=.8
L=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN'));L.data.energy=4.4;L.data.color=(1,.93,.82);L.data.angle=.02;S.collection.objects.link(L);L.rotation_euler=Vector((.64,.25,-.80)).to_track_quat('-Z','Y').to_euler()
bpy.ops.mesh.primitive_plane_add(size=400);g=bpy.context.object;m=bpy.data.materials.new('g');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.16,.135,.095,1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.95;g.data.materials.append(m)
for s in a[6:]:
    n,v=s.split(':');v=list(map(float,v.split(',')));k=v[3] if len(v)>3 else 1
    if n=='man':
        bpy.ops.mesh.primitive_cylinder_add(radius=.24,depth=1.9,location=(v[0],-v[1],.95));r=bpy.data.materials.new('r');r.use_nodes=True;r.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.3,.02,.02,1);bpy.context.object.data.materials.append(r);continue
    bpy.ops.import_scene.gltf(filepath=os.path.join(os.environ['PLAIN'],n+'.glb'));e=bpy.data.objects.new('e',None);S.collection.objects.link(e)
    for o in [o for o in bpy.context.selected_objects if o.parent is None]:
        o.parent=e
        for mm in (o.data.materials if o.type=='MESH' else []):
            if mm and 'COLOR_0' in [] : pass
    if os.environ.get('NOCROWN'):
        for o in list(bpy.data.objects):
            if o.name.split('.')[0] in('limbs','leaves'):o.hide_render=True
    e.location=(v[0],-v[1],v[4] if len(v)>4 else 0);e.rotation_euler=(0,0,math.radians(v[2]));e.scale=(k,k,k)
S.view_settings.view_transform='AgX';S.render.resolution_x=W;S.render.resolution_y=H;S.render.image_settings.file_format='PNG'
c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(c);S.camera=c;c.data.sensor_fit='VERTICAL';c.data.angle=math.radians(fov);d=Vector((-.5*math.cos(math.radians(pitch)),-.866*math.cos(math.radians(pitch)),math.sin(math.radians(pitch))));c.location=Vector((tx,-tz,ty))+d*dist;c.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();c.data.clip_end=1000
S.render.filepath=out;bpy.ops.render.render(write_still=True)
