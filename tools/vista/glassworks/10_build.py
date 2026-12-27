# Builds the parts out of the plan: python 10_build.py floor|walls|roof|kilns|front|walk -> W/raw/<part>.npz
import os,sys,json,math,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bricklib import *
import layout as L
from shapely.geometry import Point,box,Polygon
from shapely.ops import unary_union
W=os.environ['W'];os.makedirs(W+'/raw',exist_ok=True)
FIRE=np.array([.62,.46,.42]);H=L.height
# ==================================================================================== floor
def lift3(q):q=np.asarray(q,float);return np.stack([q[...,0],H(q[...,0],q[...,1]),q[...,1]],-1)      # x,z -> on the ground
def nor(C):n=np.cross(C[:,1]-C[:,0],C[:,3]-C[:,0]);return nrmz(np.where(n[:,1:2]<0,-n,n))
RING=2.05                                   # how far the paved hearth reaches out in front of a kiln
def field(x0,x1,z0,z1,rng,long=.44,course=.172,along='x',bond=.5):
    """running bond inside a rectangle, cut clean at its edges. returns quads x,z (n,4,2)"""
    a0,a1,b0,b1=(x0,x1,z0,z1) if along=='x' else(z0,z1,x0,x1);n=max(1,round((b1-b0)/course));h=(b1-b0)/n;Q=[]
    for i in range(n):
        o=a0-long*((i%2)*bond+.03*rng.normal());k=np.arange(int((a1-a0)/long)+3)*long+o;e=np.clip(k+rng.normal(0,.007,len(k)),a0,a1);b=b0+i*h;wob=lambda u:.010*np.sin(u*.7+i*.05)+.006*np.sin(u*1.9+3)
        for u,v in zip(e[:-1],e[1:]):
            if v-u<.06:continue
            y0,y1=b+(wob((u+v)/2) if i else 0),b+h+(wob((u+v)/2) if i<n-1 else 0);Q.append([[u,y0],[v,y0],[v,y1],[u,y1]])
    Q=np.array(Q);return Q if along=='x' else Q[...,::-1][:,[0,3,2,1]]
def soot_at(x,z):                           # 0..1, how black the ground is: fans in front of the mouths, a little everywhere round the kilns
    s=0*np.asarray(x,float)
    for k in L.KILNS:
        dx,dz=x-k['x'],z-k['z'];r=np.hypot(dx,dz)-L.kiln_r(k);a=np.abs((np.arctan2(dx,dz)-k['ry']+math.pi)%TAU-math.pi);s=np.maximum(s,np.exp(-np.maximum(r,0)/(.9+2.6*np.exp(-(a/.42)**2)))*(.55+.45*np.exp(-(a/.6)**2)))
    return s
