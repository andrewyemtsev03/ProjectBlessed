# THE LONE FIG AND THE TRODDEN PLAIN: the Sun Cat's stone, rims of black pools, great roots lying free, a step in the grass.   HERO_MODULES=<folder with node_modules> python figplain.py <out folder> <plain folder> [pictures|names]      then works.mjs
#   Made as fernsteps.py makes its stones: a volume, its skin, thinned. Turf is a body with real blades on its edges: no cut-outs. Pictures: art/plain-mud, art/plain-sunstone, art/fig-bark, the land's own grass (grounds.avif)
import sys,os
me3=os.path.dirname(os.path.abspath(__file__));want3=sys.argv[3:];sys.argv=[os.path.join(me3,'fernsteps.py'),sys.argv[1],sys.argv[2],'-'];exec(open(os.path.join(me3,'fernsteps.py'),encoding='utf8').read())
from scipy.spatial import cKDTree
def pictures3():
    N=square(0,'groundsn.avif');write('figturf',tone(square(0),.76,1.28,(1.02,1.04,.95)),np.ones((1024,1024)),(N[...,0]*2-1)*1.6,(N[...,1]*2-1)*1.6)
    put('figmud',tone(square1(pic('plain-mud')),.85,1.25),2.6);put('figsun',tone(square1(pic('plain-sunstone')),.66,.74,(1.,1.,.98)),1.6);put('figearth',tone(square1(pic('falls-earth')),.70,1.70,(1.01,1.,.92)),2.8);put('figbark',tone(square1(pic('fig-bark')),.85,1.0),2.8)
TURF=('figturf',2.2,(1,1,1))
def n3(x,y,z,cell,seed):# noise at any place, -1 to 1
    a=rnd(seed).random((48,48,48)).astype('f4')*2-1;q=[np.asarray(k,'f4')/cell+17.3 for k in np.broadcast_arrays(x,y,z)];return nd.map_coordinates(a,[k.ravel() for k in q],order=1,mode='grid-wrap').reshape(q[0].shape)
def turfcol(P,li,seed):# the plain's green with its dry places
    X,Y,Z=P.T;d=ss(.0,.5,fbm(X,Z,1.9,seed)+.25*fbm(X,Z,.5,seed+1));return ((.84+.14*fbm(X,Z,.4,seed+2))[:,None]*(np.array([.90,.96,.80])*(1-d[:,None])+np.array([1.14,1.02,.84])*d[:,None]))*(.35+.65*li)[:,None]
def blades(R,P,N,size,n=8,out=None,lean=.5):# tufts of short grass: each blade bent and pointed. P: their feet. out: the way they hang over, one each or none
    k=len(P)*n;p=np.repeat(P,n,0)+R.normal(size=(k,3))*[.055,0,.055];s=np.repeat(np.broadcast_to(size,len(P)),n)*R.uniform(.55,1.15,k);a=R.uniform(0,6.283,k);d=np.stack([np.cos(a),0*a,np.sin(a)],1)*(lean*R.uniform(.3,1.2,k))[:,None];h=np.zeros(k)
    if out is not None:o=np.repeat(out,n,0);h=np.linalg.norm(o,axis=1);d=d*(1-.5*h[:,None])+o*R.uniform(.5,1.,k)[:,None]
    w=np.stack([-np.sin(a),0*a,np.cos(a)],1)*(R.uniform(.007,.012,k)*(.6+s*2))[:,None];up=V(0,1,0);A=p-up*.02;B=p+(d*.42+up*(.62-.25*h)[:,None])*s[:,None];C=p+(d*1.05+up*(.80-.95*h)[:,None])*s[:,None];Q=np.stack([A-w,A+w,B-w*.8,B+w*.8,C],1);nn=unit(np.repeat(N,n,0)*.5+up*.8+d*.3);dry=(R.random(k)<.28)[:,None];c=(np.array([1.02,1.12,.78])*(1-dry)+np.array([1.25,1.12,.86])*dry)*R.uniform(.8,1.08,k)[:,None];col=np.stack([c*.60,c*.60,c*.95,c*.95,c*1.12],1).clip(0,1.25);b=np.arange(k)[:,None]*5;I=np.concatenate([b+[0,1,2],b+[1,3,2],b+[2,3,4]]);f=Q.reshape(-1,3);q=part('grass','figturf',f,np.repeat(nn,5,0),f[:,[0,2]]*.5+f[:,[1,1]]*.6,I,col.reshape(-1,3));q['I']=np.concatenate([q['I'],q['I'][:,::-1]]);return q# both its sides with the light of the upper one
