# THE FORD, the Ford crabs' ground: what people built to cross (slabs, a hand line), what the water did to it (slabs undercut, wrack), what the crabs did with the rest (bitten posts, holes, a hoard, a cast shell).   python ford.py <out folder> <plain folder> [pictures|names]      then works.mjs
#   0 is the SAND UNDER THE WATER, the water stands up to .4 above it. The water runs toward +z: everything that trails, trails there. Plain copies needed: old_slab, old_slab_b, fordcrab, hauler
import sys,os
me0=os.path.dirname(os.path.abspath(__file__));want=sys.argv[3:];sys.argv=[os.path.join(me0,'campside.py'),sys.argv[1],sys.argv[2],'-'];exec(open(os.path.join(me0,'campside.py'),encoding='utf8').read())
WL=.30
def pictures():
    S=Image.open(os.path.join(me0,'../../../game/vista/assets/world/grounds.avif')).convert('RGB');n=S.width;sand=(np.asarray(S.crop((0,2*n,n,3*n)),'f4')/255).mean((0,1))
    E=square1(pic('ford-pellets'));E=cl(E/E.mean((0,1))*sand);put('pellets',E,2.6);put('wrack',tone(square1(pic('ford-wrack')),.85,1.15),2.8);put('basket',tone(square1(pic('ford-basket')),.8,1.05),2.6)
    a=Image.open(os.path.join(art,'ford-weed.webp')).convert('RGBA');w,h=a.size;c=np.asarray(a,'f4')/255;k=(slice(int(h*.10),int(h*.30)),slice(int(w*.315),int(w*.435)));C=bleed(c[k][...,:3],cl((c[k][...,3]-.25)/.5));put('weed',tone(square1(C,512,512),.9,1.35),1.8)
# --- hands
def wet(L,lo=0.):# dark and green where the water stands, a slimy band over it, dry above
    for p in L:
        P=p['P'];y=P[:,1]-lo+.035*np.sin(P[:,0]*7.1+P[:,2]*3.3)+.025*np.sin(P[:,2]*11.7-P[:,0]*5.1);a=sm(WL+.13,WL-.02,-(-y)) if 0 else 1-sm(WL-.04,WL+.12,y);b=np.exp(-((y-WL-.03)/.06)**2);c=1-a[:,None]*(1-np.array([.50,.53,.44]));c=c*(1-b[:,None]*(1-np.array([.66,.80,.50])));p['C']=(p['C']*c).astype('f4')
    return L
def ribbon(R,p,n=9,l=.5,node='weed',spread=.10,top=None,col=1.):# weed that holds on at p and streams off with the water, toward +z, on its face
    p=V(*p);o=[];top=WL if top is None else top
    for _ in range(n):
        q=p+V(R.normal()*spread,R.normal()*.025,R.normal()*.02);m=l*R.uniform(.5,1.25);w=R.uniform(.010,.022);x=R.normal()*.22;ph=R.uniform(0,6);G=[];U=[];N=[];o_=R.random(2);st=5
        for i in range(st+1):
            t=i/st;y=q[1]+(min(q[1],top+.012)-q[1])*min(1,t*2.4)+.010*math.sin(ph+t*7);c=q+V(x*m*t+.035*math.sin(ph+t*6),0,m*t*(.55+.45*t));c[1]=y
            for s in(-1,1):G.append(c+V(s*w*(1-t**3*.9),.004*s,0));U.append((o_[0]+s*.06,o_[1]+t*m*1.6));N.append((s*.25,1,.1))
        I=[(i*2+a,i*2+b,i*2+c) for i in range(st) for a,b,c in((0,2,1),(1,2,3))];c=R.uniform(.7,1.25)*col;a=part(node,'weed',G,N,U,I,c);o.append(a);b=dict(a);b['I']=a['I'][:,::-1].copy();b['P']=(a['P']-np.array([0,.004,0],'f4'));o.append(b)
    return o
SL={}
def slab(R,w,d,h,kind=None,worn=True):# one of the old road's slabs, its edges struck straight: w by d, h thick, its top at 0
    k=kind or R.choice(['old_slab','old_slab_b'])
    if k not in SL:SL[k]=glb(k)
    m=SL[k];P=m['P']-(m['P'].max(0)+m['P'].min(0))/2;s=np.ptp(P,axis=0);P=P*np.array([w*1.24/s[0],h/s[1],d*1.24/s[2]],'f4');L=[part('stones',k,P,m['N'],m['U'],m['I'],1.2)]
    for n,e in(((1,0,0),w/2),((-1,0,0),w/2),((0,0,1),d/2),((0,0,-1),d/2)):
        a=R.normal()*.035;nn=rot('y',a)@V(*n);L=cleave(L,nn,e*R.uniform(.96,1.),R,.02)
    for p in L:
        if p['skin']=='split':p['skin']='reef';p['U']=(p['U']*.25).astype('f4');p['C']*=.8
        p['P']=(p['P']-np.array([0,h/2,0],'f4')).astype('f4')
    return L
def cobbles(R,n,at,lo=.08,hi=.30):# rolled by the water
    L=[]
    for i in range(n):
        a=lo+(hi-lo)*R.random()**2;x,z=at(i);q=boulder(R,a,.85,1.) if a>.31 else stone(R,a,20,1.05);q=dict(q);q['node']='stones';q['skin']='reef';q['U']=(q['U']*.2).astype('f4');q['C']=(np.ones_like(q['P'])*R.uniform(.62,1.05)).astype('f4');L.append(move(q,rot('y',R.uniform(0,6.28)),(x,a*.16,z)))
    return L
def sandbed(name,X,Y,Z,col,skin='pellets',node='sand',uv=1.):# a grid that runs out under the sand
    a,b=X.shape;e=.02;gx=np.gradient(Y,axis=0)/np.maximum(abs(np.gradient(X,axis=0)),1e-4)*np.sign(np.gradient(X,axis=0)+1e-9);P=np.stack([X,Y,Z],-1);N=np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0));N=N*np.sign(N[...,1:2]+1e-12);o=(np.arange(a-1)[:,None]*b+np.arange(b-1)).ravel();I=np.concatenate([np.stack([o,o+1,o+b],1),np.stack([o+1,o+b+1,o+b],1)]);q=P.reshape(-1,3)[I][:,:,1].max(1)>-.02;return part(node,skin,P,N,np.stack([X,Z],-1)/uv,I[q],np.asarray(col).reshape(-1,3) if np.ndim(col)>1 else col)
def post(R,x,z,h,r=.075,lean=(0,0),node='posts'):# driven into the sand
    b=V(x+lean[0]*h,h,z+lean[1]*h);return pole((x-lean[0]*.1,-.10,z-lean[1]*.1),b,r,R,node,.015,9,.10),b
def fan(R,at,n=V(0,.8,.6),s=.13):# a pale scallop tied on, as big as a hand, so that the line is found at night
    n=unit(n);u=unit(np.cross(V(0,1,0),n)+V(1e-6,0,0));v=np.cross(n,u);m=6;g=np.linspace(-.5,.5,m+1);A,B_=np.meshgrid(g,g);P=V(*at)+(A[...,None]*u+B_[...,None]*-v)*s+n*((1-(A*A+B_*B_)*3.2)*s*.18)[...,None];U=np.stack([(.5+A*.98)/4,(.5+B_*.98)/3],-1);return sheetgrid('marks','shells',P.reshape(-1,3),np.broadcast_to(n,(len(P.reshape(-1,3)),3)),U.reshape(-1,2),m,m,1.25)
