# THE BOAT HOOK of a Drowned watchman, 2.5 m: an old ash pole, grey and split, with rust running down it, a collar of iron, a spike and the bill that draws back. Made by hand.
#   python hook.py W  -> low_*.bin rest.json watchhook_{color,normal,orm}.png; then FOE_DIR=world/foes node ../../shore-foes/9_pack.mjs W 420
#   It lies along +z, its butt on the origin; the bill goes out to +x
import sys,os,json,numpy as np;from scipy import ndimage as nd;from PIL import Image
W=sys.argv[1]+'/';os.makedirs(W,exist_ok=True);un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12);R=np.random.RandomState(7);P,N,U,I=[],[],[],[];n=0
def tube(C,r,u0,u1,v0,v1,sides,flat=None,cap=True):
 global n
 C=np.array(C,float);r=np.broadcast_to(r,(len(C),)).astype(float);T=un(np.gradient(C,axis=0));X=np.array([0,1.,0]);X=un(X-T*(T@X)[:,None]);Y=np.cross(T,X);f=np.linspace(0,2*np.pi,sides+1);fl=np.ones(len(C)) if flat is None else np.broadcast_to(flat,(len(C),));d=X[:,None]*np.cos(f)[None,:,None]*fl[:,None,None]+Y[:,None]*np.sin(f)[None,:,None];p=C[:,None]+d*r[:,None,None];nn=un(X[:,None]*np.cos(f)[None,:,None]/fl[:,None,None]+Y[:,None]*np.sin(f)[None,:,None]);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];l/=l[-1];uv=np.stack(np.broadcast_arrays((u0+(u1-u0)*f/2/np.pi)[None],(v0+(v1-v0)*l)[:,None]),-1)
 k,s=len(C),sides+1;P.append(p.reshape(-1,3));N.append(nn.reshape(-1,3));U.append(uv.reshape(-1,2));a=(np.arange(k-1)[:,None]*s+np.arange(sides)).ravel();I.append(np.r_[np.c_[a,a+1,a+s],np.c_[a+1,a+s+1,a+s]]+n);n+=k*s
 if cap:
  for e,sg in((0,-1),(k-1,1)):
   o=n;P.append(np.r_[[C[e]],p[e]]);N.append(np.repeat((T[e]*sg)[None],s+1,0));U.append(np.tile([(u0+u1)/2,(v0,v1)[e>0]*.98+.01],(s+1,1)));j=np.arange(sides);I.append(np.c_[np.full(sides,o),o+1+j,o+2+j]);n+=s+1
z=np.linspace(0,2.10,22);bend=np.c_[.010*np.sin(z*2.1+.4),.008*np.sin(z*2.9+1),z];rr=.0265-.0040*z/2.1+.0009*np.sin(z*23);rr[0]*=1.10;tube(bend,rr,0,.5,0,1,9);e=bend[-1]
tube([e+[0,0,-.20],e+[0,0,-.19],e+[0,0,.0],e+[0,0,.05]],[.0285,.0300,.0265,.0185],.52,.98,0,.35,9)# the socket
for s in(-.165,-.055):tube([e+[0,0,s-.011],e+[0,0,s],e+[0,0,s+.011]],[.0305,.0340,.0305],.52,.98,.36,.42,9)
tube([e+[0,0,.03],e+[0,0,.15],e+[0,0,.30],e+[0,0,.40]],[.0180,.0155,.0125,.0015],.52,.98,.42,.75,7,[1,.85,.7,.6])# the spike
a=np.linspace(0,1,12);b=np.c_[.155*np.sin(a*np.pi*.62)*1.05,0*a,.06+.145*np.sin(a*np.pi)*1.0-.135*a**2];b[:,0]+=.004;tube(e+b,np.interp(a,[0,.5,.9,1],[.0155,.0140,.0085,.0015]),.52,.98,.75,1,7,[.75]*12)# the bill: out, and back toward him
P,N,U,I=[np.concatenate(q) for q in(P,N,U,I)];c=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);bad=(c*N[I].sum(1)).sum(1)<0;I[bad]=I[bad][:,::-1];I=I[np.linalg.norm(c,axis=1)>1e-10]
S=1024;ns=lambda s,k:(lambda q:(q-q.mean())/q.std())(nd.gaussian_filter(np.random.RandomState(k).normal(size=(S,S)),s,mode='wrap'));v,u=np.mgrid[0:S,0:S]/S;g1,g2,g3=ns((70,1.6),1),ns((24,1),2),ns((60,30),3);crack=np.clip(ns((90,1.2),4)-1.7,0,1);wood=np.array([.37,.34,.28])*(1+.17*g1+.10*g2+.14*g3)[...,None]*(1-.75*crack)[...,None];run=np.clip((v-.72)/.28,0,1)*np.clip(.6+.5*ns((50,5),5),0,1);wood=wood*(1-.6*run[...,None])+np.array([.20,.085,.035])*.6*run[...,None];alg=np.clip(ns((30,22),6)-.5,0,1)[...,None]*.5*(v<.5)[...,None];wood=wood*(1-alg)+np.array([.085,.105,.050])*alg
q1,q2=ns(14,8),ns(3,9);iron=np.array([.105,.085,.072])*(1+.20*q2)[...,None];rust=np.clip(.45+.5*q1+.2*q2,0,1)[...,None];iron=iron*(1-rust)+np.array([.235,.105,.045])*(1+.25*q2)[...,None]*rust;m=u>.51;C=np.where(m[...,None],iron,wood);H=np.where(m,q2*1.3+q1*1.5,g1*1.6+g2*.7-5*crack);dx,dy=(np.roll(H,-1,1)-np.roll(H,1,1))*.28,-(np.roll(H,-1,0)-np.roll(H,1,0))*.28;nr=un(np.stack([-dx,-dy,np.ones_like(dx)],-1))*.5+.5;orm=np.stack([np.where(m,1-.15*rust[...,0],1-.5*crack),np.where(m,.50+.28*rust[...,0],.56+.05*g2),np.where(m,.55*(1-rust[...,0]),0)],-1)
j=np.zeros((len(P),4),'u1');j[:,0]=1;w=np.zeros((len(P),4),'f4');w[:,0]=1
for k,x,t in(('p',P,'f4'),('n',N,'f4'),('uv',U,'f4'),('i',I,'u4'),('j',j,'u1'),('w',w,'f4')):np.asarray(x).astype(t).tofile(W+'low_'+k+'.bin')
json.dump({'bones':[['root',None,[0,0,0]],['Pole','root',[0,0,0]]],'kind':'watchhook','points':{},'height':.2,'length':2.5,'ball':[0,0,1.25,1.3]},open(W+'rest.json','w'))
for k,x in(('color',C),('normal',nr),('orm',orm)):Image.fromarray((np.clip(x,0,1)*255+.5).astype('u1')).save(W+'watchhook_'+k+'.png')
np.savez(W+'low.npz',p=P.astype('f4'),n=N.astype('f4'),uv=U.astype('f4'),i=I);print('hook',len(I),'triangles, long',np.ptp(P[:,2]).round(2))
