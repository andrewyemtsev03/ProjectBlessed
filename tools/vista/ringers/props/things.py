# The clock, the lanterns, the benches and the rope of the ringers' gallery: python props/things.py [clock|lantern|bench|rope ..] -> R/raw/prop_<file>.npz, and the wheels of the clock (where, how many teeth, which moves which) into R/works.json
import sys,os,json;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from lib import *
import layout as L
import mapbox_earcut as ec
R=os.environ['R'];Z=(0,0,1);X=(1,0,0);Y=(0,1,0)
IRON=(.62,.60,.60);DARK=(.34,.33,.34)
def plate(p,obj,mat,rings,z0,z1,tone=(1,1,1),scale=.7,M=None,hard=.55):
    """a flat piece cut out of sheet: rings[0] is its outline, the others are holes; it lies in xy between z0 and z1. M: 3x3 rows, where x, y, z of it point"""
    M=np.eye(3) if M is None else A(M);V=np.concatenate([A(r) for r in rings]);ends=np.cumsum([len(r) for r in rings]).astype(np.uint32);f=ec.triangulate_float64(V,ends).reshape(-1,3).astype(int)
    for z,s in((z0,-1),(z1,1)):Q=np.c_[V,np.full(len(V),z)];N=np.tile([0,0,s],(len(Q),1)).astype(float);p.add(obj,mat,Q@M,orient(Q,f,N),V/scale+.31,tone,N@M)
    for j,r in enumerate(rings):
        r=A(r);n=len(r);e=np.roll(r,-1,0)-r;area=np.sum(r[:,0]*np.roll(r[:,1],-1)-np.roll(r[:,0],-1)*r[:,1]);o=nrmz(np.c_[e[:,1],-e[:,0]])*np.sign(area)*(1 if j==0 else -1);pv=np.roll(o,1,0);nx=np.roll(o,-1,0);sm0=(np.sum(o*pv,1)>hard)[:,None];sm1=(np.sum(o*nx,1)>hard)[:,None];a=nrmz(np.where(sm0,o+pv,o));b=nrmz(np.where(sm1,o+nx,o));g=np.r_[0,np.cumsum(np.linalg.norm(e,axis=1))];P=[];N=[];U=[]
        for k in range(n):
            q=r[k];w=r[(k+1)%n];P+=[[*q,z0],[*w,z0],[*w,z1],[*q,z1]];N+=[[*a[k],0],[*b[k],0],[*b[k],0],[*a[k],0]];U+=[[g[k],0],[g[k+1],0],[g[k+1],z1-z0],[g[k],z1-z0]]
        P=A(P);N=A(N);i=np.arange(n)*4;F=np.r_[np.c_[i,i+1,i+2],np.c_[i,i+2,i+3]];p.add(obj,mat,P@M,orient(P,F,N),A(U)/scale,A(tone)*.86,N@M)
ring=lambda r,n,a0=0.:np.c_[np.cos(np.arange(n)/n*TAU+a0),np.sin(np.arange(n)/n*TAU+a0)]*r
def teeth(R0,N,m,sharp=False):               # the outline of a wheel. Tooth 0 stands at angle 0
    a=TAU/N;q=[(-.27,-1.15),(-.18,.15),(-.085,.95),(.085,.95),(.18,.15),(.27,-1.15)] if not sharp else [(-.42,-1.3),(-.02,1.5),(.06,1.5),(.14,-1.3)]
    return A([[(R0+y*m)*math.cos((k+x)*a),(R0+y*m)*math.sin((k+x)*a)] for k in range(N) for x,y in q])
