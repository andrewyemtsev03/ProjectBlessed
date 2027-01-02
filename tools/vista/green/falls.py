# THE WHITE FALLS: the ledge the river goes over with its shelves, boulders, banks, and the crust of the warm stones.   python falls.py <out folder> <plain folder> [pictures|names]      then works.mjs
#   0 is the WATER in every piece (falls_lip: the water above the fall). The water runs toward +z; banks have their land at -x, their water at +x. Every sheet closes by running down into the ground or under the water: no cut-outs. Pictures: art/falls-*, the land's own ground (assets/world/grounds.avif)
import sys,os
me1=os.path.dirname(os.path.abspath(__file__));want1=sys.argv[3:];sys.argv=[os.path.join(me1,'ford.py'),sys.argv[1],sys.argv[2],'-'];exec(open(os.path.join(me1,'ford.py'),encoding='utf8').read())
def square(i,f='grounds.avif'):S=Image.open(os.path.join(me1,'../../../game/vista/assets/world',f)).convert('RGB');n=S.width;return np.asarray(S.crop((0,i*n,n,i*n+n)).resize((1024,1024),Image.LANCZOS),'f4')/255
def pictures():
    R=square1(pic('falls-rock'));put('fallrock',tone(R,.80,1.12,(1.,1.,.98)),2.4);put('bankearth',tone(square1(pic('falls-earth')),.85,1.05,(.98,1.,1.)),2.8);put('driftbark',tone(square1(pic('falls-bark')),.9,1.05),2.8)
    put('sinter',tone(square1(pic('falls-crust')),.8,1.0),2.6)
    for i,k in((4,'litter'),(5,'shingle')):N=square(i,'groundsn.avif');write(k,square(i),np.ones((1024,1024)),(N[...,0]*2-1)*1.1,(N[...,1]*2-1)*1.1)
# --- hands
def vn(x,z,cell,seed):
    x,z=np.broadcast_arrays(np.asarray(x,float)/cell+37.3,np.asarray(z,float)/cell+91.7);T=rnd(seed).random((257,257));i,j=np.floor(x).astype(int),np.floor(z).astype(int);a,b=x-i,z-j;a,b=a*a*(3-2*a),b*b*(3-2*b);g=lambda p,q:T[(i+p)%257,(j+q)%257];return(g(0,0)*(1-a)+g(1,0)*a)*(1-b)+(g(0,1)*(1-a)+g(1,1)*a)*b
def fbm(x,z,cell,seed):return(vn(x,z,cell,seed)*.55+vn(x,z,cell/2,seed+1)*.28+vn(x,z,cell/4,seed+2)*.17)*2-1
bell=lambda x,w:np.exp(-(x/w)**2)
def joints(x,seed,lo,hi,soft=.10):# blocks side by side: a step where one ends, -1 to 1
    R=rnd(seed);o=np.zeros_like(x);a=-60.;v=R.uniform(-1,1)
    o+=v
    while a<60:
        a+=R.uniform(lo,hi);w=R.uniform(-1,1);o+=(w-v)*sm(a-soft,a+soft,x);v=w
    return o
def normals(P):
    du=np.gradient(P,axis=0);dv=np.gradient(P,axis=1);N=np.cross(dv,du);return N/(np.linalg.norm(N,axis=-1,keepdims=True)+1e-9)
def sheet(node,skin,P,U,col,flip=False,keep=None):# a closed cloth of stone; its outside is where `flip` says
    a,b=P.shape[:2];N=normals(P)*(-1 if flip else 1);o=(np.arange(a-1)[:,None]*b+np.arange(b-1)).ravel();I=np.concatenate([np.stack([o,o+1,o+b],1),np.stack([o+1,o+b+1,o+b],1)])
    if keep is not None:I=I[keep.ravel()[I].any(1)]
    T=P.reshape(-1,3)[I];I=I[np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)>1e-7];u,inv=np.unique(I,return_inverse=True);f=lambda q,k:np.asarray(q).reshape(-1,k)[u]
    return part(node,skin,f(P,3),f(N,3),f(U,2),inv.reshape(-1,3),f(np.broadcast_to(col,P.shape),3))
def profile(C,n,soft=2):# C[k,nx,2]: corners of the cut, out and up; n[k-1]: fields between them. Rounded, as water leaves it
    S=[]
    for i,m in enumerate(n):t=(np.arange(m)/m)[:,None,None];S.append(C[i]*(1-t)+C[i+1]*t)
    S=np.concatenate(S+[C[-1:]])
    for _ in range(soft):S[1:-1]=(S[:-2]+2*S[1:-1]+S[2:])/4
    return S
def mossy(col,N,Y,X,Z,seed,lo,amount=1.):# on what looks up and stands out of the water
    k=sm(.55,.9,N[...,1])*sm(.0,.5,fbm(X,Z,.9,seed)+.25)*sm(lo,lo+.18,Y)*amount;return col*(1-k[...,None]*(1-np.array([.72,.92,.42])))
def damp(Y,X,Z,lo=0.,hi=.22):# 1 under water and a hand above it
    return 1-sm(lo,lo+hi,Y+.05*fbm(X,Z,.7,77))
def rrock(R,size,shape=(1.,.62,.8),k=4,wl=None,moss=.8,foot=0.,cuts=7,node='stones',skin='fallrock',tone_=1.):# rolled and worn: a round body, a few flat faces, no edge left. Its middle at 0
    if k not in BALL:BALL[k]=ball(k)
    V_,T=BALL[k];n=unit(R.normal(size=(cuts,3)));d=R.uniform(.60,.92,cuts);e=9;q=cl((V_@n.T)/d,.02,9);r=np.minimum((1+(q**e).sum(1))**(-1/e)*1.0,1.);s=int(R.integers(1e6))
    for w,a in((1.1,.13),(.45,.05),(.17,.018)):r=r*(1+a*(fbm(V_[:,0]+V_[:,1]*.7+5,V_[:,2]-V_[:,1]*.6,w,s+int(w*90))))
    P=V_*r[:,None]*np.array(shape)*size/2;c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros_like(P)
    for i in range(3):np.add.at(N,T[:,i],c)
    N=unit(N);f=unit(c);ax=abs(f).argmax(1);o=R.uniform(0,1,2);L=[]
    for a,b in((0,(2,1)),(1,(0,2)),(2,(0,1))):
        t=ax==a
        if t.any():u,inv=np.unique(T[t],return_inverse=True);L.append(part(node,skin,P[u],N[u],P[u][:,b]/2.2+o+a*.31,inv.reshape(-1,3),tone_*R.uniform(.95,1.05)))
    return L
