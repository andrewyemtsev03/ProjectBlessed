# The Moth Lantern, after its card: the bones of bones.py joined in space (a distance field), thinned to few triangles, unwrapped, and coloured point by point; its wires; the moths in it. All of it on bones, so that the ribs open.
#   python lantern.py ref/bone.png ref/moths.png out/lantern.glb workfolder      needs numpy, scipy, scikit-image, xatlas and Blender as a module (for thinning only)
import sys,os,json,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H,os.path.join(H,'..','hand')]
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as G,map_coordinates as mc,distance_transform_edt
from skimage.measure import marching_cubes
import bones as BN,moth as MO,glb
from rope import tube
from noise3 import fbm
fb,fm,out,wd=sys.argv[1:5];os.makedirs(wd,exist_ok=True);unit=MO.unit;ss=MO.ss;lin=MO.lin;sr=MO.sr;rng=np.random.default_rng(5);K=BN.K
def m(p):p=np.asarray(p,float);return np.stack([p[...,0]*K,(BN.Y0-p[...,1])*K,p[...,2]*K],-1)
# ---- the strands, sampled close: place, along, across, out, half height, half thickness, how far along
def strand(q):
 if isinstance(q,tuple):q,cap=q
 else:cap=99
 P=m(q[:,:3]);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=max(3,int(l[-1]/.0006));t=np.linspace(0,l[-1],n);P=np.stack([np.interp(t,l,P[:,i]) for i in range(3)],1);T=unit(np.gradient(P,axis=0));c=np.stack([0*P[:,0],P[:,1],0*P[:,0]],1);O=P-c;O[np.linalg.norm(O,axis=1)<.012]=[0,0,1.];flip=np.abs((unit(O)*T).sum(1))>.9;O[flip]=[1.,0,0];O=unit(O-T*(O*T).sum(1,keepdims=True));A=np.cross(T,O);return P,T,A,O,np.interp(t,l,q[:,3])*K,np.interp(t,l,q[:,4])*K,t+rng.uniform(0,.5),cap*K
h=.0009;lo=m([-310,1310,-250]);hi=m([310,396,240]);dim=np.ceil((hi-lo)/h).astype(int)+1;print('field',dim)
def field(S,D,k):
 for s in S:
  P,T,A,O,a,b,_,cap=s;r=max(a.max(),b.max())+.007;i0=np.maximum(((P.min(0)-r-lo)/h).astype(int),0);i1=np.minimum(((P.max(0)+r-lo)/h).astype(int)+2,dim);g=np.stack(np.meshgrid(*[lo[j]+np.arange(i0[j],i1[j])*h for j in range(3)],indexing='ij'),-1);sh=g.shape[:3];g=g.reshape(-1,3);d,i=cKDTree(P).query(g,distance_upper_bound=r,workers=6);ok=np.isfinite(d);v=g[ok]-P[i[ok]];i=i[ok];x,y,z=(v*T[i]).sum(1),(v*A[i]).sum(1),(v*O[i]).sum(1);e=np.full(len(g),.02);mi=np.minimum(a[i],b[i]);e[ok]=(np.sqrt((x/np.minimum(mi,cap))**2+(y/a[i])**2+(z/b[i])**2)-1)*mi;e=e.reshape(sh).astype('f4');w=tuple(slice(p,q) for p,q in zip(i0,i1));c=D[w];q=np.clip(.5+.5*(c-e)/k,0,1);D[w]=c*(1-q)+e*q-k*q*(1-q)
 return D
def mesh(D):V,F,_,_=marching_cubes(D,0);return lo+V*h,F[:,::-1]
F1,F2=[[strand(q) for q in x] for x in BN.frame()];FR=F1+F2;RB={(s,i):[strand(BN.rib(i,s))] for s in (-1,1) for i in range(5)};DF=field(F2,field(F1,np.full(dim,.02,'f4'),.0042),.0012);DR={k:field(v,np.full(dim,.02,'f4'),.002) for k,v in RB.items()};ALL=DF.copy()
for d in DR.values():np.minimum(ALL,d,out=ALL)
for D_ in (DF,*DR.values()):      # no bone is as smooth as a pipe
 near=np.nonzero(np.abs(D_)<.004);p=lo+np.stack(near,1)*h;D_[near]+=((fbm(p*95,31)-.5)*.0019+(fbm(p*330,32)-.5)*.0008).astype('f4')
