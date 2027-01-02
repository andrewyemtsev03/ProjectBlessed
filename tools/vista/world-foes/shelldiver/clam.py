# What a Shell diver carries: one valve of a giant clam, 1.3 m high, 1.1 wide, in the three pieces it will break into, and a shell blade as long as a forearm. Built out of the painted plate (ref/part-clam.png), the inside painted here. js/diver-shell.js lays both in the world.   python clam.py W  -> low_*.bin, rest.json, divershell_*.png; then FOE_DIR=world/foes node ../../shore-foes/9_pack.mjs W 4200
#   The shell: its hinge at 0, its rim up +y, its outside +z. The blade: its grip at 0, its point up +y, its flat +z
import sys,os,json,numpy as np;from PIL import Image;from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));W=sys.argv[1]+'/';os.makedirs(W,exist_ok=True);un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12);ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
c=np.asarray(Image.open(H+'/ref/part-clam.png').convert('RGB')).astype('f4')/255;m=nd.binary_fill_holes((c[...,2]-c[...,0])<.15);l,_=nd.label(nd.binary_opening(m,iterations=3));m=l==np.argmax(np.bincount(l.ravel())[1:])+1;j=nd.distance_transform_edt(~nd.binary_erosion(m,iterations=5),return_distances=False,return_indices=True);c=c[j[0],j[1]];h_,w_=m.shape
ys,xs=np.nonzero(m);y1=ys.max();cx=xs[ys>y1-14].mean();hy=y1-8;KY=1.30/(y1-ys.min());KX=1.10/(xs.max()-xs.min())
# ---- fan: rays out of the hinge, each as long as the plate is there
NT,NR=121,24;TH=np.radians(np.linspace(-66,66,NT));R=np.zeros(NT);t=np.arange(0,1400)
for i,a in enumerate(TH):
 px,py=cx+np.sin(a)*t,hy-np.cos(a)*t;ok=(px>=0)&(px<w_)&(py>=0)&(py<h_);on=np.zeros(len(t),bool);on[ok]=m[py[ok].astype(int),px[ok].astype(int)];R[i]=np.where(on)[0].max() if on.any() else 4
R=np.maximum(nd.gaussian_filter1d(R,.6),26);RIB=np.radians([-66,-54,-40.5,-27.6,-10.7,1.5,14.5,30,41.5,54,66]);rho=np.linspace(0,1,NR)**.85
fold=np.cos(2*np.pi*np.interp(TH,RIB,np.arange(len(RIB))))
def at(i,q):# of the fan, 0..1 out: picture, and where it stands
 a=TH[i];r=R[i]*q;px,py=cx+np.sin(a)*r,hy-np.cos(a)*r;z=.300*(.10+.90*ss((R[i]/R.max()-.25)/.6))*1.9*q**.62*(1-.97*q**2.3)*np.cos(a*.95)**.8+.046*fold[i]*q**1.2*np.clip(R[i]/R.max()*1.3,0,1)+.010*np.sin(q*31+2*np.sin(a*5))*q;return px,py,np.stack([(px-cx)*KX,(hy-py)*KY,z],-1)
ii,qq=np.meshgrid(np.arange(NT),rho,indexing='ij');px,py,O=at(ii,qq);gi=np.gradient(O,axis=0);gr=np.gradient(O,axis=1);n=un(np.cross(gr,gi));n*=np.sign(n[...,2:3].mean())or 1;n[:,0]=n[:,1];n=un(n);thick=(.016+.020*(1-qq))[...,None];Q=O-n*thick
# ---- three pieces: two ragged cracks from hinge to rim
saw=lambda s:.028*np.sin(rho*19+s)+.022*np.sin(rho*43+2*s);cut=[np.radians(-19)+saw(1.),np.radians(22)+saw(3.4)];piece=np.zeros((NT-1,NR-1),int);tm=(TH[1:]+TH[:-1])/2
for k,b in enumerate(cut):piece+=(tm[:,None]>((b[1:]+b[:-1])/2)[None])
piece[:,0]=1
S=2048;SO,SI=1180/w_,900/w_;uvo=np.stack([px*SO/S,py*SO/S],-1);uvi=np.stack([px*SI/S,(1100+py*SI)/S],-1);P,N,U,I,B,cnt=[],[],[],[],[],0
def put(p,nn,uv,tri,b):
 global cnt
 p,nn,uv,tri=map(np.asarray,(p,nn,uv,tri));f=np.cross(p[tri[:,1]]-p[tri[:,0]],p[tri[:,2]]-p[tri[:,0]]);bad=(f*nn[tri].sum(1)).sum(1)<0;tri=tri.copy();tri[bad]=tri[bad][:,::-1];P.append(p);N.append(nn);U.append(uv);I.append(tri+cnt);B.append(np.full(len(p),b));cnt+=len(p)
