# How far every corner goes with every bone.   python 4_weights.py W    W/mid_q,mid_i.bin -> W/mid_w.npy (corners x bones), W/mid_a.bin (what 5_near.mjs needs to keep the joints), W/bones.json
# As for the runner: trunk, tail and neck are one line, every limb another; what surely belongs to a line is fixed, between them it spreads over the skin like warmth. The sail goes with its own rays from a hand's breadth above the back.
import sys,json,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *
from scipy.sparse import coo_matrix,diags;from scipy.sparse.linalg import splu;from scipy.sparse.csgraph import connected_components
W=sys.argv[1]+'/';p=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3).astype('f8');t=np.fromfile(W+'mid_i.bin','u4').reshape(-1,3);n=len(p);x,y,z=p.T;K={k:i for i,k in enumerate(NAMES)};G=np.zeros((n,len(NAMES)));fix=np.zeros(n,bool);ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
def steps(s,at,wide):# along a line each bone hands over to the next round the joint
 M=np.zeros((len(s),len(at)+1));up=np.ones(len(s))
 for i in range(len(at),0,-1):c=ss((s-at[i-1]+wide[i-1])/(2*wide[i-1]));M[:,i]=up*c;up=up*(1-c)
 M[:,0]=up;return M
def along(q,names,end,wide):
 J=np.array([AT[k] for k in names]+[end],'f8');L=np.linalg.norm(np.diff(J,axis=0),axis=1);S=np.r_[0,np.cumsum(L)];best=np.full(len(q),9.);s=np.zeros(len(q))
 for i in range(len(L)):
  d=J[i+1]-J[i];h=np.clip(((q-J[i])@d)/(d@d),0,1);r=np.linalg.norm(q-J[i]-h[:,None]*d,axis=1);w=r<best;best[w]=r[w];s[w]=S[i]+h[w]*L[i]
 return steps(s,S[1:-1],wide),best
def give(m,names,M):
 G[m]=0;fix[m]=True
 for i,k in enumerate(names):G[m,K[k]]+=M[m,i]
# ---- trunk by its length: it lies level, so where a corner is along z says which bone it goes with
sp=['Hips','Spine','Spine1','Spine2','Spine3','Neck','Neck1','Neck2','Head'];A1=steps(z,[AT[k][2] for k in sp[1:]],[.16,.17,.16,.16,.14,.11,.10,.09]);tl=['Hips']+[f'Tail{i+1}' for i in range(8)];A2=steps(-z,[-AT[k][2] for k in tl[1:]],[.16]+[.14]*7)
T=np.zeros((n,len(NAMES)));fr=z>-.32
for i,k in enumerate(sp):T[fr,K[k]]=A1[fr,i]
for i,k in enumerate(tl):T[~fr,K[k]]=A2[~fr,i]
seed=(z<-.74)|((z>.12)&(z<np.where((abs(x)>.22)&(y<1.2),.58,.72)))|(z>1.52)|(y>1.36)|(abs(x)<.13);head=z>1.86;seed&=~head
# ---- head and jaw
def piece(m,at):
 e=np.r_[t[:,[0,1]],t[:,[1,2]]];e=e[m[e].all(1)];l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),False)[1];r=np.where(m)[0];return m&(l==l[r[np.linalg.norm(p[r]-at,axis=1).argmin()]])
