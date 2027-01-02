# THE STANDING WAVE beside the mouth of the Last Step: a wave of its black glass caught as it closes. It covers him from the eye while the ground changes under him.   python steps_wave.py <out folder>      then node steps_wave.mjs <out folder>
# Its own metres: 0 the middle of the door line, on the floor; +x the way he goes in; +z toward the eye. In the plan: [-1631.8,1325.5], floor .52, turned -135 degrees about y (+z to the north-west). The wall of it stands past z 1.36 and hides him; its crest breaks TOWARD the eye, so the thin lip with light in it, the smooth hollow face and the foot are what one sees. The foot runs out in foam to z 3.3 to 3.9 over the slab (.15 high) and the sand that lie there.
# Nodes: wave (stands above and below), wave_floor (the level floor, also both), wave_end (closes the south-west end, above only: below, the way goes on there)
import sys,os
me3=os.path.dirname(os.path.abspath(__file__));sys.argv=[os.path.join(me3,'steps.py'),sys.argv[1]];exec(open(os.path.join(me3,'steps.py'),encoding='utf8').read())
from scipy.interpolate import PchipInterpolator as Pc
# the middle of its section, foot to lip: how far along it, z, y, half as thick
SPINE=np.array([[0,2.2,-1.5,1.0],[.17,2.18,-.3,.93],[.30,2.12,.7,.83],[.46,1.99,1.9,.74],[.60,1.72,2.85,.62],[.72,1.36,3.5,.47],[.83,.95,3.90,.31],[.92,.54,4.10,.17],[1.,.20,4.08,.07],[1.07,.10,3.90,.05]])
def grid_normals(P):
    a=np.gradient(P,axis=1);b=np.gradient(P,axis=0);N=np.cross(a,b);return N/np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9)
