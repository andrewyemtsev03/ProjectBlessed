# The colossal hand and the fallen end of its little finger, as solid volumes (sculpt.py takes f_hand, f_fend, HAND, FEND from here). Written at two thirds (BIG), points to +x, thumb to +z, y up.
# Built as masons build: chains of joints (forearm and palm, four fingers, thumb), each cut into courses and blocks along its own length. S runs along a chain, an round it.
import math,numpy as np
from sdf import *
TAU=math.tau;BIG=1.5
# a chain: points, half width and how much wider than high at each, course length, blocks to a course
wr=(-4.7,2.75,-.1)
CH=[([(-12.6,-1.1,-.3),(-7.4,1.95,-.2),wr,(.35,4.12,-.02)],[1.72,1.50,1.20,1.02],1.24,.92,9),
 ([(.25,4.35,1.75),(3.05,5.35,2.25),(4.70,3.40,2.50),(5.08,.62,2.58)],[.84,.72,.63,.47],1.03,.72,3),
 ([(.62,4.62,.55),(3.75,6.05,.62),(5.35,4.55,.70),(5.52,2.35,.74)],[.88,.76,.66,.50],1.03,.76,3),
 ([(.35,4.45,-.68),(3.15,5.55,-1.05),(4.55,3.45,-1.20),(4.62,.72,-1.28)],[.82,.71,.61,.46],1.03,.72,3),
 ([(-.25,4.02,-1.80),(1.95,4.75,-2.55),(3.15,3.25,-2.90)],[.73,.63,.56],1.03,.68,3),
 ([(-4.0,2.45,.9),(-1.55,2.25,2.75),(.75,2.10,4.05),(2.55,.80,4.55)],[1.02,.92,.76,.53],1.06,.76,4)]
TIP=[.30,.80,.80,.99,.30,.80]             # where on its last joint the end of each finger begins: one stone from there on, no joint runs through it
def rows(CH,last=(0,0,0,1)):
    R=[]
    for c,(P,r,w,L,nb) in enumerate(CH):
        P=np.array(P,float);D=[(b-a)/np.linalg.norm(b-a) for a,b in zip(P,P[1:])];S=0.
        for j in range(len(D)):
            n0=D[j]+(D[j-1] if j else 0);n1=D[j]+(D[j+1] if j<len(D)-1 else 0);n0=n0/np.linalg.norm(n0);n1=n1/np.linalg.norm(n1);l=np.linalg.norm(P[j+1]-P[j])
            nail=1. if c and j==len(D)-1 and c!=4 else 0.
            sj=S+TIP[c] if nail else 1e3;R.append([*P[j],*P[j+1],r[j],r[j+1],w,c,j,S,*n0,*n1,L,nb,nail,len(D),l,0.,sj/L+.13*math.sin(sj/L*2.1+c*1.7) if nail else 1e3,TIP[c]]);S+=l
    return R
HAND=np.array(rows(CH),float)           # the last number of the first row: 1 gives the calm surface the light mesh is made of. Joints and cracks thinner than its triangles are left to the pictures
def calmed(B):B=B.copy();B[0,23]=1;return B
# the flesh of the palm that belongs to no chain: a, b, radii, wider than high, softness
M=[]
def lump(a,b,ra,rb,w=1.,k=.6):M.append([*a,*b,ra,rb,w,k])
for z,x in ((1.0,-.4),(-.15,0.),(-1.05,-.5)):lump((-4.3,2.55,z*.55),(x,3.72,z*1.15),1.08,.94,1.05,.6)
lump((-3.2,2.55,1.3),(-.55,3.35,2.1),.93,.50,1.,.6)
TEND=[]
for c,rr in zip((1,2,3,4),(.86,.90,.84,.74)):
    m=CH[c][0][0];s=(wr[0]+.5,wr[1]+.12,wr[2]+(m[2]-wr[2])*.42);lump(s,(m[0]-.12,m[1]-.22,m[2]),.95,rr,1.05,.5);TEND.append([s[0]+.35,s[1]+.93,s[2],m[0]-.25,m[1]+rr*.74,m[2],.10,.19,1.,.26])
MEAT=np.array(M,float);TEND=np.array(TEND,float)

