# Everything small that is made in code: carboys and bottles (whole, broken, their shards), cullet, blowpipes, tongs, slates, bricks, a cradle. python props/glass.py -> W/paintp/own.json + .bin
import os,sys,json,math,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from bricklib import *
import shapely
from shapely.geometry import Polygon,Point
from scipy.spatial import Delaunay,ConvexHull
W=os.environ['W'];os.makedirs(W+'/paintp',exist_ok=True);p=Pile()
def smoothp(P,k=3):                         # rounds a drawn profile, keeps its ends
    P=np.array(P,float)
    for _ in range(k):a=P[:-1]*.75+P[1:]*.25;b=P[:-1]*.25+P[1:]*.75;P=np.r_[P[:1],np.stack([a,b],1).reshape(-1,2)[1:-1],P[-1:]]
    return P
class Vessel:
    """a blown vessel: profile [(radius, height)] from the middle of the foot to the lip; rib: how deep the fourteen ribs are that the mould left; never quite round, never quite upright"""
    def __init__(s,prof,seed,wall=.008,wob=.02,lean=.015,n=40,m=30,bend=None,rib=0.):
        s.q=smoothp(prof);s.d=np.r_[0,np.cumsum(np.hypot(*np.diff(s.q,axis=0).T))];s.L=s.d[-1];s.seed=seed;s.wall=wall;s.wob=wob;s.lean=lean;s.n=n;s.m=m;s.R=s.q[:,0].max();s.H=s.q[:,1].max();s.bend=bend;s.rib=rib
        c=np.abs(np.gradient(np.unwrap(np.arctan2(np.gradient(s.q[:,1]),np.gradient(s.q[:,0])))));w=np.cumsum(.35*np.gradient(s.d)/s.L*len(s.d)+c*3+.02);w=(w-w[0])/(w[-1]-w[0]);s.v=np.interp(np.linspace(0,1,m),w,s.d)     # rings where it curves
    def at(s,a,v,inn=0.):                   # angle, length along the profile, how far inside the outer face
        r=np.interp(v,s.d,s.q[:,0]);y=np.interp(v,s.d,s.q[:,1]);e=s.L*.004;dr=np.interp(v+e,s.d,s.q[:,0])-np.interp(v-e,s.d,s.q[:,0]);dy=np.interp(v+e,s.d,s.q[:,1])-np.interp(v-e,s.d,s.q[:,1]);l=np.maximum(np.hypot(dr,dy),1e-9);nr,ny=dy/l,-dr/l
        sa,ca=np.sin(a),np.cos(a);k=1+s.wob*fbm(np.c_[sa*1.2,y/s.R*1.1,ca*1.2],s.seed,2)*np.clip(r/s.R*2.,.0,1.6)+s.wob*.5*np.sin(2*a+s.seed);rw=(s.rib if s.n>40 else 0)*np.clip(r/s.R*1.5-.3,0,1);k=k+rw*np.cos(14*a+y*.8);kt=-14*rw*np.sin(14*a+y*.8);r2=np.maximum(r*k-nr*inn,0);y2=y-ny*inn
        P=np.c_[sa*r2,y2,ca*r2];N=nrmz(np.c_[sa*nr-kt*ca,ny,ca*nr+kt*sa]);t=P[:,1]/s.H;P[:,0]+=s.lean*s.H*t**2*math.cos(s.seed);P[:,2]+=s.lean*s.H*t**2*math.sin(s.seed)
        if s.bend:                          # a neck that sank before it was cold
            y0,an=s.bend;f=np.clip((P[:,1]-y0)/(s.H-y0),0,1);th=f*an;L=np.maximum(P[:,1]-y0,0);cx=np.where(f>0,L*np.sin(th)*.6,0);cy=np.where(f>0,y0+L*np.cos(th*.8),P[:,1]);x0=P[:,0]*np.cos(th);P=np.c_[x0+cx,cy-P[:,0]*np.sin(th),P[:,2]];N=np.c_[N[:,0]*np.cos(th)+N[:,1]*np.sin(th),N[:,1]*np.cos(th)-N[:,0]*np.sin(th),N[:,2]]
        return P,N
    def tint(s,P):                          # dust and soot on the shoulders, a tide of dirt at the foot, thicker glass low down
        y=P[:,1]/s.H;d=.30*np.exp(-y/.07)+.22*sm(-.05,.5,fbm(P*7/max(s.H,.3),s.seed+5,3));return np.array([1,1,1])*(1-np.clip(d,0,.6))[:,None]
    def grid(s,obj,mat,v,lo=None,hi=None,inn=0.,flip=False):   # v: shares 0..1 between lo(a) and hi(a)
        a=np.linspace(0,TAU,s.n+1);m=len(v);A=np.repeat(a[None],m,0);V=np.repeat(np.asarray(v)[:,None],s.n+1,1) if lo is None else lo(a)[None]+(hi(a)-lo(a))[None]*np.asarray(v)[:,None];P,N=s.at(A.ravel(),V.ravel(),inn);I=np.arange(m*(s.n+1)).reshape(m,-1);x,y,z,w=I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel();F=np.r_[np.c_[x,y,z],np.c_[x,z,w]]
        if flip:F=F[:,::-1];N=-N
        p.add(obj,mat,P,F,np.c_[A.ravel()/TAU,V.ravel()/s.L],s.tint(P),N);return P.reshape(m,-1,3)
    def whole(s,obj,mat,n=None,m=None):
        if n:o=(s.n,s.v);s.n=n;s.v=np.interp(np.linspace(0,1,m),np.linspace(0,1,len(s.v)),s.v)
        s.grid(obj,mat,s.v);o2=s.n;s.n=max(8,int(s.n*(.7 if not n else 1)));k2=np.linspace(0,1,max(6,int(len(s.v)*.62)));s.grid(obj,mat,np.interp(k2,np.linspace(0,1,len(s.v)),s.v),inn=s.wall,flip=True);n2=s.n;s.n=o2         # the inside, a wall's thickness in, all the way down
        # lip
        A=np.linspace(0,TAU,s.n+1);A1=np.linspace(0,TAU,n2+1);P0,_=s.at(A,np.full(s.n+1,s.L));P1,_=s.at(A1,np.full(n2+1,s.L),s.wall);k=s.n+1;P=np.r_[P0,P1];F=[];i=j=0
        while i<s.n or j<n2:                # from ring to ring, corner to corner: the lip closes the glass although the inside has fewer sides
            if j==n2 or(i<s.n and A[i+1]<=A1[j+1]+1e-9):F.append((i,i+1,k+j));i+=1
            else:F.append((i,k+j+1,k+j));j+=1
        p.add(obj,mat,P,np.array(F),np.c_[np.r_[A,A1]/TAU,np.ones(len(P))],s.tint(P),np.tile([0,1.,0],(len(P),1)))
        if n:s.n,s.v=o
    def broken(s,obj,mat,level,rng,jag=.35):
        n0=s.n;s.n=max(n0,44);a=np.linspace(0,TAU,s.n+1);k=rng.integers(9,14);t=np.sort(rng.random(k))*TAU;h=level*s.L*(1+jag*rng.uniform(-1,1,k));h[rng.integers(k)]*=1.35;hh=np.interp(a,np.r_[t[-1]-TAU,t,t[0]+TAU],np.r_[h[-1],h,h[0]]);hh=np.minimum(hh,s.L*.9);lo=lambda q:0*q;hi=lambda q:hh;v=np.linspace(0,1,14)
        o=s.grid(obj,mat,v,lo,hi);i=s.grid(obj,mat,v,lo,hi,inn=s.wall,flip=True);E(obj,mat,o[-1],i[-1]);s.n=n0
    def piece(s,poly,inn=None):              # a shard: a patch (angle, length) of the wall with its thickness, laid with its hollow side down round its own middle
        q=np.asarray(poly.exterior.coords)[:-1];g=poly.length/16;b=[poly.exterior.interpolate(d).coords[0] for d in np.arange(0,poly.length,g)];x0,y0,x1,y1=poly.bounds;st=max(x1-x0,(y1-y0))/4.5;xx,yy=np.meshgrid(np.arange(x0,x1,st),np.arange(y0,y1,st));G=np.c_[xx.ravel(),yy.ravel()];G=G[shapely.contains_xy(poly.buffer(-st*.4),G[:,0],G[:,1])];A=np.r_[q,b,G];A=np.unique(A.round(5),axis=0);T=Delaunay(A).simplices;c=A[T].mean(1);T=T[shapely.contains_xy(poly,c[:,0],c[:,1])];q3=A[T];g3=q3[:,1]-q3[:,0];h3=q3[:,2]-q3[:,0];T=T[np.abs(g3[:,0]*h3[:,1]-g3[:,1]*h3[:,0])>.004*np.maximum((g3**2).sum(1),(h3**2).sum(1))];o,N=s.at(A[:,0]/s.R,A[:,1]);i,_=s.at(A[:,0]/s.R,A[:,1],s.wall*1.15)
        nn=np.cross(o[T[:,1]]-o[T[:,0]],o[T[:,2]]-o[T[:,0]]);q2=A[T];g1,g2=q2[:,1]-q2[:,0],q2[:,2]-q2[:,0];f=g1[:,0]*g2[:,1]-g1[:,1]*g2[:,0]<0;T[f]=T[f][:,::-1];nn[f]*=-1;T=T if (nn*N[T[:,0]]).sum()>0 else T[:,::-1];e=np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]];S={(x,y) for x,y in e.tolist()};B=np.array([(x,y) for x,y in S if (y,x) not in S]);k=len(A)
        P=np.r_[o,i];F=np.r_[T,T[:,::-1]+k];nm=np.r_[N,-N];eb=B;Pe=np.r_[o[eb[:,0]],o[eb[:,1]],i[eb[:,1]],i[eb[:,0]]];m=len(eb);j=np.arange(m);Fe=np.r_[np.c_[j,j+3*m,j+2*m],np.c_[j,j+2*m,j+m]];ne=nrmz(np.cross(o[eb[:,1]]-o[eb[:,0]],o[eb[:,0]]-i[eb[:,0]]));Ne=np.tile(ne,(4,1));P=np.r_[P,Pe];F=np.r_[F,Fe+2*k];nm=np.r_[nm,Ne]
        c=o.mean(0);up=nrmz(N.mean(0));x=nrmz(np.cross(up,[.3,1,.2]));z=np.cross(x,up);M=np.stack([x,up,z],1);P=(P-c)@M;nm=nm@M;P[:,1]-=P[:,1].min();return P,F,nm
