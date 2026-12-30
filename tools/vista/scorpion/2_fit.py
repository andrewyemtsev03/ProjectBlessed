# The second sculpt (source/beast-v2.glb) bent softly onto the joints of the first, so that everything that moves it stays as it is: places read off the new body, and where they have to come to lie. A thin plate in between, so nothing tears and the shapes of the muscles stay.
#   python 2_fit.py W      reads W/high_*.bin, writes W/fix_p.bin (corners, same order), W/fix_mask.bin (nothing to paint over), W/skin_p,i.bin (one skin)
import sys,os,numpy as np;from scipy.interpolate import RBFInterpolator;from scipy.spatial import cKDTree
W=sys.argv[1]+'/';P=np.fromfile(W+'high_p.bin','f4').reshape(-1,3).astype('f8');I=np.fromfile(W+'high_i.bin','u4').reshape(-1,3);A=[];B=[]
def at(a,b):A.append(a);B.append(b)
# tail: the grooves between its rings, (z,y) new -> old, on the middle and on both flanks
for a,b in(((-2.376,2.93),(-2.40,3.14)),((-2.68,2.12),(-2.60,2.26)),((-2.72,3.11),(-2.68,3.22)),((-3.0,2.8),(-2.95,2.90)),((-3.17,2.4),(-3.12,2.35)),((-3.0,3.27),(-2.95,3.41)),((-3.42,3.13),(-3.42,3.27)),((-3.74,2.97),(-3.78,3.24)),((-2.97,3.66),(-2.95,3.77)),((-3.44,3.88),(-3.52,3.96)),((-3.66,4.13),(-3.76,4.28)),((-2.57,3.98),(-2.54,4.17)),((-2.75,4.33),(-2.80,4.46)),((-2.85,4.60),(-2.92,4.82)),((-1.58,4.16),(-1.57,4.28)),((-1.65,4.72),(-1.72,5.0)),((-.62,4.18),(-.70,4.25)),((-.57,4.62),(-.62,4.86)),((.20,4.08),(.19,4.18)),((.27,4.47),(.265,4.76)),((.92,3.90),(.89,4.11)),((1.015,4.25),(1.01,4.55)),((1.41,3.78),(1.385,3.93)),((1.535,4.05),(1.55,4.31)),((2.15,3.49),(2.14,3.69)),((2.25,3.68),(2.25,3.91)),((2.797,2.81),(2.82,2.88))):
 for x in((0,) if a[0]>2 else (-.33,0,.33)):at((x,a[1],a[0]),(x,b[1],b[0]))
# trunk, neck and head stay, the rump comes up a little under the tail
for z,y,d in((-1.9,3.0,.10),(-1.2,2.75,.05),(-.4,2.6,.04),(.4,2.75,.02),(1.2,2.9,0),(2.0,2.6,0),(2.6,2.6,0),(3.3,2.4,0),(4.0,1.85,0),(3.65,1.3,0),(2.7,1.75,0),(1.9,1.75,0),(.6,1.5,0),(-.3,1.55,.02),(-1.0,2.0,.04)):at((0,y,z),(0,y+d,z))
for s in(1,-1):
 for x,y,z in((.45,2.3,2.7),(.35,1.9,3.2),(.85,2.45,1.2),(.75,2.2,.3),(.6,2.2,-.5)):at((x*s,y,z),(x*s,y,z))
 # forelegs: arm, elbow, wrist, heel, points of the claws (they end .08 m further forward than the old ones, and wider)
 for a,b in(((.75,2.10,1.50),(.73,2.13,1.42)),((.85,1.64,1.08),(.79,1.70,1.02)),((.71,.58,1.77),(.64,.57,1.53)),((.70,.0,1.53),(.65,.0,1.42)),((.42,.0,2.33),(.385,.0,2.13)),((.59,.0,2.49),(.55,.0,2.28)),((.80,.0,2.47),(.75,.0,2.24)),((.977,.0,2.26),(.915,.0,2.05)),((.70,.35,2.05),(.65,.34,1.84))):at((a[0]*s,*a[1:]),(b[0]*s,*b[1:]))