import bpy
def thin(V,F,n):
 bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('m');me.from_pydata(V.tolist(),[],F.tolist());o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(o);q=o.modifiers.new('d','DECIMATE');q.ratio=n/len(F);d=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(d).to_mesh();e.calc_loop_triangles();return np.array([v.co[:] for v in e.vertices]),np.array([t.vertices[:] for t in e.loop_triangles])
parts=[];o=0
V,F=mesh(DF);V,F=thin(V,F,7600);parts.append((V,F,'cage',FR,DF))
for (s,i),d in DR.items():V,F=mesh(d);V,F=thin(V,F,300);parts.append((V,F,f"rib{'L' if s<0 else 'R'}{i+1}",RB[(s,i)],d))
print('bones',sum(len(p[1]) for p in parts),'triangles',flush=True)
# ---- skeleton
hang=m(BN.HANG)*[0,1,1];J=[('root',-1,(0,0,0)),('grip',0,(0,0,0)),('cage',1,tuple(hang))];ix={'root':0,'grip':1,'cage':2};axis={}
for s in (-1,1):
 for i in range(5):
  y=BN.RY[i]+BN.DROP[i];p=m(BN.on(BN.HINGE,y,11)*[s,1,1]);n=f"rib{'L' if s<0 else 'R'}{i+1}";ix[n]=len(J);J.append((n,ix['cage'],tuple(p)));axis[n]=[round(float(x),4) for x in unit(np.array([.10,1,0.])*[1,s,s])]
