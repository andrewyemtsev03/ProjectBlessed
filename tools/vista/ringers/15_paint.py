# Age on the corners of everything: shade where little light gets to, dust, smoke over the lanterns, the paths the ringers trod. python 15_paint.py <part> [..] -> R/paint/<part>.json + .bin
#   COLOR_0 rgb tint (linear, multiplies the picture), a: 1 clean .. 0 thick with dust       COLOR_1 r shade (1 open, 0 closed in)
import os,sys,json,time,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import layout as L
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
R=os.environ['R'];rng=np.random.default_rng(5);RAYS=int(os.environ.get('RAYS','28'));mix=lambda a,b,t:a+(b-a)*np.asarray(t)[:,None]
def raw(f):
    z=np.load(f);D={}
    for k in z.files:o,m,a=k.split('|');D.setdefault((o,m),{})[a]=z[k]
    return D
V=[];F=[];o=0
for f in ('floor','walls','roof','stair','rim'):
    for k,d in raw(f'{R}/raw/{f}.npz').items():
        if k[0] in('night','floor_nails','cut_posts'):continue
        V.append(d['P']);F.append(d['F']+o);o+=len(d['P'])
V=np.concatenate(V);F=np.concatenate(F);sc=rs.EmbreeScene();TriangleMesh(sc,V.astype(np.float32),F.astype(np.int32));del V,F
def ao(P,N,D=1.3,n=RAYS):
    r=np.zeros(len(P),np.float32);a=np.where(np.abs(N[:,:1])>.8,[[0,1.,0]],[[1.,0,0]]);T=nrmz(np.cross(N,a));B=np.cross(N,T);O=(P+N*.008).astype(np.float32);ph=rng.random(len(P))
    for i in range(n):
        u=(i+.5)/n;s=math.sqrt(u);c=math.sqrt(1-u);p=(ph+i*.618034)*TAU;d=(T*(np.cos(p)*s)[:,None]+B*(np.sin(p)*s)[:,None]+N*c).astype(np.float32);t=sc.run(O,d,query='DISTANCE',dists=np.full(len(P),D,np.float32));r+=np.clip(t/D,0,1)
    return r/n
# where feet went: from the door round the old ring of ropes, to the clock, to the benches
WAYS=[[(-10.5,0),(-5,.6),(0,1.2),(5.6,1.0)],[(-7,-1.4),(-4.6,-5.2),(-1,-7.0),(1.4,-8.4)],[(1.4,-8.2),(4.4,-4.6),(6.0,1.2),(3.0,4.6),(-3.7,3.8),(-7.1,-1.2)],[(-9.8,-1),(-6,-3),(1.4,-7.9)]]
def trod(x,z):
    s=0*x;q=np.c_[x,0*x,z];wx=x+.5*fbm(q*.6,95,3);wz=z+.5*fbm(q*.6,96,3)
    for T in WAYS:
        for a,b in zip(T[:-1],T[1:]):a,b=A(a),A(b);d=b-a;l=d@d;t=np.clip(((wx-a[0])*d[0]+(wz-a[1])*d[1])/l,0,1);r=np.hypot(wx-a[0]-t*d[0],wz-a[1]-t*d[1]);s=np.maximum(s,np.exp(-(r/.62)**2))
    for q_ in L.RINGERS[:6]:r=np.hypot(wx-q_['at'][0],wz-q_['at'][1]);s=np.maximum(s,np.exp(-((r-.28)/.34)**2))          # where a man stood at his rope, year after year
    return np.clip(s*(.7+.8*fbm(q*1.7,97,3)),0,1)
