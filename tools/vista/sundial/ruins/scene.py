# Hidden still of all ruins as the game gets them (packed shapes of $W/low, places from check.mjs, a sea of sand from the arena's own heights), on the processor: scene.py out.jpg w h cam target fov
import bpy,sys,os,math,json,numpy as np
from mathutils import Matrix,Vector
W=os.environ['W'];out,w,h,c,t,fov=sys.argv[1:7];c=[*map(float,c.split(','))];t=[*map(float,t.split(','))];J=json.load(open(W+'/layout.json'))
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=int(os.environ.get('SPP',14));S.cycles.use_denoising=True;S.render.threads_mode='FIXED';S.render.threads=int(os.environ.get('THR',8));S.render.resolution_x=int(w);S.render.resolution_y=int(h);S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
Z=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)));bl=lambda p:Vector((p[0],-p[2],p[1]));src={}
for n,e in J['pieces']:
    if n not in src:
        bpy.ops.import_scene.gltf(filepath=f'{W}/low/{n}.glb');o=[q for q in bpy.context.selected_objects if q.type=='MESH'][0];src[n]=(o.data,o.matrix_world.copy());bpy.data.objects.remove(o)
    d,own=src[n];o=bpy.data.objects.new(n,d);S.collection.objects.link(o);M=Matrix([[e[r+4*k] for k in range(4)] for r in range(4)]);o.matrix_world=Z@M@Z.inverted()@own
N=161;H=np.array(J['net']).reshape(N,N);x=np.linspace(-60,60,N);X,Y=np.meshgrid(x,x);P=np.c_[X.ravel(),-Y.ravel(),H.ravel()-.01];I=np.arange(N*N).reshape(N,N);F=np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()]
def mat(n,c):m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=1;return m
g=bpy.data.meshes.new('g');g.from_pydata(P.tolist(),[],F.tolist());g.polygons.foreach_set('use_smooth',np.ones(len(F),bool));o=bpy.data.objects.new('g',g);S.collection.objects.link(o);g.materials.append(mat('sand',(.56,.33,.15)))
bpy.ops.mesh.primitive_circle_add(vertices=96,radius=13.2,fill_type='NGON',location=(0,0,.012));bpy.context.object.data.materials.append(mat('pave',(.13,.095,.065)))
bpy.ops.mesh.primitive_cylinder_add(radius=.25,depth=1.95,location=bl((*[float(v) for v in os.environ.get('HERO','0,10').split(',')][:1],.97,float(os.environ.get('HERO','0,10').split(',')[1]))));bpy.context.object.data.materials.append(mat('hero',(.25,.02,.02)))
l=bpy.data.lights.new('sun','SUN');l.energy=9;l.color=(1,.74,.46);l.angle=.012;lo=bpy.data.objects.new('sun',l);S.collection.objects.link(lo);a=math.radians(26);lo.rotation_euler=bl((.53*math.cos(a),-math.sin(a),.85*math.cos(a))).to_track_quat('-Z','Y').to_euler()
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.75,.52,.32,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.6
cd=bpy.data.cameras.new('c');cd.sensor_fit='VERTICAL';cd.angle=math.radians(float(fov));co=bpy.data.objects.new('c',cd);S.collection.objects.link(co);co.location=bl(c);co.rotation_euler=(bl(t)-bl(c)).to_track_quat('-Z','Y').to_euler();S.camera=co;S.render.filepath=os.path.abspath(out);S.render.image_settings.file_format='JPEG';bpy.ops.render.render(write_still=True)
