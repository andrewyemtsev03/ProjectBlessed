# The hollow of a guardian: the giant he walks through (76 m, lying) and the two that stand in the far wall.   python mould.py <out folder> [tiles] [giant] [niche] [niche_b]
#   The figure is one distance field in metres along the body (s, from the crown to the soles) and across it (t). Floor, walls and the rock round it are a fine net over that field, its corners drawn onto the outline, so that the edge is clean.
#   tiles: picked, dressed: the two stone surfaces as seamless squares of four metres | giant.bin, niche.bin: nodes with P N U C and triangles for mould.mjs
import sys,os,math,json,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates,distance_transform_edt
here=os.path.dirname(os.path.abspath(__file__));art=os.path.join(here,'art');out=sys.argv[1];what=sys.argv[2:] or['tiles','giant','niche','niche_b'];os.makedirs(out,exist_ok=True)
cl=lambda x,a=0.,b=1.:np.clip(x,a,b);ease=lambda x:(lambda t:t*t*(3-2*t))(cl(x))
im=lambda a:Image.fromarray((cl(a)*255+.5).astype('u1'))
# --- the two surfaces
def tile(name,N=1024,k=1.5,flat=.75):
    a=np.asarray(Image.open(os.path.join(art,f'stone-{name}.webp')).convert('RGB'),'f4')/255;a=a[8:-8,8:-8];m=int(a.shape[0]*.16);n=a.shape[0]-m
    for ax in(0,1):# the last strip fades into what lies before the first
        a=np.moveaxis(a,ax,0);w=ease(np.arange(m)/m)[:,None,None];b=a[:n].copy();b[:m]=a[:m]*w+a[n:n+m]*(1-w);a=np.moveaxis(b,0,ax)
    low=np.stack([gaussian_filter(a[...,i],n*.06,mode='wrap') for i in range(3)],-1);c=a-(low-low.mean((0,1)))*flat# no blotch that would come back every four metres
    c=np.asarray(im(c).resize((N,N),Image.LANCZOS),'f4')/255;l=gaussian_filter(c.mean(-1),.9,mode='wrap');gx=(np.roll(l,-1,1)-np.roll(l,1,1))/2;gy=(np.roll(l,-1,0)-np.roll(l,1,0))/2;nx=cl(-gx*k*9,-.7,.7);ny=cl(gy*k*9,-.7,.7);v=np.dstack([nx,ny,np.ones_like(nx)]);v/=np.linalg.norm(v,axis=-1,keepdims=True);im(c).save(f'{out}/{name}_c.png');im(v*.5+.5).save(f'{out}/{name}_n.png');print(name,c.mean((0,1)).round(3))
# --- the figure
def cap(s,t,a,b,ra,rb):# a round limb, ra thick at a, rb at b
    ax,ay=a;bx,by=b;dx,dy=bx-ax,by-ay;h=cl(((s-ax)*dx+(t-ay)*dy)/(dx*dx+dy*dy+1e-9));return np.hypot(s-ax-dx*h,t-ay-dy*h)-(ra+(rb-ra)*h)
def ell(s,t,c,rs,rt):
    k=np.hypot((s-c[0])/rs,(t-c[1])/rt);g=np.hypot((s-c[0])/rs**2,(t-c[1])/rt**2)+1e-6;return k*(k-1)/g
def join(a,b,k):
    h=cl(.5+.5*(b-a)/k);return b+(a-b)*h-k*h*(1-h)
def hand(s,t,at,side,turn):# palm, four fingers, a thumb toward the body
    c,q=math.cos(turn),math.sin(turn);x=(s-at[0])*c+(t-at[1])*q;y=(-(s-at[0])*q+(t-at[1])*c)*side;d=ell(x,y,(0,0),3.5,2.9)
    for i,(o,l) in enumerate([(-2.05,6.3),(-.70,7.3),(.68,7.0),(2.0,5.7)]):d=join(d,cap(x,y,(1.6,o*.92),(l,o*1.22),.62,.50),.25)
    return join(d,cap(x,y,(-1.2,-2.0),(3.0,-4.3),.85,.62),.5)
