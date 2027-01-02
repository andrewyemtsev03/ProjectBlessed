# THE FORD CRAB, built out of painted plates as the Hermit is (../hermit/crab.py): every piece of shell was painted by itself (ref/part-*.png) and becomes a solid of its own here. A flat broad shield, two short strong claws, eight legs of two pieces.
#   python crab.py shape C   ->  C/mid_*.bin pieces.npz    then HERO_MODULES=.. node ../../shore-foes/5_near.mjs C 4600 '[]'    python crab.py make C   ->  C/low_*.bin rest.json fordcrab_*.png    then FOE_DIR=world/foes 9_pack.mjs C 3600
#   AND THE PALM THIEF, which is this crab with a round blue-black shell, rust on its edges, cream claws and hair on its legs: the same two calls with `palm` behind them (python crab.py shape C palm .. make C palm -> palmthief_*.png)
# EVERY PIECE HAS ITS JOINT AT 0 and runs along +z; all bones rest at 0 under `root`: js/fordcrab.js puts each where it belongs.
import sys,os,json,numpy as np;from PIL import Image;from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));what,C=sys.argv[1],sys.argv[2]+'/';PALM='palm' in sys.argv[3:];KIND='palmthief' if PALM else 'fordcrab';os.makedirs(C,exist_ok=True)
# piece: picture, where in it, metres a point, how many times as wide, how thick against its width (upper, lower half), 0 from above 1 from the side 2 the shield, size in the picture of the game
PIECES={'shell':('part-shell',(18,30,1518,992),.001067,1,.34,.20,2,.86),'palm':('part-limbs',(75,20,945,390),.00074,1,.80,.72,0,.72),'finger':('part-limbs',(106,458,890,680),.00040,1.2,1,1,0,.5),'arm':('part-limbs',(158,738,797,994),.00056,1.1,.95,.95,0,.6),
 'thigh':('part-limbs',(40,1048,972,1264),.00058,1.0,.62,.62,1,.6),'foot':('part-limbs',(60,1345,948,1484),.00062,1.25,.9,.9,1,.6)}
if PALM:PIECES['shell']=('palm-shell',(40,24,1492,1002),.00080,.83,.98,.42,2,.70)# as round as a pot: .95 wide, .76 long
NAMES=list(PIECES);PAD=10;SIDE={k:v[6] for k,v in PIECES.items()}
def plate(f):
 c=np.asarray(Image.open(os.path.join(H,'ref',f+'.png')).convert('RGB')).astype('f4');m=(c[...,2]-c[...,0])<40;return c/255,nd.binary_fill_holes(nd.binary_closing(m,iterations=2))
def cut(n,cache={}):
 f,(x0,y0,x1,y1),*_=PIECES[n]
 if f not in cache:cache[f]=plate(f)
 c,m=cache[f];h,w=m.shape;yy,xx=np.clip(np.arange(y0-PAD,y1+PAD),0,h-1),np.clip(np.arange(x0-PAD,x1+PAD),0,w-1);c=c[np.ix_(yy,xx)];m=m[np.ix_(yy,xx)].copy();m[:3]=m[-3:]=False;m[:,:3]=m[:,-3:]=False;r=2.3 if n=='foot' else 3.4
 m=nd.binary_opening(m,np.hypot(*np.mgrid[-4:5,-4:5])<r);l,k=nd.label(m);m=l==(np.argmax(np.bincount(l.ravel())[1:])+1);return c,m,m
def line(n,m):
 h,w=m.shape
 if n=='shell':r=np.where(m.any(1))[0];cx=np.nonzero(m)[1].mean();return (cx,r[0]*.52+r[-1]*.48),(cx,r[0])
 c=np.where(m.any(0))[0];a,b=c[0],c[-1];L=b-a;mid=lambda x0,x1:np.nonzero(m[:,int(x0):int(x1)+1])[0].mean();s=(a+.045*L,mid(a,a+.09*L));e=(b-.04*L,mid(b-.10*L,b))
 if n=='palm':e=(b,s[1])
 if n in('foot','finger'):e=(b,mid(b-3,b))
 return s,e
