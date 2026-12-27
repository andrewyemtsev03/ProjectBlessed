# The wheat, stalk by stalk: 11_wheat.py -> W/raw/wheat.{json,bin}, W/tex/wheat_{col,nor,orm}.png
# Every clump stands on 0,0,0 and leans to its own +X (the way the wind blows). Each stalk is a bent line with a stem, one or two dead leaves and a heavy ear.
# _BEND of every point: root x, root z (metres from the middle of the clump), how far up its stalk it sits 0..1, and a number 0..1 of its own for each stalk (time shift)
import os,json,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as G,gaussian_filter1d as G1,distance_transform_edt as EDT
W=os.environ['W'];os.makedirs(W+'/raw',exist_ok=True);os.makedirs(W+'/tex',exist_ok=True)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-6,None)**(1/2.4)-.055);lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
S=2048
# where things lie in the picture, in pixels: x0,y0,x1,y1
BOX=dict(stem=(8,8,120,2040),leaf=(136,8,376,2040),husk=(392,8,504,1016),char=(392,1032,504,2040),awn=(520,8,552,2040),ear=(576,8,816,1016),ear2=(576,1032,816,2040),far0=(848,8,1424,1016),far1=(1448,8,2024,1016),far2=(848,1032,1424,2040),far3=(1448,1032,2024,2040))
def uv(box,u,v):x0,y0,x1,y1=BOX[box];return np.stack([(x0+1.5+np.asarray(u)*(x1-x0-3))/S,(y1-1.5-np.asarray(v)*(y1-y0-3))/S],-1)
# ---- the picture: straw is long fibres, so is every strip of it
def strips():
    R=np.random.default_rng(3);C=np.zeros((S,S,3),np.float32);C[:]=(.30,.20,.10);H=np.zeros((S,S),np.float32);A=np.ones((S,S),np.float32);Ro=np.full((S,S),.72,np.float32)
    def fib(w,h,along,across=1.):n=R.random((h,w)).astype(np.float32);n=G1(G1(n,along,0,mode='wrap'),across,1);return (n-n.mean())/n.std()
    photo=lin(np.asarray(Image.open(W+'/dl/reed_roof_04/diff.jpg').convert('RGB').crop((200,300,1900,1900)).resize((S,S),Image.LANCZOS),np.float32)/255);photo=photo/photo.mean((0,1))
    def put(b,col,hgt,ro=.62):x0,y0,x1,y1=BOX[b];C[y0-6:y1+6,x0-6:x1+6]=np.pad(col,((6,6),(6,6),(0,0)),mode='edge');H[y0-6:y1+6,x0-6:x1+6]=np.pad(hgt,6,mode='edge');Ro[y0-6:y1+6,x0-6:x1+6]=ro
    def dims(b):x0,y0,x1,y1=BOX[b];return x1-x0,y1-y0
    w,h=dims('stem');f=.6*fib(w,h,90)+.5*fib(w,h,22,.7);v=np.linspace(1,0,h)[:,None];c=np.array([.40,.275,.135])*(1-v)[...,None]*.55+np.array([.47,.32,.145])*v[...,None];c=c+np.array([.17,.105,.05])*((1-v)[...,None]);c=c*(1+.17*f[...,None])*photo[4:4+h,100:100+w]**.35;hh=.5+.10*f
    for k in (.14,.36,.62):n=np.exp(-((v-k)/.0052)**2);c*=(1-.55*n)[...,None];hh+=n*.9;c*=(1+.22*np.exp(-((v-k-.02)/.012)**2))[...,None]
    spots=(R.random((h,w))>.9993).astype(np.float32);spots=np.clip(G(spots,(7,2))*60,0,1);put('stem',c*(1-.6*spots[...,None]),hh)
    w,h=dims('leaf');f=.7*fib(w,h,160,1.2)+.35*fib(w,h,30,.6);u=np.linspace(-1,1,w)[None];c=np.array([.43,.315,.165])*(1+.15*f[...,None])*photo[8:8+h,700:700+w]**.45;mid=np.exp(-(u/.05)**2);c=c*(1+.25*mid[...,None]);bl=G(R.random((h,w)).astype(np.float32),(60,14));bl=np.clip((bl-bl.mean())/bl.std(),0,2);c=c*(1-.24*bl[...,None]*np.array([.7,1,1.15]));put('leaf',c.clip(.01,1),.5+.12*f+.5*mid-.2*np.cos(u*22)*.3,.66)
    w,h=dims('husk');f=.6*fib(w,h,70)+.4*fib(w,h,16,.6);v=np.linspace(1,0,h)[:,None];u=np.linspace(-1,1,w)[None];c=(np.array([.40,.245,.095])*(1-v[...,None])+np.array([.60,.415,.185])*v[...,None])*(1+.14*f[...,None]);keel=np.exp(-(u/.10)**2);c=c*(1+.32*keel[...,None])*(1-.35*np.abs(u[...,None])**3);put('husk',c.clip(.01,1),.5+.09*f+.6*keel+.4*(1-u*u),.55)
    w,h=dims('char');f=.6*fib(w,h,60)+.5*fib(w,h,14,.7);v=np.linspace(1,0,h)[:,None];cr=np.clip(fib(w,h,3,5)-.9,0,1);c=np.array([.032,.027,.024])*(1+.35*f[...,None]);c=c+np.array([.16,.15,.14])*np.clip(fib(w,h,30,3)-1.3,0,1)[...,None]*.7;foot=np.clip(1-v/.22,0,1)[...,None];c=c*(1-foot*.65)+np.array([.15,.085,.040])*foot*.65*(1+.2*f[...,None]);put('char',c.clip(.006,1),.5+.12*f-.5*cr,.80)
    w,h=dims('awn');put('awn',np.ones((h,w,1))*np.array([.56,.40,.20])*(1+.1*fib(w,h,60)[...,None]),np.full((h,w),.5),.6)
    return C,H,A,Ro