def wheel(p,obj,mat,R0,N,t,spokes=5,rim=.075,hub=.07,tone=(1,1,1),m=None,sharp=False,M=None):
    m=m or 2*R0/N;ri=R0-1.15*m-rim;T=teeth(R0,N,m,sharp)
    if ri<hub*1.6:plate(p,obj,mat,[T],-t/2,t/2,tone,M=M)
    else:                                    # the openings between the spokes
        H=[]
        for k in range(spokes):
            a0,a1=k/spokes*TAU,(k+1)/spokes*TAU;w0,w1=.030,.021;b0,b1=math.asin(w0/hub/1.25),math.asin(w1/ri);i=np.linspace(a0+b0,a1-b0,5);o=np.linspace(a0+b1,a1-b1,14);H.append(np.r_[np.c_[np.cos(o),np.sin(o)]*ri,np.c_[np.cos(i[::-1]),np.sin(i[::-1])]*hub*1.25])
        plate(p,obj,mat,[T]+H,-t/2,t/2,tone,M=M)
    ax=Z if M is None else M[2];h=t*1.5;lathe(p,obj,mat,(0,0,0),ax,[(.018,-h),(hub*.72,-h),(hub*.8,-h*.8),(hub*.8,h*.8),(hub*.72,h),(.018,h)],A(tone)*.9,18)
    if ri>hub*1.6:                           # a raised lip on the rim catches the light
        for s in(-1,1):lathe(p,obj,mat,(0,0,0),ax,[(ri+.004,s*t*.5),(ri+.010,s*t*.68),(ri+rim*.55,s*t*.68),(ri+rim*.55+.006,s*t*.5)],A(tone)*1.05,48)
