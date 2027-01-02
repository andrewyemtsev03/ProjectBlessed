# THE FERN STEPS: the hollow rock with its dark chamber, the crack the beck goes into, pool rims that bend, the stones of the ring, four worn stones over the beck.   HERO_MODULES=<folder with node_modules> python fernsteps.py <out folder> <plain folder> [pictures|names]      then works.mjs
#   A stone is a volume (D<0 inside) in the White Falls' beds and joints, cut and worn as numbers; its skin is taken off as triangles and thinned (fernsteps.mjs). Moss and fern on it are bodies and leaves cut as shapes: no cut-outs.
import sys,os,ast,subprocess
me2=os.path.dirname(os.path.abspath(__file__));want2=sys.argv[3:];sys.argv=[os.path.join(me2,'falls.py'),sys.argv[1],sys.argv[2],'-'];exec(open(os.path.join(me2,'falls.py'),encoding='utf8').read())
from scipy import ndimage as nd
_s=open(os.path.join(me2,'steps.py'),encoding='utf8').read();exec('\n'.join(ast.get_source_segment(_s,f) for f in ast.parse(_s).body if isinstance(f,ast.FunctionDef) and f.name in('lattice','skin','at')))
ss=lambda a,b,x:sm(a,b,x)
def smax(a,b,k):return np.maximum(a,b)+np.maximum(k-abs(a-b),0)**2/(4*k)
def smin(a,b,k):return -smax(-a,-b,k)
class Field:
    def __init__(s,lo,hi,h):s.lo=V(*lo).astype(float);s.h=h;s.n=[int(math.ceil((hi[i]-lo[i])/h))+1 for i in range(3)];s.g=[(s.lo[i]+np.arange(s.n[i])*h).astype('f4').reshape([-1 if j==i else 1 for j in range(3)]) for i in range(3)];s.X,s.Y,s.Z=np.broadcast_arrays(*s.g)
    def noise(s,cell,seed,st=(1,1,1)):c=[cell*q for q in st];a=rnd(seed).random([int(s.n[i]*s.h/c[i])+4 for i in range(3)]).astype('f4')*2-1;return lattice(a,[np.arange(s.n[i])*s.h/c[i]+.7 for i in range(3)])
    def rough(s,seed,big=.16,small=.05):return big*s.noise(1.3,seed)+big*.45*s.noise(.5,seed+1)+small*s.noise(.22,seed+2)
    def beds(s,seed,th=.36,ln=1.35,U=None,Y=None):# how far a bed stands out, -.5 to .5, block by block
        U=s.X+s.Z*.63 if U is None else U;y=((s.Y if Y is None else Y)+.07*s.noise(2.5,seed))/th;b=np.floor(y);t=y-b;H=lambda b:(lambda u:(lambda k,f:.5*hh(b,k,seed)*(1-ss(.90,1,f))+.5*hh(b,k+1,seed)*ss(.90,1,f)+.5*hh(b,0*k,seed+3))(np.floor(u),u-np.floor(u)))(U/ln+b*.37)
        return H(b)*(1-ss(.78,1.,t))+H(b+1)*ss(.78,1.,t)-.5-.22*np.exp(-((t-.84)/.10)**2)
hh=lambda b,k,seed:(.5+.5*np.sin(b*12.9898+k*78.233+seed*3.71)).astype('f4')
def divide(P,N,C,m,T):# where moss ends: triangles cut along the line, so it runs as it grows and not along their edges
    P,N,C,m=[np.asarray(q,'f8') for q in(P,N,C,m)];s=m>.5;g=s[T].sum(1);o=[(T[g==3],True),(T[g==0],False)];k=len(P);A=[P];B=[N];D=[C]
    for one in(1,2):# one corner apart from the other two
        t=T[g==one]
        if not len(t):continue
        w=(s[t] if one==1 else ~s[t]).argmax(1);q=np.arange(len(t));a,b,c=t[q,w],t[q,(w+1)%3],t[q,(w+2)%3];new=[]
        for e in(b,c):f=((.5-m[a])/(m[e]-m[a])).clip(.04,.96)[:,None];A.append(P[a]*(1-f)+P[e]*f);B.append(N[a]*(1-f)+N[e]*f);D.append(C[a]*(1-f)+C[e]*f);new.append(k+np.arange(len(t)));k+=len(t)
        u,v=new;o+=[(np.stack([a,u,v],1),one==1),(np.concatenate([np.stack([u,b,c],1),np.stack([u,c,v],1)]),one==2)]
    return np.concatenate(A),unit(np.concatenate(B)),np.concatenate(D),np.concatenate([q for q,_ in o]),np.concatenate([np.full(len(q),k_) for q,k_ in o])
