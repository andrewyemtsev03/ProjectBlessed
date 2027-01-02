# A SHELL DIVER out of the finished Rope man: wet, no hooks and coils at his belt, weed hanging from his shoulders, his hair and his cords.   HERO_MODULES=.. node body.mjs W; python make.py W  -> low_*.bin, rest.json, shelldiver_{color,normal,orm}.png; then FOE_DIR=world/foes node ../../shore-foes/9_pack.mjs W 6200
import sys,json,numpy as np;from PIL import Image;from scipy import ndimage as nd;from scipy.spatial import cKDTree;from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
W=sys.argv[1]+'/';r=lambda n,t,k:np.fromfile(W+'rope_'+n+'.bin',t).reshape(-1,k).copy();P,N,U,I,J,G=r('p','f4',3).astype('f8'),r('n','f4',3).astype('f8'),r('uv','f4',2),r('i','u4',3).astype(int),r('j','u1',4),r('w','f4',4);M=json.load(open(W+'rope.json'));BN=M['bones'];K={b[0]:i for i,b in enumerate(BN)};un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12);ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
# ---- hooks (pale stone, the right edge of the picture) and the coils that hang at his hips go; the belt and the crossed cords stay
q=np.unique(P.round(5),axis=0,return_inverse=True)[1].ravel();E=q[I];n=q.max()+1;_,l=connected_components(coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,2]])),shape=(n,n)));lab=l[q];off=np.zeros(len(P),bool)
for k in np.unique(lab[U[:,0]>.865]):
 m=lab==k
 if m.sum()<1000:off|=m
I=I[~off[I].any(1)];print('taken off',off.sum(),'corners')
full=np.zeros((len(P),len(BN)));np.add.at(full,(np.arange(len(P))[:,None],J),G);head=full[:,[K['Head'],K['Braid'],K['Neck']]].sum(1);arm=full[:,[K[s+k] for s in('Left','Right') for k in('ForeArm','Twist','Hand','Fingers','FingerTips','Thumb')]].sum(1)
# ---- weed: long ribbons that start on shoulders, hair and cords and lie down his back and chest
skin=(~off)&(U[:,0]<.865);T=cKDTree(P[skin]);SI=np.where(skin)[0];RR=np.random.RandomState(8);out=[[],[],[],[],[]];cnt=[len(P)]
def on(p,lift):
 d,j=T.query(p,k=6);w=1/(d+.004);w/=w.sum();c=(P[SI[j]]*w[:,None]).sum(0);nn=un((N[SI[j]]*w[:,None]).sum(0));h=(p-c)@nn;return p+nn*max(0,lift-h),nn,(full[SI[j]]*w[:,None]).sum(0)
def ribbon(p,L,w,seg,lift,v0,hang=0):
 p=p.copy();d=np.array([RR.uniform(-.18,.18),-1.,RR.uniform(-.1,.1)]);C,NN,WW=[],[],[];ph=RR.uniform(0,6)
 for i in range(seg+1):
  q,nn,wt=on(p,lift+.006*np.sin(i*1.7+ph)+.010*i/seg)
  if hang and i and q[1]<hang:q=p
  C.append(q);NN.append(nn);WW.append(wt);t=d-nn*(d@nn)*.85;t=un(t+np.array([.16*np.sin(i*1.3+ph),0,.10*np.cos(i+ph)]));p=q+t*L/seg
 C,NN,WW=map(np.array,(C,NN,WW));Tn=un(np.gradient(C,axis=0));S=un(np.cross(Tn,NN));e=np.linspace(0,1,seg+1);hw=w*np.interp(e,[0,.15,.6,1],[.45,1,.85,.06]);b=.006*np.sin(e*9+ph);A,B=C+S*hw[:,None]+NN*b[:,None],C-S*hw[:,None]-NN*b[:,None];v=np.empty((2*(seg+1),3));v[0::2],v[1::2]=A,B
 # lower down it goes with the trunk, not with the arm
 o=np.argsort(-WW,1)[:,:4];g=np.take_along_axis(WW,o,1);g/=g.sum(1,keepdims=True);o=np.repeat(o,2,0);g=np.repeat(g,2,0);k=RR.randint(3);uv=np.empty((2*(seg+1),2));uv[:,0]=.9415+.0185*k+np.tile([0,.0165],seg+1);uv[:,1]=np.repeat(v0+e*.30,2);nr=np.repeat(NN,2,0)
 i=np.arange(seg)*2;f=np.r_[np.c_[i,i+2,i+1],np.c_[i+1,i+2,i+3]]
 for sg in(1,-1):
  out[0].append(v-nr*.0007*(sg<0));out[1].append(nr*sg);out[2].append(uv);out[3].append(o);out[4].append(g);c=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=(c*nr[f[:,0]]).sum(1)*sg<0;h=f.copy();h[bad]=h[bad][:,::-1];I_.append(h+cnt[0]);cnt[0]+=len(v)
