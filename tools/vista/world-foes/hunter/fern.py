# THE FERN of the Night Hunter's glade: a crown of fronds over a dark root, one bone to each frond, so that it can sway, turn against the wind and lie down when it is cut; the stumps stay. Made by hand of the same frond as his cloak (frond.py).
#   python fern.py W C   -> W (the fern) and C (the chaff), each low_*.bin rest.json hunterfern_ / hunterchaff_{color,normal,orm}.png   then FOE_DIR=world/foes node ../../shore-foes/9_pack.mjs W 3000, C 200
import sys,os,json,numpy as np;from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from frond import *
W=sys.argv[1]+'/';os.makedirs(W,exist_ok=True);R=np.random.RandomState(21);H=Heap();A=[(a+j,e,l) for n,e,l,o in((7,24,1.34,.0),(7,44,1.24,.45),(6,66,1.02,.2)) for a,j,e,l in zip(np.arange(n)*2*np.pi/n+o,R.normal(size=n)*.10,e+R.normal(size=n)*5,l*(1+.08*R.normal(size=n)))];NB=['root','Crown']+['F%d'%i for i in range(len(A))];B=len(NB);BN=[['root',None,[0,0,0]],['Crown','root',[0,0,0]]]
LEAF=(.004,.004,.700,.996);STALK=(.722,.01,.778,.99);BARK=(.80,.01,.995,.99);dg=np.pi/180
for i,(a,e,l) in enumerate(A):
 d=np.array([np.sin(a),0,np.cos(a)]);up=np.array([0,1.,0]);r0=d*(.10-.07*(e>35)-.02*(e>55))+up*(.16+.05*(e>35)+.04*(e>55));w=np.zeros(B);w[2+i]=1;BN.append(['F%d'%i,'Crown',r0.round(4).tolist()])
 # it rises, bends over by its own weight, and its tip hangs
 m=18;t=np.linspace(0,1,m);an=e*dg-(e*dg+(.30+.25*R.rand()))*np.clip((t-.05)/.95,0,1)**1.35;s=np.array([np.cos(a),0,-np.sin(a)]);C=[r0];tw=R.normal()*.25
 for k in range(1,m):C.append(C[-1]+(d*np.cos(an[k])+up*np.sin(an[k])+s*tw*t[k]**2)*l/(m-1))
 C=np.array(C);C[:,1]=np.maximum(C[:,1],.05);Tn=un(np.gradient(C,axis=0));q=un(up-d*.15-Tn*((up-d*.15)*Tn).sum(1)[:,None]);frond(H,C,q,lambda t,w=w:np.repeat(w[None],len(t),0),.215*l/1.25,25,LEAF,STALK,R,bare=.13,droop=.20,wide=1.20)
 # its stump
 c=np.array([r0,r0+(d*np.cos(an[1])+up*np.sin(an[1]))*(.10+.05*R.rand())]);sd=un(np.cross(c[1]-c[0],d+up*.3));o=un(np.cross(sd,c[1]-c[0]));ps=[];ns=[];uv=[]
 for z,rr in((0,.014),(1,.011)):
  for b in range(5):f=b/4*2*np.pi;nn=sd*np.cos(f)+o*np.sin(f);ps.append(c[z]+nn*rr);ns.append(nn);uv.append([STALK[0]+(STALK[2]-STALK[0])*b/4,.1+.1*z])
 ps.append(c[1]);ns.append(un(c[1]-c[0]));uv.append([(BARK[0]+BARK[2])/2,.985]);f=[[b,b+1,b+5] for b in range(4)]+[[b+1,b+6,b+5] for b in range(4)]+[[10,b+5,b+6] for b in range(4)];wc=np.zeros((len(ps),B));wc[:,1]=1;H.add(np.array(ps),np.array(ns),np.array(uv),wc,f)
