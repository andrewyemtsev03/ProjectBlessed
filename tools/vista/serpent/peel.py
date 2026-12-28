# A straight piece of her, peeled off like bark: one flat sheet of the whole hide, round her across (0 on her back, over her right side), along her down. Used by unroll.py (Tripo's straight pieces) and head.py (the neck behind the skull). Blender coordinates inside: glTF (x, y, z) is (x, -z, y) here.
import bpy,os,math
import numpy as np
def cycles():
 S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.use_denoising=False;S.render.use_persistent_data=True;q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices();[setattr(d,'use',True) for d in q.devices];S.cycles.device='GPU';return S
# what Tripo's surface is made of, and a lamp node any of it can be sent through to be baked
def parts(H):
 hn=H.data.materials[0].node_tree;bs=next(n for n in hn.nodes if n.type=='BSDF_PRINCIPLED');om=next(n for n in hn.nodes if n.type=='OUTPUT_MATERIAL');em=hn.nodes.new('ShaderNodeEmission');geo=hn.nodes.new('ShaderNodeNewGeometry');tex=lambda w:next(n for n in hn.nodes if n.type=='TEX_IMAGE' and w in n.image.name);return hn,bs,om,em,geo,tex
# bakes the thick one onto L. size: (across, down)
def baker(H,L,size,out,extrude,far,margin=0):
 S=cycles();hn,bs,om,em,geo,tex=parts(H);mt=bpy.data.materials.new('onto');mt.use_nodes=True;L.data.materials.clear();L.data.materials.append(mt);nt=mt.node_tree;tn=nt.nodes.new('ShaderNodeTexImage');nt.nodes.active=tn;bpy.ops.object.select_all(action='DESELECT');H.select_set(True);L.select_set(True);bpy.context.view_layer.objects.active=L
 def bake(k,kind,src=None,spp=1,col=False,fl=False):
  i=bpy.data.images.new(k,*size,alpha=False,float_buffer=fl);i.colorspace_settings.name='sRGB' if col else 'Non-Color';tn.image=i;S.cycles.samples=spp;hn.links.new((em if src else bs).outputs[0],om.inputs['Surface'])
  if src:hn.links.new(src,em.inputs[0])
  bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=extrude,max_ray_distance=far,margin=margin,margin_type='EXTEND',normal_g='POS_Y')
  if fl:p=np.empty(size[0]*size[1]*4,'f4');i.pixels.foreach_get(p);return p.reshape(size[1],size[0],4)[::-1]
  i.filepath_raw=os.path.join(out,k+'.png');i.file_format='PNG';i.save();print('baked',k,flush=True)
 return bake,geo,tex
# mid(z): the middle line (x, y). rm: how thick the peel is, k: metres to one of the model's
def peel(H,mid,z0,z1,rm,k,out,size,ao=.35):
 A,B=256,256;v=[];uv=[];F=[]
 for j in range(B+1):
  z=z0+(z1-z0)*j/B;cx,cy=mid(z)
  for i in range(A+1):p=2*math.pi*i/A;v.append((cx+math.sin(p)*rm,-z,cy+math.cos(p)*rm));uv.append((i/A,1-j/B))
 for j in range(B):
  for i in range(A):q=j*(A+1)+i;F.append((q,q+A+1,q+A+2,q+1))
 S=bpy.context.scene;m=bpy.data.meshes.new('peel');m.from_pydata(v,[],F);m.update();L=bpy.data.objects.new('peel',m);S.collection.objects.link(L);u=m.uv_layers.new(name='UVMap');u.data.foreach_set('uv',np.array([uv[i] for q in F for i in q],'f4').ravel());m.polygons.foreach_set('use_smooth',[True]*len(F))
 c=m.polygons[A//4]
 if c.normal.dot(c.center)<0:m.flip_normals()
 bake,geo,tex=baker(H,L,size,out,rm*.35,rm*.75)
 p=bake('pos','EMIT',geo.outputs['Position'],fl=True);z=-p[:,:,1];cx,cy=mid(z);h=np.hypot(p[:,:,0]-cx,p[:,:,2]-cy)*k;np.save(os.path.join(out,'high.npy'),h.astype('f4'));print('stands',np.percentile(h,[0,1,50,99,100]).round(3),flush=True)
 bake('base','EMIT',tex('basecolor').outputs[0],spp=2,col=True);bake('rm','EMIT',tex('_rm').outputs[0]);bake('normal','NORMAL',spp=2);w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=ao/k;bake('ao','AO',spp=16);bpy.data.objects.remove(L)
