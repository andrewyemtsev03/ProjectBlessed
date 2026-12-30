# Joints and skin weights of arm and leg.   blender -b --factory-startup -P 2_weights.py -- W   -> W/m/rig.json, W/m/<limb>.J (uint8 x4) .W (float x4). Blender's bone heat on the closed skin, then a little order: at most four joints, the stump stays with the shoulder
import bpy,sys,json,math,numpy as np
from mathutils import Vector
W=sys.argv[sys.argv.index('--')+1]
def arm(y,z,x):return((y+.42)*3.6,(z-.02)*3.6,(x+.005)*3.6)
def leg(x,y,z):return((y-.01)*2.2,(z-.48)*2.2,(x+.107)*2.2)
F={'i':[(.365,.033,.083),(.427,.04,.087),(.457,.037,.06),(.478,.03,.035)],'m':[(.368,-.007,.084),(.433,-.01,.085),(.466,-.013,.06),(.487,-.02,.045)],'r':[(.365,-.045,.082),(.42,-.058,.083),(.455,-.064,.055),(.476,-.07,.035)],'p':[(.355,-.078,.075),(.392,-.10,.07),(.418,-.103,.045),(.438,-.107,.02)],'t':[(.265,.035,.04),(.315,.08,.027),(.355,.098,.022),(.397,.108,.018)]}
sh,el,wr=(-.42,.02,-.005),(-.11,-.05,.015),(.235,-.027,.043);mid=tuple((a+b)/2 for a,b in zip(el,wr))
B=[('upper',None,sh,el),('fore','upper',el,mid),('twist','fore',mid,wr),('hand','twist',wr,(.33,-.02,.07))]
for f,q in F.items():
  for k in range(3):B.append((f+str(k),'hand' if k==0 else f+str(k-1),q[k],q[k+1]))
B=[(n,p,arm(*a),arm(*b)) for n,p,a,b in B]
L=[('thigh',None,(-.107,.01,.48),(-.04,.008,.153)),('shin','thigh',(-.04,.008,.153),(-.10,-.017,-.296)),('foot','shin',(-.10,-.017,-.296),(.107,0,-.445)),('toes','foot',(.107,0,-.445),(.23,0,-.47))]
L=[(n,p,leg(*a),leg(*b)) for n,p,a,b in L]
def rig(name,bones):
  P=np.fromfile(f'{W}/m/{name}.P',np.float32).reshape(-1,3);I=np.fromfile(f'{W}/m/{name}.I',np.uint32).reshape(-1,3)
  key=np.round(P*20000).astype(np.int64);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);V=P[first];T=inv[I];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
  me=bpy.data.meshes.new(name);me.from_pydata(V.tolist(),[],T.tolist());me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
  ar=bpy.data.armatures.new(name+'a');a=bpy.data.objects.new(name+'a',ar);bpy.context.collection.objects.link(a);bpy.context.view_layer.objects.active=a;bpy.ops.object.mode_set(mode='EDIT');E={}
  for n,p,h,t in bones:
    b=ar.edit_bones.new(n);b.head=h;b.tail=t;E[n]=b
    if p:b.parent=E[p]
  bpy.ops.object.mode_set(mode='OBJECT');bpy.ops.object.select_all(action='DESELECT');o.select_set(True);a.select_set(True);bpy.context.view_layer.objects.active=a;bpy.ops.object.parent_set(type='ARMATURE_AUTO')
  names=[b[0] for b in bones];X=np.zeros((len(V),len(names)));gi={g.index:names.index(g.name) for g in o.vertex_groups}
  for v in me.vertices:
    for g in v.groups:X[v.index,gi[g.group]]=g.weight
  lost=(X.sum(1)<1e-4).sum()
  if lost:
    ok=X.sum(1)>=1e-4;from mathutils.kdtree import KDTree;kd=KDTree(int(ok.sum()));idx=np.where(ok)[0]
    for i,j in enumerate(idx):kd.insert(V[j],i)
    kd.balance()
    for j in np.where(~ok)[0]:X[j]=X[idx[kd.find(V[j])[1]]]
  X/=X.sum(1,keepdims=True);o4=np.argsort(-X,1)[:,:4];w4=np.take_along_axis(X,o4,1);w4[w4<.01]=0;w4/=w4.sum(1,keepdims=True)
  o4[inv].astype(np.uint8).tofile(f'{W}/m/{name}.J');w4[inv].astype(np.float32).tofile(f'{W}/m/{name}.W');print(name,len(V),'lost',lost,dict(zip(names,X.sum(0).round(0).tolist())))
bpy.ops.wm.read_factory_settings(use_empty=True);rig('arm_W',B);rig('leg_W',L)
for k in 'JW':
  for n in ('arm','leg'):open(f'{W}/m/{n}_E.{k}','wb').write(open(f'{W}/m/{n}_W.{k}','rb').read())
json.dump({'arm':[{'n':n,'p':p,'at':[round(v,4) for v in h],'to':[round(v,4) for v in t]} for n,p,h,t in B],'leg':[{'n':n,'p':p,'at':[round(v,4) for v in h],'to':[round(v,4) for v in t]} for n,p,h,t in L]},open(f'{W}/m/rig.json','w'))
