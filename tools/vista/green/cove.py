# THE RAFTMAKERS' COVE, and the banks of the Falls for the other side of the river.   python cove.py <out folder> <plain folder> [pictures|names]      then works.mjs
#   Who built here wanted to reach the island: the trunks came down the coast, were caught, drawn up, tied. The Watch let nobody go: what was finished they undid, or loaded with their stone and sank across the mouth of the bay.
#   0 is the WATER for cove_catch, great_raft, sunk_raft; the GROUND for all others. Pictures: art/cove-*
import sys,os
me2=os.path.dirname(os.path.abspath(__file__));want2=sys.argv[3:];sys.argv=[os.path.join(me2,'falls.py'),sys.argv[1],sys.argv[2],'-'];exec(open(os.path.join(me2,'falls.py'),encoding='utf8').read())
def cove_pictures():
    E=square1(pic('rock-split'));E=E.mean(-1,keepdims=True);E=cl(.76*(E/E.mean())**.95*np.array([1.03,1.,.94]));put('chalk',E,1.5)
    put('gourd',tone(square1(pic('cove-gourd')),.9,.86,(.90,1.,1.25)),1.2);put('mat',tone(square1(pic('cove-mat')),.95,1.0),2.6);put('pitch',tone(square1(pic('cove-pitch')),.95,1.25,(1.03,1.,.95)),2.6)
# ---- THE BANKS WITH THEIR LAND AT +x: the same bank in a mirror, the water still runs to +z
def mirrored(name):
    def go():
        global write_model
        keep,got=write_model,[];write_model=lambda n,L:got.extend(L)
        try:FALLS[name]()
        finally:write_model=keep
        m=np.array([-1,1,1],'f4');write_model(name+'_near',[dict(p,P=p['P']*m,N=p['N']*m,I=p['I'][:,::-1].copy()) for p in got])
    return go
# ---- hands
UP=V(0,1,0)
def shut(p):# lids on a tube that is not a rope, so that nobody looks into it
    K=int(np.argmax(np.abs(p['P'][1:]-p['P'][0]).max(1)<1e-5))+1;P=p['P'].reshape(-1,K+1,3);L=[p]
    for i,j in((0,1),(-1,-2)):c=P[i].mean(0);n=unit(c-P[j].mean(0));L.append(part(p['node'],p['skin'],np.vstack([P[i],[c]]),np.broadcast_to(n,(K+2,3)),np.vstack([p['U'].reshape(-1,K+1,2)[i],[[.1,.1]]]),[(k,k+1,K+1) for k in range(K)],p['C'][0 if i==0 else -1]))
    return L
def girth(R,m,x,r=.026):# a line drawn tight round a stone, over its real shape
    h=Hit(m);c=m['P'].mean(0);c[0]=x;C=[]
    for t in np.linspace(0,6.283,37):
        d=V(0,math.sin(t),math.cos(t));q=h(c+d*3,-d);C.append(q[0]+d*r*.8 if q else C[-1])
    C=np.array(C);C[-1]=C[0];return tube('lash','rope',smooth(C,1),r,K=6,turn=.12)
def plank(R,a,b,w,h,skin='timber',col=1.,node='deck',warp=.012,jag=.03):# split with wedges, not sawn: its edges wander, its ends are uneven
    a,b=V(*a),V(*b);col=np.array(col,float);d=unit(b-a);l=np.linalg.norm(b-a);s=unit(np.cross(UP,d));u=np.cross(d,s);n=max(3,int(l/.45));t=np.linspace(0,1,n+1);e=min(h*.3,.02);ring=[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2-e),(w/2-e,h/2),(-w/2+e,h/2),(-w/2,h/2-e)];nr=len(ring);f=R.uniform(0,6.28,4);o=R.uniform(0,1,2);col=col*R.uniform(.82,1.10)
    C=a+(b-a)*t[:,None]+u*(np.sin(t*5+f[0])*warp)[:,None];we=1+.07*np.sin(t*7+f[1])+.05*np.sin(t*17+f[2]);P,N,U,I=[],[],[],[];k=0
    G=np.array([[C[i]+s*x*we[i]+u*y for x,y in ring] for i in range(n+1)]);G[0]+=d*R.normal(size=(nr,1))*jag;G[-1]+=d*R.normal(size=(nr,1))*jag
    for j in range(nr):
        q=(j+1)%nr;A,B=G[:,j],G[:,q];m=unit(np.cross(d,(B-A)[0]));m=m if m@(A[0]+B[0]-2*C[0])>0 else -m;wd=np.linalg.norm((B-A)[0]);P+=[A,B];N+=[np.broadcast_to(m,A.shape)]*2;U+=[np.stack([t*l/1.2+o[0],0*t+o[1]+j*.21],1),np.stack([t*l/1.2+o[0],0*t+o[1]+j*.21+wd/1.2],1)];i=np.arange(n)+k;I+=[np.stack([i,i+1,i+n+2],1),np.stack([i,i+n+2,i+n+1],1)];k+=2*(n+1)
    L=[part(node,skin,np.concatenate(P),np.concatenate(N),np.concatenate(U),np.concatenate(I),col)]
    for i,sg in((0,-1),(-1,1)):c=G[i];L.append(part(node,'torn',np.vstack([c,[c.mean(0)+d*sg*.004]]),np.broadcast_to(d*sg,(nr+1,3)),np.array([(x/.5,y/.5) for x,y in ring]+[(0,0)])+o,[(j,(j+1)%nr,nr) for j in range(nr)],1.))
    return L
def rlog(R,a,b,r,col=1.,bow=.012,K=13,node='logs',end=.35):# a peeled trunk of the raft, both ends hewn a little round
    a,b=V(*a),V(*b);l=np.linalg.norm(b-a);n=max(6,int(l/.5));C=a+(b-a)*np.linspace(0,1,n+1)[:,None];C=np.vstack([C[:1],C[:1]+(C[1]-C[0])*.16,C[1:-1],C[-1:]-(C[-1]-C[-2])*.16,C[-1:]]);t=np.linspace(0,1,len(C));d=unit(b-a);s=unit(np.cross(d,UP+V(.01,0,0)));C=C+s*(np.sin(t*np.pi)*R.normal()*bow*l*.5)[:,None]+UP*(np.sin(t*np.pi)*R.normal()*bow*l*.2)[:,None];rr=r*(1.05-.10*t)*(1+.03*np.sin(t*19+R.uniform(0,6)));rr[0]*=1-end*.5;rr[-1]*=1-end*.5;L=log(node,C,rr,R,K=K);L[0]['C']=(L[0]['C']*col).astype('f4');return L
def trunk(R,C,r,col=1.,node='trunks',K=14):# as it was cut upstream: in its bark, an axe's two pale ends; pale: where the bark has been rubbed off
    C=np.asarray(C,float);t=np.linspace(0,1,len(C));rr=r*(1.08-.22*t)*(1+.03*np.sin(t*23+R.uniform(0,6)));L=log(node,C,rr,R,K=K);f=L[0];u=f['U'];l=np.linalg.norm(np.diff(C,axis=0),axis=1).sum();T,A=np.meshgrid(t,np.arange(K+1)/K,indexing='ij')
    f['skin']='driftbark';f['U']=np.stack([A*max(1,round(2*math.pi*r/1.5*1.)) *.9+.10*np.sin(T*9),T*l/1.5+R.random()],-1).reshape(-1,2).astype('f4');f['C'][:]=1.1*col*R.uniform(.85,1.1)
    for q in L[1:]:q['C']=(q['C']*1.15).astype('f4')
    for i in range(int(l*.9)):# stubs of its limbs
        q=R.uniform(.25,.95);c=C[int(q*(len(C)-1))];d=unit(C[-1]-C[0]);o=R.normal(size=3);o=unit(o-d*(o@d));L+=shut(tube(node,'torn',np.array([c+o*r*.7,c+o*r*1.25+d*.03]),np.array([r*.20,r*.13]),6,.4,1.2))
    return L
