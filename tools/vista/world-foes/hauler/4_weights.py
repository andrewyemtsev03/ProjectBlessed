# How far every corner goes with every bone.   python 4_weights.py W    W/mid_p,mid_i.bin -> W/mid_q, mid_i, mid_w.npy (corners x bones), mid_a.bin (what 5_near.mjs needs to keep the joints), bones.json
# What surely belongs to a bone is fixed; between, it spreads over the skin like warmth. The skirt is its own: eight strips round the belt, and where the sculpt has a leaf grown to the thigh below it, or the braid to the back, they are cut apart.
import sys,json,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *
from scipy.sparse import coo_matrix,diags;from scipy.sparse.linalg import splu;from scipy.sparse.csgraph import connected_components
W=sys.argv[1]+'/'
if not os.path.exists(W+'mid_i0.bin'):os.rename(W+'mid_i.bin',W+'mid_i0.bin')
p=np.fromfile(W+'mid_p.bin','f4').reshape(-1,3).astype('f8');t=np.fromfile(W+'mid_i0.bin','u4').reshape(-1,3);n=len(p);x,y,z=p.T;K={k:i for i,k in enumerate(NAMES)};G=np.zeros((n,len(NAMES)));fix=np.zeros(n,bool);ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1));a_=abs(x)
fn=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);N=np.zeros((n,3));[np.add.at(N,t[:,j],fn) for j in range(3)];N/=np.linalg.norm(N,axis=1)[:,None]+1e-20
def steps(s,at,wide):
 M=np.zeros((len(s),len(at)+1));up=np.ones(len(s))
 for i in range(len(at),0,-1):c=ss((s-at[i-1]+wide[i-1])/(2*wide[i-1]));M[:,i]=up*c;up=up*(1-c)
 M[:,0]=up;return M
def along(q,names,end,wide):
 J=np.array([AT[k] for k in names]+[end],'f8');L=np.linalg.norm(np.diff(J,axis=0),axis=1);S=np.r_[0,np.cumsum(L)];best=np.full(len(q),9.);s=np.zeros(len(q))
 for i in range(len(L)):
  d=J[i+1]-J[i];h=np.clip(((q-J[i])@d)/(d@d),0,1);r=np.linalg.norm(q-J[i]-h[:,None]*d,axis=1);w=r<best;best[w]=r[w];s[w]=S[i]+h[w]*L[i]
 return steps(s,S[1:-1],wide),best
def put(m,names,M):
 G[m]=0;fix[m]=True
 for i,k in enumerate(names):G[m,K[k]]+=M[m,i]