def frame(n,m):
 s,e=line(n,m);_,_,k,wide,_,_,side,_=PIECES[n];a=np.array([e[0]-s[0],e[1]-s[1]]);L=np.hypot(*a);a=a/L;q=np.array([a[1],-a[0]])# q: screen up when it points right
 return np.array(s),a,q,k,wide,L*k
def local(n,m,px,py,z):# points of the picture, z toward the eye in metres -> metres of the piece
 s,a,q,k,wide,_=frame(n,m);u=(px-s[0])*a[0]+(py-s[1])*a[1];v=(px-s[0])*q[0]+(py-s[1])*q[1];u,v=u*k,v*k*wide
 side=PIECES[n][6]
 if side==1:return np.stack([-z,v,u],-1)# seen from the side: up in the plate is up
 return np.stack([v,z,u],-1)# seen from above
if what=='shape':
 from scipy.sparse import csr_matrix;from scipy.sparse.linalg import spsolve;from skimage.measure import marching_cubes
 P,F,A,O={},[],[],0;QP,PX,TP=[],[],[]
 for gi,n in enumerate(NAMES):
  c,m,t=cut(n);f,_,k,wide,kt,kb,side,_=PIECES[n];q=3 if m.size>3e5 else 2;s=t[::q,::q];h,w=s.shape;ix=-np.ones(s.shape,int);ix[s]=np.arange(s.sum());y,x=np.nonzero(s);N=len(y);R,Cc,V=[np.arange(N)],[np.arange(N)],[np.full(N,4.)]
  for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):j=ix[np.clip(y+dy,0,h-1),np.clip(x+dx,0,w-1)];o=j>=0;R.append(np.where(o)[0]);Cc.append(j[o]);V.append(np.full(o.sum(),-1.))
  u=np.zeros(s.shape);u[s]=spsolve(csr_matrix((np.concatenate(V),(np.concatenate(R),np.concatenate(Cc))),shape=(N,N)).tocsc(),np.full(N,2.));out=nd.distance_transform_edt(~s);u=np.where(s,u,-out*6);u=nd.gaussian_filter(u,.8)
  top=np.sqrt(u.max())*max(kt,kb)*1.0;Z=np.arange(-int(top)-3,int(top)+4);f3=u[...,None]-(Z/np.where(Z>0,kt,kb))[None,None]**2
  f3=np.sign(f3)*np.sqrt(abs(f3));v,tr,_,_=marching_cubes(f3.astype('f4'),0.);px,py,z=v[:,1]*q,v[:,0]*q,(v[:,2]+Z[0])*q*k*(wide if side!=2 else 1);p=local(n,t,px,py,z)
  a,b,d=p[tr[:,0]],p[tr[:,1]],p[tr[:,2]];vol=(np.cross(a,b)*d).sum()
  if vol<0:tr=tr[:,::-1]
  QP.append(p);PX.append(np.c_[px,py]);F.append(tr+O);A.append(np.full(len(p),gi));O+=len(p);print(n,len(tr),'long %.2f'%frame(n,t)[5],'box',p.min(0).round(2),p.max(0).round(2))
 np.concatenate(QP).astype('f4').tofile(C+'mid_q.bin');np.concatenate(F).astype('u4').tofile(C+'mid_i.bin');g=np.concatenate(A);g.astype('f4').tofile(C+'mid_a.bin');np.savez(C+'pieces.npz',g=g,px=np.concatenate(PX))
