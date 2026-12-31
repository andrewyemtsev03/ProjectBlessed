# How far every corner goes with every bone.   python 4_weights.py W    W/mid_q,mid_i.bin -> W/mid_w.npy (corners x bones), W/mid_a.bin (what 5_near.mjs needs to keep the joints), W/bones.json
# Trunk, tail and neck are one line, every leg and arm another; along a line one bone hands over to the next softly. What surely belongs to a line is fixed, between (hip, armpit, corner of the mouth) it spreads over the skin like warmth.
import sys,json,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *
from scipy.sparse import coo_matrix,diags;from scipy.sparse.linalg import splu
W=sys.argv[1]+'/';p=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3).astype('f8');t=np.fromfile(W+'mid_i.bin','u4').reshape(-1,3);n=len(p);x,y,z=p.T;K={k:i for i,k in enumerate(NAMES)};G=np.zeros((n,len(NAMES)));fix=np.zeros(n,bool);ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
def along(q,names,end,wide,own=None):
 # which part of a broken line is nearest, and from it how much each bone has
 J=np.array([AT[k] for k in names]+[end],'f8');L=np.linalg.norm(np.diff(J,axis=0),axis=1);S=np.r_[0,np.cumsum(L)];best=np.full(len(q),9.);s=np.zeros(len(q))
 for i in range(len(L)):
  d=J[i+1]-J[i];h=np.clip(((q-J[i])@d)/(d@d),0,1);r=np.linalg.norm(q-J[i]-h[:,None]*d,axis=1);w=r<best;best[w]=r[w];s[w]=S[i]+h[w]*L[i]
 M=np.zeros((len(q),len(names)));up=np.ones(len(q))
 for i in range(len(names)-1,0,-1):w=wide[i-1];c=ss((s-S[i]+w)/(2*w));M[:,i]=up*c;up=up*(1-c)# from the far end: whoever is past a joint belongs to what follows it
 M[:,0]=up;return M,best
def put(m,names,M):
 r=np.where(m)[0];G[r]=0;fix[r]=True
 for i,k in enumerate(names):G[r,K[k]]+=M[i] if np.ndim(M[i])==0 else M[r,i] if False else M[:,i][m]
# ---- trunk: a line from the tip of the tail to the skull. The first joint of a tail bone lies toward the body, so the line runs from the hips out for the tail and from the hips on for the rest
sp=['Hips','Spine','Spine1','Spine2','Spine3','Neck','Neck1','Neck2','Neck3','Head'];A1,_=along(p,sp,(0,.86,1.1),[.034]*4+[.045,.036,.036,.032,.024]);tl=['Hips']+[f'Tail{i+1}' for i in range(8)];A2,_=along(p,tl,(0,.647,-1.1),[.055]+[.055]*7)
T=np.zeros((n,len(NAMES)));fr=z>.17
for i,k in enumerate(sp):T[fr,K[k]]=A1[fr,i]
for i,k in enumerate(tl):T[~fr,K[k]]=A2[~fr,i]
seed=(z<.03)|(z>.30)|(y>.772)|(abs(x)<.024);arm=(z>.44)&(z<.63)&(abs(x)>.040)&(y<.735);seed&=~((z>.44)&(z<.585)&(abs(x)>.046)&(y<.73))
# ---- head and jaw
head=z>.835;seed&=~head
from scipy.sparse.csgraph import connected_components
def piece(m,at):# what hangs together with the corner nearest to a place, within m
 e=np.r_[t[:,[0,1]],t[:,[1,2]]];e=e[m[e].all(1)];l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),False)[1];r=np.where(m)[0];return m&(l==l[r[np.linalg.norm(p[r]-at,axis=1).argmin()]])
