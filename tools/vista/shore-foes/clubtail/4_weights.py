# How far every corner goes with every bone.   python 4_weights.py W    W/mid_q,mid_i.bin -> W/mid_w.npy (corners x bones), W/mid_a.bin (what 5_near.mjs needs to keep the joints), W/bones.json, W/plates.npy (which spike or plate a corner belongs to)
# As the Tyrant's: what surely belongs to a bone is fixed, between it spreads over the skin like warmth. Then the armour: every spike and plate is found as a hill over the smoothed body and goes with one mean of bones, stiff; only the hide between them bends.
import sys,json,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *;from importlib import import_module
from scipy.sparse import coo_matrix,diags,identity;from scipy.sparse.linalg import splu,cg;from scipy.sparse.csgraph import connected_components
LIP=import_module('2_fit').LIP
W=sys.argv[1]+'/';p=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3).astype('f8');t=np.fromfile(W+'mid_i.bin','u4').reshape(-1,3).astype('i8');n=len(p);x,y,z=p.T;ax=abs(x);K={k:i for i,k in enumerate(NAMES)};G=np.zeros((n,len(NAMES)));fix=np.zeros(n,bool);ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
def along(q,names,end,wide):
 J=np.array([AT[k] for k in names]+[end],'f8');L=np.linalg.norm(np.diff(J,axis=0),axis=1);S=np.r_[0,np.cumsum(L)];best=np.full(len(q),99.);s=np.zeros(len(q))
 for i in range(len(L)):
  d=J[i+1]-J[i];h=np.clip(((q-J[i])@d)/(d@d),0 if i else -9,1 if i<len(L)-1 else 9);r=np.linalg.norm(q-J[i]-h[:,None]*d,axis=1);w=r<best;best[w]=r[w];s[w]=S[i]+h[w]*L[i]
 M=np.zeros((len(q),len(names)));up=np.ones(len(q))
 for i in range(len(names)-1,0,-1):w=wide[i-1];c=ss((s-S[i]+w)/(2*w));M[:,i]=up*c;up=up*(1-c)
 M[:,0]=up;return M
def put(m,names,M):
 G[m]=0;fix[m]=True
 for i,k in enumerate(names):G[m,K[k]]=M[m,i]
def one(m,**s):
 G[m]=0;fix[m]=True
 for k,v in s.items():G[m,K[k]]=v
# ---- trunk: one line, read by z alone (it is so broad that the nearest point on the line would jump)
flat=p*[0,0,1]+[0,2.0,0]
sp=['Hips','Spine','Spine1','Spine2','Spine3','Spine4','Neck','Neck1','Neck2','Head'];A1=along(flat,sp,(0,2.0,4.5),[.24,.24,.24,.24,.24,.26,.18,.14,.12]);tl=['Hips']+[f'Tail{i+1}' for i in range(11)]+['Club'];A2=along(flat,tl,(0,1.98,-4.6),[.22]+[.15]*10+[.09])
T=np.zeros((n,len(NAMES)));fr=z>-.12
for i,k in enumerate(sp):T[fr,K[k]]=A1[fr,i]
for i,k in enumerate(tl):T[~fr,K[k]]=A2[~fr,i]
legz=((z>-.66)&(z<.24))|((z>1.96)&(z<2.90));seed=(z<-.80)|(y>2.02)|((ax<.36)&(z<3.3))|((z>.42)&(z<1.80))|((z>2.95)&(z<=3.40));seed&=z<=3.40;seed&=~(legz&(ax>.36)&(y<2.02))
G[seed]=T[seed];fix|=seed
# ---- head and jaw: the cut has parted them in front of the corner of the mouth
f_=z>3.64;e=np.r_[t[:,[0,1]],t[:,[1,2]]];e=e[f_[e].all(1)];l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),False)[1];r=np.where(f_)[0];at=lambda q:l[r[np.linalg.norm(p[r]-q,axis=1).argmin()]];up=f_&(l==at((0,1.9,4.49)));jaw=f_&(l==at((0,1.58,4.33)));print('skull',up.sum(),'jaw',jaw.sum(),'both',(up&jaw).sum(),'neither',(f_&~up&~jaw).sum())
lip=np.interp(z,*LIP.T);rest=f_&~up&~jaw;up|=rest&(y>lip);jaw|=rest&(y<=lip);up|=(z>3.52)&(z<=3.64)&(y>1.90);jaw|=(z>3.54)&(z<=3.64)&(y<1.64);one(up,Head=1);one(jaw,Jaw=1)
tongue=jaw&(ax<.15)&(z>3.72)&(y>np.interp(z,[3.7,4.1,4.16,4.3],[1.66,1.70,1.655,1.67]))&(z<4.27);c=ss((z-3.76)/.22)*ss((.155-ax)/.05);G[tongue,K['Jaw']]=(1-c)[tongue];G[tongue,K['Tongue']]=c[tongue]
# ---- legs
for s,k in(('Left',1),('Right',-1)):
 for names,zc,(a,b_) in((['Arm','ForeArm','Hand'],2.38,(1.96,2.95)),(['UpLeg','Leg','Foot'],-.17,(-.70,.26))):
  nm=[s+q for q in names];M=along(p,nm,(.85*k,0,zc+.05),[.24,.13]);side=(x*k>.40)&(z>a)&(z<b_);m=side&((y<1.12)|((y<1.52)&(ax>.70)&(ax<1.05)&(abs(z-zc)<.22))|((y<1.42)&(ax>.62)));put(m,nm,M)
  toe=s+('Fingers' if names[0]=='Arm' else 'Toe');q=AT[toe][2];c=ss((z-q+.10)/.17)*(1-ss((y-.24)/.16));m&=y<.45;G[m]*=(1-c[m])[:,None];G[m,K[toe]]+=c[m]
