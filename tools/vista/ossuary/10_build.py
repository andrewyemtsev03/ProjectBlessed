# Lays the stones, bones, earth and roots of the ossuary. python 10_build.py <part> [..]: writes W/raw/<part>.npz. Parts: floor wall piers near bones roots bank earthbones rocks rubble walk
# Built with the crypt's stone library (../choir/stonelib.py); bones, piers and big roots are the cleaned Tripo models of 03_models.mjs, laid one by one.
import os,sys,time,json
HERE=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[HERE+'/../choir'];sys.path.insert(0,HERE)
import stonelib as SL,layout as LY
from stonelib import *
from layout import PH,TALL,ARCH,SHRINE,CORBEL,R,RINGS,FR,LEDGE,WR,PIERS,PIER,STUMP,BAYS,OPEN,SHELF,PARA,GATE,GTOP,BAY,HB,HY
W=os.environ['W'];rad=math.radians
SCALE.update(ashlar=2.6,flag=2.2,broken=2.2,earth=2.6,bark=1.0)
TB=(1.0,.95,.84)
def pol(az,r,y=0.):a=rad(az);return np.array([r*math.sin(a),y,-r*math.cos(a)])
wrap=lambda a:(a+180)%360-180
def HT(az):az=wrap(np.asarray(az,float));q=np.ravel(az);return np.interp(az,HB,HY)+.34*fbm(np.c_[q*.23,0*q,0*q],77,3).reshape(np.shape(az))*np.clip(np.interp(az,HB,HY)-.8,0,1)
STONE=(.290,.272,.246);DARK=(.15,.132,.112);TILE=(.325,.292,.243);EARTH=(.15,.128,.104)       # stone grey-brown, the paving lighter and warm, so that whoever stands on it reads, earth nearly black
def cyl(r):return lambda A:(np.c_[r*np.sin(A[:,0]/r),A[:,1],-r*np.cos(A[:,0]/r)],np.c_[-np.sin(A[:,0]/r),0*A[:,0],np.cos(A[:,0]/r)])
def ring(prof,ref):M=revolve((0,0,0),prof,False,ref);f=lambda A:M(np.c_[math.pi*ref-A[:,0],A[:,1]]);f.L=M.L;f.s=M.s;return f      # profile from the back edge over the front and down again
def run(p,obj,prof,a0,a1,rng,wid=.9,mat='ashlar',ref=None,cuts=None,**k):                                                      # a moulding between two bearings
    prof=np.asarray(prof,float);ref=ref or prof[:,0].min();M=ring(prof,ref);e=split(rad(a0)*ref,rad(a1)*ref,wid,rng,.25)
    for i in range(len(e)-1):
        for v0,v1 in (cuts or [(0,M.L)]):cap(p,obj,mat,box(e[i],v0,e[i+1],v1),M,rng,**k)
def sheet(p,obj,mat,Pf,u,v,C,up=None,sc=None,um=1):             # a plain skin over a grid; up: which way it looks (a point it looks to)
    U,V=np.meshgrid(u,v,indexing='ij');A=np.c_[U.ravel(),V.ravel()];P=Pf(A[:,0],A[:,1]);n=len(v);I=np.arange(len(A)).reshape(len(u),n);F=np.r_[np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel()],np.c_[I[:-1,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()]]
    t=P[F];N=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);s=(N*((np.array([0,99.,0]) if up is None else np.asarray(up,float))-t[:,0])).sum()
    p.add(obj,mat,P,F if s>0 else F[:,::-1],A*[um,1]/(sc or SCALE[mat]),C,0)
def hw(y,w=OPEN['w'],sp=OPEN['spring'],ap=OPEN['apex']):r=((w/2)**2+(ap-sp)**2)/w;return np.where(y<=sp,w/2,np.maximum(w/2-r+np.sqrt(np.maximum(r*r-(y-sp)**2,0)),0))
OP=lambda b:(OPEN['w'],SHRINE['spring'],SHRINE['apex']) if b==0 else (OPEN['w'],OPEN['spring'],OPEN['apex'])      # width, springing, point of the recess of a bay
# ==================================================================================== finished models laid into the building
_M={}
def model(n,lv):
    if (n,lv) not in _M:
        J=json.load(open(f'{W}/models/{n}.json'));L=J['levels'][min(lv,len(J['levels'])-1)];B=open(f'{W}/models/{n}.bin','rb').read();a=L['at'];q=[]
        for c in (3,3,2):q.append(np.frombuffer(B,np.float32,L['nv']*c,a).reshape(-1,c).astype(np.float64));a+=L['nv']*c*4
        _M[n,lv]=(*q,np.frombuffer(B,np.uint32,L['nf']*3,a).reshape(-1,3).astype(np.int64),J['atlas'],J['size'])
    return _M[n,lv]
def lay(p,obj,m,at,rot,s,tone=(1,1,1),kind=20):P,N,U,F,a,_=m;s=np.broadcast_to(np.asarray(s,float),3);n=N/s;n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);p.add(obj,a,P*s@rot.T+np.asarray(at),F,U,tone,kind,n@rot.T)
def bent(p,obj,m,b,R0,fx,fy,sz,z0=0.,tone=(1,1,1),kind=21,flip=False):      # a flat piece bent round the wall: fx, fy = (places on the model, places in metres), sz: how much of its depth stays; its back at radius R0-z0
    P,N,U,F,a,_=m
    if flip:P=P*[-1,1,1];N=N*[-1,1,1];F=F[:,::-1]
    x=np.sign(P[:,0])*np.interp(np.abs(P[:,0]),*fx);y=np.interp(P[:,1],*fy);d=(P[:,2]-P[:,2].min())*sz+z0;e=1e-4
    gx=(np.interp(np.abs(P[:,0])+e,*fx)-np.interp(np.abs(P[:,0])-e,*fx))/(2*e);gy=(np.interp(P[:,1]+e,*fy)-np.interp(P[:,1]-e,*fy))/(2*e);n=N/np.c_[np.maximum(gx,1),np.maximum(gy,1),0*gx+sz];n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    t=rad(b)+x/R0;c,s=np.cos(t),np.sin(t);r=R0-d;p.add(obj,a,np.c_[s*r,y,-c*r],F,U,tone,kind,np.c_[c*n[:,0]-s*n[:,2],n[:,1],s*n[:,0]+c*n[:,2]])
def clip(m,y0,y1):              # the part of a model between two heights, cut clean
    P,N,U,F,a,z=m;X=np.c_[P,N,U]
    for y,sg in ((y0,1),(y1,-1)):
        if y is None:continue
        d=(X[:,1]-y)*sg;T=X[F];D=d[F];k=(D>0).sum(1);out=[T[k==3]]
        for c in (1,2):
            t=T[k==c];q=D[k==c]
            if not len(t):continue
            o=np.argmax((q>0) if c==1 else (q<=0),1);i=np.arange(len(t));A,B,C=(t[i,(o+j)%3] for j in range(3));a_,b,c_=(q[i,(o+j)%3][:,None] for j in range(3));AB=A+(B-A)*(a_/(a_-b));AC=A+(C-A)*(a_/(a_-c_))
            out+=[np.stack([A,AB,AC],1)] if c==1 else [np.stack([AB,B,C],1),np.stack([AB,C,AC],1)]
        T=np.concatenate(out).reshape(-1,8);X,F=np.unique(np.round(T,6),axis=0,return_inverse=True);F=F.reshape(-1,3)
    return X[:,:3],X[:,3:6],X[:,6:],F,a,z
Y=lambda az:euler(0,-rad(az),0)
# ==================================================================================== floor
def arc(r0,r1,a0,a1):n=max(4,int((a1-a0)/2.2)+2);t=np.radians(np.linspace(a0,a1,n));o=np.c_[np.sin(t)*r1,-np.cos(t)*r1][::-1];return Polygon(np.r_[np.c_[np.sin(t)*r0,-np.cos(t)*r0],o] if r0>0 else np.r_[[[0,0]],o])
CRACK=[(-8.5,-3.2,-2.9,.6),(-6.0,5.4,-2.1,8.3),(5.0,-7.6,8.9,-4.1),(9.8,1.0,6.0,-1.8)]   # long cracks that run through many tiles, by hand (x0 z0 x1 z1)
BURST=[(8,3.4),(62,2.6),(118,3.0),(171,2.3),(232,3.2),(304,2.7)]       # the floor burst where the Hand broke out: bearing and reach of every crack
SUNK=[(2.6,5.2,1.5,.018),(-5.2,-4.6,1.9,.020),(6.8,-2.3,1.7,.018),(-7.6,3.8,1.6,.024),(0,0,2.4,.016),(-1.5,-8.4,1.5,.018),(7.4,6.0,1.4,.020)]     # where the ground gave a little under the tiles
GONE=[(-66,12.4),(-71,12.35),(98,12.4),(37,12.5),(-128,12.45),(131,12.35),(149,12.4),(-24,12.4),(62,12.4),(-97,12.4),(-150,12.4),(-38,8.6),(118,9.5),(-62,10.3),(86,10.3)]   # tiles that broke up: earth shows, a few pieces are left (bearing, r)
def warp(g):                    # by eye, not by compass: the rings run a little out of true
    def f(X):
        r=np.hypot(X[:,0],X[:,1]);a=np.arctan2(X[:,0],X[:,1]);k=sm(1.5,2.8,r)*(1-sm(9.7,10.6,r));q=np.c_[X[:,0]*.55,0*r,X[:,1]*.55];r2=r+k*.13*fbm(q,31,2);a2=a+k*.030*fbm(q,32,2);return np.c_[np.sin(a2)*r2,np.cos(a2)*r2]
    return shapely.transform(g,f)
