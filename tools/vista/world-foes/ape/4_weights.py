# How far every corner goes with every bone, and the cut between the lips: ../king/4_weights.py with the places of the Bough apes' body (rig.py).   python 4_weights.py W    W/mid_p,mid_i.bin -> W/mid_q, mid_i, mid_w.npy (corners x bones), mid_a.bin (what 5_near.mjs needs to keep the joints), bones.json, lip.json
# What surely belongs to a bone is fixed; between, it spreads over the skin like warmth.
import sys,json,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *
from scipy.sparse import coo_matrix,diags;from scipy.sparse.linalg import splu,cg
W=sys.argv[1]+'/'
for f in('mid_i','mid_p','mid_from'):
 if not os.path.exists(W+f+'0.bin'):os.rename(W+f+'.bin',W+f+'0.bin')
p=np.fromfile(W+'mid_p0.bin','f4').reshape(-1,3).astype('f8');t=np.fromfile(W+'mid_i0.bin','u4').reshape(-1,3).astype('i8');ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
# ---- the lips: where the face falls back between them, seen from before
H=np.fromfile(W+'high_p.bin','f4').reshape(-1,3);H=H[(abs(H[:,0])<.24)&(H[:,1]>3.70)&(H[:,1]<4.02)&(H[:,2]>.5)];xs=np.arange(-.15,.151,.01);lip=[]
for q in xs:
 h=H[abs(H[:,0]-q)<.006];ys=np.arange(3.825,3.955,.004);f=np.array([h[abs(h[:,1]-v)<.004][:,2].max(initial=-9) for v in ys]);from_=np.array([max(f[max(0,i-12):i+1].max(),-9) for i in range(len(f))]);to=np.array([f[i:i+13].max() for i in range(len(f))]);d=np.minimum(from_,to)-f;d[f<0]=0;i=d.argmax();lip.append((q,ys[i],f[i],d[i]))
lip=np.array(lip);print('lips',lip[::3].round(3).tolist());ok=lip[:,3]>.004;c=np.polyfit(lip[ok,0]**2,lip[ok,1],2,w=lip[ok,3]);LY=lambda x:np.polyval(c,np.minimum(abs(x),.20)**2);zc=np.polyfit(lip[ok,0]**2,lip[ok,2],1);print('line',LY(np.array([0,.05,.1,.15,.2])).round(3),'behind',np.polyval(zc,np.array([0,.01,.0225])).round(3))
WIDE=.150;near=lambda q,m=0:(abs(q[:,0])<WIDE+.03+m)&(q[:,2]>np.polyval(zc,q[:,0]**2)-.10-m)&(abs(q[:,1]-LY(q[:,0]))<.06+m);src=np.arange(len(p))
def split(at):# new corners on edges: at(edges) gives where (0..1) or nan
 global p,t,src
 e=np.unique(np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1),axis=0);u=at(e);w=np.isfinite(u);e,u=e[w],u[w];mid={(a,b):len(p)+i for i,(a,b) in enumerate(e.tolist())};q=p[e[:,0]]+u[:,None]*(p[e[:,1]]-p[e[:,0]]);src=np.r_[src,src[np.where(u<.5,e[:,0],e[:,1])]];p=np.r_[p,q];has=np.zeros(len(p),bool);has[e.ravel()]=True;todo=has[t].sum(1)>1;keep=[t[~todo]];out=[]
 for a,b,c in t[todo].tolist():
  m=[mid.get((min(i,j),max(i,j))) for i,j in((a,b),(b,c),(c,a))];k=sum(v is not None for v in m)
  while k and (m[0] is None or (k==2 and m[2] is None)):a,b,c=b,c,a;m=m[1:]+m[:1]
  if k==0:out+=[[a,b,c]]
  elif k==1:out+=[[a,m[0],c],[m[0],b,c]]
  elif k==2:out+=[[a,m[0],m[2]],[m[0],b,c],[m[0],c,m[2]]]
  else:out+=[[a,m[0],m[2]],[m[0],b,m[1]],[m[2],m[1],c],[m[0],m[1],m[2]]]
 t=np.concatenate(keep+[np.array(out,'i8').reshape(-1,3)])