@njit(**FM)
def cone(x,y,z,B,p):                    # a tapering limb with a squared section (p 2 round .. 4 square); B: a, b, radii, wider
    tx=B[3]-B[0];ty=B[4]-B[1];tz=B[5]-B[2];L=math.sqrt(tx*tx+ty*ty+tz*tz);tx/=L;ty/=L;tz/=L;q=math.sqrt(tx*tx+tz*tz)
    X=x-B[0];Y=y-B[1];Z=z-B[2];l=X*tx+Y*ty+Z*tz;s=(-X*tz+Z*tx)/q;u=X*(-tx*ty/q)+Y*q+Z*(-tz*ty/q);a=abs(s)/B[8];b=abs(u);r=math.hypot(a,b)
    if p>2 and r<3:r=(a**p+b**p)**(1/p)
    return rcone(l,r,L,B[6],B[7]),l,s/B[8],u,L,q
@njit(**FM)
def vee(x,w):                           # a chisel cut
    x=abs(x)/w;return 1-x if x<1 else 0.
@njit(**FM)
def carve(l,s,u,L,j,n,ra,rb,nail,x,y,z):   # what the sculptor cut on one joint of a finger; + is deeper
    t=min(max(l/L,0),1);r=ra+(rb-ra)*t;an=math.atan2(s,u);back=ss(1.35,.75,abs(an));d=.15*r*math.sin(math.pi*t)**2*(.8+.2*back)     # waisted between the joints
    for e,on in ((l,j>0),(l-L,j<n-1 and not nail)):
        if not on or abs(e)>1.1*r:continue
        d-=.10*r*back*ss(.66,.46,abs(e)/r)*ss(1.15,.8,abs(an))                                                                  # the knuckle stands up as a block of its own
        for c,h in ((-.27,.75),(-.02,1.),(.23,.75)):
            if (c<-.1)==(abs(l)<abs(l-L)):continue                                                                                # each side cuts its own, or there would be six
            o=e-c*r-(.16*c/.25)*r*an*an;d+=.095*h*r*back*vee(o,.075*r)                                                           # three folds, bent away from the middle one
        d+=.07*r*ss(.9,1.5,abs(an))*vee(e,.07*r)
    return d
# The end of a finger, one stone: its own flesh, the pad under it, the nail in its bed. Everything in R, half the width of the finger there. c says which finger: each broke its nail in its own way
BITE=np.array([[-.95,.34,.30,.05],[.86,.36,.42,.05],[-.80,.42,.34,.05],[.75,.38,.40,.10],[.30,.30,.26,.08],[-.70,.50,.46,.08]])   # where across the nail, how wide, how deep, how ragged
@njit(**FM)
def tip(x,y,z,B,l,c):                   # returns distance, 1 on the nail
    tx=(B[3]-B[0])/B[22];ty=(B[4]-B[1])/B[22];tz=(B[5]-B[2])/B[22];rb=B[7];E=B[22]+rb;R=1.17*rb
    if c==1 or c==2 or c==3:            # the nails of the three standing fingers look the way the hand reaches, and a little to the thumb and the arena
        k=tx*.92+tz*.39;ux=.92-k*tx;uy=-k*ty;uz=.39-k*tz
    else:ux=-ty*tx;uy=1-ty*ty;uz=-ty*tz
    k=math.sqrt(ux*ux+uy*uy+uz*uz);ux/=k;uy/=k;uz/=k;X=x-B[0];Y=y-B[1];Z=z-B[2];u=X*ux+Y*uy+Z*uz;s=(X*(ty*uz-tz*uy)+Y*(tz*ux-tx*uz)+Z*(tx*uy-ty*ux))/B[8]
    wn=.76*R;ln=2.35*wn;le=E-.98*rb;l0=le-ln;lc=E-1.28*rb
    W=R*(.92+.08*ss(l0-.8*R,l0+.6*ln,l));Hd=R*(.95-.17*ss(l0-.2*R,E,l));Hv=R*(.86+.17*ss(l0-.6*R,le-.2*R,l));h=Hd if u>0 else Hv
    g=max(0.,(l-lc)/(E-lc));k=((abs(s)/W)**2.12+(abs(u)/h)**2.12+g**2.12)**(1/2.12);e=(k-1)*min(W,h)
    if e>.3:return e*.9,0.
    d=0.;m=0.
    if u>0:
        q=s/wn;aq=abs(q);c0=(l-le)/ln;wl=wn*(.93+.07*ss(-1.,-.35,c0));cut=l0+.62*wn*(1-math.sqrt(1-min(.985,aq*aq)));o=smax(abs(s)-wl,cut-l,.16*R)      # o: over the edge of the nail
        n=noise(x*7,y*7,z*7,511);n2=noise(x*19,y*19,z*19,512);b=BITE[c];v=1-abs(q-b[0]-.10*n)/b[1]
        fr=le-.10*wn*q*q+.012*n;fr-=(b[2]*wn*min(1.,1.5*v)**.8*(.85+.35*n)+.03*n2*R) if v>0 else 0.                                                      # the free edge, bowed, a piece out of it
        i=1-ss(-.012,.010,o);f=1-ss(-.012,.010,l-fr);m=i*f
        D=.050+.012*ss(-.09,0.,o/R)*(1-ss(-.40,-.05,c0))-.050*ss(-.75,-.05,c0)-.085*(1-q*q)*ss(-1.05,-.55,c0)+.012*aq**4                                                       # sunk at the cuticle and the sides, standing clear at the end
        D+=.010*math.exp(-((c0+.80+.09*(1-q*q))/.012)**2)                                                                                              # the pale moon
        F=-.060*math.exp(-((o/R-.15)/.17)**2)*(1-ss(-.40,.02,c0))+.028*(1-ss(.045,.060,o/R))*(1-ss(-.86,-.62,c0))                                    # the fold of skin round it and the thin cuticle at its foot
        G=.120*(1-ss(.0,.42,(l-le+.10*wn*q*q)/R))+.030*(1-ss(.0,.05,(l-fr)/R))                                                                         # under the free edge the flesh lies deeper
        d=R*(m*D+(1-i)*F*ss(1.9,1.5,abs(s)/wl)+(1-f)*(1-ss(.60,1.04,aq))*G)
        if v>0 and l>fr and l<le:d+=.012*fbm(x*6,y*6,z*6,513,3)*i
    return e+d,m