at_=lambda x,y:(x,y,float(BN.D(y)*np.sqrt(1-(x/BN.W(y))**2)));SIT=[('sit1',at_(214,690),1),('sit2',at_(-222,934),0)];ix['inside']=len(J);J.append(('inside',ix['cage'],tuple(m([0,900,0]))))
# ---- unwrap all bones onto one sheet
import xatlas
at=xatlas.Atlas()
for V,F,*_ in parts:at.add_mesh(V.astype('f4'),F.astype('u4'))
SZ=2048;po=xatlas.PackOptions();po.resolution=SZ;po.padding=5;po.bilinear=True;co=xatlas.ChartOptions();co.max_iterations=2;at.generate(co,po);print('sheet',at.width,at.height,'used',round(at.utilization,2),flush=True)
col=np.zeros((SZ,SZ,3),'f4');nor=np.zeros((SZ,SZ,3),'f4');nor[...,2]=1;orm=np.ones((SZ,SZ,3),'f4');use=np.zeros((SZ,SZ),bool);B=[];png=lin(np.asarray(Image.open(fb).convert('RGB').resize((1024,1024),Image.LANCZOS))/255.).astype('f4');lum=np.log(png@np.array([.3,.6,.1])+.02);hp=lum-G(lum,24,mode='wrap');pit=np.minimum(G(hp,1,mode='wrap')-.0,.12);ISO=png/ (png@np.array([.3,.6,.1]))[...,None]
def look(D,p):return mc(D,((p-lo)/h).T,order=1,mode='nearest')
for mi,(V,F,name,S,D) in enumerate(parts):
 vm,F2,uv=at[mi];F2=F2.astype(int);P=V[vm];Dg=G(D,1.1);e=h
 def grad(p):return unit(np.stack([look(Dg,p+np.eye(3)[j]*e)-look(Dg,p-np.eye(3)[j]*e) for j in range(3)],-1))
 N=grad(P);n=np.cross(P[F2[:,1]]-P[F2[:,0]],P[F2[:,2]]-P[F2[:,0]]);F2=F2 if (n*N[F2[:,0]]).sum()>0 else F2[:,[0,2,1]];U=uv*[at.width/SZ,at.height/SZ] if uv.max()<=1.001 else uv/SZ;B.append({'P':P,'N':N,'U':U,'F':F2,'j':ix[name]})
 X=[];I=[];q=U[F2]*SZ                       # where in space every point of the sheet lies
 for t in range(len(F2)):
  a,b,c=q[t];d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  if abs(d)<1e-9:continue
  x0,y0=np.maximum(np.floor(q[t].min(0)).astype(int)-2,0);x1,y1=np.minimum(np.ceil(q[t].max(0)).astype(int)+3,SZ);x_,y_=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1));x,y=x_+.5,y_+.5;v=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/d;w=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/d;inn=(v>=-1e-4)&(w>=-1e-4)&(v+w<=1.0001);px=1.6/np.sqrt(abs(d));g=inn|((v>-px)&(w>-px)&(v+w<1+px)&~use[y0:y1,x0:x1])
  if not g.any():continue
  v,w=v[g],w[g];p3,n3=P[F2[t]],N[F2[t]];e1,e2=p3[1]-p3[0],p3[2]-p3[0];du1,dv1=(b-a);du2,dv2=(c-a);Tu=(e1*dv2-e2*dv1)/d;Tv=(e2*du1-e1*du2)/d;use[y_[g],x_[g]]|=inn[g];X.append(np.column_stack([p3[0]+v[:,None]*e1+w[:,None]*e2,n3[0]*(1-v-w)[:,None]+n3[1]*v[:,None]+n3[2]*w[:,None],np.tile(Tu,(len(v),1)),np.tile(Tv,(len(v),1))]));I.append(np.stack([y_[g],x_[g]],1))
 X=np.concatenate(X);I=np.concatenate(I);p,nv,Tu,Tv=X[:,:3],unit(X[:,3:6]),X[:,6:9],X[:,9:];n=grad(p);p=p-n*look(Dg,p)[:,None]*.8
 SP=np.concatenate([s[0] for s in S]);k=cKDTree(SP).query(p,workers=6)[1];ST,SA,SO,SL=[np.concatenate([s[j] for s in S])[k] for j in (1,2,3,6)];r=.012;v=p-SP[k];th=np.arctan2((v*SA).sum(1),(v*SO).sum(1));C=unit(np.cross(ST,n))
 u_=(th*r/.075)%1*1024;v_=(SL/.11)%1*1024;tk=lambda a:mc(a,[v_,u_],order=1,mode='grid-wrap');ph=tk(pit);e_=1.;gs=(mc(pit,[v_+e_,u_],order=1,mode='grid-wrap')-mc(pit,[v_-e_,u_],order=1,mode='grid-wrap'))/2/(.11/1024);gc=(mc(pit,[v_,u_+e_],order=1,mode='grid-wrap')-mc(pit,[v_,u_-e_],order=1,mode='grid-wrap'))/2/(.075/1024);amp=.00020
 # hollows and grit of its own: the ends are spongy
 f=lambda q:-.00035*ss(.60,.74,fbm(q*620,41))-.00030*ss(.60,.72,fbm(q*260,42));f0=f(p);g3=np.stack([(f(p+np.eye(3)[j]*.0002)-f0)/.0002 for j in range(3)],-1);sg=np.sign((C*np.cross(ST,SO)).sum(1)+1e-9);gr=(ST*gs[:,None]+0*C)*amp+C*(gc*np.sign((SA*C).sum(1)))[:,None]*amp+g3*.8;gr-=n*(gr*n).sum(1,keepdims=True);nn=unit(n-gr)
 tu=unit(Tu-nv*(Tu*nv).sum(1,keepdims=True));tv=unit(Tv-nv*(Tv*nv).sum(1,keepdims=True));ts=np.stack([(nn*tu).sum(1),-(nn*tv).sum(1),(nn*nv).sum(1)],1)      # v runs down the picture, green runs up
 ts[:,2]=np.maximum(ts[:,2],.15);ts=unit(ts);ao=np.ones(len(p))
 for d in (.003,.007,.015,.030):ao*=.45+.55*np.clip(look(ALL,p+n*d)/d,0,1)
 inside=ss(.35,-.35,(n*unit(p*[1,0,1.3])).sum(1));ao*=1-.55*inside
 # colour: old bone, brown where dirt stays, paler where hands and air have worn it
 c=tk(png[...,0]);c=np.stack([tk(png[...,j]) for j in range(3)],1);l=c@np.array([.3,.6,.1]);l0=.48;c=l[:,None]+(c-l[:,None])*.40;c*=(np.maximum(l,.02)/l0)[:,None]**.10*(.31/l0);n1=fbm(p*22,51);n2=fbm(p*90,52);n3=fbm(p*420,53);c*=(.86+.28*n1)[:,None]*np.array([1.03,1,.93]);dirt=np.clip(ss(.92,.30,ao)*(.55+.6*n2)+.95*ss(-.02,-.30,ph)+ss(.58,.75,n2*.5+n3*.5)*.20+.55*ss(0,-.0003,f0),0,1)*.88;c=c*(1-dirt[:,None])+np.array([.040,.026,.014])*dirt[:,None]*(.7+.6*n3)[:,None];c*=(.30+.70*ss(.1,.95,ao))[:,None]*(1+.35*ss(.95,1,ao)*ss(.45,.65,n1))[:,None]
 iy,ix_=I.T;col[iy,ix_]=c;nor[iy,ix_]=ts;orm[iy,ix_]=np.stack([ao,np.clip(.54+.28*dirt+.08*n3-.10*ss(.95,1,ao),.5,.95),0*ao],1);use[iy,ix_]=True