def sheet(path,high,seed,W_,flare,shear=1.15,thick=1.,nu=620,over=1.,ends=(.34,.30)):# path(u): x,z and the way along; high(u): how high of the whole; flare(u): metres its foot and body step out
    r=np.random.default_rng(seed);u=np.linspace(0,1,nu);no,ni=170,110;v=np.r_[np.linspace(0,1,no)**.92,(np.linspace(1,0,ni+1)**.92)[1:]];side=np.r_[np.ones(no),-np.ones(ni)];U,Vv=np.meshgrid(u,v,indexing='ij');S_=side[None]*np.ones_like(U)
    x0,z0,tx,tz,L=path(u);h=high(u)
    # the flutes, no two as wide
    NF=len(W_);w=np.array([x for x,_ in W_],float);am_=np.array([y for _,y in W_],float);w=w/w.sum()*NF;e_=np.r_[0,np.cumsum(w)];E3=np.r_[e_[:-1]-NF,e_[:-1],e_+NF]# W_: how wide each, and how strong
    warp=lambda q:np.interp(q,E3,np.arange(3*NF+1)-NF);amp=am_
    lipph=warp(u*NF+.0);t=lipph%1;k=np.floor(lipph).astype(int)%NF;claw=ss(0,.84,t)**1.35*ss(1.,.93,t)*amp[k];end=.90+.155*np.minimum(claw,1.1)/1.1
    s=Vv*end[:,None];f=lambda c:Pc(SPINE[:,0],SPINE[:,c])(s);cz,cy,T=f(1),f(2),f(3)*thick
    ph=warp(U*NF+shear*(s-.95)+.10*np.sin(s*7+U*9));tt=ph%1;kk=np.floor(ph).astype(int)%NF;am=(amp[kk]*(1-abs(tt-.5))+np.where(tt>.5,amp[(kk+1)%NF],amp[(kk-1)%NF])*abs(tt-.5))*(.45+.75*cl(.5+.9*rough(np.stack([U*3.1,s*1.7,0*s],2),.55,seed+9)));scal=np.maximum(0,np.sin(np.pi*tt**.80))**.58
    # thin and sharp where it ends, above and at both sides
    lipT=(1-np.clip((Vv-.80)/.20,0,1)**2.2);lipT=lipT*(1-.0*claw[:,None]);ea=np.minimum(1,(u*L/ends[0]/3)**.5)*np.minimum(1,((1-u)*L/ends[1]/3)**.5);T=T*np.maximum(lipT,.045)*ea[:,None]
    d1=np.gradient(cz,axis=1);d2=np.gradient(cy,axis=1)*1;d1[:,no:]*=-1;d2[:,no:]*=-1;d1[:,no-1]=d1[:,no-2];d2[:,no-1]=d2[:,no-2];l=np.hypot(d1,d2)+1e-9;nz,ny=d2/l,-d1/l# outward, to the eye
    # the back is made of older waves, each closed over the one before: three torn edges that run across it
    up=ss(.16,.34,s);q=s*2.7+1.5*U+.16*(claw[:,None]*.6+scal*.5)+.10*np.sin(U*11+1);qq=q%1;lap=ss(.05,.93,qq)**1.7*ss(1.,.965,qq)*up*ss(1.,.86,Vv)
    depth=np.interp(s,[0,.2,.4,.7,.9,1],[.25,.5,.9,1.,.75,.4]);fl=(1-scal)*am;fin=abs(np.sin(np.pi*(ph*4+.3*np.sin(ph*2.1))))**.9
    out=np.where(S_>0,.25*fl*depth+.17*lap+.030*(1-fin)*depth*up,.13*fl*depth+.020*(1-fin)*depth)-.06
    out=out*np.minimum(1,T/.16)*ss(.12,.75,ea)[:,None]
    out=nd.gaussian_filter(out,(1.9,1.3),mode='nearest')# no stairs along a ridge that crosses the net aslant
    rho=(T+out);Z=cz+nz*rho*S_;Y=cy+ny*rho*S_
    low=ss(.95,-.15,Y);fing=.16*np.sin(U*NF*2.1+seed)+.13*np.sin(U*NF*4.7+1.3*seed);Z=Z+S_*low*np.where(S_>0,.22+fing,.0)*ea[:,None]
    hh=h[:,None];Y=np.where(Y>0,Y*hh,Y);Z=Z*over+(1-over)*2.2+flare(u)[:,None]
    sweep=-.62*ss(.55,1.05,s)**1.6*(claw*amp[k])[:,None]-.45*ss(.25,1,s)# tips drawn along, the way the flutes lean
    X=x0[:,None]+tx[:,None]*sweep*ea[:,None]+tz[:,None]*Z;ZZ=z0[:,None]+tz[:,None]*sweep*ea[:,None]*1.+np.where(1,-0*Z,0)-(-tx[:,None])*Z
    P=np.stack([X,Y,ZZ],2);N=grid_normals(P);mid=nu//2
    if N[mid,60]@np.array([tz[mid],0,tx[mid]])<0:N=-N
    sg=1 if (np.cross(P[mid,61]-P[mid,60],P[mid+1,60]-P[mid,60])@N[mid,60])>0 else -1
    g1,g2,g3=rough(P,.34,seed),rough(P,.11,seed+1),rough(P,.045,seed+2);pit=ss(.35,.62,rough(P,.085,seed+3));rock=ss(.62,.12,Y+.20*g1+.10*g2)
    P=P+N*((rock*(.060*g1+.030*g2+.012*g3-.035*pit)+(1-rock)*.005*g1)*np.minimum(1,T/.10)*ea[:,None])[...,None];N=grid_normals(P)
    if N[mid,60]@np.array([tz[mid],0,tx[mid]])<0:N=-N
    # glass is black; where it is thin the light goes through, and what the sea has ground is pale
    edge=ss(.80,1.,1-scal)*depth*up*.75+.95*ss(.84,.95,qq)*ss(1.,.985,qq)*up*(S_>0)*ss(1.,.86,Vv)*(.45+.55*am)+.95*ss(.88,1.,Vv)*(.55+.45*claw[:,None])+.5*ss(.30,.0,ea)[:,None]*ss(.2,.6,Y);groove=(.45+.55*np.maximum(1-scal,.5))*(1-.5*pit*rock)
    gl=V(.020,.025,.031)+V(.010,.050,.050)*(ss(.72,1,Vv)*(.5+.5*scal))[...,None];rk=V(.078,.076,.076);C=(gl*(1-rock[...,None])+rk*(1+.35*g2+.25*g1)[...,None]*rock[...,None])*groove[...,None]+V(.125,.158,.172)*(cl(edge)**1.35*(1-rock)*(.75+.35*g2))[...,None]
    C=C*np.where(S_>0,1,.55+.45*ss(.6,1.,Vv))[...,None];salt=ss(.15,.6,g1+.5*g3+.5*(N[...,1]-.3))*ss(.95,.5,Y)*rock*.5;C=C*(1-salt[...,None])+V(.66,.65,.62)*salt[...,None]
    arc=np.cumsum(np.r_[0,np.linalg.norm(np.diff(P,axis=1),axis=2).mean(0)])[None];tex=np.stack([np.broadcast_to((U*L+shear*(s-.95)*L/NF)/1.25,Y.shape),np.broadcast_to(arc/1.25,Y.shape)],2)
    R,K=Y.shape;i=np.arange(R*K).reshape(R,K);a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel();I=np.concatenate([np.stack([a,b,c],1),np.stack([b,d,c],1)]);I=I if sg>0 else I[:,::-1]
    return P.reshape(-1,3),N.reshape(-1,3),np.minimum(C,1).reshape(-1,3),rock.ravel(),tex.reshape(-1,2),I