def floor():
    rng=np.random.default_rng(21);p=Pile();X,ZB,ZF=L.X,L.ZB,L.ZF;ks=[(k['x'],k['z'],L.kiln_r(k)) for k in L.KILNS];Q=[];K=[]
    def put(q,kind):Q.append(np.asarray(q,float));K.extend([kind]*len(q))
    A=6.2;B=.46                              # the nave between two bands of bricks on edge; the aisles run the other way
    put(field(-A,A,ZB,ZF+.5,rng),0);put(field(-X,-A-B,ZB,ZF+.5,rng,along='z'),0);put(field(A+B,X,ZB,ZF+.5,rng,along='z'),0)
    for s in(-1,1):
        x0=A if s>0 else -A-B;e=np.arange(ZB,ZF+.5,.148);put([[[x0,z],[x0+B,z],[x0+B,z+.148],[x0,z+.148]] for z in e],1)
    q=field(-13,13,ZF+.5,23,rng,course=.18);put(q,2)                       # outside: the yard before the gate, going to pieces
    Q=np.concatenate(Q);K=np.array(K)
    for x,z,r in ks:                         # cut clean at the round hearths
        R=r+RING;d=np.hypot(Q[...,0]-x,Q[...,1]-z);c=np.hypot(Q[...,0].mean(1)-x,Q[...,1].mean(1)-z);keep=(d>R).sum(1)>=2;Q,K,d=Q[keep],K[keep],d[keep];v=Q-[x,z];f=np.maximum(R/np.maximum(d,1e-6),1);Q=[x,z]+v*f[...,None]
        a=lambda q:np.abs(np.sum(q[:,:,0]*np.roll(q[:,:,1],-1,1)-np.roll(q[:,:,0],-1,1)*q[:,:,1],1))/2;keep=a(Q)>.012;Q,K=Q[keep],K[keep]
        rr=r-.12
        for i,w in enumerate([.44,.175,.44,.175,.44,.50]):                  # rings: bricks on edge and lying ones by turns
            n=int(TAU*(rr+w/2)/(.165 if w>.3 else .43));e=np.linspace(0,TAU,n+1)+rng.random();r1=min(rr+w,R);S=lambda r,t:[x+r*math.sin(t),z+r*math.cos(t)];q=np.array([[S(rr,e[j]),S(rr,e[j+1]),S(r1,e[j+1]),S(r1,e[j])] for j in range(n)]);rr=r1
            if w>.3:q=q[:,[1,2,3,0]]
            m=q.mean(1);ok=(np.abs(m[:,0])<X)&(m[:,1]>ZB)
            for x2,z2,r2 in ks:
                if (x2,z2)!=(x,z):ok&=np.hypot(m[:,0]-x2,m[:,1]-z2)>r2+RING
            Q=np.r_[Q,q[ok]];K=np.r_[K,np.full(ok.sum(),3)]
    m=Q.mean(1);x,z=m.T;w=np.zeros(len(Q))
    for a,b,r in L.WOUNDS:d=np.hypot(x-a,z-b)+.38*r*fbm(np.c_[x*1.6,0*x,z*1.6],9,2)*1.6;w=np.maximum(w,np.clip(1.45-d/r,0,1.45))
    out=np.where(z>ZF+.6,np.clip((np.hypot(x*.62,z-ZF)-1.0)/6.5,0,1)+.45*fbm(np.c_[x*.6,0*x,z*.6],12,3),0);gone=(w>.45+.35*rng.random(len(Q)))|(rng.random(len(Q))<.0016)|(out>.55*rng.random(len(Q))+.35)
    inside=np.zeros(len(Q),bool)
    for a,b,r in ks:inside|=np.hypot(x-a,z-b)<r-.45
    Q,K,w,gone,m,out=[q[~inside] for q in(Q,K,w,gone,m,out)];rim=~gone&((w>.12)|(out>.2));G=np.c_[m[gone]]
    from scipy.spatial import cKDTree
    if len(G):rim|=~gone&(cKDTree(G).query(m)[0]<.36)
    C=lift3(Q)[~gone];w,K,m,rim=w[~gone],K[~gone],m[~gone],rim[~gone];N=nor(C)
    flip=np.cross(C[:,1]-C[:,0],C[:,3]-C[:,0])[:,1]<0;C[flip]=C[flip][:,[1,0,3,2]]
    sunk=-np.minimum(rng.exponential(.0035,len(C)),.02)-w*.012*rng.random(len(C));crack=rng.random(len(C))<.06
    if crack.any():                          # broken across: two pieces, a gap, not quite level any more
        q=C[crack];f=rng.uniform(.3,.7,(len(q),1));g=f+rng.normal(0,.05,f.shape);a=q[:,0]*(1-f)+q[:,1]*f;b=q[:,3]*(1-g)+q[:,2]*g;C=np.r_[C[~crack],np.stack([q[:,0],a,b,q[:,3]],1),np.stack([a,q[:,1],q[:,2],b],1)];J=lambda v:np.r_[v[~crack],v[crack],v[crack]];N,K,m,rim=J(N),J(K),J(m),J(rim);sunk=np.r_[sunk[~crack],sunk[crack],sunk[crack]-.004]
    x,z=m.T;tone=np.ones((len(C),3));tone[K==3]=FIRE;tone*=(1+.20*fbm(np.c_[x*.23,0*x,z*.23],31,3)+.16*fbm(np.c_[x*1.1,0*x,z*1.1],32,2))[:,None];tone[K==1]*=[.80,.80,.86]
    area=np.where(np.hypot(x,z+0)<0,'',np.where(z>ZF+.5,'yard',np.where(np.abs(x)<A+B,np.where(z<-3.5,'nave_far',np.where(z<5.5,'nave_mid','nave_near')),np.where(x<0,'aisle_left','aisle_right'))))
    for a in np.unique(area):
        i=area==a;bricks(p,'floor_'+a,C[i],N[i],rng,tilt=.010,lift=sunk[i],skirt=rim[i],depth=.075,tone=tone[i],chip=.016,drop=.016,bevel=.02,joint=.013)
    g=.22;xs=np.r_[-46,-40,-35,-31,-28,-25.5,np.arange(-23.98,24,g),25.5,28,31,35,40,46];zs=np.r_[-40,-34,-29,-25,-22,np.arange(-19.8,26.01,g),28,31,35,40,46];gx,gz=np.meshgrid(xs,zs);hh=H(gx,gz)-.013-.0*gx;q=np.c_[gx.ravel(),0*gx.ravel(),gz.ravel()];r=fbm(q*1.3,41,3).reshape(gx.shape);hh+=np.where(gz>ZF+.6,.012*r,.0)      # what lies under the bricks: soil, sand, ash
    for a,b,rr in L.WOUNDS:d=np.hypot(gx-a,gz-b)/rr;hh-=.045*np.clip(1.25-d,0,1)*(1+.6*r)
    o=np.clip((np.hypot(gx*.62,gz-ZF)-2.4)/6,0,1)*(gz>ZF+.6);hh+=o*(.05+.09*np.clip(r+.2,-1,1));hh-=.05*np.clip(1-np.abs(gz-ZF-.3)/.8,0,1)*(np.abs(gx)<X)*0
    n=len(xs);I=np.arange(gx.size).reshape(gx.shape);a,b,c,d=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel();P=np.c_[gx.ravel(),hh.ravel(),gz.ravel()];p.add('floor_bed','dirt',P,np.r_[np.c_[a,b,c],np.c_[a,c,d]],P[:,[0,2]]/1.7,(1,1,1))
    for a,b,r in L.WOUNDS:                   # the bricks that came out lie about, low
        k=rng.integers(2,5);t=rng.random(k)*TAU;d=r*rng.uniform(.2,1.25,k);xx=a+np.sin(t)*d;zz=b+np.cos(t)*d;loose(p,'floor_loose',np.c_[xx,H(xx,zz)-.045,zz],rng,size=(.40,.075,.165),tone=(.9,.9,.9),flat=False if r>.7 else True)
    p.save(W+'/raw/floor.npz')
