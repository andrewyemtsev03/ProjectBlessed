# Lays every stone of the court. python 10_build.py <part> [..]: writes W/raw/<part>.npz. Parts: flags sand back right gate left near canyon bridge outer walk
import cv2
from lib import *
import plan as PL
from plan import *
DUST=(.92,.84,.76);OLD=(.80,.72,.64)
def floor_top(S,x,z):return S[0](x,z)+S[1](x,z)
# ==================================================================================== floor
def flags(p):
    import sandfield as SF;S=SF.load();rng=np.random.default_rng(11);A=math.radians(-7);rot=np.array([[math.cos(A),-math.sin(A)],[math.sin(A),math.cos(A)]])
    G=GATE;area=unary_union([box(LX+.1,-14.6,RX+.2,NZ-.1),box(-5.4,-17.7,RX+DEPTH+.1,-13),box(RX-.1,-17.7,RX+DEPTH+.1,RIGHT_Z[1]),box(G['x']-2.6,-21.5,G['x']+2.6,-14)]);fight=box(-FX,-FZ,FX,FZ)
    # stones of all sizes laid the way they came: rectangles over a small grid whose lines wander
    C=.60;m=88;used=np.zeros((m,m),bool);gx=np.cumsum(rng.uniform(.80,1.2,m+4))*C-26;gz=np.cumsum(rng.uniform(.80,1.2,m+4))*C-26;grid=[];sizes=[(3,2),(2,2),(3,1),(2,1),(1,1),(4,2),(2,3),(1,2),(3,3)];pr=[.22,.22,.12,.15,.05,.07,.09,.05,.03]
    for j in range(m):
        for i in range(m):
            if used[j,i]:continue
            for k in rng.choice(len(sizes),len(sizes),False,pr).tolist()+[4]:
                w,h=sizes[k]
                if i+w<=m and j+h<=m and not used[j:j+h,i:i+w].any():break
            used[j:j+h,i:i+w]=True;x0,x1,z0,z1=gx[i],gx[i+w],gz[j],gz[j+h];q=rng.uniform(-.028,.028,8);grid.append(Polygon([(x0+q[0],z0+q[1]),(x1+q[2],z0+q[3]),(x1+q[4],z1+q[5]),(x0+q[6],z1+q[7])]))
    n=0
    for b in grid:
        b=Polygon(np.asarray(b.exterior.coords)@rot.T).buffer(0)
        if not b.intersects(area):continue
        for q in polys(b.intersection(area),.02):
            cx,cz=q.centroid.x,q.centroid.y;xs=np.asarray(q.exterior.coords);mn=min(S[0](xs[:,0],xs[:,1]).min(),S[0](cx,cz)[0]);inside=fight.contains(Point(cx,cz))
            if mn>.055 or rng.random()<.012:continue        # buried, or gone: sand lies there
            parts=[q]
            for _ in range(rng.choice([0,1,2,3],p=[.50,.30,.14,.06])):
                g=max(parts,key=lambda t:t.area)
                if g.area<.18:break
                a=rng.uniform(0,math.pi);d=np.array([math.cos(a),math.sin(a)])*1.3;o=np.array([g.centroid.x,g.centroid.y])+rng.normal(0,.12,2);l=LineString(jag(o-d,o+d,rng,.05)).buffer(rng.uniform(.004,.013));parts=[t for t in parts if t is not g]+polys(g.difference(l),.012)
            sink=-abs(rng.normal(0,.008));t=np.array([.90,.85,.80])*(1+rng.normal(0,.10))*(1+rng.normal(0,.022,3));t*=1 if rng.random()>.16 else np.array([.80,.70,.68]);obj='floor_flags_'+('l' if cx<0 else 'r')+('b' if cz<0 else 'f')
            for g in parts:
                s=rng.uniform(.004,.014);c0=np.array([cx,cz]);cap(p,obj,'flag',g,floor_(),rng,h=.075,gap=.020,lift=sink-rng.random()*.006,edge=.022,rough=.0055,rf=2.6,depth=.05,maxh=0.,tilt=.004 if inside else .010,chips=4,corner=.42,tone=t,kind=0,wear=lambda A,P,c0=c0,s=s:-s*np.exp(-((A-c0)**2).sum(1)/.16));n+=1
    print('flags',n)
def sheet(p,obj,mat,x,z,y,uv,tone,kind,drop=None):      # a grid of heights
    I=np.arange(x.size).reshape(x.shape);a,b,c,d=I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel();F=np.r_[np.c_[a,d,c],np.c_[a,c,b]]
    if drop is not None:F=F[~drop.ravel()[F].any(1)]
    P=np.c_[x.ravel(),y.ravel(),z.ravel()];i,iv=np.unique(F,return_inverse=True);p.add(obj,mat,P[i],iv.reshape(-1,3),uv[i],tone,kind)
def meet(x,z):                      # 0..1: where the court's sand gives way to the sand outside. It runs out through the breach in the near wall and ends on a line that wanders
    P=np.c_[x.ravel()*.5,0*x.ravel(),z.ravel()*.5];w=np.clip((x+4.6)/1.5,0,1)*np.clip((6.2-x)/1.6,0,1);e=NZ-.1+w*(1.25+.55*np.sin(x*1.15+.6)+1.5*fbm(P,91,3).reshape(x.shape));t=np.clip(np.maximum((z-e)/1.2+.5,(z-14.9)/.7),0,1);return t*t*(3-2*t)
def sand(p):
    import sandfield as SF;S=SF.load()
    for k,(x0,x1) in enumerate(((-18.0,-5),(-5,6),(6,19.75))):
        xs=np.linspace(x0,x1,int((x1-x0)/.075)+1);zs=np.linspace(-21.6,13.9,int(35.5/.075)+1);zs=np.r_[zs,np.arange(13.975,15.75,.075)];x,z=np.meshgrid(xs,zs);y=floor_top(S,x,z);br=(x>-4.7)&(x<6.3)&(z>12);t=meet(x,z);y=np.where(br,y*(1-t)+(outer_y(x,z)-.07)*t,y);uv=np.c_[(x.ravel()-SF.X0)/SF.SZ,(z.ravel()-SF.Z0)/SF.SZ]
        G=GATE;inn=((x>LX-.15)&(z>-17.2))|((z>LEFT_Z[0]+.05)&(z<LEFT_Z[1]-.05))|((x>-6)&(z>-17.8))|((np.abs(x-G['x'])<2.7));sheet(p,'sand_'+'abc'[k],'drift',x,z,y,uv,(1,1,1),4,~inn|((z>13.95)&~br))
