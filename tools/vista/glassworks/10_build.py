# Builds the parts out of the plan: python 10_build.py floor|walls|roof|kilns|front|walk -> W/raw/<part>.npz
import os,sys,json,math,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bricklib import *
import layout as L
from shapely.geometry import Point,box,Polygon
from shapely.ops import unary_union
W=os.environ['W'];os.makedirs(W+'/raw',exist_ok=True)
FIRE=np.array([.62,.46,.42]);H=L.height
# ==================================================================================== floor
def lift3(q):q=np.asarray(q,float);return np.stack([q[...,0],H(q[...,0],q[...,1]),q[...,1]],-1)      # x,z -> on the ground
def nor(C):n=np.cross(C[:,1]-C[:,0],C[:,3]-C[:,0]);return nrmz(np.where(n[:,1:2]<0,-n,n))
RING=1.55                                   # how far the paved hearth reaches out in front of a kiln
def field(x0,x1,z0,z1,rng,long=.44,course=.172,along='x',bond=.5):
    """running bond inside a rectangle, cut clean at its edges. returns quads x,z (n,4,2)"""
    a0,a1,b0,b1=(x0,x1,z0,z1) if along=='x' else(z0,z1,x0,x1);n=max(1,round((b1-b0)/course));h=(b1-b0)/n;Q=[]
    for i in range(n):
        o=a0-long*((i%2)*bond+.03*rng.normal());k=np.arange(int((a1-a0)/long)+3)*long+o;e=np.clip(k+rng.normal(0,.007,len(k)),a0,a1);b=b0+i*h;wob=lambda u:.010*np.sin(u*.7+i*.05)+.006*np.sin(u*1.9+3)
        for u,v in zip(e[:-1],e[1:]):
            if v-u<.06:continue
            y0,y1=b+(wob((u+v)/2) if i else 0),b+h+(wob((u+v)/2) if i<n-1 else 0);Q.append([[u,y0],[v,y0],[v,y1],[u,y1]])
    Q=np.array(Q);return Q if along=='x' else Q[...,::-1][:,[0,3,2,1]]
def soot_at(x,z):                           # 0..1, how black the ground is: fans in front of the mouths, a little everywhere round the kilns
    s=0*np.asarray(x,float)
    for k in L.KILNS:
        dx,dz=x-k['x'],z-k['z'];r=np.hypot(dx,dz)-L.kiln_r(k);a=np.abs((np.arctan2(dx,dz)-k['ry']+math.pi)%TAU-math.pi);s=np.maximum(s,np.exp(-np.maximum(r,0)/(.9+2.6*np.exp(-(a/.42)**2)))*(.55+.45*np.exp(-(a/.6)**2)))
    return s
def bond(kind,hx,hz,rng):                   # a rectangle -hx..hx, -hz..hz full of bricks of one kind. quads x,z
    if kind=='run_x':return field(-hx,hx,-hz,hz,rng,long=.40,course=.165)
    if kind=='run_z':return field(-hx,hx,-hz,hz,rng,long=.36,course=.15,along='z',bond=.33)
    if kind=='small':return field(-hx,hx,-hz,hz,rng,long=.235,course=.118)
    if kind=='edge':return field(-hx,hx,-hz,hz,rng,long=.32,course=.088)
    if kind=='tile':return field(-hx,hx,-hz,hz,rng,long=.46,course=.44,bond=.5)
    Q=[];a=.36;b=a/2
    if kind=='basket':
        n=int(2*hx/a)+2;m=int(2*hz/a)+2
        for i in range(n):
            for j in range(m):
                x,z=-hx+i*a,-hz+j*a
                for k in range(2):Q.append([x,z+k*b,x+a,z+(k+1)*b] if (i+j)%2 else [x+k*b,z,x+(k+1)*b,z+a])
    else:                                   # herringbone, two bricks long to one wide
        n=int((hx+hz)*2/b)+6
        for j in range(-2,int(2*hz/b)+3):
            for i in range(-n,n):
                x=-hx+b*(4*i+j);z=-hz+b*j
                if -hx-a<x<hx+a:Q+=[[x,z,x+a,z+b],[x+a,z,x+a+b,z+a]]
    Q=np.array(Q);Q[:,[0,2]]=np.clip(Q[:,[0,2]],-hx,hx);Q[:,[1,3]]=np.clip(Q[:,[1,3]],-hz,hz);Q=Q[(Q[:,2]-Q[:,0]>.05)&(Q[:,3]-Q[:,1]>.05)];x0,z0,x1,z1=Q.T;return np.stack([np.c_[x0,z0],np.c_[x1,z0],np.c_[x1,z1],np.c_[x0,z1]],1)+rng.normal(0,.004,(len(Q),4,2))
def cutout(Q,x,z,hx,hz,t):                  # keep=mask, Q pushed out of a turned rectangle
    c,s=math.cos(t),math.sin(t);R=np.array([[c,-s],[s,c]]);q=(Q-[x,z])@R;h=np.array([hx,hz]);m=q.mean(1);inn=(np.abs(q)<h).all(2);keep=~((np.abs(m)<h).all(1)|(inn.sum(1)>=3));d=h-np.abs(q);ax=np.argmin(d,2);sg=np.sign(q);p=q.copy()
    for k in(0,1):e=inn&(ax==k);p[...,k]=np.where(e,sg[...,k]*h[k],p[...,k])
    p=np.where(inn[...,None],p,q);w=np.abs(np.sum(p[:,:,0]*np.roll(p[:,:,1],-1,1)-np.roll(p[:,:,0],-1,1)*p[:,:,1],1))/2;keep&=w>.006;return keep,p@R.T+[x,z]
