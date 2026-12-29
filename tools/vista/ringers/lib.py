# Builders for things of wood, iron and dressed stone. Boards, sweeps along a line, turned pieces; the pile, the noise and the hewn beam come from the glassworks (../glassworks/bricklib.py)
import math,os,sys,numpy as np
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','glassworks'))
import bricklib as BL
from bricklib import fbm,noise,sm,nrmz,TAU
A=lambda *v:np.asarray(v[0] if len(v)==1 else v,float)
class Pile(BL.Pile):                         # timber() lays its grain along v, the pictures here have it along u
    def add(s,obj,mat,P,F,UV,C=(1,1,1),N=None,D=None):
        if mat=='beam':UV=np.asarray(UV)[:,::-1]
        super().add(obj,mat,P,F,UV,C,N,D)
def beam(p,obj,a,b,w,h,rng,up=(0,1,0),tone=(1,1,1),**o):o={**dict(mat='beam',bow=.006,scale=1.7,step=.45,rough=.55),**o};BL.timber(p,obj,a,b,w,h,rng,up=up,tone=tone,**o)
ROWS=[(v/512+.006,w/512-.006) for v,w in zip((30,83,138,195,254,313,371),(83,138,195,254,313,371,426))]
def orient(P,F,N):                           # winding after the normals
    t=P[F];g=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);f=(g*N[F].sum(1)).sum(1)<0;F=F.copy();F[f]=F[f][:,::-1];return F
def board(p,obj,mat,a,b,w,t,up,rng,tone=(1,1,1),bevel=.006,seg=.6,cup=0.,wave=0.,ends=True,scale=1.6,cols=3,vary=.14,back=False):
    """a sawn board from a to b, its face looks along `up` and passes through a and b; w wide, t thick (away from up). wave: how uneven its face is"""
    a,b=A(a),A(b);L=np.linalg.norm(b-a);d=(b-a)/L;up=nrmz(A(up)-d*(A(up)@d));sx=np.cross(up,d);bv=min(bevel,w*.2,t*.45);n=max(2,int(L/seg)+1);v=np.r_[0,bv/L,np.linspace(0,1,n)[1:-1],1-bv/L,1];yb=np.r_[-bv,np.zeros(len(v)-2),-bv]
    xs=np.linspace(-1,1,cols)*(w/2-bv);X=np.r_[-w/2,-w/2,xs,w/2,w/2];Y=np.r_[-t,-bv,np.zeros(cols),-bv,-t];rd=.18*min(1,.07/w);nx=np.r_[-1,-.75,np.linspace(-rd,rd,cols),.75,1];ny=np.r_[0,.65,np.ones(cols),.65,0]
    if back:X=np.r_[X,-w/2];Y=np.r_[Y,-t];nx=np.r_[nx,-.2];ny=np.r_[ny,-1]
    m=len(X);sd=int(rng.integers(1<<16));o=rng.random(2)*7;top=Y>-t
    ln=v*L;G=np.zeros((len(v),m,3));N=np.zeros_like(G);U=np.zeros((len(v),m,2))
    if mat=='plank':r0,r1=ROWS[rng.integers(len(ROWS))];fl=rng.random()<.5
    for i in range(m):
        y=np.full(len(v),Y[i])
        if top[i]:y=y+yb*(Y[i]>-bv)-cup*(2*X[i]/w)**2+(wave*fbm(np.c_[ln*1.7,np.full(len(v),X[i]*9),0*ln],sd,3) if wave else 0)
        G[:,i]=a+d*ln[:,None]+sx*X[i]+up*y[:,None];N[:,i]=nrmz(sx*nx[i]+up*ny[i]);c=(X[i]/w+.5)
        if mat=='plank':c=1-c if fl else c;U[:,i]=np.c_[ln/2.0+o[0],np.full(len(v),r0+(r1-r0)*np.clip(c,0,1))]
        else:U[:,i]=np.c_[ln/scale+o[0],np.full(len(v),(X[i]+(0 if top[i] else np.sign(X[i])*(t-bv)))/scale+o[1])]
    N[0]=nrmz(N[0]-d*.9);N[-1]=nrmz(N[-1]+d*.9);I=np.arange(len(v)*m).reshape(len(v),m);q=lambda i,j,k,l:np.r_[np.c_[i.ravel(),j.ravel(),k.ravel()],np.c_[i.ravel(),k.ravel(),l.ravel()]];F=q(I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]);P=G.reshape(-1,3);Nn=N.reshape(-1,3);tn=A(tone)*math.exp(rng.normal(0,vary))*(1+rng.normal(0,.02,3))
    p.add(obj,mat,P,orient(P,F,Nn),U.reshape(-1,2),tn,Nn)
    if ends:
        for e,s in((0,-1),(-1,1)):R=G[e];k=np.r_[1:m-1];Q=np.r_[R[1:-1],R[[-1,0]]];f=np.array([[0,i,i+1] for i in range(1,len(Q)-1)]);nn=np.tile(d*s,(len(Q),1));p.add(obj,mat,Q,orient(Q,f,nn),np.c_[(Q-a)@sx,(Q-a)@up]/scale+o,tn*.6,nn)
