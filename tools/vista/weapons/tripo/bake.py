# The generation stood in his hands' frame, thin mesh unwrapped, everything of the thick one baked onto it.
#   python bake.py thick.glb thin.glb outfolder [size]     (Blender as a Python module, no window)  ->  low.glb and base, normal, rm, ao, proud .png
# Blender here: Z along the blade, its front to -Y; in glTF that is +Y and +Z
import bpy,sys,os,math,mathutils
import numpy as np
f,t,out=map(os.path.abspath,sys.argv[1:4]);N=int(sys.argv[4]) if len(sys.argv)>4 else 2048;os.makedirs(out,exist_ok=True);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def load(p,n):
 bpy.ops.import_scene.gltf(filepath=p);o=[o for o in bpy.context.selected_objects if o.type=='MESH'][0];M=o.matrix_world.copy();o.parent=None;o.matrix_world=M;o.name=n;return o
H=load(f,'thick');L=load(t,'thin');bpy.context.view_layer.update()
def get(o):
 a=np.empty(len(o.data.vertices)*3,'f4');o.data.vertices.foreach_get('co',a);W=np.array(o.matrix_world);return a.reshape(-1,3).astype('f8')@W[:3,:3].T+W[:3,3]
P=get(H);c0=P.mean(0);lo,hi=P.min(0),P.max(0)
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
turn=lambda Q:np.stack([Q[:,1],-Q[:,0],Q[:,2]],1)   # front +X to -Y
LEN,POMMEL,WIDE=1.755,-.410,float(os.environ.get('WIDE','1.32'));k=LEN/(hi[2]-lo[2]);z0=lo[2]
# the hilt as generated is as thick as a post and longer than his: metres along it before -> after
WAS=[-.42,-.41,-.250,.128,1.345,1.36];NOW=[-.42,-.41,-.262,.100,1.345,1.36]
A=turn(P)*k;A[:,2]+=POMMEL-z0*k;ring=lambda z:A[abs(A[:,2]-z)<.012]
mids=np.linspace(-.21,.06,10);cen=np.array([(ring(z)[:,:2].min(0)+ring(z)[:,:2].max(0))/2 for z in mids]);rad=np.array([np.ptp(ring(z)[:,:2],0)/2 for z in mids]);print('hilt middle',cen.mean(0).round(4),'half as thick',rad.mean(0).round(4))
mid=cen.mean(0);slim=.0205/rad.mean(0)
# thicker branches, a thinner ember: every point goes out (or in) along the smooth normal of the thin mesh. Which is ember says the generation's own picture
from scipy.spatial import cKDTree
def nor(o):
 a=np.empty(len(o.data.vertices)*3,'f4');o.data.vertices.foreach_get('normal',a);W=np.array(o.matrix_world)[:3,:3];a=a.reshape(-1,3)@W.T;return a/np.maximum(np.linalg.norm(a,axis=1),1e-9)[:,None]
im=next(i for i in bpy.data.images if 'basecolor' in i.name);px=np.empty(im.size[0]*im.size[1]*4,'f4');im.pixels.foreach_get(px);px=px.reshape(im.size[1],im.size[0],4)
vi=np.empty(len(H.data.loops),'i4');H.data.loops.foreach_get('vertex_index',vi);uv=np.empty(len(vi)*2,'f4');H.data.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2);c=np.zeros((len(P),3),'f4');c[vi]=px[np.clip((uv[:,1]*im.size[1]).astype(int),0,im.size[1]-1),np.clip((uv[:,0]*im.size[0]).astype(int),0,im.size[0]-1),:3];del px,uv,vi
c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);ember=(((c[:,0]-c[:,1])/(c[:,0]+.03)>.35)&(c[:,2]>c[:,1])).astype('f4')
PL=get(L);NL=nor(L);tL=cKDTree(PL);nL=sum(NL[j] for j in tL.query(PL,5,workers=4)[1].T);nL/=np.linalg.norm(nL,axis=1)[:,None]
emL=ember[cKDTree(P[::3]).query(PL,12,workers=4)[1]*3].mean(1)   # the same measure for both, so that thin and thick stay on top of each other
j=tL.query(P,3,workers=4)[1];nH=nL[j].mean(1);nH/=np.maximum(np.linalg.norm(nH,axis=1),1e-9)[:,None];emH=emL[j].mean(1);print('ember',round(float(ember.mean()),3))
IRON,EMBER=float(os.environ.get('IRON','.0032')),float(os.environ.get('EMBER','-.0025'))
def fit(o):
 n,e=(nH,emH) if o is H else (nL,emL);N3=turn(n)
 Q=turn(get(o))*k;Q[:,2]+=POMMEL-z0*k;z=Q[:,2].copy();off=np.stack([np.interp(z,mids,cen[:,i]) for i in (0,1)],1);h=ss(-.275,-.235,z)*(1-ss(.105,.150,z));r=np.hypot(Q[:,0]-off[:,0],Q[:,1]-off[:,1]);h=h*(1-ss(.040,.060,r))
 for i in (0,1):Q[:,i]=(Q[:,i]-off[:,i])*(1+(slim[i]-1)*h)
 grow=(IRON+(EMBER-IRON)*np.clip(e*1.4-.2,0,1))*ss(.12,.20,z)*(1-.6*ss(1.15,1.34,z));Q+=N3*grow[:,None]
 # bolder than a sword should be: from the height the game is seen from, what is painted right reads as a stick. The blade is spread and its branches with it; the hooks of the guard only move out
 b=ss(.10,.24,z)*(WIDE-1)*(1-.45*ss(1.02,1.33,z));x=Q[:,0];a=np.minimum(abs(x),.15);Q[:,0]=x+np.sign(x)*a*b;Q[:,1]*=1+.10*ss(.10,.24,z)
 Q[:,2]=np.interp(z,WAS,NOW);o.matrix_world=mathutils.Matrix();o.data.vertices.foreach_set('co',Q.astype('f4').ravel());o.data.update();return Q
