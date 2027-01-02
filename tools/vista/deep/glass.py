# The black glass of the Breath, carved by hand as numbers: the same hand as the mouth above (../green/steps_mouth.py, steps_wave.py). Flutes the sea has blown, no two as wide, each ending in a torn claw; folds of glass that froze as they ran, one over the other; ribs of rough rock between them, where it is dry.
#   python glass.py <folder with line.json> [bed] [funnel] [foot] [hewn] [lamp] [grain]      (order of work and what comes after: README.md, The black glass)
# Metres, y up. bed, funnel, foot, hewn: x and z count from the door's middle in the plan, unturned, y is the plan's own height. lamp: 0 is its foot.
# s: metres along the way; u: metres beside its middle, plus toward the outer side, minus toward the drain
import sys,os,json,math,numpy as np
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator as Pc
OUT=sys.argv[1];WANT=sys.argv[2:] or ['bed','funnel','foot','hewn','lamp','grain'];L=json.load(open(OUT+'/line.json'));LS=np.array(L['S']);OX,OZ=L['at'];RIBS=np.array(L['ribs']);LEN=L['length'];TAU=2*np.pi
cl=lambda x,a=0.,b=1.:np.clip(x,a,b);V=lambda *a:np.array(a,float)
def ss(a,b,x):t=cl((x-a)/(b-a));return t*t*(3-2*t)
# the game walks a line of straight pieces half a metre to two metres long; glass has no corners, so theirs are rubbed off (never by more than a finger), but not at the joint
for _k in(1,2,3,4):_g=nd.gaussian_filter1d(LS[:,_k],45,mode='nearest');_w=ss(0,1.6,LS[:,0])*ss(LEN,LEN-2.4,LS[:,0]);LS[:,_k]=_g*_w+LS[:,_k]*(1-_w)
line=lambda s,k:np.interp(s,LS[:,0],LS[:,k])
def rough(P,cell,seed):# lumps of that size, soft, -1 to 1
    a=np.random.default_rng(seed).random((48,48,48)).astype('f4')*2-1;q=(np.asarray(P,float)/cell+300).reshape(-1,3).T%46;i=np.floor(q);f=q-i;f=f*f*(3-2*f);return nd.map_coordinates(a,i+f,order=1,mode='nearest').reshape(P.shape[:-1])
def along(s,cell,seed):return rough(np.stack([s,0*s+.3,0*s+.7],-1),cell,seed)
def normals(P):
    N=np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0));return N/np.maximum(np.linalg.norm(N,axis=-1,keepdims=True),1e-9)
def grid(R,K,flip=False):
    i=np.arange(R*K).reshape(R,K);a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel();I=np.concatenate([np.stack([a,b,c],1),np.stack([b,d,c],1)]);return I[:,::-1] if flip else I
LIST=json.load(open(OUT+'/pieces.json')) if os.path.exists(OUT+'/pieces.json') else {}
def put(piece,node,P,N,C,T,I,want=0,err=.01,light=0,mat=None,tone=None):
    f=f'{piece}_{node}';np.concatenate([P.reshape(-1,3),N.reshape(-1,3),cl(C).reshape(-1,4),T.reshape(-1,2)],1).astype('<f4').tofile(f'{OUT}/{f}.f32');np.asarray(I).astype('<u4').tofile(f'{OUT}/{f}.u32')
    q=dict(file=f,node=node,want=want,err=err,light=light);q.update({k:v for k,v in(('mat',mat),('tone',tone)) if v});LIST.setdefault(piece,[]).append(q);print(f,len(I),P.reshape(-1,3).min(0).round(1),P.reshape(-1,3).max(0).round(1))