# ==================================================================================== walls
def frame(wall):                            # u axis, normal into the hall, point(u,v,depth into the wall)
    if wall=='far':return np.array([1.,0,0]),np.array([0,0,1.]),lambda u,v,d=0:np.stack([u,v,L.ZB-d+0*u],-1)
    if wall=='left':return np.array([0,0,-1.]),np.array([1.,0,0]),lambda u,v,d=0:np.stack([-L.X-d+0*u,v,u],-1)
    if wall=='right':return np.array([0,0,1.]),np.array([-1.,0,0]),lambda u,v,d=0:np.stack([L.X+d+0*u,v,u],-1)
def arch(w,n=24):t=np.linspace(0,math.pi,n);return np.c_[np.cos(t)*w/2,np.sin(t)*w/2]
def wall(p,name,u0,u1,rng):
    U,N,M=frame(name);obj='wall_'+name;c=.118;l=.33;R=.27;wins=[w for w in L.WINDOWS if w['wall']==name];Q=[];K=[]
    for i in range(int(L.PLATE/c)+1):
        o=u0-l*((i%2)*.5+.06*rng.normal())-(.08 if i%6==5 else 0);ll=l if i%6 else l*.52                      # every sixth course shows its ends
        e=np.clip(np.arange(int((u1-u0)/ll)+3)*ll+o+0*rng.normal(size=int((u1-u0)/ll)+3),u0,u1);a,b=e[:-1],e[1:];k=(b-a)>.07;a,b=a[k],b[k];top=L.wall_top(name,(a+b)/2);k=(i+1)*c<top+.02;a,b=a[k],b[k];Q.append(np.stack([np.stack([a,0*a+i*c],-1),np.stack([b,0*a+i*c],-1),np.stack([b,0*a+(i+1)*c],-1),np.stack([a,0*a+(i+1)*c],-1)],1))
    Q=np.concatenate(Q)
    for w in wins:                           # openings, with an arch of bricks on edge over them
        r=w['w']/2;rel=Q-[w['c'],0];cx=rel.mean(1);side=r+.0;inb=(cx[:,1]>w['sill'])&(cx[:,1]<w['spring']);k=inb&(np.abs(rel[...,0])<side).all(1);Q,rel,inb=Q[~k],rel[~k],inb[~k]
        cut=inb[:,None]&(np.abs(rel[...,0])<side);Q[...,0]=np.where(cut,w['c']+np.sign(rel.mean(1)[:,:1])*side,Q[...,0])
        rel=Q-[w['c'],w['spring']];d=np.hypot(rel[...,0],rel[...,1]);up=rel.mean(1)[:,1]>0;k=up&((d<r+R).sum(1)>2);Q,rel,d,up=Q[~k],rel[~k],d[~k],up[~k];f=np.where(up[:,None]&(d<r+R),(r+R)/np.maximum(d,1e-6),1);Q=[w['c'],w['spring']]+rel*f[...,None]
        n=int(math.pi*(r+R/2)/.115);t=np.linspace(0,math.pi,n+1);V=lambda q,a:np.stack([w['c']+np.cos(a)*q,w['spring']+np.sin(a)*q],-1);C=np.stack([V(r,t[:-1]),V(r+R,t[:-1]),V(r+R,t[1:]),V(r,t[1:])],1);bricks(p,obj,M(C[...,0],C[...,1],-.022),N,rng,tone=(.82,.80,.80),joint=.011,bevel=.014,long=.33,vary=.2)
        # the reveals and the sill
        D=.30
        for s in(-1,1):
            m=int((w['spring']-w['sill'])/c);v=np.linspace(w['sill'],w['spring'],m+1);uu=np.full(m,w['c']+s*r);C=np.stack([M(uu,v[:-1],0),M(uu,v[:-1],D),M(uu,v[1:],D),M(uu,v[1:],0)],1);bricks(p,obj,C if s<0 else C[:,[1,0,3,2]],-s*U,rng,tone=(.7,.7,.7),long=.33,bed='dirt')
        A,B2=V(r,t[:-1]),V(r,t[1:]);C=np.stack([M(A[:,0],A[:,1],0),M(A[:,0],A[:,1],D),M(B2[:,0],B2[:,1],D),M(B2[:,0],B2[:,1],0)],1);nn=-(np.cos((t[:-1]+t[1:])/2)[:,None]*U+np.sin((t[:-1]+t[1:])/2)[:,None]*np.array([0,1.,0]));fl=(np.cross(C[:,1]-C[:,0],C[:,3]-C[:,0])*nn).sum(1)<0;C[fl]=C[fl][:,[1,0,3,2]];bricks(p,obj,C,nn,rng,tone=(.6,.6,.6),long=.33,bed='dirt')
        e=np.linspace(-r-.12,r+.12,5)+w['c']
        for a,b in zip(e[:-1],e[1:]):cc=M(np.array((a+b)/2),np.array(w['sill']-.05),D/2-.07);boxm(p,obj,cc+rng.normal(0,.006,3),U*((b-a)/2-.006),[0,.07,0],-N*(D/2+.10),'stone',np.array([.62,.60,.57])*rng.uniform(.8,1.15),1.2,rng.random(2))
    k=rng.random(len(Q))>.012;m=Q.mean(1);patch=fbm(np.c_[m*[.45,.55],0*m[:,0]],51 if name=='far' else 52 if name=='left' else 53,3);k&=~((patch>.38)&(rng.random(len(Q))<.35));bad=(patch>.30)
    tone=(1+.22*fbm(np.c_[m*.3,0*m[:,0]],55,3))[:,None]*np.where((patch<-.34)[:,None],[1.16,1.02,.94],[1,1,1]);C=M(Q[...,0],Q[...,1],0*Q[...,0]);nn=np.broadcast_to(N,(len(C),3))
    if np.cross(C[0,1]-C[0,0],C[0,3]-C[0,0])@N<0:C=C[:,[1,0,3,2]]
    lift=np.where(bad,-.012*rng.random(len(Q)),0)+rng.normal(0,.003,len(Q));bricks(p,obj,C[k],nn[k],rng,lift=lift[k],tone=tone[k],long=.33,joint=.012,bevel=.014,drop=.013,tilt=.007,chip=.012)
    pl=C-nn[:,None]*.013;i=np.arange(len(C))[:,None]*4;p.add(obj,'dirt',pl.reshape(-1,3),np.r_[i+[0,1,2],i+[0,2,3]],Q.reshape(-1,2)/1.3,(1.9,1.8,1.65),np.repeat(nn,4,0))
    # what is behind the face, and the torn top
    s=.165;e=np.arange(u0,u1,s);mid=e+s/2;top=np.array([Q[(Q[:,0,0]<=x)&(Q[:,1,0]>x)][:,2,1].max(initial=0) for x in mid]);T=L.T;last=0
    for x,y in zip(mid,top):
        hole=[w for w in wins if abs(x-w['c'])<w['w']/2+.02];lo=0
        for w in hole:                       # in two pieces: under the sill, over the arch
            yb=w['sill']-.06;boxm(p,obj+'_core',M(np.array(x),np.array(yb/2),T/2+.01),U*s/2,[0,yb/2,0],N*(T/2-.012),'dirt',(.8,.8,.8),1.3);lo=w['spring']+math.sqrt(max((w['w']/2)**2-(x-w['c'])**2,0))+.03
        if y-lo>.02:boxm(p,obj+'_core',M(np.array(x),np.array((lo+y)/2-.008),T/2+.01),U*s/2,[0,(y-lo)/2,0],N*(T/2-.012),'dirt',(1.3,1.2,1.1),1.3,(x,y))
    P=[];n=4
    for x,y in zip(mid,top):                 # headers lying across the wall
        if y>L.PLATE-.12:continue
        for j in range(n if y>.2 else 0):
            if rng.random()<.24:continue
            d0,d1=j*T/n,(j+1)*T/n;P.append(np.stack([M(np.array(a),np.array(y),d) for a,d in((x-s/2,d1),(x-s/2,d0),(x+s/2,d0),(x+s/2,d1))]))
    if P:
        P=np.array(P)+0.;n_=nor(P);f=np.cross(P[:,1]-P[:,0],P[:,3]-P[:,0])[:,1]<0;P[f]=P[f][:,[1,0,3,2]];bricks(p,obj,P,n_,rng,lift=rng.choice([-.06,0,0,.12],len(P))*rng.random(len(P))+.01,skirt=True,depth=.12,tone=(.60,.55,.52),long=.25,tilt=.05,vary=.35)
        k=[(x,y) for x,y in zip(mid,top) if .2<y<=L.PLATE-.12 and rng.random()<.62]          # and broken ones lying across, every way
        if k:q=np.array([M(np.array(x+rng.normal(0,.05)),np.array(y-.015),rng.uniform(.06,T-.06)) for x,y in k]);loose(p,obj,q,rng,size=(.27,.105,.14),tone=(.50,.45,.43),flat=False)