# ==================================================================================== arcade
def arcade(p,name,o,u,nrm,L,bays,rng,parapet,passes=(),ruin=()):
    """a row of pointed arches on the plane through o along u (length L), looking along nrm; bays: the middle of each opening along u"""
    o,u,nrm=V3(*o),V3(*u),V3(*nrm);Y=V3(0,1,0);back=-nrm;M=plane(o,u,Y) if np.cross(u,Y)@nrm>0 else None
    if M is None:M0=plane(o,u,Y);M=lambda A:(M0(A)[0],-M0(A)[1])
    at=lambda a,y,d=0.:o+u*a+Y*y+nrm*d;ang=math.atan2(-u[2],u[0]);Rm=np.stack([u,Y,np.cross(u,Y)],1)
    ob=lambda a:name+('_1' if a<L*.5 else '_2')
    r=((OPEN/2)**2+(APX-SPR)**2)/OPEN;A0=pointed(OPEN,SPR,APX,-.2,16);ring=.46;outer=Polygon(pointed(OPEN+2*ring,SPR,APX+ring*1.25,-.2,16));cuts=unary_union([Polygon(outer.exterior.coords[:]) if 0 else Polygon(np.asarray(outer.exterior.coords)+[c,0]) for c in bays])
    # piers of whole blocks, a flat pilaster in front, a moulded band where the arches spring
    edges=[-.0]+[b for c in bays for b in (c-OPEN/2,c+OPEN/2)]+[L];piers=[(edges[i],edges[i+1]) for i in range(0,len(edges),2)]
    for a,b in piers:
        w=b-a;m=(a+b)/2
        if w<.2:continue
        y=0.
        while y<SPR-.16:
            c=min(rng.uniform(.36,.50),SPR-y-.10) if y+.6<SPR-.12 else SPR-.14-y;c=max(c,.12);e=split(a,b,max(.7,w/2 if j_(y) else w),rng,.12) if w>1.1 else np.array([a,b])
            for s0,s1 in zip(e[:-1],e[1:]):stone(p,ob(m),rng,(s1-s0-.010,c-.010,.86),at((s0+s1)/2,y+c/2,-.45),Rm,np.array(DUST)*(1+rng.normal(0,.09)),1,.45,.03,7)
            y+=c
        pw=min(.46,w*.5)
        if w>.8:
            y=0.
            while y<TOP-.55:
                c=rng.uniform(.42,.66);c=min(c,TOP-.45-y);stone(p,ob(m),rng,(pw,c-.010,.22),at(m,y+c/2,.06),Rm,np.array(DUST)*(1+rng.normal(0,.08)),1,.35,.025,6);y+=c
            stone(p,ob(m),rng,(pw+.22,.30,.34),at(m,.15,.08),Rm,np.array(DUST)*.94,1,.5,.05,6)
        for k,(dy,h,out) in enumerate(((SPR-.10,.12,.10),(SPR+.02,.09,.16))):stone(p,ob(m),rng,(w+.02+out*.5,h,.90+out),at(m,dy,-.45+out/2),Rm,np.array(DUST)*1.03,1,.25,.025,6)
    # the arch stones: face, underside, and a raised outer moulding
    for ci,c in enumerate(bays):
        arc=np.asarray(A0)[1:-1];s=np.r_[0,np.cumsum(np.hypot(*np.diff(arc,axis=0).T))];n=15;e=np.linspace(0,s[-1],n+1);e[1:-1]+=rng.uniform(-.05,.05,n-1);t=np.gradient(arc,s,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);out=np.c_[t[:,1],-t[:,0]];I=lambda q,X:np.c_[np.interp(q,s,X[:,0]),np.interp(q,s,X[:,1])]
        for i in range(n):
            q=np.linspace(e[i],e[i+1],5);a_,b_=I(q,arc),I(q,out);b_/=np.linalg.norm(b_,axis=1,keepdims=True);rr=ring*rng.uniform(.92,1.08);poly=Polygon(np.r_[a_,(a_+b_*rr)[::-1]]+[c,0]).buffer(0);tn=np.array(DUST)*(1+rng.normal(0,.10));lf=.03+rng.normal(0,.008)
            for g in polys(poly):cap(p,ob(c),'ashlar',g,M,rng,h=.085,gap=.012,edge=.018,rough=.008,lift=lf,depth=.07,chips=3,tone=tn,kind=1)
            pth=at(0,0)+(a_[:,:1]+c)*u+a_[:,1:]*Y;S_=fd(lambda uu,vv,a_=a_,q=q:at(0,0)+(np.interp(uu,q,a_[:,0])+c)[:,None]*u+np.interp(uu,q,a_[:,1])[:,None]*Y+(vv+.02)[:,None]*back,toward=at(c,SPR+.4,-.4))
            cap(p,ob(c),'ashlar',box(q[0],0,q[-1],.86),S_,rng,h=.14,gap=.012,edge=.02,rough=.008,depth=.06,chips=2,tone=tn*.97,kind=1)
        mo=arc+out*(ring+.02);T=strip(M,mo+[c,0],[(-.07,0),(-.065,.075),(-.02,.105),(.03,.085),(.065,.0)]);e=np.linspace(0,T.L,10)
        for i in range(9):
            if rng.random()<.10:continue
            cap(p,ob(c),'ashlar',box(e[i],0,e[i+1],T.W),T,rng,h=.055,gap=.008,edge=.012,rough=.006,depth=.02,chips=3,corner=.2,tone=np.array(DUST)*1.02,kind=1)
    # spandrels
    for q in courses(rng,0,L,SPR+.10,TOP-.42,.40,.80,cut=cuts):
        if q.area>.012:cap(p,ob(q.centroid.x),'ashlar',q,M,rng,h=.10,gap=.012,edge=.018,rough=.009,depth=.05,chips=2,lift=rng.normal(-.01,.008),tone=np.array(DUST)*(1+rng.normal(0,.10)),kind=1)
    # cornice, with a row of small blocks under it
    CP=[(0,-.0),(0,.10),(.05,.14),(.08,.24),(.15,.28),(.17,.36),(.26,.36),(.42,.34)];SW=sweep([o+Y*(TOP-.42),o+u*L+Y*(TOP-.42)],Y,[(a,b) for a,b in ((0,0),(.05,.10),(.12,.13),(.16,.24),(.26,.27),(.30,.34),(.42,.34),(.42,-.55))]);
    probe=SW(np.array([[.5,.2]]))[1][0]@nrm
    if probe<0:SW=sweep([o+u*L+Y*(TOP-.42),o+Y*(TOP-.42)],Y,[(a,b) for a,b in ((0,0),(.05,.10),(.12,.13),(.16,.24),(.26,.27),(.30,.34),(.42,.34),(.42,-.55))])
    flip=probe<0;e=split(0,L,1.05,rng,.2)
    for a,b in zip(e[:-1],e[1:]):
        m=L-(a+b)/2 if flip else (a+b)/2
        if rng.random()<.13 or any(x0<m<x1 for x0,x1 in ruin):continue
        cap(p,ob(m),'ashlar',box(a,0,b,SW.W),SW,rng,h=.075,gap=.012,edge=.016,rough=.010,depth=.08,chips=5,tone=np.array(DUST)*(1+rng.normal(0,.08)),kind=1,corner=.6)
    k=.2
    while k<L:
        if rng.random()>.16:stone(p,ob(k),rng,(.17,.15,.20),at(k,TOP-.50,.08),Rm,np.array(DUST)*.98,1,.5,.02,3)
        k+=.42
    # the roof terrace: slabs, partly gone; under it a dark ceiling, behind it the wall with its doors
    e0=0.
    TM=lambda A:(o+u*A[:,:1]+back*(A[:,1:]+.45)+Y*TOP,np.broadcast_to(Y,(len(A),3)))
    for q in courses(rng,-.0,L,0,DEPTH-.5,.85,1.05):
        c=q.centroid
        if rng.random()<.04 or any(x0<c.x<x1 and c.y<1.6+.9*math.sin(c.x*3) for x0,x1 in ruin):continue
        cap(p,name+'_roof','flag',q,TM,rng,h=.11,gap=.028,edge=.03,rough=.012,depth=.09,chips=3,lift=rng.normal(-.015,.014),tilt=.010,tone=np.array(OLD)*(1+rng.normal(0,.11)),kind=5)
    n_=int(L/.25);uu,vv=np.meshgrid(np.linspace(0,L,n_+1),np.linspace(.0,DEPTH,18));P=o+uu.ravel()[:,None]*u+vv.ravel()[:,None]*back+Y*TOP;P[:,1]+=-.045+.05*fbm(P*[.8,1,.8],7,3)+.10*sm(DEPTH-1.4,DEPTH,vv.ravel())*(1+fbm(P*.5,8,2));I=np.arange(len(P)).reshape(vv.shape);f=np.c_[I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel()];f=np.r_[f[:,[0,1,2]],f[:,[0,2,3]]];t=P[f];f=f if np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])[:,1].sum()>0 else f[:,::-1]
    p.add(name+'_roof','sand',P,f,np.c_[P[:,0],P[:,2]]/4,(1,1,1),4)
    quad(p,name+'_edge','ashlar',at(0,TOP-.45,-.02),u*L,Y*.41,40,1,(.70,.58,.50),1);quad(p,name+'_edge','ashlar',at(0,TOP-.045,-.02),u*L,back*.62,40,2,(.70,.58,.50),1);quad(p,name+'_backing','plaster',at(0,TOP-.30,-.03),u*L,back*(DEPTH-.03),24,6,(.30,.24,.20));quad(p,name+'_backing','plaster',at(0,APX+.55,-.06),u*L,Y*(TOP-APX-.86),24,2,(.30,.24,.20))
    doors=unary_union([Polygon(np.array(pointed(2.5,1.9,3.1,-.2,10))+[bays[k],0]) for k in passes]+[Polygon(np.array(pointed(1.15,1.5,2.2,-.2,8))+[c,0]) for k,c in enumerate(bays) if k not in passes and (k%2==0)])
    BM=lambda A:(o+u*A[:,:1]+Y*A[:,1:]+back*DEPTH,np.broadcast_to(nrm,(len(A),3)))
    for q in courses(rng,-.0,L,0,TOP-.3,.52,1.0,cut=doors):cap(p,name+'_inner','plaster',q,BM,rng,h=.20,gap=.012,edge=.02,rough=.012,depth=.05,chips=1,tone=np.array(OLD)*.80*(1+rng.normal(0,.09)),kind=6)
    e_=[0]+[v for k in passes for v in(bays[k]-1.27,bays[k]+1.27)]+[L]
    for i in range(0,len(e_),2):quad(p,name+'_inner','plaster',at(e_[i],-.25,-DEPTH-.10),u*(e_[i+1]-e_[i]),Y*(TOP+.1),10,6,(.05,.035,.028),6)          # nothing shines through its joints
    for k in passes:quad(p,name+'_inner','plaster',at(bays[k]-1.3,3.12,-DEPTH-.10),u*2.6,Y*(TOP-3.2),3,3,(.05,.035,.028),6)
    for s_ in (.02,L-.02):both(p,name+'_inner','plaster',at(s_,-.25,-.9),back*(DEPTH-.8),Y*(TOP+.1),6,6,(.38,.30,.25),6)
    for k,c in enumerate(bays):
        if k in passes:                 # a way into the rock, dark
            for sx in (-1,1):quad(p,name+'_inner','plaster',at(c+sx*1.27,-.1,-DEPTH),back*PASS_LEN,Y*2.05,12,3,(.34,.25,.20),6)
            q=np.asarray(pointed(2.56,1.9,3.12,-.1,8))[1:-1]
            for a_,b_ in zip(q[:-1],q[1:]):quad(p,name+'_inner','plaster',at(c+a_[0],a_[1],-DEPTH),back*PASS_LEN,u*(b_[0]-a_[0])+Y*(b_[1]-a_[1]),10,1,(.30,.22,.18),6)
            quad(p,name+'_inner','plaster',at(c-1.4,-.1,-DEPTH-PASS_LEN),u*2.8,Y*3.4,1,1,(.02,.015,.012),6);quad(p,name+'_inner','sand',at(c-1.3,.02,-DEPTH+.2),u*2.6,back*PASS_LEN,4,12,(.75,.7,.66),6)
        elif k%2==0:quad(p,name+'_inner','plaster',at(c-.8,-.1,-DEPTH-.5),u*1.6,Y*2.6,1,1,(.05,.035,.028),6)
    # the parapet: what is left of it
    a=o+back*.12;b=a+u*L;blockwall(p,name+'_parapet',rng,(a[0],a[2]),(b[0],b[2]),.36,lambda q:TOP+parapet(q),TOP,.30,.62,DUST,broken=.6,fallen=.9)