# the root it stands on: old leaf bases, dark
n,m=14,6;v=np.linspace(0,1,m);f=np.linspace(0,2*np.pi,n+1);rr=np.interp(v,[0,.25,.7,1],[.24,.185,.13,.02]);hh=np.interp(v,[0,.25,.7,1],[-.03,.07,.20,.235]);ru=1+.10*np.sin(f*7)[None]*(1-v[:,None]);p=np.stack([np.sin(f)[None]*rr[:,None]*ru,np.repeat(hh[:,None],n+1,1),np.cos(f)[None]*rr[:,None]*ru],-1);nn=un(np.stack([np.repeat(np.sin(f)[None],m,0),np.repeat((.3+v*1.2)[:,None],n+1,1),np.repeat(np.cos(f)[None],m,0)],-1));uv=np.stack(np.broadcast_arrays((BARK[0]+(BARK[2]-BARK[0])*f/2/np.pi)[None],(.02+.9*v)[:,None]),-1);a=(np.arange(m-1)[:,None]*(n+1)+np.arange(n)).ravel();wc=np.zeros((m*(n+1),B));wc[:,1]=1;H.add(p.reshape(-1,3),nn.reshape(-1,3),uv.reshape(-1,2),wc,np.r_[np.c_[a,a+1,a+n+1],np.c_[a+1,a+n+2,a+n+1]])
P,N,U,w,I=H.all();I=faces(P,N,I);P,N,U,w,I=both(P,N,U,w,I);j=np.zeros((len(P),4),'u1');j[:,0]=w.argmax(1);g=np.zeros((len(P),4),'f4');g[:,0]=1
S=1024;col=np.zeros((S,S,3));col[:]=[.16,.13,.05];orm=np.zeros((S,S,3));orm[:]=[1,.62,0];lw=int(.704*S);c,h=leaves(lw,S,seed=9);hh=np.zeros((S,S));col[:,:lw]=c;hh[:,:lw]=h;x0=int(.79*S);q=np.random.RandomState(2).normal(size=(S,S-x0));b=nd.gaussian_filter(q,(26,2));b/=b.std();b2=nd.gaussian_filter(q,(6,5));b2/=b2.std();col[:,x0:]=np.array([.075,.052,.030])*(1+.28*b+.15*b2)[...,None];col[int(.96*S):,x0:]=[.30,.33,.14];hh[:,x0:]=b*2;orm[:,x0:,1]=.9;dx,dy=(np.roll(hh,-1,1)-np.roll(hh,1,1))*.25,-(np.roll(hh,-1,0)-np.roll(hh,1,0))*.25;nr=un(np.stack([-dx,-dy,np.ones_like(dx)],-1))*.5+.5
for k,a,t in(('p',P,'f4'),('n',un(N),'f4'),('uv',U,'f4'),('i',I,'u4'),('j',j,'u1'),('w',g,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
json.dump({'bones':BN,'kind':'hunterfern','points':{},'height':1.0,'length':2.4,'ball':[0,.5,0,1.7]},open(W+'rest.json','w'));np.savez(W+'low.npz',p=P.astype('f4'),n=un(N).astype('f4'),uv=U.astype('f4'),i=I)
for k,a in(('color',col),('normal',nr),('orm',orm)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'hunterfern_'+k+'.png')
print('fern',len(I),'triangles',len(P),'corners',len(A),'fronds')
# ---- THE CHAFF: scraps of leaf, one bone to each, for what he throws up and what a stroke takes off a fern (js/hunter.js)
C=sys.argv[2]+'/';os.makedirs(C,exist_ok=True);n=56;L=[];p,nn,uv,i,j=[],[],[],[],[]
for k in range(n):
 l=.05+.07*R.rand();b=l*(.26+.12*R.rand());dry=k%5<2;v0,v1=(.05,.95);q=int(R.randint(4));lf=(LEAF[2]-LEAF[0])/4;u0=LEAF[0]+q*lf+.02;u1=u0+lf-.04;c=.18*l
 if dry:u0,u1,v0,v1=.83,.97,.1+.1*R.rand(),.3+.5*R.rand()
 for sd in(1,-1):
  o=len(p);p+=[[-b,0,0],[0,c*.4,-l/2],[0,-c*.4,l/2],[b,c*.3,0]];nn+=[[0,sd,0]]*4;uv+=[[u0,(v0+v1)/2],[(u0+u1)/2,v0],[(u0+u1)/2,v1],[u1,(v0+v1)/2]];i+=([[o,o+2,o+1],[o+1,o+2,o+3]] if sd>0 else [[o,o+1,o+2],[o+1,o+3,o+2]]);j+=[[k+1,0,0,0]]*4
g=np.zeros((len(p),4),'f4');g[:,0]=1
for k,a,t in(('p',p,'f4'),('n',nn,'f4'),('uv',uv,'f4'),('i',i,'u4'),('j',j,'u1'),('w',g,'f4')):np.asarray(a).astype(t).tofile(C+'low_'+k+'.bin')
json.dump({'bones':[['root',None,[0,0,0]]]+[['L%d'%k,'root',[0,0,0]] for k in range(n)],'kind':'hunterchaff','points':{},'height':1.0,'length':2.0,'ball':[0,.5,0,4]},open(C+'rest.json','w'))
for k,a in(('color',col),('normal',nr),('orm',orm)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).resize((256,256)).save(C+'hunterchaff_'+k+'.png')