def floor():
    rng=np.random.default_rng(21);p=Pile();X,ZB,ZF=L.X,L.ZB,L.ZF;ks=[(k['x'],k['z'],L.kiln_r(k)) for k in L.KILNS];D=L.DRAIN;S=[]
    def put(q,kind,tone=(1,1,1),lift=0.):q=np.asarray(q,float);S.append([q,np.full(len(q),kind),np.tile(np.asarray(tone,float),(len(q),1)),np.full(len(q),float(lift))])
    def cut(*a):                            # everything laid so far makes room
        for g in S:k,q=cutout(g[0],*a);g[0]=q[k];g[1]=g[1][k];g[2]=g[2][k];g[3]=g[3][k]
    # three floors of three times: the oldest by the kilns, one relaid the other way left of the gutter, a cheaper one near the gate
    x0=D['x'];put(field(x0,X,ZB,D['bz'],rng),0,(1.0,.94,.90));put(field(-X,x0,ZB,ZF+.5,rng,long=.38,course=.160,along='z',bond=.5),0,(.84,.76,.74));put(field(x0,X,D['bz'],ZF+.5,rng,long=.35,course=.145,bond=.33),0,(.90,.76,.68))
    put(field(-11,11,ZF+.5,20,rng,course=.18),2)                          # outside: the yard before the gate, going to pieces
    for x,z,hx,hz,t,kind,tone,lift in L.PATCHES:
        cut(x,z,hx,hz,t);q=bond(kind,hx,hz,rng);c,s=math.cos(t),math.sin(t);put(q@np.array([[c,-s],[s,c]]).T+[x,z],4,tone,lift)
    K=D['w']/2+D['kerb'];zm,lz=(D['z0']+D['z1'])/2,(D['z1']-D['z0'])/2;xm,lx=(D['x']+D['x1'])/2,(D['x1']-D['x'])/2;cut(D['x'],zm,K,lz,0);cut(xm,D['bz'],lx,K,0);cut(D['x'],D['bz'],D['sump'],D['sump'],0)
    Q,K_,T,SK=[np.concatenate([g[i] for g in S]) for i in range(4)];K=K_
    for x,z,r in ks:                         # cut clean at the round hearths
        R=r+RING;d=np.hypot(Q[...,0]-x,Q[...,1]-z);c=np.hypot(Q[...,0].mean(1)-x,Q[...,1].mean(1)-z);keep=(d>R).sum(1)>=2;Q,K,T,SK,d=Q[keep],K[keep],T[keep],SK[keep],d[keep];v=Q-[x,z];f=np.maximum(R/np.maximum(d,1e-6),1);Q=[x,z]+v*f[...,None]
        a=lambda q:np.abs(np.sum(q[:,:,0]*np.roll(q[:,:,1],-1,1)-np.roll(q[:,:,0],-1,1)*q[:,:,1],1))/2;keep=a(Q)>.010;Q,K,T,SK=Q[keep],K[keep],T[keep],SK[keep]
        rr=r-.12
        for i,w in enumerate([.44,.175,.44,.175,.44]):                       # rings: bricks on edge and lying ones by turns
            n=int(TAU*(rr+w/2)/(.165 if w>.3 else .43));e=np.linspace(0,TAU,n+1)+rng.random();r1=min(rr+w,R);S_=lambda r,t:[x+r*math.sin(t),z+r*math.cos(t)];q=np.array([[S_(rr,e[j]),S_(rr,e[j+1]),S_(r1,e[j+1]),S_(r1,e[j])] for j in range(n)]);rr=r1
            if w>.3:q=q[:,[1,2,3,0]]
            m=q.mean(1);ok=(np.abs(m[:,0])<X)&(m[:,1]>ZB)
            for x2,z2,r2 in ks:
                if (x2,z2)!=(x,z):ok&=np.hypot(m[:,0]-x2,m[:,1]-z2)>r2+RING
            Q=np.r_[Q,q[ok]];K=np.r_[K,np.full(ok.sum(),3)];T=np.r_[T,np.tile(FIRE*1.05,(ok.sum(),1))];SK=np.r_[SK,np.zeros(ok.sum())]
    m=Q.mean(1);x,z=m.T;w=np.zeros(len(Q));n3=lambda f,s,o=3:fbm(np.c_[x*f,0*x,z*f],s,o)
    for a,b,r in L.WOUNDS:d=np.hypot(x-a,z-b)+.38*r*fbm(np.c_[x*1.6,0*x,z*1.6],9,2)*1.6;w=np.maximum(w,np.clip(1.45-d/r,0,1.45))
    out=np.where(z>ZF+.6,np.clip((np.hypot(x*.62,z-ZF)-1.0)/6.5,0,1)+.45*n3(.6,12),0);rot=sm(.18,.5,n3(.55,14)+.25*n3(2.1,15,2))       # where the paving has gone rotten bricks come out by twos and threes
    gone=(w>.45+.35*rng.random(len(Q)))|(rng.random(len(Q))<.004+.20*rot*(K!=3))|(out>.55*rng.random(len(Q))+.35);inside=np.zeros(len(Q),bool)
    for a,b,r in ks:inside|=np.hypot(x-a,z-b)<r-.45
    Q,K,T,SK,w,gone,m,out,rot=[q[~inside] for q in(Q,K,T,SK,w,gone,m,out,rot)];rim=~gone&((w>.12)|(out>.2));G=np.c_[m[gone]]
    from scipy.spatial import cKDTree
    if len(G):rim|=~gone&(cKDTree(G).query(m)[0]<.34)
    # the kerbs of the gutter
    kd=lambda v:np.minimum(np.where((v[:,1]>D['z0'])&(v[:,1]<D['z1']),np.abs(v[:,0]-D['x']),9),np.where((v[:,0]>D['x'])&(v[:,0]<D['x1']),np.abs(v[:,1]-D['bz']),9));rim|=~gone&(K==3)*False
    C=lift3(Q)[~gone];w,K,T,SK,m,rim,rot=[q[~gone] for q in(w,K,T,SK,m,rim,rot)];N=nor(C)
    flip=np.cross(C[:,1]-C[:,0],C[:,3]-C[:,0])[:,1]<0;C[flip]=C[flip][:,[1,0,3,2]]
    sunk=SK-np.minimum(rng.exponential(.0045,len(C)),.024)-w*.012*rng.random(len(C))-.010*rot*rng.random(len(C));crack=rng.random(len(C))<.07+.16*rot
    if crack.any():                          # broken across: two pieces, a gap, not quite level any more
        q=C[crack];f=rng.uniform(.3,.7,(len(q),1));g=f+rng.normal(0,.07,f.shape);a=q[:,0]*(1-f)+q[:,1]*f;b=q[:,3]*(1-g)+q[:,2]*g;C=np.r_[C[~crack],np.stack([q[:,0],a,b,q[:,3]],1),np.stack([a,q[:,1],q[:,2],b],1)];J=lambda v:np.r_[v[~crack],v[crack],v[crack]];N,K,T,m,rim,rot=J(N),J(K),J(T),J(m),J(rim),J(rot);sunk=np.r_[sunk[~crack],sunk[crack],sunk[crack]-.006]
    x,z=m.T;tone=T*(1+.26*n3(.23,31)+.20*n3(1.1,32,2))[:,None] if len(T)==len(x) else T;odd=rng.random(len(C))<.035;tone=np.where(odd[:,None],tone*rng.choice([.45,.6,1.5,1.75],(len(C),1)),tone)       # a brick of another baking put in here and there
    ins=(np.abs(x)<9.6)&(z>-8)&(z<9.5);area=np.where(z>ZF+.5,'yard',np.where(ins,np.where(z<-2.5,'far',np.where(z<2.4,'mid','near')),np.where(x<0,'side_left','side_right')))
    for a in np.unique(area):
        i=area==a;bricks(p,'floor_'+a,C[i],N[i],rng,tilt=.014,lift=sunk[i],skirt=rim[i],depth=.075,tone=tone[i],chip=.022,drop=.016,bevel=.02,joint=.015,vary=.20,lite=a not in('far','mid','near'))
    # the gutter: worn stone kerbs, some pushed out of line, some gone; bricks on its bottom; the grate over the pit
    inr=lambda a,b,e=0:any(math.hypot(a-q[0],b-q[1])<q[2]+RING+e for q in ks)
    def kerb(cx,cz,l,ax):
        if inr(cx,cz) or rng.random()<.07:return
        u=np.array([math.cos(ax),0,math.sin(ax)]);v=np.array([-u[2],0,u[0]]);y=float(H(cx,cz))+.0+rng.normal(-.002,.006);t=rng.normal(0,.012,2);up=nrmz(np.array([t[0],1,t[1]]));boxm(p,'floor_gutter',np.array([cx,y-.055,cz])+rng.normal(0,.006,3)*[1,0,1],nrmz(u-up*(u@up))*(l/2-.008),up*.055,nrmz(v-up*(v@up))*(D['kerb']/2-.012),'stone',np.array([.40,.37,.35])*rng.uniform(.65,1.25),.9,rng.random(2)*3)
    o=D['w']/2+D['kerb']/2
    for s in(-1,1):
        v=D['z0']+.1
        while v<D['z1']-.1:
            l=rng.uniform(.45,.85)
            if not(abs(v+l/2-D['bz'])<D['sump']+l/2-.02 or (s>0 and abs(v+l/2-D['bz'])<D['w']/2+.02)):kerb(D['x']+s*o,v+l/2,l,math.pi/2)
            v+=l
        v=D['x']+D['sump']+.02
        while v<D['x1']-.1:l=min(rng.uniform(.45,.85),D['x1']-v);kerb(v+l/2,D['bz']+s*o,l,0);v+=l
    q=np.r_[field(D['x']-D['w']/2,D['x']+D['w']/2,D['z0'],D['z1'],rng,long=.30,course=.15,along='z'),field(D['x']+D['w']/2,D['x1'],D['bz']-D['w']/2,D['bz']+D['w']/2,rng,long=.30,course=.15)];mm=q.mean(1);q=q[[not inr(a,b,-.2) and abs(a)<X for a,b in mm]];C=np.stack([q[...,0],np.full(q.shape[:2],L.WATER-D['deep']),q[...,1]],-1);n=nor(C);fl=np.cross(C[:,1]-C[:,0],C[:,3]-C[:,0])[:,1]<0;C[fl]=C[fl][:,[1,0,3,2]];bricks(p,'floor_gutter',C,n,rng,tone=(.42,.42,.42),lite=True)
    S0=D['sump'];cx,cz=D['x'],D['bz'];yt=float(H(np.array([cx+.45]),np.array([cz-.5]))[0])-.002
    for a,b,u in((0,-1,0),(0,1,0),(-1,0,1),(1,0,1)):e=S0-.09;boxm(p,'floor_gutter',(cx+a*e,yt-.05,cz+b*e),(S0 if not u else .085,0,0),(0,.05,0),(0,0,.085 if not u else S0-.17),'stone',(.34,.32,.31),.9,rng.random(2))
    for i in range(9):
        u=-S0+.24+i*(2*S0-.48)/8;b0,b1=-S0+.12,S0-.12
        if i==5:continue                    # one bar is gone, one is bent down
        if i==6:b1=.05
        timber(p,'floor_gutter',(cx+u,yt-.016-(.03 if i==2 else 0),cz+b0),(cx+u,yt-.016,cz+b1),.034,.022,rng,mat='iron',tone=(.35,.36,.38),step=.4,rough=.15,bow=.01)
    for b in(-.28,.28):timber(p,'floor_gutter',(cx-S0+.12,yt-.024,cz+b),(cx+S0-.12,yt-.024,cz+b),.034,.018,rng,mat='iron',tone=(.35,.36,.38),step=.4,rough=.15,bow=.005)
    # what lies under the bricks: soil, sand, ash
    g=.16;xs=np.r_[-40,-34,-29,-25,-22,-19.5,-17.5,-16,-15,np.arange(-14.4,14.41,g),15,16,17.5,19.5,22,25,29,34,40];zs=np.r_[-36,-31,-27,-23.5,-21,-19,-17.5,np.arange(-16.5,20.01,g),21.5,23.5,26,30,35,40];gx,gz=np.meshgrid(xs,zs);hh=H(gx,gz)-.014;q=np.c_[gx.ravel(),0*gx.ravel(),gz.ravel()];r=fbm(q*1.3,41,3).reshape(gx.shape);hh+=np.where(gz>ZF+.6,.012*r,.0);hh-=np.where(L.drain(gx,gz)<D['w']/2+.12,.035,0)
    for a,b,rr in L.WOUNDS:d=np.hypot(gx-a,gz-b)/rr;hh-=.045*np.clip(1.25-d,0,1)*(1+.6*r)
    o=np.clip((np.hypot(gx*.62,gz-ZF)-2.4)/6,0,1)*(gz>ZF+.6);hh+=o*(.05+.09*np.clip(r+.2,-1,1));I=np.arange(gx.size).reshape(gx.shape);a,b,c,d=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel();P=np.c_[gx.ravel(),hh.ravel(),gz.ravel()];p.add('floor_bed','dirt',P,np.r_[np.c_[a,b,c],np.c_[a,c,d]],P[:,[0,2]]/1.7,(1,1,1))
    for a,b,r in L.WOUNDS:                   # the bricks that came out lie about, low
        k=rng.integers(3,7);t=rng.random(k)*TAU;d=r*rng.uniform(.2,1.5,k);xx=a+np.sin(t)*d;zz=b+np.cos(t)*d;loose(p,'floor_loose',np.c_[xx,H(xx,zz)-.045,zz],rng,size=(.38,.075,.165),tone=(.75,.68,.66),flat=False if r>.65 else True)
    # sand and ash trodden into the paving: a thin sheet that lies in the low places; the bricks' backs look through it
    for k,(cx,cz,ra,rb,t,h,what) in enumerate(L.DRIFTS):
        g=.055;u,v=np.meshgrid(np.arange(-ra*1.15,ra*1.15,g),np.arange(-rb*1.15,rb*1.15,g));c,s=math.cos(t),math.sin(t);x=cx+u*c-v*s;z=cz+u*s+v*c;q=np.c_[x.ravel(),0*x.ravel(),z.ravel()];f=np.clip(1-np.hypot(u/ra,v/rb)-.30*fbm(q*1.4,61+k,3).reshape(u.shape),-1,1);y=h*1.15*f**1*(f>0)-.016+.010*fbm(q*3.1,71+k,3).reshape(u.shape)-.02*(f<=0);y=H(x,z)+np.minimum(y,.032);I=np.arange(u.size).reshape(u.shape);a,b,e,d=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel();F=np.r_[np.c_[a,b,e],np.c_[a,e,d]];F=F[(f.ravel()[F]>-.02).any(1)&(L.drain(x,z).ravel()[F]>D['w']/2+.02).all(1)]
        if len(F):P=np.c_[x.ravel(),y.ravel(),z.ravel()];i,w=np.unique(F,return_inverse=True);p.add('floor_drift',what if what=='sand' else 'dirt',P[i],w.reshape(-1,3),P[i][:,[0,2]]/.9,(1,1,1) if what=='sand' else (.85,.86,.92))
    # glass ground into the joints and strewn in from the sides: flat splinters, thickest at the edge of the floor
    n=5200;x=rng.uniform(-10.5,10.5,n);z=rng.uniform(-7.5,10.4,n);e=np.maximum(np.maximum(np.abs(x)-5.2,z-4.6),0)/3.4;cl=fbm(np.c_[x*.8,0*x,z*.8],81,3);k=rng.random(n)<.05+.75*np.clip(e+.9*np.clip(cl-.08,0,1)*(.35+e),0,1)
    for a,b,q in L.HOLLOWS[:0]:pass
    k&=L.drain(x,z)>.2;x,z=x[k],z[k];mats=['cullet_green','cullet_aqua','cullet_amber'];pick=np.argmax(np.stack([fbm(np.c_[x*.5+9*i,0*x,z*.5],83+i,2)+[.12,0,-.10][i]+.25*rng.random(len(x)) for i in range(3)]),0);B={i:[[],[],0] for i in range(3)};yy=H(x,z)
    for a,b,y,i in zip(x,z,yy,pick):
        m=rng.integers(3,6);t=np.sort(rng.random(m)*.7+np.arange(m))/m*TAU;R=(.014+.046*rng.random()**2.4)*rng.uniform(.5,1.2,m);ax=rng.random()*TAU;q=np.c_[np.cos(t)*R*1.5,np.sin(t)*R]@np.array([[math.cos(ax),-math.sin(ax)],[math.sin(ax),math.cos(ax)]]);tl=rng.normal(0,.16,2);h=.004+.010*rng.random()+q@tl;P=np.r_[np.c_[a+q[:,0],y+h,b+q[:,1]],np.c_[a+q[:,0],y+0*h-.012,b+q[:,1]]];F=[[0,j+1,j] for j in range(1,m-1)]+[f for j in range(m) for f in([j,(j+1)%m,m+j],)];l=B[i];l[0].append(P[np.array(F)].reshape(-1,3))
    for i in range(3):
        if B[i][0]:P=np.concatenate(B[i][0]);t=P.reshape(-1,3,3);nn=nrmz(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]));p.add('floor_glass',mats[i],P,np.arange(len(P)).reshape(-1,3),P[:,[0,2]]*2,np.array([1,1,1])*np.repeat(.25+.75*rng.random(len(t)),3)[:,None],np.repeat(nn,3,0))
    p.save(W+'/raw/floor.npz')
