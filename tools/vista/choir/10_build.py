# Lays every stone of the crypt. python 10_build.py <part> [..]: writes W/raw/<part>.npz. Parts: floor wall pier vault stair rubble rock
import os,sys,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from stonelib import *
import stonelib as SL,layout as LY
from layout import WR,PR,PSH,PCAP,PL1,PL2,SILL,NW,NSPR,NAPX,ND,CORN,STR2,PIERS,STUMP,BAYS,STEP,WIN,STAIR,PIER_NICHE,WATER,STAIR_TOP,STAIR_R1,R,KERB
W=os.environ['W'];rad=math.radians
def pol(az,r,y=0.):a=rad(az);return np.array([r*math.sin(a),y,-r*math.cos(a)])
wrap=lambda a:(a+180)%360-180
# how high the wall still stands, by bearing. Broken by hand: low where the camera looks in, the left side torn deeper than the right
HB=[-180,-172,-160,-150,-143,-137,-130,-124,-119,-115,-110,-106,-102,-98.5,-97,97,103,108,111,115,119,124,128,133,138,143,150,160,180]
HY=[.95,.9,1.15,.8,1.05,1.5,2.2,1.9,3.5,3.9,3.6,5.2,5.6,8.6,13,13,13,9.4,7.4,6.7,4.2,4.0,3.1,2.9,1.7,1.0,1.25,.85,.95]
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
STONE=(.60,.585,.55);DARK=(.42,.41,.39)
# ==================================================================================== floor
def dip(x,z):                    # the ground has sunk outside the kerb, differently everywhere
    r=np.hypot(x,z);p=np.c_[np.ravel(x)*.19,0*np.ravel(x),np.ravel(z)*.19];n=fbm(p,5,3).reshape(np.shape(x));a=np.degrees(np.arctan2(x,-z));k=np.clip((r-KERB)/2.2,0,1);s=np.clip(1-np.abs(wrap(a-STAIR['az']))/17,0,1);return -k*(.025+.125*np.clip(n*1.9+.35,0,1))*(1-.75*s)
