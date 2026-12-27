# Every stone of the crypt is one of these: an outline drawn on some surface (floor, wall, drum, arch), cut a little smaller than its place, with worn edges, chips, a slightly uneven face and sides that go down into the joint.
import math,numpy as np,shapely
from shapely.geometry import Polygon,LineString,Point,box,MultiPolygon
from shapely.ops import unary_union
from scipy.spatial import Delaunay
TAU=math.tau
# ---- noise -------------------------------------------------------------------
def _h(i,j,k,s):
    n=(i*374761393+j*668265263+k*2147483647%4294967296+s*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;n=((n^(n>>16))*2246822519)&0xffffffff
    return ((n^(n>>15))&0xffffff)/16777215.
def noise(p,s=0):               # value noise in 3D, -1..1
    p=np.asarray(p,np.float64);f=np.floor(p);i=f.astype(np.int64);f=p-f;u=f*f*f*(f*(f*6-15)+10);x,y,z=u.T;a,b,c=i.T;r=0
    for dx in (0,1):
        for dy in (0,1):
            for dz in (0,1):r=r+_h(a+dx,b+dy,c+dz,s)*(x if dx else 1-x)*(y if dy else 1-y)*(z if dz else 1-z)
    return r*2-1
def fbm(p,s=0,o=3,g=.5,l=2.07):
    p=np.asarray(p,np.float64);r=0;a=1;t=0
    for k in range(o):r=r+a*noise(p+k*17.3,s+k*101);t+=a;a*=g;p=p*l
    return r/t
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- where everything is collected ---------------------------------------------
class Pile:
    def __init__(s):s.d={}
    def add(s,obj,mat,P,F,UV,C,K=0,N=None):  # K: what kind of stone the paint sees; C: tone of the stone; N: normals of its own
        n=np.full((len(P),3),np.nan) if N is None else N
        s.d.setdefault((obj,mat),[]).append((np.asarray(P,np.float32),np.asarray(F,np.int32),np.asarray(UV,np.float32),np.broadcast_to(np.asarray(C,np.float32),(len(P),3)),np.full(len(P),K,np.uint8),n.astype(np.float32)))
    def get(s):
        R={}
        for k,l in s.d.items():
            o=0;F=[]
            for x in l:F.append(x[1]+o);o+=len(x[0])
            R[k]=dict(P=np.concatenate([x[0] for x in l]),F=np.concatenate(F),UV=np.concatenate([x[2] for x in l]),C=np.concatenate([x[3] for x in l]),K=np.concatenate([x[4] for x in l]),N=np.concatenate([x[5] for x in l]))
        return R
SCALE=dict(ashlar=3.0,flag=2.0,plaster=3.4,broken=2.4)
BITES=[]                        # (centre, radius, roughness, direction): bites taken out of the finished building. What lies inside is pushed along the direction until it lies on the far side of the ball
def polys(g,mn=.004):
    if g.is_empty:return []
    return [p for p in (g.geoms if hasattr(g,'geoms') else [g]) if isinstance(p,Polygon) and p.area>mn]
def ringpts(ring,h):
    c=np.asarray(ring.coords);d=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))];L=d[-1];n=max(6,int(round(L/h)));t=set(np.linspace(0,L,n,endpoint=False).tolist())
    # keep the real corners
    v=np.diff(c,axis=0);v/=np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9);w=np.roll(v,1,0);tn=np.abs(v[:,0]*w[:,1]-v[:,1]*w[:,0])
    q=np.array(sorted(t));k=d[:-1][tn>.35]
    for x in k:
        i=np.argmin(np.abs(q-x));q[i]=x
    q=np.unique(np.round(q,6));return np.c_[np.interp(q,d,c[:,0]),np.interp(q,d,c[:,1])]