def put(name,G,on):
    P,N,C,m,T,I=G;np.concatenate([P,N,C,m[:,None],T],1).astype('<f4').tofile(f'{OUT}/{name}.f32');I.astype('<u4').tofile(f'{OUT}/{name}.u32');o=0;J=[]
    for p in on:J.append(p[3]+o);o+=len(p[0])
    (np.concatenate([np.concatenate([p[k] for p in on]) for k in range(3)],1) if on else np.zeros((0,9))).astype('<f4').tofile(f'{OUT}/{name}_on.f32');(np.concatenate(J) if on else np.zeros((0,3))).astype('<u4').tofile(f'{OUT}/{name}_on.u32');print(name,len(I),P.min(0).round(2),P.max(0).round(2))
# ---- the wave itself. It comes toward the eye: a wall that hides him, its crest thrown over toward +z, so that the eye looks on the lip and under it into the hollow. Sections (z,y; whole height 4.45), all with the same points, from the thin foot on the paving up the hollow to the lip (TIP) and over the top down its back to under the sand:
TIP=12
RISE=[(3.3,-.30),(2.95,-.04),(2.60,.16),(2.35,.42),(2.16,.80),(2.02,1.30),(1.90,1.90),(1.80,2.50),(1.72,3.05),(1.66,3.50),(1.62,3.85),(1.58,4.12),(1.52,4.30),(1.46,4.40),(1.38,4.44),(1.28,4.42),(1.18,4.30),(1.10,4.00),(1.07,3.50),(1.12,2.80),(1.24,2.10),(1.33,1.20),(1.36,.0),(1.40,-1.5)]# not broken yet: steep, its crest a blade
CURL=[(3.55,-.30),(3.15,-.04),(2.72,.10),(2.36,.28),(2.05,.62),(1.80,1.15),(1.62,1.80),(1.54,2.45),(1.57,3.02),(1.72,3.45),(1.96,3.72),(2.24,3.78),(2.50,3.62),(2.52,3.74),(2.38,3.98),(2.06,4.26),(1.62,4.43),(1.20,4.40),(.94,3.95),(.98,3.0),(1.20,2.1),(1.33,1.20),(1.36,.0),(1.40,-1.5)]# the barrel
FALL=[(3.60,-.30),(3.25,-.04),(2.84,.08),(2.44,.24),(2.10,.55),(1.84,1.05),(1.66,1.68),(1.58,2.35),(1.62,2.98),(1.84,3.42),(2.20,3.58),(2.58,3.36),(2.84,2.86),(2.90,2.96),(2.80,3.42),(2.44,3.98),(1.84,4.36),(1.28,4.40),(.94,3.95),(.98,3.0),(1.20,2.1),(1.33,1.20),(1.36,.0),(1.40,-1.5)]# the lip on its way down
HIGH=[(-3.85,.03),(-3.45,.17),(-3.0,.46),(-2.5,.88),(-2.05,1.03),(-1.6,1.025),(-.6,1.035),(.4,1.02),(1.3,1.01),(1.95,.985),(2.35,.86),(2.75,.60),(3.1,.34),(3.4,.14),(3.62,.03)]
def tube_(C,r,K=6):
    C=np.asarray(C,float);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;a=np.cross(T,[.3,1,.2]);a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-9;b=np.cross(T,a);t=np.arange(K)/K*2*np.pi;N=a[:,None]*np.cos(t)[None,:,None]+b[:,None]*np.sin(t)[None,:,None];P=C[:,None]+N*np.asarray(r)[:,None,None];n=len(C);I=[]
    for i in range(n-1):
        for k in range(K):q=(k+1)%K;I+=[(i*K+k,i*K+q,(i+1)*K+q),(i*K+k,(i+1)*K+q,(i+1)*K+k)]
    I=np.array(I);P=P.reshape(-1,3);N=N.reshape(-1,3);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);bad=(f*N[I].sum(1)).sum(1)<0;I[bad]=I[bad][:,::-1];return P,N,I
