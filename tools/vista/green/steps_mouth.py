# The mouth of the Last Step (read by steps.py): a pipe of black glass that the sea itself has blown. Flutes sweep over its crest and turn down into it, each ends above the crest in a torn claw; on its dry side they stand up like a wave that is about to close over the hole. One spiral of undercut ledges goes down. Outside, rough black rock to the sand.
# x east, z south, 0 the middle of the hole, y 0 the foot: crest half 3.3 x 2.1 m, as before. LIP: how high the sand lies a fifth outside the crest, sixteen points from east over south (tools/vista/steps/land.mjs), here over the foot
HX,HZ=3.3,2.1;LIP=np.array([.04,.03,.05,-.075,-.12,-.17,-.23,-.225,-.18,-.175,-.15,-.085,.04,.08,.09,.08])+.40
def ring(seed,n,cells,th,k2=None):# noise that closes round the ring; k2 the other way
    a=np.random.default_rng(seed).random((cells,64)).astype('f4')*2-1;a=np.vstack([a,a[:2]]);return nd.map_coordinates(a,[(th/(2*np.pi)%1)*cells,(np.broadcast_to(0. if k2 is None else k2,th.shape))%62],order=1,mode='nearest')
def rough(P,cell,seed):
    a=np.random.default_rng(seed).random((48,48,48)).astype('f4')*2-1;return nd.map_coordinates(a,(P/cell+300).reshape(-1,3).T%46,order=1,mode='nearest').reshape(P.shape[:-1])
def mouth():
    nt=960;th=np.linspace(0,2*np.pi,nt+1);so=np.linspace(0,1,64)[:-1];si=np.linspace(0,1,190)**1.35;dep=si*4.45
    lip=np.interp(th/(2*np.pi)*16,np.arange(17),np.r_[LIP,LIP[0]]);lip=nd.gaussian_filter1d(lip,20,mode='wrap')
    big=ss(75,12,abs((np.degrees(th)-52+180)%360-180))# the dry side
    wob=th+.075*np.sin(3*th+1.)+.05*np.sin(5*th+2.3);NF=15;f0=wob/(2*np.pi)*NF
    def flute(ph):t=ph%1;k=np.floor(ph)%NF;return t,k
    amp=np.random.default_rng(4).uniform(.65,1.25,NF+1);amp[NF]=amp[0]
    t0,k0=flute(f0);claw=ss(0,.86,t0)**1.25*ss(1.,.90,t0);a0=amp[k0.astype(int)];up=big*(.14+.44*claw*a0)+.045*claw*a0;crest=.455+up
    # inside. d metres under the crest
    T,Dp=np.meshgrid(th,dep);turn=1.9*(1-np.exp(-Dp/.9))+.35*Dp;ph=np.broadcast_to(f0,T.shape)+turn*1.25;t,k=flute(ph);am=amp[k.astype(int)];n1=ring(1,nt,26,T,Dp*2.2);n2=ring(2,nt,90,T,Dp*7)
    base=np.interp(Dp,[0,.12,.35,.7,1.2,2,3.2,4.5],[1.0,.965,.90,.835,.79,.745,.70,.66]);scal=np.maximum(0,np.sin(np.pi*t**.82))**.62;f2=ph*4+.3*np.sin(ph*2.1);s2=abs(np.sin(np.pi*f2))**.9
    in_=.19*am*(1-scal)*np.interp(Dp,[0,.1,.6,2,4.5],[.35,.85,1.,.6,.3])+.030*(1-s2)*np.exp(-Dp/2)
    sp=Dp/1.05-T/(2*np.pi)-.30+.045*ring(7,nt,9,T)+.035*(1-scal);q=sp%1;ledge=.27*ss(.15,.96,q)**2.2*ss(1.0,.975,q)*ss(.12,.5,Dp)*(1+.10*n2);in_=nd.gaussian_filter(in_+ledge,(1.3,1.6),mode=("nearest","wrap"))+.012*n1+.003*n2
    curl=.17*(up/.5)[None]*np.exp(-Dp/.16);rho=base-(in_+curl)/2.55;Yi=crest[None]-Dp-.05*ledge/.2
    # outside, from under the sand up to the crest
    T2,S=np.meshgrid(th,so);fing=ring(5,nt,34,T2)*.06+ring(6,nt,11,T2)*.05;r0=np.interp(S,[0,.3,.62,.84,1],[1.56,1.25,1.125,1.06,1.0]);r=r0+fing*np.interp(S,[0,.3,.6,.9,1],[0,.8,1,.3,0]);lp=lip[None];h1=np.maximum(lp+.05,.40)
    Yo=np.where(S<.3,lp-.62+(.40)*S/.3,np.where(S<.62,lp-.22+(h1-lp+.22)*ss(.3,.62,S),h1+(crest[None]-h1)*np.maximum(0,(S-.62)/.38)**1.15));r=r-(.17*(up/.5)[None]/2.55)*ss(.72,1,S)
    X=np.vstack([np.cos(T2)*HX*r,np.cos(T)*HX*rho]);Z=np.vstack([np.sin(T2)*HZ*r,np.sin(T)*HZ*rho]);Y=np.vstack([Yo,Yi]);P=np.stack([X,Y,Z],2)
    def normals(P):
        a=np.gradient(P,axis=0);b=np.empty_like(P);b[:,1:-1]=P[:,2:]-P[:,:-2];b[:,0]=b[:,-1]=P[:,1]-P[:,-2];N=np.cross(a,b);return N/np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9)
    N=normals(P);N*=np.sign(N[10,:,1].mean());no=len(so);rock=np.vstack([ss(1.02,.80,S),np.repeat(ss(.16,0,Dp[:,:1]),nt+1,1)*.55])
    g1,g2,g3=rough(P,.34,1),rough(P,.11,2),rough(P,.045,3);chip=abs(rough(P,.23,5));pit=ss(.35,.62,rough(P,.085,6))
    P=P+N*((rock*(.055*g1+.028*g2+.012*g3+.05*(chip-.35)-.035*pit))+(1-rock)*.004*g1)[...,None];P[:,-1]=P[:,0];N=normals(P);N*=np.sign(N[10,:,1].mean())
    # colour. Glass is black; where an edge is thin the light goes through it, and every edge the sea has ground is pale
    edge=np.vstack([ss(.55,1,S)*claw[None]*.5,ss(.78,1.,1-scal)*np.exp(-Dp/1.4)+.9*ss(.86,.965,q)*ss(1.0,.985,q)*ss(.1,.42,Dp)*np.exp(-Dp/1.8)]);edge=cl(edge+ss(.10,.0,np.vstack([np.full_like(S,9),Dp]))*.55)
    groove=np.vstack([1-.5*pit[:no]-.25*ss(0,-.5,g1[:no]),.45+.55*np.maximum(1-scal,.55)*(1-.5*ss(.30,.0,q)*ss(.42,.7,Dp))]);glass=V(.030,.036,.045);rk=V(.078,.076,.076)
    C=(glass*(1-rock[...,None])+rk*(1+.35*g2+.25*g1)[...,None]*rock[...,None])*groove[...,None];C=C+V(.25,.30,.35)*(edge*(.75+.35*g2))[...,None];salt=ss(.15,.6,g1+.5*g3+.5*(N[...,1]-.6))*np.vstack([ss(.60,.72,S)*ss(1.,.9,S),0*Dp])*.50;C=C*(1-salt[...,None])+V(.66,.65,.62)*salt[...,None]
    C[:,-1]=C[:,0];arc=np.cumsum(np.r_[0,np.linalg.norm(np.diff(P,axis=0),axis=2).mean(1)])[:,None];tw=np.vstack([np.zeros_like(S),turn*1.25/NF*16]);U=np.stack([np.broadcast_to(th/(2*np.pi)*16,Y.shape)+tw,np.broadcast_to(arc/1.25,Y.shape)],2)
    R,K=Y.shape;i=np.arange(R*K).reshape(R,K);a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel();I=np.concatenate([np.stack([a,b,c],1),np.stack([b,d,c],1)]);P,N,C,U=P.reshape(-1,3),N.reshape(-1,3),C.reshape(-1,3),U.reshape(-1,2);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])
    if (f*N[I].sum(1)).sum()<0:I=I[:,::-1]
    r=np.random.default_rng(12);hole=lambda c:np.hypot(c[:,0]/HX,c[:,2]/HZ);n=rough(P,.5,9)+.4*rough(P,.2,10);out=[(P,N,np.minimum(C,1),I)]
    out+=crust(P,N,I,None,n,lambda y:ss(.1,.2,y)*ss(1.05,.75,y),330,r,(.022,.050),lim=lambda c:ss(1.20,1.14,hole(c))*ss(.955,.99,hole(c)))
    out+=weeds(P,np.where(N[:,1:2]>-2,N,N),I,lambda y:ss(.12,.3,y),60,r,lim=lambda c:ss(1.16,1.1,hole(c))*ss(.93,.98,hole(c))*ss(.2,-.5,c[:,0]/HX),L=(.14,.34))
    U.astype('<f4').tofile(f'{OUT}/laststep.uv');save('laststep',out)
