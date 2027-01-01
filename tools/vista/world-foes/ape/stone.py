# What a Bough ape lets fall: the pale stone it throws, as big as its head, and fourteen leaflets that come down before it drops. One body, every part on a joint of its own: js/ape-things.js lays them in the world.   python stone.py W  -> low_*.bin, rest.json, apethings_*.png (then ../../shore-foes/9_pack.mjs W 400)
import sys,os,json,numpy as np;from PIL import Image;from scipy import ndimage as nd
W=sys.argv[1]+'/';os.makedirs(W,exist_ok=True);NF=14;B=[['root',None,[0,0,0]],['Stone','root',[0,0,0]]]+[['F%d'%i,'root',[0,0,0]] for i in range(NF)];P,N,U,J,I=[],[],[],[],[];c=0
# the stone: a broken lump with flats, no ball
R=np.random.RandomState(11);nt,np_=17,26;th,ph=np.meshgrid(np.linspace(0,np.pi,nt),np.linspace(0,2*np.pi,np_),indexing='ij');d=np.stack([np.sin(th)*np.cos(ph),np.cos(th),np.sin(th)*np.sin(ph)],-1);cut=R.randn(15,3);cut/=np.linalg.norm(cut,axis=1)[:,None];r=np.full(th.shape,1.25)
for n,h in zip(cut,R.uniform(.80,1.0,15)):q=d@n;r=np.minimum(r,np.where(q>.05,h/np.maximum(q,.05),9))
r=np.minimum(r,1.12);p=d*r[...,None]*np.array([.118,.096,.108]);p+=.0035*np.sin(d[...,[1,2,0]]*9+d*5)
a=np.gradient(p,axis=0);b=np.gradient(p,axis=1);n=np.cross(b,a);n[0]=[0,1,0];n[-1]=[0,-1,0];n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9;n*=np.sign((n*d).sum(-1,keepdims=True));i=np.arange(nt*np_).reshape(nt,np_);q=[i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]];F=np.concatenate([np.stack([q[0],q[2],q[1]],-1).reshape(-1,3),np.stack([q[0],q[3],q[2]],-1).reshape(-1,3)]);w=(np.cross(p.reshape(-1,3)[F[:,1]]-p.reshape(-1,3)[F[:,0]],p.reshape(-1,3)[F[:,2]]-p.reshape(-1,3)[F[:,0]])*n.reshape(-1,3)[F[:,0]]).sum(1)<0;F[w]=F[w][:,::-1]
P.append(p.reshape(-1,3));N.append(n.reshape(-1,3));U.append(np.stack([.02+.46*ph/(2*np.pi),.02+.96*th/np.pi],-1).reshape(-1,2));J.append(np.full(nt*np_,1));I.append(F);c=nt*np_
# leaflets: bent, pointed, seen from both sides; real size .16 to .26 m
for k in range(NF):
 L=R.uniform(.16,.26);H=L*R.uniform(.16,.22);v=np.linspace(0,1,7);half=H*np.sin(np.pi*v**.8)**.8;y=-.20*L*v*v+.03*L*np.sin(v*9+k)
 for s in(1,-1):
  p=np.concatenate([np.stack([e*half,y-.10*abs(e)*half*2+s*.0008,(v-.5)*L],-1) for e in(-1,0,1)]);n=np.tile([0,s,0],(21,1)).astype('f8');n[:,2]=s*.4*np.tile(v,3);n[:,0]=s*np.repeat([-.3,0,.3],7);n/=np.linalg.norm(n,axis=1)[:,None]
  f=[]
  for e in(0,1):
   for j in range(6):o=e*7+j;f+=[[o,o+1,o+7],[o+1,o+8,o+7]]
  f=np.array(f);t=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])[:,1];f=np.where((t*s<0)[:,None],f[:,::-1],f)
  P.append(p);N.append(n);U.append(np.stack([.52+.11*(k%4)+.05+.045*np.repeat([-1,0,1],7),.03+.94*np.tile(v,3)],-1));J.append(np.full(21,2+k));I.append(f+c);c+=21
P,N,U,I=(np.concatenate(q) for q in(P,N,U,I));j=np.zeros((c,4));j[:,0]=np.concatenate(J);w=np.zeros((c,4));w[:,0]=1
for k,a,t in(('p',P,'f4'),('n',N,'f4'),('uv',U,'f4'),('i',I,'u4'),('j',j,'u1'),('w',w,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
json.dump({'bones':B,'kind':'apethings','points':{},'height':.2,'length':.2,'ball':[0,1,0,9]},open(W+'rest.json','w'))
S=512;v,u=np.mgrid[0:S,0:S]/S;f=lambda s,seed:(lambda g:(g-g.min())/np.ptp(g))(nd.gaussian_filter(np.random.RandomState(seed).rand(S,S),s,mode='wrap'));a=.5*f(14,1)+.3*f(4,2)+.2*f(1.2,3);h=a+.5*f(2,7)
stone=np.array([.72,.68,.59])*(.62+.62*a[...,None]);stone=stone*(1-.45*(f(7,5)>.66)[...,None]*np.array([.8,.7,1]))
k=((u-.52)/.11).astype(int).clip(0,3);e=((u-.52)%.11)/.11*2-1;tone=np.array([[.20,.25,.075],[.30,.27,.085],[.36,.25,.10],[.24,.20,.08]])[k];leaf=tone*(.7+.5*a[...,None])*(1+.55*np.exp(-(e/.07)**2))[...,None]*(1-.18*(np.sin((v*34+abs(e)*5)*6.283)>.5))[...,None]
m=(u>.5)[...,None];col=np.where(m,leaf,stone);g=np.stack(np.gradient(h),0)*np.where(u>.5,2.5,9);nn=np.stack([-g[1],-g[0],np.ones((S,S))],-1);nn/=np.linalg.norm(nn,axis=-1,keepdims=True);orm=np.stack([.75+.25*a,np.where(u>.5,.72,.93),0*a],-1)
for n,q in(('color',col),('normal',nn*.5+.5),('orm',orm)):Image.fromarray((np.clip(q,0,1)*255+.5).astype('u1')).save(W+'apethings_'+n+'.png')
print('corners',c,'triangles',len(I))
