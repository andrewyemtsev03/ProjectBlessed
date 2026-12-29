# The cloth below his shoulders, cut and hung like that of drape.py: jerkin, sleeves, breeches, the two skirts of his coat, the tabard and the strip under it, and the slack leather of his boots.
#   python tailor.py <folder for the pieces> jerkin sleeve_l sleeve_r breech_l breech_r shaft_l shaft_r, then skirt, then coat, then scarlet, then tabard
# Metres, bind pose, as in drape.py. The ways of legs and arms are measured on the old body, so that the old skin's weights fit.
import sys,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import drape as D;from drape import OUT,ss,mix,curve,rough,fall,net,along,save,load,soften
# ---- what the cloth lies on: round limbs melted into each other
def solid(caps,lo,hi,h=.011,grow=0,k=.03):
    from skimage.measure import marching_cubes;x,y,z=[np.arange(a,b,h)for a,b in zip(lo,hi)];Q=np.stack(np.meshgrid(x,y,z,indexing='ij'),-1);d=None
    for a,b,ra,rb,s in caps:
        s=np.array(s,float);p=Q*s-np.array(a)*s;v=(np.array(b)-a)*s;t=np.clip((p@v)/(v@v),0,1);e=np.linalg.norm(p-t[...,None]*v,axis=-1)-(ra+(rb-ra)*t)
        if d is None:d=e
        else:w=np.clip(.5+.5*(e-d)/k,0,1);d=e*(1-w)+d*w-k*w*(1-w)
    V,F,_,_=marching_cubes(d,grow,spacing=(h,)*3);return V+np.array([x[0],y[0],z[0]]),F
ONE=(1,1,1);HIP=[((0,.965,.052),(0,1.22,.046),.146,.144,(1,1,1.30)),((0,1.22,.046),(0,1.40,.028),.144,.146,(1,1,1.32)),((-.055,.915,.048),(.055,.915,.048),.105,.105,(1,1,.95))]
LEGY=[.86,.76,.70,.60,.50,.43];LEGC=[(.092,.86,.046),(.104,.76,.049),(.110,.70,.048),(.111,.60,.045),(.116,.50,.030),(.126,.42,.014)];LEGR=[(.064,.072),(.056,.067),(.051,.062),(.046,.055),(.041,.049),(.037,.043)]
def legs(s,grow=0):
    c=[np.array(p)*[s,1,1]for p in LEGC];r=[(a+b)/2 for a,b in LEGR];return [(tuple(a),tuple(b),p+grow,q+grow,ONE)for a,b,p,q in zip(c,c[1:],r,r[1:])]
def lower(grow=0):return solid(HIP+legs(1)+legs(-1),(-.24,.40,-.14),(.24,1.42,.24),.012,grow)
# a bell from the belt to the knees, as wide as his stride needs it, and wider wherever one of the pieces already hangs: what the next layer falls over
def bell(names=(),out=0.,wide=(.150,.112,.200,.134),y0=.36,y1=1.10,near=(5,7)):
    global HULL
    from scipy.ndimage import maximum_filter,gaussian_filter;A,B=144,64;y=np.linspace(y1,y0,B);th=np.linspace(-np.pi,np.pi,A,endpoint=False);k=ss(1.04,.62,y)[:,None];a,b=mix(wide[0],wide[2],k),mix(wide[1],wide[3],k);r=1/np.sqrt((np.sin(th)/a)**2+(np.cos(th)/b)**2)
    if names:
        P=np.concatenate([load(n)[0]for n in names]);p=np.arctan2(P[:,0],P[:,2]-.05);i=np.rint((y1-P[:,1])/(y1-y0)*(B-1)).astype(int);j=np.rint((p+np.pi)/(2*np.pi)*A).astype(int)%A;m=(i>=0)&(i<B);q=np.zeros((B,A));np.maximum.at(q,(i[m],j[m]),np.hypot(P[m,0],P[m,2]-.05));q=maximum_filter(q,near,mode=['nearest','wrap']);r=np.maximum(r,gaussian_filter(np.maximum(q,r),(1.6,1.8),mode=['nearest','wrap']))
    r=r+out;HULL=y,th,r;P=np.stack([np.sin(th)*r,np.broadcast_to(y[:,None],r.shape),np.cos(th)*r+.05],-1);F=net(B,A,True);n=np.cross(P[1,0]-P[0,0],P[0,1]-P[0,0]);t=F[0];v=P.reshape(-1,3);c=np.cross(v[t[1]]-v[t[0]],v[t[2]]-v[t[0]]);F=F if c@(v[t[0]]-[0,v[t[0]][1],.05])>0 else F[:,::-1];return v,F
