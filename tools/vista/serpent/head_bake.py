# Paints the thinned ice head from the sculpted one, and peels the hide of the neck behind it (peel.py), so that the head goes over into her body without a seam.
#   python head_bake.py c.glb out [size=4096] [head|neck]      out/thin.npz from head_shape.py  ->  out/base rm normal ao .png, out/neck/...
import bpy,sys,os,json,mathutils
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from skull import frame,ICE;from peel import peel,baker
f,out=map(os.path.abspath,sys.argv[1:3]);N=int(sys.argv[3]) if len(sys.argv)>3 else 4096;what=sys.argv[4] if len(sys.argv)>4 else 'both';bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=f);H=[o for o in S.objects if o.type=='MESH'][0]
a=np.empty(len(H.data.vertices)*3,'f4');H.data.vertices.foreach_get('co',a);M=np.array(H.matrix_world);a=a.reshape(-1,3)@M[:3,:3].T+M[:3,3];Q=frame(np.stack([a[:,0],a[:,2],-a[:,1]],1));H.parent=None;H.matrix_world=mathutils.Matrix()
def put(Q):
 H.data.vertices.foreach_set('co',np.stack([Q[:,0],-Q[:,2],Q[:,1]],1).astype('f4').ravel());H.data.update()
H.data.polygons.foreach_set('use_smooth',[True]*len(H.data.polygons))
if 'custom_normal' in H.data.attributes:bpy.context.view_layer.objects.active=H;bpy.ops.mesh.customdata_custom_splitnormals_clear()
if what!='neck':
 put(Q);t=np.load(out+'/thin.npz');P=t['p'];m=bpy.data.meshes.new('thin');m.from_pydata(np.stack([P[:,0],-P[:,2],P[:,1]],1).tolist(),[],t['i'].tolist());m.update();L=bpy.data.objects.new('thin',m);S.collection.objects.link(L);m.uv_layers.new(name='UVMap').data.foreach_set('uv',t['uvc'].astype('f4').ravel());m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
 bake,geo,tex=baker(H,L,(N,N),out,.012,.035,12);bake('base','EMIT',tex('basecolor').outputs[0],spp=3,col=True);bake('rm','EMIT',tex('_rm').outputs[0]);bake('normal','NORMAL',spp=3);w=bpy.data.worlds.new('w0');S.world=w;w.light_settings.distance=.5;bake('ao','AO',spp=20);bpy.data.objects.remove(L)
if what!='head':
 # the neck in her rest space: she looks toward smaller s there, so half a turn: x and z change their sign
 put(np.stack([-Q[:,0],Q[:,1],-Q[:,2]],1));o=out+'/neck';os.makedirs(o,exist_ok=True);z0,z1=-.35,1.33;peel(H,lambda z:(0*z,0*z),z0,z1,.89,1.,o,(4096,int(4096*(z1-z0)/(2*np.pi*.89)/8)*8));json.dump({'from':z0,'to':z1},open(o+'/sheet.json','w'))
