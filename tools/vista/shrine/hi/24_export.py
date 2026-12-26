# high-detail version, step 5: the browser scene's placements with the dense meshes, written to unreal/Source/shrine/ as .gltf + .bin sharing one textures folder
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..')
from common import *;sys.path.append(f'{W}/pylib');import json,shutil,types,importlib,place
UO=os.path.normpath(HERE+'/../../../unreal/Source/shrine');TX=UO+'/textures';ONLY=args()
bpy.ops.wm.open_mainfile(filepath=f'{W}/scene.blend');low={c:list(bpy.data.collections[c].objects) for c in('terrain','cliffs','rocks','snow_ice')};bpy.context.view_layer.update()
base=lambda s:s.split('.')[0];world={o.name:o.matrix_world.copy() for c in low.values() for o in c};src={o.name:base(o.data.name) for c in low.values() for o in c}
# loose stones: laid again with the same seed, this time remembering each one
R=load_lib();dummy=bpy.data.collections.new('d');keep_=[o for c in('terrain','cliffs','rocks') for o in low[c] if not o.name.startswith(('far','core_far','scatter'))]
T=place.bvh([o for c in('terrain','cliffs') for o in low[c] if o.name.startswith(('ground','core_path','core_shrine'))]);TA=place.bvh([o for c in('terrain','cliffs','rocks') for o in low[c] if not o.name.startswith(('far','scatter'))]);place.scatter(R,{'rocks':dummy},T,TA)
for o in dummy.objects:
    m=next(x for x in low['rocks'] if base(x.name)==base(o.name));a=np.array([v.co[:] for v in o.data.vertices]);b=np.array([v.co[:] for v in m.data.vertices]);print('SCATTER same as the browser scene',o.name,a.shape==b.shape and float(np.abs(a-b).max())<1e-4)
# dense meshes and materials
def mat(n,t=None,**k):
    x=bpy.data.materials.get(n)
    if x:x.name='old_'+n
    return pbr(n,*( [f'{TX}/{t}_{s}.jpg' for s in('col','nor','orm')] if t else []),**k)
MT={a:mat('rock_'+a,a) for a in SCANS};rim=mat('rock_rim','tile_rock');core=mat('rock_core','tile_rock',vcol=True);MG={n:mat(n,n) for n in('ground_path','ground_shrine','stones_stairs','stones_floor')};soil=mat('soil_outer','tile_soil')
H={};DL={}
for a in SCANS:
    with bpy.data.libraries.load(f'{W}/hi/{a}.blend') as(s,d):N_=list(s.objects);d.objects=list(N_)
    for n,o in zip(N_,d.objects):
        ix=np.zeros(len(o.data.polygons),np.int32);o.data.polygons.foreach_get('material_index',ix);o.data.materials.clear();o.data.materials.append(MT[a])
        if ix.max()>0:o.data.materials.append(rim);o.data.polygons.foreach_set('material_index',ix)
        H[n]=o.data;DL[n]=Vector(o['delta'])
with bpy.data.libraries.load(f'{W}/hi/stones.blend') as(s,d):N_=list(s.objects);d.objects=list(N_)
for n,o in zip(N_,d.objects):o.data.materials.clear();o.data.materials.append(MG['stones_stairs' if 'stairs' in n else 'stones_floor']);H[n]=o.data
def deci(m,n):
    t=sum(len(p.vertices)-2 for p in m.polygons)
    o=bpy.data.objects.new('t',m);bpy.context.scene.collection.objects.link(o);d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,n/t);d.use_collapse_triangulate=True;q=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);q.shade_smooth();return q
def mesh(v,f):
    m=bpy.data.meshes.new('m');f=np.asarray(f,np.int32);k=f.shape[1];m.vertices.add(len(v));m.vertices.foreach_set('co',np.asarray(v,np.float32).ravel());m.loops.add(f.size);m.loops.foreach_set('vertex_index',f.ravel());m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype=np.int32));m.update(calc_edges=True);m.shade_smooth();return m
