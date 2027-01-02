# The last hand on the Hermit's stone: what the sculpt's picture does not reach (the break, the hollow, the crack through the face) becomes broken limestone; then the sea: a dark line round the neck, slime below, moss on top, limpets near the neck, creepers over the brow.   python headpaint.py W   after 6_bake.py (color rm normal ao, 2048, .05)   -> low_*.bin rest.json hermithead_*.png, then 9_pack.mjs W 8000
import sys,os,json,numpy as np;from PIL import Image;from scipy import ndimage as nd;from scipy.spatial import cKDTree
W=sys.argv[1]+'/';HERE=os.path.dirname(os.path.abspath(__file__));rd=lambda n:np.asarray(Image.open(W+'bake_'+n+'.png').convert('RGB')).astype('f4')/255;C,RM,N,AO=rd('color'),rd('rm'),rd('normal'),rd('ao')[...,0];S=C.shape[0];L=np.load(W+'low.npz');ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1));K=np.array([.3,.59,.11],'f4');I=L['i'];P=L['p'].astype('f8');Nr=L['n'];half=L['w'][:,1:].argmax(1)
X=np.zeros((S,S,6),'f4');cov=np.zeros((S,S),bool);A=np.c_[P,Nr]
for q,p in zip(L['uv'][I]*S-.5,A[I]):
 a,b,c=q;D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
 if abs(D)<1e-9:continue
 x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+1,S);v,u=np.mgrid[y0:y1,x0:x1];s=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(v-a[1]))/D;t=((b[0]-a[0])*(v-a[1])-(u-a[0])*(b[1]-a[1]))/D;m=(s>=-.02)&(t>=-.02)&(s+t<=1.02);X[v[m],u[m]]=p[0]+s[m][:,None]*(p[1]-p[0])+t[m][:,None]*(p[2]-p[0]);cov[v[m],u[m]]=True
J=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);X=X[J[0],J[1]];met=C.max(2)>.012;met=met[J[0],J[1]];C,RM,N=(q[J[0],J[1]] for q in(C,RM,N));AO=AO[J[0],J[1]]
# how far from the sculpt's own skin it lies
M=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3);raw=np.fromfile(W+'mid_raw.bin','f4');_,j=cKDTree(M[::3]).query(X[...,:3][cov],workers=6);br=np.zeros((S,S),'f4');br[cov]=raw[::3][j];br=br[J[0],J[1]];br=np.maximum(ss(br*1.6-.3),~met)
x,y,z,nx,ny,nz=np.moveaxis(X,2,0)
def noise(f,seed):r=np.random.RandomState(seed).rand(56,56,56).astype('f4');return nd.map_coordinates(r,[((q+6)*f)%55 for q in(x,y,z)],order=1)
n1,n2,n3,n4=noise(1.3,1),noise(3.7,2),noise(9,3),noise(24,4);n=.45*n1+.3*n2+.25*n3
# broken stone: paler, sharp-grained; inside the hollow it is dark and wet
inside=ss((y-.2)/.3)*ss((.1-z)/.9)*ss((1.55-np.hypot(x/1.35,(y-2.0)/1.5)*1.25)/.3)*br
b=np.array([.50,.465,.385],'f4')*(.72+.30*n3+.22*n4+.12*n1)[...,None];H=(n3*.5+n4*.35+noise(55,7)*.22);deep=ss((-.5-z)/2.2);b=b*(1-(.30+.40*deep)*inside)[...,None]*(1-.25*inside[...,None]*np.array([.9,.35,.7],'f4'))
own=C*np.array([.80,.765,.70],'f4');lum=(own@K)[...,None];own=lum+(own-lum)*.9;k=br[...,None];col=own*(1-k)+b*k
# the same stone's bumps, in the picture's own frame
gy,gx=np.gradient(nd.gaussian_filter(H,.8));V=N*2-1;V[...,2]=np.sqrt(np.clip(1-V[...,0]**2-V[...,1]**2,0,1));q=np.stack([-gx*5,gy*5,np.ones_like(gx)],-1);q/=np.linalg.norm(q,axis=-1)[...,None];V=V*(1-k)+q*k;V/=np.linalg.norm(V,axis=-1)[...,None]
# the sea
wob=.35*(n1-.5)+.16*(n2-.5);low=ss((1.05+wob-y)/.35);neck=ss((z+.55+wob*.8)/.30)*(1-.55*inside);tide=np.exp(-((y-1.10-wob)/.13)**2)+np.exp(-((z+.62+wob*.8)/.10)**2)*(1-inside)
slime=np.array([.105,.125,.060],'f4');wet=np.clip(low*.72+neck*.42,0,.8)*(.55+.6*n2);col=col*(1-wet[...,None])+(slime*(.7+.8*n3)[...,None]+col*.25)*wet[...,None];col*=(1-.5*np.clip(tide,0,1)*(.5+.7*n2))[...,None]
run=ss((noise(6,9)*.6+n1*.5-.62)/.12)*ss((-nz*0+.75-abs(ny))/.3)*(1-br);col*=(1-.30*run)[...,None]
cav=ss((.80-AO)/.35);moss=ss((n1*.55+n2*.35+.30*cav+.10*n4-.56-.10*(y<2.0))/.10)*ss((ny-.15)/.45)*(1-.75*br)*ss((y-1.3)/.6)*(1-ss((z+.9)/.5)*.6)
mc=np.array([.135,.175,.035],'f4')*(.55+.9*n4+.35*n3)[...,None];col=col*(1-moss[...,None])+mc*moss[...,None];ao=np.clip(AO,0,1)**1.1*(1-.25*inside*deep);rough=(.90*(1-br)+.86*br)*(1-.38*np.clip(low+.5*neck,0,1))*(1-moss)+.97*moss
orm=np.stack([ao,np.clip(rough,.35,1),0*ao],-1)
# ---- a strip below the picture: limpet, leaf, stalk
E=256;HH=S+E;up=lambda a,f:np.r_[a,np.broadcast_to(np.array(f,'f4'),(E,S,3)).copy()];col,nor,orm=up(col,(.2,.2,.1)),up(V*.5+.5,(.5,.5,1)),up(orm,(1,.8,0))
im=Image.open(os.path.join(HERE,'ref','part-claw.png')).convert('RGB');c0=np.asarray(im.crop((76,792,190,902)).resize((240,240),Image.LANCZOS)).astype('f4')/255;col[S+8:S+248,8:248]=c0*np.array([.80,.76,.66])
v,u=np.mgrid[0:240,0:240]/239.;r=np.random.RandomState(3)
for i in range(3):# three leaves, heart-shaped ones with their veins
 ox=264+i*248;cx=abs(u-.5)*2;ve=np.exp(-((u-.5)/.018)**2)+.6*np.exp(-(((v*6+cx*2.2)%1-.5)/.10)**2)*(cx<.9);g=np.array([(.110,.190,.040),(.140,.215,.050),(.190,.215,.060)][i]);f=nd.gaussian_filter(r.rand(240,240),6);f=(f-f.mean())/f.std();a=g*(1+.16*f+.20*(1-cx))[...,None];a=a*(1-.5*ve[...,None])+np.array([.27,.33,.11])*.5*ve[...,None];col[S+8:S+248,ox:ox+240]=a;orm[S+8:S+248,ox:ox+240]=[1,.55,0]
 h=nd.gaussian_filter(ve+.25*f,1.2);nor[S+8:S+248,ox:ox+240]=(lambda w:w/np.linalg.norm(w,axis=-1)[...,None]*.5+.5)(np.stack([-np.gradient(h,axis=1)*3,np.gradient(h,axis=0)*3,np.ones_like(h)],-1))
