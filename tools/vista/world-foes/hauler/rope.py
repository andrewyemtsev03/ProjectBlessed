# The Haulers' rope: half of one, 2 m, three strands plaited, a joint at each of nine points; two of them meet in the middle and are one rope until it is cut.   python rope.py W  -> W/low_*.bin, rope_*.png, rest.json (then ../../shore-foes/9_pack.mjs W 700)
# js/rope.js lays the joints where the rope hangs. Its plait is the one on the sculpt's chest.
import sys,os,json,numpy as np;from PIL import Image;from scipy import ndimage as nd
W=sys.argv[1]+'/';os.makedirs(W,exist_ok=True);N,L=8,.264;LEN=N*L;A,B,r,PER=.0205,.0105,.0150,.170;SEG=int(LEN/PER*9);S=6;P,NR,UV,I=[],[],[],[]
mid=lambda t,k:np.array([A*np.sin(t+k*2.0944),B*np.sin(2*(t+k*2.0944)),0])
for k in range(3):
 o=sum(map(len,P));z=np.linspace(0,LEN,SEG+1);C=np.array([mid(q/PER*2*np.pi,k) for q in z]);C[:,2]=z;T=np.gradient(C,z,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
 X=np.cross(T,[0,1,0]);X/=np.linalg.norm(X,axis=1)[:,None];Y=np.cross(X,T);p,n,u=[],[],[]
 for s in range(S+1):a=s/S*2*np.pi;d=X*np.cos(a)+Y*np.sin(a);p.append(C+d*r);n.append(d);u.append(np.c_[np.full(len(z),s/S+k*.33),z*4.2])
 P.append(np.stack(p,1).reshape(-1,3));NR.append(np.stack(n,1).reshape(-1,3));UV.append(np.stack(u,1).reshape(-1,2));i=np.arange(SEG)[:,None]*(S+1)+np.arange(S)[None]+o;i=i.ravel();I+=[np.c_[i,i+1,i+S+1],np.c_[i+1,i+S+2,i+S+1]]
# the end, where it may be cut: loose fibres, inside the other half as long as it is whole
R=np.random.RandomState(4)
for j in range(26):
 o=sum(map(len,P));a=R.uniform(0,2*np.pi);q=np.array([np.cos(a)*A*R.uniform(.2,1.2),np.sin(a)*B*R.uniform(.2,2),LEN-.02]);e=q+[np.cos(a)*R.uniform(.0,.03),np.sin(a)*R.uniform(0,.03),R.uniform(.03,.075)];s=np.array([-np.sin(a),np.cos(a),0])*.0035;n=np.array([np.cos(a),np.sin(a),.2]);P.append(np.array([q+s,q-s,e]));NR.append(np.array([n,n,n]));UV.append(np.array([[.1,.1],[.14,.1],[.12,.35]])+R.rand(2));I+=[np.array([[o,o+1,o+2],[o+1,o,o+2]])]
P,NR,UV,I=map(np.concatenate,(P,NR,UV,I));c=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);f=(c*NR[I].mean(1)).sum(1)<0;f[-52:]=False;I[f]=I[f][:,::-1];NR/=np.linalg.norm(NR,axis=1)[:,None]
h=np.clip(P[:,2]/L,0,N-1e-6);j=h.astype(int);w=h-j;w=w*w*(3-2*w)*.5+w*.5;J=np.zeros((len(P),4),'u1');J[:,0]=j+1;J[:,1]=j+2;G=np.zeros((len(P),4),'f4');G[:,0]=1-w;G[:,1]=w
for k,a,t in(('p',P,'f4'),('n',NR,'f4'),('uv',UV,'f4'),('i',I,'u4'),('j',J,'u1'),('w',G,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
json.dump({'bones':[['root',None,[0,0,0]]]+[['R%d'%i,'root',[0,0,round(i*L,4)]] for i in range(N+1)],'kind':'rope','points':{},'height':.06,'length':LEN,'ball':[0,0,0,4]},open(W+'rest.json','w'))
# fibres, turned about the strand; the picture goes on over its edges
n=512;g=lambda s,sd:(lambda q:(q-q.mean())/q.std())(nd.gaussian_filter(np.random.RandomState(sd).normal(size=(n,n)),s,mode='wrap'));F=.6*g((34,1.3),1)+.45*g((20,.8),2)+.25*g((60,4),3);v,u=np.mgrid[0:n,0:n];F=nd.map_coordinates(F,[v,(u+v)%n],order=1,mode='wrap');big=g((40,40),5);H=F
col=np.array([.50,.425,.315])*(1+.20*np.clip(F,-2.2,2.2)+.07*big)[...,None];col=col*(1-np.array([0,.02,.06])*np.clip(big,0,2)[...,None]);dx=(np.roll(H,-1,1)-np.roll(H,1,1))*.30;dy=-(np.roll(H,-1,0)-np.roll(H,1,0))*.30;q=np.stack([-dx,-dy,np.ones_like(dx)],-1);q/=np.linalg.norm(q,axis=-1)[...,None]
orm=np.stack([np.clip(.86+.12*F,.45,1),np.full((n,n),.94),np.zeros((n,n))],-1)
for k,a in(('color',col),('normal',q*.5+.5),('orm',orm)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'rope_'+k+'.png')
print('half a rope',len(I),'triangles',len(P),'corners')