for _ in range(2):split(lambda e:np.where((near(p[e[:,0]],.02)|near(p[e[:,1]],.02))&(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1)>.014),.5,np.nan))
g=p[:,1]-LY(p[:,0]);o=near(p)&(abs(g)<.002);p[o,1]-=g[o]
def cross(e):
 g=p[:,1]-LY(p[:,0]);g[abs(g)<1e-6]=0;a,b=g[e[:,0]],g[e[:,1]];r=np.full(len(e),np.nan);m=(a*b<0)&near(p[e[:,0]],.02)&near(p[e[:,1]],.02);r[m]=(a/(a-b))[m];return r
split(cross);g=p[:,1]-LY(p[:,0]);line=near(p)&(abs(g)<1e-4);inside=line&(abs(p[:,0])<WIDE);m=inside[t].any(1);low=np.where(line[t],0,g[t]).sum(1)<0;n0=len(p);idx=np.where(inside)[0];new=np.full(n0,-1);new[idx]=n0+np.arange(len(idx));p=np.r_[p,p[idx]];src=np.r_[src,src[idx]];tt=t[m&low];t[m&low]=np.where(new[tt]>=0,new[tt],tt);below=np.zeros(len(p),bool);below[n0:]=True;below[:n0][near(p[:n0])&~line&(g<0)]=True;above=np.zeros(len(p),bool);above[:n0][near(p[:n0])&~line&(g>0)]=True;above[idx]=True;json.dump({'line':c.tolist(),'z':zc.tolist(),'wide':WIDE},open(W+'lip.json','w'));print('cut',len(idx),'corners')
n=len(p);x,y,z=p.T;K={k:i for i,k in enumerate(NAMES)};G=np.zeros((n,len(NAMES)));fix=np.zeros(n,bool);a_=abs(x)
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
sp=['Hips','Spine','Spine1','Spine2','Neck','Head'];A=steps(y+.25*np.clip(z,-.6,.6)*ss((y-3.3)/.3),[AT[k][1] for k in sp[1:]],[.16,.18,.18,.14,.11]);T=np.zeros((n,len(NAMES)))
for i,k in enumerate(sp):T[:,K[k]]=A[:,i]
m=(a_<.36)&(y>2.22)&(y<3.42)|(a_<np.interp(y,[2.1,2.3,2.5,2.9],[.62,.56,.50,.46]))&(y>2.16)&(y<2.9)|(a_<.14)&(y>1.90)&(y<=2.22)|(a_<.18)&(y>=3.42)&(y<3.90)&(z<.18);G[m]=T[m];fix|=m
head=(y>4.18)|(z>.28)&(y>3.60+np.clip(.50-z,0,1)*.7)&(a_<.40)|(z>.44)&(y>3.56);G[head]=0;G[head,K['Head']]=1;fix|=head
# ---- arms. A little of the trunk goes with the shoulder
for s,k in(('Left',1),('Right',-1)):
 X=x*k;q=[s+e for e in('Shoulder','Arm','ForeArm','Twist','Hand')];M,r=along(p,q,(k*1.95,1.05,.10),[.12,.12,.12,.06]);far=(X>np.interp(y,[1.2,1.8,2.0,2.2,2.6,3.0,3.2,3.45,3.7,3.9],[1.3,1.25,1.1,.95,.78,.63,.60,.66,.74,.78]))&(y<3.95);put(far,q,M)
 cap=(X>.40)&(X<.70)&(y>3.62)&(y<4.05)&(z<.25);G[cap]=0;G[cap,K[s+'Shoulder']]=.60;G[cap,K['Spine2']]=.16;G[cap,K[s+'Arm']]=.24;fix|=cap
 F=AT[s+'Fingers'];d=AT[s+'FingerTips']-F;l=(p-F)@(d/np.linalg.norm(d));L1=np.linalg.norm(d);hand=(X>1.45)&(y<1.78);th=AT[s+'Thumb'];td=np.array([k*-.22,-.93,.28]);td/=np.linalg.norm(td);tl=(p-th)@td;thumb=hand&(X<np.interp(y,[1.25,1.4,1.5,1.62],[1.74,1.72,1.69,1.65]))&(z>.04)&(y>1.2)&(y<1.64)
 f=hand&~thumb&(l>-.07);c0=ss((l+.045)/.09);c1=ss((l-L1+.035)/.07);G[f]=0;G[f,K[s+'FingerTips']]=c1[f];G[f,K[s+'Fingers']]=((1-c1)*c0)[f];G[f,K[s+'Hand']]=((1-c1)*(1-c0))[f];fix|=f
 u=ss((tl+.02)/.10);G[thumb]=0;G[thumb,K[s+'Thumb']]=u[thumb];G[thumb,K[s+'Hand']]=1-u[thumb];fix|=thumb
