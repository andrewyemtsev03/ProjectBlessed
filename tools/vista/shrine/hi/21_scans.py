# high-detail version, step 2: full scans, subdivided, with the relief from 20_textures.py in the mesh, rims folded back as on the light meshes, centred exactly like them
# blender -b -P 21_scans.py -- <asset> <subdivision levels> <triangles near> <triangles far or 0>
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..')
from common import *;sys.path.append(f'{W}/pylib');from mathutils.kdtree import KDTree;import json;from scipy.ndimage import gaussian_filter1d as g1,map_coordinates
A,LV,TN,TF=args();LV,TN,TF=int(LV),int(TN),int(TF);SHELL=A in('mountainside','namaqualand_cliff_02','coastal_cliff_02','rock_face_01','rock_face_02')
fresh();S=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=f'{W}/dl/{A}/{A}.gltf');hi=[o for o in bpy.data.objects if o.type=='MESH']
with bpy.data.libraries.load(f'{W}/lib/{A}.blend') as(s,d):LN=list(s.objects);d.objects=list(LN)
LIB=dict(zip(LN,d.objects));DS=json.load(open(f'{W}/hi/{A}.json'))['ds'];HM=np.load(f'{W}/hi/{A}_h.npy') if LV else None
def get(c,a,n,t=np.float32):x=np.empty(len(c)*n,t);c.foreach_get(a,x);return x.reshape(-1,n) if n>1 else x
def act(o):bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def shift(o,lo):
    """where the light mesh's origin lies in the scan. The light mesh is a decimated copy, so its corners lie on the scan: try offsets, keep the one with the smallest median distance. The folded rims (material 1, or far off) do not count"""
    from mathutils.bvhtree import BVHTree
    P,F,_=arrays(o);b=BVHTree.FromPolygons([tuple(p) for p in P],[tuple(map(int,f)) for f in F]);L=get(lo.data.vertices,'co',3).astype(np.float64);L=L[::max(1,len(L)//1500)]
    c=(P.min(0)+P.max(0))/2
    if not SHELL or A.startswith('rock_face'):c[2]=P[:,2].min()
    def step(c,pc,n):
        for _ in range(n):
            r=np.array([np.array(b.find_nearest(Vector(p))[0])-p for p in L+c]);q=np.linalg.norm(r,axis=1);g=q<=np.percentile(q,pc);nn=r[g];A_=np.einsum('ij,ik->jk',nn/(q[g][:,None]+1e-9),nn/(q[g][:,None]+1e-9))+np.eye(3)*len(nn)*.02
            d=np.linalg.solve(A_,(nn/(q[g][:,None]+1e-9)*q[g][:,None]).sum(0));c=c+d
            if np.linalg.norm(d)<1e-6:break
        return c,float(np.median(q))
    best=min((step(c+np.array(e)*max(np.ptp(P,0))*.02,85,25) for e in((0,0,0),(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1))),key=lambda t:t[1]);c,q=step(best[0],60,60)
    print('SHIFT',lo.name,c.round(4),'from box centre',(c-(P.min(0)+P.max(0))/2).round(4),'left over (mm)',round(q*1000,2));return c
def build(name,P,F,U,mi=None):
    m=bpy.data.meshes.new(name);m.vertices.add(len(P));m.vertices.foreach_set('co',P.astype(np.float32).ravel());m.loops.add(F.size);m.loops.foreach_set('vertex_index',F.astype(np.int32).ravel());m.polygons.add(len(F));m.polygons.foreach_set('loop_start',np.arange(0,F.size,3,dtype=np.int32));m.update(calc_edges=True)
    m.uv_layers.new(name='UVMap').data.foreach_set('uv',U.astype(np.float32).ravel())
    if mi is not None:m.polygons.foreach_set('material_index',mi.astype(np.int32))
    m.shade_smooth();m.validate();return m
def rim(P,F,U,D,name):
    """six calm rings that fold the open edge back into the mountain"""
    E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);k=np.sort(E,1);k=k[:,0].astype(np.int64)*len(P)+k[:,1];_,ix,ct=np.unique(k,return_index=True,return_counts=True);E=E[ix[ct==1]]
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);vn=np.zeros_like(P);cen=np.zeros_like(P);cn=np.zeros(len(P));fc=P[F].mean(1)
    for j in range(3):np.add.at(vn,F[:,j],fn);np.add.at(cen,F[:,j],fc);np.add.at(cn,F[:,j],1)
    vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-12;cen=cen/np.maximum(cn,1)[:,None]-P
    nx={}
    for a,b in E:nx.setdefault(int(a),[]).append(int(b))
    loops=[]
    while nx:
        a=next(iter(nx));L=[a];c=a
        while c in nx:
            b=nx[c].pop()
            if not nx[c]:del nx[c]
            if b==a:break
            L.append(b);c=b
        loops.append(np.array(L))
    VV,FF,UU=[P],[F],[U];MM=[np.zeros(len(F),int)];nv=len(P);cnt=0
    for L in loops:
        p=P[L];per=np.linalg.norm(p-np.roll(p,-1,0),axis=1).sum()
        if len(L)<8 or per<D*1.5:continue
        cnt+=1;e=per/len(L);sm=lambda a,s:g1(a,max(.6,s/e),axis=0,mode='wrap');back=-sm(vn[L],.25*D)+np.array([0,1.2,0]);back/=np.linalg.norm(back,axis=1,keepdims=True);q=cen[L];q/=np.linalg.norm(q,axis=1,keepdims=True)+1e-9;q=sm(q,.35*D);q/=np.linalg.norm(q,axis=1,keepdims=True)+.15
        prev=L
        for t,b,i,s in((1,.10,.0,.03),(2,.22,.015,.10),(3,.38,.05,.2),(4,.62,.15,.32),(5,.90,.28,.42),(6,1.2,.45,.5)):
            c=sm(p,s*D)+sm(back,s*D)*D*b+q*D*i;r=np.random.default_rng(t);c=c+back*(sm(r.standard_normal((len(L),1)),.12*D)*np.sqrt(.12*D/e)*.02*D);now=np.arange(len(L))+nv;nv+=len(L);VV.append(c)
            a0,a1,b0,b1=prev,np.roll(prev,-1),now,np.roll(now,-1);f=np.concatenate([np.stack([a1,a0,b0],1),np.stack([a1,b0,b1],1)]);FF.append(f);prev=now
            Q=np.concatenate(VV)[f];n=np.abs(np.cross(Q[:,1]-Q[:,0],Q[:,2]-Q[:,0])).argmax(1);u=np.where((n==0)[:,None,None],Q[:,:,[1,2]],np.where((n==1)[:,None,None],Q[:,:,[0,2]],Q[:,:,[0,1]]))/3.4;UU.append(u);MM.append(np.ones(len(f),int))
    print('RIM',name,'loops',cnt,'of',len(loops),'triangles',sum(map(len,FF[1:])));return np.concatenate(VV),np.concatenate(FF),np.concatenate(UU),np.concatenate(MM)
