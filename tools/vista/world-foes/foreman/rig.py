# The skeleton of the two giants of the Watch, the Foreman and the Mason: the Hauler's bones (../hauler/rig.py) under the same names, laid into the big sculpt at 1.95 m (the game draws him 1.28 times as large: 2.5 m). Metres, Y up, he looks along +Z, his left is +X, arms half out, palms forward. No bone is turned at rest. Parents first. js/man-pose.js moves them.
# The cloak's net (CLOAK) is no part of the man: 7 points across, 6 down, each a joint under `root` that js/foreman.js lays where the cloth hangs.
import numpy as np
KIND='foreman';B=[]
def b(n,p,*q):B.append((n,p,np.array(q,'f8')))
b('root',None,0,0,0);b('Hips','root',0,1.030,-.010);b('Spine','Hips',0,1.200,-.020);b('Spine1','Spine',0,1.310,-.025);b('Spine2','Spine1',0,1.420,-.030);b('Breath','Spine2',0,1.440,-.010)
b('Neck','Spine2',0,1.640,-.045);b('Head','Neck',0,1.730,-.020);b('Braid','Head',0,1.700,-.125)
for s,k in(('Left',1),('Right',-1)):
 b(s+'Shoulder','Spine2',k*.080,1.545,-.045);b(s+'Arm',s+'Shoulder',k*.262,1.505,-.040);b(s+'ForeArm',s+'Arm',k*.420,1.285,-.030);b(s+'Twist',s+'ForeArm',k*.490,1.172,-.005);b(s+'Hand',s+'ForeArm',k*.553,1.070,.020);b(s+'Fingers',s+'Hand',k*.600,.975,.045);b(s+'FingerTips',s+'Fingers',k*.618,.925,.050);b(s+'Thumb',s+'Hand',k*.592,1.045,.050)
 b(s+'UpLeg','Hips',k*.135,.960,0);b(s+'Leg',s+'UpLeg',k*.192,.545,-.005);b(s+'Foot',s+'Leg',k*.213,.105,-.050);b(s+'ToeBase',s+'Foot',k*.222,.030,.120)
RING=(.215,.180,-.165)# the belt: half its width, its front, its back (z)
STRIPS=['F','FL','L','BL','B','BR','R','FR']
for i,n in enumerate(STRIPS):
 t=i*np.pi/4;c=np.cos(t);b('Skirt'+n,'Hips',RING[0]*np.sin(t),1.130,((RING[1]) if c>0 else (-RING[2]))*c)
NAMES=[q[0] for q in B];AT={q[0]:q[2] for q in B};PAR={q[0]:q[1] for q in B}
POINTS={'nose':('Head',0,1.765,.170),'chin':('Head',0,1.670,.140),'ropeL':('LeftShoulder',.160,1.640,-.040),'ropeR':('RightShoulder',-.160,1.640,-.040),'gripL':('LeftHand',.583,.995,.060),'gripR':('RightHand',-.583,.995,.060),'chest':('Spine2',0,1.430,.180),'back':('Spine2',0,1.420,-.190),'handL':('LeftHand',.585,1.000,.030),'handR':('RightHand',-.585,1.000,.030),'footL':('LeftToeBase',.222,0,.110),'footR':('RightToeBase',-.222,0,.110),'belt':('Hips',0,1.165,.215),'beltB':('Hips',0,1.165,-.200)}
