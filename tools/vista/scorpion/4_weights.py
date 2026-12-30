# How far every corner goes with every bone. What surely belongs to one bone is fixed, and between that it spreads over the skin like warmth; over the black plates it spreads forty times as easily, so that a plate moves as one stiff piece and the skin between them does the bending.
#   python 4_weights.py W        W/mid_p,i,from.bin, high_uv, color.png -> W/mid_w.npy (corners x bones), W/mid_dark.npy
import sys,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *
from scipy.sparse import coo_matrix,diags;from scipy.sparse.linalg import splu;from scipy.spatial import cKDTree;from PIL import Image;Image.MAX_IMAGE_PIXELS=None
W=sys.argv[1]+'/';p=np.fromfile(W+'mid_p.bin','f4').reshape(-1,3).astype('f8');t=np.fromfile(W+'mid_i.bin','u4').reshape(-1,3);n=len(p);x,y,z=p.T
hp=np.fromfile(W+'fix_p.bin','f4').reshape(-1,3);uv=np.fromfile(W+'high_uv.bin','f4').reshape(-1,2)[cKDTree(hp).query(p)[1]];im=np.asarray(Image.open(W+'color.png').convert('RGB').reduce(4)).astype('f4')/255;H=im.shape[0];c=im[np.clip((uv[:,1]*H).astype(int),0,H-1),np.clip((uv[:,0]*H).astype(int),0,H-1)];lum=c@[.3,.59,.11];warm=c[:,0]-c[:,2];dark=np.clip((.36-lum)/.10,0,1)*np.clip((.14-warm)/.06,0,1);np.save(W+'mid_dark.npy',dark)
K={k:i for i,k in enumerate(NAMES)};fix=np.full(n,-1)
# ---- body: capsules
C=[]
def cap(k,a,b_,r):C.append((K[k],np.array(a,'f8'),np.array(b_,'f8'),r))
J=lambda k:B[k][1]
cap('Hips',(0,2.75,-1.75),(0,2.72,-2.4),.34);cap('Hips',(0,2.3,-1.75),(0,2.35,-2.3),.22);cap('Spine',(0,2.6,-.9),(0,2.62,-1.4),.32);cap('Spine1',(0,2.35,-.05),(0,2.45,-.65),.5);cap('Spine1',(0,2.95,-.05),(0,2.85,-.65),.1);cap('Spine2',(0,2.3,.15),(0,2.3,1.05),.5);cap('Spine2',(0,3.0,.1),(0,3.1,1.15),.15)
cap('Spine2',(0,1.85,.35),(0,1.85,1.25),.42);cap('Spine1',(0,1.95,-.1),(0,2.15,-.65),.45);cap('Neck',(0,2.1,1.5),(0,2.1,1.72),.36);cap('Neck',(0,2.52,1.42),(0,2.45,1.72),.33);cap('Neck1',(0,2.44,1.9),(0,2.38,2.18),.3);cap('Neck2',(0,2.36,2.33),(0,2.36,2.6),.28);cap('Head',(0,2.33,2.78),(0,2.05,3.8),.28)
for s,k in(('Left',1),('Right',-1)):
 e=J(s+'Ear');cap(s+'Ear',e+np.array([.18*k,.04,-.10]),(.66*k,2.74,2.40),.06)
 a,f,h=J(s+'Arm'),J(s+'ForeArm'),J(s+'Hand');cap(s+'Shoulder',J(s+'Shoulder')+[.04*k,-.08,.03],a+(J(s+'Shoulder')-a)*.35,.17);cap(s+'Arm',a+(f-a)*.2,a+(f-a)*.75,.24);cap(s+'ForeArm',f+(h-f)*.12,f+(h-f)*.9,.2);cap(s+'Hand',h+[0,-.08,.04],(.56*k,.2,1.68),.17)
 u,l,o,g=(J(s+q) for q in('UpLeg','Leg','Foot','ToeBase'));cap(s+'UpLeg',u+(l-u)*.12,u+(l-u)*.85,.34);cap(s+'Leg',l+(o-l)*.22,l+(o-l)*.88,.17);cap(s+'Foot',o+(g-o)*.12,o+(g-o)*.85,.13);cap(s+'ToeBase',g+[0,-.12,.04],g+[0,-.18,.12],.17)
 for w_ in('Finger','Toe'):
  for i,(tx,tz) in enumerate(TIPS[s+w_]):q=J(s+f'{w_}{i+1}');cap(s+f'{w_}{i+1}',q+(np.array([tx,.1,tz])-q)*.25,(tx,.05,tz),.075)
