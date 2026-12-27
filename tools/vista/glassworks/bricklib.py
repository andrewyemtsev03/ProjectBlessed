# Lays bricks. A brick is four corners in space and a normal; bricks() turns thousands of them into worn little pillows at once: cut smaller by the joint, arrises rounded, corners knocked off, faces a little out of true. Every one wears one of the 96 photographed bricks of the atlas.
import math,os,sys,numpy as np
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','choir'))
from stonelib import fbm,noise,sm,euler
TAU=math.tau
class Pile:
    def __init__(s):s.d={}
    def add(s,obj,mat,P,F,UV,C=(1,1,1),N=None,D=None):     # C: tone; N: normals of its own; D: data (4)
        P=np.asarray(P,np.float32);s.d.setdefault((obj,mat),[]).append((P,np.asarray(F,np.int64),np.asarray(UV,np.float32),np.broadcast_to(np.asarray(C,np.float32),(len(P),3)),np.full((len(P),3),np.nan,np.float32) if N is None else np.asarray(N,np.float32)))
    def save(s,f):
        R={}
        for (o,m),l in s.d.items():
            k=0;F=[]
            for x in l:F.append(x[1]+k);k+=len(x[0])
            for n,a in dict(P=np.concatenate([x[0] for x in l]),F=np.concatenate(F),UV=np.concatenate([x[2] for x in l]),C=np.concatenate([x[3] for x in l]),N=np.concatenate([x[4] for x in l])).items():R[f'{o}|{m}|{n}']=a
        np.savez(f,**R);print(os.path.basename(f),{f'{o}|{m}':int(len(R[f'{o}|{m}|F'])) for o,m in s.d},flush=True)