col[S+8:S+248,1010:1250]=np.array([.16,.115,.065])*(1+.3*np.sin(v*90))[...,None]
at=lambda ox,a,b:np.stack([(ox+a*240)/S,(S+8+b*240)/HH],-1)
# ---- limpets and creepers, as geometry
out={k:[v] for k,v in(('p',P),('n',Nr),('uv',L['uv']*[1,S/HH]),('i',I),('h',half))};O=len(P)
def put(p,nn,uv,t,h):
 global O
 out['p'].append(p);out['n'].append(nn);out['uv'].append(uv);out['i'].append(np.array(t)+O);out['h'].append(np.full(len(p),h));O+=len(p)
r=np.random.RandomState(8);tree=cKDTree(P);fr=np.fromfile(W+'mid_raw.bin','f4');skin=np.zeros(len(P));_,jj=cKDTree(M[::3]).query(P,workers=6);skin=fr[::3][jj]
ok=np.where((skin<.3)&((P[:,2]>-1.5)|(P[:,1]<1.2))&(P[:,1]>.35)&(P[:,1]<3.4))[0];seeds=P[r.choice(ok,9)];cnt=0
for s in seeds:
 for _ in range(r.randint(2,7)):
  i=ok[np.argmin(((P[ok]-(s+r.normal(0,.24,3)))**2).sum(1))];p,nn=P[i],Nr[i].astype('f8');R=r.uniform(.055,.15);a=np.cross(nn,[0,1,.1]);a/=np.linalg.norm(a);b_=np.cross(nn,a);f=np.arange(12)*np.pi/6;rg=R*(1+.07*(np.arange(12)%2*2-1));e=np.outer(np.cos(f)*rg,a)+np.outer(np.sin(f)*rg,b_);V_=[p+e-nn*.02,p+e*.55+nn*R*.42,(p+nn*R*.66)[None]];nn2=[(lambda w:w/np.linalg.norm(w,axis=1)[:,None])(e/R+nn*k) for k in(.5,.9)]+[nn[None]];uv=[at(8,.5+np.cos(f)*.47*k,.5+np.sin(f)*.47*k) for k in(1,.55)]+[at(8,np.array([.5]),np.array([.5]))];t=[]
  for q in range(12):w=(q+1)%12;t+=[[q,w,12+w],[q,12+w,12+q],[12+q,12+w,24]]
  put(np.concatenate(V_),np.concatenate(nn2),np.concatenate(uv),t,half[i]);cnt+=1