def E(obj,mat,o,i):                         # the broken edge between outer and inner face
    n=len(o);j=np.arange(n-1);P=np.r_[o,i];d=np.gradient(o,axis=0);N=nrmz(np.cross(nrmz(o-i),d));N*=np.sign((N[:,1]).mean() or 1);F=np.r_[np.c_[j,j+1,n+j+1],np.c_[j,n+j+1,n+j]];g=np.cross(P[F[0,1]]-P[F[0,0]],P[F[0,2]]-P[F[0,0]])
    if g@N[0]<0:F=F[:,::-1]
    p.add(obj,mat,P,F,np.zeros((2*n,2)),(1.15,1.15,1.15),np.r_[N,N])
def setp(obj,mat,S,at,R,sc=1.,tone=1.):P,F,N=S;p.add(obj,mat,P*sc@R.T+at,F,P[:,[0,2]],np.array([1,1,1])*tone,N@R.T)
def poly(rng,cx,cy,r,ar=1.5):k=rng.integers(3,7);t=np.sort(rng.random(k)*.6+np.arange(k)*1.0)/k*TAU;s=r*rng.uniform(.55,1.15,k);a=rng.random()*TAU;x,y=np.cos(t)*s*ar,np.sin(t)*s;return Polygon(np.c_[cx+x*math.cos(a)-y*math.sin(a),cy+x*math.sin(a)+y*math.cos(a)]).convex_hull
def shards(obj,mat,s,rng,n,spread,size,inner=0.):   # what flew off when it broke: curved pieces of that very vessel, lying round it
    for i in range(n):
        r=size*rng.uniform(.3,1.)**1.2;v0,v1=np.interp([.18*s.H,(.50 if s.H>1.95 else .72)*s.H],s.q[:,1],s.d);q=poly(rng,rng.random()*TAU*s.R,rng.uniform(v0,v1),r);S=s.piece(q);a=rng.random()*TAU;d=inner+(spread-inner)*math.sqrt(rng.random());up=rng.random()<.35;R=euler(rng.normal(0,.12)+(math.pi if up else 0),rng.random()*TAU,rng.normal(0,.12));P=S[0]@R.T;setp(obj,mat,S,[math.sin(a)*d,-P[:,1].min()+.001,math.cos(a)*d],R)
