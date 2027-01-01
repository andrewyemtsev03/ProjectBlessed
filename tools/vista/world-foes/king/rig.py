# The skeleton of the great apes: where every joint is in the sculpt (metres, Y up, he looks along +Z, his left is +X, 4.6 m tall upright, arms half out, palms back). No bone is turned at rest. Parents first. js/ape-pose.js moves them. For a smaller ape of the same build: the same names, its own places.
import numpy as np
KIND='quarryking';B=[]
def b(n,p,*q):B.append((n,p,np.array(q,'f8')))
b('root',None,0,0,0);b('Hips','root',0,1.90,-.20);b('Spine','Hips',0,2.17,-.14);b('Belly','Spine',0,2.20,.20);b('Spine1','Spine',0,2.56,-.08);b('Spine2','Spine1',0,2.96,-.10);b('Breath','Spine2',0,3.05,.05)
b('Neck','Spine2',0,3.60,-.10);b('Head','Neck',0,3.86,.14);b('Jaw','Head',0,3.74,.36)
for s,k in(('Left',1),('Right',-1)):
 b(s+'Shoulder','Spine2',k*.28,3.46,-.10);b(s+'Arm',s+'Shoulder',k*.92,3.40,-.10);b(s+'ForeArm',s+'Arm',k*1.74,2.34,-.08);b(s+'Twist',s+'ForeArm',k*2.14,1.74,.0);b(s+'Hand',s+'ForeArm',k*2.46,1.20,.06);b(s+'Fingers',s+'Hand',k*2.56,.91,.05);b(s+'FingerTips',s+'Fingers',k*2.595,.70,.05);b(s+'Thumb',s+'Hand',k*2.30,1.13,.18)
 b(s+'UpLeg','Hips',k*.44,1.80,-.20);b(s+'Leg',s+'UpLeg',k*.84,1.04,-.06);b(s+'Foot',s+'Leg',k*.93,.27,-.25);b(s+'ToeBase',s+'Foot',k*.97,.07,.16)
NAMES=[q[0] for q in B];AT={q[0]:q[2] for q in B};PAR={q[0]:q[1] for q in B}
POINTS={'nose':('Head',0,3.86,.95),'mouth':('Head',0,3.58,.90),'eyeL':('Head',.16,3.98,.80),'eyeR':('Head',-.16,3.98,.80),'chest':('Spine2',0,3.10,.70),'back':('Spine2',0,3.20,-.85),'handL':('LeftHand',2.52,.98,.0),'handR':('RightHand',-2.52,.98,.0),'wristL':('LeftTwist',2.42,1.32,.06),'wristR':('RightTwist',-2.42,1.32,.06),'footL':('LeftToeBase',.97,0,.15),'footR':('RightToeBase',-.97,0,.15)}