def pinion(p,obj,mat,R0,N,z0,z1,tone=(1,1,1),M=None):plate(p,obj,mat,[teeth(R0,N,2*R0/N)],z0,z1,tone,M=M)
def bolt(p,obj,c,ax,r=.014,h=.012,tone=IRON):lathe(p,obj,'iron',c,ax,[(r*1.5,0),(r*1.5,.003),(r,.003),(r,h),(0,h)],A(tone)*1.15,6)
def clock():
    p=Pile();rng=np.random.default_rng(31);o='clock_frame';zf,zb=1.10,.22;y0,y1=.34,3.50;xl,xr=-1.88,2.03;W=[];b=lambda c,h,t=IRON:box(p,o,'iron',c,h,rng,tone=t,bv=.005,scale=.7,vary=.10)
    for z in(.24,1.08):beam(p,o,(xl-.22,.17,z),(xr+.22,.17,z),.20,.34,rng,tone=(.95,.95,.95))
    for x in(xl,xr):
        for z in(zb,zf):
            b((x,(y0+y1)/2,z),(.036,(y1-y0)/2,.036),DARK);box(p,o,'iron',(x,y0+.012,z),(.085,.012,.075),rng,tone=DARK);lathe(p,o,'iron',(x,y1,z),Y,[(.05,0),(.05,.02),(.026,.035),(.040,.075),(.026,.112),(.010,.13),(0,.145)],DARK,14)
            for s in(-1,1):bolt(p,o,(x+s*.062,y0+.024,z),Y)
        for y in(.42,1.72,3.42):b((x,y,(zb+zf)/2),(.020,.030,(zf-zb)/2-.03))
    for z,ys in((zf,(.42,.86,1.72,2.55,3.42)),(zb,(.42,1.72,3.42))):
        for y in ys:
            b(((xl+xr)/2,y,z),((xr-xl)/2-.03,.032,.013))
            for x in(xl,xr):bolt(p,o,(x,y,z+(.036 if z==zf else .036)),Z,.016,.014)
    st=[-1.19,-.693,-.10,.70,1.41]
    for x in st:
        for z in(zf-.026,zb+.026) if x in(-.10,.70) else (zf-.026,):b((x,(y0+y1)/2+.02,z),(.024,(y1-y0)/2-.06,.012))
        for y in(.42,.86,1.72,2.55,3.42):bolt(p,o,(x,y,zf+.013),Z,.012,.010)
    b((1.05,2.28,zf-.026),(.36,.026,.012))
    # the trains: name, where, radius, teeth, from whom it takes its turn
    zg=1.018;P=[('great_l',-1.17,2.02,.56,56,None),('upper_l',-1.21,2.98,.40,40,'great_l'),('lower_l',-.693,1.3045,.30,30,'great_l'),('great_r',1.21,2.28,.56,56,'upper_r'),('upper_r',1.41,3.198,.38,38,'escape'),('lower_r',1.41,1.361,.38,38,'great_r')];zg=.985
    for n,x,y,r,N,by in P:
        wheel(p,n,'iron' if n=='lower_l' else 'brass',r,N,.034,5 if r>.5 else 4,.062 if r>.5 else .045,.075 if r>.5 else .055,tone=(.62,.60,.60) if n=='lower_l' else (.95+.1*rng.random(),)*3);lathe(p,n,'iron',(0,0,0),Z,[(.018,zb-zg-.03),(.018,zf-zg+.012),(.013,zf-zg+.03),(0,zf-zg+.032)],(.9,.88,.86),12);lathe(p,o,'brass',(x,y,zf-.012),Z,[(.018,-.03),(.045,-.03),(.045,.022),(.034,.032),(.018,.032)],(.85,.85,.85),18);W.append(dict(part=n,at=[x,y,zg],axis='z',r=r,teeth=N,by=by))
    pinion(p,'lower_l','iron',.12,12,-.10,-.022,(.75,.73,.72))
    # the drum with its cable; a crown wheel at its end takes the turn round the corner
    dy=1.3045;zc=.56;xc=-.693+.12+.004;D=.262;prof=[(0,xc-.05),(.026,xc-.05),(.026,xc)];lathe(p,'drum','iron',(0,0,0),X,[(0,-.58-0),(.024,-.58),(.024,1.62),(0,1.62)],(.8,.78,.76),12)
    lathe(p,'drum','iron',(0,0,0),X,[(.026,.02),(.40,.02),(.425,.028),(.425,.050),(.40,.058),(.026,.058)],IRON,40)
    for k in range(42):a=k/42*TAU;c=A(-.008,math.cos(a)*.412,math.sin(a)*.412);box(p,'drum','brass',c,(.030,.013,.010),R=[X,(0,math.cos(a),math.sin(a)),(0,-math.sin(a),math.cos(a))],bv=.004,scale=.7)
    cx0,cx1=.10,1.42;n=27;w=(cx1-cx0)/n;co=[]
    for i in range(n):
        for t in(.06,.28,.5,.72,.94):co.append((D+.022*math.sin(math.pi*t),cx0+(i+t)*w))
    lathe(p,'drum','rope',(0,0,0),X,co,(1.05,.92,.72),30,scale=.35,hard=.2)
    for x in(cx0-.035,cx1):lathe(p,'drum','brass',(0,0,0),X,[(.03,x),(D+.055,x),(D+.066,x+.008),(D+.066,x+.027),(D+.055,x+.035),(.03,x+.035)],(1,1,1),36)
    W.append(dict(part='drum',at=[xc+.006,dy,zc],axis='x',r=.42,teeth=42,by='lower_l',pinion=12))
    for x in(xc+.006+1.58,xc-.045):b((x,dy,zc),(.022,.055,.045));b((x,(dy+.42)/2,zc),(.016,(dy-.42)/2,.022));b((x,.42,(zb+zf)/2),(.02,.026,(zf-zb)/2-.02))
    # the escapement, and the pendulum before the right post
    ex,ey,ez=2.012,3.047,1.230;wheel(p,'escape','brass',.37,12,.022,4,.034,.050,(1.15,)*3,m=.054,sharp=True);lathe(p,'escape','iron',(0,0,0),Z,[(.013,zg-ez-.05),(.013,.045),(0,.05)],(.9,.88,.86),10);pinion(p,'escape','iron',.24,24,zg-ez-.02,zg-ez+.02,(.7,.68,.66));W.append(dict(part='escape',at=[ex,ey,ez],axis='z',r=.24,teeth=24,by=None,beat=12))
    py=ey+.52;t=[];a0=1.55*A([[-.205,-.150],[-.168,-.152],[-.150,-.070],[-.06,-.012],[0,0],[.06,-.012],[.150,-.070],[.168,-.152],[.205,-.150],[.190,-.045],[.08,.032],[0,.045],[-.08,.032],[-.190,-.045]]);plate(p,'pendulum','iron',[a0],-.014,.014,(1.5,1.48,1.45));lathe(p,'pendulum','brass',(0,0,-.03),Z,[(0,0),(.028,0),(.030,.004),(.030,.056),(.028,.06),(0,.06)],(1,1,1),16)
    PL=2.62;br=.355
    for s in(-1,1):rod(p,'pendulum','brass',(s*.034,-.05,.055),(s*.034,-PL+.05,.055),.013,(1.1,1.1,1.1),8)
    for y in(.55,1.15,1.75):box(p,'pendulum','iron',(0,-y,.055),(.058,.016,.012),bv=.004,scale=.7,tone=IRON)
    lathe(p,'pendulum','brass',(0,-PL,.010),Z,[(0,0),(.10,.004),(.22,.020),(.325,.040),(br,.052),(br,.066),(.338,.076),(.316,.078),(.306,.070),(.21,.092),(.09,.104),(.062,.106),(.056,.118),(.030,.122),(0,.122)],(1.25,1.25,1.25),48);lathe(p,'pendulum','brass',(0,-PL-br,.066),(0,-1,0),[(.016,-.02),(.030,0),(.030,.020),(.013,.045),(.013,.085),(0,.095)],(1,1,1),12);W.append(dict(part='pendulum',at=[ex,py,ez],axis='z',length=PL,swing=.145))
    b((ex,py+.0,(ez+zf)/2-.02),(.020,.045,(ez-zf)/2+.05));b((ex,py-.04,zf-.026),(.045,.18,.012),DARK)
    # the dial: black iron, brass strokes, nothing written
    dx,dyy,dz=0,L.CLOCK['dial'][1],1.165;S=L.CLOCK['dial'][2]/.985;sc=lambda q:[(r*S,z) for r,z in q];lathe(p,'dial','iron',(0,0,0),Z,sc([(0,-.030),(.93,-.030),(.93,-.012),(.92,0),(0,0)]),(.17,.162,.165),72);lathe(p,'dial','brass',(0,0,0),Z,sc([(.905,-.036),(.97,-.036),(.985,-.022),(.985,.012),(.965,.034),(.925,.034),(.905,.010)]),(1.0,1.0,1.0),80,hard=.7);lathe(p,'dial','brass',(0,0,0),Z,sc([(.60,-.002),(.60,.005),(.615,.005),(.615,-.002)]),(.9,.9,.9),72)
    for k in range(12):a=k/12*TAU;q=A(math.sin(a),math.cos(a),0);l=.17 if k%3 else .24;box(p,'dial','brass',q*(.865-l/2)*S,(.044 if k%3 else .070,l/2*S,.012),R=[(math.cos(a),-math.sin(a),0),q,Z],bv=.003,scale=.7,tone=(1.5,1.5,1.5))
    W.append(dict(part='dial',at=[dx,dyy,dz],axis='z',still=True))
    hand=lambda l,w,s:[[-w*.55,-s],[w*.55,-s],[w*.35,0],[w*.42,l*.55],[w*1.15,l*.72],[w*.40,l*.86],[0,l],[-w*.40,l*.86],[-w*1.15,l*.72],[-w*.42,l*.55],[-w*.35,0]]
    plate(p,'hand_hour','brass',[hand(.66,.125,.20)],.024,.034,(1.55,1.55,1.55));plate(p,'hand_minute','brass',[hand(1.04,.092,.30)],.044,.053,(1.55,1.55,1.55));lathe(p,'hand_minute','brass',(0,0,0),Z,[(.0,.080),(.040,.076),(.066,.056),(.066,.0),(.0,.0)],(1.1,1.1,1.1),18)
    for n in('hand_hour','hand_minute'):W.append(dict(part=n,at=[dx,dyy,dz],axis='z',hand=True))
    for s in(-1,1):b((s*.60,3.45,zf+.012),(.022,.05,.03));rod(p,o,'iron',(s*.60,3.45,zf),(s*.86,dyy+.30,.10),.018,DARK,8);rod(p,o,'iron',(s*.60,3.45,zf+.02),(s*.55,3.60,dz-.03),.018,DARK,8)
    for s in(-1,1):rod(p,o,'iron',(s*.78,dyy+.34,dz-.03),(s*.78,dyy+.34,.02),.018,DARK,8);box(p,o,'iron',(s*.78,dyy+.34,.012),(.06,.06,.012),rng,tone=DARK)
    # the weights hang beside it from a bar on the wall, each on its own chain
    x0=L.CLOCK['x'];yy=4.95;zz=L.WZ+L.H;xs=[w['x']-x0 for w in L.WEIGHTS];b(((xs[0]+xs[-1])/2,yy+.10,zz),((xs[-1]-xs[0])/2+.28,.034,.020),DARK)
    for x in(xs[0]-.20,xs[-1]+.20):
        b((x,yy+.10,zz/2),(.022,.028,zz/2),DARK);box(p,o,'iron',(x,yy-.05,.012),(.05,.26,.012),rng,tone=DARK);rod(p,o,'iron',(x,yy-.24,.02),(x,yy+.07,zz-.10),.014,DARK,8)
        for d in(-.24,.14):bolt(p,o,(x,yy+d-.01,.024),Z)
    for i,w in enumerate(L.WEIGHTS):
        x=xs[i];q=f'weight_{i+1}';b((x,yy+.01,zz-.042),(.014,.10,.006));b((x,yy+.01,zz+.042),(.014,.10,.006));lathe(p,o,'brass',(x,yy-.02,zz-.03),Z,[(.012,0),(.075,0),(.078,.006),(.062,.022),(.062,.038),(.078,.054),(.075,.06),(.012,.06)],(.9,.9,.9),24);rod(p,o,'iron',(x,yy-.02,zz-.06),(x,yy-.02,zz+.06),.011,IRON,8)
        top=w['y']+w['h']/2-yy+.02;r,h=w['r'],w['h'];n=max(2,round((-top-.17)/.078));s=(-top-.17)/n
        for k in range(n):
            c=A(0,-.10-(k+.5)*s,0);sd=A(X) if k%2 else A(Z);l=s*.5+.011;wd=.019;th=np.linspace(0,TAU,11);pt=np.array([c+sd*math.sin(a)*wd+A(Y)*(math.cos(a)*l) for a in th]);sweep(p,q,'iron',pt,ring(.0062,5),np.cross(sd,Y),(.8,.78,.76),.7,closed=True,round_=True,caps=False,hard=False)
        c=(0,top,0);lathe(p,q,'iron',(0,top-h,0),Y,[(0,0),(r*.93,0),(r,.016),(r,.05),(r*1.012,.055),(r*1.012,.085),(r,.09),(r,h-.10),(r*1.012,h-.095),(r*1.012,h-.065),(r,h-.06),(r,h-.03),(r*.90,h-.004),(r*.45,h+.018),(.030,h+.024),(.022,h+.055),(0,h+.058)],(1.9,2.1,2.3),32);th=np.linspace(-.2,math.pi+.2,9);sweep(p,q,'iron',np.array([[math.cos(a)*.036,top+.045+math.sin(a)*.05,0] for a in th]),ring(.009,6),Z,IRON,.7,round_=True,hard=False);W.append(dict(part=q,at=[x,yy,zz],axis='swing',length=round(-top+h/2,3)))
    p.save(R+'/raw/prop_clock.npz');json.dump(W,open(R+'/works.json','w'))
