# A straight piece of her body as Tripo sculpted it, peeled off like bark: one flat sheet of her whole hide, round her across (0 on her back, over her right side), along her down. Colour, roughness, shade, the way the surface leans, and how far it stands off.
#   python unroll.py c.glb outfolder thickness(metres) [size=4096] [cut=.03]      (python with bpy, no window)
# Writes base normal rm ao .png, high.npy (metres from her middle), sheet.json {long, thick}. Tripo's z runs along her, scales point toward +z, y is up.
import bpy,sys,os,json,math
import numpy as np
f,out=map(os.path.abspath,sys.argv[1:3]);thick=float(sys.argv[3]);N=int(sys.argv[4]) if len(sys.argv)>4 else 4096;cut=float(sys.argv[5]) if len(sys.argv)>5 else .03;os.makedirs(out,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=f);H=[o for o in S.objects if o.type=='MESH'][0]
a=np.empty(len(H.data.vertices)*3,'f4');H.data.vertices.foreach_get('co',a);M=np.array(H.matrix_world);a=a.reshape(-1,3)@M[:3,:3].T+M[:3,3];P=np.stack([a[:,0],a[:,2],-a[:,1]],1)# glTF again: x right, y up, z along
z0,z1=P[:,2].min()+cut,P[:,2].max()-cut;n=64;zs=np.linspace(z0,z1,n);C=np.zeros((n,2));R=np.zeros(n)
for i,z in enumerate(zs):
 q=P[np.abs(P[:,2]-z)<.012][:,:2];lo,hi=np.percentile(q,1,0),np.percentile(q,99,0);C[i]=(lo+hi)/2;R[i]=np.median(np.linalg.norm(q-C[i],axis=1))
fit=[np.polyfit(zs,C[:,k],3) for k in(0,1)];rm=float(np.median(R));k=thick/2/rm;print('middle radius',round(rm,4),'scale',round(k,3),'long',round((z1-z0)*k,3),'m, wanders',C.std(0).round(4),'thick',(R*k).round(2)[::8],flush=True)
# the peel: a smooth tube along the middle line
A,B=256,256;v=[];uv=[];F=[]
for j in range(B+1):
 z=z0+(z1-z0)*j/B;cx,cy=np.polyval(fit[0],z),np.polyval(fit[1],z)
 for i in range(A+1):p=2*math.pi*i/A;x,y=cx+math.sin(p)*rm,cy+math.cos(p)*rm;v.append((x,-z,y));uv.append((i/A,1-j/B))
for j in range(B):
 for i in range(A):q=j*(A+1)+i;F.append((q,q+A+1,q+A+2,q+1))
m=bpy.data.meshes.new('peel');m.from_pydata(v,[],F);m.update();L=bpy.data.objects.new('peel',m);S.collection.objects.link(L);u=m.uv_layers.new(name='UVMap');u.data.foreach_set('uv',np.array([uv[i] for q in F for i in q],'f4').ravel());m.polygons.foreach_set('use_smooth',[True]*len(F))
c=m.polygons[A//4];print('looks outward',c.normal.dot(c.center)>0)
if c.normal.dot(c.center)<0:m.flip_normals()
mt=bpy.data.materials.new('peel');mt.use_nodes=True;m.materials.append(mt);nt=mt.node_tree;tn=nt.nodes.new('ShaderNodeTexImage');nt.nodes.active=tn
S.render.engine='CYCLES';S.cycles.use_denoising=False;S.render.use_persistent_data=True;q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices();[setattr(d,'use',True) for d in q.devices];S.cycles.device='GPU'
hn=H.data.materials[0].node_tree;bs=next(n for n in hn.nodes if n.type=='BSDF_PRINCIPLED');om=next(n for n in hn.nodes if n.type=='OUTPUT_MATERIAL');em=hn.nodes.new('ShaderNodeEmission');geo=hn.nodes.new('ShaderNodeNewGeometry');tex=lambda w:next(n for n in hn.nodes if n.type=='TEX_IMAGE' and w in n.image.name)
bpy.ops.object.select_all(action='DESELECT');H.select_set(True);L.select_set(True);bpy.context.view_layer.objects.active=L
def bake(k,kind,src=None,spp=1,col=False,fl=False):
 i=bpy.data.images.new(k,N,N,alpha=False,float_buffer=fl);i.colorspace_settings.name='sRGB' if col else 'Non-Color';tn.image=i;S.cycles.samples=spp;hn.links.new((em if src else bs).outputs[0],om.inputs['Surface'])
 if src:hn.links.new(src,em.inputs[0])
 bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=rm*.35,max_ray_distance=rm*.75,margin=0,normal_g='POS_Y')
 if fl:p=np.empty(N*N*4,'f4');i.pixels.foreach_get(p);return p.reshape(N,N,4)[::-1]
 i.filepath_raw=os.path.join(out,k+'.png');i.file_format='PNG';i.save();print('baked',k,flush=True)
p=bake('pos','EMIT',geo.outputs['Position'],fl=True);z=-p[:,:,1];h=np.hypot(p[:,:,0]-np.polyval(fit[0],z),p[:,:,2]-np.polyval(fit[1],z))*k;np.save(os.path.join(out,'high.npy'),h.astype('f4'));print('stands',np.percentile(h,[0,1,50,99,100]).round(3),flush=True)
bake('base','EMIT',tex('basecolor').outputs[0],spp=2,col=True);bake('rm','EMIT',tex('_rm').outputs[0]);bake('normal','NORMAL',spp=2);w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.35/k;bake('ao','AO',spp=16)
json.dump({'long':(z1-z0)*k,'thick':thick},open(os.path.join(out,'sheet.json'),'w'))
