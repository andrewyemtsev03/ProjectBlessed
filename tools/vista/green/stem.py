# The stem of the tree fern on a shape that is cheap to repeat. The sculpt's hundred thousand root hairs do not let themselves be thinned, so its foot and its shaft are taken off as on a lathe: rays from outside say how far out the sculpt stands at every step of turn and height, and its colour, lean and roughness are baked onto that (Blender, no window).
#   python stem.py <raw folder of the sculpt (raw.mjs)> <out folder>      stem.json (P N U I, metres, the sculpt 2.9 m high; rows = corners of one ring) stem_c.png stem_n.png stem_r.png
# Two bands side by side in the picture: foot 0 .. .84 m (lower), shaft .84 .. 2.30. The shaft begins and ends with the same radius, so that one stands on the next without a step
import bpy,sys,json,math,numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
d,out=sys.argv[1:3];S=bpy.context.scene
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=d+'/shape.glb');hi=next(o for o in bpy.context.selected_objects if o.type=='MESH');K=2.956
# blender's z is up: gltf (x,y,z) -> (x,-z,y). The kit's turn: front of the sculpt (+x) looks along +z of the game
M=hi.data;n=len(M.vertices);v=np.empty(n*3,np.float32);M.vertices.foreach_get('co',v);v=v.reshape(-1,3);gx,gy,gz=v[:,0].copy(),v[:,2].copy(),-v[:,1].copy();G=np.stack([-gz,gy+.491,gx],1)*K;hi.matrix_world.identity()
v[:,0]=G[:,0];v[:,1]=-G[:,2];v[:,2]=G[:,1];M.vertices.foreach_set('co',v.ravel());M.update()
T=40;polys=np.empty(len(M.loops),np.int32);M.loops.foreach_get('vertex_index',polys);tree=BVHTree.FromPolygons(v.tolist(),polys.reshape(-1,3).tolist())
def radius(a,y):
    q=[]
    for da in(-.05,0,.05):
        for dy in(-.018,0,.018):
            c,s=math.cos(a+da),math.sin(a+da);h=tree.ray_cast(Vector((c*.8,s*.8,max(y+dy,.01))),Vector((-c,-s,0)));
            if h[0] is not None and h[0].length>0:
                r=math.hypot(h[0].x,h[0].y)
                if r>.1:q.append(r)
    return float(np.percentile(q,60)) if q else .2
bands=[(-.06,.84,15),(.84,2.30,34)];P,U,F,rows=[],[],[],[]
R0=None
for b,(y0,y1,m) in enumerate(bands):
    ys=np.linspace(y0,y1,m+1);R=np.array([[radius(2*math.pi*t/T,max(y,.02)) for t in range(T)] for y in ys])
    if b==0:foot=R
    else:
        e=(R[0]+R[-1]).mean()/2;k=np.clip(1-np.minimum(np.arange(m+1),m-np.arange(m+1))/3,0,1)[:,None];R=R*(1-k)+e*k;foot[-3:]=foot[-3:]*np.array([.67,.33,0])[:,None]+e*np.array([.33,.67,1])[:,None];bandR=(foot,R)
for b,(y0,y1,m) in enumerate(bands):
    R=bandR[b];ys=np.linspace(y0,y1,m+1);o=len(P);v0,v1=((.004,.376) if b==0 else (.384,.996))
    for j,y in enumerate(ys):
        for t in range(T+1):
            a=2*math.pi*t/T;r=R[j][t%T];P.append((r*math.cos(a),r*math.sin(a),y));U.append((.003+.994*t/T,v0+(v1-v0)*j/m))
    for j in range(m):
        for t in range(T):a=o+j*(T+1)+t;F.append((a,a+1,a+T+2,a+T+1))
    rows.append([o,m+1])
me=bpy.data.meshes.new('low');me.from_pydata(P,[],F);me.uv_layers.new()
for l in me.loops:me.uv_layers[0].data[l.index].uv=U[l.vertex_index]
# smooth, and the seam where the turn closes too
pn=np.array([p.vector[:] for p in me.vertex_normals]);
for b,(o,m) in enumerate(rows):
    for j in range(m):
        a=o+j*(T+1);s=pn[a]+pn[a+T];s/=np.linalg.norm(s);pn[a]=pn[a+T]=s
for p in me.polygons:p.use_smooth=True
me.normals_split_custom_set_from_vertices(pn.tolist());lo=bpy.data.objects.new('low',me);S.collection.objects.link(lo)
def img(name,w,h,col):i=bpy.data.images.new(name,w,h);i.colorspace_settings.name='sRGB' if col else 'Non-Color';return i
# what is baked goes out as light of its own
hm=bpy.data.materials.new('hi');hm.use_nodes=True;nt=hm.node_tree;bs=nt.nodes['Principled BSDF'];tex={}
for k,f,c in(('c','base.jpeg',1),('r','rough.jpeg',0),('n','normal.png',0)):t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(d+'/'+f);t.image.colorspace_settings.name='sRGB' if c else 'Non-Color';tex[k]=t
nm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tex['n'].outputs[0],nm.inputs['Color']);nt.links.new(nm.outputs[0],bs.inputs['Normal']);em=nt.nodes.new('ShaderNodeEmission');outn=next(q for q in nt.nodes if q.type=='OUTPUT_MATERIAL');hi.data.materials.clear();hi.data.materials.append(hm)
lm=bpy.data.materials.new('lo');lm.use_nodes=True;tn=lm.node_tree.nodes.new('ShaderNodeTexImage');lm.node_tree.nodes.active=tn;lo.data.materials.append(lm)
S.render.engine='CYCLES';S.cycles.samples=4;p=bpy.context.preferences.addons['cycles'].preferences
for k in('OPTIX','CUDA'):
    try:p.compute_device_type=k;p.get_devices();break
    except TypeError:pass
for q in p.devices:q.use=q.type!='CPU'
S.cycles.device='GPU';b=S.render.bake;b.use_selected_to_active=True;b.cage_extrusion=.09;b.max_ray_distance=.30;b.margin=8
for o in bpy.data.objects:o.select_set(o in(hi,lo))
bpy.context.view_layer.objects.active=lo
for k in'crn':
    i=img('b'+k,1536,2048,k=='c');tn.image=i
    if k=='n':nt.links.new(bs.outputs[0],outn.inputs['Surface']);bpy.ops.object.bake(type='NORMAL')
    else:nt.links.new(tex[k].outputs[0],em.inputs['Color']);nt.links.new(em.outputs[0],outn.inputs['Surface']);bpy.ops.object.bake(type='EMIT')
    i.filepath_raw=f'{out}/stem_{k}.png';i.file_format='PNG';i.save()
I=[]
for f in F:I+=[f[0],f[1],f[2],f[0],f[2],f[3]]
json.dump({'turn':T,'rows':rows,'P':[round(c,5) for p in P for c in(p[0],p[2],-p[1])],'N':[round(float(c),4) for p in pn for c in(p[0],p[2],-p[1])],'U':[round(c,5) for u in U for c in(u[0],1-u[1])],'I':I},open(out+'/stem.json','w'));print('stem',len(I)//3,'triangles')
# under the ground there is no sculpt: the lowest strip of the pictures is the one above it, mirrored
from PIL import Image
for k in'cnr':
    a=np.asarray(Image.open(f'{out}/stem_{k}.png').convert('RGB')).copy();a[1972:]=a[1971-np.arange(2048-1972)];Image.fromarray(a).save(f'{out}/stem_{k}.png')
