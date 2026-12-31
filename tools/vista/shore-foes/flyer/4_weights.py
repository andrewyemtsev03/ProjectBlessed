# How far every corner goes with every bone.   python 4_weights.py W    W/mid_q,mid_i.bin -> W/mid_w.npy, W/mid_a.bin, W/bones.json     (as runner/4_weights.py; the skin of the wing is shared out by its place round the wrist)
import sys,json,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *
from scipy.sparse import coo_matrix,diags;from scipy.sparse.linalg import splu;from scipy.sparse.csgraph import connected_components
W=sys.argv[1]+'/';p=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3).astype('f8');t=np.fromfile(W+'mid_i.bin','u4').reshape(-1,3);n=len(p);x,y,z=p.T;a=abs(x);K={k:i for i,k in enumerate(NAMES)};G=np.zeros((n,len(NAMES)));fix=np.zeros(n,bool);ss=lambda v:(lambda c:c*c*(3-2*c))(np.clip(v,0,1))
def along(q,names,end,wide):
 J=np.array([AT[k] for k in names]+[end],'f8');L=np.linalg.norm(np.diff(J,axis=0),axis=1);S=np.r_[0,np.cumsum(L)];best=np.full(len(q),9.);s=np.zeros(len(q))
 for i in range(len(L)):
  d=J[i+1]-J[i];h=np.clip(((q-J[i])@d)/(d@d),0,1);r=np.linalg.norm(q-J[i]-h[:,None]*d,axis=1);w=r<best;best[w]=r[w];s[w]=S[i]+h[w]*L[i]
 M=np.zeros((len(q),len(NAMES)));up=np.ones(len(q))
 for i in range(len(names)-1,0,-1):w=wide[i-1];c=ss((s-S[i]+w)/(2*w));M[:,K[names[i]]]=up*c;up=up*(1-c)
 M[:,K[names[0]]]=up;return M,best,s
def piece(m,at):
 e=np.r_[t[:,[0,1]],t[:,[1,2]]];e=e[m[e].all(1)];l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),False)[1];r=np.where(m)[0];return m&(l==l[r[np.linalg.norm(p[r]-at,axis=1).argmin()]])