def stone(name,F,D,want,colour,node='rock',err=.03,tile=3.,skin_='fallrock',soft=('fallmoss',1.5,(1.25,1.25,1.1)),trim=None,lay=None,third=None):# the volume's skin with its light, thinned, its picture laid on from the side a triangle looks to. colour(P,N,light): three each. skin_: one, or (for the sides, for the top). soft: the other skin, its metres, its light. trim(P,T): what of it is kept. third: (f(P,N), skin, metres, light), one more skin where f is over a half. lay(P,T): [(triangles, a picture place for every corner of P)] instead of from the side
    lab,n_=nd.label(D<0);big_=np.bincount(lab.ravel());keep=big_*F.h**3>.012;D=np.where((lab>0)&~keep[lab],.03,D)# no crumb hangs in the air
    D=D.astype('f4');E_=np.pad(D,1,constant_values=.5);lo=F.lo-F.h;P,T=skin(E_,lo,F.h);G=nd.gaussian_filter(E_.clip(-.4,.4),1.0);g=np.stack([at(d,P,lo,F.h) for d in np.gradient(G)],-1);N=unit(g);P,N,T=trim(P,N,T) if trim else (P,N,T);S=(E_<0).astype('f4');li=1.
    for sg in(.14,.45,1.1):q=S[::2,::2,::2] if sg>.3 else S;hq=F.h*(2 if sg>.3 else 1);b=nd.gaussian_filter(q,sg/hq,mode='nearest');li=li*(1-.62*cl((at(b,P+N*sg*.8,lo,hq)-.20)/.6))
    C,m=colour(P,N,li);f=f'{OUT}/_{name}';np.concatenate([P.ravel(),N.ravel(),C.ravel(),m.ravel()]).astype('f4').tofile(f+'.f32');T.astype('u4').tofile(f+'.u32');print(name,subprocess.run(['node',os.path.join(me2,'fernsteps.mjs'),f,str(want),str(err)],capture_output=True,text=True,check=True).stdout.strip());A=np.fromfile(f+'.f32','f4');n=len(A)//10;P,N,C,m=A[:n*3].reshape(-1,3),A[n*3:n*6].reshape(-1,3),A[n*6:n*9].reshape(-1,3),A[n*9:];T=np.fromfile(f+'.u32','u4').reshape(-1,3);os.remove(f+'.f32');os.remove(f+'.u32')
    o=rnd(sum(map(ord,name))*7).random(2);P,N,C,T,g=divide(P,N,C,m,T.astype(int));g=g.astype(int)
    if third:P,N,C,T2,g2=divide(P,N,C,third[0](P,N),T[g==0]);T=np.concatenate([T[g==1],T2]);g=np.concatenate([np.ones(len(T)-len(T2),int),np.where(g2,2,0)])
    c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);ax=(abs(c)*[1,1.15,1]).argmax(1);L=[]
    if lay:
        for t,U in lay(P,T[g==0]):u,inv=np.unique(t,return_inverse=True);L.append(part(node,skin_,P[u],N[u],U[u],inv.reshape(-1,3),C[u]));L[-1]['I']=inv.reshape(-1,3).astype('u4')
    for a,(i,j) in enumerate(((2,1),(0,2),(0,1))):
        for k_,sk,tl in((0,skin_,tile),(1,soft[0],soft[1]),*([(2,third[1],third[2])] if third else [])):
            t=(ax==a)&(g==k_)&(k_>0 or not lay)
            if t.any():u,inv=np.unique(T[t],return_inverse=True);L.append(part(node,sk if isinstance(sk,str) else sk[a==1],P[u],N[u],P[u][:,[i,j]]/tl*[1,-1 if a!=1 else 1]+a*.31+o,inv.reshape(-1,3),C[u]*(np.array(soft[2]) if k_==1 else np.array(third[3]) if k_ else 1)));L[-1]['I']=inv.reshape(-1,3).astype('u4')# the skin knows its outside: thin slivers must not be turned by their light
    return L
# --- what grows on it
def mossed(F,D,seed,share,thick=.09,where=1.,lo=.42):# moss lies on what looks up, a hand thick and lumpy, and laps over the edges. Gives the volume and how mossy it is there
    G=nd.gaussian_filter(D.clip(-.6,.6).astype('f4'),.14/F.h);g=np.gradient(G,F.h);up=g[1]/np.sqrt(g[0]**2+g[1]**2+g[2]**2+1e-6);k=ss(lo,lo+.24,up+.10*F.noise(.35,seed+4))*ss(.5-share,.64-share,.5+.55*F.noise(1.1,seed)+.30*F.noise(.4,seed+1))*where;return D-k*thick*(1+.55*F.noise(.30,seed+2)+.35*F.noise(.14,seed+3)),k.astype('f4')
MOSS=np.array([1.0,1.0,.72])
def pads(L,R,n,ok,size=(.16,.5),node='moss',lift=.25):# cushions of moss on what looks up. ok(P,N): where
    P=np.concatenate([p['P'] for p in L]);N=np.concatenate([p['N'] for p in L]);T=np.concatenate([p['I'].astype(int)+k for p,k in zip(L,np.cumsum([0]+[len(p['P']) for p in L]))]);a=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1);m=P[T].mean(1);q=unit(N[T].mean(1));w=a*ok(m,q);o=[]
    if 2 not in BALL:BALL[2]=ball(2)
    for i in R.choice(len(T),n,p=w/w.sum()):
        B,J=BALL[2];s=R.uniform(*size)*R.uniform(.7,1);u=unit(np.cross(q[i],[.3,.1,1.]));v=np.cross(q[i],u);M=np.stack([u,q[i],v],1);k=B*[s*R.uniform(.8,1.3),s*lift*1.5,s*R.uniform(.7,1.1)];k=k*(1+.16*fbm(k[:,0]*3+i,k[:,2]*3,.5,i%97))[:,None];Q=k@M.T+m[i]+q[i]*s*lift*.1;nn=unit((B/[1,lift*1.5,1])@M.T);f=(B[J].mean(1)[:,1]>-.35);lg=(.62+.42*cl(B[:,1]))*R.uniform(.82,1.12);o.append(part(node,'fallmoss',Q,nn,Q[:,[0,2]]/.9+Q[:,[1,1]]*.4,J[f],lg[:,None]*MOSS*[R.uniform(.85,1.1),1,1]))
    return o
