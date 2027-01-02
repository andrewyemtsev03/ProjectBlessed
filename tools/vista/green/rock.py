# What was cut into the Carvers' Yard floor: height fields laid on the flat rock, their depth true (up to .14 m: a low swell of the same rock, cut down again to the floor).   python rock.py <out folder> <plain folder> [names]
#   skins: reef = the land's own rock (square 3 of assets/world/grounds.avif, four metres, as gpu/wild/ground.js lays it) | cut = fresh stone under the pick | polish = ground smooth by the beams | pool = rain
import sys,os
me=os.path.dirname(os.path.abspath(__file__));ask=sys.argv[3:];sys.argv=[os.path.join(me,'works.py'),sys.argv[1],sys.argv[2]];exec(open(os.path.join(me,'works.py'),encoding='utf8').read().split("if __name__=='__main__'")[0])
WORLD=os.path.join(me,'../../../game/vista/assets/world/')
def square(f,i):a=Image.open(WORLD+f).convert('RGB');n=a.width;return np.asarray(a.crop((0,i*n,n,i*n+n)).resize((1024,1024),Image.LANCZOS),'f4')/255
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(cl((np.asarray(x,float)-a)/(b-a)))
def vn(x,z,cell,seed,per=0):# even noise, 0 to 1; per: repeats after so many metres along x
    x,z=np.broadcast_arrays(np.asarray(x,float)/cell+(0 if per else 37.3),np.asarray(z,float)/cell+91.7);T=rnd(seed).random((257,257));i,j=np.floor(x).astype(int),np.floor(z).astype(int);a,b=x-i,z-j;a,b=a*a*(3-2*a),b*b*(3-2*b);m=round(per/cell) if per else 257;g=lambda p,q:T[(i+p)%m,(j+q)%257];return(g(0,0)*(1-a)+g(1,0)*a)*(1-b)+(g(0,1)*(1-a)+g(1,1)*a)*b
def fbm(x,z,cell,seed,per=0):return(vn(x,z,cell,seed,per)*.55+vn(x,z,cell/2,seed+1,per)*.28+vn(x,z,cell/4,seed+2,per)*.17)*2-1
def pictures():
    C=square('grounds.avif',3);N=square('groundsn.avif',3);write('reef',tone(C,.92,1.,(1,1,1)),np.ones((1024,1024)),(N[...,0]*2-1)*1.1,(N[...,1]*2-1)*1.1)
    # under the pick: painted, its edges laid over one another, its depth read out of its light
    n=1024;R=rnd(61);w=lambda c,s:(noise(n,n,c,rnd(s),True)-.5);E=square1(pic('rock-cut'));E=E/blur3(E,70)*E.mean((0,1))*(.93+.14*blur3(C,26)/C.mean((0,1)));m_=E.mean((0,1));E=cl(m_*(E/m_)**1.7);c=tone(E,1.,.60/float(E.mean()),(1.02,1.,.93));g=np.pad(c,((99,99),(99,99),(0,0)),'wrap');l=g.mean(-1);h=blur(l,2)+1.2*blur(l,6);gy,gx=np.gradient(h);write('cut',c,np.ones((n,n)),(-gx*16)[99:-99,99:-99],(gy*16)[99:-99,99:-99],.9)
    # ground smooth: what is left of the grain is drawn out along x
    k=90;q=np.concatenate([C[:,-k:],C,C[:,:k]],1);cs=np.cumsum(q,1,dtype='f8');p=((cs[:,2*k:]-cs[:,:-2*k])/(2*k)).astype('f4')[:,:n];l=blur(np.repeat(noise(n,1,2.,rnd(5)),n,1)+.6*np.repeat(noise(n,1,9,rnd(6)),n,1),1);l=l+.5*w(160,31);c=(p*.5+p.mean((0,1))*.5)*np.array([.88,.86,.81])*(1.02+.09*(l-.8))[...,None];gy=np.gradient(l,axis=0);write('polish',c,np.ones((n,n)),gy*0,gy*1.3)
    write('pool',np.ones((16,16,3),'f4')*np.array([.30,.29,.25],'f4'),np.ones((16,16)),np.zeros((16,16)),np.zeros((16,16)))