# ------------------------------------------------------------------------------------ the vessels
def big(P,k):return [(a*k,b*k) for a,b in P]
C=dict(
 carboy_a=(Vessel(big([(0,.05),(.20,.045),(.36,0),(.48,.03),(.60,.16),(.655,.42),(.63,.66),(.52,.86),(.33,.99),(.17,1.09),(.105,1.22),(.082,1.45),(.074,1.74),(.075,1.90),(.108,1.91),(.108,1.97),(.080,1.98)],1.18),3,wall=.020,wob=.034,lean=.018,n=56,m=42,rib=.006),'glass_green'),
 carboy_b=(Vessel(big([(0,.045),(.16,.04),(.30,0),(.43,.03),(.505,.18),(.52,.40),(.46,.60),(.31,.74),(.15,.82),(.086,.93),(.068,1.14),(.062,1.40),(.063,1.46),(.092,1.47),(.092,1.52),(.066,1.53)],1.42),5,wall=.018,wob=.038,lean=-.026,n=56,m=38,rib=.006),'glass_green'),
 carboy_c=(Vessel(big([(0,.035),(.14,.03),(.27,0),(.37,.03),(.42,.15),(.41,.32),(.33,.46),(.17,.535),(.085,.57),(.070,.64),(.070,.70),(.095,.71),(.095,.745),(.072,.75)],1.6),8,wall=.016,wob=.040,lean=.02,n=40,m=34),'glass_amber'),
 carboy_d=(Vessel([(0,.06),(.2,.05),(.40,0),(.58,.05),(.70,.26),(.69,.50),(.55,.78),(.36,1.00),(.21,1.16),(.125,1.34),(.105,1.62),(.105,1.72),(.145,1.735),(.145,1.80),(.11,1.81)],29,wall=.018,wob=.040,lean=-.02,n=46,m=38),'glass_aqua'),
 bottle_a=(Vessel([(0,.02),(.05,.018),(.10,0),(.135,.02),(.15,.09),(.14,.17),(.09,.235),(.045,.27),(.030,.33),(.028,.47),(.040,.475),(.040,.495),(.028,.50)],11,wall=.005,wob=.04,lean=.03,n=18,m=20),'glass_green'),
 bottle_b=(Vessel([(0,.02),(.06,.016),(.11,0),(.155,.03),(.18,.12),(.165,.20),(.10,.27),(.042,.30),(.034,.36),(.034,.40),(.050,.405),(.050,.425),(.034,.43)],13,wall=.005,wob=.05,lean=-.03,n=18,m=20),'glass_aqua'),
 bottle_c=(Vessel([(0,.015),(.06,.012),(.092,0),(.098,.02),(.098,.22),(.094,.27),(.055,.32),(.032,.345),(.028,.42),(.040,.425),(.040,.445),(.027,.45)],17,wall=.005,wob=.035,lean=.03,n=18,m=19),'glass_amber'),
 bottle_d=(Vessel([(0,.02),(.07,.015),(.115,0),(.145,.03),(.14,.09),(.10,.145),(.045,.185),(.033,.23),(.031,.29),(.046,.295),(.046,.315),(.032,.32)],19,wall=.005,wob=.05,lean=.04,n=18,m=19),'glass_green'),
 bottle_slumped=(Vessel([(0,.02),(.07,.015),(.13,0),(.17,.03),(.175,.09),(.14,.16),(.07,.21),(.036,.26),(.030,.36),(.030,.50),(.036,.52)],23,wall=.005,wob=.13,lean=.0,n=24,m=30,bend=(.20,1.45)),'glass_aqua'),
)
rng=np.random.default_rng(7)
for k,(v,m) in C.items():
    v.whole(k,m);v.whole(k+'_lod1',m,20 if v.H>.7 else 12,17 if v.H>.7 else 11)
