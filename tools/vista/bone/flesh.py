# What a dead giant's arm has more than its generation: bellies that stand out where a man has them, and tendons that run over them as cords of their own. In the frame of the arm (shape.py: +Y down to the hand, +X the back of the hand, +Z the thumb), as a right one.
# Angles are counted in degrees from +X toward +Z. The elbow bends toward 120, its point is at 300, the outside of the arm is 30, the side toward the body 210.
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter,maximum_filter
from noise import ns,fbm
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x)-a)/(b-a),0,1))
# (height of its thickest place, where round the arm, how far out, how long toward the shoulder, how long toward the hand, how broad: the higher the narrower)
MORE=1.42# the big ones, all at once: it has to look like the arm that lifts seven metres of steel
BELLY={'r':[(.075,20,.078,.080,.120,1.1),(.415,122,.056,.120,.105,1.6),(.300,292,.046,.130,.150,1.5),(.350,205,.020,.110,.120,2.),(.745,62,.050,.095,.170,1.7),(.800,196,.046,.105,.170,1.5),(.770,318,.024,.080,.180,2.),(.640,302,.040,.050,.055,3.),(.625,28,.016,.045,.05,4.),(.625,206,.018,.045,.05,4.)],
 'l':[(.080,28,.076,.085,.120,1.1),(.395,116,.060,.115,.115,1.6),(.320,298,.044,.140,.140,1.5),(.330,210,.022,.110,.120,2.),(.760,54,.046,.100,.180,1.7),(.790,202,.050,.105,.160,1.5),(.780,322,.022,.080,.170,2.),(.640,300,.042,.050,.055,3.),(.625,30,.018,.045,.05,4.),(.625,210,.016,.045,.05,4.)]}
def bellies(W,side,out,end):
 """W: corners; out(y): where the middle of the arm lies there; end: from here on nothing is touched (the hand)"""
 y=W[:,1];x=W[:,0]-out(y);z=W[:,2];r=np.hypot(x,z)+1e-9;d=np.zeros(len(W))
 for y0,a,k,u,v,p in BELLY[side]:
  k*=MORE if y0>.2 and abs(y0-.63)>.03 else 1.08
  a=np.radians(a);c=np.clip((x*np.cos(a)+z*np.sin(a))/r,0,1);h=y-y0;d+=k*c**p*np.exp(-(h/np.where(h<0,u,v))**2)
 # what lies deep moves with what lies over it
 k=d*np.minimum(r/.09,1.15)*ss(end,end-.10,y);return W+np.stack([x/r*k,0*k,z/r*k],1)
# the cords: (points: height, angle), half its width, knots: (how far along 0..1, how much), how far it rides on what it crosses
CORD={'r':[([(.09,34),(.20,40),(.32,54),(.44,62),(.585,48)],.0125,[(.45,.35),(.93,.7)]),([(.12,8),(.23,18),(.35,42),(.47,58)],.0085,[(.90,.6)]),([(.17,128),(.32,114),(.47,126),(.60,112),(.76,82)],.0135,[(.74,.6)]),([(.10,274),(.26,298),(.43,286),(.590,300)],.0165,[(.62,.3),(.95,.5)]),
  ([(.560,22),(.68,42),(.86,64),(1.04,58),(1.25,42)],.0135,[(.05,.8),(.58,.45)]),([(.600,4),(.74,26),(.90,40),(1.08,30),(1.25,18)],.0095,[(.06,.7),(.70,.4)]),([(.660,316),(.82,336),(1.02,350),(1.25,2)],.0120,[(.04,.7),(.52,.35)]),([(.585,222),(.74,192),(.92,186),(1.08,172),(1.25,158)],.0140,[(.05,.8),(.64,.45)]),([(.70,188),(.90,214),(1.08,240),(1.25,262)],.0090,[(.45,.5)])],
 'l':[([(.09,28),(.19,34),(.31,48),(.45,58),(.590,40)],.0125,[(.38,.35),(.93,.7)]),([(.12,0),(.23,14),(.35,36),(.46,54)],.0085,[(.90,.6)]),([(.15,136),(.30,122),(.45,112),(.60,118),(.77,94)],.0140,[(.70,.6)]),([(.08,280),(.24,292),(.42,300),(.590,304)],.0160,[(.55,.3),(.95,.5)]),
  ([(.555,14),(.70,46),(.88,56),(1.06,46),(1.25,34)],.0140,[(.05,.8),(.48,.45)]),([(.610,358),(.75,18),(.92,30),(1.08,22),(1.25,12)],.0090,[(.06,.7),(.62,.4)]),([(.650,310),(.80,340),(1.00,346),(1.25,358)],.0120,[(.04,.7),(.66,.35)]),([(.590,216),(.76,198),(.94,180),(1.10,176),(1.25,152)],.0145,[(.05,.8),(.55,.45)]),([(.72,192),(.92,220),(1.08,246),(1.25,268)],.0090,[(.50,.5)])]}
