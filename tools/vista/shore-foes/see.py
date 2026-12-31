# Pictures of a mesh in a work folder, no window, on the processor (glTF space: Y up, nose +Z).   python see.py W out.png WxH spp mesh[:clay] view ...
#   mesh: high (the sculpt with its own colour), mid, or game (low.npz with the baked colour).   view: name=yaw,pitch,cx,cy,cz,width   yaw 90 looks at its left flank, 0 at its nose. All views go into one sheet, two in a row
#   --pose file.npy   other places for the corners (from pose.py)
import bpy,sys,os,math,numpy as np;from mathutils import Vector;from PIL import Image
a=sys.argv[1:];pose=None
if '--pose' in a:i=a.index('--pose');pose=np.load(a[i+1]);del a[i:i+2]
W=a[0]+'/';out,size,spp,what=a[1:5];views=a[5:];clay=what.endswith(':clay');what=what.split(':')[0];w,h=map(int,size.split('x'))
rd=lambda n,t,c:np.fromfile(W+n+'.bin',t).reshape(-1,c)
nor=None
if what=='game':L=np.load(W+'low.npz');P,I,U,nor=L['p'],L['i'],L['uv'],L['n'];tex=W+('bake_color2.png' if os.path.exists(W+'bake_color2.png') else 'bake_color.png')
elif what=='mid':P,I=rd('mid_p','f4',3),rd('mid_i','u4',3);U=rd('high_uv','f4',2)[np.fromfile(W+'mid_from.bin','u4')];tex=W+'color.png'
else:P,I,U=rd('high_p','f4',3),rd('high_i','u4',3),rd('high_uv','f4',2);tex=W+'color.png'
if pose is not None:P=pose;nor=None
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;z=lambda a:np.stack([a[:,0],-a[:,2],a[:,1]],1)
m=bpy.data.meshes.new('m');m.vertices.add(len(P));m.vertices.foreach_set('co',z(P).astype('f4').ravel());m.loops.add(I.size);m.loops.foreach_set('vertex_index',I.astype('i4').ravel());m.polygons.add(len(I));m.polygons.foreach_set('loop_start',np.arange(0,I.size,3,dtype='i4'));m.polygons.foreach_set('use_smooth',np.ones(len(I),bool));m.uv_layers.new(name='UVMap').data.foreach_set('uv',np.c_[U[:,0],1-U[:,1]][I.ravel()].astype('f4').ravel());m.update(calc_edges=True)
# seams of the pictures are no edges
k,inv=np.unique(np.round(P*2e4).astype('i8'),axis=0,return_inverse=True);inv=inv.ravel();t=inv[I];c=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]).astype('f8');n=np.zeros((len(k),3));[np.add.at(n,t[:,j],c) for j in range(3)];n/=np.maximum(np.linalg.norm(n,axis=1),1e-20)[:,None];m.normals_split_custom_set_from_vertices(z(n[inv]))
o=bpy.data.objects.new('o',m);S.collection.objects.link(o);q=bpy.data.materials.new('q');q.use_nodes=True;N=q.node_tree;b=next(x for x in N.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=.75
if clay:b.inputs['Base Color'].default_value=(.42,.40,.38,1)
else:
 i=N.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.abspath(tex));N.links.new(i.outputs[0],b.inputs['Base Color'])
m.materials.append(q);wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.42,.45,.5,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.8
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);S.camera=cam;cam.data.type='ORTHO';sun=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));sun.data.energy=3;sun.data.angle=.08;S.collection.objects.link(sun)
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=int(spp);S.cycles.use_denoising=True;S.cycles.max_bounces=2;S.view_settings.view_transform='Standard';S.render.resolution_x,S.render.resolution_y=w,h;S.render.threads_mode='FIXED';S.render.threads=14;S.render.use_persistent_data=True
R=[]
for v in views:
 name,q=v.split('=');yaw,pit,cx,cy,cz,wid=map(float,q.split(','));y,p=math.radians(yaw),math.radians(pit);D=Vector((math.sin(y)*math.cos(p),-math.cos(y)*math.cos(p),math.sin(p)));cam.data.ortho_scale=wid;cam.location=Vector((cx,-cz,cy))+D*20;cam.rotation_euler=(-D).to_track_quat('-Z','Y').to_euler()
 az,el=y-.7,.9;L=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)));sun.rotation_euler=(-L).to_track_quat('-Z','Y').to_euler();S.render.filepath=os.path.abspath(out)+'.t.png';bpy.ops.render.render(write_still=True);R.append(Image.open(S.render.filepath).convert('RGB').copy())
c=min(2,len(R));s=Image.new('RGB',(c*w,-(-len(R)//c)*h))
for i,r in enumerate(R):s.paste(r,(i%c*w,i//c*h))
s.save(out);os.remove(os.path.abspath(out)+'.t.png')
