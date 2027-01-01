# Tripo's half stood in his hands' frame, its blade cut away (it made a four-sided spear of it), the winged collar pressed to the depth of a sword, the grip to his fists. finish.mjs builds the blades.   python shape.py half.glb work     -> work/shape.glb
# Blender here: Z along the haft, front to -Y. v: how far down the traced picture, in its pixels; 1984 is the middle of the ring, 108 the point
import bpy,sys,os,mathutils,bmesh,numpy as np
f,W=map(os.path.abspath,sys.argv[1:3]);V0=1984;PX=1.15/(V0-108);GRIP=.0230;CUT=1166
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);o=[o for o in bpy.context.scene.objects if o.type=='MESH'][0];M=np.array(o.matrix_world);o.parent=None;o.matrix_world=mathutils.Matrix()
n=len(o.data.vertices);a=np.empty(n*3,'f4');o.data.vertices.foreach_get('co',a);P=a.reshape(-1,3).astype('f8')@M[:3,:3].T+M[:3,3];x,d,z=P[:,1],P[:,0],P[:,2]-P[:,2].min();k=2007/z.max();x=x*k;d=d*k;v=2115-z*k
ss=lambda a,b,q:(lambda t:t*t*(3-2*t))(np.clip((q-a)/(b-a),0,1));I=np.interp
x=x-I(v,[1200,1540],[6,-6])
# across: the grip to GRIP, the collar between, the wings as broad as painted
s=I(v,[1200,1400,1500,1560,1600],[1,1,.86,.76,GRIP/PX/56]);X=x*s
# deep: what was the blade's own face sinks inside the new blade, so that steel shows between the feathers; the feathers lie on it and keep half their height
lo=ss(1310,1400,v);S0=I(v,[1166,1260,1300,1350,1450,1490,1540],[101,97,94,94,90,77,69])-14*(1-lo)*np.minimum(1,abs(x)/118)**2+22*(x<-28)*(1-ss(1245,1262,v));D0=I(v,[1166,1290,1350,1400,1450,1490,1540],[4,5,14,27,38,48,52]);up=(1-lo)*np.maximum(0,17-D0);r=abs(d)
press=np.sign(d)*(np.minimum(r/S0,1)*D0+up*ss(0,10,r-S0)+.5*np.maximum(0,r-S0-10*(1-lo)))
side=np.clip(.12+(I(v,[1166,1200,1260,1350],[134,123,117,118])-abs(x))/30,.12,1);press*=side+(1-side)*ss(1280,1420,v);press*=.45+.55*ss(CUT,1200,v)
t=ss(1500,1545,v);Y=press*(1-t)+d*s*t
Q=np.stack([X*PX,-Y*PX,(V0-v)*PX],1);o.data.vertices.foreach_set('co',Q.astype('f4').ravel());o.data.update()
if 'custom_normal' in o.data.attributes:bpy.context.view_layer.objects.active=o;bpy.ops.mesh.customdata_custom_splitnormals_clear()
b=bmesh.new();b.from_mesh(o.data)
for co,no in(((0,0,-.006),(0,0,1)),((0,0,(V0-CUT)*PX),(0,0,-1))):bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=co,plane_no=no,clear_inner=True)
b.to_mesh(o.data);b.free();q=np.array([w.co for w in o.data.vertices]);print('from',q.min(0).round(3),'to',q.max(0).round(3))
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.export_scene.gltf(filepath=W+'/shape.glb',use_selection=True)