# creepers: they start in the hair and the band and let themselves down over the sides, and some over the face
G=np.where((skin<.3))[0];T2=cKDTree(P[G]);leaves=0
for c in range(26):
 a=r.uniform(-1,1);p=np.array([a*1.35,4.2-abs(a)*.9,r.uniform(-3.9,-1.9)]) if c<20 else np.array([r.uniform(-1.0,1.0),3.6,r.uniform(-1.2,-.5)]);i=G[T2.query(p)[1]];h=half[i];d=np.array([np.sign(a)*.7+r.normal(0,.3),-.5,r.normal(.25,.5)]);pts=[];nrm=[]
 for s in range(r.randint(9,26)):
  i=G[T2.query(p)[1]]
  if half[i]!=h:d[0]*=-1;p=p+d*.1;i=G[T2.query(p)[1]]
  nn=Nr[i].astype('f8');q=P[i]+nn*.035 if s<1 else .5*(P[i]+nn*.035)+.5*(p-nn*((p-P[i])@nn)+nn*.035);pts.append(q);nrm.append(nn);d=d+r.normal(0,.28,3)+[0,-.22,0];d-=nn*(d@nn);d/=np.linalg.norm(d)+1e-9;p=q+d*.13
  if q[1]<.5:break
 if len(pts)<5:continue
 pts=np.array(pts);pts[1:-1]=.25*pts[:-2]+.5*pts[1:-1]+.25*pts[2:];tg=np.gradient(pts,axis=0);tg/=np.linalg.norm(tg,axis=1)[:,None]+1e-9;nrm=np.array(nrm);sd=np.cross(tg,nrm);sd/=np.linalg.norm(sd,axis=1)[:,None]+1e-9;n_=len(pts);R=np.linspace(.024,.008,n_);V_,NN,UV,t=[],[],[],[]
 for i_ in range(n_):
  for k_ in range(4):f=k_*2.0944;e=sd[i_]*np.cos(f)+nrm[i_]*np.sin(f);V_.append(pts[i_]+e*R[i_]);NN.append(e);UV.append([k_/3,i_*.35%1])
  if i_:
   for k_ in range(3):o=(i_-1)*4+k_;t+=[[o,o+1,o+4],[o+1,o+5,o+4]]
 UV=np.array(UV);put(np.array(V_),np.array(NN),at(1010,UV[:,0],UV[:,1]),t,h)
 for i_ in range(1,n_):
  for sg in(1,-1):
   if r.rand()<.14:continue
   z_=r.uniform(.085,.165)*np.interp(i_/n_,[0,.7,1],[1,.95,.55]);o=pts[i_]+tg[i_]*r.uniform(-.05,.05);dd=sd[i_]*sg*r.uniform(.6,1)+tg[i_]*r.uniform(.2,.9)+nrm[i_]*r.uniform(.15,.6);dd/=np.linalg.norm(dd);w=np.cross(nrm[i_],dd);w/=np.linalg.norm(w);nl=np.cross(dd,w);nl*=np.sign(nl@nrm[i_]);f=np.array([[0,0],[-.48,.30],[-.40,.62],[0,1],[.40,.62],[.48,.30]]);v_=o+np.outer(f[:,1]*z_,dd)+np.outer(f[:,0]*z_*.95,w)+np.outer(abs(f[:,0])*.35*z_-.25*z_*f[:,1]**2,nl)+nl*.012;ox=264+248*r.randint(3);tt=[[0,1,2],[0,2,3],[0,3,4],[0,4,5]];uv=at(ox,f[:,0]+.5,f[:,1]*.96+.02);put(v_,np.repeat(nl[None],6,0)+np.outer(f[:,0]*.5,w),uv,tt,h);put(v_-nl*.003,-np.repeat(nl[None],6,0),uv,tt,h);leaves+=1
p,nn,uv,t,h=[np.concatenate(out[k]) for k in('p','n','uv','i','h')];nn=nn/np.linalg.norm(nn,axis=1)[:,None];fn=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);bad=((fn*nn[t].sum(1)).sum(1)<0)&(np.arange(len(t))>=len(I));t[bad]=t[bad][:,::-1]
j=np.zeros((len(p),4),'u1');j[:,0]=h+1;w=np.zeros((len(p),4),'f4');w[:,0]=1
# each half turns about the edge on which it would lie down
BN=[['root',None,[0,0,0]],['HalfL','root',[0,0,0]],['HalfR','root',[0,0,0]]]
for k,a,ty in(('p',p,'f4'),('n',nn,'f4'),('uv',uv,'f4'),('i',t,'u4'),('j',j,'u1'),('w',w,'f4')):np.asarray(a).astype(ty).tofile(W+'low_'+k+'.bin')
json.dump({'bones':BN,'kind':'hermithead','points':{},'height':4.6,'length':4.8,'ball':[0,2.3,-2.2,6]},open(W+'rest.json','w'))
for k,a in(('color',col),('normal',nor),('orm',orm)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'hermithead_'+k+'.png')
print('limpets',cnt,'leaves',leaves,'triangles',len(t),'corners',len(p),'of the stone not met',round(float((~met)[cov].mean()),3))