for k,l,n,sp,sz in(('carboy_a',.26,44,2.0,.27),('carboy_b',.29,38,1.8,.26),('carboy_c',.38,30,1.5,.22),('carboy_d',.33,38,1.8,.24),('bottle_a',.36,11,.42,.055),('bottle_b',.40,11,.42,.06)):
    v,m=C[k];v.broken(k+'_broken',m,l,rng);shards(k+'_broken_shards',m,v,rng,n,sp,sz,v.R*.45)
for i,(k,s) in enumerate((('carboy_a',.24),('carboy_a',.17),('carboy_b',.15),('carboy_b',.11),('carboy_a',.09),('carboy_c',.12),('bottle_a',.05),('bottle_b',.045))):  # loose shards for the moment of breaking, turning round their own middle
    v,m=C[k];S=list(v.piece(poly(rng,1.,np.interp(.45*v.H,v.q[:,1],v.d),s,1.3)));S[0]=S[0]-(S[0].min(0)+S[0].max(0))/2;setp('shard_'+'abcdefgh'[i],m,S,0,np.eye(3))
# ------------------------------------------------------------------------------------ cullet: broken lumps of glass, every face flat so that it flashes
SMALL=[1.]
def lump(rng,r,flat=.55):k=rng.integers(3,6);a=(np.arange(k)+rng.random(k)*.75)/k*TAU;w=r*rng.uniform(.45,1.35,k);e=np.c_[np.cos(a)*w*1.2,0*a,np.sin(a)*w*.85];t=r*flat*.22;q=np.r_[e+[0,t,0],e*rng.uniform(.8,1.05,(k,1))+rng.normal(0,r*.06,(k,3))-[0,t,0],[[rng.normal(0,r*.2),t+r*flat*.35,rng.normal(0,r*.2)]]];h=ConvexHull(q);t=q[h.simplices];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);f=(n*t.mean(1)).sum(1)<0;t[f]=t[f][:,::-1];return t
def cullet(obj,rng,n,hf,area,r,mix=(.52,.30,.18),lod=0,push=0.):   # hf(x,z) height of the heap, area(rng)->x,z. Many small ones, few big. lod: the small ones are left out of <obj>_lod1
    M=['cullet_green','cullet_aqua','cullet_amber','dirt'];B={(o,m):[] for o in(0,1) for m in M};patch=rng.integers(1<<16)
    for i in range(n):
        x,z=area(rng);q=r[0]+(r[1]-r[0])*rng.random()**2.6;big_=rng.random()<.05
        if big_:q*=1.6
        t=lump(rng,q,rng.uniform(.18,.8));t=t@euler(rng.normal(0,.55),rng.random()*TAU,rng.normal(0,.55)).T;y=hf(x,z)+q*rng.uniform(-.05,.30);t=t+[x,y,z];lo=t[...,1].min()
        if lo<.0:t[...,1]-=lo-.001
        if 'scatter' in obj:t[...,1]*=min(1,.13/t[...,1].max())      # trodden flat: the hero walks here
        w=np.array(mix)*np.exp(2.0*np.array([noise(np.array([[x*1.1+7*j,0,z*1.1]]),patch)[0] for j in range(3)]));m=M[rng.choice(3,p=w/w.sum())];d=np.clip(.10+.9*rng.random(len(t))**2.1,0,1)*(1-.55*(rng.random()<.35))
        # some are caked with years of dust: no glass to be seen, only its shape
        if rng.random()<(.36 if lod else .22):m='dirt';d=rng.uniform(.10,.42)*rng.uniform(.75,1.1,len(t))
        tt=(t,d);B[0,m].append(tt)
        if lod and q>r[0]+(r[1]-r[0])*lod:B[1,m].append(tt)
    for (o,m),l in B.items():
        if l:t=np.concatenate([a for a,_ in l]);sh=np.repeat(np.concatenate([b for _,b in l]),3);k=len(t);c=np.array([.92,1,.84] if m=='dirt' else [1,1,1])*sh[:,None];u=np.repeat(rng.random((k,2)),3,0)+t.reshape(-1,3)[:,[0,2]]*2.2;p.add(obj+('_lod1' if o else ''),m,t.reshape(-1,3),np.arange(k*3).reshape(-1,3),u,c,np.repeat(nrmz(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])),3,0))
