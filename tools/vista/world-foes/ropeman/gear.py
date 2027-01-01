# Rope, cord and stone, made by code: for the Rope man's body (make.py) and for his sling and his thrown hook (line.py). One picture for all of it, three columns side by side: fibre (a strand of the plait), cord (laid of three), pale stone. It repeats downward.
import numpy as np;from scipy import ndimage as nd
un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12);COL={'fibre':(.02,.30),'cord':(.345,.625),'stone':(.68,.98)};LONG={'fibre':.50,'cord':.56,'stone':.5}# metres of it from top to bottom
class Gear:
 def __init__(s,bones):s.J=bones;s.P,s.N,s.U,s.W,s.I,s.n=[],[],[],[],[],0
 def sheet(s,P,N,u,v,W,kind,wrap):
  # P,N: rings x sides+1 x 3, v metres along it. Where the picture ends the ring is laid twice, so that it begins again
  a,b=COL[kind];T=LONG[kind];R,S=P.shape[:2];rows=[];J=[]
  q=v/T
  for i in range(R-1):
   f=np.floor(q[i]+1e-9);J.append((i,i+1,q[i]-f,q[i+1]-f))
  for i,j,v0,v1 in J:
   if rows and rows[-1][1]==i and abs(rows[-1][2]-v0)<1e-6:rows.append((rows[-1][3],j,v1,s.n));A=rows[-1][0]
   else:A=s.put(P[i],N[i],np.c_[a+(b-a)*u,np.full(S,v0)],W[i])
   over=max(0,v1-1)# a little past the edge: the picture has it again there
   B=s.put(P[j],N[j],np.c_[a+(b-a)*u,np.full(S,v1-over)],W[j]);rows.append((A,j,v1-over,B));k=np.arange(S-1);s.I+=[np.c_[A+k,B+k,A+k+1],np.c_[A+k+1,B+k,B+k+1]]
 def put(s,P,N,U,W):o=s.n;s.P.append(P);s.N.append(N);s.U.append(U);s.W.append(np.broadcast_to(W,(len(P),s.J)));s.n+=len(P);return o
 def strand(s,C,r,X,Y,kind,w,sides,closed,flat=1,first=0):
  if closed:C,X,Y=[np.r_[q,q[:1]] for q in(C,X,Y)]
  r=np.broadcast_to(r,(len(C),));l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
  if closed:l=l*(max(1,round(l[-1]/LONG[kind]*3))/3*LONG[kind]/l[-1])
  f=np.linspace(0,2*np.pi,sides+1);d=X[:,None]*np.cos(f)[None,:,None]+Y[:,None]*np.sin(f)[None,:,None]*flat;n=un(X[:,None]*np.cos(f)[None,:,None]+Y[:,None]*np.sin(f)[None,:,None]/flat);P=C[:,None]+d*r[:,None,None];W=w(C);W=np.repeat(W[:,None],sides+1,1);s.sheet(P,n,np.linspace(0,1,sides+1),l+first,W,kind,closed)
 def frame(s,C,closed,up=None):
  T=un(np.roll(C,-1,0)-np.roll(C,1,0)) if closed else un(np.gradient(C,axis=0))
  if up is None:# carried along without a twist
   X=[un(np.cross(T[0],[.3,.9,.2]))]
   for i in range(1,len(C)):X.append(un(X[-1]-T[i]*(X[-1]@T[i])))
   X=np.array(X)
   if closed:e=un(X[-1]-T[0]*(X[-1]@T[0]));a=np.arctan2(np.cross(e,X[0])@T[0],e@X[0]);f=np.arange(len(C))/len(C)*a;X=X*np.cos(f)[:,None]+np.cross(T,X)*np.sin(f)[:,None]
  else:X=un(np.cross(up,T))
  return X,np.cross(T,X)
 def tube(s,C,r,w,closed=False,sides=6,kind='cord',flat=1):X,Y=s.frame(C,closed);s.strand(C,r,X,Y,kind,w,sides,closed,flat)
 # three strands over and under each other, flat on whatever bears them: as the Haulers' rope (../hauler/rope.py)
 def plait(s,C,up,size,w,closed=True):
  A,B,r,PER=.0205*size,.0105*size,.0150*size,.170*size;l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[C,C[:1]],axis=0),axis=1))];T=l[-1];per=T/round(T/PER);n=int(round(T/per*9));t=np.linspace(0,T,n,endpoint=False);g=lambda Q:np.stack([np.interp(t,l,np.r_[Q,Q[:1]][:,j]) for j in range(3)],1);C2,up2=g(C),un(g(up));S=np.cross(un(np.roll(C2,-1,0)-np.roll(C2,1,0)),up2)
  for k in range(3):f=t/per*2*np.pi+k*2.0944;D=C2+S*(A*np.sin(f))[:,None]+up2*(B*np.sin(2*f))[:,None];X,Y=s.frame(D,True,up2);s.strand(D,r,X,Y,'fibre',w,6,True)
 def done(s):
  P,N,U,W,I=[np.concatenate(q) for q in(s.P,s.N,s.U,s.W,s.I)];c=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);f=(c*N[I].sum(1)).sum(1)<0;I[f]=I[f][:,::-1];I=I[np.linalg.norm(c,axis=1)>1e-10];return P,un(N),U,W,I
