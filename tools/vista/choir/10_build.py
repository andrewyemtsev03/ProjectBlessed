# Lays every stone of the crypt. python 10_build.py <part> [..]: writes W/raw/<part>.npz. Parts: floor wall pier vault stair rubble rock
import os,sys,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from stonelib import *
import stonelib as SL,layout as LY
from layout import WR,PR,PSH,PCAP,PL1,PL2,SILL,NW,NSPR,NAPX,ND,CORN,STR2,PIERS,STUMP,LEDGE,BAYS,STEP,WIN,STAIR,PIER_NICHE,WATER,STAIR_TOP,STAIR_R1,R,KERB
W=os.environ['W'];rad=math.radians
def pol(az,r,y=0.):a=rad(az);return np.array([r*math.sin(a),y,-r*math.cos(a)])
wrap=lambda a:(a+180)%360-180
# how high the wall still stands, by bearing. Broken by hand: low where the camera looks in, the left side torn deeper than the right
HB=[-180,-172,-160,-152,-146,-141,-137,-133,-129,-126,-123,-120,-117.5,-115.5,-114.5,113,115,117.5,120,123,127,131,136,141,145,150,160,180]
HY=[.95,.9,1.15,.8,1.3,2.0,3.1,3.0,4.6,5.3,5.1,7.4,9.6,12,13,13,11,9.4,7.6,6.6,4.4,4.1,3.0,2.2,1.2,1.0,1.25,.95]
def HT(az):az=wrap(np.asarray(az,float));return np.interp(az,HB,HY)+.28*fbm(np.c_[np.ravel(az)*.21,0*np.ravel(az),0*np.ravel(az)],77,3).reshape(np.shape(az))*np.clip(np.interp(az,HB,HY)-.6,.2,1.6)
UAZ=lambda u:np.degrees(u/WR);AZU=lambda az:rad(az)*WR
# the wall: u = bearing in radians x WR, v = height; up from the string course it leans in as a dome
RC=6.7
def wallr(y):d=np.clip(np.asarray(y,float)-STR2,0,6.3);return WR-(RC-np.sqrt(RC*RC-d*d))
RIBAZ=[-90,-67.5,-22.5,0,22.5,45,67.5,90]
def wallP(u,v):
    a=u/WR;z=a*180/math.pi;g=np.sin(np.pi*z/22.5)**2*np.clip((v-STR2)/2.2,0,1)*.34;r=wallr(v)+g;return np.c_[r*np.sin(a),v,-r*np.cos(a)]
wallM=fd(wallP,lambda P:np.c_[-P[:,0],2.0-0*P[:,1]-P[:,1]*.25,-P[:,2]])
def ringM(prof,inward,ref=WR,c=(0,0,0)):M=revolve(c,prof,inward,ref);f=lambda A:M(np.c_[math.pi*ref-A[:,0],A[:,1]]);f.L=M.L;return f
def local(az,r=WR):              # frame of a wall niche or the window: x to the right as one looks at it, z out of the wall
    o=pol(az,r);z=-o/r;x=np.array([-z[2]*-1,0,-z[0]]);x=np.array([z[2],0,-z[0]]);return o,x,np.array([0,1.,0]),z
def hw(y,w,sp,ap):r=((w/2)**2+(ap-sp)**2)/w;return np.where(y<=sp,w/2,np.maximum(w/2-r+np.sqrt(np.maximum(r*r-(y-sp)**2,0)),0))
def lathe(pile,obj,c,prof,rng,joints,mat='ashlar',rot=0.,keepv=None,n=None,**k): # rings of stones around a vertical axis; joints: [(v0,v1,stones)]
    prof=np.asarray(prof,float);ref=max(prof[:,0].max()*.92,.05);M=revolve(c,prof,False,ref);C=TAU*ref
    for v0,v1,m in joints:
        e=np.linspace(0,C,m+1)+(rng.uniform(-.14,.14,m+1)*C/m if m>2 else 0)+rot*ref+(rng.random()*C/m if m>2 else 0);e[-1]=e[0]+C
        for i in range(m):cap(pile,obj,mat,box(e[i],v0,e[i+1],v1),M,rng,**k)
def vlen(prof):p=np.asarray(prof,float);return np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
STONE=(.555,.585,.56);DARK=(.38,.41,.39)
# ==================================================================================== floor
SUMPS=[(pol(-79,15.1),.15,1.1),(pol(47,15.2),.16,1.0),(pol(-146,14.9),.13,1.3)]
def dip(x,z):                    # the ground has sunk outside the kerb, differently everywhere
    r=np.hypot(x,z);p=np.c_[np.ravel(x)*.19,0*np.ravel(x),np.ravel(z)*.19];n=fbm(p,5,3).reshape(np.shape(x));a=np.degrees(np.arctan2(x,-z));k=np.clip((r-KERB)/2.2,0,1);s=np.clip(1-np.abs(wrap(a-STAIR['az']))/17,0,1);
    q=sum(d*np.exp(-((x-c[0])**2+(z-c[2])**2)/w**2) for c,d,w in SUMPS);return k*(.030-.070*np.clip(n*1.7+.42,0,1))*(1-.75*s)-k*q
