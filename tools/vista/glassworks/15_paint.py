# The colour of age on the corners of everything: shade where nothing reaches, soot round the kilns and down from their mouths, damp, silt, wear. python 15_paint.py <part> [..] -> W/paint/<part>.json + .bin
#   COLOR_0 rgb tint (linear, multiplies the picture), a: 1 dry .. 0 running with rain        COLOR_1 r soot and scorch 0..1, g how deep under the water line 0..1 (1 = 5 cm), b how near a kiln's fire 0..1, a 1
import os,sys,json,time,glob,math,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bricklib import fbm,noise,sm,nrmz
import layout as L
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
W=os.environ['W'];os.makedirs(W+'/paint',exist_ok=True);rng=np.random.default_rng(5);RAYS=int(os.environ.get('RAYS','24'))
def raw(f):
    z=np.load(f);D={}
    for k in z.files:o,m,a=k.split('|');D.setdefault((o,m),{})[a]=z[k]
    return D
V=[];F=[];o=0
for f in ('floor','walls','roof','kilns','front'):
    if not os.path.exists(f'{W}/raw/{f}.npz'):continue
    for k,d in raw(f'{W}/raw/{f}.npz').items():
        if k[1]=='glass_window':continue
        V.append(d['P']);F.append(d['F']+o);o+=len(d['P'])
V=np.concatenate(V);F=np.concatenate(F);sc=rs.EmbreeScene();TriangleMesh(sc,V.astype(np.float32),F.astype(np.int32));del V,F
def ao(P,N,D=1.6,n=RAYS):
    r=np.zeros(len(P),np.float32);a=np.where(np.abs(N[:,:1])>.8,[[0,1.,0]],[[1.,0,0]]);T=nrmz(np.cross(N,a));B=np.cross(N,T);O=(P+N*.012).astype(np.float32);ph=rng.random(len(P))
    for i in range(n):
        u=(i+.5)/n;s=math.sqrt(u);c=math.sqrt(1-u);p=(ph+i*.618034)*math.tau;d=(T*(np.cos(p)*s)[:,None]+B*(np.sin(p)*s)[:,None]+N*c).astype(np.float32);t=sc.run(O,d,query='DISTANCE',dists=np.full(len(P),D,np.float32));r+=np.clip(t/D,0,1)
    return r/n
def open_sky(P,N):                          # does rain fall here
    O=(P+N*.02).astype(np.float32);r=0
    for a,b in((0,0),(.10,.05),(-.10,.08)):d=np.tile(np.float32([a,1,b]),(len(P),1));r=r+(sc.run(O,d,query='DISTANCE',dists=np.full(len(P),20,np.float32))>=19.9)/3
    return r
mix=lambda a,b,t:a+(np.asarray(b)-a)*np.asarray(t)[:,None];lum=lambda c:c@np.array([.2126,.7152,.0722])
FI=[]
from importlib import import_module
def fires(P):                               # nearness to a mouth, and soot round the kilns
    h=np.zeros(len(P));s=np.zeros(len(P))
    for k in L.KILNS:
        R=L.kiln_r(k);d=np.array([math.sin(k['ry']),0,math.cos(k['ry'])]);c=np.array([k['x'],1.1,k['z']])+d*(R-.2);v=P-c;l=np.linalg.norm(v,axis=1);front=np.clip((v@d)/np.maximum(l,.3),-.2,1);h=np.maximum(h,np.exp(-np.maximum(l-.6,0)/2.6)*(.45+.55*sm(-.1,.6,front)))
        q=P-[k['x'],0,k['z']];r=np.maximum(np.hypot(q[:,0],q[:,2])-R,0);an=np.abs((np.arctan2(q[:,0],q[:,2])-k['ry']+math.pi)%math.tau-math.pi);g=np.exp(-(r/(1.8+4.0*np.exp(-(an/.46)**2)))**1.4)*(.72+.28*np.exp(-(an/.6)**2))
        s=np.maximum(s,np.where(P[:,1]<.5,g,np.exp(-r/2.2)*.8))
    return h,s
def fan(x,z):                                # the scorched tongue before each mouth, ragged, black at the sill
    s=0*x
    for k in L.KILNS:
        R=L.kiln_r(k);d=np.array([math.sin(k['ry']),math.cos(k['ry'])]);u=(x-k['x'])*d[0]+(z-k['z'])*d[1]-R;v=(x-k['x'])*d[1]-(z-k['z'])*d[0];q=np.c_[x,0*x,z];e=fbm(q*1.1,91,4);w=1.45+.42*np.maximum(u,0)+.8*e;t=np.clip(1-(np.abs(v)/np.maximum(w,.2))**2.2,0,1)*np.clip(1-u/(5.0+1.9*e),0,1)**.65*(u>-.6);s=np.maximum(s,t*(.85+.5*fbm(q*3.3,92,3)))
    return np.clip(s,0,1)