def tops_of(L,skin_='figturf'):# middles of the triangles of one skin, with their size, to sow on
    o=[(p['P'][p['I']].mean(1),unit(p['N'][p['I']].mean(1)),np.linalg.norm(np.cross(p['P'][p['I'][:,1]]-p['P'][p['I'][:,0]],p['P'][p['I'][:,2]]-p['P'][p['I'][:,0]]),axis=1)/2) for p in L if p['skin']==skin_];return [np.concatenate(k) for k in zip(*o)]
def sow(R,L,n,w):P,N,A=tops_of(L);q=A*w(P,N);i=R.choice(len(P),n,p=q/q.sum());return P[i],N[i]
# ---- THE SUNNING STONE. 0 the grass; the hollow the cat has worn is a wide shallow one (the game draws shade from 520 triangles: a deep one gets a black patch) and lies at y .65, its long way along x; the corner at +x +z has broken down in two low steps
def sunning_stone():
    R=rnd(2201);F=Field((-3.9,-.6,-3.1),(3.9,1.25,3.3),.042);X,Y,Z=F.X,F.Y,F.Z;q=((abs(X+.12*Z)/3.15)**2.7+(abs(Z+.10*np.sin(X*.9))/2.15)**2.7)**(1/2.7);S=(q-1)*2.3
    for a,r in((.5,2.55),(1.35,2.02),(2.45,2.50),(3.5,2.78),(4.35,2.12),(5.6,2.62)):S=smax(S,X*math.cos(a)+Z*math.sin(a)-r,.16)
    bd=F.beds(2202,.27,1.7);brk=.62*X+.79*Z+.42*F.noise(1.3,2203)[:,14:15,:]+.16*F.noise(.45,2219)[:,14:15,:];step=.16*ss(1.50,1.60,brk)+.15*ss(1.95,2.05,brk+.25*F.noise(.8,2220)[:,14:15,:]);hol=np.exp(-(abs(X+.25+.25*Z)/1.55)**2.3-(abs(Z+.42-.10*X)/.95)**2.3)
    top=.67+.020*X-.045*Z-.045*q.clip(0,1.2)**2-.025*hol-step+.012*F.noise(1.2,2204)+.008*F.noise(.3,2205);side=S+.30*ss(.7,-.2,Y)*-1*.5-.21*bd*ss(-.05,.1,.56-Y)-.09*F.noise(.7,2206)-.035*F.noise(.22,2207);D=smax(side,Y-top,.11)
    cr=Z*.35+X+2.05+.30*F.noise(.9,2208)[:,20:21,:]+.05*F.noise(.25,2209);D=np.maximum(D,-(abs(cr)-(.045+.022*ss(.2,-1.6,Z))))# one old crack goes across its end
    for i,(x,z,r) in enumerate(((2.95,1.35,.30),(3.2,.95,.17),(-2.75,1.75,.24),(1.9,2.15,.15),(-3.15,-1.1,.26))):D=np.minimum(D,chip(F,(x,.06,z),(r*1.3,r*.55,r),R,2230+i))
    lie=.035+.04*F.noise(.7,2212);turf=smax(Y-lie,(q-1.085)*2.3-.12*F.noise(.5,2213),.05);D0=D;D=smin(D,turf,.03);ms=(ss(.03,-.01,turf-np.minimum(D0,.06)*.5)*ss(.22,.12,Y)).astype('f4');lo=F.lo;H=np.broadcast_to(hol,X.shape).astype('f4')
    def col(P,N,li):
        X,Y,Z=P.T;u=ss(.72,.95,N[:,1])*ss(.20,.30,Y);w=ss(.10,.95,at(H,P,lo,F.h)+.10*fbm(X,Z,.8,2214))*u;c=(.92+.12*fbm(X+Y,Z-Y,1.1,2215))[:,None]*np.ones(3);s=1-u;c=c*(1-s[:,None]*(1-np.array([.74,.74,.76])));a=ss(.16,.36,fbm(X+Y*.8,Z+Y*.6,.45,2216))*(1-w)*ss(.15,.35,Y)*(.35+.65*s);c=c*(1-a[:,None]*(1-np.array([.80,.88,.92])));g=s*ss(.42,.05,Y+.1*fbm(X,Z,.5,2217));c=c*(1-g[:,None]*(1-np.array([.62,.66,.52])));c=c*(1-((1-w)*u)[:,None]*np.array([.36,.34,.28]));c=c*(1+w[:,None]*np.array([.24,.21,.16]));m=at(ms,P,lo,F.h);return np.where((m>.5)[:,None],turfcol(P,li,2218),c*(.3+.7*li)[:,None]),m
    L=stone('sunning_stone',F,D,8500,col,err=.006,tile=2.3,skin_='figsun',soft=TURF,trim=lambda P,N,T:(P,N,T[P[T][:,:,1].mean(1)>-.25]));P,N=sow(R,L,170,lambda P,N:ss(.15,.6,N[:,1]));L.append(blades(R,P,N,.15,8));write_model('sunning_stone',L)