# ---- BUILT
def ford_slabs():
    R=rnd(401);L=[];T=.47
    for row,z in((0,-.60),(1,.62)):
        x=-3.2+(0 if row else .0)
        for i in range(4):
            w=(1.62,1.50,1.70,1.58)[(i+row*2)%4]
            if x+w>3.2:w=3.2-x
            q=slab(R,w-.02,1.19,.30,('old_slab','old_slab_b')[(i+row)%2]);M=rot('y',R.choice([0,math.pi]))@rot('z',R.normal()*.016)@rot('x',R.normal()*.016);L+=[move(p,M,(x+w/2,T+R.normal()*.014,z+R.normal()*.02)) for p in q];x+=w
    L+=cobbles(R,120,lambda i:(R.uniform(-3.25,3.25),R.choice([-1,1])*(1.12+abs(R.normal())*.28)),.10,.36);L+=cobbles(R,40,lambda i:(R.uniform(-3.1,3.1),R.uniform(-1.1,1.1)),.22,.36)
    wet(L)
    for x in np.linspace(-3.0,3.0,15):L+=ribbon(R,(x+R.normal()*.1,.36,1.20),11,.55)
    for x in(-2.4,-.7,1.5):L+=ribbon(R,(x,.40,-1.18),5,.2,spread=.14,top=.40)
    write_model('ford_slabs',L)
def ford_slabs_broken():# the sand has gone from under it: they slid, tipped and broke, and the small stones went farther
    R=rnd(411);L=[];T=.47;put_=lambda q,M,at:L.extend([move(p,M,at) for p in q])
    put_(slab(R,1.55,1.16,.30,'old_slab'),rot('x',.03),(-2.42,T,-.60));put_(slab(R,1.5,1.16,.30,'old_slab_b'),rot('x',.13)@rot('z',-.03),(-2.42,T-.03,.66))
    put_(slab(R,1.6,1.16,.30,'old_slab_b'),rot('y',.10)@rot('z',-.17),(-.80,T-.06,-.55))# its end has sunk
    put_(slab(R,1.6,1.14,.30,'old_slab'),rot('y',-.42)@rot('x',.62),(-.55,.52,1.05))# lies against the last that held
    put_(slab(R,1.55,1.14,.30,'old_slab'),rot('y',.5)@rot('x',.16)@rot('z',.10),(1.05,.24,1.95))# slid
    q=slab(R,1.7,1.16,.28,'old_slab_b');n=unit(V(1,0,.35))# broken in two
    for s,M,at in((1,rot('y',.15)@rot('z',-.24),(.92,.33,-.32)),(-1,rot('y',-.25)@rot('z',.20),(1.48,.30,-.20))):
        h=cleave([dict(p) for p in q],n*s,.02,R,.05)
        for p in h:
            if p['skin']=='split':p['skin']='reef';p['U']=(p['U']*.25).astype('f4')
        put_(h,M,at)
    put_(slab(R,1.3,1.0,.28,'old_slab'),rot('y',1.1)@rot('x',.95),(2.55,.50,.85))# stands on its edge
    def at(i):t=R.random();return(-1.6+4.6*R.random()+t*.3,.1+t*3.1+R.normal()*.25)
    L+=cobbles(R,150,at,.07,.34);L+=cobbles(R,34,lambda i:(R.uniform(-3.2,-1.6),R.choice([-1,1])*(1.15+abs(R.normal())*.2)),.1,.34);wet(L)
    for x,y,z,n in((-2.9,.36,1.24,10),(-2.2,.33,1.26,11),(-.2,.38,1.55,12),(-.9,.34,1.45,9),(1.5,.20,2.5,11),(.8,.22,2.45,9),(2.6,.45,1.1,10),(1.6,.28,.35,10),(.6,.3,.25,8)):L+=ribbon(R,(x,y,z),n,.6)
    write_model('ford_slabs_broken',L)
def handline(R,a,b,sag,r=.026,low=None):
    a,b=V(*a),V(*b);t=np.linspace(0,1,13);C=a+(b-a)*t[:,None];C[:,1]-=4*sag*t*(1-t)
    if low is not None:C[:,1]=np.maximum(C[:,1],low)
    return tube('ropes','rope',smooth(C,1),r,K=6,turn=.115)
def ford_rail():
    R=rnd(421);L=[];X=(-3.8,-1.95,-.05,1.85,3.7);LN=((.02,.02),(-.03,.05),(.05,.03),(.20,.34),(.03,.02));H=(1.32,1.24,1.30,1.28,1.18);tops=[]
    for x,l,h in zip(X,LN,H):
        q,b=post(R,x,R.normal()*.05,h,.085,l);L+=q;k=b-V(l[0],1,l[1])*.26;tops.append(k);L.append(lash(k,(l[0],1,l[1]),.098,R,4,.024));L+=fan(R,b+V(0,.035,.0),V(R.normal()*.15,1,.16),.38)
        L+=cobbles(R,7,lambda i:(x+R.normal()*.16,R.normal()*.16),.10,.24)
    for i in range(3):L.append(handline(R,tops[i],tops[i+1],(.20,.16,.26)[i]))
    # from the one that leans it has slipped down, and after it hangs in the water
    a=tops[3];L.append(handline(R,a,tops[4]+V(0,-.1,0),.62,low=WL-.02))
    e=tops[4];C=spline([e,e+V(.25,-.18,.15),e+V(.45,-.55,.45),V(4.25,WL,1.0),V(4.15,WL-.01,1.7),V(4.4,WL,2.3),V(4.25,WL-.01,2.9)],.10);L.append(tube('ropes','rope',C,.026,K=6,turn=.115));L+=fray('ropes',C[-1],C[-1]-C[-3],R,.026,10,.25,0,WL-.02)
    wet(L)
    for x in X:L+=ribbon(R,(x,WL+.05,.07),10,.5,spread=.05)
    for p in C[14::5]:L+=ribbon(R,p,5,.35,spread=.04)
    for x in(2.5,2.8,3.1):L+=ribbon(R,(x,WL+.02,.25),8,.45,spread=.07)
    write_model('ford_rail',L)
# ---- BROKEN BY WATER
def moundgrid(a,b,h,R,nt=64,nr=16,rough=.05,peak=1.1,hole=None):
    ph=R.uniform(0,6.28,6);rim=lambda t:1+.09*np.sin(2*t+ph[0])+.07*np.sin(3*t+ph[1])+.05*np.sin(5*t+ph[2])+.04*np.sin(9*t+ph[3])+.025*np.sin(17*t+ph[4]);t=np.arange(nt+1)/nt*2*np.pi;r=(np.arange(nr+1)/nr)*1.10;Q,T=np.meshgrid(r,t,indexing='ij');k=Q*rim(T);X=np.cos(T)*a*k;Z=np.sin(T)*b*k;f=rough2(X,Z,rnd(int(R.integers(9999))),[(.9,.5),(.4,.5),(.18,.35)]);f[:,-1]=f[:,0]
    Y=h*np.maximum(0,1-Q**1.6)**peak+rough*f*sm(1.1,.7,1.8-Q-.0)*(1-sm(.8,1.05,Q)*.5)-.12*np.maximum(Q-.96,0);return X,Y,Z,Q,f,rim
