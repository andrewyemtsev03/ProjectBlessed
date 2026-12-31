# What the sculpt has only painted on: two eyeballs that turn and two upper lids that shut (bones LeftEye, LeftLid, ... in rig.py)
import numpy as np;from rig import *
CG,SG=np.cos(np.radians(GAZE)),np.sin(np.radians(GAZE))# the pole of the ball lies where it looks
def pieces():
 O=[]
 def grid(f,a,b,flip):
  r,c=len(a),len(b);A,B_=np.meshgrid(a,b,indexing='ij');P=f(A,B_).reshape(-1,3);q=np.arange(r*c).reshape(r,c);u,v,s,t=q[:-1,:-1].ravel(),q[:-1,1:].ravel(),q[1:,:-1].ravel(),q[1:,1:].ravel();i=np.r_[np.c_[u,v,s],np.c_[v,t,s]];return P,i[:,::-1] if flip else i
 def rigid(P,b):w=np.zeros((len(P),len(NAMES)));w[:,NAMES.index(b)]=1;return w
 for s,k in(('Left',1),('Right',-1)):
  c=np.array([EYE[0]*k,EYE[1],EYE[2]]);ball=lambda t,a,c=c,k=k:c+BALL*1.03*np.stack([(np.cos(t)*CG-np.sin(t)*np.cos(a)*SG)*k,np.sin(t)*np.sin(a),np.sin(t)*np.cos(a)*CG+np.cos(t)*SG],-1);P,i=grid(ball,np.linspace(.0001,1.75,13),np.linspace(0,2*np.pi,25),k<0);O.append((P,i,rigid(P,s+'Eye'),5.))
 for s,k in(('Left',1),('Right',-1)):# a bowl over the ball, its edge rolled in; it turns about the length of the head and reaches farther forward, where the eye looks
  c=np.array([EYE[0]*k,EYE[1],EYE[2]]);ph=np.r_[24,22,24,np.linspace(29,118,11)];ra=BALL*np.r_[1.035,1.075,1.13,1.15,np.full(10,1.15)];n=np.arange(len(ph))
  def lid(a,b,c=c,k=k):j=a.astype(int);f=np.radians(ph[j]);r=ra[j]*(1+.018*np.sin(j*2.1)*(j>3));return c+r[...,None]*np.stack([np.cos(b)*np.cos(f)*k,np.cos(b)*np.sin(f),np.sin(b)],-1)
  P,i=grid(lid,n,np.radians(np.linspace(-58,88,15)),k>0);O.append((P,i,rigid(P,s+'Lid'),3.))
 for P,i,_,_ in O:# every face looks out from its ball
  q=P[i].mean(1);c=np.array([EYE[0]*np.sign(P[0,0]),EYE[1],EYE[2]]);n=np.cross(P[i[:,1]]-P[i[:,0]],P[i[:,2]]-P[i[:,0]]);f=((q-c)*n).sum(1);print('extra piece',len(i),'outward',round(float((f>0).mean()),2))
 return O