def curtain(R,p,out,wide,long,n,node='moss'):# moss that hangs from an edge: thin tongues, rooted in the stone, each lying on the next
    o=[];out=unit(V(out[0],0,out[1]));sd=V(out[2],0,-out[0]);n=int(n*1.7)
    for i in range(n):
        u=(i+.5)/n*2-1+R.normal()*.08;l=long*(1-.6*u*u)*R.uniform(.35,1.15);a=V(*p)+sd*u*wide/2+out*R.uniform(-.07,.02)+V(0,-.10*u*u,0);r=wide/n*R.uniform(.8,1.3);C=spline([a-out*.25+V(0,.04,0),a-out*.05-V(0,.03,0),a+out*.03-V(0,l*.35,0),a+out*.03+sd*R.normal()*.05-V(0,l*.72,0),a+sd*R.normal()*.07-V(0,l,0)],max(.13,l/6));t=np.linspace(0,1,len(C));w=tube(node,'fallmoss',C,r*np.interp(t,[0,.2,.45,.7,1],[.7,.9,1.,.66,.04])*(1+.16*np.sin(t*19+i*2)),K=5,turn=.9,uk=.5);y=cl((w['P'][:,1]-C[-1,1])/max(l,.1));w['C']=((.95-.50*y)[:,None]*MOSS*[R.uniform(.8,1.05),1,.9]).astype('f4');o.append(w)
    return o
def fern(R,p,out,size,n=8,hang=0.,node='fern'):# fronds with real side leaves, broad and close: from above a tuft. hang: how far it droops out of a wall
    o=[];out=V(out[0],0,out[1]);b0=math.atan2(out[0],out[2]) if hang else R.uniform(0,6.28)
    for i in range(n):
        an=b0+(((i+.5)/n-.5)*2.5 if hang else i/n*6.283)+R.normal()*.12;l=size*R.uniform(.75,1.1);d=V(math.sin(an),0,math.cos(an));up=R.uniform(.35,.6)*(1-hang*.7);dr=.25+hang*1.1;A=V(*p);C=spline([A,A+d*l*.3+V(0,up*l*.75,0),A+d*l*(.68-.15*hang)+V(0,(up*.95-dr*.45)*l,0),A+d*l*(1-.35*hang)+V(0,(up*.5-dr)*l,0)],l/13);T=unit(np.gradient(C,axis=0));sd=unit(np.cross(T,[0,1,0])+1e-6*d);upv=np.cross(sd,T);t=np.linspace(0,1,len(C));w=l*.25*np.interp(t,[0,.12,.35,.75,1],[.0,.55,1.,.62,.05]);Pp=[];Nn=[];I=[];c=[];tn=R.uniform(.8,1.15);dt=l/13
        for j in range(1,len(C)-1):
            for sg in(-1,1):
                a=C[j];q=a+sd[j]*sg*w[j]+T[j]*w[j]*.45-upv[j]*w[j]*.22;m=(a+q)/2+upv[j]*w[j]*.06;k=len(Pp);Pp+=[a-T[j]*dt*.30,m+T[j]*dt*.62,q,m-T[j]*dt*.62];nq=unit(upv[j]+sd[j]*sg*.35);Nn+=[nq]*4;I+=[(k,k+1,k+3),(k+1,k+2,k+3)];c+=[.55*tn,.95*tn,1.15*tn,.85*tn]
        k=len(Pp);Pp+=list(C+upv*.004+sd*.010*size)+list(C+upv*.004-sd*.010*size);Nn+=list(upv)*2;nC=len(C);I+=[x for j in range(nC-1) for x in((k+j,k+j+1,k+nC+j),(k+j+1,k+nC+j+1,k+nC+j))];c+=[.7]*(2*nC);Pp=np.array(Pp);o.append(part(node,'fallmoss',Pp,np.array(Nn),Pp[:,[0,2]]*.6+Pp[:,[1,1]]*.3+i*.13,I,np.array(c)[:,None]*np.array([.80,1.12,.50])))
    return o
def rockcol(P,N,li,seed,moss,wl=None,top=1.10,green=0.,wet=0.,lichen=0.):# the White Falls' colours. moss,wet,green: 0..1, one each or one for all; gives how mossy, too
    X,Y,Z=P.T;u=N[:,1];c=top*(1+.10*fbm(X+Y*.5,Z-Y*.4,1.6,seed+1))*(1-.62*wet);c=c[:,None]*np.ones(3);k=green*ss(-.15,.45,fbm(X+Z*.6,Y,1.2,seed+2)+.1);c=c*(1-np.multiply(k,1)[:,None]*(1-np.array([.62,.84,.40])))
    if np.any(lichen):a=lichen*ss(.22,.40,fbm(X+Y*.8,Z+Y*.6,.42,seed+5));b=lichen*ss(.36,.5,fbm(X-Y*.7,Z+Y*.9,.33,seed+6));c=c*(1+a[:,None]*np.array([.24,.24,.16]))*(1-b[:,None]*(1-np.array([1.12,.92,.48])))
    m=np.broadcast_to(np.asarray(moss,float),X.shape);h=(.80+.30*fbm(X,Z,.9,seed+3)+.22*fbm(X,Z,.25,seed+4))[:,None]*(np.array([.90,1.,.60])+ss(.1,.6,fbm(X+Y,Z,1.7,seed+7))[:,None]*np.array([.22,-.06,-.02]));b=ss(.3,.6,m)[:,None];c=c*(1-b)+h*b
    if wl is not None:w=damp(Y-wl,X,Z,.02,.26);c=c*(1-.55*w[:,None]);c=c*(1-(bell(Y-wl-.08,.10)*.7)[:,None]*(1-np.array([.70,.86,.46])))
    return c*(.22+.78*li)[:,None],m