def bead(c,r,d,long):# a drop, drawn out the way it flies
    n=6;t=np.linspace(-1,1,n);w=np.sqrt(np.maximum(1-t*t,0))*(1-.38*t)+.02;return tube_(np.asarray(c)+np.asarray(d)[None]*(t[:,None]*r*long),r*w,5)
def wave():
    nu=640;u=np.linspace(0,1,nu);H=np.array(HIGH);x=H[0,0]+(H[-1,0]-H[0,0])*u;h=np.maximum(Pc(H[:,0],H[:,1])(x),.02);r=np.random.default_rng(31)
    A=[np.array(q,float) for q in(RISE,CURL,FALL)];n=len(CURL);kn=np.arange(n);v=np.unique(np.r_[np.linspace(0,TIP-3,150),np.linspace(TIP-3,TIP+3,120),np.linspace(TIP+3,n-1,120)]);S3=[np.stack([Pc(kn,q[:,c])(v) for c in(0,1)],1) for q in A]
    nz=lambda c,k:rough(np.stack([x,0*x,0*x+k],1)[:,None],c,900+k)[:,0]
    b=cl(ss(-3.0,-.9,x+.25*nz(.9,1)));d=cl(ss(.3,2.5,x+.35*nz(.8,2)));W=np.stack([1-b,b*(1-d),b*d],1);Q=sum(W[:,i,None,None]*S3[i][None] for i in range(3));z,y=Q[...,0],Q[...,1]
    # the lip is torn: reaches out here, hangs back there, no two alike
    tp=np.exp(-((v-TIP-.3)/1.5)**2);lobe=.26*nz(.85,3)+.20*nz(.33,4)+.10*nz(.13,5)
    for c,w_,a in((-1.25,.16,.34),(-.42,.10,.24),(.18,.22,.30),(1.02,.13,.42),(1.62,.09,.30),(2.05,.20,.36)):lobe=lobe+a*np.exp(-((x-c)/w_)**2)*np.where(x<c,1,.8)
    z=z+tp[None]*(lobe*b)[:,None]*.85;y=y-tp[None]*(lobe*b)[:,None]*(.30+.55*d)[:,None]+tp[None]*.05*nz(.5,6)[:,None]
    # the foot runs out over the paving in tongues
    ft=ss(4.6,0,v)[None];tong=(.46*nz(.95,7)+.26*nz(.36,8)+.15*nz(.14,9)+.07*nz(.06,10)+.12)*ss(3.2,2.1,x);tong=nd.gaussian_filter1d(tong,.055/max(1e-6,float(np.mean(abs(np.diff(x))))),mode='nearest')-.95*(1-np.sqrt(1-cl((abs(x+.1)-2.1)/1.72)**2));z=z+ft**1.6*(tong)[:,None]# rounded tongues, and it draws in at both sides
    y=np.where(y>0,y*h[:,None],y);back=1.38;thin=ss(.02,.55,h)[:,None];z=back+(z-back)*(.04+.96*thin);
    # it lies on what is there: a slab .15 high, and to the right of its broken edge the sand
    grd=lambda X,Z:(.150-.0055*X)*ss(.16,-.10,X-(1.3-.9*(Z-2.5))-.10*np.sin(Z*5))+(.008+.07*ss(2.0,2.7,X))*ss(-.10,.16,X-(1.3-.9*(Z-2.5))-.10*np.sin(Z*5));g_=grd(x[:,None],z)*(v<TIP);w=ss(3.4,1.5,v)[None]*(v<TIP);y=(y+g_*ss(5.5,2.5,v)[None])*(1-w)+(g_+np.interp(v,[0,.10,.35,1,2,3],[-.05,.004,.020,.034,.075,.20])[None]*(.35+.65*thin))*w;y=y-.55*ss(.30,.03,h)[:,None];X=np.broadcast_to(x[:,None],z.shape).copy();lean=ss(.3,1.,y/4.45);X=X+(.34*lean*ss(-3.,0,x)[:,None]+.20*tp[None]*b[:,None])*ss(3.5,2.2,x)[:,None]# all of it leans the one way it runs
    P=np.stack([X,y,z],2);N=grid_normals(P);mid=nu//2;jm=int(np.argmin(abs(v-7)));N=N if N[mid,jm,2]>0 else -N;sg=1 if np.cross(P[mid,jm+1]-P[mid,jm],P[mid+1,jm]-P[mid,jm])@N[mid,jm]>0 else -1
    # water that was running when it stopped: long soft swells drawn up the hollow and over the lip, slantwise; on its back a few broad folds
    front=(v<TIP+.3)[None];vv=v[None]*np.ones((nu,1));flow=X*1.0-.16*(vv-6);r3=lambda a,b_,c,k:rough(np.stack([a,b_,0*a+k],2),c,700+k);sw=r3(flow*.9,vv*.07,.42,1);f2=r3(flow*2.2,vv*.10,.30,2);f3=r3(flow*6,vv*.16,.30,3);cal=(1-tp[None])*ss(0,2.5,vv)*thin
    body=np.where(front,.050*sw+.020*f2+.0045*f3,.085*sw+.030*f2+.006*f3)*cal;ch=r3(X*1.6,z*1.6+vv*.1,.30,4);low=ss(.42,.05,y)*front;rim=ss(.9,.0,np.broadcast_to(vv,z.shape))*front
    P=P+N*(body+low*(.022*ch+.014*r3(X*5,z*5,.30,5)+.006*r3(X*14,z*14,.30,12))*ss(.0,1.2,vv))[...,None];N=grid_normals(P);N=N if N[mid,jm,2]>0 else -N
    # black where it is thick; the sun goes through where it is thin, and it is the green of the sea there
    dt=np.where(front,TIP+.3-vv,(vv-TIP-.3)*.80);glow=np.exp(-np.maximum(dt,0)/(.80+.22*sw))*(.35+.65*b[:,None])*(1+.35*f2);crest=np.exp(-((vv-TIP)/1.)**2)*(1-b[:,None])*.55+.5*ss(.5,.12,h)[:,None]*ss(1,3,vv);glow=cl(glow+crest)*ss(.10,.5,y+.2*(h[:,None]<.3))
    under=np.exp(-((vv-8.6)/1.9)**2)*front*(.55+.45*f2)*b[:,None]
    C=V(.012,.018,.024)+V(.05,.27,.25)*(under*.75)[...,None]+V(.30,.86,.74)*(glow**1.7*1.05)[...,None];C=C+V(.62,.80,.76)*(np.exp(-np.maximum(dt,0)/.16)*b[:,None]*(.55+.45*f3)*.55)[...,None]
    # lace of foam drawn up the hollow, thick and white where the foot runs out
    w1=abs(r3(flow*1.5,vv*.34,.34,6));w2=abs(r3(flow*3.1,vv*.62,.34,7));w3=abs(r3(X*5.5,z*5.5+vv*.3,.34,13));lace=cl(ss(.060,.012,w1)*.95+ss(.055,.012,w2)*.65+ss(.06,.01,w3)*.5*ss(4.5,2.,vv))*front;up=ss(6.2,2.0,vv)*.75+ss(3.2,.6,vv)*.6;foam=cl(lace*up+ss(1.6,.5,vv+1.0*ch+.9*r3(X*4,z*4,.3,8)+.6*w3)*front*.95)*ss(.06,.3,h)[:,None];C=C*(1-foam[...,None])+V(.74,.80,.80)*(foam*(.80+.25*f3))[...,None]
    sand=ss(.02,-.25,y)*(~front);C=C*(1-sand[...,None]*.3);R,K=y.shape;rock=(foam>.62).astype(float)*ss(3.0,2.0,vv);arc=np.cumsum(np.r_[0,np.linalg.norm(np.diff(P,axis=1),axis=2).mean(0)])[None]
    tex=np.stack([flow/1.6,np.broadcast_to(arc/1.6,y.shape)],2);i=np.arange(R*K).reshape(R,K);a,b_,c,e=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel();I=np.concatenate([np.stack([a,b_,c],1),np.stack([b_,e,c],1)]);I=I if sg>0 else I[:,::-1]
    G=(P.reshape(-1,3),N.reshape(-1,3),np.clip(C,0,1).reshape(-1,3),rock.ravel(),tex.reshape(-1,2),I)
    # THE SPRAY, stopped as well: threads torn off the lip with a drop at their end, and the drops they have let go; froth along the crest
    on=[];j0=int(np.argmin(abs(v-TIP-.2)));tip=P[:,j0];wt=b*ss(3.1,2.4,x)*(.25+np.maximum(lobe,0)*2.2);wt/=wt.sum();put_=lambda q,c_:on.append((q[0],q[1],np.tile(np.asarray(c_,float)*r.uniform(.82,1.08),(len(q[0]),1)),q[2]));GR,WH=V(.42,.82,.74),V(.80,.88,.87)
    for k in range(46):
        i0=r.choice(nu,p=wt);p=tip[i0]-V(0,.0,.05);l=r.uniform(.12,.62)*r.uniform(.5,1);dr=V(r.normal()*.30+.25,r.uniform(.05,.55)-.7*d[i0],1.);dr/=np.linalg.norm(dr);t=np.linspace(0,1,9);C_=p+dr[None]*(t[:,None]*l)-V(0,1,0)[None]*(t[:,None]**2*l*r.uniform(.15,.5));r0=r.uniform(.010,.030);put_(tube_(C_,r0*np.interp(t,[0,.25,.6,.82,.93,1],[1.5,.7,.35,.55,.95,.12])),GR if r.random()<.5 else WH)
        dd=C_[-1]-C_[-2];dd/=np.linalg.norm(dd)
        for m in range(r.integers(2,9)):q=C_[-1]+dd*r.uniform(.05,.42)+r.normal(size=3)*.085;put_(bead(q,abs(r.normal())*.012+.006,dd,r.uniform(1.1,2.2)),WH if r.random()<.6 else GR)
    for k in range(1100):# froth: small lumps, in crowds, along the edge and a little way up the crest
        i0=r.choice(nu,p=wt);cr=nz(.35,11)[i0]+r.normal()*.25
        if cr<.02:continue
        jj=j0+int(abs(r.normal())*12);p=P[i0,min(jj,K-1)]+N[i0,min(jj,K-1)]*.006+r.normal(size=3)*.016;put_(bead(p,r.uniform(.006,.024),V(0,1,0),.8),WH)
    for k in range(420):# and foam that stands on the foot
        i0=r.integers(60,nu-60);jj=int(r.integers(6,60));p=P[i0,jj]
        if foam[i0,jj]<.45 or p[1]<-.02:continue
        put_(bead(p+V(0,.01,0),r.uniform(.008,.028),V(0,1,0),.6),WH)
    put('wave',G,on)
