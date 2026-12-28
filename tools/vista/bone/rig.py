# The bones of the arm. The generation holds its hand open; here the fingers are closed round the grip, joint by joint, until they touch it, and that fist is the pose the file rests in: so the pose one always sees is the one without any bending.
import numpy as np,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from shape import arm,height,HAND,ss,EL,WR
GRIP=.074# how thick the grip of every grown weapon is, half of it
SIDE='l' if 'arm-l' in sys.argv else 'r'# the left one is worked as a right one too, turned over about x; pack.py turns it back
# how a weapon lies in his own hand (hand_r in the frame of RightHand, hand_l in that of LeftHand)
BLADE,EDGE=(np.array(v) for v in {'r':([-.236,.292,.927],[.072,.956,-.283]),'l':([-.409,.286,.866],[.122,.958,-.258])}[SIDE]);BLADE/=np.linalg.norm(BLADE);EDGE-=BLADE*(EDGE@BLADE);EDGE/=np.linalg.norm(EDGE);FLAT=np.cross(EDGE,BLADE)
ELBOW,WRIST=float(height(EL)),float(height(WR));F=(WRIST-ELBOW)/3
FINGERS=('thumb','index','middle','ring','pinky');J={f:arm(np.array(HAND[f]),SIDE) for f in FINGERS}
NAMES=['cap','upper','fore1','fore2','fore3','wrist']+[f+str(k) for f in FINGERS for k in(1,2,3)];ID={n:i for i,n in enumerate(NAMES)}
PARENT={'cap':None,'upper':'cap','fore1':'upper','fore2':'fore1','fore3':'fore2','wrist':'fore3',**{f+'1':'wrist' for f in FINGERS},**{f+str(k):f+str(k-1) for f in FINGERS for k in(2,3)}}
REST={'cap':np.zeros(3),'upper':np.zeros(3),'fore1':np.array([0,ELBOW,0]),'fore2':np.array([0,ELBOW+F,0]),'fore3':np.array([0,ELBOW+2*F,0]),'wrist':np.array([0,WRIST,0]),**{f+str(k+1):J[f][k] for f in FINGERS for k in range(3)}}
def line(P,L):
 best=np.full(len(P),9.);at=np.zeros(len(P));o=0
 for k,(a,b) in enumerate(zip(L,L[1:])):
  d=b-a;l=np.linalg.norm(d);t=(P-a)@d/l/l;t=np.clip(t,-9 if k==0 else 0,9 if k==len(L)-2 else 1);q=np.linalg.norm(P-a-np.clip(t,0,1)[:,None]*d,axis=1);m=q<best;best[m]=q[m];at[m]=o+t[m]*l;o+=l
 return best,at
def weights(P):
 """(n,21): along the arm, and out on the fingers. P: the open hand"""
 W=np.zeros((len(P),len(NAMES)));y=P[:,1];c=1-ss(-.10,.16,y);W[:,0]=c;e=ss(ELBOW-.11,ELBOW+.10,y);W[:,1]=(1-c)*(1-e)
 # the forearm turns with the hand, a little more every step of the way; the rope is stiff and goes with the last of it
 u=np.clip((y-ELBOW)/F-.5,0,2);w=ss(WRIST-.015,WRIST+.075,y);f=np.stack([np.clip(1-u,0,1),1-abs(u-1),np.clip(u-1,0,1)],1);W[:,2:5]=f*(e*(1-w))[:,None];W[:,5]=e*w
 D,S=zip(*[line(P,J[f]) for f in FINGERS]);D=np.stack(D,1);D[:,0]*=1.0;near=D.argmin(1)
 for k,f in enumerate(FINGERS):
  q=J[f];l=np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1));m=(near==k)&(D[:,k]<.115)&(y>WRIST+.03);s=S[k][m];b=(.085 if k==0 else .034,.024,.020);a1=ss(-b[0],b[0],s);a2=ss(l[0]-b[1],l[0]+b[1],s);a3=ss(l[1]-b[2],l[1]+b[2],s)
  h=W[m][:,:6].copy();W[m,:6]=h*(1-a1)[:,None];i=ID[f+'1'];r=h.sum(1);W[m,i]=r*a1*(1-a2);W[m,i+1]=r*a1*a2*(1-a3);W[m,i+2]=r*a1*a2*a3
 return W