def moss_pic():N=square(0,'groundsn.avif');write('fallmoss',tone(square(0),.9,1.1),np.ones((1024,1024)),(N[...,0]*2-1)*1.6,(N[...,1]*2-1)*1.6)
# ---- THE HOLLOW ROCK. Its own metres are those of the rock it takes the place of: +z the face, 0 the foot, the channel over its top, floor of the chamber at .5
TOPS=[(-5.6,-1,7.0),(-4.4,.8,6.6),(-3.2,2.4,6.35),(4.6,-.4,7.5),(3.8,1.4,7.0),(5.4,1.2,7.3),(-2.8,-2.6,7.4),(3.4,-2.6,7.5),(-4,-2.8,7.3),(5.4,-2.2,7.75),(-6.6,2.6,5.9),(6.6,2.8,6.5),(0,-5.6,7.35),(-5,-5,7.3),(5,-5,7.6),(-3.,3.0,6.35),(3.9,2.4,6.5),(-1.15,3.2,5.75),(1.75,3.2,5.9),(2.7,1.6,6.5)]
def tops(X,Z):
    a=0;b=0
    for x,z,y in TOPS:w=1/((X-x)**2+(Z-z)**2+.10)**1.5;a=a+w*y;b=b+w
    return a/b
def hollow_rock():
    R=rnd(1801);F=Field((-7.8,-1.0,-6.8),(7.8,8.4,6.2),.07);X,Y,Z=F.X,F.Y,F.Z;x=F.g[0];y=F.g[1];z=F.g[2]
    water=np.interp(z,[-6,-4.6,-.6,3.2,4],[7.0,6.91,6.37,5.90,5.8]);xc=np.interp(z,[-5,-.6,3.2],[0,.25,.3])+.16*np.sin(z*1.7);n2=lambda c,k:F.noise(c,k)[:,40:41,:];d=abs(x-xc)+.34*n2(1.1,1802);b2=lambda k,ln:(lambda u,w:hh(np.floor(u),np.floor(w),k))(x/ln+.2*n2(2,k+1)+.25*z,z/ln*1.2-.2*x+.2*n2(2,k+2));H=tops(x,z)+.14*n2(1.5,1803)+.06*n2(.5,1804)+.46*(nd.gaussian_filter(b2(1830,1.9),(.8,0,.8))-.5)*ss(1.3,2.2,abs(x-.25))-1.3*ss(6.0,6.35,abs(x)+.3*n2(1.3,1831))-.5*ss(5.35,5.65,abs(x+.2*z)+.3*n2(1.2,1832));st=np.floor(H/.34)*.34+.34*ss(.70,1,H/.34-np.floor(H/.34));H=.35*H+.65*st;T=(water-.26)+(H-water+.26)*ss(.85,1.5,d)
    lip=np.interp(x,[-7.8,-6.4,-5.2,-4,-3,-1.15,.3,1.75,2.35,2.9,3.5,3.9,4.7,5.6,6.6,7.8],[.2,2.2,3.6,3.35,2.95,3.18,3.18,3.12,2.5,1.85,1.95,2.18,3.0,3.6,2.4,.2]);foot=np.interp(x,[-7.8,-6,-4.6,-2.5,-1,.6,2,3.6,5,6.2,7.8],[1.5,4.1,4.9,4.3,4.55,4.5,4.1,4.3,5.1,4.4,1.5])
    bd=F.beds(1805);big=F.beds(1840,1.45,2.3);mid=ss(2.1,3.3,abs(x-.3));front=lip+(foot-lip)*(1-ss(.35,4.8,y));D1=Z-front-np.minimum(.46*bd+.85*big*mid,np.where(Y>5.05,.05+mid,9))-.10*F.noise(.9,1806)*(.3+.7*mid)+.30*(1-mid)*bell(Y-5.42,.10)+.55*(1-mid)*ss(5.28,5.1,Y)*ss(4.2,5.1,Y)
    q=((abs(X)/7.1)**3+(abs(Z)/6.3)**3)**(1/3);D2=(q-1)*6.2-.46*bd-1.0*big-.16*F.noise(1.2,1807);D=smax(smax(D1,D2,.18),Y-T-.03*F.noise(.3,1808),.10)
    # the chamber: a vault in the same beds, highest to the right of the water, where the eye gets in under the edge
    W=np.interp(z,[-2.8,-1,1.5,3.6],[2.9,3.9,4.4,4.5]);r=np.interp(z,[-2.8,-1,1.5,3.4],[2.3,3.5,4.45,4.85])+.35*bell(x-2.9,1.1)*ss(0,2,z);u=abs(X-.35-.25*np.sin(Z))/W;v=np.maximum(Y-.3,0)/r;C=((u**2.8+v**2.8)**(1/2.8)-1)*3.-.42*bd-.14*F.noise(1.1,1809)-.05*F.noise(.35,1810);C=smax(C,-2.55+.35*F.noise(1.2,1811)+.35*bd-Z,.4);C=np.maximum(C,Y-(T-.36));fl=.50+.035*F.noise(.7,1812);C=smax(C,fl-Y,.05);D=np.maximum(D,-C)
    # a slab come down from the roof long ago, leaning in the dark on the left; two blocks under the right thread
    def blk(c,h,tn,tl):A=rot('y',tn)@rot('z',tl);p=[(X-c[0]),(Y-c[1]),(Z-c[2])];q=[abs(sum(A[j][i]*p[j] for j in range(3)))-h[i] for i in range(3)];return smax(smax(q[0],q[1],.10),q[2],.10)+.05*F.noise(.5,1813)
    D=np.minimum(D,blk((-3.3,1.0,.2),(.95,.22,1.0),.5,.85));D=np.minimum(D,blk((4.3,.55,3.9),(.6,.42,.5),.6,.25));D=np.minimum(D,blk((3.5,.35,4.9),(.40,.38,.45),1.2,-.2))
    D,ms=mossed(F,D,1850,.30,.11,ss(.15,.6,C)*np.maximum(ss(1.15,1.6,d),ss(5.2,4.6,Y)*.9)*ss(.55,.9,Y))
    lo=F.lo
    def col(P,N,li):
        X,Y,Z=P.T;m=at(ms,P,lo,F.h);in_=ss(.25,-.1,at(C.astype('f4'),P+N*.18,lo,F.h))*ss(.4,.6,Y);ch=ss(1.5,.75,abs(X-.25))*ss(5.3,5.6,Y);under=ss(.05,-.35,N[:,1])*ss(1,3,Y);spray=ss(5.5,2,abs(X-.8))*ss(1,3,Z);deep=ss(3.6,-.5,Z);wet=np.maximum.reduce([in_*.9,ch*.75,under*.95,spray*(1-ss(.5,.8,N[:,1]))*.55]);c,m=rockcol(P,N,li,1820,m,.25,1.10,.25+.65*spray*(1-in_),wet);c=c*(1-in_*(.35+.45*deep))[:,None];g=in_*bell(Z-3.1,.9)*ss(.0,.5,fbm(X,Y,.7,1821)+.15);return c*(1+g[:,None]*np.array([-.15,.55,-.45])),m# what light gets in still makes a green edge
    L=stone('hollow_rock',F,D,42000,col)
    # moss and fern in the spray: along the edge, never in the water's way
    A=np.concatenate([p['P'] for p in L]);B=np.concatenate([p['N'] for p in L])
    def rim(x0,y0=5.0,dx=.22):k=np.where((A[:,1]>y0)&(A[:,2]>1.0)&(B[:,2]>.25)&(abs(A[:,0]-x0)<dx))[0];return k[np.argmax(A[k,2]-.25*abs(A[k,1]-5.5))]
    for x0,w,l,n in((-5.2,1.1,1.0,7),(-4.3,.9,1.7,7),(-3.62,.5,1.1,4),(-2.2,.9,1.4,7),(2.68,.5,1.3,5),(3.22,.45,.9,4),(4.7,.9,1.7,7),(5.6,.9,1.0,6)):i=rim(x0);L+=curtain(R,A[i]-V(0,.06,0),(B[i,0]*.4,1),w,l,n)
    for x0,s,h in((-5.5,.95,.5),(-4.75,.8,.8),(-3.9,.7,.6),(-2.6,.6,.8),(-1.95,.5,.9),(2.95,.62,.8),(4.45,.75,.7),(5.1,.95,.5),(6.2,.85,.4),(-6.3,.85,.4)):i=rim(x0,4.9,.3);L+=fern(R,A[i]-V(0,.02,.08),(B[i,0],1),s,9,h)
    for p in((-4.9,2.2,3.9),(5.6,2.4,4.2),(-5.2,1.2,4.5),(5.0,1.1,4.7)):i=np.argmin(((A-V(*p))**2).sum(1));L+=fern(R,A[i],(B[i,0],abs(B[i,2])+.2),.62,7,.7)
    write_model('hollow_rock',L)