fit(H);Q=fit(L);print('size',np.ptp(Q,0).round(3),'from',Q.min(0).round(3),'to',Q.max(0).round(3))
for o in(H,L):
 o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
 if 'custom_normal' in o.data.attributes:bpy.context.view_layer.objects.active=o;bpy.ops.mesh.customdata_custom_splitnormals_clear()
bpy.ops.object.select_all(action='DESELECT');L.select_set(True);bpy.context.view_layer.objects.active=L
import xatlas
tri=np.empty(len(L.data.polygons)*3,'i4');L.data.polygons.foreach_get('vertices',tri);at=xatlas.Atlas();at.add_mesh(Q.astype('f4')*1.0,tri.reshape(-1,3).astype('u4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=3.0;po=xatlas.PackOptions();po.resolution=N;po.padding=5;po.bilinear=True;po.rotate_charts=True;at.generate(chart_options=co,pack_options=po);_,ix,uv=at[0];print('islands',at.chart_count,'pages',at.atlas_count,at.width,at.height)
uv=uv/ (1 if uv.max()<=1.001 else np.array([at.width,at.height]));ul=L.data.uv_layers.new(name='UVMap');ul.data.foreach_set('uv',uv[ix.ravel()].astype('f4').ravel())
u=np.empty(len(L.data.loops)*2,'f4');L.data.uv_layers.active.data.foreach_get('uv',u);T=u.reshape(-1,3,2);print('of the picture used',round(float(np.abs(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])).sum()/2),3))
m=bpy.data.materials.new('thin');m.use_nodes=True;L.data.materials.clear();L.data.materials.append(m);nt=m.node_tree;tn=nt.nodes.new('ShaderNodeTexImage');nt.nodes.active=tn
S.render.engine='CYCLES';S.cycles.use_denoising=False;S.render.use_persistent_data=True
q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices()
for d in q.devices:d.use=True
S.cycles.device='GPU'
hm=H.data.materials[0];hn=hm.node_tree;bs=next(n for n in hn.nodes if n.type=='BSDF_PRINCIPLED');om=next(n for n in hn.nodes if n.type=='OUTPUT_MATERIAL');em=hn.nodes.new('ShaderNodeEmission');geo=hn.nodes.new('ShaderNodeNewGeometry')
tex=lambda w:next(n for n in hn.nodes if n.type=='TEX_IMAGE' and w in n.image.name)
H.select_set(True);L.select_set(True);bpy.context.view_layer.objects.active=L
def bake(name,kind,src=None,spp=4,col=False):
 i=bpy.data.images.new(name,N,N,alpha=False,float_buffer=False);i.colorspace_settings.name='sRGB' if col else 'Non-Color';tn.image=i;S.cycles.samples=spp
 hn.links.new((em if src else bs).outputs[0],om.inputs['Surface'])
 if src:hn.links.new(src,em.inputs[0])
 bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=.004,max_ray_distance=.012,margin=12,margin_type='EXTEND',normal_g='POS_Y');i.filepath_raw=os.path.join(out,name+'.png');i.file_format='PNG';i.save();print('baked',name,flush=True)
bake('base','EMIT',tex('basecolor').outputs[0],col=True);bake('rm','EMIT',tex('_rm').outputs[0]);bake('proud','EMIT',geo.outputs['Pointiness']);bake('normal','NORMAL')
w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.10;bake('ao','AO',spp=48)
bpy.ops.object.select_all(action='DESELECT');L.select_set(True);bpy.ops.export_scene.gltf(filepath=os.path.join(out,'low.glb'),use_selection=True,export_tangents=False,export_materials='NONE')