@njit(**FM)
def masonry(S,an,R,c,L,nb,x,y,z,calm,low,qj):  # joints between the blocks, how far each block has moved, which have lost their face. Returns depth, roughness
    w=.016*fbm(x*2.3,y*2.3,z*2.3,301,3);q=(S+w+.03*math.sin(an+c))/L;q+=.13*math.sin(q*2.1+c*1.7);i=math.floor(q);f=q-i;k=nb+(1 if hsh(i,c,7,3)>.6 else 0)-(1 if hsh(i,c,8,3)>.7 else 0);a=an/TAU*k+hsh(i,c,1,11)+w*.5;j=math.floor(a);g=a-j;j=j%k
    e1=min(f,1-f)*L;e2=min(g,1-g)*TAU/k*R;t=q-qj;last=t>0            # past qj there is one stone only, the end of the finger
    if abs(t)<.6:e1=min(9. if (f if f<.5 else f-1)-t>-.45 and abs(t)<.45 else e1,abs(t)*L)
    if last:e2=9.;e1=t*L
    e=min(e1,e2);h=hsh(i,j,c,21);n=noise(x*2.7,y*2.7,z*2.7,303);w=.013+.034*ss(.22,.75,n)
    d=(h-.5)*(.034 if c==0 else .024) if not last else 0.;ro=0.
    if hsh(i,j,c,22)>.92 and not last:p=.05+.12*hsh(i,j,c,23);d+=p;ro=1.
    if c==0:                                                                                      # blocks gone from the back of the hand: a stepped hole along the joints
        I=(i+.5)*L-.13*L*math.sin((i+.5)*2.1);A=(j+.5-hsh(i,c,1,11))/k*TAU;A=A-TAU*math.floor(A/TAU+.5);v=math.hypot((I-11.9)/1.75,(A+.12)/.72)
        if v<1:d+=.16+.34*(1-v)*(.6+.8*hsh(i,j,3,27))+.05*fbm(x*1.2,y*1.2,z*1.2,323,3);ro=2.
    d+=(.085-.070*low)*(1-ss(w*.55,w,e))+.010*ss(.07,.0,e)
    p=math.hypot(e1,e2)+.09*n;d+=.10*hsh(i,j,c+(1 if f>.5 else 0)*10+(1 if g>.5 else 0)*20,25)*ss(.125,.085,p)                      # corners knocked off
    p=e+.13*noise(x*1.6,y*1.6,z*1.6,307)+.05*noise(x*5,y*5,z*5,308);d+=.035*ss(-.02,-.05,p)                                           # and edges
    return d*calm,ro*calm