# ---- THE CRACK the beck goes into. 0 is the dark pool's water where it goes in, +z looks back at the pool; the water falls to -2.5 at z -3.3
def ball_(F,c,r,seed,a=.10,turn=0.,tip=0.):# a rolled stone
    A=rot('y',turn)@rot('z',tip);p=(F.X-c[0],F.Y-c[1],F.Z-c[2]);q=[sum(A[j][i]*p[j] for j in range(3))/r[i] for i in range(3)];m=min(r);return ((abs(q[0])**2.7+abs(q[1])**2.7+abs(q[2])**2.7+1e-6)**(1/2.7)-1)*m+a*F.noise(m*1.1,seed)+a*.4*F.noise(m*.45,seed+1)
def beck_crack():
    R=rnd(1901);F=Field((-5.4,-3.3,-5.4),(5.4,3.9,2.9),.065);X,Y,Z=F.X,F.Y,F.Z;x=F.g[0];z=F.g[2];n2=lambda c,k:F.noise(c,k)[:,40:41,:];big=F.beds(1902,1.15,1.9);bd=F.beds(1903,.34,1.2);sd=np.sign(x)
    H=3.0-1.3*(abs(x+.3)/4.6)**2.-.45*ss(-.3,.3,x)-.6*ss(-.2,1.8,z)+.62*joints_(x+.55*z+.5*n2(1.3,1924),1904,1.3,2.6,.16)+.42*joints_(z-.5*x+.5*n2(1.3,1925),1905,1.2,2.4,.16)+.30*n2(1.2,1906)+.12*n2(.45,1926)-.6*ss(-3.0,-5.,z)
    fr=.95+.55*n2(1.6,1907)+.75*ss(1.2,3.2,abs(x))*bell(abs(x)-2.6,1.3)-.9*ss(3.2,5,abs(x));D=smax(Z-fr-(1.1-Y)*.22-.38*bd-.8*big-.08*F.noise(.7,1908),Y-H-.04*F.noise(.3,1909),.12);q=((abs(X)/4.9)**3+(abs(Z+1.3)/3.9)**3)**(1/3);D=smax(D,(q-1)*4-.30*bd-.45*big-.18*F.noise(1.2,1910),.2)
    # it bends as it goes in, leans over the water, and is widest down where the water works
    xc=.10+.42*np.sin(z*1.05+.5)+.30*cl(Y,-1,3)*.5+.22*F.noise(1.6,1911);up=ss(-.6,2.4,Y);w=np.interp(z,[-4.6,-3.3,-1.2,.4,1.3,2.9],[.25,.70,.98,1.35,1.9,2.8])*(1-.38*up);C=smax(abs(X-xc)-w-.26*bd-.10*F.noise(.6,1912),-4.5+.3*F.noise(.8,1913)-Z,.3);C=np.maximum(C,-2.95-Y);D=np.maximum(D,-C)
    # a boulder came down with the beck and has sat in it ever since; smaller ones behind, and two before the mouth
    D=np.minimum(D,ball_(F,(.45,1.55,-1.5),(.84,.56,.62),1914,.13,.5,.35));D=np.minimum(D,ball_(F,(.2,1.25,-2.75),(.62,.5,.5),1916,.1,1.));D=np.minimum(D,ball_(F,(2.15,-.05,2.0),(.72,.5,.6),1918,.12,.4));D=np.minimum(D,ball_(F,(-2.3,-.2,1.75),(.55,.42,.66),1920,.10,2.))
    D,ms=mossed(F,D,1922,.20,.10,ss(-.35,.05,C)*ss(.25,.5,Y));lo=F.lo;Cf=C.astype('f4')
    def col(P,N,li):
        X,Y,Z=P.T;m=at(ms,P,lo,F.h);in_=ss(.10,-.25,at(Cf,P+N*.15,lo,F.h))*ss(1.5,-.6,Z);deep=ss(2.4,-.2,Y)*.7+ss(.6,-2.5,Z)*.5;wet=cl(in_*(.45+.5*deep));c,m=rockcol(P,N,li,1930,m,0.,1.08,.35+.4*in_,wet);return c*(1-.85*cl(in_*deep))[:,None],m
    L=stone('beck_crack',F,D,18000,col);A=np.concatenate([p['P'] for p in L]);B=np.concatenate([p['N'] for p in L])
    # what hangs into the dark from both its edges
    for p,o,w,l,n in(((-.55,2.2,.5),(1,.35),.8,1.0,5),((1.15,2.1,.4),(-1,.35),.7,.9,5),((-.6,2.4,-.9),(1,0),.7,1.1,4),((-2.4,1.7,1.6),(.1,1),.9,.8,6)):
        i=np.argmin(((A-V(*p))**2).sum(1)+2*(B[:,1]<.05));L+=curtain(R,A[i]-V(0,.03,0),o,w,l,n)
    for p,o,s_,h in(((-.7,2.3,.3),(1,.5),.62,.8),((1.2,2.2,.2),(-.8,.7),.58,.8),((1.1,2.3,-1.2),(-1,.2),.55,.7),((.5,2.1,-1.4),(.2,1),.42,.5),((2.8,1.6,1.5),(.2,1),.72,.5),((-3.1,1.5,1.3),(-.2,1),.75,.5),((-1.3,1.2,1.7),(.3,1),.5,.8)):i=np.argmin(((A-V(*p))**2).sum(1)+2*(B[:,1]<.05));L+=fern(R,A[i],o,s_,8,h)
    write_model('beck_crack',L)
