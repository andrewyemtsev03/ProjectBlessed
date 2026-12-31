# What sticks in the Tyrant and hangs from it: three broken spear shafts and the links of a rusted chain, each a stiff piece of its own.   python gear.py W cc0-folder    -> W/gear.npz (pieces), W/gear_color,normal,orm.png (one set, 1024)
# A shaft stands in its own space with the wound at the origin and +Y out of the body; a link hangs from the origin down -Y, the next one hangs PITCH lower and a quarter turned. cc0: rough_wood_* and rust_coarse_01_* of Poly Haven, 1k jpg
import sys,numpy as np;from PIL import Image;from scipy import ndimage as nd
PITCH=.212;W,C=sys.argv[1]+'/',sys.argv[2]+'/';S=1024;O={}
WOOD,RUST,RAW,CORD=(0,0,.5,1),(.5,0,.5,.5),(.5,.5,.25,.5),(.75,.5,.25,.5)# u, v, width, height
def smooth(p,i):
 n=np.zeros_like(p);c=np.cross(p[i[:,1]]-p[i[:,0]],p[i[:,2]]-p[i[:,0]]);[np.add.at(n,i[:,k],c) for k in range(3)];l=np.linalg.norm(n,axis=1);n[l<1e-10]=(0,1,0);return n/np.linalg.norm(n,axis=1)[:,None]
class Piece:
 def __init__(s):s.v=[];s.uv=[];s.n=[];s.i=[];s.c=0
 def add(s,p,uv,i,box):
  p=np.asarray(p,'f8');i=np.asarray(i);uv=np.asarray(uv,'f8');e=.006;uv=np.c_[box[0]+e+np.clip(uv[:,0],0,1)*(box[2]-2*e),box[1]+e+np.clip(uv[:,1],0,1)*(box[3]-2*e)];s.v.append(p);s.uv.append(uv);s.n.append(smooth(p,i));s.i.append(i+s.c);s.c+=len(p)
 def grid(s,P,uv,box,turn=False):# rows x columns, closed by the caller
  r,c=P.shape[:2];q=np.arange(r*c).reshape(r,c);a,b,d,e=q[:-1,:-1].ravel(),q[:-1,1:].ravel(),q[1:,:-1].ravel(),q[1:,1:].ravel();i=np.r_[np.c_[a,b,d],np.c_[b,e,d]];s.add(P.reshape(-1,3),uv.reshape(-1,2),i if turn else i[:,::-1],box)
 def done(s,name):
  O[name]=dict(p=np.concatenate(s.v).astype('f4'),n=np.concatenate(s.n).astype('f4'),uv=np.concatenate(s.uv).astype('f4'),i=np.concatenate(s.i).astype('u4'));print(name,len(O[name]['i']),'triangles')