def arc(r0,r1,a0,a1,n=9):t=np.radians(np.linspace(a0,a1,n));return Polygon(np.r_[np.c_[np.sin(t)*r0,-np.cos(t)*r0],np.c_[np.sin(t)*r1,-np.cos(t)*r1][::-1]])
def disc(r,n=128):return Point(0,0).buffer(r,quad_segs=n//4)
def floor(p):
    rng=np.random.default_rng(11);S=(.62,.61,.585);flat=dict(mat='flag',rough=.0042,rf=3.1,edge=.017,h=.058,maxh=0.,tilt=.0016,kind=0,depth=.06,gap=.017)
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
                if rng.random()<.035 and not k.get('sure'):continue
                kk.update(maxh=None,tilt=.016,lift=-.012+rng.normal(0,.016),rough=.007,edge=.022,depth=.10,M=floor_(dip),gap=.024)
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
def niche_surface(o,x,y,z,w,sp,ap,dep,front=lambda x:0*x):
    U=.5*math.pi*math.sqrt((w*w/4+dep*dep)/2)
    def Pf(u,v):
        s=np.clip(u/U,-1,1)*math.pi/2;h=hw(v,w,sp,ap);d=dep*(h/(w/2))**.55;X=h*np.sign(np.sin(s))*np.abs(np.sin(s))**.82;Z=front(X)-d*np.cos(s)**.72;return o+X[:,None]*x+v[:,None]*y+Z[:,None]*z
    ctr=o+y*sp*.6+z*.6;return fd(Pf,lambda P:np.c_[ctr[0]-P[:,0],(ctr[1]-P[:,1])*.6,ctr[2]-P[:,2]]),U
HOOD=[(-.115,.0),(-.11,.055),(-.07,.075),(-.035,.05),(0,.085),(.04,.105),(.085,.09),(.115,.05),(.12,-.02)]
def colonnette(p,obj,c,y0,y1,r,rng,tone):
    pr=[(r*1.9,0),(r*1.9,.07),(r*1.55,.10),(r*1.62,.135),(r*1.15,.175),(r*1.05,.20)];pr+=[(r,.24),(r*.97,y1-y0-.30),(r*1.0,y1-y0-.27),(r*1.22,y1-y0-.25),(r*1.02,y1-y0-.225),(r*1.25,y1-y0-.15),(r*1.95,y1-y0-.07),(r*2.0,y1-y0-.05),(r*2.0,y1-y0)];L=vlen(pr)
    lathe(p,obj,(c[0],y0,c[2]),pr,rng,[(0,L[5],1),(L[5],L[7],1),(L[7],L[14],1)],h=.045,gap=.004,edge=.006,rough=.004,rf=9,chips=2,corner=0,tone=tone,kind=1,depth=.02)
def wall(p):
    rng=np.random.default_rng(23);nich=LY.wall_niches();name=lambda az:'wall_'+('left' if az<-67.5 else 'window' if az<-22.5 else 'far' if az<22.5 else 'farright' if az<67.5 else 'right') if abs(az)<112 else 'wall_near'
    bm=dict(h=.062,gap=.009,edge=.016,rough=.007,rf=3.2,chips=2,kind=1,depth=.05);gone={'wall_right_4x'}
    # foot of the wall: a bench with a rounded edge, broken by the stair
    wp=[(WR-.27,-.42),(WR-.27,.20),(WR-.25,.29),(WR-.20,.355),(WR-.13,SILL),(WR+.16,SILL)];M=ringM(wp,True);L=M.L;e=split(AZU(-180),AZU(180),1.05,rng,.2);sa=STAIR['az'];sw=math.degrees((STAIR['w']/2+.45)/WR)
    for a,b in zip(e[:-1],e[1:]):
        az=UAZ((a+b)/2)
        if abs(wrap(az-sa))<sw+1.8 or HT(az)<.55:continue
        cap(p,name(az),'ashlar',box(a,0,b,L),M,rng,tone=STONE,**{**bm,'edge':.03,'chips':4})
    # openings
    cut=[]
    for n,az in nich:o=pointed(NW,NSPR,NAPX,SILL-.2);cut.append(Polygon(o+[AZU(az),0]))
    wo=pointed(WIN['w'],WIN['spring'],WIN['apex'],WIN['sill'],22);wcut=Polygon(wo+[AZU(WIN['az']),0]);CUT=unary_union(cut+[wcut])
    # arcade storey, then the plain storey above the cornice
    U0,U1=AZU(-180),AZU(180);stand=lambda u,v:v+.12<HT(UAZ(u)) and abs(wrap(UAZ(u)-sa))>sw
    pl=[]
    for k in range(26):         # torn plaster, high up and between the niches
        az=rng.uniform(-100,108);pl.append(blob((AZU(az),rng.uniform(4.6,6.4)),rng.uniform(.8,2.3),rng.uniform(.5,1.3),rng))
    pl=unary_union(pl).intersection(box(AZU(-104),4.16,AZU(112),STR2-.05)).difference(CUT.buffer(.28))
    built=[]
    for q in polys(pl):
        g=[q]
        for _ in range(2):
            x0,y0,x1,y1=q.bounds;l=LineString(jag((rng.uniform(x0,x1),y0),(rng.uniform(x0,x1),y1),rng,.07,6)).buffer(.006);g=[r for s in g for r in polys(s.difference(l),.02)]
        for r in g:
            if HT(UAZ(r.centroid.x))>r.centroid.y:built.append(r.buffer(-.03));cap(p,name(UAZ(r.centroid.x)),'plaster',r,wallM,rng,h=.08,gap=.004,lift=.024,edge=.018,rough=.010,rf=1.3,chips=5,kind=5,depth=.05,uvrot=0,tone=(.60,.585,.545),corner=0)
    built=unary_union([b.buffer(.05) for b in built]).buffer(-.05)
    for v0,v1,hh,ww in ((SILL,CORN[0]+.05,.50,1.02),(CORN[1]-.05,STR2,.56,1.22)):
        for q in courses(rng,U0,U1,v0,v1,hh,ww,stand,CUT):
            c=q.centroid;az=UAZ(c.x);t=HT(az)-c.y;top=t<.95 and abs(az)>92;gr=np.array(STONE)*(1.0 if rng.random()>.1 else .8)
            if built.contains(q):continue
            cap(p,name(az),'ashlar',q,wallM,rng,tone=gr,lift=rng.normal(0,.006),**{**bm,**(dict(depth=1.0,rows=6,rough=.012) if top else {})})
    # joints behind everything
    a=np.linspace(U0,U1,420);v=np.linspace(-.3,STR2+.1,26)
    grid(p,'wall_backing','ashlar',wallM,a,v,-.036,CUT.buffer(-.02),lambda u,v:v<HT(UAZ(u))-.35 and abs(wrap(UAZ(u)-sa))>sw,(.34,.33,.31))
    # niches
    for n,az in nich:
        o,x,y,z=local(az);t=np.array(STONE)*rng.uniform(.80,.98);M,U=niche_surface(o-z*.02,x,y,z,NW,NSPR,NAPX,ND);nm=name(az)
        for q in courses(rng,-U,U,SILL-.02,NAPX-.012,.46,.70,None,None):cap(p,nm,'ashlar',q,M,rng,h=.065,gap=.010,edge=.014,rough=.006,chips=1,kind=1,depth=.03,tone=t*.92)
        fl=Polygon(np.r_[[[NW/2,.06]],np.c_[np.cos(np.linspace(0,math.pi,20))*NW/2,-np.sin(np.linspace(0,math.pi,20))**.8*ND],[[-NW/2,.06]]]);Q=plane(o+y*(SILL+.004),x,-z)
        cap(p,nm,'ashlar',Polygon(np.asarray(fl.exterior.coords)*[1,-1]),Q,rng,h=.07,edge=.012,rough=.006,tone=t,kind=1,uvrot=0)
        hp=pointed(NW,NSPR,NAPX,NSPR-.02,16);S=lambda A,u0=AZU(az):wallM(A+[u0,0]);line=line_offset(hp,.02);
        H=strip(S,line,HOOD);H2=strip(S,line,[(a,b) for a,b in HOOD][::-1]);k=(H if True else H2);e=split(0,H.L,.36,rng,.1)
        for a,b in zip(e[:-1],e[1:]):cap(p,nm,'ashlar',box(a,0,b,H.W),H,rng,h=.042,gap=.007,edge=.009,rough=.004,rf=7,chips=2,kind=1,depth=.03,tone=t*1.05)
        for s in (-1,1):
            if n in ('wall_window_3',) and s>0:continue
            colonnette(p,nm,o+x*s*(NW/2+.13)+z*.075,SILL,NSPR,.078,rng,t*1.05)
    # cornice: the long ledge for the candles
    y0,y1,out=CORN;cp=smooth_prof([(WR+.02,y0-.10),(WR-.05,y0-.06),(WR-.09,y0),(WR-.12,y0+.02),(WR-.25,y0+.08),(WR-.34,y0+.12),(WR-out,y0+.13),(WR-out,y1-.02),(WR-out+.02,y1),(WR+.10,y1+.02)],1,.25);C=ringM(cp,True);e=split(U0,U1,1.16,rng,.2)
    for a,b in zip(e[:-1],e[1:]):
        az=UAZ((a+b)/2)
        if HT(az)<y1+.25:continue
        cap(p,name(az),'ashlar',box(a,0,b,C.L),C,rng,h=.05,gap=.012,edge=.014,rough=.006,rf=4,chips=5,kind=1,depth=.10,tone=np.array(STONE)*1.04,corner=.4)
    sp=smooth_prof([(WR+.02,STR2-.20),(WR-.03,STR2-.16),(WR-.10,STR2-.10),(WR-.20,STR2-.05),(WR-.21,STR2+.03),(WR-.03,STR2+.12),(WR+.06,STR2+.13)],1,.25);C=ringM(sp,True);e=split(U0,U1,1.0,rng,.2)
    for a,b in zip(e[:-1],e[1:]):
        az=UAZ((a+b)/2)
        if HT(az)<STR2+.4 or abs(az-WIN['az'])<math.degrees((WIN['w']/2+.32)/WR)+1.4:continue
        cap(p,name(az),'ashlar',box(a,0,b,C.L),C,rng,h=.05,gap=.011,edge=.012,rough=.005,rf=4,chips=4,kind=1,depth=.08,tone=STONE)
    # shafts behind the piers and corbels in the middle of the bays carry the ribs of the vault
    RB=[(-.21,-.02),(-.21,.08),(-.15,.10),(-.13,.17),(-.07,.19),(-.055,.27),(0,.30),(.055,.27),(.07,.19),(.13,.17),(.15,.10),(.21,.08),(.21,-.02)]
    for az in (-112.5,-67.5,-22.5,22.5,67.5,112.5,-90,0,45,90):
        half=az in (-90,0,45,90);y0=4.45 if half else SILL;top=min(12.55,float(HT(az))-.1)
        if top<y0+.5:continue
        ys=np.linspace(y0,top,60);H=strip(wallM,np.c_[np.full(60,AZU(az)),ys],RB);e=split(0,H.L,.52 if half else .62,rng,.1);nm='vault_ribs' if y0>STR2 else name(az)
        for a,b in zip(e[:-1],e[1:]):
            if y0+a>STR2-.25 and y0+a<STR2+.2 and not half:continue
            cap(p,'vault_wall_ribs' if y0+a>STR2 else name(az),'ashlar',box(a,0,b,H.W),H,rng,h=.052,gap=.010,edge=.013,rough=.005,rf=5,chips=3,kind=1,depth=.05,tone=STONE)
        if half:                 # corbel
            o,x,y,z=local(az);lathe(p,name(az),(o+z*.03)-[0,o[1]-4.16,0],[(.03,-.0),(.10,.02),(.13,.09),(.20,.17),(.27,.24),(.30,.30),(.30,.36),(.1,.37)],rng,[(0,vlen([(.03,-.0),(.10,.02),(.13,.09),(.20,.17),(.27,.24),(.30,.30),(.30,.36),(.1,.37)])[-1],1)],h=.04,edge=.01,kind=1,tone=STONE)
    # the great window: deep splayed reveal, moulding, a sill of broken slabs
    o,x,y,z=local(WIN['az']);u0=AZU(WIN['az']);S=lambda A:wallM(A+[u0,0]);nm='wall_window';wl=pointed(WIN['w'],WIN['spring'],WIN['apex'],WIN['sill']-.12,22);s=vlen(wl);D=1.5
    def rev(u,v):
        q=np.c_[np.interp(u,s,wl[:,0]),np.interp(u,s,wl[:,1])];f=((wallP(q[:,0]+u0,q[:,1])-o)@z)+.03;zz=f+(-1.38-f)*(v/D);k=1-.055*np.clip((-zz-.36)/.05,0,1)*np.clip((zz+.66)/.05,0,1)*-1;c=np.array([0,WIN['spring']-.6]);q=c+(q-c)*k[:,None];return o+q[:,:1]*x+q[:,1:]*y+zz[:,None]*z
    M=fd(rev,o+y*WIN['spring']-z*.7,.004)
    for q in courses(rng,0,s[-1],0,D,.5,.44,None,None):
        cap(p,nm,'ashlar',q,M,rng,h=.055,gap=.011,edge=.014,rough=.007,kind=1,depth=.05,tone=np.array(STONE)*.95)
    H=strip(S,line_offset(wl,.13),[(-.15,-.03),(-.14,.05),(-.09,.07),(-.07,.13),(-.01,.15),(.03,.11),(.06,.18),(.12,.21),(.18,.18),(.21,.10),(.22,-.03)]);e=split(0,H.L,.45,rng,.1)
    for a,b in zip(e[:-1],e[1:]):
        if 1.2<a<2.05:continue   # torn out with the lower right of the window
        cap(p,nm,'ashlar',box(a,0,b,H.W),H,rng,h=.045,gap=.009,edge=.012,rough=.006,rf=5,chips=3,kind=1,depth=.05,tone=STONE)
    cap(p,nm,'broken',box(-WIN['w']/2-.1,-1.5,WIN['w']/2+.1,.05),lambda A:(o+A[:,:1]*x+(WIN['sill']-.24)*y+A[:,1:]*z,np.broadcast_to(y,(len(A),3))),rng,h=.08,edge=.05,rough=.05,rf=2.5,chips=8,kind=1,depth=.4,rows=3,tone=(.55,.53,.5),corner=0)
    Q=lambda A:(lambda P:(o+A[:,:1]*x+(WIN['sill']-.10-.16*np.clip(-A[:,1:]*-1,0,None)*0+(-.12*(A[:,1:])))*y+A[:,1:]*z,np.broadcast_to((y*.992+z*.12),(len(A),3))))(0)
    for q in courses(rng,-WIN['w']/2-.05,WIN['w']/2+.05,-1.45,.20,.55,.75,None,blob((1.1,.22),.62,.42,rng)):cap(p,nm,'ashlar',q,Q,rng,h=.05,gap=.016,edge=.022,rough=.010,rf=4,chips=5,kind=1,depth=.45,rows=3,tone=np.array(STONE),lift=rng.normal(0,.02),tilt=.02)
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
        f=rad(LY.pier_face(az));S=np.array(STONE)*rng.uniform(.93,1.05);k=dict(kind=4,tone=S)
        # foot: two steps, the lower one stands in the water and carries the candles
        a,b=PL1;f1=[(a+.04,-.42),(a+.04,.13),(a+.015,.17),(a,.20),(a-.01,b-.05),(a-.05,b),(PL2[0]-.12,b+.02)];L=vlen(f1);lathe(p,nm,c,f1,rng,[(0,L[2],9),(L[2],L[-1],8)],h=.055,gap=.014,edge=.026,rough=.009,rf=3.4,chips=6,depth=.10,corner=.5,**k)
        a,b2=PL2;f2=[(a,b-.02),(a,b2-.10),(a-.03,b2-.04),(a-.09,b2),(PSH-.70,b2+.01)] if stump else [(a,b-.02),(a,b2-.10),(a-.03,b2-.04),(a-.09,b2),(PSH-.62,b2+.005)];L=vlen(f2);lathe(p,nm,c,f2,rng,[(0,L[-1],7)],h=.055,gap=.013,edge=.022,rough=.008,chips=5,depth=.08,**k)
        if stump:                # a torn stub and the rubble core of the shaft
            for r0,n,hh in ((.95,7,stump+.10),(.50,4,stump+.02)):
                for j in range(n):
                    t=TAU*(j+rng.uniform(-.2,.2))/n;V,F,tn=block(rng,(.62,rng.uniform(.22,.42),.5),9,.7,.05,.02);loose(p,nm,rng,V,F,tn,c+[math.sin(t)*r0,b2+.08,math.cos(t)*r0],euler(rng.normal(0,.12),t,rng.normal(0,.12)),S,4)
            continue
        # moulded base, shaft with the saint's niche, ring, capital
        bs=smooth_prof([(PSH+.20,b2-.01),(PSH+.22,b2+.05),(PSH+.17,b2+.10),(PSH+.10,b2+.115),(PSH+.09,b2+.15),(PSH+.11,b2+.18),(PSH+.05,b2+.215),(PSH,b2+.225)],1,.25)
        ref=PSH;half=(PIER_NICHE['w']/2+.10)/PSH;M=revolve(c,bs,False,ref);e=split((f+half)*ref,(f+TAU-half)*ref,.78,rng,.15)
        for a,b in zip(e[:-1],e[1:]):cap(p,nm,'ashlar',box(a,0,b,M.L),M,rng,h=.045,gap=.010,edge=.012,rough=.005,rf=5,chips=3,depth=.05,**k)
        SM=lambda A:(lambda t,y:(lambda r:(np.c_[c[0]+np.sin(t)*r,y,c[2]+np.cos(t)*r],np.c_[np.sin(t),0*t,np.cos(t)]))(SHAFT_R(y)))(A[:,0]/ref,A[:,1])
        N=PIER_NICHE;fr=lambda X:np.sqrt(np.maximum(PSH**2-X**2,0));no=Polygon(pointed(N['w'],N['spring'],N['apex'],b2-.3)+[f*ref,0]);y0=b2+.21
        lan=[]
        for s in (-1,1):         # blind lancets on both flanks
            for q in (1.18,2.2):lan.append((f+s*q)*ref)
        LP=pointed(.62,2.75,3.40,1.30,12);hollow=unary_union([Polygon(LP+[u,0]) for u in lan])
        for q in courses(rng,f*ref-math.pi*ref,f*ref+math.pi*ref,y0,3.86,.58,1.25,None,no):
            for g,l in ((q.difference(hollow),0),(q.intersection(hollow),-.05)):
                for r in polys(g,.006):cap(p,nm,'ashlar',r,SM,rng,h=.05,gap=.006,lift=l+rng.normal(0,.003),edge=.011,rough=.007,rf=3.4,chips=2,depth=.06,**k)
        for u in lan:
            H=strip(SM,LP+[u,0],[(-.05,-.05),(-.035,.012),(0,.032),(.035,.022),(.05,-.01)]);e=split(0,H.L,.55,rng,.1)
            for a,b in zip(e[:-1],e[1:]):cap(p,nm,'ashlar',box(a,0,b,H.W),H,rng,h=.045,gap=.006,edge=.006,rough=.003,chips=1,depth=.02,**k)
        x=np.array([math.cos(f),0,-math.sin(f)]);z=np.array([math.sin(f),0,math.cos(f)]);NM,U=niche_surface(c,x,np.array([0,1.,0]),z,N['w'],N['spring'],N['apex'],N['depth'],fr)
        for q in courses(rng,-U,U,b2-.02,N['apex']-.012,.46,.70):cap(p,nm,'ashlar',q,NM,rng,h=.06,gap=.009,edge=.012,rough=.006,chips=1,depth=.03,kind=4,tone=S*.9)
        hp=line_offset(pointed(N['w'],N['spring'],N['apex'],b2+.02,14),.02)+[f*ref,0];H=strip(SM,hp,HOOD);e=split(0,H.L,.40,rng,.1)
        for a,b in zip(e[:-1],e[1:]):cap(p,nm,'ashlar',box(a,0,b,H.W),H,rng,h=.042,gap=.007,edge=.009,rough=.004,rf=7,chips=2,depth=.03,kind=4,tone=S*1.04)
        rm=smooth_prof([(PSH-.06,3.84),(PSH+.02,3.86),(PSH+.05,3.91),(PSH+.13,3.93),(PSH+.15,3.99),(PSH+.12,4.05),(PSH+.03,4.07),(PSH+.02,4.12),(PSH-.05,4.13)],1,.25);lathe(p,nm,c,rm,rng,[(0,vlen(rm)[-1],8)],h=.042,gap=.009,edge=.010,rough=.005,rf=5,chips=3,depth=.05,**k)
        for q in courses(rng,0,TAU*ref,4.11,4.72,.32,1.3):cap(p,nm,'ashlar',q,SM,rng,h=.05,gap=.006,edge=.011,rough=.007,rf=3.4,chips=2,depth=.06,**k)
        cp=smooth_prof([(PSH-.06,4.70),(PSH+.06,4.73),(PSH+.09,4.79),(PSH+.02,4.84),(PSH+.05,4.92),(PSH+.16,5.02),(PSH+.33,5.09),(PSH+.36,5.12)],1,.25);lathe(p,nm,c,cp,rng,[(0,vlen(cp)[-1],8)],h=.045,gap=.010,edge=.012,rough=.006,chips=3,depth=.07,**k)
        ab=[(PSH+.36,5.10),(PSH+.42,5.13),(PSH+.42,PCAP-.05),(PSH+.38,PCAP),(.3,PCAP+.01)];lathe(p,nm,c,ab,rng,[(0,vlen(ab)[-1],11)],h=.055,gap=.022,edge=.024,rough=.009,chips=6,depth=.12,corner=.6,**k)
# ==================================================================================== vault
ARCH=[(-.50,-.50),(-.50,-.06),(-.42,-.03),(-.40,.07),(-.31,.09),(-.28,.17),(-.23,.21),(-.21,.28),(-.12,.31),(-.09,.38),(0,.42),(.09,.38),(.12,.31),(.21,.28),(.23,.21),(.28,.17),(.31,.09),(.40,.07),(.42,-.03),(.50,-.06),(.50,-.50)]
RIB=[(-.27,-.34),(-.27,-.02),(-.20,.01),(-.18,.10),(-.11,.13),(-.09,.22),(0,.27),(.09,.22),(.11,.13),(.18,.10),(.20,.01),(.27,-.02),(.27,-.34),(.0,-.36)]
def arch_path(s,sp,rise,n=60):   # pointed arch between -s/2 and s/2
    r=((s/2)**2+rise**2)/s;t=math.acos((r-s/2)/r);a=np.linspace(0,t,n);X=s/2-r+r*np.cos(a);Y=sp+r*np.sin(a);return np.r_[np.c_[X,Y],np.c_[-X,Y][::-1][1:]]
def rib(p,obj,path,side,prof,inside,rng,size=.58,ends=False,**k):
    M=sweep(path,side,prof);q=M(np.array([[M.L*.5,M.W*.5]]))[1][0]
    if q@(np.asarray(inside)-M.path[len(M.path)//2])<0:M=sweep(np.asarray(path)[::-1],side,prof)
    e=split(0,M.L,size,rng,.08);E=list(zip(e[:-1],e[1:]))
    for a,b in E:cap(p,obj,'ashlar',box(a,0,b,M.W),M,rng,**{**dict(h=.055,gap=.007,edge=.012,rough=.007,rf=4,chips=3,kind=5,depth=.08,tone=STONE,corner=.3),**k})
    if ends:
        for u,s in ((0,-1),(M.L,1)):torn_end(p,obj,M.path,side,prof,u,s,rng)
def torn_end(p,obj,path,side,prof,u,s,rng):
    path=np.asarray(path);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];C=np.array([np.interp(u,l,path[:,i]) for i in range(3)]);v=np.clip(u-s*.06,0,l[-1]);D=np.array([np.interp(v,l,path[:,i]) for i in range(3)]);T=(C-D)/np.linalg.norm(C-D);t=T*s;S=np.asarray(side,float);B=np.cross(S,t);B/=np.linalg.norm(B)
    E=lambda A:(C-T*.03+A[:,:1]*S+A[:,1:]*B,np.broadcast_to(T,(len(A),3)))
    for g in polys(Polygon(np.asarray(prof)).buffer(0)):cap(p,obj,'broken',g,E,rng,h=.055,gap=.001,edge=.04,rough=.05,rf=4,chips=5,kind=5,depth=.05,tone=(.62,.6,.56),corner=0)
def vault(p):
    rng=np.random.default_rng(41);C=[pol(a,PR) for a in PIERS];up=np.array([0,1.,0])
    for i,(a,b) in enumerate(((2,3),(3,4),(4,5),(1,2),(5,6))):       # arches from pier to pier; the two nearest the camera have fallen, only their feet are left
        A,B=C[a],C[b];m=(A+B)/2;d=(B-A)/np.linalg.norm(B-A);n=-m/np.linalg.norm(m);w=np.linalg.norm(B-A)-1.0;q=arch_path(w,PCAP+.02,7.5);pt=m*[1,0,1]+q[:,:1]*d+q[:,1:]*up
        if i>2:
            l={3:((None,3.8),(None,.9)),4:((None,1.0),(None,3.2))}[i];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pt,axis=0),axis=1))];     # path runs from B to A
            for part in (pt[s<l[0][1]],pt[s>s[-1]-l[1][1]]):
                if len(part)>4:rib(p,'vault_arch_stubs',part,n,ARCH,m+up*6,rng,.5,True)
            continue
        rib(p,f'vault_arch_{["left","far","right"][i]}',pt,n,ARCH,m+up*6,rng,.56)
        # wall over the arch, up to where the dome has fallen in
        q2=arch_path(w+.86,PCAP-.3,7.95);W2=np.linalg.norm(B-A)/2;under=Polygon(np.r_[q2,[[-w,-3],[w,-3]]]).buffer(0);S=plane(m*[1,0,1]+n*.30,d,up);rag=int(rng.integers(999))
        tp=lambda u:12.3+.9*float(fbm(np.array([[u*.33,i*3.,0]]),rag,3)[0])*1.6
        for g in courses(rng,-W2,W2,PCAP,13.8,.40,.80,lambda u,v:v<tp(u),under):
            t=tp(g.centroid.x)-g.centroid.y<.8;cap(p,'vault_spandrels','ashlar',g,S if (np.cross(d,up)@n)>0 else plane(m*[1,0,1]+n*.30+d*0,-d*-1,up),rng,h=.085,gap=.014,edge=.020,rough=.009,rf=2.6,chips=2,kind=5,depth=.7 if t else .08,rows=4 if t else 1,tone=np.array(STONE)*.92)
        grid(p,'vault_backing','ashlar',S,np.linspace(-W2,W2,40),np.linspace(PCAP,12.6,36),-.05,under.buffer(-.1),lambda u,v:v<tp(u)-.5,(.34,.33,.31))
    for a in PIERS:
        if a in STUMP:continue
        c=pol(a,PR);o=c/np.linalg.norm(c);t=np.array([o[2],0,-o[0]]);nr=abs(a)>100;sp=[(.98,PCAP-.01),(.95,PCAP+.45)]+([(.80,PCAP+.95),(.55,PCAP+1.25),(.1,PCAP+1.3)] if not nr else [(.2,PCAP+.47)]);V=vlen(sp);lathe(p,'vault_springers',c,sp,rng,[(0,V[1],6)]+([(V[1],V[2],5),(V[2],V[-1],4)] if not nr else [(V[1],V[-1],5)]),h=.06,edge=.016,gap=.008,rough=.01,chips=4,kind=5,tone=STONE,depth=.1)
        if nr:                   # what is left of the vault on the broken ones
            for j in range(11):
                q=rng.uniform(0,TAU);l=rng.uniform(.1,.95);k=j/11;z=rng.uniform(.35,.75)*(1-.5*k);VV,F,tn=block(rng,(z*1.2,z*.7,z),9,.9,.04,.02);loose(p,'vault_springers',rng,VV,F,tn,c+[math.sin(q)*l,PCAP+.46+z*.26+(.18*k),math.cos(q)*l],euler(rng.normal(0,.2),q,rng.normal(0,.2)),STONE,5)
        y=np.linspace(PCAP,{-22.5:11.6,22.5:12.1,-67.5:10.2,67.5:11.2,-112.5:6.8,112.5:7.1}[a],50);r=PR-.60-(17-np.sqrt(289-(y-PCAP)**2));rib(p,'vault_dome_ribs',o*r[:,None]+up*y[:,None],t,RIB,c*0+up*6,rng,.56,True)
        if not nr or HT(a)>8.6:
            q=np.linspace(0,math.pi/2,24);r=PR+.72+1.75*(1-np.cos(q));y=PCAP+3.0*np.sin(q);rib(p,'vault_dome_ribs',o*r[:,None]+up*y[:,None],t,RIB,o*16+up*5,rng,.56)
    # the shell of the dome: rubble masonry under old plaster that has cracked and come down in places
    U0,U1=AZU(-101),AZU(111);wo=Polygon(line_offset(pointed(WIN['w'],WIN['spring'],WIN['apex'],WIN['sill'],22),.1)+[AZU(WIN['az']),0]).buffer(.02);TOP=12.75
    dom=box(U0,STR2+.08,U1,TOP).difference(wo.buffer(.12))
    holes=[((-8,8.6),1.5,.9),((13,9.9),1.0,1.4),((31,8.2),1.3,1.0),((52,9.7),1.6,1.1),((58,7.4),.8,.5),((-31,10.2),1.1,1.2),((-60,8.1),1.4,.9),((-80,9.6),1.6,1.3),((-93,7.6),1.0,1.0),((78,8.3),1.7,1.2),((95,9.6),1.7,1.8),((4,7.2),.7,.35),((-17,11.2),1.4,.8),((104,7.9),1.2,1.3),((38,11.3),1.6,.7)]
    bare=unary_union([blob((AZU(a),y),rx,ry,rng,90,.45) for (a,y),rx,ry in holes]+[blob((AZU(WIN['az']),WIN['apex']-.6),2.3,1.9,rng,90,.3)]);stand=lambda u,v:v+.1<HT(UAZ(u))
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
            r=r.intersection(Polygon([(u,0) for u in (x0-1,x1+1)][::1]+[(u,float(HT(UAZ(u)))-.05) for u in np.linspace(x1+1,x0-1,60)]).buffer(0))
            for t in polys(r,.02):built.append(t.buffer(-.04));cap(p,'vault_shell','plaster',t,wallM,rng,h=.088,gap=.003,lift=.030+rng.normal(0,.005),edge=.020,rough=.016,rf=.9,chips=6,kind=5,depth=.06,uvrot=0,corner=0,tone=(.62,.605,.565),round_=.004)
    built=unary_union([b.buffer(.05) for b in built]).buffer(-.05)
    for g in courses(rng,U0,U1,STR2+.06,TOP,.27,.52,stand,None):
        if built.contains(g):continue
        for r in polys(g.difference(wo)):cap(p,'vault_shell','ashlar',r,wallM,rng,h=.085,gap=.016,edge=.022,rough=.012,rf=3,chips=2,kind=6,depth=.06,tone=np.array(STONE)*.86)
    grid(p,'vault_backing','ashlar',wallM,np.linspace(U0,U1,170),np.linspace(STR2,TOP,34),-.062,wo,lambda u,v:v<HT(UAZ(u))-.2,(.30,.29,.27))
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
    for g in courses(rng,-w/2-.1,w/2+.1,R0,R0+s['land']+1.0,.74,.95):cap(p,'entry_steps','flag',g,Q,rng,h=.055,gap=.016,edge=.018,rough=.005,chips=3,kind=8,depth=.08,tone=(.6,.59,.565),lift=-abs(rng.normal(0,.006)),tilt=.004)
    # low flanking walls, mostly gone, stepping up with the stair
    for sd in (-1,1):
        q=s['r0']-.15
        while q<R0+s['land']:
            l=rng.uniform(.55,.95);n=1 if rng.random()<.6 else 2;yb=s['y0']+max(0,min((q+l*.5-s['r0'])/s['tread'],s['n']-1))*s['rise']
            for j in range(n if q>15.5 else 1):
                V,F,tn=block(rng,(.52,.46,l*.97),10,.35,.04,.012);loose(p,'entry_flank',rng,V,F,tn,d*(q+l/2)+t*sd*(w/2+.30+rng.normal(0,.03))+up*(yb+.18+j*.42),euler(rng.normal(0,.03),-a+rng.normal(0,.05),rng.normal(0,.03)),STONE,1)
            q+=l
        for j in range(4):       # the two jambs of the doorway above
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
    fall(-120,14.9,7.5,1.0,120,.95,'rubble_left');fall(125,14.8,7.0,1.05,150,1.0,'rubble_right');fall(-35.5,15.0,4.2,.75,70,.72,'rubble_window');fall(97,15.2,3.2,.5,34,.55,'rubble_right');fall(-142,14.6,6,.9,40,.6,'rubble_left');fall(143,14.5,5,.9,46,.62,'rubble_right');fall(8,15.4,6,.35,20,.32,'rubble_far');fall(-80,15.2,4,.4,20,.36,'rubble_left')
    # hand placed: pieces of the arches that have come down, still showing their mouldings
    up=np.array([0,1.,0])
    for az,r,yaw,l,y,rl,pt in ((-127,13.0,40,1.25,.05,.5,.10),(-118.5,15.4,115,.95,.75,-.3,.25),(131,12.9,-28,1.35,.04,2.6,.06),(121,15.3,70,1.0,.95,.6,-.35),(137,14.9,10,.8,.35,-.5,.2),(-45.5,13.4,64,1.0,-.04,.4,.08),(88,14.2,100,.9,-.02,2.4,.05),(-33,14.6,20,.6,.25,1.2,.3)):
        c=pol(az,r,y+.12);a=rad(yaw);D=np.array([math.cos(a)*math.cos(pt),math.sin(pt),math.sin(a)*math.cos(pt)]);sd=np.cross(D,up);sd/=np.linalg.norm(sd);b=np.cross(sd,D);sd,b=sd*math.cos(rl)+b*math.sin(rl),b*math.cos(rl)-sd*math.sin(rl);pr=[(x*.82,q*.82) for x,q in (ARCH if l>.9 else RIB)];pr=pr+[pr[0]] if l<=.9 else pr+[(0,-.44),pr[0]]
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
    def dw(u,v):q=o+u[:,None]*x*(1+.25*v[:,None]/5)-z*(1.35+v[:,None]);return q+y*(WIN['sill']+.05+.52*v+.5*np.abs(u/2.6)**2.2+.18*fbm(np.c_[u,v,0*u],8,3))[:,None]
    drift('drift_well',dw,-2.7,2.7,0,5.5,30,30)
    def well(u,v):               # u across (-1..1 around the back), v up
        a=u*math.pi*.5;q=o-z*1.34+x*np.sin(a)[:,None]*(2.6+.5*fbm(np.c_[u*3,v*.6,0*u],14,3))[:,None]*1.05-z*(np.cos(a)**.7*(5.6+.9*fbm(np.c_[u*3,v*.6,0*u],15,3)))[:,None];return q+y*v[:,None]
    U,V=np.meshgrid(np.linspace(-1,1,44),np.linspace(3.6,16,34),indexing='ij');X=well(U.ravel(),V.ravel());X+=.25*np.stack([fbm(X*.9,s,4) for s in (1,2,3)],1);I=np.arange(44*34).reshape(44,34);q=np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()];F=np.r_[q[:,[0,1,2]],q[:,[0,2,3]]];nn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]);F=F if (nn*(o-z*3-X[F[:,0]])*[1,0,1]).sum()>0 else F[:,::-1];p.add('rubble_window_well','broken',X,F,np.c_[U.ravel()*4,V.ravel()]/2.4,(.5,.49,.47),9)
