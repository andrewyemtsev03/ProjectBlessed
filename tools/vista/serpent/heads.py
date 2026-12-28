# The two heads as Tripo gave them, stood in her own frame: the neck unbent to a straight rod along the axis, the skull straight on it, metres. Shared by bake_head.py and maps.py.
# Afterwards z runs outward along the axis, 0 where the skull sits on the neck, snout at +HEAD, cut end of the neck below 0; x right, y up.
import numpy as np
# scale: metres to one of Tripo's; both necks come out as thick as her body there. flip: Tripo turned the ice head round. line: the middle of the neck, x y z in Tripo's numbers, last point the seat of the skull. yaw, pitch: where the skull looks from there, degrees
HEAD={'fire':dict(scale=8.2,flip=1, line=[(0,.228,-.50),(0,.228,-.38),(0,.228,-.26),(0,.229,-.14),(0,.230,-.05),(.001,.230,.04),(.003,.229,.134)],yaw=8,pitch=-.5),
      'ice':dict(scale=7.6,flip=-1,line=[(0,.207,-.50),(0,.208,-.40),(0,.210,-.30),(0,.214,-.20),(0,.219,-.10),(-.001,.223,-.01),(-.003,.226,.080)],yaw=-7,pitch=1)}
def curve(q,n=400,ahead=.6):
 P=np.array(q['line'],float);y,p=np.radians(q['yaw']),np.radians(q['pitch']);d=np.array([np.sin(y)*np.cos(p),np.sin(p),np.cos(y)*np.cos(p)])
 # Catmull-Rom through the points, then straight on; both ends drawn on
 K=np.vstack([2*P[0]-P[1],P,P[-1]+d*np.linalg.norm(P[-1]-P[-2])]);C=[P[0]+(P[0]-P[1])*2]
 for i in range(1,len(K)-2):
  a,b,c,e=K[i-1:i+3]
  for t in np.linspace(0,1,24,endpoint=False):C.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t**3))
 C.append(P[-1]);seat=len(C)-1;C+= [P[-1]+d*ahead*t for t in np.linspace(.02,1,40)];C=np.array(C)
 S=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];s=np.linspace(0,S[-1],n);X=np.stack([np.interp(s,S,C[:,i]) for i in range(3)],1);T=np.gradient(X,s,axis=0);k=np.ones(9)/9;T=np.stack([np.convolve(np.pad(T[:,i],4,'edge'),k,'valid') for i in range(3)],1);T/=np.linalg.norm(T,axis=1)[:,None]
 R=np.cross([0,1,0],T);R/=np.linalg.norm(R,axis=1)[:,None];return s-S[seat],X,T,R,np.cross(T,R)
def straight(p,name):
 q=HEAD[name];p=np.asarray(p,float).copy()
 if q['flip']<0:p[:,0]*=-1;p[:,2]*=-1
 # Tripo's own x,z are swapped in sign only: a half turn, no mirror
 s,X,T,R,U=curve(q);out=np.empty_like(p);t=np.interp(p[:,2],X[:,2],s)
 f=lambda A,t:np.stack([np.interp(t,s,A[:,i]) for i in range(3)],1)
 for _ in range(12):t=np.clip(t+.7*((p-f(X,t))*f(T,t)).sum(1),s[0],s[-1])
 d=p-f(X,t);r=(d*f(T,t)).sum(1);out[:,0]=(d*f(R,t)).sum(1);out[:,1]=(d*f(U,t)).sum(1);out[:,2]=t+r;return out*q['scale']
