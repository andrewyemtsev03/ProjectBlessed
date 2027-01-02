# SOLIDS OUT OF PAINTED PLATES, for the two kinds of the Slow Water (glasswing/make.py, mantis/make.py). Every part was painted by itself on one flat colour; here its outline is read, and a round solid is drawn along it with the paint laid over it as a skin.
#   M=Body(); S=Sheet(w,h)      S.lay(name,picture(float rgb),x,y,rough,bump) puts a picture on the sheet      S.tile(name,x,y,w,h,colour,colour2,rough)
#   loft(M,S,plate,bone,length,..)  a part along +z, its joint at 0      tube, ball, card   as they say      M.save(..)
import os,json,numpy as np;from scipy import ndimage as nd;from PIL import Image
un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
class Body:
 def __init__(s):s.P,s.N,s.U,s.J,s.I,s.n,s.B=[],[],[],[],[],0,[['root',None,[0,0,0]]]
 def bone(s,*names):
  for n in names:
   if n not in [b[0] for b in s.B]:s.B.append([n,'root',[0,0,0]])
 def add(s,p,n,u,i,b,M=None):
  s.bone(b);p=np.asarray(p,float);n=np.asarray(n,float)
  if M is not None:p=p@M[:3,:3].T+M[:3,3];n=n@np.linalg.inv(M[:3,:3])
  n=un(n);i=np.asarray(i);c=np.cross(p[i[:,1]]-p[i[:,0]],p[i[:,2]]-p[i[:,0]]);bad=(c*n[i].sum(1)).sum(1)<0;i=i.copy();i[bad]=i[bad][:,::-1];i=i[np.linalg.norm(c,axis=1)>1e-11]
  s.P.append(p);s.N.append(n);s.U.append(np.asarray(u,float));s.J.append(np.full(len(p),[b_[0] for b_ in s.B].index(b)));s.I.append(i+s.n);s.n+=len(p)
 def save(s,C,kind,sheet,height,length,ball):
  p,n,u,j,i=[np.concatenate(q) for q in(s.P,s.N,s.U,s.J,s.I)];J=np.zeros((len(p),4),int);J[:,0]=j;W=np.zeros((len(p),4));W[:,0]=1
  for k,a,t in(('p',p,'f4'),('n',n,'f4'),('uv',u,'f4'),('i',i,'u4'),('j',J,'u1'),('w',W,'f4')):np.asarray(a).astype(t).tofile(C+'low_'+k+'.bin')
  json.dump({'bones':s.B,'kind':kind,'points':{},'height':height,'length':length,'ball':ball},open(C+'rest.json','w'));np.savez(C+'low.npz',p=p.astype('f4'),n=n.astype('f4'),uv=u.astype('f4'),i=i,j=j);sheet.save(C+kind);print(kind,'bones',len(s.B),'triangles',len(i),'corners',len(p))
