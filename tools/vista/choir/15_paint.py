# The colour of age, painted on the corners of the stones: dirt where nothing reaches, the tide line of the water, seep lines, lime, moss. python 15_paint.py <part> [..] -> W/paint/<part>.json + .bin
import os,sys,json,time,glob,math,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from stonelib import fbm,noise,sm
import layout as LY
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
W=os.environ['W'];os.makedirs(W+'/paint',exist_ok=True);rng=np.random.default_rng(5);RAYS=int(os.environ.get('RAYS','20'))
def raw(f):
    z=np.load(f);D={}
    for k in z.files:o,m,a=k.split('|');D.setdefault((o,m),{})[a]=z[k]
    return D
V=[];F=[];o=0
for f in sorted(glob.glob(W+'/raw/*.npz')):
    if f.endswith('walk.npz'):continue
    for k,d in raw(f).items():V.append(d['P']);F.append(d['F']+o);o+=len(d['P'])
V=np.concatenate(V);F=np.concatenate(F);sc=rs.EmbreeScene();TriangleMesh(sc,V.astype(np.float32),F.astype(np.int32));del V,F
def ao(P,N,L=1.5):
    r=np.zeros(len(P),np.float32);a=np.where(np.abs(N[:,:1])>.8,[[0,1.,0]],[[1.,0,0]]);T=np.cross(N,a);T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9);B=np.cross(N,T);O=(P+N*.012).astype(np.float32);ph=rng.random(len(P))
    for i in range(RAYS):
        u=(i+.5)/RAYS;s=math.sqrt(u);c=math.sqrt(1-u);p=(ph+i*.618034)*math.tau;d=(T*(np.cos(p)*s)[:,None]+B*(np.sin(p)*s)[:,None]+N*c).astype(np.float32);t=sc.run(O,d,query='DISTANCE',dists=np.full(len(P),L,np.float32));r+=np.clip(t/L,0,1)
    return r/RAYS
def smooth(v,F,n=2):
    for _ in range(n):
        a=v[F].mean(1);s=np.zeros(len(v));w=np.zeros(len(v))
        for i in range(3):np.add.at(s,F[:,i],a);np.add.at(w,F[:,i],1)
        v=np.where(w>0,s/np.maximum(w,1),v)
    return v
mix=lambda a,b,t:a+(b-a)*t[:,None]
for part in sys.argv[1:]:
    t0=time.time();J=[];buf=b''
    for (o,m),d in raw(f'{W}/raw/{part}.npz').items():
        P,F=d['P'].astype(np.float64),d['F'];t=P[F];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);N=np.zeros_like(P)
        for i in range(3):np.add.at(N,F[:,i],n)
        N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-15);q=~np.isnan(d['N'][:,0]);N[q]=d['N'][q];C=d['C'].astype(np.float64).copy();K=d['K'];x,y,z=P.T;r=np.hypot(x,z)
        if m=='none':pass
        elif K[0]==3:            # lime: pale, ochre where it is old, grey where it is wet
            A=ao(P,N);C=np.array([.84,.79,.67])*(.72+.34*fbm(P*[9,1.1,9],61,3)+.12*fbm(P*2,62,3))[:,None]*(.45+.55*A)[:,None];C=mix(C,C*[.62,.54,.42],sm(0,.5,fbm(P*[2.2,.7,2.2],63,3)));C=mix(C,np.array([.2,.21,.16])+0*C,(1-sm(.10,.4,y))*.7);C=np.clip(C,.02,1)
        elif m!='snow':
            A=smooth(ao(P,N),F,1);up=np.clip(N[:,1],0,1);wall=1-np.abs(N[:,1])
            big=fbm(P*.33,1,4);mid=fbm(P*1.3,2,4);fine=fbm(P*4.1,3,3)
            fl=part=='floor';C*=(1+(.08 if fl else .26)*big+.22*mid+.12*fine)[:,None]
            if not fl:C=mix(C,C*[1.10,.98,.80],sm(.0,.5,fbm(P*.5,9,3)))                 # a warmer, rusty cast in patches
            if not fl:C=mix(C,C*[.86,1.0,.93],sm(.0,.5,fbm(P*.41,10,3)))
            g=np.clip(1.25*A-.10,0,1);C*=(.30+.70*g**1.15)[:,None]            # dirt in the corners
            if K[0]!=0 or part!='floor':
                # seep lines: long, thin, only where water runs down a wall
                c=np.c_[x*2.9,y*.16,z*2.9];c2=np.c_[x*7.5,y*.28,z*7.5];s=fbm(c,21,3)+.45*noise(c2,22);wh=fbm(np.c_[x*.31,y*.12,z*.31],23,2)
                dark=sm(.10,.42,s+.35*wh)*wall**.5;C=mix(C,C*[.34,.35,.36],dark*.85)
                pale=sm(.34,.52,fbm(np.c_[x*3.4,y*.2,z*3.4],24,3)+.30*wh+.05)*wall;C=mix(C,np.array([.95,.92,.83])*(.75+.25*fine)[:,None],pale*.55)
                # the water: slime below, a white line of lime where it used to stand
                w=y+.10*mid+.05*fine;C=mix(C,np.array([.17,.185,.13])*(1+.4*fine)[:,None],(1-sm(.10,.42,w))*.82);tl=np.exp(-((w-.47)/.07)**2)*sm(-.35,.25,mid+.4*big);C=mix(C,np.array([.80,.77,.69])+0*C,tl*.55*(P[:,1]<1.2))
                ms=sm(.12,.45,fbm(P*.85,31,4)+.35*up+(.12 if 'near' in o or 'front' in o else -.12)-.10*np.clip(y-1,0,6)*.25);C=mix(C,np.array([.165,.205,.085])*(1+.5*fine)[:,None],ms*.70*(m!='plaster'))
                if part in('vault',) or 'plaster' in m:C=mix(C,C*[.40,.40,.42],sm(.05,.55,fbm(np.c_[x*.45,y*.3,z*.45],33,4)+.12))
            else:
                # under water: silt in the hollows, a paler worn middle, dark algae toward the walls
                sl=sm(.02,.5,fbm(P*[.75,1,.75],41,5)+.30*np.clip((r-7)/8,-.6,1));C=mix(C,C*[.50,.52,.44],sl*.8);lo=sm(.004,.03,-y)*(r<11.5);C*=(1-.35*lo)[:,None];st=sm(.18,.5,fbm(P*[.9,1,.9],42,4));C=mix(C,np.array([.80,.76,.64])*C.mean(1,keepdims=True)*2.0,st*.25)
            if K[0]!=2:l=np.maximum(C@np.array([.2126,.7152,.0722]),1e-3);C*=(np.sqrt(l*l+.105**2)/l)[:,None]   # where all the dirt meets it stays stone, not a black hole
            C=np.clip(C,.02,1)
        J.append(dict(object=o,material=m,nv=len(P),nf=len(F),at=len(buf)));buf+=P.astype(np.float32).tobytes()+N.astype(np.float32).tobytes()+d['UV'].astype(np.float32).tobytes()+C.astype(np.float32).tobytes()+F.astype(np.uint32).tobytes()
    open(f'{W}/paint/{part}.bin','wb').write(buf);json.dump(J,open(f'{W}/paint/{part}.json','w'));print(part,f'{time.time()-t0:.0f}s',flush=True)