# ---- trunk by its height
sp=['Hips','Spine','Spine1','Spine2','Neck','Head'];A=steps(y,[AT[k][1] for k in sp[1:]],[.06,.07,.07,.045,.035]);T=np.zeros((n,len(NAMES)))
for i,k in enumerate(sp):T[:,K[k]]=A[:,i]
m=(a_<.20)&(y>1.02)&(y<1.42)|(a_<.085)&(y>=1.42)&(y<1.60);G[m]=T[m];fix|=m
head=((y>1.745)|((z>.035)&(y>1.655)&(a_<.11)))&(a_<.13);G[head]=0;G[head,K['Head']]=1;fix|=head
m=(a_<.07)&(z>-.16)&(y>1.625)&(y<1.665)&(z<.0);G[m]=0;G[m,K['Neck']]=1;fix|=m
# the braid stands off the back
back=np.interp(y,[1.40,1.45,1.50,1.55,1.60,1.66,1.70],[-.150,-.163,-.170,-.168,-.158,-.140,-.138]);braid=(a_<.050)&(y>1.465)&(y<1.705)&(z<back-.004);u=ss((1.735-y)/.05);G[braid]=0;G[braid,K['Braid']]=u[braid];G[braid,K['Head']]=1-u[braid];fix|=braid
# ---- arms. A little of the trunk goes with the shoulder
for s,k in(('Left',1),('Right',-1)):
 X=x*k;q=[s+e for e in('Shoulder','Arm','ForeArm','Twist','Hand')];M,r=along(p,q,(k*.585,.975,.0),[.050,.045,.035,.022]);far=ss((X-np.interp(y,[1.1,1.34,1.40,1.46,1.52,1.60],[.30,.265,.262,.280,.300,.30]))/.02)
 put((far>.5)&(y<1.60)&(y>.80),q,M)
 cap=(X>.16)&(X<.285)&(y>1.535);G[cap]=0;G[cap,K[s+'Shoulder']]=.62;G[cap,K['Spine2']]=.13;G[cap,K[s+'Arm']]=.25;fix|=cap# the plates over the joint
 # fingers and thumb
 o=AT[s+'Hand'];d=AT[s+'FingerTips']-AT[s+'Fingers'];d=d/np.linalg.norm(d);hand=(X>.49)&(y<1.09);F=AT[s+'Fingers'];l=(p-F)@d;th=AT[s+'Thumb'];td=np.array([k*.90,-.42,.12]);td/=np.linalg.norm(td);tl=(p-th)@td;side=(p-F)@np.array([k*.95,.38,0]);thumb=hand&(tl>.010)&(side>.040)&(y>.955)
 f=hand&~thumb&(l>-.02);c0=ss((l+.014)/.028);c1=ss((l-np.linalg.norm(AT[s+'FingerTips']-F)+.012)/.024);G[f]=0;G[f,K[s+'FingerTips']]=c1[f];G[f,K[s+'Fingers']]=((1-c1)*c0)[f];G[f,K[s+'Hand']]=((1-c1)*(1-c0))[f];fix|=f
 c=ss((tl+.005)/.035);G[thumb]=0;G[thumb,K[s+'Thumb']]=c[thumb];G[thumb,K[s+'Hand']]=1-c[thumb];fix|=thumb
# ---- legs, and the skirt round them: what is on the thigh is inside an upright oval and looks away from its middle
from PIL import Image;C=np.asarray(Image.open(W+'color.png').convert('RGB').resize((2048,2048))).astype('f4')/255;uv=np.fromfile(W+'high_uv.bin','f4').reshape(-1,2)[np.fromfile(W+'mid_from.bin','u4')];px=np.clip((uv*2048).astype(int),0,2047);C=C[px[:,1],px[:,0]];bare=(C[:,0]-C[:,1]>.085)# skin is red, a dry leaf is not
leaf=(y<.985)&(y>.42)&(a_<np.interp(y,[.8,.95],[.38,.33]))
for s,k in(('Left',1),('Right',-1)):
 X=x*k;cx=np.interp(y,[.45,.6,.7,.8,.9,1.],[.205,.172,.145,.135,.135,.13]);cz=np.interp(y,[.45,.6,.7,.8,.9],[-.040,-.001,.004,-.008,-.01]);rx=np.interp(y,[.45,.6,.7,.8,.9],[.102,.083,.105,.130,.148]);rz=np.interp(y,[.45,.6,.7,.8,.9],[.098,.098,.116,.137,.146]);R=np.hypot((X-cx)/rx,(z-cz)/rz);out=(N[:,0]*k*(X-cx)+N[:,2]*(z-cz))>0
 leg=(X>-.005)&(y<.95)&(R<1.06)&((R<.93)|out&(bare|(R<.96)))|(X>0)&(y<.60)&(R<1.3)&(a_>.085)|(X>0)&(y<.45);leaf&=~leg
 q=[s+e for e in('UpLeg','Leg','Foot','ToeBase')];M,_=along(p,q,(k*.227,.02,.22),[.065,.040,.030]);toe=ss((z-.105)/.05)*(y<.09);f=ss((.115-y)/.05)*(1-toe);M[:,3]=toe*(y<.12);M[:,2]=np.where(y<.2,np.maximum(M[:,2],f)*(1-M[:,3]),0);M[:,1]=np.where(y<.2,1-M[:,2]-M[:,3],M[:,1]);M/=M.sum(1,keepdims=True);put(leg&(y<.90),q,M)
 G[leg&(y>=.90)]=0;G[leg&(y>=.90),K[s+'UpLeg']]=1;fix|=leg&(y>=.90)