def window(p,w,rng):                        # iron bars and what is left of the glass, one pane = one quad of its own
    U,N,M=frame(w['wall']);r=w['w']/2;d=.24;ir=(.8,.8,.85);nx=4;px=w['w']/nx;py=.44;y0,y1=w['sill'],w['spring'];rows=int(round((y1-y0)/py));py=(y1-y0)/rows;o='window_'+w['id']
    bar=lambda a,b,t,e=.012:timber(p,'window_bars',M(np.array(a[0]+w['c']),np.array(a[1]),d),M(np.array(b[0]+w['c']),np.array(b[1]),d),t,e*2,rng,up=N,tone=ir,mat='iron',bow=.002,step=.5,rough=.12)
    for i in range(1,nx):x=-r+i*px;bar((x,y0),(x,y1+math.sqrt(r*r-x*x)-.0),.034 if i==2 else .022)
    for j in range(rows+1):bar((-r,y0+j*py),(r,y0+j*py),.05 if j in(0,rows) else .022)
    bar((-math.sqrt(r*r-py*py),y1+py),(math.sqrt(r*r-py*py),y1+py),.022)
    pts=arch(w['w']-.05,9)
    for a,b in zip(pts[:-1],pts[1:]):bar((a[0],y1+a[1]),(b[0],y1+b[1]),.05)
    for s in(-1,1):bar((s*(r-.025),y0),(s*(r-.025),y1),.05)
    half=Point(0,y1).buffer(r-.03,quad_segs=10).intersection(box(-r,y1,r,y1+r))
    for j in range(rows+2):
        for i in range(nx):
            q=box(-r+i*px+.008,y0+j*py+.008,-r+(i+1)*px-.008,y0+(j+1)*py-.008)
            if j>=rows:q=q.intersection(half)
            if q.is_empty or q.area<.006:continue
            k=rng.random()+(.10 if j<2 else -.05)
            if k>w['left']+.34:continue
            if k>w['left']:                    # broken: a jagged piece still sits in the lead
                c=np.array(q.centroid.coords[0]);t=np.sort(rng.random(7))*TAU;h=Polygon(np.c_[c[0]+np.cos(t)*rng.uniform(.06,.30,7)+rng.normal(0,.08),c[1]+np.sin(t)*rng.uniform(.08,.30,7)+rng.normal(0,.08)]).buffer(0);q=q.difference(h)
            for g in(q.geoms if hasattr(q,'geoms') else [q]):
                if g.geom_type!='Polygon' or g.area<.002:continue
                import trimesh
                v,f=trimesh.creation.triangulate_polygon(g.simplify(.004),engine='earcut');c=v.mean(0);tl=rng.normal(0,.022,2);P=M(v[:,0]+w['c'],v[:,1],d+0*v[:,0])+N*((v-c)@tl)[:,None];n=nrmz(N-U*tl[0]*(1 if w['wall']!='left' else 1)-np.array([0,1.,0])*tl[1]);cr=np.cross(P[f[0,1]]-P[f[0,0]],P[f[0,2]]-P[f[0,0]])@N;p.add('window_glass','glass_window',P,f if cr>0 else f[:,::-1],v,np.array([.80,.93,.88])*rng.uniform(.55,1.),np.tile(n,(len(P),1)))
