# Every piece of the ruins, cut in solid stone: python sculpt.py [piece ..|all] [coarse=2]. Writes $W/high/<piece>.npz (points, triangles, outward directions, colours).
# Measures in metres. y 0 is where the sand lies; what is below it is buried. The hand points to +x (the middle of the arena), its thumb to +z.
import sys,os,time
from sdf import *
from PIL import Image
W=os.environ['W'];HERE=os.path.dirname(os.path.abspath(__file__));os.makedirs(W+'/high',exist_ok=True)
a=np.asarray(Image.open(HERE+'/src/frieze_height.png').convert('L'),np.float64)/255;a=a[:,363:1088]
from scipy.ndimage import gaussian_filter
FR=np.clip(gaussian_filter(a,2.2),0,1)**.75
TAU=math.tau

# ---------------------------------------------------------------- the hand
# bones: a, b, radius at a and b, wider than high, how softly it joins, kind (0 flesh, 1 first, 2 middle, 3 last joint with nail, 4 sinew), swell
K=[]
def bone(a,b,ra,rb,w=1.,k=.5,kind=0,sw=0.):K.append([*a,*b,ra,rb,w,k,kind,sw])
wr=(-4.7,2.75,-.1)
bone((-12.6,-1.1,-.3),(-7.4,1.95,-.2),1.72,1.50,1.18,.8);bone((-7.4,2.0,-.2),wr,1.52,1.22,1.30,.8)
for z,x in ((1.0,-.4),(-.15,0.),(-1.05,-.5)):bone((-4.3,2.55,z*.55),(x,3.72,z*1.15),1.12,.98,1.0,.7)   # the thick of the hand
bone((-3.2,2.55,1.3),(-.55,3.35,2.1),.95,.55,1.,.7)                                       # the web to the thumb
MCP=dict(i=(.25,4.35,1.75),m=(.62,4.62,.55),r=(.35,4.45,-.68),l=(-.25,4.02,-1.80))
for n,rr in zip('imrl',(.88,.92,.86,.76)):
    m=MCP[n];s=(wr[0]+.5,wr[1]+.12,wr[2]+(m[2]-wr[2])*.42);bone(s,(m[0]-.12,m[1]-.22,m[2]),.98,rr,1.08,.62)
    bone((s[0]+.5,s[1]+.98,s[2]),(m[0]-.35,m[1]+rr*.70,m[2]),.10,.20,1.,.42,4)         # sinew on the back of the hand
    bone((m[0]-.16,m[1]+.14,m[2]),(m[0]+.14,m[1]+.14,m[2]),rr*.86,rr*.84,.92,.35)       # knuckle
def finger(n,P,R,k=.26):
    p=MCP[n] if isinstance(n,str) else n
    for j,q in enumerate(P):
        bone(p,q,R[j]*(1.0 if j else 1.02),R[j+1],1.03,k if j else .5,j+1,.17);p=q
