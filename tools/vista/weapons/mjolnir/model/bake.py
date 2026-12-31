# Thin on thick: unwrapped, everything of the sculpt and of the grip baked onto one set of pictures.   python bake.py work [size]     -> low.npz, base rm normal ao mask .png     then finish.mjs
import bpy,sys,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from unwrap import unwrap;from scipy.spatial import cKDTree
W=os.path.abspath(sys.argv[1]);N=int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2].isdigit() else 2048;rd=lambda n,t:np.fromfile(W+'/'+n,t)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;tz=lambda p:np.stack([p[:,0],-p[:,2],p[:,1]],1)# glTF to Blender
def mesh(name,P,I,smooth=True):
 m=bpy.data.meshes.new(name);m.vertices.add(len(P));m.vertices.foreach_set('co',tz(P).astype('f4').ravel());m.loops.add(I.size);m.loops.foreach_set('vertex_index',I.astype('i4').ravel());m.polygons.add(len(I));m.polygons.foreach_set('loop_start',np.arange(0,I.size,3,'i4'));m.polygons.foreach_set('use_smooth',np.full(len(I),smooth));m.update(calc_edges=True);o=bpy.data.objects.new(name,m);S.collection.objects.link(o);return o
# --- thin
t=np.load(W+'/tripo.npz');g=np.load(W+'/grip.npz');P=[];I=[];n=0;src=[]
for k in('tripo','grip'):
 v=rd(k+'.low.v','f4').reshape(-1,3);i=rd(k+'.low.i','u4').reshape(-1,3).astype('i8');P.append(v);I.append(i+n);n+=len(v);src+=[k]*len(i)
P=np.concatenate(P);I=np.concatenate(I);src=np.array(src);c=t['P'][t['I']].mean(1);tree=cKDTree(c);votes=0
E=P[I]
for w in((.34,.33,.33),(.7,.15,.15),(.15,.7,.15),(.15,.15,.7)):votes=votes+t['ch'][tree.query(np.tensordot(E,np.array(w),(1,0)))[1]].astype(int)
ch=(votes>=2)&(src=='tripo');# no crumbs of the one in the other
from unwrap import neighbours,comps
a_,b_,e_=neighbours(I)
for _ in range(6):
 k_=np.bincount(a_,ch[b_],len(I))+np.bincount(b_,ch[a_],len(I));ch=np.where(src=='tripo',np.where(k_>=2,True,np.where(k_==0,False,ch)),False)
# on the long faces the painted outline has the last word: what lies in it is cut, what does not is iron
from scipy import ndimage as nd
K=np.load(W+'/forks.npy');K=K|np.roll(K,1,0)|np.roll(K,2,0)|np.roll(K,3,0);G=np.array([(1/3,1/3,1/3),(.8,.1,.1),(.1,.8,.1),(.1,.1,.8),(.45,.45,.1),(.1,.45,.45),(.45,.1,.45)]);Q=np.einsum('gk,ikj->igj',G,P[I]);m_=Q.mean(1);u_=512+Q[...,0]/(.5622*.000645)*np.sign(m_[:,2:]);v_=20+(.981-(.794+(Q[...,1]-.335)/.5622))/.000662;at=lambda M:M[np.clip(v_.round().astype(int),0,K.shape[0]-1),np.clip(u_.round().astype(int),0,K.shape[1]-1)].mean(1)
face=(abs(m_[:,2])>.055)&(m_[:,1]>.272)&(m_[:,1]<.395)&(abs(m_[:,0])<.134)&(src=='tripo');inside=at(nd.binary_erosion(K));near=at(nd.binary_dilation(K,iterations=7));low_=abs(P[I][...,2]).min(1)<.0694;ch=np.where(face,(low_&(near>0))|(at(K*1.)>.1),ch)
K.astype('u1').tofile(W+'/forks.raw')# finish.mjs asks it again for every pixel, so a triangle may lie across the edge of a cut
print('channel triangles',ch.sum(),'of',len(I))
# the leather unrolled, a wire in pieces of one turn, the rest from six sides
if '--plot' in sys.argv:
 from PIL import Image,ImageDraw
 im=Image.new('RGB',(1800,1000));d_=ImageDraw.Draw(im);o_=np.argsort(abs(m_[:,2]))
 for i in o_:
  if src[i]=="tripo" and m_[i,2]*(-1 if "back" in sys.argv else 1)>.055 and m_[i,1]>.24:d_.polygon([(900+x*5400,900-(y-.25)*5400) for x,y in P[I[i]][:,:2]],fill=(80,160,255) if ch[i] else (60+int(400*max(0,abs(m_[i,2])-.06)*8),)*3,outline=(20,20,20))
 im.save(W+'/plot.png');sys.exit()