def arc(r0,r1,a0,a1,n=9):t=np.radians(np.linspace(a0,a1,n));return Polygon(np.r_[np.c_[np.sin(t)*r0,-np.cos(t)*r0],np.c_[np.sin(t)*r1,-np.cos(t)*r1][::-1]])
def disc(r,n=128):return Point(0,0).buffer(r,quad_segs=n//4)
def floor(p):
    rng=np.random.default_rng(11);S=(.55,.58,.555);flat=dict(mat='flag',rough=.0042,rf=3.1,edge=.017,h=.058,maxh=0.,tilt=.0016,kind=0,depth=.06,gap=.017)
    def sector(q):a=np.degrees(np.arctan2(q[0],-q[1]));return 'floor_'+('ring' if math.hypot(*q)<11.6 else 'outer_'+str(int((a+180)//90)%4)) if math.hypot(*q)>6.4 else 'floor_middle'
    def lay(q,crack,outer=False,**k):
        c=q.centroid;c=(c.x,c.y);parts=[q]
        if rng.random()<crack and q.area>.25:
            x0,y0,x1,y1=q.bounds;a=rng.uniform(0,math.pi);d=np.array([math.cos(a),math.sin(a)])*1.6;o=np.array(c)+rng.normal(0,.12,2);l=LineString(jag(o-d,o+d,rng,.032)).buffer(rng.uniform(.004,.010));parts=polys(q.difference(l))
            if rng.random()<.45:
                g=max(parts,key=lambda t:t.area);o2=np.array([g.centroid.x,g.centroid.y]);d2=np.array([-d[1],d[0]]);l=LineString(jag(o2-d2*0,o2+d2,rng,.06)).buffer(.006);parts=[t for t in parts if t is not g]+polys(g.difference(l))
        sink=-abs(rng.normal(0,.0035));t=np.array(S)*(1+rng.normal(0,.12))*(1+rng.normal(0,.014,3))
        for i,g in enumerate(parts):
            kk=dict(flat);
            if outer:
                if rng.random()<.006 and not k.get('sure'):continue
                kk.update(maxh=None,tilt=.011,lift=-.010+rng.normal(0,.010),rough=.007,edge=.022,depth=.10,M=floor_(dip),gap=.024)
            else:kk.update(lift=sink-.002*i*rng.random(),M=floor_())
            M=kk.pop('M');cg=np.array(c);w=(lambda A,P,cg=cg,s=rng.uniform(.002,.008):-s*np.exp(-((A-cg)**2).sum(1)/.12)) if not outer else None
            mt=kk.pop('mat');cap(p,sector(c),mt,g,M,rng,wear=w,tone=t,chips=3,corner=.3,**kk)
    # one grid of courses runs through the whole crypt, turned against the axis; the round bands were cut into it later
    A=rad(23);rot=np.array([[math.cos(A),-math.sin(A)],[math.sin(A),math.cos(A)]]);grid=[];v=-17.
    while v<17:
        hh=rng.uniform(.80,1.18);u=-17-rng.random()
        while u<17:
            l=rng.uniform(.78,1.5);b=box(u,v,u+l,v+hh)
            if rng.random()<.10 and l>1.1:grid+=[box(u,v,u+l,v+hh*.52),box(u,v+hh*.52,u+l,v+hh)]
            else:grid.append(b)
            u+=l
        v+=hh
    grid=[Polygon(np.asarray(b.exterior.coords)@rot.T) for b in grid]
    piers=unary_union([Point(*pol(a,PR)[[0,2]]).buffer(PL1[0]+.015) for a in PIERS]);a=rad(STAIR['az']);d=np.array([math.sin(a),-math.cos(a)]);t=np.array([-d[1],d[0]]);w=STAIR['w']/2+.02;st=Polygon([d*q+t*e for q,e in ((13.72,-w),(17,-w),(17,w),(13.72,w))])
    covers=[arc(4.36+rng.uniform(-.07,.05),6.24+rng.uniform(-.05,.09),i*20-10,i*20+10,13) for i in range(18)];e=np.linspace(0,360,47);e[1:-1]+=rng.uniform(-.28,.28,45)*360/46;kerb=[arc(10.93+rng.uniform(-.10,.06),KERB+rng.uniform(-.12,.10),e[i],e[i+1]) for i in range(46)]
    CV,KB=unary_union([c.buffer(.004) for c in covers]),unary_union([c.buffer(.004) for c in kerb]);hole=Polygon(CV.interiors[0]);inner=Polygon(KB.interiors[0])
    zones=[(hole,False,.15),(inner.difference(Polygon(CV.exterior)),False,.17),(disc(WR+.02).difference(Polygon(KB.exterior)).difference(piers).difference(st),True,.30)]
    for z,o,cr in zones:
        sl=[]
        for b in grid:
            if b.intersects(z):sl+=polys(b.intersection(z),.012)
        # slivers go to the neighbour with the longest common side
        sl.sort(key=lambda q:q.area)
        while sl and sl[0].area<.11:
            q=sl.pop(0);bst=max(range(len(sl)),key=lambda i:sl[i].buffer(.004).intersection(q).area if sl[i].distance(q)<.004 else 0);m=sl[bst].buffer(.003).union(q.buffer(.003)).buffer(-.003)
            if isinstance(m,Polygon) and m.area<2.0 and sl[bst].distance(q)<.004:sl[bst]=m;sl.sort(key=lambda q:q.area)
        for q in sl:lay(q,cr,o)
    for i,g in enumerate(covers):lay(g,.16 if i%6 else 0)     # the cover slabs over the three shafts and their neighbours
    for g in kerb:lay(g,.05)
    # what lies in the joints: silt and old mortar
    a=np.linspace(0,TAU,241);r=np.r_[0,np.linspace(.5,16.6,72)];X=np.stack([np.outer(r,np.sin(a)),0*np.outer(r,a),-np.outer(r,np.cos(a))],-1);y=dip(X[...,0],X[...,2])-np.where(r<KERB,.030,.050)[:,None]+.012*fbm(X.reshape(-1,3)*2.6,3,3).reshape(X.shape[:2]);X[...,1]=np.where(r[:,None]<KERB,np.minimum(y,-.018),y)
    I=np.arange(X.shape[0]*241).reshape(-1,241);q=np.c_[I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel()];F=np.r_[q[:,[0,2,1]],q[:,[0,3,2]]];V=X.reshape(-1,3);t=V[F];F=F if np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])[:,1].sum()>0 else F[:,::-1];p.add('floor_bed','flag',V,F,V[:,[0,2]]/1.7,(.36,.35,.32),2)
# ==================================================================================== wall
def niche_surface(o,x,y,z,w,sp,ap,dep,front=lambda x:0*x,out=.6):
    U=.5*math.pi*math.sqrt((w*w/4+dep*dep)/2)
    def Pf(u,v):
        s=np.clip(u/U,-1,1)*math.pi/2;h=hw(v,w,sp,ap);d=dep*(h/(w/2))**.55;X=h*np.sign(np.sin(s))*np.abs(np.sin(s))**.82;Z=front(X)-d*np.cos(s)**.72;return o+X[:,None]*x+v[:,None]*y+Z[:,None]*z
    ctr=o+y*sp*.6+z*out;return fd(Pf,lambda P:np.c_[ctr[0]-P[:,0],(ctr[1]-P[:,1])*.6,ctr[2]-P[:,2]]),U
HOOD=[(-.115,.0),(-.11,.055),(-.07,.075),(-.035,.05),(0,.085),(.04,.105),(.085,.09),(.115,.05),(.12,-.02)]
HOODW=[(a*1.45,b*1.35) for a,b in HOOD]
def colonnette(p,obj,c,y0,y1,r,rng,tone):
    pr=[(r*1.9,0),(r*1.9,.07),(r*1.55,.10),(r*1.62,.135),(r*1.15,.175),(r*1.05,.20)];pr+=[(r,.24),(r*.97,y1-y0-.30),(r*1.0,y1-y0-.27),(r*1.22,y1-y0-.25),(r*1.02,y1-y0-.225),(r*1.25,y1-y0-.15),(r*1.95,y1-y0-.07),(r*2.0,y1-y0-.05),(r*2.0,y1-y0)];L=vlen(pr)
    lathe(p,obj,(c[0],y0,c[2]),pr,rng,[(0,L[5],1),(L[5],L[7],1),(L[7],L[14],1)],h=.045,gap=.004,edge=.006,rough=.004,rf=9,chips=2,corner=0,tone=tone,kind=1,depth=.02)
def wall(p):
    rng=np.random.default_rng(23);nich=LY.wall_niches();name=lambda az:'wall_'+('left' if az<-67.5 else 'window' if az<-22.5 else 'far' if az<22.5 else 'farright' if az<67.5 else 'right') if abs(az)<112 else 'wall_near'
    bm=dict(h=.066,gap=.0065,edge=.013,rough=.009,rf=3.2,chips=2,kind=1,depth=.05);gone={'wall_right_4x'}
    # foot of the wall: a bench with a rounded edge, broken by the stair
    ly,lo=LEDGE;wp=[(WR-lo-.03,-.42),(WR-lo-.03,.13),(WR-lo,.17),(WR-lo-.02,.21),(WR-lo-.02,ly-.05),(WR-lo+.03,ly-.008),(WR-lo+.09,ly),(WR-.24,ly+.004),(WR-.24,ly+.05),(WR-.30,ly+.08),(WR-.335,ly+.14),(WR-.31,ly+.20),(WR-.25,SILL-.02),(WR-.18,SILL),(WR+.20,SILL)];M=ringM(wp,True);wv=vlen(wp);sa=STAIR['az'];sw=math.degrees((STAIR['w']/2+.45)/WR)
    for v0,v1,l in ((0,wv[7]-.03,1.25),(wv[7]-.03,wv[-1],1.6)):
        e=split(AZU(-180),AZU(180),l,rng,.2)
        for a,b in zip(e[:-1],e[1:]):
            az=UAZ((a+b)/2)
            if abs(wrap(az-sa))<sw+1.8 or HT(az)<(.55 if v0==0 else 1.1):continue
            cap(p,name(az),'ashlar',box(a,v0,b,v1),M,rng,tone=STONE,**{**bm,'h':.055,'edge':.02,'chips':4})
    # openings
    cut=[]
    for n,az in nich:o=pointed(NW,NSPR,NAPX,SILL-.2);cut.append(Polygon(o+[AZU(az),0]))
    wo=pointed(WIN['w'],WIN['spring'],WIN['apex'],WIN['sill'],22);wcut=Polygon(line_offset(wo,.80)+[AZU(WIN['az']),0]).buffer(0);CUT=unary_union(cut+[wcut])
    # arcade storey, then the plain storey above the cornice
    U0,U1=AZU(-180),AZU(180);stand=lambda u,v:v+.12<HT(UAZ(u)) and abs(wrap(UAZ(u)-sa))>sw
    pl=[]
    for k in range(26):         # torn plaster, high up and between the niches
        az=rng.uniform(-112,112);pl.append(blob((AZU(az),rng.uniform(4.6,6.4)),rng.uniform(.8,2.3),rng.uniform(.5,1.3),rng))
    pl=unary_union(pl).intersection(box(AZU(-114),4.16,AZU(114),STR2-.05)).difference(CUT.buffer(.28))
    built=[]
    for q in polys(pl):
        g=[q]
        for _ in range(2):
            x0,y0,x1,y1=q.bounds;l=LineString(jag((rng.uniform(x0,x1),y0),(rng.uniform(x0,x1),y1),rng,.07,6)).buffer(.006);g=[r for s in g for r in polys(s.difference(l),.02)]
        for r in g:
            if HT(UAZ(r.centroid.x))>r.centroid.y:built.append(r.buffer(-.03));cap(p,name(UAZ(r.centroid.x)),'plaster',r,wallM,rng,h=.08,gap=.004,lift=.024,edge=.018,rough=.010,rf=1.3,chips=5,kind=5,depth=.05,uvrot=0,tone=(.40,.425,.41),corner=0)
    built=unary_union([b.buffer(.05) for b in built]).buffer(-.05)
    for v0,v1,hh,ww in ((SILL,CORN[0]+.05,.64,1.45),(CORN[1]-.05,STR2,.66,1.7)):
        for q in courses(rng,U0,U1,v0,v1,hh,ww,stand,CUT):
            c=q.centroid;az=UAZ(c.x);t=HT(az)-c.y;top=t<.95 and abs(az)>108;gr=np.array(STONE)*(.62 if rng.random()>.1 else .50)*(1 if abs(az)<112 else 1.3)
            if built.contains(q):continue
            cap(p,name(az),'ashlar',q,wallM,rng,tone=gr,lift=rng.normal(0,.006),**{**bm,**(dict(depth=1.0,rows=6,rough=.012) if top else {})})
    # joints behind everything
    a=np.linspace(U0,U1,420);v=np.linspace(-.3,STR2+.1,26)
    grid(p,'wall_backing','ashlar',wallM,a,v,-.036,CUT.buffer(-.02),lambda u,v:v<HT(UAZ(u))-.35 and abs(wrap(UAZ(u)-sa))>sw,(.34,.33,.31))
    # niches
    for n,az in nich:
        o,x,y,z=local(az);t=np.array(STONE)*rng.uniform(.80,.98);M,U=niche_surface(o-z*.02,x,y,z,NW,NSPR,NAPX,ND);nm=name(az)
        for q in courses(rng,-U,U,SILL-.02,NAPX-.012,.58,1.0,None,None):cap(p,nm,'ashlar',q,M,rng,h=.07,gap=.0045,edge=.010,rough=.008,chips=1,kind=1,depth=.03,tone=t*.62)
        fl=Polygon(np.r_[[[NW/2,.06]],np.c_[np.cos(np.linspace(0,math.pi,20))*NW/2,-np.sin(np.linspace(0,math.pi,20))**.8*ND],[[-NW/2,.06]]]);Q=plane(o+y*(SILL+.004),x,-z)
        cap(p,nm,'ashlar',Polygon(np.asarray(fl.exterior.coords)*[1,-1]),Q,rng,h=.07,edge=.012,rough=.006,tone=t,kind=1,uvrot=0)
        hp=pointed(NW,NSPR,NAPX,NSPR-.02,16);S=lambda A,u0=AZU(az):wallM(A+[u0,0]);line=line_offset(hp,.05);
        H=strip(S,line,HOODW);e=split(0,H.L,.55,rng,.1)
        for a,b in zip(e[:-1],e[1:]):cap(p,nm,'ashlar',box(a,0,b,H.W),H,rng,h=.045,gap=.005,edge=.009,rough=.004,rf=7,chips=2,kind=1,depth=.03,tone=t*1.18)
        for s in (-1,1):
            if n in ('wall_window_3',) and s>0:continue
            colonnette(p,nm,o+x*s*(NW/2+.15)+z*.10,SILL,NSPR,.105,rng,t*1.18)
    # cornice: the long ledge for the candles
    y0,y1,out=CORN;cp=smooth_prof([(WR+.02,y0-.12),(WR-.09,y0-.08),(WR-.14,y0),(WR-.11,y0+.03),(WR-.22,y0+.06),(WR-.37,y0+.12),(WR-.44,y0+.13),(WR-out,y0+.14),(WR-out-.01,y1-.04),(WR-out+.03,y1),(WR+.10,y1+.02)],1,.25);C=ringM(cp,True);e=split(U0,U1,1.5,rng,.2)
    for a,b in zip(e[:-1],e[1:]):
        az=UAZ((a+b)/2)
        if HT(az)<y1+.25:continue
        cap(p,name(az),'ashlar',box(a,0,b,C.L),C,rng,h=.05,gap=.012,edge=.014,rough=.006,rf=4,chips=5,kind=1,depth=.10,tone=np.array(STONE)*1.25,corner=.4)
    sp=smooth_prof([(WR+.02,STR2-.20),(WR-.03,STR2-.16),(WR-.10,STR2-.10),(WR-.20,STR2-.05),(WR-.21,STR2+.03),(WR-.03,STR2+.12),(WR+.06,STR2+.13)],1,.25);C=ringM(sp,True);e=split(U0,U1,1.0,rng,.2)
    for a,b in zip(e[:-1],e[1:]):
        az=UAZ((a+b)/2)
        if HT(az)<STR2+.4 or abs(az-WIN['az'])<math.degrees((WIN['w']/2+1.0)/WR)+1.2:continue
        cap(p,name(az),'ashlar',box(a,0,b,C.L),C,rng,h=.05,gap=.011,edge=.012,rough=.005,rf=4,chips=4,kind=1,depth=.08,tone=STONE)
    # shafts behind the piers and corbels in the middle of the bays carry the ribs of the vault
    RB=[(-.21,-.02),(-.21,.08),(-.15,.10),(-.13,.17),(-.07,.19),(-.055,.27),(0,.30),(.055,.27),(.07,.19),(.13,.17),(.15,.10),(.21,.08),(.21,-.02)]
    RB=[(a*1.45,b*1.35) for a,b in RB]
    for az in (-112.5,-67.5,-22.5,22.5,67.5,112.5,-90,0,45,90):
        half=az in (-90,0,45,90);y0=4.12 if half else SILL;top=min(12.55,float(HT(az))-.1)
        if top<y0+.5:continue
        ys=np.linspace(y0,top,60);H=strip(wallM,np.c_[np.full(60,AZU(az)),ys],RB);e=split(0,H.L,.9,rng,.1);nm='vault_ribs' if y0>STR2 else name(az)
        for a,b in zip(e[:-1],e[1:]):
            if y0+a>STR2-.25 and y0+a<STR2+.2 and not half:continue
            cap(p,'vault_wall_ribs' if y0+a>STR2 else name(az),'ashlar',box(a,0,b,H.W),H,rng,h=.052,gap=.010,edge=.013,rough=.005,rf=5,chips=3,kind=1,depth=.05,tone=STONE)
        if 0:
            o,x,y,z=local(az);lathe(p,name(az),(o+z*.03)-[0,o[1]-4.16,0],[(.03,-.0),(.10,.02),(.13,.09),(.20,.17),(.27,.24),(.30,.30),(.30,.36),(.1,.37)],rng,[(0,vlen([(.03,-.0),(.10,.02),(.13,.09),(.20,.17),(.27,.24),(.30,.30),(.30,.36),(.1,.37)])[-1],1)],h=.04,edge=.01,kind=1,tone=STONE)
    # on the wall behind every arch a second one, rising from pier to pier like the first
    for i,b in enumerate(BAYS):
        q=arch_path(2*(AZU(22.5)-.30),4.9,7.4,70);s_=vlen(q);l=s_[-1]
        for a0,a1 in {0:((0,.44),(.60,1)),4:((0,.52),(.66,1))}.get(i,((0,1),)):
            k=(s_>=a0*l-1e-6)&(s_<=a1*l+1e-6);w_=q[k]+[AZU(b),0];w_=w_[(w_[:,1]<np.array([min(12.5,float(HT(UAZ(u)))-.1) for u in w_[:,0]]))]
            for run in np.split(w_,np.where(np.hypot(*np.diff(w_,axis=0).T)>.6)[0]+1):
                if len(run)<6:continue
                H=strip(wallM,run,RB);e=split(0,H.L,.9,rng,.1)
                for a,c_ in zip(e[:-1],e[1:]):cap(p,'vault_wall_ribs','ashlar',box(a,0,c_,H.W),H,rng,h=.058,gap=.006,edge=.012,rough=.006,rf=5,chips=3,kind=1,depth=.05,tone=np.array(STONE)*1.55)
    # the great window: deep splayed reveal, moulding, a sill of broken slabs
    o,x,y,z=local(WIN['az']);u0=AZU(WIN['az']);S=lambda A:wallM(A+[u0,0]);nm='wall_window';wl=pointed(WIN['w'],WIN['spring'],WIN['apex'],WIN['sill']-.12,22);s=vlen(wl);D=2.1;wn=line_offset(wl,1.)-wl;SPL=.62
    def rev(u,v):
        q=np.c_[np.interp(u,s,wl[:,0]),np.interp(u,s,wl[:,1])];wo_=q+np.c_[np.interp(u,s,wn[:,0]),np.interp(u,s,wn[:,1])]*SPL;f=((wallP(wo_[:,0]+u0,wo_[:,1])-o)@z)+.33;zz=f+(-1.38-f)*(v/D);t=np.clip((zz+.40)/(f+.40),0,1);e=SPL*t**.9-sum(.085*np.sqrt(np.clip(1-((t-c0)/.10)**2,0,1)) for c0 in (.20,.52,.84));e=e+.06*np.clip((-zz-.36)/.05,0,1)*np.clip((zz+.66)/.05,0,1);q=q+np.c_[np.interp(u,s,wn[:,0]),np.interp(u,s,wn[:,1])]*e[:,None];return o+q[:,:1]*x+q[:,1:]*y+zz[:,None]*z
    M=fd(rev,o+y*WIN['spring']-z*.7,.004)
    for q in courses(rng,0,s[-1],0,D,.70,.80,None,None):
        cap(p,nm,'ashlar',q,M,rng,h=.042,gap=.007,edge=.014,rough=.007,kind=1,depth=.05,tone=np.array(STONE)*.95)
    grid(p,'wall_backing','ashlar',M,np.linspace(0,s[-1],150),np.linspace(.03,D,26),-.045,None,lambda u,v:not(.5<u<2.4 and v<1.15),(.30,.315,.305))
    grid(p,nm,'broken',M,np.linspace(.15,2.75,34),np.linspace(.0,1.5,22),-.36,None,None,(.40,.42,.40),1)       # the core of the wall, where the jamb is torn open
    # the outer face of the wall around the opening: nobody sees it, but it keeps the light of the storm out of the joints
    a_=np.linspace(0,s[-1],70);q0=np.c_[np.interp(a_,s,wl[:,0]),np.interp(a_,s,wl[:,1])];n0=np.c_[np.interp(a_,s,wn[:,0]),np.interp(a_,s,wn[:,1])];X=np.concatenate([o+(q0+n0*k)[:,:1]*x+(q0+n0*k)[:,1:]*y-z*1.37 for k in (-.02,1.2,2.9)]);I=np.arange(210).reshape(3,70);q_=np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()];F=np.r_[q_[:,[0,1,2]],q_[:,[0,2,3]]];nn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]);F=np.where((nn@z)[:,None]>0,F[:,::-1],F);p.add('wall_backing','ashlar',X,F,X[:,:2]/3,(.3,.315,.305),2)
    H=strip(S,line_offset(wl,SPL+.17),[(-.17,-.05),(-.17,.30),(-.12,.37),(-.05,.36),(-.02,.31),(.03,.40),(.10,.42),(.16,.36),(.18,.24),(.25,.20),(.29,.12),(.29,-.05)]);e=split(0,H.L,.70,rng,.1)
    for a,b in zip(e[:-1],e[1:]):
        if .9<a<2.0:continue   # torn out with the lower right of the window
        cap(p,nm,'ashlar',box(a,0,b,H.W),H,rng,h=.045,gap=.009,edge=.012,rough=.006,rf=5,chips=3,kind=1,depth=.05,tone=STONE)
    cap(p,nm,'broken',box(-WIN['w']/2-.62,-1.5,WIN['w']/2+.62,.30),lambda A:(o+A[:,:1]*x+(WIN['sill']-.24)*y+A[:,1:]*z,np.broadcast_to(y,(len(A),3))),rng,h=.08,edge=.05,rough=.05,rf=2.5,chips=8,kind=1,depth=.4,rows=3,tone=(.55,.53,.5),corner=0)
    Q=lambda A:(lambda P:(o+A[:,:1]*x+(WIN['sill']-.10-.16*np.clip(-A[:,1:]*-1,0,None)*0+(-.12*(A[:,1:])))*y+A[:,1:]*z,np.broadcast_to((y*.992+z*.12),(len(A),3))))(0)
    hs=WIN['w']/2;tr=Polygon([(-hs-.05,-1.45),(hs+.05,-1.45),(hs+.05,-.42),(hs+SPL+.06,.36),(hs+SPL+.30,.36),(hs+SPL+.30,.60),(-hs-SPL-.30,.60),(-hs-SPL-.30,.36),(-hs-SPL-.06,.36),(-hs-.05,-.42)])
    for q in courses(rng,-hs-SPL-.3,hs+SPL+.3,-1.45,.60,.68,1.1,None,box(-9,-9,9,9).difference(tr).union(blob((1.3,.55),.62,.36,rng))):cap(p,nm,'ashlar',q,Q,rng,h=.05,gap=.016,edge=.022,rough=.010,rf=4,chips=5,kind=1,depth=.45,rows=3,tone=np.array(STONE),lift=rng.normal(0,.02),tilt=.02)