def lantern():
    p=Pile();rng=np.random.default_rng(8)
    for n,wz in(('lantern_post',-L.LD+L.POST[1]),('lantern_wall',-L.LD),('lantern_low',0)):
        hx=lambda r,y,c=(0,0,0):(r,y);T=(.40,.385,.38);l=lambda pr,t=T,k=6,**o:lathe(p,n,'iron',(0,0,0),Y,pr,t,k,.7,side=(math.sin(math.pi/6),0,math.cos(math.pi/6)),**o)
        l([(0,-.175),(.045,-.17),(.055,-.155),(.098,-.150),(.126,-.142),(.126,-.128),(.108,-.120),(0,-.120)]);l([(.0,.150),(.108,.150),(.132,.156),(.136,.168),(.128,.176),(.070,.245),(.052,.255),(.052,.285),(.062,.290),(.058,.302),(.020,.330),(.0,.334)])
        for k in range(6):
            a=(k+.5)/6*TAU;q=A(math.sin(a),0,math.cos(a))*.108;rod(p,n,'iron',q+A(0,-.124,0),q+A(0,.154,0),.0075,T,6);a2=(k+1.5)/6*TAU;q2=A(math.sin(a2),0,math.cos(a2))*.108
            for y in(.045,):rod(p,n,'iron',q+A(0,y,0),q2+A(0,y,0),.0045,T,5)
        P=[];U=[]
        for k in range(6):a=(k+.5)/6*TAU;a2=(k+1.5)/6*TAU;q=A(math.sin(a),0,math.cos(a))*.101;w=A(math.sin(a2),0,math.cos(a2))*.101;P+=[q+A(0,-.122,0),w+A(0,-.122,0),w+A(0,.152,0),q+A(0,.152,0)]
        P=A(P);i=np.arange(6)*4;F=np.r_[np.c_[i,i+1,i+2],np.c_[i,i+2,i+3]];Np=nrmz(np.repeat((P[0::4]+P[1::4])/2*[1,0,1],4,0));p.add(n,'horn',P,orient(P,F,Np),P[:,[0,1]]+P[:,[2,2]]*[1,0],(1,1,1),Np)
        th=np.linspace(0,TAU,13);sweep(p,n,'iron',np.array([[math.sin(a)*.030,.360-math.cos(a)*.030,0] for a in th]),ring(.0055,6),Z,T,.7,closed=True,round_=True,caps=False,hard=False)
        if wz==0:th=np.linspace(0,math.pi,15);sweep(p,n,'iron',np.array([[math.cos(a)*.125,.16+math.sin(a)*.27,math.sin(a)*.05] for a in th]),ring(.0045,6),Z,T,.7,round_=True,hard=False);n=='lantern_low' and stand(p,rng);continue
        # the arm: flat iron out of the wall, up and over, with a curl at its end
        top=.52;c=[A(0,.30,wz+.02),A(0,.50,wz+.03),A(0,top+.03,wz*.45)];ph=np.r_[bez(*c,12),bez(c[2],A(0,top+.028,-.03),A(0,.44,.008),9)[1:]];th=np.linspace(0,1.35*math.pi,11);cu=np.array([[0,.44-math.sin(a)*.026*(1-a/9)-.0,.008-.026+math.cos(a)*.026*(1-a/12)] for a in th]);hook=np.array([[0,.44-.028*math.sin(a),.008-.028+.028*math.cos(a)] for a in np.linspace(0,1.15*math.pi,9)]);ph=np.r_[ph,hook[1:]+A(0,0,0)]
        prf=rect(.016,.016,.004);sweep(p,n,'iron',ph,prf,X,T,.7,caps=True);lathe(p,n,'iron',(0,.36,0),Y,[(.004,.025),(.004,.062),(0,.064)],T,6)
        br=np.r_[bez(A(0,.02,wz+.02),A(0,.30,wz+.04),A(0,top+.006,wz*.52),12)];sweep(p,n,'iron',br,rect(.012,.012,.003),X,T,.7)
        a=np.linspace(0,1.7*math.pi,14);r=.050*(1-a/9.5);sc=np.c_[0*a,.33+np.sin(a)*r,(wz*.52+.02)*1+.0*a-np.cos(a)*r];sweep(p,n,'iron',sc,rect(.010,.008,.002),X,T,.7)
        box(p,n,'iron',(0,.20,wz+.008),(.036,.24,.008),rng,tone=T,bv=.004,scale=.7)
        for y in(-.01,.41):bolt(p,n,(0,y,wz+.016),Z,.013,.012,T)
    # the big one: a cage of six bars drawn in to a point below, so that it throws no dark round on the floor, on a chain from the ceiling
    n='lantern_hang';T=(.40,.385,.38);r0,r1,y0,y1=.075,.175,-.225,.215;c=lambda pr,k=6,**o:lathe(p,n,'iron',(0,0,0),Y,pr,T,k,.7,side=(math.sin(math.pi/6),0,math.cos(math.pi/6)),**o);c([(0,y0-.05),(.016,y0-.045),(.030,y0-.020),(r0+.012,y0-.010),(r0+.012,y0+.004),(0,y0+.006)]);c([(0,y1),(r1+.012,y1),(r1+.040,y1+.008),(r1+.042,y1+.022),(r1-.02,y1+.060),(.075,y1+.135),(.075,y1+.180),(.090,y1+.186),(.082,y1+.204),(.028,y1+.240),(0,y1+.245)]);P_=[]
    for k in range(6):
        a,a2=((k+q)/6*TAU for q in(.5,1.5));u,v=(A(math.sin(q),0,math.cos(q)) for q in(a,a2));rod(p,n,'iron',u*r0+[0,y0,0],u*r1+[0,y1,0],.010,T,6)
        for t in(.36,.72):e=lambda w:w*(r0+(r1-r0)*t)+A(0,y0+(y1-y0)*t,0);rod(p,n,'iron',e(u),e(v),.0055,T,5)
        s=.94;P_+=[u*r0*s+[0,y0,0],v*r0*s+[0,y0,0],v*r1*s+[0,y1,0],u*r1*s+[0,y1,0]]
    P_=A(P_);i=np.arange(6)*4;F=np.r_[np.c_[i,i+1,i+2],np.c_[i,i+2,i+3]];Np=nrmz(np.repeat((P_[0::4]+P_[1::4])/2*[1,0,1],4,0));p.add(n,'horn',P_,orient(P_,F,Np),P_[:,[0,1]]+P_[:,[2,2]]*[1,0],(1,1,1),Np)
    top=L.CEIL-.02-next(q for q in L.LANTERNS if q['id']=='middle')['flame'][1];m=max(2,round((top-y1-.24)/.070));s=(top-y1-.24)/m
    for k in range(m):cc=A(0,y1+.24+(k+.5)*s,0);sd=A(X) if k%2 else A(Z);th=np.linspace(0,TAU,11);sweep(p,n,'iron',np.array([cc+sd*math.sin(a)*.020+A(Y)*(math.cos(a)*(s*.5+.010)) for a in th]),ring(.0068,5),np.cross(sd,Y),T,.7,closed=True,round_=True,caps=False,hard=False)
    lathe(p,n,'iron',(0,top,0),(0,-1,0),[(0,0),(.09,0),(.09,.012),(.03,.030),(.022,.07),(0,.075)],T,16,.7)
    p.save(R+'/raw/prop_lantern.npz')