def shade(L,wl=0.,moss=.8,seed=5,top=1.08,base=.50,band=True,under=None):# at their place: dark and slick in the water, green at its edge, pale and mossy above
    for p in L:
        P,N=p['P'].astype(float),p['N'];X,Y,Z=P.T;w=damp(Y-wl,X,Z,.02,.26);c=(top+(base-top)*w)[:,None]*np.ones(3)
        if band:c=c*(1-(bell(Y-wl-.07,.10)*.8)[:,None]*(1-np.array([.70,.86,.46])))
        c=mossy(c,N,Y-wl,X,Z,seed,.18,moss);c=c*(.62+.38*sm(-.75,.15,N[:,1]))[:,None];p['C']=(p['C']*c).astype('f4')
    return L
def put_at(L,R,x,y,z,tilt=.12,turn=None):M=rot('y',R.uniform(0,6.28) if turn is None else turn)@rot('x',R.normal()*tilt)@rot('z',R.normal()*tilt);return[move(p,M,(x,y,z)) for p in L]
def brock(R,x,z,top,dx,dz,foot=-8.2,turn=0.,K=44):# a block of the same beds, squared by its joints, from the foot up to its level top
    a=np.arange(K+1)/K*2*np.pi;s=int(R.integers(1e5));e=5.5;q=(abs(np.cos(a))**e+abs(np.sin(a))**e)**(-1/e);cx,cz=np.cos(a)*q*dx/2,np.sin(a)*q*dz/2;y=np.r_[np.linspace(foot,top-.22,int((top-foot)/.20)),top-.10,top-.02,top+.01,top+.02,top+.02,top+.02];k=np.r_[np.ones(len(y)-6),.985,.95,.88,.66,.36,0.];Y,A=np.meshgrid(y,a,indexing='ij');X,Z=cx[None]*k[:,None],cz[None]*k[:,None];b=np.floor((Y+.05*np.sin(A*2+s))/.38);h=.5+.5*np.sin(b*12.9898+s);out=(.26*(h-.5)+.22*fbm(np.cos(A)*2+s%7,np.sin(A)*2+Y*.3,1.3,s)+.06*fbm(np.cos(A)*4,np.sin(A)*4+Y*2,.5,s+1)+.05*(Y<top-1)*(top-Y))*(k>.9)[:,None];X=X+np.cos(A)*out;Z=Z+np.sin(A)*out;Y=Y+(k<.99)[:,None]*(.10*fbm(X+s%5,Z,1.2,s+2)+.03*fbm(X,Z,.35,s+3));P=np.stack([X,Y,Z],-1);P[:,-1]=P[:,0];N=normals(P);f=(N[10,0]@V(1,0,0))<0;j=len(y)-5;arc=np.r_[0,np.cumsum(np.hypot(np.diff(cx),np.diff(cz)))];c=np.ones(P.shape)
    L=[sheet('rock','fallrock',P[:j+1],np.stack([np.broadcast_to(arc,Y.shape)[:j+1],Y[:j+1]],-1)/2.9+s%10*.1,c[:j+1],f),sheet('rock','fallrock',P[j:],np.stack([X[j:],Z[j:]],-1)/2.9,c[j:],f)];return[move(p,rot('y',turn),(x,0,z)) for p in L]