def shaft(name,seed,lo,hi,r0,bend,cords,cut=None):
 g=np.random.default_rng(seed);K=18;a=np.linspace(0,2*np.pi,K+1);wob=g.normal(size=(4,3));mid=lambda y:np.stack([bend*(y/1.0)**2+.004*np.sin(y*9+seed),0*y,.6*bend*np.sin(y*2.2)],-1);rad=lambda y,t:r0*(1-.10*y)*(1+.045*np.sin(2*t+wob[0,0]+3*y)+.03*np.sin(3*t+wob[1,0]-5*y)+.02*np.sin(17*y+t))
 def jag(top,depth,s2):# how high the wood stands at each side where it broke
  q=np.random.default_rng(s2);k=q.random(K);k=np.where(q.random(K)>.55,k**.5,k*.35);j=top-depth*(1-k);j=np.r_[j,j[0]];return j
 def tube(P,y0,topj,botj,first):
  rows=int(max(5,np.ceil((np.max(topj)-y0)/.06)));t=np.linspace(0,1,rows+1);Y=(botj if botj is not None else np.full(K+1,y0))[None]*(1-t[:,None])+topj[None]*t[:,None];R=rad(Y,a[None]);X=mid(Y)+np.stack([np.cos(a)[None]*R,0*Y,np.sin(a)[None]*R],-1);X[...,1]=Y;P.grid(X,np.stack([np.broadcast_to(a/(2*np.pi),Y.shape),1-(Y-lo)/(hi-lo)],-1),WOOD);return Y
 def broken(P,j,up,s2):# the torn inside, and splinters standing out of it
  q=np.random.default_rng(s2);z=1 if up else -1;f=[(1,0),(.80,-.012),(.50,-.05-.06*q.random()),(0,-.07)];rows=[]
  for k,(m,d) in enumerate(f):
   y=j+z*d+(z*.035*(q.random(K+1)-.5) if 0<k<3 else 0);y[-1]=y[0]
   if k==3:y=np.full(K+1,y.mean())
   R=rad(y,a)*m;x=mid(y)+np.stack([np.cos(a)*R,0*y,np.sin(a)*R],-1);x[:,1]=y;rows.append(x)
  X=np.stack(rows);P.grid(X,np.stack([np.broadcast_to(a/(2*np.pi),X.shape[:2]),np.broadcast_to(np.linspace(0,1,4)[:,None],X.shape[:2])],-1),RAW,turn=not up)
  for _ in range(8):
   t=q.random()*2*np.pi;m=.25+.6*q.random();y=np.interp(t,a,j)-z*.05;l=.09+.13*q.random();w=.007+.011*q.random();c=mid(np.array([y]))[0]+np.array([np.cos(t),0,np.sin(t)])*r0*m;c[1]=y;lean=np.array([np.cos(t),0,np.sin(t)])*l*(.05+.12*q.random());d=t+q.normal()*.6;e1=np.array([-np.sin(d),0,np.cos(d)])*w;e2=np.array([np.cos(d),0,np.sin(d)])*w*.45
   base=[c+e1,c+e2,c-e1,c-e2];m1=[c+(v-c)*.75+lean*.45+np.array([0,z*l*.55,0]) for v in base];tip=c+lean+np.array([0,z*l,0]);v=np.array(base+m1+[tip]);i=[]
   for k in range(4):n_=(k+1)%4;i+=[[k,4+k,n_],[n_,4+k,4+n_],[4+k,8,4+n_]]
   u0=q.random()*.8;P.add(v,[[u0+.03*k,0] for k in range(4)]+[[u0+.03*k,.5] for k in range(4)]+[[u0+.05,1]],np.array(i)[:,::-1] if up else np.array(i),RAW)
 def cord(P,y,n):
  for k in range(n):
   t=np.linspace(0,2*np.pi,15);b=np.linspace(0,2*np.pi,7);yy=y+k*.0135;w=.0085;R=rad(np.full(15,yy),t)+w*.6;X=np.stack([(R[:,None]+w*np.cos(b)[None])*np.cos(t)[:,None],yy+w*np.sin(b)[None]+.004*np.sin(t+k)[:,None],(R[:,None]+w*np.cos(b)[None])*np.sin(t)[:,None]],-1);X+=mid(np.array([yy]))[0]*[1,0,1];P.grid(X,np.stack(np.meshgrid(np.linspace(0,1,7),np.linspace(0,1,15)),-1),CORD,turn=True)
 top=jag(hi,.26,seed+1)
 if cut is None:
  P=Piece();tube(P,lo,top,None,1);broken(P,top,True,seed+2);[cord(P,*c) for c in cords];P.done(name)
 else:# a part that can break off and the stump that stays: both are torn where they part, and fit into each other
  m=jag(cut,.11,seed+3);P=Piece();tube(P,lo,m,None,1);broken(P,m,True,seed+4);P.done(name+'_stump');P=Piece();tube(P,cut,top,m,1);broken(P,top,True,seed+2);broken(P,m,False,seed+5);[cord(P,*c) for c in cords];P.done(name)
shaft('spear1',11,-.30,.98,.062,.05,[(.42,4)]);shaft('spear2',23,-.30,1.12,.066,-.04,[(.62,5)],cut=.26);shaft('spear3',37,-.30,.92,.058,.035,[])
def link(name,seed,L=.345,B=.215,r=.0335):
 g=np.random.default_rng(seed);h=B/2-r;s=L/2-r-h;N=22;t=np.linspace(0,1,N+1);per=4*s+2*np.pi*h;q=[]
 for u in t*per:
  if u<2*s:c,d=np.array([h,s-u]),np.array([1,0])
  elif u<2*s+np.pi*h:k=(u-2*s)/h;d=np.array([np.cos(k),-np.sin(k)]);c=np.array([0,-s])+d*h
  elif u<4*s+np.pi*h:c,d=np.array([-h,-s+(u-2*s-np.pi*h)]),np.array([-1,0])
  else:k=(u-4*s-np.pi*h)/h;d=np.array([-np.cos(k),np.sin(k)]);c=np.array([0,s])+d*h
  q.append((c,d))
 b=np.linspace(0,2*np.pi,9);w=g.normal(size=6);X=np.zeros((N+1,9,3))
 for k,(c,d) in enumerate(q):
  a=2*np.pi*t[k];R=r*(1+.05*np.sin(a*3+w[0])+.035*np.sin(a*5+w[1]))*(1-.20*max(0,abs(c[1])-s)/h)# worn thin where they hang in each other
  R=R*(1+.05*np.sin(b*2+a+w[2])+.03*np.sin(b*3-2*a+w[3]));X[k,:,0]=c[0]+d[0]*np.cos(b)*R;X[k,:,1]=c[1]+d[1]*np.cos(b)*R;X[k,:,2]=np.sin(b)*R+.006*np.sin(a+w[4])
 X[-1]=X[0];X[...,1]-=L/2-r;P=Piece();P.grid(X,np.stack(np.meshgrid(np.linspace(0,.42,9)+.29*(seed%3),np.linspace(0,1,N+1)),-1),RUST,turn=True);P.done(name)
