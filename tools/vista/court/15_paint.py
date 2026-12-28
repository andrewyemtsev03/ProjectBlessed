# Age, painted on the corners of the stones: dirt where nothing reaches, dust and sand where it can lie, streaks of dark varnish down the rock, edges rubbed pale. No light and no shadow of the sun is painted in: only the soft shade of joints and corners.
# python 15_paint.py <part> [..] -> W/paint/<part>.json + .bin.   COLOR_0 rgb tint, a = sand (0 bare, 1 buried .12 m or dusted all over); COLOR_1 r = where sand falls from above and piles, g = shelter (0 open to the wind, 1 a closed corner)
import glob
from lib import *
import plan as PL,sandfield as SF
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
os.makedirs(W+'/paint',exist_ok=True);rng=np.random.default_rng(5);RAYS=int(os.environ.get('RAYS','14'));S=SF.load()
def raw(f):
    z=np.load(f);D={}
    for k in z.files:o,m,a=k.split('|');D.setdefault((o,m),{})[a]=z[k]
    return D
V=[];F=[];o=0
for f in sorted(glob.glob(W+'/raw/*.npz')):
    if os.path.basename(f) in('walk.npz','bridge.npz','floor_stones.npz'):continue
    for k,d in raw(f).items():V.append(d['P']);F.append(d['F']+o);o+=len(d['P'])
V=np.concatenate(V);F=np.concatenate(F);sc=rs.EmbreeScene();TriangleMesh(sc,V.astype(np.float32),F.astype(np.int32));del V,F
def ao(P,N,L=1.1):
    r=np.zeros(len(P),np.float32);a=np.where(np.abs(N[:,:1])>.8,[[0,1.,0]],[[1.,0,0]]);T=np.cross(N,a);T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9);B=np.cross(N,T);O=(P+N*.012).astype(np.float32);ph=rng.random(len(P))
    for i in range(RAYS):
        u=(i+.5)/RAYS;s=math.sqrt(u);c=math.sqrt(1-u);p=(ph+i*.618034)*math.tau;d=(T*(np.cos(p)*s)[:,None]+B*(np.sin(p)*s)[:,None]+N*c).astype(np.float32);t=sc.run(O,d,query='DISTANCE',dists=np.full(len(P),L,np.float32));r+=np.clip(t/L,0,1)
    return r/RAYS
def smooth(v,F,n=2):
    for _ in range(n):
        a=v[F].mean(1);k=F.ravel();s=np.bincount(k,np.repeat(a,3),len(v));w=np.bincount(k,minlength=len(v));v=np.where(w>0,s/np.maximum(w,1),v)
    return v
mix=lambda a,b,t:a+(b-a)*t[:,None]
def falls(P):
    r=np.zeros(len(P))
    for f in PL.SAND_FALLS:
        a,b=np.array(f['top']),np.array(f['to']);t=np.clip((P[:,1]-b[1])/max(a[1]-b[1],.1),0,1);c=b+(a-b)*t[:,None];d=np.hypot(P[:,0]-c[:,0],(P[:,2]-c[:,2])/(max(f['width'],1.)));r=np.maximum(r,np.clip(1.35-d/.95,0,1)*(P[:,1]<a[1]+.35)*(P[:,1]>b[1]-.9))
    return r