def cross(R,at,ax,ay,rb,rl,r=.021,n=2,node='lash',col=1.):# the lashing where a beam (along ay, radius rb, its middle at `at`) lies on a log (along ax, radius rl) under it: crosswise over the beam, down both sides
    at=V(*at);ax,ay=unit(V(*ax)),unit(V(*ay));L=[];lo=-(rb+rl*.45)
    for sg in(-1,1):
        for i in range(n):
            o=(i-(n-1)/2)*r*2.1;w=rl*.62;g=[(-1,lo,-w),(-1.06,-.15*rb,-w*.62),(-.70,.78*rb,-w*.28),(0,rb*1.0,0),(.70,.78*rb,w*.28),(1.06,-.15*rb,w*.62),(1,lo,w)];P=np.array([at+ax*(x*(rb+r*.7)+o*(1 if abs(x)<.9 else .3))+UP*(y+r*.8*(1 if abs(x)<1 else 0)+(r*.9 if sg>0 and abs(x)<.9 else 0))+ay*(z*sg+o) for x,y,z in g]);L.append(tube(node,'rope',spline(P,.06),r,K=5,turn=.10,col=col*R.uniform(.9,1.12)))
    return L
def grip(R,a,b,at,r,w,turns=5,node='lash',col=1.):return dict(lash(at,V(*b)-V(*a),r,R,turns,w,node),)# turns round one pole
def gourd(R,s,at,M=None,cut=None,stop=True,col=1.,K=15,node='gourds',long=1.):# a bottle gourd s across, its neck along +y, sealed with pitch; cut: staved in from that side
    H=np.array([(0,-.50),(.20,-.475),(.38,-.36),(.485,-.14),(.49,.06),(.42,.24),(.30,.38),(.20,.50),(.155,.62),(.14,.74),(.15,.82)]);n=len(H);a=np.arange(K+1)/K*2*np.pi;ph=R.uniform(0,6.28,3);rr=H[:,0][:,None]*(1+.05*np.sin(a*2+ph[0])+.03*np.sin(a*3+ph[1]));bend=.10*np.sin(ph[2])*np.maximum(H[:,1],0)[:,None]**1.5;P=np.stack([np.cos(a)*rr+bend,np.repeat(H[:,1:]*long,K+1,1),np.sin(a)*rr],-1);P[:,-1]=P[:,0];N=normals(P);N[0]=(0,-1,0);N[:,-1]=N[:,0];N*=np.sign((N*(P-np.array([0,0,0]))).sum(-1,keepdims=True)+1e-9);N[0]=(0,-1,0);o=(np.arange(n-1)[:,None]*(K+1)+np.arange(K)).ravel();I=np.concatenate([np.stack([o,o+1,o+K+2],1),np.stack([o,o+K+2,o+K+1],1)]);U=np.stack([np.broadcast_to(a/6.283*2,(n,K+1)),P[...,1]*.9],-1)+R.random(2);c=np.ones((n,K+1,1))*col*R.uniform(.72,1.12)*np.array([1,R.uniform(.86,1.04),R.uniform(.8,1.)]);c[:3]*=.72
    L=[]
    if cut is not None:
        q=P.reshape(-1,3)[I].mean(1);d=unit(V(*cut));t=np.arctan2(q[:,0],q[:,2]);e=.16+.09*np.sin(t*5+ph[0])+.05*np.sin(t*11+ph[1]);I=I[q@d<e];g=part(node,'gourd',P,N,U,I,c.reshape(-1,3));L+=both(g,(.20,.15,.11))
    else:L.append(part(node,'gourd',P,N,U,I,c.reshape(-1,3)))
    if stop and cut is None:L.append(tube(node,'pitch',np.array([(bend[-1,0],.74*long,0),(bend[-1,0],.86*long,0),(bend[-1,0],.94*long,0),(bend[-1,0],.95*long,0)]),np.array([.185,.18,.12,.001]),8,.5,1.2))
    return[move(p,M,at,s) for p in L]
