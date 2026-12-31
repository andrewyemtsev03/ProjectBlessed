# The sculpt, fitted to his hand, in metres: grip at the origin, handle +Y, striking faces -X and +X, middle of the head .335 up.   python prep.py sculpt.glb front.png work
#   The head keeps its proportions. The painted grip is too thick and too short for a fist: it is made anew here, braided leather and two silver wires. The forks of the long faces are found in the painting and by their depth; the same forks are cut into the top, which the painting does not show and the game's camera does.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,glb;from PIL import Image;from scipy import ndimage as nd
f,ref,W=sys.argv[1:4];A,I=glb.load(f);P=A['POSITION'].astype('f8');U=A['TEXCOORD_0'];S=.5622
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
# --- the forks in the painting: pure black, in pixels
a=np.asarray(Image.open(ref).convert('RGB')).astype(float).max(2);m=nd.binary_opening(nd.gaussian_filter(a,.7)<16);lab,n=nd.label(m);K=np.zeros_like(m);main=np.zeros_like(m)
for i in range(1,n+1):
 q=lab==i;yy=np.nonzero(q)[0]
 if len(yy)>1000 and yy.max()<440:
  K|=q
  if len(yy)>9000:main|=q
KH,KV=.000645,.000662;at=lambda M,u,v:M[np.clip(v.round().astype(int),0,M.shape[0]-1),np.clip(u.round().astype(int),0,M.shape[1]-1)]
np.save(W+'/forks.npy',K)
# --- the same forks cut into the top. What lies near an edge of them is drawn onto it first, so the cut is clean
top=np.median(P[(abs(P[:,0])<.09)&(abs(P[:,2])>.12)&(abs(P[:,2])<.2)&(P[:,1]>.9)][:,1]);print('top',top)
def finer(P,U,I,where,most):# edges longer than this are halved, on both sides of them, so nothing opens
 for _ in range(8):
  e=np.sort(np.stack([I,np.roll(I,-1,1)],2).reshape(-1,2),1);key=e[:,0]*len(P)+e[:,1];k,first,inv=np.unique(key,return_index=True,return_inverse=True);e=e[first];mid=(P[e[:,0]]+P[e[:,1]])/2;long=(np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1)>most)&where(mid)
  if not long.any():break
  new=np.where(long,len(P)+np.cumsum(long)-1,-1);P=np.concatenate([P,mid[long]]);U=np.concatenate([U,(U[e[long,0]]+U[e[long,1]])/2]);M=new[inv.reshape(-1,3)];c=(M>=0).sum(1);out=[I[c==0]]
  for r in range(3):
   A_,B_,C_=I[:,r],I[:,(r+1)%3],I[:,(r+2)%3];a,b,d=M[:,r],M[:,(r+1)%3],M[:,(r+2)%3]
   q=(c==1)&(a>=0);out+=[np.stack([A_,a,C_],1)[q],np.stack([a,B_,C_],1)[q]]
   q=(c==2)&(d<0);out+=[np.stack([a,B_,b],1)[q],np.stack([A_,a,b],1)[q],np.stack([A_,b,C_],1)[q]]
  q=c==3;A_,B_,C_=I[q].T;a,b,d=M[q].T;out+=[np.stack(z,1) for z in((A_,a,d),(a,B_,b),(d,b,C_),(a,b,d))];I=np.concatenate(out)
 return P,U,I
d=nd.distance_transform_edt(main)-nd.distance_transform_edt(~main);d=nd.gaussian_filter(d,.8);gy,gx=np.gradient(d);d0=d
def by(Q):
 f=(abs(Q[:,1]-top)<.004)&(abs(Q[:,0])<.105)&(abs(Q[:,2])<.234)&(abs(Q[:,2])>.05);return f&(abs(nd.map_coordinates(d0,[292.5+Q[:,0]/KV*.94,512-Q[:,2]/KH],order=1,mode='nearest'))<3.5)