# ==================================================================================== walls
def frame(wall):                            # u axis, normal into the hall, point(u,v,depth into the wall)
    if wall=='far':return np.array([1.,0,0]),np.array([0,0,1.]),lambda u,v,d=0:np.stack([u,v,L.ZB-d+0*u],-1)
    if wall=='left':return np.array([0,0,-1.]),np.array([1.,0,0]),lambda u,v,d=0:np.stack([-L.X-d+0*u,v,u],-1)
    if wall=='right':return np.array([0,0,1.]),np.array([-1.,0,0]),lambda u,v,d=0:np.stack([L.X+d+0*u,v,u],-1)
def arch(w,n=24):t=np.linspace(0,math.pi,n);return np.c_[np.cos(t)*w/2,np.sin(t)*w/2]
def wall(p,name,u0,u1,rng):
    U,N,M=frame(name);obj='wall_'+name;c=.118;l=.33;R=.27;wins=[w for w in L.WINDOWS if w['wall']==name];Q=[];K=[]
    for i in range(int(L.PLATE/c)+1):
        o=u0-l*((i%2)*.5+.06*rng.normal())-(.08 if i%6==5 else 0);ll=l if i%6 else l*.52                      # every sixth course shows its ends
        e=np.clip(np.arange(int((u1-u0)/ll)+3)*ll+o+0*rng.normal(size=int((u1-u0)/ll)+3),u0,u1);a,b=e[:-1],e[1:];k=(b-a)>.07;a,b=a[k],b[k];top=L.wall_top(name,(a+b)/2);k=(i+1)*c<top+.02;a,b=a[k],b[k];Q.append(np.stack([np.stack([a,0*a+i*c],-1),np.stack([b,0*a+i*c],-1),np.stack([b,0*a+(i+1)*c],-1),np.stack([a,0*a+(i+1)*c],-1)],1))
    Q=np.concatenate(Q)
    for w in wins:                           # openings, with an arch of bricks on edge over them
        r=w['w']/2;rel=Q-[w['c'],0];cx=rel.mean(1);side=r+.0;inb=(cx[:,1]>w['sill'])&(cx[:,1]<w['spring']);k=inb&(np.abs(rel[...,0])<side).all(1);Q,rel,inb=Q[~k],rel[~k],inb[~k]
        cut=inb[:,None]&(np.abs(rel[...,0])<side);Q[...,0]=np.where(cut,w['c']+np.sign(rel.mean(1)[:,:1])*side,Q[...,0])
        rel=Q-[w['c'],w['spring']];d=np.hypot(rel[...,0],rel[...,1]);up=rel.mean(1)[:,1]>0;k=up&((d<r+R).sum(1)>2);Q,rel,d,up=Q[~k],rel[~k],d[~k],up[~k];f=np.where(up[:,None]&(d<r+R),(r+R)/np.maximum(d,1e-6),1);Q=[w['c'],w['spring']]+rel*f[...,None]
        n=int(math.pi*(r+R/2)/.115);t=np.linspace(0,math.pi,n+1);V=lambda q,a:np.stack([w['c']+np.cos(a)*q,w['spring']+np.sin(a)*q],-1);C=np.stack([V(r,t[:-1]),V(r+R,t[:-1]),V(r+R,t[1:]),V(r,t[1:])],1);bricks(p,obj,M(C[...,0],C[...,1],-.022),N,rng,tone=(.82,.80,.80),joint=.011,bevel=.014,long=.33,vary=.2)
        # the reveals and the sill
        D=.30
        for s in(-1,1):
            m=int((w['spring']-w['sill'])/c);v=np.linspace(w['sill'],w['spring'],m+1);uu=np.full(m,w['c']+s*r);C=np.stack([M(uu,v[:-1],0),M(uu,v[:-1],D),M(uu,v[1:],D),M(uu,v[1:],0)],1);bricks(p,obj,C if s<0 else C[:,[1,0,3,2]],-s*U,rng,tone=(.7,.7,.7),long=.33,bed='dirt')
        A,B2=V(r,t[:-1]),V(r,t[1:]);C=np.stack([M(A[:,0],A[:,1],0),M(A[:,0],A[:,1],D),M(B2[:,0],B2[:,1],D),M(B2[:,0],B2[:,1],0)],1);nn=-(np.cos((t[:-1]+t[1:])/2)[:,None]*U+np.sin((t[:-1]+t[1:])/2)[:,None]*np.array([0,1.,0]));fl=(np.cross(C[:,1]-C[:,0],C[:,3]-C[:,0])*nn).sum(1)<0;C[fl]=C[fl][:,[1,0,3,2]];bricks(p,obj,C,nn,rng,tone=(.6,.6,.6),long=.33,bed='dirt')
        e=np.linspace(-r-.12,r+.12,5)+w['c']
        for a,b in zip(e[:-1],e[1:]):cc=M(np.array((a+b)/2),np.array(w['sill']-.05),D/2-.07);boxm(p,obj,cc+rng.normal(0,.006,3),U*((b-a)/2-.006),[0,.07,0],-N*(D/2+.10),'stone',np.array([.62,.60,.57])*rng.uniform(.8,1.15),1.2,rng.random(2))
    k=rng.random(len(Q))>.012;m=Q.mean(1);patch=fbm(np.c_[m*[.45,.55],0*m[:,0]],51 if name=='far' else 52 if name=='left' else 53,3);k&=~((patch>.38)&(rng.random(len(Q))<.35));bad=(patch>.30)
    tone=(1+.22*fbm(np.c_[m*.3,0*m[:,0]],55,3))[:,None]*np.where((patch<-.34)[:,None],[1.16,1.02,.94],[1,1,1]);C=M(Q[...,0],Q[...,1],0*Q[...,0]);nn=np.broadcast_to(N,(len(C),3))
    if np.cross(C[0,1]-C[0,0],C[0,3]-C[0,0])@N<0:C=C[:,[1,0,3,2]]
    lift=np.where(bad,-.012*rng.random(len(Q)),0)+rng.normal(0,.003,len(Q));bricks(p,obj,C[k],nn[k],rng,lift=lift[k],tone=tone[k],long=.33,joint=.012,bevel=.014,drop=.013,tilt=.007,chip=.012,lite=True)
    pl=C-nn[:,None]*.013;i=np.arange(len(C))[:,None]*4;p.add(obj,'dirt',pl.reshape(-1,3),np.r_[i+[0,1,2],i+[0,2,3]],Q.reshape(-1,2)/1.3,(1.9,1.8,1.65),np.repeat(nn,4,0))
    # what is behind the face, and the torn top
    s=.165;e=np.arange(u0,u1,s);mid=e+s/2;top=np.array([Q[(Q[:,0,0]<=x)&(Q[:,1,0]>x)][:,2,1].max(initial=0) for x in mid]);T=L.T;last=0
    for x,y in zip(mid,top):
        hole=[w for w in wins if abs(x-w['c'])<w['w']/2+.02];lo=0
        for w in hole:                       # in two pieces: under the sill, over the arch
            yb=w['sill']-.06;boxm(p,obj+'_core',M(np.array(x),np.array(yb/2),T/2+.01),U*s/2,[0,yb/2,0],N*(T/2-.012),'dirt',(.8,.8,.8),1.3);lo=w['spring']+math.sqrt(max((w['w']/2)**2-(x-w['c'])**2,0))+.03
        if y-lo>.02:boxm(p,obj+'_core',M(np.array(x),np.array((lo+y)/2-.008),T/2+.01),U*s/2,[0,(y-lo)/2,0],N*(T/2-.012),'dirt',(1.3,1.2,1.1),1.3,(x,y))
    P=[];n=4
    for x,y in zip(mid,top):                 # headers lying across the wall
        if y>L.PLATE-.12:continue
        for j in range(n if y>.2 else 0):
            if rng.random()<.24:continue
            d0,d1=j*T/n,(j+1)*T/n;P.append(np.stack([M(np.array(a),np.array(y),d) for a,d in((x-s/2,d1),(x-s/2,d0),(x+s/2,d0),(x+s/2,d1))]))
    if P:
        P=np.array(P)+0.;n_=nor(P);f=np.cross(P[:,1]-P[:,0],P[:,3]-P[:,0])[:,1]<0;P[f]=P[f][:,[1,0,3,2]];bricks(p,obj,P,n_,rng,lift=rng.choice([-.06,0,0,.12],len(P))*rng.random(len(P))+.01,skirt=True,depth=.12,tone=(.60,.55,.52),long=.25,tilt=.05,vary=.35)
        k=[(x,y) for x,y in zip(mid,top) if .2<y<=L.PLATE-.12 and rng.random()<.62]          # and broken ones lying across, every way
        if k:q=np.array([M(np.array(x+rng.normal(0,.05)),np.array(y-.015),rng.uniform(.06,T-.06)) for x,y in k]);loose(p,obj,q,rng,size=(.27,.105,.14),tone=(.50,.45,.43),flat=False)