def mound(R,H,seed,sq=1.,pw=1.15,back=0.):  # back: the wall it is shovelled against stands at z -back
    return lambda x,z:H*np.clip(1-((np.abs(x)/R)**2.2+(np.maximum(z+back,0)*sq/R if back else np.abs(z)*sq/R)**2.2)**(1/2.2)*1.0,0,1)**(1/pw)*(1+.42*fbm(np.array([[x*2.1/R,0,z*2.1/R]]),seed,3)[0])
def core(obj,hf,X,Z,n=18,drop=.05,z0=None,glass_=True,lod=False):  # the body of the heap: crushed glass, every facet its own way, and dust and mud at its foot
    xx,zz=np.meshgrid(np.linspace(-X,X,n),np.linspace(-Z if z0 is None else z0,Z,n));xx=xx+rng.normal(0,X/n*.35,xx.shape);zz=zz+rng.normal(0,Z/n*.35,zz.shape);y=np.array([max(hf(a,b)-drop*rng.uniform(.3,1.3),-.02) for a,b in zip(xx.ravel(),zz.ravel())]);I=np.arange(n*n).reshape(n,n);a,b,c,d=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel();F=np.r_[np.c_[a,b,c],np.c_[a,c,d]];F=F[(y[F]>-.019).any(1)] if obj!='cullet_bucket' else F[(y[F]>.2).all(1)];P=np.c_[xx.ravel(),y,zz.ravel()]
    hi=(y[F].mean(1)>.09)&glass_
    for o in [obj]+([obj+'_lod1'] if lod else []):
        if (~hi).any():i,w=np.unique(F[~hi],return_inverse=True);p.add(o,'dirt',P[i],w.reshape(-1,3),P[i][:,[0,2]]*.9,(.20,.24,.21))
        if hi.any():
            t=P[F[hi]];pick=rng.choice(3,len(t),p=[.55,.30,.15])
            for j,m in enumerate(['cullet_green','cullet_aqua','cullet_amber']):
                q=t[pick==j]
                if len(q):p.add(o,m,q.reshape(-1,3),np.arange(len(q)*3).reshape(-1,3),q.reshape(-1,3)[:,[0,2]]*2.2,np.array([1,1,1])*np.repeat(.10+.40*rng.random(len(q)),3)[:,None],np.repeat(nrmz(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])),3,0))
disc=lambda R,sq=1.:lambda r:(lambda a,d:(math.cos(a)*d,math.sin(a)*d/sq))(r.random()*TAU,R*r.random()**.58)
def curved(obj,rng,n,hf,area,size=(.08,.24),lod=False):        # curved pieces of real vessels stick out of the heap: bottoms, shoulders, a neck
    V=[C[k] for k in('carboy_a','carboy_b','carboy_d','carboy_c','carboy_b')]
    for i in range(n):
        v,m=V[rng.integers(len(V))];neck=rng.random()<.16;y0=rng.uniform(.80,.95) if neck else rng.uniform(.10,.48);S=v.piece(poly(rng,rng.random()*TAU*v.R,np.interp(y0*v.H,v.q[:,1],v.d),size[0]+(size[1]-size[0])*rng.random()**1.6,1.4));x,z=area(rng);R=euler(rng.normal(0,.75),rng.random()*TAU,rng.normal(0,.75));P=S[0]@R.T;P[:,1]*=min(1,.12/np.ptp(P[:,1])) if 'scatter' in obj else 1;y=hf(x,z)+(0 if 'scatter' in obj else .02);y=max(y,-P[:,1].min()+.001)
        for o in [obj]+([obj+'_lod1'] if lod and i%2==0 else []):
            for_uv=S[0][:,[0,2]]*1.6;p.add(o,m.replace('glass','cullet'),P+[x,y,z],S[1],for_uv+rng.random(2),np.array([1,1,1])*rng.uniform(.45,1.1),S[2]@R.T)
def heap(o,R,H,seed,n,nc,r,sq=1.,back=0.,mix=(.52,.30,.18),grid=30):
    h=mound(R,H,seed,sq,back=back);ar=(lambda q:(lambda a,d:(math.cos(a)*d,-back+abs(math.sin(a))*d/sq))(q.random()*TAU,R*1.12*q.random()**.6)) if back else disc(R*1.10,sq);cullet(o,rng,n,h,ar,r,mix,lod=.16);core(o,h,R*1.02,R*1.02/sq-(back if back else 0),grid,.05,z0=-back if back else None,lod=True);curved(o,rng,nc,h,(lambda q:(lambda x,z:(x*.8,-back+(z+back)*.8))(*ar(q))) if back else disc(R*.85,sq),(.09,.26),lod=True)