def body(s,t):
    d=ell(s,t,(8.6,0),8.4,6.6);d=join(d,cap(s,t,(12,0),(19,0),5.9,6.3),1.5)# head, the hair down to the shoulders
    d=join(d,cap(s,t,(26,-9.2),(26,9.2),5.0,5.0),2.2);d=join(d,cap(s,t,(31,0),(47,0),12.4,8.3),2.0);d=join(d,cap(s,t,(46,0),(54,0),8.2,9.2),2.0)
    for e,L in((1,[(26.5,11.4),(37,16.4),(45.2,16.9)]),(-1,[(26.5,-11.4),(39,-17.4),(51.6,-19.2)])):
        a=join(cap(s,t,L[0],L[1],4.2,3.0),cap(s,t,L[1],L[2],3.0,2.3),.8);d=join(d,a,.9);d=join(d,hand(s,t,(L[2][0]+2.4,L[2][1]),e,.04*-e),.6)
    for e in(1,-1):
        d=join(d,join(cap(s,t,(53,5.1*e),(62.5,6.9*e),4.5,3.8),cap(s,t,(62.5,6.9*e),(71,6.3*e),3.8,2.9),.8),.7);d=join(d,cap(s,t,(72,6.2*e),(76.0,8.6*e),3.0,2.7),.8)
        for i in range(5):d=join(d,cap(s,t,(76,(6.5+i*1.05)*e),(78.9-.32*i,(7.2+i*1.24)*e),.62,.60-.03*i),.25)
    return d
def noise(shape,cell,R):
    h,w=shape;return np.asarray(Image.fromarray(R.random((int(h/cell)+3,int(w/cell)+3)).astype('f4')).resize((w,h),Image.BICUBIC),'f4')
def braid(u,v,W,turn):# three strands over and under, W wide: height 0..1
    h=np.zeros_like(u);
    for i in range(3):
        ph=u/turn*2*math.pi+i*2*math.pi/3;c=np.sin(ph)*W*.33;over=.72+.28*np.cos(2*ph+.4);h=np.maximum(h,over*np.sqrt(cl(1-((v-c)/(W*.135))**2)))
    return h
def blocks(S,T,R,rs=(2.4,3.6),rt=(2.6,4.6)):# quarry cuts: rows along s, each parted in its own way along t
    ids=np.zeros(S.shape,'i4');s0=S.min();n=1;
    while s0<S.max():
        s1=s0+R.uniform(*rs);t0=T.min()-R.uniform(0,3)
        while t0<T.max():
            t1=t0+R.uniform(*rt);ids[(S>=s0)&(S<s1)&(T>=t0)&(T<t1)]=n;n+=1;t0=t1
        s0=s1
    return ids,n
def per(ids,n,v,f=np.minimum,start=1e9):
    o=np.full(n,start,'f4');f.at(o,ids.ravel(),v.ravel());return o