print('fixed',fix.mean().round(3))
# ---- spread
e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);w=1/np.maximum(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1),2e-3);A=coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();L=(diags(np.asarray(A.sum(1)).ravel())-A).tocsr();F=np.where(~fix)[0];R=np.where(fix)[0]
lu=splu((L[F][:,F]+diags(np.full(len(F),1e-6))).tocsc());rhs=-(L[F][:,R]@G[R]);M=G.copy();M[F]=np.stack([lu.solve(rhs[:,k]) if abs(rhs[:,k]).any() else np.zeros(len(F)) for k in range(len(NAMES))],1);M=np.clip(M,0,1);M/=M.sum(1,keepdims=True)
soft=np.where((z>3.62)&(y<2.0),0,1.)*np.clip((3.75-z)/.2,0,1)*np.clip((y-.05)/.3,.15,1);Q=diags(1/np.asarray(A.sum(1)).ravel())@A
for _ in range(220):M+=(.6*soft)[:,None]*(Q@M-M)
trunk=[K[k] for k in('Hips','Spine','Spine1','Spine2','Spine3','Spine4')]
def take(name,f):own=M[:,trunk].sum(1);M[:,K[name]]+=f*own;M[:,trunk]*=(1-f)[:,None]
take('Belly',np.exp(-((z-1.05)/.80)**4)*ss((1.75-y)/.60)*.65);take('Breath',np.exp(-((z-1.25)/.75)**4)*ss((2.15-y)/.30)*ss((y-1.0)/.4)*.5)
for s,k in(('Left',1),('Right',-1)):take(s+'Shoulder',np.exp(-((z-2.38)/.46)**4)*ss((x*k-.45)/.35)*.55)
# ---- the armour
fn=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);ar=np.linalg.norm(fn,axis=1);Am=np.bincount(t.ravel(),np.repeat(ar,3)/6,n)+1e-9
co=np.zeros(len(t)*3);I_=[];J_=[]
for a in range(3):
 i,j,o=t[:,a],t[:,(a+1)%3],t[:,(a+2)%3];u,v=p[i]-p[o],p[j]-p[o];co[a*len(t):(a+1)*len(t)]=.5*np.clip((u*v).sum(1)/np.maximum(np.linalg.norm(np.cross(u,v),axis=1),1e-12),-.2,8);I_.append(i);J_.append(j)