def window(p,w,rng):                        # iron bars and what is left of the glass, one pane = one quad of its own
    U,N,M=frame(w['wall']);r=w['w']/2;d=.24;ir=(.8,.8,.85);nx=4;px=w['w']/nx;py=.44;y0,y1=w['sill'],w['spring'];rows=int(round((y1-y0)/py));py=(y1-y0)/rows;o='window_'+w['id']
    bar=lambda a,b,t,e=.012:timber(p,'window_bars',M(np.array(a[0]+w['c']),np.array(a[1]),d),M(np.array(b[0]+w['c']),np.array(b[1]),d),t,e*2,rng,up=N,tone=ir,mat='iron',bow=.002,step=.5,rough=.12)
    for i in range(1,nx):x=-r+i*px;bar((x,y0),(x,y1+math.sqrt(r*r-x*x)-.0),.034 if i==2 else .022)
    for j in range(rows+1):bar((-r,y0+j*py),(r,y0+j*py),.05 if j in(0,rows) else .022)
    bar((-math.sqrt(r*r-py*py),y1+py),(math.sqrt(r*r-py*py),y1+py),.022)
    pts=arch(w['w']-.05,9)
    for a,b in zip(pts[:-1],pts[1:]):bar((a[0],y1+a[1]),(b[0],y1+b[1]),.05)
    for s in(-1,1):bar((s*(r-.025),y0),(s*(r-.025),y1),.05)
    half=Point(0,y1).buffer(r-.03,quad_segs=10).intersection(box(-r,y1,r,y1+r))
    for j in range(rows+2):
        for i in range(nx):
            q=box(-r+i*px+.008,y0+j*py+.008,-r+(i+1)*px-.008,y0+(j+1)*py-.008)
            if j>=rows:q=q.intersection(half)
            if q.is_empty or q.area<.006:continue
            k=rng.random()+(.10 if j<2 else -.05)
            if k>w['left']+.34:continue
            if k>w['left']:                    # broken: a jagged piece still sits in the lead
                c=np.array(q.centroid.coords[0]);t=np.sort(rng.random(7))*TAU;h=Polygon(np.c_[c[0]+np.cos(t)*rng.uniform(.06,.30,7)+rng.normal(0,.08),c[1]+np.sin(t)*rng.uniform(.08,.30,7)+rng.normal(0,.08)]).buffer(0);q=q.difference(h)
            for g in(q.geoms if hasattr(q,'geoms') else [q]):
                if g.geom_type!='Polygon' or g.area<.002:continue
                import trimesh
                v,f=trimesh.creation.triangulate_polygon(g.simplify(.004),engine='earcut');c=v.mean(0);tl=rng.normal(0,.022,2);P=M(v[:,0]+w['c'],v[:,1],d+0*v[:,0])+N*((v-c)@tl)[:,None];n=nrmz(N-U*tl[0]*(1 if w['wall']!='left' else 1)-np.array([0,1.,0])*tl[1]);cr=np.cross(P[f[0,1]]-P[f[0,0]],P[f[0,2]]-P[f[0,0]])@N;p.add('window_glass','glass_window',P,f if cr>0 else f[:,::-1],v,np.array([.80,.93,.88])*rng.uniform(.72,1.15),np.tile(n,(len(P),1)))