fr=z>2.24;skull=piece(fr,(0,1.38,2.5));jaw_=piece(fr,(0,.76,2.75));print('skull',skull.sum(),'jaw',jaw_.sum(),'left over',(fr&~skull&~jaw_).sum());assert not (skull&jaw_).any()
low=jaw_|(head&(z>2.02)&(y<1.09))|(head&(z>2.12)&(z<=2.24)&(y<1.16));up=skull|(head&(y>1.29)&(z>1.92))
G[seed]=T[seed];fix|=seed
for m,k in((up,'Head'),(low,'Jaw')):G[m]=0;G[m,K[k]]=1;fix|=m
# ---- limbs
for s,k in(('Left',1),('Right',-1)):
 X=x*k;leg=[s+q for q in('UpLeg','Leg','Foot','ToeBase')];M,_=along(p,leg,(.375*k,.03,-.06),[.13,.09,.05]);give(((X>.15)|((X>.02)&(y<.5)))&(z>-.75)&(z<.10)&((y<.66)|((X>.41)&(y<.92)&(z<-.10))),leg,M)
 ar=[s+q for q in('Arm','ForeArm','Hand','Fingers')];M,_=along(p,ar,(.355*k,.03,1.55),[.13,.09,.05]);give(((X>.13)|((X>.02)&(y<.5)))&(z>.80)&(z<1.70)&(((y<.60))|((X>.41)&(y<.84)&(z>.98)&(z<1.32))),ar,M)
 m=(X>.24)&(y>1.04)&(y<1.24)&(z>1.0)&(z<1.32)&~fix;G[m]=0;G[m,K[s+'Shoulder']]=.6;G[m,K[s+'Arm']]=.2;G[m,K['Spine3']]=.2;fix[m]=True
print('fixed',fix.mean().round(3))
# ---- spread
e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);w=1/np.maximum(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1),1e-3);A=coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();L=(diags(np.asarray(A.sum(1)).ravel())-A).tocsr();I=np.where(~fix)[0];R=np.where(fix)[0]
lu=splu((L[I][:,I]+diags(np.full(len(I),1e-6))).tocsc());rhs=-(L[I][:,R]@G[R]);M=G.copy();M[I]=np.stack([lu.solve(rhs[:,k]) if abs(rhs[:,k]).any() else np.zeros(len(I)) for k in range(len(NAMES))],1);M=np.clip(M,0,1);M/=M.sum(1,keepdims=True)
soft=np.where(z>1.86,np.clip((2.22-z)/.08,0,1),1.)*np.clip((y-.08)/.10,.15,1);Q=diags(1/np.asarray(A.sum(1)).ravel())@A
for _ in range(90):M+=(.6*soft)[:,None]*(Q@M-M)
# ---- the belly breathes: one bone to be scaled takes a part of the flanks, nothing of the back
f=np.exp(-((z-.45)/.42)**4)*np.clip((1.22-y)/.22,0,1)*.5
for k in('Spine','Spine1','Spine2','Spine3'):q=M[:,K[k]]*f;M[:,K['Breath']]+=q;M[:,K[k]]-=q
# ---- the sail: from the ridge of the back upward it belongs to the ray it stands on
sys.path.insert(0,os.path.dirname(__file__));import importlib;BASE=importlib.import_module('2_fit').BASE;h=y-np.interp(z,np.array(BASE[0])+.16,BASE[1]);u=ss((h-.0)/.16)*(abs(x)<.12)*ss((z+.55)/.2)*ss((1.55-z)/.2);sz=[AT[f'Sail{i+1}'][2] for i in range(6)];# straight from ray to ray: bends without steps
lay=np.stack([np.interp(z,sz[::-1],np.eye(6)[5-i]) for i in range(6)],1);M*=(1-u)[:,None]
for i in range(6):M[:,K[f'Sail{i+1}']]+=u*lay[:,i]
o=np.argsort(-M,1);np.put_along_axis(M,o[:,4:],0,1);M[M<.015]=0;M/=M.sum(1,keepdims=True);np.save(W+'mid_w.npy',M.astype('f4'));d=abs(M[e[:,0]]-M[e[:,1]]).max(1);o=np.argsort(-d)[:4000:400];print('steepest edges',[(d[j].round(2),p[e[j,0]].round(2).tolist(),NAMES[M[e[j,0]].argmax()],NAMES[M[e[j,1]].argmax()]) for j in o],(d>.3).sum(),{k:round(float(M[:,i].sum())) for k,i in K.items()})
(M@np.random.RandomState(3).randn(M.shape[1],10)).astype('f4').tofile(W+'mid_a.bin');json.dump([[k,q,list(map(float,v))] for k,q,v in B],open(W+'bones.json','w'))
