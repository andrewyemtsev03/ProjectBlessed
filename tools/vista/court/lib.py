# Shared by the build scripts: the stone cutter of the crypt (tools/vista/choir/stonelib.py), and what this place needs besides
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.normpath(HERE+'/../choir'));sys.path.insert(0,HERE)
import stonelib as SL
from stonelib import *
import numpy as np,json,time
W=os.environ['W'];SL.SCALE.update(ashlar=2.6,flag=3.2,plaster=3.4,broken=1.8,rock=9.0,sand=4.0,carved=1.68)
SAND=np.array([.93,.80,.66])     # the tint that turns the stones' own picture into dusty stone
def V3(*a):return np.array(a,float)
def block(rng,size,n=10,broken=.5,edge=.02,rough=.005):
    """a dressed block: flat faces and a narrow worn edge, because the outer two lines of its net lie on the edge. What broke off broke off in flat cuts"""
    V,F=SL.sphere(n);s=np.asarray(size,float)/2;e=min(edge*rng.uniform(.6,1.2),s.min()*.5);g=1-2/n;p=np.where(np.abs(V)>1-1e-6,V*s,np.where(np.abs(V)>g-1e-6,np.sign(V)*(s-e),V/max(g-2/n,.2)*(s-e)*max(g-2/n,.2)/g))
    c=np.clip(p,-(s-e),s-e);d=p-c;l=np.linalg.norm(d,axis=1,keepdims=True);sd=int(rng.integers(1<<20));p=c+d/np.maximum(l,1e-9)*np.minimum(l,e);torn=np.zeros(len(p))
    for _ in range(rng.poisson(broken*4)):
        m=np.sign(rng.normal(size=3))*rng.dirichlet((.8,.8,.8))**.5;m/=np.linalg.norm(m);r=(np.abs(m)*s).sum();q=r-min(s.min()*rng.uniform(.08,.7),r*.35);x=p@m+.06*s.min()*fbm(p*4/s.max(),sd+7,3)*2;o=np.maximum(0,x-q);p-=o[:,None]*m;torn=np.maximum(torn,(o>.004)*1.)
    N=p/np.maximum(np.linalg.norm(p,axis=1,keepdims=True),1e-9);p=p+N*(rough*fbm(p*5+sd%97,sd,4)*1.8)[:,None]*(1+torn[:,None]*2.5);return p,F,torn
def save(part,pile):
    D={}
    for (o,m),d in pile.get().items():
        for k,v in d.items():D[f'{o}|{m}|{k}']=v
    os.makedirs(W+'/raw',exist_ok=True);np.savez(f'{W}/raw/{part}.npz',**D);print(part,sum(len(v) for k,v in D.items() if k.endswith('|F')),'triangles',flush=True)
def stone(p,obj,rng,size,at,rot=(0,0,0),tone=(1,1,1),kind=1,broken=.30,edge=.014,n=7,rough=.005,mat='ashlar',taper=None):
    """one whole block, all six sides; at: its middle"""
    q,F,t=block(rng,size,n,broken,edge,rough)
    if taper is not None:q=taper(q)
    loose(p,obj,rng,q,F,t,at,euler(*rot) if len(np.shape(rot))==1 else rot,tone,kind,mat)
def blockwall(p,obj,rng,a,b,th,hgt,h0=.0,course=.42,length=.85,tone=(1,1,1),cut=None,jit=.012,n=6,broken=.3,fallen=.5,var=.10,rubble=True):
    """a free wall of whole blocks from a to b (x,z), th thick. hgt(u): how high it still stands at u metres along it; cut(u,y): leave the stone out"""
    a,b=np.asarray(a,float),np.asarray(b,float);L=np.linalg.norm(b-a);d=(b-a)/L;ang=math.atan2(-d[1],d[0]);y=h0;j=0;top=0
    us=np.linspace(0,L,200);mx=max(hgt(u) for u in us)
    while y<mx:
        c=course*rng.uniform(.82,1.2);e=[-length*rng.uniform(.0,.6)]
        while e[-1]<L:e.append(e[-1]+length*rng.uniform(.6,1.45))
        for u0,u1 in zip(e[:-1],e[1:]):
            u0,u1=max(u0,0),min(u1,L);um=(u0+u1)/2
            if u1-u0<.16 or (cut and cut(um,y+c/2)):continue
            h=hgt(um)
            if y+c*.55>h:continue
            nt=2 if th>.85 and rng.random()<.5 else 1
            for k in range(nt):
                off=(k-(nt-1)/2)*th/nt;q=a+d*um+np.array([-d[1],d[0]])*(off+rng.normal(0,jit*.5));last=y+c*1.6>h
                t=np.array(tone)*(1+rng.normal(0,var))*(1+rng.normal(0,.02,3))
                stone(p,obj,rng,(u1-u0-.012,c-.010,th/nt-.008),(q[0],y+c/2,q[1]),(rng.normal(0,.003),ang+rng.normal(0,.005+.05*last),rng.normal(0,.003+.03*last)),t,1,broken+(.8*fallen if last else 0),.014,n)
        y+=c
def chip(rng,size):
    """a broken piece: flat breaks between corners that lie anywhere. Every face has its own corners, so its edges stay hard"""
    from scipy.spatial import ConvexHull
    q=rng.uniform(-1,1,(13,3));q=np.sign(q)*np.abs(q)**.62;q/=np.maximum(1,np.linalg.norm(q,axis=1,keepdims=True)/1.25);q*=np.asarray(size,float)/2;H=ConvexHull(q);F=H.simplices.copy();a,b,c=q[F[:,0]],q[F[:,1]],q[F[:,2]];f=(np.cross(b-a,c-a)*H.equations[:,:3]).sum(1)<0;F[f]=F[f][:,[0,2,1]];return q[F].reshape(-1,3),np.arange(len(F)*3).reshape(-1,3),np.ones(len(F)*3)
def scatter(p,obj,rng,pts,tone=(1,1,1),size=(.12,.6),mat='ashlar',ground=lambda x,z:0*x,sink=.25,n=5):
    """fallen pieces lying about, half sunk"""
    for x,z,k in pts:
        s=size[0]+(size[1]-size[0])*k;w=s*np.array([rng.uniform(.8,1.5),rng.uniform(.5,.85),rng.uniform(.7,1.1)]);y=float(ground(np.array([x]),np.array([z]))[0])
        q,F,t=chip(rng,w*1.15);loose(p,obj,rng,q,F,t,(x,y+w[1]*(.5-sink*rng.uniform(.4,1.4)),z),euler(rng.normal(0,.2),rng.uniform(0,TAU),rng.normal(0,.2)),np.array(tone)*(1+rng.normal(0,.13)),1,mat)
def quad(p,obj,mat,o,u,v,nu=1,nv=1,tone=(.5,.5,.5),kind=2,uv=3.):
    """a plain sheet, for what stands behind the stones"""
    o,u,v=map(lambda a:np.asarray(a,float),(o,u,v));a,b=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1));P=o+a.ravel()[:,None]*u+b.ravel()[:,None]*v;I=np.arange(len(P)).reshape(nv+1,nu+1);f=np.c_[I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel()]
    p.add(obj,mat,P,np.r_[f[:,[0,1,2]],f[:,[0,2,3]]],np.c_[a.ravel()*np.linalg.norm(u),b.ravel()*np.linalg.norm(v)]/uv,tone,kind)
def both(p,obj,mat,o,u,v,nu=1,nv=1,*a):quad(p,obj,mat,o,u,v,nu,nv,*a);quad(p,obj,mat,o,v,u,nv,nu,*a)          # seen from either side