def sweep(p,obj,mat,path,prof,up,tone=(1,1,1),scale=1.6,closed=False,round_=False,caps=True,wave=0.,seed=0,hard=True,uvo=(0,0)):
    """prof (x to the side, y along up) drawn along path. up: one vector, or one for every point"""
    path=A(path);n=len(path);T=np.zeros_like(path);T[1:-1]=nrmz(nrmz(path[2:]-path[1:-1])+nrmz(path[1:-1]-path[:-2]));T[0]=nrmz(path[1]-path[0]);T[-1]=nrmz(path[-1]-path[-2])
    if closed:T[0]=T[-1]=nrmz(nrmz(path[1]-path[0])+nrmz(path[-1]-path[-2]))
    up=np.broadcast_to(A(up),(n,3));S=nrmz(np.cross(up,T));Y=np.cross(T,S);S=-S;pr=A(prof)
    # the corner of a mitre is longer
    mit=np.ones(n);mit[1:-1]=1/np.maximum(np.sum(T[1:-1]*nrmz(path[1:-1]-path[:-2]),1),.5)
    q=np.r_[pr,pr[:1]];e=q[1:]-q[:-1];area=np.sum(q[:-1,0]*q[1:,1]-q[1:,0]*q[:-1,1]);on=nrmz(np.c_[e[:,1],-e[:,0]])*np.sign(area);g=np.r_[0,np.cumsum(np.linalg.norm(e,axis=1))]
    if hard:X=np.stack([pr,q[1:]],1).reshape(-1,2);NX=np.repeat(on,2,0);gu=np.stack([g[:-1],g[1:]],1).ravel();pairs=[(2*i,2*i+1) for i in range(len(pr))]
    else:nv=nrmz(on+np.roll(on,1,0));X=q;NX=np.r_[nv,nv[:1]];gu=g;pairs=[(i,i+1) for i in range(len(pr))]
    m=len(X);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];P=path[:,None]+S[:,None]*(X[None,:,:1]*mit[:,None,None])+Y[:,None]*X[None,:,1:];N=nrmz(S[:,None]*NX[None,:,:1]+Y[:,None]*NX[None,:,1:])
    if wave:P=P+N*(wave*fbm(P.reshape(-1,3)*2.1,seed,3).reshape(n,m,1))
    U=np.stack([np.broadcast_to(l[:,None],(n,m)),np.broadcast_to(gu,(n,m))],2)/scale+A(uvo);F=np.concatenate([np.r_[np.c_[I0+i,I0+j,I0+m+j],np.c_[I0+i,I0+m+j,I0+m+i]] for i,j in pairs for I0 in [np.arange(n-1)*m]]);PP=P.reshape(-1,3);NN=N.reshape(-1,3);p.add(obj,mat,PP,orient(PP,F,NN),U.reshape(-1,2)[:,::1] if mat!='beam' else U.reshape(-1,2)[:,::-1],tone,NN)
    if caps and not closed:
        import mapbox_earcut as ec
        f=ec.triangulate_float64(pr,np.array([len(pr)],np.uint32)).reshape(-1,3).astype(int)
        for k,s in((0,-1),(-1,1)):Q=path[k]+S[k]*pr[:,:1]+Y[k]*pr[:,1:];nn=np.tile(T[k]*s,(len(Q),1));p.add(obj,mat,Q,orient(Q,f,nn),pr/scale,np.asarray(tone)*.8,nn)
def lathe(p,obj,mat,c,ax,prof,tone=(1,1,1),n=20,scale=1.,side=None,hard=.5,arc=TAU):
    """turned round the axis ax through c. prof: (radius, height) from one end to the other; corners sharper than `hard` stay corners"""
    c,ax=A(c),nrmz(A(ax));s=nrmz(np.cross(ax,[0,0,1] if abs(ax[2])<.9 else [1,0,0])) if side is None else nrmz(A(side));t=np.cross(ax,s);pr=A(prof);e=np.diff(pr,axis=0);on=nrmz(np.c_[e[:,1],-e[:,0]]);X=[];NX=[];pairs=[]
    if np.sum(on[:,0]*np.linalg.norm(e,axis=1)*(pr[1:,0]+pr[:-1,0]))<0:on=-on
    for i in range(len(e)):
        n0=on[i] if i==0 or on[i]@on[i-1]<hard else nrmz(on[i]+on[i-1]);n1=on[i] if i==len(e)-1 or on[i]@on[i+1]<hard else nrmz(on[i]+on[i+1]);pairs.append((len(X),len(X)+1));X+=[pr[i],pr[i+1]];NX+=[n0,n1]
    X,NX=A(X),A(NX);m=len(X);a=np.linspace(0,arc,n+1);D=np.cos(a)[:,None]*s+np.sin(a)[:,None]*t;P=c+D[:,None]*X[None,:,:1]+ax*X[None,:,1:];N=nrmz(D[:,None]*NX[None,:,:1]+ax*NX[None,:,1:]);gl=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))];rr=max(X[:,0].max(),.01);U=np.stack([np.broadcast_to(gl,(n+1,m)),np.broadcast_to((a*rr)[:,None],(n+1,m))],2)/scale;I0=np.arange(n)*m;F=np.concatenate([np.r_[np.c_[I0+i,I0+j,I0+m+j],np.c_[I0+i,I0+m+j,I0+m+i]] for i,j in pairs]);PP,NN=P.reshape(-1,3),N.reshape(-1,3);k=np.linalg.norm(np.cross(PP[F[:,1]]-PP[F[:,0]],PP[F[:,2]]-PP[F[:,0]]),axis=1)>1e-10;p.add(obj,mat,PP,orient(PP,F[k],NN),U.reshape(-1,2)[:,::-1] if mat=='beam' else U.reshape(-1,2),tone,NN)