def stand(p,rng):                            # what it stands on: an iron pole on three feet, as tall as a man
    F=-L.LANTERNS[-1]['flame'][1];T=(.40,.385,.38);y=-.178;lathe(p,'lantern_low','iron',(0,0,0),Y,[(0,y-.012),(.115,y-.012),(.125,y-.004),(.115,y+.004),(0,y+.004)],T,18,.7);rod(p,'lantern_low','iron',(0,F+.16,0),(0,y-.01,0),.017,T,10)
    for h in(.30,-F*.55,-F-.36):lathe(p,'lantern_low','iron',(0,F+h,0),Y,[(.017,-.03),(.030,-.016),(.036,0),(.030,.016),(.017,.03)],T,12,.7)
    for k in range(3):a=k/3*TAU+.4;q=A(math.cos(a),0,math.sin(a));b0=A(0,F,0);sweep(p,'lantern_low','iron',np.r_[bez(b0+[0,.34,0],b0+q*.10+[0,.20,0],b0+q*.20+[0,.03,0],8),bez(b0+q*.20+[0,.03,0],b0+q*.235+[0,-.004,0],b0+q*.26+[0,.018,0],5)[1:]],rect(.026,.016,.004),np.cross(q,Y),T,.7)
def bench():
    p=Pile()
    for n,l,sd in(('bench_a',3.0,3),('bench_b',2.7,9)):
        rng=np.random.default_rng(sd);H=L.BH;D=L.BD;w=D/2-.006
        for s in(-1,1):board(p,n,'oak',(-l/2,H+rng.normal(0,.0015),s*(w/2+.004)),(l/2,H+rng.normal(0,.0015),s*(w/2+.004)),w,.046,Y,rng,tone=(1.12,1.04,.95),bevel=.012,seg=.25,cup=.004,wave=.003,cols=5,back=True)
        for x in(-l/2+.34,0,l/2-.34) if l>2.9 else (-l/2+.34,l/2-.34):
            q=[[-.175,0],[-.085,0],[-.055,.055],[.055,.055],[.085,0],[.175,0],[.150,.20],[.155,H-.046],[-.155,H-.046],[-.150,.20]];plate(p,n,'oak',[q],-.024,.024,(.85,.80,.76),1.6,M=[Z,Y,X]);k=len(p.d[(n,'oak')])
            for i in(1,2,3):P,F,U,C,N=p.d[(n,'oak')][k-i];p.d[(n,'oak')][k-i]=(P+np.float32([x,0,0]),F,U+np.float32(rng.random(2)*3),C,N)
        beam(p,n,(-l/2+.14,.17,0),(l/2-.14,.17,0),.045,.085,rng,tone=(.8,.8,.8),step=.5,rough=.2,bow=.002);box(p,n,'oak',(0,H-.075,-.16),(l/2-.20,.028,.014),rng,scale=1.6,tone=(.7,.68,.65));box(p,n,'oak',(0,H-.075,.16),(l/2-.20,.028,.014),rng,scale=1.6,tone=(.8,.76,.72))
    p.save(R+'/raw/prop_bench.npz')