# hind legs: hip, knee, hock, ankle, heel, claws. Left stands behind, right before
for s,L in((1,(((.62,2.6,-1.90),(.60,2.66,-2.0)),((.66,1.63,-2.0),(.65,1.67,-2.27)),((.68,1.16,-2.94),(.67,1.16,-3.17)),((.70,.36,-2.99),(.70,.35,-3.30)),((.73,0,-3.19),(.72,0,-3.50)),((.426,0,-2.33),(.43,0,-2.89)),((.613,0,-2.22),(.60,0,-2.78)),((.856,0,-2.21),(.82,0,-2.76)),((1.025,0,-2.35),(.97,0,-2.88)))),
 (-1,(((.62,2.6,-1.87),(.60,2.66,-1.92)),((.62,1.60,-1.45),(.645,1.62,-1.62)),((.57,1.07,-2.24),(.64,1.08,-2.20)),((.61,.33,-1.86),(.68,.32,-1.85)),((.64,0,-2.07),(.70,0,-2.04)),((.334,0,-1.21),(.42,0,-1.36)),((.52,0,-1.11),(.59,0,-1.22)),((.759,0,-1.10),(.80,0,-1.18)),((.933,0,-1.24),(.95,0,-1.27))))):
 for a,b in L:at((a[0]*s,*a[1:]),(b[0]*s,*b[1:]))
A,B=np.array(A,'f8'),np.array(B,'f8');k,f,inv=np.unique(np.round(P*4e4).astype('i8'),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();q=P[f];t=inv[I];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
F=RBFInterpolator(A,B-A,kernel='linear',degree=1,smoothing=.004)
# smooth on a lattice first, then read from there: a million corners at once are too many, and it takes the points off the kernel
from scipy.ndimage import map_coordinates,gaussian_filter;lo,h=np.array([-1.5,-.4,-4.5]),.06;n=np.ceil((np.array([1.5,5.4,4.5])-lo)/h).astype(int)+1;g=np.stack(np.meshgrid(*[np.arange(m)*h+l for m,l in zip(n,lo)],indexing='ij'),-1);D=F(g.reshape(-1,3)).reshape(*n,3);D=np.stack([gaussian_filter(D[...,c],1.4,mode='nearest') for c in range(3)],-1)
u=((q-lo)/h).T;q2=q+np.stack([map_coordinates(D[...,c],u,order=1,mode='nearest') for c in range(3)],1);r=A+np.stack([map_coordinates(D[...,c],((A-lo)/h).T,order=1) for c in range(3)],1)-B;print('landmarks missed by at most',np.linalg.norm(r,axis=1).max().round(3),'moved at most',np.linalg.norm(q2-q,axis=1).max().round(2))
# every paw onto the ground, faded out up to the knee; sting and nose to the centimetre are left to body.js
for s,z0,z1 in((1,1.0,2.6),(-1,1.0,2.6),(1,-3.8,-2.5),(-1,-2.35,-1.0)):
 m=(q2[:,0]*s>.15)&(q2[:,2]>z0)&(q2[:,2]<z1)&(q2[:,1]<1.2);y=np.percentile(q2[m&(q2[:,1]<.3),1],1.);w=np.clip((1.15-q2[m,1])/.75,0,1);print('paw',s,z0,'stood at',round(y,3));q2[m,1]-=(y-.002)*w*w*(3-2*w)
q2=np.where(np.isfinite(q2),q2,q);v=lambda p:np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);a,b=v(q),v(q2);print('triangles turned over',int(((a*b).sum(1)<0).sum()),'box',q2.min(0).round(3),q2.max(0).round(3))
q2[inv].astype('f4').tofile(W+'fix_p.bin');np.zeros(len(P),'f4').tofile(W+'fix_mask.bin');q2.astype('f4').tofile(W+'skin_p.bin');t.astype('u4').tofile(W+'skin_i.bin')
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components;e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);c=connected_components(coo_matrix((np.ones(len(e)),e.T),shape=(len(q),)*2))[1];z=np.bincount(c);print('pieces',len(z),np.sort(z)[-5:]);d=np.sort(e,1);_,c=np.unique(d[:,0].astype('i8')*len(q)+d[:,1],return_counts=True);print('edges not of two triangles',int((c!=2).sum()))