def floor(p):
    rng=np.random.default_rng(21);L_=[LineString(jag(c[:2],c[2:],rng,.055,6)).buffer(.005) for c in CRACK]
    for a,l in BURST:
        d=np.array([math.sin(rad(a)),-math.cos(rad(a))]);e=d*l+rng.normal(0,.25,2);L_.append(LineString(jag(d*1.0,e,rng,.09,5)).buffer(.006))
        if l>3.2:m=d*l*.55;o=np.array([-d[1],d[0]])*rng.choice([-1,1]);L_.append(LineString(jag(m,m+d*l*.28+o*l*.22,rng,.07,5)).buffer(.004))
    cr=unary_union(L_)
    dish=lambda x,z:-sum(d*np.exp(-((x-a)**2+(z-b)**2)/w**2) for a,b,w,d in SUNK)
    off=0
    for i in range(len(RINGS)-1):
        r0,r1=RINGS[i],RINGS[i+1];edge=r0==10.72;outer=r0>=11.1;L={0:1.35}.get(i,.98 if edge else rng.uniform(.95,1.30));n=max(5,int(round(TAU*(r0+r1)/2/L)));st=360/n;off+=st*rng.uniform(.35,.65);e=off+np.arange(n)*st+rng.uniform(-.30,.30,n)*st*(0 if edge or i==0 else 1)
        T=[]
        for k in range(n):
            a0=e[k];a1=e[(k+1)%n]+(360 if k==n-1 else 0);u=rng.random()
            if 0<i and not edge and u<.17:c=r0+(r1-r0)*rng.uniform(.36,.64);T+=[(r0,c,a0,a1),(c,r1,a0,a1)]
            elif 0<i and not edge and u<.27:c=a0+(a1-a0)*rng.uniform(.38,.62);T+=[(r0,r1,a0,c),(r0,r1,c,a1)]
            else:T.append((r0,r1,a0,a1))
        for r0_,r1_,a0,a1 in T:
            rm=(r0_+r1_)/2;am=wrap((a0+a1)/2);q=warp(arc(r0_,r1_,a0,a1));c=q.centroid;gone=not edge and any(abs(wrap(am-g[0]))<max((a1-a0)*.55,2.2) and abs(rm-g[1])<.45 for g in GONE);near=rm<3.4
            parts=polys(q.difference(cr))
            for _ in range(3 if gone else int(not edge and rng.random()<(.34 if outer else .14 if near else .06))):
                x0,y0,x1,y1=q.bounds;a=rng.uniform(0,math.pi);d=np.array([math.cos(a),math.sin(a)])*1.4;o=np.array([c.x,c.y])+rng.normal(0,.16,2);l=LineString(jag(o-d,o+d,rng,.05)).buffer(rng.uniform(.004,.011));parts=[g for t in parts for g in polys(t.difference(l))]
            w=rng.normal(.004,.026);t=np.array(TILE if not edge else (.255,.230,.194))*float(np.clip(1+rng.normal(0,.11 if rm<11.1 else .17),.6,1.35))*[1+w,1,1-w*1.3];lifted=(not edge) and rm>3 and rng.random()<.02;tl=(.004 if lifted else .0020) if not outer else .012
            for g in parts:
                if g.area<.0015 or (gone and rng.random()<(.60 if g.area>.03 else .3)) or (outer and g.area<.05 and rng.random()<.4):continue
                lift=-.005-abs(rng.normal(0,.0045))+(.019*rng.uniform(.4,1) if lifted else 0)-(rng.uniform(0,.05) if outer and rng.random()<.35 else 0)-(rng.uniform(.006,.016) if gone else rng.uniform(0,.004) if near else 0);cx=np.array([g.centroid.x,g.centroid.y])
                cap(p,'floor_edge' if edge else 'floor_outer' if outer else 'floor_middle' if rm<5.5 else 'floor_ring','flag',g,floor_(dish),rng,h=.066,gap=.012 if edge else rng.uniform(.012,.022),lift=lift,edge=.022 if not outer else .028,rough=.005 if not outer else .008,rf=3.1,depth=.07,tilt=tl,chips=3.2,corner=.26,tone=t,wear=lambda A,P,cx=cx,s=rng.uniform(.002,.009):-s*np.exp(-((A-cx)**2).sum(1)/.14),maxh=.030 if not outer else None)
    a=np.linspace(0,TAU,145);r=np.r_[.05,np.linspace(1,12.95,34)];sheet(p,'floor_bed','earth',lambda u,v:np.c_[np.sin(u)*v,dish(np.sin(u)*v,-np.cos(u)*v)-.0245+.003*fbm(np.c_[np.sin(u)*v,0*u,np.cos(u)*v]*1.7,3,3)-.045*sm(11.3,12.3,v),-np.cos(u)*v],a,r,(.92,.80,.63),sc=1)       # the bed stands high in the joints: a hundred years of bone dust
    for (o,m),l in p.d.items():
        if m=='earth':l[-1]=(l[-1][0],l[-1][1],(l[-1][0][:,[0,2]]/SCALE['earth']).astype(np.float32),*l[-1][3:])
# ==================================================================================== the round wall
def wall(p):
    rng=np.random.default_rng(31);K=dict(h=.075,edge=.018,rough=.007,depth=.07,chips=2.5,tone=STONE)
    for b in BAYS:
        q=BAY[b];side='left' if b<-50 else 'right' if b>50 else 'far';O='wall_'+side;d=8.0;half=rad(d)*FR;c=rad(b)*FR;torn=q.get('kind')=='torn'
        # low tier: plinth, four uprights, the ledge
        run(p,O,[(13.05,.24),(12.70,.24),(12.655,.20),(12.655,-.06)],b-d,b+d,rng,1.1,**K)
        x=[-half,-half*.36,half*.36,half]
        for i,u in enumerate(x):
            w=.22 if 0<i<3 else .30;M=ring([(13.3,0),(12.80,0),(12.755,0),(12.755,0)],FR);u0=c+u-(w/2 if 0<i<3 else 0 if i==0 else w)
            cap(p,O,'ashlar',box(u0,.23,u0+w,1.14),cyl(FR),rng,**{**K,'depth':.34,'edge':.026,'h':.06})
        for i in range(3):          # a small pointed head over every opening
            a,e=c+x[i]+(.30 if i==0 else .11),c+x[i+1]-(.30 if i==2 else .11);m=(a+e)/2;w=e-a;out=pointed(w-.02,.86,1.10,.2,8);g=box(a-.01,.84,e+.01,1.145).difference(Polygon(out+[m,0]));[cap(p,O,'ashlar',g_,cyl(FR+.05),rng,**{**K,'depth':.16,'h':.05,'corner':0,'chips':1}) for g_ in polys(g,.002)]
        bk=lambda r:(lambda u,v:np.c_[r*np.sin(u),v,-r*np.cos(u)]);sheet(p,'wall_backing','earth',bk(13.52),np.radians(np.linspace(b-d,b+d,9)),np.array([-.05,.6,1.2]),np.array(DARK)*.6,(0,.6,0),um=13.5)
        run(p,O,[(14.42,1.28),(12.68,1.28),(12.615,1.265),(12.60,1.235),(12.60,1.19),(12.64,1.165),(12.70,1.15),(12.76,1.13),(13.0,1.13)],b-d-.1,b+d+.1,rng,1.0,**{**K,'h':.07,'rough':.008,'edge':.022,'depth':.05,'chips':4})
        # the wall above with its pointed recess
        cu=rad(b)*WR;uh=rad(10)*WR;op=Polygon(pointed(*OP(b),1.0,16)+[cu,0]);ht=lambda u,v:v<HT(math.degrees(u/WR))
        for g in courses(rng,cu-uh,cu+uh,1.26,7.0,.40,.72,keep=ht,cut=op.buffer(.17 if b else .05,join_style=2)):cap(p,O,'ashlar',g,cyl(WR),rng,**{**K,'depth':.30 if g.bounds[3]>HT(math.degrees(g.centroid.x/WR))-.5 else .07,'lift':rng.normal(0,.008)})
        top=float(HT(b));path=pointed(*OP(b),1.27,18)
        if torn:path=path[[y<top for y in path[:,1]]] if False else path
        S=cyl(WR);s=strip(S,path+[cu,0],smooth_prof([(-.05,-.05),(-.05,.03),(-.035,.10),(.015,.10),(.05,.03),(.09,.03),(.13,.085),(.19,.05),(.19,-.02)],2));e=split(0,s.L,.42,rng,.12)
        if b and not torn:bent(p,'wall_arches',model('bay_arch',1),b,WR+.03,([0,.25,.34],[0,1.68,2.02]),([0,.43,.84,1],[1.27,3.15,5.35,6.13]),2.2,tone=np.array((.43,.406,.368))*(1+rng.normal(0,.05)),flip=b%40==0)
        for i in range(len(e)-1 if torn else 0):      # where the wall is torn down only the plain old moulding is left
            m=s(np.array([[(e[i]+e[i+1])/2,s.W/2]]))[0][0];az=math.degrees(math.atan2(m[0],-m[2]))
            if m[1]<HT(az)-.1:cap(p,O,'ashlar',box(e[i],0,e[i+1],s.W),s,rng,**{**K,'h':.045,'edge':.012,'rough':.004,'depth':.06})
        o=line_offset(path,-.0);sl=np.r_[0,np.cumsum(np.hypot(*np.diff(o,axis=0).T))]     # the reveal
        def rv(u,v,o=o,sl=sl,cu=cu):a=(np.interp(u,sl,o[:,0])+cu)/WR;r=WR+v;return np.c_[r*np.sin(a),np.interp(u,sl,o[:,1]),-r*np.cos(a)]
        M=fd(rv,pol(b,WR+.35,2.6));e=split(0,sl[-1],.46,rng,.2)
        for i in range(len(e)-1):
            m=rv(np.array([(e[i]+e[i+1])/2]),np.array([0.]))[0]
            if m[1]<HT(math.degrees(math.atan2(m[0],-m[2])))-.05:cap(p,O,'ashlar',box(e[i],.02,e[i+1],.78),M,rng,**{**K,'h':.10})
        niche=q.get('kind')=='niche';yt=np.linspace(1.2,5.5,10)
        def bw(u,v,b=b):a=rad(b)+u/14.38;y=np.minimum(v,np.maximum(HT(b+np.degrees(u/14.38))-.05,1.28));return np.c_[14.38*np.sin(a),y,-14.38*np.cos(a)]
        sheet(p,'wall_backing','earth',bw,np.linspace(-1.9,1.9,9),yt,np.array(DARK)*.5,(0,3,0))
        if niche:
            for g in courses(rng,-1.86,1.86,1.26,2.82,.38,.7):cap(p,O,'ashlar',shapely.affinity.translate(g,rad(b)*14.30),cyl(14.30),rng,**K)
        # thin stone shelves
        for j,y in enumerate(SHELF):
            if q.get('kind')=='shrine' or y>HT(b)-.5 or (niche and j==0):continue
            if q.get('kind')=='root' and j==1:continue
            hd=math.degrees((float(hw(y,OPEN['w']))-.01)/WR);cut=(b+1.5 if q.get('kind')=='fallen' and j else b+hd);cut=min(cut,b+hd)
            run(p,O,[(14.34,y),(13.70,y),(13.665,y-.015),(13.66,y-.05),(13.68,y-.085),(14.2,y-.085)],b-hd,cut,rng,1.15,**{**K,'h':.07,'edge':.012,'depth':.03})
    # mortar behind the stones, so that no joint looks into nothing
    for b in BAYS:
        cu=rad(b)*WR;uh=rad(10)*WR+.02;top=lambda u:max(1.4,float(HT(math.degrees(u/WR)))-.10);e=np.linspace(cu-uh,cu+uh,25);g=Polygon([(cu+uh,1.1),(cu-uh,1.1),*[(u,top(u)) for u in e]]).buffer(0).difference(Polygon(pointed(*OP(b),1.0,16)+[cu,0]).buffer(.03))
        for q_ in polys(g):
            rr=[ringpts(r,.35) for r in (q_.exterior,*q_.interiors)];x0,y0,x1,y1=q_.bounds;gx,gy=np.meshgrid(np.arange(x0,x1,.5),np.arange(y0,y1,.5));G=np.c_[gx.ravel(),gy.ravel()];A=np.concatenate(rr+[G[shapely.contains_xy(q_.buffer(-.2),*G.T)]]);T=Delaunay(A).simplices;T=T[shapely.contains_xy(q_,*A[T].mean(1).T)];X,Nn=cyl(WR+.055)(A);t=X[T];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);f=(n*Nn[T[:,0]]).sum(1)<0;T[f]=T[f][:,::-1];p.add('wall_backing','earth',X,T,A/SCALE['earth'],np.array(DARK)*.9,0)
    for a0,a1,y,r0,r1 in ((-134,134,1.215,12.80,14.42),(-134,134,.205,12.70,13.60),(-134,134,-.055,12.80,14.45)):sheet(p,'wall_backing','earth',lambda u,v,y=y:np.c_[v*np.sin(u),0*u+y,-v*np.cos(u)],np.radians(np.linspace(a0,a1,135)),np.linspace(r0,r1,3),np.array(DARK)*.6,um=13.5)
    for q in PIERS:
        for g in courses(rng,rad(q-(5 if q==-130 else 3))*13.28,rad(q+(5 if q==130 else 3))*13.28,-.05,1.30,.42,.7):cap(p,'wall_'+('left' if q<-50 else 'right' if q>50 else 'far'),'ashlar',g,cyl(13.28),rng,**K)
    # the shrine: the great window in front of the skulls, cut off where it meets the ledge
    bent(p,'wall_tracery',clip(model('tracery',1),.362,None),0,WR+.20,([0,.26],[0,1.815]),([0,1],[5.72-6.98,5.72]),4.0,tone=(.47,.444,.402))
