# puts the whole shrine together. Placements live in place.py
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *;import bmesh,importlib
sys.path.append(f'{W}/pylib');import layout as LY
fresh();R=load_lib();EXP=coll('EXPORT');PH=coll('placeholders');CUT={}
for a in('terrain','cliffs','rocks','snow_ice'):CUT[a]=coll(a,EXP)
def mesh(name,v,f,smooth=True):
    m=bpy.data.meshes.new(name);m.from_pydata([],[],[]) ;m.vertices.add(len(v));m.vertices.foreach_set('co',np.asarray(v,np.float32).ravel());f=np.asarray(f,np.int32);k=f.shape[1];m.loops.add(f.size);m.loops.foreach_set('vertex_index',f.ravel());m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(0,f.size,k));m.update(calc_edges=True);m.validate()
    if smooth:m.shade_smooth()
    return m
def deci(m,n):
    o=bpy.data.objects.new('t',m);bpy.context.scene.collection.objects.link(o);t=sum(len(p.vertices)-2 for p in m.polygons);d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,n/t);d.use_collapse_triangulate=True
    q=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);q.name=m.name;q.shade_smooth();return q
def setuv(m,fn):
    co=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',co);co=co.reshape(-1,3);lv=np.empty(len(m.loops),np.int32);m.loops.foreach_get('vertex_index',lv);u=fn(co[lv],lv)
    for l in list(m.uv_layers):m.uv_layers.remove(l)
    m.uv_layers.new(name='UVMap').data.foreach_set('uv',u.astype(np.float32).ravel())
def grid(name,h,xs,zs,keep,n,mat):
    X,Z=np.meshgrid(xs,zs);v=np.stack([X,-Z,h],-1).reshape(-1,3);r,c=h.shape;i=np.arange(r*c).reshape(r,c);q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4)
    k=(keep[:-1,:-1]&keep[1:,1:]&keep[1:,:-1]&keep[:-1,1:]).ravel();m=deci(mesh(name,v,q[k]),n);m.materials.append(mat);return m
# ground with its own unique textures
for n,t in(('ground_path',42000),('ground_shrine',12000)):
    d=np.load(f'{W}/tex/{n}.npz');L,x0,z0=float(d['L']),float(d['x0']),float(d['z0']);h=d['h'];r=h.shape[0];px=(np.linspace(0,1,r))*L
    m=grid(n,h,x0+px,z0+px,d['keep']>-.3,t,pbr(n,f'{W}/tex/{n}_col.png',f'{W}/tex/{n}_nor.png',f'{W}/tex/{n}_orm.png'));setuv(m,lambda c,_:np.stack([(c[:,0]-x0)/L,1-(-c[:,1]-z0)/L],-1));CUT['terrain'].objects.link(bpy.data.objects.new(n,m))
d=np.load(f'{W}/tex/ground_outer.npz');h=d['h']-.05;X,Z=np.meshgrid(d['x'],d['z']);k=(d['edge']>-.35)&~((X>1.1)&(X<17.5)&(Z>.7)&(Z<17.1))
rm=pbr('rock_core',f'{W}/tex/tile_rock_col.png',f'{W}/tex/tile_rock_nor.png',f'{W}/tex/tile_rock_orm.png',vcol=True);sm=pbr('soil_outer',f'{W}/tex/tile_soil_col.png',f'{W}/tex/tile_soil_nor.png',f'{W}/tex/tile_soil_orm.png')
m=grid('ground_outer',h,d['x'],d['z'],k,8000,sm);setuv(m,lambda c,_:np.stack([c[:,0],c[:,1]],-1)/3.0);CUT['terrain'].objects.link(bpy.data.objects.new('ground_outer',m))
def boxuv(c,lv):
    t=c.reshape(-1,3,3);n=np.abs(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]));a=n.argmax(1);u=np.where((a==0)[:,None,None],t[:,:,[1,2]],np.where((a==1)[:,None,None],t[:,:,[0,2]],t[:,:,[0,1]]));return u.reshape(-1,2)/3.4
for n,t in(('shrine',12000),('path',8000),('far',8000)):
    d=np.load(f'{W}/tex/core_{n}.npz');v=d['v'];m=deci(mesh('core_'+n,np.stack([v[:,0],-v[:,2],v[:,1]],-1),d['f']),t)
    a=np.empty(len(m.vertices)*3);m.vertices.foreach_get('co',a);b=np.empty(len(m.vertices)*3);m.vertices.foreach_get('normal',b)
    if (a.reshape(-1,3)*b.reshape(-1,3))[:,2].mean()<0 and False:m.flip_normals()
    setuv(m,boxuv);m.materials.append(rm);c=m.color_attributes.new('Color','BYTE_COLOR','POINT');co=a.reshape(-1,3);g=.78+.16*np.sin(co[:,0]*.7+co[:,2]*.9)+.12*np.sin(co[:,1]*1.1-co[:,2]*.5);g=np.clip(g,.45,1);c.data.foreach_set('color_srgb',np.stack([g,g,g,g*0+1],-1).astype(np.float32).ravel());CUT['cliffs'].objects.link(bpy.data.objects.new('core_'+n,m))
with bpy.data.libraries.load(f'{W}/lib/stones.blend') as (s_,d_):d_.objects=list(s_.objects)
sm=pbr('stones',f'{W}/tex/stones_col.png',f'{W}/tex/stones_nor.png',f'{W}/tex/stones_orm.png')
for o in d_.objects:o.data.materials.clear();o.data.materials.append(sm);CUT['terrain'].objects.link(o)
x=np.arange(-40,64,2.);z=np.arange(-60,36,2.);X,Z=np.meshgrid(x,z);h=-42+2.2*np.sin(X*.31+Z*.17)+1.7*np.sin(Z*.43-X*.12)+np.random.default_rng(1).normal(0,.7,X.shape);m=grid('core_floor',h,x,z,X<1e9,4000,rm);setuv(m,lambda c,_:c[:,:2]/3.4);c=m.color_attributes.new('Color','BYTE_COLOR','POINT');c.data.foreach_set('color_srgb',np.full(len(m.vertices)*4,.6,np.float32));CUT['cliffs'].objects.link(bpy.data.objects.new('core_floor',m))
import place,snow;TA=place.build(R,CUT,PH);snow.build(TA,CUT)
c={}
for k,co in CUT.items():c[k]=sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in co.objects)
print('TRIS',c,sum(c.values()),'objects',{k:len(v.objects) for k,v in CUT.items()})
bluehour(fire=((-7.35,1.25,-5.0),420));bpy.ops.wm.save_as_mainfile(filepath=f'{W}/scene.blend',compress=False)

# the committed source file: same scene with small preview textures packed in
for i in bpy.data.images:
    f=f'{W}/prev/'+os.path.basename(bpy.path.abspath(i.filepath)).replace('.png','.jpg')
    if os.path.exists(f):i.filepath=f;i.reload();i.pack()
bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=f'{HERE}/shrine_terrain.blend',compress=True)
