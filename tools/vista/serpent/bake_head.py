# One head: straightened, thin mesh unwrapped, everything of the thick one baked onto it, jaw and tongue told apart from skull and fangs.
#   python bake_head.py fire|ice thick.glb thin.glb outfolder [size]     (python with bpy, xatlas, scipy; no window)  ->  head.npz, base normal rm ao .png
import bpy,sys,os,math
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from heads import straight
name=sys.argv[1];f,t,out=map(os.path.abspath,sys.argv[2:5]);N=int(sys.argv[5]) if len(sys.argv)>5 else 4096;os.makedirs(out,exist_ok=True);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def load(p,n):
 bpy.ops.import_scene.gltf(filepath=p);o=[o for o in bpy.context.selected_objects if o.type=='MESH'][0];M=np.array(o.matrix_world);o.parent=None;o.name=n
 a=np.empty(len(o.data.vertices)*3,'f4');o.data.vertices.foreach_get('co',a);a=a.reshape(-1,3)@M[:3,:3].T+M[:3,3];Q=straight(np.stack([a[:,0],a[:,2],-a[:,1]],1),name);import mathutils
 o.matrix_world=mathutils.Matrix();o.data.vertices.foreach_set('co',np.stack([Q[:,0],-Q[:,2],Q[:,1]],1).astype('f4').ravel());o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));o.data.update()
 if 'custom_normal' in o.data.attributes:bpy.context.view_layer.objects.active=o;bpy.ops.mesh.customdata_custom_splitnormals_clear()
 return o,Q