def web(P):
 """the skin between thumb and first finger, which belongs to both"""
 a,b=(line(P,J[f])[0] for f in('thumb','index'));return ((abs(a-b)<.06)&(P[:,1]>WRIST+.05)&(a<.16))|(abs(P[:,1]-WRIST-.10)<.12)
def smooth(W,tri,n,k=3,only=None):
 E=np.concatenate([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]);g=np.maximum(np.bincount(E.ravel(),minlength=n),1)[:,None]
 for _ in range(k):
  M=np.stack([np.bincount(E[:,0],W[E[:,1],c],n)+np.bincount(E[:,1],W[E[:,0],c],n) for c in range(W.shape[1])],1)/g;V=(W+M)/2;W=V if only is None else np.where(only[:,None],V,W)
 return W
def rot(a,t):
 a=np.asarray(a)/np.linalg.norm(a);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def about(R,c):M=np.eye(4);M[:3,:3]=R;M[:3,3]=c-R@c;return M
def axis_dist(a,b,c):
 """nearest a segment comes to the line through c along the blade"""
 t=np.linspace(0,1,25)[:,None];p=a+(b-a)*t-c;p=p-(p@BLADE)[:,None]*BLADE;return np.linalg.norm(p,axis=1).min()
def close(P,W):
 """where the grip lies, and the motion of every joint from the open hand into the fist (4x4, in the frame of the arm)"""
 m=np.mean([J[f][0] for f in FINGERS[1:]],0);c=m+np.array([-.052-GRIP,-.020,.0])# against the roots of the fingers; the ball of the hand gives way to it (press)
 M={n:np.eye(4) for n in NAMES};say=[]
 for f in FINGERS[1:]:
  q=[*J[f]];A=np.eye(4);d=q[1]-q[0];d/=np.linalg.norm(d);to=d-(d@BLADE)*BLADE*.85;to/=np.linalg.norm(to);x=np.cross(d,to);A=about(rot(x,np.arcsin(np.linalg.norm(x))),q[0]) if np.linalg.norm(x)>1e-6 else A;out=[]
  for k,(rad,most) in enumerate(zip((.048,.043,.034),(100,112,78))):
   T=lambda v,X:X[:3,:3]@v+X[:3,3];o=T(q[k],A);best=0
   for g in np.arange(0,most+.1,1.):
    X=about(rot(BLADE,np.radians(g)),o)@A
    if axis_dist(T(q[k]*.35+q[k+1]*.65,X),T(q[k+1],X),c)<GRIP+rad*(.90 if k<2 else .85):break
    best=g
   A=about(rot(BLADE,np.radians(best)),o)@A;M[f+str(k+1)]=A;out.append(round(best))
  say.append(f+' '+'/'.join(map(str,out)))
 # the thumb goes round the other way and lies over the first two fingers
 from scipy.optimize import minimize
 T=lambda v,X:X[:3,:3]@v+X[:3,3];q=J['thumb'];ix=[T(J['index'][k],M['index'+str(min(3,k+1))]) for k in range(4)];mi=[T(J['middle'][k],M['middle'+str(min(3,k+1))]) for k in range(4)]
 def pose(v):
  A=about(rot([1,0,0],v[0])@rot([0,1,0],v[1])@rot([0,0,1],v[2]),q[0]);h=A[:3,:3]@np.cross(q[3]-q[1],[-1,0,0]);B=about(rot(h,v[3]),T(q[1],A))@A;C=about(rot(h,v[4]),T(q[2],B))@B;return A,B,C
 seg=lambda a,b,c,d:min(np.linalg.norm(a+(b-a)*s-(c+(d-c)*t)) for s in np.linspace(0,1,9) for t in np.linspace(0,1,9))
 def cost(v):
  A,B,C=pose(v);p=[q[0],T(q[1],A),T(q[2],B),T(q[3],C)];e=0
  goal=c+BLADE*(max((v-c)@BLADE for v in ix)+.070)+(GRIP+.040)*(-.97*FLAT+.20*EDGE);e+=18*np.sum((p[3]-goal)**2)+700*max(0,np.linalg.norm((p[3]-c)-((p[3]-c)@BLADE)*BLADE)-GRIP-.030)**2
  for a,b,r in((p[1],p[2],.044),(p[2],p[3],.040)):
   e+=900*max(0,GRIP+r*.85-axis_dist(a,b,c))**2+700*max(0,axis_dist(a,b,c)-GRIP-r)**2
   for x,y,rr in((ix[0],ix[1],.040),(ix[1],ix[2],.036),(ix[2],ix[3],.032)):e+=900*max(0,(r+rr)*.86-seg(a,b,x,y))**2
  return e+.004*np.sum(np.square(v))+sum(3*max(0,abs(v[k])-l)**2 for k,l in((0,.55),(1,.80),(2,.6)))+sum(6*max(0,.15-v[k])**2+3*max(0,v[k]-1.25)**2 for k in(3,4))
 best=min((minimize(cost,s,method='Nelder-Mead',options=dict(maxiter=900,xatol=1e-3,fatol=1e-6)) for s in([.1,-.6,.2,.4,.4],[.3,-.4,.4,.3,.6])),key=lambda r:r.fun);M['thumb1'],M['thumb2'],M['thumb3']=pose(best.x);say.append('thumb '+'/'.join(str(round(np.degrees(v))) for v in best.x)+' cost %.4f'%best.fun+', its tip %.3f from the middle of the grip'%(lambda q:np.linalg.norm(q-(q@BLADE)*BLADE))(pose(best.x)[2][:3,:3]@J['thumb'][3]+pose(best.x)[2][:3,3]-c))
 return c,M,say
