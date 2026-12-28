# How the lips of the ice head draw back off her teeth: for every corner where it goes when `lip` of js/serpent-face.js stands at 1, and how its normal turns with it. The upper lip goes up, out and a little back, most beside the fangs, and the skin above it is pushed into folds; the lower one rolls down and out.
#   python lips.py head face shape        head: head_shape.py, face: face.py (arm.png says what is flesh), shape: shape.py's folder  ->  shape/head_lip.bin (3 a corner, metres), shape/head_lipn.bin (3 a corner)
import sys,os,numpy as np
from PIL import Image
from scipy.spatial import cKDTree as KD
Image.MAX_IMAGE_PIXELS=None;H,A,out=map(os.path.abspath,sys.argv[1:4]);rd=lambda n,k,t='f4':np.fromfile(f'{out}/{n}.bin',t).reshape(-1,k);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
P=rd('head_p',3).astype(float);I=rd('head_i',3,'u4').astype(int);J=rd('head_jaw',2);f=rd('head_fang',1)[:,0];uv=rd('head_uv',2)
arm=np.asarray(Image.open(A+'/arm.png').convert('RGB'))[...,2];q=arm.shape[0];px=np.clip(uv*q,0,q-1).astype(int);flesh=arm[px[:,1],px[:,0]]/255.
# her sheets are cut into thousands of islands: a place has several corners, and all of them must go the same way or she tears
_,to=np.unique(np.round(P*2e4).astype(int),axis=0,return_inverse=True);to=to.ravel();m=to.max()+1;n_=np.bincount(to,minlength=m);mean=lambda v:np.bincount(to,v,minlength=m)/n_
Q=np.stack([mean(P[:,k]) for k in range(3)],1);jw=mean(J[:,0]);fl=mean(flesh);fa=mean((f>0)*1.);tg=mean((J[:,1]>0)*1.);T=to[I]
z=Q[:,2];y=Q[:,1];ax=abs(Q[:,0]);sd=Q[:,0]/(ax+.10);soft=(fa<.01)&(tg<.01)
near=(z>.95)&soft;U=near&(jw<.3)&(y<.02)&(y>-.32);L=near&(jw>.7)
def edge(M):# how far every place is from where hide and flesh meet: plus on the hide, minus inside
    a=M&(fl<.35);b=M&(fl>.65);da=KD(Q[a]).query(Q)[0];db=KD(Q[b]).query(Q)[0];return np.where(fl<.5,db,-da)
du=edge(U);dl=edge(L)
# the upper lip
env=ss(.95,1.55,z)*(1-.55*ss(2.80,3.02,z))*(jw<.5);wu=np.where(du>0,(1-ss(.0,.40,du)),ss(-.20,.0,du))*env*(y<.30)*soft
D=np.zeros_like(Q);most=.115+.075*np.exp(-((z-2.55)/.34)**2);D[:,1]+=most*wu;D[:,0]+=sd*.060*wu*(1-ss(.10,.40,du));D[:,2]-=.030*wu
fold=np.sin(np.maximum(du,0)/.15*6.283+1.7*np.sin(z*5.1)+.9*np.sin(z*11.3))*np.exp(-((du-.20)/.13)**2)*env*soft*(du>0);D[:,0]+=sd*.020*fold;D[:,1]+=.006*fold
# the lower one
el=ss(1.0,1.5,z)*(jw>.5);wl=np.where(dl>0,1-ss(.0,.26,dl),ss(-.13,.0,dl))*el*soft;D[:,1]-=.075*wl;D[:,0]+=sd*.040*wl;D[:,2]+=.020*wl*ss(1.9,2.3,z)
# what is thin stays thin: smoothed twice over its neighbours, so no scale is torn from the next
E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);E=np.concatenate([E,E[:,::-1]])
for _ in range(3):
    c=np.bincount(E[:,0],minlength=m);S=np.stack([np.bincount(E[:,0],D[E[:,1],k],minlength=m)/np.maximum(c,1) for k in range(3)],1);D=np.where((soft&(c>0))[:,None],.5*D+.5*S,D)
def norm(X):
    F=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]);N=np.zeros_like(X);[np.add.at(N,T[:,k],F) for k in range(3)];return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
dn=norm(Q+D)-norm(Q);dn[np.linalg.norm(D,axis=1)<1e-4]=0;D[~soft]=0;dn[~soft]=0
k_=np.linalg.norm(dn,axis=1,keepdims=True);dn*=np.minimum(1,1.0/np.maximum(k_,1e-6))
D[to].astype('f4').tofile(out+'/head_lip.bin');np.clip(dn[to],-1,1).astype('f4').tofile(out+'/head_lipn.bin')
print('lips: places',m,'upper that move',int((wu>.05).sum()),'lower',int((wl>.05).sum()),'furthest',np.linalg.norm(D,axis=1).max().round(3),'turned most',np.linalg.norm(dn,axis=1).max().round(2))