# ---- THE FALL
LIP=dict(notch=((-4.6,1.55),(.4,1.8),(5.0,1.35)),s1=-1.9,s2=-3.9,base=-5.8,pour1=((-3.1,1.0),(2.3,1.25),(6.1,.6)),pour2=((-5.0,.9),(-.5,1.3),(3.9,1.0)))
def falls_lip():
    R=rnd(601);H=8.7;x=np.linspace(-H,H,146);q=abs(x)/H;side=sm(.74,1.,q);S1,S2,S3=LIP['s1'],LIP['s2'],LIP['base'];f=lambda c,s:fbm(x,x*0+s*3.7,c,600+s)
    gap=lambda L,soft=.32:np.max([1-sm(w-soft,w+soft,abs(x-c)) for c,w in L],0)
    g0,g1,g2=gap(LIP['notch']),gap(LIP['pour1'],.25),gap(LIP['pour2'],.25);lip=.34*f(5,1)+.44*joints(x,611,1.7,3.6,.10)+.34*(1-g0)-.45*side-.30*g0
    e1=np.maximum(lip+.55,(2.35+.55*f(4.2,2)+.80*joints(x,612,1.9,4.2,.12))*(1-.30*side));e2=np.maximum(e1+.55,(5.0+.6*f(4.6,3)+1.0*joints(x,613,1.8,3.9,.12))*(1-.26*side))
    top=np.where(1,-.36*g0+(.17+.14*f(1.3,4))*(1-g0),0)+side*.16;bed=-.62+side*.66;r1=S1+.10*(1-g1)-.13*g1+.05*f(.8,5)+side*.2;r2=S2+.10*(1-g2)-.13*g2+.05*f(.8,6)+side*.2;t1=S1-.34+side*.25;t2=S2-.34+side*.25;h1=(top+t1)/2+.25*f(1.5,7);h2=(r1+t2)/2+.25*f(1.5,8);h3=(r2+S3)/2+.3*f(1.5,9)
    C=[(lip-5.4,x*0-1.9),(lip-4.5,bed-.12),(lip-2.0,bed),(lip-.9,bed*.45+top*.55),(lip-.25,top),(lip+.06,top-.10),(lip+.10,top-.42),(lip-.42,h1),(lip-.22,t1+.16),(lip+.2,t1),(e1-.65,t1+.03),(e1-.28,r1),(e1,r1-.06),(e1+.07,r1-.36),(e1-.42,h2),(e1-.2,t2+.16),(e1+.2,t2),(e2-.65,t2+.03),(e2-.28,r2),(e2,r2-.06),(e2+.08,r2-.36),(e2-.45,h3),(e2-.20,x*0+S3+.1),(e2+.15,x*0+S3-.7),(e2-.1,x*0+S3-1.7)]
    n=[3,7,5,3,2,2,8,7,3,4,4,2,2,8,7,3,5,4,2,2,8,8,5,5];S=profile(np.array([np.stack(c,-1) for c in C]),n,1);Zb,Yb=S[...,0].T.copy(),S[...,1].T.copy();X=np.repeat(x[:,None],Zb.shape[1],1)
    P=np.stack([X,Yb,Zb],-1);N=-normals(P);N*=1 if N[73,20,1]>0 else -1;out=N.copy();steep=1-sm(.35,.75,abs(N[...,1]))
    # the beds of the rock stand out and draw back one over the other, and break off at the joints
    b=np.floor((Yb+.06*fbm(X,Yb*0,2.5,621))/.36);e=.5+.5*np.sin(b*12.9898+np.floor((X+b*.37)/1.35)*78.233);d=steep*(.30*(e-.5)+.05*fbm(X,Yb*2.2,.55,622))+(1-steep)*(.07*fbm(X,Zb,.9,623)+.028*fbm(X,Zb,.28,624));
    d=d+steep*.03*fbm(X,Yb*3,.2,625);P=P+out*d[...,None];P[...,0]+=.10*fbm(X,Yb+Zb,1.1,626)
    # its two ends: a broken face straight down, in the same beds
    ends=[];T=np.linspace(0,1,26)[1:,None]**1.15
    for i,sg in((0,-1),(-1,1)):
        e_=P[i];yy=np.maximum(S3-1.7+.2*(e_[None,:,1]-S3)/8,e_[None,:,1]-T*8.);far_=np.maximum.accumulate(e_[:,2]);zz=e_[None,:,2]+(far_-e_[:,2])[None]*sm(0,.10,T);b_=np.floor((yy+.10*fbm(zz,zz*0,2.2,641))/.36);k_=.5+.5*np.sin(b_*12.9898+np.floor((zz+b_*.37)/1.2)*78.233);xx=e_[None,:,0]+sg*(.05+.18*T+sm(0,.06,T)*(.44*(k_-.5)+.28*fbm(zz,yy,1.5,642)+.10*fbm(zz,yy*2,.5,643)));ends.append(np.stack([xx,yy,zz],-1))
    m=len(T);P=np.concatenate([ends[0][::-1],P,ends[1]]);j=73+m
    for _ in range(0):P[:,1:-1]=(P[:,:-2]+6*P[:,1:-1]+P[:,2:])/8
    N=normals(P);N*=1 if N[j,20,1]>0 else -1;X=P[...,0];pad=lambda A:np.concatenate([np.repeat(A[:1],m,0),A,np.repeat(A[-1:],m,0)]);g0,g1,g2,steep=map(pad,(g0,g1,g2,steep));steep[:m]=steep[-m:]=1.;drop=np.zeros_like(X);drop[:m]=P[m:m+1,:,1]-P[:m,:,1];drop[-m:]=P[-m-1:-m,:,1]-P[-m:,:,1];Y,Z=P[...,1],P[...,2];seg=np.cumsum([0]+n);k=np.arange(P.shape[1]);zone=lambda a,b:((k>=seg[a])&(k<=seg[b]))
    lev=np.where(k<=seg[6],0.,np.where(k<=seg[13],S1,np.where(k<=seg[20],S2,S3)))[None];wet=damp(Y-lev,X,Z,.0,.20);run=np.zeros_like(X)
    for a,b_,g in((4,10,g0),(11,17,g1),(18,24,g2)):run=np.maximum(run,zone(a,b_)[None]*g[:,None])
    face=steep*.35;wet=np.maximum(wet*(1-steep),np.maximum(run*.95,face));c=(1.02-.52*wet)[...,None]*np.ones(3);c=c*(1-(bell(Y-lev-.06,.09)*(1-steep)*.7)[...,None]*(1-np.array([.72,.88,.5])));c=c*(1-(steep*sm(-.1,.5,fbm(X,Y,1.3,631))*.6)[...,None]*(1-np.array([.70,.86,.48])));c=mossy(c,N,Y-lev,X,Z,632,.16,.9)
    c=c*(.50+.50*sm(-.55,.25,N[...,1]))[...,None];arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[60:120],axis=1),axis=-1).mean(0))]
    L=[sheet('rock','fallrock',P,np.stack([(X+np.r_[-np.ones(m),np.zeros(len(X)-2*m),np.ones(m)][:,None]*drop)/2.9,(Z-np.where(drop>0,Y+drop,Y))/2.9],-1),c,flip=(normals(P)[j,20,1]<0))]
    hz=lambda x0,A:float(np.interp(x0,x,A))
    for x0,o,s in((-7.0,.5,1.5),(-2.6,.7,1.25),(-1.5,1.35,.8),(2.2,.6,1.0),(6.6,.5,1.6),(5.6,1.3,.85)):L+=shade(put_at(rrock(R,s,k=3),R,x0,S3-.02,hz(x0,e2)+o,.2),S3,.8,int(s*100))
    # the end toward the eye stands in squared blocks, each down to the foot, so that it is firm where the shore drops away
    for x0,z0,t_,dx,dz,tu in((9.0,-4.3,.16,1.9,2.3,.05),(9.25,-1.75,.40,2.3,2.7,-.06),(8.9,.25,-.30,2.0,1.5,.04),(9.15,1.75,-1.52,2.2,1.9,-.05),(8.8,3.35,-2.75,1.9,1.6,.08),(9.2,4.75,-3.55,2.1,1.8,-.04),(8.7,6.1,-4.9,2.0,1.5,.10),(10.6,-2.7,-1.0,1.7,3.7,.04),(10.95,.25,-2.7,2.1,1.9,-.17),(10.45,2.75,-3.1,1.6,3.2,.09),(11.2,4.6,-4.9,1.5,1.5,.32)):L+=shade(brock(R,x0,z0,t_,dx,dz,turn=tu),S3,.9,int(t_*-50)+60,.90,.45)
    for x0,z0,s in((11.3,5.9,1.3),(9.9,7.0,1.5),(7.9,7.2,1.0),(12.0,3.6,1.2),(12.1,1.0,1.0)):L+=shade(put_at(rrock(R,s,k=3),R,x0,S3+.05,z0,.2),S3,.8,int(s*90))
    write_model('falls_lip',L);o={}
    o['pour']=[dict(lip=[c_,-.30,round(hz(c_,lip)+.05,2)],half=w,down=S1) for c_,w in LIP['notch']]+[dict(lip=[c_,round(S1-.08,2),round(hz(c_,e1)+.05,2)],half=w,down=S2) for c_,w in LIP['pour1']]+[dict(lip=[c_,round(S2-.08,2),round(hz(c_,e2)+.05,2)],half=w,down=S3) for c_,w in LIP['pour2']]
    o['pools']=[dict(y=lv,line=[[x0,round(hz(x0,a)+.15,2),round(hz(x0,b_)-.25,2)] for x0 in(-6.5,-5,-3.5,-2,-.5,1,2.5,4,5.5,6.8)]) for lv,a,b_ in((S1,lip,e1),(S2,e1,e2))];[json.dump(o,open(q,'w')) for q in(f'{OUT}/falls_lip_water.json',os.path.join(me1,'falls_lip_water.json'))]