def setuv(m,fn):
    co=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',co);co=co.reshape(-1,3);lv=np.empty(len(m.loops),np.int32);m.loops.foreach_get('vertex_index',lv)
    for l in list(m.uv_layers):m.uv_layers.remove(l)
    m.uv_layers.new(name='UVMap').data.foreach_set('uv',fn(co[lv]).astype(np.float32).ravel())
def grid(h,xs,zs,keep,n):
    X,Z=np.meshgrid(xs,zs);v=np.stack([X,-Z,h],-1).reshape(-1,3);r,c=h.shape;i=np.arange(r*c).reshape(r,c);q=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4);q=q[(keep[:-1,:-1]&keep[1:,1:]&keep[1:,:-1]&keep[:-1,1:]).ravel()];u,iv=np.unique(q,return_inverse=True);return deci(mesh(v[u],iv.reshape(-1,4)),n)
for n,t in(('ground_path',1500000),('ground_shrine',850000)):
    d=np.load(f'{W}/tex/hi_{n}.npz');L,x0,z0=float(d['L']),float(d['x0']),float(d['z0']);h=d['h'];px=np.linspace(0,1,h.shape[0])*L;m=grid(h,x0+px,z0+px,d['keep']>-.3,t);setuv(m,lambda c:np.stack([(c[:,0]-x0)/L,1-(-c[:,1]-z0)/L],-1));m.materials.append(MG[n]);H[n]=m
d=np.load(f'{W}/hi/ground_outer.npz');X,Z=np.meshgrid(d['x'],d['z']);m=grid(d['h']-.05,d['x'],d['z'],(d['edge']>-.35)&~((X>1.1)&(X<17.5)&(Z>.7)&(Z<17.1)),800000);setuv(m,lambda c:c[:,:2]/3.0);m.materials.append(soil);H['ground_outer']=m
def boxuv(c):
    t=c.reshape(-1,3,3);a=np.abs(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])).argmax(1);return np.where((a==0)[:,None,None],t[:,:,[1,2]],np.where((a==1)[:,None,None],t[:,:,[0,2]],t[:,:,[0,1]])).reshape(-1,2)/3.4
for n,t in(('core_shrine',850000),('core_path',700000),('core_far',400000),('core_floor',200000)):
    d=np.load(f'{W}/hi/{n}.npz')
    if 'v' in d:v=d['v'];m=deci(mesh(np.stack([v[:,0],-v[:,2],v[:,1]],-1),d['f']),t);setuv(m,boxuv)
    else:m=grid(d['h'],d['x'],d['z'],d['h']<1e9,t);setuv(m,lambda c:c[:,:2]/3.4)
    co=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',co);co=co.reshape(-1,3);g=np.clip(.78+.16*np.sin(co[:,0]*.7+co[:,2]*.9)+.12*np.sin(co[:,1]*1.1-co[:,2]*.5),.45,1) if 'v' in d else np.full(len(co),.6);m.color_attributes.new('Color','BYTE_COLOR','POINT').data.foreach_set('color_srgb',np.stack([g,g,g,g*0+1],-1).astype(np.float32).ravel());m.materials.append(core);H[n]=m
# snow and ice again without reduction, drifts smoothed twice
code=open(HERE+'/snow.py',encoding='utf8').read().replace('max(.02,rad*.30)','max(.013,rad*.24)');sn=types.ModuleType('snow_hi');exec(compile(code,'snow','exec'),sn.__dict__);sn.deci=lambda m,n:m
for n in('snow_drift','ice'):
    if bpy.data.materials.get(n):bpy.data.materials[n].name='old_'+n