ii=distance_transform_edt(~use,return_distances=False,return_indices=True);col=col[ii[0],ii[1]];orm=orm[ii[0],ii[1]];nor[~use]=[0,0,1];b8=lambda x:(np.clip(x,0,1)*255+.5).astype('u1');less=lambda a,k:np.asarray(Image.fromarray(a).resize((a.shape[1]//k,a.shape[0]//k),Image.BOX));print('colour',sr(col[use].mean(0)).round(3),flush=True)
sk={'name':'bone','base':less(b8(sr(col)),2),'normal':less(b8(nor*.5+.5),2),'orm':less(b8(orm),4)}
# ---- wires
WR=[]
def wire(p,r,j,sides=5,tile=.02):      # j: 0 the handle, 1 the cage, else a rib's bone
 p=np.asarray(p,float);V,N,U,F,own=tube(p,r,sides,tile);J_=np.zeros((len(V),4),'u1');Wt=np.zeros((len(V),4));J_[:,0]={0:ix['grip'],1:ix['cage']}.get(j,j);Wt[:,0]=1
 WR.append((V,N,U,F,J_,Wt))
def twist(c,R,pitch,ph,n):    # a strand that winds round a line
 l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))];t=np.linspace(0,l[-1],n);p=np.stack([np.interp(t,l,c[:,i]) for i in range(3)],1);T=unit(np.gradient(p,axis=0));a=unit(np.cross(T,[0,0,1.]));b=np.cross(T,a);g=t/pitch*2*np.pi+ph;return p+(a*np.cos(g)[:,None]+b*np.sin(g)[:,None])*R
hx,hy,hz=BN.HANG;c=BN.curve([[-hx,474,hz+14,0],[-hx-1,400,hz+8,0],[-hx+4,325,hz+4,0],[-hx+15,222,hz-6,0],[-hx+68,134,hz-30,0],[0,Y:=BN.Y0,0,0],[hx-70,130,hz-30,0],[hx-13,218,hz-6,0],[hx-2,325,hz+4,0],[hx+2,400,hz+8,0],[hx,474,hz+14,0]],120);c[:,2]*=1;c=m(c[:,:3])
for ph in (0,np.pi):wire(twist(c,6.6*K,52*K,ph,92),6.9*K,0)
for s in (-1,1):
 g=np.linspace(0,2*np.pi*4.3,38);p=np.stack([s*hx+np.cos(g)*(20+1.5*np.sin(g*.7)),408+g/(2*np.pi)*14.2+2*np.sin(g*.5),hz+11+np.sin(g)*19],1);wire(m(p),6.6*K,0)
 for q in (-6,7):g=np.linspace(-.4,2*np.pi-.4,15);wire(m(np.stack([s*(hx-1)+q+3*np.sin(g),482+30*np.cos(g),hz+16+26*np.sin(g)],1)),6.2*K,0)      # through the shoulder
for i,y in enumerate(BN.RY):
 z=float(BN.D(y))+4+15
 for s in (-1,1):
  for q in (-4.5,4.5):t=np.linspace(-1,1,8);wire(m(np.stack([s*t*33,y+4+t*23+q*(1-.3*t*t),z+1+(3.5 if s>0 else 0)-19*np.abs(t)**5],1)),4.3*K,1,4)
  nm=ix[f"rib{'L' if s<0 else 'R'}{i+1}"];r=BN.rib(i,s)[4]
  for q in (-5.5,4.5):g=np.linspace(0,2*np.pi,11);wire(m(np.stack([r[0]+s*q+0*g+3*np.sin(g),r[1]+(r[3]+4)*np.cos(g),r[2]+(r[4]+4)*np.sin(g)],1)),4.4*K,nm,4)