def j_(y):return int(y*7)%2
def back(p):
    rng=np.random.default_rng(31);h=[.75,.70,.3,.0,.45,.75,.72,.35,0,0,.55,.78,.70,.2,0,.4,.62,.75,.75,.4];arcade(p,'back',(BACK_X[0],0,BZ),(1,0,0),(0,0,1),BACK_X[1]-BACK_X[0]+.0,[c-BACK_X[0] for c in BACK_BAYS],rng,lambda q:float(np.interp(q,np.linspace(0,20.6,len(h)),h)),(PASS_B,),((8.6,10.4),))
    # low walls of the storey that stood on it, with two doorways, set back against the rock
    ht=lambda q:TOP+float(np.interp(q,[0,1.2,2.4,3.0,5.2,6.4,7.4,9.6,11,13,14.6,16,18.5],[2.5,2.9,2.2,2.6,1.2,.9,2.3,2.7,1.6,.6,1.9,2.2,.9]));dr=lambda q,y:(abs(q-4.1)<.62 and y<TOP+2.0) or (abs(q-8.6)<.55 and y<TOP+1.9)
    blockwall(p,'back_upper',rng,(-3.6,-17.3),(14.9,-17.3),.55,ht,TOP,.40,.78,OLD,cut=dr,broken=.5)
    scatter(p,'back_rubble',rng,[(rng.uniform(-4.6,15),rng.uniform(-16.9,-13.8),rng.random()**2) for _ in range(46)],OLD,(.10,.52),ground=lambda x,z:0*x+TOP)
def right(p):
    rng=np.random.default_rng(37);h=[.7,.75,.3,.65,.7,0,0,.5,.72,.70,.25,0,.6,.72,.4,0,0,.5];o=(RX,0,RIGHT_Z[1]);L=RIGHT_Z[1]-RIGHT_Z[0]
    arcade(p,'right',(RX,0,BZ),(0,0,1),(-1,0,0),L,[c-BZ for c in RIGHT_BAYS],rng,lambda q:float(np.interp(q,np.linspace(0,L,len(h)),h)),(PASS_R,),((8.7,10.9),(11.8,13.1)))
    frame(p,rng);blockwall(p,'right_end',rng,(RX-.02,9.32),(RX+DEPTH+.7,9.32),.66,lambda q:TOP+.35+.25*math.sin(q*2.3),0.,.46,.85,DUST,broken=.6);both(p,'right_backing','plaster',(RX+.2,-.1,8.96),(DEPTH+.6,0,0),(0,TOP,0),6,6,(.36,.28,.23))
    scatter(p,'right_rubble',rng,[(rng.uniform(15.9,19.2),rng.uniform(-13,8.6),rng.random()**2) for _ in range(54)],OLD,(.10,.55),ground=lambda x,z:0*x+TOP)
def window_wall(p,obj,rng,a,b,th,hgt,h0,cx,w,sp,ap,sill,tone=DUST):
    """a free wall with a pointed window: blocks round it, arch stones in it"""
    a,b=np.asarray(a,float),np.asarray(b,float);d=(b-a)/np.linalg.norm(b-a);R_=np.stack([V3(d[0],0,d[1]),V3(0,1,0),np.cross(V3(d[0],0,d[1]),V3(0,1,0))],1);P0=Polygon(np.array(pointed(w+.62,sp,ap+.36,sill,12))+[cx,h0])
    blockwall(p,obj,rng,a,b,th,hgt,h0,.36,.62,tone,cut=lambda q,y:P0.buffer(-.06).contains(Point(q,y)),broken=.5);arc=np.asarray(pointed(w,sp,ap,sill,10));s=np.r_[0,np.cumsum(np.hypot(*np.diff(arc,axis=0).T))];n=int(s[-1]/.42)
    for i in range(n):
        q=(i+.5)*s[-1]/n;c=np.array([np.interp(q,s,arc[:,k]) for k in (0,1)]);t=np.array([np.interp(q+.05,s,arc[:,k])-np.interp(q-.05,s,arc[:,k]) for k in (0,1)]);t/=np.linalg.norm(t);o=np.array([t[1],-t[0]]);m=c+o*.15;X=V3(a[0],0,a[1])+V3(d[0],0,d[1])*(cx+m[0])+V3(0,1,0)*(h0+m[1])
        if X[1]>hgt(cx+m[0])+.3:continue
        r2=np.array([[t[0],o[0],0],[t[1],o[1],0],[0,0,1]]);r2[:,2]*=np.sign(np.linalg.det(r2));stone(p,obj,rng,(s[-1]/n-.012,.30,th+.06),X,R_@r2,np.array(tone)*(1+rng.normal(0,.08)),1,.3,.025,5)
