# What the approved painting says about colour and small relief, taken apart by material: bone, iron, hide. Also the red between the plates.
import numpy as np,os
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt,median_filter,map_coordinates,binary_opening,binary_erosion
HERE=os.path.dirname(os.path.abspath(__file__));I=np.asarray(Image.open(HERE+'/../../../../design/approved/weapon-cinder-maw.png').convert('RGB')).astype('f4')/255
lin=np.where(I<.04045,I/12.92,((I+.055)/1.055)**2.4);S=I.sum(2)+1e-3;L=I.mean(2)
from matplotlib.path import Path
yy,xx=np.mgrid[:1024,:1536];inside=lambda P:Path(P).contains_points(np.c_[xx.ravel(),yy.ravel()]).reshape(1024,1536)
import sys
ids=sys.argv[1]+'/ids.png';FLAT=not os.path.exists(ids);IDS=np.asarray(Image.open(ids)) if not FLAT else np.full((1024,1536),60,'u1')
soft=np.stack([median_filter(I[...,c],5) for c in range(3)],2);M=soft.mean(2);warm=(soft[...,0]-soft[...,2])/(soft.sum(2)+.02)
red=(I[...,0]>.2)&(I[...,1]<.45*I[...,0])&(I[...,2]<.5*I[...,0]);ground=binary_opening((np.ptp(I,2)<.03)&(abs(L-.145)<.02),iterations=2)
near=lambda k:binary_erosion(IDS==60*(k+1),iterations=3)&~ground&~red
bone=near(0)&(M>.22)&(warm>.03);iron=(near(1)|near(2))&~((M>.42)&(warm>.09));hide=near(3)&(M<.45)
def fill(ok):   # every pixel gets the nearest one of this material
 ok=binary_erosion(ok,iterations=1);i=distance_transform_edt(~ok,return_distances=False,return_indices=True);return lin[i[0],i[1]],ok
FILL=[fill(m) for m in(bone,iron,hide)]
def flat(c,s,k):   # the painter's lamp out of it: the broad light and shade evened
 l=gaussian_filter(np.log(c.mean(2)+.002),s);return c*np.exp(-k*(l-np.median(l)))[...,None]
TINT=[flat(FILL[0][0],45,.6),flat(FILL[1][0],55,.65),flat(FILL[2][0],40,.6)]
def small(c,a,b,k,lim):l=np.log(c.mean(2)+.006);return np.clip((gaussian_filter(l,a)-gaussian_filter(l,b))*k,-lim,lim)
REL=[small(FILL[0][0],2.2,16,4,3.5),small(FILL[1][0],2.2,18,6,6),small(FILL[2][0],2.2,18,8,7)]
FINE=[small(FILL[0][0],.7,6,2.2,2.5),small(FILL[1][0],.7,6,2.4,2.5),small(FILL[2][0],.7,6,2.6,2.5)]
SIN=.43;COS=float(np.sqrt(1-SIN*SIN))
# where the painter could not look (the top, underneath, the back): the sheet of the same four materials, laid on from above, below and behind, in the painting's own colours
SHEET=np.asarray(Image.open(HERE+'/materials.png').convert('RGB')).astype('f4')/255;_h=SHEET.shape[0]//2
def quad(k):
 q=SHEET[(k>>1)*_h+5:(k>>1)*_h+_h-5,(k%2)*_h+5:(k%2)*_h+_h-5];l=np.where(q<.04045,q/12.92,((q+.055)/1.055)**2.4)
 r=binary_erosion(~((q[...,0]>.18)&(q[...,1]<.5*q[...,0])&(q[...,2]<.55*q[...,0])),iterations=2,border_value=1) if k==2 else np.ones(q.shape[:2],bool)
 n=distance_transform_edt(~r,return_distances=False,return_indices=True);l=flat(l[n[0],n[1]],60,.6);s=OF[k];ok=FILL[s][1];return l*(np.median(TINT[s][ok],0)/np.median(l.reshape(-1,3),0))
FAR=[distance_transform_edt(~ok).astype('f4') for _,ok in FILL]   # how far from paint of this material
OF=[0,1,1,2];QUAD=[quad(k) for k in range(4)]
QREL=[small(q,2.6,20,m,l) for q,m,l in zip(QUAD,(3,4,6,8),(3,3.5,6,7))];QFINE=[small(q,.8,7,m,2.5) for q,m in zip(QUAD,(2,2.2,2.4,2.4))]
def _at(M,x,y):
 M=M if M.ndim==3 else M[...,None];return np.stack([map_coordinates(M[...,c],[y,x],order=1,mode='mirror') for c in range(M.shape[2])],-1).astype('f4')
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def surface(kind,P,N,what,blind=None):   # kind per point; P,N: (a,v,w) and which way it looks. what: 'coarse', 'fine' or 'colour'. blind: points that the painter cannot have seen at all
 P,N=P.copy(),N.copy();turn=N[:,2]<0;P[turn,2]*=-1;N[turn,2]*=-1   # the inside of the bell: the wall that he saw is the far one
 see=ss(.14,.46,N[:,2]*COS-N[:,0]*SIN);see=see if blind is None else see*~blind;u=P[:,0]*COS+P[:,2]*SIN;k=1.75;o=np.zeros((len(P),3 if what=='colour' else 1),'f4')
 A={'coarse':REL,'fine':FINE,'colour':TINT}[what];B={'coarse':QREL,'fine':QFINE,'colour':QUAD}[what];W=np.abs(N)**4;W/=W.sum(1,keepdims=True)+1e-9
 for q in range(4):
  i=np.flatnonzero(kind==q)
  if not len(i):continue
  x=P[i]*k;b=_at(B[q],x[:,0],x[:,2]+137)*W[i,1:2]+_at(B[q],x[:,1],x[:,2]+61)*W[i,0:1]+_at(B[q],x[:,0],x[:,1])*W[i,2:3];s=see[i,None]*(1-ss(1.5,7,_at(FAR[OF[q]],u[i],P[i,1])));o[i]=b*(1-s)+(_at(A[OF[q]],u[i],P[i,1])*s if not FLAT or what=='colour' else 0)
 return o
if __name__=='__main__':
 o=np.concatenate([np.concatenate([np.stack([bone,iron,hide],2)*.8+red[...,None]*.5,TINT[0]**.4545],1),np.concatenate([TINT[1]**.4545,TINT[2]**.4545],1)],0);Image.fromarray((np.clip(o,0,1)*255).astype('u1')).resize((1536,1024)).save(sys.argv[2])