P,U,I=finer(P,U,I,by,.0007);print('finer',len(I))
u=512-P[:,2]/KH;v=292.5+P[:,0]/KV*.94;flat=(P[:,1]>top-.004)&(P[:,1]<top+.004)&(abs(P[:,0])<.105)&(abs(P[:,2])<.234)&(abs(P[:,2])>.05)
sm=lambda M:nd.map_coordinates(M,[v,u],order=1,mode='nearest');D=np.where(flat,sm(d0),-99);near=flat&(abs(D)<1.0);g=np.stack([sm(gx),sm(gy)],1);g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9
P[near,2]+=(g[near,0]*D[near])*KH;P[near,0]-=(g[near,1]*D[near])*KV/.94
D=np.where(near,0,D);P[:,1]-=.0115*ss(0,1.6,D)*(D>0);cut=D>0
# --- which triangles are channel
C=P[I].mean(1);uc=512-C[:,2]/KH*np.sign(C[:,0]);vc=20+(.981-C[:,1])/KV;ch=(at(nd.binary_dilation(K,iterations=4),uc,vc)&(abs(C[:,0])<.1238)|at(nd.binary_erosion(K),uc,vc)&(abs(C[:,0])<.1300))&(abs(C[:,0])>.095)&(abs(C[:,2])<.2345);print('forks of the faces',ch.sum())
tc=cut[I].any(1)&(C[:,1]<top-.0012);print('forks of the top',tc.sum());ch|=tc
# --- into his hand
def fit(P):
 y=P[:,1];Y=np.interp(y,[0,.285,.3705,.5217,.652,1],[-.101-.285*S*.70,-.101,-.057,.145,.2552,.335+(1-.794)*S]);Y=np.where(y>.652,.335+(y-.794)*S,Y);k=S*np.where(y>.45,.90+.10*ss(.555,.625,y),.80);X=-P[:,2]*k;Z=P[:,0]*k
 t=np.clip((-.125-Y)/.09,0,1);Z=Z+.016*t*t;return np.stack([X,Y,Z],1)
gone=(C[:,1]>.3735)&(C[:,1]<.5187);I=I[~gone];ch=ch[~gone];Q=fit(P);np.savez(W+'/tripo.npz',P=Q.astype('f4'),I=I.astype('i4'),U=U.astype('f4'),ch=ch);print('size',Q.min(0),Q.max(0),len(I))
# --- the grip
YA,YB=-.0600,.1485
nt,ny=640,1500;th=np.linspace(0,2*np.pi,nt+1)[:-1];y=np.linspace(YA,YB,ny);TH,Y=np.meshgrid(th,y);rng=np.random.default_rng(4)
def noise(fy,ft,seed):
 r=np.random.default_rng(seed).random((fy,ft));r=np.concatenate([r,r[:,:1]],1);return nd.map_coordinates(r,[(Y-y[0])/(y[-1]-y[0])*(fy-1),TH/(2*np.pi)*ft],order=3,mode='nearest')
base_=lambda Y:.0202+.0032*ss(.045,.125,Y)-.0030*ss(-.0545,-.0585,Y)-.002*ss(.142,.147,Y);R=base_(Y);q=5;pb=.0315;w=TH*q/(2*np.pi);a,b=w+Y/pb,w-Y/pb;pr=lambda f:1-abs(2*(f%1)-1)**2.6;lift=np.cos(np.pi*(np.floor(a)+np.floor(b)));hb=np.maximum(pr(a)*(.78+.22*lift),pr(b)*(.78-.22*lift))
leather=.0030*hb-.0010+.00055*(noise(90,46,1)-.5)+.0004*(noise(260,130,2)-.5)
lam=.050;al=np.arctan(lam/(2*np.pi*.021));rw=.00150;wire=np.zeros_like(Y);dd=np.full_like(Y,9.)
for s in(1,-1):
 e=((Y/lam-s*(TH-np.pi/2)/(2*np.pi)+.5)%1-.5)*lam*np.cos(al);dd=np.minimum(dd,abs(e));over=.00024*np.cos(TH-np.pi/2)*s;wire=np.maximum(wire,np.where(abs(e)<rw,.0012+over+np.sqrt(np.maximum(rw*rw-e*e,0)),0))