def grid(p,obj,mat,M,us,vs,lift,cut,keep,tone,kind=2,sc=2.):   # a plain sheet over a surface, for what shows in the joints
    U,V=np.meshgrid(us,vs,indexing='ij');A=np.c_[U.ravel(),V.ravel()];X,N=M(A);X=X+N*(lift+.012*fbm(X*2.3,9,3))[:,None];n=len(vs);I=np.arange(len(A)).reshape(-1,n);q=np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()];c=A[q].mean(1)
    k=np.ones(len(q),bool)
    if cut is not None:k&=~shapely.contains_xy(cut,c[:,0],c[:,1])
    if keep:k&=np.array([bool(keep(a,b)) for a,b in c])
    q=q[k];F=np.r_[q[:,[0,1,2]],q[:,[0,2,3]]];nn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]])
    if (nn*N[F[:,0]]).sum()<0:F=F[:,::-1]
    p.add(obj,mat,X,F,A/sc,tone,kind)
# ==================================================================================== piers
SHAFT_R=lambda y:PSH-.05*np.clip((y-1)/4,0,1)
def pier(p):
    for i,az in enumerate(PIERS):
        rng=np.random.default_rng(100+i*7);c=pol(az,PR);stump=STUMP.get(az);nm='pier_'+str(az).replace('.','_').replace('-','m');nm='pier_'+['near_left','left_front','left','far_left','far_right','right','right_front','near_right'][i];top=stump or 99
        f=rad(LY.pier_face(az));S=np.array(STONE)*rng.uniform(1.14,1.26);k=dict(kind=4,tone=S)
        # foot: two steps, the lower one stands in the water and carries the candles
        a,b=PL1;f1=[(a+.07,-.42),(a+.07,.08),(a+.03,.13),(a-.03,.15),(a-.03,.30),(a+.01,.33),(a+.02,.41),(a,b-.04),(a-.04,b),(PL2[0]-.12,b+.02)];L=vlen(f1);lathe(p,nm,c,f1,rng,[(0,L[3],10),(L[3],L[-1],9)],h=.055,gap=.011,edge=.018,rough=.009,rf=3.4,chips=6,depth=.10,corner=.5,**k)
        a,b2=PL2;f2=[(a-.02,b-.02),(a-.02,b+.06),(a-.06,b+.09),(a-.06,b2-.15),(a-.01,b2-.11),(a,b2-.05),(a-.05,b2),(PSH-(.95 if stump else .85),b2+.007)];L=vlen(f2);lathe(p,nm,c,f2,rng,[(0,L[-1],7)],h=.055,gap=.010,edge=.016,rough=.008,chips=5,depth=.08,**k)
        if stump:                # a torn stub and the rubble core of the shaft
            for r0,n,hh in ((1.18,9,stump+.10),(.62,5,stump+.02)):
                for j in range(n):
                    t=TAU*(j+rng.uniform(-.2,.2))/n;V,F,tn=block(rng,(.72,rng.uniform(.22,.42),.62),9,.7,.05,.02);loose(p,nm,rng,V,F,tn,c+[math.sin(t)*r0,b2+.08,math.cos(t)*r0],euler(rng.normal(0,.12),t,rng.normal(0,.12)),S,4)
            continue
        # moulded base, shaft with the saint's niche, ring, capital
        bs=smooth_prof([(PSH+.20,b2-.01),(PSH+.235,b2+.06),(PSH+.19,b2+.13),(PSH+.10,b2+.15),(PSH+.085,b2+.21),(PSH+.13,b2+.25),(PSH+.12,b2+.30),(PSH+.04,b2+.34),(PSH,b2+.36)],1,.25)
        ref=PSH;half=(PIER_NICHE['w']/2+.10)/PSH;M=revolve(c,bs,False,ref);e=split((f+half)*ref,(f+TAU-half)*ref,1.15,rng,.15)
        for a,b in zip(e[:-1],e[1:]):cap(p,nm,'ashlar',box(a,0,b,M.L),M,rng,h=.045,gap=.010,edge=.012,rough=.005,rf=5,chips=3,depth=.05,**k)
        SM=lambda A:(lambda t,y:(lambda r:(np.c_[c[0]+np.sin(t)*r,y,c[2]+np.cos(t)*r],np.c_[np.sin(t),0*t,np.cos(t)]))(SHAFT_R(y)))(A[:,0]/ref,A[:,1])
        N=PIER_NICHE;fr=lambda X:np.sqrt(np.maximum(PSH**2-X**2,0));no=Polygon(pointed(N['w'],N['spring'],N['apex'],b2-.3)+[f*ref,0]);y0=b2+.34
        lan=[]
        for s in (-1,1):         # blind lancets on both flanks
            for q in (1.17,2.13):lan.append((f+s*q)*ref)
        LP=pointed(.86,2.66,3.44,1.42,12);hollow=unary_union([Polygon(LP+[u,0]) for u in lan])
        for q in courses(rng,f*ref-math.pi*ref,f*ref+math.pi*ref,y0,3.86,.86,1.9,None,no):
            for g,l in ((q.difference(hollow),0),(q.intersection(hollow),-.10)):
                for r in polys(g,.006):cap(p,nm,'ashlar',r,SM,rng,h=.055,gap=.0045,lift=l+rng.normal(0,.003),edge=.010,rough=.011,rf=2.6,chips=2,depth=.14,**k)
        for u in lan:
            H=strip(SM,LP+[u,0],[(-.075,-.10),(-.055,.015),(-.02,.045),(.03,.045),(.06,.022),(.075,-.01)]);e=split(0,H.L,.9,rng,.1)
            for a,b in zip(e[:-1],e[1:]):cap(p,nm,'ashlar',box(a,0,b,H.W),H,rng,h=.045,gap=.006,edge=.006,rough=.003,chips=1,depth=.02,**k)
        x=np.array([math.cos(f),0,-math.sin(f)]);z=np.array([math.sin(f),0,math.cos(f)]);NM,U=niche_surface(c,x,np.array([0,1.,0]),z,N['w'],N['spring'],N['apex'],N['depth'],fr,PSH+.3)
        for q in courses(rng,-U,U,b2-.02,N['apex']-.012,.60,.95):cap(p,nm,'ashlar',q,NM,rng,h=.06,gap=.0045,edge=.009,rough=.008,chips=1,depth=.03,kind=4,tone=S*.62)
        hp=line_offset(pointed(N['w'],N['spring'],N['apex'],b2+.02,14),.02)+[f*ref,0];H=strip(SM,hp,[(a*1.2,b*1.2) for a,b in HOOD]);e=split(0,H.L,.55,rng,.1)
        for a,b in zip(e[:-1],e[1:]):cap(p,nm,'ashlar',box(a,0,b,H.W),H,rng,h=.042,gap=.007,edge=.009,rough=.004,rf=7,chips=2,depth=.03,kind=4,tone=S*1.12)
        rm=smooth_prof([(PSH-.06,3.84),(PSH+.02,3.86),(PSH+.05,3.91),(PSH+.13,3.93),(PSH+.15,3.99),(PSH+.12,4.05),(PSH+.03,4.07),(PSH+.02,4.12),(PSH-.05,4.13)],1,.25);lathe(p,nm,c,rm,rng,[(0,vlen(rm)[-1],7)],h=.045,gap=.009,edge=.010,rough=.005,rf=5,chips=3,depth=.05,**k)
        cp=smooth_prof([(PSH-.05,4.09),(PSH-.045,4.20),(PSH-.03,4.24),(PSH+.05,4.26),(PSH+.07,4.32),(PSH+.01,4.36),(PSH+.03,4.43),(PSH+.12,4.52),(PSH+.23,4.57),(PSH+.25,4.60)],1,.25);lathe(p,nm,c,cp,rng,[(0,vlen(cp)[-1],8)],h=.045,gap=.010,edge=.012,rough=.006,chips=3,depth=.07,**k)
        ab=[(PSH+.24,4.58),(PSH+.28,4.61),(PSH+.28,PCAP-.05),(PSH+.24,PCAP),(.5,PCAP+.01)];lathe(p,nm,c,ab,rng,[(0,vlen(ab)[-1],9)],h=.055,gap=.014,edge=.024,rough=.009,chips=6,depth=.12,corner=.6,**k)
