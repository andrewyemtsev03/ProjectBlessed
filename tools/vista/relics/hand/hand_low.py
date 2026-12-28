# The hand of an arm as even four-sided faces that can bend: python hand_low.py thin.glb hi.npz arms.json key out.npz   (Blender as a module, no window; no graphics card)
#   thin.glb: thin.mjs, about 200 000 triangles. Writes points (metres, in the arm's own place), faces; the ring where it was cut stays open
import bpy,sys,json,os,numpy as np,bmesh
f,hi,cfg,key,out=sys.argv[1:6];A=json.load(open(cfg))[key];h=np.load(hi);bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=os.path.abspath(f));o=[o for o in bpy.context.scene.objects if o.type=='MESH'][0]
n=len(o.data.vertices);a=np.empty(n*3,'f4');o.data.vertices.foreach_get('co',a);M=np.array(o.matrix_world);a=a.reshape(-1,3)@M[:3,:3].T+M[:3,3];a=np.stack([a[:,0],a[:,2],-a[:,1]],1)           # Blender's up to Y up
P=np.stack([-a[:,2],a[:,1],a[:,0]],1);lo,hh=h['lo'],h['hi'];P=(P-[(lo[0]+hh[0])/2,lo[1],(lo[2]+hh[2])/2])*h['k']
s=A['hand']['scale'];P=P*s;P[:,1]+=A['tip']-s;c=A['hand'].get('off',[0,0]);P[:,0]+=c[0];P[:,2]+=c[1]
o.parent=None;o.matrix_world.identity();o.data.vertices.foreach_set('co',P.astype('f4').ravel());o.data.update();V=bpy.context.view_layer;V.objects.active=o;o.select_set(True)
src=o.copy();src.data=o.data.copy();bpy.context.scene.collection.objects.link(src);src.select_set(False)
b=bmesh.new();b.from_mesh(o.data);bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,A['join']-.12,0),plane_no=(0,1,0),clear_inner=True);e=[e for e in b.edges if e.is_boundary];bmesh.ops.holes_fill(b,edges=e,sides=0);bmesh.ops.triangulate(b,faces=b.faces[:]);b.to_mesh(o.data);b.free()
if A["hand"].get("thin"):      # claws are too fine for even faces: its own surface, thinned where it is flat
 b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts[:],dist=2e-4);e=[e for e in b.edges if e.is_boundary];print("open before",len(e));bmesh.ops.holes_fill(b,edges=e,sides=40);bmesh.ops.triangulate(b,faces=b.faces[:]);b.to_mesh(o.data);b.free();m=o.modifiers.new("d","DECIMATE");m.ratio=A["hand"]["thin"]/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier="d")
else:
 cut=o.data.copy();T0=A['hand']['quads']
 for vx in [A['hand'].get('voxel',.016),.015,.0175,.019,.014,.021,.0235,.026]:        # it gives up where two voxels only touch at an edge: another grid, another chance
  o.data=cut.copy();o.data.remesh_voxel_size=vx;o.data.remesh_voxel_adaptivity=0;bpy.ops.object.voxel_remesh();b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts[:],dist=vx*.12);bmesh.ops.dissolve_degenerate(b,edges=b.edges[:],dist=vx*.02);bad=[e for e in b.edges if not e.is_manifold];
  for _ in range(4):
   if not bad:break
   vs={v for e in bad for v in e.verts};bmesh.ops.delete(b,geom=list({f for v in vs for f in v.link_faces}),context='FACES');bmesh.ops.delete(b,geom=[v for v in b.verts if not v.link_faces],context='VERTS');bmesh.ops.holes_fill(b,edges=[e for e in b.edges if e.is_boundary],sides=0);bad=[e for e in b.edges if not e.is_manifold]
  bmesh.ops.triangulate(b,faces=[f for f in b.faces if len(f.verts)>4]);bmesh.ops.recalc_face_normals(b,faces=b.faces[:]);b.to_mesh(o.data);b.free()
  r=bpy.ops.object.quadriflow_remesh(mode='FACES',target_faces=T0,use_mesh_symmetry=False,use_preserve_sharp=False,use_preserve_boundary=False,smooth_normals=False,seed=3);print('voxel',vx,'left open',len(bad),r,len(o.data.polygons),flush=True)
  if 'FINISHED' in r:break
 else:raise SystemExit('no quads')
 m=o.modifiers.new('w','SHRINKWRAP');m.target=src;m.wrap_method='NEAREST_SURFACEPOINT';bpy.ops.object.modifier_apply(modifier='w')
b=bmesh.new();b.from_mesh(o.data);bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,A['join'],0),plane_no=(0,1,0),clear_inner=True);bmesh.ops.triangulate(b,faces=b.faces[:],quad_method='SHORT_EDGE');b.verts.ensure_lookup_table()
# only the one piece
seen=set();best=[]
for v in b.verts:
 if v.index in seen:continue
 st=[v];seen.add(v.index);g=[]
 while st:
  q=st.pop();g.append(q)
  for e in q.link_edges:
   w=e.other_vert(q)
   if w.index not in seen:seen.add(w.index);st.append(w)
 if len(g)>len(best):best=g
k=set(v.index for v in best);bmesh.ops.delete(b,geom=[v for v in b.verts if v.index not in k],context='VERTS');b.verts.index_update()
P=np.array([v.co[:] for v in b.verts],'f4');F=np.array([[v.index for v in f.verts] for f in b.faces],'i4');q=P-P.mean(0)
if np.einsum('ij,ij->',np.cross(q[F[:,0]],q[F[:,1]]),q[F[:,2]])<0:F=F[:,::-1].copy();print('turned outside out')
np.savez(out,P=P,F=F);print('hand',len(P),'points',len(F),'triangles; open edges',sum(e.is_boundary for e in b.edges))
