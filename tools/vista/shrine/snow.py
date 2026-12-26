# separate soft drifts (drift_*) and ice (ice_*). Drifts fill the real hollows of the scene; ice hangs from and runs down the real rock
from common import *;import layout as LY,place,bmesh
from scipy.ndimage import gaussian_filter,maximum_filter,minimum_filter,label,binary_dilation,distance_transform_edt
def tomesh(name,v,f,mat,uvs=2.0,tris=None):
    m=bpy.data.meshes.new(name);m.from_pydata([tuple(map(float,q)) for q in v],[],[tuple(map(int,q)) for q in f]);m.shade_smooth()
    if tris:m=deci(m,tris)
    m.name=name;m.materials.clear();m.materials.append(mat);u=m.uv_layers.new(name='UVMap')
    for l in m.loops:c=m.vertices[l.vertex_index].co;u.data[l.index].uv=(c.x/uvs,(c.y+c.z*.7)/uvs)
    return m
def deci(m,n):
    o=bpy.data.objects.new('t',m);bpy.context.scene.collection.objects.link(o);t=sum(len(p.vertices)-2 for p in m.polygons);d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,n/t);d.use_collapse_triangulate=True
    q=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);q.shade_smooth();return q
def drifts(T,C,TG):
    mat=pbr('snow_drift',base=(.80,.84,.88,1),rough=.85);g=.07;rng=np.random.default_rng(4);k=0
    for name,x0,x1,z0,z1,tris in(('path',2.0,17.2,.6,17.0,11000),('start',1.0,24.0,15.4,27.0,5000),('shrine',-16.5,-2.6,-7.2,1.6,5000)):
        xs,zs=np.arange(x0,x1,g),np.arange(z0,z1,g);H=np.full((len(zs),len(xs)),-20.)
        for i,z in enumerate(zs):
            for j,x in enumerate(xs):
                h=T.ray_cast(B(x,dict(path=5.5,start=7).get(name,3.0),z),Vector((0,0,-1)))[0]
                if h:H[i,j]=h.z
        ok=H>-8;Hc=np.where(ok,H,0);w=gaussian_filter(ok*1.,.42/g)+1e-6;D=gaussian_filter(Hc,.42/g)/w
        lo=lambda s,sd:gaussian_filter(np.random.default_rng(sd).standard_normal(H.shape),s/g)*s/g*3.5
        X,Z=np.meshgrid(xs,zs);off=.075+.05*lo(.8,1)+.012*lo(.2,2)
        if name=='start':off+=-.015+.05*lo(1.1,7)+.14*(1-LY.ss(.8,2.0,np.abs(X-11.6+.5*lo(1.5,9))))+.4*(1-LY.ss(.3,3.0,np.minimum(np.minimum(X-x0,x1-X),z1-Z)+1.0*lo(1.0,8)))
        elif name=='path':
            s,u=LY.path_uv(X,Z);off+=.12*(1-LY.ss(.7,1.6,np.abs(u)))                       # trodden middle stays open
            off+=.6*(1-LY.ss(1.2,1.8,np.hypot(X-16.2,Z-3.5)))   # no drift over the lip of the big slab
        else:
            fx,fz=place.FIRE;off+=.5*(1-LY.ss(2.6,5.2,np.hypot(X-fx,Z-fz)));L=LY.polydist(LY.LANDING,X,Z);off+=.10*LY.ss(0,.5,L)
        for a,b,r in place.KEEP:off+=.6*(1-LY.ss(r,r+.5,np.hypot(X-a,Z-b)))
        GH=np.array([[(lambda h:h.z if h else np.nan)(TG.ray_cast(B(x,8,z),Vector((0,0,-1)))[0]) for x in xs] for z in zs]);Gd=~np.isnan(GH)
        rg=maximum_filter(H,7)-minimum_filter(H,7);drop=((rg>.8)&(~Gd|((H-np.nan_to_num(GH)>.6)&(X>15.5)&(Z<8))))|~ok;drop[:2]=drop[-2:]=True;drop[:,:2]=drop[:,-2:]=True;dist=distance_transform_edt(~drop)*g             # never hang over an edge
        S=D-off;gz,gx=np.gradient(gaussian_filter(S,1.5),g);S=S-.25*np.maximum(0,np.hypot(gx,gz)-.75);S=np.minimum(S,gaussian_filter(np.minimum(S,Hc+.5),1.5));S=gaussian_filter(S,.8)-.5*(1-LY.ss(.12,.55,dist))
        t=S-H;on=(t>.012)&ok&~drop
        lab,n=label(on);A_=np.bincount(lab.ravel(),minlength=n+1)*g*g;big=[i for i in range(1,n+1) if A_[i]>.22];tot=sum(A_[i] for i in big)
        order=sorted(big,key=lambda i:-A_[i]);groups=[[i] for i in order[:8]]+([order[8:]] if len(order)>8 else [])
        for G in groups:
            q=binary_dilation(np.isin(lab,G),iterations=6)&ok&~drop;idx=-np.ones(H.shape,int);idx[q]=np.arange(q.sum());e=LY.ss(.5,5,distance_transform_edt(np.pad(q,1))[1:-1,1:-1]);low=np.where(Gd,np.nan_to_num(GH),np.minimum(H,S))-.09;sf=S*e+np.minimum(low,S)*(1-e)        # the rim bends down into the soil
            V=np.stack([X[q],-Z[q],sf[q]],-1);a,b,c,d=idx[:-1,:-1],idx[1:,:-1],idx[1:,1:],idx[:-1,1:];k4=(a>=0)&(b>=0)&(c>=0)&(d>=0);F=np.stack([a[k4],b[k4],c[k4],d[k4]],-1)
            if len(F)<12:continue
            nme=f'drift_{name}_{k:02d}';k+=1;m=tomesh(nme,V,F,mat,2.0,max(150,int(tris*sum(A_[i] for i in G)/tot)));C.objects.link(bpy.data.objects.new(nme,m))
        print('drifts',name,'area',round(tot,1),'patches',len(groups))