def square1(E,m=8):# made to repeat
    n=E.shape[0];m=n//m;t=cl(np.arange(m)/m)[:,None,None];C=E[:n-m].copy();C[:m]=C[:m]*t+E[n-m:]*(1-t);D=C[:,:n-m].copy();t=t.transpose(1,0,2);D[:,:m]=D[:,:m]*t+C[:,n-m:]*(1-t);return np.asarray(im(D).resize((1024,1024),Image.LANCZOS),'f4')/255
def blur3(c,r):g=np.pad(c,((99,99),(99,99),(0,0)),'wrap');return np.stack([blur(g[...,i],r) for i in range(3)],-1)[99:-99,99:-99]
def lines(*q):# grid lines out of stretches (from, to, step), sorted, none nearer than four millimetres
    a=np.unique(np.round(np.concatenate([np.linspace(s,e,max(2,int(round((e-s)/d))+1)) if d else [s,e] for s,e,d in q]),4));return a[np.r_[True,np.diff(a)>.004]]
def sheer(at,to,n=2,w=.016):return(at,to,0) if n==2 else(at,to,abs(to-at)/(n-1))
def carve(name,xs,zs,H,skin,tint,warp,extra=(),reefscale=4.,natural=None,wob=None):
    """H(x,z) height, skin(x,z) -> 0 reef 1 cut 2 polish of the level parts, tint(x,z,y) colour, warp(x,z) -> dx,dz so that nothing is ruler straight, natural(x,z): whose steep parts are raw rock"""
    X,Z=np.meshgrid(xs,zs,indexing='ij');Y=H(X,Z);dx,dz=warp(X,Z)
    if wob:wx,wz=wob(X,Y,Z);dx,dz=dx+wx,dz+wz
    P=np.stack([X+dx,Y,Z+dz],-1).reshape(-1,3);G=np.stack([X,Z],-1).reshape(-1,2);a,b=X.shape;o=(np.arange(a-1)[:,None]*b+np.arange(b-1)).ravel()
    q=abs(Y.ravel()[o]-Y.ravel()[o+b+1])<abs(Y.ravel()[o+1]-Y.ravel()[o+b]);I=np.concatenate([np.where(q[:,None],np.stack([o,o+1,o+b+1],1),np.stack([o,o+1,o+b],1)),np.where(q[:,None],np.stack([o,o+b+1,o+b],1),np.stack([o+1,o+b+1,o+b],1))])
    I=I[(P[I][:,:,1]>-.045).any(1)];T=P[I];c=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);ok=np.linalg.norm(c,axis=1)>1e-9;I,T,c=I[ok],T[ok],c[ok];f=unit(c);steep=f[:,1]<.62;m=G[I].mean(1);col=tint(P[:,0],P[:,2],P[:,1],G[:,0],G[:,1]);col=np.broadcast_to(np.asarray(col,float).reshape(len(P),-1),(len(P),3));L=[];s=skin(m[:,0],m[:,1]).astype(int);raw=natural(m[:,0],m[:,1]) if natural else s==0
    kind=np.where(steep,np.where(raw,3,4),s)
    for k,to in((3,0),(4,1),(2,0),(1,0)):# the world's list maker wants no part under eighty triangles
        if 0<(kind==k).sum()<90:kind[kind==k]=to
    for k,sk in((0,'reef'),(1,'cut'),(2,'polish'),(3,'reef'),(4,'cut')):
        t=kind==k
        if not t.any():continue
        N=np.zeros_like(P);J=I[t]
        for i in range(3):np.add.at(N,J[:,i],c[t])
        N=unit(N+1e-12)
        if k<3:sc=reefscale if k!=1 else 1.6;U=P[:,[0,2]]/sc+[.13,.31];u,inv=np.unique(J,return_inverse=True);L.append(part('rock',sk,P[u],N[u],U[u],inv.reshape(-1,3),col[u]))
        else:
            sc=reefscale/1.6 if k==3 else 1.6;ax=abs(f[t][:,0])>abs(f[t][:,2])
            for w in(0,1):
                h=ax==bool(w)
                if h.any():u,inv=np.unique(J[h],return_inverse=True);L.append(part('rock',sk,P[u],N[u],np.stack([P[u][:,2 if w else 0],P[u][:,1]+.1],1)/sc,inv.reshape(-1,3),col[u]))
    L=L+list(extra)
    if name!='half_block':# the sledge and eight men cross them: nothing reaches .15
        for p in L:y=p['P'][:,1];p['P'][:,1]=np.where(y>.13,.13+.018*np.tanh((y-.13)/.018),y)
    write_model(name,L)