# ==================================================================================== bundled piers between the bays
def piers(p):
    rng=np.random.default_rng(41);m=model('pier',0);s=PIER['w']/.3754;a,b=.215,.755;base,shaft,capi=clip(m,None,a),clip(model('pier',1),a,b),clip(m,b,None);
    for q in PIERS:
        ph=PH(q);sh=ph-s*(1-(b-a));k=sh/2/(s*(b-a))
        Rl=Y(q)@euler(rng.normal(0,.006),rng.integers(0,1)*math.pi/2,rng.normal(0,.006));at=pol(q,PIER['r'],.16);t=np.array((.43,.406,.368))*(1+rng.normal(0,.06));o='pier_'+('left' if q<-50 else 'right' if q>50 else 'far');up=Rl@np.array([0,1.,0]);H=STUMP.get(q,99)
        lay(p,o,base,at,Rl,s,t,21);y=s*a
        for i in range(2):
            part=shaft
            if y+sh/2>H:part=clip(shaft,a,a+(H-y)/(s*k)) if H>y else None
            if part:lay(p,o,part,at+up*(y-s*k*a),Rl,(s,s*k,s),t,21)
            y+=sh/2
            if i==0 and H>y:        # the ring that ties the shafts
                pr=smooth_prof([(.300,-.09),(.375,-.075),(.41,-.03),(.37,0),(.415,.035),(.375,.075),(.300,.09)],1);M=revolve(at+up*y,pr,False,.38)
                for j in range(4):cap(p,o,'ashlar',box(j*TAU*.38/4,0,(j+1)*TAU*.38/4,M.L),M,rng,h=.05,edge=.012,rough=.004,depth=.05,tone=STONE)
        if H>50:lay(p,o,capi,at+up*(ph-s),Rl,s,t,21)
        else:                       # broken shafts: a raw stump
            v,F,torn=block(rng,(.72,.5,.70),9,1.6,.05,.02);loose(p,o,rng,v,F,np.ones(len(v)),at+[0,H-.10,0],Y(q)@euler(.15,0,.12),STONE)
        v,F,torn=block(rng,(1.22,.30,1.16),9,.25,.035,.010);loose(p,o,rng,v,F,torn,pol(q,PIER['r']+.02,.04),Y(q),STONE)
        for c,y in CORBEL:            # carved brackets for a jar
            if c==q:cm=model('corbel',1);k=.64;lay(p,'pier_corbels',cm,pol(q,12.74-cm[5][2]*k/2,y-cm[5][1]*k),Y(q),k,np.array((.43,.406,.368))*(1+rng.normal(0,.05)),21)
        # abacus the ribs spring from
        if H>50:
            r,F,torn=block(rng,(1.12,.17,1.10),8,.25,.03,.008);loose(p,o,rng,r,F,torn,pol(q,PIER['r']+.03,ph+.07),Y(q),STONE)
# ==================================================================================== camera side: low wall, stair, the passage that has lost its roof
def near(p):
    rng=np.random.default_rng(51);K=dict(h=.075,edge=.020,rough=.008,depth=.07,chips=3,tone=STONE);g=GATE;yaw=g['w']/2+.34
    for sx in (-1,1):              # the balustrade (Tripo): carved panels with quatrefoils between carved posts; its top carries the jars
        for k in range(4):bent(p,'near_carved',model('balustrade',1),sx*(137.3+10*k),13.47,([0,.5],[0,.98]),([0,.487],[-.02,PARA['y']]),.64/.42,tone=np.array((.40,.375,.338))*(1+rng.normal(0,.06)),flip=k%2==0)
        for k in range(5):q=sx*(132.3+10*k);lay(p,'near_carved',model('bal_post',1),pol(q,13.15,-.01),Y(q)@euler(0,(k%4)*math.pi/2,0),(1.26,PARA['y']+.022,1.38),np.array((.41,.386,.348))*(1+rng.normal(0,.06)),21)
    for sx in (-1,1):          # the broken end of the round wall, turned to the low wall
        S0=pol(sx*131.2,12.72);dd=pol(sx*131.2,1.);Mx=fd(lambda u,v,S0=S0,dd=dd:np.c_[S0[0]+dd[0]*u,v,S0[2]+dd[2]*u],pol(180,14.,1.));[cap(p,'near_wall','ashlar',g,Mx,rng,**{**K,'depth':.25}) for g in courses(rng,.0,1.35,-.05,2.6+.4*sx,.38,.6,keep=lambda u,v:v<1.2+1.2*u)]
    # five steps; x across, z away from the middle
    z=g['r0'];w=g['w']/2
    for i in range(g['steps']):
        y=(i+1)*g['rise'];e=split(-w-.05,w+.05,.85,rng,.3);pr=lambda u,v,z=z,y=y,i=i:np.c_[u,np.where(v<.17,y-.17+v,y),np.where(v<.17,z+i*g['tread'],z+i*g['tread']+v-.17)]
        for j in range(len(e)-1):
            cap(p,'near_stair','flag',box(e[j],0,e[j+1],.17+g['tread']+.01),smooth_step(z+i*g['tread'],y,g['tread']),rng,h=.05,edge=.02,rough=.005,depth=.05,chips=4,tone=np.array(TILE)*.62,wear=lambda A,P:-.018*np.exp(-(A[:,0]/.55)**2)*sm(.05,.2,A[:,1]))
    z0=z+g['steps']*g['tread'];e=0
    for a,b in ((z0,z0+.75),(z0+.75,z0+1.5),(z0+1.5,z0+2.35),(z0+2.35,z0+3.1),(z0+3.1,z0+3.95),(z0+3.95,z0+4.75),(z0+4.75,z0+5.6)):
        e=split(-w-.05,w+.05,.95,rng,.35)
        for j in range(len(e)-1):cap(p,'near_stair','flag',box(e[j],a,e[j+1],b),floor_(lambda x,q:0*x+GTOP),rng,h=.07,gap=.02,edge=.02,rough=.006,tilt=.006,depth=.07,chips=3,tone=np.array(TILE)*.60*(1-.9*float(sm(17.6,20,a))))
    end=z0+5.4;TOP=lambda q:float(TOPZ(q))
    for sx in (-1,1):               # walls of the cutting
        M=plane((sx*w,0,0),(0,0,-1),(0,1,0)) if sx<0 else plane((sx*w,0,0),(0,0,1),(0,1,0))
        for q in courses(rng,12.86,end,-.05,3.0,.36,.72,keep=lambda u,v:v<TOP(u)):
            q=q if sx>0 else shapely.affinity.scale(q,-1,1,origin=(0,0));cap(p,'near_gate','ashlar',q,M,rng,**{**K,'depth':.12})
        Mo=plane((sx*(w+.40),0,0),(0,0,1),(0,1,0)) if sx<0 else plane((sx*(w+.40),0,0),(0,0,-1),(0,1,0))      # and its back, seen from the sunken walk
        for q in courses(rng,13.05,end,-.05,3.0,.36,.72,keep=lambda u,v:v<TOP(u)):
            q=q if sx<0 else shapely.affinity.scale(q,-1,1,origin=(0,0));cap(p,'near_gate','ashlar',q,Mo,rng,**{**K,'depth':.10})
        lay(p,'near_carved',model('bal_post',1),(sx*(w+.33),-.01,13.02),euler(0,sx*.02,0),(1.42,1.36,1.42),(.42,.395,.356),21)      # the two posts the stair comes down between
        for a in np.arange(13.0,end,.62):
            v,F,t=block(rng,(.44,.24,rng.uniform(.55,.68)),7,.5,.03,.012);loose(p,'near_gate',rng,v,F,t,(sx*(w+.20),TOP(a+.3)+.02+rng.normal(0,.02),a+.3),euler(-.42,rng.normal(0,.05),rng.normal(0,.04)),STONE)
    X_,Z_=np.meshgrid(np.linspace(-w-.45,w+.45,7),np.linspace(z0-.1,end+.1,16));V=np.c_[X_.ravel(),0*X_.ravel()+GTOP-.075,Z_.ravel()];I=np.arange(len(V)).reshape(X_.shape);F=np.r_[np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel()],np.c_[I[:-1,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()]]
    p.add('near_stair','earth',V,F,V[:,[0,2]]*.5,np.array((.10,.085,.07)),1,np.tile((0.,1.,0.),(len(V),1)))      # the bed under the flags of the passage
    # the carved gate he came through (Tripo): mouldings, a chain of skulls, buttresses. It stands far enough back to hide nobody on the fight floor
    m=model('gate_arch',0);lay(p,'near_carved',m,(0,GTOP-.04,g['r']),euler(0,math.pi,0),(5.05,4.5/m[5][1],.84/m[5][2]),(.27,.25,.222),21)
    for x,y,zz,k_ in ((.52,4.36,.06,0),(.74,4.28,-.05,1),(-.30,4.46,.0,2),(-1.62,3.50,.05,1),(1.75,3.36,.05,2)):lay(p,'near_carved',model(['skull_a','skull_b','skull_c'][k_],2),(x,y,g['r']+zz),euler(rng.normal(0,.2),rng.normal(0,.5),0),.22,(.50,.43,.33),20)