def frame(p,rng):
    # over the arcade: a window that still stands alone, and the corner of a room with its roof beams further to the front
    window_wall(p,'right_ruin',rng,(16.3,-10.4),(16.3,-7.0),.62,lambda q:TOP+float(np.interp(q,[0,.5,.9,1.7,2.5,2.9,3.4],[1.0,2.6,3.5,3.95,3.7,2.9,1.5])),TOP,1.7,1.15,1.5,2.45,.35)
    window_wall(p,'right_ruin',rng,(16.2,3.4),(16.2,8.6),.62,lambda q:TOP+float(np.interp(q,[0,.4,1.0,2.0,3.6,4.4,5.2],[.8,2.2,3.1,3.5,3.4,2.7,2.9])),TOP,2.6,1.35,1.6,2.65,.75)
    window_wall(p,'right_ruin',rng,(16.5,8.6),(19.7,8.6),.60,lambda q:TOP+float(np.interp(q,[0,1,2,3.2],[2.9,2.3,2.9,2.4])),TOP,1.8,1.0,1.3,2.1,.5);blockwall(p,'right_ruin',rng,(19.5,2.6),(19.5,8.4),.5,lambda q:TOP+float(np.interp(q,[0,1.5,3,6],[.6,1.8,2.7,3.0])),TOP,.4,.8,OLD)
def rel():
    from PIL import Image
    r=np.asarray(Image.open(W+'/up/relief.png').convert('L').resize((1024,1024)),np.float32)/255;r=cv2.GaussianBlur(r,(0,0),1.6);r=(r-r.min())/(r.max()-r.min());return lambda A,k:cv2.remap(np.tile(r,(2,2)),((A[:,0]/k%1)*1024).astype(np.float32)[None],((-A[:,1]/k%1)*1024).astype(np.float32)[None],cv2.INTER_LINEAR)[0]
