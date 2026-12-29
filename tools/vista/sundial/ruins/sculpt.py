# Every piece of the ruins, cut in solid stone: python sculpt.py [piece ..|all] [coarse=2]. Writes $W/high/<piece>.npz (points, triangles, outward directions, colours).
# Measures in metres. y 0 is where the sand lies; what is below it is buried. The hand points to +x (the middle of the arena), its thumb to +z.
import sys,os,time
from sdf import *
from PIL import Image
W=os.environ['W'];HERE=os.path.dirname(os.path.abspath(__file__));os.makedirs(W+'/high',exist_ok=True)
from scipy.ndimage import gaussian_filter
# the frieze: sun, two who run, the beast with the arched sting, an open hand, the hours, a sun. The painter gave the beast eyes: it has none, they are filled. The empty strip under the feet goes
a=np.asarray(Image.open(HERE+'/src/frieze_height.png').convert('L'),np.float64)/255
y,x=np.mgrid[0:a.shape[0],0:a.shape[1]];k=np.clip(1.6-np.hypot((x-818)/27,(y-249)/19),0,1)[...];a=a*(1-np.minimum(1,k*1.8))+.88*np.minimum(1,k*1.8)
a=np.concatenate([a[:46],a[46:602],a[680:]]);FR=np.clip(gaussian_filter(a,3.2,mode=('nearest','wrap')),0,1)**.7;ASP=a.shape[1]/a.shape[0]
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
BIG=1.5                                # the colossus: bones are written at two thirds, wear and cracks at true size
@njit(**FM)
def f_hand(x,y,z,B,T):return BIG*hand0(x/BIG,y/BIG,z/BIG,B,T)*.82+.82*(worn(x,y,z,3,1.75,1.2-.55*ss(.9,2.7,x))+.35*worn(x*1.7+4,y*1.7,z*1.7,23,1.2,.6))
@njit(**FM)
def hand0(x,y,z,B,T):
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
        fr=(.03+.050*pic(T,-an/TAU*3+.3,(l+.58)/1.16)) if abs(l)<.60 else 0.
        d-=g*max(rope,fr)
    # broken: the end of the little finger, a slab off the back of the hand, the edge of the wrist
    c=.88*(x-2.95)-.80*(y-3.45)+.10*(z+2.9);d=smax(d,(c/1.19+.09*fbm(x*3,y*3,z*3,5,4)) if z<-1.9 and x>1.6 else -9.,.03)
    c=(x+2.2)*-.10+(y-5.02)*.92+(z+1.2)*-.38;d=max(d,min(.30,c+.10*fbm(x*1.3,y*1.3,z*1.3,8,4)))
    return d
@njit(**FM)
def f_fend(x,y,z,B,T):                 # the fallen end of the little finger, lying on its side
    X=x/BIG;Y=y/BIG;Z=z/BIG;d=flesh(X,Y,Z,B,0)
    if d>.6:return d*BIG
    d=max(d,-(X+.05)+.10*fbm(X*3,Y*3,Z*3,5,4))*BIG;return (d+worn(x,y,z,63,1.1,.95))*.85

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
        if 0<v<1:d-=(.052*pic(T,-an/TAU*4,v)-.012)*(.35+.65*ss(-.32,.05,fbm(x*1.3,y*1.3,z*1.3,151,3)))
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
    a,h,c,sd,shift,br,cor,asp=B[0];sd=int(sd);d=box(x,y-h/2,z,a,h/2,c,.022)
    if abs(d)>.9:return d
    v=(y-h*.20)/(h*.60)
    if z>0 and abs(x)<a-.05:
        g=ss(-.30,.05,fbm(x*1.1,y*1.1,sd*.7,sd+7,3)+.06)
        if 0<v<1:d=max(d,z-c+.050*(1-pic(T,x/(h*.60*asp)+shift,v))*(.30+.70*g)*ss(a-.05,a-.08,abs(x)))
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
def stoneblock(a,h,c,sd,br=1,cor=0,shift=.5):return np.array([[a,h,c,sd,shift,br,cor,ASP]],float)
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
def spine(x,y,z,x0,x1,step,r0,r1,sd,turn,tall):  # vertebrae along x, thorns turned by turn from +y, tall over the shoulders
    q=(x-x0)/step;n=round((x1-x0)/step);i=min(max(math.floor(q),0),n-1);d=9.
    for j in range(int(max(i-1,0)),int(min(i+2,n))):
        t=j/max(n-1,1);r=r0+(r1-r0)*t;X=x-x0-(j+.5)*step;jy=.05*(hsh(j,3,1,sd)-.5);jz=.09*(hsh(j,4,1,sd)-.5);Y=y-jy;Z=z-jz;c=turn+hsh(j,5,1,sd)*.3-.15;Y,Z=Y*math.cos(c)-Z*math.sin(c),Y*math.sin(c)+Z*math.cos(c)
        L=step*.46;p=math.hypot(Y,Z);b=max(p-r*(.80+.30*(X/L)**2),abs(X)-L)
        H=1+tall*math.exp(-((t-.80)/.17)**2);b=smin(b,ell(X+.25*r*H,Y-r*(.4+1.35*H),Z,r*.62,r*1.35*H,r*.18),.05)
        b=smin(b,ell(X,Y-r*.45,abs(Z)-r*1.35,r*.42,r*.22,r*.85),.05)
        d=min(d,b)
    return d