def bits(R,n,at,size,node='stones',lo=.95,hi=1.25):# chips; at(i) -> x,y,z or None
    L=[]
    for i in range(n):
        p=at(i)
        if p is None:continue
        a=size[0]+(size[1]-size[0])*R.random()**2;q=stone(R,a,10,.55,R.uniform(lo,hi)/1.0);q.update(node=node,skin='cut');L.append(move(q,rot('y',R.uniform(0,6.28))@rot('x',R.normal()*.2),(p[0],p[1]+a*.10,p[2])))
    return L
def swell(x,z,hx,hz,top,seed,out=.95,low=.55,per=0):# the low back of rock everything is cut into: level inside hx,hz, running out under the floor
    d=np.hypot(np.maximum(abs(x)-hx,0),np.maximum(abs(z)-hz,0)) if hx else np.maximum(abs(z)-hz,0);w=low+(out-low)*(.5+.95*fbm(x,z,1.1 if not per else 1.,seed,per));t=cl(d/np.maximum(w,.2));g=fbm(x,z,.5,seed+5,per);y=top*(1-t*t*(3-2*t))+(g*.014+fbm(x,z,.25,seed+7,per)*.008)*ss(0,.25,t)*(1-t*.3)-.05*ss(.86,1.,t);return y
RIM=.135
def cut_bed():
    R=rnd(101);hx,hz=1.5,.8;e=.018;F=.022
    xs=lines((-2.75,-1.75,.12),(-1.72,1.72,.095),(1.75,2.75,.12),(-hx-e,-hx,0),(hx,hx+e,0),(-1.05,-1.05+e,0),*[(x+s*.045,x+s*.045+(.008 if s>0 else -.008),0) if 0 else (x-.05,x+.05,.05) for x in np.arange(-1.26,1.3,.36) for s in(1,)]);zs=lines((-2.0,-1.0,.11),(-.98,.98,.09),(1.0,2.0,.11),(-hz-e,-hz,0),(hz,hz+e,0),(-.36-e,-.36,0),(-hz-.10,-hz-.02,.04),(hz+.02,hz+.10,.04))
    def H(x,z):
        y=swell(x,z,hx+.22,hz+.22,RIM,11,1.0,.5);inn=(abs(x)<=hx+1e-6)&(abs(z)<=hz+1e-6);f=F-.004+.050*ss(-.9,.9,x+z*.25)+fbm(x,z,.45,31)*.014;f=np.where(z<-.36-e/2,.082+fbm(x,z,.4,33)*.006,f);f=np.where((x<-1.05+e/2)&(z>=-.36-e/2),.058+fbm(x,z,.4,35)*.006,f)
        # halves of the wedge holes along both long edges: here it was split off
        n=((x+1.26+.18)%.36)-.18;half=(abs(n)<.056)&(abs(x)<1.34);d=abs(z)-hz;y=np.where(half&(d>0)&(d<.085),np.where(z<0,.085,.045),y);return np.where(inn,f,y)
    sk=lambda x,z:((abs(x)<hx+.2+.30*fbm(x,z,.45,41))&(abs(z)<hz+.24+.34*fbm(x,z,.45,42))).astype(int)
    def tint(x,z,y,gx,gz):
        inn=(abs(gx)<=hx+1e-6)&(abs(gz)<=hz+1e-6);edge=np.minimum(hx-abs(gx),hz-abs(gz));wet=inn&(y<.040);return np.where(inn,(.42+.38*cl(edge/.30))*(1-.38*ss(.062,.040,y)),1.05+.12*ss(.5,0,np.maximum(abs(gx)-hx,abs(gz)-hz)))[...,None]*np.where(wet[...,None],[1,.97,.90],[1.,1.,1.])
    warp=lambda x,z:((fbm(x*0+np.sign(x)*9,z,.45,51)*.030+fbm(x,z,.2,52)*.016),(fbm(x,z*0+np.sign(z)*9,.5,53)*.034+fbm(x,z,.2,54)*.016))
    # the rain has run to the low end
    px=np.linspace(-1.12,.75,26);pz=np.linspace(-.40,.83,16);A,B=np.meshgrid(px,pz,indexing='ij');o=(np.arange(25)[:,None]*16+np.arange(15)).ravel();keep=(A<1.5)&(B<.81);w=part('water','pool',np.stack([A,np.full_like(A,.0335),B],-1),np.broadcast_to([0,1,0],A.shape+(3,)),np.stack([A,B],-1),np.concatenate([np.stack([o,o+1,o+17],1),np.stack([o,o+17,o+16],1)]));w['P'][:,2]=np.minimum(w['P'][:,2],.79)
    def at(i):
        if i<46:x,z=R.uniform(.1,1.44),R.uniform(-.30,.74);return x,float(H(np.array(x),np.array(z))),z
        if i<70:x,z=R.uniform(-1.4,1.4),R.uniform(-.76,-.42);return x,.084,z
        a=R.uniform(0,6.28);k=R.uniform(1.12,1.5);x,z=math.cos(a)*1.75*k,math.sin(a)*1.05*k;return x,max(0,float(H(np.array(x),np.array(z)))),z
    carve('cut_bed',xs,zs,H,sk,tint,warp,[w]+bits(R,170,at,(.035,.14)))