def clam(R,at,M=None,w=.5,ribs=7,col=1.,tint=(1.0,.90,.84)):# one half of a giant clam, its hinge at -z, hollow down; y up
    nu,nv=ribs*8+1,15;a=np.linspace(-1.,1.,nu);v=np.linspace(0,1,nv);A,Q=np.meshgrid(a,v,indexing='ij');f=np.cos(A*ribs*np.pi);r=Q*(1-.16*A*A)*(1+.045*f*Q**3)*w;th=A*1.32;y=w*(.50*np.sin(np.pi*cl(Q*.80+.06))*(1-.55*A*A)+.042*f*Q**.8*(1-.3*abs(A))+.012*np.sin(Q*34)*Q)-w*.06;P=np.stack([np.sin(th)*r,y,np.cos(th)*r-w*.5],-1);N=normals(P);N*=np.sign(N[nu//2,nv//2,1]);g=.5+.5*f;c=(.66+.42*g*Q+.16*(1-Q))[...,None]*(np.array([1.32,1.27,1.18])*(1-.45*Q[...,None]**3)+np.array(tint)*1.1*.45*Q[...,None]**3)*(1-.20*(np.sin(Q*34)>.6)[...,None])*col*np.array([.88,.82,.74])
    return[move(p,M,at) for p in both(sheet('shells_','chalk',P,np.stack([A*w,Q*w],-1)*1.2,c,flip=normals(P)[nu//2,nv//2,1]<0),(.72,.62,.66))]
def whitemask(R,at,M,w,h):return[move(move(p,None,(0,0,0),(w/.40,(w/.40+h/.56)/2,h/.56)),M,at) for p in [dict(q,skin='chalk',C=(q['C']*(1-(.30*sm(-.1,.6,fbm(q['P'][:,0]*6+w*9,q['P'][:,2]*2.2,.5,887)))[:,None]*np.array([.7,.9,1.15]))).astype('f4')) for q in mask(R,(0,0,0),np.eye(3))]]
def soak(L,wl=0.,lo=.55):# what the sea wets: dark, a green hem over it
    for p in L:
        P=p['P'];X,Y,Z=P.T;w=1-sm(.0,.12,Y-wl+.03*np.sin(X*5.1+Z*2.3)+.02*np.sin(Z*9.7-X*4.1));b=np.exp(-((Y-wl-.05)/.06)**2)*.8;c=1-w[:,None]*(1-np.array([.92,1.,.90])*lo);c=c*(1-b[:,None]*(1-np.array([.60,.74,.42])));p['C']=(p['C']*c).astype('f4')
    return L
def under(L,k=.45):# less light from below
    for p in L:p['C']=(p['C']*(1-k*sm(.1,-.8,p['N'][:,1]))[:,None]).astype('f4')
    return L
def sandpatch(R,P0,a,b,h,f,n=90,m=70,col=1.,seed=5):# sand that somebody has worked on: f(x,z) is its shape inside; it runs out under the beach
    x=np.linspace(-a,a,n);z=np.linspace(-b,b,m);X,Z=np.meshgrid(x,z,indexing='ij');q=(abs(X/a)**3+abs(Z/b)**3)**(1/3)+.10*fbm(X,Z,1.4,seed);e=1-sm(.72,1.0,q);e2=1-sm(.50,.80,q);Y=-.07+(h+.07)*e+f(X,Z)*e2+.010*fbm(X,Z,.35,seed+1)*e;c=(1.0+.05*fbm(X,Z,.5,seed+2)+1.2*np.minimum(f(X,Z),0)*e2)*col;q=sandbed('',X+P0[0],Y,Z+P0[1],(c[...,None]*np.ones(3)));return q
def maul(R,at,M):# a stone head in a split handle, bound
    h=shade(rrock(R,.34,(.62,.60,1.),k=2,cuts=5),-9,0,3,1.1,.6);L=[dict(p,node='tools') for p in h]+pole((0,-.02,0),(0,.06,1.15),.026,R,'tools',.01,7,.2)+[lash((0,.0,.08),(0,0,1),.085,R,3,.016,'tools'),lash((0,.02,.22),(0,.06,1),.03,R,5,.014,'tools')];return[move(p,M,at) for p in L]
def wedge(R,l,at,M):# of hard wood, its head beaten to a beard
    w=l*.30;t=l*.26;P=np.array([(-w/2,-t/2,0),(w/2,-t/2,0),(w/2,t/2,0),(-w/2,t/2,0),(-w*.42,-.008,l),(w*.42,-.008,l),(w*.42,.008,l),(-w*.42,.008,l)]);F=[(0,1,2,3),(4,5,6,7),(0,1,5,4),(3,2,6,7),(0,3,7,4),(1,2,6,5)];A=[];B=[];U=[];I=[]
    for q in F:
        k=len(A);p=P[list(q)];n=unit(np.cross(p[1]-p[0],p[2]-p[1]));n=n if n@(p.mean(0)-P.mean(0))>0 else -n;A+=list(p);B+=[n]*4;e0=unit(p[1]-p[0]);e1=np.cross(n,e0);U+=[((v-p[0])@e0/.5+k*.1,(v-p[0])@e1/.5) for v in p];I+=[(k,k+1,k+2),(k,k+2,k+3)]
    L=[part('tools','torn',A,B,U,I,R.uniform(.85,1.15)*np.array([1.05,.92,.76]))]
    return[move(p,M,at) for p in L]
def dressed(R,s,at,turn=0.,tip=0.,k=1.):# a stone of the Watch, squared, with its tool marks: the yard's own
    g=glb('block');m=scaled(g,np.array(s)/(g['P'].max(0)-g['P'].min(0)));lo=m['P'].min(0);hi=m['P'].max(0);c=(lo+hi)/2;m['P']=(m['P']-V(c[0],lo[1],c[2])).astype('f4');m['node']='stone';m['C']=(m['C']*k).astype('f4');return move(m,rot('y',turn)@rot('x',tip),at),hi-lo
# ---- 1 THE CATCH: a boom of trunks that swims, and what it holds
def cove_catch():
    R=rnd(801);L=[];A=V(-5.6,0,-2.6);B=V(5.9,0,-1.9)
    def dolphin(x,z,h=2.0):# three piles that lean together
        for i in range(3):
            a=i*2.094+x;d=V(math.cos(a),0,math.sin(a));L.extend(rlog(R,V(x,0,z)+d*.95+V(0,-2.6,0),V(x,0,z)-d*.16+V(0,h+R.uniform(-.1,.35),0),.155,1.0,.004,12,'posts',.1))
        L.append(tube('lash','rope',spline([(x+math.cos(t)*.34,h-.42+t*.018,z+math.sin(t)*.34) for t in np.arange(0,6.28*4,.5)],.07),.032,K=6,turn=.14))
        L.append(tube('lash','rope',spline([(x+math.cos(t)*.56,.24+t*.014+.03*math.sin(t*2),z+math.sin(t)*.56) for t in np.arange(0,6.28*3,.5)],.08),.034,K=6,turn=.14))
    dolphin(A[0],A[2]);dolphin(B[0],B[2],1.8)
    # the boom hangs in the water like a necklace; its last trunk stands open: nobody shut it again
    W=[(-5.3,0,-1.9),(-5.0,0,.8),(-3.6,0,3.2),(-1.2,0,4.5),(1.5,0,4.6),(3.9,0,3.3),(5.5,0,1.1)];C=spline(W,.05);S=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];n=7;e=np.linspace(0,S[-1],n+1);at=lambda s:V(*[np.interp(s,S,C[:,i]) for i in range(3)]);E=[]
    for i in range(n):a,b=at(e[i]+.20),at(e[i+1]-.20);d=b-a;a[1],b[1]=.05+R.normal()*.02,.05+R.normal()*.02;L.extend(rlog(R,a,b,.25,1.05,.015,14,'boom',.5));E.append((a,b))
    g0=E[-1][1];g1=g0+V(2.1,0,1.0);L.extend(rlog(R,g0+V(.3,.02,.1),g1+V(0,.04,0),.24,1.,.01,14,'boom',.5));E.append((g0+V(.3,.02,.1),g1))
    for (a,b) in E:
        d=unit(b-a)
        for p in(a+d*.28,b-d*.28):L.append(lash(p,d,.268,R,4,.030,'lash'))
    for (a,b),(c,f) in zip(E[:-1],E[1:]):
        for s in(-1,1):q=V(0,.20,0)+unit(np.cross(b-a,UP))*s*.10;L.append(tube('lash','rope',spline([b-unit(b-a)*.28+q,(b+c)/2+V(0,.02,0)+q*.5,c+unit(f-c)*.28+q],.07),.03,K=6,turn=.13))
    for p,q,h in((A,E[0][0],.55),(B,E[-2][1],.5)):L.append(tube('lash','rope',spline([p+unit(q-p)*.45+V(0,.34,0),(p+q)/2+V(0,.10,.1),q+V(0,.20,0)],.08),.034,K=6,turn=.14))
    # trunks, in their bark, as the swell has laid them against it
    for x,z,a,l,r,y,pit in((-3.35,1.25,.98,4.0,.33,.02,.0),(.5,3.55,.03,4.6,.35,.03,.0),(.40,2.74,-.05,4.3,.29,-.02,.0),(3.5,1.35,-.45,3.2,.33,.02,.0),(-.55,1.62,.18,4.2,.28,.0,.0),(1.15,.45,-.16,4.5,.30,-.02,.0),(.35,2.30,-.95,4.4,.26,.53,.05),(-2.9,-1.1,.55,3.7,.26,.0,.0)):
        d=V(math.cos(a)*math.cos(pit),math.sin(pit),math.sin(a)*math.cos(pit));m=V(x,y,z);c=even(np.array([m-d*l/2,m,m+d*l/2]),.38);s=np.cross(d,UP);t=np.linspace(0,1,len(c));c=c+s*(np.sin(t*np.pi)*R.normal()*.07)[:,None];L.extend(trunk(R,c,r,R.uniform(.9,1.2)))
    # the long pole with the iron-hard hook, left lying over two of them
    L.extend(pole((-3.9,.42,1.3),(1.3,.52,3.0),.035,R,'tools',.008,8));L+=ribbon(R,(-.2,.06,4.75),9,.7,spread=.2)+ribbon(R,(-4.2,.06,2.6),8,.6,spread=.2)+ribbon(R,(2.9,.06,4.1),8,.6,spread=.2)
    # what floats with them: bark and chips
    for i in range(46):x=R.uniform(-4,4);z=R.uniform(-1,3.6);q=shard(R,R.uniform(.08,.24),.16,R.uniform(.7,1.),'torn');q['node']='chips';L.append(move(q,rot('y',R.uniform(0,6)),(x,.012,z),(1.6,.6,.7)))
    write_model('cove_catch',under(soak(L)))
# ---- 2 THE WAY UP THE SAND
def log_way():
    R=rnd(811);L=[];l=9.6
    dp=lambda X,Z:(-.10*bell(X-.08*np.sin(Z*.8),.34)+.05*bell(abs(X)-.72,.20)+.022*np.sin(X*26+np.sin(Z*2)*.8)*bell(X,.5))*(1+.15*np.sin(Z*3.1))
    L.append(sandpatch(R,(0,0),2.1,l/2+1.2,.06,dp,56,130,.97,812))
    for i in range(11):# cross timbers, sunk, each hollowed in its middle by all that went over
        z=-4.5+i*.90+R.normal()*.04;w=1.05+R.uniform(-.12,.16);C=even(np.array([(-w,.03,z-R.normal()*.06),(0,.03,z),(w,.03,z+R.normal()*.06)]),.11);t=np.linspace(-1,1,len(C));dip=bell(t,.34);C[:,1]-=dip*.022;r=.125*(1-.24*dip)*R.uniform(.92,1.08);q=log('skids',C,r,R,K=11);P=q[0]['P'];q[0]['C']=(q[0]['C']*(1+.55*bell(P[:,0],.38)*sm(0,.1,P[:,1]))[:,None]).astype('f4');L+=q
    # the trunk that was on its way when it ended: its nose dressed to a sledge
    c=even(np.array([(.03,.44,-1.9),(.0,.43,.6),(-.10,.42,3.7)]),.36);L+=trunk(R,c[::-1],.315,1.15);a=V(.03,.44,-1.9)
    for z in(-1.45,-1.33,-1.21):L.append(lash((.03,.44,z),(0,0,1),.305,R,2,.032,'ropes'))
    # two lines, up to the post that stands dead in the sand
    p=V(.15,0,-5.0);L+=rlog(R,p+V(0,-.8,.10),p+V(.02,.95,-.12),.17,1.,.0,13,'posts',.3)
    for s,o in((-1,.0),(1,.07)):L.append(tube('ropes','rope',spline([(.03+s*.26,.62,-1.32),(s*.20,.46,-2.4),(.08+s*.17,.30+o,-3.7),(p[0]+s*.19,.42+o,p[2]+.05)],.08),.032,K=6,turn=.14))
    L.append(tube('ropes','rope',np.array([(p[0]+math.cos(t)*.205,.36+t*.0105,p[2]+math.sin(t)*.205) for t in np.arange(0,6.28*4.2,.35)]),.032,K=6,turn=.14));q=coil(R,(1.05,.05,-4.5),.34,4,2,.032,'ropes',[(.36,.50,-5.0),(.7,.16,-4.9),(1.2,.09,-4.9)]);L.append(q[0])
    # levers: one still under it, one thrown down
    L+=lever(R,(-1.35,.95,1.3),(.15,.10,1.75),.055);L+=lever(R,(1.25,.07,.2),(1.75,.07,2.6),.05);L+=put_at(rrock(R,.34,k=2),R,-.42,.17,1.58,.1)
    L+=chipwood(R,60,lambda i:(R.normal()*1.1,R.uniform(-4.6,4.2)),.05,.17)
    write_model('log_way',under(L))
# ---- the body of a raft
def raftbody(R,zs,x0s,x1s,r,beams,rb,y=0.,node='logs',lashed=None,col=(1.10,1.0,.86),bover=.28,end=.9):# logs along x; beams at these x. Returns the tops
    L=[];col=np.array(col)
    for z,a,b in zip(zs,x0s,x1s):L+=rlog(R,(a,y,z),(b,y,z),r*R.uniform(.95,1.04),col*R.uniform(.88,1.08),.004,14,node,end)
    yb=y+r+rb*.86
    for x in beams:
        z0,z1=min(zs)-bover,max(zs)+bover;L+=rlog(R,(x+R.normal()*.03,yb,z0),(x+R.normal()*.03,yb,z1),rb,col*.92,.003,11,'beams',.1)
        for z in zs:
            if lashed is None or lashed(x,z):L+=cross(R,(x,yb,z),(1,0,0),(0,0,1),rb,r,.021,2,col=R.uniform(.9,1.15))
    return L,yb+rb
# ---- 3 HALF LASHED, ON ITS SLIP
def raft_slip():
    R=rnd(821);L=[];r=.215;sl=.085;T=lambda P:P
    # two ways of squared trunk that fall toward the water (+x here; turned at the end), on cribs at the back
    top=lambda x:.62-sl*x
    for z in(-1.45,1.45):
        L+=rlog(R,(-4.7,top(-4.7)-.17,z),(5.9,top(5.9)-.17,z),.18,(1.0,.9,.76),.002,12,'ways',.1)
        for x in(-4.3,-3.6,-1.2,-.5):
            h=top(x)-.34
            for k in range(max(1,int(h/.24))):L+=rlog(R,(x,h-.11-k*.24,z-.55),(x,h-.11-k*.24,z+.55),.12,(.85,.8,.72),0,10,'ways',.1)
        for x in(1.6,3.9):L+=rlog(R,(x,top(x)-.43,z-.5),(x,top(x)-.43,z+.5),.11,(.85,.8,.72),0,10,'ways',.1)
    B=[];rr=.13;roll=[];zs=np.array([-2.0,-1.53,-1.06,-.60,-.13,.33]);bow=lambda z:3.35-.34*abs(z+.1)**1.25
    b,ty=raftbody(R,zs,[-2.95+R.normal()*.07 for z in zs],[bow(z) for z in zs],r,(-2.2,.1,2.2),.115,0.,lashed=lambda x,z:True,bover=.0);B+=b
    # the beams reach on over the logs that wait
    yb=r+.115*.86
    for x in(-2.2,.1,2.2):B+=rlog(R,(x,yb,.2),(x+.02,yb,2.95),.112,(1.05,.94,.8),.003,11,'beams',.1)
    for z,a,bb,tu in((.93,-2.8,2.95,.015),(1.62,-2.95,2.6,-.035),(2.42,-2.5,2.75,.06)):c=(a+bb)/2;h=(bb-a)/2;B+=rlog(R,(c-h*math.cos(tu),0,z-h*math.sin(tu)),(c+h*math.cos(tu),0,z+h*math.sin(tu)),r,np.array((1.28,1.14,.92))*R.uniform(.95,1.05),.004,14,'logs',.9)
    # wedges that hold the next log hard against its neighbour, and the line that was being pulled when the hands left it
    for x in(-1.3,1.2):B+=wedge(R,.42,(x,r*.9+.05,.66),rot('x',.9)@rot('y',.2))
    B+=cross(R,(.1,yb,.93),(1,0,0),(0,0,1),.112,r,.021,1)
    C=spline([(-.02,.10,.80),(0.,.40,.86),(.20,.46,.95),(.32,.30,1.06),(.75,.25,1.35),(1.25,.26,1.05),(1.5,.25,.5)],.06);B.append(tube('lash','rope',C,.024,K=6,turn=.11));B+=fray('lash',C[-1],C[-1]-C[-3],R,.024,9,.2,0,.21)
    for x,z in((2.2,1.25),(-2.2,1.2)):q=coil(R,(x+.55,r*1.0,z-.62),.24,4,2,.021,'lash');B.append(q[0]);C=spline([tuple(q[1]),(x+.25,yb+.10,z-.35),(x,yb+.13,z-.2),(x-.2,.1,z-.1)],.06);B.append(tube('lash','rope',C,.021,K=5,turn=.1))
    B+=maul(R,(1.0,r+.11,-.75),rot('y',.5)@rot('x',-.0))
    # blocks and rollers under it, then all of it laid on the slope
    a=math.atan(sl);M=rot('z',-a);L+=[move(p,M,(0,.62+r+.235,0)) for p in B]
    for x in(-2.3,.35,2.5):L+=rlog(R,(x,top(x)+.115,-2.3),(x+.05,top(x)+.115,2.55),.118,(.95,.84,.7),.0,12,'rollers',.1)
    for x,z in((2.5,-1.45),(2.5,1.45)):L+=wedge(R,.40,(x+.46,top(x+.3)+.06,z),rot('y',-1.57)@rot('x',.1))
    # the next trunk, half peeled, on the sand beside it
    c=even(np.array([(-2.9,.30,4.05),(0,.30,4.15),(2.7,.29,4.3)]),.36);q=trunk(R,c,.27,1.2);L+=q;c2=c[:len(c)//2];L+=log('trunks',c2+V(0,.013,0),.288*(1.08-.22*np.linspace(0,.5,len(c2))),R,K=14)[:1]
    for i in range(26):# the strips that came off it
        x=R.uniform(-2.9,.2);z=3.5+R.normal()*.28;a_=R.normal()*.5;l=R.uniform(.4,1.1);d=V(math.cos(a_),0,math.sin(a_));p=V(x,.02,z);s=V(-d[2],0,d[0])*R.uniform(.03,.065);G=np.array([[p+d*l*t+s*k+V(0,.035*abs(math.sin(t*5+x))+.02*(1-k*k),0) for k in(-1,0,1)] for t in np.linspace(0,1,7)]);N=normals(G);L+=both(sheet('bark','driftbark',G,np.stack([np.tile([0,.05,.1],(7,1)),np.repeat(np.linspace(0,l/1.5,7)[:,None],3,1)],-1)+R.random(2),1.1,flip=N[3,1,1]<0),(.8,.7,.6))
    L+=chipwood(R,90,lambda i:(R.uniform(-3.6,3.6),(3.2+R.normal()*.5) if i%2 else -2.7+R.normal()*.4),.06,.2)
    # and the Watch has shut the slip: one of its stones stands on the ways, where the raft would go down
    m,s=dressed(R,(1.55,.98,1.15),(0,0,0));m=move(m,rot('y',.10),(4.75,-.05,.05));L.append(m);SL['slip']=s
    Mq=rot('y',math.pi/2*-1);write_model('raft_slip',[move(p,Mq) for p in under(L)])
SL={}
# ---- 4 THE GREAT RAFT
RAFT=dict(deck=.66,x=(-4.1,3.7),z=(-2.45,2.45))
def great_raft():
    R=rnd(831);L=[];r=.275;zs=np.linspace(-2.75,2.75,11);bow=lambda z:6.1-1.9*(abs(z)/2.75)**1.5;st=lambda z:-5.5+.9*(abs(z)/2.75)**2;b,ty=raftbody(R,zs,[st(z)+R.normal()*.08 for z in zs],[bow(z)+R.normal()*.06 for z in zs],r,(-4.5,-2.55,-.6,1.35,3.3),.125,-.02,bover=.42);L+=b
    D=RAFT['deck'];h=.055;z=RAFT['z'][0];x0,x1=RAFT['x']
    while z<RAFT['z'][1]-.1:# split planks, level, long and short ones
        w=min(R.uniform(.22,.36),RAFT['z'][1]-z);cut=R.choice([-2.55,-.6,1.35]) if R.random()<.55 else None
        for a,bb in([(x0,cut-.012),(cut+.012,x1)] if cut is not None else[(x0,x1)]):L+=plank(R,(a+R.normal()*.05,D-h/2,z+w/2),(bb+R.normal()*.05,D-h/2,z+w/2),w-.022,h,'timber',np.array((1.24,1.13,.98))*R.uniform(.90,1.06),'deck',.003)
        z+=w
    for zz in(-2.5,2.5):L+=rlog(R,(x0-.25,D+.035,zz),(x1+.35,D+.035,zz),.075,(1.,.88,.7),.002,9,'rails',.1);L+=[lash((x,D+.035,zz),(1,0,0),.085,R,4,.02,'lash') for x in(-3.9,-2.55,-.6,1.35,3.3)]
    # gourds under its edges: what carries it
    for s in(-1,1):
        for i in range(15):
            x=-4.0+i*.56+R.normal()*.03;y=.20+R.normal()*.02;M=rot('y',R.normal()*.3)@rot('z',(1 if i%2 else -1)*1.45)@rot('y',R.uniform(0,6));L+=gourd(R,R.uniform(.44,.54),(x,y,s*(3.27+R.normal()*.03)),M,K=13)
        for dy in(.16,-.02):L.append(tube('nets','rope',spline([(x,.30+dy+.05*math.sin(x*11),s*(3.50 if dy<.1 else 3.34)) for x in np.arange(-4.5,4.4,.28)],.1),.019,K=5,turn=.1))
        for i in range(16):x=-4.28+i*.56;L.append(tube('nets','rope',spline([(x,D+.03,s*2.58),(x+.02,.55,s*3.10),(x,.28,s*3.50),(x,.0,s*3.40)],.09),.017,K=5,turn=.1))
    # two legs for a mast, its foot outside the deck; the sail is down and tied along the far side
    top=V(.75,5.15,0.)
    for s in(-1,1):L+=pole((.75,.45,s*2.72),(top[0],top[1]+.35,-s*.14),.095,R,'mast',.006,11,.5)
    L+=[lash(top+V(0,-.02,0),(0,1,0),.19,R,7,.026,'lash')]+joint((.75,2.0,0),(0,0,1),(0,1,.5),.08,R)[:0];L+=pole((.75,2.55,-1.55),(.75,2.55,1.55),.055,R,'mast',.01,9,.4)
    for s in(-1,1):L+=joint((.75,2.55,s*1.46),(0,0,1),(0,1,-s*.55),.10,R,.02)
    for x,zz in((-5.0,0.),(5.2,.0)):L.append(tube('lash','rope',spline([top,(top+V(x,.3,zz))/2+V(0,-.18,0),(x,.34,zz)],.14),.026,K=6,turn=.12))
    # the sail on its yard
    # (the eye of the game looks from the land, -z: the sail hangs along the sea side and its cloth lies toward the land)
    n0=len(L);nu,nv=130,44;u=np.linspace(-4.0,.15,nu);v=np.linspace(0,1,nv);prof=np.array([(.86,-2.90),(1.10,-2.80),(1.285,-2.62),(1.13,-2.46),(.95,-2.33),(.80,-2.14),(.745,-1.86),(.78,-1.62),(.74,-1.36),(.725,-1.08)]);k=np.linspace(0,1,len(prof));A,Q=np.meshgrid(u,v,indexing='ij');Yv,Zv=np.interp(Q,k,prof[:,0]),np.interp(Q,k,prof[:,1]);low=sm(.35,.7,Q);w=np.sin(A*3.1+Q*2.2)*.5+.5*np.sin(A*7.3-Q*5);Y_=Yv+low*(.035+.045*w)+.02*fbm(A,Q*2,.5,835);Zs=Zv+.10*np.sin(A*2.3)*low+.05*w*(1-low)*sm(.2,.4,Q);G=np.stack([A+.04*np.sin(Q*9),Y_,Zs],-1);N=normals(G);f=N[60,36,1]<0;band=(sm(1.2,1.12,abs(A+1.9))*sm(.15,.11,abs(Q*2-1.25-abs(A+1.9)*.45)))[...,None];cc=(band*np.array((.34,.14,.10))+(1-band)*np.array((1.22,1.16,1.02)))*(.80+.20*w)[...,None]
    L+=both(sheet('sail','mat',G,np.stack([A,Q*2.1],-1),cc,flip=f),(.6,.6,.6))
    L+=[lash((x,1.23,-2.63),(1,0,0),.085,R,3,.02,'lash') for x in(-3.9,-3.1,-2.3,-1.5,-.7,.05)]
    L+=pole((-4.3,1.22,-2.62),(.7,1.20,-2.64),.05,R,'mast',.003,9,.5)
    for x in(-3.6,-.3):L+=pole((x-.26,.45,-2.72),(x+.16,1.32,-2.52),.045,R,'mast',0,8,.3)+pole((x+.26,.45,-2.52),(x-.16,1.32,-2.74),.045,R,'mast',0,8,.3)
    for q in range(n0,len(L)):p=L[q];m_=np.array([1,1,-1],'f4');L[q]=dict(p,P=p['P']*m_,N=p['N']*m_,I=p['I'][:,::-1].copy())
    # the oar it was steered with
    L+=pole((-3.0,1.35,.75),(-6.5,.30,.95),.05,R,'oar',.004,9,.4);L+=plank(R,(-6.2,.38,.93),(-8.0,-.20,1.03),.40,.05,'timber',(1.1,1.,.85),'oar',.0);L+=pole((-4.55,.2,.55),(-4.42,1.10,.98),.05,R,'oar',0,8,.3)+pole((-4.55,.2,1.2),(-4.42,1.10,.72),.05,R,'oar',0,8,.3)+[lash((-4.43,.98,.85),(1,0,0),.085,R,4,.02,'lash')]
    # a shell at its masthead: theirs. What lies on its deck is not: two stones of the Watch on rollers, and a white face on the mast
    L+=clam(R,top+V(.10,.62,-.10),rot('y',2.35)@rot('x',.80)@rot('y',math.pi),1.05)
    for x in(-3.45,-2.85,-2.2,-1.6):L+=rlog(R,(x,D+.075,-1.95),(x+.03,D+.075,.75),.075,(.9,.8,.66),0,10,'rollers',.1)
    for z_,tn,k in((-1.18,.04,1.),(.15,-.07,.94)):m,s=dressed(R,(1.30,.88,.98),(-2.55,D+.15,z_),tn,0,k);L.append(m);SL['deck']=s;L.append(girth(R,m,-2.40))
    L+=whitemask(R,(.98,2.62,0),rot('y',2.1)@rot('x',.95),.80,1.12)
    # how it lies: lines to three posts at the land, a plank to walk over
    for x,z,hx,hz in((-6.6,-5.2,-5.0,-2.6),(6.4,-5.0,5.0,-1.7)):
        L+=rlog(R,(x,-1.7,z),(x+R.normal()*.08,1.25,z-.15),.17,(.95,.86,.72),0,13,'posts',.3);L.append(tube('ropes','rope',spline([(x+.15*np.sign(-x),.86,z+.1),((x+hx)/2,.20,(z+hz)/2),(hx,.44,hz)],.1),.036,K=6,turn=.16));L.append(tube('ropes','rope',np.array([(x+math.cos(t)*.205,.74+t*.011,z-.10+math.sin(t)*.205) for t in np.arange(0,6.28*3,.4)]),.036,K=6,turn=.16))
    for o in(-.36,0.,.36):L+=plank(R,(2.35+o,D+.045,-2.35),(2.35+o,.10,-6.6),.335,.06,'timber',(1.16,1.05,.92),'gangway',.006)
    for z_,y_ in((-3.3,.47),(-4.7,.28),(-6.0,.115)):L+=plank(R,(1.72,y_,z_),(2.98,y_,z_),.13,.055,'timber',(.95,.86,.7),'gangway',.0)
    L+=ribbon(R,(-1.,.02,3.5),9,.5,spread=.3)+ribbon(R,(2.4,.02,3.5),9,.5,spread=.3);write_model('great_raft',under(soak(L),.4))
# ---- 5 WHERE THE LINES ARE MADE
def lashing_yard():
    R=rnd(841);L=[];vine=np.array([.78,.86,.50])
    def vines(W,r,col=1.,step=.12,K=7):C=spline(W,step) if len(W)>2 else even(np.array(W,float),step);C=C+np.cumsum(R.normal(size=C.shape)*.003,0);q=tube('vines','driftbark',C,r*(1+.10*np.sin(np.arange(len(C))*1.7)),K,.8,vine*col*1.25,.25);q=shut(q);return merge([dict(k,node='vines') for k in q])[0]
    # two bents, five vines drawn between them and twisted with a stick until they are one rope
    for x,s in((-3.0,-1),(3.0,1)):
        for z in(-.62,.62):L+=rlog(R,(x+s*.34,-.35,z*1.25),(x,1.28,z*.55),.085,(1.,.9,.74),0,11,'posts',.1)
        L+=rlog(R,(x,1.10,-.85),(x,1.10,.85),.085,(1.,.9,.74),0,11,'posts',.1)
        for z in(-.40,.40):L+=joint((x,1.10,z),(0,0,1),(0,1,0),.10,R,.02)
        L+=rlog(R,(x+s*1.5,-.2,0),(x+s*.02,1.08,0),.065,(.95,.85,.7),0,9,'posts',.1)
    n=5
    for k in range(n):
        o=k/n*6.283;t=np.linspace(0,1,70);X=-2.9+5.8*t;open_=sm(.48,.86,t);ph=o+13*np.minimum(t,.60)/.60*1.9;ph=o+24.*np.minimum(t,.62);z=(.055*(1-open_))*np.cos(ph)+open_*(-.60+k*.30);y=1.22-.16*np.sin(t*np.pi)+.055*(1-open_)*np.sin(ph);L.append(tube('vines','driftbark',np.stack([X,y,z],1),.036,7,.7,vine*(1.3,1.1,1.4,1.2,1.0)[k],.25))
    L+=pole((-.25,1.36,-.75),(-.32,.98,.72),.035,R,'tools',0,8,.3)
    # the trough where vine lies till it is soft: half a trunk, hollowed
    l=3.1;m=34;q=13;t=np.linspace(0,1,m);a=np.linspace(-np.pi*.5,np.pi*.5,q);T,A=np.meshgrid(t,a,indexing='ij');end=np.minimum(sm(0,.05,T),sm(1,.95,T));X=(T-.5)*l;ro=.46*(1+.03*np.sin(T*13));Yo=.50-np.cos(A)*ro*1.0;Zo=np.sin(A)*ro;G=np.stack([X,Yo,Zo],-1);G[...,1]=np.maximum(G[...,1],-.02);f=normals(G)[m//2,2,2]>0;tr=[sheet('trough','driftbark',G,np.stack([A*.3,T*l/1.5],-1),1.05,flip=f)]
    ri=.37;H=np.stack([X*.93,.50-np.cos(A)*ri*end-.0,np.sin(A)*ri*(.6+.4*end)],-1);f2=normals(H)[m//2,q//2,1]<0;tr.append(sheet('trough','timber',H,np.stack([T*l/1.2,A*.3],-1),.62,flip=f2));
    loop=lambda S:np.concatenate([S[:,0],S[-1,1:],S[::-1,-1][1:],S[0,::-1][1:]]);O,Jn=loop(np.stack([X,np.full_like(X,.50),Zo],-1)),loop(H*np.array([1,0,1])+np.array([0,.50,0]));rim=np.stack([O,Jn],1);tr.append(sheet('trough','torn',rim,np.stack([rim[...,0]/.5,rim[...,2]/.5],-1),1.1,flip=normals(rim)[5,0,1]<0))
    for s in(-1,1):w=[(s*l/2,max(-.02,.5-math.cos(b)*.46),math.sin(b)*.46) for b in a];tr.append(part('trough','ends',np.array(w+[(s*l/2,.25,0)]),np.broadcast_to((s,0,0),(q+1,3)),np.array([(.25+b[2]*.5,.25+(b[1]-.25)*.5) for b in w]+[(.25,.25)]),[(k,k+1,q) for k in range(q-1)],1.05))
    ww=np.array([[(x,.405,z) for z in(-.335,0,.335)] for x in np.linspace(-l*.45,l*.45,12)]);tr.append(sheet('soak','pitch',ww,ww[...,[0,2]]*.15,np.array([.42,.62,.44]),flip=normals(ww)[3,1,1]<0))
    for i in range(7):z=-.24+i*.08;tr.append(vines([(-1.25,.37,z),(-.5,.425+R.random()*.02,z+R.normal()*.06),(.4,.42+R.random()*.02,-z*.6+R.normal()*.06),(1.2,.38,z)],.030,R.uniform(.8,1.2)))
    tr.append(vines([(.2,.42,.1),(.5,.56,.3),(.62,.52,.48),(.72,.20,.56),(.9,.04,.75),(1.5,.035,.9)],.032,1.2));L+=[move(p,rot('y',.10),(.2,0,-2.15)) for p in tr]
    # vine as it comes out of the wood, in great rings
    for x,z,r0,nr in((-3.05,-2.35,.82,15),(-1.95,2.15,.62,9)):
        for i in range(nr):
            k=r0*(1-.34*R.random());ce=V(x+R.normal()*.05,0,z+R.normal()*.05);h=.05+.030*i*R.uniform(.7,1.15);t=np.linspace(0,6.283*.985,26);ph=R.uniform(0,6.28);tt=R.normal()*.05;L.append(tube('vines','driftbark',np.stack([ce[0]+np.cos(t+ph)*k*(1+.04*np.sin(t*3+ph)),h+.03*np.sin(t*2+ph)+tt*np.cos(t),ce[2]+np.sin(t+ph)*k],1),R.uniform(.028,.042),6,.8,vine*R.uniform(.95,1.45),.25))
        for a_ in(.6,2.7,4.8):e=V(math.cos(a_),0,math.sin(a_));c0=V(x,0,z)+e*r0*.84;L.append(tube('vines','rope',np.array([c0+e*math.cos(t)*r0*.24+V(0,.04+.030*nr*.5+math.sin(t)*(.030*nr*.5+.05),0) for t in np.linspace(0,6.283,17)]),.022,6,.1))
    # finished line, coiled and laid in a row: nobody has used it since
    for i in range(4):L.append(coil(R,(.75+i*.86,.0,2.05+R.normal()*.03),.36,5,3 if i<3 else 2,.032,'ropes')[0])
    # the stump they worked on, mauls and wedges
    L+=log('tools',np.array([(3.05,-.1,-2.1),(3.05,.25,-2.1),(3.05,.56,-2.12)]),np.array([.44,.41,.40]),R,K=20);L+=maul(R,(3.02,.70,-2.15),rot('y',-.75));L+=maul(R,(3.62,.13,-1.35),rot('y',.35));L+=maul(R,(2.20,.13,-1.45),rot('y',-2.0))
    for i in range(7):L+=wedge(R,.34+.05*(i%3),(1.55+i*.20,.06,1.28+R.normal()*.012),rot('y',R.normal()*.05))
    L+=chipwood(R,110,lambda i:(3.05+R.normal()*.55,-2.0+R.normal()*.55) if i<70 else(R.uniform(-3,3),R.uniform(-1,1.6)),.05,.17);write_model('lashing_yard',under(L))
# ---- 6 THE FLOATS
def gourd_store():
    R=rnd(851);L=[];py=[.30,.78,1.26];pz=[.75,.05,-.65]
    # a stepped rack that leans back; on every step a row of gourds between two rails
    for x in(-2.5,0.,2.5):
        L+=rlog(R,(x,-.12,1.22),(x,1.42,-1.05),.075,(1.,.9,.74),0,11,'rack',.1);L+=rlog(R,(x,-.3,-1.0),(x+.02,1.55,-.95),.085,(1.,.9,.74),0,11,'rack',.1);L+=joint((x,1.36,-.95),(0,1,0),(0,.55,-1),.09,R,.02)
    for y,z in zip(py,pz):
        for dz,dy in((.23,-.02),(-.19,.05)):L+=pole((-2.85,y+dy-.06,z+dz),(2.85,y+dy-.06,z+dz),.05,R,'rack',.004,9,.5)
        for x in(-2.5,0,2.5):L+=[lash((x,y-.08,z+.23),(1,0,0),.062,R,3,.018,'lash')]
    for j,(y,z) in enumerate(zip(py,pz)):
        gone={0:(5,6),1:(),2:(8,9)}[j]
        for i in range(10):
            if i in gone:continue
            s=R.uniform(.44,.53);L+=gourd(R,s,(-2.38+i*.53+R.normal()*.02,y+s*.40,z+.01),rot('y',R.uniform(0,6.28))@rot('x',R.normal()*.16)@rot('z',R.normal()*.16))
    # fourteen in a net, a float as it goes under a raft
    c=V(3.95,0,.75);G=[(0,0,0),(.50,0,.08),(-.48,0,.10),(.22,0,.50),(-.26,0,.52),(.26,0,-.44),(-.24,0,-.42),(.02,.42,.02),(.40,.38,.32),(-.38,.38,.28),(.30,.40,-.28),(-.32,.38,-.26),(.05,.74,.12),(.0,.40,.50)]
    for g in G:s=R.uniform(.46,.54);L+=gourd(R,s,c+V(*g)+V(0,s*.46,0),rot('y',R.uniform(0,6.28))@rot('x',R.uniform(.6,1.9)))
    dome=lambda a,b:c+V(math.cos(a)*math.cos(b)*.90,.08+math.sin(b)*1.14,.04+math.sin(a)*math.cos(b)*.90)
    for i in range(9):
        for s in(-1,1):L.append(tube('nets','rope',np.array([dome(i/9*6.283+s*b*.75,b) for b in np.linspace(.03,1.5,13)]),.019,5,.1))
    for b in(.12,1.38):L.append(tube('nets','rope',np.array([dome(a,b) for a in np.linspace(0,6.283,31)]),.028,6,.12))
    C=spline([dome(0,1.5),c+V(.1,1.28,.1),c+V(.55,1.02,.6),c+V(.95,.30,.95),c+V(1.1,.03,1.35),c+V(.6,.03,1.75)],.08);L.append(tube('nets','rope',C,.028,6,.12));L+=fray('nets',C[-1],C[-1]-C[-3],R,.028,9,.2,0,.01)
    # pitch to close them with: a black pot in its ash, the stick in it
    H=np.array([(0,.02),(.22,.03),(.33,.14),(.35,.28),(.29,.40),(.27,.45),(.31,.49),(.27,.49),(.235,.44),(.235,.385),(0.,.385)]);K=20;a=np.arange(K+1)/K*6.283;P=np.stack([np.cos(a)*H[:,:1],np.repeat(H[:,1:],K+1,1),np.sin(a)*H[:,:1]],-1);P[:,-1]=P[:,0];N=normals(P);p=sheet('pot','pitch',P,np.stack([np.broadcast_to(a/3,(len(H),K+1)),np.broadcast_to(H[:,1:],(len(H),K+1))],-1),1.0,flip=(normals(P)[3,2]@V(math.cos(a[2]),0,math.sin(a[2])))<0);at=V(-3.75,.05,.75);L+=[move(q,None,at) for q in both(p,(.6,.6,.6))[:1]];L+=pole(at+V(.05,.20,0),at+V(-.45,1.02,.25),.022,R,'tools',0,7,.2)
    q=sandpatch(R,(at[0],at[2]),.85,.80,.03,lambda X,Z:0*X,26,26,.30,853);L.append(q);L+=[dict(p,C=p['C']*.55) for i in range(9) for p in put_at(rrock(R,R.uniform(.2,.3),k=2),R,at[0]+math.cos(i*.7)*.47,.06,at[2]+math.sin(i*.7)*.47,.2)]
    for i in range(7):a_=i*.9+.3;L+=[dict(p,C=p['C']*.30) for p in pole(at+V(math.cos(a_)*.72,.06,math.sin(a_)*.72),at+V(math.cos(a_)*.28,.05,math.sin(a_)*.28),.032,R,'tools',0,7,.3)]
    # and what the Watch did with a row of them: staved in, one by one, and set down again in line
    for i in range(7):
        x=-2.15+i*.62;s=.50*R.uniform(.92,1.06);L+=gourd(R,s,(x,s*.46,2.05+R.normal()*.02),rot('y',R.normal()*.25)@rot('x',R.normal()*.1),cut=(.1+R.normal()*.15,.75,.65),K=22)
        for _ in range(6):
            k=R.uniform(.05,.13);a_=R.uniform(0,6.28);g=np.linspace(-1,1,4);A_,B_=np.meshgrid(g,g,indexing='ij');W=np.stack([A_*k*(1-.4*B_*R.random()),.012+.25*k*(1-(A_**2+B_**2)*.5),B_*k*.7],-1);p=sheet('gourds','gourd',W,W[...,[0,2]]*1.8+R.random(2),R.uniform(.8,1.1),flip=normals(W)[1,1,1]<0);w_=(x+R.normal()*.14,0,2.48+R.normal()*.13);L+=[move(q_,rot('y',a_),w_) for q_ in both(p,(.3,.24,.2))]
    write_model('gourd_store',under(L))
# ---- 7 WHAT THE WATCH USES A RAFT FOR
def sunk_raft():
    R=rnd(861);L=[];r=.24;zs=np.linspace(-1.9,1.9,9);b,ty=raftbody(R,zs,[-3.5+R.normal()*.10 for z in zs],[3.9-.5*abs(z)**1.2/1.5+R.normal()*.06 for z in zs],r,(-2.6,0,2.6),.12,0.,col=(1.0,.94,.80),bover=.35);L+=b
    for x,z,tn,s in((-1.55,-.55,.07,(1.40,.98,1.10)),(-1.45,1.05,-.10,(1.25,.86,1.0)),(.15,.30,.16,(1.35,.92,1.12))):m,d=dressed(R,s,(x,ty-.005,z),tn,0,1.05);L.append(m);SL[f'sunk{x}']=d;L.append(girth(R,m,x+.1,.032))
    # holes were cut for the sea: three logs are hewn through beside the load
    for z in(-1.42,-.95,.0):L+=[dict(p,node='logs') for p in chipwood(R,0,lambda i:(0,0))]
    a=.155;M=rot('y',.0)@rot('z',a)@rot('x',-.06);L=[move(p,M,(0,-.42,0)) for p in L]
    # its mast stands in the water still, and bears their face
    f=M@V(2.1,ty,.15)+V(0,-.42,0);tp=f+V(.35,3.1,-.1);L+=pole(f+V(-.05,-.5,0),tp,.115,R,'mast',.004,12,.4);c=f+V(.27,2.35,-.08);L+=pole(c+V(-.10,-.25,-.85),c+V(.10,.22,.85),.055,R,'mast',0,9,.3);L+=joint(c,(0,1,0),(0,0,1),.13,R,.026)
    F=rot('y',0.)@rot('x',.92);L+=whitemask(R,tp+V(.02,-.30,.20),F,1.0,1.42);L.append(tube('lash','rope',spline([tp+V(-.3,-.05,.05),tp+V(0,.12,-.04),tp+V(.3,-.05,.05)],.06),.03,6,.13))
    # a line to the next one
    for p,q in((M@V(-3.1,ty,1.9)+V(0,-.42,0),V(-6.0,-1.3,1.6)),(M@V(3.2,ty,1.6)+V(0,-.42,0),V(6.0,-.75,1.3))):L.append(tube('lash','rope',spline([p,(p+q)/2+V(0,-.15,.1),q],.1),.045,K=6,turn=.2))
    for x,z in((-2.4,2.1),(.6,2.1),(3.2,1.3),(f[0],f[2]+.12)):y=float((M@V(x,ty,z))[1]-.42);L+=ribbon(R,(x,min(y,.0),z),11,.8,spread=.22)
    write_model('sunk_raft',under(soak(L,0,.60),.4))
# ---- 8 UNDONE
def raft_undone():
    R=rnd(871);L=[];r=.23;rake=lambda X,Z:.020*np.sin(Z*2*np.pi/.17+.5*np.sin(X*.8))*sm(-.7,-.3,Z)+0*X
    # the sand between the logs has been raked, line beside line
    L.append(sandpatch(R,(0,.35),5.1,4.5,.05,lambda X,Z:.021*np.sin(X*2*np.pi/.20+.35*np.sin(Z*.9)),220,64,1.0,872))
    col=(1.06,.98,.86);zs=np.array([-3.55,-3.08,-2.61]);b,ty=raftbody(R,zs,[-3.3,-3.45,-3.3],[3.35,3.6,3.45],r,(-2.5,0,2.5),.115,r+.03,col=col,bover=.10);L+=b
    for x in(-2.5,0,2.5):# the beams sawn through just past the third log, and their other halves laid beside one another
        L+=rlog(R,(-4.55+(x+2.5)*.15,.16,-1.2+0),(-4.5+(x+2.5)*.15,.16,1.9),.112,col,0,11,'beams',.05)
    for i,(h,rr) in enumerate(((3.5,1.),(3.3,.98),(3.1,1.02),(2.85,.96),(2.55,1.),(2.2,.95))):z=-1.45+i*.80;L+=rlog(R,(-3.2,r*rr+.03,z),(-3.2+2*h,r*rr+.03,z+R.normal()*.01),r*rr,np.array(col)*R.uniform(.9,1.1),.002,14,'logs',.9)
    # where the lines held them the wood has stayed pale
    for p in L:
        if p['node']=='logs' and p['skin']=='timber':k=sum(bell(p['P'][:,0]-x,.13) for x in(-2.5,0.,2.5));p['C']=(p['C']*(1+.38*cl(k))[:,None]).astype('f4')
    for i in range(9):L.append(coil(R,(-3.1+i*.62,.05,3.75+R.normal()*.015),.20,4,2,.022,'ropes')[0])# every cord that was cut, rolled up, in a row
    for i in range(5):L+=wedge(R,.38,(3.0+i*.22,.10,3.58),rot('y',R.normal()*.03))
    write_model('raft_undone',under(L))
# ---- 9 THE CHART: how the sea runs to the island, tied in poles and shells, as large as a house
CH=dict(w=9.4,h=6.9,tilt=.50,low=.38)
def sea_chart():
    R=rnd(881);W,H=CH['w']/2,CH['h']/2;F=[];blk=np.array((1.15,1.06,.95));isl=V(1.35,0,-.55)
    def bar(C,r,y=0.,col=1.):# on the chart's own plane: x, z; y its layer
        C=np.array([(p[0],y,p[1]) for p in C],float);C=spline(C,.26) if len(C)>2 else even(C,.34);C[:,1]+=R.normal()*.006;q=log('chart',C,r*(1+.05*np.sin(np.arange(len(C))*1.3)),R,K=9);l=q[0];l['skin']='pitch';l['C'][:]=blk*col*R.uniform(.85,1.1);l['U']=(l['U']*np.array([1.6,1.2])).astype('f4');q[1]['C']*=.8;q[2]['C']*=.8;return q
    for s in(-1,1):
        for o in(0,.19):F+=bar([(-W-.35,s*(H-o)),(W+.35,s*(H-o))],.075,0,1.);F+=bar([(s*(W-o),-H-.3),(s*(W-o),H+.3)],.072,.135)
    for z in(-1.7,1.35):F+=bar([(-W,z),(W,z)],.055,-.02)
    for x in(-2.9,-.55,3.1):F+=bar([(x,-H),(x,H)],.052,.10)
    F+=bar([(-W,H),(0,-H)],.046,.18)+bar([(-W,-H),(W*.25,H)],.046,.18)+bar([(W,H),(W*.1,-H)],.046,.18)
    # the swells: they bend as they come near the island, and meet behind it
    for k in range(6):
        d=.95+k*.62;L_=[(isl[0]+math.cos(a)*d*1.02,isl[2]+math.sin(a)*d*.92) for a in np.linspace(.35,2.8,13)];L_=[p for p in L_ if abs(p[0])<W and abs(p[1])<H]
        if len(L_)>3:F+=bar(L_,.050,.235,1.5)
    for k in range(4):
        d=1.0+k*.66;L_=[(isl[0]+math.cos(a)*d,isl[2]+math.sin(a)*d*.9) for a in np.linspace(3.6,5.85,11)];L_=[p for p in L_ if abs(p[0])<W and abs(p[1])<H]
        if len(L_)>3:F+=bar(L_,.046,.235,1.4)
    # bound wherever two cross
    X=[(s*(W-.09),t*(H-.09)) for s in(-1,1) for t in(-1,1)]+[(x,z) for x in(-2.9,-.55,3.1) for z in(-H+.09,-1.7,1.35,H-.09)]+[(s*(W-.09),z) for s in(-1,1) for z in(-1.7,1.35)]
    for x,z in X:
        for s in(-1,1):
            for o in(-.03,.03):d=V(1,0,s)*.7071;n=V(-d[2],0,d[0]);F.append(tube('lash','rope',np.array([V(x,.07,z)+n*o+d*.155*math.cos(t)+V(0,.175*math.sin(t),0) for t in np.linspace(0,6.283,15)]),.021,5,.1,1.2))
    # the islands on the way: shells, tied on
    for x,z,w in((-3.55,2.45,.66),(-2.05,.95,.52),(-3.7,-.55,.46),(-1.75,-2.5,.72),(-.55,2.35,.48),(3.75,2.3,.58),(3.65,-2.55,.50),(-.75,-.75,.40)):F+=clam(R,(x,.24,z),rot('y',R.uniform(-.7,.7)),w*1.45)
    # where the island was there is their face now, on what is left of a ring of shells
    for i in range(11):
        a=i/11*6.283+.2
        if i in(2,3,7):continue
        F+=clam(R,isl+V(math.cos(a)*1.12,.27,math.sin(a)*1.32),rot('y',-a+math.pi/2+math.pi*0),.46,5)
    F+=whitemask(R,isl+V(0,.33,0),np.eye(3),1.62,2.30)
    for s in(-1,1):F.append(tube('lash','rope',spline([isl+V(s*.95,.18,-.80),isl+V(s*.60,.52,-.72),isl+V(s*.3,.68,-.68),isl+V(0,.72,-.66)],.07),.034,6,.14))
    a=CH['tilt'];M=rot('x',a);lift=CH['low']+math.sin(a)*H;L=[move(p,M,(0,lift,0)) for p in F]
    g=lambda x,z:M@V(x,-.10,z)+V(0,lift,0)
    # legs
    for x in(-4.2,-1.4,1.4,4.2):q=g(x,-H+.35);L+=rlog(R,(x*1.02,-.45,q[2]-.55),(x,q[1]+.28,q[2]+.06),.115,(.92,.84,.70),0,12,'legs',.1);L+=joint((x,q[1],q[2]),(1,0,0),(0,1,.1),.12,R,.024);p=g(x,.1);L+=rlog(R,(x,-.4,p[2]-.15),(x,p[1]+.02,p[2]),.085,(.92,.84,.70),0,11,'legs',.1)
    for x in(-4.3,4.3):q=g(x,H-.1);L+=rlog(R,(x,-.3,q[2]-.05),(x,q[1]+.18,q[2]+.05),.10,(.92,.84,.7),0,11,'legs',.1)
    for s in(-1,1):q=g(s*-1.4,-H+.35);L+=pole((s*4.1,.35,q[2]-.45),(s*1.5,q[1]-.35,q[2]-.1),.06,R,'legs',.006,9,.5)
    # shells that were torn off and lie where they fell
    for x,z,w in((1.0,3.85,.48),(1.9,4.15,.42),(2.55,3.75,.50)):L+=clam(R,(x,.06,z),rot('y',R.uniform(0,6))@rot('x',R.normal()*.25),w,5)
    write_model('sea_chart',under(L,.35))
COVE=dict(pictures=cove_pictures,**{b+'_near':mirrored(b) for b in('bank_undercut','bank_gravel','bank_shelves','bank_trunk')},cove_catch=cove_catch,log_way=log_way,raft_slip=raft_slip,great_raft=great_raft,lashing_yard=lashing_yard,gourd_store=gourd_store,sunk_raft=sunk_raft,raft_undone=raft_undone,sea_chart=sea_chart)
for n_,f_ in COVE.items():
    if not want2 or n_ in want2:
        f_()
        if SL:print('stones',{k:v.round(2).tolist() for k,v in SL.items()})