def cap(pile,obj,mat,poly,M,rng,h=.05,gap=.010,lift=0.,edge=.016,rough=.004,rf=5.,depth=.055,rows=1,tilt=.003,wear=None,chips=2,round_=.014,tone=(1,1,1),kind=0,uvrot=None,corner=.35,scale=None,seed=0,maxh=None,bite=True):
    """poly in metres on the surface M(uv)->(P,N). lift: how far the face stands above the surface; wear(uv,P): extra depth"""
    g=poly.buffer(-gap/2,join_style=2)
    if g.is_empty:return
    g=g.buffer(-round_).buffer(round_,quad_segs=2)
    for q in polys(g):
        if q.area<.0025:continue
        if corner and q.area>.02:
            cs=np.asarray(q.exterior.coords)[:-1]
            if rng.random()<corner:
                c=cs[rng.integers(len(cs))];r=rng.uniform(.015,.06)*min(1,q.area/.12+.3);a=np.linspace(0,TAU,7)[:-1]+rng.random();b=Polygon(np.c_[c[0]+np.cos(a)*r*rng.uniform(.6,1.2,6),c[1]+np.sin(a)*r*rng.uniform(.6,1.2,6)]);q2=q.difference(b)
                q2=polys(q2)
                if q2:q=max(q2,key=lambda x:x.area)
        q=q.simplify(.0015)
        if q.area<.0025:continue
        _cap(pile,obj,mat,q,M,rng,h,lift,edge,rough,rf,depth,rows,tilt,wear,chips,tone,kind,uvrot,scale,seed,maxh,bite)