def wedge_line(name,n,seed):
    R=rnd(seed);st=.38;L=(n-1)*st;X0=-L/2;e=.012;hx=L/2+.30;c=[X0+i*st for i in range(n)];sp=int(n*.55)
    xs=lines((-hx-1.0,-hx,.14),(-hx,hx,.095),(hx,hx+1.0,.14),*[(x+s*.085,x+s*(.085+e),0) for x in c for s in(-1,1)]);zs=lines((-1.25,-.30,.12),(-.28,-.07,.07),(.07,.28,.07),(.30,1.25,.12),(-.055-e,-.055,0),(.055,.055+e,0),(-.03,.03,.01));cx=np.array(c)
    def H(x,z):
        y=swell(x,z,hx-.1,.26,.128,seed,.85,.45)+fbm(x,z,.35,seed+20)*.004;i=abs(x[...,None]-cx).argmin(-1);hole=(abs(x-cx[i])<=.085+1e-6)&(abs(z)<=.055+1e-6);on=(x>X0-.20)&(x<-X0+.20);crack=on&(i<sp);d=np.where(crack,.085,.030)*cl(1-abs(z)/np.where(crack,.0201,.0301));y=np.where(on,y-d,y);return np.where(hole,.014+.03*((i*7)%3)/3,y)
    sk=lambda x,z:((abs(z)<.20+.30*fbm(x,z,.4,seed+30))&(abs(x)<hx+.15*fbm(x,z,.4,seed+31))).astype(int)
    def tint(x,z,y,gx,gz):i=abs(gx[:,None]-cx).argmin(-1);hole=(abs(gx-cx[i])<=.09)&(abs(gz)<=.06)&(y<.09);return(np.where(hole,.62,np.where((abs(gz)<.012)&(abs(gx)<hx),.55,1.06+.14*ss(.45,.05,abs(gz)))))[...,None]
    warp=lambda x,z:(fbm(x,z,.2,seed+40)*.016,fbm(x,x*0,.7,seed+41)*.022+fbm(x,z,.16,seed+42)*.012+np.where(abs(x[...,None]-cx).argmin(-1)<sp,fbm(x,x*0,.12,seed+43)*.010,0)*(abs(z)<.04))
    def at(i):x=c[i%n]+R.normal()*.13;z=R.choice([-1,1])*(.10+abs(R.normal())*.24);return x,max(0.,float(H(np.array([x]),np.array([z]))[0])),z
    carve(name,xs,zs,H,sk,tint,warp,bits(R,n*13,at,(.03,.12)))
