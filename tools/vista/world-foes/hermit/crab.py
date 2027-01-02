# THE HERMIT HIMSELF, built out of painted plates: every piece of his shell was painted by itself (ref/part-*.png), and here each becomes a solid of its own: round where its outline is narrow, thick where it is wide. Ten limbs of hard pieces that turn in their joints, and a soft back.
#   python crab.py shape C     -> C/mid_q,i,a.bin, pieces.npz     then HERO_MODULES=.. node ../../shore-foes/5_near.mjs C 11500 '[]'     python crab.py make C     -> C/low_*.bin rest.json hermit_*.png     then 9_pack.mjs C 12000
# EVERY PIECE HAS ITS JOINT AT 0 and runs along +z; all its bones hang from `root` and rest at 0 (only the soft back has places of its own): js/hermit.js puts each where it belongs, every picture, and nothing is turned in the file.
import sys,os,json,numpy as np;from PIL import Image;from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));what,C=sys.argv[1],sys.argv[2]+'/';os.makedirs(C,exist_ok=True)
# piece: picture, where in it (x0,y0,x1,y1), metres a point, how many times as wide, how thick against its width (upper, lower half), side: the plate shows it from the side (legs) and not from above, size in the picture of the game
LEG,ARM,SHR=.00186,.00256,.00205
PIECES={
 'claw_arm':('part-claw',(79,55,724,368),ARM,1.05,.95,.95,0,1),'claw_wrist':('part-claw',(841,85,1147,354),ARM,1.1,1,1,0,1),'claw_palm':('part-claw',(32,647,1220,1180),ARM,1.06,.86,.80,0,1),'claw_finger':('part-claw',(529,434,1194,686),ARM,1.06,1.05,1.05,0,1),
 'leg_hip':('part-leg',(344,348,866,615),LEG,1.25,1,1,1,.80),'leg_thigh':('part-leg',(82,23,1149,317),LEG,1.25,.92,.92,1,.80),'leg_shin':('part-leg',(83,662,1126,871),LEG,1.35,.95,.95,1,.80),'leg_foot':('part-leg',(86,921,1144,1231),LEG,1.35,1,1,1,.80),
 'shear_arm':('part-shears',(90,53,1125,262),SHR,1.25,1,1,0,.80),'shear_wrist':('part-shears',(314,390,888,563),SHR,1.35,1,1,0,.80),'shear_palm':('part-shears',(27,673,1227,855),SHR,1.45,1,1,0,.80),'shear_finger':('part-shears',(107,980,1130,1201),SHR,1.3,1,1,0,.80),
 'shell':('part-body',(48,116,765,1121),.00190,1.12,.74,.62,2,1),'back':('part-body',(839,31,1206,1222),.00232,1.10,1.02,.92,2,.95)}
NAMES=list(PIECES);PAD=14
def plate(f):
 c=np.asarray(Image.open(os.path.join(H,'ref',f+'.png')).convert('RGB')).astype('f4');b=np.median(np.r_[c[:8].reshape(-1,3),c[-8:].reshape(-1,3)],0);d=np.linalg.norm(c-b,axis=2);m=(d>26)|(c.max(2)-c.min(2)>22);return c/255,nd.binary_fill_holes(nd.binary_closing(m,iterations=2))
def cut(n,cache={}):
 f,(x0,y0,x1,y1),*_=PIECES[n]
 if f not in cache:cache[f]=plate(f)
 c,m=cache[f];x0,y0,x1,y1=x0-PAD,y0-PAD,x1+PAD,y1+PAD;yy,xx=np.clip(np.arange(y0,y1),0,1253),np.clip(np.arange(x0,x1),0,1253);c=c[np.ix_(yy,xx)];m=m[np.ix_(yy,xx)].copy();m[:3]=m[-3:]=False;m[:,:3]=m[:,-3:]=False;l,k=nd.label(m);m=l==(np.argmax(np.bincount(l.ravel())[1:])+1)
 thin=nd.binary_opening(m,np.hypot(*np.mgrid[-5:6,-5:6])<5.4);l,k=nd.label(thin);thin=l==(np.argmax(np.bincount(l.ravel())[1:])+1)
 # a foot keeps its point
 if 'foot' in n or 'finger' in n or 'palm' in n:thin|=nd.binary_opening(m,np.hypot(*np.mgrid[-2:3,-2:3])<2.3)&(np.arange(m.shape[1])[None]>m.shape[1]*.84);l,k=nd.label(thin);thin=l==(np.argmax(np.bincount(l.ravel())[1:])+1)
 return c,m,thin
