# How far every corner goes with every bone.   python 4_weights.py W    W/mid_q,mid_i.bin -> W/mid_w.npy (corners x bones), W/mid_a.bin (what 5_near.mjs needs to keep the joints), W/bones.json
# As the runner's: trunk, tail and neck are one line, every limb another; what surely belongs to a line is fixed, between (hip, armpit, corner of the mouth) it spreads over the skin like warmth.
import sys,json,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *
from scipy.sparse import coo_matrix,diags;from scipy.sparse.linalg import splu;from scipy.sparse.csgraph import connected_components
W=sys.argv[1]+'/';p=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3).astype('f8');t=np.fromfile(W+'mid_i.bin','u4').reshape(-1,3);n=len(p);x,y,z=p.T;ax=abs(x);K={k:i for i,k in enumerate(NAMES)};G=np.zeros((n,len(NAMES)));fix=np.zeros(n,bool);ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
def along(q,names,end,wide):
 J=np.array([AT[k] for k in names]+[end],'f8');L=np.linalg.norm(np.diff(J,axis=0),axis=1);S=np.r_[0,np.cumsum(L)];best=np.full(len(q),99.);s=np.zeros(len(q))
 for i in range(len(L)):
  d=J[i+1]-J[i];h=np.clip(((q-J[i])@d)/(d@d),0 if i else -9,1 if i<len(L)-1 else 9);r=np.linalg.norm(q-J[i]-h[:,None]*d,axis=1);w=r<best;best[w]=r[w];s[w]=S[i]+h[w]*L[i]
 M=np.zeros((len(q),len(names)));up=np.ones(len(q))
 for i in range(len(names)-1,0,-1):w=wide[i-1];c=ss((s-S[i]+w)/(2*w));M[:,i]=up*c;up=up*(1-c)
 M[:,0]=up;return M,best
def put(m,names,M):
 G[m]=0;fix[m]=True
 for i,k in enumerate(names):G[m,K[k]]=M[m,i]
def one(m,**s):
 G[m]=0;fix[m]=True
 for k,v in s.items():G[m,K[k]]=v
# ---- trunk
sp=['Hips','Spine','Spine1','Spine2','Spine3','Spine4','Spine5','Neck','Neck1','Neck2','Neck3','Head'];A1,_=along(p,sp,(0,3.9,6.0),[.30,.30,.30,.30,.30,.30,.28,.24,.22,.22,.20]);tl=['Hips']+[f'Tail{i+1}' for i in range(12)];A2,_=along(p,tl,(0,2.87,-5.98),[.36,.34]+[.31]*10)
T=np.zeros((n,len(NAMES)));fr=z>.08
for i,k in enumerate(sp):T[fr,K[k]]=A1[fr,i]
for i,k in enumerate(tl):T[~fr,K[k]]=A2[~fr,i]
seed=(z<-1.55)|((z<-1.15)&(y>3.3))|(z>1.50)|(y>4.22)|((ax<np.where((z<.35)&(z>-1.0)&(y<3),.14,.30))&(y>1.7))|((ax<.42)&(y>1.7)&(z>.95))
arm=(z>2.30)&(z<3.02)&(ax>.52)&(y<3.18);seed&=~arm;head=z>3.72;seed&=~head
# ---- head and jaw
def piece(m,at):
 e=np.r_[t[:,[0,1]],t[:,[1,2]]];e=e[m[e].all(1)];l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),False)[1];r=np.where(m)[0];return m&(l==l[r[np.linalg.norm(p[r]-at,axis=1).argmin()]])
fr=z>4.74;skull=piece(fr,(0,3.75,5.99));jaw_=piece(fr,(0,2.60,5.65));tongue=piece(z>4.70,(0,3.02,5.40));print('skull, jaw, tongue',skull.sum(),jaw_.sum(),tongue.sum(),'both',(skull&jaw_).sum(),(tongue&jaw_).sum(),(tongue&skull).sum())
if (tongue&jaw_).any():# grown to the floor of the mouth: it is what stands above it
 line=np.interp(z,[4.7,5.0,5.2,5.45],[3.22,3.03,2.92,2.90]);tongue=(jaw_|tongue)&(ax<np.interp(z,[4.7,5.1,5.42],[.20,.15,.07]))&(y>line)