def finer(Q,R,C,ring,k=2):# the solver works on a coarse net, so that folds come out as broad as cloth of this weight makes them; what is kept is the smooth surface through it
    from scipy.interpolate import CubicSpline as S;X=Q.reshape(R,C,3);X=S(np.arange(R),X,axis=0)(np.linspace(0,R-1,(R-1)*k+1));X=S(np.arange(C+1),np.concatenate([X,X[:,:1]],1),axis=1,bc_type='periodic')(np.arange(C*k)/k)if ring else S(np.arange(C),X,axis=1)(np.linspace(0,C-1,(C-1)*k+1));return X
# ---- a sleeve round a bent way: longer and wider than what is in it, so that it has to lay itself in folds
def tube(name,K,rad,R,C,more,over,frames,seed,ends=(2,2),slack=False,k=2,**o):
    t=np.linspace(0,1,R);X=curve(K,t);r=np.stack([curve(np.c_[np.linspace(0,1,len(rad)),np.array(rad)[:,i],0*np.array(rad)[:,i]],t)[:,1]if len(rad)>2 else np.interp(t,[0,1],np.array(rad)[:,i])for i in(0,1)],1)
    T=np.gradient(X,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];A=np.array([1,0,0])-T*T[:,:1]if abs(T[R//2,1])>.75 else np.array([0,1,0])-T*T[:,1:2];A/=np.linalg.norm(A,axis=1)[:,None];Z=np.cross(T,A);ph=np.linspace(0,2*np.pi,C,endpoint=False);rng=np.random.default_rng(seed)
    w=np.stack([rough(ph*2+i*.9+seed*7,seed,1)for i in range(R)])*(1-ss(.8,1,ph/(2*np.pi)))+np.stack([rough((ph-2*np.pi)*2+i*.9+seed*7,seed,1)for i in range(R)])*ss(.8,1,ph/(2*np.pi));e=1+.05*w*np.sin(np.pi*t)[:,None]
    P=X[:,None]+(A[:,None]*np.cos(ph)[None,:,None]*r[:,:1,None]+Z[:,None]*np.sin(ph)[None,:,None]*r[:,1:2,None])*e[...,None];pin=np.zeros((R,C));pin[:ends[0]]=1;pin[-ends[1]:]=1
    F=net(R,C,True);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))]*(1+more);uv=np.stack([np.broadcast_to(ph*r.mean()*(1+more*.5),(R,C)),np.broadcast_to(L[:,None],(R,C))],-1)
    l0=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))]*(1+more);r0=r.mean(1)[:,None]*1.03;cut=np.stack([np.cos(ph)*r0,np.broadcast_to(l0[:,None],(R,C)),np.sin(ph)*r0],-1);Q=fall(P.reshape(-1,3),F,pin.ravel(),over,frames,name=name,**(dict(rest=cut.reshape(-1,3))if slack else dict(shrink=-more)),**o);Q=finer(soften(Q,F,2 if slack else 1),R,C,True,k);R2,C2=Q.shape[:2];t2=np.linspace(0,1,R2);uv=np.stack([np.broadcast_to(np.arange(C2)/C2*2*np.pi*r.mean()*(1+more*.5),(R2,C2)),np.broadcast_to(np.interp(t2,t,L)[:,None],(R2,C2))],-1);save(name,Q.reshape(-1,3),net(R2,C2,True),(R2,C2),uv,ring=1)
