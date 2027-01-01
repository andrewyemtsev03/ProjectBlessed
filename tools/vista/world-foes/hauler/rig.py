# The skeleton of the masked men: where every joint is in the sculpt (metres, Y up, he looks along +Z, his left is +X, 1.95 m tall, arms half out, palms forward). No bone is turned at rest. Parents first. js/man-pose.js moves them.
import numpy as np
KIND='hauler';B=[]
def b(n,p,*q):B.append((n,p,np.array(q,'f8')))
b('root',None,0,0,0);b('Hips','root',0,1.010,-.020);b('Spine','Hips',0,1.110,-.040);b('Spine1','Spine',0,1.235,-.050);b('Spine2','Spine1',0,1.370,-.060);b('Breath','Spine2',0,1.400,-.040)
b('Neck','Spine2',0,1.600,-.070);b('Head','Neck',0,1.700,-.045);b('Braid','Head',0,1.715,-.140)
for s,k in(('Left',1),('Right',-1)):
 b(s+'Shoulder','Spine2',k*.070,1.535,-.060);b(s+'Arm',s+'Shoulder',k*.235,1.520,-.048);b(s+'ForeArm',s+'Arm',k*.400,1.270,-.042);b(s+'Twist',s+'ForeArm',k*.460,1.185,-.028);b(s+'Hand',s+'ForeArm',k*.518,1.100,-.012);b(s+'Fingers',s+'Hand',k*.578,.985,.002);b(s+'FingerTips',s+'Fingers',k*.598,.935,.006);b(s+'Thumb',s+'Hand',k*.560,1.050,.016)
 b(s+'UpLeg','Hips',k*.115,.975,-.010);b(s+'Leg',s+'UpLeg',k*.182,.570,-.018);b(s+'Foot',s+'Leg',k*.220,.100,-.035);b(s+'ToeBase',s+'Foot',k*.227,.030,.130)
RING=(.235,.150,-.172)# the belt: half its width, its front, its back (z)
STRIPS=['F','FL','L','BL','B','BR','R','FR']
for i,n in enumerate(STRIPS):
 t=i*np.pi/4;c=np.cos(t);b('Skirt'+n,'Hips',RING[0]*np.sin(t),1.020,-.01+((RING[1]+.01) if c>0 else (-.01-RING[2]))*c)
NAMES=[q[0] for q in B];AT={q[0]:q[2] for q in B};PAR={q[0]:q[1] for q in B}
POINTS={'nose':('Head',0,1.770,.135),'chin':('Head',0,1.670,.120),'ropeL':('LeftShoulder',.150,1.630,-.050),'ropeR':('RightShoulder',-.150,1.630,-.050),'gripL':('LeftHand',.560,1.000,.030),'gripR':('RightHand',-.560,1.000,.030),'chest':('Spine2',0,1.400,.160),'back':('Spine2',0,1.400,-.230),'handL':('LeftHand',.565,1.010,0),'handR':('RightHand',-.565,1.010,0),'footL':('LeftToeBase',.227,0,.100),'footR':('RightToeBase',-.227,0,.100)}
if __name__=='__main__':
 for n in STRIPS:print(n,AT['Skirt'+n].round(3))