ICE=[ # name, start line (x,y,z)->(x,y,z) in front of the rock, direction into the rock (x,z), strands, length, thickness
 ('ice_shrine_fall',(-10.3,-1.9,3.5),(-8.3,-2.0,3.5),(0,-1),38,5.6,.095),('ice_shrine_ledge',(-7.4,-2.0,3.6),(-5.4,-2.2,3.2),(-.25,-1),20,2.2,.06),('ice_shrine_pier',(-4.0,-2.4,2.6),(-3.0,-2.6,1.2),(-.85,-.5),18,2.6,.06),
 ('ice_shrine_left',(-15.5,-1.6,3.6),(-13.4,-1.9,3.6),(0,-1),22,3.0,.07),('ice_alcove_crag',(-5.2,2.6,-5.6),(-3.0,2.3,-7.6),(-.6,-.8),20,1.7,.045),
 ('ice_path_gap',(-.4,-3.6,6.6),(-.4,-4.2,8.6),(1,0),20,3.0,.07),('ice_far_a',(18.0,-6.5,-16.5),(24.0,-6.0,-15.5),(0,-1),34,8.5,.20),('ice_far_b',(34.0,-1.5,-13.5),(39.0,-1.0,-13.5),(0,-1),30,9.0,.22),
]
def ice(T,C):
    mat=pbr('ice',base=(.56,.69,.76,1),rough=.14)
    for name,a,b,d,n,Ln,rad in ICE:
        rng=np.random.default_rng(sum(map(ord,name)));dv=np.array([d[0],0,d[1]],float);dv/=np.linalg.norm(dv);bm=bmesh.new();ok=0
        for i in range(n):
            f=(i+rng.uniform(.1,.9))/n;p=np.array(a)*(1-f)+np.array(b)*f;p[1]+=rng.normal(0,.12*Ln/3)
            hit=T.ray_cast(B(*p),B(*dv),9.0 if 'far' not in name else 22.)[0]
            if not hit:continue
            q=np.array([hit.x,hit.z,-hit.y])-dv*rad*.4;L=Ln*(.25+.75*np.sin(np.pi*np.clip(f+rng.normal(0,.06),0.02,.98)))*rng.uniform(.45,1.05);st=rad*1.1;pts=[q.copy()];y=q[1]
            while q[1]>y-L:
                e=q-np.array([0,st,0]);h=T.ray_cast(B(*(e-dv*1.2)),B(*dv),1.2+rad*2.2)[0]
                if h:e=np.array([h.x,h.z,-h.y])-dv*rad*.35                     # runs down the rock
                e[1]=q[1]-st;st_=np.linalg.norm(e-q)
                if st_>st*4:break
                q=e;pts.append(q.copy())
            if len(pts)<4:continue
            P=np.array(pts);from scipy.ndimage import gaussian_filter1d as g1
            P[:,[0,2]]=g1(P[:,[0,2]],1.2,axis=0);r0=rad*rng.uniform(.6,1.25);prev=None;ok+=1
            for j,c in enumerate(P):
                u=j/(len(P)-1);r=max(r0*(1-u)**.75*(1+.16*np.sin(j*1.7+i)+rng.normal(0,.06)),rad*.09);ring=[bm.verts.new(B(c[0]+r*np.cos(t),c[1],c[2]+r*np.sin(t))) for t in np.linspace(0,2*np.pi,8,endpoint=False)]
                if prev:[bm.faces.new((prev[k],prev[(k+1)%8],ring[(k+1)%8],ring[k])) for k in range(8)]
                else:bm.faces.new(ring)
                prev=ring
            bm.faces.new(prev[::-1])
        if ok<3:print('ICE FAILED',name,ok);bm.free();continue
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces);m=bpy.data.meshes.new(name);bm.to_mesh(m);bm.free();o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o)
        r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=max(.02,rad*.30);s=o.modifiers.new('s','SMOOTH');s.iterations=2;s.factor=.4;q=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o)
        q=deci(q,1900);V=[tuple(v.co) for v in q.vertices];F=[tuple(p.vertices) for p in q.polygons];m=tomesh(name,V,F,mat,1.0);C.objects.link(bpy.data.objects.new(name,m));print('ice',name,ok,len(m.polygons))
def build(T,CUT):drifts(T,CUT['snow_ice'],place.bvh([o for o in CUT['terrain'].objects if o.name.startswith('ground')]));ice(T,CUT['snow_ice'])
