# The Sun Cat's joints, and how far every corner goes with each.   python 2_rig.py W      after thin.mjs W mid thin 130000     -> W/mid_w.npy, W/mid_a.bin, W/bones.json
# What surely belongs to a bone is fixed; between them it spreads over the skin like warmth: so the blade and the thigh slide under a skin that follows softly.
import sys,os,json,numpy as np,importlib.util as iu;H=os.path.dirname(os.path.abspath(__file__));q=iu.spec_from_file_location('sc',H+'/1_sculpt.py');sc=iu.module_from_spec(q);sys.argv=[sys.argv[0],sys.argv[1]];q.loader.exec_module(sc)
from scipy.sparse import coo_matrix,diags;from scipy.sparse.linalg import splu
W=sys.argv[1]+'/'
# in the pixels of the side view: along, down, sideways
SPINE=[('Hips',1215,122),('Loin',1050,120),('Mid',880,128),('Chest',690,135),('Neck1',500,132),('Neck2',400,120),('Head',322,112)];TAIL=[('Tail%d'%(i+1),x,y) for i,(x,y) in enumerate(((1380,142),(1500,147),(1620,149),(1740,150),(1860,149),(1980,148)))]
FORE=[('Scap',616,96,58),('Up',552,258,94),('Fore',676,368,91),('Hand',640,592,81),('Paw',616,668,82)];HIND=[('Thigh',1262,172,80),('Shank',1230,368,100),('Hock',1430,524,87),('Toe',1404,662,84)]
B=[(n,x,y,0) for n,x,y in SPINE+TAIL]+[('Jaw',*sc.HINGE,0)]+[('EarL',sc.hx(716),sc.hy(318),68)]+[(n+'L',x,y,w) for n,x,y,w in FORE+HIND];NAMES=[b[0] for b in B];K={n:i for i,n in enumerate(NAMES)};AT={b[0]:np.array(b[1:],float) for b in B}
if __name__=='__main__':
 M=np.load(W+'mid.npz');t0=np.fromfile(W+'thin_i.bin','u4').reshape(-1,3);use,t=np.unique(t0,return_inverse=True);t=t.reshape(-1,3);p=M['px'][use].astype(float);S=M['s'][use];low=M['low'][use];n=len(p);X,Y,w=p.T;G=np.zeros((n,len(B)));fix=np.zeros(n,bool);ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
 def chain(v,names,at,wide):# along v: from one to the next
  m=np.zeros((n,len(B)));up=np.ones(n)
  for k,a,d in list(zip(names[1:],at,wide))[::-1]:c=ss((v-a+d)/(2*d));m[:,K[k]]=up*c;up=up*(1-c)
  m[:,K[names[0]]]=up;return m
 def give(m,q):m=m&~fix;G[m]=q[m];fix[m]=True
 def one(m,**q):
  m=m&~fix;G[m]=0;fix[m]=True
  for k,v in q.items():G[m,K[k]]=v
 trunk=chain(-X,['Tail6','Tail5','Tail4','Tail3','Tail2','Tail1','Hips','Loin','Mid','Chest','Neck1','Neck2','Head'],[-1980,-1860,-1740,-1620,-1500,-1392,-1130,-965,-790,-560,-450,-345],[40]*5+[28,70,70,70,50,45,26])
 u=105+(S[:,0]-112)/sc.HK;v=600+(S[:,1]-190)/sc.HK
 one(low&(u<430),Jaw=1);one((X<285)&~low,Head=1);ear=(v<255)&(w>52)&(X<sc.hx(840));one(ear&(v<215),EarL=1);one((X<322)&(w<50),Head=1)
 legf=(Y>398)&(X>560)&(X<735);legh=(Y>402)&(X>1180);zf=Y+(X-640)*.12
 give(legf,chain(zf,['ForeL','HandL','PawL'],[592,660],[24,12]));a=AT['ShankL'][:2];b=AT['HockL'][:2];g=((X-a[0])*(b[0]-a[0])+(Y-a[1])*(b[1]-a[1]))/np.hypot(*(b-a));L=np.hypot(*(b-a));give(legh,np.where((Y>600)[:,None],chain(Y,['HockL','ToeL'],[656],[12]),chain(g,['ShankL','HockL'],[L-4],[26])))
 one((np.hypot((X-606)/42,(Y-322)/34)<1)&(w>100),UpL=1);one((np.hypot((X-586)/46,(Y-168)/50)<1)&(w>98),ScapL=.66,Chest=.34);one((np.hypot((X-604)/50,(Y-84)/26)<1)&(w>34)&(w<80),ScapL=.30,Chest=.70)
 one((np.hypot((X-1275)/48,(Y-285)/56)<1)&(w>110),ThighL=1)
 give((X<478)|((X>722)&(X<1120))|(X>1405)|((w<26)&(Y<130))|((w<34)&(Y>230)&(Y<398)&(X<1400)),trunk);print('fixed',fix.mean().round(3))
 e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);q=1/np.maximum(np.linalg.norm(p[e[:,0]]-p[e[:,1]],axis=1),.5);A=coo_matrix((np.r_[q,q],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr();L=(diags(np.asarray(A.sum(1)).ravel())-A).tocsr();I=np.where(~fix)[0];R=np.where(fix)[0]
 lu=splu((L[I][:,I]+diags(np.full(len(I),1e-7))).tocsc());rhs=-(L[I][:,R]@G[R]);Q=G.copy();Q[I]=np.stack([lu.solve(rhs[:,k]) if abs(rhs[:,k]).any() else np.zeros(len(I)) for k in range(len(B))],1);Q=np.clip(Q,0,1);z=Q.sum(1);Q[z<.4]=trunk[z<.4];Q/=Q.sum(1,keepdims=True);soft=np.where((X<300)|(Y>620),.15,1.)
 D=diags(1/np.asarray(A.sum(1)).ravel())@A
 for _ in range(45):Q+=(.6*soft)[:,None]*(D@Q-Q)
 bl=.6*np.where((X>440)&(X<800)&(Y<400),1,0)# over the shoulder the skin follows softer still
 for _ in range(90):Q+=bl[:,None]*(D@Q-Q)
 o=np.argsort(-Q,1);np.put_along_axis(Q,o[:,4:],0,1);Q[Q<.015]=0;Q/=Q.sum(1,keepdims=True);F=np.zeros((len(M['px']),len(B)),'f4');F[use]=Q;np.save(W+'mid_w.npy',F);(F@np.random.RandomState(3).randn(len(B),8)).astype('f4').tofile(W+'mid_a.bin');print({k:int(Q[:,i].sum()) for k,i in K.items()})