def envelope(W,out):
 """how far out the arm reaches at every height and angle, with the gaps bridged"""
 y=W[:,1];x=W[:,0]-out(y);z=W[:,2];r=np.hypot(x,z);a=np.degrees(np.arctan2(z,x))%360;I=((y+.12)/.01).astype(int);J=(a/6).astype(int)%60;n=150;m=(I>=0)&(I<n);E=np.zeros((n,60));o=np.argsort(r[m]);E[I[m][o],J[m][o]]=r[m][o]
 E=np.minimum(E,gaussian_filter(E,(2,1.5),mode=('nearest','wrap'))+.02);E=gaussian_filter(maximum_filter(E,(3,3),mode=('nearest','wrap')),(1.6,1.0),mode=('nearest','wrap'))-.004
 from scipy.ndimage import map_coordinates
 return lambda y,a:map_coordinates(E,[(np.asarray(y)+.12)/.01-.5,(np.asarray(a)%360)/6-.5],order=1,mode='grid-wrap')
def cords(W,side,out,n=420,k=36):
 """corners, triangles and which cord they belong to"""
 env=envelope(W,out);V=[];T=[];Q=[];o=0
 for i,(P,w,knots) in enumerate(CORD[side]):
  P=np.array(P,float);P[:,1]=np.degrees(np.unwrap(np.radians(P[:,1])));l=np.r_[0,np.cumsum(np.hypot(np.diff(P[:,0]),.10*np.radians(np.diff(P[:,1]))))];l/=l[-1];s=np.linspace(0,1,n);y=PchipInterpolator(l,P[:,0])(s);a=PchipInterpolator(l,P[:,1])(s);j=np.stack([s*0+i*7.3+(50 if side=='l' else 0),s*4,s*0],1);a=a+7*(fbm(j,(1,1,1),90)-.5)*2;y0=y
  # it comes out of the flesh as a flat band, draws together into a cord, and goes into the flesh again as a band
  u=w*(1+.42*(fbm(j*np.array([1,2.6,1]),(1,1,1),91)-.5)*2);flat=np.clip(ss(.22,.02,s)+ss(.80,.98,s),0,1)
  for c,g in knots:u*=1+g*np.exp(-((s-c)/.022)**2)
  dive=ss(.16,0,s)+ss(.86,1,s);A=np.radians(a);r=gaussian_filter(env(y,a),4)-.12*u-dive*(1.3*u+.020);C=np.stack([out(y)+r*np.cos(A),y,r*np.sin(A)],1);t=np.gradient(C,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);e=np.stack([np.cos(A),0*A,np.sin(A)],1);e-=t*(e*t).sum(1,keepdims=True);e/=np.linalg.norm(e,axis=1,keepdims=True);b=np.cross(t,e)
  f=np.linspace(0,2*np.pi,k,endpoint=False);F,Sg=np.meshgrid(f,s);U=u[:,None];l_=flat[:,None]
  # strands wound slowly about each other, the fibres of each, and gristle where it is thick
  L=(P[-1,0]-P[0,0]);tw=F+Sg*L*5.+i;p=np.stack([np.cos(F)*.03+i,Sg*L,np.sin(F)*.03],-1).reshape(-1,3);R=U*(.90+.22*np.abs(np.cos(2*tw))**.7*(1-.5*l_)+.24*(ns(p,(70,16,70),92).reshape(F.shape)-.5)*2+.20*(ns(p,(230,20,230),93).reshape(F.shape)-.5)*2)
  X=C[:,None]+e[:,None]*(R*np.cos(F)*(.78-.40*l_))[...,None]+b[:,None]*(R*np.sin(F)*(1.05+.95*l_))[...,None];V.append(X.reshape(-1,3));g=np.arange(n-1)[:,None]*k+np.arange(k);h=np.arange(n-1)[:,None]*k+(np.arange(k)+1)%k;T.append(np.concatenate([np.stack([g,h,g+k],-1).reshape(-1,3),np.stack([h,h+k,g+k],-1).reshape(-1,3)])+o);Q.append(np.full(n*k,i));o+=n*k
 return np.concatenate(V),np.concatenate(T),np.concatenate(Q)