def driftwood(R,a,b,r,br=2,node='wood'):# barked by the river, grey, its roots or limbs worn to stumps
    a,b=V(*a),V(*b);l=np.linalg.norm(b-a);C=even(np.array([a,(a+b)/2+V(R.normal()*.05*l,R.random()*.05*l,R.normal()*.06*l),b]),.16);C=smooth(C,3);t=np.linspace(0,1,len(C));L=log(node,C,r*(1.15-.55*t)*(1+.05*np.sin(t*19)),R,K=10)
    for i in range(br):q=R.uniform(.25,.85);p=C[int(q*(len(C)-1))];d=unit(unit(b-a)*.6+V(R.normal()*.6,R.uniform(.2,.8),R.normal()*.6));m=l*R.uniform(.10,.24);s=even(np.array([p,p+d*m*.5,p+d*m+V(0,.05,0)]),.10);L.append(tube(node,'timber',s,np.linspace(r*.55,r*.16,len(s)),K=7,turn=1.));
    return L
STRAW=[V(1.25,1.06,.66),V(1.15,.92,.56),V(.92,.76,.54),V(.80,.74,.64)]
def strip(node,C,w,col,R,skin='timber'):# a flat blade along C, its point at the end, seen from both sides
    C=np.asarray(C,float);n=len(C);T=np.gradient(C,axis=0);S=np.cross(T,V(0,1,0));S/=np.linalg.norm(S,axis=1,keepdims=True)+1e-6;t=np.linspace(0,1,n);W=(w*(1-t**2.2*.94))[:,None];P=np.stack([C-S*W,C+S*W],1).reshape(-1,3);o=R.random(2);U=np.stack([np.tile([o[0],o[0]+.08],n),np.repeat(o[1]+t*1.2,2)],-1);I=[(i*2+x,i*2+y,i*2+z) for i in range(n-1) for x,y,z in((0,1,2),(1,3,2))]
    P_=P[I];f=np.cross(P_[:,1]-P_[:,0],P_[:,2]-P_[:,0])[:,1]<0;I=np.array(I);I[f]=I[f][:,[0,2,1]];return both(part(node,skin,P,np.broadcast_to(V(0,1,0),P.shape)+S.repeat(2,0)*.01,U,I,col),(.5,.5,.5))
def lying(R,x,z,a,l,Yat,lift=.02,head=.35):# a reed torn out and laid down by the water: bent where it broke, its leaves and sometimes its head still on it
    c=STRAW[int(R.choice(4,p=(.34,.30,.22,.14)))]*R.uniform(.82,1.);d=V(math.cos(a),0,math.sin(a));e=V(-d[2],0,d[0]);k=R.normal()*.16;q=R.uniform(.35,.7);bow=R.normal()*.09;C=[]
    for t in np.linspace(0,1,7):r=V(x,0,z)+d*l*(t-.5)+e*l*(bow*4*t*(1-t)+k*max(0,t-q));r[1]=Yat(r[0],r[2])+lift+.012*math.sin(t*5+x*9);C.append(r)
    C=np.array(C);C[:,1]=smooth(C,1)[:,1];L=[tube('reeds','timber',C,np.linspace(.0125,.006,7)*R.uniform(.85,1.2),K=4,turn=1.,col=c)]
    for _ in range(R.integers(1,4)):
        i=R.integers(1,6);b=a+R.choice([-1,1])*R.uniform(.2,.75);m=R.uniform(.28,.6);g=V(math.cos(b),0,math.sin(b));h=V(-g[2],0,g[0])*R.normal()*.14;B=[]
        for t in np.linspace(0,1,5):r=C[i]+g*m*t+h*m*t*t;r[1]=max(Yat(r[0],r[2])+.012,C[i][1]-.03*t);B.append(r)
        L+=strip('reeds',B,R.uniform(.011,.019),c*R.uniform(.85,1.05),R)
    if R.random()<head:
        g=unit(C[-1]-C[-2]);o=V(-g[2],0,g[0])
        for v in(-.17,0,.16):r=[C[-1]+(g+o*v*t)*.30*t+V(0,.012,0) for t in np.linspace(0,1,4)];L+=strip('reeds',r,.022,V(.92,.74,.50)*R.uniform(.8,1.1),R)
    return L
def trail(R,p,n,l,sway,top=WL):# weed hanging on and streaming off with the water: the strands share one slow wave, no two of a length, and lie ON the water
    L=[];ph=R.uniform(0,6);p=V(*p)
    for i in range(n):
        m=l*R.uniform(.35,1.15);q=p+V(R.normal()*.16,0,R.normal()*.10);dx=R.normal()*.20+sway;C=[]
        for t in np.linspace(0,1,8):C.append(V(q[0]+dx*m*t+.13*l*math.sin(ph+t*4.6*m/l+i*.05)*t,q[1]+(min(q[1],top+.014)-q[1])*min(1,t*3)+.004*math.sin(t*9+i),q[2]+m*t))
        L+=strip('weed',C,R.uniform(.014,.030),V(.62,.80,.42)*R.uniform(.65,1.15),R,'weed')
    return L
def ford_wrack():# the water runs toward +z and has bent the heap round the posts like a bow: thick in the middle, two tails that trail away
    R=rnd(431);L=[]
    for x,l in((-1.15,(-.05,.16)),(1.0,(.04,.22))):q,b=post(R,x,.55,1.15,.085,l);L+=q;L.append(lash(b-V(l[0],1,l[1])*.24,(l[0],1,l[1]),.098,R,4,.024))
    a=V(-1.19,.92,.70);L.append(tube('ropes','rope',spline([a,a+V(-.15,-.3,.25),V(-1.5,.33,1.3),V(-1.2,.31,1.9),V(-1.45,.30,2.4)],.1),.026,K=6,turn=.115))
    bow=lambda x:-.30+.125*x*x+.05*np.sin(x*2.7);X,Y,Z,Q,f,rim=moundgrid(2.45,.74,.50,R,84,15,.09,.9);Y=Y*(1-.45*(np.abs(X)/2.45)**1.6)-.02;Z=Z*(1-.45*(np.abs(X)/2.45)**2)+bow(X);L.append(sandbed('',X,Y,Z,(.9+.18*f)[...,None]*np.ones(3),'wrack','wrack',1.05))
    def y(x,z):q=cl(1-((z-bow(x))/.80)**2)*cl(1-(abs(x)/2.5)**2.4);return max(WL*.98,.10+.44*q**.6)
    def drift(a,b,r,n):
        a,b=V(*a),V(*b);a[2]+=bow(a[0]);b[2]+=bow(b[0]);return driftwood(R,a,b,r,n)
    L+=drift((-2.3,.34,.05),(1.2,.55,-.02),.115,4);L+=drift((.1,.56,-.34),(2.45,.33,.10),.085,3);L+=drift((-1.7,.30,-.42),(-.3,.55,.28),.055,3);L+=drift((.5,.46,.35),(1.9,.34,-.25),.05,2);L+=drift((-2.1,.33,.3),(-.9,.45,-.05),.04,2)
    for i in range(96):
        x=R.uniform(-2.35,2.35);z=bow(x)+R.normal()*.34*(1-abs(x)/4);a=math.atan(.25*x)+R.normal()*(.20 if i%6 else .8)+(math.pi if R.random()<.5 else 0);L+=lying(R,x,z,a,R.uniform(.6,1.7)*(1-abs(x)/6),y,.02+.05*R.random())
    for p in L:
        if p['node'] in('wood','posts'):p['C']*=.92
    wet([p for p in L if p['node'] in('wood','posts','ropes')])
    for x,n,l,q in((-1.75,15,1.5,.55),(.35,8,.7,-.35),(1.55,12,1.05,-.6)):L+=trail(R,(x,.33,bow(x)+.30),n,l,q)# three, none like the next, drawn sideways: a row of even ones looks like ribs
    write_model('ford_wrack',L)