def slopes(H,k=3.):gy,gx=np.gradient(H);N=np.dstack([-gx*k,gy*k,np.ones_like(H)]);return N/np.linalg.norm(N,axis=2,keepdims=True)
# ---- the shapes
class Bag:
    def __init__(s):s.P=[];s.N=[];s.U=[];s.C=[];s.B=[];s.F=[];s.n=0
    def add(s,P,N,U,C,B,F):k=len(P);s.P.append(P);s.N.append(N);s.U.append(U);s.C.append(np.broadcast_to(C,(k,3)));s.B.append(B);s.F.append(np.asarray(F)+s.n);s.n+=k
    def done(s):                                           # every triangle is wound to the side its normals look to
        P,N,F=np.concatenate(s.P),np.concatenate(s.N),np.concatenate(s.F);N=N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None];k=(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])*N[F].sum(1)).sum(1)<0;F=np.where(k[:,None],F[:,[0,2,1]],F)
        return [P,N,np.concatenate(s.U),np.concatenate(s.C),np.concatenate(s.B),F]
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def frame(P):T=unit(np.gradient(P,axis=0));a=np.cross(T,[0,0,1.]);A=unit(a);return T,A,unit(np.cross(T,A))
def tube(b,P,r,box,v0,v1,col,bend,k=3,turn=0.):
    T,A,Q=frame(P);n=len(P);t=np.arange(k+1)/k*2*np.pi+turn;d=A[:,None]*np.cos(t)[None,:,None]+Q[:,None]*np.sin(t)[None,:,None];V=P[:,None]+d*np.asarray(r).reshape(-1,1,1);U=uv(box,np.broadcast_to(np.arange(k+1)/k,(n,k+1)),np.broadcast_to(np.linspace(v0,v1,n)[:,None],(n,k+1)));F=[]
    for i in range(n-1):
        for j in range(k):a=i*(k+1)+j;F+=[(a,a+k+1,a+1),(a+1,a+k+1,a+k+2)]
    b.add(V.reshape(-1,3),d.reshape(-1,3),U.reshape(-1,2),np.repeat(col,k+1,0),np.repeat(bend,k+1,0),F)