FL=[A(l['flame']) for l in L.LANTERNS]
for part in sys.argv[1:]:
    t0=time.time();J=[];buf=b''
    for (o,m),d in raw(f'{R}/raw/{part}.npz').items():
        P,F=d['P'].astype(float),d['F'].astype(np.int64);t=P[F];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);G=np.zeros_like(P)
        for i in range(3):np.add.at(G,F[:,i],n)
        G=nrmz(G);N=d['N'].astype(float);q=np.isnan(N[:,0])|(np.abs(N).sum(1)<.1);N[q]=G[q];N=nrmz(N);C=d['C'].astype(float).copy();x,y,z=P.T;up=np.clip(N[:,1],0,1)
        a=np.ones(len(P)) if o=='night' else np.full(len(P),.9) if o=='floor_nails' else ao(P,nrmz(N+G*.5));shade=.22+.78*np.clip(1.18*a-.08,0,1)**1.25;big=fbm(P*.35,1,3);mid=fbm(P*1.3,2,3);fine=fbm(P*5.1,3,2);dust=np.zeros(len(P))
        if o=='night':pass
        elif o.startswith('floor'):
            w=trod(x,z);edge=np.min([(x-q['c'][0])*q['n'][0]+(z-q['c'][1])*q['n'][1] for q in L.WALLS.values()],0);C*=(1+.20*big+.22*mid+.12*fine)[:,None]*(.35+.65*shade)[:,None]
            C=mix(C,C*[.42,.40,.42],sm(-.05,.5,fbm(P*[.5,1,.9],41,4)+.10*big)*.62*(1-w));C=mix(C,C*[1.42,1.32,1.20],w*.60);dust=np.clip(sm(1.7,.15,edge+.9*mid)*(1-w)*.9+.22*sm(0,.5,big)*(1-w),0,1)
            stain=sm(.26,.42,fbm(P*[1.1,1,1.1],43,3));C=mix(C,C*[.36,.34,.36],stain*.5)
        elif part=='rim':C*=(1+.24*big+.20*mid+.10*fine)[:,None]*(.3+.7*shade)[:,None];dust=np.clip(up**2*(.45+.8*mid+.3*big),0,.8)*(0 if m=='rope' else 1)
        else:
            C*=(1+.16*big+.14*mid+.08*fine)[:,None]*shade[:,None];foot=1-sm(.0,.7,y-np.where(x<L.SX+.2,L.LOW,0)+.35*mid);C=mix(C,C*[.55,.52,.50],foot*.55);so=0*x
            for f in FL:                     # smoke of a hundred winters stands on the wall over every lantern
                h=np.hypot(x-f[0],z-f[2]);so=np.maximum(so,np.exp(-(h/(.30+.22*np.maximum(y-f[1],0)))**2)*sm(-.05,.5,y-f[1])*np.exp(-np.maximum(y-f[1],0)/2.2))
            C=mix(C,C*[.22,.21,.21],np.clip(so*1.3,0,1)*.85);hand=np.exp(-((y-1.15)/.22)**2)*(N[:,1]<.7)*sm(-.1,.4,mid)
            if m=='oak':C=mix(C,C*[1.35,1.26,1.12],hand*.45);C=mix(C,C*[.5,.48,.47],sm(3.6,7.4,y+.6*mid)*.6)
            if part=='stair' and m=='stone':wet=sm(.05,.45,fbm(np.c_[(x+z)*1.6,y*.35,0*x],21,3));C=mix(C,C*[.55,.52,.48],wet*.55);C=mix(C,C*[1.18,1.10,1.0],np.exp(-(z/.8)**2)*(N[:,1]>.6)*.5)
            dust=np.clip(up**2*(.75+.5*mid)*(1-.6*(part=='stair')),0,1)
        C=np.clip(C,.004,1);C0=np.c_[C,1-np.clip(dust,0,1)];C1=np.c_[a,0*a,0*a,0*a+1];J.append(dict(object=o,material=m,nv=len(P),nf=len(F),at=len(buf)));buf+=b''.join(q.astype(np.float32).tobytes() for q in(P,N,d['UV'],C0,C1))+F.astype(np.uint32).tobytes()
    open(f'{R}/paint/{part}.bin','wb').write(buf);json.dump(J,open(f'{R}/paint/{part}.json','w'));print(part,f'{time.time()-t0:.0f}s',flush=True)
