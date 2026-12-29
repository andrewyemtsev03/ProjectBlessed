# A pose, by the same sums the game does: turns in degrees about the model's own axes, from the top bone down.   posed(points, weights, {'Jaw':(x,y,z)}) ; POSES are the hard ones the model has to stand
import numpy as np;from rig import *
from math import radians as R,cos,sin
def turn(x,y,z):
 x,y,z=map(R,(x,y,z));X=np.array([[1,0,0],[0,cos(x),-sin(x)],[0,sin(x),cos(x)]]);Y=np.array([[cos(y),0,sin(y)],[0,1,0],[-sin(y),0,cos(y)]]);Z=np.array([[cos(z),-sin(z),0],[sin(z),cos(z),0],[0,0,1]]);return Z@Y@X
def posed(p,w,P,move=None):
 G={};out=np.zeros_like(p,dtype='f8')
 for i,k in enumerate(NAMES):
  par,j=B[k];Rp,tp=G[par] if par else(np.eye(3),np.zeros(3));r=Rp@turn(*P.get(k,(0,0,0)));t=Rp@j+tp-r@j
  if move and k in move:t=t+np.array(move[k])
  G[k]=(r,t);out+=w[:,i:i+1]*(p@r.T+t)
 return out
# + about X: what points forward dips, what hangs down swings back
POSES={
 'bite':{'Neck':(-8,0,0),'Neck1':(-10,0,0),'Neck2':(-6,0,0),'Head':(-14,0,0),'Jaw':(34,0,0),'Tongue':(-8,0,0),'Tongue1':(-14,0,0)},
 'uncurl':{**{f'Tail{i}':(-12,0,0) for i in range(2,11)},'Sting':(-10,0,0)},
 'curl':{**{f'Tail{i}':(13,0,0) for i in range(2,11)},'Sting':(12,0,0),'StingTip':(5,0,0)},
 'sweep':{**{f'Tail{i}':(-7,9,0) for i in range(1,11)},'Spine':(0,8,0),'Neck':(0,14,0),'Neck1':(0,14,0),'Neck2':(0,12,0),'Head':(0,10,0)},
 'crouch':{'LeftShoulder':(12,0,0),'LeftArm':(-38,0,0),'LeftForeArm':(48,0,0),'LeftHand':(-28,0,0),'RightShoulder':(-14,0,0),'RightArm':(-45,0,0),'RightForeArm':(-15,0,0),'RightHand':(45,0,0),'LeftUpLeg':(-35,0,0),'LeftLeg':(50,0,0),'LeftFoot':(-45,0,0),'LeftToeBase':(28,0,0),'RightUpLeg':(32,0,0),'RightLeg':(-20,0,0),'RightFoot':(25,0,0),'Spine':(-8,0,0),'Spine1':(6,0,0),**{f'RightFinger{i}':(30,0,0) for i in(1,2,3,4)}},
}
if __name__=='__main__':
 import sys,subprocess,os,colorsys;W=sys.argv[1]+'/';mesh=sys.argv[2];p=np.fromfile(W+mesh+'_p.bin','f4').reshape(-1,3);w=np.load(W+mesh+'_w.npy');rng=np.random.RandomState(4);C=np.array([colorsys.hsv_to_rgb((i*.381)%1,.75,.35+.6*((i*7)%5)/4) for i in range(len(NAMES))]);c=np.c_[w@C,np.ones(len(p))].astype('f4');c.tofile(W+'c.bin')
 for k in sys.argv[3:]:
  q=posed(p,w,POSES.get(k,{})).astype('f4');q.tofile(W+k+'.bin');subprocess.run(['node',os.environ['TOGLB'],W+k+'.bin',W+mesh+'_i.bin',W+k+'.glb',W+'c.bin'],check=True)