heap('cullet_heap_a',1.65,1.10,3,1250,40,(.018,.115),1.12);heap('cullet_heap_b',1.20,.72,4,760,24,(.018,.10),1.,mix=(.32,.52,.16));heap('cullet_heap_c',.82,.38,6,380,12,(.016,.08),.9,mix=(.40,.22,.38),grid=19);heap('cullet_bank',1.95,1.25,12,1200,38,(.018,.115),1.15,back=.85,mix=(.60,.25,.15))
cullet('cullet_scatter_a',rng,120,lambda x,z:0,disc(1.5),(.012,.075));cullet('cullet_scatter_b',rng,75,lambda x,z:0,disc(1.0),(.012,.06),(.3,.5,.2))
curved('cullet_scatter_a',rng,7,lambda x,z:-.04,disc(1.4),(.05,.12));curved('cullet_scatter_b',rng,4,lambda x,z:-.04,disc(.9),(.05,.11))
def boxheap(hx,hz,y,rise,seed):return lambda x,z:y+rise*max(0,1-(x/hx)**2)*max(.0,1-(z/hz)**2)*(1+.4*fbm(np.array([[x*3,0,z*3]]),seed,2)[0])
h=boxheap(.47,.32,.40,.24,9);curved('cullet_crate',rng,9,h,lambda r:(r.uniform(-.33,.33),r.uniform(-.2,.2)),(.07,.17));cullet('cullet_crate',rng,300,h,lambda r:(r.uniform(-.45,.45),r.uniform(-.30,.30)),(.03,.085));core('cullet_crate',h,.47,.32,11,.03)
def sandy(o,X,Z,hf,n=26,tone=(.50,.44,.36)):      # sand: smooth, slid down its own slope, a shovel cut in it
    xx,zz=np.meshgrid(np.linspace(-X,X,n),np.linspace(-Z,Z,n));y=np.array([hf(a,b) for a,b in zip(xx.ravel(),zz.ravel())]);I=np.arange(n*n).reshape(n,n);a,b,c,d=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel();F=np.r_[np.c_[a,b,c],np.c_[a,c,d]];F=F[(y[F]>-.02).any(1)];P=np.c_[xx.ravel(),y,zz.ravel()];i,w=np.unique(F,return_inverse=True);q=P[i];e=.01;N=nrmz(np.array([[hf(u-e,v)-hf(u+e,v),2*e,hf(u,v-e)-hf(u,v+e)] for u,_,v in q]));p.add(o,'sand',q,w.reshape(-1,3),q[:,[0,2]]*.9,np.array(tone)*(1+.35*fbm(q*3.1,5,3))[:,None],N)
bs=boxheap(.80,.36,.62,.40,21);sandy('sand_fill',.79,.35,lambda x,z:bs(x,z)-.16*math.exp(-((x-.35)**2+(z-.12)**2)/.03));ms=mound(1.05,.52,23,1.2);sandy('sand_heap',1.1,.95,lambda x,z:ms(x,z)-.03-.14*math.exp(-((x-.3)**2+(z-.4)**2)/.05),30)
h=mound(.155,.05,2);cullet('cullet_bucket',rng,70,lambda x,z:.30+h(x,z),disc(.14),(.02,.05),(.25,.6,.15));core('cullet_bucket',lambda x,z:.30+h(x,z)*.6 if math.hypot(x,z)<.17 else -1,.16,.16,9,.02)
# ------------------------------------------------------------------------------------ iron
def tube(obj,a,b,r,mat='iron',n=8,rings=None,tone=(1,1,1),seed=0):     # rings [(share, radius)]
    a,b=np.asarray(a,float),np.asarray(b,float);d=b-a;L=np.linalg.norm(d);d/=L;x=nrmz(np.cross(d,[.2,1,.35]));y=np.cross(d,x);rr=np.array(rings if rings else [(0,r),(1,r)]);m=len(rr);t=np.linspace(0,TAU,n+1);P=np.concatenate([a+d*(s*L)+np.outer(np.cos(t),x)*q+np.outer(np.sin(t),y)*q for s,q in rr]);N=np.tile(np.outer(np.cos(t),x)+np.outer(np.sin(t),y),(m,1));I=np.arange(m*(n+1)).reshape(m,-1);A,B,Cc,D=I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel();v=np.repeat(rr[:,0]*L,n+1);p.add(obj,mat,P,np.r_[np.c_[A,B,Cc],np.c_[A,Cc,D]],np.c_[np.tile(t/TAU*.25,m)+seed*.13,v*.8+seed*.37],tone,N)
    for e,s in((0,-1),(m-1,1)):
        q=np.r_[P[I[e,:-1]],[a+d*rr[e,0]*L]];f=np.c_[np.arange(n),(np.arange(n)+1)%n,np.full(n,n)];p.add(obj,mat,q,f if s>0 else f[:,::-1],np.zeros((n+1,2))+.4,np.array(tone)*.35,np.tile(d*s,(n+1,1)))