# ---- IN THE WATER
def falls_boulders():
    R=rnd(641);L=[]
    for x,z,s,sh,y,k in((-.9,-.7,2.7,(1,.66,.82),.18,4),(.95,.10,2.0,(1,.80,.85),.16,4),(-.55,.95,1.5,(1,.60,.9),.02,4),(-2.15,.35,1.35,(1,.7,.8),.05,3),(.62,-1.35,1.25,(1,.8,.8),.05,3),(1.75,1.15,1.0,(1,.7,.8),.0,3),(-1.45,1.55,.8,(1,.7,.8),.0,3),(.55,1.55,.66,(1,.6,.8),-.02,3),(2.75,-.7,.7,(1,.6,.9),-.03,3),(-2.5,-.85,.6,(1,.6,.9),-.03,3)):L+=shade(put_at(rrock(R,s,sh,k),R,x,y,z,.16),0,1.,int(s*100),1.0,.48)
    write_model('falls_boulders',L)
def falls_split():
    R=rnd(651);L=[]
    def blade(x0,z0,l,w,h,turn,seed):# a worn rib of rock: blunt nose upstream, its back falls off into a tail under the water
        nu,nv=73,41;t=np.linspace(0,1,nu)[:,None];a=np.linspace(-1,1,nv)[None]*np.pi*.5;t,a=np.broadcast_arrays(t,a);half=w*.5*np.minimum(np.sqrt(cl(t/.16)*(2-cl(t/.16))),1)*(1-sm(.28,1,t)*.93);hh=(h+.75)*np.minimum(np.sqrt(cl(t/.10)*(2-cl(t/.10))),1)*(1-.80*sm(.16,.95,t))
        X=np.sin(a)*half*(1+.18*np.cos(a)**2);Y=-.75+np.cos(a)**.75*hh;Z=(t-.25)*l-.18*np.cos(a)*(1-t)**4;X=X+.22*w*np.sin(t*3.0+seed)*t;P=np.stack([X,Y,Z],-1);N=normals(P);N*=np.sign(N[20,20,1]);b=np.floor((Y-.25*X+Z*.06)/.21);d=.12*np.sin(b*12.9898+seed)*w*.5*sm(.03,.2,t)+.16*fbm(X+seed,Z+Y,.9,seed)*w*.5+.05*fbm(X+seed,Z+Y*1.3,.3,seed+4);P=P+N*(d*sm(0,.05,t)*sm(1,.9,t))[...,None];N=normals(P);N*=np.sign(N[20,20,1])
        p=sheet('stones','fallrock',P,np.stack([Z/2.2+seed*.1,a*w*.5/2.2],-1),1.,flip=normals(P)[20,20,1]<0);L.extend(shade([move(p,rot('y',turn),(x0,0,z0))],0,1.,seed,1.05,.48))
    blade(0,-.4,3.9,1.55,.72,.05,3);blade(1.75,.95,2.5,1.0,.42,-.10,11);blade(-1.65,1.3,2.0,.8,.30,.12,17)
    # gravel the dead water behind them lets fall
    for i in range(52):
        j=int(R.choice(3,p=(.55,.28,.17)));cx,cz,l=((.12,1.7,1.5),(1.65,2.5,1.),(-1.55,2.5,.8))[j];z=cz+abs(R.normal())*l*.7;x=cx+R.normal()*.30*(1-.3*(z-cz)/l);s=R.uniform(.10,.30);L+=shade(put_at(rrock(R,s,k=1 if s<.2 else 2,cuts=4),R,x,-.16-.05*(z-cz)+s*.1,z,.3),0,0.,7,1.1,.62)
    write_model('falls_split',L)
# ---- BANKS: 0 the water, land at -x
def strip(n,l):return np.linspace(-l/2,l/2,n)
def along(C,n,z,soft=2):# the cut C[k](z)=(x,y), carried along z
    S=profile(np.array([np.stack(np.broadcast_arrays(a,b),-1) for a,b in C]),n,soft);X,Y=S[...,0].T.copy(),S[...,1].T.copy();return X,Y,np.repeat(z[:,None],X.shape[1],1)