# ==================================================================================== vault
# an arch in two orders, each with its roll, so that it reads as a bundle of ribs from below and from the front (a: toward the room, b: into the opening)
_F=[(.34,-.86),(.46,-.84),(.56,-.78),(.58,-.70),(.50,-.64),(.45,-.57),(.52,-.50),(.63,-.45),(.68,-.35),(.63,-.25),(.52,-.20),(.42,-.17),(.40,-.06),(.46,.03),(.46,.13),(.37,.21),(.26,.22),(.20,.26),(.17,.36),(.10,.43)]
ARCH=[(-a,b) for a,b in _F]+[(0,.46)]+_F[::-1];ARISE=7.5
_G=[(.42,-.45),(.42,-.06),(.39,.03),(.32,.06),(.27,.03),(.21,.05),(.20,.15),(.15,.19),(.12,.29),(.06,.35)]
RIB=[(-a,b) for a,b in _G]+[(0,.37)]+_G[::-1]
RIBS=[(a*.72,b*.8) for a,b in RIB]
RT=(.90,.94,.90)              # the ribs are the hardest and palest stone of the crypt: they must catch what light there is
def arch_path(s,sp,rise,n=60):   # pointed arch between -s/2 and s/2
    r=((s/2)**2+rise**2)/s;t=math.acos((r-s/2)/r);a=np.linspace(0,t,n);X=s/2-r+r*np.cos(a);Y=sp+r*np.sin(a);return np.r_[np.c_[X,Y],np.c_[-X,Y][::-1][1:]]