def walls():
    rng=np.random.default_rng(31);p=Pile();wall(p,'far',-L.X,L.X,rng);wall(p,'left',L.ZB,L.ZF+.4,rng);wall(p,'right',L.ZB,L.ZF+.4,rng)
    for w in L.WINDOWS:window(p,w,rng)
    p.save(W+'/raw/walls.npz')
# ==================================================================================== timber
def roof():
    rng=np.random.default_rng(41);p=Pile();X,ZB,Y=L.X,L.ZB,L.PLATE;SO=np.array([.25,.235,.23]);t=lambda *a,**k:timber(p,*a,rng=rng,tone=k.pop('tone',SO*rng.uniform(.8,1.25)),**k)
    # posts and braces against the walls
    for x in(-10.9,-7.45,-4.35,4.35,7.45,10.6):t('timber_posts',(x,0,ZB+.2),(x,Y-.02,ZB+.2),.48,.44,up=(0,0,1));t('timber_posts',(x+.05,Y-1.5,ZB+.2),(x+(1.15 if x<0 else -1.15),Y-.1,ZB+.2),.28,.26,up=(0,0,1))
    for s,z,y in((-1,-8.2,Y),(-1,-3.0,Y),(-1,1.5,Y),(-1,5.6,4.6),(1,-8.2,Y),(1,-3.0,Y),(1,.4,Y),(1,4.6,3.7)):
        t('timber_posts',(s*(X-.2),0,z),(s*(X-.2),y-.02,z),.50,.44,up=(1,0,0),ends=(0,0 if y==Y else .55))
        if y==Y:t('timber_posts',(s*(X-.2),Y-1.6,z+.06),(s*(X-.2),Y-.1,z+1.2),.28,.26,up=(1,0,0));t('timber_posts',(s*(X-.2),Y-1.7,z),(s*(X-1.7),Y-.02,z),.28,.30,up=(0,0,1))
    # rails across the brick, the wall plates, and the stubs of the tie beams
    t('timber_plates',(-X,Y+.13,ZB+.1),(-3.7,Y+.10,ZB+.1),.52,.38,bow=.01);t('timber_plates',(3.6,Y+.10,ZB+.1),(12.2,Y+.13,ZB+.12),.52,.38,ends=(0,.6),bow=.01)
    t('timber_plates',(-X-.05,Y+.13,ZB),(-X-.05,Y+.10,2.6),.56,.38,ends=(0,.7));t('timber_plates',(X+.05,Y+.13,-13.2),(X+.05,Y+.10,1.2),.56,.38,ends=(.5,.7))
    for a,b in((-10.7,-4.5),(4.5,10.4)):t('timber_plates',(a,2.42,ZB+.12),(b,2.45,ZB+.12),.26,.28)
    for s,a,b in((-1,-8,1.4),(1,-8,.3)):t('timber_plates',(s*(X-.12),2.55,a),(s*(X-.12),2.55,b),.26,.28)
    # rafters: they climb in from the wall and end in the air
    sl=math.tan(math.radians(40))
    for s,L0 in((-1,[(-15.6,2.4),(-14.1,3.0),(-12.6,2.0),(-11.0,2.9),(-9.5,1.1),(-8.0,3.4),(-6.4,2.5),(-4.8,.9),(-3.3,3.1),(-1.7,1.6),(0,2.4),(1.5,.8)]),(1,[(-12.4,1.0),(-10.8,2.7),(-9.2,3.3),(-7.6,1.4),(-6.0,2.9),(-4.4,3.4),(-2.8,1.0),(-1.2,2.2),(.3,1.3)])):
        for z,l in L0:a=np.array([s*(X+.35),Y+.12,z]);b=np.array([s*(X-l),Y+.28+(l+.0)*sl,z+rng.normal(0,.12)]);t('timber_rafters',a,b,.22,.28,ends=(0,.6),bow=.03)
        for h,z0,z1 in((.9,-15.8,-10.4),(1.9,-13.6,-8.0),(.7,-8.4,-2.6),(1.7,-6.8,-3.0),(.8,-3.8,.6)):                       # battens
            if s>0 and z0<-13:z0=-12.6
            t('timber_rafters',(s*(X-h),Y+.42+h*sl,z0),(s*(X-h),Y+.42+h*sl,z1),.11,.05,ends=(.4,.4),step=.5,bow=.03)
    for x,l in((-16,1.6),(-13.8,2.6),(-11.8,1.2),(-9.6,2.2),(-7.8,1.2),(-6.2,2.5),(-4.6,.9),(4.5,1.7),(6.1,2.6),(7.9,.9),(9.5,2.2),(11.3,1.1)):t('timber_rafters',(x,Y+.12,ZB-.35),(x+rng.normal(0,.12),Y+.28+l*sl,ZB+l),.22,.28,ends=(0,.6),bow=.03)
    for h,a,b in((.8,-16.6,-9.0),(1.6,-14.4,-9.2),(.8,-8.6,-4.2),(1.5,-7,-5.4),(.8,4.1,8.4),(1.6,5.2,7.2),(.7,9.0,11.8)):t('timber_rafters',(a,Y+.42+h*sl,ZB+h),(b,Y+.42+h*sl,ZB+h),.11,.05,ends=(.4,.4),step=.5,bow=.03)
    # the great broken timbers: the generated beam, sound end first, broken end last (w: section)
    B=[]
    from scipy.spatial.transform import Rotation as Ro
    def big(n,a,b,w=.56,roll=0.):
        a,b=np.array(a,float),np.array(b,float);d=b-a;l=np.linalg.norm(d);z=-d/l;u=np.array([0,1.,0]) if abs(z[1])<.9 else np.array([0,0,1.]);x=nrmz(np.cross(u,z));y=np.cross(z,x);c,s=math.cos(roll),math.sin(roll);x,y=x*c+y*s,y*c-x*s
        B.append(dict(name=n,t=((a+b)/2).round(4).tolist(),q=Ro.from_matrix(np.stack([x,y,z],1)).as_quat().round(6).tolist(),s=[round(w/.14,4),round(w/.13,4),round(l,4)],a=a.tolist(),b=b.tolist(),w=w))
    for i,(z,xi,y) in enumerate([(-8.2,-13.6,7.35),(-3.0,-12.9,7.2),(1.5,-15.0,7.1)]):big(f'tie_left_{i+1}',(-18.4,7.42,z),(xi,y,z+.1),.58,[0,1.57,0][i])
    for i,(z,xi,y) in enumerate([(-8.2,12.9,7.3),(-3.0,14.4,7.15),(.4,12.8,7.05)]):big(f'tie_right_{i+1}',(18.4,7.42,z),(xi,y,z-.1),.58,[1.57,0,3.14][i])
    for i,(x,z,y) in enumerate([(-10.9,-14.6,7.2),(-7.45,-13.2,7.0),(7.45,-14.3,7.25),(10.6,-13.4,7.0)]):big(f'tie_far_{i+1}',(x,7.40,-17.3),(x+.1,y,z),.54,i*1.57)
    big('principal_left_1',(-18.4,7.6,-5.7),(-13.9,11.3,-5.9),.50);big('principal_left_2',(-18.4,7.6,-.6),(-15.4,10.2,-.4),.50,1.57);big('principal_right_1',(18.4,7.6,-5.6),(14.3,11.1,-5.4),.50,3.14);big('principal_right_2',(18.4,7.6,-10.6),(15.9,9.8,-10.7),.50)
    big('principal_far_1',(-9.2,7.6,-17.4),(-9.4,10.4,-14.0),.46);big('principal_far_2',(6.0,7.6,-17.4),(5.8,10.0,-14.6),.46,1.57)
    big('fallen_left_1',(-18.3,3.0,8.5),(-13.3,.22,11.6),.56,.4);big('fallen_left_2',(-16.4,1.75,13.9),(-10.4,.30,17.6),.52,1.9);big('fallen_right_1',(18.3,2.85,8.9),(13.5,.22,12.0),.56,2.2);big('fallen_right_2',(15.6,1.85,14.4),(9.0,.28,17.2),.50,.8)
    big('post_front_1',(-11.4,-.1,14.2),(-11.25,2.7,14.3),.50,.3);big('post_front_2',(10.9,-.1,14.25),(11.1,2.3,14.2),.50,1.2)
    json.dump(B,open(W+'/beams.json','w'))
    # slates that still hang on
    def slates(o,u,v,n,nu,nv,seed):          # o: lower left corner on the slope; u along the eaves, v up the slope
        for j in range(nv):
            for i in range(nu):
                c=(i-nu/2)/(nu/2),j/nv
                if fbm(np.array([[i*.45,j*.6,seed]]),seed,2)[0]+.45-c[1]*.75-abs(c[0])*.35<.0 or rng.random()<.07:continue
                w,h=.29,.46;a=rng.normal(0,.05)+(rng.random()<.06)*rng.normal(0,.5);cu,cv=(i+.5*(j%2))*.30+rng.normal(0,.01),j*.21+h/2;U2=u*math.cos(a)+v*math.sin(a);V2=v*math.cos(a)-u*math.sin(a);nn=nrmz(n+v*-.05+rng.normal(0,.02,3))
                boxm(p,'slates',o+u*cu+v*cv+nn*(.05+.012*rng.random()),U2*w/2*rng.uniform(.9,1),V2*h/2,nn*.007,'stone',np.array([.23,.25,.28])*rng.uniform(.6,1.35),.9,rng.random(2)*3)
    c,q=math.cos(math.radians(40)),math.sin(math.radians(40))
    for s,z,nu,nv,sd in((-1,-15.6,17,7,3),(-1,-8.2,13,9,5),(-1,-3.2,12,5,8),(1,-12.0,14,8,11),(1,-6.4,12,6,14),(1,-1.8,7,4,17)):v=np.array([-s*c,q,0]);slates(np.array([s*(X+.35),Y+.27,z]),np.array([0,0,1.]),v,np.array([s*q,c,0]),nu,nv,sd)
    for x,nu,nv,sd in((-16.8,16,6,21),(-10.6,18,5,23),(4.2,14,6,27),(8.8,9,4,29)):slates(np.array([x,Y+.27,ZB-.35]),np.array([1.,0,0]),np.array([0,q,c]),np.array([0,c,-q]),nu,nv,sd)
    p.save(W+'/raw/roof.npz')
