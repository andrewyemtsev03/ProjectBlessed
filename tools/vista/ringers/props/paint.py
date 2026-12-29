# Age on the props: shade in the corners, tarnish on brass, rust on iron, hands on wood. python props/paint.py <clock|lantern|bench|rope|ringers ..> -> R/paint/prop_<file>.json + .bin. COLOR_0 as in ../15_paint.py
import os,sys,json;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from lib import *
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
R=os.environ['R'];rng=np.random.default_rng(6);mix=lambda a,b,t:a+(b-a)*np.asarray(t)[:,None]
def scene(L,ground=None):
    sc=rs.EmbreeScene();V=np.concatenate([p for p,f in L]);k=np.cumsum([0]+[len(p) for p,f in L]);F=np.concatenate([f+k[i] for i,(p,f) in enumerate(L)])
    if ground is not None:F=np.r_[F,[[len(V),len(V)+1,len(V)+2]]];V=np.r_[V,ground]
    TriangleMesh(sc,V.astype(np.float32),F.astype(np.int32));return sc
def ao(sc,P,N,D=.5,n=40,off=.003):
    r=np.zeros(len(P),np.float32);a=np.where(np.abs(N[:,:1])>.8,[[0,1.,0]],[[1.,0,0]]);T=nrmz(np.cross(N,a));B=np.cross(N,T);O=(P+N*off).astype(np.float32);ph=rng.random(len(P))
    for i in range(n):u=(i+.5)/n;s=math.sqrt(u);c=math.sqrt(1-u);p=(ph+i*.618034)*TAU;d=(T*(np.cos(p)*s)[:,None]+B*(np.sin(p)*s)[:,None]+N*c).astype(np.float32);t=sc.run(O,d,query='DISTANCE',dists=np.full(len(P),D,np.float32));r+=np.clip(t/D,0,1)
    return r/n
FLOOR=lambda y=0.:np.array([[-60,y,-60],[0,y,90],[60,y,-60]],float)
for f in sys.argv[1:]:
    z=np.load(f'{R}/raw/prop_{f}.npz');D={}
    for k in z.files:o,m,a=k.split('|');D.setdefault((o,m),{})[a]=z[k]
    at={w['part']:A(w['at']) for w in json.load(open(R+'/works.json'))} if f=='clock' else {};still=('clock_frame','dial','drum');J=[];buf=b'';names=sorted({o for o,m in D});SC={}
    for o in names:
        G=[(D[k]['P'].astype(float),D[k]['F']) for k in D if k[0]==o]
        if f=='clock' and o in still:G=[(D[k]['P'].astype(float)+at.get(k[0],0),D[k]['F']) for k in D if k[0] in still or k[0].startswith(('great','upper','lower'))]
        SC[o]=scene(G,FLOOR() if f=='bench' or o=='clock_frame' else None)
    for (o,m),d in D.items():
        P,F=d['P'].astype(float),d['F'].astype(np.int64);N=nrmz(d['N'].astype(float));C=d['C'].astype(float).copy();Q=P+(at.get(o,0) if o in still else 0);a=ao(SC[o],Q,N,.30 if f!='ringers' else .22,64 if f=='ringers' else 40);s=(hash(o)%97)*0+sum(map(ord,o))*.37;S=P+s;big=fbm(S*1.7,3,3);mid=fbm(S*6.5,4,3);fine=fbm(S*23,5,2);sh=.20+.80*np.clip(1.2*a-.12,0,1)**1.3;dust=np.clip(N[:,1],0,1)**2*(.55+.5*mid)
        if m=='brass':C*=(1+.22*big+.22*mid)[:,None];C=mix(C,C*[.40,.42,.36],np.clip(1-sh+.35*sm(.05,.45,mid),0,1)*.85);C=mix(C,C*1.25,sm(.86,1,a)*.35);dust*=.6
        elif m=='iron':C*=(1+.20*big+.18*mid+.1*fine)[:,None];C=mix(C,C*[1.55,1.02,.66],sm(.12,.5,mid+.3*fine)*(.55 if not o.startswith('weight') else .06))
        elif m in('oak','beam'):C*=(1+.12*big+.14*mid)[:,None];C=mix(C,C*[1.45,1.34,1.18],(sm(.4,.47,P[:,1])*sm(.95,1,N[:,1])*(1-np.clip(np.abs(P[:,2])/.24,0,1)**2)*.55) if f=='bench' else 0*a);C=mix(C,C*[.5,.47,.45],1-sm(0,.16,P[:,1]))
        elif m=='cloth':C*=(1+.20*big+.22*mid+.12*fine)[:,None];dust*=.75
        elif m=='rope':C*=(1+.10*mid+.10*fine)[:,None];dust*=.2
        if m!='horn':C*=sh[:,None]
        C=np.clip(C,.004,1);C0=np.c_[C,1-np.clip(dust,0,1)];C1=np.c_[a,0*a,0*a,0*a+1];J.append(dict(object=o,material=m,nv=len(P),nf=len(F),at=len(buf)));buf+=b''.join(q.astype(np.float32).tobytes() for q in(P,N,d['UV'],C0,C1))+F.astype(np.uint32).tobytes()
    open(f'{R}/paint/prop_{f}.bin','wb').write(buf);json.dump(J,open(f'{R}/paint/prop_{f}.json','w'));print('painted',f,flush=True)