def rib(p,obj,path,side,prof,inside,rng,size=.58,ends=False,**k):
    M=sweep(path,side,prof);q=M(np.array([[M.L*.5,M.W*.5]]))[1][0]
    if q@(np.asarray(inside)-M.path[len(M.path)//2])<0:M=sweep(np.asarray(path)[::-1],side,prof)
    e=split(0,M.L,size*1.6,rng,.08);E=list(zip(e[:-1],e[1:]))
    for a,b in E:cap(p,obj,'ashlar',box(a,0,b,M.W),M,rng,**{**dict(h=.06,gap=.005,edge=.012,rough=.009,rf=4,chips=3,kind=5,depth=.08,tone=STONE,corner=.3),**k})
    if ends:
        for u,s in ((0,-1),(M.L,1)):torn_end(p,obj,M.path,side,prof,u,s,rng)
def torn_end(p,obj,path,side,prof,u,s,rng):
    path=np.asarray(path);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];C=np.array([np.interp(u,l,path[:,i]) for i in range(3)]);v=np.clip(u-s*.06,0,l[-1]);D=np.array([np.interp(v,l,path[:,i]) for i in range(3)]);T=(C-D)/np.linalg.norm(C-D);t=T*s;S=np.asarray(side,float);B=np.cross(S,t);B/=np.linalg.norm(B)
    E=lambda A:(C-T*.03+A[:,:1]*S+A[:,1:]*B,np.broadcast_to(T,(len(A),3)))
    for g in polys(Polygon(np.asarray(prof)).buffer(0)):cap(p,obj,'broken',g,E,rng,h=.055,gap=.001,edge=.04,rough=.05,rf=4,chips=5,kind=5,depth=.05,tone=(.62,.6,.56),corner=0)
def vault(p):
    rng=np.random.default_rng(41);C=[pol(a,PR) for a in PIERS];up=np.array([0,1.,0])
    for i,(a,b) in enumerate(((2,3),(3,4),(4,5),(1,2),(5,6))):       # arches from pier to pier; the two beside the camera are broken near their crown
        A,B=C[a],C[b];m=(A+B)/2;d=(B-A)/np.linalg.norm(B-A);n=-m/np.linalg.norm(m);w=np.linalg.norm(B-A)-1.0;q=arch_path(w,PCAP+.02,ARISE);pt=m*[1,0,1]+q[:,:1]*d+q[:,1:]*up
        if i>2:
            s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pt,axis=0),axis=1))]/1.;g0,g1={3:(.50,.70),4:(.36,.52)}[i]     # path runs from B to A
            for part in (pt[s<g0*s[-1]],pt[s>g1*s[-1]]):rib(p,'vault_arch_'+('leftnear' if i==3 else 'rightnear'),part,n,ARCH,m+up*6,rng,.56,True,tone=RT)
        else:rib(p,f'vault_arch_{["left","far","right"][i]}',pt,n,ARCH,m+up*6,rng,.56,tone=RT)
        # wall over the arch, up to where the dome has fallen in
        q2=arch_path(w+1.5,PCAP-.3,ARISE+1.02);W2=np.linalg.norm(B-A)/2;under=Polygon(np.r_[q2,[[-w,-3],[w,-3]]]).buffer(0);S=plane(m*[1,0,1]+n*.30,d,up);rag=int(rng.integers(999))
        lv=[lambda u:12.3]*3+[lambda u:float(np.interp(u,[-5,-3.6,.6,1.6,5],[8.2,7.0,6.5,11.6,12.6])),lambda u:float(np.interp(u,[-5,-1.8,-.7,3.4,5],[12.6,12.0,7.5,7.6,8.8]))];tp=lambda u,i=i:lv[i](u)+.9*float(fbm(np.array([[u*.33,i*3.,0]]),rag,3)[0])*1.6
        for g in courses(rng,-W2,W2,PCAP,13.8,.60,1.25,lambda u,v:v<tp(u),under):
            t=tp(g.centroid.x)-g.centroid.y<.8;cap(p,'vault_spandrels','ashlar',g,S if (np.cross(d,up)@n)>0 else plane(m*[1,0,1]+n*.30+d*0,-d*-1,up),rng,h=.09,gap=.008,edge=.015,rough=.012,rf=2.2,chips=2,kind=5,depth=.7 if t else .08,rows=4 if t else 1,tone=np.array(STONE)*.66)
        grid(p,'vault_backing','ashlar',S,np.linspace(-W2,W2,40),np.linspace(PCAP,12.6,36),-.05,under.buffer(-.1),lambda u,v:v<tp(u)-.5,(.34,.33,.31))
    for a in PIERS:
        if a in STUMP:continue
        c=pol(a,PR);o=c/np.linalg.norm(c);t=np.array([o[2],0,-o[0]]);nr=abs(a)>100;sp=[(1.36,PCAP-.01),(1.35,PCAP+.10),(1.28,PCAP+.15),(.70,PCAP+.17),(.70,PCAP+.95),(.62,PCAP+1.7),(.1,PCAP+1.75)];V=vlen(sp);lathe(p,'vault_springers',c,sp,rng,[(0,V[3],8),(V[3],V[4],5),(V[4],V[-1],4)],h=.11,edge=.016,gap=.008,rough=.01,chips=4,kind=5,tone=STONE,depth=.1)
        if 0:
            for j in range(11):
                q=rng.uniform(0,TAU);l=rng.uniform(.1,.95);k=j/11;z=rng.uniform(.35,.75)*(1-.5*k);VV,F,tn=block(rng,(z*1.2,z*.7,z),9,.9,.04,.02);loose(p,'vault_springers',rng,VV,F,tn,c+[math.sin(q)*l,PCAP+.46+z*.26+(.18*k),math.cos(q)*l],euler(rng.normal(0,.2),q,rng.normal(0,.2)),STONE,5)
        y=np.linspace(PCAP,{-22.5:11.3,22.5:11.6,-67.5:10.2,67.5:11.2,-112.5:7.9,112.5:8.6}[a],50);r=PR-.62-(17-np.sqrt(289-(y-PCAP)**2));rib(p,'vault_dome_ribs',o*r[:,None]+up*y[:,None],t,RIB,c*0+up*6,rng,.56,True,tone=RT)
        if not nr or HT(a)>8.6:
            q=np.linspace(0,math.pi/2,24);r=PR+.62+1.82*(1-np.cos(q));y=PCAP+.1+3.3*np.sin(q);rib(p,'vault_dome_ribs',o*r[:,None]+up*y[:,None],t,RIBS,o*16+up*5,rng,.56,tone=RT)
    # the shell of the dome: rubble masonry under old plaster that has cracked and come down in places
    U0,U1=AZU(-119),AZU(118);wo=Polygon(line_offset(pointed(WIN['w'],WIN['spring'],WIN['apex'],WIN['sill'],22),.80)+[AZU(WIN['az']),0]).buffer(.02);TOP=12.75
    dom=box(U0,STR2+.08,U1,TOP).difference(wo.buffer(.05))
    holes=[((-9,8.9),1.4,.8),((12,10.1),1.0,1.2),((33,8.0),1.2,.8),((54,9.8),1.4,1.0),((-29,10.6),.9,1.0),((-62,7.9),1.2,.7),((-81,9.6),1.4,1.1),((-98,7.6),1.0,.9),((79,8.3),1.5,.9),((97,9.8),1.5,1.4),((-17,11.4),1.2,.7),((107,7.9),1.2,1.3),((-110,8.5),1.4,1.5),((39,11.4),1.4,.6)]
    bare=unary_union([blob((AZU(a),y),rx,ry,rng,90,.45) for (a,y),rx,ry in holes]);crown=lambda u:12.15+.9*float(noise(np.array([[u*.21,3.3,0]]),5)[0]);stand=lambda u,v:v+.1<min(HT(UAZ(u)),crown(u))
    pl=dom.difference(bare);cr=[];built=[]
    for a0,y0,a1,y1 in ((-9.5,6.7,-15,12.5),(-4,9.2,7,6.7),(9,12.6,15,6.8),(3,12.6,-6.5,9.6),(27,6.7,41,12.6),(33,9,44,7.2),(36,10.6,27,12.4),(49,12.6,61,6.7),(55,8.9,66,10.5),(70,6.7,84,12.6),(76,9.4,90,7.5),(88,12.6,97,6.8),(-27,6.7,-34,12.6),(-62,6.8,-70,12.6),(-66,9.4,-57,10.7),(-74,12.6,-88,6.7),(-82,9.0,-95,10.8),(17.5,8.2,26,9.3),(-20,7.2,-12.4,9.8)):
        cr.append(LineString(jag((AZU(a0),y0),(AZU(a1),y1),rng,.085,7)).buffer(rng.uniform(.007,.016)))
    pl=pl.difference(unary_union(cr))
    for g in polys(pl,.03):
        # large sheets are cut where the ribs run over them, so that no piece gets too large
        x0,_,x1,_=g.bounds;gs=[g]
        for a in RIBAZ:
            u=AZU(a);gs=[r for s in gs for r in (polys(s.intersection(box(-99,0,u,99)),.02)+polys(s.intersection(box(u,0,99,99)),.02))]
        for r in gs:
            c=r.centroid
            if c.y>HT(UAZ(c.x))+.3 and r.area<2:continue
            r=r.intersection(Polygon([(u,0) for u in (x0-1,x1+1)][::1]+[(u,min(float(HT(UAZ(u))),crown(u))-.05) for u in np.linspace(x1+1,x0-1,60)]).buffer(0))
            for t in polys(r,.02):built.append(t.buffer(-.04));cap(p,'vault_shell','plaster',t,wallM,rng,h=.088,gap=.003,lift=.030+rng.normal(0,.005),edge=.020,rough=.016,rf=.9,chips=6,kind=5,depth=.06,uvrot=0,corner=0,tone=(.40,.425,.41),round_=.004)
    built=unary_union([b.buffer(.05) for b in built]).buffer(-.05)
    for g in courses(rng,U0,U1,STR2+.06,TOP,.42,.95,stand,None):
        if built.contains(g):continue
        for r in polys(g.difference(wo)):cap(p,'vault_shell','ashlar',r,wallM,rng,h=.09,gap=.010,edge=.018,rough=.014,rf=2.6,chips=2,kind=6,depth=.08,tone=np.array(STONE)*.60)
    grid(p,'vault_backing','ashlar',wallM,np.linspace(U0,U1,170),np.linspace(STR2,TOP,34),-.062,wo,lambda u,v:v<min(HT(UAZ(u)),crown(u))-.45,(.29,.305,.295))
# ==================================================================================== stair
def stair(p):
    rng=np.random.default_rng(57);s=STAIR;a=rad(s['az']);d=np.array([math.sin(a),0,-math.cos(a)]);t=np.array([-d[2],0,d[0]]);up=np.array([0,1.,0]);w=s['w'];t=t if t[0]>0 else -t
    for i in range(s['n']+1):
        y=s['y0']+i*s['rise'] if i else s['y0'];top=s['y0']+i*s['rise'];r=s['r0']+(i-1)*s['tread'];
        if i==0:continue
        L=s['tread'] if i<s['n'] else .55;pr=[(0,-s['rise']-.02),(0,-.045),(.004,-.02),(.022,-.002),(.05,0),(L+.05,.002)]   # (back, up)
        sh=[];q=-w/2
        while q<w/2-.02:l=rng.uniform(.95,1.75);l=w/2-q if w/2-q-l<.6 else l;sh.append((q,q+l));q+=l
        M=sweep(np.array([d*r+up*top+t*-2.6,d*r+up*top+t*0,d*r+up*top+t*2.6]),d,pr);chk=M(np.array([[2.6,M.W*.8]]))[1][0]
        if chk[1]<0:M=sweep(np.array([d*r+up*top+t*2.6,d*r+up*top+t*0,d*r+up*top+t*-2.6]),d,pr)
        for q0,q1 in sh:
            wr=lambda A,P:-.030*np.exp(-(((P-d*r)@t)/1.05)**2)*np.exp(-((A[:,1]-.25)/.16)**2)
            cap(p,'entry_steps','flag',box(q0+2.6,0,q1+2.6,M.W),M,rng,h=.045,gap=.014,edge=.020,rough=.006,rf=4,chips=5,kind=8,depth=.10,wear=wr,tone=np.array((.60,.59,.565)),tilt=.006,corner=.4)
    # landing
    R0=STAIR_R1+.52;Q=lambda A:(up*(STAIR_TOP-.004)+A[:,:1]*t+A[:,1:]*d,np.broadcast_to(up,(len(A),3)))
    for g in courses(rng,-w/2-.1,w/2+.1,R0,R0+s['land']+4.4,.74,.95):cap(p,'entry_steps','flag',g,Q,rng,h=.055,gap=.016,edge=.018,rough=.005,chips=3,kind=8,depth=.08,tone=(.6,.59,.565),lift=-abs(rng.normal(0,.006)),tilt=.004)
    # low flanking walls, mostly gone, stepping up with the stair
    for sd in (-1,1):
        q=s['r0']-.15
        while q<15.5:
            l=rng.uniform(.55,.95);n=1 if rng.random()<.6 else 2;yb=s['y0']+max(0,min((q+l*.5-s['r0'])/s['tread'],s['n']-1))*s['rise']
            for j in range(n if q>15.5 else 1):
                V,F,tn=block(rng,(.52,.46,l*.97),10,.35,.04,.012);loose(p,'entry_flank',rng,V,F,tn,d*(q+l/2)+t*sd*(w/2+.30+rng.normal(0,.03))+up*(yb+.18+j*.42),euler(rng.normal(0,.03),-a+rng.normal(0,.05),rng.normal(0,.03)),STONE,1)
            q+=l
        for j in range(0):
            V,F,tn=block(rng,(.86,.46,.9),11,.25 if j<3 else 1.2,.04,.012);loose(p,'entry_flank',rng,V,F,tn,d*(R0+s['land']+.1)+t*sd*(w/2+.38)+up*(STAIR_TOP+.2+j*.44) if j<(2 if sd<0 else 3) else d*(R0+s['land']-1.2)+t*sd*(w/2+.9)+up*(STAIR_TOP+.15),euler(rng.normal(0,.02),-a+rng.normal(0,.05),0),STONE,1)