# ==================================================================================== the generated pieces: kilns, broken front wall
def tri(n):
    j=json.load(open(f'{W}/flat/{n}.json'));b=np.fromfile(f'{W}/flat/{n}.bin',np.uint8);nv,nf=j['nv'],j['nf'];f=lambda o,k:np.frombuffer(b[o*4:(o+k)*4].tobytes(),np.float32).astype(float);return f(0,nv*3).reshape(-1,3),f(nv*3,nv*3).reshape(-1,3),f(nv*6,nv*2).reshape(-1,2),np.frombuffer(b[nv*32:nv*32+nf*12].tobytes(),np.uint32).reshape(-1,3).astype(int)
def sub(P,N,U,F):i,v=np.unique(F,return_inverse=True);return P[i],N[i],U[i],v.reshape(-1,3)
MOUTH={'kiln':dict(z=.004,half=.108,sill=-.405,spring=-.268,x=.385,back=.02),'kilnb':dict(z=.0,half=.090,sill=-.232,spring=-.140,x=.46,back=-.20)}   # in model units, front +X
def place(k):                               # model space (front +X) -> the hall
    s,c,q=k['s'],math.cos(k['ry']),math.sin(k['ry']);lo={'kiln':-.5,'kilnb':-.29}[k['model']]
    def f(P,vec=False):
        a=-P[:,2]*(-1 if k['mirror'] else 1);b=P[:,0];y=P[:,1]
        if vec:return nrmz(np.c_[a*c+b*q,y/k['hy'],-a*q+b*c])
        return np.c_[(a*c+b*q)*s+k['x'],(y-lo)*s*k['hy']-.06,(-a*q+b*c)*s+k['z']]
    return f