# ==================================================================================== the rock around the cut
def rock(p):
    az=np.linspace(62,298,430);r=np.r_[np.linspace(WR+.08,19.5,40),np.linspace(20,34,40)];A,RR=np.meshgrid(az,r,indexing='ij');w=wrap(A);s=STAIR;w_=s['w'];X=np.stack([RR*np.sin(np.radians(A)),0*A,-RR*np.cos(np.radians(A))],-1);Q=X.reshape(-1,3)
    n=fbm(Q*.33,21,5,.55).reshape(A.shape);n2=np.abs(fbm(Q*.62,22,5)).reshape(A.shape);h=np.minimum(HT(A),12.7)-np.clip((RR-WR-1.5)/6,0,1)*np.clip(HT(A)-7,0,9);k=np.clip((RR-WR-.4)/9,0,1);side=np.clip((40-np.abs(wrap(A-180)))/40,0,1)
    y=h-.42+k*(1-side)*2.2+n*(.25+2.6*k)+n2*2.2*(.12+k)
    a=rad(s['az']);d=np.array([math.sin(a),0,-math.cos(a)]);t=np.array([-d[2],0,d[0]]);al=X@d;ac=np.abs(X@t);st=np.clip((al-s['r0'])/s['tread'],0,s['n'])*s['rise']+s['y0'];end=STAIR_R1+.5+s['land'];b=sm(0,1,(ac-s['w']/2-.45)/(1.05+np.clip(al-end,0,9)*.8));inside=(st-.28)*(1-b)+np.maximum(y,st+.05+.5*n+.25)*b;y=inside+np.clip(al-end-.6,0,99)*.30*(1-b)
    X[...,1]=y;X=X.reshape(-1,3);N,M=A.shape;I=np.arange(N*M).reshape(N,M);q=np.c_[I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel()];F=np.r_[q[:,[0,1,2]],q[:,[0,2,3]]];nn=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]);F=F if nn[:,1].sum()>0 else F[:,::-1]
    X+=(np.stack([fbm(X*1.1,s_,4) for s_ in (31,32,33)],1)*[.16,.0,.16]);f=X[F];nn=np.cross(f[:,1]-f[:,0],f[:,2]-f[:,0]);vn=np.zeros_like(X)
    for i in range(3):np.add.at(vn,F[:,i],nn)
    vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-12);wp=X/3.1+np.stack([fbm(X*.16,s_,2) for s_ in (51,52,53)],1)*.42;ax=np.abs(nn*[1,1.35,1]).argmax(1);rr=np.hypot(X[:,0],X[:,2]);da=np.abs(X@t);dk=1-.62*sm(1.5,9,np.minimum(rr-WR,np.maximum(da-w_/2,0)*1.6+np.clip(al.reshape(-1)-end,0,99)))
    for q in range(3):           # laid on from the side each face looks to; it sinks into the dark away from the crypt and the stair
        m=ax==q
        if m.any():i,iv=np.unique(F[m],return_inverse=True);p.add('rock_outside','broken',X[i],iv.reshape(-1,3),wp[i][:,[(q+1)%3,(q+2)%3]],np.array([.34,.33,.31])*dk[i][:,None],9,vn[i])
    rng=np.random.default_rng(83);L=[]
    from scipy.interpolate import RegularGridInterpolator as RG
    Y=X[:,1].reshape(N,M);G=RG((az,r),Y,bounds_error=False,fill_value=None);gg=lambda x,z:float(G((np.degrees(np.arctan2(x,-z))%360,np.hypot(x,z))))
    for i in range(420):
        b=rng.uniform(100,260);r_=WR+.75+abs(rng.normal(0,1.6));v=pol(b,r_);q=abs(v@t);s_=.62*(1-.8*(i/420)**.5)*rng.uniform(.6,1.2)
        if q<STAIR['w']/2+.7+s_*.5:continue
        L.append((v[0],v[2],(s_*1.25,s_*.7,s_*.9),.6))
    heap(p,'rock_loose',rng,L,gg,np.array(STONE)*.92,7)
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
    for az,n,w in ((-96,8,1.6),(-84,12,2),(-71,7,1.4),(-57,12,2.2),(-36,14,2),(-27,8,1.2),(-13,13,2.4),(-3,9,1.5),(8,15,2.6),(17,8,1.4),(29,12,2),(39,16,2.6),(50,9,1.6),(61,13,2.4),(74,9,1.6),(85,14,2.6),(97,9,2)):row(n,lambda d,az=az:pol(az+d,WR-.30+rng.uniform(-.06,.10),CORN[0]+.11),w)
    for i,b,n in ((1,70,10),(2,40,12),(2,95,7),(3,10,12),(3,-50,8),(4,-15,12),(4,55,8),(5,-40,13),(6,-60,11),(6,10,7)):
        c=pol(PIERS[i],PR);row(n,lambda d,c=c,b=b:c+np.array([math.sin(rad(b)+d),0,math.cos(rad(b)+d)])*(PSH+rng.uniform(.30,.40))+[0,5.14,0],.35)
    o,x,y,z=local(WIN['az']);row(22,lambda d:o+x*np.clip(d,-1.9,1.9)+z*rng.uniform(.10,.17)+y*(WIN['sill']-.30),1.0)
    for i in (2,3,4):            # along the undersides of the arches, where the seep gathers
        A,B=pol(PIERS[i],PR),pol(PIERS[i+1],PR) if i<5 else None;m=(A+B)/2;d=(B-A)/np.linalg.norm(B-A);q=arch_path(np.linalg.norm(B-A)-1.0,PCAP+.02,7.5)
        T2=np.gradient(q,axis=0);T2/=np.linalg.norm(T2,axis=1,keepdims=True);IN=np.c_[T2[:,1],-T2[:,0]];IN=np.where(((np.array([0,PCAP+3])-q)*IN).sum(1,keepdims=True)<0,-IN,IN)*.39
        for k in rng.integers(34,len(q)-34,15):tooth(m*[1,0,1]+d*(q[k,0]+IN[k,0])+np.array([0,q[k,1]+IN[k,1],0])-m/np.linalg.norm(m)*rng.uniform(-.07,.07),rng.uniform(.1,.45),rng.uniform(.015,.035))
    # sheets of flowstone on the wall, below the places where water comes through
    def sheet(az,top,l,w,S=None,obj='crust_flow'):
        n=26;t=np.linspace(0,1,n);sd=int(rng.integers(9999));f=lambda s:np.array([float(noise(np.array([[q*3.1,s,0.]]),sd)[0]) for q in t]);c=np.cumsum(rng.normal(0,.05,n))*w;h=w/2*(1-.72*t**1.4)*(1+.5*f(1.));L=np.c_[c-h*(1+.3*f(5.)),top-l*t];Rr=np.c_[c+h*(1+.3*f(9.)),top-l*t];g=Polygon(np.r_[L,Rr[::-1]]).buffer(-.012).buffer(.03)
        # fingers at the lower end
        for _ in range(int(3+w*4)):
            q=rng.uniform(-.42,.42)*w;y0=top-l*rng.uniform(.45,.9);g=g.union(LineString([(q,y0),(q+rng.normal(0,.03),y0-l*rng.uniform(.15,.45))]).buffer(rng.uniform(.018,.05)))
        u0=AZU(az) if S is None else 0;M=wallM if S is None else S;g=unary_union(g)
        for r in polys(g):
            r=Polygon(np.asarray(r.exterior.coords)+[u0,0]);cap(p,obj,'ashlar',r,M,rng,h=.045,gap=.001,edge=.075,rough=.014,rf=5,lift=.052,depth=.06,chips=0,kind=3,uvrot=0,corner=0,tilt=0,wear=lambda A,P:.012*np.sin(A[:,1]*46+3*noise(P*3,sd))*np.clip(noise(P*2.1,sd+1)+.6,0,1)+.020*noise(P*[13,1.4,13],sd+2),bite=False)
    for az,top,l,w in ((-8,6.45,2.0,.55),(-5.5,6.4,1.2,.28),(15.5,6.4,2.2,.7),(33,6.45,1.7,.4),(36,6.4,2.15,.6),(58,6.45,2.2,.75),(79,6.4,1.9,.5),(-31,6.45,2.2,.5),(-58,6.4,2.1,.7),(-80,6.4,1.6,.45),(95,6.4,2.0,.6),(-9,3.6,2.6,.34),(18,3.6,3.0,.44),(54,3.6,2.9,.40),(-54,3.6,2.9,.42),(81,3.7,2.4,.3),(36,3.6,2.8,.36),(90,3.6,3.0,.38),(-5,12,3.2,.6),(16,11.4,3.6,.8),(37,12,4.4,.7),(57,11,3.6,.8),(-30,11.4,3.0,.6),(-59,11.6,3.8,.8),(80,11.3,3.9,.8),(-82,11,3.6,.7)):sheet(az,top,l,w)
    for az,l,w in ((-49.0,.55,.8),(-42.3,.75,.7)):sheet(az,WIN['sill']-.13,l,w)