seed&=~head;m=head&(y>3.70)&(z<4.05);one(np.zeros(n,bool));G[m]=T[m];fix|=m
up=skull|(head&(z>=4.05)&(y>3.655))|((z>4.05)&(y>3.62+.0*z)&(ax>.35));low=(jaw_&~skull)|tongue|((z>3.93)&(z<4.80)&(y<3.545-.72*(z-4.0))&(ax>.22))|((z>4.0)&(z<4.8)&(y<3.05))
low&=~up;one(up,Head=1);one(low,Jaw=1)
c,c2=ss((z-4.62)/.26),ss((z-4.98)/.26);G[tongue]=0;G[tongue,K['Jaw']]=(1-c)[tongue];G[tongue,K['Tongue']]=(c*(1-c2))[tongue];G[tongue,K['Tongue1']]=(c*c2)[tongue]
nk=(z>3.40)&(z<3.62)&(y<3.70);seed|=(z<=3.62)&(z>3.0)&~arm;G[seed]=T[seed];fix|=seed
# ---- limbs
for s,k in(('Left',1),('Right',-1)):
 side=x*k>.12;leg=[s+q for q in('UpLeg','Leg','Foot')];M,_=along(p,leg,(.78*k,.10,-.10),[.34,.24]);u=(3.30-y)/1.32
 # the front of the knee and the back of the hock turn over a longer way than the hollow behind and before them
 m=side&(z<1.25)&(z>-.95)&(((y<2.45)&(ax>.62)&(z>-.30)&(z<.80))|(y<1.72)|((y<2.85)&(ax>1.08)&(z<.60)&(z>-.15))|((y<2.05)&(ax>.46)&(z<.7)));put(m,leg,M)
 toe=ss((z+.10)/.34)*(1-ss((y-.36)/.40));m=side&(y<.80)&(z>-.12);G[m]*=(1-toe[m])[:,None];G[m,K[s+'ToeBase']]+=toe[m]
 J=[[AT[f'{s}Toe{q}'],AT[f'{s}Toe{q}End'],e] for q,e in((1,(.28*k,.03,.85)),(2,(.74*k,.03,1.36)),(3,(1.20*k,.03,1.0)))];D=[]
 for a,b_,e in J:
  dd=np.full(n,9.)
  for u0,u1 in((a,b_),(b_,np.array(e))):d=(u1-u0)*[1,0,1];h=np.clip(((p-u0)*[1,0,1])@d/(d@d),0,1.2);dd=np.minimum(dd,np.linalg.norm((p-u0-h[:,None]*d)*[1,0,1],axis=1))
  D.append(dd)
 near=np.argmin(np.stack(D,1),1)
 for q in range(3):
  a,b_,e=J[q];a=np.array(a);b_=np.array(b_);d1=(b_-a)*[1,0,1];l1=np.linalg.norm(d1);u1=((p-a)*[1,0,1])@d1/l1;m=side&(y<.72)&(near==q)&(z>.0);c=ss((u1+.09)/.24)*(1-ss((y-.42)/.25));c2=ss((u1-l1+.10)/.20);G[m]*=(1-c[m])[:,None];G[m,K[f'{s}Toe{q+1}']]+=(c*(1-c2))[m];G[m,K[f'{s}Toe{q+1}End']]+=(c*c2)[m]
 ar=[s+q for q in('Arm','ForeArm','Hand')];M,d=along(p,ar,(.73*k,1.9,2.88),[.13,.09]);m=arm&(x*k>0)&((y<2.60)|((y<2.76)&(ax>.80))|((y<2.70)&(ax>.70)&(z>2.42)&(z<2.80)));put(m,ar,M)
 m=side&(ax<1.1)&(z>2.6)&(z<3.05)&(y<2.24)
 for q in(1,2):f=m&((ax<.725) if q==1 else (ax>=.725));c=ss((2.20-y)/.13);G[f]*=(1-c[f])[:,None];G[f,K[f'{s}Finger{q}']]+=c[f]
 m=side&(np.linalg.norm(p-(AT[s+'Arm']+[.03*k,.12,0]),axis=1)<.13)&~fix;one(m,**{s+'Shoulder':.7,'Spine5':.3})
print('fixed',fix.mean().round(3))
# ---- spread
e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);w=1/np.maximum(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1),2e-3);A=coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();L=(diags(np.asarray(A.sum(1)).ravel())-A).tocsr();F=np.where(~fix)[0];R=np.where(fix)[0]
lu=splu((L[F][:,F]+diags(np.full(len(F),1e-6))).tocsc());rhs=-(L[F][:,R]@G[R]);M=G.copy();M[F]=np.stack([lu.solve(rhs[:,k]) if abs(rhs[:,k]).any() else np.zeros(len(F)) for k in range(len(NAMES))],1);M=np.clip(M,0,1);M/=M.sum(1,keepdims=True)
# no hard borders, but between the lips, on the tongue and between the toes
soft=np.where((z>4.0)&(y>2.3),np.clip((4.30-z)/.25,0,1),1.)*np.clip((y-.10)/.4,.12,1)*np.where((z>2.5)&(y<2.3)&(ax>.5),.15,1);Q=diags(1/np.asarray(A.sum(1)).ravel())@A
for _ in range(260):M+=(.6*soft)[:,None]*(Q@M-M)
# the belly hangs and swings, the flanks breathe, and the hide round the spears goes stiffly with one bone, so that no shaft ever slides in its wound
trunk=[K[k] for k in('Hips','Spine','Spine1','Spine2','Spine3','Spine4','Spine5')]
def take(name,f):own=M[:,trunk].sum(1);M[:,K[name]]+=f*own;M[:,trunk]*=(1-f)[:,None]
take('Belly',np.exp(-((z-1.0)/.80)**4)*ss((2.95-y)/.70)*.60)
take('Breath',np.exp(-((z-1.72)/.52)**4)*ss((4.10-y)/.45)*.50)
f=np.zeros(n)
for q,_ in [*SPEARS.values(),STAPLE]:
 r=np.where(x<-.6)[0];c=p[r[np.linalg.norm(p[r]-q,axis=1).argmin()]];f=np.maximum(f,1-ss((np.linalg.norm(p-c,axis=1)-.17)/.34))
M*=(1-f)[:,None];M[:,K['Flank']]+=f
# four bones a corner are what the game bends with. What the fifth has is taken off everybody first: so nobody drops out with a jump
M=np.maximum(M-np.sort(M,1)[:,-5:-4],0);M/=M.sum(1,keepdims=True);o=np.argsort(-M,1);np.put_along_axis(M,o[:,4:],0,1);M[M<.012]=0;M/=M.sum(1,keepdims=True);np.save(W+'mid_w.npy',M.astype('f4'));d=abs(M[e[:,0]]-M[e[:,1]]).max(1);print('steepest edges',np.sort(d)[-6:].round(2),{k:round(float(M[:,i].sum())) for k,i in K.items()})
(M@np.random.RandomState(3).randn(M.shape[1],10)).astype('f4').tofile(W+'mid_a.bin');json.dump([[k,q,list(map(float,v))] for k,q,v in B],open(W+'bones.json','w'))
