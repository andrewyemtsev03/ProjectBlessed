# high-detail version, step 6: imports the written files into an empty scene, reports, measures where the surface lies (compared with the browser version) and renders
# blender -b -P 25_verify.py -- low|hi [@path+rocks] <views...>      @path+rocks loads only those files with 2K textures; all of it at once takes about 23 GB
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..')
from common import *;sys.path.append(f'{W}/pylib');import json,place,glob,layout as LY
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
fresh();MODE,*VW=args();PART=[v[1:].split('+') for v in VW if v[0]=='@'];VW=[v for v in VW if v[0]!='@'];UO=os.path.normpath(HERE+'/../../../unreal/Source/shrine');fs=sorted(glob.glob(UO+'/*.gltf')) if MODE=='hi' else [f'{OUT}/{n}.glb' for n in('terrain','cliffs','rocks','snow_ice')];rep=[];tot=uq=0
if PART:guard(9);fs=[f for f in fs if any(p in os.path.basename(f) for p in PART[0])]
tri=lambda m:len(m.polygons)
for f in fs:
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f)
    if PART:
        for i in bpy.data.images:
            if i.size[0]>2048:i.scale(2048,2048)
    N=[o for o in set(bpy.data.objects)-b if o.type=='MESH'];u={o.data.name:o.data for o in N};pts=[o.matrix_world@Vector(c) for o in N for c in o.bound_box];r=lambda i,s=1:f'{min(s*p[i] for p in pts):.1f}..{max(s*p[i] for p in pts):.1f}';mats={s.material for o in N for s in o.material_slots if s.material}
    t=sum(tri(o.data) for o in N);q=sum(map(tri,u.values()));tot+=t;uq+=q;rep.append(f'{os.path.basename(f)}  {sum(os.path.getsize(x) for x in(f,f[:-5]+".bin") if os.path.exists(x))/1e6:.1f} MB  nodes {len(N)}  meshes {len(u)}  own triangles {q}  drawn {t}  x {r(0)}  y {r(2)}  z {r(1,-1)}  materials {sorted(m.name for m in mats)}  untextured {[m.name for m in mats if not any(n.type=="TEX_IMAGE" and n.image and n.image.size[0] for n in m.node_tree.nodes)]}  mirrored {sum(o.matrix_world.determinant()<0 for o in N)}')
rep.append(f'own triangles {uq}  drawn {tot}');print('REP','\nREP '.join(rep),flush=True)
if not PART:
  bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();sc=bpy.context.scene;D={}
  for n,e in(('layout',(2,21.94,20.59)),('start',(13.5,17,34)),('landing',(-6,21.94,17))):
      p=math.radians(48);F=Vector((0,math.cos(p),-math.sin(p)));U=Vector((0,math.sin(p),math.cos(p)));t=math.tan(math.radians(17));o=B(*e);a=np.full((94,167),np.nan)
      for j in range(94):
          for i in range(167):
              h=sc.ray_cast(dg,o,(F+Vector((1,0,0))*((i*10+5-836)/470.5*t)+U*((470.5-j*10-5)/470.5*t)).normalized())
              if h[0]:a[j,i]=(h[1]-o).length
      D[n]=a
  np.savez(f'{W}/hi/depth_{MODE}.npz',**D);J=json.load(open(OUT+'/anchors.json'));P=[('brazier',J['brazier']),('cold',J['cold_brazier']),*[(c['run'],p) for c in J['chains'] for p in c['posts'] if not p['on_bridge']],*[(w['name'],w) for w in J['waymarkers']],('hero',J['hero_start'])];g=[]
  for n,p in P:
      x,y,z=p['position'];h=sc.ray_cast(dg,B(x,y+1.2,z),Vector((0,0,-1)));g.append((n,round(h[1].z-y,3) if h[0] else None))
  print('ANCHORS surface above/below the anchor (m)',g)
  if MODE=='hi':
      open(HERE+'/renders/unreal-export-report.txt','w').write('\n'.join(rep))
      try:
          L=np.load(f'{W}/hi/depth_low.npz')
          for n in D:e=np.abs(D[n]-L[n]);print('COMPARE',n,'rays',e.size,'only one hits',int((np.isnan(D[n])!=np.isnan(L[n])).sum()),'median mm',round(float(np.nanmedian(e))*1000,1),'90%',round(float(np.nanpercentile(e,90))*1000,1),'more than 0.5 m',round(float(np.nanmean(e>.5))*100,2),'%')
      except FileNotFoundError:print('no low depths')
if VW:
    src=open(HERE+'/11_verify.py',encoding='utf8').read();a=['x'];exec(src[src.index("J=json.load"):src.index("for n in a[1:]")])
    S=bpy.context.scene;S.render.use_simplify=True;S.cycles.texture_limit_render='2048' if PART else '4096'
    if PART:S.cycles.device='CPU';S.cycles.denoising_use_gpu=False;S.render.threads_mode='FIXED';S.render.threads=18                    # leaves the graphics card to Unreal
    V.update(start=((13.5,17,34),None,48,34),cliff=((-10.5,-1.5,11.5),(-9.6,-4.6,2),0,40),tread=((9.6,-1.4,9.6),(8.9,-3.6,6.6),0,40))
    for n in VW:p,t,pi,fo=V[n];camera(p,t,pi,fo);shoot(f'{HERE}/renders/{"unreal" if MODE=="hi" else "browser_mesh"}_{n}.jpg',*((1672,941,64) if not PART else (1254,706,32)),X.get(n,2.0));print('SHOT',n,flush=True)