def walls():
    rng=np.random.default_rng(31);p=Pile();wall(p,'far',-L.X,L.X,rng);wall(p,'left',L.ZB,L.ZF+.4,rng);wall(p,'right',L.ZB,L.ZF+.4,rng)
    for w in L.WINDOWS:window(p,w,rng)
    p.save(W+'/raw/walls.npz')
# ==================================================================================== timber
def roof():
    rng=np.random.default_rng(41);p=Pile();X,ZB,Y=L.X,L.ZB,L.PLATE;SO=np.array([.25,.235,.23]);t=lambda *a,**k:timber(p,*a,rng=rng,tone=k.pop('tone',SO*rng.uniform(.8,1.25)),**k)
    # posts and braces against the walls
    for x in(-11.6,-7.25,-3.95,3.95,7.25,11.4):t('timber_posts',(x,0,ZB+.2),(x,Y-.02,ZB+.2),.46,.42,up=(0,0,1));t('timber_posts',(x+.05,Y-1.5,ZB+.2),(x+(1.05 if x<0 else -1.05),Y-.1,ZB+.2),.28,.26,up=(0,0,1))
    for s,z,y in((-1,-5.3,Y),(-1,-1.8,Y),(-1,1.7,Y),(-1,5.3,5.6),(-1,9.2,Y),(1,-5.6,Y),(1,-2.1,Y),(1,1.5,Y),(1,5.0,4.7),(1,9.0,Y)):      # the last pair stands free where the wall fell away and still carries its tie beam
        t('timber_posts',(s*(X-.2),0,z),(s*(X-.2),y-.02,z),.50,.44,up=(1,0,0),ends=(0,0 if y==Y else .55))
        if y==Y:
            if abs(z)<9:t('timber_posts',(s*(X-.2),Y-1.6,z+.06),(s*(X-.2),Y-.1,z+1.2),.28,.26,up=(1,0,0))
            t('timber_posts',(s*(X-.2),Y-1.7,z),(s*(X-1.7),Y-.02,z),.28,.30,up=(0,0,1))
    # rails across the brick, the wall plates, and the stubs of the tie beams
    t('timber_plates',(-X,Y+.13,ZB+.1),(-3.4,Y+.10,ZB+.1),.52,.38,bow=.01);t('timber_plates',(3.3,Y+.10,ZB+.1),(9.0,Y+.13,ZB+.12),.52,.38,ends=(0,.6),bow=.01)
    t('timber_plates',(-X-.05,Y+.13,ZB),(-X-.05,Y+.10,2.6),.56,.38,ends=(0,.7));t('timber_plates',(X+.05,Y+.13,-11.4),(X+.05,Y+.10,2.0),.56,.38,ends=(.5,.7))
    for s in(-1,1):t('timber_plates',(s*(X+.05),Y+.13,7.4+(.5 if s>0 else 0)),(s*(X+.05),Y+.02,11.0),.50,.36,ends=(.7,.6))
    for s,a,b in((-1,-5.2,1.5),(1,-5.5,1.4)):t('timber_plates',(s*(X-.12),2.32,a),(s*(X-.12),2.35,b),.26,.28)
    # rafters: they climb in from the wall and end in the air. None comes nearer the middle than x 9.2: from there on it could stand between the hero and the camera
    sl=math.tan(math.radians(40))
    for s,L0 in((-1,[(-14.6,2.4),(-13.3,3.2),(-12.0,2.0),(-10.7,3.0),(-9.4,1.3),(-8.1,3.7),(-6.8,2.8),(-5.5,1.1),(-4.2,3.6),(-2.9,2.0),(-1.6,3.3),(-.3,1.4),(1.0,2.9),(2.2,1.2),(8.4,2.6),(10.2,1.6)]),(1,[(-11,1.2),(-9.7,2.9),(-8.4,3.6),(-7.1,1.7),(-5.8,3.2),(-4.5,3.8),(-3.2,1.3),(-1.9,2.7),(-.6,3.5),(.7,1.6),(1.8,.9),(8.3,1.5),(9.9,2.9)])):
        for z,l in L0:a=np.array([s*(X+.35),Y+.12,z]);b=np.array([s*(X-l),Y+.28+(l+.0)*sl,z+rng.normal(0,.12)]);t('timber_rafters',a,b,.22,.28,ends=(0,.75),bow=.03)
        for h,z0,z1 in((.9,-14.6,-9.8),(1.9,-13.0,-7.6),(.7,-8.2,-2.6),(1.7,-6.9,-3.0),(2.6,-8.3,-6.4),(.8,-3.4,1.2),(1.8,-1.8,1.1)):                       # battens
            if s>0 and z0<-11:z0=-11.1
            t('timber_rafters',(s*(X-h),Y+.42+h*sl,z0),(s*(X-h),Y+.42+h*sl,z1),.11,.05,ends=(.4,.4),step=.5,bow=.03)
    for x,l in((-12,1.6),(-10.4,2.4),(-8.8,1.2),(-7.2,2.4),(-5.8,1.4),(-4.3,2.2),(3.6,1.7),(5.1,2.4),(6.6,1.0),(8.1,2.0)):t('timber_rafters',(x,Y+.12,ZB-.35),(x+rng.normal(0,.12),Y+.28+l*sl,ZB+l),.22,.28,ends=(0,.7),bow=.03)
    for h,a,b in((.8,-12.6,-7.4),(1.6,-10.6,-7.0),(.8,-6.0,-3.6),(.8,3.2,7.0),(1.6,3.4,5.6)):t('timber_rafters',(a,Y+.42+h*sl,ZB+h),(b,Y+.42+h*sl,ZB+h),.11,.05,ends=(.4,.4),step=.5,bow=.03)
    # what the roof left lying: rafters slid down the walls, leaning every way, their heads against the brick
    for s,L0 in((-1,[(-.9,5.2,-1.6,11.0),(.6,4.6,1.5,11.4),(5.4,3.6,4.6,11.3),(7.6,2.6,8.6,11.5)]),(1,[(-3.2,5.0,-2.2,11.2),(3.6,4.4,4.5,11.4),(6.9,3.0,6.0,11.3),(9.4,2.4,10.1,11.6)])):
        for z0,y0,z1,x1 in L0:t('timber_fallen',(s*(X-.05),y0,z0),(s*x1,.06,z1),.21,.26,ends=(.5,.25),bow=.03)
    # the great broken timbers: the generated beam, sound end first, broken end last (w: section)
    B=[]
    from scipy.spatial.transform import Rotation as Ro
    def big(n,a,b,w=.56,roll=0.,model=None):
        model=model or ['beam','beamb','beamc'][len(B)%3];mw,mh={'beam':(.14,.13),'beamb':(.137,.122),'beamc':(.167,.150)}[model]
        a,b=np.array(a,float),np.array(b,float);d=b-a;l=np.linalg.norm(d);z=-d/l;u=np.array([0,1.,0]) if abs(z[1])<.9 else np.array([0,0,1.]);x=nrmz(np.cross(u,z));y=np.cross(z,x);c,s=math.cos(roll),math.sin(roll);x,y=x*c+y*s,y*c-x*s
        B.append(dict(name=n,model=model,t=((a+b)/2).round(4).tolist(),q=Ro.from_matrix(np.stack([x,y,z],1)).as_quat().round(6).tolist(),s=[round(w/mw,4),round(w/mh,4),round(l,4)],a=a.tolist(),b=b.tolist(),w=w))
    e=X+.45
    for i,(z,xi,y) in enumerate([(-5.3,-9.5,7.2),(-1.8,-10.3,7.15),(1.7,-9.4,7.0),(9.2,-9.25,6.75)]):big(f'tie_left_{i+1}',(-e,7.42,z),(xi,y,z+.15),.58,[0,1.57,2.4,.6][i])
    for i,(z,xi,y) in enumerate([(-5.6,9.4,7.2),(-2.1,10.6,7.15),(1.5,9.35,7.0),(9.0,9.3,6.8)]):big(f'tie_right_{i+1}',(e,7.42,z),(xi,y,z-.1),.58,[1.57,0,3.14,2.0][i])
    for i,(x,z,y) in enumerate([(-7.25,-12.0,7.0),(-3.95,-13.6,7.2),(3.95,-13.4,7.15),(7.25,-11.8,7.0)]):big(f'tie_far_{i+1}',(x,7.40,ZB-.3),(x+.1,y,z),.54,i*1.57)
    big('principal_left_1',(-e,7.6,-3.4),(-9.4,11.0,-3.6),.50);big('principal_left_2',(-e,7.6,.4),(-10.4,10.1,.6),.50,1.57);big('principal_left_3',(-e,7.5,9.8),(-9.7,10.3,9.5),.46,.7);big('principal_right_1',(e,7.6,-3.8),(9.5,11.0,-3.6),.50,3.14);big('principal_right_2',(e,7.6,-8.4),(10.6,10.0,-8.5),.50);big('principal_right_3',(e,7.5,8.2),(10.2,10.0,8.5),.46,2.7)
    big('principal_far_1',(-5.6,7.6,ZB-.4),(-5.8,10.0,ZB+2.7),.46);big('principal_far_2',(5.6,7.6,ZB-.4),(5.4,9.8,ZB+2.4),.46,1.57)
    # two long ones that broke in the middle of the hall and still hang from the side walls, right across the top of the picture
    big('hanging_left',(-13.7,7.62,-3.9),(-4.75,5.7,-7.75),.66,.2,'beamb');big('hanging_right',(13.7,7.62,-4.5),(5.35,5.5,-7.9),.64,1.9,'beam')
    for i,(n,a,b,w,roll) in enumerate(L.FALLEN):big(n,a,b,w,roll,['beam','beamb'][i%2])
    big('post_front_1',(-9.9,-.1,L.ZF+.25),(-9.75,2.7,L.ZF+.35),.50,.3);big('post_front_2',(10.15,-.1,L.ZF+.3),(10.35,2.3,L.ZF+.25),.50,1.2);big('post_gate_1',(-3.05,-.1,L.ZF+.25),(-3.15,1.9,L.ZF+.2),.42,.9)
    json.dump(B,open(W+'/beams.json','w'))
    # slates that still hang on
    def slates(o,u,v,n,nu,nv,seed):          # o: lower left corner on the slope; u along the eaves, v up the slope
        for j in range(nv):
            for i in range(nu):
                c=(i-nu/2)/(nu/2),j/nv
                if fbm(np.array([[i*.45,j*.6,seed]]),seed,2)[0]+.45-c[1]*.75-abs(c[0])*.35<.0 or rng.random()<.07:continue
                w,h=.29,.46;a=rng.normal(0,.05)+(rng.random()<.06)*rng.normal(0,.5);cu,cv=(i+.5*(j%2))*.30+rng.normal(0,.01),j*.21+h/2;U2=u*math.cos(a)+v*math.sin(a);V2=v*math.cos(a)-u*math.sin(a);nn=nrmz(n+v*-.05+rng.normal(0,.02,3))
                boxm(p,'slates',o+u*cu+v*cv+nn*(.05+.012*rng.random()),U2*w/2*rng.uniform(.9,1),V2*h/2,nn*.007,'stone',np.array([.23,.25,.28])*rng.uniform(.6,1.35),.9,rng.random(2)*3)
    c,q=math.cos(math.radians(40)),math.sin(math.radians(40))
    for s,z,nu,nv,sd in((-1,-14.8,16,8,3),(-1,-8.6,14,10,5),(-1,-4.4,13,8,8),(-1,-.8,10,6,9),(1,-11.2,13,9,11),(1,-7.0,14,8,14),(1,-3.0,13,9,17)):v=np.array([-s*c,q,0]);slates(np.array([s*(X+.35),Y+.27,z]),np.array([0,0,1.]),v,np.array([s*q,c,0]),nu,nv,sd)
    for x,nu,nv,sd in((-12.8,17,6,21),(-7.6,14,6,23),(3.2,13,6,27)):slates(np.array([x,Y+.27,ZB-.35]),np.array([1.,0,0]),np.array([0,q,c]),np.array([0,c,-q]),nu,nv,sd)
    p.save(W+'/raw/roof.npz')
