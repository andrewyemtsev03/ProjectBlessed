# Tripo's half (front to +X, point up, glTF metres of its own) stood in his hands' frame: grip at the origin, haft +Y, front +Z, the blade ground thin.   python shape.py half.glb work     -> work/shape.glb (still thick with triangles)
# Blender here: Z along the haft, front to -Y; in glTF that is +Y and +Z
import bpy,sys,os,math,mathutils,numpy as np;from PIL import Image,ImageDraw;from scipy import ndimage as nd
f,W=map(os.path.abspath,sys.argv[1:3]);HALF=1.15                     # from the grip's middle to the point, along the haft
FIST=.0205                                                          # the leather's radius
THICK,KEEN=float(os.environ.get('THICK','.0115')),float(os.environ.get('KEEN','.30')) # half the blade's thickness at most; how fast it gets there from the edge
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);o=[o for o in bpy.context.scene.objects if o.type=='MESH'][0];M=np.array(o.matrix_world);o.parent=None;o.matrix_world=mathutils.Matrix()
n=len(o.data.vertices);a=np.empty(n*3,'f4');o.data.vertices.foreach_get('co',a);P=a.reshape(-1,3).astype('f8')@M[:3,:3].T+M[:3,3];P=np.stack([P[:,1],-P[:,0],P[:,2]],1)
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
L=np.ptp(P[:,2]);P[:,2]-=P[:,2].min()
# the haft stood upright: a line through the middles of its rings
zs=np.linspace(.02,.32,31)*L;ring=lambda z:P[abs(P[:,2]-z)<.006*L];mid=np.array([(ring(z)[:,:2].min(0)+ring(z)[:,:2].max(0))/2 for z in zs]);A=[np.polyfit(zs,mid[:,i],1) for i in(0,1)];print('the haft leaned',[round(math.degrees(math.atan(q[0])),2) for q in A])
for i in(0,1):P[:,i]-=np.polyval(A[i],P[:,2])
r=np.hypot(P[:,0],P[:,1]);z=P[:,2]/L;prof=lambda u:np.median(r[abs(z-u)<.0022])if (abs(z-u)<.0022).any() else 9
us=np.arange(.02,.13,.001);pr=np.array([prof(u) for u in us]);print('rings',[(round(float(u),3),round(float(p/L),4)) for u,p in zip(us,pr)][::3])
# the middle of the grip lies in the groove under the knotted band, so that the two halves meet in the dark
g0=float(os.environ.get('GROOVE',0)) or us[np.argmin(np.where((us>.055)&(us<.075),pr,9))];k=HALF/(L*(1-g0));P*=k;P[:,2]-=g0*L*k;x,y,z=P.T;r=np.hypot(x,y)
le=np.median(r[(z>.10)&(z<.24)]);print('groove',round(float(g0),3),'scale',round(k,4),'leather',round(float(le*1000),1),'mm')
s=1+(FIST/le-1)*(1-ss(.30,.42,z));P[:,0]*=s;P[:,1]*=s;x,y,z=P.T
# ground thin: how far from the outline a point lies says how thick the iron may be there
S=2000;I=np.empty(len(o.data.loops),'i4');o.data.loops.foreach_get('vertex_index',I);I=I.reshape(-1,3);X0,Z0=-.5,0.;im=Image.new('1',(S,int(1.2*S)));d=ImageDraw.Draw(im);q=np.stack([(x-X0)*S,(z-Z0)*S],1)
for t in I:
 if z[t].min()>.35:d.polygon([tuple(q[i]) for i in t],fill=1)
m=np.asarray(im);di=nd.distance_transform_edt(m)/S;px=np.clip(q[:,0].astype(int),0,S-1);pz=np.clip(q[:,1].astype(int),0,m.shape[0]-1);e=nd.map_coordinates(di,[q[:,1],q[:,0]],order=1,mode='nearest')
H=np.zeros((m.shape[0]//8+1,S//8+1));np.maximum.at(H,(pz//8,px//8),abs(y));H=nd.maximum_filter(H,5);H=nd.gaussian_filter(H,1.5);h=np.maximum(nd.map_coordinates(H,[q[:,1]/8-.5,q[:,0]/8-.5],order=1,mode='nearest'),1e-4)
to=.0006+THICK*(1-np.exp(-e*KEEN/THICK));b=ss(.66,.76,z);f_=np.minimum(1,to/h);print('blade was',round(float(np.percentile(abs(y[z>.8]),98)*2000),1),'mm thick')
# the guard's claws keep their body and only lose their blunt rims
g=ss(.50,.56,z)*(1-b);c=np.minimum(1,(.0012+.9*e+.35*h*ss(0,.01,e))/h);P[:,1]=y*(1+b*(f_-1)+g*(c-1));print('is',round(float(np.percentile(abs(P[z>.8,1]),98)*2000),1))
o.data.vertices.foreach_set('co',P.astype('f4').ravel());o.data.update()
if 'custom_normal' in o.data.attributes:bpy.context.view_layer.objects.active=o;bpy.ops.mesh.customdata_custom_splitnormals_clear()
import bmesh;B=bmesh.new();B.from_mesh(o.data);bmesh.ops.bisect_plane(B,geom=B.verts[:]+B.edges[:]+B.faces[:],plane_co=(0,0,-.006),plane_no=(0,0,1),clear_inner=True);B.to_mesh(o.data);B.free()
print('from',P[z>0].min(0).round(3),'to',P.max(0).round(3));o.name='half';bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.export_scene.gltf(filepath=W+'/shape.glb',use_selection=True,export_image_format='AUTO')