@njit(**FM)
def f_cage(x,y,z,B,T):
    d=spine(x,y-.24,z+1.18,-2.95,2.95,.42,.20,.17,5,1.05,1.3)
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
def seg(x,y,z,ax,ay,az,bx,by,bz,ra,rb):
    tx=bx-ax;ty=by-ay;tz=bz-az;L=math.sqrt(tx*tx+ty*ty+tz*tz);tx/=L;ty/=L;tz/=L;X=x-ax;Y=y-ay;Z=z-az;l=X*tx+Y*ty+Z*tz;return rcone(l,math.sqrt(max(X*X+Y*Y+Z*Z-l*l,0)),L,ra,rb)
@njit(**FM)
def f_limb(x,y,z,B,T):                 # a thigh, a shin and a shoulder blade of a heavy draught beast, fallen apart
    b=.05*math.sin((x+1.1)*1.5);d=seg(x,y-.02,z-b,-.95,0,-.50,.45,.04,-.30,.135,.125)          # thigh
    d=smin(d,ell(x+1.03,y+.01,z+.66,.25,.10,.13),.16);d=smin(d,ell(x+.98,y-.06,z+.27,.11,.105,.11),.07);d=smin(d,ell(x+.55,y-.02,z+.60,.16,.06,.07),.10)
    d=smin(d,ell(x-.44,y-.03,z+.37,.24,.15,.105),.13);d=smin(d,ell(x-.46,y-.02,z+.18,.24,.14,.10),.13);d=smax(d,-ell(x-.66,y-.10,z+.27,.22,.17,.040),.05)
    e=seg(x,y,z,-.75,.02,.42,.30,-.02,.95,.125,.085);e=smin(e,ell(x+.80,y-.01,z-.38,.13,.12,.22),.17);e=smin(e,ell(x-.34,y+.02,z-.97,.13,.085,.12),.10);e=smax(e,-ell(x-.44,y-.02,z-1.03,.05,.12,.03),.03);d=min(d,e)   # shin
    u=(x-.62)*.80+(z-.35)*.60;v=-(x-.62)*.60+(z-.35)*.80                                       # shoulder blade: neck at u 0, wide at u 1.1
    w=.10+.36*ss(-.05,1.05,u);t=.030+.05*math.exp(-(u/.16)**2);e=math.hypot(max(abs(v)-w,0),max(max(u-1.05-.05*math.sin(v*9),-u-.08),0));y0=.05+.10*u+.10*v*v;e=max(e-.02,abs(y-y0)-t);e=smin(e,ell(u+.06,y-.05,v,.13,.12,.15),.07)
    e=smin(e,max(abs(v+.10)-.016-.02*ss(.2,-.1,y-y0),abs(y-y0-.07)-.10*ss(0,.35,u)*ss(1.1,.8,u)-.005,abs(u-.52)-.50),.05);d=min(d,e*.75)
    return (d+boneskin(x,y,z,17))*.8