# ==================================================================================== the generated pieces: kilns, broken front wall
def tri(n):
    j=json.load(open(f'{W}/flat/{n}.json'));b=np.fromfile(f'{W}/flat/{n}.bin',np.uint8);nv,nf=j['nv'],j['nf'];f=lambda o,k:np.frombuffer(b[o*4:(o+k)*4].tobytes(),np.float32).astype(float);return f(0,nv*3).reshape(-1,3),f(nv*3,nv*3).reshape(-1,3),f(nv*6,nv*2).reshape(-1,2),np.frombuffer(b[nv*32:nv*32+nf*12].tobytes(),np.uint32).reshape(-1,3).astype(int)
def sub(P,N,U,F):i,v=np.unique(F,return_inverse=True);return P[i],N[i],U[i],v.reshape(-1,3)
MOUTH=L.MOUTH
def place(k):                               # model space (front +X) -> the hall
    s,c,q=k['s'],math.cos(k['ry']),math.sin(k['ry']);lo=L.LO[k['model']]
    def f(P,vec=False):
        a=-P[:,2]*(-1 if k['mirror'] else 1);b=P[:,0];y=P[:,1]
        if vec:return nrmz(np.c_[a*c+b*q,y/k['hy'],-a*q+b*c])
        return np.c_[(a*c+b*q)*s+k['x'],(y-lo)*s*k['hy']-.06,(-a*q+b*c)*s+k['z']]
    return f