ph=(np.arctan2(x/RING[0],np.where(z>-.01,(z+.01)/(RING[1]+.01),(z+.01)/(-.01-RING[2])))/(np.pi/4))%8;i0=np.floor(ph).astype(int)%8;u=ss((ph-np.floor(ph)-.5)/.5*.5+.5);dn=ss((1.035-y)/.07)
for m in[leaf|((y<1.03)&(y>=.985)&(a_<.34))]:
 G[m]=0;j=np.where(m)[0]
 for w,o in((1-u,0),(u,1)):G[j,np.array([K['Skirt'+q] for q in STRIPS])[(i0[j]+o)%8]]+=(w*dn)[j]
 G[j,K['Hips']]=1-dn[j];fix|=m
print('fixed',fix.mean().round(3),'leaves',leaf.sum())
# ---- spread
e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);w=1/np.maximum(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1),1e-3);A=coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();L=(diags(np.asarray(A.sum(1)).ravel())-A).tocsr();I=np.where(~fix)[0];R=np.where(fix)[0]
lu=splu((L[I][:,I]+diags(np.full(len(I),1e-6))).tocsc());rhs=-(L[I][:,R]@G[R]);M=G.copy();M[I]=np.stack([lu.solve(rhs[:,k]) if abs(rhs[:,k]).any() else np.zeros(len(I)) for k in range(len(NAMES))],1);M=np.clip(M,0,1);q=M.sum(1);M[q<.5]=T[q<.5];M/=M.sum(1,keepdims=True)
sk=[K['Skirt'+q] for q in STRIPS];lg=[K[s+q] for s in('Left','Right') for q in('UpLeg','Leg')]
def group(M):return np.stack([M[:,sk].sum(1)>.5,M[:,lg].sum(1)>.5,M[:,K['Braid']]>.5,M[:,[K['Spine'],K['Spine1'],K['Spine2']]].sum(1)>.5],1)
g=group(M);f=g[t];cut=f[:,:,0].any(1)&f[:,:,1].any(1)|(M[:,lg[:2]].sum(1)[t].max(1)>.6)&(M[:,lg[2:]].sum(1)[t].max(1)>.6);keep=t[~cut];print('cut apart',cut.sum())
e=np.concatenate([keep[:,[0,1]],keep[:,[1,2]],keep[:,[2,0]]]);A=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();A.data[:]=1;Q=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A;have=np.asarray(A.sum(1)).ravel()>0;soft=np.where(y>1.68,0,np.where((y<1.10)&(a_>.49),.25,1))*have
for _ in range(45):M+=(.6*soft)[:,None]*(Q@M-M)
# ---- the ribs breathe
f=np.exp(-((y-1.40)/.15)**4)*ss((z+.10)/.14)*(a_<.26)*.6;q=M[:,K['Spine2']]*f;M[:,K['Breath']]+=q;M[:,K['Spine2']]-=q;q=M[:,K['Spine1']]*f*.6;M[:,K['Breath']]+=q;M[:,K['Spine1']]-=q
o=np.argsort(-M,1);np.put_along_axis(M,o[:,4:],0,1);M[M<.015]=0;M/=M.sum(1,keepdims=True);np.save(W+'mid_w.npy',M.astype('f4'));d=abs(M[e[:,0]]-M[e[:,1]]).max(1);o=np.argsort(-d)[:4000:400];print('steepest edges',[(d[j].round(2),p[e[j,0]].round(2).tolist(),NAMES[M[e[j,0]].argmax()],NAMES[M[e[j,1]].argmax()]) for j in o],(d>.3).sum(),{k:round(float(M[:,i].sum())) for k,i in K.items()})
(M@np.random.RandomState(3).randn(M.shape[1],10)).astype('f4').tofile(W+'mid_a.bin');json.dump([[k,q,list(map(float,v))] for k,q,v in B],open(W+'bones.json','w'));p.astype('f4').tofile(W+'mid_q.bin');keep.astype('u4').tofile(W+'mid_i.bin')
import shutil;shutil.copyfile(W+'high_p.bin',W+'fit_p.bin')