# ---- bent coordinates. s: along, u: out to the low side or the water (+x). Rc>0: the land stands out into it; <0: it bites into the land; 0 straight
def bent(X,Z,Rc):
    if not Rc:return Z*1.,X*1.
    if Rc>0:return Rc*np.arctan2(Z,X+Rc),np.hypot(X+Rc,Z)-Rc
    r=-Rc;return r*np.arctan2(Z,r-X),r-np.hypot(X-r,Z)
def unbend(s,u,Rc):
    s,u=np.broadcast_arrays(np.asarray(s,float),np.asarray(u,float))
    if not Rc:return u,s
    if Rc>0:return (Rc+u)*np.cos(s/Rc)-Rc,(Rc+u)*np.sin(s/Rc)
    r=-Rc;return r-(r-u)*np.cos(s/r),(r-u)*np.sin(s/r)
# ---- RIMS OF THE BLACK POOLS, trodden by hogs. 0 is the water, its edge through the middle; land at -x
BLACK=dict(bay=(6.2,-4.4,0,38,2301),run=(6.0,16.,0,34,2311),wade=(5.6,-7.,1,74,2321))
def hoof(H,X,Z,x,z,a,k,dp):# one cloven print, mud pressed up round it
    c,s=math.cos(a),math.sin(a);i=(abs(X-x)<.3*k+.1)&(abs(Z-z)<.3*k+.1);dx,dz=X[i]-x,Z[i]-z;l,w=(dx*c+dz*s)/k,(-dx*s+dz*c)/k;t=np.minimum(((l+.15*abs(w))/.125)**2+((w-.046)/.040)**2,((l+.15*abs(w))/.125)**2+((w+.046)/.040)**2);r=np.hypot(l/.155,w/.115);H[i]+=-dp*ss(1.25,.55,t)+.35*dp*bell(r-1.12,.20)