def ribbon(b,P,side,w,box,v0,v1,col,bend,fold=0.):        # flat, two sided; with fold it is a gutter of two halves
    T=unit(np.gradient(P,axis=0));side=unit(side-T*(side*T).sum(1,keepdims=True));nr=unit(np.cross(side,T));w=np.asarray(w).reshape(-1,1);n=len(P);k=3 if fold else 2;o=[-1,0,1] if fold else [-1,1]
    V=np.stack([P+side*w*.5*q-nr*w*fold*(1-abs(q)) for q in o],1);N=np.stack([nr+side*q*(.55 if fold else .25) for q in o],1);U=uv(box,np.broadcast_to((np.array(o)+1)/2,(n,k)),np.broadcast_to(np.linspace(v0,v1,n)[:,None],(n,k)));F=[]
    for i in range(n-1):
        for j in range(k-1):a=i*k+j;F+=[(a,a+1,a+k),(a+1,a+k+1,a+k)]
    b.add(V.reshape(-1,3),N.reshape(-1,3),U.reshape(-1,2),np.repeat(col,k,0),np.repeat(bend,k,0),F)
def spike(b,p,d,out,l,w,col,bend,fine=True):                         # one spikelet: a keeled husk, 5 points round, pointed
    d=unit(d);out=unit(out-d*(out@d));s=np.cross(d,out);R=[(.0,.35,.0),(.36,1.,.55),(.74,.66,.40),(1.,.05,.05)] if fine else [(.0,.4,.0),(.42,1.,.55),(1.,.05,.05)];V=[];N=[];U=[]
    for t,wi,ou in R:
        for u,(a,o) in zip((0,.25,.5,.75,1),((-1,0),(-.62,.75),(0,1.05),(.62,.75),(1,0))):V.append(p+d*l*t+s*w*.5*wi*a+out*w*.62*(ou*.9+.1)*o);N.append(s*a*.8+out*(.25+o)+d*(t-.35)*.6);U.append((u,t))
    F=[(i*5+j,i*5+j+1,i*5+j+5) for i in range(len(R)-1) for j in range(4)]+[(i*5+j+1,i*5+j+6,i*5+j+5) for i in range(len(R)-1) for j in range(4)];U=np.array(U);b.add(np.array(V),np.array(N),uv('husk',U[:,0],U[:,1]),np.array([col*(.62+.42*t) for t in U[:,1]]),np.repeat(bend[None],len(V),0),F)