I_=[];x,y,z=P.T;body=skin&(arm<.05)
def sow(m,n,L,w,seg,lift=.012,hang=0):
 C=np.where(m)[0]
 for i in RR.choice(C,n,len(C)<n):ribbon(P[i]+N[i]*.004,RR.uniform(*L),RR.uniform(*w),seg,lift+RR.uniform(0,.022),RR.uniform(0,.65),hang)
sow(body&(head<.1)&(y>1.535)&(abs(x)>.075)&(abs(x)<.25),74,(.24,.52),(.014,.026),7)# the shoulders
sow(body&(head<.1)&(y>1.46)&(z<-.09),40,(.28,.60),(.014,.028),7)# the back
sow(skin&(head>.6)&(z<-.02)&(y>1.80),34,(.20,.42),(.009,.017),7,.008)# the hair
sow(skin&(U[:,0]>.80)&(y>1.16)&(z>0)&(head<.1),14,(.12,.26),(.008,.014),4,.010)# what caught in the cords
sow(skin&(y>1.06)&(y<1.16)&(head<.1)&(arm<.05),30,(.22,.42),(.010,.020),5,.018)# the belt
sow(skin&(y>.34)&(y<.46),8,(.10,.2),(.007,.011),3,.008)# the shins
P=np.r_[P]+0;A=[np.concatenate(q) for q in out];P,N,U,J,G=np.r_[P,A[0]],np.r_[N,A[1]],np.r_[U,A[2]],np.r_[J,A[3]],np.r_[G,A[4]];I=np.r_[I,np.concatenate(I_)]
used=np.unique(I);at=np.full(len(P),-1);at[used]=np.arange(len(used));P,N,U,J,G,I=P[used],N[used],U[used],J[used],G[used],at[I]
# ---- the picture: wet skin and cord are darker and shine, the mask stays as white as it is; the strip of pale stone becomes weed
rd=lambda n:np.asarray(Image.open(W+'rope_'+n+'.png').convert('RGB')).astype('f4')/255;col,nor,orm=rd('color'),rd('normal'),rd('orm');S,B=col.shape[:2];L=col@np.array([.3,.59,.11],'f4');mask=ss((nd.gaussian_filter(L,3)-.56)/.10)[...,None];white=ss((col.min(2)-.50)/.12)[...,None];k=np.maximum(mask*.0+white,0);wet=.66+.10*ss(nd.gaussian_filter(np.random.RandomState(3).rand(S//16,B//16),3).repeat(16,0).repeat(16,1)*14-6.5)[...,None]
skinny=ss((col[...,0]-col[...,1]-.06)/.05)[...,None];col=col*(k+(1-k)*wet*(1+.06*skinny))+0;orm[...,1]=np.clip(orm[...,1]*(k[...,0]+(1-k[...,0])*(.50+.16*(1-skinny[...,0]))),.25,1)
x0=int(.9385*B);hh,ww=S,B-x0;yy,xx=np.mgrid[0:hh,0:ww];u=xx/B+.9385;band=np.clip(((u-.9415)/.0185),0,2.999);j=band.astype(int);f=np.clip((band-j)/.892,0,1);R=np.random.RandomState(5);ns=lambda s:(lambda a:(a-a.mean())/a.std())(nd.gaussian_filter(R.normal(size=(hh,ww)),s,mode='wrap'));f1,f2,f3=ns((26,2)),ns((9,1)),ns((60,30))
base=np.array([[.13,.155,.055],[.175,.165,.06],[.10,.13,.06]])[j];c=base*(1+.20*f1+.12*f2+.20*f3)[...,None];rib=np.exp(-((f-.5)/.10)**2);c=c*(1+.45*rib[...,None]);rim=1-np.minimum(f,1-f)*6;c=c*(1+.35*np.clip(rim,0,1)[...,None]*np.array([1.2,1.0,.5]));col[:,x0:]=np.clip(c,0,1);orm[:,x0:]=np.stack([np.clip(.8+.1*f1,.5,1),np.full((hh,ww),.34),0*f1],-1);h=rib*3+f2*.5+np.sin(f*25)*.5;dx=(np.roll(h,-1,1)-np.roll(h,1,1))*.3;dy=-(np.roll(h,-1,0)-np.roll(h,1,0))*.3;q=np.stack([-dx,-dy,np.ones_like(dx)],-1);nor[:,x0:]=q/np.linalg.norm(q,axis=-1)[...,None]*.5+.5
for k_,a,t in(('p',P,'f4'),('n',un(N),'f4'),('uv',U,'f4'),('i',I,'u4'),('j',J,'u1'),('w',G,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k_+'.bin')
json.dump({'bones':BN,'kind':'shelldiver',**M['foe']},open(W+'rest.json','w'))
for k_,a in(('color',col),('normal',nor),('orm',orm)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'shelldiver_'+k_+'.png')
print('man',len(I),'triangles',len(P),'corners')
