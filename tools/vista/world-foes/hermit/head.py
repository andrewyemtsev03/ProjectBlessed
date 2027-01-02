# THE HERMIT'S STONE: the head that is missing at the Green Gate, cut out of the very sculpt the guardians come from (assets/world/green/guardian), broken at the neck, hollow, and already in the two halves into which the last phase splits it.
#   python head.py G W     G: the guardian's raw sculpt after ../../shore-foes/1_shape.mjs guardian.glb G h9     -> W/mid_q,i,a.bin mid_w.npy high_*, *.png     then thin.mjs, 6_bake.py, headpaint.py, 9_pack.mjs
# In the file it lies as the game wants it: the face looks up (+y), the broken neck is at the front (+z), the crown behind. Metres of the game: SCALE times the sculpt (x a little more: it is broad)
import sys,os,shutil,numpy as np;from scipy import ndimage as nd;from scipy.spatial import cKDTree;from skimage.measure import marching_cubes
import bpy;from mathutils.bvhtree import BVHTree
G,W=sys.argv[1]+'/',sys.argv[2]+'/';os.makedirs(W,exist_ok=True);H=.0085;SCALE=2.42;WIDE=1.16;Y0=7.13
P=np.fromfile(G+'high_p.bin','f4').reshape(-1,3);I=np.fromfile(G+'high_i.bin','u4').reshape(-1,3);U=np.fromfile(G+'high_uv.bin','f4').reshape(-1,2)
lo,hi=np.array([-.92,6.88,-2.0]),np.array([.92,9.06,.28]);wide=np.array([2.4,.1,.1]);m=((P[I]>lo-wide).all(2)&(P[I]<hi+wide).all(2)).any(1);J=I[m];u,inv=np.unique(J,return_inverse=True);Q=P[u];J=inv.reshape(-1,3);print('of the sculpt',len(J))
n=np.ceil((hi-lo)/H).astype(int);ax=[lo[k]+H*np.arange(n[k]) for k in range(3)];T=BVHTree.FromPolygons(Q.tolist(),J.tolist());solid=np.zeros(n,bool)
# what is inside: across from side to side, every line in and out
from mathutils import Vector
d=Vector((1,0,0))
for j,y in enumerate(ax[1]):
 for k,z in enumerate(ax[2]):
  x=-3.;hits=[]
  while len(hits)<24:
   h=T.ray_cast(Vector((x,y,z)),d)
   if h[0] is None:break
   hits.append((h[0].x,h[1].x<0));x=h[0].x+1e-4
  # by the way each skin faces, so that two skins laid into each other do not turn it inside out
  c=0;a=None
  for hx,into in hits:
   if into:
    if c==0:a=hx
    c+=1
   else:
    c=max(0,c-1)
    if c==0 and a is not None:solid[(ax[0]>=a)&(ax[0]<=hx),j,k]=True;a=None
# a line here and there counted wrong: its neighbours know better
good=nd.uniform_filter(solid.astype('f4'),(1,9,9));solid=np.where(good>.62,True,np.where(good<.25,False,solid));solid=nd.binary_fill_holes(nd.binary_closing(solid,iterations=3));solid=nd.binary_opening(solid,iterations=1);X,Y,Z=np.meshgrid(*ax,indexing='ij')
def noise(s,seed):r=np.random.RandomState(seed).normal(size=solid.shape).astype('f4');q=nd.gaussian_filter(r,s);return q/q.std()
n1,n2,n3=noise(14,1),noise(5,2),noise(2.2,3)
# the break: lower at the throat than at the nape; what the robe and the shoulders are goes away
cut=Y0+.10*np.clip((-Z-.9)/.6,-1,1)+.028*n1+.014*n2+.005*n3;side=np.hypot(X/.63,(Z+1.00)/.66)-.055*n1-.022*n2-.007*n3-np.clip((Y-7.34)*5,0,9);front=-.33+np.clip((Y-7.27)*9,0,9)
solid&=(Y>cut)&(side<1)&(Z<front);lab,c=nd.label(solid);solid=lab==(np.argmax(np.bincount(lab.ravel())[1:])+1)
deep=nd.distance_transform_edt(solid|(Y<cut)&(Y>cut-.4))*H;thick=.125+.018*n1+.006*n2+.10*np.clip((Y-8.35)/.35,0,2);hollow=(deep>thick)&(Y<8.7);hollow|=(np.hypot(X/.47,(Z+.98)/.42)<1+.03*n1)&(Y<7.5)&(deep>.06);hollow=nd.binary_opening(hollow,iterations=4);body=solid&~hollow
# how the face splits: from the brow to the chin, past the nose
crack=.035*np.sin(Y*9.1)+.020*np.sin(Y*23+Z*4)+.030*n1*.6+.012*n2+.045*np.sin(Z*5+.6)+.010
def skin(b,name):
 b=nd.binary_opening(b,iterations=2);l,c=nd.label(b);b=l==(np.argmax(np.bincount(l.ravel())[1:])+1);b=~b;l,c=nd.label(b);b=~(l==(np.argmax(np.bincount(l.ravel())[1:])+1))# no crumbs, no bubbles
 f=nd.gaussian_filter(b.astype('f4'),.85);f=np.pad(f,1);V,F,_,_=marching_cubes(f,.5);V=(V-1)*H+lo;return V.astype('f4'),F[:,::-1].astype('u4')
a=[skin(body&(X>=crack),'L'),skin(body&(X<crack),'R')]
def fit(p):q=p.copy();q[:,0]=p[:,0]*SCALE*WIDE;q[:,1]=(p[:,2]+1.727)*SCALE;q[:,2]=-(p[:,1]-Y0)*SCALE;return q
V=np.r_[a[0][0],a[1][0]];F=np.r_[a[0][1],a[1][1]+len(a[0][0])];g=np.r_[np.zeros(len(a[0][0]),int),np.ones(len(a[1][0]),int)]
# what is the sculpt's own skin, and what is broken stone
far,_=cKDTree(Q).query(V,workers=6);raw=np.clip((far-.012)/.012,0,1).astype('f4')
fit(V).astype('f4').tofile(W+'mid_q.bin');F.tofile(W+'mid_i.bin');np.c_[g,raw].astype('f4').tofile(W+'mid_a.bin');np.save(W+'mid_w.npy',np.eye(3,dtype='f4')[g+1]);raw.tofile(W+'mid_raw.bin')
fit(Q).astype('f4').tofile(W+'fit_p.bin');J.astype('u4').tofile(W+'high_i.bin');U[u].tofile(W+'high_uv.bin')
for k in('color','orm','normalgl'):shutil.copy(G+k+'.png',W)
q=fit(V);print('halves',len(a[0][1]),len(a[1][1]),'box',q.min(0).round(2),q.max(0).round(2),'broken',raw.mean().round(3))
