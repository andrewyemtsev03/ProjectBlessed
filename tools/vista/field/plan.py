# THE PLAN OF THE BURNING FIELD, drawn by hand: where the cart drove, where something was dragged, where the wind laid the wheat down, how far the fire has eaten in.
# Metres, x to the right, z towards the camera, the post at 0,0. Everything else here (layout, soil, ground, wheat) only reads this file. b: bearing in degrees, 0 far (-z), 90 right (+x)
import numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import CubicSpline
FIGHT=12.;RING=(12.,13.5);HALF=15.36          # HALF: half the side of the square that has its own painted soil
RISE=(56.6,-56.6);HOUSE=(59.5,-58.);TREE=(49.,-63.5);CART=(9.,2.)
WIND=(.92,.39)                                 # where the wind blows to: the wheat leans that way
ROWS=np.deg2rad(38)                            # the drill rows run towards the rise
# ---- cart tracks: (name, wheel to wheel, depth, [x,z ..], fade in, fade out in metres)
TRACKS=[
 ('came_in',1.28,.085,[(7.5,62),(6.4,47),(5.4,34),(5.6,24),(5.0,17),(3.7,12.4),(2.1,9.2),(1.5,7.0),(2.3,5.0),(4.3,3.5),(6.5,1.9),(7.7,-.3),(7.1,-2.7),(4.9,-4.5),(2.2,-5.4),(-.6,-5.3)],1,5),
 ('from_farm',1.28,.075,[(54,-49),(43,-44.5),(31,-38),(20,-29),(11.5,-20),(6.0,-14.2),(2.2,-10.6),(-2.4,-9.4),(-6.0,-7.4),(-8.5,-4.0),(-9.1,.2),(-7.9,3.9),(-5.0,6.6)],1,5),
 ('second_round',1.28,.055,[(-.6,-9.9),(-4.4,-7.9),(-7.0,-4.9),(-7.9,-1.2),(-7.2,2.2),(-5.2,4.4)],2.5,3),
 ('last_round',1.28,.095,[(4.9,16.5),(3.0,11.6),(2.6,8.4),(3.6,6.0),(5.6,4.6),(7.6,3.7),(9.2,2.7)],3,.3)]