class Stalk:                                               # the bent line itself, kept so that every level of detail and the bake are the same plant
    def __init__(s,R,h,spread,lean,nod,kind='wheat'):
        s.R=R;a=R.random()*2*np.pi;q=spread*np.sqrt(R.random());s.root=np.array([np.cos(a)*q,0,np.sin(a)*q]);s.h=h*R.uniform(.80,1.08);s.id=R.random();dirn=R.normal(0,.55);s.d=np.array([np.cos(dirn),0,np.sin(dirn)]);s.lean=np.radians(lean+R.normal(0,5));s.nod=np.radians(nod+R.normal(0,17));s.tone=R.uniform(.72,1.12)*np.array([1,R.uniform(.93,1.02),R.uniform(.82,1.04)]);s.seed=int(R.integers(1<<30));s.ear=R.uniform(.112,.152);s.kink=R.random()<.09;s.kh=R.uniform(.45,.8)
    def curve(s,t):                                        # t 0..1 stem, 1..1+ ear. The angle grows: a little at the foot, much at the neck
        n=80;u=np.linspace(0,1,n);an=s.lean*(.35+.65*u)+np.radians(16)*u**3;an=an+(np.radians(108)*(u>s.kh)*np.clip((u-s.kh)/.03,0,1)if s.kink else 0);st=s.h/(n-1);e=np.linspace(0,1,24);ae=an[-1]+(s.nod-0)*np.clip(e*1.7,0,1)**.8;aa=np.r_[an,ae[1:]];ds=np.r_[np.full(n-1,st),np.full(23,s.ear/23)];mid=(aa[1:]+aa[:-1])/2;x=np.r_[0,np.cumsum(np.sin(mid)*ds)];y=np.r_[0,np.cumsum(np.cos(mid)*ds)];g=np.r_[u,1+e[1:]];t=np.asarray(t,float);return s.root+np.interp(t,g,x)[:,None]*s.d+np.interp(t,g,y)[:,None]*np.array([0,1.,0])
    def bend(s,t):f=np.minimum(np.asarray(t,float)*s.h,s.h+.02)/(s.h+s.ear);f=np.where(np.asarray(t)>1,(s.h+(np.asarray(t)-1)*s.ear)/(s.h+s.ear),f);return np.c_[np.full(len(f),s.root[0]),np.full(len(f),s.root[2]),f,np.full(len(f),s.id)]
    def shade(s,t):t=np.asarray(t,float);return (.34+.66*np.clip(t/.75,0,1)**1.1)[:,None]*s.tone      # little light gets down between the stalks
    def leaves(s,b,low=False):
        R=np.random.default_rng(s.seed)
        for i in range(1 if low else R.integers(1,3)):
            t0=R.uniform(.28,.80);l=R.uniform(.16,.34);a=R.random()*2*np.pi;o=np.array([np.cos(a)+.5*s.d[0],0,np.sin(a)+.5*s.d[2]]);o/=np.linalg.norm(o);n=3 if low else 7;u=np.linspace(0,1,n);p=s.curve([t0])[0];rise=R.uniform(.35,1.1);P=p+o*(l*(u-.18*u*u))[:,None]*.85+np.array([0,1.,0])*(l*(rise*u-(rise+R.uniform(.3,1.0))*u**2))[:,None];side=np.cross(o,[0,1.,0])+.0;tw=R.normal(0,.9)*u;side=side*np.cos(tw)[:,None]+np.array([0,1.,0])*np.sin(tw)[:,None];w=R.uniform(.010,.016)*np.clip(np.minimum(.55+u*2,(1-u)*1.9+.06),0,1);B=s.bend([t0]*n);B[:,2]=np.minimum(1,B[:,2]+u*.06);ribbon(b,P,side,w*(1.35 if low else 1),'leaf',.02,.98,s.shade([t0+.15]*n)*R.uniform(.72,1.05)*(1-.12*u)[:,None],B,0 if low else .22)
    def build(s,b,lod,char=0.,cut=None,fine=False):
        R=np.random.default_rng(s.seed+1);box='char' if char else 'stem'
        if lod==0:
            t=np.linspace(0,1,9) if cut is None else np.linspace(0,cut,6);tube(b,s.curve(t),np.linspace(.0031,.0020,len(t)),box,0,t[-1],s.shade(t) if not char else np.ones((len(t),3))*s.tone.mean(),s.bend(t),4 if fine else 3)
            if cut is None and not char:s.leaves(b)
            if cut is None:
                m=8;u=np.linspace(1.0,2.0,2*m+3);P=s.curve(u);T,A,Q=frame(P);tube(b,P[::3],np.full(len(P[::3]),.0021),box,.9,1,s.shade(u[::3]),s.bend(u[::3]),3);col=(np.array([1.,1,1]) if not char else np.array([.10,.09,.09]))*s.tone*1.06
                for i in range(2*m):
                    side=Q[i]*(1 if i%2 else -1);k=1-.45*(i/(2*m))**2;k*=.72+.28*min(1,i/3);l=.0215*k*s.ear/.12;d=unit(T[i]*1.+side*.34+A[i]*R.normal(0,.10));p=P[i]+side*.0022;be=s.bend([1+(i+1)/(2*m+2)])[0]
                    for g in ((-1,1) if fine else (-1,) if i%4<2 else (1,)):spike(b,p+A[i]*g*(.0030 if fine else .001),d+A[i]*g*(.20 if fine else .08),unit(side*.8+A[i]*g*(.75 if fine else .35)),l*R.uniform(.92,1.08),(.0118 if fine else .0165)*k,col*R.uniform(.80,1.1),be,fine)
                    if not char or R.random()<.3:                                # the awn: long, stiff, thin
                        al=R.uniform(.045,.085)*(1.1-.3*i/(2*m));q=np.linspace(0,1,3);d2=unit(d+T[i]*.7+side*.22+A[i]*R.normal(0,.30));AP=p+d*l*.9+d2*(q*al)[:,None]+np.array([0,-1.,0])*(q**2*al*.10)[:,None];ribbon(b,AP,np.repeat(A[i][None],3,0),[.0011,.0008,.0002],'awn',0,1,np.repeat((col*1.0)[None],3,0),np.repeat(be[None],3,0))
        elif lod==1:                                       # for the game camera: flat stem that faces along the wind and across it, the ear a picture on two crossed leaves
            t=np.array([0,.42,.78,1.]) if cut is None else np.linspace(0,cut,3);P=s.curve(t);a=s.id*np.pi;sd=np.tile([np.cos(a),0,np.sin(a)],(len(t),1));ribbon(b,P,sd,np.linspace(.0084,.0058,len(t)),box,0,t[-1],s.shade(t) if not char else np.ones((len(t),3))*s.tone.mean(),s.bend(t),.5)
            if cut is None and not char:s.leaves(b,True)
            if cut is None:
                u=np.array([1.,1.45,2.0]);P=s.curve(u);T,A,Q=frame(P);P[-1]=P[-1]+T[-1]*.045;w=.085
                for d,bx in ((A,'ear'),(Q,'ear2')):ribbon(b,P,d,[w]*3,bx,0,1,(s.shade(u)*1.05 if not char else np.ones((3,3))*.09),s.bend(u))