DUSTC=np.array([.98,.80,.60])
for part in sys.argv[1:]:
    t0=time.time();J=[];buf=b''
    for (o,m),d in raw(f'{W}/raw/{part}.npz').items():
        P,F=d['P'].astype(np.float64),d['F'];t=P[F];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);N=np.stack([np.bincount(F.ravel(),np.repeat(n[:,i],3),len(P)) for i in range(3)],1)
        if 0:             # the seams between the upright and the level pieces keep one normal
            q=np.round(P*2000).astype(np.int64);_,iv=np.unique(q,axis=0,return_inverse=True);iv=iv.ravel();N=np.stack([np.bincount(iv,N[:,i])[iv] for i in range(3)],1)
        N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-15);q=~np.isnan(d['N'][:,0]);N[q]=d['N'][q];C=d['C'].astype(np.float64).copy();K=d['K'];x,y,z=P.T;sand=np.zeros(len(P));fal=falls(P);shel=np.zeros(len(P))
        if m!='none':
            A=ao(P,N);A=smooth(A,F,1);shel=np.clip(1.25-1.4*A,0,1);up=np.clip(N[:,1],0,1);wall=1-np.abs(N[:,1]);mid=fbm(P*1.3,2,3);fine=fbm(P*4.1,3,2);big=fbm(P*.33,1,3)
            if m in('sand','drift'):
                sand[:]=np.clip(S[0](x,z)/.12,.0,1) if m=='drift' else 1.;C*=(.80+.20*np.clip(A*1.2,0,1))[:,None]*(1+.05*big)[:,None]
                if m=='sand':C=mix(C,C*[.93,.84,.78],sm(-.2,.5,big)*.7)
                if 'ground' in o:C=mix(C,C*[.90,.76,.68],sm(-.1,.5,fbm(P*.8,33,3))*sm(.5,6.,np.maximum(np.maximum(z-PL.NZ,PL.LX-x),-z-17.5)))
            elif K[0]==8:             # the canyon
                C*=(1+.22*big+.16*mid+.10*fine)[:,None];C*=(.42+.58*np.clip(1.15*A,0,1))[:,None];v=sm(.05,.5,fbm(np.c_[x*.85,y*.055,z*.85],21,3)+.35*fbm(np.c_[x*.2,y*.05,z*.2],22,2))*np.clip(wall*1.3,0,1)*sm(1.,6.,y);C=mix(C,C*[.42,.40,.44],v*.62)     # desert varnish: long dark curtains
                C=mix(C,C*[1.12,.84,.72],sm(.1,.6,fbm(np.c_[x*.3,y*.8,z*.3],24,2))*.6);low=1-sm(.2,3.2,y+.8*mid);sand=np.clip(sm(.62,.92,up)*(.75+.5*mid)+low*sm(.2,.8,up)*.6,0,1);C=mix(C,DUSTC*(1+.12*fine)[:,None]*1.02,np.clip(sand*.72+low*.22,0,1))
            else:
                fl=part=='flags';C*=(1+(.10 if fl else .17)*big+.13*mid+.09*fine)[:,None]
                D=np.stack([smooth(P[:,i],F,1) for i in range(3)],1);cv=((P-D)*N).sum(1)/.008;g=np.clip(1.2*A-.08,0,1);C*=(.36+.64*g)[:,None];C=mix(C,np.array([1.0,.90,.80])*(1+.2*fine)[:,None]*np.clip(C.mean(1)*1.45,.3,1)[:,None],sm(.15,.8,cv)*sm(-.3,.4,mid)*.45)
                if fl:
                    h=S[0](x,z);sand=np.clip(np.maximum(sm(-.020,.010,h+.012*fine),1.0*(y<-.074)*.85),0,1);dust=np.clip(sand*(.42+.45*mid)+.04+.40*(1-g),0,.85);C=mix(C,DUSTC*(1+.10*fine)[:,None]*1.04,dust);C=mix(C,C*[.74,.60,.55],sm(.18,.55,fbm(P*[.55,1,.55],41,3))*.55)       # rust-red stains of the canyon's dust
                else:
                    C=mix(C,C*[.94,.80,.72],sm(-.05,.5,fbm(P*.41,10,3))*.75);C=mix(C,C*[1.05,.97,.88],sm(.1,.5,fbm(P*.6,12,3))*.6)
                    st=sm(.05,.42,fbm(np.c_[x*2.3,y*.14,z*2.3],21,3)+.3*fbm(np.c_[x*.5,y*.2,z*.5],23,2))*np.clip(wall*1.4,0,1);C=mix(C,C*[.52,.44,.42],st*.55)      # old rain, long ago
                    lo=1-sm(.05,1.1,y+.25*mid);sand=np.clip(sm(.55,.9,up)*(.72+.6*mid+.35*(1-g)),0,1);C=mix(C,DUSTC*(1+.10*fine)[:,None],np.clip(sand*.62+lo*wall*.30,0,.9))
                    if K[0] in(2,6):C*=.80
                l=np.maximum(C.mean(1),1e-3);C*=(np.sqrt(l*l+.05**2)/l)[:,None]
            C=np.clip(C,.015,1)
        C=np.c_[C,sand,fal,shel];J.append(dict(object=o,material=m,nv=len(P),nf=len(F),at=len(buf)));buf+=P.astype(np.float32).tobytes()+N.astype(np.float32).tobytes()+d['UV'].astype(np.float32).tobytes()+C.astype(np.float32).tobytes()+F.astype(np.uint32).tobytes()
    open(f'{W}/paint/{part}.bin','wb').write(buf);json.dump(J,open(f'{W}/paint/{part}.json','w'));print(part,f'{time.time()-t0:.0f}s',flush=True)
