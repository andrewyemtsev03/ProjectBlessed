"""The two carved walls of the landing and the black glass mouth of the Last Step, out of their paintings: a picture and, made after it, a picture of its heights (art/). What comes out is a raw folder like that of a sculpt: thin.mjs (tools/vista/shore/props) makes the game's file of it, fit.mjs here says how.
   python frieze.py <folder of the pictures: ../art> <raw folder> frieze|laststep"""
import sys,os,json,struct
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ART,RAW,WHAT=sys.argv[1:4];LUM=np.array([.3,.55,.15]);OUT=os.path.join(RAW,WHAT);os.makedirs(OUT,exist_ok=True)
load=lambda f,m='RGB':np.asarray(Image.open(os.path.join(ART,f)).convert(m),float)/255
def size(a,w,h):return np.stack([np.asarray(Image.fromarray(a[...,e].astype('float32')).resize((w,h),Image.LANCZOS)) for e in range(a.shape[2])],2) if a.ndim==3 else np.asarray(Image.fromarray(a.astype('float32')).resize((w,h),Image.LANCZOS))
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def glb(f,P,N,U,I):
 """plain numbers, as raw.mjs writes them"""
 P,N,U=[np.asarray(a,'<f4') for a in(P,N,U)];I=np.asarray(I,'<u4');B=b''.join(a.tobytes() for a in(P,N,U,I));o=np.cumsum([0,P.nbytes,N.nbytes,U.nbytes]);V=[dict(buffer=0,byteOffset=int(o[i]),byteLength=a.nbytes) for i,a in enumerate((P,N,U,I))]
 j=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2),indices=3)])],buffers=[dict(byteLength=len(B))],bufferViews=V,accessors=[dict(bufferView=0,componentType=5126,count=len(P),type='VEC3',min=P.min(0).tolist(),max=P.max(0).tolist()),dict(bufferView=1,componentType=5126,count=len(N),type='VEC3'),dict(bufferView=2,componentType=5126,count=len(U),type='VEC2'),dict(bufferView=3,componentType=5125,count=I.size,type='SCALAR')])
 j=json.dumps(j).encode();j+=b' '*(-len(j)%4);open(f,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(B))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(B),b'BIN\0')+B)
def sheet(X,Y,Z):
 """corners, normals and triangles of a cloth of points, rows by columns; its face is where columns x rows points"""
 P=np.stack([X,Y,Z],2);du=np.gradient(P,axis=1);dv=np.gradient(P,axis=0);N=np.cross(dv,du);N/=np.maximum(1e-9,np.linalg.norm(N,axis=2,keepdims=True));h,w=X.shape;i=np.arange(h*w).reshape(h,w);a,b,c,d=i[:-1,:-1],i[:-1,1:],i[1:,:-1],i[1:,1:];return P.reshape(-1,3),N.reshape(-1,3),np.stack([a,c,b,b,c,d],-1).reshape(-1)
def grain(C,k):
 """the grain of the stone as a picture of normals"""
 l=C@LUM;l=(l-nd.gaussian_filter(l,3))*k;gy,gx=np.gradient(l);n=np.stack([-gx,gy,np.ones_like(l)],2);return n/np.linalg.norm(n,axis=2,keepdims=True)
def save(C,N,R):
 b=lambda a:Image.fromarray((a*255).clip(0,255).round().astype('uint8'));b(C).save(os.path.join(OUT,'base.jpeg'),quality=97,subsampling=0);b(N*.5+.5).save(os.path.join(OUT,'normal.png'),compress_level=1);b(np.stack([R*0,R,R*0],2)).save(os.path.join(OUT,'rough.jpeg'),quality=95,subsampling=0)
