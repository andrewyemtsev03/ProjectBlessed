# THE FOREMAN out of the bare giant: a long cloak of dry leaf on a net of joints, a fan of bleached wood behind the mask, a rope for a collar.   python make.py M R
#   M: the giant's work folder after ../hauler/7_paint.py     R: this man's own -> low_*.bin, rest.json, foreman_{color,normal,orm}.png   (then ../../shore-foes/9_pack.mjs R 6500)
# THE MASON comes the same way: the same M, another make.py (collar of leaves and shells, cord round the mask), no cloak: then leave NET out of the bones. The sculpt itself has nothing of the Foreman's on it.
import sys,os,json,numpy as np;from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);import stuff,rig;from stuff import *;from gear import Gear,un
M,R=sys.argv[1]+'/',sys.argv[2]+'/';os.makedirs(R,exist_ok=True);L=np.load(M+'low.npz');P,N,UV,I,G=[L[k].astype('f8') if k!='i' else L[k] for k in('p','n','uv','i','w')]
# ---- the net of the cloak: C across from his left shoulder round his back to the right one, ROWS down
C,ROWS=7,6;Y=[1.668,1.598,1.370,1.070,.720,.340];RX=[.128,.285,.372,.410,.440,.470];RZ=[.112,.172,.225,.262,.300,.340];CZ=[-.050,-.030,-.005,.0,.0,.0];HALF=np.radians([112,97,84,82,82,82]);LIFT=[0,.045,.02,0,0,0]
def surf(u,v):# u 0..1 across, v 0..ROWS-1 down; smooth through the rows
 from scipy.interpolate import PchipInterpolator as Q;r=np.arange(ROWS);f=lambda A:Q(r,A)(np.clip(v,0,ROWS-1));a=(1-2*u)*f(HALF);e=np.clip(v-(ROWS-1),0,None);return np.stack([np.sin(a)*(f(RX)+.03*e),f(Y)+f(LIFT)*np.sin(a)**2-.36*e,f(CZ)-np.cos(a)*(f(RZ)+.05*e)],-1)
def out(u,v,e=1e-3):n=np.cross(surf(u+e,v)-surf(u-e,v),surf(u,v+e)-surf(u,v-e));n=un(n);p=surf(u,v);s=np.sign((n*np.stack([p[...,0],p[...,1]*0+.15*(v<.9),p[...,2]+.02],-1)).sum(-1));return n*s[...,None]
NET=[['K%d_%d'%(r,c),'root',surf(np.array(c/(C-1)),np.array(float(r))).round(5).tolist()] for r in range(ROWS) for c in range(C)];BONES=[[n,p,q.round(5).tolist()] for n,p,q in rig.B]+NET;J=len(BONES);K={b[0]:i for i,b in enumerate(BONES)};n0=len(rig.B)
def net(u,v):# the four joints round a place on it
 v=np.clip(v,0,ROWS-1-1e-6);x=np.clip(u,0,1-1e-9)*(C-1);r,c=np.floor(v).astype(int),np.floor(x).astype(int);a,b=v-r,x-c;W=np.zeros((len(u),J));i=np.arange(len(u))
 for dr,dc,w in((0,0,(1-a)*(1-b)),(0,1,(1-a)*b),(1,0,a*(1-b)),(1,1,a*b)):W[i,n0+(r+dr)*C+c+dc]+=w
 return W
g=Gear(J);rnd=np.random.RandomState(11);a0,b0=COLS['leaf'];TL=LONG['leaf']
def sheet(us,vs,off,side,uv):# a piece of it, rows x columns
 U_,V_=us.ravel(),vs.ravel();n=out(U_,V_);p=surf(U_,V_)+n*off.ravel()[:,None];o=g.put(p,n*side,uv.reshape(-1,2),net(U_,V_));h,w=us.shape;k=(np.arange(h-1)[:,None]*w+np.arange(w-1)).ravel()+o;g.I+=[np.c_[k,k+w,k+1],np.c_[k+1,k+w,k+w+1]]