nrmz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
IDX=np.arange(16).reshape(4,4)             # [t][s]
_top=np.concatenate([[[IDX[j,i],IDX[j,i+1],IDX[j+1,i+1]],[IDX[j,i],IDX[j+1,i+1],IDX[j+1,i]]] for j in range(3) for i in range(3)])
_ring=[IDX[0,0],IDX[0,1],IDX[0,2],IDX[0,3],IDX[1,3],IDX[2,3],IDX[3,3],IDX[3,2],IDX[3,1],IDX[3,0],IDX[2,0],IDX[1,0]]
_skirt=np.array([q for i in range(12) for q in ([_ring[i],16+i,16+(i+1)%12],[_ring[i],16+(i+1)%12,_ring[(i+1)%12]])])
def bricks(pile,obj,C,N,rng,joint=.014,bevel=.022,drop=.013,rough=.003,tilt=.008,lift=0.,chip=.018,skirt=None,depth=.08,tone=None,long=.44,mat='brick',vary=.16,bed=None,beddrop=.010,bedscale=1.6,lite=False):
    """C (n,4,3): corners u0v0 u1v0 u1v1 u0v1, counter-clockwise seen from outside; N (n,3); skirt: None, or which bricks stand free and need sides; bed: material of the mortar under them"""
    C=np.asarray(C,float);n=len(C)
    if not n:return
    N=nrmz(np.broadcast_to(np.asarray(N,float),(n,3)));Lu=(np.linalg.norm(C[:,1]-C[:,0],axis=1)+np.linalg.norm(C[:,2]-C[:,3],axis=1))/2;Lv=(np.linalg.norm(C[:,3]-C[:,0],axis=1)+np.linalg.norm(C[:,2]-C[:,1],axis=1))/2;ok=(Lu>joint*3)&(Lv>joint*3)
    if skirt is None:skirt=np.zeros(n,bool)
    skirt=np.broadcast_to(skirt,n);lift=np.broadcast_to(lift,n).astype(float);tone=np.ones((n,3)) if tone is None else np.broadcast_to(tone,(n,3))
    if bed:
        P=(C-N[:,None]*beddrop).reshape(-1,3);i=np.arange(n)[:,None]*4;U=nrmz(C[:,1]-C[:,0]);V=np.cross(N,U);a=np.abs(N).argmax(1);uv=np.stack([np.where(a[:,None]==0,C[...,2],C[...,0]),np.where(a[:,None]==1,C[...,2],C[...,1])],2).reshape(-1,2)/bedscale;pile.add(obj,bed,P,np.concatenate([i+[0,1,2],i+[0,2,3]]),uv,(1,1,1),np.repeat(N,4,0))
    C,N,Lu,Lv,skirt,lift,tone=[q[ok] for q in(C,N,Lu,Lv,skirt,lift,tone)];n=len(C)
    b=np.minimum(bevel*rng.uniform(.6,1.5,n),np.minimum(Lu,Lv)*.24);j=joint/2*rng.uniform(.6,1.5,(n,4))
    S=np.stack([j[:,0]/Lu,(j[:,0]+b)/Lu,1-(j[:,1]+b)/Lu,1-j[:,1]/Lu],1);T=np.stack([j[:,2]/Lv,(j[:,2]+b)/Lv,1-(j[:,3]+b)/Lv,1-j[:,3]/Lv],1)
    s=np.repeat(S[:,None,:],4,1).copy();t=np.repeat(T[:,:,None],4,2).copy();s+=rng.normal(0,.0025,s.shape)/Lu[:,None,None];t+=rng.normal(0,.0025,t.shape)/Lv[:,None,None]
    c=np.minimum(rng.exponential(chip,(n,4)),np.minimum(Lu,Lv)[:,None]*.35)           # knocked-off corners
    for q,(y,x,sx,sy) in enumerate([(0,0,1,1),(0,3,-1,1),(3,3,-1,-1),(3,0,1,-1)]):s[:,y,x]+=sx*c[:,q]*.5/Lu;t[:,y,x]+=sy*c[:,q]*.5/Lv
    z=np.zeros((n,4,4));e=np.zeros((4,4),bool);e[0]=e[3]=True;e[:,0]=e[:,3]=True;z[:,e]=-drop*rng.uniform(.7,1.25,(n,12));z[:,~e]=rng.normal(0,rough,(n,4));z[:,[0,0,3,3],[0,3,3,0]]-=c*.45
    z+=lift[:,None,None]+(s-.5)*rng.normal(0,tilt,n)[:,None,None]+(t-.5)*rng.normal(0,tilt,n)[:,None,None]
    B=lambda s,t:C[:,0][:,None]*((1-s)*(1-t))[...,None]+C[:,1][:,None]*(s*(1-t))[...,None]+C[:,2][:,None]*(s*t)[...,None]+C[:,3][:,None]*((1-s)*t)[...,None]
    s=s.reshape(n,16);t=t.reshape(n,16);z=z.reshape(n,16);P=B(s,t)+N[:,None]*z[...,None];U=nrmz((C[:,1]+C[:,2]-C[:,0]-C[:,3]));V=nrmz(np.cross(N,U))
    ox=np.tile([-1,-.25,.25,1],(4,1)).ravel();oy=np.repeat([-1,-.25,.25,1],4);ed=e.ravel();M=nrmz(N[:,None]*np.where(ed,.75,1.)[None,:,None]+U[:,None]*(np.where(ed,ox,ox*.3)*.72)[None,:,None]+V[:,None]*(np.where(ed,oy,oy*.3)*.72)[None,:,None])
    # the photograph on it
    cell=rng.integers(0,96,n);fl=rng.random(n)<.5;fr=np.clip(Lu/long,.2,1);off=rng.random(n)*(1-fr);us=off[:,None]+fr[:,None]*s;vs=t.copy();us=np.where(fl[:,None],1-us,us);vs=np.where(fl[:,None],1-vs,vs);uv=np.stack([(cell%6)[:,None]+.025+.95*np.clip(us,0,1),(cell//6)[:,None]+.05+.90*np.clip(1-vs,0,1)],2)/[6,16]
    tn=tone*np.exp(rng.normal(0,vary,n))[:,None]*(1+rng.normal(0,.03,(n,3)));k=rng.random(n);tn=np.where((k<.05)[:,None],tn*[.52,.55,.62],np.where((k>.95)[:,None],tn*[1.28,1.18,1.08],tn))     # some burnt black in the firing, some pale
    if lite:                                # 10 triangles instead of 18, for walls nobody stands before
        q=np.array([0,3,15,12,5,6,10,9]);T=np.array([[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]]);e=~skirt;k=int(e.sum())
        if k:pile.add(obj,mat,P[e][:,q].reshape(-1,3),(T[None]+np.arange(k)[:,None,None]*8).reshape(-1,3),uv[e][:,q].reshape(-1,2),np.repeat(tn[e],8,0),M[e][:,q].reshape(-1,3))
        P,N,M,uv,tn,z,skirt=[v[skirt] for v in(P,N,M,uv,tn,z,skirt)]
    m=~skirt
    if m.any():pile.add(obj,mat,P[m].reshape(-1,3),(_top[None]+np.arange(m.sum())[:,None,None]*16).reshape(-1,3),uv[m].reshape(-1,2),np.repeat(tn[m],16,0),M[m].reshape(-1,3))
    if skirt.any():
        m=skirt;k=int(m.sum());Pb=P[m][:,_ring]-N[m][:,None]*(depth*.92+z[m][:,_ring]*0)[...,None];Mb=nrmz(M[m][:,_ring]-N[m][:,None]*.6);A=np.concatenate([P[m],Pb],1);pile.add(obj,mat,A.reshape(-1,3),(np.concatenate([_top,_skirt])[None]+np.arange(k)[:,None,None]*28).reshape(-1,3),np.concatenate([uv[m],uv[m][:,_ring]],1).reshape(-1,2),np.repeat(tn[m],28,0),np.concatenate([M[m],Mb],1).reshape(-1,3))
def quadgrid(rows):pass
def loose(pile,obj,at,rng,size=(.30,.10,.14),tone=(1,1,1),mat='brick',flat=True):          # single bricks lying about: a full box, two caps with sides
    for a in at:
        L,H,D=np.array(size)*rng.uniform(.9,1.05,3);L*=rng.choice([1,1,.55]);R=euler(0 if flat else rng.uniform(-.5,.5),rng.uniform(0,TAU),0 if flat else rng.uniform(-.5,.5));c=np.array([[-L/2,0,D/2],[L/2,0,D/2],[L/2,0,-D/2],[-L/2,0,-D/2]]);p=np.asarray(a,float)
        q=p+[0,H/2,0];x,y,z=R[:,0]*L/2,R[:,1]*H/2,R[:,2]*D/2;F=[(y,x,-z),(-y,x,z),(z,x,y),(-z,-x,y),(x,-z,y),(-x,z,y)];d=.008      # six faces, each a photographed brick, round a dark kernel
        bricks(pile,obj,[[q+n-u-v,q+n+u-v,q+n+u+v,q+n-u+v] for n,u,v in F],[nrmz(f[0]) for f in F],rng,joint=2*d,bevel=.014,drop=d,rough=.002,tilt=.002,chip=.006,tone=np.asarray(tone,float)*math.exp(rng.normal(0,.2)),long=.32,vary=.03);boxm(pile,obj,q,x*(1-2*d/L*1.3),y*(1-2*d/H*1.3),z*(1-2*d/D*1.3),mat,np.asarray(tone)*.25,uv0=(.05,.02),scale=20.)
def timber(pile,obj,a,b,w,h,rng,up=(0,1,0),tone=(1,1,1),ends=(0,0),mat='timber',bow=.02,scale=1.05,step=.32,rough=1.):
    """a hewn beam from a to b, w across, h along `up`. ends: how far the end is torn into splinters (0: sawn)"""
    a,b,up=[np.asarray(q,float) for q in(a,b,up)];L=np.linalg.norm(b-a);d=(b-a)/L;sx=nrmz(np.cross(d,up));sy=np.cross(sx,d);n=max(3,int(L/step)+1);v=np.linspace(0,1,n);sd=int(rng.integers(1<<16))
    pr=[];r=.16
    for (x0,y0),(x1,y1) in zip([(1,1),(-1,1),(-1,-1),(1,-1)],[(-1,1),(-1,-1),(1,-1),(1,1)]):   # section: corners rounded, two points between
        e=np.array([x1-x0,y1-y0])/2
        for q in(r,.62,1.35,2-r):pr.append(np.array([x0,y0])+e*q)
    pr=np.array(pr);m=len(pr);q=np.r_[pr,pr[:1]];g=np.r_[0,np.cumsum(np.hypot(*(np.diff(q,axis=0)*[w/2,h/2]).T))];out=nrmz(np.sign(pr)*np.abs(pr)**5)
    PP=np.zeros((n,m+1,3));NN=np.zeros_like(PP);uv=np.zeros((n,m+1,2));u0,v0=rng.random(2)*5;bw=rng.normal(0,bow,2)*L*.25
    for i in range(m+1):
        k=i%m;x=pr[k,0]*w/2;y=pr[k,1]*h/2;ln=v*L
        if ends[0]:ln=np.where(v==0,-0+ends[0]*(rng.random()**1.5-.55),ln)
        if ends[1]:ln=np.where(v==1,L-ends[1]*(rng.random()**1.5-.55),ln)
        z=np.c_[ln*.9,np.full(n,x*7),np.full(n,y*7)];f=rough*(.018*fbm(z,sd,3)+.014*noise(z*[2.6,1,1],sd+3));arch=4*v*(1-v)
        PP[:,i]=a+d*ln[:,None]+sx*(x+out[k,0]*f+bw[0]*arch)[:,None]+sy*(y+out[k,1]*f+bw[1]*arch)[:,None];NN[:,i]=nrmz(sx*out[k,0]+sy*out[k,1]);uv[:,i]=np.c_[np.full(n,g[i]/scale+u0),ln/scale+v0]
    I=np.arange(n*(m+1)).reshape(n,m+1);A,B,C,D=I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel();F=np.r_[np.c_[A,B,C],np.c_[A,C,D]];P=PP.reshape(-1,3)
    f=F[0];cr=np.cross(P[f[1]]-P[f[0]],P[f[2]]-P[f[0]])
    if cr@NN.reshape(-1,3)[f[0]]<0:F=F[:,::-1]
    pile.add(obj,mat,P,F,uv.reshape(-1,2),tone,NN.reshape(-1,3))
    for e,s in((0,-1),(n-1,1)):                                # the ends: grain seen from the front, dark
        R=PP[e,:-1];c=R.mean(0)+d*s*(-ends[0 if e==0 else 1]*.35);Q=np.r_[R,[c]];f=np.c_[np.arange(m),(np.arange(m)+1)%m,np.full(m,m)];nn=np.cross(Q[f[0,1]]-Q[f[0,0]],Q[m]-Q[f[0,0]])
        if nn@d*s<0:f=f[:,::-1]
        pile.add(obj,mat,Q,f,np.c_[(Q-c)@sx,(Q-c)@sy]/.6+[u0,v0],np.array(tone)*(.75 if not ends[0 if e==0 else 1] else 1.5),np.tile(d*s,(m+1,1)))
def boxm(pile,obj,c,x,y,z,mat,tone=(1,1,1),scale=1.,uv0=(0,0)):   # a plain block: centre and three half axes
    c,x,y,z=[np.asarray(q,float) for q in(c,x,y,z)]
    for n,u,v in((x,y,z),(-x,z,y),(y,z,x),(-y,x,z),(z,x,y),(-z,y,x)):
        P=np.array([c+n-u-v,c+n+u-v,c+n+u+v,c+n-u+v]);a,b=np.linalg.norm(u),np.linalg.norm(v);pile.add(obj,mat,P,[[0,1,2],[0,2,3]],np.array([[-a,-b],[a,-b],[a,b],[-a,b]])/scale+uv0,tone,np.tile(nrmz(n),(4,1)))
