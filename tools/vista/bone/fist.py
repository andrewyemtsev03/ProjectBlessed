# The open hand of the bake becomes the fist the file rests in, and the light it takes from itself is worked out in that pose.   python fist.py arm-r|arm-l bakefolder [size]  ->  fist.npz (p n w: 21 weights, rest: joints, turn: how each lies, grip), dark.png
import sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *
B=sys.argv[2];S=int(sys.argv[3]) if len(sys.argv)>3 else 2048;L=np.load(B+'/low.npz');P,N,I,V=L['p'].astype('f8'),L['n'].astype('f8'),L['i'].astype('i8'),L['same'];n=V.max()+1;one=np.zeros(n,int);one[V]=np.arange(len(V));p,q=P[one],V[I]
# the root goes in under his coat: a neck, not a lid on his shoulder
k=.50+.50*ss(-.10,.075,p[:,1]);p[:,0]*=k;p[:,2]*=k;p[:,1]=np.where(p[:,1]<0,p[:,1]*.75,p[:,1])
W=smooth(smooth(weights(p),q,n,2),q,n,16,web(p));c,M,say=close(p,W);print('grip',c.round(3),say,flush=True)
# four bones to a corner are enough for the card
k=np.argsort(-W,1)[:,4:];np.put_along_axis(W,k,0,1);W/=W.sum(1,keepdims=True);Q,X=bend(p,N[one],W,M);Q=press(Q,c);T=lambda v,A:A[:3,:3]@v+A[:3,3]
rest=np.stack([T(REST[j],M[j]) for j in NAMES]);turn=np.stack([M[j][:3,:3] for j in NAMES])
fn=np.cross(Q[q[:,1]]-Q[q[:,0]],Q[q[:,2]]-Q[q[:,0]]);F=np.stack([sum(np.bincount(q[:,a],fn[:,b],n) for a in range(3)) for b in range(3)],1);F/=np.linalg.norm(F,axis=1,keepdims=True)+1e-12
# where the hand was pressed or folded the shape itself says how it faces
X=np.where(((p[:,1]>WRIST+.02)|(p[:,1]<.09))[:,None],F,X);X/=np.linalg.norm(X,axis=1,keepdims=True);np.savez(B+'/fist.npz',p=Q[V].astype('f4'),n=X[V].astype('f4'),w=W[V].astype('f4'),rest=rest,turn=turn,grip=c)
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;b=lambda v:np.stack([v[:,0],-v[:,2],v[:,1]],1).tolist();m=bpy.data.meshes.new('arm');m.from_pydata(b(Q),[],q.tolist());m.polygons.foreach_set('use_smooth',[True]*len(q));uv=L['uv'];m.uv_layers.new(name='u').data.foreach_set('uv',np.stack([uv[I.ravel(),0],1-uv[I.ravel(),1]],1).astype('f4').ravel());o=bpy.data.objects.new('arm',m);sc.collection.objects.link(o)
a=np.linspace(0,2*np.pi,33)[:-1];R=np.concatenate([c+BLADE*y+GRIP*(np.cos(a)[:,None]*EDGE+np.sin(a)[:,None]*FLAT) for y in(-.3,.3)]);r=bpy.data.meshes.new('rod');r.from_pydata(b(R),[],[(i,(i+1)%32,(i+1)%32+32,i+32) for i in range(32)]);sc.collection.objects.link(bpy.data.objects.new('rod',r))
mt=bpy.data.materials.new('m');mt.use_nodes=True;m.materials.append(mt);t=mt.node_tree.nodes.new('ShaderNodeTexImage');mt.node_tree.nodes.active=t;i=bpy.data.images.new('dark',S//2,S//2);i.colorspace_settings.name='Non-Color';t.image=i;sc.render.engine='CYCLES';sc.cycles.samples=40;w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=.5;d=bpy.context.preferences.addons['cycles'].preferences;d.compute_device_type='OPTIX';d.get_devices();[setattr(x,'use',True) for x in d.devices];sc.cycles.device='GPU';bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.bake(type='AO',margin=8);i.filepath_raw=B+'/dark.png';i.file_format='PNG';i.save()