def black_rim(k):
    l,Rc,wade,n,sd=BLACK[k];R=rnd(sd);ext=l/2+.35;F=Field((-3.7 if wade else -3.0,-1.15,-ext),(1.7,.52,ext),.03);X2,Z2=np.broadcast_arrays(F.g[0][:,0,:],F.g[2][:,0,:]);s,u=bent(X2,Z2,Rc);f=lambda c,i:fbm(X2,Z2,c,sd+i);e=ss(.60,1.,abs(s)/(l/2)+.05*f(.9,1));mid=np.exp(-(s/1.35)**2)*wade
    u=u+.20*f(1.5,2)+.07*f(.45,3);ed=-.92-.30*f(1.2,4)-.16*f(.35,5)-1.5*mid# where the turf is torn
    mud=np.interp(u,[-3.4,-2.4,-1.4,-.7,-.2,.15,.8,1.8],[.14,.13,.13,.105,.055,-.06,-.50,-1.3])+.022*f(.38,6)+.010*f(.13,7)
    for i in range(n):
        if wade and i<n*.7:s0=R.normal()*.75;u0=R.uniform(-2.7,.35)
        else:s0=R.uniform(-.42,.42)*l;u0=R.uniform(-1.25,.25)
        x,z=unbend(s0,u0,Rc);hoof(mud,X2,Z2,float(x),float(z),R.choice([0,math.pi],p=[.7,.3])+R.normal()*.6,R.uniform(.8,1.3),R.uniform(.035,.06))
    thick=ss(.03,-.07,u-ed);tt=.225+.05*f(.8,8)+.02*f(.2,9);back=ss(-3.5 if wade else -2.7,-1.7 if not wade else -2.5,u);turf=(-.20+(tt+.20)*back);H=np.where(thick>0,mud+(np.maximum(turf,-.3)-mud)*thick,mud);H=H-(.30+.1*wade*0)*e*ss(.9,-.3,u)-.18*e;m2=(thick*ss(-.2,.05,tt)).astype('f4')
    # clods of turf that were kicked off the edge
    for i in range(5):s0=R.uniform(-.38,.38)*l;x,z=unbend(s0,R.uniform(-.72,-.25),Rc);r=R.uniform(.07,.15);q=np.hypot((X2-x)/r,(Z2-z)/r/R.uniform(.7,1.3))+.35*f(.12,20+i);b=ss(1.,.55,q);H=H+b*r*.42;m2=np.maximum(m2,b*ss(-.05,.25,f(.09,40+i))*(i%2)).astype('f4')
    G=np.stack(np.gradient(H,F.h),0);D=(F.Y-H[:,None,:])/np.sqrt(1+(G**2).sum(0))[:,None,:];lo=F.lo;M=np.broadcast_to(m2[:,None,:],F.X.shape);lw=nd.gaussian_filter(H,.10/F.h)-H;LW=np.broadcast_to(lw[:,None,:],F.X.shape).astype('f4')
    def col(P,N,li):X,Y,Z=P.T;m=at(M,P,lo,F.h)*ss(.35,.6,N[:,1]);p=ss(.008,.035,at(LW,P,lo,F.h));w=ss(.10,.0,Y+.03*fbm(X,Z,.5,sd+30));dry=ss(.07,.19,Y+.05*fbm(X,Z,.8,sd+31));c=(.62+.55*dry)[:,None]*(np.array([1.,.96,.92])*(1-dry[:,None])+np.array([1.05,1.,.86])*dry[:,None])*(1-.55*p)[:,None]*(1-.55*w)[:,None];return np.where((m>.5)[:,None],turfcol(P,li,sd+32),c*(.35+.65*li)[:,None]),m
    def trim(P,N,T):return P,N,T[(N[T][:,:,1].mean(1)>.05)&(P[T][:,:,1].mean(1)>-1.05)]
    L=stone('black_rim_'+k,F,D,9000,col,err=.007,tile=1.7,skin_='figmud',soft=TURF,trim=trim);P,N=sow(R,L,420,lambda P,N:ss(.02,.12,P[:,1])*ss(.2,.6,N[:,1])*(.25+2.2*bell(bent(P[:,0],P[:,2],Rc)[1]+1.15+1.2*mid_(P,Rc,wade),.45)));L.append(blades(R,P,N,R.uniform(.09,.17,len(P)),8,out=np.stack([ss(-1.5,-.9,P[:,0])*.35,0*P[:,0],0*P[:,0]],1)));write_model('black_rim_'+k,L)
