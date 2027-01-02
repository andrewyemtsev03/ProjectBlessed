# THE CLIMB TO THE BACK OF THE CARVERS' YARD: worn steps cut into the living rock (straight, and bending either way), a sledge ramp with its grooves, rope posts, a fan of tipped spoil.   HERO_MODULES=<folder with node_modules> python climb.py <out folder> <plain folder> [names]      then works.mjs
#   Made as figplain.py makes its stones. Its measures are those of the Long Drag (DRAG in js/wild/dress/slow-west.js, js/slow-rows.js): 45 in 100, a step every .45 m, grooves 1.5 m from the middle, posts 1.55 and .92 m. Skins are the yard's: reef, cut, polish, split, rubble, block.
import sys,os
me4=os.path.dirname(os.path.abspath(__file__));want4=sys.argv[3:];sys.argv=[os.path.join(me4,'figplain.py'),sys.argv[1],sys.argv[2],'-'];exec(open(os.path.join(me4,'figplain.py'),encoding='utf8').read())
EVEN=(1.106,1.139,1.22)# the polished skin brought to the tone of the land's rock: only its gloss and grain change, no edge shows
RISE,TREAD=.204,.45;SLOPE=RISE/TREAD
def sheet_field(F,H):# a height over the ground as a volume
    G=np.stack(np.gradient(H,F.h),0);return (F.Y-H[:,None,:])/np.sqrt(1+np.minimum((G**2).sum(0),9))[:,None,:]
def edge_grass(R,F,H,gr,side,n):# where the rock goes into the ground, in clumps
    i,j=np.where((side>.10)&(abs(H-gr)<.07)&(fbm(*np.broadcast_arrays(F.g[0][:,0,:],F.g[2][:,0,:]),.5,77)>-.05));k=R.integers(0,len(i),n);p=np.stack([F.lo[0]+i[k]*F.h,gr[i[k],j[k]]-.01,F.lo[2]+j[k]*F.h],1);return blades(R,p,np.tile(V(0,1,0),(n,1)),R.uniform(.10,.24,n),8)
def lumps(R,L,n,at_,size,dark=1.):# broken bits that lie on it. at_(i) -> x,y,z or None
    for i in range(n):
        p=at_(i)
        if p is None:continue
        s=size[0]+(size[1]-size[0])*R.random()**2;L.append(move(shard(R,s,R.uniform(.35,.8),dark*R.choice([.80,.90,1.,1.06])),rot('x',R.normal()*.3)@rot('y',R.uniform(0,6.28)),(p[0],p[1]+s*.14,p[2])))
# ---- THE STEPS. 0: the foot of the lowest riser, at its middle, on the ground; he climbs along +x, .204 up every .45 m. Rc: it bends toward +z (or, negative, -z) on that radius
RUN=dict(yard_steps=(0,8,2501),yard_steps_bend=(5.6,10,2511),yard_steps_bend_b=(-5.6,10,2521))
def along(X,Z,Rc):# s: along, u: beside, + toward +z
    if not Rc:return X*1.,Z*1.
    g=np.sign(Rc);r=abs(Rc);z=Z*g;return r*np.arctan2(X,r-z),(r-np.hypot(X,r-z))*g
