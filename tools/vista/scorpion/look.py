# Pictures of any glb of the beast, no window, on the processor.   python look.py in.glb outfolder [--yaw deg] [--clay] [--wire] [--size WxH] view ...
# A view: side front back top, sheetfront sheetback (the three-quarter angles of the approved sheet), or name=yaw,pitch,cx,cy,cz,width   (yaw 0 looks at its nose, 90 at its left flank; in glTF metres; width of the picture there)
import bpy,sys,os,math
import numpy as np
from mathutils import Vector,Matrix
a=sys.argv[1:];src,out=map(os.path.abspath,a[:2]);a=a[2:];O={'yaw':'0','size':'1400x790'};F=set();V=[]
while a:
 q=a.pop(0)
 if q in('--clay','--wire','--cut','--paint'):F.add(q[2:])
 elif q.startswith('--'):O[q[2:]]=a.pop(0)
 else:V.append(q)
os.makedirs(out,exist_ok=True);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=src)
Ms=[o for o in S.objects if o.type=='MESH' and not o.name.startswith('Icosphere')];keep=O.get('mesh')
for o in list(Ms):
 if keep and o.name!=keep:o.hide_render=True;Ms.remove(o)
Z=Matrix.Rotation(math.radians(float(O['yaw'])),4,'Z')
for o in S.objects:
 if o.parent is None:o.matrix_world=Z@o.matrix_world
bpy.context.view_layer.update();C=np.concatenate([np.array([o.matrix_world@Vector(c) for c in o.bound_box]) for o in Ms]);lo,hi=C.min(0),C.max(0);mid=(lo+hi)/2;print('box (x right, z up, -y front)',lo.round(3),hi.round(3),'faces',[(o.name,len(o.data.polygons)) for o in Ms],flush=True)
if F&{'clay','wire','paint'}:
 m=bpy.data.materials.new('clay');m.use_nodes=True;n=m.node_tree;b=next(q for q in n.nodes if q.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=.8;b.inputs['Base Color'].default_value=(.45,.43,.4,1)
 if 'wire' in F:
  w=n.nodes.new('ShaderNodeWireframe');w.use_pixel_size=True;w.inputs[0].default_value=.8;x=n.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=(.5,.48,.45,1);x.inputs[7].default_value=(.02,.03,.05,1);n.links.new(w.outputs[0],x.inputs[0]);n.links.new(x.outputs[2],b.inputs['Base Color'])
 if 'paint' in F:v=n.nodes.new('ShaderNodeVertexColor');n.links.new(v.outputs[0],b.inputs['Base Color'])
 for o in Ms:o.data.materials.clear();o.data.materials.append(m)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.42,.43,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);S.camera=cam;cam.data.clip_end=500
for e,az,el,s in((2.6,-40,50,.12),(.8,120,25,.4)):
 l=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));l.data.energy=e;l.data.angle=s;S.collection.objects.link(l);l['az']=az;l['el']=el
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=int(O.get('spp','20'));S.cycles.use_denoising=True;S.view_settings.view_transform='Standard';W,H=map(int,O['size'].split('x'));S.render.resolution_x,S.render.resolution_y=W,H;S.render.threads_mode='FIXED';S.render.threads=4 if os.path.exists('A:/ProjectBlessed/tmp/bastian/BENCH') else int(O.get('threads','16'))
P={'side':(90,0),'front':(0,0),'back':(180,0),'right':(-90,0),'top':(90,89.9),'sheetfront':(62,8),'sheetback':(118,8)}
for v in V:
 n,_,q=v.partition('=')
 if q:yaw,pit,cx,cy,cz,wd=map(float,q.split(','));at=Vector((cx,-cz,cy))
 else:yaw,pit=P[n];at=Vector(mid);d=max(hi-lo);wd=d*(1.12 if n!='front' and n!='back' else 1.9)
 y,p=math.radians(yaw),math.radians(pit);D=Vector((math.sin(y)*math.cos(p),-math.cos(y)*math.cos(p),math.sin(p)));cam.data.type='ORTHO';cam.data.ortho_scale=wd;cam.location=at+D*60;cam.data.clip_start=60 if 'cut' in F else .1;cam.rotation_euler=(-D).to_track_quat('-Z','Y').to_euler()
 for l in S.objects:
  if l.type=='LIGHT':az,el=y+math.radians(l['az']),math.radians(l['el']);L=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)));l.rotation_euler=(-L).to_track_quat('-Z','Y').to_euler()
 S.render.filepath=os.path.join(out,n+'.png');bpy.ops.render.render(write_still=True);print(n,flush=True)