for s in (-1,1):
 for q in (-6,5):g=np.linspace(0,2*np.pi,15);wire(m(np.stack([s*(46+q)+7*np.cos(g)*s,563+27*np.cos(g),BN.D(560)-2+22*np.sin(g)],1)),4.6*K,1,4)
g=np.linspace(0,2*np.pi*6.2,64);y=1170+62*g/g[-1]+5*np.sin(g*1.0+.6);wire(m(np.stack([np.cos(g)*np.interp(y,[1165,1200,1240],[39,42,39]),y,np.interp(y,[1165,1200,1222,1245],[106,79,48,24])+np.sin(g)*38],1)),5.2*K,1)
for s in (-1,1):t=np.linspace(-1,1,10);wire(m(np.stack([s*t*36,1202+t*30,np.interp(1202+t*30,[1165,1200,1222,1245],[106,79,48,24])+45-14*np.abs(t)**4],1)),4.8*K,1,4)
def join(L,mat,name):
 o=0;R=[[] for _ in range(6)]
 for p in L:
  for k in range(6):R[k].append(p[k]+o if k==3 else p[k])
  o+=len(p[0])
 R=[np.concatenate(x) for x in R];return dict(zip('PNUFJW',R),name=name,mat=mat)
wm=join(WR,1,'wire')
g=np.stack(np.meshgrid(np.arange(256)/256,np.arange(256)/256,indexing='ij'),-1).reshape(-1,2);cy=lambda f:np.stack([np.cos(g[:,1]*2*np.pi)*f,np.sin(g[:,1]*2*np.pi)*f,g[:,0]*0+3],1)+np.stack([np.cos(g[:,0]*2*np.pi)*f,0*g[:,0],np.sin(g[:,0]*2*np.pi)*f],1);a=fbm(cy(1.4),7).reshape(256,256);b=fbm(cy(6)+3,8).reshape(256,256);ru=ss(.60,.74,a*.5+b*.5)[...,None];c=np.array([.021,.022,.024])*(.45+1.1*b[...,None])*(1-ru)+np.array([.026,.014,.009])*(.6+.8*b[...,None])*ru;gy,gx=np.gradient(G(a*.5+b*.5,1,mode='wrap'));wi={'name':'wire','metal':1,'base':b8(sr(c)),'normal':b8(unit(np.stack([-gx*9,gy*9,np.ones_like(gx)],-1))*.5+.5),'orm':b8(np.stack([np.ones_like(a),.34+.34*ru[...,0]+.18*b,.30*(1-ru[...,0])],-1))}
# ---- the moths: crowded inside, and two on the bones
ML=[];mm=MO.moth((4,1),(2,1),(0,4,11),4,0,False,0);n=176;gold=np.pi*(3-np.sqrt(5))
def frame3(z,y):y=unit(y);z=unit(z-y*(z*y).sum());return np.stack([np.cross(y,z),y,z],1)
CO=[]
def rig(p,q,u,F,j,shade=1):CO.append(np.broadcast_to(np.asarray(shade,float).reshape(-1,1),(len(p),3))*[1,.97,.92]);Jt=np.zeros((len(p),4),'u1');Jt[:,0]=j;w=np.zeros((len(p),4));w[:,0]=1;ML.append((p,q,u,F,Jt,w))
rad=lambda p:np.hypot(p[:,0]/K/BN.W(BN.Y0-p[:,1]/K),p[:,2]/K/BN.D(BN.Y0-p[:,1]/K));shade=lambda p:.10+.75*ss(.62,.93,rad(p))
def keep(p):      # none of them sticks out through the bones
 p=p.copy();p[:,1]=np.clip(p[:,1],m([0,1196,0])[1],m([0,574,0])[1]);r=np.maximum(rad(p)/.92,1)[:,None];p[:,[0,2]]/=r;return p
