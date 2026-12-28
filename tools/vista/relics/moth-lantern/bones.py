# The bones of the lantern as strands in the card's own measures (design/approved/relic-cards/moth-lantern.png): x from its middle, y down as in the picture, z towards whoever looks at the front. Pixels; lantern.py makes metres of them.
import numpy as np
from scipy.interpolate import PchipInterpolator as PI,CubicSpline
K=.42/1205;Y0=92                                             # metres in a pixel; the row of the grip
_W=PI([540,600,660,720,800,880,960,1040,1100,1160,1205,1245],[196,230,256,275,285,282,268,242,206,154,96,34]);W=lambda y:_W(np.clip(y,540,1245));D=lambda y:W(y)*.76
RY=(632,738,850,968,1080);DROP=(140,138,136,122,80);HINGE=97     # where the ribs meet the breastbone, how far they have come down at the side, where they hinge (degrees from the front)
def curve(p,n=60):
 p=np.array(p,float);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p[:,:3],axis=0),axis=1))];u=np.linspace(0,t[-1],n);return np.column_stack([CubicSpline(t,p[:,:3])(u) if len(p)>2 else np.stack([np.interp(u,t,p[:,i]) for i in range(3)],1),*[PI(t,p[:,i])(u) for i in range(3,p.shape[1])]])
def on(phi,y,r=0):a=np.radians(phi);return np.stack([(W(y)-r)*np.sin(a),y,(D(y)-r)*np.cos(a)],-1)
def rib(i,side):      # x,y,z, half height, half thickness
 t=np.linspace(0,1,70);y=RY[i]+DROP[i]*t**1.22;a0=np.degrees(np.arcsin(40/W(RY[i])));p=on(a0+(HINGE+3-a0)*t**.92,y,13);p[:,0]*=side;h=np.interp(t,[0,.06,.2,.55,.85,1],[22,23,20.5,20,18,13])*(1 if i<4 else .9)*(1+.05*np.sin(t*9+i*2+side));return np.column_stack([p,h,np.interp(t,[0,.06,.2,.6,1],[15,15.5,12.5,12,10])])
def frame():
 """every strand: (points with half height and half thickness, name)"""
 L=[]
 for s in (-1,1):
  m=lambda q:np.array(q,float)*[s,1,1,1,1]
  L.append(curve(m([[14,574,D(574)+2,24,16],[60,556,D(560)-6,24,17],[104,530,118,24,17],[140,494,92,26,18],[154,470,78,25,19],[162,457,72,15,13]])))      # the shoulder bone, up to its knob
  L.append(curve(m([[150,470,76,17,13],[190,494,60,19,13],[212,538,40,22,13],[207,585,30,17,12],[222,640,16,16,12],[244,694,0,14,12],[258,740,-8,11,10]])))      # over the wire's hole and down to the side
  L.append(curve(m([[86,543,124,18,14],[140,551,112,19,13],[180,568,84,17,12],[207,606,44,14,11]])))
  L.append(curve(m([[92,560,130,10,10],[140,572,122,12,10],[186,606,96,13,10],[214,676,64,12,10]])))
  for ph,r,y0,y1 in ((HINGE,11.5,650,1172),):
   y=np.linspace(y0,y1,90);p=on(ph,y,11);p[:,0]*=s;w=r*(1+.10*np.sin(y*.055+ph+s));L.append(np.column_stack([p,w,w*.9]))
  for i in range(5):      # behind, up to the spine
   t=np.linspace(0,1,60);y=RY[i]+DROP[i]-(DROP[i]+4)*t**1.3+8*np.sin(np.pi*t);p=on(HINGE+(176-HINGE)*t,y,11);p[:,0]*=s;L.append(np.column_stack([p,np.interp(t,[0,.3,.9,1],[13,12,11,13]),np.interp(t,[0,.5,1],[9.5,9,11])]))
  L.append(curve(m([[4,1192,84,9,9],[70,1194,88,9,8],[140,1172,62,9,8],[186,1120,8,9,8]])));L.append(curve(m([[4,1224,44,9,9],[70,1214,30,9,8],[132,1186,-14,9,8],[176,1138,-60,8,8]])));L.append(curve(m([[4,1236,20,9,9],[60,1222,-40,8,8],[84,1180,-92,8,8]])))
  L.append(curve(m([[10,468,-42,12,10],[60,460,-34,9,8],[112,476,0,9,8],[150,474,62,11,10]])));L.append(curve(m([[10,512,-62,11,10],[66,504,-56,8,8],[130,520,-34,8,8],[196,556,16,10,9]])))
  for q in ((-13,1258,19,20),(12,1261,19,20),(0,1272,14,16)):L.append(np.array([[q[0]*s*1.1,q[1],q[2]+(4 if s>0 else -6),q[3],q[3]]]*2)+np.array([[0,0,0,0,0],[0,3,0,0,0]]))
 y=np.linspace(560,1206,220);w=np.interp(y,[560,572,600,625,1170,1206],[24,33,30,21,19,17]);b=sum(np.exp(-((y-q)/15)**2) for q in (*RY,1140));L.append(np.column_stack([0*y,y,D(y)+4,w+7.5*b,12.5+2*b,]))      # the breastbone (half width, half thickness)
 L.append(curve([[0,1196,64,20,17],[0,1222,40,22,20],[0,1250,18,25,23]],30))
 A=L;L=[]      # the spine keeps its joints: it is joined less softly
 zs=lambda q:-D(np.clip(q,600,1200))+4+np.interp(q,[430,560,640],[120,84,0])
 y=np.linspace(520,1190,200);L.append(np.column_stack([0*y,y,zs(y),0*y+14,0*y+13]))
 for q in np.r_[441,486,531,np.arange(594,1180,58)]:     # the spine, bone by bone
  zq=float(zs(q));big=1.16 if q<540 else np.interp(q,[560,1180],[1.0,.72]);w=np.linspace(-1,1,9);L.append((np.column_stack([0*w,q+w*17*(1 if big>1 else big),zq+0*w,(19+9*w**4)*big,(17+7*w**4)*big]),4.5))
  if q>540:
   L.append(curve([[0,q,zq-8,9*big,8],[0,q+8,zq-30*big,8*big,7],[0,q+17,zq-46*big,9*big,8]],16))
   for s in (-1,1):L.append(curve([[6*s,q,zq,9,8],[26*s*big,q-3,zq-10,8,7],[38*s*big,q-6,zq-16,8*big,8*big]],14))
  else:
   for s in (-1,1):L.append(curve([[10*s,q+8,zq+4,8,8],[29*s,q+9,zq-2,8,9]],10))
 return A,L
HANG=(163,504,58)      # where the wire goes through the shoulders