def wrack_line(name,seed,l,bend,wide):# what a flood leaves where it stood last: a low winding line of reeds, twigs, weed and shells along a bank, nowhere straight and twice nearly broken off. +z: the water's side
    R=rnd(seed);L=[];n=int(l/.09);u=np.linspace(-1,1,n);v=np.linspace(-1,1,11);A,B=np.meshgrid(u,v,indexing='ij');ph=R.uniform(0,6);mid=lambda x:bend*(x/l*2)**2-bend*.4+.10*np.sin(x*2.1+ph)+.05*np.sin(x*4.7+ph*2);br=lambda x:wide*(.34+.66*(.5+.5*np.sin(x*2.9+ph*3))**.8*(.75+.25*np.sin(x*7.3+ph)))*cl((1-np.abs(x/l*2))*5)**.6
    X=A*l/2;w=br(X);h=.06+.20*w/wide;Yf=lambda x,z:(.06+.20*br(x)/wide)*cl(1-((z-mid(x))/(br(x)+.02))**2)**.75*cl((1-abs(x/l*2))*6)
    Z=mid(X)+B*w*1.06+.05*rough2(X,B*w*3,rnd(seed+1),[(.15,.4)]);Y=h*(1-np.abs(B)**2.4)*cl((1-np.abs(A))*6)+.022*rough2(X,Z,rnd(seed+2),[(.10,.3),(.05,.12)])*(1-np.abs(B)**4)-.03*np.abs(B)**6-.03*(np.abs(A)>.995);L.append(sandbed('',X,Y,Z,(.80+.34*(1-np.abs(B)))[...,None]*np.ones(3),'wrack','wrack',.9))
    y=lambda x,z:max(.0,float(Yf(x,z)))
    for i in range(int(l*15)):
        x=R.uniform(-l/2,l/2)*.97;z=mid(x)+R.normal()*.42*br(x)+(.08 if i%5==0 else 0);e=.05;a=math.atan((mid(x+e)-mid(x-e))/2/e)+R.normal()*(.22 if i%5 else .9)+(math.pi if R.random()<.5 else 0);L+=lying(R,x,z,a,R.uniform(.45,1.35),y,.012+.03*R.random(),.3)
    for i in range(int(l*.9)):
        x=R.uniform(-l/2,l/2)*.8;m=R.uniform(.5,1.15);a=R.normal()*.35;z=mid(x);d=V(math.cos(a),0,math.sin(a))*m/2;f=lambda q:V(q[0],y(q[0],q[2])+.035,q[2]);L+=driftwood(R,f(V(x,0,z)-d),f(V(x,0,z)+d),R.uniform(.018,.045),2)
    for i in range(int(l*2.5)):x=R.uniform(-l/2,l/2)*.95;z=mid(x)+br(x)*R.uniform(-.2,1.25);L.append(clam(R,rot('z',R.normal()*.2)@rot('x',R.normal()*.2)@rot('y',R.uniform(0,6.28)),(x,y(x,z)+.02,z),int(R.integers(0,8)),R.uniform(.07,.13)))
    write_model(name,L)