def rod(p,obj,mat,a,b,r,tone=(1,1,1),n=10,scale=.8):a,b=A(a),A(b);L=np.linalg.norm(b-a);lathe(p,obj,mat,a,b-a,[(0,0),(r*.8,0),(r,r*.2),(r,L-r*.2),(r*.8,L),(0,L)],tone,n,scale)
def box(p,obj,mat,c,h,rng=None,R=None,tone=(1,1,1),bv=.006,scale=1.,vary=.06):
    """a block with broken edges. h: half sizes; R: its axes as rows"""
    R=np.eye(3) if R is None else A(R);c=A(c);h=A(h);bv=min(bv,h.min()*.4);o=(rng.random(2)*5 if rng is not None else np.zeros(2));tn=A(tone)*(math.exp(rng.normal(0,vary)) if rng is not None else 1);P=[];N=[];U=[];F=[]
    for ax in range(3):
        for s in(-1,1):
            u,v=(ax+1)%3,(ax+2)%3;k=len(P);g=[(-1,-1),(1,-1),(1,1),(-1,1)]
            if h[u]<h[v] and mat in('oak','beam','plank'):pass
            for a,b in g:q=np.zeros(3);q[ax]=s*h[ax];q[u]=a*(h[u]-bv);q[v]=b*(h[v]-bv);m=np.zeros(3);m[ax]=s;m[u]=a*.28;m[v]=b*.28;P.append(q);N.append(m);lu,lv=(q[u],q[v]) if h[u]>=h[v] else(q[v],q[u]);U.append([lu/scale+o[0],lv/scale+o[1]])
            F+=[[k,k+1,k+2],[k,k+2,k+3]]
    P=A(P);N=nrmz(A(N));E=[]
    from itertools import combinations
    # chamfers: join corners of neighbouring faces that belong to one edge
    for i,j in combinations(range(6),2):
        if i//2==j//2:continue
        a=[4*i+k for k in range(4)];b=[4*j+k for k in range(4)];pr=[(x,y) for x in a for y in b if np.all(np.sign(P[x])==np.sign(P[y]))]
        if len(pr)==2:E+=[[pr[0][0],pr[0][1],pr[1][1]],[pr[0][0],pr[1][1],pr[1][0]]]
    for sx in(-1,1):
        for sy in(-1,1):
            for sz in(-1,1):k=[i for i in range(24) if np.all(np.sign(P[i])==(sx,sy,sz))];E.append(k)
    F=np.array(F+E);P2=c+P@R;N2=N@R;p.add(obj,mat,P2,orient(P2,F,N2),np.array(U)[:,::-1] if mat=='beam' else np.array(U),tn,N2)
def stones(p,obj,C,N,rng,tone=(1,1,1),lite=True,scale=1.7,mat='stone',btone=None,**o):          # dressed blocks: bricks() with the face of one rock laid over each, every one from another place
    t=BL.Pile();BL.bricks(t,'x',C,N,rng,**{**dict(joint=.010,bevel=.016,drop=.012,rough=.0025,tilt=.006,chip=.010,vary=.12,lite=lite,mat='y',tone=btone),**o})
    for P,F,UV,T,M in t.d.get(('x','y'),[]):
        k=next(k for k in(8,16,28) if len(P)%k==0 and np.all(F//k==(F//k)[:,:1]));f=np.repeat(M.reshape(-1,k,3).mean(1),k,0);a=np.abs(f).argmax(1);uv=np.where((a==0)[:,None],P[:,[2,1]],np.where((a==1)[:,None],P[:,[0,2]],P[:,[0,1]]))/scale+np.repeat(rng.random((len(P)//k,2))*7,k,0);p.add(obj,mat,P,F,uv,T*A(tone),M)
def bez(a,b,c,n=12):t=np.linspace(0,1,n)[:,None];return(1-t)**2*A(a)+2*t*(1-t)*A(b)+t*t*A(c)
rect=lambda w,h,b=.012:[(-w/2+b,-h/2),(w/2-b,-h/2),(w/2,-h/2+b),(w/2,h/2-b),(w/2-b,h/2),(-w/2+b,h/2),(-w/2,h/2-b),(-w/2,-h/2+b)]
