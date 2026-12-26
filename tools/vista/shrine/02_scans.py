# Blender: turns one Poly Haven scan into light game meshes. The normal map is baked again from the full scan onto the light mesh.
# blender -b -P 02_scans.py -- <work> <asset> <texsize> <triangles near> [<triangles far>]
import bpy,sys,os
from mathutils import Vector
W,A,RES,TN,*TF=sys.argv[sys.argv.index('--')+1:]; RES=int(RES);TN=int(TN);TF=int(TF[0]) if TF else 0
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;S.render.engine='CYCLES'
p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices();S.cycles.device='GPU'
bpy.ops.import_scene.gltf(filepath=f'{W}/dl/{A}/{A}.gltf')
hi=[o for o in bpy.data.objects if o.type=='MESH']
os.makedirs(f'{W}/lib',exist_ok=True);os.makedirs(f'{W}/tex',exist_ok=True)
def act(o,sel=()):
    bpy.ops.object.select_all(action='DESELECT')
    for q in sel:q.select_set(True)
    o.select_set(True);bpy.context.view_layer.objects.active=o
def low(o,n,name):
    q=o.copy();q.data=o.data.copy();q.name=q.data.name=name;S.collection.objects.link(q);act(q)
    if len(q.data.polygons)>200000:   # first a coarse pass, much faster
        m=q.modifiers.new('d','DECIMATE');m.ratio=200000/len(q.data.polygons);bpy.ops.object.modifier_apply(modifier='d')
    m=q.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(q.data.polygons));m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    if q.data.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
    q.data.shade_smooth();return q
tot=sum(len(o.data.polygons) for o in hi)
for o in hi:
    act(o);bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.transform_apply()
    n=o.name.replace('_LOD0','').replace('drone_rock_02','namaqualand_cliff_02');o.name=n+'_HI'
    share=len(hi) if len(hi)>1 else 1
    act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=max(o.dimensions)*2e-6);bpy.ops.object.mode_set(mode='OBJECT')
    a=low(o,TN/share,n)
    o['low']=a.name
    if TF: low(a,TF/share,n+'_far')
img=bpy.data.images.new('n',RES,RES,float_buffer=False,is_data=True);img.generated_color=(.5,.5,1,1)
ao=bpy.data.images.new('ao',RES//2,RES//2,is_data=True);ao.generated_color=(1,1,1,1)
mat=bpy.data.materials.new('bake');mat.use_nodes=True;N=mat.node_tree.nodes;ti=N.new('ShaderNodeTexImage');ti.image=img;N.active=ti
S.render.bake.use_selected_to_active=True;S.render.bake.margin=12
pairs=[(o,bpy.data.objects[o['low']]) for o in hi]
for o,a in pairs:
    a['m']=o.data.materials[0].name;a.data.materials.clear();a.data.materials.append(mat)
    d=max(o.dimensions);S.render.bake.cage_extrusion=d*.012;S.render.bake.max_ray_distance=d*.03
    for q in bpy.data.objects:q.hide_render=q not in(o,a)
    act(a,(o,));S.cycles.samples=6;S.render.bake.use_clear=o is hi[0]
    ti.image=img;bpy.ops.object.bake(type='NORMAL')
    if len(hi)>1: ti.image=ao;S.cycles.samples=48;bpy.ops.object.bake(type='AO')
def save(i,f):
    i.filepath_raw=f;i.file_format='PNG';i.save()
save(img,f'{W}/tex/{A}_nor.png')
if len(hi)>1: save(ao,f'{W}/tex/{A}_ao.png')
for o in hi: bpy.data.objects.remove(o)
for o in list(bpy.data.objects):
    if o.type!='MESH': bpy.data.objects.remove(o);continue
    o.data.materials.clear();o.hide_render=False
    bb=[Vector(v) for v in o.bound_box];c=(sum(bb,Vector())/8);
    if TF==0:c.z=min(b.z for b in bb)
    for v in o.data.vertices:v.co-=c
    for k in list(o.keys()):del o[k]
    print('LIB',o.name,len(o.data.polygons),[round(x,2) for x in o.dimensions])
if A in('mountainside','namaqualand_cliff_02','coastal_cliff_02','rock_face_01','rock_face_02'):
    # the scans are open shells: fold the rim back into the mountain so no edge looks paper thin
    import bmesh
    from mathutils.kdtree import KDTree
    for o in bpy.data.objects:
        bm=bmesh.new();bm.from_mesh(o.data);uv=bm.loops.layers.uv.active;D=max(o.dimensions)*.075
        kd=KDTree(len(bm.verts));[kd.insert(v.co,v.index) for v in bm.verts];kd.balance();bm.verts.ensure_lookup_table()
        E=[e for e in bm.edges if len(e.link_faces)==1];bv={v for e in E for v in e.verts};nin={}
        for v in bv:                                                # which way is 'inside' at this rim vertex
            c=Vector();[c.__iadd__(f.calc_center_median()-v.co) for f in v.link_faces];nin[v]=c.normalized() if c.length>0 else Vector((0,0,0))
        for _ in range(8):nin={v:(d+sum((nin[e.other_vert(v)] for e in v.link_edges if len(e.link_faces)==1),Vector())).normalized() for v,d in nin.items()}
        R1,R2={},{}
        for v in bv:
            back=(-v.normal+Vector((0,1.2,0))).normalized();R1[v]=v.co+back*D*.35+nin[v]*D*.05-v.normal*0;R2[v]=v.co+back*D*1.2+nin[v]*D*.45
        nb={v:[e.other_vert(v) for e in v.link_edges if len(e.link_faces)==1] for v in bv}
        for R,n in((R1,3),(R2,14)):                                  # calm, even rings instead of spikes
            for _ in range(n):
                q={v:(R[v]*2+sum((R[w] for w in nb[v]),Vector()))/(2+len(nb[v])) for v in bv};R.update(q)
        R1={v:bm.verts.new(c) for v,c in R1.items()};R2={v:bm.verts.new(c) for v,c in R2.items()};new=[]
        for e in E:
            l=e.link_loops[0];a,b=l.vert,l.link_loop_next.vert
            for q in(((b,a,R2[a],R2[b]),) if o.name.endswith('_far') else ((b,a,R1[a],R1[b]),(R1[b],R1[a],R2[a],R2[b]))):
                try:f=bm.faces.new(q)
                except ValueError:continue
                f.smooth=True;f.material_index=0 if o.name.endswith('_far') else 1;f.normal_update();n=f.normal;k=max(range(3),key=lambda i:abs(n[i]))      # straight-on projection. near scans get a clean rock material here, far ones reuse their own to save draw calls
                for l2 in f.loops:c=l2.vert.co;l2[uv].uv=((c.y,c.z),(c.x,c.z),(c.x,c.y))[k];l2[uv].uv/=3.4
        bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>3]);[bm.verts.remove(v) for v in list(bm.verts) if not v.link_faces];bm.to_mesh(o.data);bm.free();print('LIB rim',o.name,len(E),'->',len(o.data.polygons))
bpy.ops.outliner.orphans_purge(do_recursive=True)
bpy.ops.wm.save_as_mainfile(filepath=f'{W}/lib/{A}.blend')
