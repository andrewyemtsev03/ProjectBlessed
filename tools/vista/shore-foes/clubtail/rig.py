# The skeleton of the Club-tail: where every joint is in the sculpt (metres, Y up, nose +Z, its left +X). No bone is turned at rest. Parents first.
import numpy as np
KIND='clubtail';B=[]
def b(n,p,*q):B.append((n,p,np.array(q,'f8')))
b('root',None,0,0,0);b('Hips','root',0,2.00,-.12)
for i,(y,z) in enumerate([(2.05,.30),(2.08,.74),(2.10,1.18),(2.10,1.62),(2.08,2.06)]):b('Spine'+(str(i) if i else ''),'Hips' if not i else 'Spine'+(str(i-1) if i>1 else ''),0,y,z)
b('Belly','Spine1',0,1.55,1.05);b('Breath','Spine2',0,1.95,1.25)
b('Neck','Spine4',0,2.02,2.62);b('Neck1','Neck',0,2.00,2.98);b('Neck2','Neck1',0,2.00,3.24);b('Head','Neck2',0,2.00,3.46);b('Jaw','Head',0,1.80,3.44);b('Tongue','Jaw',0,1.74,3.84)
EYE=(.342,2.047,3.802);BALL=.064;GAZE=40# degrees the eyes look forward from straight out
for s,k in(('Left',1),('Right',-1)):b(s+'Eye','Head',EYE[0]*k,*EYE[1:]);b(s+'Lid','Head',EYE[0]*k,*EYE[1:])
TAIL=[(2.02,-.62),(2.02,-.90),(2.02,-1.17),(2.02,-1.43),(2.01,-1.69),(2.00,-1.95),(2.00,-2.21),(1.99,-2.47),(1.99,-2.73),(1.98,-2.99),(1.98,-3.25)]
for i,(y,z) in enumerate(TAIL):b(f'Tail{i+1}',f'Tail{i}' if i else 'Hips',0,y,z)
b('Club','Tail11',0,1.99,-3.50)
for s,k in(('Left',1),('Right',-1)):
 b(s+'Shoulder','Spine4',.55*k,2.10,2.36);b(s+'Arm',s+'Shoulder',.82*k,1.72,2.38);b(s+'ForeArm',s+'Arm',.86*k,.98,2.33);b(s+'Hand',s+'ForeArm',.85*k,.30,2.42);b(s+'Fingers',s+'Hand',.85*k,.13,2.56)
 b(s+'UpLeg','Hips',.80*k,1.70,-.17);b(s+'Leg',s+'UpLeg',.85*k,.98,-.10);b(s+'Foot',s+'Leg',.85*k,.30,-.22);b(s+'Toe',s+'Foot',.85*k,.13,-.08)
NAMES=[q[0] for q in B];AT={q[0]:q[2] for q in B};PAR={q[0]:q[1] for q in B}
SHUT=0# at rest the beak stands open by a finger, as on the sheet
POINTS={'nose':('Head',0,1.90,4.50),'mouth':('Head',0,1.78,4.10),'jawtip':('Jaw',0,1.60,4.33),'throat':('Neck1',0,1.45,3.20),'chest':('Spine4',0,1.35,2.75),'belly':('Belly',0,.96,1.10),'back':('Spine2',0,2.80,1.30),'spikeL':('Spine2',1.62,1.95,.85),'spikeR':('Spine2',-1.62,1.95,.85),'club':('Club',0,2.0,-4.06),'tailtip':('Club',0,1.98,-4.60),'handL':('LeftHand',.85,0,2.45),'handR':('RightHand',-.85,0,2.45),'footL':('LeftFoot',.85,0,-.18),'footR':('RightFoot',-.85,0,-.18),'eyeL':('LeftEye',.39,2.05,3.85),'eyeR':('RightEye',-.39,2.05,3.85)}
# lying: which parts touch the sand, how high their lowest point may stay over the trunk's, how much that matters (big/settle.py)
LID={'turn':[-84,84]}# degrees that shut the left and the right lid, for body.js (b.lid, b.blink)
LIE={'trunk':(['Hips','Spine','Spine1','Spine2','Spine3','Spine4','Belly','Breath'],0,1),'head':(['Head','Jaw'],0,2),'t1':(['Tail4'],.12,.5),'t2':(['Tail7'],.05,1),'t3':(['Tail9','Tail10'],.05,1),'club':(['Club'],0,2)}