def press(P,c,deep=.004,soft=.05):
 """flesh gives way to the steel: whatever would lie inside the grip is pressed against it, and what lies close follows a little"""
 d=P-c;h=d@BLADE;r=d-h[:,None]*BLADE;l=np.linalg.norm(r,axis=1);to=GRIP-deep;m=(abs(h)<.34);k=np.where(l<GRIP+soft,to+(GRIP+soft-to)*(np.maximum(l,0)/(GRIP+soft))**4,l);k=np.where(l<to,np.maximum(k,to),np.maximum(k,l));return np.where(m[:,None],c+h[:,None]*BLADE+r*(k/np.maximum(l,1e-5))[:,None],P)
def quat(R):
 t=np.trace(R)
 if t>0:s=np.sqrt(t+1)*2;q=[.25*s,(R[2,1]-R[1,2])/s,(R[0,2]-R[2,0])/s,(R[1,0]-R[0,1])/s]
 else:
  i=np.argmax(np.diag(R));j,k=(i+1)%3,(i+2)%3;s=np.sqrt(R[i,i]-R[j,j]-R[k,k]+1)*2;q=[0]*4;q[0]=(R[k,j]-R[j,k])/s;q[i+1]=.25*s;q[j+1]=(R[j,i]+R[i,j])/s;q[k+1]=(R[k,i]+R[i,k])/s
 q=np.array(q);return q/np.linalg.norm(q)
def mul(a,b):
 w,x,y,z=np.moveaxis(np.asarray(a),-1,0);W,X,Y,Z=np.moveaxis(np.asarray(b),-1,0);return np.stack([w*W-x*X-y*Y-z*Z,w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W],-1)
def bend(P,N,W,M):
 """dual quaternions: a knuckle stays as thick bent as it was straight"""
 R=[];D=[]
 for n in NAMES:
  q=quat(M[n][:3,:3])
  if q[0]<0 and len(R):q=q if q@R[-1]>0 else -q
  R.append(q);D.append(.5*mul(np.r_[0,M[n][:3,3]],q))
 R,D=np.array(R),np.array(D);R0=R[5];s=np.where(R@R0<0,-1,1)[:,None];R,D=R*s,D*s;q=W@R;d=W@D;l=np.linalg.norm(q,axis=1,keepdims=True);q/=l;d/=l;c=q*np.array([1,-1,-1,-1]);turn=lambda v:mul(mul(q,np.concatenate([np.zeros((len(v),1)),v],1)),c)[:,1:];return turn(P)+2*mul(d,c)[:,1:],turn(N)