def smooth_step(z,y,tr):
    pr=np.array([(z+tr+.02,y),(z+.03,y),(z+.008,y-.008),(z,y-.03),(z,y-.19)]);q=np.r_[0,np.cumsum(np.hypot(*np.diff(pr[::-1],axis=0).T))];P=pr[::-1]
    return fd(lambda u,v:np.c_[u,np.interp(v,q,P[:,1]),np.interp(v,q,P[:,0])],np.array([0,60.,-60.]))
# ==================================================================================== the dead
def bones(p):
    rng=np.random.default_rng(61);SK=['skull_a','skull_b','skull_c'];LB=['femur','tibia','humerus'];yy=euler(0,0,0)
    def tone():v=1+rng.normal(0,.13);return np.array(TB)*v*(1+rng.normal(0,.025,3))*[1,1-max(0,rng.normal(0,.04)),1-max(0,rng.normal(0,.07))]
    def put(obj,n,lv,b,u,r,y,Rl,s):a=b+math.degrees(u/r);lay(p,obj,model(n,lv),pol(a,r,y),Y(a)@Rl,s,tone(),20)
    def skull(obj,lv,b,u,r,y,s,wild=1.):n=SK[rng.integers(3)]+'_lo';put(obj,n,lv,b,u,r,y,euler(rng.normal(-.05,.10*wild),rng.normal(0,.24*wild),rng.normal(0,.09*wild)),s)
    def heads(obj,lv,b,wid,r,y,top,s=1.22,n=9,gap=.03):             # layers of skulls, each sitting in the gaps of the one below
        w,h=.150*s,.150*s;j=0
        while y+h*.92<=top+.03 and j<n:
            hf=float(np.min(wid(y+h*.8)));m=int((2*hf+.02)/w)
            if m<1:break
            sp=2*hf/m
            for i in range(m):
                u=-hf+(i+.5+(.5 if j%2 else 0))*sp
                if abs(u)>hf-.04*s or rng.random()<gap:continue
                skull(obj,lv,b,u+rng.normal(0,.008),r+.012*j+rng.normal(0,.014),y+rng.normal(0,.006),s*rng.uniform(.93,1.07))
            y+=h*.90;j+=1
        return y
    def ends(obj,lv,b,wid,r,y,top,s=1.12):                             # long bones stacked like logs: one sees their heads
        d=.082*s;j=0
        while y+d<=top:
            hf=float(np.min(wid(y+d)));m=int(2*hf/d)
            for i in range(m):
                n=LB[int(rng.choice(3,p=[.55,.2,.25]))];fl=rng.random()<.35;S=model(n,0)[5];L=S[1]*s;u=-hf+(i+.5+(.5 if j%2 else 0))*d
                if abs(u)>hf-.02 or rng.random()<.02:continue
                Rl=euler(math.pi/2 if not fl else -math.pi/2,0,0)@euler(0,rng.uniform(0,TAU),0);Rl=euler(rng.normal(0,.04),rng.normal(0,.06),0)@Rl;z=rng.normal(0,.022)
                put(obj,n,lv,b,u,r+(L if not fl else 0)+z,y+d/2+rng.normal(0,.004),Rl,s)
            y+=d*.88;j+=1
        return y
    def stand(obj,lv,b,wid,r,y,s=1.12):                                # long bones on end, leaning on each other
        hf=float(np.min(wid(y+.4)))
        for k in range(2):
            u=-hf+.03;lean=rng.normal(0,.10)
            while u<hf-.03:
                n=LB[int(rng.choice(3,p=[.5,.3,.2]))];fl=rng.random()<.5;L=model(n,0)[5][1]*s*rng.uniform(.95,1.04);lean=.75*lean+rng.normal(0,.07);ln=float(np.clip(lean,-.3,.3));ln=ln if abs(u+math.sin(ln)*L)<hf else -ln*.4
                Rl=euler(rng.normal(-.03,.04),0,-ln)@euler(math.pi if fl else 0,rng.uniform(0,TAU),0);put(obj,n,lv,b,u+(math.sin(ln)*L if fl else 0),r+.10*k+rng.normal(0,.014),y+(math.cos(ln)*L if fl else 0),Rl,s);u+=rng.uniform(.062,.084)*s
        return y+.44*s
    def row(kind,obj,lv,b,wid,r,y,top,full=1.):
        if kind=='S':heads(obj,lv,b,wid,r+.10,y,top)
        elif kind=='E':
            t=ends(obj,lv+1,b,wid,r+.02,y,top-.17);heads(obj,lv,b,wid,r+.11,t-.01,top,n=1,gap=.12)
        elif kind=='U':t=stand(obj,lv+1,b,wid,r+.06,y);heads(obj,lv,b,wid,r+.12,t-.05,top+.03,n=1,gap=.10)
    for b in BAYS:
        q=BAY[b];side='left' if b<-50 else 'right' if b>50 else 'far';O='bones_'+side;half=rad(8.0)*FR;x=[-half+.31,-half*.36-.12,-half*.36+.12,half*.36-.12,half*.36+.12,half-.31];kd=q.get('kind')
        for i,k in enumerate(q['low']):
            if k=='-':continue
            c=(x[2*i]+x[2*i+1])/2;hf=(x[2*i+1]-x[2*i])/2;row(k,O+'_low',2,b+math.degrees(c/FR),lambda y,hf=hf:hf,12.84,.235,1.06)
        ys=[OPEN['base'],*SHELF];tops=[SHELF[0]-.09,SHELF[1]-.09,SHELF[2]-.09,5.0]
        if kd=='shrine':heads(O,2,b,lambda y:hw(y,*OP(0))-.08,WR+.30,1.285,5.42,n=40,gap=.012);continue
        for i,k in enumerate(q['rows']):
            if k=='-' or ys[i]>HT(b)-.6:continue
            wid=lambda y:hw(y)-.07;lv=2 if i==0 else 3
            if kd=='fallen' and i:                       # only the left half still holds
                hh=lambda y:.62;bb=b-3.6
                if i<3:row(k,O,lv,bb,hh,WR+.06,ys[i],tops[i]);continue
                row('E',O,lv,bb,hh,WR+.06,ys[i],ys[i]+.5);continue
            if kd=='root' and i==1:heads(O,2,b,lambda y:hw(y)-.07,WR+.12,ys[1],ys[2]+.35,n=3,gap=.35);continue
            if i==3:
                t=dict(S=lambda:heads(O,3,b,wid,WR+.16,ys[3],4.95,n=9),E=lambda:heads(O,3,b,wid,WR+.16,ends(O,3,b,wid,WR+.06,ys[3],ys[3]+.55)-.01,4.95,n=4,gap=.08),U=lambda:heads(O,3,b,wid,WR+.16,stand(O,3,b,wid,WR+.08,ys[3])-.04,4.95,n=4,gap=.08))[k]();continue
            row(k,O,lv,b,wid,WR+.06,ys[i],tops[i])
    # what has fallen: heaps by hand (bearing, r, across, up the wall, count)
    for az,r,sx,hh,n in ((-101,12.55,1.5,1.05,120),(-61,12.45,.8,.45,46),(118,12.5,1.1,.5,52),(-122,12.5,.9,.5,44),(33,12.45,.45,.18,14),(153,12.42,.7,.2,16),(-150,12.42,.8,.25,20)):
        for _ in range(n):
            u=rng.normal(0,.45)*sx;t=abs(rng.normal(0,.42));z=r-t*.75+.15;y=max(0,hh*(1-t*1.3)*math.exp(-(u/sx)**2*1.2))*rng.uniform(.6,1);z=max(z,11.35);n_=SK[rng.integers(3)] if rng.random()<.36 else LB[rng.integers(3)];a=az+math.degrees(u/z)
            if n_[0]=='s':lay(p,'bones_heaps',model(n_,2),pol(a,z,y-.01),euler(rng.normal(-.2,.45),rng.uniform(0,TAU),rng.normal(0,.5)),1.18*rng.uniform(.92,1.08),tone(),20)
            else:q=euler(0,rng.uniform(0,TAU),0)@euler(0,0,math.pi/2+rng.normal(0,.22));L=model(n_,0)[5][1]*1.12;lay(p,'bones_heaps',model(n_,2),pol(a,z,y+.045)-q@np.array([0,L/2,0]),q@euler(0,rng.uniform(0,TAU),0),1.12,tone(),20)
# ==================================================================================== the earth behind and above
TOPZ=lambda q:np.clip(1.02+(q-13.4)*.40,.95,1.95)                 # how high the walls of the passage stand
CLIFF=lambda a:1-sm(98,128,np.abs(wrap(np.asarray(a,float))))
near_=lambda a:sm(132.5,138.5,np.abs(wrap(np.asarray(a,float))))         # 1 on the camera side, where a sunken walk runs behind the balustrade: the camera sees its carved outer face
LUMP=lambda az,r:1-near_(az)*(1-sm(14.4,16.2,r))*.86
def bankY(az,r):
    az=wrap(np.asarray(az,float));q=np.ravel(az);a=np.abs(az);b=np.maximum(HT(az)-.10,PARA['y']-.10);far=1-sm(108,140,a);NE=near_(az);rs=(13.55+.17*far)*(1-NE)+13.32*NE;sl=.75-.50*far;y=b+np.clip(r-rs,0,None)*sl*(1-.035*np.clip(r-rs,0,8))+CLIFF(az)*(2.75*np.clip(r-14.25,0,1.9)-.10*np.clip(r-16.15,0,8));k=.03+1.15*sm(14.75,17.4,r)+.16*np.clip(r-17.2,0,9);return y+(k-y)*NE,rs
def ground(az,r):               # the earth as bank() lays it, with its lumps
    az=np.asarray(az,float);y,rs=bankY(az,r);x,z=np.sin(np.radians(az))*r,-np.cos(np.radians(az))*r;q=np.c_[x,y*.6,z];return y+(.42*fbm(q*.55,7,5)+.12*fbm(q*2.1,8,4))*(1+1.6*CLIFF(az))*LUMP(az,r)*sm(0,.5,r-rs)*sm(0,1.4,r-rs+.4)