def clump(seed,n,h,spread,lean,nod,lod,thin=1.,**k):
    R=np.random.default_rng(seed);b=Bag();L=[Stalk(R,h,spread,lean,nod) for _ in range(n)]
    for i,s in enumerate(L):
        if i<n*thin:s.build(b,lod,**k)
    return b
def laid(seed,n,lod,**k):                                      # trodden flat: every stalk lies, one over the other, most along +X
    R=np.random.default_rng(seed);b=Bag()
    for i in range(n):
        s=Stalk(R,.95,.30,0,30);s.root[0]-=.36;s.root[1]=0;s.lean=np.radians(R.uniform(64,86));s.kink=False;y=R.uniform(.015,.13);c0=s.curve
        def curve(t,c0=c0,y=y,s=s):
            P=c0(t);q=np.hypot(P[:,0]-s.root[0],P[:,2]-s.root[2]);P[:,1]=np.minimum(P[:,1],y+.05*np.sin(q*5+s.id*6)+.02);P[:,1]=np.maximum(P[:,1],.004);return P
        s.curve=curve;s.shade=lambda t,s=s,y=y:np.ones((len(np.atleast_1d(t)),1))*(.62+.38*(y/.13))*s.tone;s.build(b,lod,**k)
    return b
def tuft(seed,n,lod,charred=False,spread=.07,h=.17,thick=1.):       # cut stubble: what the scythe left. Drill row along X
    R=np.random.default_rng(seed);b=Bag()
    for i in range(n):
        s=Stalk(R,h,spread,0,0);s.root[0]*=2.6;s.root[2]*=.6;s.kink=False;a=R.random()*2*np.pi;s.d=np.array([np.cos(a),0,np.sin(a)]);s.lean=np.radians(R.gamma(2.2,6));s.h=h*R.uniform(.45,1.25);s.ear=.001;s.shade=lambda t,s=s:(.78+.5*np.clip(np.asarray(t,float),0,1))[:,None]*s.tone*1.05
        t=np.linspace(0,1,4 if lod==0 else 2);r=thick*R.uniform(.0026,.0040)*(1.0 if not charred else R.uniform(1.0,1.5))*(1 if lod==0 else 1.25);tube(b,s.curve(t),np.full(len(t),r),'char' if charred else 'stem',0,1 if charred else .5,s.shade(t) if not charred else np.ones((len(t),3))*R.uniform(.7,1.),s.bend(t)*np.array([1,1,.12,1]),5 if lod==0 else 3)
        if lod==0:                                         # the cut: a small slanted disc, pale inside
            P=s.curve([1.])[0];q=np.arange(5)/5*2*np.pi;V=np.c_[P[0]+np.cos(q)*r,np.full(5,P[1])+np.cos(q)*r*.8,P[2]+np.sin(q)*r];b.add(V,np.tile([0,1.,0],(5,1)),uv('char' if charred else 'husk',np.full(5,.5),np.full(5,.9)),np.ones((5,3))*(.9 if not charred else 1),np.repeat(s.bend([1.])*np.array([1,1,.12,1]),5,0),[(0,2,1),(0,3,2),(0,4,3)])
    return b