@njit(**FM)
def sunband(l,an,R):                    # the bracelet: suns with the hours between them, two stepped mouldings. - is raised
    if abs(l)>.98:return 0.
    b=abs(l);d=-.10*(1-ss(.955,.975,b))-(.075*(1-ss(.0,.02,abs(b-.80)-.115)))-(.04*(1-ss(.0,.015,abs(b-.62)-.035)))
    if b<.56:
        n=10;a=an/TAU*n;j=math.floor(a);g=(a-j-.5)*TAU/n*R;r=math.hypot(g,l)
        if r<.40:
            t=math.atan2(l,g)/TAU*16;t=abs(t-math.floor(t)-.5)*2;d-=.075*math.sqrt(max(0,1-(r/.155)**2)) if r<.155 else 0.
            w=1-(r-.18)/.21
            if r>.18:d-=.060*ss(.0,.16,w*.95-t)
        else:
            k=1+int(j)%3;q=(TAU/n*R*.5-abs(g));q=abs(q) if k==1 else abs(abs(q)-(.045 if k==2 else .075)) if k==2 else min(abs(q),abs(abs(q)-.08));d-=.055*(1-ss(.018,.030,q))*(1-ss(.36,.38,b))
    return d
@njit(**FM)
def weather(x,y,z,ny,amt,low):              # wind and age, true metres; ny: how much the face looks up or down
    side=1-ss(.55,.9,abs(ny));Y=y+.13*x-.05*z+.16*fbm(x*.35,y*.2,z*.35,401,3);m=ss(-.22,.25,fbm(x*.33,y*.33,z*.33,402,3))
    a=noise(x*.12,Y*2.1,z*.12,403);b=noise(x*.3,Y*6.3,z*.3,404);d=side*m*(.075*ss(.02,.20,a)+.030*ss(-.1,.35,b))                # soft beds blown out, hard ones stand
    n=fbm(x*.55,y*.55,z*.55,405,3);t=n-.20;d+=ss(0.,.012,t)*(.045+.42*min(t,.22))*ss(-.2,.1,noise(x*.21,y*.21,z*.21,406))         # flakes sprung off: a sharp lip and a hollow
    n=fbm(x*1.5+9,y*1.5,z*1.5,407,3);t=n-.24;d+=ss(0.,.02,t)*(.018+.16*min(t,.2))
    p=worley(x*.36+.10*noise(x*1.3,y*1.3,z*1.3,408)+.03*noise(x*5,y*5,z*5,409),y*.36+.10*noise(x*1.3,y*1.3,z*1.3,410),z*.36+.03*noise(x*5,y*5,z*5,411),412)/.36
    g=ss(.02,.20,noise(x*.33,y*.33,z*.33,413));d+=(1-low)*g*(.085*math.exp(-(p/.022)**2)+.02*math.exp(-(p/.09)**2))                        # long cracks through the blocks
    v=noise(x*4.3,y*4.3,z*4.3,414);w=noise(x*10,y*10,z*10,415);d+=(1-low)*.020*ss(.38,.70,v+.35*w)*ss(-.05,.35,noise(x*.8,y*.8,z*.8,416))*min(1.,amt*amt*1.2)+.012*min(1.,amt*amt*1.2)*ss(.35,.6,w)
    return amt*d+.010*fbm(x*3.1,y*3.1,z*3.1,417,4)