def mason_marks():
    R=rnd(131);W,D=1.30,.66;g=.030;sx,sz=.62,.0
    seg=[]# the sign: a ring, in it a plumb line with two strokes that lean on it, over a wave
    ring=lambda x,z:abs(np.hypot(x-sx,z-sz)-.33)
    def sd(x,z,a,b):a,b=np.array(a),np.array(b);p=np.stack([x-a[0],z-a[1]],-1);t=cl((p@(b-a))/((b-a)@(b-a)));return np.linalg.norm(p-t[...,None]*(b-a),axis=-1)
    def sign(x,z):return np.minimum.reduce([ring(x,z),sd(x,z,(sx,-.24),(sx,.20)),sd(x,z,(sx,-.05),(sx-.15,-.19)),sd(x,z,(sx,-.05),(sx+.15,-.19)),sd(x,z,(sx-.13,.10),(sx+.13,.10))])
    gr=lambda a:(a-.045,a+.045,.015)
    xs=lines((-2.5,-1.8,.13),(-1.8,1.8,.09),(1.8,2.5,.13),(sx-.40,sx+.40,.024),gr(-W),gr(W),gr(-.10));zs=lines((-1.7,-1.1,.12),(-1.1,1.1,.09),(1.1,1.7,.12),(-.40,.40,.024),gr(-D),gr(D),gr(0.))
    def cutl(x,z):
        o=np.full(x.shape,9.)
        for a in(-W,W):o=np.minimum(o,np.hypot(x-a,np.maximum(abs(z)-D-.26,0)))
        for a in(-D,D):o=np.minimum(o,np.hypot(z-a,np.maximum(abs(x)-W-.30,0)))
        o=np.minimum(o,np.hypot(x+.10,np.maximum(abs(z)-D-.14,0)));o=np.minimum(o,np.where(abs(x-sx)<.40,9,np.hypot(z,np.maximum(abs(x)-W-.16,0))))
        for a in np.arange(-.95,-.2,.28):o=np.minimum(o,np.hypot(x-a,np.maximum(abs(z)-.09,0))*1.0+.0)
        return np.minimum(o,sign(x,z))
    H=lambda x,z:swell(x,z,W+.34,D+.30,.082,61,.8,.4)+fbm(x,z,.5,71)*.005-.052*ss(.034,.006,cutl(x,z))
    sk=lambda x,z:((abs(x)<W+.40+.4*fbm(x,z,.5,72))&(abs(z)<D+.34+.4*fbm(x,z,.5,73))).astype(int)
    tint=lambda x,z,y,gx,gz:(1.10-.52*ss(.034,.008,cutl(gx,gz)))[...,None]
    warp=lambda x,z:(fbm(x*0,z,.8,81)*.016+fbm(x,z,.2,83)*.007,fbm(x,z*0,.8,82)*.016+fbm(x,z,.2,84)*.007)
    def at(i):a=R.uniform(0,6.28);return math.cos(a)*R.uniform(1.5,2.1),.03,math.sin(a)*R.uniform(.9,1.3)
    carve('mason_marks',xs,zs,H,sk,tint,warp,bits(R,26,at,(.03,.10)))