def joints_(x,seed,lo,hi,soft=.06):return joints(x,seed,lo,hi,soft)*.5
# ---- POOL RIMS that bend. 0 is the water, its edge runs through the middle of the piece; land at -x, water at +x, along z. bay: the water bites into the land; nose: the rock stands out into it; run: nearly straight; low: for the near shore, where nothing may stand before the water
RIMS=dict(bay=(5.6,4.4,1,.50,1950),nose=(4.6,2.4,-1,.62,1960),run=(6.0,0,0,.44,1970),low=(5.4,7.,1,.15,1980))
def pool_rim(k):
    l,Rc,sg,h0,sd=RIMS[k];R=rnd(sd);ext=l/2+.5;F=Field((-2.3,-1.1,-ext),(2.6 if sg>=0 else 1.9,1.35,ext),.042);X,Y,Z=F.X,F.Y,F.Z
    if sg>0:u=Rc-np.hypot(X-Rc,Z);s=Rc*np.arctan2(Z,Rc-X)
    elif sg<0:u=np.hypot(X+Rc,Z)-Rc;s=Rc*np.arctan2(Z,X+Rc)
    else:u=X-.34*np.sin(Z*1.15+.4);s=Z*1.
    e=ss(.62,1.,abs(s)/(l/2)+.06*F.noise(.8,sd));bd=F.beds(sd+1,.24,.95,s);J=lambda c,lo,hi:joints_(s+.35*u*np.sin(c),sd+c,lo,hi,.05).astype('f4');low=k=='low'
    # two beds one over the other, broken at their joints; the upper draws back, here and there it is gone
    a=.30*J(2,.6,1.5)+.22*F.noise(1.1,sd+3)-.25;t1=h0*(1+.55*J(4,.7,1.6))+.05*F.noise(.6,sd+5)+.03*u;gone=ss(.10,.3,J(6,1.,2.2))*(0 if low else .75);back=ss(-1.95,-.75,u+.35*F.noise(.9,sd+7));up=smax(u-(a-.5*gone-.9*e)-.20*bd-.05*F.noise(.3,sd+8),Y-((t1+.8)*back*(1-.85*e)-.8),.05)
    b=a+.42+.30*J(9,.6,1.4);t2=.055+.06*J(10,.5,1.3)+.03*F.noise(.5,sd+11);dn=smax(u-(b-1.1*e)+.55*ss(-.1,-.8,Y)*ss(-1.1,-.3,Y)-.18*bd-.06*F.noise(.35,sd+12),Y-((t2+.8)*(1-e)*back-.8),.04);D=smin(up,dn,.03)
    place=lambda s0,u0:((Rc-(Rc-u0)*math.cos(s0/Rc),(Rc-u0)*math.sin(s0/Rc)) if sg>0 else ((Rc+u0)*math.cos(s0/Rc)-Rc,(Rc+u0)*math.sin(s0/Rc)) if sg<0 else (u0+.34*math.sin(s0*1.15+.4),s0))
    for i in range({'bay':5,'nose':4,'run':5,'low':4}[k]):
        s0=(-.44+.88*(i+R.uniform(.2,.8))/5)*l;r=R.uniform(.16,.40)*(.7 if low else 1);x0,z0=place(s0,R.choice([.55,.3,-.35,.8])+R.normal()*.1);D=np.minimum(D,ball_(F,(x0,(.02 if i%2 else -.06)+(.2 if x0<-.2 and not low else 0),z0),(r*1.25,r*.8,r),sd+20+i*2,.06,R.uniform(0,3)))
    D,ms=mossed(F,D,sd+40,.30 if low else .38,.075,ss(.10,.22,Y));lo=F.lo
    def col(P,N,li):return rockcol(P,N,li,sd+50,at(ms,P,lo,F.h),0.,1.12,.25,0.)
    L=stone('pool_rim_'+k,F,D,5200,col,err=.02);A=np.concatenate([p['P'] for p in L]);B=np.concatenate([p['N'] for p in L]);n=0
    for i in range(1 if low else 2):x0,z0=place((-.25+.5*i+R.normal()*.05)*l,-.55);j=np.argmin(((A-V(x0,h0,z0))**2).sum(1)+2*(B[:,1]<.5));L+=fern(R,A[j]-V(0,.02,0),(1,0),.42 if not low else .3,7)
    write_model('pool_rim_'+k,L)