def orient(P,i,j):return normals(P)[i,j,1]<0
def bank_undercut():
    R=rnd(661);l=8.6;z=strip(112,l);q=abs(z)/(l/2);end=sm(.60,1.,q);f=lambda c,s:fbm(z,z*0+s*3.1,c,660+s);e=.10+.45*f(3.2,1)+.13*joints(z,662,.5,1.3,.12)-1.15*end**1.5;h=(.78+.16*f(2.4,2))*(1-end)+.02;u=(.62+.18*f(1.6,3))*(1-end)+.03
    C=[(e-3.0-.4*f(2,4),-.30+0*z),(e-2.3,.10*(1-end)-.10*end),(e-1.2,h*.72),(e-.35,h*.98),(e-.02,h*.95),(e+.10,h-.14),(e-.08,h-.28*(1-end*.8)),(e-u*.8,h*.42),(e-u,.05+0*z),(e-u*.75,-.22+0*z),(e+.25,-.42+0*z),(e+1.1,-.62+0*z),(e+1.3,-.95+0*z)];n=[3,6,6,4,3,3,6,5,4,5,4,2];X,Y,Z=along(C,n,z);seg=np.cumsum([0]+n);P=np.stack([X,Y,Z],-1);o=orient(P,56,12);N=normals(P)*(-1 if o else 1);k=np.arange(X.shape[1])[None];soil=(k>=seg[4])&(k<=seg[10]);P=P+N*((.055*fbm(X+Y*.7,Z,.5,663)+.022*fbm(X+Y,Z,.17,664))*(1-.5*soil)+soil*.07*fbm(Z,Y*3,.35,665))[...,None];N=normals(P)*(-1 if o else 1);w=damp(Y,X,Z,-.02,.18);c=(1.05-.45*w)[...,None]*np.ones(3)*(.45+.55*sm(-.6,.3,N[...,1]))[...,None];c2=mossy(c,N,Y,X,Z,666,.1,.85);arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[30:80],axis=1),axis=-1).mean(0))];i,j=seg[5],seg[9];L=[sheet('land','litter',P[:,:i+1],np.stack([P[:,:i+1,0],Z[:,:i+1]],-1)/4,c2[:,:i+1],o),sheet('land','bankearth',P[:,i:j+2],np.stack([Z[:,i:j+2]/1.5,-np.broadcast_to(arc[i:j+2],Z[:,i:j+2].shape)/1.5],-1),c[:,i:j+2]*1.05,o),sheet('land','shingle',P[:,j+1:],np.stack([P[:,j+1:,0],Z[:,j+1:]],-1)/3,c[:,j+1:],o)]
    E=lambda z0,A:float(np.interp(z0,z,A))
    def gy(x_,z_):i=int(cl(np.searchsorted(z,z_),0,len(z)-1));return float(np.interp(x_,X[i][:seg[4]],P[i,:seg[4],1]))
    def root(z0,r,reach,dz,back=.5,fork=2,sk=0.):
        x=E(z0,e);y=E(z0,h);W=[(x-back,gy(x-back,z0-dz*.3-sk*back)-r*1.9,z0-dz*.3-sk*back),(x-back*.72,gy(x-back*.72,z0-sk*back*.9)+r*.10,z0-sk*back*.9+.10*math.sin(z0*9)),(x-back*.4,gy(x-back*.4,z0-sk*back*.35)+r*.30,z0-dz*.12-sk*back*.35-.08*math.sin(z0*9)),(x+.06,y+r*.2,z0),(x+.16+reach*.2,y*.55,z0+dz*.25),(x+.12+reach*.55,.06,z0+dz*.5),(x+.2+reach*.9,-.22,z0+dz+.1),(x+.2+reach,-.5,z0+dz*1.3+.25)];C_=spline(W,.07);C_+=np.cumsum(R.normal(size=C_.shape)*.007,0);t=np.linspace(0,1,len(C_));L.append(tube('roots','driftbark',C_,r*(1.1-.75*t)*(1+.12*np.sin(t*25+z0)),K=9 if r>.05 else 6,turn=1.2,col=1.,uk=max(.12,r*5)))
        for _ in range(fork):
            i_=int(len(C_)*R.uniform(.35,.7));p=C_[i_];d=V(R.uniform(-.05,.35),-.25,R.uniform(-.45,.55));D=spline([p,p+d*.5+V(.05,-.02,0),p+d+V(.08,-.25,.05),p+d*1.3+V(.1,-.62,.15)],.08);L.append(tube('roots','driftbark',D,np.linspace(r*.5,r*.12,len(D)),K=5,turn=1.,uk=.15))
    for z0,r,a,d,b_,sk in((-2.9,.04,.25,.3,.5,.9),(-2.35,.12,.6,.5,1.9,-.55),(-2.1,.05,.3,.15,.5,.6),(-1.3,.065,.4,-.3,1.1,.8),(-.35,.16,.8,.75,2.1,.45),(-.12,.06,.35,-.25,.7,-1.1),(.25,.04,.25,.25,.4,.2),(1.15,.09,.45,.5,1.2,-.9),(1.3,.04,.25,-.3,.5,.9),(2.25,.125,.6,.3,1.7,.75),(2.75,.05,.3,.35,.6,-.5)):root(z0,r,a,d,b_,3 if r>.07 else 1,sk)
    for x0,z0,x1,z1,r in((-1.55,-2.6,-.55,-1.2,.05),(-1.7,.15,-.5,1.0,.06),(-1.25,1.9,-.45,.9,.04),(-1.9,-.9,-1.0,-1.9,.045)):# and what runs across under the leaves
        C_=even(np.array([(x0,0,z0),((x0+x1)/2+.12,0,(z0+z1)/2-.1),(x1,0,z1)]),.1);C_=smooth(C_,3);hh=lambda x_,z_:float(np.interp(x_,X[int(np.searchsorted(z,z_))][:seg[4]],P[int(np.searchsorted(z,z_)),:seg[4],1]));t=np.linspace(0,1,len(C_));C_[:,1]=[hh(q[0],q[2]) for q in C_];C_[:,1]+=r*(.55*np.sin(t*np.pi*2.5+.4)-.1);L.append(tube('roots','driftbark',C_,r*(1-.5*t),K=7,turn=1.2,uk=.3))
    for i in range(46):# hair roots
        z0=R.uniform(-3.1,3.1);x=E(z0,e)-R.uniform(.02,.25);y=E(z0,h)-R.uniform(.2,.34);m=R.uniform(.25,.75);D=spline([(x,y,z0),(x+.05,y-m*.4,z0+R.normal()*.05),(x+R.normal()*.06+.05,y-m,z0+R.normal()*.10+.04)],.10);L.append(tube('roots','driftbark',D,np.linspace(.013,.004,len(D)),K=4,turn=1.,uk=.1,col=1.1))
    for p in L:
        if p['node']=='roots':Y_=p['P'][:,1];p['C']=(p['C']*(1.15-.55*(1-sm(-.02,.16,Y_)))[:,None]).astype('f4')
    for i in range(16):z0=R.uniform(-3.3,3.3);s=R.uniform(.14,.42);L+=shade(put_at(rrock(R,s,k=2,cuts=5),R,E(z0,e)+R.uniform(.1,1.0),-.28+s*.25,z0,.3),0,0,9,1.05,.55)
    write_model('bank_undercut',L)