def bank(p):
    az=np.unique(np.r_[np.linspace(0,360,361),np.linspace(168,192,121)]);TOP=TOPZ;k=np.linspace(0,1,44)**1.6
    def f(u,v):y,rs=bankY(u,0*u);r=rs-.12+v*(30-rs);y,_=bankY(u,r);x,z=np.sin(np.radians(u))*r,-np.cos(np.radians(u))*r;q=np.c_[x,y*.6,z];n=fbm(q*.55,7,5);m=fbm(q*2.1,8,4);g=sm(0,.5,r-rs);y=y+(.42*n+.12*m)*(1+1.6*CLIFF(u))*LUMP(u,r)*g*sm(0,1.4,r-rs+.4);w=(1-sm(1.6,3.6,np.abs(x)))*(z>0)*(1-sm(20.2,22.5,z));y=y+(np.minimum(y,TOP(z)-.02)-y)*w;return np.c_[x,y,z]
    U,V=np.meshgrid(az,k,indexing='ij');P=f(U.ravel(),V.ravel());n=len(k);I=np.arange(len(P)).reshape(len(az),n);F=np.r_[np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel()],np.c_[I[:-1,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()]]
    c=P[F].mean(1);F=F[~((np.abs(c[:,0])<GATE['w']/2+.22)&(c[:,2]>0)&(c[:,2]<20.25))];t=P[F];nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);F[nn[:,1]<0]=F[nn[:,1]<0][:,::-1];r=np.hypot(P[:,0],P[:,2]);fade=((1-(.90-.42*(1-CLIFF(U.ravel())))*sm(14.6,19.5,r))*(1-CLIFF(U.ravel())*(.26+.36*sm(8.5,12.5,P[:,1]))))[:,None];p.add('bank','earth',P,F,np.c_[U.ravel()/360*34,np.concatenate([np.r_[0,np.cumsum(np.linalg.norm(np.diff(l,axis=0),axis=1))] for l in P.reshape(len(az),n,3)])/SCALE['earth']],np.array(EARTH)*fade,5)
    U=np.linspace(-103,103,84);V=np.linspace(0,1,7)          # the lip of earth that the roots hang from: closes the room above the arches, outside r 12
    def lip(u,v,s):R_=15.7-(3.35+.35*fbm(np.c_[u*.09,0*u,0*u],5,2))*v*(1-sm(88,103,np.abs(u)))-.4*v;q=np.c_[np.sin(np.radians(u))*R_,0*u,-np.cos(np.radians(u))*R_];return q+np.c_[0*u,11.75-.55*v+s*(.10+.45*(1-v)**.7)+.5*fbm(q*.8,6,4)*(1-.2*s),0*u]
    for s_ in (-1,1):sheet(p,'bank','earth',lambda u,v,s_=s_:lip(u,v,s_),U,V,np.array(EARTH)*.16,(0,s_*60,0),um=.24)
    for a0,a1 in ((126.5,138.5),(221.5,233.5)):          # closes the gap behind the low wall and the broken ends of the round one
        sheet(p,'bank','earth',lambda u,v:(lambda R_,y:np.c_[np.sin(np.radians(u))*R_,.1+(y-.1)*v,-np.cos(np.radians(u))*R_])(bankY(u,0*u)[1]+.02,bankY(u,bankY(u,0*u)[1]+.3)[0]),np.linspace(a0,a1,40),np.linspace(0,1,4),np.array(EARTH)*.6,(0,1,0),um=.24)
    rng=np.random.default_rng(71)
    for i in range(230):                # stones in the earth, thickest along the torn edge of the wall
        a=rng.uniform(-180,180);r=float(bankY(a,0)[1])+abs(rng.normal(0,1.0))+.08
        if abs(wrap(a-180))<9 and r<20.5:continue
        y=float(bankY(a,r)[0]);s=rng.uniform(.14,.46)*(1.25 if abs(a)<115 else .85);v,F,t=block(rng,(s,s*rng.uniform(.5,.9),s*rng.uniform(.6,1.1)),6,1.0,.05,.03);loose(p,'bank_stones',rng,v,F,t,pol(a,r,y+s*.10),euler(rng.normal(0,.3),rng.uniform(0,TAU),rng.normal(0,.3)),np.array(STONE)*.8*(1-(.90-.42*(1-float(CLIFF(a))))*sm(14.6,18,r))*(1-.66*float(CLIFF(a))))
# ==== bones that the earth gives back
def earthbones(p):
    rng=np.random.default_rng(73);walkbones(p,np.random.default_rng(74));SK=['skull_a','skull_b','skull_c'];LB=['femur','tibia','humerus'];C=[(rng.uniform(-180,180),rng.uniform(.3,2.4)) for _ in range(34)]
    for i in range(330):
        c=C[rng.integers(len(C))];a=c[0]+rng.normal(0,3.6);
        if CLIFF(a)>.35:continue
        rs=float(bankY(a,0)[1]);r=rs+max(.15,c[1]+rng.normal(0,.45))
        if near_(a)>.5 or r>17.5:continue
        y=float(bankY(a,r)[0]);t=np.array(TB)*(.86+rng.normal(0,.10))*(1-.97*sm(13.9,15.6,r));y+=.02
        if rng.random()<.42:lay(p,'bank_bones',model(SK[rng.integers(3)],2),pol(a,r,y-rng.uniform(.0,.08)),euler(rng.normal(-.1,.5),rng.uniform(0,TAU),rng.normal(0,.5)),1.2*rng.uniform(.9,1.08),t,20)
        else:lay(p,'bank_bones',model(LB[rng.integers(3)],2),pol(a,r,y-rng.uniform(.02,.14)),euler(0,rng.uniform(0,TAU),0)@euler(0,0,rng.normal(1.25,.35)),1.12,t,20)
def walkbones(p,rng):
    SK=['skull_a','skull_b','skull_c'];LB=['femur','tibia','humerus']
    for a0,r0,sa,sr,n,h in WALKB:
        for _ in range(n):
            a=a0+rng.normal(0,sa);r=float(np.clip(r0+rng.normal(0,sr),13.62,18));y=float(ground(np.array([a]),np.array([r]))[0])+h*max(0,1-abs(a-a0)/(2.2*sa))*rng.uniform(0,1);t=np.array(TB)*(.82+rng.normal(0,.10))*(1-.9*sm(15.6,18.5,r))
            if rng.random()<.5:lay(p,'bank_bones',model(SK[rng.integers(3)],2),pol(a,r,y-rng.uniform(-.01,.07)),euler(rng.normal(-.12,.4),(math.pi if rng.random()<.6 else 0)+rng.normal(0,.8),rng.normal(0,.4)),1.22*rng.uniform(.9,1.08),t,20)
            else:lay(p,'bank_bones',model(LB[rng.integers(3)],2),pol(a,r,y+.035),euler(0,rng.uniform(0,TAU),0)@euler(0,0,math.pi/2+rng.normal(0,.16)),1.12,t,20)
WALKB=[(141,14.7,1.6,.28,16,.16),(150,15.0,1.8,.35,18,.22),(159,14.9,1.5,.3,14,.14),(167,14.7,1.3,.35,12,.12),(-139,14.8,1.5,.3,14,.16),(-147,15.1,1.7,.3,18,.24),(-156,14.8,1.6,.35,15,.12),(-165,14.9,1.5,.35,14,.16),(154,14.0,8,.2,12,0),(-154,14.0,8,.2,12,0)]      # bearing, r, spread, spread, how many, how high
# ==== the rock of the camera side (Tripo): bare broken stone with flat breaks. x, z, model, width, turn, how deep it sits, how light, stretched in height, and where its foot is if not on the ground
ROCK=[(-9.9,14.7,'ledge_a',5.4,.55,.55,1,.85),(-5.5,16.7,'slabs',4.4,.25,.55,1,.85),(-13.0,15.3,'slabs',6.0,.80,.9,.85,1.0),(-8.6,17.9,'ledge_a',6.4,.30,.35,.85,1.0),(-4.4,19.4,'ledge_a',4.6,-.25,.45,.75,.95),(-8.4,20.8,'slabs',6.6,.15,.7,.65,.95),(-13.6,19.4,'cliff',6.4,.50,1.6,.65,.9),(-2.75,16.9,'slabs',1.9,1.2,.30,.95,.9),
      (-12.6,10.4,'cliff',5.4,.80,1.0,1,1.0),(-16.2,13.7,'cliff',6.6,.66,1.8,.75,1.05),(-15.9,9.2,'slabs',5.6,1.0,.8,.70,.9),(-15.5,6.6,'cliff',5.2,1.10,0,1,.95,4.7),(-16.4,3.4,'ledge_a',6.2,1.38,0,.85,1.0,7.4),(-10.86,10.65,'cliff',2.7,.78,.2,1.1,1.55,0),(-12.5,12.4,'cliff',3.8,.95,.2,1,1.45,.5),(-14.7,4.5,'ledge_a',4.2,1.75,0,1.1,1.1,7.3),(-15.1,1.9,'slabs',3.6,1.5,0,1.1,.8,7.6),(-15.6,.2,'slabs',5.0,1.5,0,.8,.8,8.3),
      (9.6,15.0,'slabs',5.2,-.50,.7,1,.85),(5.6,16.6,'ledge_a',4.8,-.20,.50,1,.85),(12.9,15.5,'ledge_a',6.4,-.75,.7,.85,1.05),(8.7,18.2,'slabs',6.2,-.35,.7,.85,.95),(4.5,19.5,'slabs',4.4,.35,.6,.75,.85),(8.6,21.0,'ledge_a',7.0,-.10,.5,.65,1.05),(13.8,19.2,'cliff',6.4,-.55,1.6,.65,.9),(2.8,17.0,'slabs',1.8,-.9,.28,.95,.9),
      (12.7,10.6,'cliff',5.4,-.80,1.9,1,1.0),(16.3,13.8,'cliff',6.6,-.70,1.8,.75,1.05),(16.0,9.4,'ledge_a',5.8,-1.0,.8,.70,1.1),(15.5,6.7,'cliff',5.2,-1.12,0,1,.95,4.7),(16.4,3.5,'slabs',6.0,-1.40,0,.85,.9,7.4),(10.86,10.62,'cliff',2.7,2.36,.2,1.1,1.6,0),(12.5,12.4,'cliff',3.8,-.65,.2,1,1.5,.5),(14.7,4.5,'ledge_a',4.2,-1.9,0,1.1,1.1,7.3),(15.1,1.9,'slabs',3.6,-1.4,0,1.1,.8,7.6),(15.6,.3,'ledge_a',5.2,-1.6,0,.8,1.3,8.3),
      (.1,21.5,'slabs',5.0,.1,.55,.60,.8,.85)]