def nodes(name,parts):
    J=[];B=b''
    for p in parts:
        e={'node':p['node'],'skin':p['skin']}
        for k,t in(('P','f4'),('N','f4'),('U','f4'),('C','f4'),('I','u4')):
            a=np.ascontiguousarray(p[k],t);e[k]=[len(B),int(a.size)];B+=a.tobytes()
        J.append(e)
    open(f'{out}/{name}.bin','wb').write(B);json.dump(J,open(f'{out}/{name}.json','w'));print(name,[(p['node'],p['skin'],len(p['I'])//3) for p in parts])
def net(P,keep,skin_of,zone_of,uv,C,names,up=1):
    """P h,w,3 corners | keep: cells | each cell goes to a zone (node) and a skin (material); corners are doubled where those part"""
    h,w=P.shape[:2];a=np.arange(h*w).reshape(h,w);p=P.reshape(-1,3);q=[a[:-1,:-1],a[:-1,1:],a[1:,1:],a[1:,:-1]];c=[x[keep] for x in q]
    d1=abs(p[c[0],1]-p[c[2],1]);d2=abs(p[c[1],1]-p[c[3],1]);m=d1<=d2;tri=np.concatenate([np.stack([np.where(m,c[0],c[1]),np.where(m,c[1],c[2]),np.where(m,c[2],c[3])],1),np.stack([np.where(m,c[0],c[1]),np.where(m,c[2],c[3]),np.where(m,c[3],c[0])],1)])
    f=np.cross(p[tri[:,1]]-p[tri[:,0]],p[tri[:,2]]-p[tri[:,0]]);N=np.zeros_like(p);[np.add.at(N,tri[:,i],f) for i in range(3)];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    if f[:,up].sum()<0:tri=tri[:,[0,2,1]];f=-f;N=-N
    zone=np.concatenate([zone_of[:-1,:-1][keep]]*2);skin=skin_of(p,tri,f);parts=[]
    for z,nm in enumerate(names):
        for sk in('dressed','picked'):
            t=tri[(zone==z)&(skin==sk)]
            if not len(t):continue
            # what lies on a wall is unrolled along the outline; a triangle whose corners lie far apart there is laid flat instead
            u=uv(sk,t);key=np.concatenate([t.reshape(-1,1).astype('f8'),np.round(u.reshape(-1,2),4)],1);_,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);vi=t.reshape(-1)[ix];parts.append(dict(node=nm,skin=sk,P=p[vi],N=N[vi],U=u.reshape(-1,2)[ix],C=C.reshape(-1,3)[vi],I=inv.reshape(-1)))
    return parts
def outline(D,st,g):# the length along the outline, for every corner, and how far from it
    import scipy.spatial as sp
    from contours import rings
    pts=[];L=[];o=0
    for r in rings(D):
        r=r*g+np.array(st);l=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(r,axis=0).T))]);pts.append(r);L.append(l+o);o+=l[-1]+50
    pts=np.concatenate(pts);L=np.concatenate(L);return sp.cKDTree(pts),L
sys.path.insert(0,here)
def warp(S,T,D,w,g):# corners are drawn along the slope: onto the outline, and close together where the wall stands steep
    gs,gt=np.gradient(D,g);l=np.hypot(gs,gt)+1e-6;gs/=l;gt/=l;x=cl(-D/w);e=np.where(D<0,-(w)*(1-np.sin((1-x)*math.pi/2)),D);e=np.where((D<0)&(x>=1),D,e);snap=abs(D)<g*.55;e=np.where(snap,0,e);mv=e-D;mv=np.where(abs(D)>w+.5,0,mv);return S+gs*mv,T+gt*mv,np.where(x>=1,D,e),gs,gt
