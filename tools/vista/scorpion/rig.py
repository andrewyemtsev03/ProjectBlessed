# The skeleton of the beast: where every joint is at rest (metres, Y up, nose along +Z, its left is +X). No bone is turned at rest. Order: parents first.
import numpy as np
B={}# name: (parent, joint)
def b(n,p,*q):B[n]=(p,np.array(q,'f8'))
b('root',None,0,0,0);b('Hips','root',0,2.72,-1.85);b('Spine','Hips',0,2.70,-1.45);b('Spine1','Spine',0,2.64,-.75);b('Spine2','Spine1',0,2.62,.05);b('Breath','Spine2',0,2.25,.1)
b('Neck','Spine2',0,2.60,1.30);b('Neck1','Neck',0,2.47,1.80);b('Neck2','Neck1',0,2.38,2.25);b('Head','Neck2',0,2.36,2.68);b('Jaw','Head',0,2.08,2.95);b('Tongue','Jaw',0,1.88,3.22);b('Tongue1','Tongue',0,1.68,3.55)
b('LeftEar','Head',.25,2.46,2.72);b('RightEar','Head',-.25,2.46,2.72)
TIPS={'LeftFinger':((.391,2.051),(.531,2.189),(.67,2.12),(.785,1.929)),'RightFinger':((-.382,2.073),(-.52,2.206),(-.66,2.147),(-.786,1.967)),'LeftToe':((.453,-2.537),(.556,-2.403),(.714,-2.347),(.86,-2.371)),'RightToe':((-.483,-1.599),(-.59,-1.461),(-.747,-1.396),(-.889,-1.416))}
LEG={'Left':((.62,1.62,-1.98),(.66,1.17,-2.86),(.70,.34,-2.88)),'Right':((-.64,1.60,-1.78),(-.66,1.10,-2.33),(-.70,.32,-2.03))}
for s,k in(('Left',1),('Right',-1)):
 b(s+'Shoulder','Spine2',.38*k,2.78,.95);b(s+'Arm',s+'Shoulder',.56*k,2.16,1.38);b(s+'ForeArm',s+'Arm',.64*k,1.72,1.00);b(s+'Hand',s+'ForeArm',.56*k,.56,1.50)
 c=np.array([.56*k,1.72])
 for i,(x,z) in enumerate(TIPS[s+'Finger']):b(s+f'Finger{i+1}',s+'Hand',x+(c[0]-x)*.35,.21,z-.37)
 kn,ho,an=LEG[s];b(s+'UpLeg','Hips',.44*k,2.62,-2.02 if k>0 else -1.95);b(s+'Leg',s+'UpLeg',*kn);b(s+'Foot',s+'Leg',*ho);b(s+'ToeBase',s+'Foot',*an)
 for i,(x,z) in enumerate(TIPS[s+'Toe']):b(s+f'Toe{i+1}',s+'ToeBase',x+(an[0]-x)*.35,.21,z-.35)
# the grooves between the rings of the tail, (z,y) from the inner side of the bow to the outer. The first is where it grows out of the rump
GROOVE=[[(-2.36,3.40),(-2.42,3.12),(-2.52,2.75),(-2.52,2.35)],[(-2.63,3.24),(-2.72,3.17),(-2.88,3.03),(-3.02,2.75),(-3.12,2.35)],[(-2.88,3.44),(-2.99,3.385),(-3.30,3.31),(-3.55,3.21),(-3.80,3.24)],[(-2.90,3.73),(-3.02,3.74),(-3.30,3.70),(-3.52,3.625),(-3.70,3.69),(-3.95,3.76)],[(-2.88,3.77),(-3.02,3.765),(-3.38,3.86),(-3.55,3.98),(-3.66,4.18),(-3.76,4.28)],
[(-2.52,4.16),(-2.60,4.20),(-2.78,4.42),(-2.90,4.74),(-2.93,4.85)],[(-1.55,4.25),(-1.60,4.36),(-1.66,4.62),(-1.71,4.90),(-1.73,5.05)],[(-.70,4.22),(-.70,4.32),(-.66,4.55),(-.63,4.78),(-.61,4.90)],[(.19,4.15),(.19,4.27),(.24,4.45),(.255,4.63),(.27,4.80)],[(.88,4.08),(.90,4.19),(.95,4.34),(.99,4.47),(1.02,4.58)],[(1.37,3.90),(1.40,3.99),(1.47,4.12),(1.52,4.23),(1.56,4.33)]]
for i,g in enumerate(GROOVE):
 q=np.array(g);m=q[1:-1].mean(0) if len(q)>4 else q[1:3].mean(0);b('Sting' if i==10 else f'Tail{i+1}','Hips' if i==0 else f'Tail{i}',0,m[1],m[0])
b('StingTip','Sting',0,3.82,2.22);STING_POINT=(0,2.88,2.82)
NAMES=list(B)