RT=(.262,.232,.194);BONE_=(.80,.69,.52);ROOT_=(1,.90,.74)          # the stone; bones; roots, clearly lighter than the stone they cling to
# roots that creep over it, by hand: a line of points from far out toward the hall (x, z), how thick, how many side roots
CREEP=[([(-15.5,17.5),(-13.2,15.6),(-11.4,14.6),(-9.9,13.9),(-8.9,13.6)],.17,4),([(-12.0,19.8),(-9.8,18.2),(-8.0,16.8),(-7.4,15.6)],.15,4),([(-7.6,21.0),(-6.2,18.8),(-5.2,17.2),(-5.0,15.6),(-5.4,14.8)],.14,4),([(-4.6,20.8),(-3.9,19.0),(-3.5,17.4),(-3.1,15.7)],.10,3),([(-16.8,13.2),(-14.2,12.4),(-12.2,12.0),(-10.8,12.2)],.16,4),([(-16.4,9.4),(-14.6,8.6),(-13.5,8.6),(-13.3,9.6)],.13,3),([(-17.0,5.4),(-15.2,5.2),(-14.4,5.8)],.12,3),
       ([(15.8,17.8),(13.6,15.9),(11.6,14.9),(9.8,14.4),(8.6,13.9)],.16,4),([(11.6,20.4),(9.6,18.6),(8.0,17.2),(6.9,15.9)],.15,4),([(7.2,21.4),(6.0,19.2),(5.4,17.4),(4.6,15.8),(4.7,15.0)],.13,4),([(17.0,13.4),(14.4,12.6),(12.4,12.2),(10.9,12.4)],.17,4),([(16.6,9.6),(14.8,8.8),(13.6,8.8),(13.4,9.8)],.12,3),([(17.0,5.6),(15.2,5.3),(14.4,6.0)],.12,3),([(3.6,20.6),(3.2,18.6),(3.0,16.6),(3.3,15.4)],.09,3)]
def rocks(p):
    from embreex import rtcore_scene as rs
    from embreex.mesh_construction import TriangleMesh
    rng=np.random.default_rng(91);sc=rs.EmbreeScene()
    for x,z,n,w,ry,sink,t,sy,*foot in ROCK:
        a=math.degrees(math.atan2(x,-z));r=math.hypot(x,z);y=foot[0] if foot else float(ground(np.array([a]),np.array([r]))[0])
        m=model(n,1 if t>.7 else 2);lay(p,'rocks',m,(x,y-sink,z),euler(0,ry,0),(w,w*sy,w),np.array(RT)*t,23);q=(m[0]*[w,w*sy,w])@euler(0,ry,0).T+[x,y-sink,z];TriangleMesh(sc,q.astype(np.float32),m[3].astype(np.int32))
    def top(x,z):                       # what lies uppermost here: rock or earth, and how steep it is
        x,z=np.atleast_1d(np.asarray(x,float)),np.atleast_1d(np.asarray(z,float));h=lambda x,z:np.maximum(16-sc.run(np.c_[x,0*x+16,z].astype(np.float32),np.tile(np.float32([0,-1,0]),(len(x),1)),query='DISTANCE',dists=np.full(len(x),40,np.float32)),ground(np.degrees(np.arctan2(x,-z)),np.hypot(x,z)));y=h(x,z);e=.10;return y,np.hypot(h(x+e,z)-h(x-e,z),h(x,z+e)-h(x,z-e))/(2*e)
    def creep(line,r0,r1,kids):          # it follows the stone: lies on the flats, hangs over the breaks, a little sunk in
        L=np.asarray(line,float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))];u=np.linspace(0,s[-1],max(6,int(s[-1]/.32)));from scipy.interpolate import CubicSpline
        q=CubicSpline(s,L)(u);sd=int(rng.integers(1<<20));q=q+np.stack([fbm(np.c_[q*.9,0*u],sd+k,3) for k in range(2)],1)*.42*sm(0,.8,u)[:,None];y,_=top(q[:,0],q[:,1]);k=u/u[-1];r=r0+(r1-r0)*k**.8;y=np.maximum(y,np.convolve(np.pad(y,1,'edge'),[.3,.4,.3],'valid'))+r*.45;X=tube(p,'roots_creep',np.c_[q[:,0],y,q[:,1]],r0,r1,rng,10 if r0>.08 else 6,.11,np.array(ROOT_)*(1-.45*sm(17,21,np.hypot(*L[0]))),.04)
        for _ in range(kids):
            i=int(len(u)*rng.uniform(.12,.82));d=q[min(i+1,len(u)-1)]-q[i];d/=max(np.hypot(*d),1e-6);w=rng.choice([-1,1])*rng.uniform(.5,1.15);c,s_=math.cos(w),math.sin(w);d=np.array([c*d[0]-s_*d[1],s_*d[0]+c*d[1]]);l=rng.uniform(.9,2.4);e=q[i];b=[e,e+d*l*.5,e+d*l+rng.normal(0,.2,2)]
            if min(abs(v[0]) for v in b)<1.95 or min(np.hypot(*v) for v in b)<13.75:continue
            creep(b,r[i]*.55,.012,1 if r[i]>.10 else 0)
    for l,r,k in CREEP:creep(l,r,.03,k)
    SK=['skull_a','skull_b','skull_c'];LB=['femur','tibia','humerus'];n=0
    for _ in range(4000):                 # what the earth gave back lies on the flats of the rock and in its steps, never on a slope
        if n>230:break
        a=rng.uniform(98,172)*rng.choice([-1,1]);r=rng.uniform(14.6,20.5);x,z=np.sin(rad(a))*r,-np.cos(rad(a))*r
        if abs(x)<2.0:continue
        y,g=top(x,z);y,g=float(y[0]),float(g[0]);f=float(fbm(np.array([[x*.5,0,z*.5]]),5,3)[0])
        if g>.45 or f<.02:continue
        n+=1;t=np.array(BONE_)*(1+rng.normal(0,.12))*(1-.45*sm(17,20.5,r))
        if rng.random()<.42:lay(p,'rock_bones',model(SK[rng.integers(3)],2),(x,y-rng.uniform(0,.05),z),euler(rng.normal(-.1,.35),rng.normal(0,1.1),rng.normal(0,.35)),1.3*rng.uniform(.9,1.08),t,20)
        else:lay(p,'rock_bones',model(LB[rng.integers(3)],2),(x,y+.03,z),euler(0,rng.uniform(0,TAU),0)@euler(0,0,math.pi/2+rng.normal(0,.12)),1.2,t,20)
    n=0
    for _ in range(3000):                 # splinters of the same stone at the foot of the breaks
        if n>130:break
        a=rng.uniform(118,171)*rng.choice([-1,1]);r=rng.uniform(14.7,19.5);x,z=np.sin(rad(a))*r,-np.cos(rad(a))*r
        if abs(x)<2.0:continue
        y,g=top(x,z);y,g=float(y[0]),float(g[0])
        if g>.5:continue
        n+=1;s_=rng.uniform(.10,.34);v,F,t=block(rng,(s_,s_*rng.uniform(.4,.8),s_*rng.uniform(.6,1.1)),5,1.0,.04,.02);loose(p,'rock_rubble',rng,v,F,t,(x,y+s_*.12,z),euler(rng.normal(0,.3),rng.uniform(0,TAU),rng.normal(0,.3)),np.array(STONE)*.62*(1-.45*sm(17,20,r)))
    import json as J_                  # flat places for lamps, for whoever dresses it (place.mjs): only printed
    if os.environ.get('SPOTS'):
        for a in [*range(-172,-120,4),*range(-120,-91,2),*range(92,120,2),*range(120,174,4)]:
            l=[]
            for r in np.arange(14.4,20,.4):
                x,z=np.sin(rad(a))*r,-np.cos(rad(a))*r;y,g=top([x,x+.12,x-.12,x,x],[z,z,z,z+.12,z-.12])
                if np.ptp(y)<.08 and abs(x)>2.2:l.append(f'{r:.1f}:{y.mean():.2f}')
            print(a,' '.join(l))
# ==================================================================================== roots and what is left of the ribs
def tube(p,obj,pts,r0,r1,rng,sides=9,step=.13,C=(1,1,1),wig=.07):       # a root along a line of points: knotty, oval, thinning
    pts=np.asarray(pts,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))];from_=np.linspace(0,s[-1],max(5,int(s[-1]/step)))
    from scipy.interpolate import CubicSpline
    X=CubicSpline(s,pts)(from_) if len(pts)>2 else np.c_[[np.interp(from_,s,pts[:,i]) for i in range(3)]].T;sd=int(rng.integers(1<<20));X=X+np.stack([fbm(X*1.6,sd+k,2) for k in range(3)],1)*wig*sm(0,.4,from_)[:,None]
    t=np.gradient(X,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);n=np.cross(t[0],[.3,.2,1.]);n/=np.linalg.norm(n);Ns=[]
    for i in range(len(X)):n=n-t[i]*(n@t[i]);n/=np.linalg.norm(n);Ns.append(n)
    Ns=np.array(Ns);B=np.cross(t,Ns);a=np.linspace(0,TAU,sides+1);k=from_/from_[-1];rr=r0+(r1-r0)*k**.8;rr=rr*(.10+.90*sm(0,1.2,from_)) if r0>.06 else rr;V=[];N=[];tw=rng.uniform(-1.4,1.4)
    for i in range(len(X)):
        aa=a+tw*k[i]*3;d=np.cos(aa)[:,None]*Ns[i]+np.sin(aa)[:,None]*B[i]*.82;q=X[i]+d*rr[i];g=1+.42*fbm(np.c_[np.cos(a)*1.7,np.sin(a)*1.7,0*a+from_[i]*1.1],sd+5,3)+.22*noise(np.c_[np.cos(a)*.5,np.sin(a)*.5,0*a+from_[i]*3.3],sd+6);V.append(X[i]+d*(rr[i]*g)[:,None])
    V=np.concatenate(V);m=sides+1;I=np.arange(len(V)).reshape(len(X),m);F=np.r_[np.c_[I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel()],np.c_[I[:-1,:-1].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel()]]
    tt=V[F];nn=np.cross(tt[:,1]-tt[:,0],tt[:,2]-tt[:,0]);c=np.repeat(X,m,0);s_=((nn)*(tt[:,0]-c[F[:,0]])).sum()
    if s_<0:F=F[:,::-1];nn=-nn
    vn=np.zeros_like(V);[np.add.at(vn,F[:,i],nn) for i in range(3)];j=I[:,0];l=I[:,-1];w=vn[j]+vn[l];vn[j]=vn[l]=w;vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-9)
    rep=max(1,round(TAU*(r0+r1)/2/.32));p.add(obj,'bark',V,F,np.c_[np.tile(a/TAU*rep*.32,len(X)),np.repeat(from_*.55,m)]+rng.random(2)*3,np.array(C)*(1+rng.normal(0,.12)),6,vn);return X