finger('i',[(3.05,5.35,2.25),(4.70,3.40,2.50),(5.08,.62,2.58)],[.80,.71,.62,.47])
finger('m',[(3.75,6.05,.62),(5.35,4.55,.70),(5.52,2.35,.74)],[.84,.75,.65,.50])
finger('r',[(3.15,5.55,-1.05),(4.55,3.45,-1.20),(4.62,.72,-1.28)],[.78,.70,.60,.46])
finger('l',[(1.95,4.75,-2.55),(3.15,3.25,-2.90)],[.72,.62,.55])                          # the last joint has broken off, it lies in the sand (finger_end)
bone((-4.0,2.45,.9),(-1.55,2.25,2.75),1.05,.95,1.0,.8)                                   # ball of the thumb
bone((-1.55,2.25,2.75),(.75,2.10,4.05),.88,.74,1.02,.45,2,.08);bone((.75,2.10,4.05),(2.55,.80,4.55),.74,.52,1.1,.25,3,.10)
HAND=np.array(K,float)
# one joint of a finger. t: 0..1 along it, u: towards the back of the finger, s: sideways
@njit(**FM)
def flesh(x,y,z,B,n):
    ax,ay,az,bx,by,bz,ra,rb,w,k,kind,sw=B[n];tx=bx-ax;ty=by-ay;tz=bz-az;L=math.sqrt(tx*tx+ty*ty+tz*tz);tx/=L;ty/=L;tz/=L
    sx=-tz*tx;sy=-tz*ty;sz=1-tz*tz;q=math.sqrt(sx*sx+sy*sy+sz*sz);sx/=q;sy/=q;sz/=q
    ux=sy*tz-sz*ty;uy=sz*tx-sx*tz;uz=sx*ty-sy*tx
    X=x-ax;Y=y-ay;Z=z-az;l=X*tx+Y*ty+Z*tz;s=(X*sx+Y*sy+Z*sz)/w;u=X*ux+Y*uy+Z*uz;d=rcone(l,math.hypot(s,u),L,ra,rb)
    if kind==0 or kind==4 or d>.6:return d
    t=l/L;r=ra+(rb-ra)*min(max(t,0),1);back=ss(-.15,.55,u/r);ang=s/r
    d+=sw*r*math.sin(math.pi*min(max(t,0),1))**2*(.65-.35*(1-back))                       # thin between the joints
    if kind>=2:                                                                           # folds of skin over the joint, deep in the middle
        e=l+.10*r*ang*ang
        for c,h in ((-.36,.6),(-.13,1.),(.10,1.),(.33,.7)):d+=.075*h*r*back*math.exp(-((e-c*r)/(.050*r))**2)
        d-=.15*r*back*math.exp(-(l/(.46*r))**2)
        d+=.055*r*(1-back)*math.exp(-((l-.05*r)/(.06*r))**2)                              # and the crease inside
    if kind<3:d+=.030*math.exp(-((l-(.52+.03*kind)*L-.03*ang)/.022)**2)                   # where the blocks of the colossus meet
    else:
        c=(t-.80)/.33;q=abs(ang)/.66;n8=(abs(c)**3.2+q**3.2)**(1/3.2)                     # the nail
        if u>0:d+=.15*r*math.exp(-((n8-1.06)/.09)**2)*(1-.7*ss(.3,1.,c))-(.05*r*ss(1.,.9,n8) if n8<1 else 0.)

    return d
@njit(**FM)
def f_hand(x,y,z,B,T):
    d=9.
    for n in range(len(B)):
        e=flesh(x,y,z,B,n);k=B[n,9]
        d=smin(d,e,k) if d<8 else e
    if d>.7:return d
    # hollow of the palm
    d=smax(d,-ell(x+.6,y-1.45,z-.2,2.3,1.25,1.45),.5)
    # the bracelet: two ropes and a frieze between them, all the way round
    lx=x+5.75;ly=y-2.43;l=lx*.95+ly*.31
    if abs(l)<1.1:
        an=math.atan2(-lx*.31+ly*.95,(z+.15)/1.22);g=ss(-.35,.0,fbm(x*.7,y*.7,z*.7,77,3)+.18)
        rope=0.
        for c in (-.78,.78):
            q=(l-c)/.15
            if abs(q)<1:rope=max(rope,(.13+.03*math.sin(an*34+q*2.2))*math.sqrt(1-q*q))
        fr=(.035+.085*pic(T,an/TAU*9,(l+.58)/1.16)) if abs(l)<.60 else 0.
        d-=g*max(rope,fr)
    # broken: the end of the little finger, a slab off the back of the hand, the edge of the wrist
    c=.88*(x-2.95)-.80*(y-3.45)+.10*(z+2.9);d=smax(d,(c/1.19+.09*fbm(x*3,y*3,z*3,5,4)) if z<-1.9 and x>1.6 else -9.,.03)
    c=(x+2.2)*-.10+(y-5.02)*.92+(z+1.2)*-.38;d=max(d,min(.30,c+.10*fbm(x*1.3,y*1.3,z*1.3,8,4)))
    return (d+worn(x,y,z,3,1.35,.95-.42*ss(.6,1.8,x))+.3*worn(x*1.7+4,y*1.7,z*1.7,23,1.2,.6))*.82
@njit(**FM)
def f_fend(x,y,z,B,T):                 # the fallen end of the little finger, lying on its side
    d=flesh(x,y,z,B,0)
    if d>.6:return d
    d=max(d,-(x+.05)+.10*fbm(x*3,y*3,z*3,5,4));return (d+worn(x,y,z,63,.9,.8))*.85

