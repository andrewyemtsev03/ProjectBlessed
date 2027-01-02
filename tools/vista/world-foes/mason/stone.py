# THE MASON'S STONE: the blocks he carves in the fight, in three states, and the head of his maul. The figure is cut out of the very sculpt the guardians of the Green Gate come from (assets/world/green/guardian), so it has the face the Watch's masks were made after.
#   python stone.py G W block|head     G: the guardian's raw sculpt after ../../shore-foes/1_shape.mjs guardian.glb G h9     -> W/low_*.bin rest.json <kind>_{color,normal,orm}.png   then FOE_DIR=world/foes ../../shore-foes/9_pack.mjs W 5000
#   masonblock, bones:  Rough the block as it came from the quarry   Hewn shoulders and a head without a face   Whole the finished one   Left Right the two halves it breaks into   Base what it stands on (with all but Rough)
#   Metres of the game, it stands on y 0 and looks along +z. About 1.9 m high, 1.7 wide
import sys,os,json,subprocess,numpy as np;from scipy import ndimage as nd;from scipy.spatial import cKDTree;from skimage.measure import marching_cubes;from PIL import Image
G,W,WHAT=sys.argv[1]+'/',sys.argv[2]+'/',sys.argv[3];os.makedirs(W,exist_ok=True);HERE=os.path.dirname(os.path.abspath(__file__));NODE=os.path.join(HERE,'..','..','shore-foes','5_near.mjs');SC=.66;Y0=6.72;Z0=-.98;BASE=.34;TIP=np.radians(24);ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
def grid(lo,hi,H):n=np.ceil((np.array(hi)-lo)/H).astype(int);ax=[lo[k]+H*np.arange(n[k]) for k in range(3)];return ax,np.meshgrid(*ax,indexing='ij')
def noise(shape,s,seed):r=np.random.RandomState(seed).normal(size=shape).astype('f4');q=nd.gaussian_filter(r,s);return q/q.std()
# hewn with a pick: flats as large as a hand, each at its own depth
def flats(XYZ,lo,hi,n,seed):r=np.random.RandomState(seed);S=r.uniform(lo,hi,(n,3));d=r.normal(0,1,(n,3));d/=np.linalg.norm(d,axis=1)[:,None];P=np.stack([q.ravel() for q in XYZ],1);_,j=cKDTree(S).query(P,workers=6);return (((P-S[j])*d[j]).sum(1)+r.normal(0,.02,n)[j]).reshape(XYZ[0].shape).astype('f4')
def rough(XYZ,half,mid,seed,n=34,cut=.10):# a block: six faces, and its corners knocked off
 r=np.random.RandomState(seed);P=[q-m for q,m in zip(XYZ,mid)];s=np.ones(XYZ[0].shape,bool)
 for k in range(3):
  for g in(1,-1):t=r.normal(0,.05,3);s&=g*P[k]+sum(t[i]*P[i] for i in range(3) if i!=k)<half[k]
 for _ in range(n):d=r.normal(0,1,3);d/=np.linalg.norm(d);m=sum(abs(d[i])*half[i] for i in range(3));s&=sum(d[i]*P[i] for i in range(3))<m-r.uniform(.25,1)*cut*(1+2.2*(m-max(half))) 
 return s
