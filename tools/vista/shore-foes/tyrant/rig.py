# The skeleton of the Tyrant: where every joint is in the sculpt (metres, Y up, nose +Z, its left +X). No bone is turned at rest. Parents first.
import numpy as np
KIND='tyrant';B=[]
def b(n,p,*q):B.append((n,p,np.array(q,'f8')))
b('root',None,0,0,0);b('Hips','root',0,3.45,.08)
for i,(y,z) in enumerate([(3.50,.45),(3.52,.83),(3.52,1.21),(3.50,1.59),(3.50,1.97),(3.52,2.35)]):b('Spine'+(str(i) if i else ''),'Hips' if not i else 'Spine'+(str(i-1) if i>1 else ''),0,y,z)
b('Belly','Spine1',0,3.05,1.00);b('Breath','Spine3',0,3.30,1.70);b('Flank','Spine2',-1.05,3.45,1.55)
b('Neck','Spine5',0,3.58,2.72);b('Neck1','Neck',0,3.68,3.00);b('Neck2','Neck1',0,3.80,3.28);b('Neck3','Neck2',0,3.88,3.56);b('Head','Neck3',0,3.90,3.85);b('Jaw','Head',0,3.60,3.99);b('Tongue','Jaw',0,3.28,4.68);b('Tongue1','Tongue',0,3.10,5.08)
EYE=(.377,4.022,4.662);BALL=.107
for s,k in(('Left',1),('Right',-1)):b(s+'Eye','Head',EYE[0]*k,*EYE[1:]);b(s+'Lid','Head',EYE[0]*k,*EYE[1:])
TAIL=[(3.42,-.42),(3.38,-.88),(3.36,-1.34),(3.35,-1.80),(3.34,-2.26),(3.33,-2.72),(3.31,-3.18),(3.29,-3.64),(3.27,-4.10),(3.25,-4.56),(3.22,-5.00),(3.14,-5.42)]
for i,(y,z) in enumerate(TAIL):b(f'Tail{i+1}',f'Tail{i}' if i else 'Hips',0,y,z)
for s,k in(('Left',1),('Right',-1)):
 b(s+'Shoulder','Spine5',.55*k,3.05,2.62);b(s+'Arm',s+'Shoulder',.82*k,2.88,2.63);b(s+'ForeArm',s+'Arm',.92*k,2.56,2.54);b(s+'Hand',s+'ForeArm',.76*k,2.28,2.77);b(s+'Finger1',s+'Hand',.655*k,2.12,2.86);b(s+'Finger2',s+'Hand',.805*k,2.12,2.86)
 b(s+'UpLeg','Hips',.58*k,3.30,.14);b(s+'Leg',s+'UpLeg',.84*k,1.98,.36);b(s+'Foot',s+'Leg',.79*k,1.13,-.24);b(s+'ToeBase',s+'Foot',.78*k,.20,.06)
 for t,(x0,z0,x1,z1) in enumerate([(.52,.17,.37,.42),(.755,.28,.755,.72),(1.03,.20,1.16,.52)]):b(f'{s}Toe{t+1}',s+'ToeBase',x0*k,.21,z0);b(f'{s}Toe{t+1}End',f'{s}Toe{t+1}',x1*k,.19,z1)
NAMES=[q[0] for q in B];AT={q[0]:q[2] for q in B};PAR={q[0]:q[1] for q in B}
SHUT=14# degrees the jaw is closed by, from the open mouth of the sculpt to rest
# the three shafts: where they enter the hide (the script finds the skin along the way), the way they stand, turned about themselves. The staple of the chain likewise
SPEARS={'spear1':((-1.1,3.98,1.62),(-.72,.46,-.52)),'spear2':((-1.2,3.52,1.46),(-.84,.22,-.50)),'spear3':((-1.2,2.92,1.52),(-.86,-.24,-.45))};STAPLE=((-1.1,3.86,2.02),(-.93,.36,.05))
POINTS={'nose':('Head',0,3.75,5.99),'mouth':('Head',0,3.45,5.2),'jawtip':('Jaw',0,2.62,5.70),'throat':('Neck1',0,2.85,3.35),'chest':('Spine5',0,2.75,2.75),'belly':('Belly',0,1.85,.95),'back':('Spine2',0,4.52,1.25),'tailtip':('Tail12',0,2.86,-5.97),'handL':('LeftHand',.73,2.0,2.88),'handR':('RightHand',-.73,2.0,2.88),'footL':('LeftToeBase',.76,0,.35),'footR':('RightToeBase',-.76,0,.35),'eyeL':('LeftEye',.48,4.02,4.69),'eyeR':('RightEye',-.48,4.02,4.69)}
# lying on its left side: which parts touch the sand, how high their lowest point may stay over the trunk's, how much that matters (big/settle.py)
LIE={'trunk':(['Hips','Spine','Spine1','Spine2','Spine3','Spine4','Belly','Breath','LeftUpLeg'],0,1),'neck':(['Neck1','Neck2'],.16,1),'head':(['Head','Jaw'],0,3),'t1':(['Tail3'],.40,.5),'t2':(['Tail5'],.10,1),'t3':(['Tail7'],0,1),'t4':(['Tail9'],0,1),'t5':(['Tail11','Tail12'],0,1),'foot':(['LeftToe1End','LeftToe2End','LeftToe3End','LeftToe1','LeftToe2'],0,1),'shin':(['LeftFoot','LeftLeg'],0,1),'foot2':(['RightToe1End','RightToe2End','RightToe3End'],.12,.8)}