# what lies under the leaves: whole, so that nothing is seen through, and its inner side
vv,uu=np.meshgrid(np.linspace(0,ROWS-1,13),np.linspace(0,1,19),indexing='ij')
for side,off in((1,0),(-1,-.008)):sheet(uu,vv,np.full(uu.shape,off),side,np.stack([a0+(b0-a0)*((uu*2)%1*.98+.01) if 0 else a0+(b0-a0)*abs(((uu*2)%2)-1),.02+.94*abs(((vv*.28)%2)-1)],-1))
# the leaves, tier over tier like a roof, the lowest first
far=lambda v:np.interp(v,np.arange(ROWS),[.50,.95,1.10,1.17,1.26,1.36])# metres once across it there
TIERS=[(0.12,1.25),(.85,1.25),(1.65,1.25),(2.45,1.25),(3.20,1.30),(4.0,1.28)]
for t,(v0,l) in reversed(list(enumerate(TIERS))):
 n=int(far(v0+l*.5)/.048)
 for j in range(n):
  u=(j+.5+rnd.uniform(-.25,.25))/n;w=.070/far(v0+l*.5)*rnd.uniform(.7,1.3)/2;ll=l*rnd.uniform(.74,1.16);vs=v0+ll*np.linspace(0,1,7)+rnd.uniform(-.09,.09);f=np.linspace(0,1,7);wide=w*np.interp(f,[0,.25,.62,.83,1],[.8,1,.92,.60,.10]);lean=rnd.uniform(-.016,.016)*f**1.5;x=np.array([-1,0,1.]);us=np.clip(u+lean[:,None]+wide[:,None]*x,0,1);V=np.repeat(vs[:,None],3,1);V[-1]+=[-.04,0,-.04];O=.007+.006*(j%2)+.016*f[:,None]+.006*(1-x**2)+rnd.uniform(0,.003);k0,k1=strap(rnd.randint(STRAPS));y0=rnd.uniform(0,.55);q=np.stack([np.broadcast_to(k0+(k1-k0)*(x+1)/2,us.shape),np.repeat((y0+f*ll*.33/TL)[:,None],3,1)],-1);sheet(us,V,O,1,q)
  if t==len(TIERS)-1:sheet(us,V,O-.004,-1,q)
# ---- the collar: two turns of rope along its upper edge and a knot at either collarbone
for dy,dr,r in((.006,.012,.019),(-.022,.024,.017)):
 u=np.linspace(0,1,26);v=np.zeros(26);p=surf(u,v)+np.array([0,1,0])*dy+un(surf(u,v)*[1,0,1]+[0,0,.05])*dr;ends=np.array([[.082,1.622,.098],[.072,1.590,.112]]);p=np.r_[ends[::-1],p,ends*[-1,1,1]] if 1 else p;p[:2,1]+=dy;p[-2:,1]+=dy;nW=net(np.r_[0,0,u,1,1],np.zeros(30));g.tube(p,r*np.r_[.12,1,np.ones(26),1,.12],lambda q,nW=nW:nW,kind='cord',sides=7)