class Flutes:# scallops side by side along a length, their ridges sharp: no two as wide or as deep
    def __init__(s,seed,n,wide,spread=.45):
        r=np.random.default_rng(seed);w=1+spread*(r.random(n)*2-1);w=w/w.mean()*wide;s.e=np.r_[0,np.cumsum(w)];s.n=n;s.amp=r.uniform(.55,1.25,n+2);s.wide=wide
    def __call__(s,x):
        p=np.interp(x,s.e,np.arange(s.n+1),left=0,right=s.n-1e-6);k=np.minimum(np.floor(p).astype(int),s.n-1);t=p-k;nb=np.where(t>.5,np.minimum(k+1,s.n-1),np.maximum(k-1,0));am=s.amp[k]*(1-abs(t-.5))+s.amp[nb]*abs(t-.5);return t,am,np.maximum(0,np.sin(np.pi*t**.80))**.58
# ---- what the way does
def rib(s,du=0.):# 0 to 1, as js/deep/pipe.js has it
    h=np.zeros_like(s)
    for r in RIBS:h=np.maximum(h,cl((.9+2.5-abs(s+du-r))/2.5))
    return h
S0,S1=L['stair'];RISE=.175
VEIN=12.
def vein(s,u):# the pale rock that runs out of each rib, broad where it is dry: how far inside it, metres (js gpu/wild/under-breath.js)
    d=np.full(np.broadcast(s,u).shape,-9.)
    for r in RIBS:
        for e in(-1,1):
            t=(s-r)*e/VEIN;half=(.42-.345*t)*(1+.30*along(s*1.,.55,40+e)+.16*along(s*1.,.17,42+e));d=np.maximum(d,np.where((t>0)&(t<1),half-abs(u-e*.32*t-.10*along(s,2.1,44)),-9.))
    return d
def bed(s,u,P0):# how high the glass lies over the line's own slope, s and u nets of the same shape; and what it is made of
    h=line(s,6);e=abs(u)/np.maximum(h,.1);n1=rough(P0,1.9,1);n2=rough(P0,.62,2);n3=rough(P0,.21,3);n4=rough(P0,.07,4)
    # the folds: glass that ran down and froze, each tongue lying on the one before it. Ahead in the middle, behind at the sides
    q=s-.055*u*u*1.35+.85*n1+.16*n2+.35*np.sin(u*.9+s*.13);F=FOLD;t,am,_=F(q+30);saw=ss(0,.80,t)*ss(1.,.86,t);tongue=abs(np.sin(u*1.15+F.amp[np.minimum(np.floor(np.interp(q+30,F.e,np.arange(F.n+1))).astype(int),F.n-1)]*40))**.55
    wr=np.sin((s-.10*u*u+.6*n1)*TAU/.34+2.2*n2);fold=.155*am*(saw*(.50+.50*tongue)-.36)+.0085*wr*(.4+.6*ss(-.3,.5,n1))+.006*n3
    # toward both edges it rises a little: it ran as in a trough
    fold=fold+.055*ss(.72,1.,e)
    br=rib(s,.20*n1+.16*n2+.07*n3);tread=br*5+.55*n2+.5*n1;stp=(np.floor(tread)+ss(.25,.95,tread%1)-.55*n2-.5*n1)/5;R=cl(br+(stp-br)*.75*ss(0,.12,br)*ss(1,.9,br));v=vein(s,u);vk=ss(-.04,.05,v)
    edge=ss(.02,.16,R)*1.;rock=np.maximum(edge,(.40+.10*n3)*vk)
    pit=ss(.25,.60,rough(P0,.16,6))*.5+ss(.35,.62,rough(P0,.075,5))*.5;stone=.030*n2+.022*n3+.011*n4-.045*pit
    y=R*1.8+fold*(1-R)*(1-vk*.9)+stone*(ss(.05,.5,R)+.35*vk*(1-R))+.012*vk*(1-R)
    # the stair: the carvers cut it, and over the rib that lies across it. Level, their edges worn hollow in the middle, chipped at the nose
    w=ss(S0-.05,S0,s)*ss(S1+.05,S1,s)*ss(.02,.16,(h-.30+.16*n2)-abs(u));plain=line(s,5);base=plain+rib(s)*1.8
    if w.max()>0:
        nose=.05*n2+.030*n3;k=np.ceil((np.interp(s+nose,SF,YF))/RISE-.02)*RISE;worn=-.028*np.exp(-(u/1.25)**2);st=k+worn+.0045*n3+.003*n4-.010*pit;y=y*(1-w)+(st-plain)*w
    fr=(np.interp(s+.05*n2+.030*n3,SF,YF)/RISE-.02)%1;lip=w*ss(.16,.02,np.minimum(fr,1-fr))*(.55+.6*ss(-.3,.4,n2))
    hw=ss(25.38,25.42,s)*ss(27.52,27.45,s)*(abs(u)<3.18);y=y*(1-hw)+hw*(G_TOP-.17-plain);rock=rock*(1-hw)
    return y,rock,R,w,dict(t=t,saw=saw,pit=pit,n1=n1,n2=n2,n3=n3,n4=n4,v=v,lip=lip,am=am)