# ---- legs
 leg=(X>.02)&(y<1.70)&(X<1.15);q=[s+e for e in('UpLeg','Leg','Foot','ToeBase')];M,_=along(p,q,(k*.67,.05,.6),[.17,.09,.08]);toe=ss((z-.20)/.13)*(y<.30);f=ss((.38-y)/.14)*(1-toe);M[:,3]=toe;M[:,2]=np.where(y<.6,f,0);M[:,1]=np.where(y<.6,1-M[:,2]-M[:,3],M[:,1]);M/=M.sum(1,keepdims=True)+1e-9;put(leg,q,M)
print('fixed',fix.mean().round(3))
# ---- spread
e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);w=1/np.maximum(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1),2e-3);A=coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();L=(diags(np.asarray(A.sum(1)).ravel())-A).tocsr();I=np.where(~fix)[0];R=np.where(fix)[0]
lu=splu((L[I][:,I]+diags(np.full(len(I),1e-6))).tocsc());rhs=-(L[I][:,R]@G[R]);M=G.copy();M[I]=np.stack([lu.solve(rhs[:,k]) if abs(rhs[:,k]).any() else np.zeros(len(I)) for k in range(len(NAMES))],1);M=np.clip(M,0,1);q=M.sum(1);M[q<.5]=T[q<.5];M/=M.sum(1,keepdims=True)
A.data[:]=1;Q=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A;soft=np.where((z>.28)&(y>3.66)&(a_<.38)|(y>4.3),0,np.where((y<1.66)&(a_>1.5)|(y<.36),.12,1))
for _ in range(130):M+=(.6*soft)[:,None]*(Q@M-M)
# ---- the jaw: all of the face below the lips, and softly the cheeks behind their corners
hz=AT['Jaw'];edge=np.interp(z,[.30,.50,.64],[3.84,3.875,float(LY(.16))]);side=ss((edge-y+.02)/.10)*ss((z-.27)/.18);front=ss((z-np.polyval(zc,x*x)+.07)/.04)*(a_<.175);jaw=np.where(front>0,side*(1-front)+front*(y<LY(x)),side);jaw[below]=np.maximum(jaw[below],ss((.180-a_[below])/.05));jaw[above]=np.minimum(jaw[above],1-ss((.180-a_[above])/.05));jaw*=ss((y-3.56)/.06)*ss((.34-a_)/.08);q=M[:,K['Head']]*jaw;M[:,K['Jaw']]+=q;M[:,K['Head']]-=q
# ---- the ribs breathe, the belly hangs
def give(to,frm,f):
 q=M[:,K[frm]]*f;M[:,K[to]]+=q;M[:,K[frm]]-=q
f=np.exp(-((y-3.30)/.40)**4)*ss((z+.30)/.35)*(a_<.48)*.60;give('Breath','Spine2',f);give('Breath','Spine1',f*.6)
f=np.exp(-((y-2.50)/.34)**4)*ss((z+.08)/.25)*ss((.48-a_)/.2)*.70
for k in('Hips','Spine','Spine1'):give('Belly',k,f)
o=np.argsort(-M,1);np.put_along_axis(M,o[:,4:],0,1);M[M<.015]=0;M/=M.sum(1,keepdims=True);np.save(W+'mid_w.npy',M.astype('f4'));d=abs(M[e[:,0]]-M[e[:,1]]).max(1);o=np.argsort(-d)[:4000:400];print('steepest edges',[(d[j].round(2),p[e[j,0]].round(2).tolist(),NAMES[M[e[j,0]].argmax()],NAMES[M[e[j,1]].argmax()]) for j in o],(d>.3).sum(),{k:round(float(M[:,i].sum())) for k,i in K.items()})
(M@np.random.RandomState(3).randn(M.shape[1],10)).astype('f4').tofile(W+'mid_a.bin');json.dump([[k,q,list(map(float,v))] for k,q,v in B],open(W+'bones.json','w'));p.astype('f4').tofile(W+'mid_q.bin');p.astype('f4').tofile(W+'mid_p.bin');t.astype('u4').tofile(W+'mid_i.bin');a=np.fromfile(W+'mid_from0.bin','u4');a[src].astype('u4').tofile(W+'mid_from.bin')
import shutil;shutil.copyfile(W+'high_p.bin',W+'fit_p.bin')
