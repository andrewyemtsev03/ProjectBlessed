# The wheel came from Tripo as a bare shape. This gives it its surface: the field's own timber and iron (CC0 scans, see CREDITS) laid along the grain of each part: round the felloes, out along the spokes, lengthwise on the hub.
#   python wheel.py shape.glb folder_with_timber_and_iron_png out.glb       -> thick, with pictures, for thin.mjs and bake.py. Axle along X, outer face +X, 1.46 m across
import bpy,sys,os,math
import numpy as np
f,tx,out=map(os.path.abspath,sys.argv[1:4]);D=1.46;bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);o=[o for o in bpy.data.objects if o.type=='MESH'][0];M=o.matrix_world.copy();o.parent=None;o.matrix_world=M;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.transform_apply();me=o.data
n=len(me.vertices);P=np.empty(n*3,'f4');me.vertices.foreach_get('co',P);P=P.reshape(-1,3);F=np.empty(len(me.loops),'i4');me.loops.foreach_get('vertex_index',F);F=F.reshape(-1,3)
C=P[F].mean(1);r=np.hypot(C[:,1],C[:,2])
# the back of the hub came out broken: the front one, mirrored, takes its place
bad=(C[:,0]<-.052)&(r<.17);good=(C[:,0]>.038)&(r<.17);S=P*[-1,1,1]-[.014,0,0];P=np.concatenate([P,S]);F=np.concatenate([F[~bad],F[good][:,::-1]+n])
u,ix=np.unique(np.round(P*2e5).astype('i8'),axis=0,return_inverse=True);P=u/2e5;F=ix.ravel()[F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
P=P+[.007,0,0];C=P[F].mean(1);N=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);N/=np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None];r=np.hypot(C[:,1],C[:,2]);th=np.arctan2(C[:,2],C[:,1]);ax=abs(N[:,0]);x=abs(C[:,0])
rim=r>.408;tyre=(r>.484);hub=(r<.165)&((x>.046)|(r<.135));band=hub&(ax<.75)&(((x>.128)&(x<.162)&(r>.095))|((x>.052)&(x<.078)&(r>.118)));iron=tyre|band
uv=np.zeros((len(F),3,2));Q=P[F]*D;rr=np.hypot(Q[:,:,1],Q[:,:,2]);# angle of each corner, near the angle of its face
a=np.arctan2(Q[:,:,2],Q[:,:,1]);a=th[:,None]+(a-th[:,None]+math.pi)%(2*math.pi)-math.pi;K=1.25
sp=2*math.pi/12;s0=float(os.environ.get('SPOKE','0'));
seg=np.floor((th+math.pi)/(math.pi/3)+.5)          # six felloes, each from another place of the board
face=ax>.6
w=rim&~tyre;side=np.where(face[:,None],rr,Q[:,:,0]+.3);uv[w,:,0]=(side*K+(seg*.37)[:,None])[w];uv[w,:,1]=(a*.45*D*K+(seg*.21)[:,None])[w]
w=~rim&~hub;H=np.histogram(th[w&(r>.25)&(r<.33)],bins=720,range=(-math.pi,math.pi))[0];best=max(range(60),key=lambda k:sum(H[(k+60*j+d)%720] for j in range(12) for d in range(-7,8)));s0=-math.pi+(best+.5)/720*2*math.pi;kn=np.round((th-s0)/sp);ca=kn*sp+s0
al=Q[:,:,1]*np.cos(ca)[:,None]+Q[:,:,2]*np.sin(ca)[:,None];ac=-Q[:,:,1]*np.sin(ca)[:,None]+Q[:,:,2]*np.cos(ca)[:,None];uv[w,:,0]=(np.where(face[:,None],ac,Q[:,:,0]+.11)*K+(kn*.173)[:,None])[w];uv[w,:,1]=(al*K+(kn*.41)[:,None])[w]
w=hub&~face;uv[w,:,0]=(a*.12*D*K*1.0)[w];uv[w,:,1]=(Q[:,:,0]*K+.6)[w];w=hub&face;uv[w,:,0]=(Q[:,:,1]*K*1.0+.55)[w];uv[w,:,1]=(Q[:,:,2]*K*.35+.8)[w]
w=iron;uv[w,:,0]=(a*np.where(tyre,.5,.11)[:,None]*D*1.6)[w];uv[w,:,1]=(np.where(face[:,None],rr,Q[:,:,0])*1.6)[w]
P=P*[D*.86,D,D];m=bpy.data.meshes.new('wheel');m.from_pydata(P.tolist(),[],F.tolist());m.polygons.foreach_set('use_smooth',[True]*len(F));l=m.uv_layers.new(name='UVMap');l.data.foreach_set('uv',uv.astype('f4').ravel())
def mat(k,deep,ns):
 q=bpy.data.materials.new(k);q.use_nodes=True;t=q.node_tree;b=t.nodes['Principled BSDF']
 def im(w,c):
  i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(f'{tx}/{k}_{w}.png');i.image.colorspace_settings.name='sRGB' if c else 'Non-Color';return i
 B=im('base',1);O=im('orm',0);X=im('normal',0);mm=t.nodes.new('ShaderNodeNormalMap');mm.inputs['Strength'].default_value=ns;t.links.new(X.outputs[0],mm.inputs['Color']);t.links.new(mm.outputs[0],b.inputs['Normal']);t.links.new(B.outputs[0],b.inputs['Base Color']);sx=t.nodes.new('ShaderNodeSeparateColor');t.links.new(O.outputs[0],sx.inputs[0]);t.links.new(sx.outputs[1],b.inputs['Roughness']);t.links.new(sx.outputs[2],b.inputs['Metallic']);m.materials.append(q)
mat('timber',1,1.3);mat('iron',1,1);m.polygons.foreach_set('material_index',iron.astype('i4'));m.update();bpy.data.objects.remove(o);o=bpy.data.objects.new('wheel',m);bpy.context.scene.collection.objects.link(o)
bpy.ops.wm.save_as_mainfile(filepath=out.replace('.glb','.blend'));bpy.ops.export_scene.gltf(filepath=out,export_tangents=False);print('spokes from',round(math.degrees(s0),1),'triangles',len(F),'iron',round(float(iron.mean()),3))