FOLD=Flutes(11,150,1.35,.55);G_TOP=math.ceil(float(line(25.40,5))/RISE-.02)*RISE
SF=np.arange(0,LEN,.02);YF=line(SF,5)+rib(SF)*1.8
# ---- across: the way, and what lies beside it, out from its edge: (x out, y up)
IN_=V((0,0),(.14,.09),(.30,.27),(.46,.40),(.64,.39),(.84,.22),(1.1,-.10),(1.5,-.44),(2.1,-.84),(3.0,-1.38),(4.1,-2.05))
LOW=V((0,0),(.20,.10),(.42,.33),(.66,.40),(1.05,.26),(1.7,-.18),(2.7,-.62),(4.2,-1.25),(5.9,-2.35),(7.4,-4.3),(8.6,-7.6))
WALL=V((0,0),(.55,.07),(1.20,.30),(1.95,.92),(2.62,1.92),(3.10,3.10),(3.34,4.30),(3.32,5.30),(3.02,6.05),(2.55,6.50),(2.30,6.62))
def curve(K,v):
    l=np.linspace(0,1,len(K));return np.stack([Pc(l,K[:,0])(v),Pc(l,K[:,1])(v)],-1)
LU=V(.7071,.7071)# up the screen, in the plan
def wallness(s):
    up=-line(s,4)*LU[0]+line(s,3)*LU[1];return ss(-.22,.52,up)*ss(44,57,s)