# ==================================================================================== where one may walk
def walk(p):
    s=STAIR;a=rad(s['az']);d=np.array([math.sin(a),-math.cos(a)]);t=np.array([-d[1],d[0]]);w=s['w']/2-.12;end=STAIR_R1+.52+s['land']-.3
    area=disc(WR-.62,96);area=area.difference(unary_union([Point(*pol(q,PR)[[0,2]]).buffer(PL1[0]+.22,quad_segs=6) for q in PIERS]))
    z=np.load(W+'/raw/rubble.npz');B=[]
    for k in z.files:
        if k.endswith('|P') and not k.startswith(('drift','rubble_sill','rubble_window_well')):P=z[k];m=(P[:,1]>.34)&(np.hypot(P[:,0],P[:,2])<WR+.5);B.append(P[m][:,[0,2]])
    cells=np.unique(np.round(np.concatenate(B)/.2).astype(int),axis=0)*.2;area=area.difference(unary_union([Point(*c).buffer(.36,quad_segs=2) for c in cells]).buffer(.05).simplify(.12))
    st=Polygon([d*q+t*e for q,e in ((s['r0']-.55,-w),(end,-w),(end,w),(s['r0']-.55,w))]);area=max(polys(area.difference(Polygon([d*q+t*e for q,e in ((s['r0']-.5,-w-.6),(end,-w-.6),(end,w+.6),(s['r0']-.5,w+.6))])).union(st)),key=lambda q:q.area).simplify(.05)
    y=lambda A:(lambda al,ac,g:np.where((ac<w+.01)&(al>s['r0']-.55),np.maximum(g,np.minimum((al-s['r0']+s['tread'])/s['tread']*s['rise']+s['y0']-.06,STAIR_TOP)),g))(A@d,np.abs(A@t),dip(A[:,0],A[:,1])-.012*(np.hypot(*A.T)>KERB+.05))
    pts=[ringpts(r,.6) for r in (area.exterior,*area.interiors)];b=area.bounds;gx,gz=np.meshgrid(np.arange(b[0],b[2],.75),np.arange(b[1],b[3],.75));G=np.c_[gx.ravel(),gz.ravel()];G=G[shapely.contains_xy(area.buffer(-.25),*G.T)];pts.append(G);pts.append(np.array([d*q+t*e for q in (s['r0']-.42,STAIR_R1,STAIR_R1+.5) for e in np.linspace(-w+.05,w-.05,5)]));K=np.linspace(0,TAU,97)[:-1];pts+=[np.c_[np.sin(K),np.cos(K)]*r_ for r_ in (R+.03,R+.25,KERB+.02)];A=np.concatenate(pts);T=Delaunay(A).simplices;c=A[T].mean(1);T=T[shapely.contains_xy(area,*c.T)];X=np.c_[A[:,0],y(A),A[:,1]];n=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]);T[n[:,1]<0]=T[n[:,1]<0][:,::-1];p.add('walk','none',X,T,A*0,(1,1,1),0)