SLIP=(.03,.13)
@njit(**FM)
def whole(x,y,z,B,M,T,first):           # the hand before age came: distance, depth of the masonry, roughness, look up
    fall=not first;n=len(B);QJ=np.full(6,1e3);own=0;best=9.;sec=9.;dn=np.full(6,9.);C=np.zeros((6,8))
    i=0
    while i<n:
        c=int(B[i,9]);N=int(B[i,21]);d=9.;got=False
        for m in range(i,i+N):
            q=B[m];X=x;Y=y;Z=z;a=(x-q[0])*q[12]+(y-q[1])*q[13]+(z-q[2])*q[14];b=(x-q[3])*q[15]+(y-q[4])*q[16]+(z-q[5])*q[17];j=m-i;mine=(j==0 or a>=0) and (j==N-1 or b<0)
            e,l,s,u,L,qq=cone(x,y,z,q,2.0 if c==0 else 2.5)
            if mine and e<.7:
                if c==2 and j==2 and l>q[25]:                                                          # the end of the middle finger has slipped on its bed
                    e,l,s,u,L,qq=cone(x-SLIP[0],y,z-SLIP[1],q,2.5)
                if c:e+=carve(l,s,u,L,j,N,q[6],q[7],q[20],x,y,z)
                C[c,0]=q[11]+l;C[c,1]=math.atan2(s,u);C[c,2]=q[6]+(q[7]-q[6])*min(max(l/L,0),1);C[c,3]=q[18];C[c,4]=q[19];C[c,5]=u*qq/max(math.hypot(s,u),.05)
                rr=C[c,2];QJ[c]=B[i+N-1,24];kn=max(ss(.80,.62,abs(l)/rr) if j else 0.,ss(.80,.62,abs(l-L)/rr) if j<N-1 else 0.)
                C[c,6]=kn*ss(1.45,1.2,abs(C[c,1])) if c else 0.
                if q[20] and l>q[25]:t=ss(q[25],q[25]+.30,l);v,m1=tip(x-SLIP[0]*(c==2),y,z-SLIP[1]*(c==2),q,l,4 if fall else c);e+=(v-e)*t;C[c,6]*=1-t;C[c,7]=t+m1
            d=smin(d,e,.20) if d<8 else e
        dn[c]=d;i+=N
    if first:
        for m in range(len(M)):e=cone(x,y,z,M[m],2.)[0];dn[0]=smin(dn[0],e,M[m,9])
    tend=0.
    if first and dn[0]<.4:
        for m in range(4):e=cone(x,y,z,T[m],2.)[0];dn[0]=smin(dn[0],e,T[m,9])
    d=dn[0]
    for c in range(1,6):
        e=smin(dn[0],dn[c],.42) if dn[c]<8 and dn[0]<8 else min(dn[0],dn[c]);d=e if c==1 else smin(d,e,.05)
    for c in range(6):
        if dn[c]<best:sec=best;best=dn[c];own=c
        elif dn[c]<sec:sec=dn[c]
    return d,C[own,0],C[own,1],C[own,2],C[own,3],C[own,4],C[own,5],C[own,6],float(own),sec-best,C[own,7],QJ[own]
@njit(**FM)
def WEAR(t):return .50*min(t,1.)+.28*max(0.,t-1.)     # the end of a finger is carved finer than the rest: the wind has taken less of it, least of the nail
@njit(**FM)
def wedge(x,y,z,ax,ay,az,a,b,c,s):      # a lump that broke out: three faces that meet at a, ragged
    X=x-ax;Y=y-ay;Z=z-az;n=.05*fbm(x*2.6,y*2.6,z*2.6,s,4)+.03*noise(x*.9,y*5,z*.9,s+3);return max(a[0]*X+a[1]*Y+a[2]*Z,b[0]*X+b[1]*Y+b[2]*Z,c[0]*X+c[1]*Y+c[2]*Z)+n