H,_=load(f,'thick');L,Q=load(t,'thin');tri=np.empty(len(L.data.polygons)*3,'i4');L.data.polygons.foreach_get('vertices',tri);tri=tri.reshape(-1,3);print(name,Q.min(0).round(2),Q.max(0).round(2),len(tri),flush=True)
# JAW: 0 skull .. 1 lower jaw, spread over throat and cheek like warmth between what is surely the one and surely the other
HINGE={'fire':(-.25,.55),'ice':(-.20,.75)}[name];hy,hz=HINGE;x,y,z=Q.T;d=np.hypot(y-hy,z-hz);phi=np.degrees(np.arctan2(hy-y,z-hz))# phi: how far below the line from the hinge to the snout. The fangs reach down to 28 degrees, the tongue lies below 31
jaw=(z>hz+.15)&((phi>35)|((phi>30)&(d>1.25)))&(d>.75);skull=((phi<14)&(z>hz-.1))|((phi<29.5)&(d>1.45)&(z>hz+.5))|((y>hy-.05)&(z<=hz))|(z<-.65);jaw&=~skull
from scipy.sparse import coo_matrix,diags;from scipy.sparse.linalg import cg
n=len(Q);e=np.concatenate([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]);w=1/np.maximum(np.linalg.norm(Q[e[:,0]]-Q[e[:,1]],axis=1),1e-3);A=coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();D=np.asarray(A.sum(1)).ravel();fix=jaw|skull;free=~fix;J=np.where(jaw,1.,0.);Lp=diags(D)-A;b=-(Lp[free][:,fix]@J[fix]);u,info=cg(Lp[free][:,free]+diags(np.full(free.sum(),1e-6)),b,rtol=1e-5,maxiter=4000);J[free]=np.clip(u,0,1);J=J*J*(3-2*J);print('jaw',jaw.sum(),'skull',skull.sum(),'between',free.sum(),info,flush=True)
# TONGUE: how far out on it a corner is, 0 at the root .. 1 at the tips, by the way there over the skin: so no neighbour is left behind when she draws it in. TIPS: where its two ends are
TIPS={'fire':(1.95,1.50),'ice':(2.45,1.70)}[name];from scipy.sparse.csgraph import dijkstra;ln=np.linalg.norm(Q[e[:,0]]-Q[e[:,1]],axis=1)+1e-6;ends=np.where((z>TIPS[0])&(phi>30.5)&(y<hy-.7)&(abs(x)<.7))[0];q=np.r_[e[:,0],np.full(len(ends),n)];r_=np.r_[e[:,1],ends];G=coo_matrix((np.r_[ln,ln,Q[ends,2].max()-Q[ends,2]+1e-4,Q[ends,2].max()-Q[ends,2]+1e-4],(np.r_[q[:len(e)],r_[:len(e)],q[len(e):],r_[len(e):]],np.r_[r_[:len(e)],q[:len(e)],r_[len(e):],q[len(e):]])),shape=(n+1,n+1)).tocsr();way=dijkstra(G,indices=n)[:n];T=np.clip(1-way/TIPS[1],0,1);T[~np.isfinite(T)]=0;J=np.maximum(J,np.clip(T*6,0,1));print('tongue',len(ends),'ends',(T>0).sum(),'corners, skull among them',(skull&(T>.1)).sum(),flush=True)
import xatlas
at=xatlas.Atlas();at.add_mesh(Q.astype('f4'),tri.astype('u4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=3.0;po=xatlas.PackOptions();po.resolution=N;po.padding=6 if N>2048 else 4;po.bilinear=True;po.rotate_charts=True;at.generate(chart_options=co,pack_options=po);vm,ix,uv=at[0];uv=uv/(1 if uv.max()<=1.001 else np.array([at.width,at.height]));print('islands',at.chart_count,'pages',at.atlas_count,flush=True)
ul=L.data.uv_layers.new(name='UVMap');ul.data.foreach_set('uv',uv[ix.ravel()].astype('f4').ravel())
nr=np.empty(n*3,'f4');L.data.vertices.foreach_get('normal',nr);nr=nr.reshape(-1,3);nr=np.stack([nr[:,0],nr[:,2],-nr[:,1]],1)
np.savez(os.path.join(out,'head.npz'),p=Q[vm].astype('f4'),n=nr[vm].astype('f4'),uv=uv.astype('f4'),i=ix.astype('u4'),jaw=J[vm].astype('f4'),tongue=T[vm].astype('f4'),hinge=np.array(HINGE,'f4'))
if N>0 and '--no' not in sys.argv:
 m=bpy.data.materials.new('thin');m.use_nodes=True;L.data.materials.clear();L.data.materials.append(m);nt=m.node_tree;tn=nt.nodes.new('ShaderNodeTexImage');nt.nodes.active=tn
 S.render.engine='CYCLES';S.cycles.use_denoising=False;S.render.use_persistent_data=True
 cpu='--cpu' in sys.argv# when the graphics card has other work
 if not cpu:q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices()
 for d_ in ([] if cpu else q.devices):d_.use=True
 S.cycles.device='CPU' if cpu else 'GPU';hm=H.data.materials[0];hn=hm.node_tree;bs=next(n for n in hn.nodes if n.type=='BSDF_PRINCIPLED');om=next(n for n in hn.nodes if n.type=='OUTPUT_MATERIAL');em=hn.nodes.new('ShaderNodeEmission');tex=lambda w:next(n for n in hn.nodes if n.type=='TEX_IMAGE' and w in n.image.name)
 bpy.ops.object.select_all(action='DESELECT');H.select_set(True);L.select_set(True);bpy.context.view_layer.objects.active=L
 def bake(k,kind,src=None,spp=4,col=False):
  i=bpy.data.images.new(k,N,N,alpha=False,float_buffer=False);i.colorspace_settings.name='sRGB' if col else 'Non-Color';tn.image=i;S.cycles.samples=spp;hn.links.new((em if src else bs).outputs[0],om.inputs['Surface'])
  if src:hn.links.new(src,em.inputs[0])
  bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=.02,max_ray_distance=.06,margin=16,margin_type='EXTEND',normal_g='POS_Y');i.filepath_raw=os.path.join(out,k+'.png');i.file_format='PNG';i.save();print('baked',k,flush=True)
 bake('base','EMIT',tex('basecolor').outputs[0],col=True);bake('rm','EMIT',tex('_rm').outputs[0]);bake('normal','NORMAL');w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.55;bake('ao','AO',spp=24)
