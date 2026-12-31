# The skeleton of the Carrion runner: where every joint is in the sculpt (metres, Y up, nose +Z, its left +X). No bone is turned at rest. Parents first.
import numpy as np
KIND='runner';B=[]
def b(n,p,*q):B.append((n,p,np.array(q,'f8')))
b('root',None,0,0,0);b('Hips','root',0,.690,.170);b('Spine','Hips',0,.692,.245);b('Spine1','Spine',0,.692,.320);b('Spine2','Spine1',0,.692,.390);b('Spine3','Spine2',0,.695,.460);b('Breath','Spine2',0,.660,.370)
b('Neck','Spine3',0,.715,.570);b('Neck1','Neck',0,.742,.650);b('Neck2','Neck1',0,.793,.722);b('Neck3','Neck2',0,.838,.785);b('Head','Neck3',0,.862,.850);b('Jaw','Head',0,.838,.855);b('Tongue','Jaw',0,.806,.918);b('Tongue1','Tongue',0,.780,.975)
TAIL=[(.675,.040),(.682,-.110),(.682,-.255),(.683,-.395),(.682,-.530),(.679,-.665),(.675,-.800),(.668,-.940)]
for i,(y,z) in enumerate(TAIL):b(f'Tail{i+1}',f'Tail{i}' if i else 'Hips',0,y,z)
for s,k in(('Left',1),('Right',-1)):
 b(s+'Shoulder','Spine3',.030*k,.690,.505);b(s+'Arm',s+'Shoulder',.068*k,.655,.505);b(s+'ForeArm',s+'Arm',.095*k,.578,.462);b(s+'Hand',s+'ForeArm',.123*k,.525,.562);b(s+'Fingers',s+'Hand',.134*k,.496,.584)
 b(s+'UpLeg','Hips',.062*k,.675,.185);b(s+'Leg',s+'UpLeg',.067*k,.485,.205);b(s+'Foot',s+'Leg',.064*k,.262,.078);b(s+'ToeBase',s+'Foot',.067*k,.048,.100);b(s+'ToeEnd',s+'ToeBase',.068*k,.024,.185)
NAMES=[q[0] for q in B];AT={q[0]:q[2] for q in B};PAR={q[0]:q[1] for q in B}
# the lines the weights run along: joints, where it ends, and half the width (m) over which one bone hands over to the next
CHAIN={'body':([f'Tail{i}' for i in range(8,0,-1)]+['Hips','Spine','Spine1','Spine2','Spine3','Neck','Neck1','Neck2','Neck3','Head'],)}
SHUT=20# degrees the jaw is closed by, from the open mouth of the sculpt to rest
EYES=(.8745,.9265,.0190,.0178)# for lids.py: the middle of the eye (y, z), half its length and half its height
POINTS={'nose':('Head',0,.845,1.098),'mouth':('Head',0,.828,1.00),'jawtip':('Jaw',0,.735,1.05),'throat':('Neck2',0,.72,.74),'chest':('Spine3',0,.64,.55),'back':('Spine1',0,.79,.30),'tailtip':('Tail8',0,.647,-1.095),'handL':('LeftFingers',.134,.46,.60),'handR':('RightFingers',-.134,.46,.60),'footL':('LeftToeBase',.067,0,.14),'footR':('RightToeBase',-.067,0,.14)}