GOLD=(1.0,.985,.955)
def giant():
    g=.17;S,T=np.mgrid[-2.2:82.2:g,-29.5:28.5:g].astype('f4');R=np.random.default_rng(5);shape=S.shape
    wob=(noise(shape,9,R)-.5)*.16+(noise(shape,3,R)-.5)*.05;D0=body(S,T)+wob;way=np.minimum(cap(S,T,(-12,0),(3.5,0),4.5,4.5),cap(S,T,(74.2,0),(95,0),3.6,3.6));D=join(D0,way,.9)
    # how high the rock may stand: whoever looks along the picture's own way up must not lose the floor behind it
    up=np.array([.911,.412]);fl=D<0;du=np.full(shape,99.,'f4');dd=np.full(shape,99.,'f4')
    for k in range(1,200):
        for e,A in((1,du),(-1,dd)):
            i,j=int(round(up[0]*k*.34/g*e)),int(round(up[1]*k*.34/g*e));M=np.zeros(shape,bool);a0,a1=max(0,-i),min(shape[0],shape[0]-i);b0,b1=max(0,-j),min(shape[1],shape[1]-j)
            if a1>a0 and b1>b0:M[a0:a1,b0:b1]=fl[a0+i:a1+i,b0+j:b1+j]
            A[M&(A>98)]=k*.34
    may=np.where(du>98,4.,np.where((du>4.2)&(dd<12),1.5,.6));ids,n=blocks(S,T,R);rock=D>.02;H=per(ids,n,np.where(rock,may,9.));far=per(ids,n,np.where(rock,D,99.));H=np.where(H>8,.6,H)
    jit=R.random(n);H=np.where(H>3,4.0-.9*(jit>.72)-.28*jit,np.where(H>1,1.5-.25*jit,.6-.07*jit));low=H<.7;H=np.where(low&(far>2.6),-.55-.3*jit,H);H=np.where(low&(far>4.9),-2.1-.4*jit,H);gone=far>np.where(low,5.6+2.6*jit,3.4+2*jit);H[0]=0
    top=H[ids];Hs=gaussian_filter(np.where(rock,top,0),5)/(gaussian_filter(rock.astype('f4'),5)+1e-3)
    # the height of the wall where each corner's own piece of outline stands
    gs,gt=np.gradient(gaussian_filter(D,1.2),g);l=np.hypot(gs,gt)+1e-6;pick=lambda off:top[np.clip(((S-gs/l*(D-off)+2.2)/g).round().astype(int),0,shape[0]-1),np.clip(((T-gt/l*(D-off)+29.5)/g).round().astype(int),0,shape[1]-1)];Hw=np.maximum(pick(.30),.42)
    w=cl(gaussian_filter(Hw,4)*.52,.75,2.1);S2,T2,E,_,_=warp(S,T,gaussian_filter(D,.6),w,g)
    ramp=.9*ease((6.5-S2)/6.5);x=cl(1+E/w);wall=Hw*(1-np.sqrt(cl(1-x*x)))
    # what is cut in the floor: brow, nose, eyes, mouth; the braid of the headband and of the belt; the lap of the robe; lines that run outward like ribs
    s,t=S2,T2;a=abs(t);inside=ease(-E/1.2-.5);brow=np.exp(-(((s-(7.0+.085*(a-2.6)**2))/.42)**2))*ease((5.3-a)/.8)*ease((a-.35)/.5);nose=np.exp(-((t/(.50+.10*(s-7)))**2))*ease((s-6.6)/1.0)*ease((11.9-s)/.5);wing=np.exp(-(((s-11.2)/.55)**2+((a-.95)/.42)**2));eye=np.exp(-((((s-8.55)/.52)**2+((a-2.65)/1.25)**2)**1.6));lid=np.exp(-((np.hypot((s-8.55)/.95,(a-2.65)/1.75)-1)/.16)**2);mouth=np.exp(-(((s-13.35-.05*t*t)/.13)**2))*ease((2.1-a)/.5);lip=np.exp(-(((s-13.35)/.62)**2))*ease((2.0-a)/.9)
    face=.34*np.maximum(brow*.75,nose)+.16*wing*(nose<.5)+.09*lid-.16*eye+.10*lip-.14*mouth;hair=np.where((a>4.7)&(s>6)&(s<21),.045*np.sin((a-.10*(s-6))*5.2),0)*ease((s-6)/2)*ease((21-s)/2)
    b1=braid(t,s-4.0,1.9,4.2)*ease((6.2-a)/.6);e1=np.exp(-(((abs(s-4.0)-1.15)/.10)**2));b2=braid(t,s-48.6,3.3,6.0);e2=np.exp(-(((abs(s-48.6)-1.95)/.14)**2))
    belt=(s>46.2)&(s<51.0);hb=(s>2.4)&(s<5.6);carve=face+hair+np.where(hb,.11*b1-.07*e1,0)+np.where(belt,.15*b2-.10*e2,0)
    lap=lambda c,r:np.exp(-((c/r)**2));v1=(t-9.0+(s-21)*.44);v2=(t+9.0-(s-21)*.44);cloth=(s>21.5)&(s<46);step=np.where(cloth&(v1<0)&(v2>0),-.05,0);l1=lap(v1,.16)*cloth;l2=lap(v2,.16)*cloth*(v1>.2);carve=carve+step-.06*np.maximum(l1,l2)
    rib=np.where((s>22)&(s<45.5),np.exp(-((((s-.018*t*t+1.0)%2.1)-1.05)/.13)**2)*ease((a-3.2)/2.5),0);fold=np.where(s>52.5,np.exp(-((((a-.5+.12*np.sin(s*.33))%1.9)-.95)/.12)**2)*ease((s-52.5)/2)*ease((69-s)/3),0);carve=carve-.045*rib-.045*fold
    y=np.where(E<=0,ramp+carve*inside+np.maximum(wall-ramp*.3*(x>.5),0),0);rough=(noise(shape,4,R)-.5)*.10+(noise(shape,14,R)-.5)*.16;edge=ease(1-E/.5);chip=np.maximum(0,noise(shape,5,R)-.62)*.9*edge;ytop=np.maximum(top,np.where(top>0,ramp*.9+top*.55,top))+rough-chip;y=np.where(E>0,ytop,y);y=np.where(E==0,np.maximum(Hw,ramp+.3)-chip*.7-.02,y)
    k=gone[ids]&(E>0);y=np.where(k,-5.5,y);out_=(k|(S<-1.6)|(S>81.4));keep=~(out_[:-1,:-1]&out_[1:,:-1]&out_[:-1,1:]&out_[1:,1:])
    # into the picture's own axes: x to the right, z toward the eye; 0 is the middle of the chest (world -696,1571), turned by 135 as all things of this region
    wx=-671-.9358*(S2-7)+.3526*T2;wz=1562+.3526*(S2-7)+.9358*T2;dx,dz=wx+696,wz-1571;r=math.sqrt(.5);P=np.stack([-r*(dx+dz),y,r*(dx-dz)],-1)
    # the light that stays in a corner; dust, damp, feet
    lvl=gaussian_filter(y,1.0);occ=sum(cl((gaussian_filter(y,q)-lvl)/(q*g)*m) for q,m in((3,.5),(7,.62),(16,.75)))/1.5;foot=np.exp(-((x-.30)/.30)**2)*(E<0)*cl(Hw/3,.25,1);big=noise(shape,40,R)*.6+noise(shape,13,R)*.4-.5;walk=np.exp(-((T/3.2)**2))*(E<-1);path=ease((-E-1)/5)
    c=np.where(E<=0,.80+.10*path+.07*walk,.56+.05*jit[ids])*(1+.26*big)*(1-.52*cl(occ))*(1-.16*foot);c*=np.where(E<=0,1-.42*np.maximum.reduce([e1*hb,e2*belt,l1,l2,mouth*inside,eye*.55*inside,rib*.55,fold*.55])*inside,1);c*=np.where((E<=0)&hb,.86+.20*b1,1)*np.where((E<=0)&belt,.78+.30*b2,1);c*=np.where(E<=0,1+.10*np.maximum(nose,brow)*inside,1)
    wet=np.exp(-(np.hypot((s-8.8)/1.6,(t-2.7)/2.0)**2));C=c[...,None]*np.array(GOLD);C=C*(1-.38*wet*(E<0))[...,None]*(1+(noise(shape,22,R)[...,None]-.5)*np.array([.07,0,-.10]))
    tree,L=outline(D,(-2.2,-29.5),g);q,ix=tree.query(np.stack([S,T],-1).reshape(-1,2));arc=L[ix]
    def skin(p,tri,f):
        n=f/(np.linalg.norm(f,axis=1,keepdims=True)+1e-9);e=E.reshape(-1)[tri].mean(1);steep=n[:,1]<.74;return np.where((e>-.0005)|steep,'picked','dressed')
    st=np.stack([S2.reshape(-1),T2.reshape(-1)],1);yy=y.reshape(-1);ee=E.reshape(-1)
    turns=R.choice([0,1,2,3],n)*math.pi/2+R.uniform(-.25,.25,n);shift=R.random((n,2))
    def uv(sk,t):
        flat=st[t][...,[0,1]]/4.
        if sk=='dressed':return flat
        p=P.reshape(-1,3)[t];f=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);n=f/(np.linalg.norm(f,axis=1,keepdims=True)+1e-9);up_=n[:,1]>.72;a_=arc[t]/4.;jump=np.ptp(a_,axis=1)>.25;run=np.cumsum(np.zeros(1))
        roll=np.stack([a_,(yy[t]-ee[t]*.0+np.where(ee[t]<0,(ee[t])*.35,0))/4.],-1);# a cut between two blocks: along s or along t, whichever it faces
        nb=abs(np.stack([(st[t][:,1,1]-st[t][:,0,1])*(yy[t][:,2]-yy[t][:,0])-(yy[t][:,1]-yy[t][:,0])*(st[t][:,2,1]-st[t][:,0,1]),(yy[t][:,1]-yy[t][:,0])*(st[t][:,2,0]-st[t][:,0,0])-(st[t][:,1,0]-st[t][:,0,0])*(yy[t][:,2]-yy[t][:,0])],1));side=np.where((nb[:,0]>nb[:,1])[:,None],st[t][...,1],st[t][...,0]);box=np.stack([side/4.,yy[t]/4.],-1)
        inn=(ee[t].mean(1)<=0.0)&~jump;b_=ids.reshape(-1)[t].max(1);q_=turns[b_];c_,s_=np.cos(q_)[:,None],np.sin(q_)[:,None];own=np.stack([flat[...,0]*c_-flat[...,1]*s_,flat[...,0]*s_+flat[...,1]*c_],-1)+shift[b_][:,None,:];return np.where(up_[:,None,None],own,np.where(inn[:,None,None],roll,box))
    zone=np.where(S<20.4,0,np.where((abs(T)>12.9)&(S<62),2,np.where(S<44.6,1,np.where(S<52.2,3,4))))
    parts=net(P,keep,skin,zone,uv,C,['head','chest','arms','belt','legs'])
    # rows of wedge holes on the tops beside the deep walls
    Q=[];
    for b in np.unique(ids[(top>2.5)&(E>.35)&(E<.9)&~gone[ids]]):
        m=(ids==b);s0,s1=S[m].min(),S[m].max();t0,t1=T[m].min(),T[m].max();c_=D[m].mean()
        if R.random()<.35:continue
        for q_ in np.arange(s0+.35,s1-.25,.42):
            t_=t1-.45;i,j=int((q_+2.2)/g),int((t_+29.5)/g)
            if 0<=j<shape[1] and D[i,j]>.35 and ids[i,j]==b:Q.append((q_,t_,y[max(0,i-1):i+2,max(0,j-1):j+2].max()+.012,zone[i,j]))
    def to(s_,t_,y_):
        wx=-671-.9358*(s_-7)+.3526*t_;wz=1562+.3526*(s_-7)+.9358*t_;dx,dz=wx+696,wz-1571;return(-r*(dx+dz),y_,r*(dx-dz))
    print('wedge holes',len(Q))
    for z,nm in enumerate(['head','chest','arms','belt','legs']):
        q_=[k_ for k_ in Q if k_[3]==z]
        if not q_:continue
        pp=[];ii=[];uu=[]
        for(s_,t_,y_,_) in q_:
            o=len(pp);pp+=[to(s_+a_*.075,t_+b_*.095,y_) for a_,b_ in((-1,-1),(1,-1),(1,1),(-1,1))];uu+=[(s_/4+a_*.02,t_/4+b_*.02) for a_,b_ in((-1,-1),(1,-1),(1,1),(-1,1))];n_=np.cross(np.subtract(pp[o+1],pp[o]),np.subtract(pp[o+2],pp[o]));ii+=[o,o+1,o+2,o,o+2,o+3] if n_[1]>0 else [o,o+2,o+1,o,o+3,o+2]
        for p_ in parts:
            if p_['node']==nm and p_['skin']=='picked':
                o=len(p_['P']);p_['P']=np.concatenate([p_['P'],pp]);p_['N']=np.concatenate([p_['N'],[(0,1,0)]*len(pp)]);p_['U']=np.concatenate([p_['U'],uu]);p_['C']=np.concatenate([p_['C'],[(.10,.095,.09)]*len(pp)]);p_['I']=np.concatenate([p_['I'],np.array(ii)+o])
    nodes('giant',parts)
    # for whoever lays the ground: the floor's height every half metre, in the model's own axes
    lx,lz=P[...,0],P[...,2];print('box',P[...,0][~out_].min().round(2),P[...,0][~out_].max().round(2),P[...,2][~out_].min().round(2),P[...,2][~out_].max().round(2));np.savez_compressed(f'{out}/giant.npz',P=P,E=E,top=top)
    from contours import rings
    rr=[]
    for q_ in rings(gaussian_filter(D,1)):
        q_=q_*g+np.array([-2.2,-29.5]);l_=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(q_,axis=0).T))])
        if l_[-1]<6:continue
        m_=np.linspace(0,l_[-1],int(l_[-1]/.5)+1);q_=np.stack([np.interp(m_,l_,q_[:,k_]) for k_ in(0,1)],1);hw=Hw[np.clip(((q_[:,0]+2.2)/g).astype(int),0,shape[0]-1),np.clip(((q_[:,1]+29.5)/g).astype(int),0,shape[1]-1)];x_,_,z_=to(q_[:,0],q_[:,1],0);rr.append([[round(float(u_),2) for u_ in v_] for v_ in zip(x_,z_,hw)])
    json.dump({'about':'giant_mould: the foot line of its walls in the model\'s own axes, metres, a point every half metre: [x, z, how high the rock stands there]. The two long lines are the two sides of the figure, open at the crown and at the soles; between them is floor. The short ring is the rock left standing between the legs. Written by tools/vista/deep/mould.py','rings':sorted(rr,key=len,reverse=True)},open(os.path.join(here,'../../../game/vista/assets/world/deep/giant_mould/outline.json'),'w'),separators=(',',':'));print('outline line',[len(v_) for v_ in rr])
    for nm,(s_,t_) in dict(crown=(0,0),head=(9,0),chest=(33.6,0),hand=(47.6,16.9),hand_right=(54,-19.3),belt=(48.6,0),ridge0=(56.5,0),ridge1=(69,0),feet=(74,0),out=(81,0)).items():print(nm,np.round(to(s_,t_,0),1))