def clam(R,M,at,q,s):# one of the twelve shells and bones of the picture `shells`
    m=4;g=np.linspace(-.5,.5,m+1);A,B_=np.meshgrid(g,g);d=(.10,.26,.34,.24,.42,.5,.10,.16,.22,.12,.2,.08)[q];P=np.stack([A*s,(1-(A*A+B_*B_)*3.2)*s*d*.5,B_*s],-1);nn=np.stack([A*3.2*d,np.ones_like(A),B_*3.2*d],-1);U=np.stack([(q%4+.5+A*.98)/4,(q//4+.5+B_*.98)/3],-1);o=(np.arange(m)[:,None]*(m+1)+np.arange(m)).ravel();I=np.concatenate([np.stack([o,o+1,o+m+2],1),np.stack([o,o+m+2,o+m+1],1)]);return move(part('shells','shells',P,unit(nn),U,I,R.uniform(.95,1.25)),M,at)
# ---- WHAT THE CRABS DID
def chipwood(R,n,at,lo=.05,hi=.16):
    L=[]
    for i in range(n):x,z=at(i);a=R.uniform(lo,hi);q=shard(R,a,.22,R.uniform(.8,1.1),'torn');q['node']='chips';L.append(move(q,rot('y',R.uniform(0,6)),(x,.02,z),(1.5,1,.7)))
    return L
def neck(C,r,at,dp,w=.085):# bitten from two sides
    y=C[:,1];return r*(1-dp*np.exp(-((y-at)/w)**2))
def bitpost(R,x,z,lean,top,bite,dp,r=.088):# r along it: the bite shows the fresh wood
    C=even(np.array([V(x-lean[0]*.1,-.1,z-lean[1]*.1),V(x+lean[0]*top,top,z+lean[1]*top)]),.035);rr=neck(C,r,bite,dp);L=log('posts',C,rr,R,K=11);q=L[0];y=q['P'][:,1];k=np.exp(-((y-bite)/.075)**2)
    # the bitten ring by itself, in torn wood, a hair outside
    i=np.where(abs(C[:,1]-bite)<.10)[0]
    if len(i)>2:
        R2=rr[i]*(1.03+.06*R.normal(size=len(i)));t=tube('posts','torn',C[i],R2,11,.5);t['C']*=1.15;n=t['P']-np.repeat(C[i],12,0);t['P']=(t['P']+n*(.10*np.sin(np.arange(len(n))*2.1))[:,None]).astype('f4');t['P'].reshape(len(i),12,3)[:,11]=t['P'].reshape(len(i),12,3)[:,0];L.append(t)
    return L
def ford_bitten():
    R=rnd(441);L=[]
    L+=bitpost(R,-1.5,-.05,(.03,.03),1.25,.62,.58);L+=fan(R,(-1.46,1.29,0.),V(.1,1,.16),.38);L.append(lash((-1.47,1.0,0),(.03,1,.03),.098,R,4,.024))# nearly through
    L+=bitpost(R,.15,.10,(.02,0),.52,.53,.72)# through: the stump, sharp as a pen
    c=(.15,.56,.10);L+=[tube('posts','torn',np.array([V(*c)+V(R.normal()*.02,-.06,R.normal()*.02),V(*c)+V(R.normal()*.03,R.uniform(.03,.13),R.normal()*.03)]),np.array([.026,.003]),5,.5,1.15) for _ in range(9)]
    L+=log('posts',even(V((.55,.16,.62),(1.28,.14,1.05)),.06),np.linspace(.03,.088,15)[np.clip(np.arange(len(even(V((.55,.16,.62),(1.28,.14,1.05)),.06))),0,14)],R,K=11)# what stood on it
    L.append(lash((1.05,.145,.915),(.73,-.02,.43),.098,R,4,.024));L+=fan(R,(1.36,.24,1.12),V(.3,1,.2),.36)
    L+=bitpost(R,1.75,-.10,(-.02,-.02),.34,.36,.66)
    a=V(-1.47,1.0,.0);C=spline([a,a+V(.35,-.35,.05),V(-.75,.33,.18),V(-.2,.28,.5),V(.35,.24,.75),V(1.05,.24,.92)],.09);L.append(tube('ropes','rope',C,.026,K=6,turn=.115));d=spline([V(1.10,.24,.92),V(1.5,.1,1.2),V(1.7,.04,1.45)],.09);L.append(tube('ropes','rope',d,.026,K=6,turn=.115));L+=fray('ropes',d[-1],d[-1]-d[-3],R,.026,9,.2,0,.0)
    wet(L);f=[p for p in L if p['skin']=='torn']
    for p in f:p['C']=np.maximum(p['C'],.78).astype('f4')
    L+=chipwood(R,64,lambda i:(((-1.5,.15,1.75)[i%3])+R.normal()*.26,(-.05,.1,-.1)[i%3]+.12+R.normal()*.24));L+=ribbon(R,(-1.5,WL+.04,.05),9,.45,spread=.05)+ribbon(R,(1.75,WL,.0),7,.4,spread=.05)+ribbon(R,(.9,.24,.95),7,.4,spread=.2)
    write_model('ford_bitten',L)
def burrows(R,holes,ext,seed):# sand thrown up round mouths as broad as a crab is high and as long as it is wide; they go in sideways
    a,b=ext;nx,nz=int(a*2/.052),int(b*2/.052);X,Z=np.meshgrid(np.linspace(-a,a,nx),np.linspace(-b,b,nz),indexing='ij');f=rough2(X,Z,rnd(seed),[(.8,.4),(.3,.45),(.13,.4)]);Y=np.full(X.shape,-.06)+.0;D=np.zeros(X.shape)
    for x,z,t,s in holes:
        c,q=math.cos(t),math.sin(t);u=((X-x)*c+(Z-z)*q)/s;v=(-(X-x)*q+(Z-z)*c)/s;w=.07*f
        d=np.maximum(0,np.hypot(u/.80,v/.34)+w*.8)# the mouth
        m=np.maximum(0,np.hypot(u/1.35,(v-.35)/1.05)+w)# the heap is thrown out before it
        heap=.30*s*np.maximum(0,1-m**1.5)*(1+.35*f);back=.10*s*(1+.8*f)*np.exp(-((np.hypot(u/1.0,(v+.15)/.62)-.85)/.28)**2);y=np.maximum(heap,back)
        groove=np.exp(-(abs(abs(u)-.28)/.10)**2)*sm(.3,.6,v)*(1-sm(1.0,1.5,v))*.05;y=y-groove*(.6+.4*np.sin(v*21))
        ins=1-sm(.80,1.12,d);y=(y*1.12)*(1-ins)+(.085)*ins;Y=np.maximum(Y,y+(-.05)*sm(.85,1.1,m)*(1-ins));D=np.maximum(D,1-sm(.62,1.0,d))
    for _ in range(3):# sand does not stand in teeth
        q=np.pad(Y,1,mode='edge');Y=(q[1:-1,1:-1]*4+2*(q[:-2,1:-1]+q[2:,1:-1]+q[1:-1,:-2]+q[1:-1,2:])+q[:-2,:-2]+q[2:,2:]+q[:-2,2:]+q[2:,:-2])/16
    Y=Y+.008*f*(1-D);col=(1+.07*f)[...,None]*(1-D[...,None]*(1-np.array([.10,.09,.08])));return X,Y,Z,col,D
def pelletballs(R,n,at,Yat):
    Vb,Tb=ball(0);L=[];P=[];N=[];I=[];U=[];C=[];k=0
    for i in range(n):x,z=at(i);r=.014+.022*R.random()**2;y=Yat(x,z);P.append(Vb*r*np.array([1,.85,1])+V(x,y+r*.55,z));N.append(Vb);U.append(Vb[:,:2]*.02+R.random(2));I.append(Tb+k);C.append(np.full((len(Vb),3),R.uniform(.82,1.12)));k+=len(Vb)
    return part('sand','pellets',np.concatenate(P),np.concatenate(N),np.concatenate(U),np.concatenate(I),np.concatenate(C))
def heightat(X,Y,Z):
    xs,zs=X[:,0],Z[0];return lambda x,z:max(0.,float(Y[int(cl(np.searchsorted(xs,x),0,len(xs)-1)),int(cl(np.searchsorted(zs,z),0,len(zs)-1))]))
def crab_holes():
    R=rnd(451);H=[(-1.15,-.55,-.25,1.),(1.05,-.85,.35,.92),(.25,.95,-.05,1.06)];X,Y,Z,col,D=burrows(R,H,(2.9,2.6),452);L=[sandbed('',X,Y,Z,col)];y=heightat(X,Y,Z)
    def at(i):
        x,z,t,s=H[i%3];u=R.normal()*.62;v=.75+abs(R.normal())*.55;c,q=math.cos(t),math.sin(t);return x+(u*c-v*q)*s,z+(u*q+v*c)*s
    L.append(pelletballs(R,330,at,y));write_model('crab_holes',L)
def skinned(name,joints):# those triangles of a beast that hang on these bones
    d=open(f'{PLAIN}/{name}.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];J=json.loads(d[20:20+n]);B=d[28+n:];nd=[q for q in J['nodes'] if 'mesh' in q and not q.get('name','').endswith('_low')][0];p=J['meshes'][nd['mesh']]['primitives'][0];names=[J['nodes'][i].get('name') for i in J['skins'][nd['skin']]['joints']]
    def get(i):a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t={5126:'f4',5125:'u4',5123:'u2',5121:'u1',5122:'i2',5120:'i1'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];f=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or np.dtype(t).itemsize*c;return np.frombuffer(B[f:f+st*a['count']],'u1').reshape(-1,st)[:,:np.dtype(t).itemsize*c].copy().view(t).reshape(-1,c)
    at=p['attributes'];P,N,U=[get(at[k]).astype('f8') for k in('POSITION','NORMAL','TEXCOORD_0')];I=get(p['indices']).astype(int).reshape(-1,3);j=get(at['JOINTS_0']);w=get(at['WEIGHTS_0']).astype(float);top=np.array(names)[j[np.arange(len(j)),w.argmax(1)]];ok=np.isin(top,joints) if joints is not None else np.ones(len(P),bool);I=I[ok[I].all(1)];return P,N,U,I,top
def sub(P,N,U,I,node,skin,col=1.):u,inv=np.unique(I,return_inverse=True);return part(node,skin,P[u],N[u],U[u],inv.reshape(-1,3),col)
def both(p,dark=(.42,.36,.30)):b=dict(p);b['P']=(p['P']-p['N']*.004).astype('f4');b['N']=-p['N'];b['I']=p['I'][:,::-1].copy();b['C']=(p['C']*np.array(dark)).astype('f4');return[p,b]
def aim(d,u):z=unit(d);x=unit(np.cross(u,z));return np.stack([x,np.cross(z,x),z],1)# as js/fordcrab.js: basis
def crab_cast():# what a Ford crab grows out of: bleached, empty, the lid sprung open at the back, legs still spread; the lid of an older one lies on its back beside it
    P,N,U,I,top=skinned('fordcrab',['Body','root','M0','M1']);T=P[I];c=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);ny=unit(c)[:,1];h=T[:,:,1].mean(1);mid=np.percentile(P[:,1],35);isl=(ny>.05)&(h>mid-.02);lid=I[isl];low=I[~isl];bl=np.array([1.25,1.20,1.12]);L=[];B=V(0,.17,0);k0=lambda n,w:sub(*skinned('fordcrab',[n])[:4],'shell','fordcrab',bl*w)
    A=sub(P,N,U,lid,'shell','fordcrab',bl);L+=[move(q,None,B) for q in both(sub(P,N,U,low,'shell','fordcrab',bl*.9),(.80,.74,.66))]# seen from inside too
    piv=V(0,float(P[:,1].min())+.05,float(P[np.unique(lid),2].max())-.06)
    for q in both(A):q['P']=(q['P']-piv).astype('f4');L.append(move(q,rot('x',.78),piv+B+V(0,.02,0)))
    LS=(.92,1.04,1.02,.88);HIP=((.50,-.01,.20),(.54,-.01,.07),(.53,-.01,-.07),(.45,-.01,-.20));ST=((.98,1.25),(1.36,1.40),(1.80,1.36),(2.22,1.22));up=V(0,1,0)
    for s_,k in(('l',-1),('r',1)):
        for i in range(4):
            if (s_,i) in(('l',2),):continue# one went with the water
            H=V(HIP[i][0]*k,HIP[i][1],HIP[i][2])+B;an,ra=ST[i];F=V(math.sin(an)*ra*k,.02,math.cos(an)*ra);d=F-H;D=min(np.linalg.norm(d),.96*LS[i]*.995);d=unit(d);s1,s2=.47*LS[i],.49*LS[i];sd=unit(up-d*(up@d));ca=cl((s1*s1+D*D-s2*s2)/(2*s1*D),-1,1);K=H+d*ca*s1+sd*math.sqrt(1-ca*ca)*s1
            L.append(move(k0(f'{s_}{i}thigh',.98),aim(K-H,sd),H,LS[i]));L.append(move(k0(f'{s_}{i}foot',.94),aim(H+d*D-K,sd),K,LS[i]))
        if k<0:continue# and a claw
        n='R' if k>0 else 'L';dr=lambda a,p:V(math.sin(a)*math.cos(p)*k,math.sin(p),math.cos(a)*math.cos(p));S=V(.40*k,.02,.34)+B;d=dr(.95,-.12);L.append(move(k0(n+'arm',.98),aim(d,up),S));W=S+d*.32;e=dr((-.35,.25)[k>0],-.14);M=aim(e,up);L.append(move(k0(n+'palm',1.),M,W));q=(-.45)*k;f=rot('y',q)@e;L.append(move(k0(n+'finger',1.),aim(f,up),W+M@V(-.072*k,.004,.325)))
    L=[move(p,rot('y',2.65)) for p in L]# its open back to the eye
    for q in both(A,(.62,.56,.50)):L.append(move(move(q,rot('z',math.pi),(0,.17,0)),rot('y',2.5)@rot('x',.12)@rot('z',.08),(1.95,.02,1.35),.80))
    q=k0('l1thigh',.95);L.append(move(q,rot('y',1.9)@rot('x',.06),(-1.45,.05,.95)));L.append(move(k0('l2foot',.95),rot('y',.6),(-1.0,.04,1.35)))
    for p in L:p['P'][:,1]=np.maximum(p['P'][:,1],-.05)
    R=rnd(461);L+=cobbles(R,9,lambda i:(1.95+R.normal()*.25,1.35+R.normal()*.2),.04,.10)
    write_model('crab_cast',L)
WILLOW=V(1.22,.90,.50)
def basket(R,at,M,r=.34,h=.62,bite=True,fill=None,handles=True,tone=1.):# WOVEN: stakes, a weft that goes before one and behind the next, a rim of two strands, two grips. bite: one side torn out, its stakes pushed outward
    ns=20;nr=max(7,int(h/.055));nt=ns*4;K=2;t=np.arange(nt+1)/nt*2*np.pi;v=np.arange(nr*K+1)/(nr*K);T,H_=np.meshgrid(t,v,indexing='ij');form=lambda a,q:r*(.74+.33*np.sin(np.minimum(q,1)**.8*2.05)**1.0+.03*np.sin(2*a+1.)*q);row=np.minimum((H_*nr).astype(int),nr-1);fr=H_*nr-row;prof=np.sin(np.pi*np.clip(fr,0,1));over=np.sin(ns/2*T+np.pi*(row%2));rr=form(T,H_)+prof*(.007+.011*over);tilt=1+.03*np.cos(T-.7)*H_
    X=np.cos(T)*rr;Z=np.sin(T)*rr;Y=H_*h*tilt;P=np.stack([X,Y,Z],-1);N=np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0));N=unit(N*np.sign((N*np.stack([np.cos(T),0*T,np.sin(T)],-1)).sum(-1,keepdims=True)+1e-9));one=rnd(7).uniform(.78,1.14,nr)[row];C=(one*(.34+.66*prof)*(.82+.18*over)*tone)[...,None]*WILLOW;U=np.stack([H_*h*6,T*r/.5],-1);n=nr*K+1;o=(np.arange(nt)[:,None]*n+np.arange(nr*K)).ravel();g=np.stack([o//n,o%n],1);B0=1.3
    hole=lambda a,q:((a-B0)/.98)**2+(q-1.0)**2/.50;cell=rnd(int(r*1000)).normal(size=(ns*2,nr))*.13;keep=np.array([hole((i+.5)/nt*6.283,(int(j/K)+.5)/nr)+cell[i//2,min(j//K,nr-1)]>1. for i,j in g]) if bite else np.ones(len(g),bool);o=o[keep];I=np.concatenate([np.stack([o,o+1,o+n],1),np.stack([o+1,o+n+1,o+n],1)]);a=part('basket','timber',P,N,U,I,C.reshape(-1,3));L=[a]
    b=dict(a);b['P']=(a['P']-a['N']*.014).astype('f4');b['N']=-a['N'];b['I']=a['I'][:,::-1].copy();b['C']=(a['C']*(.50+.28*H_.reshape(-1,1))).astype('f4');i_=b['I'];b['I']=i_[(i_%n).max(1)>nr*K*.66] if fill else i_;L.append(b)# of a full one only what shows over its load
    for i in range(ns):
        w=(i+.5)/ns*6.283-np.pi/ns;e=1.03;out=0.
        if bite and hole(w%6.283,.95)<1:e=R.uniform(.45,.95);out=R.uniform(.03,.10)
        q=np.linspace(0,1,7)*e;F=form(w,q)+out*(q/e)**3;L.append(tube('basket','timber',np.stack([np.cos(w)*F,q*h*(1+.03*np.cos(w-.7)*q),np.sin(w)*F],-1),.0105,K=5,turn=.8,col=WILLOW*.86*tone))
    k=np.arange(25)/24*6.283;L.append(part('basket','timber',np.vstack([np.stack([np.cos(k)*r*.78,k*0+.03,np.sin(k)*r*.78],1),[[0,.03,0]]]),np.broadcast_to([0,1,0],(26,3)),np.vstack([np.stack([np.cos(k),np.sin(k)],1)*.5,[[0,0]]]),[(i+1,i,25) for i in range(24)],WILLOW*.45))
    c0,c1=(B0+.95,B0+5.33) if bite else (0,6.283);q=np.linspace(c0,c1,58);F=form(q,1.)
    for s_ in(0,np.pi):w=q*11+s_;L.append(tube('basket','timber',np.stack([np.cos(q)*(F+.016*np.cos(w)),h*(1+.03*np.cos(q-.7))+.012+.016*np.sin(w),np.sin(q)*(F+.016*np.cos(w))],-1),.0175,K=5,turn=.5,col=WILLOW*1.02*tone))
    if handles:
        for c in((B0+1.75,B0+4.5) if bite else (.5,.5+np.pi)):
            g=np.linspace(-1,1,17);w=c+g*.30;F=form(w,1.)+.035*(1-g*g)
            for s_ in(0,np.pi):z=g*13+s_;L.append(tube('basket','timber',np.stack([np.cos(w)*F+np.cos(w)*.011*np.cos(z),h-.02+.17*(1-g**4)+.011*np.sin(z),np.sin(w)*F],-1),.0125,K=5,turn=.5,col=WILLOW*.95*tone))
    if bite:
        for i in range(22):j=R.integers(2,nr);sg=R.choice([-1,1]);w=B0+sg*.98*math.sqrt(max(.02,1-((j+.5)/nr-1)**2/.5));F=form(w,j/nr);d=V(-sg*-math.sin(w),0,-sg*math.cos(w));m=R.uniform(.05,.17);p=V(math.cos(w)*F,(j+.5)/nr*h,math.sin(w)*F);L.append(tube('basket','timber',np.array([p,p+d*m*.6,p+d*m+V(math.cos(w),R.normal()*.6,math.sin(w))*m*.45]),np.array([.011,.009,.004]),4,1.,WILLOW*R.uniform(.75,1.05)))
    if fill:
        q=np.linspace(0,1,7);w=np.arange(21)/20*6.283;W,Q=np.meshgrid(w,q,indexing='ij');y0=h*(.80 if fill=='shells' else .74);top=lambda x:y0+.11*(1-x**2);L.append(part('shells','timber',np.stack([np.cos(W)*Q*form(W,.8)*.97,top(Q),np.sin(W)*Q*form(W,.8)*.97],-1),np.broadcast_to([0,1,0],W.shape+(3,)),np.stack([W,Q],-1),[(i*7+x,i*7+y_,i*7+z) for i in range(20) for j in range(6) for x,y_,z in((j,j+7,j+1),(j+7,j+8,j+1))],V(.30,.27,.22)))
        for i in range(46):
            x=math.sqrt((i+.5)/46);w=i*2.4+R.normal()*.2;p=(math.cos(w)*x*r*.90,float(top(x))+.03+.02*R.random(),math.sin(w)*x*r*.90);T_=rot('z',R.normal()*.35)@rot('x',R.normal()*.35)@rot('y',R.uniform(0,6.28))
            if fill=='shells':L.append(clam(R,T_,p,int(R.choice([0,1,1,2,2,3,4,5,6,7])),R.uniform(.11,.17)))
            else:z=shard(R,R.uniform(.07,.14),.5,R.uniform(.8,1.1));z['node']='shells';L.append(move(z,T_,p))
    return[move(p,M,at) for p in L]
def spill(R,c,d,n,l,w,small=.10,big=.17):# shells that ran out of a basket's mouth: thick at the mouth, single far out
    L=[];d=unit(V(d[0],0,d[1]));e=V(-d[2],0,d[0])
    for i in range(n):t=R.random()**1.5;p=V(c[0],0,c[1])+d*l*t+e*R.normal()*w*(.35+.65*t);L.append(clam(R,rot('z',R.normal()*.18)@rot('x',R.normal()*.18)@rot('y',R.uniform(0,6.28)),(p[0],.02+.10*(1-t)**2*R.random(),p[2]),int(R.choice([0,1,1,2,2,3,4,5,6,7])),R.uniform(small,big)))
    return L
def hoard_baskets():# three together: one full, one half his height with cut chips, one on its side and run out
    R=rnd(501);L=basket(R,(-.62,0,-.18),rot('y',.4),.36,.58,False,'shells');L+=basket(R,(.22,0,-.52),rot('y',2.)@rot('z',.03),.30,.72,False,'chips',tone=.84);L+=basket(R,(.62,.30,.25),rot('y',-.55)@rot('x',1.47)@rot('y',.9),.32,.56,False,None,tone=.94);d=rot('y',-.55)@V(0,0,1);L+=spill(R,(.62+d[0]*.45,.25+d[2]*.45),(d[0],d[2]),44,.95,.22);L.append(tube('ropes','rope',spline([V(-.25,.03,.45),V(-.5,.03,.62),V(-.9,.03,.50),V(-.8,.03,.34),V(-.48,.05,.42),V(-.5,.03,.72),V(-.95,.03,.80)],.06),.024,K=6,turn=.115));write_model('hoard_baskets',L)
def hoard_basket_torn():# one that the crabs have had: a side out of it, on its side, shells run out, the carrying band bitten through
    R=rnd(503);L=basket(R,(0,.335,-.1),rot('y',-.3)@rot('x',1.36)@rot('y',.5),.37,.66);d=rot('y',-.3)@V(0,0,1);L+=spill(R,(d[0]*.42,-.1+d[2]*.42),(d[0],d[2]),34,.95,.26)
    C=spline([V(-.42,.05,-.35),V(-.72,.03,-.05),V(-.60,.03,.35),V(-.82,.03,.62)],.06);L.append(tube('ropes','rope',C,.026,K=6,turn=.115));L+=fray('ropes',C[-1],C[-1]-C[-2],R,.022,6,.09,0,.01);write_model('hoard_basket_torn',L)
def mask(R,at,M,w=.40,h=.56):# of the Watch: a plain white face, two slits, one crack; y is out of the face, +z its chin
    nu,nv=41,57;u=np.linspace(-1,1,nu);v=np.linspace(-1,1,nv);A,B=np.meshgrid(u,v,indexing='ij')
    half=np.sqrt(np.maximum(0,1-np.abs(B)**2.4))*(1-.22*sm(0,1,B))# broad brow, narrow chin
    X=A*half*w/2;Z=B*h/2;r=np.sqrt(np.clip(A*A*half**0+.55*B*B,0,2));g=lambda x,s_:np.exp(-(x/s_)**2)
    xx=X/(w/2);Y=.125*np.sqrt(np.maximum(0,1-.92*A*A))*np.sqrt(np.maximum(0,1-.80*np.abs(B)**2.4))
    Y+=.040*g(xx,.13)*sm(-.22,.20,B)*(1-sm(.24,.34,B))+.014*g(B+.28,.08)*g(np.abs(xx)-.38,.30)# nose, brows
    eye=sm(1.25,.75,np.hypot((np.abs(xx)-.40)/.24,(B+.10-.05*np.abs(xx))/.075));mouth=sm(1.3,.7,np.hypot(xx/.26,(B-.56)/.026));Y-=.035*eye+.012*mouth
    crack=g(xx-(-.30+.10*np.sin(B*9)+.05*np.sin(B*23)),.022)*(1-sm(-.02,.06,B))*(np.abs(B)<.99);Y-=.014*crack
    rim=sm(.90,1.,np.maximum(np.abs(A),np.abs(B)));P=np.stack([X,Y,Z],-1);du=np.gradient(P,axis=0);dv=np.gradient(P,axis=1);N=np.cross(dv,du);N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9
    c=(1-.93*eye)*(1-.75*mouth)*(1-.8*crack)*(1-.25*rim);c=c[...,None]*np.array([1.9,1.86,1.74])*(1-.10*sm(.2,1,B))[...,None];o=(np.arange(nu-1)[:,None]*nv+np.arange(nv-1)).ravel();I=np.concatenate([np.stack([o,o+1,o+nv+1],1),np.stack([o,o+nv+1,o+nv],1)])
    p=part('mask','split',P.reshape(-1,3),N.reshape(-1,3),np.stack([X,Z],-1).reshape(-1,2)*.5,I,c.reshape(-1,3));return[move(q,M,at) for q in both(p,(.5,.46,.4))]
def crab_hoard():
    R=rnd(471);X,Y,Z,col,D=burrows(R,[(-.1,-.75,.06,1.08)],(2.2,2.0),472);bed=.05*np.maximum(0,1-(np.hypot(X/1.9,(Z-.35)/1.45))**2.2)-.0;Y=np.where(D>.05,Y,np.maximum(Y,bed+.012*rough2(X,Z,rnd(5),[(.4,.6),(.15,.4)])-.05*sm(.85,1.15,np.hypot(X/1.9,(Z-.35)/1.45))));L=[sandbed('',X,Y,Z,col)];y=heightat(X,Y,Z)
    L+=basket(R,(.98,.34,.35),rot('y',-.5)@rot('x',1.32)@rot('y',.9),.36,.66);L+=basket(R,(-1.55,.02,.15),rot('y',2.)@rot('z',.16),.27,.40)
    L+=mask(R,(.02,y(.02,1.0)+.11,1.0),rot('y',-.22)@rot('x',.42))# face up, chin to the eye
    # its strap of cord, a coil bitten to lengths, a pole with its hook
    for i in range(7):a=R.uniform(0,6.28);x,z=.2+R.normal()*.55,.95+R.normal()*.32;l=R.uniform(.22,.55);d=V(math.cos(a),0,math.sin(a))*l;e=V(-d[2],0,d[0])*R.normal()*.4;p=V(x,y(x,z)+.03,z);C=spline([p,p+d*.5+e,p+d],.06);C[:,1]=[y(q[0],q[2])+.03 for q in C];L.append(tube('ropes','rope',C,.028,K=6,turn=.12,col=1.1));L+=fray('ropes',C[-1],C[-1]-C[-2],R,.024,6,.09,0,y(*C[-1][[0,2]]))
    L+=log('wood',even(V((-1.75,.12,1.12),(-.55,.10,1.42)),.12),.036,R,K=8);L+=log('wood',even(V((-.30,.09,1.55),(.55,.07,1.38)),.12),.034,R,K=8)
    for x,z,sg in((-.52,1.425,1),(-.33,1.555,-1)):L+=[tube('wood','torn',np.array([V(x-sg*.05,.10,z),V(x+sg*R.uniform(.06,.16),.10+R.normal()*.02,z+R.normal()*.03)]),np.array([.02,.002]),4,.5,1.1) for _ in range(6)]
    # clams brought home and opened, and split bones, thickest by the door
    pr=V(.17,.17,.14,.12,.08,.06,.07,.07,.04,.04,.02,.02);size=(.13,.15,.14,.12,.10,.17,.12,.11,.28,.30,.27,.30);dome=(.10,.26,.34,.24,.42,.5,.10,.16,.22,.12,.2,.08)
    for i in range(150):
        q=int(R.choice(12,p=pr/pr.sum()));k=R.random()**.6;t=R.uniform(.05,3.09);x=math.cos(t)*1.65*k+R.normal()*.08;z=-.1+math.sin(t)*1.45*k+R.normal()*.08;s=size[q]*R.uniform(.9,1.4);m=4;g=np.linspace(-.5,.5,m+1);A,B_=np.meshgrid(g,g);d=dome[q];P=np.stack([A*s,(1-(A*A+B_*B_)*3.2)*s*d*.5,B_*s],-1);nn=np.stack([A*3.2*d,np.ones_like(A),B_*3.2*d],-1);cx,cy=q%4,q//4;U=np.stack([(cx+.5+A*.98)/4,(cy+.5+B_*.98)/3],-1);o=(np.arange(m)[:,None]*(m+1)+np.arange(m)).ravel();I=np.concatenate([np.stack([o,o+1,o+m+2],1),np.stack([o,o+m+2,o+m+1],1)])
        L.append(move(part('shells','shells',P,unit(nn),U,I,R.uniform(.95,1.25)),rot('z',R.normal()*.14)@rot('x',R.normal()*.14)@rot('y',R.uniform(0,6.28)),(x,y(x,z)+.022+s*.06,z))) if math.hypot(x-.02,(z-.98))>.36 else None
    ring=lambda a,q:(math.cos(a)*1.9*q,.25+math.sin(a)*1.5*q);L.append(pelletballs(R,300,lambda i:(R.normal()*.8,.1+abs(R.normal())*.7) if i<110 else ring(R.uniform(-.4,3.5),1+R.normal()*.07),y));write_model('crab_hoard',L)
FORD=dict(pictures=pictures,ford_slabs=ford_slabs,ford_slabs_broken=ford_slabs_broken,ford_rail=ford_rail,ford_wrack=ford_wrack,ford_bitten=ford_bitten,crab_holes=crab_holes,crab_hoard=crab_hoard,crab_cast=crab_cast,hoard_baskets=hoard_baskets,hoard_basket_torn=hoard_basket_torn,wrack_line=lambda:wrack_line('wrack_line',511,6.0,.35,.42),wrack_line_b=lambda:wrack_line('wrack_line_b',517,3.6,-.45,.34))
for n_,f_ in FORD.items():
    if not want or n_ in want:f_()