fr=z>.925;skull=piece(fr,(0,.90,1.0));tongue=piece(z>.921,(0,.782,.99));jaw_=piece(fr,(0,.735,1.05));assert not (skull&jaw_).any() and not (tongue&jaw_).any() and not (tongue&skull).any()
up=skull|(head&(y>.846)&(z>.862));low=jaw_|tongue|(head&(z>.885)&(y<.795));print('skull, jaw, tongue',skull.sum(),jaw_.sum(),tongue.sum())
G[seed]=T[seed];fix|=seed;G[up]=0;G[up,K['Head']]=1;fix|=up;G[low]=0;G[low,K['Jaw']]=1;fix|=low
c=ss((z-.918)/.045);c2=ss((z-.955)/.045);m=tongue;G[m]=0;G[m,K['Jaw']]=(1-c)[m];G[m,K['Tongue']]=(c*(1-c2))[m];G[m,K['Tongue1']]=(c*c2)[m]
nk=head&(z<.846)&(y<.80);G[nk]=T[nk];fix|=nk;nk=head&(z<.862)&(y>.846);G[nk]=T[nk];fix|=nk
# ---- limbs
for s,k in(('Left',1),('Right',-1)):
 side=x*k>.012;leg=[s+q for q in('UpLeg','Leg','Foot','ToeBase','ToeEnd')];M,_=along(p,leg,(.068*k,.012,.27),[.055,.045,.020,.020]);m=side&(z<.33)&((y<np.where(x*k<.050,.520,.545))|((y<.63)&(x*k>.088)&(z>.10)&(z<.25)))
 G[m]=0;fix[m]=True
 for i,q in enumerate(leg):G[m,K[q]]=M[m,i]
 ar=[s+q for q in('Arm','ForeArm','Hand','Fingers')];M,d=along(p,ar,(.138*k,.45,.60),[.026,.016,.012]);el=AT[s+'ForeArm'];a=AT[s+'Arm'];u=(p-a)@(el-a)/((el-a)@(el-a));m=side&(z>.43)&(z<.64)&(((u>.55)&(d<.05)&(x*k>.062))|((y<.60)&(x*k>.075)))
 G[m]=0;fix[m]=True
 for i,q in enumerate(ar):G[m,K[q]]=M[m,i]
 m=side&(np.linalg.norm(p-(AT[s+'Shoulder']+[.030*k,.012,-.004]),axis=1)<.020)&~m;G[m]=0;G[m,K[s+'Shoulder']]=.75;G[m,K['Spine3']]=.25;fix[m]=True
print('fixed',fix.mean().round(3))
# ---- spread
e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);w=1/np.maximum(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1),5e-4);A=coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();L=(diags(np.asarray(A.sum(1)).ravel())-A).tocsr();F=np.where(~fix)[0];R=np.where(fix)[0]
lu=splu((L[F][:,F]+diags(np.full(len(F),1e-6))).tocsc());rhs=-(L[F][:,R]@G[R]);M=G.copy();M[F]=np.stack([lu.solve(rhs[:,k]) if abs(rhs[:,k]).any() else np.zeros(len(F)) for k in range(len(NAMES))],1);M=np.clip(M,0,1);M/=M.sum(1,keepdims=True)
# no hard borders, but between the lips, on the tongue and at the toes
soft=np.where(y>.70,np.clip((.925-z)/.02,0,1),1.)*np.clip((y-.05)/.05,.15,1);Q=diags(1/np.asarray(A.sum(1)).ravel())@A
for _ in range(60):M+=(.6*soft)[:,None]*(Q@M-M)
# the belly breathes: one bone to be scaled takes a part of the flanks, nothing of the back
f=np.exp(-((z-.36)/.085)**4)*np.clip((.745-y)/.05,0,1)*.55*(z>.24);own=M[:,K['Spine1']]+M[:,K['Spine2']]+M[:,K['Spine3']]+M[:,K['Spine']];M[:,K['Breath']]+=f*own
for k in('Spine','Spine1','Spine2','Spine3'):M[:,K[k]]*=1-f
o=np.argsort(-M,1);np.put_along_axis(M,o[:,4:],0,1);M[M<.015]=0;M/=M.sum(1,keepdims=True);np.save(W+'mid_w.npy',M.astype('f4'));d=abs(M[e[:,0]]-M[e[:,1]]).max(1);print('steepest edges',np.sort(d)[-6:].round(2),{k:round(float(M[:,i].sum())) for k,i in K.items()})
(M@np.random.RandomState(3).randn(M.shape[1],10)).astype('f4').tofile(W+'mid_a.bin');json.dump([[k,q,list(map(float,v))] for k,q,v in B],open(W+'bones.json','w'))
