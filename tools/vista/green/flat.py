# A carved panel seen square from its front, as pictures: colour, height (how far each point stands out, metres of the sculpt) and the direction of its face, all with the sculpt's own fine relief. Blender, no window.
#   python flat.py <raw folder of the sculpt (raw.mjs)> <out.npz> [pixels across]      c (h,w,3, as in the picture) d (h,w; nan = a hole) n (h,w,3: right, up, out)
import bpy,sys,os,math,numpy as np
from mathutils import Vector
d,out=sys.argv[1:3];W=int(sys.argv[3]) if len(sys.argv)>3 else 4096;S=bpy.context.scene
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=d+'/shape.glb');o=next(o for o in bpy.context.selected_objects if o.type=='MESH');P=[o.matrix_world@Vector(k) for k in o.bound_box];lo=[min(p[i] for p in P) for i in range(3)];hi=[max(p[i] for p in P) for i in range(3)]
# the sculpt's front looks along gltf +x = blender +x; to the right of whoever looks at it lies gltf -z = blender +y
w,h=hi[1]-lo[1],hi[2]-lo[2];c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(c);S.camera=c;c.data.type='ORTHO';c.data.ortho_scale=max(w,h);c.location=(5,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2);c.rotation_euler=(math.pi/2,0,math.pi/2)
S.render.resolution_x=W;S.render.resolution_y=round(W*h/w);S.render.engine='CYCLES';S.cycles.samples=1;S.cycles.use_denoising=False;S.cycles.pixel_filter_type='BOX';S.cycles.filter_width=.01;S.render.film_transparent=True;S.view_settings.view_transform='Raw';p=bpy.context.preferences.addons['cycles'].preferences
for k in('OPTIX','CUDA'):
    try:p.compute_device_type=k;p.get_devices();break
    except TypeError:pass
for q in p.devices:q.use=q.type!='CPU'
S.cycles.device='GPU';S.render.image_settings.file_format='OPEN_EXR';S.render.image_settings.color_depth='32'
m=bpy.data.materials.new('m');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();em=nt.nodes.new('ShaderNodeEmission');mo=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(em.outputs[0],mo.inputs[0]);o.data.materials.clear();o.data.materials.append(m)
def tex(f):t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(d+'/'+f);t.image.colorspace_settings.name='Non-Color';return t
g=nt.nodes.new('ShaderNodeNewGeometry');nm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tex('normal.png').outputs[0],nm.inputs['Color']);R={}
for k,s in(('c',tex('base.jpeg').outputs[0]),('p',g.outputs['Position']),('n',nm.outputs[0])):
    nt.links.new(s,em.inputs[0]);S.render.filepath=out+'_'+k+'.exr';bpy.ops.render.render(write_still=True);i=bpy.data.images.load(S.render.filepath);i.colorspace_settings.name='Non-Color';a=np.empty(i.size[0]*i.size[1]*4,np.float32);i.pixels.foreach_get(a);R[k]=a.reshape(i.size[1],i.size[0],4)[::-1];os.remove(S.render.filepath)
a=R['p'][...,3];dd=np.where(a>.5,R['p'][...,0],np.nan);np.savez(out,c=(np.clip(R['c'][...,:3],0,1)*255+.5).astype(np.uint8),d=dd.astype(np.float32),n=np.stack([R['n'][...,1],R['n'][...,2],R['n'][...,0]],-1).astype(np.float16),box=np.array([w,h]));print(dd.shape,np.nanmin(dd),np.nanmax(dd),'holes',np.isnan(dd).mean())