def gate(p):
    rng=np.random.default_rng(41);G=GATE;cx,z0,w,H=G['x'],G['z'],G['w'],G['h'];o=V3(cx,0,z0);X,Y,Z=V3(1,0,0),V3(0,1,0),V3(0,0,1);M=plane(o,X,Y);RL=rel();hw_=w/2;op=G['open']
    top=lambda u:9.42 if u<5.4 else 9.0
    arch=Polygon(pointed(op,G['spring'],G['apex'],-.3,20));ring=.62;ex=Polygon(pointed(op+2*ring,G['spring'],G['apex']+ring*1.3,-.3,20));field=box(-hw_+1.52,0,hw_-1.52,8.75)
    # the two outer strips and the rail over them: plain stones, then a sunk strip of carving, then a raised moulding round the field
    keep=box(-hw_,0,hw_,9.0);strips=unary_union([box(-hw_+.52,.95,-hw_+1.36,8.95),box(hw_-1.36,.95,hw_-.52,8.95)]);panels=field.difference(ex).intersection(box(-9,G['spring']+.25,9,8.3));plain=keep.difference(strips).difference(panels).difference(ex)
    for q in courses(rng,-hw_,hw_,0,9.0,.46,.85,cut=unary_union([strips,panels.buffer(.0),ex])):
        if q.area>.01:cap(p,'gate_face','ashlar',q,M,rng,h=.085,gap=.012,edge=.018,rough=.008,depth=.07,chips=3,lift=rng.normal(0,.007),tone=np.array(DUST)*(1+rng.normal(0,.09)),kind=1)
    def carve(A,P):return -.040-.05*sm(.10,.55,fbm(P*.8,5,3))+.012*fbm(P*3,3,2)          # where the carving broke off; the pattern itself is in the picture
    pp=p;p=Pile()
    for s in strips.geoms:
        x0,y0,x1,y1=s.bounds;e=np.linspace(y0,y1,8)
        for a,b in zip(e[:-1],e[1:]):
            cap(p,'gate_carving','carved',box(x0,a,x1,b),M,rng,h=.055,gap=.010,edge=.012,rough=.002,depth=.12,chips=1,corner=.25,wear=carve,tone=np.array(DUST)*(1.0+rng.normal(0,.05)),kind=7)
    for q in courses(rng,-hw_+1.5,hw_-1.5,G['spring']+.25,8.3,1.02,1.30,cut=unary_union([ex,box(-9,8.3,9,20)])):
        q=q.intersection(panels)
        for g in polys(q,.02):
            cap(p,'gate_carving','carved',g,M,rng,h=.055,gap=.010,edge=.012,rough=.002,depth=.12,chips=1,corner=.25,wear=lambda A,P:carve(A+.3,P),tone=np.array([.98,.76,.62])*(1+rng.normal(0,.05)),kind=7)
    for (ob_,m_),d_ in p.get().items():U_=np.c_[d_['P'][:,0]-cx,-d_['P'][:,1]]/1.68 if m_=='carved' else d_['UV'];pp.add(ob_,m_,d_['P'],d_['F'],U_,d_['C'],7)
    p=pp
    for path in ([(-hw_+1.44,0),(-hw_+1.44,8.62),(hw_-1.44,8.62),(hw_-1.44,0)],[(-hw_+.44,0),(-hw_+.44,9.02),(hw_-.44,9.02),(hw_-.44,0)]):
        for a,b in zip(path[:-1],path[1:]):
            T=strip(M,np.linspace(a,b,12),[(-.09,0),(-.085,.10),(-.03,.13),(.0,.09),(.03,.13),(.085,.10),(.09,0)]);e=split(0,T.L,.8,rng,.15)
            for i in range(len(e)-1):
                if rng.random()<.07:continue
                cap(p,'gate_face','ashlar',box(e[i],0,e[i+1],T.W),T,rng,h=.05,gap=.009,edge=.012,rough=.006,depth=.03,chips=3,corner=.2,tone=np.array(DUST)*1.03,kind=1)
    # the great arch: stones, two mouldings, and the deep vault behind it
    arc=np.asarray(pointed(op,G['spring'],G['apex'],0,20));s=np.r_[0,np.cumsum(np.hypot(*np.diff(arc,axis=0).T))];t=np.gradient(arc,s,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);out=np.c_[t[:,1],-t[:,0]];n=33;e=np.linspace(0,s[-1],n+1);I=lambda q,A:np.c_[np.interp(q,s,A[:,0]),np.interp(q,s,A[:,1])]
    for i in range(n):
        q=np.linspace(e[i],e[i+1],5);a_=I(q,arc);b_=I(q,out);b_/=np.linalg.norm(b_,axis=1,keepdims=True);tn=np.array(DUST)*(1+rng.normal(0,.09))
        for g in polys(Polygon(np.r_[a_,(a_+b_*ring)[::-1]]).buffer(0)):cap(p,'gate_face','ashlar',g,M,rng,h=.08,gap=.012,edge=.018,rough=.008,depth=.08,lift=.05+rng.normal(0,.008),chips=3,tone=tn,kind=1)
        for d0,d1 in ((0,.85),(.85,1.75),(1.75,G['depth'])):cap(p,'gate_vault','ashlar',box(q[0],d0,q[-1],d1),fd(lambda uu,vv,a_=a_,q=q:o+np.interp(uu,q,a_[:,0])[:,None]*X+np.interp(uu,q,a_[:,1])[:,None]*Y+(.05-vv)[:,None]*Z,toward=o+Y*3-Z*1.2),rng,h=.13,gap=.012,edge=.02,rough=.009,depth=.05,chips=2,lift=rng.normal(0,.006),tone=tn*.96,kind=1)
    for dd,pr in ((ring+.02,[(-.08,0),(-.075,.13),(-.02,.17),(.04,.14),(.08,0)]),(.05,[(-.05,0),(-.045,.11),(.0,.13),(.045,.11),(.05,0)])):
        T=strip(M,arc[1:-1]+out[1:-1]*dd,pr);e2=np.linspace(0,T.L,17)
        for i in range(16):
            if rng.random()<.07:continue
            cap(p,'gate_face','ashlar',box(e2[i],0,e2[i+1],T.W),T,rng,h=.05,gap=.008,edge=.012,rough=.006,depth=.02,chips=3,corner=.2,tone=np.array(DUST)*1.02,kind=1)
    for sx in (-1,1):                   # sheets behind the face, so that no joint is open to the sky
        for x0_,w_,y0_,h_ in ((op/2+.10,hw_-op/2-.16,-.2,9.1),):both(p,'gate_backing','plaster',o+V3(sx*x0_,y0_,-.19),X*sx*w_,Y*h_,6,10,(.40,.30,.25))
        both(p,'gate_backing','plaster',o+V3(sx*(hw_-.12),-.2,-.1),-Z*3.25,Y*9.1,5,10,(.40,.30,.25))
    both(p,'gate_backing','plaster',o+V3(-op/2-.2,G['apex']+.12,-.19),X*(op+.4),Y*(8.9-G['apex']),6,3,(.40,.30,.25))
    # its back wall with the lower gate, open to the road through the rock
    ia=Polygon(pointed(G['inner'],G['ispring'],G['iapex'],-.3,12));MB=plane(o-Z*G['depth'],X,Y);inring=Polygon(pointed(G['inner']+.8,G['ispring'],G['iapex']+.5,-.3,12))
    for q in courses(rng,-op/2-.05,op/2+.05,0,G['apex'],.44,.8,cut=unary_union([inring,box(-9,20,9,30)])):
        for g in polys(q.intersection(arch.buffer(.05)),.01):cap(p,'gate_vault','ashlar',g,MB,rng,h=.11,gap=.012,edge=.018,rough=.009,depth=.06,chips=2,tone=np.array(OLD)*.95*(1+rng.normal(0,.09)),kind=1)
    for sx in (-1,1):both(p,'gate_backing','plaster',o+V3(sx*(op/2+.12),-.1,-.06),-Z*3.2,Y*(G['spring']+.4),4,5,(.34,.27,.23));both(p,'gate_backing','plaster',o+V3(sx*(G['inner']/2+.42),-.1,-G['depth']-.08),X*sx*1.1,Y*6.6,2,5,(.34,.27,.23))
    both(p,'gate_backing','plaster',o+V3(-op/2-.3,G['iapex']+.40,-G['depth']-.08),X*(op+.6),Y*3.1,4,3,(.34,.27,.23));both(p,'gate_backing','plaster',o+V3(-op/2-.5,G['apex']+.10,-.1),X*(op+1),-Z*3.1,4,3,(.34,.27,.23))
    a2=np.asarray(pointed(G['inner'],G['ispring'],G['iapex'],0,12));s2=np.r_[0,np.cumsum(np.hypot(*np.diff(a2,axis=0).T))];n2=21
    for i in range(n2):
        q=(i+.5)*s2[-1]/n2;c=np.array([np.interp(q,s2,a2[:,k]) for k in (0,1)]);tt=np.array([np.interp(q+.05,s2,a2[:,k])-np.interp(q-.05,s2,a2[:,k]) for k in (0,1)]);tt/=np.linalg.norm(tt);oo=np.array([tt[1],-tt[0]]);R2=np.array([[tt[0],oo[0],0],[tt[1],oo[1],0],[0,0,1.]]);R2[:,2]*=np.sign(np.linalg.det(R2));m=c+oo*.20;stone(p,'gate_vault',rng,(s2[-1]/n2-.012,.42,1.0),o+X*m[0]+Y*m[1]-Z*(G['depth']+.42),R2,np.array(DUST)*(1+rng.normal(0,.08)),1,.3,.03,6)
    # flanks and back above the roofs, then the broken top
    for sx in (-1,1):
        MS=lambda A,sx=sx:(o+X*sx*hw_+Y*A[:,1:]-Z*A[:,:1],np.broadcast_to(V3(sx,0,0),(len(A),3)))
        for q in courses(rng,0,3.4,0 if sx>0 else 0,9.0,.46,.85):cap(p,'gate_side','ashlar',q,MS,rng,h=.10,gap=.012,edge=.02,rough=.010,depth=.07,chips=2,tone=np.array(DUST)*.98*(1+rng.normal(0,.09)),kind=1)
    both(p,'gate_backing','plaster',o+V3(-hw_+.05,8.95,-.05),X*(w-.1),-Z*3.35,8,4,(.62,.5,.42));both(p,'gate_backing','plaster',o+V3(-hw_+.05,4.9,-3.4),X*(w-.1),Y*4.1,8,4,(.4,.32,.26))
    for sx in (-1,1):both(p,'gate_backing','plaster',o+V3(sx*(op/2+1.2)-1.1,0,-3.4),X*2.2,Y*5,3,4,(.35,.28,.24))
    blockwall(p,'gate_top',rng,(cx-hw_+.02,z0-.32),(cx+hw_-.02,z0-.32),.66,top,8.98,.40,.66,DUST,broken=.55);blockwall(p,'gate_top',rng,(cx-hw_+.3,z0-.6),(cx-hw_+.3,z0-3.3),.6,lambda q:9.75-q*.2,8.98,.40,.7,DUST);blockwall(p,'gate_top',rng,(cx+hw_-.3,z0-.6),(cx+hw_-.3,z0-3.3),.6,lambda q:9.9-q*.25,8.98,.40,.7,DUST);blockwall(p,'gate_top',rng,(cx-hw_+.4,z0-3.1),(cx+hw_-.4,z0-3.1),.5,lambda q:9.35+.3*math.sin(q*2.1),8.98,.36,.7,OLD)
    for sx,ht_ in ((-1,(11.5,10.9)),(1,(10.6,11.7))):                   # two stumps of towers over the pylons
        q0=cx+sx*(hw_-.62);blockwall(p,'gate_top',rng,(q0-.60,z0-.30),(q0+.60,z0-.30),.62,lambda q,h=ht_:h[0]-.5*abs(math.sin(q*3)),8.98,.36,.62,DUST,broken=.6);blockwall(p,'gate_top',rng,(q0-.60,z0-.92),(q0+.60,z0-.92),.62,lambda q,h=ht_:h[1]-.4*abs(math.sin(q*4)),8.98,.36,.62,DUST,broken=.6)
        for dy in (10.15,):stone(p,'gate_top',rng,(1.5,.16,1.5),(q0,dy,z0-.6),(0,rng.normal(0,.01),0),DUST,1,.7,.04,9)
    for i in range(13):                 # what is left of the balustrade between them
        u=-2.95+i*.46
        if i in(6,7,8,11):continue
        lean=rng.normal(0,.03);stone(p,'gate_top',rng,(.17,.62,.17),(cx+u,9.72,z0-.30),(lean,rng.normal(0,.1),lean),np.array(DUST)*(1+rng.normal(0,.06)),1,.5,.02,4)
        if i in(0,1,2,3,4,9):stone(p,'gate_top',rng,(.45,.15,.30),(cx+u+.23,10.09,z0-.30),(0,rng.normal(0,.012),rng.normal(0,.012)),np.array(DUST)*(1+rng.normal(0,.06)),1,.5,.02,5)
    # a cornice under the top
    SW=sweep([o+V3(-hw_-.02,8.72,0),o+V3(hw_+.02,8.72,0)],Y,[(0,0),(.06,.12),(.12,.14),(.17,.28),(.28,.30),(.28,-.1)]);SW=SW if SW(np.array([[1,.2]]))[1][0]@Z>0 else sweep([o+V3(hw_+.02,8.72,0),o+V3(-hw_-.02,8.72,0)],Y,[(0,0),(.06,.12),(.12,.14),(.17,.28),(.28,.30),(.28,-.1)]);e=split(0,SW.L,.8,rng,.2)
    for a,b in zip(e[:-1],e[1:]):
        if rng.random()>.18:cap(p,'gate_face','ashlar',box(a,0,b,SW.W),SW,rng,h=.06,gap=.012,edge=.014,rough=.009,depth=.06,chips=5,corner=.6,tone=np.array(DUST),kind=1)