idx=np.arange(NT*NR).reshape(NT,NR)
for k in range(3):
 a,b=np.nonzero(piece==k);v=[idx[a,b],idx[a+1,b],idx[a+1,b+1],idx[a,b+1]];tri=np.r_[np.c_[v[0],v[1],v[2]],np.c_[v[0],v[2],v[3]]];u,inv=np.unique(tri,return_inverse=True);tr=inv.reshape(-1,3);f=lambda A:A.reshape(-1,A.shape[-1])[u]
 put(f(O),f(n),f(uvo),tr,k+1);put(f(Q),-f(n),f(uvi),tr,k+1)
 e=np.sort(np.r_[tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]],1);e,nn_=np.unique(e,axis=0,return_counts=True);e=e[nn_==1];mid=f(O).mean(0);fo,fq,fu=O.reshape(-1,3),Q.reshape(-1,3),uvo.reshape(-1,2);p=np.stack([fo[e[:,0]],fo[e[:,1]],fq[e[:,1]],fq[e[:,0]]],1);nw=un(np.cross(p[:,1]-p[:,0],p[:,3]-p[:,0]));nw*=np.sign(((p.mean(1)-mid)*nw).sum(1))[:,None]
 put(p.reshape(-1,3),np.repeat(nw,4,0),np.tile([[.70,.02],[.70,.05],[.73,.05],[.73,.02]],(len(e),1)),np.r_[np.c_[np.arange(len(e))*4,np.arange(len(e))*4+1,np.arange(len(e))*4+2],np.c_[np.arange(len(e))*4,np.arange(len(e))*4+2,np.arange(len(e))*4+3]],k+1)
# a cord through two holes near the hinge: what he holds it by
def tube(C,r,uvx,b,sides=7):
 C=np.array(C);T=un(np.gradient(C,axis=0));X=un(np.cross(T,[.31,.2,.93]));Y=np.cross(T,X);f=np.linspace(0,2*np.pi,sides+1);d=X[:,None]*np.cos(f)[None,:,None]+Y[:,None]*np.sin(f)[None,:,None];r=np.broadcast_to(r,(len(C),));p=(C[:,None]+d*r[:,None,None]).reshape(-1,3);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];uv=np.stack(np.broadcast_arrays(uvx+.05*f/6.2832,(L*.9%.9)[:,None]),-1).reshape(-1,2);k=np.arange((len(C)-1)*(sides+1)).reshape(len(C)-1,-1)[:,:-1].ravel();put(p,d.reshape(-1,3),uv,np.r_[np.c_[k,k+1,k+sides+1],np.c_[k+1,k+sides+2,k+sides+1]],b)
e=np.linspace(0,1,15)
for y,s in((.52,1),(.80,1)):tube(np.c_[-.19+.38*e,y+.02*np.sin(e*3.14),.20+0*e-.16*np.sin(e*np.pi)**.6],.013,.80,2)
# ---- the blade: a long leaf broken out of such a shell, its edge chipped, its grip wound with cord
y=np.linspace(-.02,.46,40);e=(y+.02)/.48;bend=.05*np.sin(e*1.6)-.02;wl=.050*np.interp(e,[0,.15,.45,.8,1],[.55,.9,1.,.66,.02]);chip=.004*np.sin(y*190)+.003*np.sin(y*77+1);cr=np.array([-1,-.55,0,.5,1.]);th=np.array([.0012,.009,.012,.008,.0012])
X_=cr[None]*wl[:,None]+bend[:,None]+np.where(cr[None]>.9,chip[:,None]*ss(wl/.02)[:,None],0)
for sg in(1,-1):
 p=np.stack(np.broadcast_arrays(X_,y[:,None]+.10,sg*th[None]*np.interp(e,[0,.8,1],[1,.8,.2])[:,None]+.02*(e[:,None])**2),-1);nn=np.stack(np.broadcast_arrays(cr[None]*.5,0*y[:,None],sg*np.ones((1,5))),-1);uv=np.stack(np.broadcast_arrays(.61+.07*(cr[None]+1)/2,.02+.5*e[:,None]),-1);k=np.arange(39*5).reshape(39,5)[:,:-1].ravel();put(p.reshape(-1,3),un(nn.reshape(-1,3)),uv.reshape(-1,2),np.r_[np.c_[k,k+1,k+5],np.c_[k+1,k+6,k+5]],4)