def trails(x,z):
    s=0*x;q=np.c_[x,0*x,z];wx=x+.35*fbm(q*.7,95,3);wz=z+.35*fbm(q*.7,96,3)
    for T in L.TRAILS:
        for a,b in zip(T[:-1],T[1:]):
            a,b=np.array(a),np.array(b);d=b-a;l=d@d;t=np.clip(((wx-a[0])*d[0]+(wz-a[1])*d[1])/l,0,1);r=np.hypot(wx-a[0]-t*d[0],wz-a[1]-t*d[1]);s=np.maximum(s,np.exp(-((np.abs(r-.33))/.17)**2)*.8+np.exp(-(r/.75)**2)*.4)      # two wheels and what fell between
    return np.clip(s*(.65+.9*fbm(q*1.9,97,3)),0,1)
for part in sys.argv[1:]:
    t0=time.time();J=[];buf=b''
    for (o,m),d in raw(f'{W}/raw/{part}.npz').items():
        P,F=d['P'].astype(float),d['F'].astype(np.int64);t=P[F];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);G=np.zeros_like(P)
        for i in range(3):np.add.at(G,F[:,i],n)
        G=nrmz(G);N=d['N'].astype(float);q=np.isnan(N[:,0]);N[q]=G[q];N=nrmz(N);C=d['C'].astype(float).copy();x,y,z=P.T;soft=nrmz(N+G);heat,so=fires(P);up=np.clip(N[:,1],0,1);wall=1-np.abs(N[:,1]);wet=np.zeros(len(P));low=np.zeros(len(P))
        if m in('glass_window','embers'):A=np.ones(len(P))
        else:A=ao(P,soft)
        big=fbm(P*.31,1,3);mid=fbm(P*1.2,2,3);fine=fbm(P*4.3,3,2)
        if m not in('embers','glass_window'):rain=open_sky(P,soft);wet=rain*(.35+.65*up)*(1-.85*sm(.15,.7,heat))
        shade=.20+.80*np.clip(1.22*A-.12,0,1)**1.15
        if part=='floor' and m.startswith('cullet'):C*=(.55+.45*A)[:,None]*(.7+.6*sm(-.3,.4,mid))[:,None];so=0*so
        elif part=='floor':
            w=L.height(x,z);low=np.clip((L.WATER-(w if m=='brick' else y))/.05,0,1);damp=sm(.002,-.022,w);C*=(1+.22*big+.22*mid+.12*fine)[:,None];C*=shade[:,None]
            if m=='stone':C*=1.25
            f=fan(x,z);tr=trails(x,z);stain=sm(.20,.50,fbm(P*[.8,1,.8],43,4)+.14*big)
            if m=='sand':C*=(.80+.4*fine)[:,None]*np.array([.52,.50,.47]);C=mix(C,C*[.45,.42,.40],damp*.9);s=np.clip(.6*f+.5*tr+.30*stain,0,1);C=mix(C,C*[.22,.21,.22],s*.8)
            else:
                dirt=np.clip(sm(-.02,.42,fbm(P*[.55,1,.55],41,4)+.10)+.55*sm(5.5,10,np.maximum(np.abs(x),z))*sm(-.2,.3,big),0,1);C=mix(C,C*[.42,.40,.41],dirt*.92);C=mix(C,C*[.40,.43,.42],damp*.75)
                worn=sm(.05,.4,fbm(P*[.9,1,.9],47,3)+.15*np.exp(-(x/2.2)**2))*(1-damp)*(m=='brick');C=mix(C,C*[1.38,1.20,1.08],worn*.7)                    # rubbed pale by feet and barrows
                s=np.clip(.20*so*(1+.5*mid)+1.25*f+.62*tr+.55*stain,0,1);C=mix(C,C*[.10,.10,.12],s**.8*.95)
                ashy=sm(.30,.55,fbm(P*[1.3,1,1.3],49,3))*sm(.12,.5,so)*(1-f);C=mix(C,np.array([.34,.33,.33])+0*C,ashy*.28)
                C*=(.54*(1-.30*sm(9,12.5,np.abs(x)+1.2*big)))[:,None]*np.array([1.03,.90,.82]);C=mix(C,C*[1.45,.98,.72],sm(.45,.95,heat)*.45*(1-f));C*=(1-.70*f**.8)[:,None]
            wet=np.clip(wet*(.45+.55*damp)+.5*damp+low,0,1)*(1-.75*sm(.45,.9,heat));so=s;wet*=1-.7*np.maximum(sm(L.X+.4,L.X+2.6,np.abs(x)),sm(-L.ZB+.3,-L.ZB+2.6,-z))
            if z.max()>L.ZF+2:C=mix(C,C*[.62,.60,.56],sm(L.ZF+.6,L.ZF+6,z)*.7);C*=(1-.82*np.maximum(np.maximum(sm(L.X+.3,L.X+3.4,np.abs(x)),sm(L.ZF+5,L.ZF+10,z)),sm(-L.ZB+.3,-L.ZB+3.4,-z)))[:,None]
        elif m in('brick','dirt','stone','iron') and part=='walls':
            C*=(1+.18*big+.18*mid+.12*fine)[:,None]*shade[:,None];u=np.where(np.abs(N[:,2])>.6,x,z)
            drip=sm(.02,.42,fbm(np.c_[u*2.6,y*.22,0*u],21,3)+.35*big);C=mix(C,C*[.36,.36,.39],drip*wall*.72);high=sm(3.0,7.2,y+1.3*mid);C=mix(C,C*[.34,.33,.34],high*.66);s=np.clip(so*1.2+.45*sm(.05,.5,fbm(P*[.28,.18,.28],61,3)),0,1);C=mix(C,C*[.20,.20,.215],s*.82);so=s
            ds=1-sm(.05,.9,y+.35*mid);C=mix(C,C*[.42,.44,.40],ds*.75);lime=sm(.34,.6,fbm(np.c_[u*1.7,y*.5,0*u],24,3))*(1-s);C=mix(C,np.array([.95,.93,.86])*1.0+0*C,lime*.32*(m!='iron'));moss=sm(.22,.55,fbm(P*.8,31,3)+.3*up)*(rain>.3);C=mix(C,C*[.55,.68,.42],moss*.6);wet=np.clip(wet+.45*drip*wall+.35*ds,0,1)*(1-.8*sm(.3,.8,heat))
            C*=.50
        elif m=='timber':C*=(1+.22*big+.22*mid+.18*fine)[:,None]*shade[:,None];char=sm(.0,.45,fbm(P*.6,71,3)+.2*sm(5,8,y)+.5*so);C=mix(C,C*[.30,.30,.33],char*.85);C*=.52;C*=np.where((N[:,1]>.8)&(np.abs(x)>L.X-.6)&(y>1),.30,1.)[:,None];so=np.maximum(char,so)
        elif m=='stone':C*=(1+.2*mid)[:,None]*shade[:,None]
        elif m in('kiln','kilnb','kilnc','kiln_mouth_b','kiln_mouth_c','stump'):
            C*=np.clip(shade*1.12,0,1)[:,None]*(1+.10*big+.06*mid)[:,None];s=np.clip(.35*so+.65*sm(.12,.75,heat)*sm(1.6,3.2,y),0,1) if m!='stump' else np.clip(.3*so+.6*sm(-.1,.4,fbm(P*[.5,.9,.5],81,3)),0,1);C=mix(C,C*[.28,.27,.29],s*.8);so=s;foot=1-sm(.02,.55,y+.2*mid);C=mix(C,C*[.5,.5,.5],foot*.6)
            if m in('kiln_mouth_b','kiln_mouth_c'):C=mix(C,C*[.55,.48,.45],np.full(len(P),.6))
        elif m.startswith('kiln_mouth'):C*=(.45+.55*shade)[:,None]*(1+.2*fine)[:,None]
        if m not in('embers','glass_window'):l=np.maximum(lum(C),1e-3);C*=(np.sqrt(l*l+(.010 if part=='floor' else .022 if part=='roof' else .040)**2)/l)[:,None]
        C=np.clip(C,.008,1);C0=np.c_[C,1-np.clip(wet,0,1)];C1=np.c_[np.clip(so,0,1),low,np.clip(heat,0,1),np.ones(len(P))]
        J.append(dict(object=o,material=m,nv=len(P),nf=len(F),at=len(buf)));buf+=b''.join(a.astype(np.float32).tobytes() for a in(P,N,d['UV'],C0,C1))+F.astype(np.uint32).tobytes()
    open(f'{W}/paint/{part}.bin','wb').write(buf);json.dump(J,open(f'{W}/paint/{part}.json','w'));print(part,f'{time.time()-t0:.0f}s',flush=True)