def left(p):
    # four arches, as on the other sides; over them, behind a gallery, the walls of the rooms that looked down into the court
    rng=np.random.default_rng(43);Z0,Z1=LEFT_Z;L=Z1-Z0;h=[.0,.35,.0,.2,.55,.70,.3,.5,.72,.65,0,0,0,0,0,.2,.68,.72,.72]
    arcade(p,'left',(LX,0,Z1),(0,0,-1),(1,0,0),L,[Z1-c for c in LEFT_BAYS][::-1],rng,lambda q:float(np.interp(q,np.linspace(0,L,len(h)),h)),(),((-.1,1.5),(4.4,5.5)))
    U=LEFT_UP-.31;up=lambda v,q,a:lambda u:TOP+float(np.interp(u,v,q))
    window_wall(p,'left_upper',rng,(U,-13.75),(U,-10.0),.62,up([0,.6,1.4,2.3,3.0,3.75],[4.5,4.3,4.75,4.6,4.1,4.4],0),TOP,1.95,1.10,1.45,2.35,.75)
    window_wall(p,'left_upper',rng,(U,-10.0),(U,-6.3),.62,up([0,.8,1.5,2.4,2.9,3.7],[4.4,4.5,4.0,3.75,3.85,3.3],0),TOP,1.85,1.35,1.75,2.75,.02)
    window_wall(p,'left_upper',rng,(U,-6.3),(U,-1.4),.62,up([0,.7,1.3,2.2,2.8,3.3,4.1,4.9],[3.3,3.0,3.1,2.2,1.5,1.7,.8,.4],0),TOP,1.35,1.10,1.45,2.30,.75)
    for z,q in ((-10.0,[4.2,3.6,3.3]),(-6.3,[3.1,2.0,1.3])):blockwall(p,'left_upper',rng,(U-.35,z),(LX-DEPTH+.1,z),.5,lambda u,q=q:TOP+float(np.interp(u,[0,1,2],q)),TOP,.40,.72,OLD,broken=.6)
    blockwall(p,'left_upper',rng,(LX-DEPTH+.05,-13.6),(LX-DEPTH+.05,-1.0),.55,lambda u:TOP+float(np.interp(u,[0,3,5,7,9,11,12.6],[4.4,3.9,3.4,2.2,1.5,1.0,.5])),TOP,.42,.80,OLD,broken=.6)
    e=split(0,9.4,.8,rng,.2)      # a string course over its windows
    for a,b in zip(e[:-1],e[1:]):
        if rng.random()>.22 and not 7.0<(a+b)/2<7.8:stone(p,'left_upper',rng,(b-a-.012,.17,.26),V3(LEFT_UP+.04,TOP+2.95,-13.7+(a+b)/2),(0,-math.pi/2,0),np.array(DUST)*1.02,1,.6,.03,5)
    # its torn end toward the front, and the broken wall that goes on from there
    blockwall(p,'left_end',rng,(LX+.10,Z1+.34),(LX-DEPTH-.6,Z1+.34),.68,lambda q:float(np.interp(q,[0,.6,1.3,2.0,2.7,3.3,4.1,4.8],[4.9,5.75,5.5,6.2,5.6,4.9,5.3,4.6])),0.,.48,.88,DUST,broken=.7,n=7);both(p,'left_backing','plaster',(LX-.15,-.1,Z1+.02),(-DEPTH+.1,0,0),(0,TOP-.35,0),6,6,(.36,.28,.23))
    ht=lambda q:float(np.interp(2.6+q,LZ,LH));blockwall(p,'left_wall_low',rng,(LX-.45,2.6),(LX-.45,14.2),1.05,lambda q:ht(q)+.30*math.sin((q+10.7)*3.1)*(q<9),0.,.58,1.15,DUST,broken=.95,n=8,var=.13,jit=.10)
    for z,h_ in ((3.3,2.9),(7.4,1.4)):blockwall(p,'left_wall_low',rng,(LX-.1,z-.42),(LX-.1,z+.42),.95,lambda q,h_=h_:h_,0.,.46,.84,DUST,broken=.6,n=7)
    scatter(p,'left_rubble',rng,[(LX-abs(rng.uniform(.7,3.9)),rng.uniform(-13,1.6),rng.random()**2) for _ in range(46)],OLD,(.10,.55),ground=lambda x,z:0*x+TOP)
    import sandfield as SF;S=SF.load();gy=lambda x,z:np.maximum(S[0](x,z),0)
    scatter(p,'left_rubble',rng,[(LX+abs(rng.normal(.4,.6)),rng.choice([-13,-5.8,.8,3.6,6,8.8,11.4])+rng.normal(0,.8),rng.random()**1.6) for _ in range(60)],DUST,(.10,.62),ground=gy);scatter(p,'left_rubble',rng,[(LX-1.2-abs(rng.normal(.4,1.0)),rng.uniform(3.4,13),rng.random()) for _ in range(50)],DUST,(.2,.9),ground=lambda x,z:0*x+.1)
def near(p):
    rng=np.random.default_rng(47);ht=lambda q:float(np.interp(q-15.8,NX,NH));gap=lambda q,y:-3.4<q-15.8<4.6
    blockwall(p,'near_wall',rng,(-15.8,NZ+.5),(16.6,NZ+.5),1.05,ht,0.,.46,1.05,DUST,cut=gap,broken=.95,n=8,var=.13,jit=.10);blockwall(p,'near_wall',rng,(16.2,9.2),(16.2,13.6),1.0,lambda q:float(np.interp(q,[0,1,2.2,4.4],[3.4,2.6,1.7,2.0])),0.,.46,.9,DUST,broken=.6,n=7)
    import sandfield as SF;S=SF.load();gy=lambda x,z:np.maximum(S[0](x,z),0)
    # big fallen blocks at the breach and in the corners, small stuff on the floor
    P=[(-3.9,12.9,.75),(-3.3,13.9,1.),(-2.9,12.6,.45),(4.9,12.8,.8),(5.0,14.3,1.),(4.3,13.4,.5),(-13.9,12.4,.9),(-12.8,12.9,.6),(-14.4,11.2,.5),(13.6,12.6,.9),(14.4,11.4,.7),(12.4,12.9,.5),(14.9,10.2,.9),(8.2,12.9,.5),(9.0,12.6,.3),(-7.6,12.9,.6),(-9.4,12.7,.35)];scatter(p,'near_blocks',rng,P,DUST,(.25,1.0),ground=gy,n=9)
    scatter(p,'near_blocks',rng,[(rng.uniform(-14,14.5),12.9-abs(rng.normal(0,.5)),rng.random()**2) for _ in range(60)],DUST,(.07,.40),ground=gy);scatter(p,'near_blocks',rng,[(x,z,k) for x,z,k in ((-4.6,-12.6,.6),(-5.1,-11.9,.3),(13.7,-11.9,.8),(14.3,-10.9,.5),(13.2,-12.7,.45),(14.7,7.6,.8),(14.2,8.3,.5),(14.8,6.4,.35),(-13.0,-13.1,.6))],DUST,(.2,.85),ground=gy,n=8)
    # inside the fight only loose stones that nobody trips over
    scatter(p,'floor_stones',rng,[(rng.uniform(-12.5,12.5),rng.uniform(-10.6,10.6),rng.random()**3) for _ in range(70)],DUST,(.04,.17),ground=gy)
    scatter(p,'near_outside',rng,[(rng.uniform(-24,21),rng.uniform(14.8,23),rng.random()) for _ in range(120)],(.86,.66,.55),(.2,1.0),ground=lambda x,z:outer_y(x,z),n=7)