def pictures():# the grain of both: pale stone with its crystals, and glass that has run
    W=os.environ.get('WORKS','A:/ProjectBlessed/tmp/agent188/works');lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4);srgb=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,0)**(1/2.4)-.055);r=np.random.default_rng(2);S=1024
    E=lin(np.asarray(Image.open(W+'/split_c.png').convert('RGB').resize((S,S)),float)/255);n=lambda s:(lambda g:g/g.std())(nd.gaussian_filter(r.standard_normal((S,S)),s,mode='wrap'));l=E.mean(2,keepdims=True);E=(E/E.mean((0,1)))**.9;g1,g2=n(1.6),n(3.2);E=E*(1+.045*n(.8)-.20*ss(1.1,2.0,g1)+.10*ss(1.0,1.9,g2))[...,None];E*=.63/E.mean();Image.fromarray((srgb(cl(E))*255).round().astype('u1')).save(OUT+'/stone_c.png')
    a=np.asarray(Image.open(W+'/split_n.png').convert('RGB').resize((S,S)),float)/127.5-1;h=.9*ss(1.1,2.,g1);a[...,0]+=(np.roll(h,-1,1)-np.roll(h,1,1))*.30;a[...,1]-=(np.roll(h,-1,0)-np.roll(h,1,0))*.30;a/=np.linalg.norm(a,axis=2,keepdims=True);Image.fromarray(((a*.5+.5)*255).round().astype('u1')).save(OUT+'/stone_n.png')
    f=lambda sy,sx:(lambda g:g/g.std())(nd.gaussian_filter(r.standard_normal((S,S)),(sy,sx),mode='wrap'));h=.5*f(70,2.2)+.35*f(40,6)+.25*f(160,14);G=.55*(1+.16*h+.05*n(.8));G=np.stack([G*.97,G,G*1.03],2);Image.fromarray((srgb(cl(G))*255).round().astype('u1')).save(OUT+'/glass_c.png')
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.16;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.16;a=np.stack([-gx,gy,np.ones_like(h)],2);a/=np.linalg.norm(a,axis=2,keepdims=True);Image.fromarray(((a*.5+.5)*255).round().astype('u1')).save(OUT+'/glass_n.png')
