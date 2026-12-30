# Unwraps the game's mesh (with the tongue) and lays everything of the full sculpt on it. No window, on the processor.
#   python 6_bake.py W unwrap        near_*.bin -> W/low.npz        python 6_bake.py W bake what size    what: color rm normal ao -> W/bake_<what>.png
import sys,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));W=sys.argv[1]+'/';from rig import *;from tongue import tongue
if sys.argv[2]=='unwrap':
 import xatlas;p=np.fromfile(W+'mid_p.bin','f4').reshape(-1,3);w=np.load(W+'mid_w.npy');i=np.fromfile(W+'near_i.bin','u4').reshape(-1,3);part=np.fromfile(W+'near_part.bin','u4')
 n=np.zeros_like(p,dtype='f8');f=p[i];c=np.cross(f[:,1]-f[:,0],f[:,2]-f[:,0]);[np.add.at(n,i[:,k],c) for k in range(3)];n/=np.maximum(np.linalg.norm(n,axis=1),1e-12)[:,None]
 T,ti,tw=tongue();tn=np.zeros_like(T);c=np.cross(T[ti[:,1]]-T[ti[:,0]],T[ti[:,2]]-T[ti[:,0]]);[np.add.at(tn,ti[:,k],c) for k in range(3)];tn/=np.linalg.norm(tn,axis=1)[:,None];tW=np.zeros((len(T),len(NAMES)));tW[:,[NAMES.index(k) for k in('Jaw','Tongue','Tongue1')]]=tw
 M=[]
 for k,s in((0,1.),(1,1.7),(2,1.25),(3,.95)):q=i[part==k];u,j=np.unique(q,return_inverse=True);M.append((p[u],n[u],w[u],j.reshape(-1,3),s))
 M.append((T,tn,tW,ti,1.7));at=xatlas.Atlas()
 for a in M:at.add_mesh((a[0]*a[4]).astype('f4'),a[3].astype('u4'),a[1].astype('f4'))
 co=xatlas.ChartOptions();co.max_iterations=1;co.max_cost=3.5;co.normal_deviation_weight=1.2;po=xatlas.PackOptions();po.resolution=4096;po.padding=5;po.bilinear=True;at.generate(co,po);print('islands',at.chart_count,'pages',at.atlas_count,at.width,at.height,'used',at.utilization)
 O={k:[] for k in'p n w uv i part'.split()};o=0
 for k,a in enumerate(M):vm,ix,uv=at[k];O['p'].append(a[0][vm]);O['n'].append(a[1][vm]);O['w'].append(a[2][vm]);O['uv'].append(uv);O['i'].append(ix+o);O['part'].append(np.full(len(ix),k));o+=len(vm)
 O={k:np.concatenate(v) for k,v in O.items()};O['uv']=O['uv'].astype('f8')
 if O['uv'].max()>1.01:O['uv']/=[at.width,at.height]
 np.savez(W+'low.npz',**O);print('corners',len(O['p']),'triangles',len(O['i']))
