# The sculpted ice head, stood in the frame of her skull: metres, z toward the snout, y up, x to the side, 0 where the skull sits on the neck. Tripo turned it 13 degrees on its neck; here it looks straight ahead and the neck behind it is a straight rod.
import numpy as np
# yaw, roll, off: the plane that cuts the skull in two like halves (found by laying it on its own mirror image). k: metres to one of Tripo's. seat, mid: where on it the joint is, and how high the middle of the neck
ICE=dict(yaw=.22880906,roll=.03217809,off=.01775683,k=4.75,seat=-.139,mid=.2855)
# the middle of its neck, sideways, further and further back
BZ=np.array([-.60,-.44,-.38,-.32,-.26,-.20,-.10,.05]);BX=np.array([-.078,-.040,-.027,-.014,-.0036,.004,.003,0.])
def frame(p,q=ICE):
 m=np.array([np.cos(q['yaw'])*np.cos(q['roll']),np.sin(q['roll']),np.sin(q['yaw'])*np.cos(q['roll'])]);m/=np.linalg.norm(m);Z=np.cross(m,[0,1,0]);Z/=np.linalg.norm(Z)
 if Z[2]>0:Z=-Z
 X=m;Y=np.cross(Z,X)
 if Y[1]<0:X,Y=-X,-Y
 p=np.asarray(p,float);x=(p-q['off']*m)@X;y=p@Y;z=p@Z;x=x-np.interp(z,BZ,BX);k=q['k'];return np.stack([x*k,(y-q['mid'])*k,(z-q['seat'])*k],1)