# ---------------------------------------------------------------- columns
@njit(**FM)
def shaft(x,y,z,r0,r1,h,n,deep):       # fluted; y from 0 to h
    r=math.hypot(x,z);t=min(max(y/h,0),1);R=r0+(r1-r0)*t**1.3
    if r>R+.5:return r-R
    a=math.atan2(z,x)/TAU*n;c=(a-math.floor(a)-.5)*2;q=1-(c/.86)**2
    return r-R+(deep*R*math.sqrt(q) if q>0 else 0.)
@njit(**FM)
def torn(x,y,z,s,k):return k*fbm(x*1.7,y*1.7,z*1.7,s,5)+k*.35*ss(.0,.06,noise(x*1.9,y*1.1,z*1.9,s+3))
@njit(**FM)
def acanthus(x,y,z,R):                 # two rows of eight leaves, corner scrolls and a slab with hollow sides; y 0..1.55*R
    r=math.hypot(x,z);h=y/R;an=math.atan2(z,x);bell=R*(.90+.05*h+.22*ss(.7,1.5,h));d=max(r-bell,-y,y-R*1.42)
    if abs(d)>1.2*R:return d
    for row in range(2):
        a=(an/TAU*8+.5*row);c=(a-math.floor(a)-.5)*TAU/8;H=R*(.62+.46*row);t=y/H
        if -.02<t<1.02:
            w=.36*(1-.62*t**2.2)*(1+.10*math.cos(t*30))*R;s=c*bell;q=abs(s)/w
            if q<1.25:
                th=R*(.075+.05*(1-row)+.20*ss(.60,1.,t)**1.6);e=th*(1-ss(.62,1.06,q))+.012*R*math.cos(q*15+t*4)*ss(.12,.25,q)+.028*R*math.exp(-(q/.10)**2)
                d=min(d,max((r-bell-e)*.7,-y))
        ax=(math.floor(a)+.5-.5*row)*TAU/8;tx=math.cos(ax);tz=math.sin(ax);l=x*tx+z*tz;s=-x*tz+z*tx
        d=smin(d,ell(l-bell-.17*R,y-H*.93,s,.13*R,.10*R,.17*R),.05*R)
    x1=abs(x);z1=abs(z);u=(x1+z1)*.7071;v=(x1-z1)*.7071                                   # scrolls under the four corners
    p=math.hypot(u-1.27*R,(y-1.22*R));sp=.045*R*math.cos(p/R*34-math.atan2(y-1.22*R,u-1.27*R));d=smin(d,max(p-.23*R,abs(v)-.12*R+sp*.5)*.8,.03*R)
    d=min(d,max(rcone((u-.75*R)*.75+(y-.75*R)*.66,math.hypot((u-.75*R)*.66-(y-.75*R)*.75,v*.8),.62*R,.07*R,.13*R),-y))
    m=max(x1,z1);n=min(x1,z1);side=R*(.98+.26*(min(n/(1.1*R),1.))**2);d=min(d,max(m-side,(x1+z1)*.7071-1.56*R,abs(y-1.52*R)-.105*R+.018*R*ss(.02,.0,abs(y-1.52*R)/R)))
    return d
@njit(**FM)
def f_tall(x,y,z,B,T):                 # still standing, with its capital
    H=6.7;r=math.hypot(x,z);d=max(shaft(x,y,z,.80,.68,H,20,.085),y-H,-y-1.3)
    for h in (2.15,4.35):d+=.030*math.exp(-((y-h-.02*x)/.02)**2)                          # drums
    q=(y-H+.12)/.09
    if abs(q)<1:d=min(d,r-.70-.10*math.sqrt(1-q*q))
    q=(y-H+.33)/.05
    if abs(q)<1:d=min(d,r-.69-.05*math.sqrt(1-q*q))
    if y>H-.6:d=min(d,max(acanthus(x,y-H,z,.70),-(y-H)))
    d=max(d,min(.34,(x*.62+z*.78)-.58-.30*abs(y-2.6)+.10*fbm(x*1.8,y*1.2,z*1.8,91,4)))     # a side has split away
    return (d+worn(x,y,z,103,.95,.85 if y<H-.4 else .34))*.8
@njit(**FM)
def f_stub_a(x,y,z,B,T):
    d=max(shaft(x,y,z,.80,.72,6.5,20,.085),-y-1.3,.90*(y-3.35)+.38*x-.18*z+torn(x,y,z,121,.42))
    d+=.030*math.exp(-((y-1.75+.02*z)/.02)**2)
    return (d+worn(x,y,z,123,.9,1.))*.8
