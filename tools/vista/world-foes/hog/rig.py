# The skeleton of the Tusk hog: where every joint is in the sculpt (metres, Y up, nose +Z, its left +X). No bone is turned at rest. Parents first. The sculpt stands in the middle of a step: left and right legs have joints of their own.
import numpy as np
KIND='hog';B=[]
def b(n,p,*q):B.append((n,p,np.array(q,'f8')))
b('root',None,0,0,0);b('Hips','root',0,.660,-.580);b('Spine','Hips',0,.680,-.390);b('Spine1','Spine',0,.690,-.200);b('Spine2','Spine1',0,.700,.020);b('Breath','Spine1',0,.580,-.180);b('Crest','Spine2',0,.900,.080)
b('Neck','Spine2',0,.690,.290);b('Neck1','Neck',0,.700,.400);b('Head','Neck1',0,.690,.510);b('Jaw','Head',0,.560,.630)
b('LeftEar','Head',.110,.815,.560);b('RightEar','Head',-.110,.815,.560)
b('Tail1','Hips',0,.730,-.860);b('Tail2','Tail1',0,.640,-.915);b('Tail3','Tail2',0,.510,-.945)
LEGS={'Left':(.118,(.090,-.040,-.050,-.052),(-.620,-.575,-.640,-.595)),'Right':(-.118,(.170,.135,.180,.205),(-.640,-.715,-.805,-.815))}# x; fore: shoulder, elbow, knee, hoof joint; hind: hip, stifle, hock, hoof joint (along z)
for s,(x,f,h) in LEGS.items():
 b(s+'Shoulder','Spine2',x*.95,.800,f[0]-.050);b(s+'Arm',s+'Shoulder',x*1.05,.560,f[0]);b(s+'ForeArm',s+'Arm',x*1.02,.410,f[1]);b(s+'Hand',s+'ForeArm',x*.96,.215,f[2]);b(s+'Fingers',s+'Hand',x,.085,f[3])
 b(s+'UpLeg','Hips',x*.95,.620,h[0]);b(s+'Leg',s+'UpLeg',x*1.02,.440,h[1]);b(s+'Foot',s+'Leg',x*.94,.275,h[2]);b(s+'ToeBase',s+'Foot',x*.97,.085,h[3])
NAMES=[q[0] for q in B];AT={q[0]:q[2] for q in B};PAR={q[0]:q[1] for q in B}
SHUT=0# the sculpt's lips are a finger apart: that is how it breathes
EYES=(.7200,.6800,.0135,.0105)# for lids.py: the middle of the eye (y, z), half its length and half its height
POINTS={'nose':('Head',0,.525,1.0),'mouth':('Head',0,.480,.930),'jawtip':('Jaw',0,.450,.910),'throat':('Neck',0,.480,.420),'chest':('Spine2',0,.480,.300),'back':('Spine1',0,.930,-.200),'tuskL':('Head',.140,.650,.830),'tuskR':('Head',-.140,.650,.830),'tailtip':('Tail3',0,.270,-.960),'handL':('LeftFingers',.118,0,.0),'handR':('RightFingers',-.118,0,.26),'footL':('LeftToeBase',.115,0,-.54),'footR':('RightToeBase',-.115,0,-.78)}
