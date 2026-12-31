# The skeleton of the Cliff flyer: where every joint is in the sculpt (metres, Y up, beak +Z, its left +X). At rest it glides, wings spread flat. No bone is turned at rest. Parents first.
import numpy as np
KIND='flyer';B=[];SIDES=(('Left',1),('Right',-1))
def b(n,p,*q):B.append((n,p,np.array(q,'f8')))
b('root',None,0,0,0);b('Hips','root',0,.60,-.32);b('Spine','Hips',0,.595,-.18);b('Spine1','Spine',0,.59,-.03);b('Spine2','Spine1',0,.585,.11);b('Breath','Spine1',0,.47,.02)
b('Neck','Spine2',0,.565,.27);b('Neck1','Neck',0,.565,.38);b('Neck2','Neck1',0,.57,.49);b('Head','Neck2',0,.585,.61);b('Jaw','Head',0,.555,.665);b('Tongue','Jaw',0,.495,.875);b('Tongue1','Tongue',0,.44,.955);b('Tail','Hips',0,.60,-.45)
for s,k in SIDES:
 b(s+'Shoulder','Spine2',.07*k,.60,.13);b(s+'Arm',s+'Shoulder',.17*k,.59,.15);b(s+'ForeArm',s+'Arm',.565*k,.585,.15);b(s+'Hand',s+'ForeArm',.965*k,.585,.28);b(s+'Fingers',s+'Hand',1.0*k,.585,.335)
 b(s+'Wing1',s+'Hand',1.01*k,.585,.275);b(s+'Wing2',s+'Wing1',1.59*k,.585,.275);b(s+'Wing3',s+'Wing2',2.0*k,.585,.20)
 b(s+'UpLeg','Hips',.085*k,.59,-.34);b(s+'Leg',s+'UpLeg',.103*k,.53,-.575);b(s+'Foot',s+'Leg',.10*k,.595,-.84);b(s+'ToeBase',s+'Foot',.105*k,.57,-1.03);b(s+'ToeEnd',s+'ToeBase',.105*k,.53,-1.13)
# the skin of the wing: ribs that fan out from the wrist. They are nobody's to animate: body.js lays them, every picture, between the body and the long finger. (x, z of the far end; the bone it is fast to, or None: free edge)
RIBS=[(.16,.06,'Spine1'),(.12,-.16,'Spine'),(.15,-.47,'UpLeg'),(.36,-.37,None),(.72,-.30,None),(1.09,-.25,None),(1.51,-.09,None),(1.75,.02,None)];TIP=(2.535,.585,.015)
for s,k in SIDES:
 for i in range(len(RIBS)):b(f'{s}Web{i}','root',.965*k,.585,.28)
NAMES=[q[0] for q in B];AT={q[0]:q[2] for q in B};PAR={q[0]:q[1] for q in B}
def turn(x,z):# how far round the wrist a place lies, from the armpit (0) over the back to the tip
 return (np.arctan2(-(z-.28),x-.965)-np.arctan2(-(RIBS[0][1]-.28),RIBS[0][0]-.965))*-1
ANG=[float(turn(x,z)) for x,z,_ in RIBS];END=float(turn(TIP[0],TIP[2]))
WEB=[{'side':s,'hand':s+'Hand','tip':[s+'Wing3',TIP[0]*k,TIP[1],TIP[2]],'mid':[s+'Wing2'],'end':END,'ribs':[[f'{s}Web{i}',(s if q=='UpLeg' else '')+q if q else None,x*k,.585,z,ANG[i]] for i,(x,z,q) in enumerate(RIBS)]} for s,k in SIDES]
SHUT=24# degrees the jaw is closed by, from the open beak of the sculpt to rest
EYES=(.6395,.8140,.0290,.0290)# for lids.py: the middle of the eye (y, z), half its length and half its height
POINTS={'nose':('Head',0,.545,1.345),'mouth':('Head',0,.55,.95),'jawtip':('Jaw',0,.275,1.125),'throat':('Neck1',0,.48,.42),'chest':('Spine2',0,.42,.12),'back':('Spine1',0,.68,-.03),'crest':('Head',0,1.045,.33),'tailtip':('Tail',0,.60,-.60),'handL':('LeftHand',.965,.585,.30),'handR':('RightHand',-.965,.585,.30),'wingL':('LeftWing3',2.535,.585,.015),'wingR':('RightWing3',-2.535,.585,.015),'footL':('LeftToeBase',.105,.53,-1.06),'footR':('RightToeBase',-.105,.53,-1.06)}