nl=(src=='tripo').sum();UV=np.zeros((len(I),3,2));pc=np.zeros(len(I),int);uv,c,_=unwrap(P,I[:nl]);UV[:nl]=uv;pc[:nl]=c
g0=len(rd('tripo.low.v','f4'))//3;J=I[nl:]-g0;q=P[I[nl:]];th=np.arctan2(q[...,2],q[...,0]);th=np.where(th.max(1,keepdims=True)-th.min(1,keepdims=True)>3.2,np.where(th<0,th+2*np.pi,th),th);le=J.max(1)<270
UV[nl:][le]=np.stack([-th[le]*.0225,q[le][...,1]],-1);pc[nl:][le]=c.max()+1
w=~le;k=J[w]-270;half=(len(P)-g0-270)//2;one=k//half;at_=k%half;row=at_//4;col=at_%4;turn=row.min(1)//15;ln=.1475/15;UV[nl:][w]=np.stack([(row-turn[:,None]*15)*ln,col*.00165],-1);pc[nl:][w]=c.max()+2+one[:,0]*100+turn
# forks and iron never share a piece; the strap needs less, the long faces a little more
pc=np.unique(np.stack([pc,ch],1),axis=0,return_inverse=True)[1].ravel();cy=P[I].mean(1);k_=np.where(cy[:,1]<-.105,.6,np.where((abs(cy[:,0])<.133)&(cy[:,1]>.155),1.12,.95));k_[ch]=.33;cnt=np.bincount(pc);UV*=(np.bincount(pc,k_)/cnt)[pc][:,None,None]
print('pieces',pc.max()+1,flush=True)
# laid out by Blender, by outline: a mesh of its own with the pieces apart, so that it packs these and no others
F=np.arange(len(I)*3).reshape(-1,3);k,inv=np.unique(np.concatenate([np.repeat(pc,3)[:,None],I.reshape(-1,1)],1),axis=0,return_inverse=True);inv=inv.ravel();X=mesh('pack',P[k[:,1]],inv.reshape(-1,3));lay=X.data.uv_layers.new(name='UVMap');lay.data.foreach_set('uv',UV.astype('f4').ravel())
X.select_set(True);bpy.context.view_layer.objects.active=X;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=4/N,margin_method='FRACTION',shape_method='CONCAVE',rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
new=np.empty(len(I)*6,'f4');X.data.uv_layers['UVMap'].data.foreach_get('uv',new);new=new.reshape(-1,3,2).astype('f8');a2=lambda q:abs(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])).sum()/2
print('full',a2(new),'pixels to the centimetre, long faces',np.sqrt(a2(new)/a2(UV))*N/100*1.12);UV=new;bpy.data.objects.remove(X)
L=mesh('low',P,I);L.data.uv_layers.new(name='UVMap').data.foreach_set('uv',UV.astype('f4').ravel())
# hard where the picture is cut and the edge is one; soft everywhere else
fn=np.empty(len(I)*3,'f4');L.data.polygons.foreach_get('normal',fn);fn=fn.reshape(-1,3);ed={}
for f in range(len(I)):
 for a in range(3):
  i,j=I[f,a],I[f,(a+1)%3];ed.setdefault((min(i,j),max(i,j)),[]).append((f,UV[f,a] if i<j else UV[f,(a+1)%3],UV[f,(a+1)%3] if i<j else UV[f,a]))
ev=np.empty(len(L.data.edges)*2,'i4');L.data.edges.foreach_get('vertices',ev);sharp=np.zeros(len(L.data.edges),bool)
for e,(i,j) in enumerate(ev.reshape(-1,2)):
 q=ed[(min(i,j),max(i,j))]
 if len(q)==2:sharp[e]=fn[q[0][0]]@fn[q[1][0]]<.85 and (abs(q[0][1]-q[1][1]).max()>1e-5 or abs(q[0][2]-q[1][2]).max()>1e-5)