def wave_end():
    # from behind the wave's own end round to the far side of the floor
    a=np.array([[2.95,1.75],[3.2,1.1],[3.3,.2],[3.15,-.8],[2.75,-1.8]]);W=curve(a,40)
    def path(u):
        l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(W,axis=0),axis=1))];x=np.interp(u*l[-1],l,W[:,0]);z=np.interp(u*l[-1],l,W[:,1]);dx,dz=np.gradient(x),np.gradient(z);q=np.hypot(dx,dz);return x-2.2*(-dz/q),z-2.2*(dx/q),dx/q,-dz/q*1.,l[-1]
    G=sheet(path,lambda u:np.interp(u,[0,.25,.6,1],[.66,.76,.62,.34]),47,[(1.,.18),(1.7,.30),(.7,.12),(1.2,.22)],lambda u:0*u,thick=.62,nu=300,over=.48,ends=(.2,.34));put('wave_end',G,crust(G[0],G[1],G[5],None,rough(G[0],.5,9),lambda y:ss(-.2,0,y)*ss(.7,.3,y),110,np.random.default_rng(5),(.012,.032)))
def floor():# trodden by the sea, level; its edges broken
    nx,nz=230,120;u=np.linspace(-1,1,nx);v=np.linspace(-1,1,nz);A,B=np.meshgrid(u,v,indexing='ij');e=np.maximum(abs(A),abs(B));k=np.minimum(1,e/.86);a,b=A/np.maximum(e,1e-9)*k,B/np.maximum(e,1e-9)*k;X=-.16+a*2.78;Z=.06+b*1.34;dn=ss(.86,1.,e);X=X+np.sign(A)*(abs(A)>=abs(B))*dn*.45;Z=Z+np.sign(B)*(abs(B)>abs(A))*dn*.22;P=np.stack([X,-1.25*dn,Z],2);g1,g2=rough(P,.5,61),rough(P,.14,62);ed=ss(.70,.9,e);P[...,0]+=ed*.16*g1;P[...,2]+=ed*.12*rough(P,.45,63);rip=np.maximum(0,np.sin((X*.86+Z*.5)*9+1.6*g1))**.7;P[...,1]+=-.010-.012*(1-rip)*(1-ed)+.006*g2*(1-ed)-.07*ed*(1-dn)*(.6+.8*g1)
    N=grid_normals(P);N*=np.sign(N[nx//2,nz//2,1]);rock=.25+.75*ed;C=(V(.034,.040,.048)*(1-rock[...,None])+V(.078,.076,.076)*(1+.35*g2)[...,None]*rock[...,None])*(.6+.4*rip)[...,None]+V(.25,.30,.35)*(.10*ss(.8,1,rip)*(1-ed))[...,None];s=ss(.2,.7,g1+.6*g2)*ed*.35;C=C*(1-s[...,None])+V(.66,.62,.54)*s[...,None];i=np.arange(nx*nz).reshape(nx,nz);a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel();I=np.concatenate([np.stack([a,b,c],1),np.stack([b,d,c],1)]);put('wave_floor',(P.reshape(-1,3),N.reshape(-1,3),C.reshape(-1,3),ss(.4,.8,rock).ravel(),np.stack([Z,X],2).reshape(-1,2)/1.25,I),[])
wave();wave_end();floor()