def kilns():
    rng=np.random.default_rng(51);p=Pile()
    for k in L.KILNS:
        P,N,U,F=tri(k['model']);m=MOUTH[k['model']];c=P[F].mean(1);T=place(k);z=np.abs(c[:,2]-m['z']);r=np.hypot(c[:,0],c[:,2])
        if k['model']=='kiln':
            inn=(z<.16)&(c[:,1]>-.402)&(c[:,1]<-.135)&(c[:,0]<.335)&(c[:,0]>-.3);inn|=(z<.075)&(c[:,1]>-.385)&(c[:,1]<-.2)&(c[:,0]<.402);inn|=(np.abs(c[:,2]+.006)<.095)&(c[:,1]>-.392)&(c[:,1]<-.24)&(c[:,0]<.402);F0=F[~inn];ins=None;P=P.copy();e=np.unique(F0[(z[~inn]<.17)&(c[~inn][:,1]>-.402)&(c[~inn][:,1]<-.12)&(c[~inn][:,0]<.36)&(c[~inn][:,0]>.3)]);P[e,0]=np.maximum(P[e,0],.347)      # no rags behind the arch
        else:n=N[F].mean(1);ins=(r<.452)&(c[:,1]<.235)&(((n*np.c_[c[:,0],c[:,1]*.4,c[:,2]]).sum(1)<.02)|(c[:,1]<-.2))&(r<np.interp(c[:,1],[-.29,-.05,.05,.12,.17,.23],[.44,.44,.40,.345,.28,.17]));F0=F[~ins]
        w=lambda F:F[:,::-1] if k['mirror'] else F
        a=sub(P,N,U,F0);p.add(k['id'],k['model'],T(a[0]),w(a[3]),a[2],(1,1,1),T(a[1],True))
        if ins is not None:a=sub(P,N,U,F[ins]);p.add(k['id']+'_inside','kiln_mouth_b',T(a[0]),w(a[3]),a[2],(1,1,1),T(a[1],True))
        s=k['s'];h=m['half']+(.009 if ins is None else .006);x1,x0=m['x']-(.018 if ins is None else .03),m['back'];Tq=lambda q:T(np.asarray(q,float).reshape(-1,3)).reshape(-1,4,3);xb=x0+.012
        if ins is None:                      # the fire chamber: a barrel of bricks behind the arch
            path=[[-h,m['sill']]]+[[-h,y] for y in np.linspace(m['sill'],m['spring'],8)[1:]]+[[-math.cos(t)*h,m['spring']+math.sin(t)*h] for t in np.linspace(0,math.pi,15)[1:]]+[[h,y] for y in np.linspace(m['spring'],m['sill'],8)[1:]];path=np.array(path);nx=7;C=[]
            for i in range(len(path)-1):
                e=np.clip(np.linspace(x0,x1,nx+1)+(.5*(x1-x0)/nx if i%2 else 0),x0,x1);e=np.unique(np.r_[x0,e])
                for a,b in zip(e[:-1],e[1:]):C.append([[a,path[i,1],path[i,0]+m['z']],[b,path[i,1],path[i,0]+m['z']],[b,path[i+1,1],path[i+1,0]+m['z']],[a,path[i+1,1],path[i+1,0]+m['z']]])
            yf=m['sill']-.0055                  # its floor, a finger above the raw one
            for i in range(9):
                e=np.linspace(x0,.352,6)+(.5*(.352-x0)/5 if i%2 else 0);e=np.unique(np.r_[x0,np.clip(e,x0,.352)]);g0,g1=-h+2*h*i/9+m['z'],-h+2*h*(i+1)/9+m['z']
                for a,b in zip(e[:-1],e[1:]):C.append([[a,yf,g0],[b,yf,g0],[b,yf,g1],[a,yf,g1]])
            yb=np.linspace(m['sill'],m['spring']+h+.012,17)
            for i in range(16):
                y=(yb[i]+yb[i+1])/2;hh=h+.012;ww=hh if y<m['spring'] else math.sqrt(max(hh*hh-(y-m['spring'])**2,0))
                if ww<.01:continue
                e=np.clip(np.linspace(-h,h,6)+(.5*2*h/5 if i%2 else 0),-ww,ww);e=np.unique(np.r_[-ww,e])
                for a,b in zip(e[:-1],e[1:]):C.append([[xb,yb[i],a+m['z']],[xb,yb[i],b+m['z']],[xb,yb[i+1],b+m['z']],[xb,yb[i+1],a+m['z']]])
            C=Tq(C);mid=T(np.array([[(x0+x1)/2,m['spring'],m['z']]]))[0];n=np.cross(C[:,1]-C[:,0],C[:,3]-C[:,0]);f=(n*(mid-C.mean(1))).sum(1)<0;C[f]=C[f][:,[1,0,3,2]];n=nrmz(np.cross(C[:,1]-C[:,0],C[:,3]-C[:,0]));bricks(p,k['id']+'_inside',C,n,rng,mat='kiln_mouth',long=.4,joint=.016,bevel=.02,tone=(.8,.62,.55),vary=.22,bed='kiln_mouth_joint')
        # the bed of coals: lumps, each its own stone. The renderer makes them glow
        a0=x0+.02 if ins is None else -.26;a1=m['x']-.10;hw=h*.96 if ins is None else .30;G=[]
        for i in range(330 if ins is None else 520):
            u=rng.random();x=a0+(a1-a0)*u;ww=hw if ins is None else (hw if x<.2 else h*.95)
            if ins is not None:ww=min(ww,math.sqrt(max(.40**2-x*x,0)))
            zz=rng.uniform(-1,1)*ww;y=m['sill']+(.012+.05*(1-u)**1.3)*(1-.55*(zz/ww)**2)+rng.normal(0,.003);r_=rng.uniform(.010,.024)*(8/s);G.append((x,y,zz+m['z'],r_))
        V0,F1=ico();
        for x,y,zz,r_ in G:
            q=V0*(1+.35*rng.normal(size=(len(V0),1)).clip(-1,1))*[r_*rng.uniform(.8,1.5),r_*.8,r_*rng.uniform(.8,1.4)];pp=T(q@euler(*rng.random(3)*6).T+[x,y,zz]);fa=pp[w(F1)];p.add(k['id']+'_embers','embers',fa.reshape(-1,3),np.arange(len(fa)*3).reshape(-1,3),(np.r_[q[F1]].reshape(-1,3)[:,[0,2]]+[x,zz])*6,np.array([1,1,1])*rng.uniform(.5,1.1),np.repeat(nrmz(np.cross(fa[:,1]-fa[:,0],fa[:,2]-fa[:,0])),3,0))
    p.save(W+'/raw/kilns.npz')