ye=np.linspace(585,1200,12);g_=np.linspace(0,2*np.pi,15);yy,gg=np.meshgrid(ye,g_,indexing='ij');f=.70*np.where((yy<590)|(yy>1195),.05,1);cp=m(np.stack([BN.W(yy)*f*np.sin(gg),yy,BN.D(yy)*f*np.cos(gg)],-1)).reshape(-1,3);i=(np.arange(11)[:,None]*15+np.arange(14)[None]).ravel();cf=np.stack([i,i+15,i+1,i+1,i+15,i+16],1).reshape(-1,3);cn=unit(cp-m([0,890,0]));cf=cf if (np.cross(cp[cf[:,1]]-cp[cf[:,0]],cp[cf[:,2]]-cp[cf[:,0]])*cn[cf[:,0]]).sum()>0 else cf[:,[0,2,1]];cu=np.stack([.44+0*yy,.44+.02*np.sin(gg)],-1).reshape(-1,2);rig(cp,cn,cu,cf,ix['inside'],.03)      # behind them it is dark
for k in range(n):
 y=600+590*(k+.5)/n+rng.normal(0,8);ph=k*gold;d=rng.uniform(.74,.88);p=m([BN.W(y)*d*np.sin(ph),y,BN.D(y)*d*np.cos(ph)]);o_=unit(np.array([np.sin(ph)/BN.W(y),0,np.cos(ph)/BN.D(y)])+np.array([0,-(y-880)/90000,0]));o_=unit(o_+rng.normal(0,.13,3));hd=unit(np.array([rng.normal(0,.55),1 if rng.random()<.86 else -1,rng.normal(0,.3)]));P,N=MO.pose(mm,0,1,rng.choice([0,.15,.5],p=[.5,.35,.15]));a,b_,u=MO.put(mm,P,N,frame3(hd,o_),p,rng.uniform(.44,.60),int(rng.choice(4,p=[.07,.38,.27,.28])));a=keep(a);rig(a,b_,u,mm['F'],ix['inside'],shade(a)*rng.choice([.16,.3,.62,1.2]))
big=MO.moth()
for name,q,pt in SIT:      # their legs touch the bone
 p=m(q);o_=unit(np.array([p[0]*.30,.020,.070]));q_=np.concatenate([b['P'] for b in B]);q_=q_[(np.hypot(q_[:,0]-p[0],q_[:,1]-p[1])<.012)&(q_[:,2]>0)];p=q_[(q_@o_).argmax()]+o_*.0060;P,N=MO.pose(big,0,1,.12);a,b_,u=MO.put(big,P,N,frame3(np.array([-.45*np.sign(p[0]),1,.15]),o_),p,.69,pt);ix[name]=len(J);J.append((name,ix['cage'],tuple(p)));rig(a,b_,u,big['F'],ix[name])
mo=join(ML,2,'moths');mo['extra']={'COLOR_0':np.concatenate(CO)}
o=0;R=[[],[],[],[],[],[]]
for b in B:n_=len(b['P']);Jt=np.zeros((n_,4),'u1');Jt[:,0]=b['j'];w=np.zeros((n_,4));w[:,0]=1;[R[k].append(x) for k,x in enumerate((b['P'],b['N'],b['U'],b['F']+o,Jt,w))];o+=n_
bo=dict(zip('PNUFJW',[np.concatenate(x) for x in R]),name='bone',mat=0);sh=MO.sheet(fm);mats=[sk,wi,{'name':'moth','base':less(sh,2),'double':True}]
print('triangles bone',len(bo['F']),'wire',len(wm['F']),'moths',len(mo['F']),'bones',len(J))
turn=lambda n,d:glb.quat(axis[n],d);clips={'shut':{ix[n]:turn(n,0) for n in axis},'ajar':{ix[n]:turn(n,14+5*int(n[-1])) for n in axis},'open':{ix[n]:turn(n,96-7*abs(int(n[-1])-2)+(4 if n[3]=='L' else 0)) for n in axis}}
MS=[bo,wm,mo];up=-min(x['P'][:,1].min() for x in MS)      # it stands on y=0; until here the grip was at 0
for x in MS:x['P']=x['P']+[0,up,0]
J=[J[0]]+[(n,p,(w[0],w[1]+up,w[2])) for n,p,w in J[1:]];print(glb.write(out,MS,mats,J,clips,{'open':axis,'grip':[0,round(float(up),4),0]},'moth-lantern')//1024,'kB',np.concatenate([x['P'] for x in MS]).min(0).round(3),np.concatenate([x['P'] for x in MS]).max(0).round(3))
for n,p in clips.items():
 M=[]
 for x in MS:q=dict(x);q['P'],q['N']=glb.skin(x,J,p);q.pop('J');q.pop('W');M.append(q)
 glb.write(f'{wd}/{n}.glb',M,mats,name=n)