if WHAT=='frieze':
 """both walls on one picture, 2048 square: a row each for their fronts, a row each for the tops of their coping. A wall of 7.6 (the haulers) or 7.0 m (they who go down), three metres high; x to the right, y up from the foot of its plinth, its front along +z, the field of the picture at z 0"""
 def hom(src,dst):
  M=[];b=[]
  for (x,y),(u,v) in zip(src,dst):M+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]];b+=[u,v]
  return np.append(np.linalg.solve(np.array(M,float),np.array(b,float)),1).reshape(3,3)
 def rect(im,q,w,h):
  """four points (left upper, right upper, right lower, left lower) of a painting as a picture of w x h"""
  H=hom([(0,0),(1,0),(1,1),(0,1)],q);X,Y=np.meshgrid((np.arange(w)+.5)/w,(np.arange(h)+.5)/h);P=H@np.stack([X.ravel(),Y.ravel(),np.ones(X.size)]);return np.stack([nd.map_coordinates(im[...,e],[P[1]/P[2]-.5,P[0]/P[2]-.5],order=3,mode='nearest').reshape(h,w) for e in range(3)],2).clip(0,1)
 S=2048;A=np.zeros((S,S,3))+.4;R=np.zeros((S,S))+.85;V=[];row=0;DEPTH=.20;TOP=1.0
 # name, width, height, where the coping ends below and the foot begins (parts of the height), the quad of the top of its coping in the painting
 for k,(n,W,H,cut,top) in enumerate([('haul',7.6,2.80,(.0,.975),[(150,98),(1735,73),(1806,122),(150,168)]),('down',7.0,3.02,(.0,.985),[(105,72),(1690,106),(1732,140),(108,128)])]):
  front=load(n+'-front.webp');g=load(n+'-height.webp','L');h0,w0=g.shape;y1=int(h0*cut[1]);g=g[:y1];front=front[:int(front.shape[0]*cut[1])];m=8;w=S;h=round(S*H/W*.92);F=size(front,w,h).clip(0,1);T=rect(load('frieze-'+n+'.webp'),top,w,round(S*TOP/W*.92))
  # the light of the painter from the left is taken off the large parts only
  l=F@LUM;q=nd.gaussian_filter(l,160);F=F*(np.median(l)/q)[...,None].clip(.85,1.18)
  y=row;A[y:y+h]=F;R[y:y+h]=np.clip(.86-.10*smooth(.40,.62,F@LUM),.6,.95);yt=y+h+4;A[yt:yt+T.shape[0]]=T;R[yt:yt+T.shape[0]]=.88;row=yt+T.shape[0]+4
  # the cloth: back over the coping, down its front, to the foot
  nx=int(W/.02);ny=int(H/.02);G=size(nd.gaussian_filter(g,1.2),nx,ny).clip(0,1);f=np.median(G[int(ny*.3):int(ny*.75),int(nx*.05):int(nx*.95)][G[int(ny*.3):int(ny*.75),int(nx*.05):int(nx*.95)]<.25]);z=DEPTH*np.clip(G-f,0,1)/(1-f);z=nd.gaussian_filter(z,.6)
  x=(np.arange(nx)+.5)/nx*W-W/2;yy=H-(np.arange(ny)+.5)/ny*H;nt=int(TOP/.04);t=(np.arange(nt)+.5)/nt;rng=np.random.default_rng(7+k);bump=nd.gaussian_filter(rng.standard_normal((nt,nx)),(2.5,6));bump*=.012/bump.std();lt=size(T@LUM,nx,nt);bump+=.05*nd.gaussian_filter(lt-nd.gaussian_filter(lt,8),1)
  edge=smooth(1,.86,t)[:,None];front0=z[:3].mean(0);gap=smooth(.35*DEPTH,.75*DEPTH,front0);ZT=-TOP+.02+(front0+TOP-.02)*t[:,None];YT=H+bump*edge-.035*(1-edge)-.05*(1-gap)*smooth(.0,.6,t)[:,None]
  X=np.vstack([np.repeat(x[None],nt,0),np.repeat(x[None],ny,0)]);Y=np.vstack([YT,np.repeat(yy[:,None],nx,1)-.03*smooth(6,0,np.arange(ny))[:,None]]);Z=np.vstack([ZT,z]);P,N,I=sheet(X,Y,Z)
  ut=(np.arange(nx)+.5)/nx;vt=(yt+t*T.shape[0])/S;vf=(y+(np.arange(ny)+.5)/ny*h)/S;U=np.stack([np.repeat(ut[None],nt+ny,0),np.repeat(np.r_[vt,vf][:,None],nx,1)],2).reshape(-1,2)
  V.append((P,N,U,I));
  # its two ends, plain: the stone of the pillar once more
  for s in(0,nx-1):
   d=np.linspace(0,1,24);Ye=np.r_[YT[-1,s],yy];Ze=np.r_[ZT[-1,s],z[:,s]];xx=np.repeat((x[s]+np.where(d<.06,(d/.06-1)*.0,0))[None],ny+1,0);yy2=np.repeat(Ye[:,None],24,1);zz=Ze[:,None]*(1-d)+(-TOP+.02)*d
   if s:P,N,I=sheet(xx,yy2,zz)
   else:P,N,I=sheet(xx[:,::-1],yy2,zz[:,::-1])
   sg=1 if s else -1;N[:]=[sg,0,0];uu=np.abs((d*3.2)%2-1)*.052+.004;uu=1-uu if s else uu;uu=np.repeat(uu[None],ny+1,0);uu=uu if s else uu[:,::-1];vv=np.repeat(np.r_[vf[0],vf][:,None],24,1);V.append((P,N,np.stack([uu,vv],2).reshape(-1,2),I))
  if k:
   for q in range(-3,0):V[q][0][:,0]+=100                                   # the second stands a hundred metres off: fit.mjs tells them apart by that
  print(n,'%.2f x %.2f m'%(W,H),'rows',y,yt,row,'field at %.3f'%f,'deepest front %.3f'%z.max())
 o=0;J=[]
 for P,N,U,I in V:J.append(I+o);o+=len(P)
 glb(os.path.join(OUT,'shape.glb'),*[np.concatenate([v[e] for v in V]) for e in range(3)],np.concatenate(J));save(A,grain(A,2.2),R)