def kilns():
    rng=np.random.default_rng(51);p=Pile()
    for k in L.KILNS:
        P,N,U,F=tri(k['model']);m=MOUTH[k['model']];c=P[F].mean(1);T=place(k);z=np.abs(c[:,2]-m['z']);r=np.hypot(c[:,0],c[:,2])
        if k['model']=='kiln':
            inn=(z<.16)&(c[:,1]>-.402)&(c[:,1]<-.135)&(c[:,0]<.335)&(c[:,0]>-.3);inn|=(z<.075)&(c[:,1]>-.385)&(c[:,1]<-.2)&(c[:,0]<.402);inn|=(np.abs(c[:,2]+.006)<.095)&(c[:,1]>-.392)&(c[:,1]<-.24)&(c[:,0]<.402);F0=F[~inn];ins=None;P=P.copy();e=np.unique(F0[(z[~inn]<.17)&(c[~inn][:,1]>-.402)&(c[~inn][:,1]<-.12)&(c[~inn][:,0]<.36)&(c[~inn][:,0]>.3)]);P[e,0]=np.maximum(P[e,0],.347)      # no rags behind the arch
        elif k['model']=='kilnc':ins=(np.abs(c[:,2]-.012)<.11)&(c[:,1]>-.322)&(c[:,1]<-.10)&(c[:,0]<.318)&(c[:,0]>-.1);F0=F[~ins]      # its mouth is really hollow
        else:n=N[F].mean(1);ins=(r<.452)&(c[:,1]<.235)&(((n*np.c_[c[:,0],c[:,1]*.4,c[:,2]]).sum(1)<.02)|(c[:,1]<-.2))&(r<np.interp(c[:,1],[-.29,-.05,.05,.12,.17,.23],[.44,.44,.40,.345,.28,.17]));F0=F[~ins]
        w=lambda F:F[:,::-1] if k['mirror'] else F
        a=sub(P,N,U,F0);p.add(k['id'],k['model'],T(a[0]),w(a[3]),a[2],(1,1,1),T(a[1],True))
        if ins is not None:a=sub(P,N,U,F[ins]);p.add(k['id']+'_inside','kiln_mouth_'+k['model'][-1],T(a[0]),w(a[3]),a[2],(1,1,1),T(a[1],True))
        s=k['s'];h=m['half']+(.009 if ins is None else .006);x1,x0=m['x']-(.018 if ins is None else .03),m['back'];Tq=lambda q:T(np.asarray(q,float).reshape(-1,3)).reshape(-1,4,3);xb=x0+.012
        if ins is None:                      # the fire chamber: a barrel of bricks behind the arch
            path=[[-h,m['sill']]]+[[-h,y] for y in np.linspace(m['sill'],m['spring'],8)[1:]]+[[-math.cos(t)*h,m['spring']+math.sin(t)*h] for t in np.linspace(0,math.pi,15)[1:]]+[[h,y] for y in np.linspace(m['spring'],m['sill'],8)[1:]];path=np.array(path);nx=7;C=[]
            for i in range(len(path)-1):
                e=np.clip(np.linspace(x0,x1,nx+1)+(.5*(x1-x0)/nx if i%2 else 0),x0,x1);e=np.unique(np.r_[x0,e])
                for a,b in zip(e[:-1],e[1:]):C.append([[a,path[i,1],path[i,0]+m['z']],[b,path[i,1],path[i,0]+m['z']],[b,path[i+1,1],path[i+1,0]+m['z']],[a,path[i+1,1],path[i+1,0]+m['z']]])
            yf=m['sill']-.0055                  # its floor, a finger above the raw one
            for i in range(9):
                e=np.linspace(x0,.352,6)+(.5*(.352-x0)/5 if i%2 else 0);e=np.unique(np.r_[x0,np.clip(e,x0,.352)]);g0,g1=-h+2*h*i/9+m['z'],-h+2*h*(i+1)/9+m['z']
                for a,b in zip(e[:-1],e[1:]):C.append([[a,yf,g0],[b,yf,g0],[b,yf,g1],[a,yf,g1]])
            yb=np.linspace(m['sill'],m['spring']+h+.012,17)
            for i in range(16):
                y=(yb[i]+yb[i+1])/2;hh=h+.012;ww=hh if y<m['spring'] else math.sqrt(max(hh*hh-(y-m['spring'])**2,0))
                if ww<.01:continue
                e=np.clip(np.linspace(-h,h,6)+(.5*2*h/5 if i%2 else 0),-ww,ww);e=np.unique(np.r_[-ww,e])
                for a,b in zip(e[:-1],e[1:]):C.append([[xb,yb[i],a+m['z']],[xb,yb[i],b+m['z']],[xb,yb[i+1],b+m['z']],[xb,yb[i+1],a+m['z']]])
            C=Tq(C);mid=T(np.array([[(x0+x1)/2,m['spring'],m['z']]]))[0];n=np.cross(C[:,1]-C[:,0],C[:,3]-C[:,0]);f=(n*(mid-C.mean(1))).sum(1)<0;C[f]=C[f][:,[1,0,3,2]];n=nrmz(np.cross(C[:,1]-C[:,0],C[:,3]-C[:,0]));bricks(p,k['id']+'_inside',C,n,rng,mat='kiln_mouth',long=.4,joint=.016,bevel=.02,tone=(.8,.62,.55),vary=.22,bed='kiln_mouth_joint')
        # the bed of coals: lumps, each its own stone. The renderer makes them glow
        kc=k['model']=='kilnc';a0=x0+.02 if ins is None or kc else -.26;a1=m['x']-.10;hw=h*.96 if ins is None or kc else .30;G=[]
        for i in range(360 if k['model']=='kilnb' else 240):
            u=rng.random();x=a0+(a1-a0)*u;ww=hw if ins is None or kc else (hw if x<.2 else h*.95)
            if k['model']=='kilnb':ww=min(ww,math.sqrt(max(.40**2-x*x,0)))
            zz=rng.uniform(-1,1)*ww;y=m['sill']+(.012+.05*(1-u)**1.3)*(1-.55*(zz/ww)**2)+rng.normal(0,.003);r_=rng.uniform(.010,.024)*(8/s);G.append((x,y,zz+m['z'],r_))
        V0,F1=ico();
        for x,y,zz,r_ in G:
            q=V0*(1+.35*rng.normal(size=(len(V0),1)).clip(-1,1))*[r_*rng.uniform(.8,1.5),r_*.8,r_*rng.uniform(.8,1.4)];pp=T(q@euler(*rng.random(3)*6).T+[x,y,zz]);fa=pp[w(F1)];p.add(k['id']+'_embers','embers',fa.reshape(-1,3),np.arange(len(fa)*3).reshape(-1,3),(np.r_[q[F1]].reshape(-1,3)[:,[0,2]]+[x,zz])*6,np.array([1,1,1])*rng.uniform(.5,1.1),np.repeat(nrmz(np.cross(fa[:,1]-fa[:,0],fa[:,2]-fa[:,0])),3,0))
    p.save(W+'/raw/kilns.npz')
