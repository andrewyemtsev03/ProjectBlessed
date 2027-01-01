# The skeleton of the Bough apes: where every joint is in the sculpt (metres, Y up, it looks along +Z, its left is +X, made 4.6 m tall like the Quarry King, whose bones these are). js/ape.js makes it 1.6 m. No bone is turned at rest. Parents first. js/ape-pose.js moves them.
import numpy as np
KIND='boughape';B=[]
def b(n,p,*q):B.append((n,p,np.array(q,'f8')))
b('root',None,0,0,0);b('Hips','root',0,2.15,-.20);b('Spine','Hips',0,2.45,-.17);b('Belly','Spine',0,2.50,.04);b('Spine1','Spine',0,2.85,-.17);b('Spine2','Spine1',0,3.25,-.22);b('Breath','Spine2',0,3.35,-.05)
b('Neck','Spine2',0,3.80,-.17);b('Head','Neck',0,4.03,.05);b('Jaw','Head',0,3.97,.32)
for s,k in(('Left',1),('Right',-1)):
 b(s+'Shoulder','Spine2',k*.16,3.76,-.16);b(s+'Arm',s+'Shoulder',k*.52,3.70,-.14);b(s+'ForeArm',s+'Arm',k*1.10,2.82,-.12);b(s+'Twist',s+'ForeArm',k*1.42,2.28,-.03);b(s+'Hand',s+'ForeArm',k*1.70,1.80,.05);b(s+'Fingers',s+'Hand',k*1.87,1.38,.09);b(s+'FingerTips',s+'Fingers',k*1.94,1.13,.10);b(s+'Thumb',s+'Hand',k*1.68,1.62,.13)
 b(s+'UpLeg','Hips',k*.30,2.02,-.16);b(s+'Leg',s+'UpLeg',k*.57,1.25,.0);b(s+'Foot',s+'Leg',k*.64,.28,-.13);b(s+'ToeBase',s+'Foot',k*.67,.07,.27)
NAMES=[q[0] for q in B];AT={q[0]:q[2] for q in B};PAR={q[0]:q[1] for q in B}
POINTS={'nose':('Head',0,4.06,.68),'mouth':('Head',0,3.87,.72),'eyeL':('Head',.12,4.21,.60),'eyeR':('Head',-.12,4.21,.60),'chest':('Spine2',0,3.30,.20),'back':('Spine2',0,3.40,-.68),'handL':('LeftHand',1.84,1.45,.08),'handR':('RightHand',-1.84,1.45,.08),'footL':('LeftToeBase',.67,0,.25),'footR':('RightToeBase',-.67,0,.25)}