I_,J_=np.concatenate(I_),np.concatenate(J_);C=coo_matrix((np.r_[co,co],(np.r_[I_,J_],np.r_[J_,I_])),shape=(n,n)).tocsr();Lc=(diags(np.asarray(C.sum(1)).ravel())-C).tocsr();lu=splu((diags(Am)+.0225*Lc).tocsc());ps=np.stack([lu.solve(Am*p[:,k]) for k in range(3)],1)# smoothed over about 15 cm twice
ps=np.stack([lu.solve(Am*ps[:,k]) for k in range(3)],1);N=np.zeros((n,3));f2=np.cross(ps[t[:,1]]-ps[t[:,0]],ps[t[:,2]]-ps[t[:,0]])
for a in range(3):np.add.at(N,t[:,a],f2)
N/=np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None];h=((p-ps)*N).sum(1);np.save(W+'hill.npy',h.astype('f4'))
hs=h.copy()
for _ in range(4):hs+=.5*(Q@hs-hs)
where=(y>np.where((z>-.75)&(z<3.4),1.66,1.80))&(z<3.62)&(z>-3.46)
# hills parted at the passes between them: from the tops down, two hills that meet stay two if both stand higher over the pass than HOLD
# folds of the belly, low and flat, are no armour
HOLD=.016;own=np.full(n,-1);par={};peak={};base={};ip,ix=A.indptr,A.indices
def root(a):
 while par[a]!=a:par[a]=par[par[a]];a=par[a]
 return a
for v in np.argsort(-hs):
 if not where[v]:continue
 if hs[v]<.008:break
 r=sorted({root(own[u]) for u in ix[ip[v]:ip[v+1]] if own[u]>=0},key=lambda q:-peak[q])
 if not r:own[v]=v;par[v]=v;peak[v]=hs[v];base[v]=.008;continue
 own[v]=r[0]
 for q in r[1:]:
  if peak[q]-hs[v]<HOLD:par[q]=r[0]
  else:base[q]=max(base[q],hs[v]);base[r[0]]=max(base[r[0]],hs[v]) if peak[r[0]]-hs[v]<.05 else base[r[0]]
lab=np.array([root(a) if a>=0 else -1 for a in own]);cnt=np.bincount(lab[lab>=0],minlength=n);ids=[i for i in np.unique(lab[lab>=0]) if cnt[i]>25 and peak[i]>.028 and (y[i]>1.93 or peak[i]>.075)];plate=np.zeros(n,'i4')
size=[]
for q,i in enumerate(ids):
 m=lab==i;plate[m]=q+1;lo_=min(base[i],peak[i]-.02);d=hs[m]-lo_;c=ss((d+.004)/.020);ft=m.copy();ft[m]=(d<.03)&(d>-.01);ft=ft if ft.sum()>8 else m;mean=np.average(M[ft],0,Am[ft])
 if z[m].max()>3.42 and z[m].mean()>3.2:mean=np.eye(len(NAMES))[K['Head']]
 M[m]=M[m]*(1-c)[:,None]+mean*c[:,None];size.append(np.ptp(p[m],0).max())
np.save(W+'plates.npy',plate);print('spikes and plates',len(ids),'widest',np.sort(size)[-6:].round(2),'share of the back',round(float((plate>0)[where].mean()),2))
top_=np.zeros(n);[top_.__setitem__(np.where(plate==q+1)[0],ss((hs[plate==q+1]-min(base[i],peak[i]-.02))/.012)) for q,i in enumerate(ids)];cM=(1-top_)*soft
for _ in range(25):M+=(.5*cM)[:,None]*(Q@M-M)
M=np.maximum(M-np.sort(M,1)[:,-5:-4],0);M/=M.sum(1,keepdims=True);o=np.argsort(-M,1);np.put_along_axis(M,o[:,4:],0,1);M[M<.012]=0;M/=M.sum(1,keepdims=True);np.save(W+'mid_w.npy',M.astype('f4'));d=abs(M[e[:,0]]-M[e[:,1]]).max(1);print('steepest edges',np.sort(d)[-6:].round(2),{k:round(float(M[:,i].sum())) for k,i in K.items()})
(M@np.random.RandomState(3).randn(M.shape[1],10)).astype('f4').tofile(W+'mid_a.bin');json.dump([[k,q,list(map(float,v))] for k,q,v in B],open(W+'bones.json','w'))