e=np.linspace(0,1,6);tube(np.c_[-.012+0*e,-.07+.18*e,0*e],[.004,.019,.018,.018,.020,.008],.80,4,9)
a=np.linspace(0,2*np.pi*9,110);tube(np.c_[-.012+.0215*np.cos(a),-.055+.145*a/a.max(),.0215*np.sin(a)],.0052,.86,4,5)
P,N,U,I,B=map(np.concatenate,(P,N,U,I,B))
# ---- pictures
K=np.array([.3,.59,.11],'f4');col=np.full((S,S,3),.5,'f4');nor=np.zeros((S,S,3),'f4')+[.5,.5,1];orm=np.zeros((S,S,3),'f4')+[1,.6,0];size=lambda a,s:np.stack([np.asarray(Image.fromarray(a[...,i].astype('f4')).resize((int(w_*s),int(h_*s)),Image.LANCZOS)) for i in range(a.shape[2])],-1)
def bump(h,k):dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;dy=-(np.roll(h,-1,0)-np.roll(h,1,0))*k;q=np.stack([-dx,-dy,np.ones_like(dx)],-1);return q/np.linalg.norm(q,axis=-1)[...,None]*.5+.5
L=c@K;low=nd.gaussian_filter(L,45);hi=nd.gaussian_filter(L,1)-nd.gaussian_filter(L,12);a=size(np.clip(c*np.clip(.62/np.maximum(low,.1),.8,1.45)[...,None]**.55*[1.06,1.02,.94],0,1),SO);h=size(hi[...,None]*11,SO)[...,0];y,x=a.shape[:2];col[:y,:x]=a;nor[:y,:x]=bump(h,.5);orm[:y,:x]=np.stack([np.clip(1+1.6*np.minimum(h/11,0),.5,1),.56-.15*np.clip(h*.5,0,1),0*h],-1)
yy,xx=np.mgrid[0:h_,0:w_].astype('f4');an=np.arctan2(xx-cx,hy-yy);rr=np.hypot(xx-cx,hy-yy)/np.interp(an,TH,R);RS=np.random.RandomState(2);ns=lambda s:(lambda a:(a-a.mean())/a.std())(nd.gaussian_filter(RS.normal(size=(h_,w_)),s));g1,g2,g3=ns(50),ns(9),ns(2);v=np.clip(ss((rr-.55+.10*g1)/.38)*.85+.55*np.exp(-((rr-.30)/.13)**2)*ss(.8-abs(an)*1.3),0,1)[...,None];cream=np.array([.86,.80,.69]);vio=np.array([.40,.27,.47]);line=np.sin(rr*95+3*g1)*.5+.5;inn=(cream*(1-v)+vio*v)*(1+.05*g1+.04*g2+.05*(line-.5))[...,None];inn=inn+np.array([.02,.05,.06])*ss(g2-1)[...,None]
a=size(np.clip(inn,0,1),SI);y,x=a.shape[:2];col[1100:1100+y,:x]=a;nor[1100:1100+y,:x]=bump(size((line*.8+g2*.5)[...,None],SI)[...,0],.35);orm[1100:1100+y,:x]=[1,.26,0]
col[:130,int(.69*S):int(.75*S)]=np.array([.78,.73,.64]);yy,xx=np.mgrid[0:S,0:S].astype('f4');u=xx/S;w=(u>.60)&(u<.69);f=(u-.61)/.07;v=yy/S;rs=(lambda a:(a-a.mean())/a.std())(nd.gaussian_filter(np.random.RandomState(9).normal(size=(S,S)),(14,2)));bl=np.stack([.80-.20*abs(f-.5)+.05*rs,.75-.24*abs(f-.5)+.05*rs,.66-.16*abs(f-.5)+.05*rs],-1)*(1-.25*np.exp(-((v-.02)/.05)**2))[...,None];col[w]=np.clip(bl,0,1)[w];orm[w]=[1,.34,0];nor[w]=bump(rs*.6,.4)[w]
w=(u>.79)&(u<.93);tw=np.sin((v*S/9+u*S/5))*.5+.5;cd=np.array([.33,.27,.17])*(.45+.75*tw+.10*rs)[...,None];col[w]=np.clip(cd,0,1)[w];orm[w]=[.9,.8,0];nor[w]=bump(tw*3,.4)[w]
BN=[['root',None,[0,0,0]],['P0','root',[0,0,0]],['P1','root',[0,0,0]],['P2','root',[0,0,0]],['Blade','root',[0,0,0]]];J=np.zeros((len(P),4),int);J[:,0]=B;G=np.zeros((len(P),4));G[:,0]=1
for k,a,t in(('p',P,'f4'),('n',un(N),'f4'),('uv',U,'f4'),('i',I,'u4'),('j',J,'u1'),('w',G,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
json.dump({'bones':BN,'kind':'divershell','points':{},'height':1.3,'length':1.1,'ball':[0,.6,0,2.5],'mid':[[round(float(q),3) for q in P[B==k].mean(0)] for k in(1,2,3)]},open(W+'rest.json','w'))
for k,a in(('color',col),('normal',nor),('orm',orm)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'divershell_'+k+'.png')
print('shell and blade',len(I),'triangles',len(P),'corners; box',P[B<4].min(0).round(2),P[B<4].max(0).round(2),'mid',[P[B==k].mean(0).round(2) for k in(1,2,3)])
