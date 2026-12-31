# Pictures of any model from the sides that matter, no window. blender -b -P look.py -- <out.png> <size> <view,view..> <folder of a sculpt | file.glb> [..]   views: front back left right top game (the game's camera: 50 degrees down, turned 30) low
import bpy,sys,os,math
from mathutils import Vector,Matrix
a=sys.argv[sys.argv.index('--')+1:];out,size,views=a[0],int(a[1]),a[2].split(',')
S=bpy.context.scene
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
def pic(path,srgb):
    i=bpy.data.images.load(path);i.colorspace_settings.name='sRGB' if srgb else 'Non-Color';return i
def sculpt(d):
    bpy.ops.import_scene.gltf(filepath=os.path.join(d,'shape.glb'));obs=[o for o in bpy.context.selected_objects if o.type=='MESH']
    m=bpy.data.materials.new('m');m.use_nodes=True;nt=m.node_tree;b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    def tex(n,s):
        f=next((os.path.join(d,n+e) for e in ('.jpeg','.jpg','.png','.webp') if os.path.exists(os.path.join(d,n+e))),None)
        if not f:return None
        t=nt.nodes.new('ShaderNodeTexImage');t.image=pic(f,s);return t
    t=tex('base',True)
    if t:nt.links.new(t.outputs['Color'],b.inputs['Base Color'])
    t=tex('rough',False)
    if t:
        q=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(t.outputs['Color'],q.inputs[0]);nt.links.new(q.outputs[1],b.inputs['Roughness'])
    t=tex('normal',False)
    if t:
        q=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(t.outputs['Color'],q.inputs['Color']);nt.links.new(q.outputs[0],b.inputs['Normal'])
    for o in obs:o.data.materials.clear();o.data.materials.append(m)
    return obs
S.render.engine='CYCLES';S.cycles.samples=int(os.environ.get('SAMPLES','24'));S.cycles.use_denoising=True
try:
    p=bpy.context.preferences.addons['cycles'].preferences
    for k in ('OPTIX','CUDA'):
        try:p.compute_device_type=k;p.get_devices();break
        except TypeError:pass
    for d in p.devices:d.use=d.type!='CPU'
    S.cycles.device='GPU'
except Exception as e:print('cpu',e)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');bg.inputs[0].default_value=(.42,.52,.66,1);bg.inputs[1].default_value=.85
L=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN'));L.data.energy=4.2;L.data.color=(1,.93,.82);L.data.angle=.01;S.collection.objects.link(L)
L.rotation_euler=Vector((.64,.07,-.77)).to_track_quat('-Z','Y').to_euler()# blender: x east, y north, z up. The light goes east
S.view_settings.view_transform='AgX';S.render.resolution_x=size;S.render.resolution_y=int(size*float(os.environ.get('ASPECT','.66')));S.render.image_settings.file_format='PNG'
c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(c);S.camera=c;c.data.angle=math.radians(36 if 'game' in views else 24)
D={'front':(0,-1,.12),'back':(0,1,.12),'left':(-1,0,.12),'right':(1,0,.12),'top':(0,-.02,1),'low':(-.5,-.86,.05),'game':(-.5*math.cos(math.radians(50)),-.866*math.cos(math.radians(50)),math.sin(math.radians(50))),'gamer':(.5*math.cos(math.radians(50)),-.866*math.cos(math.radians(50)),math.sin(math.radians(50))),'corner':(-.7,-.7,.45),'cornerr':(.7,-.7,.45)}
n=0
for f in a[3:]:
    if os.path.isdir(f):obs=sculpt(f)
    else:bpy.ops.import_scene.gltf(filepath=f);obs=[o for o in bpy.context.selected_objects if o.type=='MESH']
    bpy.context.view_layer.update();P=[o.matrix_world@Vector(k) for o in obs for k in o.bound_box];lo=Vector([min(p[i] for p in P) for i in range(3)]);hi=Vector([max(p[i] for p in P) for i in range(3)]);m=(lo+hi)/2;R=(hi-lo).length/2
    print(os.path.basename(f),'size',[round(v,3) for v in hi-lo])
    turn=float(os.environ.get('TURN','0'))
    for v in views:
        d=Vector(D[v]).normalized();d=Matrix.Rotation(math.radians(turn),3,'Z')@d;c.location=m+d*(R/math.sin(c.data.angle/2)*float(os.environ.get('NEAR','.8')));c.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();c.data.clip_end=1000
        S.render.filepath='%s_%02d_%s.png'%(out,n,v);bpy.ops.render.render(write_still=True);n+=1
    for o in list(bpy.data.objects):
        if o not in (c,L):bpy.data.objects.remove(o)
