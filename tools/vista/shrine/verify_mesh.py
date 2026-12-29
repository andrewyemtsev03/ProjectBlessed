# Browser mesh inspection: blender -b -P verify_mesh.py -- [@terrain+rocks] <views...>
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *;sys.path.append(f'{W}/pylib');import json,place,layout as LY
def guard(limit):
    """ends this run before it can crowd out the other programs on the PC"""
    import ctypes,threading,time
    class C(ctypes.Structure):_fields_=[('cb',ctypes.c_ulong),('pf',ctypes.c_ulong)]+[(n,ctypes.c_size_t) for n in('pw','ws','a','b','c','d','page','ppage')]
    k=ctypes.WinDLL('kernel32');k.GetCurrentProcess.restype=ctypes.c_void_p;f=k.K32GetProcessMemoryInfo;f.argtypes=[ctypes.c_void_p,ctypes.c_void_p,ctypes.c_ulong]
    def run():
        top=0
        while True:
            c=C();c.cb=ctypes.sizeof(c);f(k.GetCurrentProcess(),ctypes.byref(c),c.cb);m=c.page/2**30
            if m>top+1:top=m;print(f'MEM {m:.1f} GB',flush=True)
            if m>limit:print('STOPPED over',limit,'GB',flush=True);os._exit(3)
            time.sleep(.3)
    threading.Thread(target=run,daemon=True).start()
fresh();VW=args();PART=[v[1:].split('+') for v in VW if v[0]=='@'];VW=[v for v in VW if v[0]!='@'];fs=[f'{OUT}/{n}.glb' for n in('terrain','cliffs','rocks','snow_ice')];rep=[];tot=uq=0
if PART:guard(9);fs=[f for f in fs if any(p in os.path.basename(f) for p in PART[0])]
tri=lambda m:len(m.polygons)
for f in fs:
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f)
    if PART:
        for i in bpy.data.images:
            if i.size[0]>2048:i.scale(2048,2048)
    N=[o for o in set(bpy.data.objects)-b if o.type=='MESH'];u={o.data.name:o.data for o in N};pts=[o.matrix_world@Vector(c) for o in N for c in o.bound_box];r=lambda i,s=1:f'{min(s*p[i] for p in pts):.1f}..{max(s*p[i] for p in pts):.1f}';mats={s.material for o in N for s in o.material_slots if s.material}
    t=sum(tri(o.data) for o in N);q=sum(map(tri,u.values()));tot+=t;uq+=q;rep.append(f'{os.path.basename(f)}  {os.path.getsize(f)/1e6:.1f} MB  nodes {len(N)}  meshes {len(u)}  own triangles {q}  drawn {t}  x {r(0)}  y {r(2)}  z {r(1,-1)}  materials {sorted(m.name for m in mats)}  untextured {[m.name for m in mats if not any(n.type=="TEX_IMAGE" and n.image and n.image.size[0] for n in m.node_tree.nodes)]}  mirrored {sum(o.matrix_world.determinant()<0 for o in N)}')
rep.append(f'own triangles {uq}  drawn {tot}');print('REP','\nREP '.join(rep),flush=True)
if not PART:
  bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();sc=bpy.context.scene
  J=json.load(open(OUT+'/anchors.json'));P=[('brazier',J['brazier']),('cold',J['cold_brazier']),*[(c['run'],p) for c in J['chains'] for p in c['posts'] if not p['on_bridge']],*[(w['name'],w) for w in J['waymarkers']],('hero',J['hero_start'])];g=[]
  for n,p in P:
      x,y,z=p['position'];h=sc.ray_cast(dg,B(x,y+1.2,z),Vector((0,0,-1)));g.append((n,round(h[1].z-y,3) if h[0] else None))
  print('ANCHORS surface above/below the anchor (m)',g)
if VW:
    src=open(HERE+'/11_verify.py',encoding='utf8').read();a=['x'];exec(src[src.index("J=json.load"):src.index("for n in a[1:]")])
    S=bpy.context.scene;S.render.use_simplify=True;S.cycles.texture_limit_render='2048' if PART else '4096'
    if PART:S.cycles.device='CPU';S.cycles.denoising_use_gpu=False;S.render.threads_mode='FIXED';S.render.threads=18
    V.update(start=((13.5,17,34),None,48,34),cliff=((-10.5,-1.5,11.5),(-9.6,-4.6,2),0,40),tread=((9.6,-1.4,9.6),(8.9,-3.6,6.6),0,40))
    for n in VW:p,t,pi,fo=V[n];camera(p,t,pi,fo);shoot(f'{HERE}/renders/browser_mesh_{n}.jpg',*((1672,941,64) if not PART else (1254,706,32)),X.get(n,2.0));print('SHOT',n,flush=True)