# ---- trunk
A1,_,_=along(p,['Hips','Spine','Spine1','Spine2','Neck','Neck1','Neck2','Head'],(0,.58,1.3),[.06,.06,.06,.05,.045,.045,.035]);T=A1
body=(a<.10)&(z>-.30)&(z<.60)|(a<.20)&(z>-.28)&(z<.27)&(abs(y-.585)>.085)&~((a>.12)&(y>.60)&(z>.05))|(a<.022)&(z>-.44)&(z<.6);G[body]=T[body];fix|=body
m=(a<.028)&(z<-.50);G[m]=0;G[m,K['Tail']]=1;fix|=m
# ---- head, jaw, tongue
hd=(z>.61)|((y>.72)&(z>.36))|(y>.78);G[hd]=0;fix[hd]=False;crest=((y>.72)&(z>.36))|(y>.78)
fr=z>.80;skull=piece(fr,(0,.62,1.1));jaw=piece(fr,(0,.30,1.10));tong=piece(z>.862,(0,.40,1.03));print('skull, jaw, tongue',skull.sum(),jaw.sum(),tong.sum(),'mixed',(skull&jaw).sum(),(jaw&tong).sum(),(skull&tong).sum())
up=(skull&~jaw)|crest|((y>.60)&(z>.66));low=((jaw|tong)&~skull)|((z>.70)&(y<.47));G[up,K['Head']]=1;fix|=up;low&=~up;G[low]=0;G[low,K['Jaw']]=1;fix|=low
c=ss((z-.862)/.06);c2=ss((z-.94)/.06);m=tong&~up;G[m]=0;G[m,K['Jaw']]=(1-c)[m];G[m,K['Tongue']]=(c*(1-c2))[m];G[m,K['Tongue1']]=(c*c2)[m]
nk=(z<.60)&(z>.27)&~crest;G[nk]=T[nk];fix|=nk
# ---- wings
for s,k in SIDES:
 side=x*k>0;q=p.copy();q[:,0]=a;Q=p*[1,1,1];arm,dA,sA=along(p,[s+'Arm',s+'ForeArm',s+'Hand'],np.array([1.02*k,.585,.30]),[.075,.05]);fin,dF,_=along(p,[s+'Wing1',s+'Wing2',s+'Wing3'],np.array([TIP[0]*k,TIP[1],TIP[2]]),[.06,.05])
 th=turn(a,z);web=np.zeros_like(G);ang=ANG+[END];th=np.clip(th,0,END)
 for i in range(len(ANG)):
  l=np.where(th<ang[i],(th-(ang[i-1] if i else -1))/(ang[i]-(ang[i-1] if i else -1)),(ang[i+1]-th)/(ang[i+1]-ang[i]));web[:,K[f'{s}Web{i}']]=np.clip(l,0,1) if i else np.where(th<=ang[0],1,np.clip(l,0,1))
 last=np.clip((th-ANG[-1])/(END-ANG[-1]),0,1);web+=last[:,None]*fin
 rA=np.interp(a,[.2,.55,.9,1.1],[.080,.060,.045,.045]);wA=(1-ss((dA-rA)/.075));rF=np.interp(a,[1.0,1.6,2.5],[.035,.028,.012]);wF=(1-ss((dF-rF)/.045))*(a>.985)
 M=web*(1-wA)[:,None]+arm*wA[:,None];M=M*(1-wF)[:,None]+fin*wF[:,None]
 cl=(a>.90)&(a<1.16)&(z>.315);c=ss((z-.325)/.035);M[cl]=0;M[cl,K[s+'Hand']]=(1-c)[cl];M[cl,K[s+'Fingers']]=c[cl]
 m=side&(a>.24);G[m]=M[m];fix|=m
 # ---- legs
 L,_,_=along(p,[s+j for j in('UpLeg','Leg','Foot','ToeBase','ToeEnd')],np.array([.105*k,.52,-1.22]),[.05,.045,.03,.03]);m=side&(z<-.50)&(a>=.030)&(a<.24);G[m]=L[m];fix|=m
print('fixed',fix.mean().round(3))
# ---- spread
e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);w=1/np.maximum(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1),5e-4);A=coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();L=(diags(np.asarray(A.sum(1)).ravel())-A).tocsr();F=np.where(~fix)[0];R=np.where(fix)[0]
lu=splu((L[F][:,F]+diags(np.full(len(F),1e-6))).tocsc());rhs=-(L[F][:,R]@G[R]);M=G.copy();M[F]=np.stack([lu.solve(rhs[:,k]) if abs(rhs[:,k]).any() else np.zeros(len(F)) for k in range(len(NAMES))],1);M=np.clip(M,0,1);M/=np.maximum(M.sum(1,keepdims=True),1e-9)
soft=np.where(z>.70,0,1.)*np.where((a>.24)&(z<.31),.4,1);D=diags(1/np.asarray(A.sum(1)).ravel())@A
for _ in range(50):M+=(.6*soft)[:,None]*(D@M-M)
f=np.exp(-((z-.02)/.15)**4)*np.clip((.56-y)/.06,0,1)*.6*(a<.24)
for k in('Spine','Spine1','Spine2','Hips'):g=M[:,K[k]]*f;M[:,K[k]]-=g;M[:,K['Breath']]+=g
o=np.argsort(-M,1);np.put_along_axis(M,o[:,4:],0,1);M[M<.015]=0;M/=M.sum(1,keepdims=True);np.save(W+'mid_w.npy',M.astype('f4'));d=abs(M[e[:,0]]-M[e[:,1]]).max(1);print('steepest edges',np.sort(d)[-6:].round(2),{k:round(float(M[:,i].sum())) for k,i in K.items()})
(M@np.random.RandomState(3).randn(M.shape[1],10)).astype('f4').tofile(W+'mid_a.bin');json.dump([[k,q,list(map(float,v))] for k,q,v in B],open(W+'bones.json','w'))