mid_=lambda P,Rc,wade:np.exp(-(bent(P[:,0],P[:,2],Rc)[0]/1.35)**2)*wade
# ---- GREAT ROOTS of the fig, lying free. 0 the grass; along x, the thick end at -x, every end goes into the ground. A branch: points x z, height of its crest, half width; wall: it stands on the ground all the way down
ROOTS=dict(
 wall=dict(box=((-6.6,-.5,-2.9),(6.9,2.05,3.0)),h=.05,want=11000,seed=2401,b=[
  (True,[(-6.2,.9,-.45,.34),(-5.2,.35,.55,.36),(-3.9,-.35,1.34,.33),(-2.5,-.55,1.58,.28),(-.9,-.05,1.30,.25),(.8,.75,.92,.23),(2.4,.95,.62,.20),(4.1,.25,.40,.17),(5.5,-.6,.12,.13),(6.5,-.9,-.35,.09)]),
  (True,[(-2.3,-.5,1.0,.22),(-1.2,-1.05,.62,.20),(.3,-1.35,.30,.16),(1.5,-1.95,.10,.12),(2.3,-2.5,-.3,.08)]),
  (False,[(.9,.8,.55,.20),(2.0,1.55,.26,.16),(3.3,1.85,.13,.12),(4.4,2.4,-.25,.08)])]),
 fork=dict(box=((-5.9,-.5,-2.6),(5.9,1.35,2.3)),h=.043,want=8500,seed=2411,b=[
  (True,[(-5.5,1.5,-.45,.30),(-4.5,.95,.42,.33),(-3.3,-.15,.84,.32),(-1.8,-.85,.78,.29),(-.3,-.45,.58,.25),(1.1,.25,.47,.22),(2.5,.3,.30,.18),(3.9,-.45,.16,.14),(5.4,-.6,-.3,.09)]),
  (True,[(.5,-.05,.44,.2),(1.5,.75,.36,.17),(2.9,1.15,.20,.14),(4.3,1.75,-.28,.09)])]),
 loop=dict(box=((-3.9,-.5,-1.7),(4.1,1.5,1.9)),h=.036,want=8000,seed=2421,b=[
  (False,[(-3.5,.6,-.45,.30),(-2.7,.35,.22,.30),(-1.7,.0,.72,.27),(-.5,-.2,.92,.24),(.7,-.1,.74,.23),(1.7,.25,.34,.22),(2.6,.35,.12,.19),(3.7,.1,-.35,.12)]),
  (False,[(-2.9,-.7,-.35,.13),(-2.1,-.35,.25,.13),(-1.2,.1,.88,.12),(-.3,.12,1.04,.11),(.4,-.28,.86,.11),(1.2,-.5,.30,.11),(2.1,-1.1,-.25,.08)]),
  (True,[(1.5,.25,.20,.2),(2.2,.9,.10,.15),(3.1,1.4,-.25,.08)])]))
def great_root(k):
    K=ROOTS[k];sd=K['seed'];R=rnd(sd);F=Field(*K['box'],K['h']);X,Y,Z=F.X,F.Y,F.Z;B=[];Ds=[];V3=np.stack([X,Y,Z],-1).reshape(-1,3)
    for wall,pts in K['b']:C=spline([p[:3] for p in np.array(pts)[:,[0,2,1,3]]],.03);r=np.interp(np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))],np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.array(pts)[:,:3],axis=0),axis=1))]*1.0,np.array(pts)[:,3]);T=unit(np.gradient(C,axis=0));B.append((wall,C,r,T,np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))],cKDTree(C[:,[0,2]] if wall else C)))
    def where(b,P):# along, sideways from its crest down, how deep under the crest, off its skin
        wall,C,r,T,A,t=b;i=t.query(P[:,[0,2]] if wall else P,workers=4)[1];d=P-C[i];tt=T[i]*[1,0,1] if wall else T[i];tt=unit(tt);sd_=d[:,0]*-tt[:,2]+d[:,2]*tt[:,0];al=(d*tt).sum(1);ho=np.hypot(sd_,al) if wall else 0
        if wall:dn=np.maximum(-d[:,1],0);w=r[i]*(1+.20*np.sin(A[i]*1.9+1))+.26*dn**1.25;D=np.where(d[:,1]>0,np.sqrt(ho**2+d[:,1]**2)-r[i]*(1+.20*np.sin(A[i]*1.9+1)),(ho-w)*.95);ar=np.sign(sd_)*(abs(sd_)+dn)
        else:D=np.linalg.norm(d,axis=1)-r[i]*(1+.14*np.sin(A[i]*2.3));dn=np.maximum(-d[:,1],0);ar=np.arctan2(sd_,d[:,1]*np.sign(1))*r[i]
        return A[i],ar,dn,D.astype('f4')
    D=None
    for j,b in enumerate(B):a,ar,dn,d=where(b,V3);d=d-(.085*n3(ar*1.,a*.16,j*3.+0*a,.17,sd+j)*ss(-.02,.12,b[2].max()-.05)+.10*n3(ar*.8,a*.22,j*5.+0*a,.5,sd+20+j)+.016*n3(ar,a*.6,0*a,.07,sd+30));d=d.reshape(X.shape).astype('f4');D=d if D is None else smin(D,d,.16)
    D,ms=mossed(F,D,sd+40,.05,.045,ss(.12,.3,Y),.35);lo=F.lo
    def lay(P,T):
        m=P[T].mean(1);o=np.argmin(np.stack([where(b,m)[3] for b in B]),0);out=[]
        for j,b in enumerate(B):
            if (o==j).any():a,ar,_,_=where(b,P);out.append((T[o==j],np.stack([ar/1.5+j*.37,a/1.5+j*.21],1)))
        return out
    def col(P,N,li):X,Y,Z=P.T;m=at(ms,P,lo,F.h);u=ss(.1,.8,N[:,1]);c=(.92+.16*u+.10*fbm(X,Z,.9,sd+50))[:,None]*np.array([1.06,1.,.92]);g=ss(.32,.0,Y+.1*fbm(X,Z,.5,sd+51));c=c*(1-g[:,None]*(1-np.array([.60,.60,.46])));mc=(.72+.22*fbm(X,Z,.3,sd+52))[:,None]*np.array([1.02,1.0,.66]);return np.where((m>.5)[:,None],mc,c)*(.24+.76*li)[:,None],m
    L=stone('great_root_'+k,F,D,K['want'],col,err=.014,skin_='figbark',lay=lay,trim=lambda P,N,T:(P,N,T[P[T][:,:,1].mean(1)>-.22]));Q=np.concatenate([p['P'][(abs(p['P'][:,1])<.05)&(p['N'][:,1]<.75)] for p in L]);N=np.concatenate([p['N'][(abs(p['P'][:,1])<.05)&(p['N'][:,1]<.75)] for p in L]);i=R.choice(len(Q),150);P=Q[i]+unit(N[i]*[1,0,1])*R.uniform(.0,.10,(150,1));P[:,1]=0;L.append(blades(R,P,np.tile([0,1.,0],(150,1)),R.uniform(.14,.26,150),8,lean=.35));write_model('great_root_'+k,L)