SEG=.24;ROPE=1.48;PITCH=.24/ROPE          # ROPE: 1 is five centimetres thick. PITCH*ROPE goes into SEG a whole number of times
def strands(p,obj,path,up,k=1.,tone=(1,1,1),turn0=0.,sides=6,every=1.,mat='rope'):          # three strands laid round each other along a path (closely spaced points)
    path=A(path);n=len(path);T=np.gradient(path,axis=0);T=nrmz(T);S=nrmz(np.cross(np.broadcast_to(A(up),(n,3)),T));B=np.cross(T,S);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];a,b=.0125*k,.0124*k
    for j in range(3):
        ph=turn0+l/(PITCH*k)*TAU+j*TAU/3;o=S*np.cos(ph)[:,None]+B*np.sin(ph)[:,None];q=np.cross(T,o);c=path+o*b;fi=np.linspace(-.62*math.pi,.62*math.pi,sides);P=c[:,None]+(o[:,None]*np.cos(fi)[None,:,None]+q[:,None]*np.sin(fi)[None,:,None])*a;N=nrmz(P-c[:,None]);U=np.stack([np.broadcast_to(l[:,None]*2.0/k+j*.31,(n,sides)),np.broadcast_to(fi[None]*a/k*2.6+j*.27,(n,sides))],2);I=np.arange((n-1))[:,None]*sides+np.arange(sides-1);F=np.r_[np.c_[I.ravel(),I.ravel()+1,I.ravel()+sides+1],np.c_[I.ravel(),I.ravel()+sides+1,I.ravel()+sides]];sh=np.clip(.30+.70*np.cos(fi*.86),0,1)[None,:,None]*A(tone);p.add(obj,mat,P.reshape(-1,3),orient(P.reshape(-1,3),F,N.reshape(-1,3)),U.reshape(-1,2),np.broadcast_to(sh,(n,sides,3)).reshape(-1,3),N.reshape(-1,3))
def rope():
    p=Pile();strands(p,'rope',np.c_[0*np.arange(9.),np.arange(9)/8*SEG,0*np.arange(9.)],Z,ROPE);q=np.c_[0*np.arange(3.),np.arange(3)/2*SEG,0*np.arange(3.)];sweep(p,'rope_far','rope',q,ring(.021*ROPE,5),Z,(1,1,1),.5,round_=True,caps=False,hard=False);p.save(R+'/raw/prop_rope.npz')
if __name__=='__main__':
    for n in sys.argv[1:] or ['clock','lantern','bench','rope']:globals()[n]()
