# What no eye can ever see goes: behind the feathers, inside, under the blade.   python hide.py in.glb out.glb
import bpy,sys,os,bmesh,numpy as np;from mathutils import Vector;from mathutils.bvhtree import BVHTree
f,t=map(os.path.abspath,sys.argv[1:3]);bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f);o=[o for o in bpy.context.scene.objects if o.type=='MESH'][0];b=bmesh.new();b.from_mesh(o.data);b.transform(o.matrix_world);bmesh.ops.remove_doubles(b,verts=b.verts[:],dist=1e-6);b.faces.ensure_lookup_table();b.verts.index_update()
V=[v.co.copy() for v in b.verts];F=[[v.index for v in q.verts] for q in b.faces];PX=1.15/1876
for s in(-1,1):# the blade as a plain thin slab
 L=[]
 for v,w in((900,80),(1150,110),(1190,100),(1240,74),(1290,56),(1340,36)):L.append(len(V));V+=[Vector((-w*PX,s*.0065,(1984-v)*PX)),Vector((w*PX,s*.0065,(1984-v)*PX))]
 F+=[[i,i+1,j+1,j] for i,j in zip(L,L[1:])]
V+=[Vector((x*.03,y*.03,-.006)) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];F.append([len(V)-4+i for i in range(4)])# the other half closes the ring
T=BVHTree.FromPolygons(V,F);n=90;i=np.arange(n)+.5;ph=np.arccos(1-2*i/n);th=np.pi*(1+5**.5)*i;R=[Vector(v) for v in np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],1)];seen=np.zeros(len(b.faces),int)
for q in b.faces:
 N=q.normal;v=[w.co for w in q.verts];c=q.calc_center_median()
 for p in(c,c*.4+v[0]*.6,c*.4+v[1]*.6,c*.4+v[2]*.6):
  seen[q.index]+=sum(1 for r in R[::2] if r.dot(N)>.05 and T.ray_cast(p+N*2e-5,r,1.)[0] is None)
  if seen[q.index]>3:break
bad=seen<=1
for _ in range(2):# no pinholes: whatever has two seen neighbours stays
 for q in b.faces:
  if bad[q.index] and sum(1 for e in q.edges for g in e.link_faces if g is not q and not bad[g.index])>=2:bad[q.index]=False
print('faces',len(b.faces),'unseen',bad.sum());bmesh.ops.delete(b,geom=[q for q in b.faces if bad[q.index]],context='FACES');b.to_mesh(o.data);o.parent=None;o.matrix_world.identity();bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.export_scene.gltf(filepath=t,use_selection=True)