@njit(**FM)
def f_stub_b(x,y,z,B,T):
    d=max(shaft(x,y,z,.66,.60,5.,18,.085),-y-1.2,.86*(y-2.25)-.44*x+.24*z+torn(x,y,z,131,.40))
    d+=.030*math.exp(-((y-1.2)/.02)**2)
    return (d+worn(x,y,z,133,.85,1.05))*.8
@njit(**FM)
def f_drum(x,y,z,B,T):                 # the great fallen one: axis along y, neck with frieze between two rolls at the upper end
    H=4.3;r=math.hypot(x,z);d=shaft(x,y,z,1.22,1.13,H,20,.08)
    if y>3.02:
        an=math.atan2(z,x);R=1.20;d=r-R
        v=(y-3.26)/.62
        if 0<v<1:d-=.085*pic(T,an/TAU*11,v)
        for c in (3.13,4.02):
            q=(y-c)/.11
            if abs(q)<1:d=min(d,r-R-(.12+.02*math.sin(an*44+q*2.))*math.sqrt(1-q*q))
        q=(y-4.22)/.06
        if abs(q)<1:d=min(d,r-R-.05*math.sqrt(1-q*q))
    d=max(d,y-H-.02,-(y-.25)*.95+.28*x+torn(x,y,z,141,.55))
    d=max(d,min(.4,(x*.75-z*.66)-.92-.42*abs(y-3.9)+.12*fbm(x*1.7,y*1.7,z*1.7,97,4)))
    return (d+worn(x,y,z,143,1.05,.95))*.8

# ---------------------------------------------------------------- the frieze stones round the pavement. Face with the carving: +z
@njit(**FM)
def f_block(x,y,z,B,T):                # B[0]: half length, height, half depth, seed, turns of frieze, what is broken, cornice
    a,h,c,sd,rep,br,cor,_=B[0];sd=int(sd);d=box(x,y-h/2,z,a,h/2,c,.022)
    if abs(d)>.9:return d
    v=(y-h*.20)/(h*.60)
    if z>0 and abs(x)<a-.05:
        g=ss(-.30,.05,fbm(x*1.1,y*1.1,sd*.7,sd+7,3)+.06)
        if 0<v<1:d=max(d,z-c+.075*(1-pic(T,x/(h*.60)+.5,v))*(.45+.55*g)*ss(a-.05,a-.08,abs(x)))
    if cor>0:                                                                             # a ledge with a row of teeth under it
        q=y-h+.02;e=box(x,q-.15,z-.06,a+.02,.15,c+.13,.03)
        t=x/.22;tt=abs(t-math.floor(t)-.5);e=min(e,max(box(x,q+.06,z,a,.08,c+.07,.01),(.27-tt)*.22 if z>c else -9.));d=min(d,e)
        for m in range(2):d+=.018*math.exp(-((q-.19-.05*m)/.012)**2)
    if br>0:                                                                              # corners and an end knocked off
        n=.16*fbm(x*2.1,y*2.1,z*2.1,sd+11,4)
        d=max(d,.80*(x-a)+.55*(y-h)+.20*z+.30*br+n);d=max(d,-.72*(x+a)*1.+.45*(y-h)-.52*(z-c)-.62+.45*br+n*.8);d=max(d,.80*(y-h)-.60*(z+c)+.02+.12*br+n*.7)
        if br>1:d=max(d,.93*x+.36*(y-h*.5)-.05+n*1.4)
    s=.62
    return (d+worn(x+sd,y,z,sd,s,.62)+.35*(.03*fbm(x*.9,y*.9,z*.9,sd+3,3)))*.85
def stoneblock(a,h,c,sd,br=1,cor=0):return np.array([[a,h,c,sd,1,br,cor,0]],float)
@njit(**FM)
def f_rock(x,y,z,B,T):                 # broken lumps: flat cuts
    a,h,c,sd=B[0,0],B[0,1],B[0,2],int(B[0,3]);d=-9.
    for i in range(9):
        u=hsh(i,1,0,sd)*2-1;p=hsh(i,2,0,sd)*TAU;s=math.sqrt(1-u*u);mx=s*math.cos(p);my=u;mz=s*math.sin(p);r=math.sqrt((mx*a)**2+(my*h)**2+(mz*c)**2)*(.72+.26*hsh(i,3,0,sd));d=max(d,x*mx+y*my+z*mz-r)
    d=smax(d,ell(x,y,z,a*1.15,h*1.15,c*1.15),.02);k=1/max(a,h,c)
    return (d+.10/k*fbm(x*k*2.2,y*k*2.2,z*k*2.2,sd+3,5)*.6+worn(x,y,z,sd,.55,.45*min(1,2*a)))*.8