def roots(p):
    rng=np.random.default_rng(83);col=(.30,.245,.195)
    def drape(az,r0,n=3,fall=1.,wid=2.2,obj=None):    # comes out of the earth, bends over the edge of the wall and hangs down its face
        top=float(HT(az));o=obj or 'roots_'+('left' if az<-50 else 'right' if az>50 else 'far')
        d=rng.uniform(-3,3);P=[pol(az+d*2.6,16.6+rng.random(),float(bankY(az+d*2.6,17)[0])-.75),pol(az+d*1.6,15.7,float(bankY(az+d*1.6,15.7)[0])+.02),pol(az+d*.6,14.9,float(bankY(az+d*.6,14.9)[0])+.16),pol(az+d*.3,14.35,top+.10),pol(az,13.52,top-.20)]
        X=tube(p,o,P,r0*1.25,r0*.8,rng,11,.14,col,.20);e=X[-1]
        for i in range(n):
            u=rng.normal(0,.5)*wid;L=fall*rng.uniform(.5,1.15)*max(top-1.5,1.);a=az+math.degrees(u*.35/13.5);Q=[X[-3],e];y=e[1];k=4
            for j in range(1,k+1):
                f=j/k;Q.append(pol(az+math.degrees(u*f**.8/13.5)+rng.normal(0,.35),13.40-.16*math.sin(f*3)+rng.normal(0,.05)-(.12 if f==1 else 0),y-L*f))
            Z=tube(p,o,Q,r0*rng.uniform(.45,.75),.012,rng,8,.13,col)
            for _ in range(rng.integers(1,4)):       # hair roots
                z=Z[int(len(Z)*rng.uniform(.3,.85))];w=rng.normal(0,.35,3)*[1,0,1];d_=-z/np.hypot(z[0],z[2])*[1,0,1];tube(p,o,[z,z+w*.4+[0,-.25,0]+d_*.05,z+w*.8+[0,-.65-rng.random()*.5,0]+d_*.10],.018,.005,rng,5,.12,col)
    for az,r,n,f,wd in ((-98,.20,5,.95,2.6),(-84,.10,3,.6,1.8),(-71,.13,3,.7,1.6),(-61,.24,6,1.05,2.8),(-47,.12,3,.6,1.8),(-33,.09,2,.55,1.5),(-14,.10,3,.42,1.6),(9,.08,2,.38,1.4),(27,.13,3,.62,1.8),(44,.10,3,.55,1.7),(58,.17,4,.8,2.3),(73,.12,3,.6,1.7),(91,.19,5,.8,2.4),(104,.14,4,.85,2.0),(116,.12,3,.8,1.8),(-114,.15,4,.85,2.0),(-90,.16,5,.7,2.4),(-66,.17,5,.8,2.6),(-41,.14,4,.5,2.0),(-24,.13,4,.45,2.2),(-4,.09,3,.35,1.8),(16,.12,4,.5,2.0),(36,.12,4,.5,2.0),(50,.15,5,.6,2.2),(66,.13,4,.7,2.0),(82,.16,5,.7,2.4),(98,.16,5,.8,2.2)):drape(az,r,n,f,wd)
    big=lambda n,lv,az,r,y,rot,s,t=1.:lay(p,'roots_great',model(n,lv),pol(az,r,y),Y(az)@rot,s,np.array((.34,.285,.235))*t,22)
    # the great ones (Tripo): a claw through the wall of the left bay, hanging bundles between the piers, thick limbs lying on the edge
    big('root_claw',0,-60,13.62,3.05,euler(-.10,0,.08),3.5);big('root_claw',1,101,13.75,3.0,euler(-.08,.5,-.05),3.0);big('root_claw',1,-117,13.6,1.2,euler(-.05,-.4,.1),2.6)
    for az,y,s in ((-90,2.9,3.7),(-37,4.05,2.7),(17,4.3,2.3),(52,3.6,3.0),(79,4.15,2.5)):big('root_hang',1,az,13.55,y,euler(-.04,rng.uniform(-.6,.6),rng.normal(0,.05)),s)
    for az,r,s,ry,fl in ((-74,15.3,4.2,.5,.10),(-21,15.4,3.9,-.6,.06),(35,15.3,4.2,.4,.12),(66,15.3,4.0,-.5,.08),(108,15.2,4.2,.5,.0),(-104,15.2,4.4,-.4,.02),(3,15.6,3.6,.7,.10),(-45,15.5,3.8,-.3,.1),(90,15.3,4.0,.2,.05)):big('root_long',1,az,r,float(bankY(az,r)[0])-s*.22,euler(0,-math.pi/2+ry,0)@euler(0,0,fl+.16),s)
    for x,y,zz,s_,t_,q in ((-1.0,3.86,.10,2.7,.5,.28),(1.35,3.70,-.05,2.3,2.7,-.30)):lay(p,'roots_great',model('root_long',2),(x,y,GATE['r']+zz),euler(0,t_,q),s_,np.array((.30,.245,.20)),22)      # roots over its back
    # the canopy: what hangs down from the lip between the piers and in front of the arches (bearing, r, thickness, how far down, threads)
    for az,r,t0,y1,n in ((-99,13.3,.10,4.6,5),(-93,13.6,.15,5.6,5),(-85,12.9,.08,6.6,4),(-78,13.7,.17,5.0,6),(-72,12.7,.09,6.9,4),(-64,13.4,.14,5.3,6),(-57,13.8,.18,4.9,6),(-50,12.7,.08,7.2,3),(-43,13.5,.13,6.1,5),(-36,13.8,.12,6.4,4),(-29,12.7,.08,7.1,4),(-23,13.6,.12,6.3,5),(-15,13.8,.10,6.7,4),(-8,12.7,.07,7.4,3),(4,13.7,.11,7.0,4),(11,12.7,.08,7.2,3),(18,13.6,.13,6.3,5),(25,13.8,.11,6.2,4),(32,12.7,.09,6.9,4),(39,13.5,.14,5.8,6),(47,13.8,.15,5.6,5),(53,12.8,.08,6.9,4),(59,13.6,.17,5.2,6),(66,13.3,.11,6.2,5),(73,12.7,.09,6.8,4),(79,13.7,.16,5.2,6),(87,13.0,.10,6.1,5),(94,13.6,.15,5.0,5),(100,13.3,.10,4.8,5)):
        o='roots_canopy';T=np.array(col)*1.15;P=[pol(az+rng.normal(0,2.5),min(r+1.6,15.),11.9),pol(az+rng.normal(0,1.2),r+.4,11.2)]+[pol(az+rng.normal(0,.9),r+rng.normal(0,.12),y) for y in np.linspace(10.4,y1,4)];X=tube(p,o,P,t0*1.25,.015,rng,7,.26,T,.22)
        for _ in range(int(n*1.7)):z=X[int(len(X)*rng.uniform(.15,.75))];w=rng.normal(0,.42,3)*[1,0,1];l=rng.uniform(.9,2.6);Q=[z,z+w*.5+[0,-l*.25,0],z+w*1.0+[0,-l*.6,0],z+w*1.1+rng.normal(0,.12,3)-[0,l,0]];Q=[q*[k,1,k] for q in Q for k in (max(1,12.25/np.hypot(q[0],q[2])),)];tube(p,o,Q,t0*rng.uniform(.25,.5),.006,rng,5,.24,T,.12)
    for a0,a1,y0,ym,y1,t in ((-104,-62,10.4,6.9,9.8,.21),(-74,-33,9.8,7.5,10.2,.15),(-38,-6,10.0,8.0,9.6,.12),(20,60,9.8,7.6,10.0,.16),(56,102,9.8,6.8,10.2,.20)):          # thick limbs slung across the arches
        tube(p,'roots_canopy',[pol(a0-3,14.9,y0+.8),pol(a0+2,13.3,y0-.3),*[pol(a0+(a1-a0)*f,12.75+.2*math.sin(f*9),ym+(y0-ym)*abs(2*f-1)**1.7) for f in (.2,.4,.6,.8)],pol(a1-2,13.3,y1-.3),pol(a1+3,14.9,y1+.8)],t,t*.6,rng,9,.24,np.array(col)*.8,.35)
    for az,y,s,lv in ((-88,5.6,5.2,1),(-67,6.0,4.6,1),(-46,6.2,4.4,1),(-25,6.4,4.0,2),(-3,6.6,3.8,2),(21,6.3,4.2,2),(43,6.1,4.4,1),(63,5.7,5.0,1),(84,5.5,5.4,1)):big('root_hang',lv,az,13.95,y,euler(-.06,rng.uniform(-.6,.6),rng.normal(0,.06)),s,.95)
    for az,s,y,sx in ((-83,4.2,6.55,1),(-58,3.7,7.05,-1),(-31,3.3,7.45,1),(-7,2.9,7.85,-1),(20,3.2,7.55,1),(43,3.6,7.15,-1),(68,4.0,6.75,1),(91,4.3,6.35,-1)):          # the curtains (Tripo): they hang from the lip in front of the arches
        m=model('root_curtain',1);k=np.array([sx*s,s,s]);P,N,U,F,a,z=m;lay(p,'roots_curtain',(P,N,U,F if sx>0 else F[:,::-1],a,z),pol(az,12.95,y),Y(az)@euler(-.05,rng.normal(0,.10),rng.normal(0,.03)),k,np.array((.34,.285,.235))*.9,22)
    # what breaks through the floor at its edge: flush with the tiles inside the fight, thick outside
    for az,t,sd in ((-104,.10,1),(-82,.07,-1),(-60,.12,1),(-33,.06,-1),(26,.06,1),(57,.08,-1),(84,.10,1),(103,.09,-1),(124,.10,1),(-126,.09,-1),(150,.07,1),(-153,.07,-1)):
        for j in range(3):
            d=sd*(j*3.2-2)+rng.normal(0,1.2);l=[1,.72,.55][j];q=t*[1,.7,.5][j];tube(p,'roots_floor',[pol(az+d*.05,13.1,.42 if abs(az)<128 else .20),pol(az+d*.25,12.55,.07),pol(az+d*.6+sd,11.9,.012),pol(az+d*1.1-sd*.6,11.1,-.040-q*.3),pol(az+d*1.7+sd*.8,11.1-1.1*l,-.045-q*.15),pol(az+d*2.4,11.1-2.1*l,-.075)],q,.012,rng,7,.17,np.array(col)*1.1,.018)
    # camera side: sprawls (Tripo) that creep down over the bank to the low wall, every one bent to the ground it lies on (bearing and r of its knot, width, turn, mirrored)
    for az,r,w,ry,sx in ():          # none now: single roots creep over the rock instead (CREEP)
        P,N,U,F,a,z=model('root_sprawl',1);X=P*[sx*w,w,w];X[:,2]-=X[:,2].min()+.12*w;q=(X@euler(0,ry,0).T)@Y(az).T;c=pol(az,r);q[:,[0,2]]+=c[[0,2]];R_=np.hypot(q[:,0],q[:,2]);b=np.degrees(np.arctan2(q[:,0],-q[:,2]));rim=13.62;h=X[:,1]
        on=np.maximum(R_,rim);gy=ground(b,on);gy=np.where(R_<rim,np.maximum(np.where(R_>12.72,PARA['y'],.98-1.6*(12.72-R_)),0.),gy);e=.05;sl=(ground(b,on+e)-ground(b,on))/e;q[:,1]=gy+h-.045*w*.35;n=(N*[sx,1,1])@euler(0,ry,0).T@Y(az).T;k=np.where(R_<rim,0,sl);n=np.c_[n[:,0]-k*np.sin(np.radians(b))*n[:,1],n[:,1],n[:,2]+k*np.cos(np.radians(b))*n[:,1]];n/=np.linalg.norm(n,axis=1,keepdims=True)
        keep=(R_[F]>12.35).all(1)&(np.abs(np.abs(b[F])-180)>8.4).all(1);p.add('roots_near','root',q,(F if sx>0 else F[:,::-1])[keep],U,np.array((.30,.25,.205))*(1-.93*sm(14.4,17.6,R_))[:,None],22,n)
