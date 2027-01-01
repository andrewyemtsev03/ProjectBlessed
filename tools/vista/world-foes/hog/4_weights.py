# How far every corner goes with every bone.   python 4_weights.py W    W/mid_q,mid_i.bin -> W/mid_w.npy (corners x bones), W/mid_a.bin (what 5_near.mjs needs to keep the joints), W/bones.json
# As for the other animals: the trunk is one line, every leg another; what surely belongs to a line is fixed, between them it spreads over the skin like warmth. Every tuft of fur goes with the skin it grows from.
import sys,json,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *
from scipy.sparse import coo_matrix,diags;from scipy.sparse.linalg import splu;from scipy.sparse.csgraph import connected_components
W=sys.argv[1]+'/';p=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3).astype('f8');t=np.fromfile(W+'mid_i.bin','u4').reshape(-1,3);n=len(p);x,y,z=p.T;K={k:i for i,k in enumerate(NAMES)};G=np.zeros((n,len(NAMES)));fix=np.zeros(n,bool);ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1));a_=abs(x)
def steps(s,at,wide):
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
def part(m,**w):
 m=m&~fix;G[m]=0;fix[m]=True
 for k,v in w.items():G[m,K[k]]=v
# ---- trunk by its length
sp=['Hips','Spine','Spine1','Spine2','Neck','Neck1','Head'];A=steps(z,[AT[k][2] for k in sp[1:]],[.10,.11,.12,.07,.06,.05]);T=np.zeros((n,len(NAMES)))
for i,k in enumerate(sp):T[:,K[k]]=A[:,i]
# the tail: what hangs behind the rump
tl=along(p,['Hips','Tail1','Tail2','Tail3'],(0,.27,-.96),[.05,.05,.05])[0];tail=(z<-.885)&(a_<.06)&(y<.76);give(tail,['Hips','Tail1','Tail2','Tail3'],tl)
seed=((y>.64)|((z>-.46)&(z<-.16)&(y>.46))|((z>.34)&(y>.40)))&(a_<np.where(y>.78,9,np.where((z>-.16)&(z<.30),.05,np.where(z<-.46,.05,9))))&~fix;G[seed]=T[seed];fix|=seed
# ---- head, jaw, ears. The lips part along a line that rises toward the corner of the mouth, under the tusk
lip=np.where(a_>.058,np.minimum(np.interp(z,[.60,.76,.82,.87,.92],[.500,.500,.502,.490,.482]),9),np.interp(z,[.60,.70,.76,.79,.82,.85,.87,.89,.905,.920],[.555,.550,.542,.531,.520,.506,.494,.482,.476,.469]));head=z>.60;low=head&(z<.9225)&(y<lip-np.interp(z,[.60,.72,.77],[.060,.030,.0]));up=head&((z>=.9225)|(y>=lip+np.interp(z,[.60,.72,.77],[.050,.025,.0])));tusk=(a_>.085)&(z>.78)&(z<.875)&(y>.500);up|=tusk;low&=~tusk
for m,k in((up,'Head'),(low,'Jaw')):G[m]=0;G[m,K[k]]=1;fix|=m
mid=head&~up&~low;fix[mid]=False
for s,k in(('Left',1),('Right',-1)):
 ear=(x*k>.060)&(z>.505)&(z<.625)&(y>.795+.25*np.clip(.075-x*k,0,1));u=ss((y-.800)/.05)[:,None];G[ear]=0;G[ear,K[s+'Ear']]=u[ear,0];G[ear,K['Head']]=1-u[ear,0];fix|=ear