# ---------------------------------------------------------------- bones. Chest lies along x on its side: spine at z -1.15, ribs rise and come over
def cage():
    r=np.random.default_rng(12);R=[];N=12
    for i in range(N):
        t=i/(N-1);s=.62+.46*math.sin(math.pi*min(1,.18+t*.80))-.14*t;x0=-2.75+i*.475+r.normal(0,.03);sweep=.62+.2*t;end=math.radians(r.uniform(8,30));cutoff=1.
        if i in(3,8):cutoff=r.uniform(.45,.62)                                             # snapped
        if i==10:cutoff=.28
        R.append([x0,s,sweep,end,cutoff,r.normal(0,.05),r.uniform(.052,.066),i])
    return np.array(R,float)
CAGE=cage()
@njit(**FM)
def boneskin(x,y,z,s):
    n=fbm(x*1.6+z*.7,y*1.7,z*1.6-x*.7,s,3);return .005*n+.006*ss(.16,.20,n)+.0008*noise(x*31+z*17,y*11,z*31-x*17,s+5)+.004*ss(.72,.80,noise(x*17+y*9,y*17-z*9,z*17,s+6))
@njit(**FM)
def spine(x,y,z,x0,x1,step,r0,r1,sd):  # a string of vertebrae along x, fins to +y
    q=(x-x0)/step;n=round((x1-x0)/step);i=min(max(math.floor(q),0),n-1);d=9.
    for j in range(int(max(i-1,0)),int(min(i+2,n))):
        t=j/max(n-1,1);r=r0+(r1-r0)*t;X=x-x0-(j+.5)*step;jy=.05*(hsh(j,3,1,sd)-.5);jz=.09*(hsh(j,4,1,sd)-.5);Y=y-jy;Z=z-jz;c=hsh(j,5,1,sd)*.5-.25;Y,Z=Y*math.cos(c)-Z*math.sin(c),Y*math.sin(c)+Z*math.cos(c)
        L=step*.46;p=math.hypot(Y,Z);b=max(p-r*(.80+.30*(X/L)**2),abs(X)-L)
        b=smin(b,ell(X+.25*r,Y-r*1.75,Z,r*.62,r*1.35,r*.16),.05)
        b=smin(b,ell(X,Y-r*.45,abs(Z)-r*1.35,r*.42,r*.22,r*.85),.05)
        d=min(d,b)
    return d
@njit(**FM)
def f_cage(x,y,z,B,T):
    d=spine(x,y-.24,z+1.18,-2.95,2.95,.42,.185,.15,5)
    for n in range(len(B)):
        x0,s,sw,end,cut,tw,w,_=B[n]
        if x<x0-.5 or x>x0+1.6:continue
        # an oval arc from the spine over the top to the free end
        a=math.atan2((y-.12)/(1.42*s),(z+1.18-1.12*s)/(1.12*s));A0=math.pi*.99;
        if a<-1.6:a+=TAU
        A1=A0-(A0-end)*cut;a=min(max(a,A1),A0);u=(A0-a)/(A0-end);k=.10*math.sin(u*3)*tw*8
        for it in range(1):
            cy=.12+1.42*s*math.sin(a);cz=-1.18+1.12*s+1.12*s*math.cos(a);cx=x0+sw*u**1.25+k
        dx=x-cx;dy=y-cy;dz=z-cz;ry=math.sin(a)*1.12;rz=math.cos(a)*1.42;q=math.hypot(ry,rz);ry/=q;rz/=q;l=dy*math.sin(a)+dz*math.cos(a)
        tl=dy*math.cos(a)-dz*math.sin(a);wd=w*(1.45-.35*u+.35*ss(.85,1.,u));e=math.sqrt((dx/2.3)**2+l*l+tl*tl)-wd*.52
        d=smin(d,e*.62,.03)
    return (d+boneskin(x,y,z,7))*.8
