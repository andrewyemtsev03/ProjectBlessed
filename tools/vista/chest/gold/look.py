# Pictures of any model from any side, clay or its own surfaces, on the processor, no window.
#   python look.py model.glb|angel out.png [clay] yaw,pitch[,zoom,focus] ..      yaw 0 = the front, 90 = its right side as one looks at it. Env: OPEN=degrees (lid), RES, HIDE=names
import bpy,sys,os,math,mathutils
import numpy as np
f,out,*V=sys.argv[1:];clay='clay' in V;V=[v for v in V if v!='clay'];E=os.environ;R=int(E.get('RES','700'))
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
if f.endswith('.glb'):
 bpy.ops.import_scene.gltf(filepath=os.path.abspath(f))
else:
 P=np.fromfile(f+'_p.bin','f4').reshape(-1,3);I=np.fromfile(f+'_i.bin','u4').reshape(-1,3);m=bpy.data.meshes.new('a');m.from_pydata(np.stack([P[:,0],-P[:,2],P[:,1]],1).tolist(),[],I.tolist());o=bpy.data.objects.new('a',m);S.collection.objects.link(o);m.shade_smooth()
for o in S.objects:
 if any(o.name.startswith(h) for h in E.get('HIDE','far_').split(',') if h):o.hide_render=True
L=S.objects.get('lid')
if L and E.get('OPEN'):
 L.rotation_mode='XYZ';L.rotation_euler=(-math.radians(float(E['OPEN'])),0,0)
bpy.context.view_layer.update()
pts=[o.matrix_world@mathutils.Vector(c) for o in S.objects if o.type=='MESH' and not o.hide_render for c in o.bound_box];lo=np.min(pts,0);hi=np.max(pts,0);mid=(lo+hi)/2;size=np.linalg.norm(hi-lo)
if clay:
 M=bpy.data.materials.new('clay');M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.45,.42,.38,1);b.inputs['Roughness'].default_value=.55
 for o in S.objects:
  if o.type=='MESH':o.data.materials.clear();o.data.materials.append(M)
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=int(E.get('SPP','24'));S.cycles.use_denoising=True;S.cycles.max_bounces=4;S.render.threads_mode='FIXED';S.render.threads=max(4,os.cpu_count()//2)
S.view_settings.view_transform='AgX' if E.get('AGX') else 'Standard'
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;N=W.node_tree;bg=N.nodes['Background']
hdr=E.get('HDR')
if hdr:
 t=N.nodes.new('ShaderNodeTexEnvironment');t.image=bpy.data.images.load(os.path.abspath(hdr));N.links.new(t.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=float(E.get('SKY','1'));S.render.film_transparent=False
else:bg.inputs[0].default_value=(.5,.5,.52,1);bg.inputs[1].default_value=.45
def area(at,power,sz):
 l=bpy.data.lights.new('l','AREA');l.energy=power*float(E.get('LIGHT','1'));l.size=sz;o=bpy.data.objects.new('l',l);o.location=at;o.rotation_euler=(mathutils.Vector(mid)-o.location).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
k=size
area(mathutils.Vector(mid)+mathutils.Vector((-1.2*k,-1.3*k,1.6*k)),62*k*k,1.0*k);area(mathutils.Vector(mid)+mathutils.Vector((1.6*k,-.8*k,.8*k)),20*k*k,1.2*k);area(mathutils.Vector(mid)+mathutils.Vector((.4*k,1.8*k,1.4*k)),26*k*k,1.2*k)
c=bpy.data.cameras.new('c');c.lens=70;co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co;c.clip_start=.01
shots=[]
W_,H_=[int(q) for q in E.get('SHAPE','1,1').split(',')]
for j,v in enumerate(V):
 q=[float(x) for x in v.split(',')];y,p=math.radians(q[0]),math.radians(q[1]);z=q[2] if len(q)>2 else 1;at=mathutils.Vector((q[3],-q[5],q[4]) if len(q)>5 else mid);d=size*1.75/z
 co.location=at+mathutils.Vector((math.sin(y)*math.cos(p),-math.cos(y)*math.cos(p),math.sin(p)))*d;co.rotation_euler=(at-co.location).to_track_quat('-Z','Y').to_euler();S.render.resolution_x=R;S.render.resolution_y=R*H_//W_;S.render.filepath=os.path.abspath(f'{out}.{j}.png');bpy.ops.render.render(write_still=True);shots.append(S.render.filepath)
from PIL import Image
im=[Image.open(s).convert('RGB') for s in shots];cols=min(len(im),int(E.get('COLS','3')));w,h=im[0].size;sh=Image.new('RGB',(w*cols,h*((len(im)+cols-1)//cols)))
for i,x in enumerate(im):sh.paste(x,(i%cols*w,i//cols*h))
sh.save(out)
for s in shots:os.remove(s)