GA=.96
def rock_track(name,ln,end):
    R=rnd(151);hw=.20;per=0 if end else ln;S=2*ln/8 if 0 else 1
    gz=lambda s:[(s*GA-.34,s*GA+.34,.04)];xs=np.linspace(-ln/2,ln/2,int(ln/.125)+1);zs=lines((-2.3,-1.35,.10),(-1.35,1.35,.10),(1.35,2.3,.10),*gz(-1),*gz(1))
    fade=(lambda x:1-ss(-.2,ln/2-.5,x+.5*0)) if end else (lambda x:np.ones_like(x))
    def H(x,z):
        f=fade(x);y=swell(x,z,0,1.36,.124,171,.85,.45,per) if not end else swell(x,z,0,1.36,.124,171,.85,.45)*1.;y=y-.030*np.exp(-(z/.45)**2)+fbm(x,z,.5,173,per)*.007
        d=abs(abs(z)-GA+fbm(x,z*0+np.sign(z)*5,1.,175,per)*.035)/hw;gro=np.sqrt(cl(1-(d/1.12)**4));lip=.012*np.exp(-((d-1.25)/.22)**2);y=y+lip-(y-.016)*gro*f
        if end:y=y*(1-ss(ln/2-1.6,ln/2-.1,x+fbm(x,z,.7,177)*.5))-.05*ss(ln/2-1.0,ln/2-.05,x+fbm(x,z,.7,177)*.4)
        return y
    sk=lambda x,z:np.where((abs(abs(z)-GA)<hw*.98)&(fade(x)>.25),2,0)
    def tint(x,z,y,gx,gz):d=abs(abs(gz)-GA)/hw;return np.where((d<1.15)&(fade(gx)>.2),.50+.26*cl(1-d*d*1.1),1.0+.14*np.exp(-((d-1.35)/.35)**2)-.10*np.exp(-(gz/.5)**2))[...,None]
    def at(i):x=R.uniform(-ln/2+.1,(0 if end else ln/2-.1));z=R.choice([-1,1])*R.uniform(1.22,1.75) if i%3 else R.uniform(-.6,.6);return x,max(0.,float(H(np.array([x]),np.array([z]))[0])),z
    carve(name,xs,zs,H,sk,tint,lambda x,z:(x*0,x*0),bits(R,int(ln*7),at,(.03,.12)))