# ---- the fan: slats of bleached wood round the back of his head, thick as a hand, on two cords
HB=lambda q:np.eye(J)[[K['Head']]*len(q)];o=np.array([0,1.800,-.030]);til=np.radians(17);ez=np.array([0,-np.sin(til),-np.cos(til)]);n=9
for j in range(n):
 a=np.radians(-98+196*j/(n-1));d=np.array([np.sin(a),np.cos(a)*np.cos(til),-np.cos(a)*np.sin(til)]);s=un(np.cross(d,ez));r0,r1=.085,(.350 if j%2==0 else .326)*(1.05 if j==n//2 else 1)+rnd.uniform(-.008,.008);w0,w1=.014,.053
 for k,(ra,rb) in enumerate(((r0,(r0+r1)/2),((r0+r1)/2,r1))):# it grows wider outward: two lengths, drawn as one wedge
  f=lambda r:w0+(w1-w0)*(r-r0)/(r1-r0);th=.0175;ca,cb=o+d*ra+ez*.012,o+d*rb+ez*.012;wa,wb=f(ra),f(rb);q=lambda c,w,sx,sz:c+s*w*sx+ez*th*sz;A0,B0=COLS['wood'];uu0=A0+(B0-A0)*((j*.37)%.55);du=(B0-A0)*.40;v0=(j*.23)%.5+k*.11
  def face(p4,nn,u4):
   p4=np.array(p4);nn=np.repeat(un(np.array(nn))[None],4,0);z=g.put(p4,nn,np.array(u4),HB(p4));g.I.append(np.array([[z,z+1,z+2],[z,z+2,z+3]]))
  vq=[[uu0,v0],[uu0+du,v0],[uu0+du,v0+.11],[uu0,v0+.11]];ed=[[uu0,v0],[uu0+.02,v0],[uu0+.02,v0+.11],[uu0,v0+.11]]
  face([q(ca,wa,-1,1),q(ca,wa,1,1),q(cb,wb,1,1),q(cb,wb,-1,1)],ez,vq);face([q(ca,wa,-1,-1),q(ca,wa,1,-1),q(cb,wb,1,-1),q(cb,wb,-1,-1)],-ez,vq)
  for sx in(1,-1):face([q(ca,wa,sx,-1),q(ca,wa,sx,1),q(cb,wb,sx,1),q(cb,wb,sx,-1)],s*sx,ed)
  if k:face([q(cb,wb,-1,-1),q(cb,wb,1,-1),q(cb,wb,1,1),q(cb,wb,-1,1)],d,[[uu0,v0],[uu0+du,v0],[uu0+du,v0+.02],[uu0,v0+.02]])
for rr,z,r in((.170,-.012,.0095),(.170,.036,.0095),(.192,-.011,.0080),(.192,.035,.0080)):
 a=np.radians(np.linspace(-106,106,40));p=np.array([o+np.array([np.sin(q),np.cos(q)*np.cos(til),-np.cos(q)*np.sin(til)])*rr+ez*z for q in a]);g.tube(p,r,HB,kind='cord',sides=5)
# what holds it: a cord round the brow, over the edge of the mask
a=np.linspace(0,2*np.pi,40,endpoint=False);hp=P[(G[:,K['Head']]>.9)&(abs(P[:,1]-1.872)<.016)];r_=np.array([np.percentile(np.hypot(hp[:,0],hp[:,2]+.0)[abs((np.arctan2(hp[:,0],hp[:,2])-q+np.pi)%(2*np.pi)-np.pi)<.22],97) for q in a])
for dy,r in((0,.0085),(.017,.0075)):g.tube(np.c_[np.sin(a)*(r_+.005),1.872+dy-.012*np.cos(a),np.cos(a)*(r_+.005)],r,HB,closed=True,kind='cord',sides=5)
# ---- shells are white, the ring is bronze, whatever the sculpt's picture made of them
bc=np.asarray(Image.open(M+'bake_color.png').convert('RGB')).astype('f4')/255
# ---- the picture: the giant's, and the strip beside it
rd=lambda n:np.asarray(Image.open(M+n+'.png').convert('RGB')).astype('f4')/255;col,nor,orm=rd('hauler_color'),rd('hauler_normal'),rd('hauler_orm');S=col.shape[0];X=np.zeros((S,S,3),'f4');cov=np.zeros((S,S),bool)
for q,p in zip(L['uv'][L['i']]*S-.5,L['p'][L['i']]):
 if not((p[:,1]>1.08).all() and(p[:,2]>-.06).all() and(p[:,1]<1.70).all() and(abs(p[:,0])<.19).all()):continue
 a_,b_,c_=q;D=(b_[0]-a_[0])*(c_[1]-a_[1])-(c_[0]-a_[0])*(b_[1]-a_[1])
 if abs(D)<1e-9:continue
 x0,y0=np.maximum(np.floor(q.min(0)).astype(int)-1,0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+2,S);v_,uu_=np.mgrid[y0:y1,x0:x1];s_=((uu_-a_[0])*(c_[1]-a_[1])-(c_[0]-a_[0])*(v_-a_[1]))/D;t_=((b_[0]-a_[0])*(v_-a_[1])-(uu_-a_[0])*(b_[1]-a_[1]))/D;m=(s_>=-.3)&(t_>=-.3)&(s_+t_<=1.3);X[v_[m],uu_[m]]=p[0]+s_[m][:,None]*(p[1]-p[0])+t_[m][:,None]*(p[2]-p[0]);cov[v_[m],uu_[m]]=True
lb=bc@np.array([.3,.59,.11],'f4');sat=(bc.max(2)-bc.min(2))/(bc.max(2)+1e-3);sh=(ss((lb-.46)/.08)*ss((.27-sat)/.05)*cov*(X[...,1]>1.37)*(X[...,1]<1.66))[...,None];print('shell',round(float(sh.sum())),end=' ');col=col*(1-sh)+np.clip((lb**.95)[...,None]*np.array([.96,.93,.87],'f4'),0,.82)*sh;orm[...,1]=orm[...,1]*(1-sh[...,0])+.46*sh[...,0]
rr=np.hypot(X[...,0],(X[...,1]-1.163)*1.0);br=(cov*ss((X[...,2]-.180)/.005)*(X[...,1]>1.09)*(X[...,1]<1.235)*ss((rr-.042)/.008)*ss((.088-rr)/.006))[...,None];print('ring',round(float(br.sum())));col=col*(1-br)+np.clip((lb[...,None]*1.55)**1.3*np.array([.56,.43,.25],'f4'),0,1)*br;orm[...,1]=orm[...,1]*(1-br[...,0])+.44*br[...,0];orm[...,2]=orm[...,2]*(1-br[...,0])+.85*br[...,0]
gc,gn,go=pictures(S,S//2);big=lambda a,b:np.concatenate([a,b],1);u_=S/(S+gc.shape[1])
GP,GN,GU,GW,GI=g.done();GU=np.c_[u_+GU[:,0]*(1-u_),GU[:,1]];W=np.zeros((len(P),J));W[:,:G.shape[1]]=G/G.sum(1,keepdims=True);P,N,UV,W,I=np.r_[P,GP],np.r_[N,GN],np.r_[UV*[u_,1],GU],np.r_[W,GW],np.r_[I,GI+len(P)]
for n,q in(('color',big(col,gc)),('normal',big(nor,gn)),('orm',big(orm,go))):Image.fromarray((np.clip(q,0,1)*255+.5).astype('u1')).save(R+'foreman_'+n+'.png')
Image.open(R+'foreman_color.png').save(R+'bake_color2.png');np.savez(R+'low.npz',p=P.astype('f4'),n=N.astype('f4'),uv=UV.astype('f4'),i=I,w=W.astype('f4'));o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);o=np.where(w>0,o,0)
for k,a_,t in(('p',P,'f4'),('n',N,'f4'),('uv',UV,'f4'),('i',I,'u4'),('j',o,'u1'),('w',w,'f4')):np.asarray(a_).astype(t).tofile(R+'low_'+k+'.bin')
json.dump({'bones':BONES,'kind':'foreman','net':[C,ROWS],'points':{k:[v[0],*[round(float(q),4) for q in v[1:]]] for k,v in rig.POINTS.items()},'height':round(float(P[:,1].max()),3),'length':round(float(np.ptp(P[:,2])),3),'ball':[0,1,0,2.2]},open(R+'rest.json','w'));json.dump(BONES,open(R+'bones.json','w'));print('corners',len(P),'triangles',len(I),'of them gear',len(GI),'bones',J)