def ribs(p):
    rng=np.random.default_rng(91);PR=smooth_prof([(-.20,-.16),(-.20,.02),(-.14,.07),(-.09,.05),(-.055,.17),(.055,.17),(.09,.05),(.14,.07),(.20,.02),(.20,-.16)],1)
    for q,L in {-110:.5,-90:.9,-70:1.7,-50:2.6,-30:1.5,-10:2.7,10:2.2,30:2.7,50:1.2,70:2.4,90:.7,110:.6}.items():
        rr=4.;th=np.linspace(.25,.95,28);c=12.92-rr*math.cos(.25);P=np.array([pol(q,c+rr*math.cos(t),PH(q)+.22+rr*(math.sin(t)-math.sin(.25))) for t in th]);side=np.array([math.cos(rad(q)),0,math.sin(rad(q))]);M=sweep(P,side,PR);Q=M(np.array([[.3,M.W/2]]))
        inn=(Q[1][0]@pol(q,1.))<0;M=M if inn else sweep(P,-side,PR);L=min(L,M.L-.02);e=np.r_[np.arange(0,L-.12,.44),L]
        for i in range(len(e)-1):
            last=i==len(e)-2;g=box(e[i],0,e[i+1],M.W)
            if last:g=max(polys(Polygon([(e[i],0),(e[i+1]-rng.uniform(0,.2),0),(e[i+1],M.W*.4),(e[i+1]-rng.uniform(.05,.25),M.W*.75),(e[i+1]-rng.uniform(0,.2),M.W),(e[i],M.W)]).buffer(0)),key=lambda t:t.area)
            cap(p,'ribs','ashlar',g,M,rng,h=.06,edge=.012,rough=.005,depth=.05,chips=2,tone=STONE)
        k=L-.13;v,F,t=block(rng,(.34,.40,.30),8,1.8,.05,.03);n=int(np.interp(k,[0,M.L],[0,len(P)-1]));loose(p,'ribs',rng,v,F,np.ones(len(v)),P[n]*[1.004,1,1.004],Y(q)@euler(-th[n],0,0),STONE)
    for b,(lf,rt) in ARCH.items():          # the wall arches from pier to pier, black earth and roots behind them
        for sx,k in ((-1,lf),(1,rt)):
            q=b+sx*10;h=PH(q)+.13;H=8.62;w=13.42*math.sin(rad(10))-.24;ro=2.75;T=math.acos(1-w/ro);ph=np.linspace(0,T,26);f=(H-h)/(ro*math.sin(T));Pp=np.array([pol(q-sx*math.degrees((ro-ro*math.cos(t)+.24)/13.42),13.42,h+ro*math.sin(t)*f) for t in ph]);nr=-pol(q,1.);t0=np.gradient(Pp,axis=0);sd=np.cross(t0,nr);sd/=np.linalg.norm(sd,axis=1,keepdims=True);M=sweep(Pp,sd,PR*.95);Q=M(np.array([[.2,M.W/2]]))
            if Q[1][0]@nr<0:M=sweep(Pp,-sd,PR*.95)
            l=(M.L-.015)*k;e=np.linspace(0,l,max(2,int(round(l/.42))+1))
            for i in range(len(e)-1):
                g=box(e[i],0,e[i+1],M.W)
                if k<1 and i==len(e)-2:g=max(polys(Polygon([(e[i],0),(e[i+1]-rng.uniform(0,.25),0),(e[i+1],M.W*.5),(e[i+1]-rng.uniform(.1,.3),M.W),(e[i],M.W)]).buffer(0)),key=lambda t:t.area)
                cap(p,'ribs','ashlar',g,M,rng,h=.06,edge=.012,rough=.005,depth=.10,chips=3,tone=STONE)
            n=int(k*25);v,F,t=block(rng,(.36,.40,.30) if k<1 else (.34,.62,.34),8,1.6 if k<1 else .3,.04,.03);loose(p,'ribs',rng,v,F,np.ones(len(v)),(Pp[n]-[0,.10,0] if k<1 else Pp[-1]+[0,-.12,0])*[1.006,1,1.006],Y(b),STONE)
# ==================================================================================== fallen blocks and dust drifts, all outside the fight
def rubble(p):
    rng=np.random.default_rng(101)
    for az,r,n,s in ((-102,12.15,16,.42),(-117,12.3,12,.40),(-63,12.25,7,.30),(121,12.3,11,.38),(95,12.3,4,.28),(147,12.3,5,.26),(-141,12.35,6,.30),(22,12.4,3,.22)):
        for i in range(n):
            z=min(12.5,r+abs(rng.normal(0,.25)));a=az+rng.normal(0,3.4);k=s*rng.uniform(.35,1.15)
            if z-k*.6<11.2:z=11.2+k*.6
            v,F,t=block(rng,(k,k*rng.uniform(.5,.8),k*rng.uniform(.6,1.1)),7,1.0,.045,.02);loose(p,'rubble',rng,v,F,t,pol(a,z,k*.24),euler(rng.normal(0,.25),rng.uniform(0,TAU),rng.normal(0,.25)),STONE)
    v,F,t=block(rng,(1.05,.085,.62),12,.5,.02,.01);loose(p,'rubble',rng,v,F,t,pol(-58,12.35,.55),Y(-58)@euler(-.95,.2,.25),STONE)       # the shelf that came down
    v,F,t=block(rng,(1.2,.085,.6),12,.5,.02,.01);loose(p,'rubble',rng,v,F,t,pol(-97,12.2,.32),Y(-97)@euler(-.5,-.3,-.18),STONE)
    for az,sx,h,L in ((-101,2.0,.62,1.35),(-121,1.7,.5,1.2),(121,1.8,.46,1.25),(-60,1.2,.26,.95),(146,1.6,.2,.9),(-146,1.8,.24,.95),(88,1.0,.14,.8),(12,1.2,.10,.7),(-34,1.1,.10,.7),(48,1.3,.11,.75)):   # earth that ran in
        def f(u,v,az=az,sx=sx,h=h,L=L):r=12.82-v*L;y=h*(1-v)**1.5*np.exp(-(u/sx)**2*1.6);q=np.c_[u*1.3,v*L*1.3,0*u+az];y=y*(1+.5*fbm(q,5,3))+.018*fbm(q*3,6,3)*(1-v)-.075*sm(.55,1,v)-.075*sm(.75,1.25,np.abs(u)/sx);a=rad(az)+u/12.4;return np.c_[r*np.sin(a),y,-r*np.cos(a)]
        sheet(p,'drifts','earth',f,np.linspace(-sx*1.35,sx*1.35,34),np.linspace(0,1,16),EARTH)
# ==================================================================================== where one may walk
def walk(p):
    d=Point(0,0).buffer(12.45,quad_segs=24);w=GATE['w']/2-.15;z1=GATE['r0']+GATE['steps']*GATE['tread'];d=d.difference(unary_union([Point(*pol(q,PIER['r'])[[0,2]]).buffer(.72) for q in PIERS])).difference(unary_union([Point(*pol(a,12.6)[[0,2]]).buffer(b) for a,b in ((-101,1.15),(-119,1.0),(121,.95),(-61,.75))]));d=max(polys(d),key=lambda q:q.area);A=d.union(box(-w,11.5,w,z1+2.6))
    pts=[ringpts(A.exterior,.7)];gx,gz=np.meshgrid(np.arange(-12,12.1,1.),np.arange(-12,17.5,1.));G=np.c_[gx.ravel(),gz.ravel()];G=G[shapely.contains_xy(A.buffer(-.3),*G.T)];pts+=[G,np.array([(x,z) for z in (GATE['r0']-.42,z1-.1) for x in np.linspace(-w+.02,w-.02,4)])];X=np.concatenate(pts);T=Delaunay(X).simplices;c=X[T].mean(1);T=T[shapely.contains_xy(A,*c.T)]
    y=np.where((np.abs(X[:,0])<w+.02)&(X[:,1]>12.3),np.clip((X[:,1]-GATE['r0']+.42)/(GATE['steps']*GATE['tread']+.32),0,1)*GTOP,0);V=np.c_[X[:,0],y,X[:,1]];n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);T[n[:,1]<0]=T[n[:,1]<0][:,::-1];p.add('walk','none',V,T,X*0,(1,1,1),0)
if __name__=='__main__':
    os.makedirs(W+'/raw',exist_ok=True)
    for a in sys.argv[1:]:
        t=time.time();p=Pile();globals()[a](p);G=p.get();np.savez(f'{W}/raw/{a}.npz',**{f'{o}|{m}|{k}':v for (o,m),d in G.items() for k,v in d.items()})
        print(a,{f'{o}|{m}':len(d['F']) for (o,m),d in G.items()},'total',sum(len(d['F']) for d in G.values()),f'{time.time()-t:.0f}s',flush=True)