# ---- legs
for s,k in(('Left',1),('Right',-1)):
 X=x*k;f=[s+q for q in('Arm','ForeArm','Hand','Fingers')];h=[s+q for q in('UpLeg','Leg','Foot','ToeBase')];F=AT[s+'Fingers'];H=AT[s+'ToeBase'];mf,_=along(p,f,(F[0],.015,F[2]+.07),[.070,.050,.030]);mh,_=along(p,h,(H[0],.015,H[2]+.07),[.070,.050,.030]);zf=AT[s+'Arm'][2];zh=AT[s+'UpLeg'][2]
 give((X>.052)&(z>-.16)&(z<.37)&((y<.335)|((y<.41)&(X>.150))),f,mf);give((X>.050)&(z<-.43)&(z>-.89)&((y<.380)|((y<.47)&(X>.130))),h,mh)
 part((X>.165)&(y>.48)&(y<.60)&(abs(z-zf)<.10),**{s+'Arm':.60,s+'Shoulder':.25,'Spine2':.15});part((X>.165)&(y>.64)&(y<.76)&(abs(z-zf+.02)<.09),**{s+'Shoulder':.60,'Spine2':.40})
 part((X>.125)&(y>.50)&(y<.60)&(abs(z-zh)<.10),**{s+'UpLeg':.75,'Hips':.25})
print('fixed',fix.mean().round(3))
# ---- spread
e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);w=1/np.maximum(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1),1e-3);A=coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();L=(diags(np.asarray(A.sum(1)).ravel())-A).tocsr();I=np.where(~fix)[0];R=np.where(fix)[0]
lu=splu((L[I][:,I]+diags(np.full(len(I),1e-6))).tocsc());rhs=-(L[I][:,R]@G[R]);M=G.copy();M[I]=np.stack([lu.solve(rhs[:,k]) if abs(rhs[:,k]).any() else np.zeros(len(I)) for k in range(len(NAMES))],1);M=np.clip(M,0,1);q=M.sum(1);M[q<.5]=T[q<.5];M/=M.sum(1,keepdims=True)
soft=np.where(z>.70,np.clip((.755-z)/.05,0,1),1.)*np.clip((y-.05)/.08,.15,1);Q=diags(1/np.asarray(A.sum(1)).ravel())@A
for _ in range(70):M+=(.6*soft)[:,None]*(Q@M-M)
# a tuft does not bend: a small piece of fur that hangs by itself goes as one
l=connected_components(A,False)[1];c=np.bincount(l);print('pieces',len(c),np.sort(c)[-5:])
for j in np.where(c<4000)[0]:m=l==j;M[m]=M[m].mean(0)
# ---- the belly breathes: one bone to be scaled takes a part of the flanks, nothing of the back
f=np.exp(-((z+.16)/.27)**4)*np.clip((.80-y)/.18,0,1)*.5
for k in('Spine','Spine1','Spine2','Hips'):q=M[:,K[k]]*f;M[:,K['Breath']]+=q;M[:,K[k]]-=q
# ---- the crest stands up: from the skin of the withers upward
back=np.interp(z,[-.34,-.2,-.1,0,.1,.3,.45],[.83,.86,.92,.955,.955,.90,.80]);u=ss((y-back)/.09)*ss((z+.30)/.14)*ss((.44-z)/.14)*(a_<.14)*.9;M*=(1-u)[:,None];M[:,K['Crest']]+=u
o=np.argsort(-M,1);np.put_along_axis(M,o[:,4:],0,1);M[M<.015]=0;M/=M.sum(1,keepdims=True);np.save(W+'mid_w.npy',M.astype('f4'));d=abs(M[e[:,0]]-M[e[:,1]]).max(1);o=np.argsort(-d)[:4000:400];print('steepest edges',[(d[j].round(2),p[e[j,0]].round(2).tolist(),NAMES[M[e[j,0]].argmax()],NAMES[M[e[j,1]].argmax()]) for j in o],(d>.3).sum(),{k:round(float(M[:,i].sum())) for k,i in K.items()})
(M@np.random.RandomState(3).randn(M.shape[1],10)).astype('f4').tofile(W+'mid_a.bin');json.dump([[k,q,list(map(float,v))] for k,q,v in B],open(W+'bones.json','w'))
# ---- the sculpt's teeth grow together with the lips below them: where skull and jaw hang on one another inside the mouth they are cut apart
h,j=M[:,K['Head']][t],M[:,K['Jaw']][t];cut=(h.max(1)>.6)&(j.max(1)>.6)&(z[t].min(1)>.812);t[~cut].astype('u4').tofile(W+'mid_i.bin');print('cut apart',cut.sum())