# bites: where something heavy fell past, or frost has burst a corner. (centre, radius, how ragged, direction it was pushed in)
o,x,y,z=local(WIN['az']);un=lambda v:np.asarray(v,float)/np.linalg.norm(v);up3=np.array([0,1.,0])
SL.BITES+=[(o+x*1.70+y*5.25+z*.25,.50,.6,un(-z*.8+x*.5-y*.3)),(o+x*1.75+y*6.5+z*.2,.36,.6,un(-z*.7+x*.6))]
def bp(i,b,y,r,out=.12):        # on pier i, at bearing b around it (0: toward the camera, 90: right)
    c=pol(PIERS[i],PR);n=np.array([math.sin(rad(b)),0,math.cos(rad(b))]);rr=1.64 if y>5 else 1.90 if y<.55 else 1.5 if y<.9 else 1.2;SL.BITES.append((c+n*(rr+out)+up3*y,r,.55,un(-n-up3*(.75 if y>5 or y<.9 else .15))))
for q in ((3,20,5.42,.42),(3,-60,5.40,.30),(4,-28,5.44,.36),(4,60,5.40,.44),(2,35,5.40,.55),(2,110,5.42,.34),(5,-20,5.40,.48),(1,75,5.42,.58),(1,10,5.40,.36),(6,-55,5.42,.52),(6,20,5.42,.40),(3,-35,2.5,.24),(4,48,3.7,.22),(5,-95,4.0,.26),(6,-20,1.3,.30),(2,30,.52,.36),(4,15,.52,.28),(1,60,.52,.42),(6,-75,.52,.36),(5,-50,.88,.24),(3,60,.52,.30),(1,95,3.9,.28)):bp(*q)
for a_,y_,r_ in ((33,4.10,.36),(-9.5,4.10,.28),(57,4.12,.40),(80,4.10,.28),(-73,4.10,.40),(-57,4.12,.30),(14,4.12,.22),(48,4.1,.24),(3,6.56,.25),(-83,6.55,.34),(38,6.55,.3),(72,.36,.34),(-12,.36,.28),(42,.36,.3),(-58,.36,.36)):SL.BITES.append((pol(a_,WR-(.52 if y_<4.5 and y_>1 else .36),y_+.06),r_,.55,un(pol(a_,1)-up3*.55)))
if __name__=='__main__':
    os.makedirs(W+'/raw',exist_ok=True)
    for a in sys.argv[1:]:
        t=time.time();p=Pile();globals()[a](p);G=p.get();np.savez(f'{W}/raw/{a}.npz',**{f'{o}|{m}|{k}':v for (o,m),d in G.items() for k,v in d.items()})
        print(a,{f'{o}|{m}':len(d['F']) for (o,m),d in G.items()},'total',sum(len(d['F']) for d in G.values()),f'{time.time()-t:.0f}s',flush=True)