def sculpt_bed():
    LIST.pop('glass_bed',None);ds=.05;s=np.unique(np.r_[np.arange(L['from'],S0,.05),np.arange(S0,S1,.03),np.arange(S1,LEN,ds),LEN]).round(4)
    ni,nb,no=52,78,120;vi=np.linspace(1,0,ni+1)[:-1]**1.0;vb=np.linspace(-1,1,nb+1);vo=np.linspace(0,1,no+1)[1:];K=ni+nb+1+no;R=len(s)
    h=line(s,6);px,pz,dx,dz,py=(line(s,k)for k in(1,2,3,4,5));l_=np.hypot(dx,dz);dx,dz=dx/l_,dz/l_;ww=wallness(s);far=ss(100,116,s);near=ss(17,10,s)
    hi=.80+.40*along(s,3.4,71)+.15*along(s,.9,72)
    ci=curve(IN_,vi);cl_=curve(LOW,vi);co=curve(LOW,vo);cw=curve(WALL,vo)
    # where the next stretch goes on its edges have to be those of the plain way (pipe.js: a kerb of half a metre): all calms down toward the joint
    end=ss(LEN-.05,LEN-4.5,s)
    Ui=-(h[:,None]+ci[None,:,0]*(1-far[:,None])+cl_[None,:,0]*far[:,None]);Yi=ci[None,:,1]*(1-far[:,None])+cl_[None,:,1]*far[:,None];Yi=np.where(Yi>0,Yi*(1-.45*near[:,None])*hi[:,None],Yi)
    a=ww[:,None];Uo=h[:,None]+co[None,:,0]*(1-a)+cw[None,:,0]*a;tall=.86+.20*along(s,5.2,73)+.10*along(s,1.7,74);Yo=co[None,:,1]*(1-a)+cw[None,:,1]*a*tall[:,None]
    U=np.concatenate([Ui,vb[None]*h[:,None],Uo],1);Y=np.concatenate([Yi,np.zeros((R,nb+1)),Yo],1);S=np.broadcast_to(s[:,None],U.shape).copy()
    X=px[:,None]-dz[:,None]*U;Z=pz[:,None]+dx[:,None]*U;P0=np.stack([X,np.broadcast_to(py[:,None],U.shape)+Y,Z],-1)
    arc=np.concatenate([np.zeros((R,1)),np.cumsum(np.hypot(np.diff(U,axis=1),np.diff(Y,axis=1)),1)],1);arc-=arc[:,[ni+nb//2]]
    Pb=np.stack([X,0*X+py[:,None],Z],-1);b,rock,RB,st,M=bed(S,cl(U,-h[:,None],h[:,None]),Pb)
    out=np.maximum(abs(U)-h[:,None],0);side=np.concatenate([np.ones(ni),np.zeros(nb+1),np.ones(no)])[None]*np.ones((R,1));inner=np.concatenate([np.ones(ni),np.zeros(nb+1+no)])[None];v1=np.concatenate([vi,np.zeros(nb+1),vo])[None]
    # the bed's own height runs out into the sides; a rib climbs the wall a little way and breaks off over the drop
    keep=np.where(inner>0,ss(1.25,.35,v1*4.1+.35*M['n2']),ss(2.3,.3,out+.5*M['n2']));dy=b*np.where(side>0,0,1)+np.where(side>0,1,0)*(RB*1.8*keep+(b-RB*1.8)*ss(.5,0,out)*(1-st))
    dy=dy+np.where((side>0)&(st<0),0,0)
    # the flutes: up the wall and over, leaning the way the water comes up the pipe; on the low side they run out like the train of a wave
    lean=np.where(inner>0,.55*v1*4,-(1.15*a*(v1*7.0)**1.05*.42+.35*(1-a)*v1*6));ph=S+lean+.34*M['n1']*side+.10*np.sin(arc*1.3+S*.4)
    FO,FI=Flutes(21,96,2.15,.55),Flutes(22,120,1.75,.6);to,ao,so=FO(ph+28);ti,ai,si=FI(ph+28);t=np.where(inner>0,ti,to);am=np.where(inner>0,ai,ao);sc=np.where(inner>0,si,so)
    fine=abs(np.sin(np.pi*(ph*1.9+.35*np.sin(ph*1.3))))**.85
    dp=np.where(inner>0,np.interp(v1,[0,.06,.16,.3,1],[0,.05,.20,.26,.20]),(1-a)*np.interp(v1,[0,.05,.25,.6,1],[0,.04,.24,.34,.30])+a*np.interp(v1,[0,.06,.2,.45,.8,1],[0,.05,.22,.44,.40,.20]))*side
    # older waves under the newer: torn edges that run along the wall, each overhanging the one below it
    q=arc*.40+.30*M['n1']-.30*sc+S*.045;qq=q%1;lap=ss(.08,.95,qq)**1.8*ss(1.,.972,qq)*side*np.where(inner>0,.45*ss(.2,.4,v1),ss(.14,.34,v1)*ss(1.,.88,v1)*(.55+.45*a))
    disp=dp*(1-sc)*am+.045*(1-fine)*dp/.3+.20*lap;disp=nd.gaussian_filter(disp,(1.4,1.1),mode='nearest')
    # claws: where a flute ends over the edge it is drawn out to a tip
    claw=ss(0,.86,to)**1.35*ss(1.,.93,to)*ao;top=ss(.72,1.,v1)*(inner==0)*side;ci_=ss(0,.86,ti)**1.3*ss(1.,.92,ti)*ai;lipz=np.exp(-((v1*4.1-.50)/.22)**2)*(inner>0)*side
    P=np.stack([X,py[:,None]+Y+dy,Z],-1);N=normals(P);N=np.where(N[...,1:2]*0+np.sign((N[:,ni+nb//2,1].mean()))<0,-N,N);P=P+N*(disp*(1-np.maximum(RB*keep,0)*.8)*(.15+.85*end[:,None]))[...,None]
    up=a*top;P[...,1]+=up*(claw*1.05-.35);inward=V(0,0,0);P[...,0]+=-(-dz[:,None])*up*claw*.55-dx[:,None]*up*claw*.5;P[...,2]+=-(dx[:,None])*up*claw*.55-dz[:,None]*up*claw*.5
    P[...,1]+=lipz*(ci_*.20-.10)*(1-.7*near[:,None])*(1-RB)
    hang=(inner>0)*ss(.80,1.,v1)*side;P[...,1]+=hang*(-.20*M['n1']-.25*ci_)
    g2,g3,g4=rough(P,.34,8),rough(P,.12,9),rough(P,.05,10);pt=ss(.30,.62,rough(P,.14,12));rk=cl(np.maximum(rock*np.where(side>0,ss(.10,.5,RB)*keep,1),0));N=normals(P)
    if N[R//2,ni+nb//2,1]<0:N=-N
    P=P+N*((side*rk*(.075*g2+.035*g3+.014*g4-.050*pt)+side*(1-rk)*.006*g2))[...,None]
    # toward both ends it is the plain way again, or there is a step at the joint
    plainY=np.concatenate([np.interp(ci[:,0],[0,.04,.5,.6,.75,1.1,1.6,2.2,5],[0,.5,.5,.25,-.5,-2,-4,-6.5,-16]),np.zeros(nb+1),np.interp(co[:,0],[0,.04,.5,.6,.75,1.1,1.6,2.2,9],[0,.5,.5,.25,-.5,-2,-4,-6.5,-28])])
    N=normals(P);N=N if N[R//2,ni+nb//2,1]>0 else -N
    # ---- its four masks
    thin=side*(ss(.78,1.,1-sc)*dp/.34*.75+.9*ss(.86,.955,qq)*ss(1.,.985,qq)*(lap>0))+(1-side)*(.55*ss(.60,.84,M['t'])*ss(.95,.86,M['t'])*M['am']*(1-st))+.9*up*ss(.3,1,claw)+.9*lipz*(.35+.65*ci_)+.95*M['lip']*(side<1)+.85*ss(-.03,.05,M['v'])*(1-side)*(1-st)*(.75+.5*M['n3']);thin=cl(thin*(.75+.45*g3))*(1-.85*rk)
    cav=nd.gaussian_filter(P[...,1],(9,7))-P[...,1];shade=cl(1-1.9*np.maximum(cav,0)*(1-side)-.55*(1-sc)*0-side*.45*ss(.0,.5,1-sc)*0-.35*pt*rk)*(.72+.28*ss(0,.5,1-abs(M['n1'])))
    shade=shade*np.where(inner>0,np.interp(v1,[0,.3,1],[1,.85,.5]),1);rk=np.maximum(rk,st*(1-ss(.1,.5,RB))*(.34-.24*np.exp(-(cl(U,-9,9)/1.3)**2)+.16*M['n3']))# hewn glass is dull, and polished where they went
    # foam hangs along both brinks of a rib, in crumbs down its sides, and in the seams of the vein
    Rb=np.broadcast_to(rib(s,0*s)[:,None],U.shape);br=np.exp(-((RB-.91)/.06)**2)+.60*np.exp(-((RB-.08)/.05)**2)*ss(.01,.05,RB)+.16*(RB>.05)*(RB<.9);vn=(.75*np.exp(-((M['v']-.03)/.05)**2)+.10*(M['v']>0))*(RB<.05)*(1-st);foam=cl(br*np.where(side>0,ss(.6,.2,out),1)+vn*(1-side))*(1-.0*st)
    C=np.stack([shade,thin,rk,foam],-1);T=np.stack([arc,S+lean*.0],-1)
    # the floor, for his boots: exactly what is seen
    gs=np.arange(0,LEN+.001,.1);gu=np.arange(-4.5,4.5001,.1);b0=ni;HB=P[:,b0:b0+nb+1,1];row=np.empty((len(s),len(gu)))
    for j in range(len(s)):row[j]=np.interp(gu,vb*h[j],HB[j])
    G=np.stack([np.interp(gs,s,row[:,k]) for k in range(len(gu))],1);fl=(gs>25.35)&(gs<27.55);G[np.ix_(fl,abs(gu)<3.25)]=G_TOP-.01;G[gs<s[0]]=line(np.array([s[0]]),5)[0];np.concatenate([V(len(gs),len(gu),.1,-4.5,0).astype('<f4'),G.astype('<f4').ravel()]).astype('<f4').tofile(OUT+'/bed.bin')
    d=abs(row-line(s,5)[:,None]-rib(s)[:,None]*1.8);ok=(rib(s)<.01)[:,None]&(abs(gu)[None]<h[:,None]*.85)&((s<S0)|(s>S1+.3))[:,None];print('bed off the line, metres: mean %.3f, 99 of 100 under %.3f'%(d[ok].mean(),np.quantile(d[ok],.99)))
    P[...,0]-=OX;P[...,2]-=OZ;flip=np.cross(P[R//2,ni+41]-P[R//2,ni+40],P[R//2+1,ni+40]-P[R//2,ni+40])[1]<0
    cuts=[L['from'],17,28,40,52,64,76,88,100,112,124,LEN]
    for k in range(len(cuts)-1):
        i0,i1=np.searchsorted(s,cuts[k]),min(R,np.searchsorted(s,cuts[k+1])+1);q=slice(i0,i1);put('glass_bed',f'bed_{k:02d}',P[q],N[q],C[q],T[q],grid(i1-i0,K,flip),want=24000 if k>1 else 20000,err=.022,light=3600)
    # where water comes down the wall, and where it goes over the lip into the drain: nets of corners a finger before the glass, from the head down, for Runs (gpu/wild/under-breath.js)
    FA=[]
    for sm,half,side_ in((92.5,.55,1),(109.6,.8,1),(49.6,.55,-1),(66.3,.7,-1),(96.6,.5,-1)):
        js=[int(np.argmin(abs(s-sm-q))) for q in np.linspace(-half,half,9)];cols=list(range(K-14,ni+nb-6,-4)) if side_>0 else list(range(ni+5,-1,-3));A=np.stack([np.stack([P[j,c]+N[j,c]*.035 for j in js]) for c in cols])
        if side_<0:# over the torn edge it falls free, and is thrown out a little
            a,b=A[-2],A[-1];d=(b-a)/np.linalg.norm(b-a,axis=1,keepdims=True);free=[b+d*V(1,0,1)*.9*np.sqrt(q)*1.3+V(0,-1,0)*q*(b[:,1:2]-(L['deep']-1.5)) for q in np.linspace(.06,1,12)];A=np.concatenate([A,np.stack(free)])
        FA.append(dict(s=sm,half=half,over=side_<0,long=round(float(np.linalg.norm(np.diff(A[:,4],axis=0),axis=1).sum()),2),rows=A.shape[0],cols=9,at=[round(float(v),3) for v in A.ravel()]))
    json.dump(FA,open(OUT+'/falls.json','w'))
def sculpt_funnel():
    LIST.pop('glass_funnel',None);cx,cz=L['drain'];nt,nr=1100,170;s=np.arange(16,LEN-20,.1);e=line(s,6)+2.3;dx,dz=line(s,3),line(s,4);X=line(s,1)+dz*e-cx;Z=line(s,2)-dx*e-cz;y=line(s,5)-1.55;r=np.hypot(X,Z);A=np.arctan2(Z,X)%TAU
    ring=np.full(nt,np.nan);hy=np.full(nt,np.nan);i=np.round(A/TAU*nt).astype(int)%nt
    for k in np.argsort(-r):ring[i[k]]=r[k];hy[i[k]]=y[k]
    has=~np.isnan(ring);th=np.arange(nt)/nt*TAU;idx=np.where(has)[0];
    # over the gap, where no way runs, one end goes over into the other
    near=np.array([min((abs((j-idx+nt//2)%nt-nt//2)).min(),999) for j in range(nt)]);run=near>12;f=lambda v:np.interp(np.arange(nt),np.r_[idx-nt,idx,idx+nt],np.r_[v[idx]]*1 if 0 else np.r_[v[idx],v[idx],v[idx]]);ring,hy=f(ring),f(hy);sm=lambda v:nd.gaussian_filter1d(v,10,mode='wrap');ring,hy=sm(ring),sm(hy);gap=nd.gaussian_filter1d(run.astype(float),14,mode='wrap')
    print('ring',ring.min().round(1),ring.max().round(1),'gap degrees',int(run.sum()/nt*360),th[run][[0,-1]] if run.any() else '')
    k=np.linspace(0,1,nr)**1.15;B=L['deep']-5.;T,Kk=np.meshgrid(th,k,indexing='ij');n1=lambda P,c,q:rough(P,c,q);R0=ring[:,None]+(4.6-ring[:,None])*Kk;Y0=hy[:,None]+(B-hy[:,None])*Kk**1.95
    # beyond the gap stands the wall of the hollow itself, a wave that runs round it
    nw=90;w=np.linspace(1,0,nw+1)[:-1];cw=curve(WALL,w);g=gap[:,None];room=cl((-1.3-hy)/6.)[:,None];Rw=ring[:,None]+.1+cw[None,:,0]*1.05*g+(1-g)*w[None]*.5;Yw=hy[:,None]+cw[None,:,1]*g*room-(1-g)*w[None]*.6
    R=np.concatenate([Rw,R0],1);Y=np.concatenate([Yw,Y0],1);D=np.concatenate([np.cumsum(np.hypot(np.diff(Rw,axis=1,append=Rw[:,-1:]),np.diff(Yw,axis=1,append=Yw[:,-1:]))[:,::-1],1)[:,::-1]*-1,np.r_['1',np.zeros((nt,1)),np.cumsum(np.hypot(np.diff(R0,axis=1),np.diff(Y0,axis=1)),1)]],1);TH=np.broadcast_to(th[:,None],R.shape);P=np.stack([np.cos(TH)*R,Y,np.sin(TH)*R],-1)
    NF=19;F=Flutes(31,NF,1.,.5);m1,m2=rough(P,3.1,32),rough(P,.9,33);turn=.095*D+.0035*D*abs(D);ph=(TH/TAU*NF+turn*.95+.10*m1+.25*np.sin(3*TH+1))%NF;t,am,sc=F(ph);am=F.amp[np.floor(ph).astype(int)%NF]*.8+.2;fine=abs(np.sin(np.pi*(ph*3+.3*np.sin(ph*TAU))))**.85
    q=D*.27-TH/TAU-.30*sc+.20*m1;qq=q%1;lap=ss(.05,.95,qq)**1.9*ss(1.,.975,qq);deep=np.interp(Y,[B,-16,-8,0],[.45,.7,.8,.5]);rim=ss(0,1.2,abs(D));tr=ss(4.6,8,R)*.75+.25
    disp=(.62*(1-sc)*am*deep+.055*(1-fine)+.34*lap)*rim*tr;disp=nd.gaussian_filter(disp,(1.2,1.2),mode=('wrap','nearest'));close=lambda A:np.concatenate([A,A[:1]],0);P=close(P);N=normals(P);N[0]=N[-1]=(N[0]+N[-1])/2;N=N if N[10,nw+60,1]>0 else -N;P=P+N*close(disp)[...,None]
    tip=(claw:=ss(0,.86,t)**1.35*ss(1.,.93,t)*am)*np.concatenate([ss(.72,1.,w),np.zeros(nr)])[None]*gap[:,None];P[...,1]+=close(tip*room)*.9;P=P+N*(.012*rough(P,.3,34))[...,None];P[-1]=P[0];N=normals(P);N[0]=N[-1]=(N[0]+N[-1]);N/=np.linalg.norm(N,axis=-1,keepdims=True);N=N if N[10,nw+60,1]>0 else -N
    thin=cl(ss(.76,1.,1-sc)*.8*rim+.9*ss(.86,.955,qq)*ss(1.,.985,qq)*rim+tip)*(.75+.4*m2);shade=np.interp(Y,[-19,-12,-2],[.35,.75,1.]);C=close(np.stack([shade,thin,0*thin,0*thin],-1));T2=np.stack([close(TH/TAU*NF*2.2+turn*2.2),close(D)],-1);T2[-1,:,0]=NF*2.2+T2[0,:,0]
    P[...,0]+=cx-OX;P[...,2]+=cz-OZ;K=nw+nr;flip=np.cross(P[300,nw+61]-P[300,nw+60],P[301,nw+60]-P[300,nw+60])[1]<0
    for a in range(5):
        i0,i1=a*220,(a+1)*220+1;q=slice(i0,i1);put('glass_funnel',f'drain_{a}',P[q],N[q],C[q],T2[q],grid(i1-i0,K,flip),want=17000,err=.035,light=900)
def sculpt_foot():# the rock the standing wave grew on: seen only from below, where there is no sand any more. Round the grey one of js/deep/mouth.js, a hand wider, and never over the way
    LIST.pop('glass_foot',None);a=V(-math.sqrt(.5),math.sqrt(.5));b=V(a[1],-a[0]);n,m=420,150;th=np.linspace(0,TAU,n+1);k=np.linspace(0,1,m);y=.52-np.r_[np.linspace(.12,.30,12),.30+(15.2-.30)*np.linspace(0,1,m-11)[1:]**1.25];K=np.interp(.52-y,[.12,.30,.55,1.0,1.9,3.7,6.3,10,15.5],[.10,.98,1.13,1.17,1.16,1.22,1.34,1.48,1.66])
    TH,KK=np.meshgrid(th,K,indexing='ij');Y=np.broadcast_to(y,TH.shape);c,d=np.cos(TH),np.sin(TH);e=(abs(c)**4+abs(d)**4)**-.25;t=1.75+(2.15+.12)*KK*c*e;w=-2.38+(1.1+.10)*KK*d*e
    w=np.minimum(w,np.interp(Y,[-3,-1.2,.3],[-1.0,-1.16,-1.22]));X=a[0]*t+b[0]*w;Z=a[1]*t+b[1]*w;P=np.stack([X,Y,Z],-1);N=normals(P);N=N if (N[:,m//2]*(P[:,m//2]-P[:,m//2].mean(0))).sum(1).mean()>0 else -N
    F=Flutes(51,13,1.,.5);ph=(TH/TAU*13+.28*(.5-Y)*.55+.18*rough(P,1.4,52))%13;tt,_,sc=F(ph);am=F.amp[np.floor(ph).astype(int)%13];g1,g2,g3=rough(P,.9,53),rough(P,.3,54),rough(P,.10,55);rk=ss(-5.5,-.5,Y+1.2*g1);q=(-Y*.42+.3*g1-.25*sc)%1;lap=ss(.05,.95,q)**1.8*ss(1,.97,q);dn=ss(.45,-.1,Y);P=P+N*(dn*(.17*(1-sc)*am*(1-.5*rk)+.16*lap+rk*(.08*g2+.035*g3)))[...,None];P[-1]=P[0];N=normals(P);N[0]=N[-1]=N[0]+N[-1];N/=np.linalg.norm(N,axis=-1,keepdims=True);N=N if (N[:,m//2]*(P[:,m//2]-P[:,m//2].mean(0))).sum(1).mean()>0 else -N
    C=np.stack([np.interp(Y,[-9,0],[.4,1]),cl(ss(.78,1,1-sc)*.8+.9*ss(.86,.955,q)*ss(1,.985,q))*(1-.8*rk)*dn,rk*.95,0*Y],-1);T=np.stack([TH/TAU*13*1.1,Y],-1);o=np.cross(P[50,m//2+1]-P[50,m//2],P[51,m//2]-P[50,m//2])@N[50,m//2]<0;put('glass_foot','foot',P,N,C,T,grid(n+1,m,o),want=14000,err=.02,light=900)
if __name__=='__main__':
    import glass_things as G;M_=sys.modules['__main__']
    for w in WANT:
        if w=='bed':sculpt_bed()
        elif w=='funnel':sculpt_funnel()
        elif w=='foot':sculpt_foot()
        else:getattr(G,w)(M_)
    json.dump(LIST,open(OUT+'/pieces.json','w'),indent=1)