SI=bpy.data.collections.new('si');bpy.context.scene.collection.children.link(SI);TS=place.bvh([o for c in('terrain','cliffs','rocks') for o in low[c]]);sn.drifts(TS,SI,place.bvh([o for o in low['terrain'] if o.name.startswith('ground')]));sn.ice(TS,SI)
for o in list(SI.objects):
    if o.name.startswith('drift'):
        s=o.modifiers.new('s','SUBSURF');s.levels=2;q=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));o.modifiers.clear();co=np.empty(len(q.vertices)*3,np.float32);q.vertices.foreach_get('co',co);co=co.reshape(-1,3);x,y=co[:,0],co[:,1]
        co[:,2]+=.004*np.sin(x*21+2.2*np.sin(y*3.1)+1.3*np.sin(x*4.7))*np.sin(y*2.3+x*1.1)+.0025*np.sin(y*47+3*np.sin(x*6.3));q.vertices.foreach_set('co',co.ravel());q.update();q.shade_smooth();q.materials.clear();q.materials.append(bpy.data.materials['snow_drift']);o.data=q
    H[base(o.name)]=o.data
# nodes
NODES=[]
def node(name,me,M,f):me.name=me.name.replace('_farhi','_far').replace('_hi','') if False else me.name;NODES.append((name,me,M,f))
I4=Matrix.Identity(4)
for n in('ground_path','ground_outer'):node(n,H[n],I4,'shrine_path_ground')
node('stairs_path',H['stairs_path'],I4,'shrine_path_stairs')
for n in('ground_shrine','stairs_shrine'):node(n,H[n],I4,'shrine_landing_ground')
for n in('flagstones','masonry'):node(n,H[n],I4,'shrine_landing_stones')
for n in('core_shrine','core_path','core_floor'):node(n,H[n],I4,'shrine_crevasse_core')
node('core_far',H['core_far'],I4,'shrine_far_cliffs')
for o in low['cliffs']:
    s=src[o.name]
    if s.startswith('core'):continue
    if o.name.startswith('far_'):node(o.name,H[s.replace('_far','')+'_farhi'],world[o.name],'shrine_far_cliffs')
    else:
        k=s.replace('_far','');node(o.name,H[k+'_hi'],world[o.name]@Matrix.Translation(DL[k+'_hi']) if s.endswith('_far') else world[o.name],{'mountainside':'shrine_crevasse_mountainside','namaqualand_cliff_02':'shrine_crevasse_strata'}.get(k,'shrine_crevasse_ledges'))
for o in low['rocks']:
    if not o.name.startswith('scatter'):node(o.name,H[src[o.name]+'_hi'],world[o.name],'shrine_rocks')
for i,(n,M) in enumerate(place.SCAT):node(f'stone_{i:03d}',H[base(n)+'_hi'],M,'shrine_rocks')
want={o.name for o in low['snow_ice']};got={base(o.name) for o in SI.objects};print('snow and ice names same as browser:',want==got,want^got)
for o in SI.objects:node(base(o.name),o.data,I4,'shrine_snow_ice')
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
for c in list(bpy.data.collections):bpy.data.collections.remove(c)
for m in {id(m):m for _,m,_,_ in NODES}.values():m.name=next(k for k,v in H.items() if v==m)
FI={}
for n,me,M,f in NODES:o=bpy.data.objects.new(n,me);o.matrix_world=M;coll(f).objects.link(o);FI.setdefault(f,[]).append(o)
bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=f'{W}/hi/scene_hi.blend')
for f,L in FI.items():
    if ONLY and f not in ONLY:continue
    bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in L]
    bpy.ops.export_scene.gltf(filepath=f'{UO}/{f}.gltf',export_format='GLTF_SEPARATE',use_selection=True,export_yup=True,export_apply=False,export_image_format='AUTO',export_keep_originals=True,export_animations=False,export_skins=False,export_morph=False,export_cameras=False,export_lights=False,export_extras=False,export_vertex_color='MATERIAL',export_unused_images=False)
    u={o.data.name:o.data for o in L};print('FILE',f,len(L),'nodes',len(u),'meshes',sum(len(p.vertices)-2 for m in u.values() for p in m.polygons),'unique triangles',sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in L) if len(L)<30 else '', 'MB',round(os.path.getsize(f'{UO}/{f}.bin')/1e6,1),flush=True)
shutil.copy(OUT+'/anchors.json',UO+'/anchors.json')