# ---- THE STEP IN THE GRASS, 1.5 m. 0 the low ground; top at 1.5, its edge runs through the middle; high ground at -x, low at +x, along z. Ends of long, short and the full side of an end are one and the same section
STEP=dict(long=(9.,12.,2501),short=(5.,-7.,2511),end=(5.4,11.,2521),end_b=(5.4,11.,2521))
def grass_step(k):
    l,Rc,sd=STEP[k];R=rnd(sd+(k=='end_b'));E_=k.startswith('end');x0,_=unbend(l/2+.2,-4.2,Rc);xs=[float(unbend(q,w,Rc)[0]) for q in(0,l/2+.2) for w in(-4.4,1.35)];ze=float(max(unbend(l/2+.2,w,Rc)[1] for w in(-4.4,1.35)));F=Field((min(xs),-.45,-ze),(max(xs),1.85,ze),.05);X,Y,Z=F.X,F.Y,F.Z;s,u=bent(X,Z,Rc);a=-s if k=='end_b' else s;e=ss(l/2-.05,l/2-1.5,abs(s))
    if E_:e=ss(-l/2+.05,-l/2+1.5,a)# only its one side joins
    nz=lambda c,i,sy=1.:n3(u,Y*sy,s,c,sd+i)*e+n3(u,Y*sy,0*s,c,2600+i)*(1-e);line=lambda c,i:n3(s,0*s,0*s+.3,c,sd+60+i)*e
    k_=1-ss(-l/2+1.,l/2-.25,a) if E_ else 1.;hi=np.maximum(1.5*k_,.02);y=Y/np.maximum(k_,.16) if E_ else Y
    sl=ss(.02,.42,line(1.6,1)+.10*line(.5,2));u=u+.55*line(2.0,3)+.13*line(.7,4)# here it has slid: the turf runs down over it
    f0=np.interp(y,[-.5,-.1,.18,.45,.95,1.16,1.27,1.42,1.5],[.95,.70,.40,.10,-.10,-.16,.05,.10,.02]);f1=np.interp(y,[-.5,0,.35,.8,1.2,1.5],[1.25,.95,.62,.28,-.15,-.75]);fr=(f0*(1-sl)+f1*sl)*(.25+.75*k_)
    T=hi*(1-ss(-1.5,-4.2,u))-.30*ss(-1.9,-4.2,u)-(.32*ss(.55,1.,(a/l+.5)) if E_ else 0)+.055*nz(.9,5)+.022*nz(.28,6);soil=ss(1.30,1.15,y)*(1-sl);D=smax((u-fr)*.9-.07*nz(.75,7)-soil*(.07*nz(.30,8,1.6)+.03*nz(.13,9)),Y-T,.10);lo=F.lo
    SL=(np.broadcast_to(sl,X.shape)).astype('f4');KK=np.broadcast_to(k_,X.shape).astype('f4');lm=l/2
    def trim(P,N,T):
        s_,u_=bent(P[:,0],P[:,2],Rc);h=F.h*.6;c=s_.copy()
        for sg in(-1,1):
            if E_ and sg==(-1 if k=='end_b' else 1):continue
            n=abs(s_-sg*lm)<h;c[n]=sg*lm
        x,z=unbend(c,u_,Rc);P=P.copy();P[:,0]=x;P[:,2]=z;q=abs(c[T]);return P,N,T[(q.max(1)<=lm+1e-6)&(q.min(1)<lm-1e-6)&(P[T][:,:,1].mean(1)>-.30)]
    def col(P,N,li):
        X,Y,Z=P.T;q=Y/np.maximum(at(KK,P,lo,F.h),.3);s1=at(SL,P,lo,F.h);m=np.maximum(ss(.34,.62,N[:,1]+.16*fbm(X,Z+Y,.35,2640))*np.maximum(ss(1.0,1.15,q),np.maximum(s1*.9+.2*fbm(X,Z,.4,2642),ss(.22,.05,q)*ss(-.05,.2,fbm(X,Z,.6,2643)+.15))),ss(1.24,1.32,q+.05*fbm(X,Z,.3,2641)));m=np.maximum(m,ss(-1.1,-1.3,bent(X,Z,Rc)[1]));m=np.maximum(m,ss(.5,.25,at(KK,P,lo,F.h)));hum=ss(.75,1.15,q+.1*fbm(X+Z,Y,.5,2644));c=(1.02+.16*fbm(X+Z,Y*2,.5,2645))[:,None]*(np.array([1.20,1.06,.90])*(1-hum[:,None])+np.array([.66,.60,.52])*hum[:,None]);return np.where((m>.5)[:,None],turfcol(P,li,2646),c*(.25+.75*li)[:,None]),m
    n_='grass_step_'+k;L=stone(n_,F,D,int(1150*l),col,err=.016,tile=1.9,skin_='figearth',soft=TURF,trim=trim);P,N=sow(R,L,int(62*l),lambda P,N:(lambda u:.16+2.2*bell(u+.0,.30)*ss(.5,1.2,P[:,1])+.5*ss(.1,.5,u))(bent(P[:,0],P[:,2],Rc)[1])*ss(.0,.10,P[:,1])*ss(-.2,.2,N[:,1]));s_,u_=bent(P[:,0],P[:,2],Rc);o=np.stack([np.cos(s_/Rc),0*s_,np.sin(s_/abs(Rc))*np.sign(Rc)],1)*(ss(-.35,.05,u_)*ss(.9,.3,u_))[:,None];L.append(blades(R,P,N,R.uniform(.13,.27,len(P))*(.48+.52*bell(u_,.45)),9,out=o))
    # fine roots out of the earth under the turf
    A=np.concatenate([p['P'] for p in L if p['skin']=='figearth']);B=np.concatenate([p['N'] for p in L if p['skin']=='figearth']);i=np.where((A[:,1]>.85)&(A[:,1]<1.25)&(B[:,0]>.3))[0]
    for j in(R.choice(i,int(3.2*l)) if len(i) else []):p=A[j];o=unit(B[j]*[1,0,1]);m=R.uniform(.25,.8);C=spline([p-o*.06,p+o*.05-V(0,.04,0),p+o*.07+V(R.normal()*.06,-m*.5,R.normal()*.08),p+o*.03+V(R.normal()*.1,-m,R.normal()*.14)],.09);C[:,0]+=.0;L.append(tube('roots','driftbark',C,np.linspace(R.uniform(.010,.024),.004,len(C)),K=4,turn=1.,uk=.12,col=.95))
    write_model(n_,L)
FIG={'pictures':pictures3,'sunning_stone':sunning_stone,**{'black_rim_'+k:(lambda k=k:black_rim(k)) for k in BLACK},**{'great_root_'+k:(lambda k=k:great_root(k)) for k in ROOTS},**{'grass_step_'+k:(lambda k=k:grass_step(k)) for k in STEP}}
if want3!=['-']:
    for n_ in want3 or FIG:FIG[n_]()