# ---- THE RING: boulders that were chosen, dragged here and stood on end. They are wedged at the foot with small ones and have sunk. 0 the turf, +z the broad face: to the middle
RING=dict(a=((.80,1.46,.54),.10,-.05,2001),b=((1.08,.98,.62),-.05,.10,2011),c=((.86,.76,.74),.05,.06,2021),d=((.60,1.24,.52),-.17,.10,2031),e=((.98,1.12,.58),.06,-.08,2041),fallen=((1.55,.56,.66),0,0,2051))
def chip(F,c,r,R,seed):# a broken stone: flat sides
    A=rot('y',R.uniform(0,3))@rot('z',R.normal()*.35)@rot('x',R.normal()*.3);p=(F.X-c[0],F.Y-c[1],F.Z-c[2]);q=[sum(A[j][i]*p[j] for j in range(3)) for i in range(3)];d=-9.
    for i in range(3):d=smax(d,abs(q[i]+.25*q[(i+1)%3])-r[i],.04)
    for i in range(3):n=unit(R.normal(size=3));d=smax(d,n[0]*q[0]+n[1]*q[1]+n[2]*q[2]-.72*float(abs(n)@np.array(r)),.03)
    return d+.02*F.noise(.2,seed)
def ring_stone(k):
    (w,h,t),tz,tx,sd=RING[k];R=rnd(sd);f=k=='fallen';m=max(w,t)+.75;F=Field((-m,-.75,-t-.85),(m,2*h+.35,t+.85),.042);X,Y,Z=F.X,F.Y,F.Z;c=(0,h-.34-(.05 if f else 0),0);A=rot('z',tz)@rot('x',tx)@rot('y',.06);p=(X-c[0],Y-c[1],Z-c[2]);x,y,z=[sum(A[j][i]*p[j] for j in range(3)) for i in range(3)]
    sh=.14*(y/h)+.10*np.sin(y*1.3+sd);e=3.6;D=(((abs(x-sh*.5)/(w*(1-.16*y/h)))**e+(abs(y)/h)**e+(abs(z+.05*y)/t)**e+1e-6)**(1/e)-1)*min(w,h,t)*1.05
    if f:tp=1-.30*x/w;D=(((abs(x)/w)**5+(abs(y)/(h*tp))**e+(abs(z-.10*np.sin(x*1.6))/(t*tp))**e+1e-6)**(1/e)-1)*min(w,h,t)*1.05# it was narrower at the top
    # the faces frost broke off it, then weather over all
    for i in range(9):n=unit(V(R.normal(),R.normal()*(.9 if not f else .5)+.3,R.normal()*1.1));r=(abs(n[0])*w+abs(n[1])*h+abs(n[2])*t)*R.uniform(.70,.80);D=smax(D,n[0]*x+n[1]*y+n[2]*z-r,.05)
    bd=F.beds(sd+1,.42,1.5,x+.6*z,y+.22*x);D=D-.10*bd-.08*F.noise(.9,sd+2)-.03*F.noise(.33,sd+3)-.014*F.noise(.14,sd+4);top_=ss(.2,1.,y/h)
    if k=='e':cr=x-.18-.16*y+.10*F.noise(.7,sd+5);D=np.maximum(D,-(abs(cr)-(.015+.055*ss(-.6,1.,y/h))));D=np.maximum(D,np.where(cr>0,y-(h*.52+.12*x+.05*F.noise(.3,sd+6)),-9));D=np.minimum(D,ball_(F,(w+.28,.13,.62),(.44,.27,.36),sd+7,.09,.7,.3))
    if f:cr=x-.42-.30*z-.15*y+.14*F.noise(.6,sd+5);D=np.maximum(D,-(abs(cr)-.085))# it broke when it fell
    lie=.10*ss(1.05,.2,np.hypot(X/(w+.55),Z/(t+.55)))+.03*F.noise(.6,sd+8)[:,8:9,:]-.09;n=dict(a=8,b=7,c=5,d=7,e=8,fallen=4)[k]# the turf has risen round it; the wedges of the fallen one lie where it stood
    for i in range(n):
        an=i/n*6.283+R.normal()*.38 if not f else 3.14+(-.62,-.2,.34,.75)[i];q=R.uniform(.11,.22)*(1 if i%3 else 1.3);ex=(abs(math.cos(an))**3+abs(math.sin(an))**3)**(-1/3);D=np.minimum(D,chip(F,(math.cos(an)*ex*(w*.97+q*.75),q*(.12 if i%2 else .28),math.sin(an)*ex*(t*.97+q*.75)),(q*1.05,q*.7,q*.8),R,sd+20+i*2))
    turf=np.maximum(Y-lie-.05,(np.hypot(X/(w+.30),Z/(t+.32))-1+.26*F.noise(.6,sd+9)+.12*F.noise(.25,sd+10))*.8);D0=D;D=smin(D,turf,.05);D,ms=mossed(F,D,sd+40,-.16 if not f else .10,.055,ss(.05,.2,turf)*(1 if not f else ss(.25,-.25,z+.25*F.noise(.7,sd+12))));ms=np.maximum(ms,ss(.05,-.005,turf-np.minimum(D0,.05)*.4)*ss(.30,.18,Y));lo=F.lo
    def col(P,N,li):
        c_,m_=rockcol(P,N,li,sd+50,at(ms.astype('f4'),P,lo,F.h),None,1.16,0.,0.,ss(.25,.9,P[:,1])*ss(-.5,.1,N[:,1]+.2));X,Y,Z=P.T;s_=ss(.1,.5,fbm(X*2.2+Z*2.2,Y*.35,.5,sd+60))*ss(.35,-.2,N[:,1])*ss(.1,.5,Y);g=ss(.55,.1,Y);r_=1-ss(.3,.6,m_);return c_*(1-(r_*s_*.20+r_*g*.18))[:,None]*(np.array([1.02,1.07,1.13])*r_[:,None]+(1-r_)[:,None]),m_
    L=stone('ring_stone_'+k,F,D,5200,col,err=.02,tile=2.6);write_model('ring_stone_'+k,L)