class Sheet:
 def __init__(s,w,h):s.w,s.h=w,h;s.c=np.zeros((h,w,3))+.3;s.H=np.zeros((h,w));s.o=np.zeros((h,w,3))+[1,.6,0];s.at={}
 def lay(s,k,c,x,y,rough=.6,bump=1.,ao=None):
  h,w=c.shape[:2];assert x+w<=s.w and y+h<=s.h,(k,x+w,y+h);L=c@[.3,.59,.11];hi=nd.gaussian_filter(L,.9)-nd.gaussian_filter(L,11);s.c[y:y+h,x:x+w]=np.clip(c,0,1);s.H[y:y+h,x:x+w]=nd.gaussian_filter(hi*13,.7)*bump;s.o[y:y+h,x:x+w]=np.stack([np.clip(1+1.6*np.minimum(hi,0),.5,1),np.broadcast_to(rough,(h,w)),0*L],-1);s.at[k]=(x,y,w,h)
 def tile(s,k,x,y,w,h,a,b,rough=.5,lines=0):
  u=np.linspace(0,1,w)[None,:,None]*np.ones((h,1,1));r=np.random.RandomState(x+y+1);g=nd.gaussian_filter(r.normal(size=(h,w)),(1.2,5));g=g/g.std()*.06;s.c[y:y+h,x:x+w]=np.clip((np.array(a)*(1-u)+np.array(b)*u)*(1+g[...,None]),0,1);s.o[y:y+h,x:x+w]=[1,rough,0];s.at[k]=(x,y,w,h)
 def uv(s,k,u,v):x,y,w,h=s.at[k];return np.stack([(x+1.5+np.clip(u,0,1)*(w-3))/s.w,(y+1.5+np.clip(v,0,1)*(h-3))/s.h],-1)
 def save(s,f):
  dx=(np.roll(s.H,-1,1)-np.roll(s.H,1,1))*.5;dy=-(np.roll(s.H,-1,0)-np.roll(s.H,1,0))*.5;q=un(np.stack([-dx,-dy,np.ones_like(dx)],-1))*.5+.5
  for k,a in(('color',s.c),('normal',q),('orm',s.o)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(f+'_'+k+'.png')
# one part of a plate: its box, which pixels are it. ground 'blue' or 'magenta'. thorns: what is thinner than that many pixels is no part of the outline
def part(f,box,ground='blue',thorns=0):
 c=np.asarray(Image.open(f).convert('RGB')).astype(float)/255;x0,y0,x1,y1=box;c=c[y0:y1,x0:x1];m=(c[...,2]-np.maximum(c[...,0],c[...,1])<.16) if ground=='blue' else (np.minimum(c[...,0],c[...,2])-c[...,1]<.22);m=nd.binary_opening(nd.binary_fill_holes(m),iterations=1)
 if thorns:m=nd.binary_opening(m,np.hypot(*np.mgrid[-thorns:thorns+1,-thorns:thorns+1])<=thorns)
 l,n=nd.label(m);m=l==(np.argmax(np.bincount(l.ravel())[1:])+1);e=nd.binary_erosion(m,iterations=3);j=nd.distance_transform_edt(~e,return_distances=False,return_indices=True);return c[j[0],j[1]],m# the paint runs out over the edge
def edges(m,k,soft=2.):
 xs=np.where(m.any(0))[0];x=np.linspace(xs[0]+1,xs[-1]-1,k);top=np.array([np.where(m[:,i])[0][0] if m[:,i].any() else np.nan for i in range(m.shape[1])],float);bot=np.array([np.where(m[:,i])[0][-1] if m[:,i].any() else np.nan for i in range(m.shape[1])],float);o=~np.isnan(top);X=np.arange(len(top));top=nd.gaussian_filter1d(np.interp(X,X[o],top[o]),soft);bot=nd.gaussian_filter1d(np.interp(X,X[o],bot[o]),soft);return x,np.interp(x,X,top),np.interp(x,X,bot)
# side 0: the plate shows it from above; 1: from its left side (up in the plate is up). thick: against its width, above and below. k rings of s sides. bend(t)->(x,y) moves the middle line
def loft(M,S,name,m,bone,long,wide=None,thick=(1,1),k=24,s=10,side=0,bend=None,ends=(.25,.25),at=None,line=False,back=False,dark=None):
 x,a,b=edges(m,k);X,Y,W,H=S.at[name];h,w=m.shape;L=x[-1]-x[0];sc=long/L;ws=sc if wide is None else wide/(b-a).max();t=(x-x[0])/L;mid=(a+b)/2;c0=np.median(mid);r=(b-a)/2;r=r*np.clip(np.minimum((t+.004)/.03,(1.004-t)/.03),0,1)**.5;cy=(c0-mid)*ws if line else 0*mid;z=t*long*(-1 if back else 1);f=np.linspace(0,2*np.pi,s+1);P,N,U=[],[],[]
 B=np.array([bend(q) for q in t]) if bend else np.zeros((k,2))
 for i in range(k):
  q=np.sin(f);e=np.cos(f);th=np.where(e>=0,thick[0],thick[1])*r[i]*ws;u_=q*r[i]*ws;v_=e*th;v=mid[i]-(np.where(e>=0,1,1)*np.arcsin(np.clip(q,-1,1))*2/np.pi)*(b[i]-a[i])/2*.93
  n=np.stack([q/np.maximum(r[i]*ws,1e-4),e/np.maximum(th,1e-4)],-1);n=un(n)
  p=np.stack([u_+cy[i]+B[i,0],v_+B[i,1],np.full(s+1,z[i])],-1) if side==0 else np.stack([-v_+B[i,0],u_+cy[i]+B[i,1],np.full(s+1,z[i])],-1);nn=np.stack([n[:,0],n[:,1],0*q],-1) if side==0 else np.stack([-n[:,1],n[:,0],0*q],-1)
  P.append(p);N.append(nn);U.append(np.stack([np.full(s+1,(X+x[i]/w*W)/S.w),(Y+v/h*H)/S.h],-1))
 P=np.array(P);N=np.array(N);g=np.gradient(r*ws)/np.maximum(np.gradient(t*long),1e-6);N[...,2]-=np.clip(g,-1.5,1.5)[:,None]*(-1 if back else 1);j=(np.arange(k-1)[:,None]*(s+1)+np.arange(s)).ravel();M.add(P.reshape(-1,3),N.reshape(-1,3),np.array(U).reshape(-1,2),np.r_[np.c_[j,j+1,j+s+1],np.c_[j+1,j+s+2,j+s+1]],bone,at);return t,r*ws
def tube(M,S,C,r,bone,key,sides=6,flat=1.,at=None,u=(0,1)):
 C=np.array(C,float);k=len(C);r=np.broadcast_to(r,(k,)).astype(float);T=un(np.gradient(C,axis=0));X=np.array([0,1.,0]) if abs(T[0,1])<.9 else np.array([1.,0,0]);X=un(X-T*(T@X)[:,None]);Y=np.cross(T,X);f=np.linspace(0,2*np.pi,sides+1);d=X[:,None]*np.cos(f)[None,:,None]*flat+Y[:,None]*np.sin(f)[None,:,None];n=X[:,None]*np.cos(f)[None,:,None]/flat+Y[:,None]*np.sin(f)[None,:,None];p=C[:,None]+d*r[:,None,None];uv=np.stack([S.uv(key,np.full(sides+1,u[0]+(u[1]-u[0])*i/(k-1)),f/2/np.pi) for i in range(k)]);j=(np.arange(k-1)[:,None]*(sides+1)+np.arange(sides)).ravel();M.add(p.reshape(-1,3),n.reshape(-1,3),uv.reshape(-1,2),np.r_[np.c_[j,j+1,j+sides+1],np.c_[j+1,j+sides+2,j+sides+1]],bone,at)
def ball(M,S,c,r,bone,key,m=12,n=9,at=None):# r: three half axes. The tile is seen from its +x side, mirrored behind
 a=np.linspace(0,np.pi,n+1);f=np.linspace(0,2*np.pi,m+1);A,F_=np.meshgrid(a,f,indexing='ij');d=np.stack([np.sin(A)*np.cos(F_),np.cos(A),np.sin(A)*np.sin(F_)],-1).reshape(-1,3);uv=S.uv(key,.5-.47*np.sin(np.abs(np.arcsin(np.clip(d[:,2],-1,1))))*np.sign(d[:,2]),.5-.47*d[:,1]);o=m+1;j=(np.arange(n)[:,None]*o+np.arange(m)).ravel();M.add(d*r+np.array(c),d/np.array(r),uv,np.r_[np.c_[j,j+1,j+o],np.c_[j+1,j+o+1,j+o]],bone,at)
def thorn(M,S,p,d,l,r,bone,key,sides=5,curve=(0,0,0),at=None):
 p=np.array(p,float);d=un(np.array(d,float));c=np.array(curve,float);t=np.array([0,.25,.6,1.])[:,None];tube(M,S,p-d*l*.06+d*l*t*1.06+c*l*t**2,np.array([1,.72,.38,.04])*r,bone,key,sides,at=at)