# ==================================================================================== fallen stone
def heap(p,obj,rng,spots,ground,tone=STONE,kind=7):
    """spots: (x,z,size) in the order they fell. Each comes to rest on what lies there already"""
    H={}
    for x,z,size,br in spots:
        size=np.asarray(size,float);V,F,tn=block(rng,size,11 if size.max()>.45 else 7 if size.max()>.2 else 5,br,min(.05,size.min()*.16),.016);rot=euler(rng.normal(0,.28),rng.uniform(0,TAU),rng.normal(0,.28));X=V@rot.T;r=np.hypot(size[0],size[2])*.36;ks=[(int(round((x+dx)/.15)),int(round((z+dz)/.15))) for dx in np.arange(-r,r+.01,.15) for dz in np.arange(-r,r+.01,.15) if dx*dx+dz*dz<=r*r+.01] or [(int(round(x/.15)),int(round(z/.15)))]
        g=[H.get(k,None) for k in ks];g=[ground(k[0]*.15,k[1]*.15) if h is None else h for h,k in zip(g,ks)];base=np.percentile(g,72);y=base-X[:,1].min()-size.min()*.16;loose(p,obj,rng,V,F,tn,(x,y,z),rot,tone,kind)
        for k in ks:H[k]=max(H.get(k,-9),y+X[:,1].max()*.62)
def rubble(p):
    rng=np.random.default_rng(71);g=lambda x,z:float(dip(np.array(x),np.array(z)))
    def fall(az,r,saz,sr,n,big,obj):    # a fall of masonry around a middle: the large ones first, the small ones roll further
        L=[]
        for i in range(n):
            k=i/n;s=big*(1-.86*k**.45)*rng.uniform(.7,1.2);sp=.45+.75*k;q=pol(az+rng.normal(0,saz)*sp,1);rr=r+rng.normal(0,sr)*sp-(.35*k);rr=min(rr,WR-.1-s*.35);v=q*rr
            if math.hypot(v[0],v[2])<11.15+s*.6 or any(np.hypot(*(v-pol(a,PR))[[0,2]])<PL1[0]+s*.45 for a in PIERS):continue
            L.append((v[0],v[2],(s*rng.uniform(.8,1.35),s*rng.uniform(.45,.75),s*rng.uniform(.6,.95)),rng.uniform(.2,1.)))
        heap(p,obj,rng,L,g)
    fall(-131,14.9,6,1.0,120,.95,'rubble_left');fall(131,14.8,6,1.0,150,1.0,'rubble_right');fall(-45,14.9,4.0,.6,46,.60,'rubble_window');fall(-144,14.6,5,.9,40,.6,'rubble_left');fall(145,14.5,4.5,.9,46,.62,'rubble_right')
    # hand placed: pieces of the arches that have come down, still showing their mouldings
    up=np.array([0,1.,0])
    for az,r,yaw,l,y,rl,pt in ((-131,13.1,40,1.35,.12,.5,.10),(-127,15.3,115,.95,.75,-.3,.25),(134,13.1,-28,1.45,.12,2.6,.06),(127,15.3,70,1.0,.95,.6,-.35),(140,14.9,10,.8,.35,-.5,.2),(-43,13.3,64,1.0,.06,.4,.08)):
        c=pol(az,r,y+.12);a=rad(yaw);D=np.array([math.cos(a)*math.cos(pt),math.sin(pt),math.sin(a)*math.cos(pt)]);sd=np.cross(D,up);sd/=np.linalg.norm(sd);b=np.cross(sd,D);sd,b=sd*math.cos(rl)+b*math.sin(rl),b*math.cos(rl)-sd*math.sin(rl);pr=[(x*.72,q*.72) for x,q in (ARCH if l>.96 else RIB)];pr=pr+[pr[0]]
        pth=np.array([c-D*l/2,c,c+D*l/2]);M=sweep(pth,sd,pr);cap(p,'rubble_mouldings','ashlar',box(0,0,l,M.W),M,rng,h=.05,gap=.002,edge=.022,rough=.010,rf=4,chips=7,kind=7,depth=.03,tone=STONE,corner=0)
        for s,e in ((-1,c-D*l/2),(1,c+D*l/2)):   # torn ends
            P2=np.asarray(pr)@np.array([[1,0],[0,1]]);o=Polygon(P2).buffer(0);
            q=plane(e-D*s*.012,sd,M(np.array([[l/2,.01]]))[0][0]*0+(np.cross(sd,(pth[2]-pth[0])/l)*1.));nn=q(np.zeros((1,2)))[1][0]
            E=(lambda q,s,D:(lambda A:(q(A)[0],np.broadcast_to(D*s,(len(A),3)))))(q,s,D)
            for z in polys(o):cap(p,'rubble_mouldings','broken',z,E,rng,h=.06,gap=.002,edge=.03,rough=.03,rf=5,chips=3,kind=7,depth=.02,tone=(.62,.6,.56),corner=0)
    # single stones and gravel outside the fight disc
    L=[]
    for _ in range(330):
        a=rng.uniform(-180,180);r=rng.uniform(11.7,15.9);v=pol(a,r);s=rng.uniform(.05,.16)*(2.2 if rng.random()<.06 else 1)
        if abs(wrap(a-STAIR['az']))<11 or any(np.hypot(*(v-pol(q,PR))[[0,2]])<PL1[0]+.12 for q in PIERS) or float(noise(np.array([[v[0]*.5,0,v[2]*.5]]),4)[0])<-.15:continue
        L.append((v[0],v[2],(s*1.3,s*.7,s),.6))
    heap(p,'rubble_scatter',rng,L,g)
    # on the window sill and on the benches
    o,x,y,z=local(WIN['az']);L=[]
    for i in range(46):
        k=(i/46);s=.42*(1-.8*k**.5)*rng.uniform(.7,1.2);q=o+x*np.clip(rng.normal(.75,.55),-1.35,1.45)+z*rng.uniform(-1.1,.02);L.append((q[0],q[2],(s*1.2,s*.7,s*.9),.8))
    heap(p,'rubble_sill',rng,L,lambda a,b:WIN['sill']-.09)
    # snow that blew in: on the sill, and a little on the fall below it
    sn=lambda A:0
    def drift(obj,Pf,u0,u1,v0,v1,n,m):
        U,V=np.meshgrid(np.linspace(u0,u1,n),np.linspace(v0,v1,m),indexing='ij');X=Pf(U.ravel(),V.ravel());I=np.arange(n*m).reshape(n,m);q=np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()];F=np.r_[q[:,[0,1,2]],q[:,[0,2,3]]];nn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]);F=F if nn[:,1].sum()>0 else F[:,::-1];p.add(obj,'snow',X,F,X[:,[0,2]],(1,1,1),10)
    def ds(u,v):
        q=o+u[:,None]*x+v[:,None]*z;n=fbm(np.c_[u*1.3,v*1.3,0*u],3,3);e=np.minimum(np.minimum(u+1.62,1.62-u),np.minimum(v+3,.22-v)*1.2);n=n+.35*fbm(np.c_[u*4,v*4,0*u],6,3);hh=.03+.26*n+.17*np.clip(-v-.1,0,2)-.10*np.clip(u,0,2)*np.clip(v+.9,0,1);return q+y*(WIN['sill']-.10+np.minimum(hh,.02+e*.9)-.05)[:,None]
    drift('drift_sill',ds,-1.62,1.62,-2.4,.22,60,46)
    # the shaft outside: rock on three sides, snow in its foot
    def dw(u,v):q=o+u[:,None]*x*(1+.9*v[:,None]/5)-z*(1.35+v[:,None]);return q+y*(WIN['sill']+.02+.27*v+.35*np.abs(u/2.6)**2.4+.30*fbm(np.c_[u*.8,v*.8,0*u],8,4))[:,None]     # a snowed-in bank that rises away from the opening: whoever looks down through the window sees nothing but snow
    drift('drift_well',dw,-2.7,2.7,0,13,34,46)
    def well(u,v):               # u across (-1..1 around the back), v up
        a=u*math.pi*.5;q=o-z*1.34+x*np.sin(a)[:,None]*(2.6+.5*fbm(np.c_[u*3,v*.6,0*u],14,3))[:,None]*1.05-z*(np.cos(a)**.7*(5.6+.9*fbm(np.c_[u*3,v*.6,0*u],15,3)))[:,None];return q+y*v[:,None]
    U,V=np.meshgrid(np.r_[np.linspace(-1,-.52,14),np.linspace(.52,1,14)],np.linspace(0,1,34),indexing='ij');Y_=3.6+V*(1.5+1.7*np.clip(np.abs(U)-.5,0,1)/.5);X=well(U.ravel(),Y_.ravel());X+=.25*np.stack([fbm(X*.9,s,4) for s in (1,2,3)],1);I=np.arange(28*34).reshape(28,34);q=np.concatenate([np.c_[I[a:b,:-1].ravel(),I[a+1:b+1,:-1].ravel(),I[a+1:b+1,1:].ravel(),I[a:b,1:].ravel()] for a,b in ((0,13),(14,27))]);F=np.r_[q[:,[0,1,2]],q[:,[0,2,3]]];nn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]);F=F if (nn*(o-z*3-X[F[:,0]])*[1,0,1]).sum()>0 else F[:,::-1];p.add('rubble_window_well','broken',X,F,np.c_[U.ravel()*4,Y_.ravel()]/2.4,(.5,.49,.47),9)