def pipe(obj,a,b,k,glass=False):             # a blowpipe: iron tube, thicker nose, wooden grip, a flat mouthpiece
    a,b=np.asarray(a,float),np.asarray(b,float);tn=np.array([.20,.23,.26])*(.75+.5*((k*7)%5)/5);r=.0165;tube(obj,a,b,r,rings=[(0,.023),(.012,.027),(.045,.027),(.06,r),(.97,r),(.978,.021),(1,.021)],tone=tn,seed=k);u=a+(b-a)*.68;w=a+(b-a)*.90;tube(obj,u,w,.024,'timber',rings=[(0,.018),(.05,.0245),(.5,.026),(.95,.0245),(1,.018)],tone=(.42,.36,.32),seed=k)
    if glass:
        d=nrmz(b-a);n=10
        c=a-d*.035;V,F=ico();p.add(obj,'glass_amber',c+V*[.05,.05,.05]*(1+.2*rng.random((12,1))),F,V[:,:2],(1,1,1),V)
def ico():
    f=(1+5**.5)/2;v=nrmz(np.array([(-1,f,0),(1,f,0),(-1,-f,0),(1,-f,0),(0,-1,f),(0,1,f),(0,-1,-f),(0,1,-f),(f,0,-1),(f,0,1),(-f,0,-1),(-f,0,1)],float));return v,np.array([(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)])
for i in range(9):x=-.42+i*.105+rng.normal(0,.02);L=rng.uniform(1.75,2.05);tx=x*.55+.22+rng.normal(0,.05);z0=.62+rng.normal(0,.05);h_=math.sqrt(L*L-z0*z0-(tx-x)**2);pipe('pipes_leaning',(x,.012,z0),(tx,h_,.03+.03*(i%3)),i)        # foot on the ground at +z, heads against whatever stands at z 0
for i in range(11):
    lay=0 if i<6 else(1 if i<10 else 2);j=i-(0,6,10)[lay];x=(j-2.5+lay*.5)*.060+rng.normal(0,.006);a=rng.normal(0,.035);L=rng.uniform(1.6,1.9);o=rng.normal(0,.06);pipe('pipes_lying',(x-math.sin(a)*L/2,.028+lay*.047,-L/2+o),(x+math.sin(a)*L/2,.028+lay*.047,L/2+o),i+20)
pipe('pipe_single',(-.95,.028,0),(.95,.024,.03),3);pipe('pipe_gather',(-.95,.055,0),(.95,.024,.03),4,True)
def jacks(o,y=.014):                         # the glassmaker's big tongs: two blades on a spring bow
    for s in(-1,1):timber(p,o,(.02,y,s*.012),(-.17,y,s*.055),.030,.012,rng,mat='iron',step=.1,rough=.05,tone=(.22,.25,.28),bow=.004);timber(p,o,(-.17,y,s*.055),(-.36,y,s*.016),.036,.010,rng,mat='iron',step=.1,rough=.05,tone=(.22,.25,.28),bow=.004)
    t=np.linspace(-1.9,1.9,9);q=np.c_[.02+.055*np.cos(t)+.02,0*t+y,.040*np.sin(t)]
    for a,b in zip(q[:-1],q[1:]):tube(o,a,b,.009,tone=(.22,.25,.28))
jacks('tongs')
for s in(-1,1):
    tube('shears',(0,.014,0),(.26,.014,s*.055),.011,tone=(.22,.25,.28));tube('shears',(.26,.014,s*.055),(.30,.014,s*.02),.011,tone=(.22,.25,.28));timber(p,'shears',(0,.014+s*.004,0),(-.21,.014+s*.004,-s*.035),.045,.008,rng,mat='iron',step=.1,rough=.05,tone=(.22,.25,.28),bow=.004)
tube('shears',(0,.0,0),(0,.034,0),.016,tone=(.22,.25,.28))
timber(p,'paddle',(-.32,.02,0),(-.02,.02,0),.16,.03,rng,tone=(.30,.27,.25),step=.12,bow=.004);tube('paddle',(-.04,.02,0),(.40,.02,.01),.016,'timber',tone=(.4,.36,.33))
# ------------------------------------------------------------------------------------ slates and bricks that fell in, a cradle for the great carboys
def slate(o,at,rng,w=.29,h=.44):
    k=rng.random();q=Polygon([(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)])
    if k<.75:a=rng.random()*TAU;d=rng.uniform(-.05,.12);c=np.array([math.cos(a),math.sin(a)]);n=np.array([-c[1],c[0]]);z=[c*d+n*t+c*rng.normal(0,.03) for t in np.linspace(-.5,.5,6)];q=q.intersection(Polygon([*z,z[-1]-c,z[0]-c]).buffer(0));q=q if q.geom_type=='Polygon' and q.area>.01 else Polygon([(-.09,-.08),(.1,-.06),(.02,.12)])
    e=np.asarray(q.exterior.coords)[:-1];n=len(e);c=e.mean(0);R=euler(rng.normal(0,.10),rng.random()*TAU,rng.normal(0,.10));T=.012
    if Polygon(e).exterior.is_ccw:e=e[::-1]
    P=[];F=[];N=[]
    for y,s in((T,1),(0,-1)):o0=len(P);P+=[[a,y,b] for a,b in e]+[[c[0],y,c[1]]];N+=[[0,s,0]]*(n+1);F+=[([o0+i,o0+(i+1)%n,o0+n] if s>0 else [o0+(i+1)%n,o0+i,o0+n]) for i in range(n)]
    for i in range(n):a,b=e[i],e[(i+1)%n];o0=len(P);P+=[[a[0],0,a[1]],[b[0],0,b[1]],[b[0],T,b[1]],[a[0],T,a[1]]];m=nrmz(np.array([a[1]-b[1],0,b[0]-a[0]])*1.);m=m if m@np.array([(a+b)[0]/2-c[0],0,(a+b)[1]/2-c[1]])>0 else -m;N+=[m.tolist()]*4;F+=[[o0,o0+1,o0+2],[o0,o0+2,o0+3]]
    P,F,N=np.array(P),np.array(F),np.array(N);g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);f=(g*N[F[:,0]]).sum(1)<0;F[f]=F[f][:,::-1];Q=P@R.T;Q[:,1]-=Q[:,1].min();p.add(o,'stone',Q+at,F,P[:,[0,2]]*1.1+rng.random(2)*3,np.array([.24,.26,.29])*rng.uniform(.6,1.4),N@R.T)