@njit(**FM)
def f_ribs(x,y,z,B,T):                 # three loose ribs
    d=9.
    for n in range(3):
        px=x-(-.45+.42*n);a0=(.2,-.35,.5)[n];X=px*math.cos(a0)+z*math.sin(a0);Z=-px*math.sin(a0)+z*math.cos(a0);R=(.95,.8,.7)[n];Y=y+R*(.55,.62,.45)[n];a=math.atan2(Y,Z);a=min(max(a,.25),math.pi-.4)
        dy=Y-R*math.sin(a);dz=Z-R*math.cos(a);d=min(d,(math.sqrt((X/1.5)**2+dy*dy+dz*dz)-.045)*.8)
    return (d+boneskin(x,y,z,27))*.8
@njit(**FM)
def way(v,X,Y):
    if v<=X[0]:return Y[0]
    for i in range(1,len(X)):
        if v<X[i]:t=(v-X[i-1])/(X[i]-X[i-1]);t=t*t*(3-2*t)*.5+t*.5;return Y[i-1]+(Y[i]-Y[i-1])*t
    return Y[-1]
SX=(-.72,-.50,-.22,.06,.36,.66,.90);SW=(.25,.315,.315,.215,.165,.150,.105);ST=(.60,.675,.625,.52,.42,.315,.20);SB=(.27,.20,.17,.135,.12,.11,.09)
@njit(**FM)
def f_skull(x,y,z,B,T):                # a draught ox of a size nobody has bred since: muzzle to +x, broad brow, horns to the sides. One horn has snapped
    Z=abs(z);w=way(x,SX,SW);t=way(x,SX,ST);b=way(x,SX,SB);m=(t+b)/2;h=(t-b)/2
    r=min(w,h)*.62;q=w*(1-.22*ss(m,b,y));qy=abs(y-m)-h+r;qz=Z-q+r;e=math.hypot(max(qy,0),max(qz,0))+min(max(qy,qz),0)-r;ex=max(-.74-x,x-.90);d=(smax(e,ex,.09))*.8
    d+=.022*math.exp(-(z/.05)**2)*ss(.45,.60,y)*ss(.15,-.1,x)-.018*ss(.2,.0,abs(x+.44))*ss(.24,.05,Z)*ss(.55,.62,y)      # furrow down the brow, boss between the horns
    a=math.atan2(y-.455,x+.17);k=math.hypot(x+.17-.128*math.cos(a),y-.455-.112*math.sin(a));d=smin(d,(math.hypot(k,Z-.272-.02*math.sin(a))-.044)*.9,.08)                 # the eye stands out to the side
    d=smin(d,ell(x-.02,y-.29,Z-.215,.30,.055,.060),.07);d=smin(d,seg(x,y,Z,-.12,.31,.30,-.62,.36,.315,.045,.038),.05)       # cheek bone, back to the ear
    d=smax(d,-ell(x+.17,y-.455,Z-.38,.100,.086,.235),.025)                                      # eye
    d=smax(d,-ell(x+.47,y-.465,Z-.335,.165,.085,.135),.035)                                      # temple
    d=smax(d,-ell(x-.80,y-.33,Z-.050,.31,.115,.060),.025)                                        # nose, open in front
    d=smin(d,seg(x,y,Z,.18,.485,.045,.60,.388,.030,.048,.018),.03)                               # the two nose bones reach over it
    d=smin(d,seg(x,y,Z,.50,.185,.118,1.00,.125,.078,.062,.050),.06)                               # and the two prongs in front
    d=smax(d,-ell(x-.20,y-.10,z,.95,.115,.098),.04);d=smax(d,-ell(x+.80,y-.36,z,.16,.09,.085),.03)
    d=smax(d,-ell(x-.42,y-.255,Z-.185,.17,.035,.035),.04)
    u=(x+.16)/.088;i=math.floor(u)
    if -1<=i<=6:                                                                                  # grinding teeth
        for j in range(int(max(i-0,0)),int(min(i+2,6))):
            X=x+.16-(j+.5)*.088
            g=box(X,y-.10,Z-.142+.004*j,.0425,.075,.046,.016)+.007*math.cos(X*150)*ss(.06,.03,y)+.006*math.cos(X*75+1.5)*ss(.10,.14,Z);d=smin(d,g*.8,.012)
    d+=.010*ss(.14,.0,abs(x-.18+.05*math.sin(z*30)))*math.exp(-((x-.17-.012*math.sin(z*70))/.010)**2)+.009*math.exp(-((z-.006*math.sin(x*60))/.007)**2)*ss(.4,.5,y)*ss(-.05,.1,x)        # seams between the plates
    if Z>.16:
        o=9.;H=((-.55,.60,.20,.135),(-.63,.635,.52,.118),(-.60,.70,.86,.092),(-.44,.84,1.12,.060),(-.20,1.02,1.24,.016));n=2 if z<0 else 4
        for j in range(n):A=H[j];C=H[j+1];o=smin(o,seg(x,y,Z,A[0],A[1],A[2],C[0],C[1],C[2],A[3],C[3]),.07)
        o+=.0035*math.cos(Z*70+3*noise(x*4,y*4,z*4,8))*ss(1.05,.5,Z)+.010*noise(x*3+Z*2,y*20,Z*2.5,61)
        if z<0:o=smax(o,Z-.70+.09*fbm(x*9,y*9,z*9,71,4),.01)
        d=smin(d,o*.85,.05)+0.
        d-=.016*math.exp(-((Z-.335)/.035)**2)*ss(.05,.0,o)                                       # the burr where the horn begins
    c=worley(x*2.6+.3*noise(x*6,y*6,z*6,5),y*2.6,z*2.6,3);d+=.016*math.exp(-(c/.030)**2)*ss(-.05,.25,noise(x*2.2,y*2.2,z*2.2,9))
    d+=.014*ss(.16,.20,fbm(x*3.1,y*3.1,z*3.1,83,4))*ss(.42,.55,y)                                # the outer skin of the bone has scaled off
    return (d+boneskin(x,y,z,37))*.8