def niche(name,seed,mirror):
    g=.085;h,w_=12.6,9.0;Y,X=np.mgrid[-.3:h:g,-w_/2:w_/2+g/2:g].astype('f4');R=np.random.default_rng(seed);shape=Y.shape;k=78.6/11.3;s=(11.15-Y)*k;t=X*k*mirror*1.02;wob=(noise(shape,9,R)-.5)*.05
    D=body(s,t)/k+wob
    dep=2.5;w=.95*np.ones(shape,'f4');X2,Y2=X,Y;q1,q2,E,_,_=warp(Y,X,gaussian_filter(D,.7),w,g);Y2,X2=q1,q2
    ids,n=blocks(Y,X,R,(1.5,2.0),(1.7,3.0));jit=R.random(n);face=-.50*np.floor(cl(Y,0,99)/3.3)*.55-.16*jit[ids]-.0;rowed=face+(noise(shape,5,R)-.5)*.07;chip=np.maximum(0,noise(shape,5,R)-.6)*.5*ease(1-E/.35)
    x=cl(1+E/w);S_,T_=(11.15-Y2)*k,X2*k*mirror*1.02;a=abs(T_);carve=np.zeros(shape);m=(S_>46.2)&(S_<51);carve=np.where(m,.09*braid(T_,S_-48.6,3.3,6.0)-.06*np.exp(-(((abs(S_-48.6)-1.95)/.2)**2)),0);hb=(S_>2.4)&(S_<5.6);carve=np.where(hb,.07*braid(T_,S_-4.,1.9,4.2),carve);v1=(T_-9.0+(S_-21)*.44);carve-=.05*np.exp(-((v1/.35)**2))*((S_>21)&(S_<46));fold=np.where(S_>52.5,np.exp(-((((a-.5)%1.9)-.95)/.25)**2),0);carve-=.03*fold
    back=-dep+ease((E+.55)/.5)*0+carve*ease(-E/.35-.4);z=np.where(E<0,back+(dep+rowed)*(1-np.sqrt(cl(1-x*x))),rowed-chip);P=np.stack([X2,np.maximum(Y2,-.3),z],-1)
    big=noise(shape,40,R)*.6+noise(shape,13,R)*.4-.5;deep=cl(-E/1.0);c=np.where(E<0,.74-.24*ease(deep)-.06*ease((Y-6)/6),.74+.05*jit[ids])*(1+.24*big);low=gaussian_filter(z,1.);occ=sum(cl((gaussian_filter(z,q)-low)/(q*g)*.6) for q in(3,8,18))/2;c*=(1-.5*cl(occ))*(1+.18*carve/.09*(E<0));C=c[...,None]*np.array(GOLD)
    keep=np.ones((shape[0]-1,shape[1]-1),bool);arcuv=np.stack([X2.reshape(-1),Y2.reshape(-1)],1);tree,L=outline(D,(-.3,-w_/2),g);_,ix=tree.query(np.stack([Y,X],-1).reshape(-1,2));arc=L[ix];zz=z.reshape(-1);ee=E.reshape(-1)
    def skin(p,tri,f):
        n_=f/(np.linalg.norm(f,axis=1,keepdims=True)+1e-9);return np.where((ee[tri].mean(1)<-.0005)&(abs(n_[:,2])>.74),'dressed','picked')
    def uv(sk,t_):
        flat=arcuv[t_]/4.
        if sk=='dressed':return flat
        p=P.reshape(-1,3)[t_];f=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);n_=f/(np.linalg.norm(f,axis=1,keepdims=True)+1e-9);a_=arc[t_]/4.;ok=(ee[t_].mean(1)<=0)&(np.ptp(a_,axis=1)<.25)&(abs(n_[:,2])<.72);return np.where(ok[:,None,None],np.stack([a_,zz[t_]/4.],-1),np.where((abs(n_[:,2])<.5)[:,None,None],np.stack([np.where((abs(n_[:,0])>abs(n_[:,1]))[:,None],arcuv[t_][...,1],arcuv[t_][...,0])/4.,zz[t_]/4.],-1),flat))
    parts=net(P[:, ::1],keep,skin,np.zeros(shape,'i4'),uv,C,["niche"],2)
    # a top and two ends, so that it is a block and no sheet
    def lid(A,B,c0):# a strip between two rows of corners
        n=len(A);pp=np.concatenate([A,B]);i=np.arange(n-1);tr=np.concatenate([np.stack([i,i+n,i+1],1),np.stack([i+1,i+n,i+n+1],1)]);f=np.cross(pp[tr[:,1]]-pp[tr[:,0]],pp[tr[:,2]]-pp[tr[:,0]]).sum(0);f/=np.linalg.norm(f);return pp,tr,f
    for e,(A,want,ax) in enumerate(((P[-1],(0,1,0),(0,2)),(P[:,0],(-1,0,0),(1,2)),(P[:,-1],(1,0,0),(1,2)))):
        B=A.copy();B[:,2]=-3.0;pp,tr,f=lid(A,B,0)
        if f@np.array(want)<0:tr=tr[:,::-1];f=-f
        parts.append(dict(node='niche',skin='picked',P=pp,N=np.tile(f,(len(pp),1)),U=pp[:,list(ax)]/4.,C=np.tile(np.array(GOLD)*.68,(len(pp),1)),I=tr.reshape(-1)))
    m={}
    for p in parts:
        q=m.setdefault(p['skin'],[]);q.append(p)
    res=[]
    for sk,q in m.items():
        o=0;I=[]
        for p in q:I.append(np.asarray(p['I'])+o);o+=len(p['P'])
        res.append(dict(node='niche',skin=sk,**{k_:np.concatenate([p[k_] for p in q]) for k_ in'PNUC'},I=np.concatenate(I)))
    nodes(name,res)
if 'tiles' in what:tile('picked',k=1.7);tile('dressed',k=1.9)
if 'giant' in what:giant()
if 'niche' in what:niche('niche',3,1)
if 'niche_b' in what:niche('niche_b',8,-1)
