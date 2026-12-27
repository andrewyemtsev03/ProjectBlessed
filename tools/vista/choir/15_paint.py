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
        elif K[0]==3:            # lime: pale and cold, grey-green where it is old, dark where it still runs
            A=ao(P,N);C=np.array([.60,.63,.565])*(.74+.34*fbm(P*[9,1.1,9],61,3)+.12*fbm(P*2,62,3))[:,None]*(.35+.65*A)[:,None];C=mix(C,C*[.70,.69,.56],sm(0,.5,fbm(P*[2.2,.7,2.2],63,3)));run=sm(.0,.4,fbm(P*[7,.5,7],64,3));C=mix(C,C*[.40,.45,.44],run*.8);C=mix(C,np.array([.10,.115,.09])+0*C,(1-sm(.10,.5,y))*.75);C=np.clip(C,.02,1);wet=.55+.45*run
        elif m!='snow':
            A=smooth(ao(P,N),F,1);up=np.clip(N[:,1],0,1);wall=1-np.abs(N[:,1])
            big=fbm(P*.33,1,4);mid=fbm(P*1.3,2,4);fine=fbm(P*4.1,3,3)
            S=np.stack([smooth(P[:,i],F,1) for i in range(3)],1);cv=((P-S)*N).sum(1)/.010     # how much a corner stands out
            rib='arch' in o or 'ribs' in o;fl=part=='floor';C*=(1+(.08 if fl else .24)*big+.20*mid+.12*fine)[:,None]
            if not fl:C=mix(C,C*[.88,1.0,1.07],sm(.0,.5,fbm(P*.5,9,3)));C=mix(C,C*[.93,1.03,.90],sm(.0,.5,fbm(P*.41,10,3)));C=mix(C,C*[1.12,.96,.78],sm(.28,.6,fbm(P*[1.4,.5,1.4],11,3))*(.6 if K[0]!=9 else 0))
            g=np.clip(1.25*A-.10,0,1);C*=(.24+.76*g**1.2)[:,None]            # dirt in the corners
            if K[0]!=2:C=mix(C,np.array([.80,.835,.775])*(1+.3*fine)[:,None],sm(.15,.75,cv)*sm(-.25,.35,mid+.5*fine)*g*(.30 if fl else .50))      # worn bright where shoulders and water have rubbed
            if K[0]!=0 or part!='floor':
                # seep lines: long, thin, only where water runs down a wall; almost black, and wet
                c=np.c_[x*2.9,y*.16,z*2.9];c2=np.c_[x*7.5,y*.28,z*7.5];s=fbm(c,21,3)+.45*noise(c2,22);wh=fbm(np.c_[x*.31,y*.12,z*.31],23,2)
                dark=sm(.0,.34,s+.45*wh)*np.clip(wall*1.4,0,1)**.5*(.55 if rib else 1);C=mix(C,C*[.21,.245,.245],dark*.90)
                pale=sm(.36,.56,fbm(np.c_[x*3.4,y*.2,z*3.4],24,3)+.30*wh)*wall;C=mix(C,np.array([.70,.74,.67])*(.75+.25*fine)[:,None],pale*.42)
                # the water: slime below, a white line of lime where it used to stand
                w=y+.10*mid+.05*fine;lo=1-sm(.12,.62,w);C=mix(C,np.array([.085,.10,.075])*(1+.4*fine)[:,None],lo*.85);tl=np.exp(-((w-.64)/.06)**2)*sm(-.2,.3,mid+.4*big);C=mix(C,np.array([.62,.655,.585])+0*C,tl*.40*(P[:,1]<1.2))
                ms=sm(.14,.45,fbm(P*.85,31,4)+.35*up+(.12 if 'near' in o or 'front' in o else -.10)-.10*np.clip(y-1,0,6)*.25);C=mix(C,np.array([.105,.145,.065])*(1+.5*fine)[:,None],ms*.62*(m!='plaster'))
                damp=sm(.05,.55,fbm(np.c_[x*.45,y*.3,z*.45],33,4)+.12)
                if part in('vault',) or 'plaster' in m:C=mix(C,C*[.42,.45,.46],damp*(.35 if rib else .8))
                wet=np.clip(.25+.75*dark+lo+.35*damp-.35*pale-.2*ms,0,1)
            else:
                # under water: silt in the hollows, a paler worn middle, dark algae toward the walls
                sl=sm(.02,.5,fbm(P*[.75,1,.75],41,5)+.30*np.clip((r-7)/8,-.6,1));C=mix(C,C*[.46,.52,.45],sl*.8);lo=sm(.004,.03,-y)*(r<11.5);C*=(1-.35*lo)[:,None];st=sm(.18,.5,fbm(P*[.9,1,.9],42,4));C=mix(C,np.array([.72,.77,.66])*C.mean(1,keepdims=True)*1.9,st*.22);wet=np.full(len(P),.8)
            if K[0]!=2:l=np.maximum(C@np.array([.2126,.7152,.0722]),1e-3);C*=(np.sqrt(l*l+.060**2)/l)[:,None]   # where all the dirt meets it stays stone, not a black hole
            C=np.clip(C,.012,1)
        if m=='ashlar' and not(('arch' in o or 'ribs' in o) and K[0]!=3):C=C*.71             # this stone's picture is as pale as the ribs, the palest thing built of it
        C=np.c_[C,1-wet if K[0]!=10 and m not in('none','snow') else np.ones(len(P))]             # the fourth number: 1 dry, 0 running with water
        J.append(dict(object=o,material=m,nv=len(P),nf=len(F),at=len(buf)));buf+=P.astype(np.float32).tobytes()+N.astype(np.float32).tobytes()+d['UV'].astype(np.float32).tobytes()+C.astype(np.float32).tobytes()+F.astype(np.uint32).tobytes()
    open(f'{W}/paint/{part}.bin','wb').write(buf);json.dump(J,open(f'{W}/paint/{part}.json','w'));print(part,f'{time.time()-t0:.0f}s',flush=True)