def _cap(pile,obj,mat,q,M,rng,h,lift,edge,rough,rf,depth,rows,tilt,wear,chips,tone,kind,uvrot,scale,seed,maxh,bite):
    rings=[q.exterior,*q.interiors];loops=[ringpts(r,h) for r in rings];pts=list(loops);O=[]
    inr=[edge*.28,edge*.9,edge*2.2]
    for e in inr:
        for b in polys(q.buffer(-e,quad_segs=2),1e-4):
            for r in (b.exterior,*b.interiors):pts.append(ringpts(r,h*(1 if e<edge*2 else 1.15)))
    x0,y0,x1,y1=q.bounds;H=h*1.18;nx=int((x1-x0)/H)+2;ny=int((y1-y0)/H*1.15)+2
    gx,gy=np.meshgrid(np.arange(nx),np.arange(ny));G=np.c_[(x0+(gx+.5*(gy%2))*H).ravel(),(y0+gy*H/1.15).ravel()];G+=rng.uniform(-.16,.16,G.shape)*H
    core=q.buffer(-edge*2.2-h*.55)
    if not core.is_empty:G=G[shapely.contains_xy(core,G[:,0],G[:,1])];pts.append(G)
    A=np.concatenate(pts);T=Delaunay(A).simplices;c=A[T].mean(1);T=T[shapely.contains_xy(q,c[:,0],c[:,1])]
    t=A[T];ar=(t[:,1,0]-t[:,0,0])*(t[:,2,1]-t[:,0,1])-(t[:,1,1]-t[:,0,1])*(t[:,2,0]-t[:,0,0]);T=T[np.abs(ar)>1e-8];ar=ar[np.abs(ar)>1e-8];T[ar<0]=T[ar<0][:,::-1]
    n=len(A);P,N=M(A);D=shapely.distance(shapely.boundary(q),shapely.points(A));sd=seed+int(rng.integers(1<<20))
    eb=edge*(1+.75*fbm(P*4.3,sd,2));eb=np.maximum(eb,.004);k=np.clip(1-D/eb,0,1);z=-eb*(1-np.sqrt(np.clip(1-k*k,0,1)))
    z+=rough*fbm(P*rf,sd+3,3)*1.6;c0=A.mean(0);z+=(A-c0)@rng.normal(0,tilt,2)
    for _ in range(rng.poisson(chips)):            # flakes off the arris
        l=loops[0];c=l[rng.integers(len(l))]+rng.normal(0,.01,2);r=rng.uniform(.02,.075);d=np.hypot(*((A-c)*[1,rng.uniform(.6,1.6)]).T)+.012*noise(P*23,sd+9);z-=np.maximum(0,(r-d))*rng.uniform(.35,.85)
    if wear is not None:z+=wear(A,P)
    if maxh is not None:z=np.minimum(z,maxh-lift)
    X=P+N*(lift+z)[:,None];U=A.copy();F=[T]
    # sides
    nn=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]);F=[T if (nn*N[T[:,0]]).sum()>=0 else T[:,::-1]]
    top=X;X=[X];U=[U];o=n;s=0
    for l in loops:
        m=len(l);cc=np.roll(l,-1,0)-np.roll(l,1,0);cc/=np.maximum(np.linalg.norm(cc,axis=1,keepdims=True),1e-9);out=np.c_[cc[:,1],-cc[:,0]]
        if shapely.contains_xy(q,*(l+out*.002).T).mean()>.5:out=-out
        Pb,Nb,Tb=P[s:s+m],N[s:s+m],top[s:s+m];ow=M(l+out*.004)[0]-Pb;ow/=np.maximum(np.linalg.norm(ow,axis=1,keepdims=True),1e-9);prev=np.arange(s,s+m);L0=Tb
        for r in range(1,rows+1):
            t=depth*r/rows;Y=Pb+Nb*(lift-t)
            if rows>1:Y=Y-ow*(np.abs(rough*4*fbm(Y*3.7,sd+5,2)))[:,None]
            X.append(Y);U.append(l+out*t);cur=np.arange(o,o+m);a,b=prev,np.roll(prev,-1);c_,d_=cur,np.roll(cur,-1);f=np.r_[np.c_[a,b,c_],np.c_[b,d_,c_]]
            i=np.arange(m);j=np.roll(i,-1);w=(np.cross(L0[j]-L0[i],Y[i]-L0[i])*ow).sum();F.append(f if w>=0 else f[:,::-1]);prev=cur;L0=Y;o+=m
        s+=m
    X=np.concatenate(X);U=np.concatenate(U);F=np.concatenate(F)
    go=np.zeros(len(X))
    if bite and BITES:X,go,BD=bitten(X)
    sc=scale or SCALE[mat];an=rng.uniform(0,TAU) if uvrot is None else uvrot;cs,sn=math.cos(an),math.sin(an);U=((U-c0)+np.c_[go*.9,go*.5])@np.array([[cs,-sn],[sn,cs]])/sc+rng.random(2)*7
    v=1+rng.normal(0,.10);col=np.array(tone)*v*(1+rng.normal(0,.018,3))
    if go.max()>.012:             # what was torn open is raw stone, laid on along the direction of the blow so that it does not smear
        t=(go[F]>.012).sum(1)>=2;e1=np.cross(BD,[.3,1,.2]);e1/=np.linalg.norm(e1);e2=np.cross(BD,e1);i,iv=np.unique(F[t],return_inverse=True)
        if len(i):pile.add(obj,'broken',X[i],iv.reshape(-1,3),np.c_[X[i]@e1,X[i]@e2]/SCALE['broken']+rng.random(2)*5,col*1.12,kind)
        F=F[~t]
        if not len(F):return
        i,iv=np.unique(F,return_inverse=True);X,U,F=X[i],U[i],iv.reshape(-1,3)
    pile.add(obj,mat,X,F,U,col,kind)
def _spans(loops):
    s=0;r=[]
    for l in loops:r.append((s,s+len(l)));s+=len(l)
    return r
def bitten(X):
    G=np.zeros(len(X));D=np.array([0,-1.,0])
    for c,r,w,di in BITES:
        d=X-np.asarray(c);l=np.linalg.norm(d,axis=1);m=l<r*1.5
        if not m.any():continue
        R=r*(1+w*fbm(X[m]*(1.5/r),int(r*1000),3)*1.3);t=d[m]@di;pp=np.maximum(l[m]**2-t*t,0);e=np.sqrt(np.maximum(R*R-pp,0));go=np.where((pp<R*R)&(t<e),np.minimum(e-t,r*1.1),0)*(l[m]<R);X[m]+=go[:,None]*di;G[m]+=go;D=di if go.max()>.01 else D
    return X,G,D