# ---- the scythe has gone round the post, again and again: (centre x,z, radius, from b, to b, depth, width)
SCUFFS=[(.2,.4,1.6,120,300,.014,.13),(-.2,-.2,4.1,300,380,.018,.17),(.3,.1,5.9,80,170,.018,.20),(.1,.1,7.7,250,330,.020,.24),(-.1,.2,8.1,20,75,.018,.2),(.1,.1,2.3,-60,110,.018,.16),(-.1,.2,3.1,150,330,.020,.20),(.2,-.1,3.6,-20,75,.015,.14),(.0,.3,4.7,60,215,.022,.22),(-.3,0,5.4,235,352,.020,.18),(.1,-.2,6.3,300,400,.016,.16),(.3,.2,6.9,95,190,.018,.24),(-.2,.1,8.6,150,235,.020,.22),(.2,0,9.7,-35,40,.018,.20),(0,.3,10.4,60,120,.016,.24),(0,0,10.9,185,290,.022,.26)]
# ---- stubble left standing inside the circle: (x,z, length along the rows, width, how much of it is left, burnt)
STUBBLE=[(-6.1,-2.9,2.6,1.3,.85,0),(-5.4,2.3,2.1,1.5,.9,0),(-3.9,.1,1.7,.8,.6,0),(-2.5,5.1,1.9,.9,.7,0),(-.9,6.6,1.2,.8,.55,.2),(3.4,.7,1.6,.9,.7,0),(4.5,6.5,1.5,.9,.9,.75),(2.9,-2.9,1.8,.7,.55,0),(-5.2,-6.7,2.4,1.0,.6,0),(.9,-7.6,2.2,.9,.55,0),(6.1,-6.6,2.3,1.2,.75,.1),(-9.9,-2.2,1.3,1.6,.6,.3),(-9.6,5.0,2.0,1.4,.7,.35),(-1.9,9.9,2.2,.8,.6,.25),(6.9,8.3,1.9,1.3,.8,.5),(9.9,-3.6,1.4,1.5,.7,.35),(-2.2,-10.8,2.6,.9,.65,.4)]
# ---- loose straw: (x,z, radius, how thick 0..1)
STRAW=[(.2,.3,1.7,1.),(.9,1.0,2.6,.45),(-1.2,-.2,2.2,.38),(8.3,2.5,2.6,1.),(6.9,3.4,2.2,.5),(9.6,4.7,1.9,.6),(-5.4,2.4,1.9,.5),(-6.1,-2.8,2.1,.5),(-3.2,.4,1.9,.35),(3.5,.4,1.9,.5),(2.6,-3.0,1.7,.4),(-2.6,5.2,1.7,.42),(3.0,4.2,1.5,.32),(5.2,6.6,1.9,.45),(.8,-7.6,1.8,.35),(6.0,-6.4,1.9,.42),(-5.0,-6.5,1.9,.36),(-8.8,6.2,1.9,.36),(-1.2,8.8,1.9,.33),(4.7,-1.0,1.4,.3)]
# ---- mud: (x,z, radius, how wet 0..1)
MUD=[(1.9,8.6,1.5,.8),(2.0,6.3,1.1,.7),(7.3,-1.2,1.2,.7),(-8.8,-1.2,1.4,.8),(-7.6,-5.4,1.1,.55),(4.2,13.0,1.6,.9),(3.1,-11.6,1.3,.6),(-4.2,5.6,.9,.5),(-1.6,-4.6,1.2,.35)]
# ---- how far the fire has eaten into the wheat: (b, outer edge of the ash). 13.5 at least
EATEN=[(0,13.6),(12,14.6),(20,15.1),(29,13.9),(44,13.5),(58,14.1),(66,13.6),(80,14.2),(94,15.6),(104,15.9),(113,14.3),(127,13.6),(138,14.4),(147,13.8),(158,14.9),(170,14.2),(182,13.6),(196,13.9),(207,15.0),(214,16.1),(221,15.2),(231,13.7),(246,13.6),(257,14.7),(266,14.0),(279,13.6),(289,15.3),(295,17.0),(301,15.6),(312,13.9),(328,14.5),(340,13.6),(352,14.2)]
# tongues of fire that ran on along the rows: (x,z .. , width at the foot)
TONGUES=[([(-14.2,-6.2),(-16.2,-8.4),(-17.6,-11.0),(-18.0,-13.4)],1.7),([(13.6,1.8),(15.7,.9),(17.6,-1.2),(18.8,-3.9)],1.5),([(-8.2,11.6),(-9.6,14.0),(-10.0,16.6)],1.6),([(6.0,-12.9),(7.7,-15.1),(9.9,-16.6)],1.2),([(10.8,9.5),(12.6,11.4),(13.1,13.8)],1.3)]
# ---- lanes through the wheat: (name, [x,z ..], width, what is left standing 0..1)
LANES=[('south_lane',TRACKS[0][3][:6],2.5,.0),('farm_lane',TRACKS[1][3][:7],2.4,.0),
 ('foot_path',[(-6.5,62),(-5.0,47),(-6.2,36),(-3.6,26),(-1.2,19),(-.6,14),(0,11)],.75,.0),        # the hero came this way
 ('dragged',[(-12.0,3.9),(-15.5,5.2),(-19.5,5.0),(-23.0,7.0),(-26.5,10.8),(-28.4,12.6)],1.25,.0),  # something was dragged off
 ('ran_off',[(11.7,-5.0),(15.2,-7.4),(20.5,-8.0),(25.5,-11.8),(33.0,-13.0),(41,-17.5),(52,-17)],.6,.15)]  # somebody ran