# a block as it is won: split along rows of wedges. Flat faces that swell a little and step where the bed let go; along its upper edges the halves of the wedge slots (on x+ and z+) and of the drilled holes (on x- and z-), its edges spalled
def split(ax,half,mid,seed,tilt=.022,slots=True,spall=1.):
 r=np.random.RandomState(seed);P=[a-m for a,m in zip(ax,mid)];H=ax[0][1]-ax[0][0];D=[];S3=np.ix_(*P);s=np.ones([len(a) for a in ax],bool)
 def soft(shape,c):q=nd.gaussian_filter(r.normal(size=shape),c/H);return q/q.std()
 for k in range(3):
  u,v=[i for i in range(3) if i!=k];sh=(len(ax[u]),len(ax[v]))
  for g in(1,-1):
   if k==1 and g<0:D.append(np.expand_dims(half[1]+g*S3[1][0,:,0],(0,2))*np.ones(s.shape,'f4'));continue
   t=r.normal(0,tilt,2);w=.011*soft(sh,.22)+.0035*soft(sh,.05)+.0012*soft(sh,.018);b=soft(sh,.30);q=(P[v][None,:] if v==1 else P[u][:,None] if u==1 else P[u][:,None]*.6+P[v][None,:])*(1)+.07*b+.02*soft(sh,.07);at=r.uniform(-.25,.35)*half[1 if k!=1 else 0];w=w+(.030 if k!=1 else .042)*ss((q-at)/.022)*ss((.9-abs(soft(sh,.5)*.6))/.3)
   w=w+t[0]*P[u][:,None]+t[1]*P[v][None,:]+.004;d=half[k]-g*S3[k]-np.expand_dims(w,k);D.append(d.astype('f4'))
 for d in D:s&=d>0
 top=D[2]
 if slots:
  for k,g,a in((0,1,2),(2,1,0),(0,-1,2),(2,-1,0)):
   i=k*2+(g<0);A=S3[a];n=int(half[a]*2/(.205 if g>0 else .31))
   for j in range(n):
    c=(j+.5-n/2)*(.205 if g>0 else .31)+r.normal(0,.008)
    if r.rand()<.08:continue
    if g>0:L=min(r.uniform(.20,.30),half[1]*.8);t=np.clip(top/L,0,1);s&=~((abs(A-c)<.056-.022*t)&(top<L)&(D[i]<.075*(1-.6*t)))# a wedge slot
    else:L=r.uniform(.45,1.15);s&=~(((A-c)**2+(D[i]-.004)**2<.045**2)&(top<L))# half a drilled hole
 E=[(0,2),(0,3),(1,2),(1,3),(0,4),(0,5),(1,4),(1,5),(2,4),(2,5)]
 for a,b in E:n=nd.zoom(r.normal(size=[m//14+2 for m in s.shape]),[m/(m//14+2) for m in s.shape],order=1)[:s.shape[0],:s.shape[1],:s.shape[2]];s&=D[a]+D[b]>.010+spall*(np.clip(n-.25,0,2)*.050)
 return s
# what a pick and a chisel leave, metres high: rows as wide as a hand, in each the strokes side by side, every row struck a little differently
def strokes(Q,N=None,row=.118,step=.030,deep=.0046):
 x,y,z=Q[...,0],Q[...,1]+.11*lattice(Q,2.1,31)+.035*lattice(Q,6,34)+.07*np.floor(np.arctan2(Q[...,0],Q[...,2]-.05)/(np.pi/4)+.5),Q[...,2]
 if N is not None:up=N[...,1]>.62;y,z=np.where(up,Q[...,2]*.9+Q[...,0]*.35+.10*lattice(Q,2.1,31),y),np.where(up,Q[...,0]*.5,z)
 j=np.floor(y/row);t=(y/row)%1;h=np.sin(j*12.9898)*43758.5453;h=h-np.floor(h);lean=(h-.5)*.9+.5;u=(x*.8+z*.75+lean*t*row*1.2+.008*lattice(Q,17,32))/step+h*7;a=abs((u%1)-.5)*2;k=ss((lattice(Q,7,33)-.20)/.2);return -deep*(1-a)**2*k*np.clip(1.15-abs(t-.5)*1.1,0,1)-deep*.8*ss((abs(t-.5)-.38)/.12)*ss((lattice(Q,5,35)-.35)/.2)
def bump(N,Q,f,e=.003):# a normal turned by a height in the room
 g=np.stack([(f(Q+e*np.eye(3,dtype='f4')[k])-f(Q-e*np.eye(3,dtype='f4')[k]))/(2*e) for k in range(3)],-1);g=g-(g*N).sum(-1,keepdims=True)*N;n=N-g;return n/np.linalg.norm(n,axis=-1,keepdims=True)
def true(b,ax,H,Q,s=1.1):# the normals of the solid itself, finer than its thinned skin
 v=nd.gaussian_filter(b.astype('f4'),s);q=[(Q[...,k]-ax[k][0])/H for k in range(3)];n=-np.stack([nd.map_coordinates(g,q,order=1,mode='nearest') for g in np.gradient(v)],-1);return n/np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-6)
def skin(solid,ax,H,tri,name):# the solid's surface, thinned
 b=nd.binary_opening(solid,iterations=1);l,c=nd.label(b);b=l==(np.argmax(np.bincount(l.ravel())[1:])+1);f=nd.gaussian_filter(np.pad(b,2).astype('f4'),.9);v,i,_,_=marching_cubes(f,.5);v=(v-2)*H+np.array([a[0] for a in ax]);w=os.path.join(W,name);os.makedirs(w,exist_ok=True)
 c_=np.cross(v[i[:,1]]-v[i[:,0]],v[i[:,2]]-v[i[:,0]]);vol=(v[i[:,0]]*c_).sum();i=i[:,::-1] if vol<0 else i
 v.astype('f4').tofile(w+'/mid_q.bin');i.astype('u4').tofile(w+'/mid_i.bin');np.zeros(len(v),'f4').tofile(w+'/mid_a.bin');print(name,subprocess.run(['node',NODE,w,str(tri),'[]'],capture_output=True,text=True).stdout.strip());j=np.fromfile(w+'/near_i.bin','u4').reshape(-1,3);u,k=np.unique(j,return_inverse=True);return v[u],k.reshape(-1,3),b
def normals(p,i):c=np.cross(p[i[:,1]]-p[i[:,0]],p[i[:,2]]-p[i[:,0]]);n=np.zeros_like(p);[np.add.at(n,i[:,k],c) for k in range(3)];return n/np.maximum(np.linalg.norm(n,axis=1),1e-12)[:,None]
def raster(P,N,U,I,S,K=None):
 X=np.zeros((S,S,13),'f4');cov=np.zeros((S,S),bool)
 for t in I:
  q=U[t]*S-.5;a,b,c=q;D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
  if abs(D)<1e-9:continue
  e1,e2=P[t[1]]-P[t[0]],P[t[2]]-P[t[0]];du1,dv1=b-a;du2,dv2=c-a;T=(e1*dv2-e2*dv1)/D;B=-(e2*du1-e1*du2)/D;x0,y0=np.maximum(np.floor(q.min(0)).astype(int)-1,0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+2,S);v,u=np.mgrid[y0:y1,x0:x1];s=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(v-a[1]))/D;r=((b[0]-a[0])*(v-a[1])-(u-a[0])*(b[1]-a[1]))/D;m=(s>=-.05)&(r>=-.05)&(s+r<=1.05);w=np.stack([1-s-r,s,r],-1)[m];X[v[m],u[m]]=np.c_[w@P[t],w@N[t],np.repeat(np.r_[T/np.linalg.norm(T),B/np.linalg.norm(B),0 if K is None else K[t[0]]][None],len(w),0)];cov[v[m],u[m]]=True
 J=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);return X[J[0],J[1]]