# ---- surfaces ------------------------------------------------------------------
def plane(o,u,v):
    o,u,v=map(lambda a:np.asarray(a,float),(o,u,v));n=np.cross(u,v);n/=np.linalg.norm(n)
    return lambda A:(o+A[:,:1]*u+A[:,1:2]*v,np.broadcast_to(n,(len(A),3)))
def floor_(y=lambda x,z:0*x):
    def M(A):
        x,z=A.T;return np.c_[x,y(x,z),z],np.broadcast_to(np.array([0,1.,0]),(len(A),3))
    return M
def revolve(c,prof,inward=False,ref=1.):   # u = angle*ref (0: toward +Z, turns toward +X), v = length along prof [(r,y)..]
    prof=np.asarray(prof,float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(prof,axis=0).T))];e=1e-3
    def M(A):
        a=A[:,0]/ref;v=A[:,1];r=np.interp(v,s,prof[:,0]);y=np.interp(v,s,prof[:,1]);w=.012;dr=np.interp(v+w,s,prof[:,0])-np.interp(v-w,s,prof[:,0]);dy=np.interp(v+w,s,prof[:,1])-np.interp(v-w,s,prof[:,1]);l=np.maximum(np.hypot(dr,dy),1e-9);nr,ny=dy/l,-dr/l
        if inward:nr,ny=-nr,-ny
        return np.c_[c[0]+np.sin(a)*r,c[1]+y,c[2]+np.cos(a)*r],np.c_[np.sin(a)*nr,ny,np.cos(a)*nr]
    M.L=s[-1];M.s=s;return M
def sweep(path,side,prof):     # path: points; side: unit vectors (across, in the plane of the profile's first axis); prof [(a,b)]: a along side, b along the outward normal
    path=np.asarray(path,float);side=np.asarray(side,float);side=np.broadcast_to(side,path.shape);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];t=np.gradient(path,s,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True)
    up=np.cross(side,t);up/=np.linalg.norm(up,axis=1,keepdims=True);prof=np.asarray(prof,float);q=np.r_[0,np.cumsum(np.hypot(*np.diff(prof,axis=0).T))]
    I=lambda v,X:np.stack([np.interp(v,s,X[:,i]) for i in range(3)],1)
    def M(A):
        u,v=A.T;C,S,B=I(u,path),I(u,side),I(u,up);S/=np.linalg.norm(S,axis=1,keepdims=True);B/=np.linalg.norm(B,axis=1,keepdims=True);a=np.interp(v,q,prof[:,0]);b=np.interp(v,q,prof[:,1]);w=.010;da=np.interp(v+w,q,prof[:,0])-np.interp(v-w,q,prof[:,0]);db=np.interp(v+w,q,prof[:,1])-np.interp(v-w,q,prof[:,1]);l=np.maximum(np.hypot(da,db),1e-9)
        return C+S*a[:,None]+B*b[:,None],S*(-db/l)[:,None]+B*(da/l)[:,None]
    M.L=s[-1];M.W=q[-1];M.path=path;return M
def smooth_prof(p,n=4,r=.35):   # rounds a drawn profile (corner cutting), keeps the ends
    p=np.asarray(p,float)
    for _ in range(n if n<3 else 2):
        a=p[:-1]*(1-r/1.4)+p[1:]*(r/1.4);b=p[:-1]*(r/1.4)+p[1:]*(1-r/1.4);p=np.r_[p[:1],np.stack([a,b],1).reshape(-1,2)[1:-1],p[-1:]]
    return p
def split(a,b,size,rng,jit=.22):
    n=max(1,int(round((b-a)/size)));e=np.linspace(a,b,n+1);
    if n>1:e[1:-1]+=rng.uniform(-jit,jit,n-1)*(b-a)/n
    return e
