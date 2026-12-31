# For the big ones, else as ../6_bake.py: extra pieces (rig folder's extra.py: eyeballs, lids) get their own corners and a number in low.npz 'part'.
#   python 6_bake.py W unwrap KIND-FOLDER '[[z0,z1,larger],...]'
# Unwraps the game's mesh and lays the sculpt on it. No window, on the processor.
#   python 6_bake.py W unwrap ['[[z0,z1,larger],...]']     near_i -> W/low.npz       python 6_bake.py W bake what size [raydistance]     what: color rm normal ao -> W/bake_<what>.png
import sys,os,json,numpy as np;W=sys.argv[1]+'/'
def smooth(p,i):# normals as if there were no seams
 k,f,inv=np.unique(np.round(p*2e4).astype('i8'),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();t=inv[i];q=p[f].astype('f8');a,b,c=q[t[:,0]],q[t[:,1]],q[t[:,2]];fn=np.cross(b-a,c-a);fn/=np.maximum(np.linalg.norm(fn,axis=1),1e-20)[:,None];n=np.zeros_like(q)
 for j,(u,v,w) in enumerate(((a,b,c),(b,c,a),(c,a,b))):
  d,e=v-u,w-u;an=np.arccos(np.clip((d*e).sum(1)/np.maximum(np.linalg.norm(d,axis=1)*np.linalg.norm(e,axis=1),1e-20),-1,1));np.add.at(n,t[:,j],fn*an[:,None])
 n/=np.maximum(np.linalg.norm(n,axis=1),1e-20)[:,None];return n[inv]
if sys.argv[2]=='unwrap':
 import xatlas;p=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3);w=np.load(W+'mid_w.npy');i=np.fromfile(W+'near_i.bin','u4').reshape(-1,3);n=smooth(p,i);sys.path.insert(0,sys.argv[3]);import extra;R=json.loads(sys.argv[4]) if len(sys.argv)>4 else [];z=p[i][:,:,2].mean(1);part=np.zeros(len(i),int)
 for k,(a,b,_) in enumerate(R):part[(z>a)&(z<b)&(part==0)]=k+1
 at=xatlas.Atlas();M=[]
 for k in range(len(R)+1):
  q=i[part==k];u,j=np.unique(q,return_inverse=True);s=R[k-1][2] if k else 1;M.append((u,s));at.add_mesh((p[u]*s).astype('f4'),j.reshape(-1,3).astype('u4'),n[u].astype('f4'))
 X=extra.pieces()# (corners, triangles, weights, larger)
 for q,j,wt,s in X:at.add_mesh((q*s).astype('f4'),j.astype('u4'),smooth(q.astype('f4'),j).astype('f4'))
 co=xatlas.ChartOptions();co.max_iterations=4;co.max_cost=6;co.normal_deviation_weight=1.0;co.straightness_weight=3;co.normal_seam_weight=1;po=xatlas.PackOptions();po.resolution=4096;po.padding=6;po.bilinear=True;at.generate(co,po);print('islands',at.chart_count,'pages',at.atlas_count,at.width,at.height,'used',round(at.utilization[0],3) if hasattr(at.utilization,'__len__') else at.utilization,'points a metre',at.texels_per_unit)
 O={k:[] for k in'p n w uv i part'.split()};o=0
 for k,(u,_) in enumerate(M):vm,ix,uv=at[k];v=u[vm];O['p'].append(p[v]);O['n'].append(n[v]);O['w'].append(w[v]);O['uv'].append(uv);O['i'].append(ix+o);O['part'].append(np.zeros(len(vm),'i4'));o+=len(vm)
 for k,(q,j,wt,_) in enumerate(X):vm,ix,uv=at[len(M)+k];O['p'].append(q[vm].astype('f4'));O['n'].append(smooth(q.astype('f4'),j)[vm]);O['w'].append(wt[vm].astype('f4'));O['uv'].append(uv);O['i'].append(ix+o);O['part'].append(np.full(len(vm),k+1,'i4'));o+=len(vm)
 O={k:np.concatenate(v) for k,v in O.items()}
 # one smooth normal over a sharp ridge looks away from the eye on the side that hangs over, and mirrors the sky there: such corners get a normal of their own, never farther than 55 degrees from their face
 I_=O['i'].astype('i8').copy();T_=O['p'][I_].astype('f8');fn=np.cross(T_[:,1]-T_[:,0],T_[:,2]-T_[:,0]);fn/=np.maximum(np.linalg.norm(fn,axis=1),1e-20)[:,None];new={k:[] for k in O if k!='i'};c0=np.cos(np.radians(55));cnt=len(O['p']);seen={}
 for k in range(3):
  v=I_[:,k];d=(O['n'][v]*fn).sum(1)
  for t_ in np.where(d<c0)[0]:
   q=v[t_];nn=O['n'][q].astype('f8');f_=fn[t_]
   for _ in range(12):
    if nn@f_>=c0:break
    nn=nn+f_*.25;nn/=np.linalg.norm(nn)
   key=(int(q),*np.round(f_*2).astype(int));h=seen.get(key)
   if h is None or new['n'][h-cnt]@f_<c0-.12:
    h=cnt+len(new['p']);seen[key]=h
    for kk in new:new[kk].append(O[kk][q] if kk!='n' else nn.astype('f4'))
   I_[t_,k]=h
 print('split corners',len(new['p']))
 if new['p']:
  for kk in new:O[kk]=np.concatenate([O[kk],np.array(new[kk],O[kk].dtype)])
 l=np.linalg.norm(O['n'],axis=1);O['n'][l<.5]=(0,1,0);O['n']/=np.linalg.norm(O['n'],axis=1)[:,None]# a corner of splinters has none of its own
 O['i']=I_.astype(O['i'].dtype);np.savez(W+'low.npz',**O);print('corners',len(O['p']),'triangles',len(O['i']))
