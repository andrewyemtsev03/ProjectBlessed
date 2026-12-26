# shared helpers. All positions in these scripts are in game space (Y up, metres); B() turns them into Blender's Z up.
import bpy,math,os,sys,numpy as np
from mathutils import Vector,Matrix,Euler
W=os.environ.get('W','C:/Users/andre/AppData/Local/Temp/bram')
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.normpath(HERE+'/../../../game/vista/assets/shrine')
B=lambda x,y,z:Vector((x,-z,y))
def args(): return sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True);gpu()
def gpu():
    S=bpy.context.scene;S.render.engine='CYCLES'
    p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices();S.cycles.device='GPU'
    S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE';S.cycles.max_bounces=5
    try:S.cycles.denoising_use_gpu=True
    except Exception:pass
def img(f,data=False):
    i=bpy.data.images.load(f,check_existing=True);i.colorspace_settings.name='Non-Color' if data else 'sRGB';return i
def occ_group():
    g=bpy.data.node_groups.get('glTF Material Output')
    if not g:
        g=bpy.data.node_groups.new('glTF Material Output','ShaderNodeTree');g.interface.new_socket('Occlusion',in_out='INPUT',socket_type='NodeSocketFloat')
    return g
def pbr(name,col=None,nor=None,orm=None,vcol=False,base=(.1,.1,.1,1),rough=.8,nscale=1.0,double=False):
    m=bpy.data.materials.get(name)
    if m:return m
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links
    b=next(n for n in N if n.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=base;b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=0
    m.use_backface_culling=not double
    if col:
        a=N.new('ShaderNodeTexImage');a.image=img(col)
        if vcol:
            c=N.new('ShaderNodeVertexColor');c.layer_name='Color';x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1
            L.new(a.outputs[0],x.inputs[6]);L.new(c.outputs[0],x.inputs[7]);L.new(x.outputs[2],b.inputs['Base Color'])
        else:L.new(a.outputs[0],b.inputs['Base Color'])
    if nor:
        a=N.new('ShaderNodeTexImage');a.image=img(nor,True);n=N.new('ShaderNodeNormalMap');n.inputs[0].default_value=nscale;L.new(a.outputs[0],n.inputs[1]);L.new(n.outputs[0],b.inputs['Normal'])
    if orm:
        a=N.new('ShaderNodeTexImage');a.image=img(orm,True);s=N.new('ShaderNodeSeparateColor');L.new(a.outputs[0],s.inputs[0]);L.new(s.outputs[1],b.inputs['Roughness']);L.new(s.outputs[2],b.inputs['Metallic'])
        g=N.new('ShaderNodeGroup');g.node_tree=occ_group();L.new(s.outputs[0],g.inputs[0])
    return m
SCANS=['mountainside','namaqualand_cliff_02','coastal_cliff_02','boulder_01','namaqualand_boulder_03','namaqualand_boulder_04','rock_moss_set_01','rock_moss_set_02','rock_face_01','rock_face_02','namaqualand_stones_01','namaqualand_rocks_01']
def load_lib(which=SCANS):
    """meshes by name, materials assigned, nothing linked"""
    R={}
    for a in which:
        with bpy.data.libraries.load(f'{W}/lib/{a}.blend') as (s,d): d.objects=list(s.objects)
        m=pbr('rock_'+a,f'{W}/tex/{a}_col.png',f'{W}/tex/{a}_nor.png',f'{W}/tex/{a}_orm.png')
        for o in d.objects:
            ix=np.zeros(len(o.data.polygons),np.int32);o.data.polygons.foreach_get('material_index',ix);o.data.materials.clear();o.data.materials.append(m)
            if ix.max()>0:o.data.materials.append(pbr('rock_rim',f'{W}/tex/tile_rock_col.png',f'{W}/tex/tile_rock_nor.png',f'{W}/tex/tile_rock_orm.png'));o.data.polygons.foreach_set('material_index',ix)
            o.data.name=o.name;R[o.name]=o.data
    return R
def coll(name,parent=None):
    c=bpy.data.collections.get(name)
    if not c:c=bpy.data.collections.new(name);(parent or bpy.context.scene.collection).children.link(c)
    return c
def put(mesh,name,pos,yaw=0,pitch=0,roll=0,s=1,c=None):
    """yaw about up (0 = scan faces the camera, +Z; positive turns it toward +X), pitch>0 leans its top back, roll in the picture plane"""
    o=bpy.data.objects.new(name,mesh);s=(s,s,s) if not hasattr(s,'__len__') else s
    M=Matrix.Rotation(math.radians(yaw),4,'Z')@Matrix.Rotation(math.radians(-pitch),4,'X')@Matrix.Rotation(math.radians(roll),4,'Y')
    o.matrix_world=Matrix.Translation(B(*pos))@M@Matrix.Diagonal((s[0],s[1],s[2],1));(c or bpy.context.scene.collection).objects.link(o);return o
def camera(pos,target=None,pitch=None,vfov=34,name='cam'):
    c=bpy.data.objects.get(name) or bpy.data.objects.new(name,bpy.data.cameras.new(name))
    if c.name not in bpy.context.scene.collection.objects:bpy.context.scene.collection.objects.link(c)
    c.location=B(*pos)
    if target:c.rotation_euler=(B(*target)-c.location).to_track_quat('-Z','Y').to_euler()
    else:c.rotation_euler=(math.radians(90-pitch),0,0)
    c.data.sensor_fit='VERTICAL';c.data.angle=math.radians(vfov);c.data.clip_end=600;c.data.clip_start=.05;bpy.context.scene.camera=c;return c
def bluehour(sky=.55,sun=.5,fire=None):
    S=bpy.context.scene;w=bpy.data.worlds.get('blue') or bpy.data.worlds.new('blue');S.world=w;w.use_nodes=True;t=w.node_tree
    if not t.nodes.get('grad'):
        bg=next(n for n in t.nodes if n.type=='BACKGROUND');tc=t.nodes.new('ShaderNodeTexCoord');sp=t.nodes.new('ShaderNodeSeparateXYZ');r=t.nodes.new('ShaderNodeValToRGB');r.name='grad'
        e=r.color_ramp.elements;e[0].position=.0;e[0].color=(.05,.07,.10,1);e[1].position=1;e[1].color=(.16,.27,.46,1);k=e.new(.5);k.color=(.30,.36,.45,1);k=e.new(.62);k.color=(.22,.33,.5,1)
        mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1
        t.links.new(tc.outputs['Generated'],sp.inputs[0]);t.links.new(sp.outputs[2],mr.inputs[0]);t.links.new(mr.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=sky
    if not bpy.data.objects.get('moon'):
        l=bpy.data.objects.new('moon',bpy.data.lights.new('moon','SUN'));l.data.energy=sun;l.data.angle=math.radians(12);l.data.color=(.72,.84,1);S.collection.objects.link(l)
        l.rotation_euler=(-B(-.55,.75,-.5)).to_track_quat('-Z','Y').to_euler()
    if fire and not bpy.data.objects.get('fire'):
        l=bpy.data.objects.new('fire',bpy.data.lights.new('fire','POINT'));l.data.energy=fire[1];l.data.color=(1,.42,.12);l.data.shadow_soft_size=.25;l.location=B(*fire[0]);S.collection.objects.link(l)
def shoot(f,w=1672,h=941,spp=48,exposure=1.6):
    S=bpy.context.scene;S.render.resolution_x=w;S.render.resolution_y=h;S.render.resolution_percentage=100;S.cycles.samples=spp;S.view_settings.view_transform='AgX';S.view_settings.exposure=exposure
    try:S.view_settings.look='AgX - Medium High Contrast'
    except Exception:pass
    j=f.lower().endswith('.jpg');S.render.image_settings.file_format='JPEG' if j else 'PNG';S.render.image_settings.quality=90;S.render.filepath=f;bpy.ops.render.render(write_still=True)