def breech(s,n):tube(n,[np.array(p)*[s,1,1]for p in LEGC],[(a+.008,b+.008)for a,b in LEGR],38,34,.22,[solid(legs(s),(min(0,s*.2),.38,-.10),(max(0,s*.2),.92,.18),.008)],34,3+(s<0),bend=6,friction=8,gravity=-5,gap=.003,selfgap=.006)
SH=[(.1245,.462,.0165),(.1300,.400,.0140),(.1340,.300,.0020),(.1395,.200,.0000),(.1402,.140,.0045),(.1412,.098,.0180)];SR=[(.052,.058),(.051,.058),(.0460,.0545),(.0405,.0475),(.0405,.0480),(.0415,.0600)]
def shaft(s,n):
    c=[np.array(p)*[s,1,1]for p in SH];tube(n,c,[(a+.002,b+.002)for a,b in SR],44,34,.30,[solid([(tuple(a),tuple(b),(p[0]+p[1])/2-.007,(q[0]+q[1])/2-.007,(1,1,.86))for a,b,p,q in zip(c,c[1:],SR,SR[1:])],(min(.02*s,s*.24),.06,-.10),(max(.02*s,s*.24),.50,.12),.007)],34,11+(s<0),ends=(5,2),slack=True,bend=30,tension=200,air_in=3,quality=9,cq=3,friction=14,gravity=-9,gap=.003,selfgap=.006,mass=.6);import os;os.replace(f'{OUT}/{n}.npz',f'{OUT}/{n}.sim.npz');slouch(s,n)
# boots that have been worn for years: what the solver blew up tight sinks down on the ankle again and stays there in folds. Rounded on top, sharp between, slanting two ways, no fold all the way round; drawn in where the straps go
def slouch(s,n):
    raw=f'{OUT}/{n}.sim.npz';d=np.load(raw);R,C=d['G'];P=d['P'].reshape(R,C,3).astype(float);y=P[...,1];Y=[p[1]for p in SH][::-1];at=lambda L,i:np.interp(y,Y,[p[i]for p in L][::-1]);c=np.stack([at(SH,0)*s,y,at(SH,2)],-1);v=P-c;v[...,1]=0;r=np.linalg.norm(v,axis=2)+1e-9;ph=np.arctan2(v[...,2],v[...,0]*s);u=v/r[...,None]
    q=1/np.sqrt((np.cos(ph)/(at(SR,0)+.001))**2+(np.sin(ph)/(at(SR,1)+.001))**2);e=r-q;e-=e.mean(1,keepdims=True);w=lambda a,b:np.sin(a*ph+b+s)*.5+np.sin((a+1)*ph+b*2.7)*.35
    fold=lambda k,tilt,b:np.abs(np.sin(np.pi*(y/k+tilt*np.cos(ph-b)+.30*w(1,b)+.13*w(3,b*2))))**.62;break_=lambda b,k:np.clip(.62+.75*np.sin(2*ph+b+y*k)*np.sin(ph*1+b*1.7-y*k*.6),.12,1.15);low=ss(.345,.20,y)
    h=low*(.0165*fold(.052,.85,1.35)*break_(.6+s,31)+.0100*fold(.078,-1.25,-1.2)*break_(2.2,-23))+(1-low)*.0085*fold(.083,.75,.4)*break_(1.1,17);pinch=lambda y0,t=0:np.exp(-((y-y0-t*np.sin(ph))/.0085)**2);h=h*(1-.80*pinch(.128,-.012)-.75*pinch(.322))-.0012*(pinch(.128,-.012)+pinch(.322))
    new=q+h+.45*e*(1-.4*low);k=ss(.415,.365,y)*ss(.076,.098,y);r2=r+(new-r)*k;r2=np.where(y>.34,np.minimum(r2,q+mix(.012,.0055,ss(.34,.37,y))),r2);X=c+u*r2[...,None];X[...,1]-=.004*low*k*np.sin(ph*2+s);Q=X.reshape(-1,3);save(n,soften(Q,d['F'],1),d['F'],(R,C),d['uv'],ring=1)