else:
 """seen from above, 136 points to a metre; 0,0 the middle of the hole, y 0 the foot of the ring"""
 K=136;C=load('laststep-top.webp');g=load('height-laststep.webp','L');h,w=g.shape;c=(722,548);l=C@LUM;sat=C.max(2)-C.min(2);warm=C[...,0]-C[...,2]
 rock=nd.binary_fill_holes(nd.binary_opening(~((l>.72)&(sat<.08)),iterations=2));lab,_=nd.label(rock);rock=lab==np.argmax(np.bincount(lab.ravel())[1:])+1;rock=nd.binary_erosion(rock,iterations=2);i=nd.distance_transform_edt(~rock,return_distances=False,return_indices=True);C=C[i[0],i[1]];l=C@LUM;sat=C.max(2)-C.min(2);warm=C[...,0]-C[...,2]
 X,Y=np.meshgrid((np.arange(w)+.5-c[0])/K,(np.arange(h)+.5-c[1])/K);rho=np.hypot(X/3.31,Y/2.10)                                       # 1 on the crest
 # glass is black: what shines on it in the painting is not its colour. Sand and barnacles keep theirs
 lin=C**2.2;L=lin@LUM;keep=smooth(.03,.09,warm)*smooth(.30,.45,l);soft=np.where(L>.030,.030+(L-.030)*.10,L);lin=lin*((soft/np.maximum(L,1e-4))*(1-keep)+keep)[...,None];lin=lin*(1+.5*(1-keep)[...,None]*np.array([.0,.02,.10]));B=np.maximum(lin,.004)**(1/2.2)
 glass=smooth(1.62,1.22,rho);R=.62-.34*glass+.25*keep;R=np.clip(R+.5*np.clip(.2-l,0,.1)*(1-glass),.26,.95)
 G=nd.gaussian_filter(g,1.0);dist=nd.distance_transform_edt(rock)/K;out=rho>1
 H=np.where(out,.06+.40*G**1.15,0)*smooth(0,.10,dist)-.05*(1-smooth(0,.10,dist));inner=.46-1.55*(1-np.clip(G,0,1))**1.35;H=np.where(out,H,np.minimum(inner,.46));H=np.where(rho>1.08,H,np.where(rho<.94,H,H));H=nd.gaussian_filter(H,1.3)
 s=2;ys=np.arange(0,h,s);xs=np.arange(0,w,s);XX=X[np.ix_(ys,xs)];ZZ=Y[np.ix_(ys,xs)];HH=H[np.ix_(ys,xs)];hole=(G<.035)&(rho<1);use=rock[np.ix_(ys,xs)]&~hole[np.ix_(ys,xs)]
 P,N,I=sheet(XX,HH,ZZ);U=np.stack(np.meshgrid((xs+.5)/w,(ys+.5)/h),2).reshape(-1,2);T=I.reshape(-1,3);u=use.ravel();T=T[u[T].all(1)];
 # the shaft: from the edge of the black down, a little narrower below
 n=128;a=np.arange(n)/n*2*np.pi;er=np.array([next((r for r in np.arange(.99,.4,-.004) if hole[int(np.clip(c[1]+np.sin(t)*2.10*r*K,0,h-1)),int(np.clip(c[0]+np.cos(t)*3.31*r*K,0,w-1))]),.6) for t in a]);er=nd.gaussian_filter1d(nd.median_filter(er,7,mode='wrap'),2,mode='wrap')
 Q=[];M=[];W=[];levels=[(1.045,.10),(1.0,-.25),(.97,-.9),(.93,-1.9),(.90,-3.2)];y0=np.array([H[int(c[1]+np.sin(t)*2.10*e*1.03*K),int(c[0]+np.cos(t)*3.31*e*1.03*K)] for t,e in zip(a,er)])
 for q,(r,d) in enumerate(levels):
  x,z=np.cos(a)*3.31*er*r,np.sin(a)*2.10*er*r;Q.append(np.stack([x,y0+d if q else y0+.02,z],1));nn=np.stack([-np.cos(a)/3.31,np.full(n,.0),-np.sin(a)/2.10],1);M.append(nn/np.linalg.norm(nn,axis=1)[:,None]);W.append(np.stack([(c[0]+x*K*1.02)/w,(c[1]+z*K*1.02)/h],1))
 Q,M,W=map(np.concatenate,(Q,M,W));J=[]
 for q in range(len(levels)-1):
  for k in range(n):e=q*n+k;f=q*n+(k+1)%n;J+=[e,f,e+n,f,f+n,e+n]
 J=np.array(J);v=Q[J.reshape(-1,3)];fn=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]);s_=np.sign((fn*M[J.reshape(-1,3)[:,0]]).sum());J=J if s_>0 else J.reshape(-1,3)[:,::-1].reshape(-1)
 # only what is used
 used=np.unique(T);m=np.full(len(P),-1);m[used]=np.arange(len(used));P,N,U=P[used],N[used],U[used];T=m[T];I=np.r_[T.reshape(-1),J+len(P)];print('ring',P.min(0).round(2),P.max(0).round(2),len(T),'triangles; shaft from',y0.min().round(2),y0.max().round(2))
 glb(os.path.join(OUT,'shape.glb'),np.r_[P,Q],np.r_[N,M],np.r_[U,W],I);save(B,grain(C,1.5)*[1,1,1],R)