def lattice(P,f,seed):r=np.random.RandomState(seed).rand(48,48,48).astype('f4');return nd.map_coordinates(r,[((P[...,k]+9)*f)%47 for k in range(3)],order=1)
def unwrap(parts):# [(name,p,i)] -> one picture
 import xatlas;at=xatlas.Atlas();[at.add_mesh(p.astype('f4'),i.astype('u4'),normals(p,i).astype('f4')) for _,p,i in parts];co=xatlas.ChartOptions();co.max_iterations=3;po=xatlas.PackOptions();po.resolution=2048;po.padding=5;po.bilinear=True;at.generate(co,po);print('islands',at.chart_count,'pages',at.atlas_count);P,N,U,I,K=[],[],[],[],[];o=0
 for k,(n,p,i) in enumerate(parts):vm,ix,uv=at[k];P.append(p[vm]);N.append(normals(p,i)[vm]);U.append(uv);I.append(ix+o);K.append(np.full(len(vm),k));o+=len(vm)
 return[np.concatenate(q) for q in(P,N,U,I,K)]
def write(kind,P,N,U,I,K,bones,pics,**r):
 j=np.zeros((len(P),4),'u1');j[:,0]=K+1;w=np.zeros((len(P),4),'f4');w[:,0]=1
 for k,a,t in(('p',P,'f4'),('n',N,'f4'),('uv',U,'f4'),('i',I,'u4'),('j',j,'u1'),('w',w,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
 json.dump({'bones':[['root',None,[0,0,0]]]+[[b,'root',p] for b,p in bones],'kind':kind,'points':{},**r},open(W+'rest.json','w'));[Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+kind+'_'+n+'.png') for n,a in pics.items()];np.savez(W+'low.npz',p=P,n=N,uv=U,i=I);print(kind,len(I),'triangles',len(P),'corners')
# broken and hewn limestone, out of the place on it: colour, and how high its grain stands
def stone(Q,nr,fresh,pick=1):
 n1,n2,n3,n4,n5=[lattice(Q,f,i) for i,f in enumerate((1.6,5,13,31,70))];tone=.66+.20*n1+.16*n2+.20*(n3-.5)+.22*(n4-.5)+.12*(n5-.5);a=np.array([.47,.43,.345],'f4')*tone[...,None] if 0 else None
 new=np.array([.80,.765,.675],'f4')*(tone*.55+.50)[...,None];old=np.array([.43,.395,.315],'f4')*(tone*.95+.15)[...,None]*(1-.35*ss((n2*.6+n3*.4-.55)/.1))[...,None];f=fresh[...,None];c=new*f+old*(1-f)
 # the marks of the pick: short furrows, all about one way
 g=(Q[...,1]*.8+Q[...,0]*.45+Q[...,2]*.3+.012*n3+.10*(n2-.5))*21;st=np.abs((g%1)-.5)*2;brk=ss((lattice(Q,9,11)-.50)/.12)*ss((lattice(Q,5,12)-.35)/.2);h=(n4*.5+n5*.4+n3*.5)*.9+pick*st*brk*.55;c*=(1-.13*pick*brk*ss((.35-st)/.3))[...,None];return c,h
def turned(X,add,h,S):# the normals of the picture: what stands in add (in the room), and the grain of h
 N=X[...,3:6]/np.linalg.norm(X[...,3:6],axis=-1,keepdims=True);gy,gx=np.gradient(nd.gaussian_filter(h,.7));w=N if add is None else add;q=np.stack([(w*X[...,6:9]).sum(-1)-gx*2.2,(w*X[...,9:12]).sum(-1)+gy*2.2,np.maximum((w*N).sum(-1),.15)],-1);return q/np.linalg.norm(q,axis=-1,keepdims=True)*.5+.5
def dark(solid,ax,H,Q,lid=True):# how much of the sky a place sees: the solid, smeared
 a=sum(nd.gaussian_filter(solid.astype('f4'),s/H)*w for s,w in((.03,.35),(.08,.35),(.20,.30)));v=nd.map_coordinates(a,[(Q[...,k]-ax[k][0])/H for k in range(3)],order=1,mode='nearest');return np.clip(1.62-v*1.42,.25,1)
if WHAT=='head':
 H=.008;ax,XYZ=grid((-.30,-.30,-.42),(.30,.30,.42),H);f=flats(XYZ,(-.30,-.30,-.42),(.30,.30,.42),90,5);s=rough(XYZ,(.235,.225,.345),(0,0,0),8,40,.055);d=nd.distance_transform_edt(s)*H;s=d>np.clip(.014+f*.10,.002,.03)
 # where it is lashed: a groove round its waist. The two ends are worn round
 X_,Y_,Z_=XYZ;rim=np.maximum(abs(X_)-.19,0)+np.maximum(abs(Y_)-.18,0)+np.maximum(abs(Z_)-.29,0);s&=rim<.085;s&=~((abs(Z_)<.062)&(d<.022));p,i,b=skin(s,ax,H,1900,'M');P,N,U,I,K=unwrap([('Head',p,i)]);S=1024;X=raster(P,N,U,I,S);Q=X[...,:3];c,h=stone(Q*1.0,X[...,3:6],ss((abs(Q[...,2])-.20)/.10)*.75+.25*lattice(Q,9,3),.55);ao=dark(b,ax,H,Q);c*=(1-.35*ss((.07-abs(Q[...,2]))/.02))[...,None]
 write('masonhead',P,N,U,I,K,[['Head',[0,0,0]]],{'color':c,'normal':turned(X,None,h,S),'orm':np.stack([ao,.9-.1*h,0*h],-1)},height=.5,length=.8,ball=[0,0,0,.6]);sys.exit()
# ---- the figure, out of the sculpt
out_=lambda b,H:nd.distance_transform_edt(~b)*H
H=.0125;lo,hi=np.array([-1.0,0.,-.95]),np.array([1.0,1.95,.95]);ax,XYZ=grid(lo,hi,H);X_,Y_,Z_=XYZ;sh=X_.shape
import bpy;from mathutils.bvhtree import BVHTree;from mathutils import Vector
P=np.fromfile(G+'high_p.bin','f4').reshape(-1,3);I=np.fromfile(G+'high_i.bin','u4').reshape(-1,3);UV=np.fromfile(G+'high_uv.bin','f4').reshape(-1,2);to=lambda p:(p-np.array([0,Y0,Z0]))*SC+np.array([0,BASE,0])
def back(p):# his face lifted a little: one sees it from above
 q=p-np.array([0,BASE+.25,0]);c,s=np.cos(TIP),np.sin(TIP);return np.stack([q[:,0],q[:,1]*c+q[:,2]*s,q[:,2]*c-q[:,1]*s],1)+np.array([0,BASE+.25,.10])
P=back(to(P));m=((P[I]>lo-.3).all(2)&(P[I]<hi+.3).all(2)).any(1);J=I[m];u,inv=np.unique(J,return_inverse=True);SP,SI,SU=P[u],inv.reshape(-1,3),UV[u];SN=normals(SP.astype('f8'),SI);print('of the sculpt',len(SI))
T=BVHTree.FromPolygons(SP.tolist(),SI.tolist());fig=np.zeros(sh,bool);d=Vector((1,0,0))
for j,y in enumerate(ax[1]):
 if y<BASE-.02:continue
 for k,z in enumerate(ax[2]):
  x=-3.;c=0;a=None
  for _ in range(24):
   h=T.ray_cast(Vector((x,y,z)),d)
   if h[0] is None:break
   x=h[0].x+1e-4
   if h[1].x<0:
    if c==0:a=h[0].x
    c+=1
   else:
    c=max(0,c-1)
    if c==0 and a is not None:fig[(ax[0]>=a)&(ax[0]<=h[0].x),j,k]=True;a=None
good=nd.uniform_filter(fig.astype('f4'),(1,7,7));fig=np.where(good>.62,True,np.where(good<.25,False,fig));fig=nd.binary_fill_holes(nd.binary_closing(fig,iterations=3))
n1,n2=noise(sh,12,1),noise(sh,4,2);fl=flats(XYZ,lo,hi,520,4)
# what is still block: a foot under it, and the breast and arms cut off where the stone ended
near=rough(XYZ,(.79,.97,.68),(0,.80,0),3,46,.16);fig&=near|(Y_>1.02);fig&=Y_>BASE-.03
R0=split(ax,(.84,.95,.80),(0,.95,0),3)&(Y_>=0);foot=split(ax,(.80,.20,.70),(0,BASE-.20+.02,0),6,.015,True,.7)&(Y_>=0)
# roughed out: at every height the eight straight cuts that go round the figure, a hand's breadth of stone left on it, and in rows
U8=[(np.sin(a),np.cos(a)) for a in np.arange(8)*np.pi/4];ks=np.arange(BASE,1.98,.235);ext=[]
for j in range(len(ax[1])):q=np.argwhere(fig[:,j]);ext.append([max(ax[0][q[:,0]]*u+ax[2][q[:,1]]*w for u,w in[c]).max() if len(q)>20 else np.nan for c in U8])
ext=np.array(ext);yk=[];
for y in ks:m=abs(ax[1]-y)<.12;yk.append([np.nanmax(e) if np.isfinite(e).any() else np.nan for e in ext[m].T])
yk=np.array(yk);yk=yk[np.isfinite(yk).all(1)];ks=ks[:len(yk)];tp=np.where(fig.any((0,2)))[0].max()*H+.05;hewn=(Y_>BASE-.05)&(Y_<tp+.03*n1*.3);
for i,(u,w) in enumerate(U8):e=np.interp(ax[1],ks,yk[:,i])+(.045 if i%2==0 else .03);q_=abs(((Y_+.031*i+.03*n1)/.118)%1-.5)*2;hewn&=X_*u+Z_*w<e[None,:,None]+.006*n2+.014*n1-.006*q_;hewn&=(X_*u+(Z_-.02)*w)*.62+Y_*.79<(tp*.79+.085+.03*np.sin(i*2.3)+.008*n2)
hewn|=out_(fig,H)<.02;hewn&=Y_>BASE-.05
crack=.045*np.sin(Y_*7.3+.8)+.022*np.sin(Y_*19+Z_*5)+.016*n1+.007*n2;L_,R_=fig&(X_>crack+.004),fig&(X_<crack-.004)
parts=[];sol=[]
for n,s,t in(('Rough',R0,2600),('Hewn',hewn,3000),('Whole',fig,6000),('Left',L_,2600),('Right',R_,2600),('Base',foot,1600)):p,i,b=skin(s,ax,H,t,n);parts.append((n,p,i));sol.append(b)
P,N,U,I,K=unwrap(parts);S=2048;X=raster(P,N,U,I,S,K);which=X[...,12];Q=X[...,:3]
tree=cKDTree(SP);far,j=tree.query(Q,workers=6);im=Image.open(G+'color.png').convert('RGB').resize((4096,4096),Image.LANCZOS);im=np.asarray(im).astype('f4')/255;sc=im[np.clip((SU[j,1]*4096).astype(int),0,4095),np.clip((SU[j,0]*4096).astype(int),0,4095)]
carved=((which>1.5)&(which<4.5))*ss((.016-far)/.006);flat_=K*0;n3=lattice(Q,4,21)
nn=X[...,3:6]/np.linalg.norm(X[...,3:6],axis=-1,keepdims=True);lid=ss((nn[...,1]-.55)/.25);old_=lid*ss((lattice(Q,2.2,51)*.6+lattice(Q,6,52)*.4-.30)/.25);low_=ss((.16-Q[...,1]+.1*lattice(Q,5,53))/.12)
fresh=np.select([which==0,which==1,which==5],[np.clip(.74-.55*old_-.25*low_+.25*(n3-.5),0,1),.80+.25*(n3-.5),np.clip(.66-.25*low_+.3*(n3-.5),0,1)],1.0);c,h=stone(Q,N,fresh.astype('f4'),np.where((which<2)|(which==5),.12,1.0))
# the sculpt's own shades without its moss and rust: the stone under his chisel is new, and nearly as white as the masks
lum=sc@np.array([.3,.59,.11],'f4');soft=nd.gaussian_filter(lum,6);green=ss((sc[...,1]-sc[...,0]*.98)/.03);lum=lum*(1-green)+.48*green;k=np.clip(lum/.47,.45,1.35)**.85;w=(np.array([.77,.735,.655],'f4')*(.90*k+.10+.05*(lattice(Q,40,8)-.5))[...,None]);c=c*(1-carved[...,None])+np.clip(w,0,.93)*carved[...,None]
ao=np.ones((S,S),'f4');
for q,b in((0,sol[0]),(1,sol[1]),(2,sol[2]),(3,sol[2]),(4,sol[2]),(5,sol[5])):mm=which==q;ao[mm]=dark(b,ax,H,Q[mm])
c*=(.55+.45*ao)[...,None]
# what lies in the slots and under the ledges, and the beds of the stone: rust and grey, level
for q,b in((0,sol[0]),(1,sol[1]),(5,sol[5])):mm=which==q;Qm=Q[mm];v=[nd.map_coordinates(nd.gaussian_filter(b.astype('f4'),g/H),[(Qm[:,k]-ax[k][0])/H for k in range(3)],order=1,mode='nearest') for g in(.012,.045)];cav=ss((v[1]-.53)/.22);bed=ss((lattice(np.stack([Qm[:,0]*.25,Qm[:,1]*1.6+.10*lattice(Qm,1.5,71),Qm[:,2]*.25],-1),9,72)-.55)/.25);c[mm]*=(1-.60*cav)[:,None];c[mm]*=1-bed[:,None]*np.array([.10,.19,.30])*(1. if q!=1 else .5)
sn=SN[j];ok=carved*((sn*nn).sum(-1)>.2);w=nn*(1-ok[...,None])+sn*ok[...,None];w/=np.linalg.norm(w,axis=-1,keepdims=True)
for q,b,f in((0,sol[0],lambda Q:.0016*lattice(Q,26,61)+.0030*lattice(Q,11,62)),(1,sol[1],lambda Q:strokes(Q,nn[mm])),(5,sol[5],lambda Q:strokes(Q,nn[mm])*ss((Q[...,1]-BASE+.03)/.02)+.0025*lattice(Q,14,62))):
 mm=which==q;Qm=Q[mm];t=true(b,ax,H,Qm);t=np.where(((t*nn[mm]).sum(-1)>.25)[:,None],t,nn[mm]);w[mm]=bump(t,Qm,f);hh=f(Qm);c[mm]*=(1+np.clip((hh-hh.mean())/.0042,-1,1)*(.17 if q==1 else .08))[:,None]
orm=np.stack([ao,.92-.10*carved,0*ao],-1);write('masonblock',P,N,U,I,K,[['Rough',[0,0,0]],['Hewn',[0,0,0]],['Whole',[0,BASE,0]],['Left',[.42,BASE,0]],['Right',[-.42,BASE,0]],['Base',[0,0,0]]],{'color':c,'normal':turned(X,w,h*(1-.85*carved),S),'orm':orm},height=1.9,length=1.4,ball=[0,.9,0,1.4])