for k in range(3):link(f'link{k+1}',50+k,L=.345+.012*k)
# where the chain is fixed: an old iron staple driven through the hide
b=np.linspace(0,2*np.pi,11);t=np.linspace(0,1,13);P=Piece();a=np.pi*t;c=np.stack([.075*np.cos(a),.03+.085*np.sin(a),0*a],-1);c[0,1]-=.12;c[-1,1]-=.12;d=np.gradient(c,axis=0);d/=np.linalg.norm(d,axis=1)[:,None];e=np.cross(d,[0,0,1.]);X=c[:,None]+.026*(np.cos(b)[None,:,None]*e[:,None]+np.sin(b)[None,:,None]*np.array([0,0,1.]));P.grid(X,np.stack(np.meshgrid(np.linspace(0,.4,11),t),-1),RUST);P.done('staple')
# winding: every face looks the way its normal does, outward from its own middle line. Checked here once instead of believed
for k,o in O.items():
 f=o['p'][o['i']];n=np.cross(f[:,1]-f[:,0],f[:,2]-f[:,0]);print(k,'volume',round(float((np.einsum('ij,ij->i',f[:,0],n)).sum()/6*1e3),2),'litres')
np.savez(W+'gear.npz',**{k+'.'+q:v for k,o in O.items() for q,v in o.items()})
# ---- pictures
rd=lambda f,m='RGB':np.asarray(Image.open(C+f+'.jpg').convert(m)).astype('f4')/255;col=np.zeros((S,S,3),'f4');nor=np.zeros((S,S,3),'f4');nor[:]=(.5,.5,1);rgh=np.full((S,S),.85,'f4');ao=np.ones((S,S),'f4');H=S//2;Q=S//4;sm=lambda a,l,h:(lambda c:c*c*(3-2*c))(np.clip((a-l)/(h-l),0,1));rnd=np.random.default_rng(4);ns=lambda h,w,s:(lambda q:(q-q.mean())/q.std())(nd.gaussian_filter(rnd.random((h,w)),s,mode='wrap'))
def tile(a):# the seam round the shaft is blended away
 k=np.linspace(0,1,64)[None,:,None];a=a.copy();a[:,-64:]=a[:,-64:]*(1-k)+a[:,:64][:,::-1]*k;return a
w=tile(rd('rough_wood_diff')[:,300:812]);g=w.mean(2,keepdims=True);y=np.linspace(0,1,S)[:,None];n=ns(S,H,(40,8));w=(g+(w-g)*1.25)*np.array([1.06,.93,.76]);w*=(1+.10*n)[...,None];# old blood soaked up out of the wound, thinner higher up
k=sm(y+.05*n,.62,.80)*.85;w=w*(1-k[...,None])+(g*np.array([.42,.10,.07])+np.array([.025,.006,.004]))*k[...,None];col[:,:H]=w;nor[:,:H]=tile(rd('rough_wood_nor_gl')[:,300:812]);rgh[:,:H]=rd('rough_wood_rough','L')[:,300:812]*(1-.25*k)
r=rd('rust_coarse_01_diff')[:H,:H];g=r.mean(2,keepdims=True);m=sm(ns(H,H,(9,9)),-.4,.9)[...,None];r=(g+(r-g)*.80)*.86*(1-m)+g*np.array([.46,.40,.37])*m;f=sm(ns(H,H,2.2),1.3,2.3)[...,None];r=r*(1-.55*f)+np.array([.33,.155,.055])*.55*f;col[:H,H:]=r;hgt=nd.gaussian_filter(ns(H,H,1.6)*.5+ns(H,H,5),.8);nn=rd('rust_coarse_01_nor_gl')[:H,:H]*2-1;nn[...,0]-=nd.sobel(hgt,1)*.055;nn[...,1]+=nd.sobel(hgt,0)*.055;nor[:H,H:]=nn/np.linalg.norm(nn,axis=2,keepdims=True)*.5+.5;rgh[:H,H:]=np.clip(.80+.10*m[...,0]*-1+.1*f[...,0],0,1)
q=rd('rough_wood_diff')[200:200+H,60:60+Q].mean(2,keepdims=True);q=(q/q.mean())**1.5*.36*np.array([1.18,.95,.66]);y=np.linspace(0,1,H)[:,None,None];col[H:,H:H+Q]=np.clip(q*(1-.45*y*(ns(H,Q,(20,4))>0)[...,None]),0,1);nor[H:,H:H+Q]=rd('rough_wood_nor_gl')[200:200+H,60:60+Q]
yy,xx=np.mgrid[0:H,0:Q];s=np.sin((yy*8/H*2*np.pi*2.5)+xx/Q*2*np.pi*2);c=.17*(1+.45*s)[...,None]*np.array([1.1,.86,.60])*(1+.15*ns(H,Q,1.2))[...,None];col[H:,H+Q:]=c;nn=np.dstack([-np.gradient(s,axis=1)*1.4,np.gradient(s,axis=0)*1.4,np.ones((H,Q))]);nor[H:,H+Q:]=nn/np.linalg.norm(nn,axis=2,keepdims=True)*.5+.5;ao[H:,H+Q:]=.75+.25*s
for n_,a in(('color',col),('normal',nor),('orm',np.dstack([ao,rgh,np.zeros((S,S))]))):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'gear_'+n_+'.png')