# ---- FOUR STONES OVER THE BECK, worn where feet go: the way runs along x. 0 is the water, the foot sets down at .22
BECK=dict(a=(.74,.86,2101,.0),b=(.66,.78,2111,.35),c=(.73,.90,2121,-.3),d=(.70,.80,2131,.15))
def beck_step(k):
    a,b,sd,tw=BECK[k];R=rnd(sd);F=Field((-a-.3,-1.05,-b-.3),(a+.3,.36,b+.3),.032);X,Y,Z=F.X,F.Y,F.Z;q=((abs(X)/a)**2.9+(abs(Z-.10*np.sin(X*2+sd))/b)**2.9+1e-6)**(1/2.9);P2=(q-1)*b
    for i in range(5):an=i*1.257+R.uniform(-.4,.4);n=V(math.cos(an),math.sin(an));P2=smax(P2,n[0]*X+n[1]*Z-(abs(n[0])*a+abs(n[1])*b)*R.uniform(.72,.84),.05)
    bd=F.beds(sd+1,.19,.9);side=P2-.13*bd*ss(.16,.05,Y)-.06*F.noise(.5,sd+2)-.12*ss(.1,-.9,Y);lane=np.exp(-((Z-tw*X*.25)/.34)**2);worn=np.exp(-((X/.42)**2+((Z-tw*X*.25)/.30)**2));over=lane*ss(.42,.95,abs(X)/a);T=.245+.045*(1-lane)*F.noise(.55,sd+3)+.012*F.noise(.2,sd+4)+.03*(1-lane)*bd-.052*worn-.085*over;D=smax(side,Y-T,.06+.10*over)
    D,ms=mossed(F,D,sd+40,.34,.05,ss(.50,.12,lane+.30*F.noise(.3,sd+6)+.18*ss(-.3,.3,Z*(1 if sd%20<10 else -1)))*ss(.06,.14,Y),.30);lo=F.lo
    def col(P,N,li):
        c,m=rockcol(P,N,li,sd+50,at(ms,P,lo,F.h),0.,1.10,.15);X,Y,Z=P.T;u=ss(.6,.9,N[:,1])*ss(.12,.17,Y);ln=np.exp(-((Z-tw*X*.25)/.34)**2)*u;w=np.exp(-((X/.42)**2+((Z-tw*X*.25)/.30)**2))*u;p=ss(.35,.75,w+.12*fbm(X,Z,.3,sd+55));g=c.mean(1,keepdims=True)*np.array([1.03,1.,.95]);c=c*(1-ln[:,None]*.8)+g*1.22*ln[:,None]*.8;return c*(1-.50*p)[:,None],m# trodden pale; rain and wet feet leave the hollow dark
    write_model('beck_step_'+k,stone('beck_step_'+k,F,D,2600,col,err=.01,tile=2.2))
STEPSX={'hollow_rock':hollow_rock,'beck_crack':beck_crack,**{'pool_rim_'+k:(lambda k=k:pool_rim(k)) for k in RIMS},**{'ring_stone_'+k:(lambda k=k:ring_stone(k)) for k in RING},**{'beck_step_'+k:(lambda k=k:beck_step(k)) for k in BECK},'moss':moss_pic}
if want2!=['-']:
    for n_ in want2 or STEPSX:STEPSX[n_]()