ARM={1:([(.150,1.452,.018),(.2300,1.385,.012),(.262,1.318,.014),(.3035,1.232,.022),(.345,1.180,.022),(.392,1.132,.026)],[(.050,.050),(.050,.049),(.047,.046),(.041,.042),(.034,.035),(.027,.028)]),-1:([(-.135,1.452,.018),(-.2120,1.392,.012),(-.2560,1.318,.014),(-.3140,1.232,.022),(-.352,1.186,.024),(-.398,1.136,.028)],[(.050,.050),(.050,.050),(.047,.047),(.041,.042),(.034,.035),(.027,.028)])}
def sleeve(s,n):
    K,r=ARM[s];tube(n,K,r,40,30,.22,[solid([(a,b,p[0]-.010,q[0]-.010,ONE)for a,b,p,q in zip(K,K[1:],r,r[1:])],(min(.06*s,s*.46),1.05,-.08),(max(.06*s,s*.46),1.54,.12),.008)],34,21+(s<0),bend=6,friction=8,gravity=-6,gap=.003,selfgap=.006)
def jerkin():
    Y=[1.425,1.36,1.28,1.20,1.12,1.06,1.00];r=[(.132,.098),(.146,.106),(.150,.112),(.149,.112),(.146,.111),(.146,.112),(.150,.114)];tube('jerkin',[(0,y,z)for y,z in zip(Y,[.030,.032,.038,.044,.049,.052,.052])],[(a+.004,b+.004)for a,b in r],30,72,.13,[solid(HIP,(-.24,.80,-.14),(.24,1.50,.24),.012,-.004)],36,31,ends=(2,3),bend=8,friction=8,gravity=-7,gap=.003,selfgap=.006)
# ---- the skirts of his coat, from the belt down: open in front, where the tabard hangs
def skirt_(name,R,C,a0,a1,top,waist,L,flare,folds,deep,seed,over,frames,rents=(),tear=.05,**o):
    u=np.linspace(0,1,C);th=np.radians(a0+(a1-a0)*u);rag=rough(u*22,seed,1)*.40+rough(u*60,seed+1,1)*.42+rough(u*150,seed+2,1)*.22-1.5*np.clip(rough(u*34,seed+3,1)-.45,0,1);l=L(u)+tear*rag-sum(k*np.clip(1-np.abs(u-m)/w,0,1)**.8 for m,k,w in rents);l=np.maximum(l,.06)
    s=np.linspace(0,1,R)[:,None]*l[None];d=np.stack([np.sin(th),0*th,np.cos(th)],-1);N=np.array([0,top,.050])+d*[waist[0],0,waist[1]];k=2*np.pi*folds*(u+.02*np.sin(u*19+seed)+.012*np.sin(u*43+2*seed));f=np.radians(flare)
    w=np.sin(k+.5*np.sin(s*9+u*13))*deep*ss(.0,.30,s)*(.55+.45*np.sin(u*23+seed)**2)+.004*np.sin(k*2.0+1)*ss(0,.05,s);P=N[None]+d[None]*(s*np.sin(f)+w+.5*deep*ss(0,.3,s))[...,None]+np.array([0,-1,0])*(s*np.cos(f))[...,None]
    pin=np.zeros((R,C));pin[:2]=1;F=net(R,C);uv=np.stack([np.broadcast_to((th-np.pi)*.19,(R,C)),s],-1);Q=fall(P.reshape(-1,3),F,pin.ravel(),over,frames,name=name,**o);save(name,soften(Q,F),F,(R,C),uv)