def front():                                # the broken front wall: the four walls of one generated ruin, cut apart and set in a row
    p=Pile();P,N,U,F=tri('stump');c=P[F].mean(1);t=.09;CUT=dict(A=c[:,2]<-.452+t,B=(c[:,0]>.5-t)&(c[:,2]>-.452+t*.2),C=c[:,2]>.451-t,D=c[:,0]<-.5+t);TURN=dict(A=math.pi,B=-math.pi/2,C=0,D=math.pi/2)
    for i,(k,x0,x1,mir,hy,dz) in enumerate(L.FRONT):
        a=sub(P,N,U,F[CUT[k]]);g=TURN[k];co,si=math.cos(g),math.sin(g);r=lambda q:np.c_[q[:,0]*co+q[:,2]*si,q[:,1],-q[:,0]*si+q[:,2]*co];q=r(a[0]);n=r(a[1]);f=a[3]
        if mir:q[:,0]*=-1;n[:,0]*=-1;f=f[:,::-1]
        lo,hi=np.percentile(q[:,0],[.2,99.8]);sx=(x1-x0)/(hi-lo);s=5.3;q=np.c_[(q[:,0]-lo)*sx+x0,(q[:,1]+.2625)*s*hy-.05,(q[:,2]-np.percentile(q[:,2],99))*s+L.ZF+.5+dz];p.add('front_'+'abcdefg'[i]+('_post' if k in 'AB' else ''),'stump',q,f,a[2],(1,1,1),nrmz(n/[sx/s,hy,1]))
    p.save(W+'/raw/front.npz')
def ico():
    f=(1+5**.5)/2;v=nrmz(np.array([(-1,f,0),(1,f,0),(-1,-f,0),(1,-f,0),(0,-1,f),(0,1,f),(0,-1,-f),(0,1,-f),(f,0,-1),(f,0,1),(-f,0,-1),(-f,0,1)],float));return v,np.array([(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)])
{'floor':floor,'walls':walls,'roof':roof,'kilns':kilns,'front':front}.get(sys.argv[1],lambda:None)()