for o,n,R0 in(('slates_a',15,1.0),('slates_b',9,.7),('slates_c',5,.45)):
    for i in range(n):a=rng.random()*TAU;d=R0*rng.random()**.7;slate(o,np.array([math.cos(a)*d,.012*(i%4)*(d<R0*.5),math.sin(a)*d]),rng)
for o,n,R0 in(('bricks_a',9,.7),('bricks_b',5,.45)):loose(p,o,[(math.cos(a)*d,(.10 if i<n*.25 else 0)*1.,math.sin(a)*d) for i,(a,d) in enumerate(zip(rng.random(n)*TAU,R0*rng.random(n)**.7))],rng,size=(.32,.10,.15),tone=(.40,.36,.36),flat=False)
for s in(-1,1):timber(p,'cradle',(-.52,.09,s*.30),(.52,.09,s*.30),.15,.16,rng,tone=(.30,.27,.25),step=.2,bow=.01);timber(p,'cradle',(s*.36,.18,-.44),(s*.36,.18,.44),.13,.11,rng,tone=(.27,.25,.24),step=.2,bow=.01)
# ------------------------------------------------------------------------------------ shade, then out
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
r2=np.random.default_rng(2);J=[];buf=b'';D={}
for (o,m),l in p.d.items():
    k=0;F=[]
    for x in l:F.append(x[1]+k);k+=len(x[0])
    D.setdefault(o,{})[m]=[np.concatenate([x[0] for x in l]).astype(float),np.concatenate(F),np.concatenate([x[2] for x in l]),np.concatenate([x[3] for x in l]).astype(float),np.concatenate([x[4] for x in l]).astype(float)]
for o,ms in D.items():
    V=np.concatenate([d[0] for d in ms.values()]+[np.array([[-9,-.004,-9],[9,-.004,-9],[9,-.004,9],[-9,-.004,9]])]);k=0;F=[]
    for d in ms.values():F.append(d[1]+k);k+=len(d[0])
    F.append(np.array([[0,2,1],[0,3,2]])+k);sc=rs.EmbreeScene();TriangleMesh(sc,V.astype(np.float32),np.concatenate(F).astype(np.int32))
    for m,(P,F,U,C,N) in ms.items():
        q=np.isnan(N[:,0])
        if q.any():
            t=P[F];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);G=np.zeros_like(P)
            for i in range(3):np.add.at(G,F[:,i],n)
            N[q]=nrmz(G)[q]
        if not m.startswith(('glass','cullet')):
            a=np.where(np.abs(N[:,:1])>.8,[[0,1.,0]],[[1.,0,0]]);T=nrmz(np.cross(N,a));B=np.cross(N,T);A=np.zeros(len(P));ph=r2.random(len(P))
            for i in range(20):u=(i+.5)/20;s=math.sqrt(u);c=math.sqrt(1-u);z=(ph+i*.618)*TAU;d=(T*(np.cos(z)*s)[:,None]+B*(np.sin(z)*s)[:,None]+N*c).astype(np.float32);A+=np.clip(sc.run((P+N*.004).astype(np.float32),d,query='DISTANCE',dists=np.full(len(P),.5,np.float32))/.5,0,1)/20
            C=C*(.30+.70*A)[:,None]
        C=np.c_[np.clip(C,.01,1),np.ones(len(P))];J.append(dict(object=o,material=m,nv=len(P),nf=len(F),at=len(buf)));buf+=b''.join(a.astype(np.float32).tobytes() for a in(P,N,U,C,np.zeros((len(P),4))))+F.astype(np.uint32).tobytes()
open(W+'/paintp/own.bin','wb').write(buf);json.dump(J,open(W+'/paintp/own.json','w'));t={}
for j in J:t[j['object']]=t.get(j['object'],0)+j['nf']
print(t)
