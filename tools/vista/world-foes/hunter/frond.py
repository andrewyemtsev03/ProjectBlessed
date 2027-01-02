# ONE FERN FROND as real leaves, no cut-out picture: a stalk that arches, and to either side leaflets that grow shorter toward the tip. The cloak of the Night Hunter (make.py) and the ferns of his glade (fern.py) are made of it.
import numpy as np;from scipy import ndimage as nd
un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
class Heap:
 def __init__(s):s.P,s.N,s.U,s.W,s.I,s.n=[],[],[],[],[],0
 def add(s,p,n,u,w,i):s.P.append(p);s.N.append(un(n));s.U.append(u);s.W.append(w);s.I.append(np.asarray(i)+s.n);s.n+=len(p)
 def all(s):return[np.concatenate(q) for q in(s.P,s.N,s.U,s.W,s.I)]
# C (m,3) the stalk from root to tip, Q (m,3) which way the frond looks, w(points along 0..1)->weights (k,bones); L half its width, uv: box of the leaves and box of the stalk (u0,v0,u1,v1)
def frond(H,C,Q,w,L,pairs,leafs,stalk,R,bare=.10,droop=.22,ahead=.55,back=False,wide=1.25):
 t0=np.linspace(0,1,len(C));at=lambda t:np.stack([np.interp(t,t0,C[:,k]) for k in range(3)],-1);qa=lambda t:un(np.stack([np.interp(t,t0,Q[:,k]) for k in range(3)],-1));t=bare+(1-bare)*(np.arange(pairs)+.5)/pairs;long=np.linalg.norm(np.diff(C,axis=0),axis=1).sum();c=at(t);q=qa(t);T=un(at(np.minimum(t+.02,1))-at(np.maximum(t-.02,0)));S=un(np.cross(T,q));q=un(np.cross(S,T));prof=np.interp(t,[0,.12,.32,.62,.86,1],[.45,.82,1,.76,.38,.06])*L;b=long*(1-bare)/pairs*wide*.5;wt=w(t)
 for sg in(1,-1):
  l=prof*(1+.10*R.normal(size=pairs));a=ahead+.10*R.normal(size=pairs)+.5*t**3;d=un(S*sg*np.cos(a)[:,None]+T*np.sin(a)[:,None]);e=un(np.cross(d,q));lift=(.10*R.normal(size=pairs))[:,None]*q
  m=c+d*(l*.52)[:,None]-q*(l*droop*.22)[:,None]+lift*(l*.5)[:,None];z=c+d*l[:,None]-q*(l*droop)[:,None]+lift*l[:,None];bb=b*np.interp(t,[0,.7,1],[1,1,.55])[:,None];tw=q+d*.18
  p=np.stack([c-e*bb*.80,c+e*bb*.80,m-e*bb,m+e*bb,z],1).reshape(-1,3);n=np.stack([q-e*.30*sg,q+e*.30*sg,tw-e*.35,tw+e*.35,tw+d*.25],1).reshape(-1,3);k=R.randint(0,4,pairs);u0,v0,u1,v1=leafs;du=(u1-u0)/4;x0=u0+du*(k+.06);x1=u0+du*(k+.94);va=v0+(v1-v0)*R.uniform(0,.30,pairs);vb=va+(v1-v0)*.68
  uv=np.stack([np.c_[x0,va],np.c_[x1,va],np.c_[x0,va*.48+vb*.52],np.c_[x1,va*.48+vb*.52],np.c_[(x0+x1)/2,vb]],1).reshape(-1,2);o=np.arange(pairs)[:,None]*5;f=np.concatenate([o+[0,2,1],o+[1,2,3],o+[2,4,3]]);H.add(p,n,uv,np.repeat(wt,5,0),f)
 # the stalk: a flat three-sided rib on top
 k=max(5,len(C)//2);t=np.linspace(0,1,k);c=at(t);q=qa(t);T=un(np.gradient(c,axis=0));S=un(np.cross(T,q));r=(.0085*np.interp(t,[0,1],[1,.25])*np.clip(L/.16,.6,1.6))[:,None];p=np.stack([c-S*r-q*r*.3,c+q*r,c+S*r-q*r*.3],1).reshape(-1,3);n=np.stack([q*.5-S,q,q*.5+S],1).reshape(-1,3);u0,v0,u1,v1=stalk;uv=np.stack(np.broadcast_arrays(np.array([u0+.1*(u1-u0),(u0+u1)/2,u1-.1*(u1-u0)])[None],(v0+(v1-v0)*t)[:,None]),-1).reshape(-1,2);o=np.arange(k-1)[:,None]*3;f=np.concatenate([o+[0,1,3],o+[1,4,3],o+[1,2,4],o+[2,5,4]]);H.add(p,n,uv,np.repeat(w(t),3,0),f)
def faces(P,N,I):# all look the way their corners do
 c=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);bad=(c*N[I].sum(1)).sum(1)<0;I=I.copy();I[bad]=I[bad][:,::-1];return I[np.linalg.norm(c,axis=1)>1e-10]
def both(P,N,U,W,I):# and the same from below
 n=len(P);return np.r_[P,P-N*.0008],np.r_[N,-N],np.r_[U,U],np.r_[W,W],np.r_[I,I[:,::-1]+n]
# the picture of four leaflets side by side (w x h, root at the top), and the stalk: colour, height
def leaves(w,h,seed=3,deep=(.050,.098,.026),pale=(.125,.190,.050),old=(.20,.155,.050)):
 R=np.random.RandomState(seed);ns=lambda s:(lambda a:(a-a.mean())/a.std())(nd.gaussian_filter(R.normal(size=(h,w)),s,mode='wrap'));y,x=np.mgrid[0:h,0:w];k=np.minimum(x*4//w,3);f=(x/w*4-k);d=np.abs(f-.5)*2;v=y/h;a,b,c=ns((h*.06,w*.02)),ns((3,3)),ns((h*.2,w*.1))
 vein=np.abs(((v*26+d*2.2)%1)-.5)*2;rib=np.exp(-(d/.10)**2);g=np.clip(.42+.16*c+.10*a+.18*(1-d)+.10*vein,0,1)[...,None];col=np.array(deep)*(1-g)+np.array(pale)*g;col=col*(1+.10*b)[...,None];tone=np.array([1.,.86,1.12,.95])[k][...,None];col=col*tone;edge=np.clip((d-.80)/.2,0,1)*np.clip(.5+c*.6,0,1);col=col*(1-.55*edge[...,None])+np.array(old)*.55*edge[...,None];col=col*(1-.5*rib[...,None])+np.array([.17,.20,.07])*.5*rib[...,None];return np.clip(col,0,1),rib*2.2+vein*.5-d*1.2+b*.15