def line(n,m):# its joint and its far end, in points of the cut
 h,w=m.shape
 if PIECES[n][6]==2:
  r=np.where(m.any(1))[0];cx=np.nonzero(m)[1].mean()
  return ((cx,(r[0]*.42+r[-1]*.58)),(cx,r[0])) if n=='shell' else ((cx,r[0]+12),(cx,r[0]-400))
 c=np.where(m.any(0))[0];a,b=c[0],c[-1];L=b-a;mid=lambda x0,x1:np.nonzero(m[:,int(x0):int(x1)+1])[0].mean();s=(a+.045*L,mid(a,a+.09*L));e=(b-.05*L,mid(b-.10*L,b))
 if 'foot' in n or 'finger' in n or 'palm' in n:e=(b,mid(b-3,b))
 if n=='claw_palm':s=(a+.03*L,np.nonzero(m[:,int(a):int(a+.10*L)])[0].mean());e=(e[0],s[1]+40)# along the palm, not toward the tip
 if n=='shear_palm':e=(e[0],s[1])
 if n=='claw_finger':e=(a+L*.9,s[1]-30)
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
 for _ in range(10):# the small steps of the volume are not his
  N/=np.linalg.norm(N,axis=1)[:,None]+1e-20;q=N[F].sum(1);M=np.zeros_like(N)
  for k in range(3):np.add.at(M,F[:,k],q)
  N=M
 N/=np.linalg.norm(N,axis=1)[:,None]+1e-20
 # ---- the sheet: shelves, the largest first
 AW,AH=2048,2624;cuts={k:cut(k) for k in NAMES};lay={};jobs=[]
 for k in NAMES:h,w=cuts[k][1].shape;s=PIECES[k][7];rot=k=='back';hh,ww=(w,h) if rot else (h,w);jobs.append((int(hh*s),int(ww*s),k,rot,s))
 x=y=row=0
 for hh,ww,k,rot,s in sorted(jobs,reverse=True):
  if x+ww>AW:x=0;y+=row;row=0
  lay[k]=(x,y,rot,s,hh,ww);x+=ww;row=max(row,hh)
 y+=row;print('sheet filled to',y,'of',AH);assert y+70<=AH
 col=np.zeros((AH,AW,3),'f4')+.3;nor=np.zeros((AH,AW,3),'f4')+[.5,.5,1];orm=np.zeros((AH,AW,3),'f4')+[1,.5,0];K=np.array([.3,.59,.11],'f4');ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1));maps={}
 for k in NAMES:
  c,m,t=cuts[k];x,y,rot,s,hh,ww=lay[k];j=nd.distance_transform_edt(~nd.binary_erosion(t,iterations=3),return_distances=False,return_indices=True);c=c[j[0],j[1]];D=nd.distance_transform_edt(t)
  from skimage.morphology import medial_axis
  sk=medial_axis(nd.gaussian_filter(t.astype('f4'),4)>.5)&t;w=nd.distance_transform_edt(~sk,return_distances=False,return_indices=True);R=nd.gaussian_filter(D[w[0],w[1]],7);d2=nd.gaussian_filter(D,2.5);gy,gx=np.gradient(d2);l=np.hypot(gx,gy)+1e-6;maps[k]=(D,np.maximum(R,D+.5),gx/l*np.minimum(1,l*1.5),gy/l*np.minimum(1,l*1.5))
  L=c@K;hi=nd.gaussian_filter(L,1.0)-nd.gaussian_filter(L,13);wart=ss((nd.gaussian_filter(c[...,0]-c[...,2],1.2)-.30)/.25)*ss((hi+.02)/.10);soft=k=='back'
  Hh=(hi*(9 if soft else 13)+(0 if soft else wart*4.5));Hh=nd.gaussian_filter(Hh,.9)
  # light and shade of the painting go out as far as they are its roundness
  low=nd.gaussian_filter(L,26);c=c*np.clip((.34 if not soft else .56)/np.maximum(low,.06),.72,1.35)[...,None]**.34
  lum=(c@K)[...,None];pale=ss((lum[...,0]-.42)/.2)*ss((.42-(c.max(2)-c.min(2))/(c.max(2)+1e-3))/.2)
  if not soft:c=lum+(c-lum)*1.06;c=c*np.array([.93,.85,.82],'f4')# wine-red, not orange, in the sun of the shore
  else:c=c*np.array([.90,.84,.80],'f4')
  ro=(.30 if soft else .44+.20*pale-.10*wart);ao=np.clip(1+2.0*np.minimum(hi,0),.45,1);pic=[np.clip(c,0,1),Hh[...,None],np.stack([ao,np.broadcast_to(ro,ao.shape),0*ao],-1)]
  if rot:pic=[np.rot90(q,1) for q in pic]# its front to the left
  pic=[np.stack([np.asarray(Image.fromarray(q[...,i].astype('f4')).resize((ww,hh),Image.LANCZOS if s<1 else Image.BICUBIC)) for i in range(q.shape[2])],-1) for q in pic]
  h_=pic[1][...,0]*s;dx=(np.roll(h_,-1,1)-np.roll(h_,1,1))*.5;dy=-(np.roll(h_,-1,0)-np.roll(h_,1,0))*.5;q=np.stack([-dx,-dy,np.ones_like(dx)],-1);q/=np.linalg.norm(q,axis=-1)[...,None];sl=np.s_[y:y+hh,x:x+ww];col[sl],nor[sl],orm[sl]=pic[0],q*.5+.5,pic[2]
 # small things: black of the eye, a feeler, pale horn, a stalk
 TY=AH-64;TILE={}
 for i,(k,a,b,r) in enumerate((('eye',(.012,.010,.012),(.012,.010,.012),.08),('feeler',(.40,.13,.06),(.62,.33,.20),.5),('horn',(.62,.48,.33),(.34,.17,.09),.5),('stalk',(.55,.24,.15),(.74,.62,.48),.42),('skin',(.60,.40,.37),(.44,.25,.25),.36),('wart',(.42,.10,.04),(.86,.50,.22),.40),('barn',(.38,.35,.30),(.80,.77,.69),.85),('weed',(.10,.15,.04),(.27,.33,.10),.5))):
  v,u=np.mgrid[0:64,0:128];f=(u/127)[...,None];f=(np.sin(u*.9)*.5+.5)[...,None]*.7 if k=='feeler' else (np.sin(u*.55)*.5+.5)[...,None]*(.45+.55*f) if k=='skin' else f;s=np.s_[TY:AH,i*128:i*128+128];col[s]=np.array(a)*(1-f)+np.array(b)*f;orm[s]=[1,r,0];nor[s]=[.5,.5,1];TILE[k]=(i*128,TY)
 tile=lambda k,u,v:np.stack([(TILE[k][0]+8+112*np.clip(u,0,1))/AW,(TILE[k][1]+8+48*np.clip(v,0,1))/AH],-1)
 def uvof(k,px):
  D,R,gx,gy=maps[k];at=lambda M:nd.map_coordinates(M,[px[:,1],px[:,0]],order=1,mode='nearest');d,r=at(D),at(R);t=np.clip(1-d/r,0,1);t2=t*.25+.75*np.arcsin(t)*2/np.pi;mv=(r*(1-t2)-d)*.95;qx,qy=px[:,0]+at(gx)*mv,px[:,1]+at(gy)*mv;x,y,rot,s,hh,ww=lay[k];h,w=cuts[k][1].shape
  X,Y=(qy,w-qx) if rot else (qx,qy)
  return np.stack([(x+X*s)/AW,(y+Y*s)/AH],-1)
 # ---- the bones
 BACK=.46;BN=[['root',None,[0,0,0]],['Body','root',[0,0,0]]]+[['B%d'%i,'root',[0,0,-BACK*i]] for i in range(6)]+[[e,'root',[0,0,0]] for e in('EyeL','EyeR')]+[['F%s%d'%(s,i),'root',[0,0,round(.30*i,3)]] for s in'LR' for i in range(8)]+[['M%d'%i,'root',[0,0,0]] for i in range(4)]+[[a+b,'root',[0,0,0]] for a in'GS' for b in('arm','wrist','palm','finger')]+[['%s%d%s'%(s,i,b),'root',[0,0,0]] for s in'lr' for i in range(4) for b in('hip','thigh','shin','foot')];B={b[0]:i for i,b in enumerate(BN)};J=len(BN);LS=[1.0,1.04,.92,.74]
 out={k:[] for k in('p','n','uv','i','w')};O=0
 def put(p,nn,uv,tri,w):
  global O
  out['p'].append(p);out['n'].append(nn);out['uv'].append(uv);out['i'].append(tri+O);out['w'].append(w);O+=len(p)
 one=lambda b,c:np.eye(J)[[B[b]]*c];base={}
 for gi,k in enumerate(NAMES):
  tr=near[G[near[:,0]]==gi];u,inv=np.unique(tr,return_inverse=True);base[k]=(P[u],N[u],uvof(k,PX[u]),inv.reshape(-1,3));print(k,len(tr),end='  ')
 print()
 LONG={k:frame(k,cuts[k][2])[5] for k in NAMES};GAP=.066;bell=lambda u,a,b:np.exp(-((u-a)/b)**2)
 def room(k,z):# a shell ends before its joint: what bends there is skin
  L=LONG[k];return GAP+(z+.05*L)*((L-GAP)/(1.05*L) if 'foot' in k else (L-2*GAP)/(1.1*L))
 def shaped(k,p):
  p=p.copy();L=LONG[k];u=np.clip(p[:,2]/L,0,1);foot='foot' in k;s=.93-.17*bell(u,.17,.10)+.20*bell(u,.0,.07)+(0 if foot else .24*bell(u,1.,.075)-.08*bell(u,.80,.07));H=max(abs(p[:,1]).max()*.55,.05);y=p[:,1]/H
  p[:,0]*=s*(1-.46*np.clip(y,0,1)**1.4-.14*np.clip(-y,0,1));p[:,1]*=s*(1+.10*np.clip(y,0,1));p[:,2]=room(k,p[:,2]);return p
 def normals(p,t):
  n=np.zeros_like(p);f=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]])
  for i in range(3):np.add.at(n,t[:,i],f)
  return n/(np.linalg.norm(n,axis=1)[:,None]+1e-12)
 for k in NAMES:
  p,nn,uv,t=base[k]
  if k.startswith(('leg_','shear_arm','shear_wrist','claw_arm','claw_wrist')):
   if k.startswith('leg_'):p=shaped(k,p)
   else:p=p.copy();L=LONG[k];g=GAP*.9;p[:,2]=g+(p[:,2]+.05*L)*(L-2*g)/(1.1*L)
   q=normals(p,t);q*=np.sign((q*nn).sum(1).mean());nn=q
  if k=='back':# folds of skin, tighter toward its end
   p=p.copy();z=-p[:,2];w=1+.055*np.sin(z*17)*np.clip(z*2,0,1);p[:,0]*=w;p[:,1]*=w;q=normals(p,t);q*=np.sign((q*nn).sum(1).mean());nn=q
  base[k]=(p,nn,uv,t)
 def ball(b,c,r,rz,key='skin',m=10,n=8):# the soft of a joint, in rings
  a=np.linspace(0,np.pi,n+1);f=np.arange(m+1)*2*np.pi/m;v,nn,t=[],[],[]
  for i,x in enumerate(a):
   q=max(np.sin(x),.02)*r*(1+.05*(-1)**i);v.append(np.c_[np.cos(f)*q,np.sin(f)*q,np.full(m+1,-np.cos(x)*rz)]+c);nn.append(np.c_[np.cos(f)*np.sin(x),np.sin(f)*np.sin(x),np.full(m+1,-np.cos(x))]);t.append(tile(key,np.full(m+1,i/n),f/6.3))
  m+=1;I=[[i*m+j,i*m+j+1,(i+1)*m+j] for i in range(n) for j in range(m-1)]+[[i*m+j+1,(i+1)*m+j+1,(i+1)*m+j] for i in range(n) for j in range(m-1)];v=np.concatenate(v);put(v,np.concatenate(nn),np.concatenate(t),np.array(I),one(b,len(v)))
 def knob(p,d,r,h,b,key='wart',n=6,open_=False):# a wart, or a barnacle: open at its top
  d=d/np.linalg.norm(d);a=np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]);a/=np.linalg.norm(a);c=np.cross(d,a);f=np.arange(n)*2*np.pi/n;C=np.outer(np.cos(f),a)+np.outer(np.sin(f),c);p=p-d*h*.25;v=np.r_[p+C*r,p+C*r*(.50 if open_ else .72)+d*h,[p+d*h*(.45 if open_ else 1.3)]];nn=np.r_[C+d*.25,C*.8+d*.6,[d]];uu=np.r_[np.zeros(n)+.35,np.ones(n),[0 if open_ else 1]]
  put(v,nn/np.linalg.norm(nn,axis=1)[:,None],tile(key,uu,np.r_[f,f,0]/6.3),np.array([[i,(i+1)%n,n+i] for i in range(n)]+[[(i+1)%n,n+(i+1)%n,n+i] for i in range(n)]+[[n+i,n+(i+1)%n,2*n] for i in range(n)]),one(b,2*n+1))
 def spots(k,n,up=-9,z0=.1,z1=.9,apart=.1,R=np.random.RandomState(11)):# so many places on a piece, none beside another
  p,nn,_,_=base[k];z=(p[:,2]-p[:,2].min())/np.ptp(p[:,2]);c=np.where((nn[:,1]>up)&(z>z0)&(z<z1))[0];out=[]
  for i in R.permutation(c):
   if all(np.linalg.norm(p[i]-p[j])>apart for j in out):out.append(i)
   if len(out)>=n:break
  return [(p[i],nn[i]) for i in out]
 def weed(p,nn,b,l,w,R):# a ribbon that lies back over the shell and hangs off it
  d=np.array([R.uniform(-.5,.5),0,-1.]);d-=nn*(d@nn);d/=np.linalg.norm(d)+1e-9;s_=np.cross(d,nn);v,uu=[],[];q=p+nn*.012
  for i in range(6):
   e=i/5;v+=[q-s_*w*(1-e*.85),q+s_*w*(1-e*.85)];uu+=[[e,0],[e,1]];q=q+(d+np.array([0,-.75*e*e,0])+s_*.35*np.sin(i*1.9+p[0]*9))*l/5+nn*(.02 if i<2 else 0)
  v=np.array(v);uu=np.array(uu);I=np.array([[2*i,2*i+1,2*i+2] for i in range(5)]+[[2*i+1,2*i+3,2*i+2] for i in range(5)]);put(v,np.tile(nn,(12,1)),tile('weed',uu[:,0],uu[:,1]),I,one(b,12));put(v-nn*.002,np.tile(-nn,(12,1)),tile('weed',uu[:,0],uu[:,1]),I[:,::-1],one(b,12))
 def cone(p,d,l,r,b,tilekey='horn'):# a spine
  d=d/np.linalg.norm(d);a=np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]);a/=np.linalg.norm(a);c=np.cross(d,a);f=np.arange(4)*2*np.pi/4;ring=p+np.outer(np.cos(f),a)*r+np.outer(np.sin(f),c)*r;v=np.r_[ring,[p+d*l]];nn=np.r_[np.outer(np.cos(f),a)+np.outer(np.sin(f),c),[d]];put(v,nn,tile(tilekey,np.r_[np.zeros(4),1],np.r_[f/6.3,.5]),np.array([[i,(i+1)%4,4] for i in range(4)]),one(b,5))
 def tube(z,r,w,key,uv=None,sides=6):
  f=np.arange(sides+1)*2*np.pi/sides;v,nn,t=[],[],[]
  for a,b in zip(z,r):v.append(np.c_[np.cos(f)*b,np.sin(f)*b,np.full(sides+1,a)]);nn.append(np.c_[np.cos(f),np.sin(f),0*f]);t.append(tile(key,np.full(sides+1,(a-z[0])/(z[-1]-z[0])),f/6.2832))
  m=sides+1;I=[[i*m+j,i*m+j+1,(i+1)*m+j] for i in range(len(z)-1) for j in range(sides)]+[[i*m+j+1,(i+1)*m+j+1,(i+1)*m+j] for i in range(len(z)-1) for j in range(sides)];v=np.concatenate(v);put(v,np.concatenate(nn),np.concatenate(t),np.array(I),w(v))
 def inst(k,b,s=1.):p,nn,uv,t=base[k];put(p*s,nn,uv,t,one(b,len(p)))
 inst('shell','Body');p,nn,uv,t=base['back'];q=np.clip(-p[:,2]/BACK-.35,0,5-1e-6);i=q.astype(int);f=q-i;f=f*f*(3-2*f);w=np.zeros((len(p),J));r=np.arange(len(p));w[r,B['B0']+i]+=1-f;w[r,B['B0']+i+1]+=f;put(p,nn,uv,t,w)
 for a,s in(('G','claw_'),('S','shear_')):
  for b in('arm','wrist','palm','finger'):inst(s+b,a+b)
 rnd=np.random.RandomState(5);edge={}
 for k in('leg_hip','leg_thigh','leg_shin','leg_foot'):
  _,_,t=cuts[k];h,w=t.shape;E=[]
  for side in(-1,1):
   for x in np.arange(w*.16,w*(.72 if k=='leg_foot' else .86),{'leg_hip':75,'leg_thigh':88,'leg_shin':78,'leg_foot':84}[k]):
    x=int(x+rnd.uniform(-14,14));c=np.where(t[:,x])[0]
    if len(c)<8:continue
    y=c[0]+3 if side<0 else c[-1]-3;E.append((shaped(k,local(k,t,np.array([float(x)]),np.array([float(y)]),np.zeros(1)))[0]*[1,.94,1],-side))
  edge[k]=E
 warts={k:spots(k,{'leg_hip':7,'leg_thigh':15,'leg_shin':12,'leg_foot':9}[k],up=-.35,apart=.13) for k in('leg_hip','leg_thigh','leg_shin','leg_foot')}
 for s in'lr':
  for i in range(4):
   for b in('hip','thigh','shin','foot'):
    inst('leg_'+b,'%s%d%s'%(s,i,b),LS[i])
    for e,sd in edge['leg_'+b]:cone(e*LS[i]+[rnd.uniform(-.05,.05),0,0],np.array([rnd.uniform(-.35,.35),sd*.75,.85]),LS[i]*rnd.uniform(.10,.20),.030,'%s%d%s'%(s,i,b))
    n_='%s%d%s'%(s,i,b);kk='leg_'+b;p=base[kk][0]
    for q,d in warts[kk]:knob(q*LS[i],d,LS[i]*rnd.uniform(.022,.040),LS[i]*.030,n_,n=5)
    if b!='foot':# the knuckle: a crown of horn round the far end
     e=p[abs(p[:,2]-(LONG[kk]-GAP*1.7))<.05];c=e.mean(0);r=np.sqrt(((e-c)[:,:2]**2).sum(1)).mean()
     for a in np.linspace(.25,np.pi-.25,5):d=np.array([np.cos(a),np.sin(a),0]);f=np.argmax((e-c)@d);cone((c+(e[f]-c)*.93)*LS[i],d+[0,0,.95],LS[i]*(.13+.13*np.sin(a)),.052*LS[i],n_)
    e=p[p[:,2]<p[:,2].min()+.07];ball(n_,np.array([0,0,-.0]),LS[i]*np.sqrt((e[:,:2]**2).sum(1)).mean()*.74,LS[i]*.155)
 # the claws: soft skin at elbow and wrist, warts, spines along the back of the hand, barnacles in clusters, weed
 RR=np.random.RandomState(23)
 for a,s in(('G','claw_'),('S','shear_')):
  g=1 if a=='G' else .62
  for b in('arm','wrist','palm'):
   p=base[s+b][0];z0=max(p[:,2].min(),-.02);e=p[(p[:,2]>z0)&(p[:,2]<z0+.10)];ball(a+b,np.array([0,0,.0]),np.sqrt((e[:,:2]**2).sum(1)).mean()*.80,.20*g+.03)
   for q,d in spots(s+b,{'arm':12,'wrist':6,'palm':26}[b],up=-.2,apart=.15*g,R=RR):knob(q,d,RR.uniform(.030,.052)*g,.040*g,a+b,n=5)
   for q,d in spots(s+b,{'arm':7,'wrist':4,'palm':9}[b],up=.35,apart=.2*g,R=RR):cone(q,d+[0,0,.8],RR.uniform(.10,.19)*g,.045*g,a+b)
  for b,n in(('palm',5 if a=='G' else 2),('arm',2)):
   for q,d in spots(s+b,n,up=.25,z0=.12,z1=.62,apart=.34*g,R=RR):
    P_,N_,_,_=base[s+b];near_=np.where((np.linalg.norm(P_-q,axis=1)<.17*g)&(N_[:,1]>0))[0];got=[]
    for i in RR.permutation(near_):
     r=RR.uniform(.035,.085)*g
     if all(np.linalg.norm(P_[i]-o)>(r+w)*.85 for o,w in got):got.append((P_[i],r));knob(P_[i],N_[i]+.15*RR.randn(3),r,r*1.05,a+b,'barn',n=7,open_=True)
     if len(got)>=6:break
  for b,n in(('palm',5 if a=='G' else 2),('arm',3)):
   for q,d in spots(s+b,n,up=.1,z0=.08,z1=.6,apart=.16,R=RR):
    for _ in range(3):weed(q+RR.uniform(-.03,.03,3),d,a+b,RR.uniform(.30,.62)*g,.030,RR)
 for q,d in spots('shell',7,up=.4,z0=.1,z1=.8,apart=.16,R=RR):knob(q,d,RR.uniform(.03,.06),.05,'Body','barn',n=7,open_=True)
 for i in range(4):inst('leg_foot','M%d'%i,.30 if i<2 else .22)
 for e in('EyeL','EyeR'):
  tube(np.array([0,.10,.30,.52,.64,.68]),np.array([.075,.062,.046,.050,.070,.060]),lambda v,e=e:one(e,len(v)),'stalk',sides=8)
  a=np.linspace(0,np.pi,9);z=.76-.135*np.cos(a);tube(z,np.maximum(.118*np.sin(a),.001),lambda v,e=e:one(e,len(v)),'eye',sides=12);o=out['n'][-1];v=out['p'][-1];o[:]=(v-[0,0,.76]);o/=np.linalg.norm(o,axis=1)[:,None]
 def chain(s):
  def w(v):q=np.clip(v[:,2]/.30,0,7-1e-6);i=q.astype(int);f=q-i;W=np.zeros((len(v),J));r=np.arange(len(v));W[r,B['F%s0'%s]+i]+=1-f;W[r,B['F%s0'%s]+i+1]+=f;return W
  return w
 for s in'LR':z=np.linspace(0,2.2,23);tube(z,np.interp(z,[0,.25,2.2],[.040,.026,.006]),chain(s),'feeler',sides=5)
 p,nn,uv,t,W=[np.concatenate(out[k]) for k in('p','n','uv','i','w')]
 # every triangle the way its skin faces
 fn=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);bad=(fn*nn[t].sum(1)).sum(1)<0;t[bad]=t[bad][:,::-1];print('turned',bad.sum())
 o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);o=np.where(w>0,o,0)
 for k,a,ty in(('p',p,'f4'),('n',nn,'f4'),('uv',uv,'f4'),('i',t,'u4'),('j',o,'u1'),('w',w,'f4')):np.asarray(a).astype(ty).tofile(C+'low_'+k+'.bin')
 json.dump({'bones':BN,'kind':'hermit','points':{},'height':3,'length':9,'ball':[0,1,0,8]},open(C+'rest.json','w'))
 for k,a in(('color',col),('normal',nor),('orm',orm)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(C+'hermit_'+k+'.png')
 print('bones',J,'triangles',len(t),'corners',len(p))