@njit(**FM)
def f_tail(x,y,z,B,T):
    zz=z-.38*math.sin(x*.85)+.12*math.sin(x*2.1);return (spine(x,y-.10,zz,-1.9,1.9,.27,.135,.055,15)+boneskin(x,y,z,17))*.8
@njit(**FM)
def f_ribs(x,y,z,B,T):                 # three loose ribs
    d=9.
    for n in range(3):
        px=x-(-.45+.42*n);a0=(.2,-.35,.5)[n];X=px*math.cos(a0)+z*math.sin(a0);Z=-px*math.sin(a0)+z*math.cos(a0);R=(.95,.8,.7)[n];Y=y+R*(.55,.62,.45)[n];a=math.atan2(Y,Z);a=min(max(a,.25),math.pi-.4)
        dy=Y-R*math.sin(a);dz=Z-R*math.cos(a);d=min(d,(math.sqrt((X/1.5)**2+dy*dy+dz*dz)-.045)*.8)
    return (d+boneskin(x,y,z,27))*.8
@njit(**FM)
def f_skull(x,y,z,B,T):                # long skull of some great beast, snout to +x; lies on its upper teeth, 1.7 m
    Z=abs(z);d=ell(x+.50,y-.40,z,.40,.25,.23)                                             # brain case
    d=smin(d,rcone(x+.28,math.hypot((y-.38+.13*(x+.3))*1.05,z*1.06),1.08,.235,.125),.14)  # snout
    d=smin(d,ell(x-.80,y-.21,z,.17,.11,.155),.07)
    d=smin(d,ell(x+.70,y-.58,z,.34,.13,.035),.09);d=smin(d,ell(x+.86,y-.42,z,.07,.20,.24),.06)   # crest, back of the head
    d=smin(d,ell(x+.06,y-.47,z,.34,.115,.27),.12)                                          # the flat brow
    a=math.atan2(y-.42,x+.03);q=math.hypot(x+.03-.150*math.cos(a),y-.42-.115*math.sin(a));up=.5+.5*math.sin(a);d=smin(d,(math.hypot(q,(Z-.215-.035*up+.03*math.cos(a))*.8)-.026-.016*up)*.85,.11)   # rim of the eye, heavy above
    t=min(max((-.16-x)/.60,0),1);d=smin(d,math.sqrt((x+.16+.60*t)**2+((y-.29-.05*math.sin(t*3.1))*.8)**2+(Z-.33-.07*math.sin(t*3.1)+.09*t*t)**2)-.042,.06)   # cheek arch
    d=smax(d,-ell(x+.03,y-.41,Z-.30,.128,.088,.215),.03)                                     # eye
    d=smax(d,-ell(x+.42,y-.44,Z-.30,.17,.15,.10),.04)                                       # temple
    d=smax(d,-ell(x-.68,y-.37,Z-.050,.22,.10,.040),.02)                                      # nose
    d=smax(d,-ell(x-.42,y-.24,Z-.235,.20,.05,.05),.05)
    d=smax(d,-ell(x-.15,y-.03,z,.80,.13,.085),.04);d=smax(d,-(y-.12),.03)
    t=(x+.10)/.092;i=math.floor(t)
    if -1<=i<8:
        wz=.185-.06*(x+.3)/1.02
        if hsh(int(i)+1,2,int(z>0),4)>.15:d=smin(d,ell((t-i-.5)*.092,y-.13,Z-wz,.044,.085,.040),.015)
    d=smin(d,ell(x-.84,y-.10,Z-.085,.045,.17,.04),.02)                                      # fang
    e=worley(x*2.2,y*2.2,z*2.2,3);d+=.012*math.exp(-(e/.035)**2)*ss(-.1,.2,noise(x*2,y*2,z*2,9))
    return (d+boneskin(x,y,z,37)*.9)*.75