leather-=.0007*np.exp(-(dd/.0026)**2);h=np.maximum(leather,wire);wm=(wire>leather)&(wire>0);r=R+h
G=np.stack([np.cos(TH)*r,Y,np.sin(TH)*r],2).reshape(-1,3);i=np.arange((ny-1)*nt).reshape(ny-1,nt);j=np.roll(i,-1,1);F=np.concatenate([np.stack([i,i+nt,j],2).reshape(-1,3),np.stack([j,i+nt,j+nt],2).reshape(-1,3)])
wear=np.clip(hb*1.1-.35+(noise(120,60,3)-.5)*.9,0,1);co=np.empty((ny,nt,3));co[:]=np.array([.022,.0205,.0205]);co*=(1+2.2*wear**2)[...,None]*(.65+.7*noise(300,160,5))[...,None]*(.10+.90*ss(.30,.66,hb))[...,None]
sv=(.36+.22*(noise(200,90,6)-.5))[...,None]*np.array([1,.97,.92]);co=np.where(wm[...,None],sv,co);rm=np.stack([np.zeros_like(Y),np.where(wm,.34+.12*noise(200,90,7),.60-.10*wear),np.where(wm,1,0)],2)
np.savez(W+'/grip.npz',P=G.astype('f4'),I=F.astype('i4'),C=co.reshape(-1,3).astype('f4'),RM=rm.reshape(-1,3).astype('f4'));print('grip',len(F))
# its thin twin: a plain round of leather, and the two wires as what they are
V=[];T=[]
n,k=18,15
for y_ in np.linspace(YA,YB,k):
 for q_ in range(n):t_=2*np.pi*q_/n;r_=base_(y_)+.0014;V.append((np.cos(t_)*r_,y_,np.sin(t_)*r_))
for a_ in range(k-1):
 for q_ in range(n):i0=a_*n+q_;i1=a_*n+(q_+1)%n;T+=[(i0,i0+n,i1),(i1,i0+n,i1+n)]
for s_ in(1,-1):
 t0,t1=2*np.pi*YA/lam,2*np.pi*YB/lam;L=np.linspace(t0,t1,int((t1-t0)/(2*np.pi)*15));b0=len(V)
 for p in L:
  y_=p/(2*np.pi)*lam;t_=s_*p+np.pi/2;r_=base_(y_)+.0012+s_*.00024*np.cos(s_*p);rad=np.array([np.cos(t_),0,np.sin(t_)]);tan=np.array([-np.sin(t_)*s_*r_,lam/(2*np.pi),np.cos(t_)*s_*r_]);tan/=np.linalg.norm(tan);side=np.cross(rad,tan)
  c_=rad*r_+np.array([0,y_,0])
  for a_ in(-1.75,-.62,.62,1.75):V.append(tuple(c_+rw*1.06*(rad*np.cos(a_)+side*np.sin(a_))))
 for a_ in range(len(L)-1):
  for q_ in range(3):i0=b0+a_*4+q_;T+=[(i0,i0+4,i0+1),(i0+1,i0+4,i0+5)]
V=np.array(V);T=np.array(T);c_=V[T].mean(1);nn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);out=(nn[:,[0,2]]*c_[:,[0,2]]).sum(1);print('thin grip',len(T),'wrong way round',(out<0).sum());T[out<0]=T[out<0][:,[0,2,1]]
V.astype('f4').tofile(W+'/grip.low.v');T.astype('u4').tofile(W+'/grip.low.i')
# --- for thin.mjs: one point where the seams made several, a flag for the forks
for name,Pt,It,L in(('tripo',Q,I,ch),):
 k,inv=np.unique(np.round(Pt*2e6).astype('i8'),axis=0,return_inverse=True);inv=inv.ravel();V=np.zeros((len(k),3));V[inv]=Pt;J=inv[It];ok=(J[:,0]!=J[:,1])&(J[:,1]!=J[:,2])&(J[:,0]!=J[:,2]);J=J[ok];fl=np.zeros(len(V),'f4')
 if L is not None:
  L=L[ok];n0=np.bincount(J.ravel(),minlength=len(V));n1=np.bincount(J[L].ravel(),minlength=len(V));fl=(n1/np.maximum(n0,1)).astype('f4')
 V.astype('f4').tofile(f'{W}/{name}.v');J.astype('u4').tofile(f'{W}/{name}.i');fl.tofile(f'{W}/{name}.f')