# ==================================================================================== the canyon
STR=np.random.default_rng(3);YS=np.r_[-3,np.cumsum(STR.choice([.55,.9,1.3,1.9,2.8,3.9],120,p=[.2,.22,.2,.16,.13,.09])*STR.uniform(.8,1.25,120))-2.2];HARD=STR.uniform(-.42,.42,121);BAND=STR.random(121);GR=np.r_[0,np.cumsum(STR.choice([3,4,5],60))]     # layers: the same ones all through the canyon; groups of layers break along the same joints
def cell(s,w,seed):                 # irregular joints along s: which block, how far from its edge, where in it
    r=np.random.default_rng(seed);e=np.r_[0,np.cumsum(r.uniform(.45,1.6,500)*w)]-20;i=np.clip(np.searchsorted(e,s)-1,0,499);v=r.uniform(-1,1,(501,2));return v[i,0],v[i,1],np.minimum(s-e[i],e[i+1]-s),(s-e[i])/(e[i+1]-e[i])-.5
def pillar(s,yy):return s+.35*fbm(np.c_[s*.1,yy*.12,0*s],15,2)*3
def relief(s,y,P,far):
    yy=y+.035*P[:,0]+.02*P[:,2]+.45*fbm(P*[.12,.05,.12],5,2);k=np.clip(np.searchsorted(YS,yy)-1,0,119);f=np.clip((yy-YS[k])/(YS[k+1]-YS[k]),0,1);g=np.searchsorted(GR,k,side='right')-1;d=np.zeros(len(s));cr=np.zeros(len(s))
    # tall pillars that run through several storeys, then the blocks of each storey, then the layers
    a,b,e,t=cell(pillar(s,yy),7.6,77);d+=a*1.6+b*t*3.4-1.1*np.exp(-(e/.24)**2);cr=np.exp(-(e/.45)**2)
    for gi in np.unique(g):
        m=g==gi;a,b,e,t=cell(s[m]+.10*yy[m],3.9,100+gi);d[m]+=a*.62+b*t*1.25-.42*np.exp(-(e/.13)**2);cr[m]=np.maximum(cr[m],.8*np.exp(-(e/.22)**2))
    for ki in np.unique(k):
        m=k==ki;a,b,e,t=cell(s[m]+ki*3.7,2.1,300+ki);d[m]+=a*.11+b*t*.20-.10*np.exp(-(e/.09)**2)
    d+=HARD[k]*.36-.10*np.exp(-(np.minimum(f,1-f)*(YS[k+1]-YS[k])/.08)**2);d+=1.9*fbm(np.c_[s*.05,y*.02,0*s],7,3)+.15*fbm(P*[.9,1.6,.9],8,3)+(0 if far else .05*fbm(P*[3.1,5,3.1],9,2));return d,k,cr
def cliff(p,obj,line,H0,rng_seed,ds=.24,fine_top=15.):
    L=np.asarray(line,float);q=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))];s=np.arange(0,q[-1],ds);c=np.c_[np.interp(s,q,L[:,0]),np.interp(s,q,L[:,1])];kk=np.hanning(int(3.2/ds)|1);kk/=kk.sum();pad=len(kk)//2;cp=np.pad(c,((pad,pad),(0,0)),mode='reflect',reflect_type='odd');c=np.c_[np.convolve(cp[:,0],kk,'valid'),np.convolve(cp[:,1],kk,'valid')];t=np.gradient(c,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);n=np.c_[t[:,1],-t[:,0]]
    ys=np.r_[np.arange(-1.2,fine_top,.24),np.arange(fine_top,28,.5),np.arange(28,72,1.0)];lean=lambda y:-.075*np.clip(y,0,99)-.9*sm(16,17.2,y)-1.3*sm(31,32.5,y)
    # how high the rim may stand: the edge of the shadow on the floor decides
    h=np.zeros(len(s));y=np.full(len(s),20.)
    for _ in range(12):
        off=lean(y)+.3;X=c+n*off[:,None];h=np.minimum(H0(s),np.maximum(HMAX(X[:,0],X[:,1]),3.));y=.5*y+.5*h
    h=h+.0*s;SS,YY=np.meshgrid(s,ys);C=np.repeat(c[None],len(ys),0).reshape(-1,2);Nn=np.repeat(n[None],len(ys),0).reshape(-1,2);hh=np.repeat(h[None],len(ys),0).ravel();S_,Y_=SS.ravel(),YY.ravel();ov=np.maximum(Y_-hh,0);yy=np.minimum(Y_,hh)
    P=np.c_[C[:,0],yy,C[:,1]];d,k,cr=relief(S_,yy,P,False);d=np.minimum(d,1.15+.05*np.clip(yy-8,0,20));d=d*(1-.0*ov)+lean(yy);d-=ov*1.0;yy=yy+np.where(ov>0,.35*fbm(np.c_[S_*.5,ov*.5,0*S_],12,3)+.02*ov,0);P=np.c_[C[:,0]+Nn[:,0]*d,yy,C[:,1]+Nn[:,1]*d]
    I=np.arange(len(P)).reshape(SS.shape);a,b,c_,e=I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel();F=np.r_[np.c_[a,b,c_],np.c_[a,c_,e]];tt=P[F];fn=np.cross(tt[:,1]-tt[:,0],tt[:,2]-tt[:,0]);mid=S_[F].mean(1);nf=Nn[F].mean(1)
    if (fn[:,0]*nf[:,0]+fn[:,2]*nf[:,1]).sum()<0:F=F[:,::-1];fn=-fn
    l=np.linalg.norm(fn,axis=1);ok=l>1e-9;F,fn,mid=F[ok],fn[ok]/l[ok][:,None],mid[ok];flat=np.abs(fn[:,1])>.72
    seg=np.clip((mid/q[-1]*max(1,round(q[-1]/26))).astype(int),0,99);B=BAND[k];tone=np.where((B>.82)[:,None],[1.0,.88,.80],np.where((B<.25)[:,None],[.66,.50,.47],[.86,.70,.64]))*(1-.35*cr[:,None])
    ps=pillar(S_,Y_);pe=np.r_[0,np.cumsum(np.random.default_rng(77).uniform(.45,1.6,500)*7.6)]-20;pc=np.clip(np.searchsorted(pe,ps[F].mean(1)),0,500);PO=np.random.default_rng(78+rng_seed).random((501,2))
    out_=np.abs(fn[:,0]*nf[:,0]+fn[:,2]*nf[:,1])/np.maximum(np.hypot(nf[:,0],nf[:,1]),1e-6);way=np.where(np.abs(fn[:,1])>.80,2,np.where(out_<.55,1,0))          # laid on from the front, from the side, from above
    for sg in np.unique(seg):
        m=seg==sg;i,iv=np.unique(F[m]+(pc[m]*3+way[m])[:,None]*len(P),return_inverse=True);j=i//len(P);i=i%len(P);wy=j%3;j=j//3;uv=np.where((wy==0)[:,None],np.c_[S_[i]+.3*d[i],-(yy[i]-.25*d[i])],np.where((wy==1)[:,None],np.c_[d[i]*1.05+.35*S_[i],-yy[i]-.05*S_[i]],np.c_[S_[i],d[i]*1.05]));p.add(f'{obj}_{sg}','rock',P[i],iv.reshape(-1,3),uv/9+PO[j],tone[i],8)
def canyon(p):
    nz=lambda s,sd,a:a*fbm(np.c_[s*.11,0*s,0*s+sd],sd,3)
    cliff(p,'canyon_left',CLIFF,lambda s:47+nz(s,3,7),1);cliff(p,'canyon_back',PROM,lambda s:np.interp(s,[0,30,45,60,140],[36,46,56,60,60])+nz(s,5,7),2);cliff(p,'canyon_road_end',ROAD_END,lambda s:44+nz(s,6,5),4,ds=.3,fine_top=9)
