# Copy of the terrain artist's hand-made plan (tools/vista/shrine/layout.py), so the blockout stands where the real terrain will.
# The hand-made plan of the shrine. Game space: x right, y up, z toward the camera, metres. Origin = centre of the bridge deck.
import numpy as np
HEAD=32.0                                    # bridge axis, degrees from +X toward +Z
A=np.array([np.cos(np.radians(HEAD)),np.sin(np.radians(HEAD))])   # (x,z) along the bridge toward the path
N=np.array([A[1],-A[0]])                     # (x,z) across the bridge, toward the far side
BL,BW=9.0,3.0
br=lambda a,n:tuple((A*a+N*n).round(3))      # bridge coordinates -> x,z
# ---- lower path: centre line (x,z), stair rows generated along it with hand-set rise/run
PATH=np.array([br(4.5,0),br(5.6,0),(6.55,4.05),(8.05,4.95),(9.45,6.15),(10.55,7.85),(11.2,9.9),(11.5,12.3),(11.5,15.0),(11.1,18.2),(10.6,22)])
def curve(P,n=1200):
    from scipy.interpolate import CubicSpline
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];c=CubicSpline(d,P);t=np.linspace(0,d[-1],n);q=c(t);s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];return s,q
PS,PQ=curve(PATH)
RUN=[.42,.38,.40,.37,.41,.39,.44,.40,.52,.62,.47,.44,.56,.60,.48,.45,.66,.52,.50,.72,.55,.52,.70,.58,.56,.74,.60,.62]
RISE=[.17,.20,.19,.18,.21,.19,.18,.20,.17,.16,.20,.21,.18,.17,.20,.19,.16,.20,.19,.16,.19,.20,.17,.19,.18,.15,.17,.14]
STEP0=1.25                                   # first step edge, metres along the path after the bridge
se=[STEP0];ye=[0.0]
for a,b in zip(RUN,RISE): se.append(se[-1]+a);ye.append(ye[-1]-b)
STEP_S=np.array(se);STEP_Y=np.array(ye)      # tread i ends (front edge) at STEP_S[i], its top is STEP_Y[i]
END_Y=STEP_Y[-1]
def path_y(s):                               # soil line the treads sit in
    return np.interp(s,np.r_[0,STEP_S,STEP_S[-1]+3,40],np.r_[-.10,STEP_Y-.12,END_Y-.22,END_Y-.35])
def path_at(s):
    p=np.array([np.interp(s,PS,PQ[:,0]),np.interp(s,PS,PQ[:,1])]);e=.05;q=np.array([np.interp(s+e,PS,PQ[:,0]),np.interp(s+e,PS,PQ[:,1])]);t=(q-p);return p,t/np.hypot(*t)
# ---- shrine side
FAC=18.0                                     # alcove looks along +Z turned this far toward +X
F=np.array([np.sin(np.radians(FAC)),np.cos(np.radians(FAC))]);R=np.array([F[1],-F[0]])   # facade forward / facade right (x,z)
ALC=np.array([-10.0,-6.1])                   # middle of the opening on the floor, in the facade plane
al=lambda r,f:tuple((ALC+R*r+F*f).round(3))
near=lambda t,o=0:br(-4.5-t,-1.5-o)          # along the landing's near edge, t metres past the bridge, o metres toward the camera
ST0,ST1=1.55,5.75                            # shrine stair: bottom and top, measured with near()
STW=2.0;ST_N=7;ST_DROP=1.30
LANDING=[br(-4.5,-1.5),br(-4.5,1.5),(-3.35,-4.9),(-5.0,-6.9),al(3.3,-.05),al(-3.6,-.05),(-14.0,-4.2),(-12.9,-2.7),near(ST1+.55,STW),near(ST1+.15,STW),near(ST1+.05,0)]
LEDGE=[near(-.1,0),near(ST0+.6,0),near(ST0+.6,STW),near(ST0-.4,STW+.5),near(.2,1.7),near(-.25,1.0)]
# cliff edges (top outline of each side), x,z
SHRINE_OUT=[br(-4.15,-1.7),near(.0,1.6),near(1.0,2.75),near(3.0,2.9),near(5.2,3.3),(-13.2,-.6),(-16.5,.9),(-21,2.0),(-27,4.5),(-36,7),(-36,-44),(-7,-44),(-3.0,-30),(-5.2,-22),(-3.4,-15.5),(-5.6,-11),(-4.6,-7.6),(-2.9,-5.4),br(-4.15,1.8)]
PATH_OUT=[br(4.15,1.75),(6.6,1.0),(9.2,1.35),(12.0,.6),(15.0,-1.2),(19.5,-4.2),(26,-8.5),(36,-12),(48,-14),(48,34),(-7.5,34),(-6.6,22),(-5.2,16),(-2.6,11.2),(.4,9.0),(3.3,7.7),(4.6,6.1),(3.3,4.6),br(4.15,-1.75)]
# heights of the hillside around the path  x,z,y
HILL=[(2.9,4.2,-.35),(4.2,5.9,-1.95),(3.0,7.6,-3.3),(.3,8.9,-4.5),(-2.8,11.2,-5.7),(-5,16,-6.6),(-6.5,22,-7.3),(6.3,6.5,-2.5),(7.6,8.6,-3.7),(6,11,-4.7),(3,11,-5.0),(8,14,-5.3),(3,16,-6),(8,19,-6),(0,20,-6.6),
 (12.3,5.1,-2.45),(13.9,4.3,-2.0),(13.4,1.3,-.55),(11.5,2.4,-.75),(8.3,2.5,-.35),(6.0,2.0,-.15),(15.6,2.4,.2),(18,6,.1),(15.5,7.5,-1.6),(17,10,-1.4),(14.6,11,-3.5),(14.4,15,-4.6),(20,12,-.3),(20,17,-2),(15,20,-5.2),(26,10,2.5),(26,0,4.5),(19.5,-2.5,2.2),(30,-6,6),(30,20,1),(38,10,6),(38,-8,8),(38,30,2),(-6,30,-8),(12,30,-6.5)]