# ==================================================================================== the rock around the cut
def rock(p):
    az=np.linspace(62,298,620);r=np.r_[np.linspace(WR-4,WR,8),np.linspace(WR+.08,20.5,62),np.linspace(20.7,34,54)];A,RR=np.meshgrid(az,r,indexing='ij');w=wrap(A);ri=np.minimum(wallr(np.minimum(HT(A),12.0))+.10,WR+.06);RR=np.where(np.arange(len(r))<8,ri+(WR+.07-ri)*np.arange(len(r))/8,RR);s=STAIR;w_=s['w'];X=np.stack([RR*np.sin(np.radians(A)),0*A,-RR*np.cos(np.radians(A))],-1);Q=X.reshape(-1,3)
    n=fbm(Q*.33,21,5,.55).reshape(A.shape);n2=np.abs(fbm(Q*.62,22,5)).reshape(A.shape);h=np.minimum(HT(A),12.7)-np.clip((RR-WR-1.5)/6,0,1)*np.clip(HT(A)-7,0,9);k=np.clip((RR-WR-.4)/9,0,1);side=np.clip((40-np.abs(wrap(A-180)))/40,0,1)
    y=h-.42+k*(.45+.55*(1-side))*2.9+n*(.25+2.0*k)+n2*1.0*(.12+k)
    bs=.58;q_=y/bs+1.1*fbm(Q*.21,24,3).reshape(A.shape);fr_=q_-np.floor(q_);ter=bs*(np.floor(q_)+sm(.52,.94,fr_))-bs*(q_-y/bs);y=y+(ter-y)*.88*np.clip((RR-WR-.2)/1.2,0,1)     # the living rock breaks in beds, like steps
    a=rad(s['az']);d=np.array([math.sin(a),0,-math.cos(a)]);t=np.array([-d[2],0,d[0]]);al=X@d;ac=np.abs(X@t);st=np.clip((al-s['r0'])/s['tread'],0,s['n'])*s['rise']+s['y0'];end=STAIR_R1+.5+s['land']+3.4;b=sm(0,1,(ac-s['w']/2-.45)/(1.05+np.clip(al-end,0,9)*.8));inside=(st-.28)*(1-b)+np.maximum(y,st+.05+.5*n+.25)*b;y=inside+np.clip(al-end-.6,0,99)*.30*(1-b)
    c_=np.clip(1-np.arange(len(r))/8.,0,1)[None]*(HT(A)>STR2);y=y+(np.minimum(HT(A),12.25)-.12+.10*n-y)*c_      # its topmost part lies on the back of the vault
    X[...,1]=y;X=X.reshape(-1,3);N,M=A.shape;I=np.arange(N*M).reshape(N,M);q=np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()];F=np.r_[q[:,[0,1,2]],q[:,[0,2,3]]];nn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]);F=F if nn[:,1].sum()>0 else F[:,::-1]
    X+=(np.stack([fbm(X*1.1,s_,4) for s_ in (31,32,33)],1)*[.16,.0,.16]);f=X[F];nn=np.cross(f[:,1]-f[:,0],f[:,2]-f[:,0]);vn=np.zeros_like(X)
    for i in range(3):np.add.at(vn,F[:,i],nn)
    vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-12);wp=X/3.1+np.stack([fbm(X*.16,s_,2) for s_ in (51,52,53)],1)*.42;ax=np.abs(nn*[1,1.35,1]).argmax(1);rr=np.hypot(X[:,0],X[:,2]);da=np.abs(X@t);dk=1-.62*sm(1.5,9,np.minimum(rr-WR,np.maximum(da-w_/2,0)*1.6+np.clip(al.reshape(-1)-end,0,99)))
    for q in range(3):           # laid on from the side each face looks to; it sinks into the dark away from the crypt and the stair
        m=ax==q
        if m.any():i,iv=np.unique(F[m],return_inverse=True);p.add('rock_outside','broken',X[i],iv.reshape(-1,3),wp[i][:,[(q+1)%3,(q+2)%3]],np.array([.40,.425,.405])*dk[i][:,None],9,vn[i])
    rng=np.random.default_rng(83);L=[]
    from scipy.interpolate import RegularGridInterpolator as RG
    Y=X[:,1].reshape(N,M)[:,8:];G=RG((az,r[8:]),Y,bounds_error=False,fill_value=None);gg=lambda x,z:float(G((np.degrees(np.arctan2(x,-z))%360,np.hypot(x,z))))
    for i in range(420):
        b=rng.uniform(100,260);r_=WR+.75+abs(rng.normal(0,1.6));v=pol(b,r_);q=abs(v@t);s_=.62*(1-.8*(i/420)**.5)*rng.uniform(.6,1.2)
        if q<STAIR['w']/2+.7+s_*.5:continue
        L.append((v[0],v[2],(s_*1.25,s_*.7,s_*.9),.6))
    heap(p,'rock_loose',rng,L,gg,np.array(STONE)*.92,7)
    # what stood above: the footings of the chamber's outer wall, cross walls, and the side walls of the way down. One course here, four there
    rng=np.random.default_rng(89);R0=STAIR_R1+.52;up=np.array([0,1.,0]);far=lambda v:1-.5*float(sm(2.,10.,math.hypot(v[0],v[2])-WR-1.5))
    def run(pts,nj,th=.60,seed=0,base=None):       # blocks along a line; nj(s): how many courses still lie there
        pts=np.asarray(pts,float);s_=vlen(pts[:,[0,2]]);
        for j in range(6):
            q=-rng.random()*.5
            while q<s_[-1]:
                l=rng.uniform(.62,1.15);m=q+l/2;q+=l
                if m<0 or m>s_[-1] or nj(m)<j+rng.uniform(.15,.75):continue
                c=np.array([np.interp(m,s_,pts[:,i]) for i in range(3)]);e=np.array([np.interp(m+.1,s_,pts[:,i]) for i in range(3)])-np.array([np.interp(m-.1,s_,pts[:,i]) for i in range(3)]);yaw=math.atan2(-e[2],e[0]);g=min(gg(c[0],c[2]),gg(c[0]+.3,c[2]),gg(c[0],c[2]+.3)) if base is None else base(m)
                V,F,tn=block(rng,(l*.975,.42,th*rng.uniform(.92,1.05)),9,.30 if nj(m)>j+1.4 else .9,.035,.012);loose(p,'rock_ruin',rng,V,F,tn,(c[0],g+.10+j*.425,c[2]),euler(rng.normal(0,.012*(1+j)),yaw+rng.normal(0,.02),rng.normal(0,.012*(1+j))),np.array(STONE)*far(c),1)
    nn_=lambda sd,a,b:(lambda m:a+b*float(fbm(np.array([[m*.33,sd*7.1,0]]),41,3)[0])*2.2)
    for sd,(a0,a1,m0) in enumerate(((112,163,1.5),(186,247,1.3))):
        for dr in (0,.62):run([pol(q,20.9+dr) for q in np.linspace(a0,a1,40)],nn_(sd,m0-.5*(dr>0),1.8))
    for sd,b in enumerate((126,146,204,228)):run([pol(b+1.2*(q-17.6)/3,q) for q in np.linspace(17.8,20.6,8)],nn_(sd+5,1.2,1.6))
    for sd in (-1,1):            # the way down: walls on both sides, a doorway at its head
        ln=[d*q+t*sd*(w_/2+.38) for q in np.linspace(15.6,R0+s['land']+4.2,30)];bz=lambda m:s['y0']+float(np.clip((15.6+m-s['r0'])/s['tread'],0,s['n']))*s['rise']+.08
        run(ln,lambda m,sd=sd:float(np.interp(m,[0,1.5,3.2,5,7,8.2,8.6,9.6,12],[.9,1.2,2.0,2.9,2.4,3.4,4.2,3.6,1.6]))+(.5 if sd>0 else -.3)+.8*float(noise(np.array([[m*.6,sd,0]]),9)[0]),.62,0,bz)
    L=[]
    for i in range(70):          # its fallen stones, and slabs of a floor that is gone
        b=rng.uniform(118,236);v=pol(b,rng.uniform(17.6,26));
        if abs(v@t)<w_/2+1.0+.4:continue
        z_=rng.uniform(.4,1.0)*(1-.5*i/70);L.append((v[0],v[2],(z_*1.4,z_*(.24 if rng.random()<.5 else .6),z_),.5))
    heap(p,'rock_ruin',rng,L,gg,np.array(STONE)*.8,1)
