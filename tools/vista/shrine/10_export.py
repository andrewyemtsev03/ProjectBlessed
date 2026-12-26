# writes the .glb files, walk.glb and a contents report
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.append(os.environ['W']+'/pylib')
from common import *;import layout as LY,json
bpy.ops.wm.open_mainfile(filepath=f'{W}/scene.blend')
for i in bpy.data.images:
    f=f'{W}/webp/'+os.path.basename(bpy.path.abspath(i.filepath)).replace('.png','.webp')
    if os.path.exists(f):i.filepath=f;i.reload()
def out(objs,f,**k):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{f}',export_format='GLB',use_selection=True,export_yup=True,export_apply=False,export_image_format='AUTO',export_animations=False,export_skins=False,export_morph=False,export_cameras=False,export_lights=False,export_extras=False,export_vertex_color='MATERIAL',**k)
for c in('terrain','cliffs','rocks','snow_ice'):out(list(bpy.data.collections[c].objects),c+'.glb')
# walkable surface
V=[];F=[]
def add(P,f):k=len(V);V.extend(P);F.extend([tuple(k+i for i in q) for q in f])
strip=[(0,0.0,1.5),(.9,0.0,1.45)]+[(float((LY.STEP_S[i]+LY.STEP_S[i-1])/2),float(LY.STEP_Y[i]),1.4) for i in range(1,len(LY.STEP_S))]+[(17.2,float(LY.END_Y)-.18,1.5),(20.5,float(LY.END_Y)-.33,1.6)]
P=[]
for s,y,w in strip:
    p,t=LY.path_at(s);P+=[(p[0]-t[1]*w,y,p[1]+t[0]*w),(p[0]+t[1]*w,y,p[1]-t[0]*w)]
add(P,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(len(strip)-1)])
T=__import__('place');G=T.bvh([o for o in bpy.data.collections['terrain'].objects])
p0,_=LY.path_at(5.6);p1,_=LY.path_at(8.4);sh=[(10.35,4.95),(11.35,4.5),(12.0,6.3),(11.5,7.4),(11.0,6.75)];add([(x,T.down(G,x,z),z) for x,z in sh]+[],[tuple(range(5))])
q=[LY.br(a,n) for a,n in((-4.55,-1.5),(4.55,-1.5),(4.55,1.5),(-4.55,1.5))];add([(x,0,z) for x,z in q],[(0,1,2,3)])
def poly(P,y):
    from mathutils.geometry import tessellate_polygon;v=[(float(a),float(y),float(b)) for a,b in P];add(v,[t for t in tessellate_polygon([[Vector((a,b,0)) for a,_,b in v]])])
poly(LY.LANDING,0);poly(LY.LEDGE,-LY.ST_DROP)
n=LY.near;add([(*(lambda q:(q[0],y,q[1]))(n(t,o)),) for t,y in((LY.ST1+.1,0),(LY.ST0+.25,-LY.ST_DROP+.1),(LY.ST0-.05,-LY.ST_DROP)) for o in(0,LY.STW)],[(0,1,3,2),(2,3,5,4)])
m=bpy.data.meshes.new('walk');m.from_pydata([B(*map(float,v)) for v in V],[],F);m.update()
import bmesh;bm=bmesh.new();bm.from_mesh(m);[f.normal_flip() for f in bm.faces if f.normal.z<0];bmesh.ops.triangulate(bm,faces=bm.faces[:]);bm.to_mesh(m);bm.free()
w=bpy.data.objects.new('walk',m);bpy.context.scene.collection.objects.link(w);print('WALK tris',len(m.polygons),'lowest',min(v.co.z for v in m.vertices));bpy.data.materials.new('walk');out([w],'walk.glb')