# ---- the plants. a: full, b: shorter and denser, c: thin, stalks broken, d: tall, the ears hang low
WHEAT=dict(wheat_a=(11,17,1.16,.25,9,72),wheat_b=(23,20,1.04,.27,7,58),wheat_c=(37,11,1.10,.26,14,88),wheat_d=(41,14,1.26,.24,11,104))
FAR={'wheat_a':'far0','wheat_b':'far1','wheat_c':'far0','wheat_d':'far1','wheat_flat':'far2','wheat_burnt':'far3'}
def far_sheet(b,box,w,h,flat=False):                       # from 30 m on: the whole clump as two crossed pictures, bent in three steps
    for a in ((0,) if flat else (.0,1.75)):
        d=np.array([np.cos(a),0,np.sin(a)]);t=np.linspace(0,1,4)
        if flat:P=np.c_[np.linspace(-.5,.75,4),np.array([.05,.13,.11,.05]),np.zeros(4)];ribbon(b,P,np.tile([0,0,1.],(4,1)),[w]*4,box,0,1,np.ones((4,3))*.40,np.c_[np.zeros((4,2)),np.zeros(4)+.02,np.full(4,.5)]);continue
        ribbon(b,np.c_[np.zeros(4),t*h,np.zeros(4)],np.tile(d,(4,1)),[w]*4,box,0,1,np.repeat(((.34+.66*np.clip(t/.75,0,1)**1.1)*.69)[:,None],3,1),np.c_[np.zeros((4,2)),t,np.full(4,.5)]);b.N[-1][:]=unit(np.sign(b.P[-1]@d)[:,None]*d+np.array([0,1.,0]))  # half up, half to the sides; tone and normals measured in the game's renderer against the _low clumps (within 3 % by day)
FW,FH=.86,1.50                                             # the size of what the far pictures show
# ---- looking at a plant from one side: colour, slope and outline for the pictures of ears and far clumps
def shoot(b,tex,right,up,look,cx,cy,w,h,pw,ph,ssn=3):
    import trimesh;P,N,U,C,_,F=b.done();n=np.array(look,float);m=trimesh.Trimesh(P,F,process=False);from trimesh.ray.ray_pyembree import RayMeshIntersector as RI
    X,Y=np.meshgrid((np.arange(pw*ssn)+.5)/(pw*ssn)*w-w/2+cx,h/2-(np.arange(ph*ssn)+.5)/(ph*ssn)*h+cy);o=X.reshape(-1,1)*right+Y.reshape(-1,1)*up-n*5;t,ray,loc=RI(m).intersects_id(o,np.tile(n,(len(o),1)),multiple_hits=False,return_locations=True);bc=trimesh.triangles.points_to_barycentric(P[F[t]],loc);bc=np.clip(np.nan_to_num(bc),0,1);uvp=(U[F[t]]*bc[...,None]).sum(1);c=(C[F[t]]*bc[...,None]).sum(1);nn=(N[F[t]]*bc[...,None]).sum(1);nn=unit(nn);nn=np.where((nn@n)[:,None]>0,-nn,nn)
    px=(uvp*S).astype(int).clip(0,S-1);col=tex[px[:,1],px[:,0]]*c;out=np.zeros((len(o),7),np.float32);out[ray,:3]=col;out[ray,3]=nn@right;out[ray,4]=nn@up;out[ray,5]=-(nn@n);out[ray,6]=1;out=out.reshape(ph,ssn,pw,ssn,7).mean((1,3));a=out[...,6:];I=EDT(a[...,0]<.02,return_distances=False,return_indices=True);q=out[...,:6]/np.maximum(a,.02);q=q[I[0],I[1]];return q[...,:3],q[...,3:6],a[...,0]