def path_uv(X,Z):
    """distance along the path and sideways from it (positive = toward the gap)"""
    from scipy.spatial import cKDTree
    d,i=cKDTree(PQ).query(np.stack([X.ravel(),Z.ravel()],-1));i=np.clip(i,1,len(PQ)-2);t=PQ[i+1]-PQ[i-1];t/=np.hypot(*t.T)[:,None];v=np.stack([X.ravel(),Z.ravel()],-1)-PQ[i]
    return (PS[i]+(v*t).sum(1)).reshape(X.shape),(-v[:,0]*t[:,1]+v[:,1]*t[:,0]).reshape(X.shape)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def polydist(P,X,Z):
    """signed distance to a polygon, positive inside"""
    P=np.asarray(P,float);Q=np.roll(P,-1,0);best=np.full(X.shape,1e9);ins=np.zeros(X.shape,bool)
    for (ax,az),(bx,bz) in zip(P,Q):
        ex,ez=bx-ax,bz-az;t=np.clip(((X-ax)*ex+(Z-az)*ez)/(ex*ex+ez*ez),0,1);best=np.minimum(best,(X-ax-ex*t)**2+(Z-az-ez*t)**2)
        c=(az>Z)!=(bz>Z)
        if ez!=0: ins^=c&(X<(ex)*(Z-az)/ez+ax)
    return np.where(ins,1,-1)*np.sqrt(best)
def path_ground(X,Z):
    from scipy.interpolate import RBFInterpolator
    H=np.array(HILL);P=[];Y=[]
    for s in np.arange(0,21,.8):
        p,t=path_at(s);P.append(p);Y.append(path_y(s))
    f=RBFInterpolator(np.r_[H[:,:2],np.array(P)],np.r_[H[:,2],Y],kernel='thin_plate_spline',smoothing=.02)
    st=max(1,X.shape[0]//160);h=f(np.stack([X[::st,::st].ravel(),Z[::st,::st].ravel()],-1)).reshape(X[::st,::st].shape)
    from scipy.interpolate import RegularGridInterpolator
    h=RegularGridInterpolator((Z[::st,0],X[0,::st]),h,bounds_error=False,fill_value=None)(np.stack([Z.ravel(),X.ravel()],-1)).reshape(X.shape)
    s,u=path_uv(X,Z);w=1-ss(1.35,2.5,np.abs(u));w=w*(1-ss(17,20,s))
    return h*(1-w)+w*path_y(s),s,u
def shrine_ground(X,Z):
    L=polydist(LANDING,X,Z);G=polydist(LEDGE,X,Z)
    h=np.where(L>-.02,-.115,-.5)
    P=np.stack([X,Z],-1)-np.array(near(0,0));t=-(P@A);o=-(P@N)
    st=np.clip((t-ST0)/(ST1-ST0),0,1);hs=-ST_DROP+st*ST_DROP-.15
    on=(o>-.02)&(L<=-.02)
    h=np.where(on,hs,h)
    out=np.maximum(0,o-STW)                  # beyond the stair: shoulder of rock dropping toward the abyss
    h=np.where(on,h-.25*out-.12*out**2,h)
    w=ss(-10.9,-13.5,X)
    side=-.4+.18*np.maximum(0,-X-13)-.25*np.maximum(0,Z+2.5)
    h=np.where((L<=-.02)&(X<-10.5),h*(1-w)+side*w,h)
    far=(L<=-.02)&(o<0)&(X>-8)
    h=np.where(far,-.22+.45*np.maximum(L,-1.2),h)
    return h,L,t,o
if __name__=='__main__':
    print('steps',len(STEP_S),'last s',STEP_S[-1],'y',END_Y)
    for i in range(0,len(STEP_S),3):print(i,path_at(STEP_S[i])[0].round(2),STEP_Y[i].round(2))
    print('landing',LANDING);print('ledge',LEDGE)
    from shapely.geometry import Polygon
    for n in('LANDING','LEDGE','SHRINE_OUT','PATH_OUT'):p=Polygon(globals()[n]);print(n,p.is_valid,round(p.area,1))