def skirt():skirt_('skirt',62,240,15,345,1.075,(.152,.116),lambda u:.505+.035*np.cos(u*np.pi*4+.6)+.030*np.sin(u*np.pi*2)-.05*np.exp(-((u-.5)/.10)**2),15,8,.034,5,[bell()],46,rents=[(.07,.10,.010),(.19,.16,.012),(.31,.08,.009),(.42,.19,.013),(.55,.11,.010),(.66,.20,.012),(.79,.10,.010),(.90,.17,.012)],bend=3,friction=1.5,self=False,gap=.004,gravity=-11)
def coat():skirt_('coat',46,220,26,334,1.080,(.159,.123),lambda u:.330+.050*np.cos((u-.5)*np.pi*2)+.030*np.cos(u*np.pi*6+1),21,6,.030,9,[bell(['skirt'],.002)],40,rents=[(.115,.09,.012),(.235,.12,.018),(.36,.08,.010),(.497,.235,.020),(.60,.10,.012),(.735,.10,.018),(.87,.08,.011)],tear=.045,bend=3,friction=1.5,self=False,gap=.005,gravity=-11)
# ---- the tabard: gathered under the belt, a long strip that hangs free. hero.js lays its own small sheet of cloth into it and moves it with that
def strip(name,R,C,x0,x1,z,top,L,folds,deep,seed,over,rents,tear,frames=40,**o):
    u=np.linspace(0,1,C);rag=rough(u*5,seed,1)*.45+rough(u*13,seed+1,1)*.36+rough(u*40,seed+2,1)*.16-1.2*np.clip(rough(u*11,seed+3,1)-.45,0,1);l=L(u)+tear*rag-sum(k*np.clip(1-np.abs(u-m)/w,0,1)**.8 for m,k,w in rents);t=np.linspace(0,1,R)[:,None];s=t*l[None]
    k=2*np.pi*folds*(u+.05*np.sin(u*9+seed));g=ss(0,.16,s);wide=.86+.14*g;x=(x0+x1)/2+(x1-x0)*(u-.5)*wide;w=np.sin(k+.35*np.sin(s*7+u*5))*deep*(.45+.55*g)*(.6+.4*np.sin(u*11+seed)**2);# it starts close on what is under it, and from there straight down
    from scipy.ndimage import map_coordinates as M;y_,th_,r_=HULL;g_=lambda z_:M(np.pad(r_,((0,0),(0,1)),mode='wrap'),[(y_[0]-(top-s))/(y_[0]-y_[-1])*(len(y_)-1),(np.arctan2(x,z_-.05)+np.pi)/(2*np.pi)*len(th_)],order=1,mode='nearest');z_=np.full(x.shape,z)
    for _ in range(4):z_=.05+np.sqrt(np.maximum(g_(z_)**2-x**2,.0025))
    z_=np.maximum.accumulate(z_,0);P=np.stack([x+.004*np.sin(s*13+u*3),top-s,z_+.007+w-w.min()*g],-1)
    pin=np.zeros((R,C));pin[:2]=1;F=net(R,C);uv=np.stack([np.broadcast_to((u-.5)*(x1-x0)*1.12,(R,C)),s],-1);Q=fall(P.reshape(-1,3),F,pin.ravel(),over,frames,name=name,**o);save(name,soften(Q,F),F,(R,C),uv)
def scarlet():strip('scarlet',62,56,-.098,.122,.196,1.084,lambda u:.550+.035*np.cos(u*np.pi*3+.4),2.2,.012,41,[bell(['skirt','coat'],.001,near=(3,3))],[(.16,.10,.07),(.80,.16,.09)],.034,bend=9,friction=2,self=False,gap=.004,gravity=-9)
def tabard():strip('tabard',78,60,-.078,.102,.207,1.090,lambda u:.645+.030*np.cos((u-.45)*np.pi*2),1.7,.010,57,[bell(['skirt','coat','scarlet'],.002,near=(3,3))],[(.17,.15,.09),(.60,.06,.05),(.88,.20,.11)],.040,bend=9,friction=2,self=False,gap=.005,gravity=-9)
MAKE={'breech_l':lambda:breech(1,'breech_l'),'breech_r':lambda:breech(-1,'breech_r'),'shaft_l':lambda:shaft(1,'shaft_l'),'shaft_r':lambda:shaft(-1,'shaft_r'),'slouch_l':lambda:slouch(1,'shaft_l'),'slouch_r':lambda:slouch(-1,'shaft_r'),'sleeve_l':lambda:sleeve(1,'sleeve_l'),'sleeve_r':lambda:sleeve(-1,'sleeve_r')}
if __name__=='__main__':
    for n in sys.argv[2:]:MAKE[n]()if n in MAKE else globals()[n]()