if __name__=='__main__':
    C,H,A,Ro=strips();NN=slopes(H,2.2)
    def bake(box,b,right,up,look,cx,cy,w,h,gain=1.,soft=.8):
        x0,y0,x1,y1=BOX[box];c,n,a=shoot(b,C,np.array(right,float),np.array(up,float),look,cx,cy,w,h,x1-x0,y1-y0);C[y0:y1,x0:x1]=c;Ro[y0:y1,x0:x1]=.93 if 'far' in box else .70;NN[y0:y1,x0:x1]=unit(n*np.array([soft,soft,1]));A[y0:y1,x0:x1]=np.clip(a*gain,0,1)
        for k in (C,NN):k[y0-6:y0,x0:x1]=k[y0:y0+1,x0:x1];k[y1:y1+6,x0:x1]=k[y1-1:y1,x0:x1]
        A[y0-6:y0,x0-6:x1+6]=A[y1:y1+6,x0-6:x1+6]=0;A[y0-6:y1+6,x0-6:x0]=A[y0-6:y1+6,x1:x1+6]=0
    # the ear, straightened
    class Up(Stalk):
        def curve(s,t):t=np.asarray(t,float);return np.c_[t*0,t-1.,t*0]*s.ear
        def shade(s,t):return np.ones((len(np.atleast_1d(t)),3))
    s=Up(np.random.default_rng(5),1,.0,0,0);s.root=np.zeros(3);s.ear=.125;s.tone=np.ones(3);b=Bag();s.build(b,0,fine=True);b2=Bag();keep=[i for i in range(len(b.P)) if (b.P[i][:,1]>-.002).all()];[b2.add(b.P[i],b.N[i],b.U[i],b.C[i],b.B[i],b.F[i]-b.F[i].min()) for i in keep]
    bake('ear',b2,(1,0,0),(0,1,0),(0,0,-1),0,.085,.085,.17,1.7);bake('ear2',b2,(0,0,1),(0,1,0),(1,0,0),0,.085,.085,.17,1.7)
    bake('far0',clump(11,34,1.16,.34,9,72,0,fine=True),(1,0,0),(0,1,0),(0,0,-1),.12,FH/2,FW,FH,2.6,.35);bake('far1',clump(41,30,1.24,.33,11,96,0,fine=True),(1,0,0),(0,1,0),(0,0,-1),.16,FH/2,FW,FH,2.6,.35)
    fl=laid(61,30,0);bake('far2',laid(61,44,0,fine=True),(0,0,1),(1,0,0),(0,-1,0),0,.12,.86,1.25,1.8,.35);bu=clump(71,13,.62,.22,16,60,0,char=1);bake('far3',clump(71,24,.62,.30,16,60,0,char=1),(1,0,0),(0,1,0),(0,0,-1),.05,FH/2,FW,FH,2.6,.35)
    u8=lambda v:(v*255+.5).clip(0,255).astype(np.uint8);Image.fromarray(np.dstack([u8(srgb(C.clip(.002,.9))),u8(A)])).save(W+'/tex/wheat_col.png');Image.fromarray(u8(NN*.5+.5)).save(W+'/tex/wheat_nor.png');Image.fromarray(u8(np.dstack([np.ones_like(Ro),Ro,Ro*0]))).resize((512,512),Image.BOX).save(W+'/tex/wheat_orm.png')
    out=[];blob=[];at=0
    def put(name,b):
        global at                                          # the normals look up a little: a field takes light as a whole, not straw by straw
        P,N,U,Cc,B,F=b.done();P=P.copy();up=.0 if 'far' in name else .75 if 'stubble' in name else .55 if 'low' in name else .30;N=unit(N+np.array([0,up,0]));P[:,1]=np.maximum(P[:,1],-.02);q=b''.join(np.asarray(x,np.float32).tobytes() for x in (P,N,U,np.clip(Cc/1.25,0,1),B))+F.astype(np.uint32).tobytes();out.append(dict(object=name,nv=len(P),nf=len(F),at=at,size=[round(float(v),3) for v in np.r_[P.min(0),P.max(0)]]));blob.append(q);at+=len(q)
    for k,a in WHEAT.items():
        put(k,clump(*a,0));put(k+'_low',clump(*a,1));b=Bag();far_sheet(b,FAR[k],FW,FH);put(k+'_far',b)
    put('wheat_flat',fl);put('wheat_flat_low',laid(61,24,1));b=Bag();far_sheet(b,'far2',.86,1.25,True);put('wheat_flat_far',b)
    put('wheat_burnt',bu);put('wheat_burnt_low',clump(71,13,.62,.22,16,60,1,char=1));b=Bag();far_sheet(b,'far3',FW,FH);put('wheat_burnt_far',b)
    for n,s,q,c in (('stubble_a',81,15,0),('stubble_b',83,10,0),('stubble_burnt_a',85,13,1),('stubble_burnt_b',87,8,1)):
        kw=dict(charred=bool(c),h=.17 if not c else .21);put(n,tuft(s,q,0,**kw));put(n+'_low',tuft(s,q,1,**kw))
    open(W+'/raw/wheat.bin','wb').write(b''.join(blob));json.dump(out,open(W+'/raw/wheat.json','w'));[print(o['object'],o['nf'],o['size']) for o in out]