def courses(rng,u0,u1,v0,v1,hgt,wid,keep=None,cut=None,jit=.3):
    """a wall of coursed blocks as outlines; cut: an area left out, keep(u,v): is there a wall at all"""
    ev=split(v0,v1,hgt,rng,.16);R=[];off=0
    for j in range(len(ev)-1):
        w=wid*rng.uniform(.8,1.25);e=split(u0-w*rng.uniform(.1,.9),u1+w*rng.uniform(.1,.9),w,rng,jit)
        for i in range(len(e)-1):
            b=box(max(e[i],u0),ev[j],min(e[i+1],u1),ev[j+1])
            if b.area<1e-3 or (keep and not keep((e[i]+e[i+1])/2,(ev[j]+ev[j+1])/2)):continue
            if cut is not None and b.intersects(cut):b=b.difference(cut)
            R+=[p for p in polys(b,.006)]
    return R
def pointed(w,spring,apex,base,n=14):      # outline of a pointed opening around u=0
    r=((w/2)**2+(apex-spring)**2)/w;t=math.acos(max(-1,min(1,(r-w/2)/r)));a=np.linspace(0,t,n);R=np.c_[w/2-r+r*np.cos(a),spring+r*np.sin(a)];return np.r_[[[w/2,base]],R,(R*[-1,1])[::-1][1:],[[-w/2,base]]]
def line_offset(pts,d):
    pts=np.asarray(pts,float);t=np.gradient(pts,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);return pts+np.c_[t[:,1],-t[:,0]]*d
def fd(Pf,toward=None,e=.006):  # a surface given by its points only: P(u,v); the normal looks to 'toward' (a point) or along the function toward(P)
    def M(A):
        u,v=A.T;P=Pf(u,v);n=np.cross(Pf(u+e,v)-Pf(u-e,v),Pf(u,v+e)-Pf(u,v-e));n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
        if toward is not None:
            d=toward(P) if callable(toward) else np.asarray(toward,float)-P;n=np.where((n*d).sum(1,keepdims=True)<0,-n,n)
        return P,n
    return M
def strip(S,path,prof):         # a moulding that runs along a line drawn on surface S: prof [(a across, b out of the wall)], u along the line, v along the profile
    path=np.asarray(path,float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(path,axis=0).T))];t=np.gradient(path,s,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);w=np.c_[t[:,1],-t[:,0]];prof=np.asarray(prof,float);q=np.r_[0,np.cumsum(np.hypot(*np.diff(prof,axis=0).T))]
    def Pf(u,v):
        c=np.c_[np.interp(u,s,path[:,0]),np.interp(u,s,path[:,1])];d=np.c_[np.interp(u,s,w[:,0]),np.interp(u,s,w[:,1])];a=np.interp(v,q,prof[:,0]);b=np.interp(v,q,prof[:,1]);P,N=S(c+d*a[:,None]);return P+N*b[:,None]
    m=np.array([[s[-1]*.5,q[-1]*.5]]);e=.01;f=lambda u,v:Pf(np.array([u]),np.array([v]))[0]
    vm=q[np.argmax(prof[:,1])];n=np.cross(f(s[-1]*.4+e,vm)-f(s[-1]*.4-e,vm),f(s[-1]*.4,vm+e)-f(s[-1]*.4,vm-e));N0=S(np.c_[np.interp([s[-1]*.4],s,path[:,0]),np.interp([s[-1]*.4],s,path[:,1])])[1][0];sg=1 if n@N0>0 else -1
    def M(A):
        u,v=A.T;P=Pf(u,v);n=np.cross(Pf(u+.008,v)-Pf(u-.008,v),Pf(u,v+.008)-Pf(u,v-.008))*sg;return P,n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
    M.L=s[-1];M.W=q[-1];return M
def jag(a,b,rng,amp=.12,n=5):   # a crack from a to b
    p=np.array([a,b],float);k=np.linalg.norm(p[1]-p[0])*amp
    for _ in range(n):
        m=(p[:-1]+p[1:])/2;d=np.diff(p,axis=0);l=np.linalg.norm(d,axis=1,keepdims=True);m=m+np.c_[-d[:,1],d[:,0]]/np.maximum(l,1e-9)*(rng.normal(0,1,len(m))*k)[:,None];q=np.empty((len(p)+len(m),2));q[::2]=p;q[1::2]=m;p=q;k*=.52
    return p