O=np.zeros((1,1))
FE=np.array([[0,0,0,1.75,0,0,.60,.44,1.05,.26,3,.10]],float)
P={ # what: volume, from, to, fineness, numbers, stuff
 'hand':(f_hand,(-11.6,-.9,-4.4),(6.8,7.4,5.8),.021,HAND,'stone'),
 'finger_end':(f_fend,(-.5,-.8,-.8),(2.5,.8,.8),.011,FE,'stone'),
 'column_tall':(f_tall,(-1.25,-1.2,-1.25),(1.25,7.95,1.25),.0125,O,'stone'),
 'column_stub_a':(f_stub_a,(-.95,-1.2,-.95),(.95,4.3,.95),.0105,O,'stone'),
 'column_stub_b':(f_stub_b,(-.8,-1.1,-.8),(.8,3.2,.8),.0095,O,'stone'),
 'drum_great':(f_drum,(-1.5,-.3,-1.5),(1.5,4.5,1.5),.0125,O,'stone'),
 'kerb_a':(f_block,(-1.15,-.1,-.5),(1.15,.95,.55),.0075,stoneblock(1.0,.80,.38,211),'stone'),
 'kerb_b':(f_block,(-1.15,-.1,-.5),(1.15,.95,.55),.0075,stoneblock(.92,.76,.38,235,1.6),'stone'),
 'kerb_c':(f_block,(-1.0,-.1,-.5),(1.0,.8,.55),.0075,stoneblock(.80,.66,.40,257,.7),'stone'),
 'wall_a':(f_block,(-1.55,-.1,-.75),(1.55,1.75,.75),.0095,stoneblock(1.35,1.22,.45,271,.8,1),'stone'),
 'wall_b':(f_block,(-1.55,-.1,-.75),(1.55,1.75,.75),.0095,stoneblock(1.35,1.22,.45,307,1.5,1),'stone'),
 'rock_a':(f_rock,(-1.1,-.8,-.9),(1.1,.8,.9),.0095,np.array([[.9,.55,.7,401]],float),'stone'),
 'rock_b':(f_rock,(-.8,-.55,-.7),(.8,.55,.7),.008,np.array([[.6,.36,.5,433]],float),'stone'),
 'rock_c':(f_rock,(-.45,-.35,-.4),(.45,.35,.4),.006,np.array([[.32,.22,.27,457]],float),'stone'),
 'ribcage':(f_cage,(-3.2,-.35,-1.65),(3.9,1.95,1.6),.0105,CAGE,'bone'),
 'tailbones':(f_tail,(-2.1,-.25,-.9),(2.1,.65,.9),.0085,O,'bone'),
 'ribs_loose':(f_ribs,(-1.4,-.4,-1.2),(1.4,.75,1.2),.0085,O,'bone'),
 'skull':(f_skull,(-1.15,-.3,-.65),(1.15,.95,.65),.0075,O,'bone')}
def colour(V,G,cav,stuff,h):
    c1=cav(max(.035,h*2.2));c2=cav(.16);n=fbms(V*.55,801,4);m=fbms(V*2.3,811,4);col=np.ones((len(V),3))
    if stuff=='stone':
        bed=fbms(np.c_[V[:,0]*.12,V[:,1]*2.2,V[:,2]*.12],821,4)                            # the beds the stone was laid down in
        run=fbms(np.c_[V[:,0]*3.2,V[:,1]*.22,V[:,2]*3.2],831,4)*np.clip(1-np.abs(G[:,1]),0,1) # what ran down it, dark
        k=1+.34*n+.20*m+.20*bed-.42*np.clip(run-.02,0,1)*1.6
        warm=np.clip(.5+n*1.1+bed*.6,0,1)[:,None];col=np.array([1.0,.90,.80])*(1-warm)+np.array([1.10,.93,.72])*warm
    else:
        k=1+.22*n+.22*m;warm=np.clip(.5+m,0,1)[:,None];col=np.array([1.0,.93,.80])*(1-warm)+np.array([1.05,.90,.68])*warm
    k=k*(1-.52*np.clip(c1*1.2,0,1)-.34*np.clip(c2,0,1))*(1+.42*np.clip(-c1*1.6,0,1)+.10*np.clip(-c2,0,1))
    return np.clip(col*k[:,None],.05,1.9)
if __name__=='__main__':
    A=[a for a in sys.argv[1:] if '=' not in a];co=float(dict(a.split('=') for a in sys.argv[1:] if '=' in a).get('coarse',1))
    for n in (P if not A or A==['all'] else A):
        t=time.time();f,lo,hi,h,B,st=P[n];h*=co;V,F,G,cav=skin(f,lo,hi,h,B,FR);np.savez(f'{W}/high/{n}.npz',V=V.astype(np.float32),F=F,G=G.astype(np.float32),C=colour(V,G,cav,st,h).astype(np.float32),stuff=st)
        print(n,len(F),'triangles',V.min(0).round(2),V.max(0).round(2),round(time.time()-t),'s',flush=True)