D=np.empty((n,len(C)))
for i,(k,a,q,r) in enumerate(C):
 d=q-a;h=np.clip(((p-a)@d)/(d@d),0,1);D[:,i]=np.linalg.norm(p-a-h[:,None]*d,axis=1)-r
kk=np.array([c[0] for c in C]);dist=np.full((n,len(NAMES)),9.)
for i in range(len(C)):dist[:,kk[i]]=np.minimum(dist[:,kk[i]],D[:,i])
# a leg is on its own side, a toe low, an ear on the head
for k,i in K.items():
 if k[:4]=='Left':dist[x<.1,i]=9
 if k[:5]=='Right':dist[x>-.1,i]=9
 if 'Toe' in k or 'Finger' in k:dist[y>(.62 if 'Base' in k else .42),i]=9
o=np.argsort(dist,1)[:,:2];gap=np.take_along_axis(dist,o,1);MAR=np.full(len(NAMES),.13);MAR[[K[s+q] for s in('Left','Right') for q in('UpLeg','Shoulder','Arm')]]=.24
for k,i in K.items():
 if 'Finger' in k or k[-1].isdigit() and 'Toe' in k:MAR[i]=.045
 elif 'Hand' in k or 'ToeBase' in k or k.endswith('Foot') or 'Ear' in k:MAR[i]=.07
sure=(gap[:,1]-gap[:,0])>np.minimum(MAR[o[:,0]],np.maximum(MAR[o[:,1]],.045));fix[sure]=o[sure,0]
# ---- jaw: what lies under the lower lip is jaw, over the upper lip head; teeth and gums hang on what they grow from
m=(y>1.45)&(z>1.45)&(z<=2.78)&((abs(x)<.30)|((z>1.75)&(abs(x)<.45))|(z>2.05))&(fix!=K['LeftEar'])&(fix!=K['RightEar'])&~((y>2.36)&(abs(x)>.40));u=z+.2*(y-2.4);fix[m&(y<3.3)]=-1
for k,a,b_ in(('Neck',1.52,1.70),('Neck1',1.92,2.13),('Neck2',2.36,2.56)):fix[m&(y<3.3)&(u>a)&(u<b_)]=K[k]
m=(z>2.78)&(y<2.8);fix[m&(fix!=K['LeftEar'])&(fix!=K['RightEar'])]=-1;up=np.interp(z,[3.15,3.4,3.8,4.0],[1.96,1.90,1.80,1.76]);lo=np.interp(z,[3.0,3.15,3.62,3.8],[1.72,1.66,1.36,1.33])
# the mouth stands open in the sculpture: over the upper gums is head, under the lower gums jaw. The teeth stand free and hang on what they grow from, the corner of the mouth stretches
fix[m&(z<=3.15)&(y>2.26)&(fix==-1)]=K['Head'];fix[m&(z>3.15)&(y>up)]=K['Head'];fix[(z>3.0)&(z<4.2)&(y<lo)&(y>1.1)&(abs(x)<.45)]=K['Jaw']
# ---- tail: ring by ring
tail=np.zeros(n,bool);seg=np.full(n,-1);near=np.full(n,9.);q=np.stack([z,y],1);side=[]
def sd(g):# distance to the groove, positive on the side of the sting
 g=np.array(g);best=np.full(n,9.);sg=np.zeros(n)
 for a,b_ in zip(g[:-1],g[1:]):
  d=b_-a;h=np.clip(((q-a)@d)/(d@d),0,1);v=q-a-h[:,None]*d;l=np.hypot(*v.T);s=np.sign(d[0]*(q[:,1]-a[1])-d[1]*(q[:,0]-a[0]));w=l<best;best[w]=l[w];sg[w]=s[w]
 return best*sg
S=[sd(g) for g in GROOVE];flip=[]
for i,g in enumerate(GROOVE):# which side is outward: look where the next ring is
 nx=np.array(GROOVE[i+1]).mean(0) if i<10 else np.array([2.2,3.8]);j=np.hypot(*(q-nx).T).argmin();flip.append(np.sign(S[i][j]));S[i]=S[i]*flip[-1]