def bridge(p):
    # a bridge of rock high above the picture, only there for the shadow it throws on the near corner. Its sunward lower edge is BACK, carried up along the light
    B=np.asarray(BACK+[(-24,21.5)],float);B=np.r_[[[17.5,3.6],[14.2,4.6]],B];q=np.r_[0,np.cumsum(np.hypot(*np.diff(B,axis=0).T))];s=np.linspace(0,q[-1],220);e=np.c_[np.interp(s,q,B[:,0]),np.interp(s,q,B[:,1])];hy=BRIDGE_Y+2.2*np.sin(np.linspace(0,math.pi,len(s)))+.6*fbm(np.c_[s*.3,0*s,0*s],3,2);E=np.c_[e[:,0]-AZ[0]*hy/TAN,hy,e[:,1]-AZ[1]*hy/TAN]
    wd=10.5+1.4*fbm(np.c_[s*.15,0*s+4,0*s],5,2);prof=[(0,0),(-.35,1.6),(-.1,3.6),(.9,5.6),(3.4,6.6),(6.2,6.5),(8.6,5.8),(10.2,3.8),(10.5,1.2),(9.2,-.4),(6,-.2),(3,.3),(0,0)];pr=np.asarray(prof);m=len(pr);P=[]
    for a,b in pr:P.append(np.c_[E[:,0]+AZ[0]*a*wd/10.5,E[:,1]+b,E[:,2]+AZ[1]*a*wd/10.5])
    P=np.stack(P,1);X=P.reshape(-1,3);w=np.repeat([0,.5,1,1,1,1,1,1,1,1,.8,.5,0],1);X=X+np.stack([fbm(X*[.4,.7,.4],k,3) for k in (1,2,3)],1)*np.tile(w,len(s))[:,None]*1.1;I=np.arange(len(X)).reshape(len(s),m);a,b,c,d=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[1:,1:].ravel(),I[:-1,1:].ravel();F=np.r_[np.c_[a,b,c],np.c_[a,c,d]];t=X[F];cc=t.mean(1)-np.repeat(P.mean(1)[:-1],m-1,0).repeat(1,0)[np.r_[np.arange(len(a)),np.arange(len(a))]]
    if (np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])*cc).sum()<0:F=F[:,::-1]
    v=np.r_[0,np.cumsum(np.hypot(*np.diff(pr,axis=0).T))];p.add('canyon_bridge','rock',X,F,np.c_[np.repeat(s,m),np.tile(v,len(s))]/9,(.8,.58,.52),8)
def outer_y(x,z):                   # the ground outside the walls: rises to the rock on the left, stays low in front so that the camera sees over it
    x,z=np.atleast_1d(np.asarray(x,float)),np.atleast_1d(np.asarray(z,float));P=np.c_[x.ravel()*.32,0*x.ravel(),z.ravel()*.32];n=fbm(P,61,4).reshape(x.shape);l=np.clip((LX-1.2-x)/7,0,1.6);f=np.clip((z-NZ-.6)/9,0,1.3);r=np.clip((x-17)/6,0,1.4)*(z>9);path=np.exp(-((x-.8)/2.8)**2)
    return .10+l*l*2.1*(1+.5*n)+(1.15*f*(1+.6*n)*(1-path))+r*1.6+.30*n*np.clip(l+f+r,0,1)
def outer(p):
    low=lambda x,z:.02+.10*fbm(np.c_[x.ravel()*.4,0*x.ravel(),z.ravel()*.4],71,3).reshape(x.shape)
    def road(x,z):return low(x,z)+.10+.55*np.clip(np.hypot(np.clip(x+13.6,0,None),0*z)-3.4,0,3)*(z>-24)-.27*np.clip((z+19.4)/2.2,0,1)*(np.abs(x+9.6)<4.1)
    for k,(x0,x1,z0,z1,Y_) in enumerate(((-34,LX+.15,-20,34,outer_y),(LX-.8,34,NZ-.25,34,lambda x,z:outer_y(x,z)-np.where((x>-4.7)&(x<6.3),.20*(1-meet(x,z)),.16*np.clip((NZ+.7-z),0,1))),(19.3,27,-22,NZ+.8,lambda x,z:np.where(z>8.9,outer_y(x,z),low(x,z)+.1)),(-38,-5.0,-38,-14.6,road),(-5,20,-23,-17.3,lambda x,z:low(x,z)-.05))):
        st=.22 if k<3 else .25;x,z=np.meshgrid(np.arange(x0,x1+st,st),np.arange(z0,z1+st,st));y=np.asarray(Y_(x,z),float);P=np.c_[x.ravel(),0*x.ravel(),z.ravel()]
        ph=(x*.93+z*.36)/.36+1.3*fbm(P*.5,81,2).reshape(x.shape);y=y+.007*np.sin(ph*TAU*.5);y=y-1.0*np.clip((19.9-x)/.5,0,1) if k==2 else y-.35*np.clip((x-np.where((z>LEFT_Z[0]-.2)&(z<LEFT_Z[1]+.2),-17.7,LX-.75))/.35,0,1) if k==0 else y;G=GATE;drop=(np.abs(x-G['x'])<4.2)&(z>-16.7) if k==3 else ((x>16)&(x<20)&(z<9)) if k==1 else None;sheet(p,'ground_'+['left','near','right','road','back'][k],'sand',x,z,y,np.c_[x.ravel(),z.ravel()]/4,(1,1,1),4,drop)
    rng=np.random.default_rng(53);scatter(p,'road_stones',rng,[(-10.4+rng.choice([-1,1])*rng.uniform(2.0,4.2),rng.uniform(-26,-18.6),rng.random()) for _ in range(34)],(.86,.60,.50),(.15,1.2),ground=lambda x,z:0*x+.15)
def walk(p):
    q=unary_union([box(LX+.25,-14.3,RX+.1,NZ-.1),box(-3.6,NZ-.2,4.4,20),box(-5.2+.3,BZ-DEPTH+.2,RX+.1,BZ+.1).difference(unary_union([box(a-.65,BZ-1.0,a+.65,BZ+.2) for a in [-4.95+BAY*i for i in range(6)]])),box(RX-.1,BZ,RX+DEPTH-.2,RIGHT_Z[1]-.3).difference(unary_union([box(RX-.2,a-.65,RX+1.,a+.65) for a in [-11.55+BAY*i for i in range(6)]])),box(BACK_BAYS[PASS_B]-1.1,BZ-DEPTH-PASS_LEN+.5,BACK_BAYS[PASS_B]+1.1,BZ-DEPTH+.3),box(RX+DEPTH-.3,RIGHT_BAYS[PASS_R]-1.1,RX+DEPTH+PASS_LEN-.5,RIGHT_BAYS[PASS_R]+1.1),box(GATE['x']-1.5,-26,GATE['x']+1.5,-14.2)]).buffer(-.02).buffer(.02)
    import trimesh;V,F=trimesh.creation.triangulate_polygon(q if isinstance(q,Polygon) else max(q.geoms,key=lambda g:g.area),engine='earcut') if 0 else (None,None)
    # a grid of half a metre, cut by the outline
    P=[];T=[]
    for i in np.arange(-34,34,1.):
        for j in np.arange(-34,34,1.):
            for g in polys(q.intersection(box(i,j,i+1,j+1)),1e-4):
                if len(g.interiors):continue
                h=g if len(g.exterior.coords)>3 else g;pts=np.asarray(h.exterior.coords)[:-1];D=Delaunay(pts).simplices;c=pts[D].mean(1);D=D[shapely.contains_xy(g,c[:,0],c[:,1])];t=pts[D];a=(t[:,1,0]-t[:,0,0])*(t[:,2,1]-t[:,0,1])-(t[:,1,1]-t[:,0,1])*(t[:,2,0]-t[:,0,0]);D[a>0]=D[a>0][:,::-1];T.append(D+sum(map(len,P)));P.append(pts)
    P=np.concatenate(P);T=np.concatenate(T);y=np.where(P[:,1]>NZ+.3,outer_y(P[:,0],P[:,1]),0.);p.add('walk','none',np.c_[P[:,0],y,P[:,1]],T,P,(1,1,1),0);print('walk',q.geom_type,round(q.area))
for n in sys.argv[1:]:
    t0=time.time();p=Pile();{'back':back,'right':right}.get(n,globals()[n])(p);save(n,p);print('  ',n,f'{time.time()-t0:.0f}s',flush=True)