O=np.zeros((1,1))
FE=np.array([[0,0,0,1.75,0,0,.60,.44,1.05,.26,3,.10]],float)
P={ # what: volume, from, to, fineness, numbers, stuff
 'hand':(f_hand,(-17.4,-1.3,-5.9),(9.6,10.4,8.1),.029,HAND,'stone'),
 'finger_end':(f_fend,(-.6,-1.1,-1.1),(3.6,1.2,1.2),.0155,FE,'stone'),
 'column_tall':(f_tall,(-1.25,-1.2,-1.25),(1.25,7.95,1.25),.0125,O,'stone'),
 'column_stub_a':(f_stub_a,(-.95,-1.2,-.95),(.95,4.3,.95),.0105,O,'stone'),
 'column_stub_b':(f_stub_b,(-.8,-1.1,-.8),(.8,3.2,.8),.0095,O,'stone'),
 'drum_great':(f_drum,(-1.5,-.3,-1.5),(1.5,4.5,1.5),.0125,O,'stone'),
 'kerb_a':(f_block,(-1.15,-.1,-.5),(1.15,.95,.55),.0075,stoneblock(1.0,.80,.38,211,shift=.47),'stone'),
 'kerb_b':(f_block,(-1.15,-.1,-.5),(1.15,.95,.55),.0075,stoneblock(.92,.76,.38,235,1.6,shift=1.12),'stone'),
 'kerb_c':(f_block,(-1.0,-.1,-.5),(1.0,.8,.55),.0075,stoneblock(.80,.66,.40,257,.7,shift=.16),'stone'),
 'wall_a':(f_block,(-1.55,-.1,-.75),(1.55,1.75,.75),.0095,stoneblock(1.35,1.22,.45,271,.8,1,.49),'stone'),
 'wall_b':(f_block,(-1.55,-.1,-.75),(1.55,1.75,.75),.0095,stoneblock(1.35,1.22,.45,307,1.5,1,.72),'stone'),
 'rock_a':(f_rock,(-1.1,-.8,-.9),(1.1,.8,.9),.0095,np.array([[.9,.55,.7,401]],float),'stone'),
 'rock_b':(f_rock,(-.8,-.55,-.7),(.8,.55,.7),.008,np.array([[.6,.36,.5,433]],float),'stone'),
 'rock_c':(f_rock,(-.45,-.35,-.4),(.45,.35,.4),.006,np.array([[.32,.22,.27,457]],float),'stone'),
 'ribcage':(f_cage,(-3.2,-.35,-2.4),(3.9,1.95,1.6),.0105,CAGE,'bone'),
 'limb_bones':(f_limb,(-1.35,-.3,-.9),(1.75,.5,1.45),.0085,O,'bone'),
 'ribs_loose':(f_ribs,(-1.4,-.4,-1.2),(1.4,.75,1.2),.0085,O,'bone'),
 'skull':(f_skull,(-.95,-.1,-.95),(1.12,1.12,1.32),.0072,O,'bone')}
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