zone=((z<-2.3)&(y>2.0))|(y>3.55)|((z>1.3)&(z<3)&(y>np.interp(z,[1.3,2.2,2.6,2.86],[3.7,3.5,2.95,2.8])))
zone&=~((dark<.35)&(y<2.95)&(z>-2.95));zone&=~((z>-2.36)&(y<3.5));zone&=~((y<3.7)&(z<1.6)&(z>-2.2));cur=np.zeros(n,int)
order=np.full(n,-1)
# walk along the bow: the middle line cut at the grooves tells which grooves are near; a corner is judged only by those
mid=np.array([J('Hips' if 0 else f'Tail{i+1}')[[2,1]] for i in range(10)]+[J('Sting')[[2,1]],J('StingTip')[[2,1]],[2.82,2.88]]);cent=(mid[:-1]+mid[1:])/2;cent[0]=(-2.75,2.8);cent[2]=(-3.45,3.45);cent[3]=(-3.6,3.85)
g0=np.hypot(q[:,None,0]-cent[None,:,0],q[:,None,1]-cent[None,:,1]).argmin(1);ring=np.minimum(g0,10)
for _ in range(3):
 for i in range(11):
  a=(ring==i)&(S[i]<0);ring[a]=i-1
  if i<10:a=(ring==i)&(S[i+1]>0);ring[a]=i+1
inside=zone&(ring>=0);TN=[f'Tail{i+1}' for i in range(10)]+['Sting'];fix[zone]=-1
for i in range(11):
 m=inside&(ring==i);d0=S[i][m]>(.13 if i==0 else .035 if i>7 else .05);d1=S[i+1][m]<-(.035 if i>6 else .05) if i<10 else np.ones(m.sum(),bool);w=np.where(m)[0][d0&d1];fix[w]=K[TN[i]]
m=inside&(ring==10);fix[m&(z>1.95)]=-1;fix[m&(z>2.4)]=K['StingTip'];m=zone&(ring<0);fix[m&(S[0]<-.14)&(y>2.5)]=K['Hips']
print('fixed',(fix>=0).mean().round(3),{k:int((fix==i).sum()) for k,i in K.items()})
# ---- spread
e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);w=1/np.maximum(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1),1e-3);w*=1+39*np.minimum(dark[e[:,0]],dark[e[:,1]])*(~(zone[e[:,0]]))
A=coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();L=(diags(np.asarray(A.sum(1)).ravel())-A).tocsr();F=np.where(fix<0)[0];R=np.where(fix>=0)[0];G=np.zeros((len(R),len(NAMES)));G[np.arange(len(R)),fix[R]]=1
lu=splu((L[F][:,F]+diags(np.full(len(F),1e-5))).tocsc());M=np.zeros((n,len(NAMES)));M[R]=G;rhs=-(L[F][:,R]@G);M[F]=np.stack([lu.solve(rhs[:,k]) if abs(rhs[:,k]).any() else np.zeros(len(F)) for k in range(len(NAMES))],1);M=np.clip(M,0,1);M/=M.sum(1,keepdims=True)
# nowhere from one bone to the next within a finger's breadth, but in the mouth, between the toes and in the grooves of the tail
soft=np.clip((3.02-z)/.1,0,1)*np.clip((y-.30)/.15,0,1)*np.where(zone&(ring>=0),.15,1)
Q=diags(1/np.asarray(A.sum(1)).ravel())@A
for _ in range(22):M+=(.6*soft)[:,None]*(Q@M-M)
# ease in and out of a joint instead of straight across it
M=M**1.35;M/=M.sum(1,keepdims=True)
# breath: the flanks between spine and breastbone can be pushed out by one bone (scale it), nothing on the back
f=np.exp(-((z-.15)/.62)**4)*np.clip((2.72-y)/.3,0,1)*np.clip((y-1.5)/.2,0,1)*.6;own=M[:,K['Spine1']]+M[:,K['Spine2']];M[:,K['Breath']]+=f*own;M[:,K['Spine1']]*=1-f;M[:,K['Spine2']]*=1-f
o=np.argsort(-M,1);np.put_along_axis(M,o[:,4:],0,1);M[M<.02]=0;M/=M.sum(1,keepdims=True);np.save(W+'mid_w.npy',M.astype('f4'));d=abs(M[e[:,0]]-M[e[:,1]]).max(1);print('steepest edges',np.sort(d)[-8:].round(2),'steeper than .5:',(d>.5).sum())
# twelve numbers a corner in which bones that differ stay apart: 5_near.mjs keeps the joints with them
(M@np.random.RandomState(3).randn(M.shape[1],12)).astype('f4').tofile(W+'mid_a.bin')