# ---- wheat lying flat: (x,z, half length, half width, turned by degrees, lies towards (degrees, bearing), how flat 0..1)
FLAT=[(-28.8,13.0,2.7,2.2,20,250,1.),(18.6,10.4,4.6,2.1,-25,115,.95),(22.5,12.2,3.0,1.6,-10,105,.8),(-21.5,-17.5,5.2,2.4,40,100,.9),(-26.0,-15.0,2.9,1.7,25,85,.75),(24.0,-20.5,3.8,2.2,-35,120,.85),(-9.5,25.5,3.6,2.0,10,105,.85),(12.8,29.0,4.4,2.3,-15,95,.8),(-38.5,-2.5,4.2,2.6,60,110,.9),(37.0,3.5,5.0,2.4,15,100,.85),(-4.5,-24.5,4.4,1.8,-5,95,.85),(-14.5,-32.0,3.4,2.1,30,110,.8),(33.0,-34.5,3.6,2.0,-40,60,.8),(-33.5,30.0,4.6,2.6,-20,115,.85),(30.5,27.0,3.8,2.2,35,100,.8),(3.5,43.0,4.0,2.2,0,110,.8),(-46,-24,5.0,2.8,20,100,.85),(48,-14,4.6,2.4,-20,110,.8),(-50,14,4.4,2.8,40,100,.8),(17.0,-43,4.8,2.4,-45,75,.85)]
# ---- the last swathe the reapers cut before they stopped: a corner line and its width. Only stubble there
MOWN=([(-13.0,-2.6),(-16.6,-7.2),(-21.0,-12.9)],3.4)
# ---- the lie of the land: (x,z, height, half length, half width, turned by degrees)
HILLS=[(RISE[0]+3,RISE[1]-2,8.4,38,25,45),(-52,-46,3.2,34,24,-20),(8,-74,-2.4,34,22,10),(-34,58,2.4,36,26,30),(66,26,-2.2,34,30,0),(-78,8,-1.8,30,34,0),(20,84,2.0,40,30,0),
 (-128,-178,17,92,40,-28),(-20,-236,20,110,44,-6),(118,-206,25,100,46,24),(208,-112,17,84,46,62),(-226,-40,16,60,90,0),(236,40,13,52,96,0),(-190,130,12,90,60,30),(30,250,13,130,60,0),(190,190,13,90,60,-40)]

def spline(P,step=.02):
    P=np.array(P,float);t=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T)**.5)];c=CubicSpline(t,P);n=int(np.hypot(*np.diff(c(np.linspace(0,t[-1],400)),axis=0).T).sum()/step)+2
    q=c(np.linspace(0,t[-1],n*3));s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];u=np.linspace(0,s[-1],n);return np.c_[np.interp(u,s,q[:,0]),np.interp(u,s,q[:,1])]