def blob(c,rx,ry,rng,n=60,rag=.35):   # a ragged patch
    a=np.linspace(0,TAU,n,endpoint=False);s=int(rng.integers(1<<20));q=np.c_[np.cos(a),np.sin(a),0*a];k=1+rag*fbm(q*1.6,s,4)*2.2;return Polygon(np.c_[c[0]+np.cos(a)*rx*k,c[1]+np.sin(a)*ry*k]).buffer(0)
# ---- loose stones ----------------------------------------------------------------
_S={}
def sphere(n):                  # cube sphere as a unit cube grid
    if n in _S:return _S[n]
    V=[];F=[];o=0;g=np.linspace(-1,1,n+1);a,b=np.meshgrid(g,g,indexing='ij');a=a.ravel();b=b.ravel();I=np.arange((n+1)**2).reshape(n+1,n+1);q=np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()]
    for ax in range(3):
        for s in (-1,1):
            p=np.zeros((len(a),3));p[:,ax]=s;p[:,(ax+1)%3]=a;p[:,(ax+2)%3]=b;f=q if s>0 else q[:,::-1];V.append(p);F.append(np.r_[f[:,[0,1,2]],f[:,[0,2,3]]]+o);o+=len(p)
    V=np.concatenate(V);F=np.concatenate(F);k,ix,inv=np.unique(np.round(V,6),axis=0,return_index=True,return_inverse=True);_S[n]=(V[ix],inv.ravel()[F]);return _S[n]
def block(rng,size,n=10,broken=.5,edge=.05,rough=.012):   # a dressed block of the given size, with some of it broken away. Returns points, faces, mask of torn faces
    V,F=sphere(n);s=np.asarray(size,float)/2;e=min(edge,s.min()*.6);p=V*s;c=np.clip(p,-(s-e),s-e);d=p-c;l=np.linalg.norm(d,axis=1,keepdims=True);sd=int(rng.integers(1<<20));p=c+d/np.maximum(l,1e-9)*np.minimum(l,e);torn=np.zeros(len(p))
    for _ in range(rng.poisson(broken*5)):
        m=rng.normal(size=3);m/=np.linalg.norm(m);r=(np.abs(m)*s).sum();q=r*rng.uniform(.45,.9);x=p@m+.10*s.min()*fbm(p*3.1/s.max()*.8,sd+7,3)*2;o=np.maximum(0,x-q);p-=o[:,None]*m;torn=np.maximum(torn,(o>.004)*1.)
    N=p/np.maximum(np.linalg.norm(p,axis=1,keepdims=True),1e-9);p=p+N*(rough*fbm(p*5+sd%97,sd,4)*1.8)[:,None]*(1+torn[:,None]*1.5);return p,F,torn
def euler(rx,ry,rz):
    cx,sx,cy,sy,cz,sz=math.cos(rx),math.sin(rx),math.cos(ry),math.sin(ry),math.cos(rz),math.sin(rz);return np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
def loose(pile,obj,rng,p,F,torn,at,rot,tone=(1,1,1),kind=0,mat='ashlar',seams=True):
    # box-mapped, cut where the side changes
    f=F;t=p[f];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);ax=np.abs(n).argmax(1);X=p@rot.T+np.asarray(at);v=1+rng.normal(0,.12);vn=np.zeros_like(p)
    for i in range(3):np.add.at(vn,f[:,i],n)
    vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-12);vn=vn@rot.T
    for a in range(3):
        for sg in (1,-1):
            m=(ax==a)&(np.sign(n[np.arange(len(n)),a])==sg)
            if not m.any():continue
            u,inv=np.unique(f[m],return_inverse=True);q=p[u][:,[(a+1)%3,(a+2)%3]];tm=torn[u].mean()>.55;mm='broken' if tm else mat;pile.add(obj,mm,X[u],inv.reshape(-1,3),q/SCALE[mm]+rng.random(2)*5,np.array(tone)*v*(1.12 if tm else 1),kind,vn[u])