# ==================================================================================== lime: what four hundred years of dripping have left
def crust(p):
    rng=np.random.default_rng(97);T=(1,1,1)
    def tooth(at,l,r,n=6):      # a small stalactite
        k=max(3,int(l/.07)+2);t=np.linspace(0,1,k)**.8;a=np.linspace(0,TAU,n,endpoint=False);w=(1-t)**.75*(1+.25*np.sin(t*rng.uniform(9,16)+rng.random()*6))+.06;b=np.cumsum(rng.normal(0,.10,(k,2)),0)*r;R_=np.array([np.c_[np.cos(a)*r*q+c[0],np.full(n,.03-l*v),np.sin(a)*r*q+c[1]] for q,v,c in zip(w,t,b)]).reshape(-1,3)+at;F=[]
        for i in range(k-1):
            q=i*n+np.arange(n);e=i*n+(np.arange(n)+1)%n;F+=[np.c_[q,e,q+n],np.c_[e,e+n,q+n]]
        F=np.concatenate(F);nn=np.cross(R_[F[:,1]]-R_[F[:,0]],R_[F[:,2]]-R_[F[:,0]]);F=F if (nn*(R_[F[:,0]]-at)*[1,0,1]).sum()>0 else F[:,::-1];p.add('crust_teeth','ashlar',R_,F,np.c_[np.tile(a*r,k),R_[:,1]]*.5+rng.random(2),T,3)
    def row(n,at,spread):
        for _ in range(n):
            l=rng.uniform(.05,.16)*(1+2.4*(rng.random()<.22));tooth(at(rng.normal(0,spread)),l,.012+l*rng.uniform(.05,.09),6 if l>.15 else 5)
    for az,n,w in ((-96,8,1.6),(-84,12,2),(-71,7,1.4),(-57,12,2.2),(-36,14,2),(-27,8,1.2),(-13,13,2.4),(-3,9,1.5),(8,15,2.6),(17,8,1.4),(29,12,2),(39,16,2.6),(50,9,1.6),(61,13,2.4),(74,9,1.6),(85,14,2.6),(97,9,2)):row(n,lambda d,az=az:pol(az+d,WR-.42+rng.uniform(-.06,.06),CORN[0]+.12),w)
    for i,b,n in ((1,70,10),(2,40,12),(2,95,7),(3,10,12),(3,-50,8),(4,-15,12),(4,55,8),(5,-40,13),(6,-60,11),(6,10,7)):
        c=pol(PIERS[i],PR);row(n,lambda d,c=c,b=b:c+np.array([math.sin(rad(b)+d),0,math.cos(rad(b)+d)])*(PSH+rng.uniform(.14,.24))+[0,4.58,0],.35)
    o,x,y,z=local(WIN['az']);row(22,lambda d:o+x*np.clip(d,-1.9,1.9)+z*rng.uniform(.36,.44)+y*(WIN['sill']-.36),1.0)
    for i in (2,3,4):            # along the undersides of the arches, where the seep gathers
        A,B=pol(PIERS[i],PR),pol(PIERS[i+1],PR) if i<5 else None;m=(A+B)/2;d=(B-A)/np.linalg.norm(B-A);q=arch_path(np.linalg.norm(B-A)-1.0,PCAP+.02,ARISE)
        T2=np.gradient(q,axis=0);T2/=np.linalg.norm(T2,axis=1,keepdims=True);IN=np.c_[T2[:,1],-T2[:,0]];IN=np.where(((np.array([0,PCAP+3])-q)*IN).sum(1,keepdims=True)<0,-IN,IN)*.45
        for k in rng.integers(34,len(q)-34,15):tooth(m*[1,0,1]+d*(q[k,0]+IN[k,0])+np.array([0,q[k,1]+IN[k,1],0])-m/np.linalg.norm(m)*rng.uniform(-.07,.07),rng.uniform(.1,.45),rng.uniform(.015,.035))
    # sheets of flowstone on the wall, below the places where water comes through
    def sheet(az,top,l,w,S=None,obj='crust_flow'):
        n=26;t=np.linspace(0,1,n);sd=int(rng.integers(9999));f=lambda s:np.array([float(noise(np.array([[q*3.1,s,0.]]),sd)[0]) for q in t]);c=np.cumsum(rng.normal(0,.05,n))*w;h=w/2*(1-.72*t**1.4)*(1+.5*f(1.));L=np.c_[c-h*(1+.3*f(5.)),top-l*t];Rr=np.c_[c+h*(1+.3*f(9.)),top-l*t];g=Polygon(np.r_[L,Rr[::-1]]).buffer(-.012).buffer(.03)
        # fingers at the lower end
        for _ in range(int(3+w*4)):
            q=rng.uniform(-.42,.42)*w;y0=top-l*rng.uniform(.45,.9);g=g.union(LineString([(q,y0),(q+rng.normal(0,.03),y0-l*rng.uniform(.15,.45))]).buffer(rng.uniform(.018,.05)))
        u0=AZU(az) if S is None else 0;M=wallM if S is None else S;g=unary_union(g)
        for r in polys(g):
            r=Polygon(np.asarray(r.exterior.coords)+[u0,0]);bd=shapely.boundary(r);cap(p,obj,'ashlar',r,M,rng,h=.036,gap=.001,edge=.03,rough=.008,rf=5,lift=.015,depth=.05,chips=0,kind=3,uvrot=0,corner=0,tilt=0,wear=lambda A,P,bd=bd:(lambda D,g:.17*(1-np.exp(-D/.11))*(.8+.5*noise(P*[2.2,1.1,2.2],sd+4))+np.clip(D/.07,0,1)*(.060*(np.abs(np.sin(g))**.7-.55)+.012*np.sin(A[:,1]*38+3*noise(P*3,sd))))(shapely.distance(bd,shapely.points(A)),A[:,0]*21+2.4*noise(P*[1.3,.8,1.3],sd+2)),bite=False)
    for az,top,l,w in ((-8,6.45,2.0,.55),(-5.5,6.4,1.2,.28),(15.5,6.4,2.2,.7),(33,6.45,1.7,.4),(36,6.4,2.15,.6),(58,6.45,2.2,.75),(79,6.4,1.9,.5),(-31,6.45,2.2,.5),(-58,6.4,2.1,.7),(-80,6.4,1.6,.45),(95,6.4,2.0,.6),(-9,3.6,2.6,.34),(18,3.6,3.0,.44),(54,3.6,2.9,.40),(-54,3.6,2.9,.42),(81,3.7,2.4,.3),(36,3.6,2.8,.36),(90,3.6,3.0,.38),(-5,12,3.2,.6),(16,11.4,3.6,.8),(37,12,4.4,.7),(57,11,3.6,.8),(-30,11.4,3.0,.6),(-59,11.6,3.8,.8),(80,11.3,3.9,.8),(-82,11,3.6,.7)):sheet(az,top,l,w)
    for az,l,w in ((-49.0,.55,.8),(-42.3,.75,.7)):sheet(az,WIN['sill']-.13,l,w)
# ==================================================================================== where one may walk
def walk(p):
    s=STAIR;a=rad(s['az']);d=np.array([math.sin(a),-math.cos(a)]);t=np.array([-d[1],d[0]]);w=s['w']/2-.12;end=STAIR_R1+.52+s['land']-.3
    area=disc(WR-.95,96);area=area.difference(unary_union([Point(*pol(q,PR)[[0,2]]).buffer(PL1[0]+.22,quad_segs=6) for q in PIERS]))
    z=np.load(W+'/raw/rubble.npz');B=[]
    for k in z.files:
        if k.endswith('|P') and not k.startswith(('drift','rubble_sill','rubble_window_well')):P=z[k];m=(P[:,1]>.34)&(np.hypot(P[:,0],P[:,2])<WR+.5);B.append(P[m][:,[0,2]])
    cells=np.unique(np.round(np.concatenate(B)/.2).astype(int),axis=0)*.2;area=area.difference(unary_union([Point(*c).buffer(.36,quad_segs=2) for c in cells]).buffer(.05).simplify(.12))
    st=Polygon([d*q+t*e for q,e in ((s['r0']-.55,-w),(end,-w),(end,w),(s['r0']-.55,w))]);area=max(polys(area.difference(Polygon([d*q+t*e for q,e in ((s['r0']-.5,-w-.6),(end,-w-.6),(end,w+.6),(s['r0']-.5,w+.6))])).union(st)),key=lambda q:q.area).simplify(.05)
    y=lambda A:(lambda al,ac,g:np.where((ac<w+.01)&(al>s['r0']-.55),np.maximum(g,np.minimum((al-s['r0']+s['tread'])/s['tread']*s['rise']+s['y0']-.06,STAIR_TOP)),g))(A@d,np.abs(A@t),dip(A[:,0],A[:,1])-.012*(np.hypot(*A.T)>KERB+.05))
    pts=[ringpts(r,.6) for r in (area.exterior,*area.interiors)];b=area.bounds;gx,gz=np.meshgrid(np.arange(b[0],b[2],.75),np.arange(b[1],b[3],.75));G=np.c_[gx.ravel(),gz.ravel()];G=G[shapely.contains_xy(area.buffer(-.25),*G.T)];pts.append(G);pts.append(np.array([d*q+t*e for q in (s['r0']-.42,STAIR_R1,STAIR_R1+.5) for e in np.linspace(-w+.05,w-.05,5)]));K=np.linspace(0,TAU,97)[:-1];pts+=[np.c_[np.sin(K),np.cos(K)]*r_ for r_ in (R+.03,R+.25,KERB+.02)];A=np.concatenate(pts);T=Delaunay(A).simplices;c=A[T].mean(1);T=T[shapely.contains_xy(area,*c.T)];X=np.c_[A[:,0],y(A),A[:,1]];n=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]);T[n[:,1]<0]=T[n[:,1]<0][:,::-1];p.add('walk','none',X,T,A*0,(1,1,1),0)
# bites: where something heavy fell past, or frost has burst a corner. (centre, radius, how ragged, direction it was pushed in)
o,x,y,z=local(WIN['az']);un=lambda v:np.asarray(v,float)/np.linalg.norm(v);up3=np.array([0,1.,0])
SL.BITES+=[(o+x*2.05+y*5.25+z*.40,.55,.6,un(-z*.8+x*.5-y*.3)),(o+x*2.1+y*6.6+z*.35,.42,.6,un(-z*.7+x*.6))]
def bp(i,b,y,r,out=.12):        # on pier i, at bearing b around it (0: toward the camera, 90: right)
    c=pol(PIERS[i],PR);n=np.array([math.sin(rad(b)),0,math.cos(rad(b))]);hi=y>5;y=y-.55 if hi else y;rr=PSH+.28 if hi else PL1[0] if y<.55 else PL2[0] if y<.9 else PSH;SL.BITES.append((c+n*(rr+out)+up3*y,r,.55,un(-n-up3*(.75 if hi or y<.9 else .15))))
for q in ((3,20,5.42,.42),(3,-60,5.40,.30),(4,-28,5.44,.36),(4,60,5.40,.44),(2,35,5.40,.55),(2,110,5.42,.34),(5,-20,5.40,.48),(1,75,5.42,.58),(1,10,5.40,.36),(6,-55,5.42,.52),(6,20,5.42,.40),(3,-35,2.5,.24),(4,48,3.7,.22),(5,-95,4.0,.26),(6,-20,1.3,.30),(2,30,.52,.36),(4,15,.52,.28),(1,60,.52,.42),(6,-75,.52,.36),(5,-50,.88,.24),(3,60,.52,.30),(1,95,3.9,.28)):bp(*q)
for a_,y_,r_ in ((33,4.10,.36),(-9.5,4.10,.28),(57,4.12,.40),(80,4.10,.28),(-73,4.10,.40),(-57,4.12,.30),(14,4.12,.22),(48,4.1,.24),(3,6.56,.25),(-83,6.55,.34),(38,6.55,.3),(72,.36,.34),(-12,.36,.28),(42,.36,.3),(-58,.36,.36)):SL.BITES.append((pol(a_,WR-(.66 if y_<4.5 and y_>1 else .36 if y_>1 else .84),y_+.06),r_,.55,un(pol(a_,1)-up3*.55)))
if __name__=='__main__':
    os.makedirs(W+'/raw',exist_ok=True)
    for a in sys.argv[1:]:
        t=time.time();p=Pile();globals()[a](p);G=p.get();np.savez(f'{W}/raw/{a}.npz',**{f'{o}|{m}|{k}':v for (o,m),d in G.items() for k,v in d.items()})
        print(a,{f'{o}|{m}':len(d['F']) for (o,m),d in G.items()},'total',sum(len(d['F']) for d in G.values()),f'{time.time()-t:.0f}s',flush=True)