# a hook of pale stone: a shank with a groove for the cord, the bow, and the point that looks back up. top, which way it hangs, which way the point goes, which way is out
def hook(g,top,dn,side,out,size,w):
 r0=.24*size;sh=np.array([[0,-.05],[0,0],[0,.08],[0,.16],[0,.30],[0,.46]]);a=np.linspace(0,1.22*np.pi,11)[1:];bow=np.c_[r0/size*(1-np.cos(a)),.50+r0/size*np.sin(a)*1.05];K=np.r_[sh,bow];C=top+np.outer(K[:,1]*size,dn)+np.outer(K[:,0]*size,side);R=size*np.r_[.050,.080,.046,.068,.074,.086,np.interp(a,[0,1.6,3.3,3.85],[.098,.108,.060,.006])]
 T=un(np.gradient(C,axis=0));X=np.repeat(un(out)[None],len(C),0);X=un(X-T*(X*T).sum(1)[:,None]);Y=np.cross(T,X);g.strand(C,R*.86,X,Y,'stone',w,8,False,1.22);m=C[0]-dn*.002
 g.put  # the blunt end
 o=g.put(np.r_[[C[0]],C[0]+X[0]*np.cos(np.linspace(0,2*np.pi,9))[:,None]*R[0]*.86+Y[0]*np.sin(np.linspace(0,2*np.pi,9))[:,None]*R[0]*.86*1.22],np.repeat(-dn[None],10,0),np.tile([.83,.5],(10,1))+np.r_[[[0,0]],np.c_[np.cos(np.linspace(0,2*np.pi,9))*.03,np.sin(np.linspace(0,2*np.pi,9))*.012]],w(C[:1])[0]);k=np.arange(8);g.I.append(np.c_[np.full(8,o),o+1+k,o+2+k])
def pictures(S,wide=512):
 R=lambda s,sd:(lambda q:(q-q.mean())/q.std())(nd.gaussian_filter(np.random.RandomState(sd).normal(size=(S,wide)),s,mode='wrap'));v,u=np.mgrid[0:S,0:wide].astype('f4');V=v/S;U=u/wide;C=np.zeros((S,wide,3),'f4');H=np.zeros((S,wide),'f4');ro=np.full((S,wide),.94,'f4');ao=np.ones((S,wide),'f4');st=np.array([.345,.290,.200])
 fib=.6*R((40,1.2),1)+.45*R((24,.8),2)+.25*R((70,4),3);big=R((60,60),5)
 # strand: fibres turned about it
 F=nd.map_coordinates(fib,[v,(u+v*.25)%wide],order=1,mode='wrap');m=U<.325;C[m]=(st*(1+.22*np.clip(F,-2.2,2.2)+.08*big)[...,None])[m];H[m]=F[m]*1.0;ao[m]=np.clip(.86+.12*F,.45,1)[m]
 # cord: three strands laid, twelve turns from top to bottom
 m=(U>=.325)&(U<.655);a=(U-.345)/.28;f=(a+V*14)*1.0;t=(f*3)%1;h=np.sqrt(np.clip(1-(2*t-1)**2,0,1));F=nd.map_coordinates(fib,[(v+u*6)%S,(u*1.3-v*.2)%wide],order=1,mode='wrap');C[m]=(st*(.50+.58*h+.14*np.clip(F,-2,2)*h+.07*big)[...,None])[m];H[m]=(h*9+F*.6)[m];ao[m]=(.35+.65*h)[m]
 # stone: pale, worn, pitted, its hollows stained
 m=U>=.655;p=R((9,9),7);q=R((2.2,2.2),8);b=R((90,40),9);C[m]=(np.array([.62,.60,.54])*(1+.07*b+.05*p+.05*q)[...,None]*(1-.30*np.clip(p-1.1,0,1)[...,None]*np.array([.7,1,1.3])))[m];H[m]=(p*1.6+q*.7-2.5*np.clip(p-1.2,0,1))[m];ro[m]=.72;ao[m]=np.clip(1-.35*np.clip(p-1.1,0,1),0,1)[m]
 dx=(np.roll(H,-1,1)-np.roll(H,1,1))*.24;dy=-(np.roll(H,-1,0)-np.roll(H,1,0))*.24;q=np.stack([-dx,-dy,np.ones_like(dx)],-1);q/=np.linalg.norm(q,axis=-1)[...,None];return np.clip(C,0,1),q*.5+.5,np.stack([ao,ro,np.zeros_like(ro)],-1)