def half_block():
    R=rnd(181);bw,bd,sl,T=1.6,.78,.42,1.24;zf=1.05;zb=zf-2*bd;ew,eb=bw+sl,zb-sl;k=4;w=.075
    def wl(a,s):return(a,a+s*w,w/k) if s>0 else(a-w,a,w/k)
    xs=lines((-3.7,-ew-.1,.10),(-bw+.1,bw-.1,.20),(ew+.1,3.7,.10),wl(-bw,-1),wl(bw,1),wl(-ew,1),wl(ew,-1),(-ew+.1,-bw-.1,.11),(bw+.1,ew-.1,.11));zs=lines((eb-1.75,eb-.08,.10),wl(eb,1),(eb+.1,zb-.1,.11),wl(zb,-1),(zb+.1,zf-.1,.20),wl(zf,1),(zf+.12,zf+.95,.10))
    def H(x,z):
        top=T+fbm(x,z,.9,191)*.045+fbm(x,z,.3,192)*.012;ax=abs(x)
        out=np.maximum(ax-ew-.55,0);bk=np.maximum(eb-.55-z,0);d=np.hypot(out,bk);n=fbm(x,z,.8,193);d=np.maximum(d+.35*fbm(x,z,1.3,201)-.05,0);t=d/(.85+.30*n);st=np.floor(t*3+n*.6)/3+ss(.55,1,(t*3+n*.6)%1)/3;bench=top*(1-cl(st*.75+t*.25))-.06*ss(.9,1.05,t)
        base=.24+fbm(x,z,.4,194)*.03;a=cl((ax-bw)/w);b=cl((zb-z)/w);f=cl((z-zf)/w);ins=1-np.maximum(np.maximum(a,b),f)# the block itself
        wall=np.maximum(cl((ax-(ew-w))/w),cl(((eb+w)-z)/w));y=base+(bench-base)*wall*(bench>base);y=np.where(wall>0,np.where(bench>base,y,np.minimum(bench,base)),y);y=np.maximum(y,base+(top-base)*ins) if 1 else y
        # before it: the quarry's face, a step, and the floor
        front=np.where(ins>0,base+(top-base)*ins,y);foot=np.where(z>zf+w*.99,(.10+fbm(x,z,.4,195)*.03)*(1-ss(.35,.85,z-zf+n*.25))-.05*ss(.7,.9,z-zf),0);y=np.where(z>zf,np.where(f>=1,foot,y+(foot-y)*f),y);return y*(1-ss(3.35,3.7,ax))-.05*ss(3.3,3.6,ax)
    slot=lambda x,z:((abs(x)<ew)&(z>eb)&(z<zf+.02))
    sk=lambda x,z:(slot(x,z)|((z>zf)&(z<zf+.45)&(abs(x)<ew+.4))).astype(int)
    natural=lambda x,z:~(slot(x,z)|((z>zf-.02)&(z<zf+.1)&(abs(x)<ew+.45)))
    def tint(x,z,y,gx,gz):s=slot(gx,gz)&((abs(gx)>bw+w*.5)|(gz<zb-w*.5));return np.where(s,.60+.38*cl((y-.2)/1.),np.where(gz>zf,.84+.22*cl(y/.9),1.08))[...,None]
    def wob(x,y,z):q=.030*fbm(x+z*.7,y*1.3,.45,197)*1.3+.014*fbm(x+z,y,.16,198);return q*((abs(x)>bw-.01)&(abs(x)<ew+.01)),q*(((z>zf-.01)&(z<zf+w+.01))|((z<zb+.01)&(z>eb-.01)))
    def at(i):
        if i<70:x=R.uniform(-2.3,2.3);z=zf+.10+abs(R.normal())*.28
        elif i<100:x=R.choice([-1,1])*R.uniform(bw+.12,ew-.10);z=R.uniform(zb,zf-.1)
        else:x=R.uniform(-bw,bw);z=zb-R.uniform(.12,.32)
        return x,max(0.,float(H(np.array([x]),np.array([z]))[0])),z
    E=[]
    for i in range(8):# wedges under it, driven in along the foot, for the last break
        x=-1.36+i*.39+R.normal()*.015;C=np.array([[x,.235,zf-.06],[x+R.normal()*.01,.245,zf+w+.10+R.uniform(0,.07)]]);L=log('wedges',even(C,.08),.048,R,K=8);E+=L
    carve('half_block',xs,zs,H,sk,tint,lambda x,z:(fbm(x,z,.7,199)*.02,fbm(x,z,.7,200)*.02),E+bits(R,125,at,(.05,.30)),natural=natural,wob=wob)
DO=dict(pictures=pictures,cut_bed=cut_bed,wedge_line=lambda:wedge_line('wedge_line',7,111),wedge_line_long=lambda:wedge_line('wedge_line_long',14,121),mason_marks=mason_marks,rock_track=lambda:rock_track('rock_track',8.,False),rock_track_end=lambda:rock_track('rock_track_end',4.,True),half_block=half_block)
for n,f in DO.items():
    if not ask or n in ask:f()