else:
 import bpy;what,N=sys.argv[3],int(sys.argv[4]);L=np.load(W+'low.npz');bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;z=lambda a:np.stack([a[:,0],-a[:,2],a[:,1]],1)
 def mesh(name,p,i,uv,nr=None):
  m=bpy.data.meshes.new(name);m.vertices.add(len(p));m.vertices.foreach_set('co',z(p).astype('f4').ravel());m.loops.add(i.size);m.loops.foreach_set('vertex_index',i.astype('i4').ravel());m.polygons.add(len(i));m.polygons.foreach_set('loop_start',np.arange(0,i.size,3,dtype='i4'));m.polygons.foreach_set('use_smooth',np.ones(len(i),bool));m.uv_layers.new(name='UVMap').data.foreach_set('uv',uv[i.ravel()].astype('f4').ravel());m.update(calc_edges=True);
  if nr is not None:m.normals_split_custom_set_from_vertices(z(nr))
  o=bpy.data.objects.new(name,m);S.collection.objects.link(o);return o
 up=lambda uv:np.c_[uv[:,0],1-uv[:,1]]
 P=np.fromfile(W+'fix_p.bin','f4').reshape(-1,3);I=np.fromfile(W+'high_i.bin','u4').reshape(-1,3);U=np.fromfile(W+'high_uv.bin','f4').reshape(-1,2);mask=np.fromfile(W+'fix_mask.bin','f4')
 # the sculpt's own seams must not show in its normals
 k,f,inv=np.unique(np.round(P*4e4).astype('i8'),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();t=inv[I];q=P[f].astype('f8');c=np.cross(q[t[:,1]]-q[t[:,0]],q[t[:,2]]-q[t[:,0]]);nq=np.zeros_like(q);[np.add.at(nq,t[:,j],c) for j in range(3)];nq/=np.maximum(np.linalg.norm(nq,axis=1),1e-15)[:,None]
 H=mesh('high',P,I,up(U),nq[inv]);H.data.attributes.new('mask','FLOAT','POINT').data.foreach_set('value',mask)
 # where the hide has its dry cracks: not on teeth and gums, not on claws and pads
 y_,z_=P[:,1],P[:,2];up_=1.97-(z_-3.1)*.25;lo_=1.70-(z_-3.15)*.70;cl=lambda a:np.clip(a,0,1);dry=cl((y_-.22)/.2)*(1-cl((up_+.03-y_)/.04)*cl((y_-lo_+.03)/.04)*cl((z_-3.03)/.06)*(P[:,1]>1.2));H.data.attributes.new('dry','FLOAT','POINT').data.foreach_set('value',dry.astype('f4'));body=L['part']<4;lo=mesh('low',L['p'],L['i'][body],up(L['uv']),L['n']);tl=mesh('low_t',L['p'],L['i'][~body],up(L['uv']),L['n'])
 T,ti,_=tongue(90,48);th=mesh('tongue',T,ti,np.zeros((len(T),2)))
 def mat(name,tong):
  m=bpy.data.materials.new(name);m.use_nodes=True;N_=m.node_tree;b=next(n for n in N_.nodes if n.type=='BSDF_PRINCIPLED');out=next(n for n in N_.nodes if n.type=='OUTPUT_MATERIAL');em=N_.nodes.new('ShaderNodeEmission');ln=N_.links.new
  def img(f_,non):
   i=N_.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(W+f_);i.image.colorspace_settings.name='Non-Color' if non else 'sRGB';i.interpolation='Linear';return i
  no=N_.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=90 if tong else 14;no.inputs['Detail'].default_value=6;tc=N_.nodes.new('ShaderNodeTexCoord');ln(tc.outputs['Object'],no.inputs['Vector']);ra=N_.nodes.new('ShaderNodeValToRGB');ln(no.outputs['Fac'],ra.inputs[0]);e=ra.color_ramp.elements;e[0].position,e[1].position=.35,.68
  e[0].color,e[1].color=((.075,.022,.020,1),(.21,.075,.062,1)) if tong else ((.20,.125,.088,1),(.40,.28,.21,1))
  if tong:col=ra.outputs[0];bu=N_.nodes.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.004;ln(no.outputs['Fac'],bu.inputs['Height']);ln(bu.outputs[0],b.inputs['Normal']);rm=None
  else:
   x=N_.nodes.new('ShaderNodeMix');x.data_type='RGBA';at=N_.nodes.new('ShaderNodeAttribute');at.attribute_name='mask';ln(at.outputs['Fac'],x.inputs[0]);ln(img('color.png',0).outputs[0],x.inputs[6]);ln(ra.outputs[0],x.inputs[7]);col=x.outputs[2]
   def math(op,a,b_):
    q=N_.nodes.new('ShaderNodeMath');q.operation=op;q.use_clamp=op!='SUBTRACT'
    for k_,v_ in((0,a),(1,b_)):
     if isinstance(v_,(int,float)):q.inputs[k_].default_value=v_
     else:ln(v_,q.inputs[k_])
    return q.outputs[0]
   def remap(v_,a,b_):
    q=N_.nodes.new('ShaderNodeMapRange');q.interpolation_type='SMOOTHSTEP';ln(v_,q.inputs[0]);q.inputs[1].default_value=a;q.inputs[2].default_value=b_;return q.outputs[0]
   # the network of dry cracks of the approved sheet: two sizes of cells, bent by noise, broken off here and there; only on pale hide
   wa=N_.nodes.new('ShaderNodeTexNoise');wa.inputs['Scale'].default_value=5;wa.inputs['Detail'].default_value=4;ln(tc.outputs['Object'],wa.inputs['Vector']);ad=N_.nodes.new('ShaderNodeVectorMath');ad.operation='MULTIPLY_ADD';ln(wa.outputs['Color'],ad.inputs[0]);ad.inputs[1].default_value=(.22,.22,.22);ln(tc.outputs['Object'],ad.inputs[2])
   def cells(sc,wd):
    v_=N_.nodes.new('ShaderNodeTexVoronoi');v_.feature='DISTANCE_TO_EDGE';v_.inputs['Scale'].default_value=sc;ln(ad.outputs[0],v_.inputs['Vector']);return math('SUBTRACT',1,remap(v_.outputs['Distance'],0,wd))
   gone=N_.nodes.new('ShaderNodeTexNoise');gone.inputs['Scale'].default_value=2.3;gone.inputs['Detail'].default_value=3;ln(tc.outputs['Object'],gone.inputs['Vector']);sep=N_.nodes.new('ShaderNodeSeparateColor');ln(x.outputs[2],sep.inputs[0]);pale=remap(sep.outputs[0],.10,.22);dr=N_.nodes.new('ShaderNodeAttribute');dr.attribute_name='dry'
   big=math('MULTIPLY',cells(6.5,.055),remap(gone.outputs['Fac'],.40,.58));small=math('MULTIPLY',cells(17,.07),.55);web=math('MULTIPLY',math('MULTIPLY',math('MAXIMUM',big,small),pale),dr.outputs['Fac'])
   gr=N_.nodes.new('ShaderNodeTexNoise');gr.inputs['Scale'].default_value=55;gr.inputs['Detail'].default_value=5;ln(tc.outputs['Object'],gr.inputs['Vector'])
   y1=N_.nodes.new('ShaderNodeMix');y1.data_type='RGBA';ln(math('MULTIPLY',web,.42),y1.inputs[0]);ln(col,y1.inputs[6]);y1.inputs[7].default_value=(.10,.066,.047,1)
   y2=N_.nodes.new('ShaderNodeMix');y2.data_type='RGBA';y2.blend_type='MULTIPLY';ln(math('MULTIPLY',math('MULTIPLY',remap(gr.outputs['Fac'],.62,.36),.38),dr.outputs['Fac']),y2.inputs[0]);ln(y1.outputs[2],y2.inputs[6]);y2.inputs[7].default_value=(.52,.44,.40,1);col=y2.outputs[2]
   nm=N_.nodes.new('ShaderNodeNormalMap');ln(img('normalgl.png',1).outputs[0],nm.inputs['Color']);hb=math('SUBTRACT',math('MULTIPLY',gr.outputs['Fac'],math('MULTIPLY',dr.outputs['Fac'],.35)),web);bu=N_.nodes.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.006;ln(hb,bu.inputs['Height']);ln(nm.outputs[0],bu.inputs['Normal']);ln(bu.outputs[0],b.inputs['Normal']);rm=img('orm.png',1).outputs[0]
  if what=='color':ln(col,em.inputs[0]);ln(em.outputs[0],out.inputs['Surface'])
  if what=='rm':
   if rm:ln(rm,em.inputs[0])
   else:em.inputs[0].default_value=(1,.5,0,1)
   ln(em.outputs[0],out.inputs['Surface'])
  return m
 H.data.materials.append(mat('m',0));th.data.materials.append(mat('t',1));i=bpy.data.images.new(what,N,N,alpha=False,float_buffer=False);i.colorspace_settings.name='sRGB' if what=='color' else 'Non-Color'
 for o in(lo,tl):m=bpy.data.materials.new('o');m.use_nodes=True;tn=m.node_tree.nodes.new('ShaderNodeTexImage');tn.image=i;m.node_tree.nodes.active=tn;o.data.materials.append(m)
 S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.use_denoising=False;S.render.threads_mode='FIXED';S.render.threads=5 if os.path.exists('A:/ProjectBlessed/tmp/bastian/BENCH') else 12
 w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.7;S.cycles.samples={'ao':40,'normal':4}.get(what,3);kind={'ao':'AO','normal':'NORMAL'}.get(what,'EMIT')
 for a,src,first in((lo,H,True),(tl,th,False)):
  bpy.ops.object.select_all(action='DESELECT');a.select_set(True);bpy.context.view_layer.objects.active=a
  if what=='ao':
   for o in(H,th):o.hide_render=True
   for o in(lo,tl):o.hide_render=False
   bpy.ops.object.bake(type='AO',margin=8,margin_type='EXTEND',use_clear=first)
  else:src.select_set(True);bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=.012 if first else .01,max_ray_distance=.045,margin=8,margin_type='EXTEND',normal_g='POS_Y',use_clear=first)
 i.filepath_raw=W+'bake_'+what+'.png';i.file_format='PNG';i.save();print('baked',what,flush=True)