def arrays(o):
    m=o.data;m.calc_loop_triangles();lt=get(m.loop_triangles,'loops',3,np.int32);lv=get(m.loops,'vertex_index',1,np.int32);uv=get(m.uv_layers.active.data,'uv',2);return get(m.vertices,'co',3).astype(np.float64),lv[lt],uv[lt].astype(np.float64)
keep=[]
for o in hi:
    act(o);bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.transform_apply();n=o.name.replace('_LOD0','').replace('drone_rock_02','namaqualand_cliff_02')
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=max(o.dimensions)*2e-6);bpy.ops.object.mode_set(mode='OBJECT')
    if o.data.has_custom_normals:bpy.ops.mesh.customdata_custom_splitnormals_clear()
    o.data.shade_smooth();c=shift(o,LIB[n]);cf=shift(o,LIB[n+'_far']) if n+'_far' in LIB else c;D=max(o.dimensions)*.075;out={}
    if LV:
        md=o.modifiers.new('s','SUBSURF');md.subdivision_type='CATMULL_CLARK';md.levels=LV;md.uv_smooth='NONE';md.use_limit_surface=False;bpy.ops.object.modifier_apply(modifier='s');P,F,U=arrays(o)
        fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);a3=np.linalg.norm(fn,axis=1);d1,d2=U[:,1]-U[:,0],U[:,2]-U[:,0];au=np.abs(d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]);ds=np.clip(np.sqrt(a3/np.maximum(au,1e-14)),DS*.5,DS*2)
        N=HM.shape[0];h=map_coordinates(HM,[(1-U[...,1])*N-.5,U[...,0]*N-.5],order=1,mode='wrap')/N*ds[:,None]           # metres
        hv=np.bincount(F.ravel(),h.ravel(),len(P))/np.maximum(np.bincount(F.ravel(),minlength=len(P)),1);vn=np.zeros_like(P);[np.add.at(vn,F[:,j],fn) for j in range(3)];vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-12
        hv=np.clip(hv,-.012*max(o.dimensions),.012*max(o.dimensions)) if len(hi)>1 else hv;P=P+vn*hv[:,None];print('RELIEF',n,len(F),'triangles, mm p1/p50/p99',np.percentile(hv*1000,[1,50,99]).round(1));o.data.vertices.foreach_set('co',P.astype(np.float32).ravel());o.data.update()
    if TF:
        q=o.copy();q.data=o.data.copy();S.collection.objects.link(q);act(q);nt=sum(len(p.vertices)-2 for p in q.data.polygons)
        if nt>TF:md=q.modifiers.new('d','DECIMATE');md.ratio=TF/nt;md.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
        out[n+'_farhi']=arrays(q);bpy.data.objects.remove(q);act(o)
    t=TN//len(hi)
    if sum(len(p.vertices)-2 for p in o.data.polygons)>t:
        md=o.modifiers.new('d','DECIMATE');md.ratio=t/sum(len(p.vertices)-2 for p in o.data.polygons);md.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    out[n+'_hi']=arrays(o)
    for k,(P,F,U) in out.items():
        P=P-(cf if k.endswith('_farhi') else c);mi=None
        if SHELL:P,F,U,mi=rim(P,F,U,D,k)
        m=build(k,P,F,U,mi);q=bpy.data.objects.new(k,m);q['delta']=[float(x) for x in(c-cf)];keep.append(q);print('HI',k,len(m.polygons),np.ptp(P,0).round(2))
for o in list(bpy.data.objects):
    if o not in keep:bpy.data.objects.remove(o)
[S.collection.objects.link(o) for o in keep];bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=f'{W}/hi/{A}.blend')
