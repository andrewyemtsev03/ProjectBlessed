# Age on the corners of the stones, and what nobody can ever see is taken away. python 15_paint.py <part> [..] -> W/paint/<part>.json + .bin
# Colour rgb: tone of the stone x dirt where nothing reaches (no light, no shadow of a lamp). Colour alpha: how deep the dust lies, 0 bare .. 1 a soft layer.
import os,sys,json,time,glob,math,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[HERE+'/../choir'];sys.path.insert(0,HERE)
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
# eyes: the fight camera over the whole disc and the stair, the picture's camera, a person standing in the room, a low camera near the walls
cam=lambda x,z,p,d,y=1.:[x,y+d*math.sin(math.radians(p)),z+d*math.cos(math.radians(p))]
EYES=[cam(x,z,p,d) for p,d in ((47,19),(38,20),(62,15),(30,13)) for x,z in ((0,0),(-10.5,0),(10.5,0),(0,-10.5),(0,10.5),(-7.5,-7.5),(7.5,-7.5),(-7.5,7.5),(7.5,7.5),(-5,0),(5,0),(0,15.5))]+[[0,13.2,18.6],[-6,12,15],[6,12,15]]+[[r*math.sin(a),1.75,-r*math.cos(a)] for r,n in ((.1,1),(6,6),(11,14)) for a in np.linspace(0,math.tau,n,endpoint=False)]+[[0,3.0,16.5],[0,5,9],[-9,4,3],[9,4,3],[-8,4,-6],[8,4,-6]]
EYES=np.array(EYES,np.float64)
def seen(P,F):
    t=P[F];c=t.mean(1);n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);l=np.linalg.norm(n,axis=1,keepdims=True);n/=np.maximum(l,1e-15);ok=np.zeros(len(F),bool)
    for q in (c,*(c*.3+t[:,i]*.7 for i in range(3))):
        for e in EYES:
            i=np.flatnonzero(~ok);d=e-q[i];L=np.linalg.norm(d,axis=1);d/=L[:,None];f=(d*n[i]).sum(1)>.01;i=i[f]
            if not len(i):continue
            h=sc.run((q[i]+n[i]*.002+d[f]*.002).astype(np.float32),d[f].astype(np.float32),query='DISTANCE',dists=(L[f]-.01).astype(np.float32));ok[i[h>=L[f]-.02]]=True
    return ok