@njit(**FM)
def f_hand(X,Y,Z,B,T):return hand0(X,Y,Z,B,MEAT,TEND)
@njit(**FM)
def hand0(X,Y,Z,B,M,T):
    x=X/BIG;y=Y/BIG;z=Z/BIG;d,S,an,R,L,nb,ny,nail,own,gap,tp,qj=whole(x,y,z,B,M,T,True)
    if d>.6:return d*BIG*.85
    c=int(own);d=smax(d,-ell(x+.6,y-1.45,z-.2,2.3,1.25,1.45),.4)                                      # hollow of the palm
    band=0.;l=0.
    if c==0:
        R=1.42;lx=x+5.75;ly=y-2.43;l=lx*.95+ly*.31;an=math.atan2((z+.15)/1.22,-lx*.31+ly*.95);band=sunband(l,an,1.30);calm=1.
        if abs(l)<1.02:d+=band*(.25+.75*ss(-.28,-.12,fbm(x*.9,y*.9,z*.9,311,3)))
    else:calm=ss(.02,.16,gap)
    m,ro=masonry(S,an,R,c,L,int(nb),x,y,z,calm*(1-nail),B[0,23],qj)
    if abs(l)<1.05 and c==0 and (abs(l)<1.):m=min(m,.045);ro=0.
    d+=m
    if c==1 or gap<.2:                                                                                    # the first finger: a wedge gone from its side, a crack right through
        d=max(d,-wedge(x,y,z,3.62,4.62,2.72,(-.80,.45,-.42),(.62,.70,-.38),(-.05,-.25,-.96),331))
        if c==1 and 3.5<S<6.4:p=.48*(x-4.15)-.57*(y-4.02)+.67*(z-2.42)+.09*fbm(x*1.8,y*1.8,z*1.8,333,4);d+=(.30-.25*B[0,23])*(1-ss(.012,.040,abs(p)))
    if c==2:d=max(d,-wedge(x,y,z,4.55,5.90,.95,(-.85,-.10,-.52),(.25,-.93,-.20),(.30,-.25,-.92),341))      # the great knuckle has lost its corner
    if c==5:d=max(d,-wedge(x,y,z,.55,1.98,4.42,(-.74,-.55,-.38),(.70,-.55,-.45),(.05,.62,-.78),351))
    if c==3:d=max(d,-wedge(x,y,z,4.62,2.05,-1.55,(-.70,.65,.25),(-.70,-.62,.30),(-.55,.0,.83),361))
    f=.88*(x-2.95)-.80*(y-3.45)+.10*(z+2.9)
    if z<-1.9 and x>1.6:d=max(d,f/1.19+.09*fbm(x*3,y*3,z*3,5,4)+.05*noise(x*1.1,y*1.1,z*1.1,6))              # the end of the little finger
    d+=ro*(.05*fbm(x*2.4,y*4.2,z*2.4,371,4))
    return (d*BIG+weather(X,Y,Z,ny,1.-.35*nail-WEAR(tp)-(.55 if c==0 and abs(l)<1. else 0.),B[0,23]))*.80
FEND=np.array(rows([([(0,0,0),(1.75,0,0)],[.58,.45],1.03,.62,4),([(50,0,0),(51,0,0)],[.1,.1],1,.6,4)]),float);FEND=FEND[:1];FEND[0,9]=1;FEND[0,20]=1;FEND[0,25]=.30;FEND[0,24]=.30/.62+.13*math.sin(.30/.62*2.1+6.8)
@njit(**FM)
def f_fend(X,Y,Z,B,T):return fend0(X,Y,Z,B,MEAT,TEND)
@njit(**FM)
def fend0(X,Y,Z,B,M,T):                 # the fallen end of the little finger, lying on its side
    x=X/BIG;y=Y/BIG;z=Z/BIG;d,S,an,R,L,nb,ny,nail,own,gap,tp,qj=whole(x,y,z,B,M,T,False)
    if d>.6:return d*BIG*.85
    m,ro=masonry(S,an,R,4,L,int(nb),x,y,z,1-nail,B[0,23],qj);d+=m;d=max(d,-(x+.05)+.10*fbm(x*3,y*3,z*3,5,4));d+=ro*.05*fbm(x*2.4,y*4.2,z*2.4,371,4)
    return (d*BIG+weather(X+30,Y,Z,ny,.9-.3*nail-WEAR(tp),B[0,23]))*.80
def ends(piece,V):                      # which points belong to the end stones of the fingers (they are cut finer and have pictures of their own), and the boxes they lie in
    on=np.zeros(len(V),bool);box=[]
    for q in (HAND if piece=='hand' else FEND):
        if not q[20]:continue
        a=q[:3]*BIG;t=(q[3:6]-q[:3])/q[22];l=(V-a)@t;r=np.linalg.norm(V-a-l[:,None]*t,axis=1);R=q[7]*BIG*1.9;m=(l>q[25]*BIG)&(l<(q[22]+q[7])*BIG+.4)&(r<R);on|=m
        if m.any():box.append((V[m].min(0)-.06,V[m].max(0)+.06))
    return on,box