if what=='make':
 Z_=np.load(C+'pieces.npz');G,PX=Z_['g'],Z_['px'];P=np.fromfile(C+'mid_q.bin','f4').reshape(-1,3).astype('f8');F=np.fromfile(C+'mid_i.bin','u4').reshape(-1,3).astype(int);near=np.fromfile(C+'near_i.bin','u4').reshape(-1,3).astype(int)
 n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);N=np.zeros_like(P)
 for k in range(3):np.add.at(N,F[:,k],n)
 for _ in range(8):
  N/=np.linalg.norm(N,axis=1)[:,None]+1e-20;q=N[F].sum(1);M=np.zeros_like(N)
  for k in range(3):np.add.at(M,F[:,k],q)
  N=M
 N/=np.linalg.norm(N,axis=1)[:,None]+1e-20
 # ---- the sheet
 AW,AH=1536,1536;cuts={k:cut(k) for k in NAMES};lay={};x=y=row=0
 for hh,ww,k,s in sorted([(int(cuts[k][1].shape[0]*PIECES[k][7]),int(cuts[k][1].shape[1]*PIECES[k][7]),k,PIECES[k][7]) for k in NAMES],reverse=True):
  if x+ww>AW:x=0;y+=row;row=0
  lay[k]=(x,y,s,hh,ww);x+=ww;row=max(row,hh)
 y+=row;print('sheet filled to',y,'of',AH);assert y+66<=AH
 col=np.zeros((AH,AW,3),'f4')+.4;nor=np.zeros((AH,AW,3),'f4')+[.5,.5,1];orm=np.zeros((AH,AW,3),'f4')+[1,.6,0];K=np.array([.3,.59,.11],'f4');ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1));maps={}
 from skimage.morphology import medial_axis
 CR=np.random.RandomState(11);cloud_=lambda sh,r:(lambda a:(a-a.mean())/(a.std()+1e-9))(nd.zoom(nd.gaussian_filter(CR.rand(sh[0]//8+2,sh[1]//8+2),r/8),8,order=1)[:sh[0],:sh[1]])
 def coat(k,c,D):# what the plate's own colour becomes. Ford crab: a dark wet back, pale at its rim. Palm thief: blue-black legs with rust where they bend
  g=(c@K)[...,None]
  if not PALM:
   if k!='shell':return c*(.80+.05*np.clip(cloud_(D.shape,26),-1.5,1.5))[...,None]
   w=np.clip(D/75,0,1);w=w*w*(3-2*w);n=np.clip(.5+.32*cloud_(D.shape,34)+.16*cloud_(D.shape,11),0,1)[...,None];d=(g*.55+c*.45)*(np.array([.28,.30,.21])*(1-n)+np.array([.47,.42,.30])*n);return c*.80*(1-w[...,None])+d*w[...,None]
  if k=='shell':r=np.clip((c[...,0]-c[...,2])*5,0,1)[...,None];b=g*.5+c*.5;return np.clip(b*[.66,.92,1.08]*(1-r)+c*[.80,.74,.74]*r,0,1)# dark blue, the rust quieter
  if k in('palm','finger'):return np.clip(g*.5+c*.5,0,1)*[1.06,1.0,.88]
  e=np.linspace(0,1,c.shape[1])[None,:];r=np.clip(np.exp(-(e/.16)**2)+np.exp(-((1-e)/.14)**2)+.34*cloud_(D.shape,22)-.05,0,1)[...,None];return np.clip(g/.62,0,1.5)*(np.array([.17,.19,.25])*(1-r)+np.array([.55,.33,.17])*r)
 for k in NAMES:
  c,m,t=cuts[k];x,y,s,hh,ww=lay[k];j=nd.distance_transform_edt(~nd.binary_erosion(t,iterations=4),return_distances=False,return_indices=True);c=c[j[0],j[1]];D=nd.distance_transform_edt(t)
  if k!='shell':
   sk=medial_axis(nd.gaussian_filter(t.astype('f4'),4)>.5)&t;w=nd.distance_transform_edt(~sk,return_distances=False,return_indices=True);R=nd.gaussian_filter(D[w[0],w[1]],7);gy,gx=np.gradient(nd.gaussian_filter(D,2.5));l=np.hypot(gx,gy)+1e-6;maps[k]=(D,np.maximum(R,D+.5),gx/l*np.minimum(1,l*1.5),gy/l*np.minimum(1,l*1.5))
  c=coat(k,c,D)
  L=c@K;hi=nd.gaussian_filter(L,1.0)-nd.gaussian_filter(L,13);Hh=nd.gaussian_filter(hi*13,.9);low=nd.gaussian_filter(L,40);c=c*np.clip(.55/np.maximum(low,.1),.75,1.3)[...,None]**.4
  ao=np.clip(1+1.8*np.minimum(hi,0),.5,1);pic=[np.clip(c,0,1),Hh[...,None],np.stack([ao,np.full_like(ao,.50 if k=='shell' else .58)-.10*np.clip(hi*6,0,1),0*ao],-1)]
  pic=[np.stack([np.asarray(Image.fromarray(q[...,i].astype('f4')).resize((ww,hh),Image.LANCZOS)) for i in range(q.shape[2])],-1) for q in pic]
  h_=pic[1][...,0]*s*(2.2 if PALM and k=='shell' else 1);dx=(np.roll(h_,-1,1)-np.roll(h_,1,1))*.5;dy=-(np.roll(h_,-1,0)-np.roll(h_,1,0))*.5;q=np.stack([-dx,-dy,np.ones_like(dx)],-1);q/=np.linalg.norm(q,axis=-1)[...,None];sl=np.s_[y:y+hh,x:x+ww];col[sl],nor[sl],orm[sl]=pic[0],q*.5+.5,pic[2]
 TY=AH-64;TILE={}
 for i,(k,a,b,r) in enumerate((('eye',(.012,.010,.012),(.012,.010,.012),.08),('stalk',(.52,.42,.30),(.72,.64,.50),.5),('skin',(.66,.55,.45),(.48,.36,.29),.45),('barn',(.38,.35,.30),(.82,.79,.71),.85),('weed',(.10,.15,.04),(.27,.34,.10),.5),('horn',(.70,.62,.50),(.36,.26,.18),.5),('hair',(.10,.075,.06),(.38,.27,.16),.7))):
  v,u=np.mgrid[0:64,0:128];f=(u/127)[...,None];f=(np.sin(u*.55)*.5+.5)[...,None]*.6 if k=='skin' else f;q=np.s_[TY:AH,i*128:i*128+128];col[q]=np.array(a)*(1-f)+np.array(b)*f;orm[q]=[1,r,0];nor[q]=[.5,.5,1];TILE[k]=(i*128,TY)
 tile=lambda k,u,v:np.stack([(TILE[k][0]+8+112*np.clip(u,0,1))/AW,(TILE[k][1]+8+48*np.clip(v,0,1))/AH],-1)
 def uvof(k,px):
  x,y,s,hh,ww=lay[k];qx,qy=px[:,0],px[:,1]
  if k!='shell':D,R,gx,gy=maps[k];at=lambda M:nd.map_coordinates(M,[px[:,1],px[:,0]],order=1,mode='nearest');d,r=at(D),at(R);t=np.clip(1-d/r,0,1);t2=t*.25+.75*np.arcsin(t)*2/np.pi;mv=(r*(1-t2)-d)*.95;qx,qy=qx+at(gx)*mv,qy+at(gy)*mv
  return np.stack([(x+qx*s)/AW,(y+qy*s)/AH],-1)
 BN=[['root',None,[0,0,0]],['Body','root',[0,0,0]],['EyeL','root',[0,0,0]],['EyeR','root',[0,0,0]]]+[[a+b,'root',[0,0,0]] for a in'LR' for b in('arm','palm','finger')]+[['%s%d%s'%(s,i,b),'root',[0,0,0]] for s in'lr' for i in range(4) for b in('thigh','foot')]+[['M0','root',[0,0,0]],['M1','root',[0,0,0]]];B={b[0]:i for i,b in enumerate(BN)};LS=[.92,1.04,1.02,.88]
 out={k:[] for k in('p','n','uv','i','j')};O=0
 def put(p,nn,uv,tri,b):
  global O
  out['p'].append(p);out['n'].append(nn);out['uv'].append(uv);out['i'].append(np.asarray(tri)+O);out['j'].append(np.full(len(p),B[b]));O+=len(p)
 def round_(p,px):# the painted shield is laid over the dome as a skin, not shone down on it, and goes on round its edge
  c=(px.min(0)+px.max(0))/2;h,l=p[:,1].max(),-p[:,1].min();y=p[:,1];r=np.sqrt(np.clip(1-(np.clip(y,0,None)/h)**2,1e-4,1));t=np.where(y>=0,.25*r+.75*np.arcsin(r)*2/np.pi,1+.0*y)*.965;e=np.hypot(*(px-c).T);t=np.where(y<0,(.965-.55*np.clip(-y/l,0,1)**.8)/np.maximum(r,1e-3),t/np.maximum(r,1e-3));t=np.where(y<0,np.minimum(t,(.965-.55*np.clip(-y/l,0,1)**.8)),t);return c+(px-c)*t[:,None]
 base={}
 for gi,k in enumerate(NAMES):
  tr=near[G[near[:,0]]==gi];u,inv=np.unique(tr,return_inverse=True);p=P[u].copy();base[k]=(p,N[u],uvof(k,round_(p,PX[u]) if PALM and k=='shell' else PX[u]),inv.reshape(-1,3));print(k,len(tr),'box',p.min(0).round(2),p.max(0).round(2))
 def inst(k,b,s=1.,flip=False):
  p,nn,uv,t=base[k];p,nn=p*s,nn.copy()
  if flip:p[:,0]*=-1;nn[:,0]*=-1;t=t[:,::-1]
  put(p,nn,uv,t,b)
 def ball(b,r,rz,c=(0,0,0),key='skin',m=8,n=6):
  a=np.linspace(0,np.pi,n+1);f=np.arange(m+1)*2*np.pi/m;v,nn,t=[],[],[]
  for i,x in enumerate(a):q=max(np.sin(x),.02)*r;v.append(np.c_[np.cos(f)*q,np.sin(f)*q,np.full(m+1,-np.cos(x)*rz)]+c);nn.append(np.c_[np.cos(f)*np.sin(x),np.sin(f)*np.sin(x),np.full(m+1,-np.cos(x))]);t.append(tile(key,np.full(m+1,i/n),f/6.3))
  m+=1;put(np.concatenate(v),np.concatenate(nn),np.concatenate(t),[[i*m+j,i*m+j+1,(i+1)*m+j] for i in range(n) for j in range(m-1)]+[[i*m+j+1,(i+1)*m+j+1,(i+1)*m+j] for i in range(n) for j in range(m-1)],b)
 def frame_(d):d=d/np.linalg.norm(d);a=np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]);a/=np.linalg.norm(a);return d,a,np.cross(d,a)
 def knob(p,d,r,h,b,key,n=6,hole=False):
  d,a,c=frame_(d);f=np.arange(n)*2*np.pi/n;Q=np.outer(np.cos(f),a)+np.outer(np.sin(f),c);p=p-d*h*.25;v=np.r_[p+Q*r,p+Q*r*(.5 if hole else .6)+d*h,[p+d*h*(.45 if hole else 1.5)]];nn=np.r_[Q+d*.25,Q*.8+d*.6,[d]]
  put(v,nn/np.linalg.norm(nn,axis=1)[:,None],tile(key,np.r_[np.zeros(n)+.35,np.ones(n),[0 if hole else 1]],np.r_[f,f,0]/6.3),[[i,(i+1)%n,n+i] for i in range(n)]+[[(i+1)%n,n+(i+1)%n,n+i] for i in range(n)]+[[n+i,n+(i+1)%n,2*n] for i in range(n)],b)
 def tube(z,r,b,key,sides=7):
  f=np.arange(sides+1)*2*np.pi/sides;m=sides+1;v=np.concatenate([np.c_[np.cos(f)*q,np.sin(f)*q,np.full(m,a)] for a,q in zip(z,r)]);nn=np.concatenate([np.c_[np.cos(f),np.sin(f),0*f]]*len(z));t=np.concatenate([tile(key,np.full(m,i/(len(z)-1)),f/6.3) for i in range(len(z))]);put(v,nn,t,[[i*m+j,i*m+j+1,(i+1)*m+j] for i in range(len(z)-1) for j in range(sides)]+[[i*m+j+1,(i+1)*m+j+1,(i+1)*m+j] for i in range(len(z)-1) for j in range(sides)],b)
 RR=np.random.RandomState(4)
 def weed(p,nn,l,w):# it lies back over the shield
  d=np.array([RR.uniform(-.6,.6),0,-1.]);d-=nn*(d@nn);d/=np.linalg.norm(d);s_=np.cross(d,nn);v,uu=[],[];q=p+nn*.006
  for i in range(5):e=i/4;v+=[q-s_*w*(1-e*.85),q+s_*w*(1-e*.85)];uu+=[[e,0],[e,1]];q=q+(d+s_*.5*np.sin(i*1.9+p[0]*9))*l/4+nn*(.016 if i<2 else -.006)
  v=np.array(v);uu=np.array(uu);I=np.array([[2*i,2*i+1,2*i+2] for i in range(4)]+[[2*i+1,2*i+3,2*i+2] for i in range(4)]);put(v,np.tile(nn,(10,1)),tile('weed',uu[:,0],uu[:,1]),I,'Body');put(v-nn*.001,np.tile(-nn,(10,1)),tile('weed',uu[:,0],uu[:,1]),I[:,::-1],'Body')
 inst('shell','Body');p,nn,_,_=base['shell'];up=np.where((nn[:,1]>.55)&(p[:,2]<.25))[0]
 if not PALM:# so that three of them read at once from where he looks: beards of weed, and barnacles in clusters
  for i in RR.choice(up,15,False):
   for _ in range(6):weed(p[i]+[RR.uniform(-.07,.07),0,RR.uniform(-.06,.06)],nn[i],RR.uniform(.16,.38),.021)
  for i in RR.choice(up,7,False):
   near_=np.where((np.abs(p-p[i]).max(1)<.13)&(nn[:,1]>.5))[0]
   for j in RR.choice(near_,min(4,len(near_)),False):knob(p[j],nn[j],RR.uniform(.022,.048),RR.uniform(.026,.044),'Body','barn',7,True)
 def hairs(b,k,s,n):# stiff hair along the upper and hind edge of a leg
  q,m_,_,_=base[k];o=np.where((m_[:,1]>.2)|(np.abs(m_[:,0])>.8))[0];o=o[(q[o,2]>.06)&(q[o,2]<q[:,2].max()*.9)]
  for i in RR.choice(o,n,False):
   d=m_[i]*.8+[RR.uniform(-.3,.3),RR.uniform(-.3,.3),.75];d/=np.linalg.norm(d);_,a,c_=frame_(d);l=RR.uniform(.045,.10);w=.005;c0=q[i]*s-d*.006;v=np.array([c0-a*w,c0+a*w,c0+c_*w*1.6,c0+d*l]);h=np.array([-a,a,c_,d])*.6+m_[i]*.5;put(v,h/np.linalg.norm(h,axis=1)[:,None],tile('hair',np.array([0,0,0,1.]),np.array([0,.4,.8,.5])),[[0,1,3],[1,2,3],[2,0,3]],b)
 for a in'LR':
  fl=a=='R'
  for b in('arm','palm','finger'):inst(b,a+b,1.,fl)
  for b in('arm','palm'):e=base[b][0];e=e[e[:,2]<e[:,2].min()+.05];ball(a+b,np.sqrt((e[:,:2]**2).sum(1)).mean()*.85,.065)
 for s in'lr':
  for i in range(4):
   for b in('thigh','foot'):inst(b,'%s%d%s'%(s,i,b),LS[i]);PALM and hairs('%s%d%s'%(s,i,b),b,LS[i],11);ball('%s%d%s'%(s,i,b),.036*LS[i],.045)
 for e in('EyeL','EyeR'):tube([0,.05,.12,.14],[.026,.019,.022,.019],e,'stalk');ball(e,.033,.040,(0,0,.165),'eye',10,7)
 for e in('M0','M1'):inst('foot',e,.22)
 p,nn,uv,t,j=[np.concatenate(out[k]) for k in('p','n','uv','i','j')];fn=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);bad=(fn*nn[t].sum(1)).sum(1)<0;t[bad]=t[bad][:,::-1];J4=np.zeros((len(p),4),int);J4[:,0]=j;W=np.zeros((len(p),4));W[:,0]=1
 for k,a,ty in(('p',p,'f4'),('n',nn,'f4'),('uv',uv,'f4'),('i',t,'u4'),('j',J4,'u1'),('w',W,'f4')):np.asarray(a).astype(ty).tofile(C+'low_'+k+'.bin')
 json.dump({'bones':BN,'kind':KIND,'points':{},'height':.9 if PALM else .45,'length':1.7 if PALM else 2.6,'ball':[0,.4,0,1.5] if PALM else [0,.3,0,1.9]},open(C+'rest.json','w'))
 for k,a in(('color',col),('normal',nor),('orm',orm)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(C+KIND+'_'+k+'.png')
 print('bones',len(BN),'triangles',len(t),'corners',len(p))
