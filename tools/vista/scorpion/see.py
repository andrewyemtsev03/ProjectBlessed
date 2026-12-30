# Pictures of a mesh out of the work folder (plain files), no window, on the processor.   python see.py W corners.bin triangles.bin out.jpg [--uv high_uv.bin --tex color.png] [--size WxH] [--grid 1] view ...
# A view: yaw,pitch,cx,cy,cz,width (yaw 0 looks at its nose, 90 at its left flank; glTF metres). Several are laid beside one another. --grid draws the metres on it, to read places off
import bpy,sys,os,math,numpy as np;from mathutils import Vector;from PIL import Image,ImageDraw
a=sys.argv[1:];W=a.pop(0)+'/';pf,tf,out=a.pop(0),a.pop(0),a.pop(0);O={'size':'900x700','spp':'10','cols':'3'};V=[]
while a:
 q=a.pop(0)
 if q.startswith('--'):O[q[2:]]=a.pop(0)
 else:V.append(tuple(map(float,q.split(','))))
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;p=np.fromfile(W+pf,'f4').reshape(-1,3);i=np.fromfile(W+tf,'u4').reshape(-1,3)
m=bpy.data.meshes.new('m');m.vertices.add(len(p));m.vertices.foreach_set('co',np.stack([p[:,0],-p[:,2],p[:,1]],1).astype('f4').ravel());m.loops.add(i.size);m.loops.foreach_set('vertex_index',i.astype('i4').ravel());m.polygons.add(len(i));m.polygons.foreach_set('loop_start',np.arange(0,i.size,3,dtype='i4'));m.polygons.foreach_set('use_smooth',np.ones(len(i),bool))
M=bpy.data.materials.new('m');M.use_nodes=True;N=M.node_tree;b=next(n for n in N.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=.85;b.inputs['Base Color'].default_value=(.42,.40,.37,1)
if 'uv' in O:u=np.fromfile(W+O['uv'],'f4').reshape(-1,2)[i.ravel()].copy();u[:,1]=1-u[:,1];m.uv_layers.new(name='u').data.foreach_set('uv',u.astype('f4').ravel());t=N.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath(W+O['tex']));N.links.new(t.outputs[0],b.inputs['Base Color'])
m.update(calc_edges=True);m.materials.append(M);S.collection.objects.link(bpy.data.objects.new('m',m))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.42,.43,1);w.node_tree.nodes['Background'].inputs[1].default_value=.7
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);S.camera=cam;cam.data.type='ORTHO';cam.data.clip_end=500;L=[]
for e,az,el,s in((2.6,-40,50,.12),(.8,120,25,.4)):l=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));l.data.energy=e;l.data.angle=s;S.collection.objects.link(l);L.append((l,az,el))
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=int(O['spp']);S.cycles.use_denoising=True;S.view_settings.view_transform='Standard';X,Y=map(int,O['size'].split('x'));S.render.resolution_x,S.render.resolution_y=X,Y;S.render.use_persistent_data=True;S.render.threads_mode='FIXED';S.render.threads=16;I=[]
for k,(yaw,pit,cx,cy,cz,wd) in enumerate(V):
 y,q=math.radians(yaw),math.radians(pit);D=Vector((math.sin(y)*math.cos(q),-math.cos(y)*math.cos(q),math.sin(q)));at=Vector((cx,-cz,cy));cam.data.ortho_scale=wd*max(1,Y/X);cam.location=at+D*60;R=(-D).to_track_quat('-Z','Y');cam.rotation_euler=R.to_euler()
 for l,az,el in L:A,E=y+math.radians(az),math.radians(el);l.rotation_euler=(-Vector((math.sin(A)*math.cos(E),-math.cos(A)*math.cos(E),math.sin(E)))).to_track_quat('-Z','Y').to_euler()
 f=os.path.abspath(out)+f'.{k}.png';S.render.filepath=f;bpy.ops.render.render(write_still=True);im=Image.open(f).convert('RGB');os.remove(f)
 if 'grid' in O:
  g=float(O['grid']);d=ImageDraw.Draw(im);s=X/wd;r=R@Vector((1,0,0));n0=2 if abs(r.y)>.5 else 0;c0=cz if n0 else cx;sg=(-r.y if n0 else r.x);t=math.ceil((min(c0-wd/2,c0+wd/2))/g)*g
  while t<c0+wd/2:x=X/2+(t-c0)*sg*s;d.line((x,0,x,Y),fill=(255,60,60) if abs(t-round(t))<1e-6 else (150,70,70));d.text((x+2,2),f'{t:.2f}',fill=(255,255,0));t+=g
  t=math.ceil((cy-wd*Y/X/2)/g)*g
  while t<cy+wd*Y/X/2 and pit==0:q_=Y/2-(t-cy)*s;d.line((0,q_,X,q_),fill=(60,60,255) if abs(t-round(t))<1e-6 else (70,70,150));d.text((2,q_+1),f'{t:.2f}',fill=(0,255,255));t+=g
 I.append(im)
c=min(len(I),int(O['cols']));s=Image.new('RGB',(X*c,Y*(-(-len(I)//c))))
for k,im in enumerate(I):s.paste(im,(k%c*X,k//c*Y))
s.save(out,quality=88)