L.data.attributes.new('sharp_edge','BOOLEAN','EDGE').data.foreach_set('value',sharp);print('hard edges',sharp.sum())
L.data.update();cn=np.empty(len(I)*9,'f4');L.data.corner_normals.foreach_get('vector',cn);cn=cn.reshape(-1,3,3);np.savez(W+'/low.npz',P=P,I=I,UV=UV,N=np.stack([cn[...,0],cn[...,2],-cn[...,1]],-1),ch=ch)
# for finish.mjs: body first (sculpt, then grip), the forks last; one point per corner that differs
import json
NN=np.stack([cn[...,0],cn[...,2],-cn[...,1]],-1);o_=np.argsort(np.where(ch,2,np.where(src=='grip',1,0)),kind='stable');X_=np.concatenate([P[I[o_]],NN[o_],np.stack([UV[o_][...,0],1-UV[o_][...,1]],-1)],-1).reshape(-1,8).astype('f4');_,f_,v_=np.unique(np.round(X_*1e5).astype('i8'),axis=0,return_index=True,return_inverse=True);X_=X_[f_]
X_[:,:3].tofile(W+'/low.P');X_[:,3:6].tofile(W+'/low.N');X_[:,6:].tofile(W+'/low.U');v_.astype('u4').tofile(W+'/low.I');json.dump({'forks':K.shape,'body':int((~ch).sum()),'sculpt':int((~ch&(src=='tripo')).sum())},open(W+'/low.json','w'))
if '--thin' in sys.argv:
 import bpy as b;m=[bpy.data.materials.new(k) for k in('body','channels')]
 for x in m:x.use_nodes=True;L.data.materials.append(x)
 m[1].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(.2,.5,1,1);m[1].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.5
 L.data.polygons.foreach_set('material_index',ch.astype('i4'));L.select_set(True);bpy.ops.export_scene.gltf(filepath=W+'/thin.glb',use_selection=True);sys.exit()
# --- thick
H=mesh('sculpt',t['P'],t['I']);H.data.uv_layers.new(name='UVMap').data.foreach_set('uv',(t['U'][t['I']].reshape(-1,2)*[1,-1]+[0,1]).astype('f4').ravel());G=mesh('grip',g['P'],g['I'])
def attr(o,name,v,dom='POINT'):o.data.attributes.new(name,'FLOAT_VECTOR',dom).data.foreach_set('vector',np.asarray(v,'f4').ravel())
attr(H,'chan',np.repeat(t['ch'][:,None],3,1),'FACE');attr(G,'chan',np.zeros((len(g['P']),3)));attr(G,'base',g['C']);attr(G,'rm',g['RM'])
bpy.ops.object.select_all(action='DESELECT');before=set(bpy.data.images);bpy.ops.import_scene.gltf(filepath=W+'/sculpt.glb');new=[o for o in S.objects if o not in(L,H,G)];hm=[o for o in new if o.type=='MESH'][0].data.materials[0]
for o in new:bpy.data.objects.remove(o)
H.data.materials.append(hm);gm=bpy.data.materials.new('grip');gm.use_nodes=True;G.data.materials.append(gm);MM={}
for m in(hm,gm):
 nt=m.node_tree;MM[m]=(nt,next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'),nt.nodes.new('ShaderNodeEmission'))
def of(m,name):
 nt=MM[m][0]
 if m is hm and name!='chan':return next(n for n in nt.nodes if n.type=='TEX_IMAGE' and {'base':'basecolor','rm':'_rm'}[name] in n.image.name).outputs[0]
 a=nt.nodes.new('ShaderNodeAttribute');a.attribute_name=name;return a.outputs['Vector']
lm=bpy.data.materials.new('thin');lm.use_nodes=True;L.data.materials.append(lm);tn=lm.node_tree.nodes.new('ShaderNodeTexImage');lm.node_tree.nodes.active=tn
S.render.engine='CYCLES';S.cycles.use_denoising=False;S.render.use_persistent_data=True;q=bpy.context.preferences.addons['cycles'].preferences;q.compute_device_type='OPTIX';q.get_devices()
for d in q.devices:d.use=True
S.cycles.device='GPU'
for o in(H,G,L):o.select_set(True)
bpy.context.view_layer.objects.active=L
def bake(name,type_,emit=None,spp=4,col=False):
 i=bpy.data.images.new(name,N,N,alpha=False,float_buffer=False);i.colorspace_settings.name='sRGB' if col else 'Non-Color';tn.image=i;S.cycles.samples=spp
 for m,(nt,bs,om,em) in MM.items():
  nt.links.new((em if emit else bs).outputs[0],om.inputs['Surface'])
  if emit:nt.links.new(of(m,emit),em.inputs[0])
 bpy.ops.object.bake(type=type_,use_selected_to_active=True,cage_extrusion=.0022,max_ray_distance=.006,margin=12,margin_type='EXTEND',normal_g='POS_Y');i.filepath_raw=W+'/'+name+'.png';i.file_format='PNG';i.save();print('baked',name,flush=True)
bake('base','EMIT','base',col=True);bake('rm','EMIT','rm');bake('normal','NORMAL',spp=8);bake('mask','EMIT','chan',spp=8)
w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.03;bake('ao','AO',spp=48)
