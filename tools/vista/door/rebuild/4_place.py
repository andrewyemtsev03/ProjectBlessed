# Where in space every point of a picture lies: blender -b --factory-startup -P 4_place.py -- W part size [part2 ..]   -> W/m/<part>.pos.npy (size x size x 4, a = 1 where something is), rows from the top. Parts joined by + share one picture
import bpy,sys,numpy as np
W,part,size=sys.argv[sys.argv.index('--')+1:][:3];size=int(size);bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=1;s.render.threads_mode='FIXED';s.render.threads=6
im=bpy.data.images.new('p',size,size,alpha=True,float_buffer=True);im.generated_color=(0,0,0,0);mt=bpy.data.materials.new('m');mt.use_nodes=True;N=mt.node_tree.nodes;N.clear();g=N.new('ShaderNodeNewGeometry');e=N.new('ShaderNodeEmission');o=N.new('ShaderNodeOutputMaterial');t=N.new('ShaderNodeTexImage');t.image=im;mt.node_tree.links.new(g.outputs['Position'],e.inputs[0]);mt.node_tree.links.new(e.outputs[0],o.inputs[0]);N.active=t
s.view_settings.view_transform='Raw' if 'Raw' in [i.identifier for i in type(s.view_settings).bl_rna.properties['view_transform'].enum_items] else s.view_settings.view_transform
bpy.ops.object.select_all(action='DESELECT')
for n in part.split('+'):
  P=np.fromfile(f'{W}/m/{n}.P',np.float32).reshape(-1,3);I=np.fromfile(f'{W}/m/{n}.I',np.uint32).reshape(-1,3);U=np.fromfile(f'{W}/m/{n}.U',np.float32).reshape(-1,2)
  me=bpy.data.meshes.new(n);me.from_pydata((P+10).tolist(),[],I.tolist());uv=me.uv_layers.new();L=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',L);q=U[L].copy();q[:,1]=1-q[:,1];uv.data.foreach_set('uv',q.ravel().astype(np.float32));me.materials.append(mt);ob=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(ob);ob.select_set(True);bpy.context.view_layer.objects.active=ob
s.render.bake.margin=6;s.render.bake.use_clear=True;im.colorspace_settings.name='Non-Color' if 'Non-Color' in im.colorspace_settings.bl_rna.properties['name'].enum_items else im.colorspace_settings.name
bpy.ops.object.bake(type='EMIT')
a=np.empty(size*size*4,np.float32);im.pixels.foreach_get(a);a=a.reshape(size,size,4)[::-1].copy();on=a[...,0]>1;a[...,3]=on;a[...,:3]-=10;np.save(f'{W}/m/{part.split("+")[0]}.pos.npy',a);print('POS',part,on.mean().round(3),a[on][:,:3].min(0).round(2),a[on][:,:3].max(0).round(2))