else:
 import bpy;what,N=sys.argv[3],int(sys.argv[4]);far=float(sys.argv[5]) if len(sys.argv)>5 else .045;L=np.load(W+'low.npz');bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;z=lambda a:np.stack([a[:,0],-a[:,2],a[:,1]],1);up=lambda uv:np.c_[uv[:,0],1-uv[:,1]]
 def mesh(name,p,i,uv,nr):
  m=bpy.data.meshes.new(name);m.vertices.add(len(p));m.vertices.foreach_set('co',z(p).astype('f4').ravel());m.loops.add(i.size);m.loops.foreach_set('vertex_index',i.astype('i4').ravel());m.polygons.add(len(i));m.polygons.foreach_set('loop_start',np.arange(0,i.size,3,dtype='i4'));m.polygons.foreach_set('use_smooth',np.ones(len(i),bool));m.uv_layers.new(name='UVMap').data.foreach_set('uv',uv[i.ravel()].astype('f4').ravel());m.update(calc_edges=True);m.normals_split_custom_set_from_vertices(z(nr));o=bpy.data.objects.new(name,m);S.collection.objects.link(o);return o
 P=np.fromfile(W+'fit_p.bin','f4').reshape(-1,3);I=np.fromfile(W+'high_i.bin','u4').reshape(-1,3);U=np.fromfile(W+'high_uv.bin','f4').reshape(-1,2);H=mesh('high',P,I,up(U),smooth(P,I));lo=mesh('low',L['p'],L['i'],up(L['uv']),L['n'])
 m=bpy.data.materials.new('m');m.use_nodes=True;T=m.node_tree;b=next(n for n in T.nodes if n.type=='BSDF_PRINCIPLED');out=next(n for n in T.nodes if n.type=='OUTPUT_MATERIAL');ln=T.links.new
 def img(f,non):i=T.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.abspath(W+f));i.image.colorspace_settings.name='Non-Color' if non else 'sRGB';return i.outputs[0]
 if what in('color','rm'):em=T.nodes.new('ShaderNodeEmission');ln(img('color.png' if what=='color' else 'orm.png',what!='color'),em.inputs[0]);ln(em.outputs[0],out.inputs['Surface'])
 else:nm=T.nodes.new('ShaderNodeNormalMap');ln(img('normalgl.png',1),nm.inputs['Color']);ln(nm.outputs[0],b.inputs['Normal'])
 H.data.materials.append(m);i=bpy.data.images.new(what,N,N,alpha=False);i.colorspace_settings.name='sRGB' if what=='color' else 'Non-Color';m=bpy.data.materials.new('o');m.use_nodes=True;tn=m.node_tree.nodes.new('ShaderNodeTexImage');tn.image=i;m.node_tree.nodes.active=tn;lo.data.materials.append(m)
 S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.use_denoising=False;S.render.threads_mode='FIXED';S.render.threads=5;w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.9;S.cycles.samples={'ao':32,'normal':6}.get(what,8);bpy.ops.object.select_all(action='DESELECT');lo.select_set(True);bpy.context.view_layer.objects.active=lo;H.select_set(True)
 bpy.ops.object.bake(type={'ao':'AO','normal':'NORMAL'}.get(what,'EMIT'),use_selected_to_active=True,cage_extrusion=far/2.5,max_ray_distance=far,margin=12,margin_type='EXTEND',normal_g='POS_Y',use_clear=True);i.filepath_raw=os.path.abspath(W+'bake_'+what+'.png');i.file_format='PNG';i.save();print('baked',what,flush=True)