def bank_gravel():
    R=rnd(671);l=11.;nz,nx=112,44;z=strip(nz,l);q=z/(l/2);w=2.2*(np.maximum(0,1-abs(q)**2.3))**.75+.02;mid=.95*(1-q*q)-.3*q;t=np.linspace(-1,1,nx);T,Q=np.meshgrid(t,q);Z=np.repeat(z[:,None],nx,1);X=mid[:,None]+T*w[:,None]*(1+.10*fbm(Z,T,1.6,672))-.9;d=np.sqrt(np.minimum(1,T**2));H=(.22*np.maximum(0,1-abs(T+.15)**2.2)*(1-.55*sm(-.2,1,Q))*(1-abs(Q)**3));Y=-.17+H*1.7+.05*fbm(X,Z,1.2,673)*(1-d**4)+.018*fbm(X,Z,.3,674)-.18*d**6-.20*sm(.85,1,abs(Q));P=np.stack([X,Y,Z],-1);o=orient(P,56,22);we=damp(Y,X,Z,.0,.12);c=(1.04-.42*we)[...,None]*np.ones(3);L=[sheet('gravel','shingle',P,np.stack([X,Z],-1)/3,c,o)];
    def y(x0,z0):i=int(cl(np.searchsorted(z,z0),0,nz-1));return float(np.interp(x0,X[i],Y[i]))
    for i in range(190):# coarse where the water first meets it, fine at its tail
        u=R.random()**1.5;z0=-l*.47+u*l*.86;i_=int(cl(np.searchsorted(z,z0),0,nz-1));x0=X[i_].mean()+R.normal()*w[i_]*.42;s=(.10+.34*R.random()**2.2)*(1.25-.75*u);L+=shade(put_at(rrock(R,s,(1,.52,.78),k=1 if s<.25 else 2,cuts=4),R,x0,y(x0,z0)+s*.10,z0,.15,R.normal()*.5),0,0,int(i),1.35 if i%4 else 1.6,.75,False)
    for x0,z0,s in((-.55,-4.2,.95),(.25,-4.5,.7),(-.9,-3.3,.6),(.75,-3.5,.5)):L+=shade(put_at(rrock(R,s,k=3),R,x0,y(x0,z0)+s*.05,z0,.15),0,.6,int(s*100),1.05,.5)
    for a,b_,r in(((-1.2,.30,-2.3),(.9,.34,.0),.075),((.2,.22,-.6),(.75,.20,1.5),.045)):L+=driftwood(R,a,b_,r,2)
    write_model('bank_gravel',L)
def bank_shelves():
    l=10.4;z=strip(150,l);q=abs(z)/(l/2);end=sm(.68,1.,q);f=lambda c,s:fbm(z,z*0+s*3.3,c,680+s);bay=-1.25*np.cos(z/l*np.pi)**2+.5;e0=bay+.35*f(2.6,1)+.24*joints(z,681,.7,1.8)-1.2*end;y0,y1,y2=.58-.62*end,.30-.36*end,.045-.10*end;a=.95+.35*f(2.2,2)+.26*joints(z,682,.6,1.6);b=1.0+.35*f(2.,3)+.28*joints(z,683,.6,1.7);e1=e0+np.maximum(.25,a*(1-.6*end));e2=e1+np.maximum(.25,b*(1-.6*end))
    C=[(e0-2.4,-.35+0*z),(e0-1.9,y0*.55-.05),(e0-1.0,y0*.96),(e0-.05,y0),(e0+.03,y0-.05),(e0-.13,y0-.17),(e0-.06,y1+.0),(e0+.2,y1-.015),(e1-.05,y1+.01),(e1+.03,y1-.05),(e1-.14,y1-.16),(e1-.06,y2),(e1+.2,y2-.03),(e2-.05,y2+.01),(e2+.04,y2-.06),(e2-.16,y2-.24),(e2+.1,-.50+0*z),(e2+1.,-.62+0*z),(e2+1.3,-1.+0*z)];n=[2,6,8,2,3,3,3,8,2,3,3,3,8,2,4,4,4,2];X,Y,Z=along(C,n,z,1);P=np.stack([X,Y,Z],-1);o=orient(P,75,12);s=-1 if o else 1;N=normals(P)*s;st=1-sm(.3,.7,N[...,1]);P=P+N*((1-st)*(.030*fbm(X,Z,1.1,684)+.016*fbm(X,Z,.3,685)+.02*np.abs(fbm(X,Z,.7,687)))+st*.05*fbm(Z,Y*4,.4,686))[...,None]
    # cracks that run through all of them
    for s_,c0,g in((.30,-2.9,.9),(-.45,.2,1.1),(.2,2.7,.8)):dd=Z-(c0+s_*(X-e0.mean())+.16*fbm(X,X*0,.8,int(c0*10)+690));P[...,1]-=.07*bell(dd,.045)*(1-st)
    N=normals(P)*s;w=damp(P[...,1],X,Z,.02,.20);c=(1.16-.60*w)[...,None]*np.ones(3);c=c*(1-(bell(P[...,1]-.06,.06)*.7)[...,None]*(1-np.array([.74,.88,.5])));c=mossy(c,N,Y,X,Z,688,.22,.9)*(.45+.55*sm(-.4,.35,N[...,1]))[...,None];L=[sheet('rock','fallrock',P,np.stack([Z/2.9,X/2.9+Y*.3],-1),c,o)];R=rnd(689);E=lambda z0,A:float(np.interp(z0,z,A))
    for z0,A,d,y_,s0 in((-3.2,e1,-.5,.34,.42),(-2.8,e1,-.25,.33,.24),(1.9,e0,-.5,.62,.55),(3.4,e2,.2,-.1,.8),(-3.9,e2,.35,-.15,1.0),(.6,e2,.6,-.25,.6),(.1,e2,-.4,.08,.22)):L+=shade(put_at(rrock(R,s0,k=3),R,E(z0,A)+d,y_,z0,.15),0,.7,int(s0*99),1.1,.5)
    write_model('bank_shelves',L)