def steps_run(k):
    Rc,n,sd=RUN[k];R=rnd(sd);S=n*TREAD;e=np.linspace(-.7,S+.8,40);px=[];pz=[]
    for u in(-2.5,2.5):x,z=place(e,u,Rc);px+=[x];pz+=[z]
    lo=(float(np.min(px)),-.75,float(np.min(pz)));hi=(float(np.max(px)),S*SLOPE+.95,float(np.max(pz)));F=Field(lo,hi,.027);X2,Z2=np.broadcast_arrays(F.g[0][:,0,:],F.g[2][:,0,:]);s,u=along(X2,Z2,Rc);f=lambda c,i:fbm(X2,Z2,c,sd+i);rr=R.normal(size=(6,n+6))
    # every nose by itself: how far it stands, how it runs, how deep feet have hollowed it, what has broken out of it
    sn=s+.035*f(.9,1)+.016*f(.25,2);i=np.clip(np.floor(sn/TREAD),-1,n-1).astype(int);j=i+1;wob=.030*rr[0][j]+.020*rr[1][j]*u;q=sn-i*TREAD;y=np.maximum(0,(i+1))*RISE*1.+.010*rr[2][j]
    wear=np.exp(-((u-.10*rr[3][j])/.42)**2);nose=np.exp(-np.maximum(q-wob,0)/.13);top=y-.030*wear-.050*wear*nose+.008*f(.30,3)+.004*f(.09,4)+.018*(q/TREAD-.5)*(i>=0)
    bite=np.zeros_like(s)
    for m in range(n):# a corner gone, here and there
        if R.random()<.75:c=R.choice([-1,1])*R.uniform(.35,.95);w=R.uniform(.12,.30);bite=np.maximum(bite,ss(1.,.72,np.hypot((u-c)/w,(s-m*TREAD-wob)/(w*.55))+.35*f(.12,20+m))*(i==m)*R.uniform(.05,.12))
    low=(i+0)*RISE;riser=ss(.0,.032,q-wob-.03);tread=np.where(i>=0,low+(top-low)*riser,top);tread=tread-bite
    # the rock it is cut into: it stands over the steps on the uphill side (-z), broken in beds, and is gone under the grass on the other
    gr=s.clip(-9,S)*SLOPE;half=.98+.05*f(.7,5)+.03*rr[4][j]*1.;side=abs(u)-half;jt=lambda L,i_:np.round(f(L,i_)*2.2)/2.2
    bank=np.where(u<0,.34+.16*jt(1.1,6)+.06*f(.35,7),.05+.15*jt(.9,8)+.05*f(.35,9));blk=np.floor((s+.3*f(1.2,10))/ .95);bank=bank+.11*np.sin(blk*12.9+np.sign(u)*4)*np.where(u<0,1,.7);crk=np.exp(-((((s+.3*f(1.2,10))/.95)%1-.5)/.03)**2)
    wall=gr+bank-.10*crk-(.95*ss(.35,1.35,side+.22*f(.6,11)))*(.55+np.maximum(bank,0));H=np.where(side>0,tread+(wall-tread)*ss(.0,.06,side),tread)
    ends=np.maximum(ss(-.05,-.50,s+.12*f(.5,12)),ss(S+.15,S+.60,s+.12*f(.5,13)));H=H-ends*1.15
    D=sheet_field(F,H)-.022*F.noise(.28,sd+14)*ss(.0,.2,np.broadcast_to(side[:,None,:],F.X.shape))-.008*F.noise(.11,sd+15);G0=np.broadcast_to((gr)[:,None,:],F.X.shape)
    # no turf on it: it goes under whatever ground it is laid in. Moss on its bank
    mk=ss(.10,.34,f(.55,16)+.5*f(.18,17)+.35*(u<0)-.20)*ss(.04,.16,side)*ss(-.30,.05,H-gr);ms=np.broadcast_to(mk[:,None,:],F.X.shape).astype('f4');D=D-ms*.035*(1+.6*F.noise(.09,sd+18));ms=nd.gaussian_filter(ms,.8);lo3=F.lo
    PF=F.lo;Sf=np.broadcast_to(s[:,None,:],F.X.shape).astype('f4');cav=nd.gaussian_filter(H,.085/F.h)-H;NO=np.broadcast_to((np.exp(-((q-wob-.055)/.040)**2)*(i>=0)*(side<0))[:,None,:],F.X.shape).astype('f4');CV=np.broadcast_to(cav[:,None,:],F.X.shape).astype('f4');QF=np.broadcast_to((wear*(side<-.05))[:,None,:],F.X.shape).astype('f4');SD=np.broadcast_to(side[:,None,:],F.X.shape).astype('f4')
    def col(P,N,li):
        X,Y,Z=P.T;m=at(ms,P,lo3,F.h);d=ss(.006,.045,at(CV,P,lo3,F.h));w=at(QF,P,lo3,F.h)*ss(.6,.9,N[:,1]);si=at(SD,P,lo3,F.h);raw=ss(.0,.1,si);c=(1.02+.13*fbm(X+Y,Z-Y,1.1,sd+30)+.06*fbm(X,Z,.3,sd+31))[:,None]*np.array([1.03,1.,.94])
        st=ss(.05,.5,fbm(X,Z+Y*.3,.8,sd+32)+.1)*(1-.8*w);c=c*(1-st[:,None]*(1-np.array([.66,.68,.60])));c=c*(1+.24*at(NO,P,lo3,F.h)*ss(.5,.9,N[:,1]))[:,None]*(1-.74*d*(1-.3*w))[:,None]*(1+.26*ss(.35,1.,w))[:,None]*(1-.16*raw)[:,None];g=ss(.15,.5,fbm(X,Z,.45,sd+33)+.25*raw)*(1-w)*ss(.1,.6,N[:,1]+.25);c=c*(1-g[:,None]*(1-np.array([.74,.80,.56])));r_=ss(.35,.1,N[:,1]);c=c*(1-.18*r_)[:,None]
        return np.where((m>.5)[:,None],(.72+.3*fbm(X,Z,.25,sd+34))[:,None]*np.ones(3)*(.35+.65*li)[:,None],c*(.20+.80*li)[:,None]),m
    def worn(P,N):return ss(.45,1.1,at(QF,P,lo3,F.h)+.30*fbm(P[:,0],P[:,2],.16,sd+35)+.12*fbm(P[:,0],P[:,2],.06,sd+36))*(N[:,1]>.75)
    L=stone(k,F,D,1500*n,col,err=.005,tile=2.4,skin_=('cut','reef'),soft=('fallmoss',1.5,(.80,.84,.62)),trim=lambda P,N,T:(P,N,T[(P[T][:,:,1].mean(1)>(along(P[T][:,:,0].mean(1),P[T][:,:,2].mean(1),Rc)[0].clip(-9,S)*SLOPE-.30))&(N[T][:,:,1].mean(1)>-.3)]),third=(worn,'polish',1.5,EVEN))
    L.append(edge_grass(R,F,H,gr,side,26*n))
    hx=lambda x,z:float(nd.map_coordinates(H,[[(x-F.lo[0])/F.h],[(z-F.lo[2])/F.h]],order=1)[0])
    def litter(i):a=R.uniform(.3,S-.1);a=(np.floor(a/TREAD)+R.uniform(.72,.98))*TREAD;b=R.choice([-1,1])*abs(R.normal(.80,.16));x,z=place(a,b,Rc);return float(x),hx(float(x),float(z)),float(z)
    lumps(R,L,9*n,litter,(.03,.13));
    for q_ in range(n//2+1):# grass and fern out of the joints at the foot of the wall
        a=(R.integers(0,n)+.9)*TREAD;b=-float(R.uniform(.90,1.04)) if q_%3 else float(R.uniform(.9,1.0));x,z=map(float,place(a,b,Rc));p=V(x,hx(x,z)-.01,z);L+=fern(R,p,(0,1),R.uniform(.24,.42),6) if q_%2 else [blades(R,np.repeat(p[None],3,0),np.repeat(V(0,1,0)[None],3,0),R.uniform(.12,.2,3),9)]
    write_model(k,L);x,z=place(S,0,Rc);print(k,'next',np.round([x,S*SLOPE,z],3).tolist(),'turn',round(math.degrees(S/Rc) if Rc else 0,2))
def place(s,u,Rc):
    s,u=np.broadcast_arrays(np.asarray(s,float),np.asarray(u,float))
    if not Rc:return s*1.,u*1.
    g=np.sign(Rc);r=abs(Rc);return (r-u*g)*np.sin(s/r),(r-(r-u*g)*np.cos(s/r))*g
# ---- THE RAMP, 6 m, the same slope. 0: its foot, its middle; up along +x. Both its ends have one section: any number in a row, each 6.00 on and 2.72 up
def yard_ramp():
    sd=2531;R=rnd(sd);S=6.;F=Field((0,-.75,-3.5),(S,S*SLOPE+.75,3.5),.03);X2,Z2=np.broadcast_arrays(F.g[0][:,0,:],F.g[2][:,0,:]);in_=ss(0,.55,X2)*ss(S,S-.55,X2);f=lambda c,i:fbm(X2,Z2,c,sd+i)*in_;gr=X2*SLOPE;az=abs(Z2)
    gz=az-1.5+.035*f(.9,1);H=gr+.15+.020*f(.5,2)+.010*f(.14,3);hv=.19+.03*f(1.1,4);gro=np.sqrt(np.maximum(0,1-(gz/ (hv*1.25))**4));H=H-.17*gro*(1+.12*f(.8,5))-.05*np.exp(-((az-1.5)/.42)**2)
    # between the grooves the men's own holds: short steps, trodden round
    q=(X2/.60+.06*f(.8,6))%1;ft=ss(1.02,.80,az+.10*f(.35,7));H=H+ft*(.5-q)*.60*SLOPE*.72*ss(0,.10,q)*(.75+.35*f(1.2,8))-ft*.035*np.exp(-(Z2/.34)**2)
    # holes for the bars that held the sledge when they rested
    for m,zz in((1.15,.98),(1.25,-.98),(3.15,1.02),(3.05,-.95),(5.0,.97),(4.9,-1.0)):t=np.maximum(abs(X2-m)/.10,abs(Z2-zz)/.075);H=H-.16*ss(1.15,.85,t+.12*f(.1,9))
    # two cracks right across, a corner of the rock sunk
    for a,b,w in((2.1,.22,.020),(4.35,-.30,.026)):H=H-.10*np.exp(-((X2-a-b*Z2-.20*f(.7,int(a*10)))/w)**2)*in_
    side=az-2.25-.10*f(.8,11);bed=np.round(f(1.1,12)*2.2)/2.2;bk=np.floor((X2+.25*f(1.,13))/1.05);hb=np.where(Z2<0,.44,.27)+(.16*bed+.09*np.sin(bk*9.1+np.sign(Z2)*3))*in_+.05*f(.3,14);crk=np.exp(-((((X2+.25*f(1.,13))/1.05)%1-.5)/.03)**2)*in_;wall=gr+hb-.10*crk-.95*ss(.25,1.0,side+.2*f(.6,15))*(.5+np.maximum(hb,0));H=np.where(side>0,H+(wall-H)*ss(0,.07,side),H)
    D=sheet_field(F,H)-(.022*F.noise(.28,sd+16)*ss(.0,.2,side)[:,None,:]+.007*F.noise(.11,sd+17))*in_[:,None,:]
    mk=ss(.10,.34,f(.55,18)+.5*f(.18,19)+.35*(Z2<0)-.20)*ss(.04,.16,side)*ss(-.30,.05,H-gr);ms=nd.gaussian_filter(np.broadcast_to(mk[:,None,:],F.X.shape).astype('f4'),.8);D=D-ms*.035*(1+.6*F.noise(.09,sd+20));lo=F.lo
    cav=nd.gaussian_filter(H-gr,.07/F.h)-(H-gr);b3=lambda a:np.broadcast_to(a[:,None,:],F.X.shape).astype('f4');CV=b3(cav);GR=b3(np.exp(-(gz/.19)**4));FT=b3(ft*np.exp(-(Z2/.42)**2));SD=b3(side)
    def col(P,N,li):
        X,Y,Z=P.T;m=at(ms,P,lo,F.h);d=ss(.006,.045,at(CV,P,lo,F.h));g=at(GR,P,lo,F.h);w=at(FT,P,lo,F.h);raw=ss(0,.1,at(SD,P,lo,F.h));c=(1.02+.13*fbm(X+Y,Z-Y,1.1,sd+30)+.06*fbm(X,Z,.3,sd+31))[:,None]*np.array([1.03,1.,.94]);st=ss(.05,.5,fbm(X*.6,Z,.8,sd+32)+.1)*(1-.8*w)*(1-g);c=c*(1-st[:,None]*(1-np.array([.66,.68,.60])))*(1-.50*d*(1-.7*g))[:,None]*(1+.16*w)[:,None]*(1-.16*raw)[:,None]
        mo=ss(.15,.5,fbm(X,Z,.45,sd+33)+.25*raw)*(1-w)*(1-g)*ss(.1,.6,N[:,1]+.25);c=c*(1-mo[:,None]*(1-np.array([.74,.80,.56])));c=c*(1-g[:,None]*(.22+.16*fbm(X*.35,Z,.25,sd+34)[:,None]));return np.where((m>.5)[:,None],(.72+.3*fbm(X,Z,.25,sd+35))[:,None]*np.ones(3)*(.35+.65*li)[:,None],c*(.22+.78*li)[:,None]),m
    def worn(P,N):return at(GR,P,lo,F.h)+.12*fbm(P[:,0],P[:,2],.3,sd+36)
    hh_=.03;L=stone('yard_ramp',F,np.pad(D,0),17000,col,err=.006,tile=2.4,skin_=('cut','reef'),soft=('fallmoss',1.5,(.80,.84,.62)),trim=lambda P,N,T:(P,N,T[(P[T][:,:,1].mean(1)>P[T][:,:,0].mean(1)*SLOPE-.34)&(P[T][:,:,0].mean(1)>.004)&(P[T][:,:,0].mean(1)<S-.004)]),third=(worn,'polish',1.5,EVEN))
    L.append(edge_grass(R,F,H,gr,side,230));hx=lambda x,z:float(nd.map_coordinates(H,[[x/F.h],[(z+3.5)/F.h]],order=1)[0])
    def bits_(i):x=R.uniform(.15,S-.15);z=R.choice([-1,1])*(R.normal(2.12,.10) if i%3 else R.uniform(.8,1.2));return x,hx(x,z),z
    lumps(R,L,90,bits_,(.03,.14))
    for a,b in((.9,-2.25),(2.6,-2.2),(4.4,-2.28),(3.3,2.2),(5.2,2.22)):p=V(a,hx(a,b)-.01,b);L+=fern(R,p,(0,1),R.uniform(.28,.45),6)
    write_model('yard_ramp',L)
# ---- THE ROPE POSTS. 0 the ground; the sledge's rope went round them, and each is worn to a waist. tie: where the next rope goes
def post(name,h,r,seed,broken=False):
    R=rnd(seed);F=Field((-.62,-.45,-.62),(.62,h+.10,.62),.0165);X,Y,Z=F.X,F.Y,F.Z;a=np.arctan2(Z,X);y=Y/h;rd=np.hypot(X,Z);w0=.60
    oc=np.maximum.reduce([abs(X*math.cos(t)+Z*math.sin(t)) for t in np.arange(4)*math.pi/4]);rd=rd+(oc*1.03-rd)*ss(.34,.16,y)# eight-sided at its foot, as they squared it; round where the rope ran
    way=.33*np.exp(-((y-w0-.03*np.sin(a+1))/.135)**2);sc=np.sin((Y/.068-a/6.2832)*6.2832);prof=r*(1.06-.10*y-way*(1+.10*np.sin(a*2+seed)))-.010*ss(-.2,1,sc)*np.exp(-((y-w0)/.15)**2)+.022*np.exp(-((y-.845)/.035)**2)
    D=(rd-prof)*.9;D=smax(D,(Y-h+.10*(rd/r)**2*h*.35+.02*F.noise(.3,seed)),.035);D=D-.014*F.noise(.20,seed+1)-.006*F.noise(.07,seed+2)
    for i,(yy,up) in enumerate(((.97,.9),(.95,.6),(.84,.1),(.34,0.),(.14,0.))):yy=yy*h;t=i*2.4+seed;n=unit(V(math.cos(t),up,math.sin(t)));pl=(X-math.cos(t)*r)*n[0]+(Y-yy)*n[1]+(Z-math.sin(t)*r)*n[2]+R.uniform(.02,.055)+.02*F.noise(.12,seed+10+i);D=np.maximum(D,pl-np.maximum(abs(Y-yy)-.13,0)*(3. if up<.5 else 0.))# struck corners
    ck=abs(a-1.1-.35*Y+.12*F.noise(.3,seed+20))*rd;D=np.maximum(D,np.where((y>.1)&(y<.55)&(rd>prof-.09),.012-ck,-9))
    if broken:D=np.maximum(D,Y-h*.60-.30*X-.12*Z-.07*F.noise(.22,seed+30)-.03*F.noise(.08,seed+31))
    ft=smax(smax(abs(X*.97+Z*.24)-.46,abs(Z*.97-X*.24)-.44,.05),Y-.10-.02*F.noise(.4,seed+40),.04)-.03*F.noise(.3,seed+41)-.012*F.noise(.1,seed+42);D=np.minimum(D,ft);lo=F.lo
    def col(P,N,li):
        X,Y,Z=P.T;y=Y/h;u=np.exp(-((y-w0)/.13)**2)*ss(.34,.25,np.hypot(X,Z));c=(1.0+.12*fbm(X+Z,Y,.6,seed+50)+.06*fbm(X*2,Y*2+Z,.25,seed+51))[:,None]*np.array([1.03,1.,.94]);rain=ss(.0,.4,fbm(np.arctan2(Z,X)*.5,Y*.25,.16,seed+52)+.1)*(1-u);c=c*(1-rain[:,None]*(1-np.array([.62,.64,.58])));g=ss(.32,.05,Y+.10*fbm(X,Z,.2,seed+53));c=c*(1-g[:,None]*(1-np.array([.58,.66,.40])));t=ss(.5,.85,N[:,1])*ss(.15,.45,fbm(X,Z,.22,seed+54)+.25);c=c*(1-t[:,None]*(1-np.array([.82,.88,.60])));return c*(.24+.76*li)[:,None]*(1+.10*u)[:,None],0*X
    worn=lambda P,N:np.exp(-((P[:,1]/h-w0)/.15)**2)*(np.hypot(P[:,0],P[:,2])<r)+.10*fbm(P[:,0]*2,P[:,1]*2,.3,seed+55)-.05
    L=stone(name,F,D,5200,col,err=.003,tile=1.3,skin_=('reef','reef'),third=(worn,'polish',1.1,EVEN))
    if not broken:# four turns in the waist, drawn tight, and the end of it hanging, come apart
        t=np.linspace(0,2*np.pi*4.3,150);rr=lambda yy:r*(1.06-.10*yy/h-.33*np.exp(-((yy/h-w0)/.135)**2))+.028;ys=h*w0-.13+.064*t/6.2832;C=np.stack([np.cos(t)*rr(ys),ys,np.sin(t)*rr(ys)],1)+R.normal(size=(150,3))*.002;e=C[-1];o=unit(e*[1,0,1]);d=V(-o[2],0,o[0]);tail=[e+d*.05+o*.02,e+d*.10+o*.075-V(0,.10,0),e+d*.10+o*.10-V(0,min(.42,h*.36),0),e+d*.14+o*.11-V(0,min(.62,h*.46),0)];C=np.vstack([C,spline(tail,.05)]);L.append(tube('ropes','rope',C,.036,K=7,col=1.3));L+=fray('ropes',C[-1],C[-1]-C[-3],R,.032,11,.20,.15)
        s0=C[0];o=unit(s0*[1,0,1]);L.append(knot(s0+o*.02+V(0,-.005,0),.05,R))
    else:# its head has gone down beside it, and the rope that did it lies where it sprang
        q=post_head(R,h,r,seed);L+=[move(p,rot('y',.7)@rot('z',1.42),(.98,.20,.38)) for p in q];W=[(.30,.05,-.55),(.75,.045,-.50),(1.15,.045,-.25),(1.35,.045,.15),(1.18,.30,.38),(1.05,.43,.42),(.92,.20,.72),(.70,.045,.95),(.25,.045,1.02),(-.20,.045,.80)];C=spline(W,.05);L.append(tube('ropes','rope',C,.036,K=7,col=1.3));L+=fray('ropes',C[-1],C[-1]-C[-3],R,.032,15,.34,0,0.);L+=fray('ropes',C[0],C[0]-C[2],R,.032,9,.2,0,0.)
        lumps(R,L,22,lambda i:(R.normal(.25,.42),0.,R.normal(.1,.45)),(.04,.16))
    for i in range(9):t=R.uniform(0,6.28);q=.50+.08*R.random();p=V(math.cos(t)*q,.0,math.sin(t)*q);L.append(blades(R,p[None],V(0,1,0)[None],R.uniform(.10,.20,1),9))
    write_model(name,L)
def post_head(R,h,r,seed):# what stood over the break, its own 0 in its middle
    F=Field((-.42,-.34,-.42),(.42,.36,.42),.0165);X,Y,Z=F.X,F.Y,F.Z;y=(Y+h*.78)/h;rd=np.hypot(X,Z);prof=r*(1.06-.10*y-.33*np.exp(-((y-.60)/.135)**2))+.022*np.exp(-((y-.845)/.035)**2);D=(rd-prof)*.9;D=smax(D,Y-h*.22+.10*(rd/r)**2*h*.35,.035);D=np.maximum(D,-(Y+h*.16)+.30*X+.12*Z+.07*F.noise(.22,seed+30)+.03*F.noise(.08,seed+31));D=D-.014*F.noise(.2,seed+60)-.006*F.noise(.07,seed+61)
    def col(P,N,li):X,Y,Z=P.T;return ((1.+.14*fbm(X+Z,Y,.4,seed+62))*(.24+.76*li))[:,None]*np.array([1.03,1.,.94])*(1-.25*ss(0,.4,fbm(X,Y+Z,.3,seed+63)))[:,None],0*X
    return stone('_head',F,D,2200,col,err=.004,tile=1.3,skin_=('reef','reef'))
# ---- THE SPOIL. 0 the slope itself, +x down it: tipped over the rim basket after basket at -x, it ran out in tongues; the fine stuff stayed above, the great pieces rolled to the foot and past it
def spoil_fan():
    sd=2561;R=rnd(sd);x=np.arange(-4.6,4.6,.085);z=np.arange(-3.9,3.9,.085);X,Z=np.meshgrid(x,z,indexing='ij');f=lambda c,i:fbm(X,Z,c,sd+i)
    tg=[(-.30,3.5,.95,.62),(.16,4.1,.80,.52),(.52,2.7,.72,.46),(-.66,2.2,.66,.42)];H=-.25+0*X# tongues: which way, how far, how wide, how thick
    for a,l,w,t in tg:
        dx,dz=X+4.0,Z-.1;r=np.hypot(dx,dz);an=np.arctan2(dz,dx)-a*.55-.05*np.sin(r*1.3+a*9);o=r*np.sin(an);q=r*np.cos(an);L_=l+4.0;ww=w*np.interp(q/L_,[0,.25,.6,.86,1.],[.55,.75,1.25,1.45,.9]);pr=np.maximum(0,1-(abs(o)/(ww*1.35))**2)*ss(L_+.15,L_-.75,q+.22*f(.6,1)*1.)*ss(-.35,.45,q);H=smax(H,t*np.interp(q/L_,[0,.3,.7,.92,1],[.62,.66,.82,1.1,.7])*pr**.75-.10*(pr<=0)-.02,.16)
    H=np.where(H<.04,.04-(.04-H)*5,H)# no thin sheet round it
    H=H+(.07*f(.55,2)+.035*f(.2,3)+.014*f(.09,4))*ss(-.10,.12,H);top=lambda a,b:nd.map_coordinates(H,[np.atleast_1d((a-x[0])/.085),np.atleast_1d((b-z[0])/.085)],order=1,mode='nearest');gx,gz=np.gradient(H,.085);N=unit(np.stack([-gx,1+0*gx,-gz],-1));nx,nz=X.shape;i=np.arange(nx*nz).reshape(nx,nz);a,b,c,e=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel();T=np.concatenate([np.stack([a,b,c],1),np.stack([b,e,c],1)]);P=np.stack([X,H,Z],-1).reshape(-1,3);T=T[(P[T][:,:,1]>-.12).any(1)];u,inv=np.unique(T,return_inverse=True);k=ss(-.02,.35,H)*(1-.3*ss(.1,.5,nd.gaussian_filter(H,2.2)-H+.0));old=ss(.05,.45,f(1.6,5)+.1*Z);cc=(.78+.24*k)[...,None]*(np.array([1.,1.,1.])*(1-old[...,None])+np.array([.80,.82,.70])*old[...,None]);L=[part('heap','rubble',P[u],N.reshape(-1,3)[u],P[u][:,[0,2]]/1.25+.2,inv.reshape(-1,3),cc.reshape(-1,3)[u])]
    def lay(parts,s,a,b,sunk,tilt,high):y=max(0,float(top(a,b)[0]));g=unit(V(-float((top(a+.06,b)-top(a-.06,b))[0])/.12,1.,-float((top(a,b+.06)-top(a,b-.06))[0])/.12));M=rot('z',-math.asin(cl(g[0],-.9,.9)))@rot('x',math.asin(cl(g[2],-.9,.9)))@rot('x',R.normal()*tilt)@rot('z',R.normal()*tilt)@rot('y',R.uniform(0,6.28));L.extend(move(p,M,(a,y+high*(.5-sunk),b)) for p in parts)
    n=0;tries=0
    while n<760 and tries<9000:# sorted as a slope sorts them
        tries+=1;a=R.uniform(-4.3,4.5);b=R.uniform(-3.7,3.7);h_=float(top(a,b)[0]);d=(a+4.2)/8.4
        if h_<-.03 and R.random()>.10*(d>.35)*np.exp(-max(0,abs(b)-2.4)):continue
        if h_>=-.03 and R.random()>.35+.65*d:continue
        s=(.05+.05*R.random())+(.02+.24*d*d)*R.random()**2.0;fl=R.uniform(.34,.60);lay([shard(R,s,fl,R.choice([.84,.94,1.02,1.08]))],s,a,b,.25,.3,s*fl*.8);n+=1
    B=glb('block');B['I']=np.asarray(B['I']);Bk=dict(B,P=B['P']*np.array([.72,.80,.72],'f4'))
    for s,a,b in((.92,3.35,-1.1),(.70,2.55,-2.0),(1.05,3.75,.95),(.62,2.2,1.9),(.55,4.25,-.35),(.80,1.55,.25),(.50,.6,-1.4),(.46,2.9,2.35),(.58,-1.0,.55),(.42,4.1,2.0),(.66,1.9,-.9)):lay(chunk(R,s,Bk),s,a,b,.24,.25,s*.72)
    for a,b in((-.9,-1.75),(.5,1.75),(-2.2,1.15),(1.1,-2.45),(3.0,.05),(3.1,-2.5)):y=max(0.,float(top(a,b)[0]));L+=fern(R,V(a,y-.02,b),(0,1),R.uniform(.30,.55),7)# what has grown since
    k=R.uniform([-3.6,-2.9],[4.2,2.9],(520,2));k=k[[(-.06<float(top(*q)[0])<.09) and max(float(top(q[0]+a_,q[1]+b_)[0]) for a_,b_ in((.3,0),(-.3,0),(0,.3),(0,-.3)))>.03 for q in k]];L.append(blades(R,np.c_[k[:,0],np.maximum(0,top(k[:,0],k[:,1])),k[:,1]],np.tile(V(0,1,0),(len(k),1)),R.uniform(.10,.2,len(k)),8))
    write_model('spoil_fan',L)
CLIMB={**{k:(lambda k=k:steps_run(k)) for k in RUN},'yard_ramp':yard_ramp,'yard_post':lambda:post('yard_post',1.55,.34,2541),'yard_post_low':lambda:post('yard_post_low',.92,.30,2546),'yard_post_broken':lambda:post('yard_post_broken',1.55,.34,2551,True),'spoil_fan':spoil_fan}
for n_ in want4 or CLIMB:CLIMB[n_]()