class Line:                                   # distance to a drawn line: signed across it, and how far along it
    def __init__(s,P,step=.02):s.p=spline(P,step);s.t=np.gradient(s.p,axis=0);s.t/=np.linalg.norm(s.t,axis=1)[:,None];s.s=np.r_[0,np.cumsum(np.hypot(*np.diff(s.p,axis=0).T))];s.k=cKDTree(s.p)
    def __call__(s,x,z,far=6.):
        q=np.c_[np.ravel(x),np.ravel(z)];lo=s.p.min(0)-far;hi=s.p.max(0)+far;m=((q>lo)&(q<hi)).all(1);d=np.full(len(q),99.);a=np.zeros(len(q));I=np.flatnonzero(m)
        if len(I):
            _,i=s.k.query(q[I],distance_upper_bound=far,workers=4);ok=i<len(s.p);I=I[ok];i=i[ok];e=q[I]-s.p[i];d[I]=np.where((i==0)|(i==len(s.p)-1),np.hypot(*e.T),np.abs(s.t[i,0]*e[:,1]-s.t[i,1]*e[:,0]))*np.sign(s.t[i,0]*e[:,1]-s.t[i,1]*e[:,0]+1e-9);a[I]=s.s[i]
        return d.reshape(np.shape(x)),a.reshape(np.shape(x))
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def noise(x,z,size,seed):                     # soft noise 0..1, one lump per `size` metres. Only used to roughen edges that were drawn by hand
    r=np.random.default_rng(seed).random((256,256));u=np.asarray(x)/size+seed*7.13;v=np.asarray(z)/size-seed*3.71;i=np.floor(u).astype(int);j=np.floor(v).astype(int);f=u-i;g=v-j;f=f*f*(3-2*f);g=g*g*(3-2*g);a=lambda p,q:r[(j+q)&255,(i+p)&255]
    return (a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g
def fbm(x,z,size,seed,n=4,k=.5):
    s=0;w=0;A=1.
    for o in range(n):s=s+A*noise(x,z,size/2**o,seed+o);w+=A;A*=k
    return s/w
bearing=lambda x,z:np.degrees(np.arctan2(x,-np.asarray(z)))%360
def eaten(b):
    e=np.array(EATEN,float);x=np.r_[e[:,0]-360,e[:,0],e[:,0]+360];y=np.tile(e[:,1],3);from scipy.interpolate import PchipInterpolator as P;return 13.5+(P(x,y)(b)-13.5)*.72
_L={}
def line(k,P,step=.02):
    if k not in _L:_L[k]=Line(P,step)
    return _L[k]
def rows(x,z):                                # across the drill rows, along them (metres). They bend a little with the land
    c,s=np.cos(ROWS),np.sin(ROWS);a=x*s-z*c;w=x*c+z*s;return w+2.6*np.sin(a/31+.4)+.35*np.sin(a/9.),a
def burnt(x,z):                               # 0 untouched, 1 ash. Ragged by nature
    r=np.hypot(x,z);b=bearing(x,z);n=fbm(x,z,1.1,31,4)-.5+(fbm(x,z,3.4,37,2)-.5)*.6;out=ss(.34,-.10,r-eaten(b)+n*1.5);inn=ss(11.75,12.75,r+n*1.7);B=out*inn
    for i,(P,w) in enumerate(TONGUES):
        L=line(('t',i),P);d,a=L(x,z);half=w*.5*(1-.72*ss(0,1,a/L.s[-1]));B=np.maximum(B,ss(.24,-.16,np.abs(d)-half+n*.8)*(np.abs(d)<9))
    return np.where(r<11,0,B)
def lane(x,z):                                # 1 in the middle of a lane, and the way it was gone (unit vector)
    K=np.zeros(np.shape(x));n=fbm(x,z,.8,77,3)-.5
    for i,(nm,P,w,left) in enumerate(LANES):
        d,_=line(('l',i),P,.05)(x,z);K=np.maximum(K,(1-left)*ss(w*.5+.22,w*.5-.12,np.abs(d)+n*.45))
    return K
def mown(x,z):
    d,a=line('mown',MOWN[0])(x,z);L=line('mown',MOWN[0]).s[-1];r=np.hypot(x,z);return ss(MOWN[1]*.5+.12,MOWN[1]*.5-.12,np.abs(d)+(noise(x,z,.5,5)-.5)*.2)*(a>.02)*(a<L-.02)*(r>12)
def flat(x,z):                                # how flat 0..1, lying towards (dx,dz)
    F=np.zeros(np.shape(x));dx=np.full(np.shape(x),WIND[0]);dz=np.full(np.shape(x),WIND[1]);n=fbm(x,z,1.6,55,4)-.5
    for cx,cz,a,b,t,to,k in FLAT:
        t=np.radians(t);u=(x-cx)*np.cos(t)+(z-cz)*np.sin(t);v=-(x-cx)*np.sin(t)+(z-cz)*np.cos(t);f=k*ss(1.12,.72,np.hypot(u/a,v/b)+n*.7);m=f>F;tt=np.radians(to+(n*60));dx=np.where(m,np.sin(tt),dx);dz=np.where(m,-np.cos(tt),dz);F=np.maximum(F,f)
    # beside every lane the wheat was pushed over, away from it and along the way that was gone
    for i,(nm,P,w,left) in enumerate(LANES):
        L=line(('l',i),P,.05);d,a=L(x,z);e=np.abs(d)-w*.5;f=ss(.62,.05,e+n*.5)*(np.abs(d)<9)*(.9 if w>1 else .7);m=f>F;I=np.clip(np.searchsorted(L.s,a),0,len(L.s)-1);t=L.t[I]*(-1 if nm=='dragged_' else 1);sx=-t[...,1]*np.sign(d);sz=t[...,0]*np.sign(d);X=sx*.7+t[...,0]*.7;Z=sz*.7+t[...,1]*.7;q=np.hypot(X,Z)+1e-9;dx=np.where(m,X/q,dx);dz=np.where(m,Z/q,dz);F=np.maximum(F,f)
    # the edge round the circle: trodden outwards by what went round in there, in some places more than in others
    r=np.hypot(x,z);b=np.radians(bearing(x,z));k=.45+.55*ss(.35,.6,noise(b*2.6,b*0,1,12));f=k*ss(1.5,.15,r-eaten(np.degrees(b))+n*1.6);m=f>F;dx=np.where(m,x/(r+1e-6)*.8+.6*z/(r+1e-6),dx);dz=np.where(m,z/(r+1e-6)*.8-.6*x/(r+1e-6),dz);F=np.maximum(F,f);q=np.hypot(dx,dz);return F,dx/q,dz/q
def land(x,z):                                # the big shape of the land. 0 inside the circle
    h=0.
    for cx,cz,H,a,b,t in HILLS:
        t=np.radians(t);u=(x-cx)*np.cos(t)+(z-cz)*np.sin(t);v=-(x-cx)*np.sin(t)+(z-cz)*np.cos(t);h=h+H*np.exp(-((u/a)**2+(v/b)**2)**.9)
    r=np.hypot(x,z);h=h+(fbm(x,z,46,91,3)-.5)*3.0*ss(24,80,r)+(fbm(x,z,14,95,2)-.5)*.5*ss(14,34,r);return h*ss(14.5,46,r)+(fbm(x,z,7,97,2)-.5)*.10*ss(9,15,r)
def furrow(x,z):
    w,a=rows(x,z);r=np.hypot(x,z);k=ss(12.7,14.8,r+(fbm(x,z,2,41,3)-.5)*1.6)*(1-.8*lane(x,z));f=.5+.5*np.cos(w/.72*2*np.pi);dead=np.exp(-((w+3.1+7.2)%14.4-7.2)**2/.35**2);return k*(.085*(f**1.3-.42)-.12*dead)*(1-.5*ss(50,90,r))
def tracks(x,z):                              # height of the wheel tracks, how much of a rut 0..1
    h=np.zeros(np.shape(x));K=np.zeros(np.shape(x));n=fbm(x,z,.55,61,3)-.5
    for i,(nm,g,D,P,fi,fo) in enumerate(TRACKS):
        L=line(('w',i),P);d,a=L(x,z,3.);e=L.s[-1]-a;k=ss(0,fi,a)*ss(0,fo,e)*(.62+.38*ss(.3,.6,fbm(x,z,2.3,63+i,2)))*(np.abs(d)<2.9)
        u=np.abs(np.abs(d)-g/2+n*.05);bed=ss(.185,.035,u);lip=np.exp(-((u-.235)/.085)**2)*(.5+1.1*(n+.5));h=h+k*D*(-bed+.42*lip);K=np.maximum(K,k*bed)
        hoof=ss(.34,.05,np.abs(d))*k;h=h-hoof*D*.22*ss(.45,.62,noise(x,z,.23,71+i))   # the horse went in between
    return np.where(h<-.07,-.07+(h+.07)*.25,h),K   # two ruts in one place do not dig twice as deep
def scuffs(x,z):
    h=np.zeros(np.shape(x));K=np.zeros(np.shape(x));n=fbm(x,z,.5,81,3)-.5;SC=1.7
    for cx,cz,R,a,b,D,w in SCUFFS:
        r=np.hypot(x-cx,z-cz);t=(bearing(x-cx,z-cz)-a)%360;D=D*(SC if r.size else 1);k=ss(0,14,t)*ss(0,20,(b-a)-t)*(t<b-a)*ss(.32,.5,fbm(x,z,1.1,int(R*10),2)+.08);u=(r-R+n*.10)/w;g=np.exp(-u*u*3);h=h+k*D*(-g+.8*np.exp(-((u-.95)/.35)**2));K=np.maximum(K,k*g)
        h=h-k*D*.35*g*np.sin((r-R)/.045+n*3)                                             # the tooth marks of the blade
    return h,K
def blobs(L,x,z,seed,pw=1.):
    K=np.zeros(np.shape(x));n=fbm(x,z,.9,seed,4)-.5
    for cx,cz,R,k in L:K=np.maximum(K,k*ss(1.12,.25,np.hypot(x-cx,z-cz)/R+n*.9)**pw)
    return K
def wet(x,z):h,K=tracks(x,z);return np.clip(blobs(MUD,x,z,21)*(.55+.45*K)+K*.34,0,1)
def stubble_at(x,z):
    K=np.zeros(np.shape(x));n=fbm(x,z,.5,25,2)-.5
    for cx,cz,l,w,k,_ in STUBBLE:
        c,s=np.sin(ROWS),-np.cos(ROWS);u=(x-cx)*c+(z-cz)*s;v=-(x-cx)*s+(z-cz)*c;K=np.maximum(K,k*ss(1.25,.55,np.hypot(u/l*1.6,v/w*1.6)+n*.6))
    return K
def straw(x,z):
    r=np.hypot(x,z);_,k=tracks(x,z);s=np.maximum(blobs(STRAW,x,z,27),stubble_at(x,z)*.5);s=np.maximum(s,.30*ss(.36,.66,fbm(x,z,2.4,28,4)));s=np.maximum(s,.20*ss(13.4,15.2,r)*(1-.6*lane(x,z)));s=np.maximum(s,.6*mown(x,z));return np.clip(s*(1-.62*k)*(1-.93*burnt(x,z)),0,1)
def soft(x,z):                                # everything the mesh carries but the pits of the soil itself
    t,_=tracks(x,z);s,_=scuffs(x,z);r=np.hypot(x,z);B=burnt(x,z);return land(x,z)+furrow(x,z)*(1-.45*B)+t+s+(fbm(x,z,2.2,43,3)-.5)*.035*ss(1,4,r)-.012*B+stubble_at(x,z)*.018