def bank_trunk():
    R=rnd(691);W=[(-3.5,1.02,-1.0),(-2.2,.86,-.7),(-.6,.62,.05),(1.2,.36,.35),(3.1,.16,1.35),(4.9,-.06,2.15),(6.4,-.42,3.2)];C=spline(W,.14);t=np.linspace(0,1,len(C));K=22;rr=(.56-.30*t)*(1+.05*np.sin(t*17)+.07*np.sin(t*9+1))+.20*np.exp(-t/.05);L=[]
    p=tube('wood','driftbark',C,rr,K,1.5,1.,2.);p['U'][:,0]+=.55*np.sin(p['U'][:,1]*.9)+p['U'][:,1]*.13;G=p['P'].reshape(len(C),K+1,3);a=np.arange(K+1)/K*2*np.pi;Cc=C[:,None];d=G-Cc;s=1+.07*np.sin(a*3+t[:,None]*6)+.05*np.sin(a*5-t[:,None]*11)+.05*np.sin(a*9+t[:,None]*4);G=Cc+d*s[...,None];N=normals(G);N=N*np.sign((N*d).sum(-1,keepdims=True));p['P']=G.reshape(-1,3).astype('f4');p['N']=N.reshape(-1,3).astype('f4');L+=[p,part('wood','bankearth',np.vstack([G[0],[C[0]]]),np.broadcast_to(unit(C[0]-C[1]),(K+2,3)),np.vstack([G[0][:,1:],[C[0][1:]]])/1.5,[(k,k+1,K+1) for k in range(K)])]
    # the plate of its roots, torn out of the bank
    o=C[0];ax=unit(C[0]-C[2]);u=unit(np.cross(ax,V(0,1,0)));v=np.cross(u,ax)
    for i in range(22):
        an=i*2.39996+R.normal()*.2;r=R.uniform(.045,.13);ln=R.uniform(.7,1.55);d=u*math.cos(an)+v*math.sin(an);w=[o-ax*.35+d*.22,o+d*.42+ax*.05,o+d*(.42+ln*.45)+ax*R.uniform(.05,.3),o+d*(.42+ln*.8)+ax*R.uniform(-.1,.5)+V(0,-.08,0),o+d*(.42+ln)+ax*R.uniform(-.2,.6)+V(R.normal()*.1,-.22,R.normal()*.1)];D=spline(w,.09);L.append(tube('wood','driftbark',D,r*np.linspace(1.25,.18,len(D))*(1+.1*np.sin(np.arange(len(D))*.9)),K=8,turn=1.3,uk=max(.15,r*5)))
        for _ in range(2):j=int(len(D)*R.uniform(.4,.85));q=D[j];g=d*R.uniform(.1,.35)+ax*R.normal()*.25+V(R.normal()*.2,-.15,R.normal()*.2);L.append(tube('wood','driftbark',spline([q,q+g*.6,q+g*1.2+V(0,-.08,0)],.08),np.linspace(r*.45,.006,len(spline([q,q+g*.6,q+g*1.2+V(0,-.08,0)],.08))),K=5,turn=1.,uk=.15))
    M=rrock(R,1.55,(1,.95,.40),k=3,skin='bankearth',cuts=6);B=np.stack([v,u,ax],1);L+=[move(dict(q,node='wood'),B,o+ax*.10+V(0,-.05,0)) for q in M]
    # limbs: broken off short above, longer under the water, where they still hold it
    for i,(q,dv,ln,r) in enumerate(((.40,(.35,.75,-.75),1.0,.19),(.55,(.45,.55,1.),2.2,.17),(.66,(.7,.30,-.95),2.3,.15),(.74,(.5,.8,.45),.95,.13),(.84,(.7,.10,1.),1.9,.11),(.93,(.8,.25,-.7),1.0,.07))):
        c0=C[int(q*(len(C)-1))];d=unit(V(*dv));D=spline([c0,c0+d*.3,c0+d*ln*.65+V(.08,-.03,.05),c0+d*ln+V(.25,-.20,.16)],.10);rad=np.linspace(r*1.25,r*(.62 if i in(0,3) else .22),len(D));L.append(tube('wood','driftbark',D,rad,K=9,turn=1.3,uk=.5))
        if i in(0,3):# snapped
            e=D[-1];dd=unit(D[-1]-D[-2])
            for _ in range(9):b=unit(R.normal(size=3));b=b-dd*(b@dd);L.append(tube('wood','torn',np.array([e-dd*.05+b*r*.35,e+dd*R.uniform(.05,.2)+b*r*.4]),np.array([.024,.004]),4,.5,1.1))
    for p in L:Y=p['P'][:,1];N=p['N'];w=1-sm(-.02,.14,Y+.03*np.sin(p['P'][:,0]*9));m=sm(.45,.9,N[:,1])*sm(-.1,.35,fbm(p['P'][:,0],p['P'][:,2],.8,695))*(1-w);p['C']=(p['C']*(1.12-.62*w)[:,None]*(1-m[:,None]*(1-np.array([.66,.92,.38])))*(.6+.4*sm(-.8,.2,N[:,1]))[:,None]).astype('f4')
    # what has come down and hangs on its upstream side
    for i in range(26):x=R.uniform(.9,4.9);z0=float(np.interp(x,C[:,0],C[:,2]))-.35-abs(R.normal())*.28;a_=R.normal()*.35;ln=R.uniform(.5,1.5);L+=[tube('wood','timber',even(V((x-ln/2*math.cos(a_),.03+R.random()*.13,z0-ln/2*math.sin(a_)),(x+ln/2*math.cos(a_),.02+R.random()*.12,z0+ln/2*math.sin(a_))),.25),R.uniform(.012,.034),K=5,turn=1.,col=R.uniform(.6,1.))]
    Rk=rnd(697)
    for x0,z0,s in((-1.5,-1.35,.7),(-.7,.75,.55),(.3,-.55,.5)):L+=shade(put_at(rrock(Rk,s,k=3),Rk,x0,.02,z0,.2),0,.7,int(s*99),1.05,.5)
    write_model('bank_trunk',L)