def ao(P,N,L=1.3):
    r=np.zeros(len(P),np.float32);a=np.where(np.abs(N[:,:1])>.8,[[0,1.,0]],[[1.,0,0]]);T=np.cross(N,a);T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9);B=np.cross(N,T);O=(P+N*.010).astype(np.float32);ph=rng.random(len(P))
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
DUST=dict(fl=np.array([.50,.44,.35]),bed=np.array([.80,.69,.53]),st=np.array([.43,.40,.35]),bone=np.array([.86,.78,.62]),root=np.array([.42,.36,.28]),earth=np.array([.17,.146,.116]))
# a part may be split over several runs: bones:left takes the objects with 'left' in their name
for arg in sys.argv[1:]:
    part,_,only=arg.partition(':');t0=time.time();J=[];buf=b'';tot=[0,0];D_=raw(f'{W}/raw/{part}.npz');part=part+('_'+only if only else '')
    for (o,m),d in D_.items():
        if only and only not in o:continue
        P,F=d['P'].astype(np.float64),d['F'];t=P[F];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);N=np.zeros_like(P)
        for i in range(3):np.add.at(N,F[:,i],n)
        N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-15);q=~np.isnan(d['N'][:,0]);N[q]=d['N'][q];C=d['C'].astype(np.float64).copy();K=int(d['K'][0]);tot[0]+=len(F)
        if m=='none':C=np.c_[C,np.ones(len(P))]
        else:
            k=seen(P,F)
            if 'backing' in o or 'bed' in o:k[:]=True
            if K!=20:                                       # stones keep a ring of neighbours so that no edge opens
                vk=np.zeros(len(P),bool);vk[F[k].ravel()]=True;k=vk[F].any(1)
            F=F[k]
            if not len(F):continue
            u,iv=np.unique(F,return_inverse=True);F=iv.reshape(-1,3).astype(np.int32);P,N,C=P[u],N[u],C[u];d['UV']=d['UV'][u];tot[1]+=len(F);x,y,z=P.T;r=np.hypot(x,z);fl=part=='floor'
            A=smooth(ao(P,N),F,1);big=fbm(P*.35,1,4);mid=fbm(P*1.4,2,4);fine=fbm(P*4.3,3,3);up=np.clip(N[:,1],0,1);wall=1-np.abs(N[:,1])
            g=np.clip(1.22*A-.08,0,1)
            if K==20:C*=(.20+.80*g**1.15)[:,None];C=mix(C,C*[.80,.66,.50],sm(-.1,.6,fbm(P*3.1,12,3))*.55);C*=(1+.18*mid)[:,None];C*=np.clip(.70+.30*np.abs((y%.8)/.8),.8,1)[:,None]**.0
            elif K in(21,22,23):C*=(.24+.76*g**1.2)[:,None];C*=(1+.18*big+.12*mid)[:,None]
            else:
                C*=(1+(.10 if fl else .20)*big+.18*mid+.10*fine)[:,None];C=mix(C,C*([1.03,1.0,.95] if fl else [.92,.98,1.05]),sm(0,.5,fbm(P*.5,9,3))*.8);C=mix(C,C*[1.10,.95,.76],sm(.18,.6,fbm(P*[1.2,.5,1.2],11,3))*.7);C*=(.24+.76*g**1.25)[:,None]
                if not fl and K==0:
                    S=np.stack([smooth(P[:,i],F,1) for i in range(3)],1);cv=((P-S)*N).sum(1)/.010;C=mix(C,C*1.42,sm(.15,.8,cv)*sm(-.25,.35,mid+.5*fine)*g*.6)
                    c=np.c_[x*2.7,y*.17,z*2.7];s=fbm(c,21,3)+.4*noise(np.c_[x*7,y*.3,z*7],22);C=mix(C,C*[.42,.36,.29],sm(.08,.42,s+.05*(y-2))*wall*.75)      # old brown runs where rain once found its way down along the roots
                    C=mix(C,C*[.52,.47,.40],(1-sm(.0,.55,y+.12*mid))*(r>12)*.6)
                if fl:
                    C*=(1-.40*sm(.02,.50,fbm(P*[.21,1,.21],77,3)+.10*mid)*sm(1.5,3.5,r))[:,None]          # wide quiet stains: no even ground, and nothing small that is loud
                    if m=='earth':g=np.maximum(g,.80);C=d['C'].astype(float)[u]*(.86+.20*mid+.14*fine)[:,None]*(1-.55*sm(11.2,12.6,r))[:,None]          # bone dust in the joints
                    path=np.exp(-((r-6.5)/3.4)**2)*sm(-.4,.3,big);C=mix(C,C*1.14,path*.45);C=mix(C,C*[.74,.69,.62],sm(.05,.55,fbm(P*[.8,1,.8],41,4)+.10*sm(9,12.5,r))*.6)
            # dust: thick where it lies undisturbed, gone where one walks and where it slides off
            u_=sm(.35,.92,N[:,1]);und=1.0 if not fl else np.clip(.05+.95*sm(8.2,12.3,r+1.3*big+.5*mid),0,1);du=u_*und*np.clip(.62+.55*mid+.35*big+.35*(1-A),0,1)
            if fl:du=np.maximum(du,.40*sm(.30,.85,1-A)*u_)
            if K in(5,):du*=.55
            if part in('bank','roots','earthbones'):du*=1-.85*sm(14.8,19,r)*(z>4)
            if part=='rocks':du*=1.2 if o=='roots_creep' else 1-.45*sm(15,19,r)          # what frames the picture stays dark: pale dust would lift it out of the shadow
            if K==6:du*=.8
            fade=1 if K!=5 else np.clip(C.mean(1)/.11,0,1);C=mix(C,DUST['bed' if fl and m=='earth' else 'earth' if K==5 or m=='earth' else 'fl' if fl else 'bone' if K==20 else 'root' if K in(6,22,23) else 'st']*(.80+.20*fine)[:,None]*(.40+.60*g)[:,None],du*(.34 if fl else .40)*fade)
            if part in('wall','piers','ribs'):C*=(1-(.82 if part=='wall' else .45)*sm(3.9,6.2,y+.5*big)*(r>12.4))[:,None]        # soot and damp: the stone goes dark where it leaves the lamps
            if K!=5:l=np.maximum(C@np.array([.2126,.7152,.0722]),1e-3);C*=(np.sqrt(l*l+(.018 if fl else .035)**2)/l)[:,None]
            C=np.c_[np.clip(C,.004,1),np.clip(du,0,1)]
        J.append(dict(object=o,material=m,kind=K,nv=len(P),nf=len(F),at=len(buf)));buf+=P.astype(np.float32).tobytes()+N.astype(np.float32).tobytes()+d['UV'].astype(np.float32).tobytes()+C.astype(np.float32).tobytes()+F.astype(np.uint32).tobytes()
    open(f'{W}/paint/{part}.bin','wb').write(buf);json.dump(J,open(f'{W}/paint/{part}.json','w'));print(part,tot,f'{time.time()-t0:.0f}s',flush=True)
