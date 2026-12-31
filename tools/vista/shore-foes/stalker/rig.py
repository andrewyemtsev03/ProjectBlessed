# The skeleton of the Surf stalker: where every joint is in the sculpt (metres, Y up, nose +Z, its left +X). No bone is turned at rest. Parents first.
import numpy as np
KIND='stalker';B=[]
def b(n,p,*q):B.append((n,p,np.array(q,'f8')))
b('root',None,0,0,0);b('Hips','root',0,1.080,-.320);b('Spine','Hips',0,1.100,.000);b('Spine1','Spine',0,1.110,.350);b('Spine2','Spine1',0,1.110,.700);b('Spine3','Spine2',0,1.120,1.020);b('Breath','Spine1',0,.980,.450)
b('Neck','Spine3',0,1.170,1.320);b('Neck1','Neck',0,1.195,1.550);b('Neck2','Neck1',0,1.220,1.750);b('Head','Neck2',0,1.250,1.900);b('Jaw','Head',0,1.200,1.930)# the tongue is grown to the floor of the mouth, as a crocodile's is: no bones of its own
TAIL=[(1.050,-.660),(1.060,-.950),(1.080,-1.240),(1.100,-1.530),(1.110,-1.820),(1.115,-2.110),(1.120,-2.380),(1.122,-2.640)]
for i,(y,z) in enumerate(TAIL):b(f'Tail{i+1}',f'Tail{i}' if i else 'Hips',0,y,z)
SAIL=[('Spine3',1.430,1.200),('Spine2',1.500,.900),('Spine1',1.550,.600),('Spine',1.550,.300),('Spine',1.480,.010),('Hips',1.410,-.280)]
for i,(q,y,z) in enumerate(SAIL):b(f'Sail{i+1}',q,0,y,z)# the rays of the sail, front to back; each turned -X lies down backwards, turned about Z falls to the side
for s,k in(('Left',1),('Right',-1)):
 b(s+'Shoulder','Spine3',.170*k,1.180,1.120);b(s+'Arm',s+'Shoulder',.300*k,1.060,1.140);b(s+'ForeArm',s+'Arm',.340*k,.600,1.105);b(s+'Hand',s+'ForeArm',.345*k,.150,1.170);b(s+'Fingers',s+'Hand',.350*k,.055,1.330)
 b(s+'UpLeg','Hips',.280*k,1.050,-.340);b(s+'Leg',s+'UpLeg',.350*k,.580,-.330);b(s+'Foot',s+'Leg',.360*k,.150,-.420);b(s+'ToeBase',s+'Foot',.370*k,.055,-.240)
NAMES=[q[0] for q in B];AT={q[0]:q[2] for q in B};PAR={q[0]:q[1] for q in B}
SHUT=22# degrees the jaw is closed by, from the open mouth of the sculpt to rest
EYES=(1.3480,2.2640,.0440,.0280)# for lids.py: the middle of the eye (y, z), half its length and half its height
POINTS={'nose':('Head',0,1.23,2.91),'mouth':('Head',0,1.20,2.62),'jawtip':('Jaw',0,.80,2.80),'throat':('Neck1',0,.95,1.70),'chest':('Spine3',0,.78,1.10),'back':('Spine1',0,1.58,.45),'sail':('Sail3',0,2.05,.50),'tailtip':('Tail8',0,1.13,-2.90),'handL':('LeftFingers',.36,0,1.35),'handR':('RightFingers',-.36,0,1.35),'footL':('LeftToeBase',.38,0,-.22),'footR':('RightToeBase',-.38,0,-.22)}