# ---- THE WARM STONES
def terrace(r,lo,hi,n,seed,a,rim=.35):# little basins one under the other: h against the radius, each with a raised rim
    t=cl((r-lo)/(hi-lo))*n;t=t+.42*fbm(np.cos(a)*2.2+seed,np.sin(a)*2.2,1.,seed)*sm(0,.4,t)*sm(n,n-.6,t);i=np.floor(t);f=t-i;return(i+sm(.72,1.,f)-rim*bell(f-.62,.16)*(t<n))/n
PAL=np.array([(.98,.94,.84),(.86,.66,.36),(.74,.40,.10),(.46,.15,.04),(.24,.15,.05),(.10,.13,.06),(.05,.085,.06)])# white crust, straw, ochre, rust, brown, green, what lives in the cold
def mats(v):v=cl(v)*(len(PAL)-1);i=np.minimum(np.floor(v).astype(int),len(PAL)-2);f=sm(.15,.85,v-i)[...,None];return PAL[i]*(1-f)+PAL[i+1]*f
def warm_crust():
    nr,na=46,145;a=np.linspace(0,2*np.pi,na);ro=1+.13*np.sin(a*2+.6)+.07*np.sin(a*3+2)+.05*np.sin(a*5+1)+.035*np.sin(a*9);ro[-1]=ro[0];g=np.r_[np.linspace(.36,.56,4)[:-1],np.linspace(.56,1.55,nr-3)];G,A=np.meshgrid(g,a,indexing='ij');r=G*(1+(ro[None]-1)*sm(.4,1,G));h=terrace(G,.60,1.34,3,701,A);Y=.17-h*.36-.60*sm(1.22,1.55,G)+.034*fbm(np.cos(A)*r*1.,np.sin(A)*r,.24,702)+.016*fbm(np.cos(A)*r,np.sin(A)*r,.08,703);X,Z=np.cos(A)*r,np.sin(A)*r
    Y[:,-1]=Y[:,0];P=np.stack([X,Y,Z],-1);o=orient(P,20,40);v=.03+.45*sm(.16,.03,Y)+.45*sm(.03,-.34,Y)+.10*fbm(X,Z,.45,704)+.05*fbm(X,Z,.12,706);v[:,-1]=v[:,0];N=normals(P)*(-1 if o else 1);c=mats(v)*(.62+.38*sm(.2,.8,N[...,1]))[...,None];L=[sheet('crust','sinter',P,np.stack([X,Z],-1)/.95,c,o)];write_model('warm_crust',L)
def warm_vent():
    R=rnd(711);n=132;x=np.linspace(-2.1,2.1,n);z=np.linspace(-1.9,2.9,150);X,Z=np.meshgrid(x,z,indexing='ij');X=X+.03*fbm(X,Z,.5,720);X0=X+.28*fbm(X,Z,1.6,712);Z0=Z+.28*fbm(X,Z,1.6,717)
    path=.18+.42*np.sin(cl((Z-.1)/2.6)*3.6);run=bell(X0-path,.24+.17*cl(Z/2.5))*sm(-.02,.35,Z);d=np.minimum(np.hypot(X0/1.12,Z0),np.hypot((X0+.82)/.9,(Z0-.62))+.42);d=np.minimum(d,1.40-.62*run*sm(2.75,1.7,Z)*1.+.0);th=np.arctan2(Z0,X0);h=terrace(d,.20,1.36,6,713,th,.45);Y=.50*np.maximum(0,1-h)**1.2+.014;thr=lambda cx,cz,w:np.hypot(X-cx,(Z-cz)*1.15)/w*(1+.16*np.sin(3*np.arctan2(Z-cz,X-cx)+1)+.09*np.sin(5*np.arctan2(Z-cz,X-cx)))
    out=sm(1.18,1.44,d+.10*fbm(X,Z,.4,714));t1,t2=thr(.02,-.04,.21),thr(-.80,.60,.10);Y=Y-.050*run*sm(.2,.5,Z)*(1-out)+(.026*fbm(X,Z,.22,715)+.013*fbm(X,Z,.08,716))*(1-out*.6)+.045*bell(t1-1.25,.28)+.035*bell(t2-1.3,.35);hole=np.maximum(1-sm(.55,1.02,t1),1-sm(.45,1.05,t2));Y=Y*(1-hole)+.055*hole-.16*out
    P=np.stack([X,Y,Z],-1);o=orient(P,66,40);N=normals(P)*(-1 if o else 1);v=.03+.20*sm(.55,1.3,d)+run*(.42+.34*sm(.8,2.7,Z))+.22*(bell(t1-1.0,.2)+bell(t2-1.,.3))+.13*fbm(X,Z,.5,718)+.06*fbm(X,Z,.13,719);c=mats(v)*((1-.95*hole)*(.60+.40*sm(.2,.85,N[...,1])))[...,None];L=[sheet('crust','sinter',P,np.stack([X,Z],-1)/.95,c,o,keep=Y>-.10)]
    for x0,z0,s_ in((-1.35,-.35,.34),(1.15,-.75,.42),(1.30,.35,.22),(-.55,-1.2,.26),(.25,-1.28,.16),(-1.3,1.15,.24),(1.05,1.5,.18),(-.35,1.75,.3)):L+=[dict(p,C=p['C']*np.array([1.05,.98,.84],'f4')) for p in shade(put_at(rrock(R,s_,k=2,cuts=4),R,x0,.03,z0,.2),-.3,.3,int(s_*99))]
    write_model('warm_vent',L)
FALLS=dict(pictures=pictures,falls_lip=falls_lip,falls_boulders=falls_boulders,falls_split=falls_split,bank_undercut=bank_undercut,bank_gravel=bank_gravel,bank_shelves=bank_shelves,bank_trunk=bank_trunk,warm_crust=warm_crust,warm_vent=warm_vent)
for n_,f_ in FALLS.items():
    if not want1 or n_ in want1:f_()