def front():                                # the broken front wall: the four walls of one generated ruin, cut apart and set in a row
    p=Pile();P,N,U,F=tri('stump');c=P[F].mean(1);t=.09;CUT=dict(A=c[:,2]<-.452+t,B=(c[:,0]>.5-t)&(c[:,2]>-.452+t*.2),C=c[:,2]>.451-t,D=c[:,0]<-.5+t);TURN=dict(A=math.pi,B=-math.pi/2,C=0,D=math.pi/2)
    for i,(k,x0,x1,mir,hy,dz) in enumerate(L.FRONT):
        a=sub(P,N,U,F[CUT[k]]);g=TURN[k];co,si=math.cos(g),math.sin(g);r=lambda q:np.c_[q[:,0]*co+q[:,2]*si,q[:,1],-q[:,0]*si+q[:,2]*co];q=r(a[0]);n=r(a[1]);f=a[3]
        if mir:q[:,0]*=-1;n[:,0]*=-1;f=f[:,::-1]
        lo,hi=np.percentile(q[:,0],[.2,99.8]);sx=(x1-x0)/(hi-lo);s=5.3;q=np.c_[(q[:,0]-lo)*sx+x0,(q[:,1]+.2625)*s*hy-.05,(q[:,2]-np.percentile(q[:,2],99))*s+L.ZF+.5+dz];p.add('front_'+'abcdefg'[i]+('_post' if k in 'AB' else ''),'stump',q,f,a[2],(1,1,1),nrmz(n/[sx/s,hy,1]))
    p.save(W+'/raw/front.npz')
def ico():
    f=(1+5**.5)/2;v=nrmz(np.array([(-1,f,0),(1,f,0),(-1,-f,0),(1,-f,0),(0,-1,f),(0,1,f),(0,-1,-f),(0,1,-f),(f,0,-1),(f,0,1),(-f,0,-1),(-f,0,1)],float));return v,np.array([(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)])
{'floor':floor,'walls':walls,'roof':roof,'kilns':kilns,'front':front}.get(sys.argv[1],lambda:None)()
