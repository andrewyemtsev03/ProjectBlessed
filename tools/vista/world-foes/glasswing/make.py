# A GLASS WING, by hand: a dragonfly 1.8 m long, 2.6 m across. Its body out of a painted plate (ref/body.png); its wings are NOT clear: a lattice of dark veins as real tubes, and in it solid panes of mother-of-pearl, tarnished like an old mirror (ref/pane.png), each set at a slightly different angle, so that they flash one after the other.
#   python make.py C -> low_*.bin rest.json low.npz glasswing_*.png     then FOE_DIR=world/foes node ../shore-foes/9_pack.mjs C 3000
# EVERY PIECE HAS ITS JOINT AT 0; all bones rest at 0 under `root`: js/glasswing.js puts each where it belongs. Ahead is +z, its left +x. Wings FL HL (left) FR HR: the span goes out along x. FL0..4: the panes of that wing from the root to the tip, which can fall out of it. A0..A5 the hind body, backwards. l0a l0b .. r2b the legs, along +z
import sys,os,numpy as np;from scipy import ndimage as nd;from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(H));from plates import *
C=sys.argv[1]+'/';os.makedirs(C,exist_ok=True);M=Body();S=Sheet(2080,1400);R=np.random.RandomState(5);f=H+'/ref/body.png'
pane=np.asarray(Image.open(H+'/ref/pane.png').convert('RGB')).astype(float)/255;g=pane.mean(-1,keepdims=True);lo=nd.gaussian_filter(pane,(7,7,0));lg=lo.mean(-1,keepdims=True);vein=np.clip((lg-g)*6,0,1);pearl=np.clip(.50+(lo-lg)*1.8+(g-lg)*.5+(lg-.6)*.5,0,1)*[.92,1.0,1.03];c=pearl*(1-vein*.72)+np.array([.13,.09,.06])*vein*.72;S.lay('pane',c,0,0,.20+.35*vein[...,0],.35)
ab,mab=part(f,(8,40,1440,165),'magenta',5);S.lay('ab',(ab*.72+ab.mean(-1,keepdims=True)*.18),0,1262,.34,.6)
th,mth=part(f,(340,185,1145,570),'magenta',16);S.lay('thorax',th,1260,0,.62,1.2)
e=np.asarray(Image.open(f).convert('RGB')).astype(float)/255;eye=e[602:790,582:944];eye=eye*.62+eye.mean(-1,keepdims=True)*.16;S.lay('eye',eye,1260,400,.13,.35)
S.tile('leg',1260,600,256,64,(.035,.030,.026),(.10,.075,.045),.38);S.tile('face',1260,670,256,64,(.50,.42,.07),(.34,.30,.05),.5);S.tile('amber',1260,740,256,64,(.42,.17,.02),(.60,.30,.05),.22);S.tile('vein',1260,810,256,64,(.055,.040,.030),(.13,.085,.045),.36);S.tile('back',1260,880,256,64,(.05,.05,.045),(.09,.10,.05),.5)
# ---- thorax and head
loft(M,S,'thorax',mth,'Body',.50,.29,(1.02,.95),16,14,at=np.array([[1,0,0,0],[0,1,0,0],[0,0,1,-.25],[0,0,0,1.]]));tube(M,S,[[0,-.02,.20],[0,0,.29]],.045,'Body','back',8)
T=lambda x,y,z:np.array([[0,1,0,x],[1,0,0,y],[0,0,1,z],[0,0,0,1.]])# the eye is painted from above
for k in(1,-1):
 a=.30*k;Q=np.array([[np.cos(a),0,np.sin(a),0],[0,1,0,0],[-np.sin(a),0,np.cos(a),0],[0,0,0,1]]);ball(M,S,(0,0,0),(.118,.100,.150),'Head','eye',16,12,at=np.array([[1,0,0,.096*k],[0,1,0,.022],[0,0,1,.115],[0,0,0,1.]])@Q@T(0,0,0));tube(M,S,[[.035*k,.045,.235],[.06*k,.085,.30],[.085*k,.10,.37]],[.008,.005,.002],'Head','leg',4)
 thorn(M,S,(.045*k,-.085,.20),(-.10*k,-.25,1),.10,.026,'Head','leg',5,(-.3*k,0,0))
ball(M,S,(0,-.035,.195),(.085,.075,.075),'Head','face',10,7);ball(M,S,(0,-.09,.165),(.060,.045,.065),'Head','face',8,6)
# ---- the hind body in six pieces; the last one has the claspers
cut=np.linspace(0,1432,7).astype(int);AL=1.20/6
for i in range(6):
 a,b=cut[i],cut[i+1];x,y,w,h=S.at['ab'];S.at['a%d'%i]=(x+a,y,b-a,h);m=mab[:,a:b];W=(np.diff(edges(mab,60)[1:],axis=0)[0]);ww=np.where(m.any(0))[0];wide=(m.sum(0).max())/mab.sum(0).max()*.135;loft(M,S,'a%d'%i,m,'A%d'%i,AL*1.07,wide,(.92,.85),8,10,back=True)
for k in(1,-1):thorn(M,S,(.018*k,0,-.19),(.35*k,.05,-1),.13,.017,'A5','leg',5,(-.5*k,0,0))
# ---- wings. x: along the span; lead and trail: z of its two edges
def wing(n,k,L,lead,trail,u0,cols,rows):
 X=np.r_[0,np.cumsum(R.uniform(.8,1.2,cols))];X=X/X[-1]*L;grid=np.zeros((cols+1,len(rows),3));
 for i,x in enumerate(X):
  for j,r in enumerate(rows):xx=x+(R.uniform(-.018,.018)+.05*r*(x/L) if 0<i<cols else 0);t=np.clip(xx/L,0,1);a,b=lead(t),trail(t);rr=r if j in(0,len(rows)-1) else r+R.uniform(-.05,.05);grid[i,j]=[xx,.016*np.sin(np.pi*rr)*(1-.4*t)+.02*np.sin(np.pi*t),a+(b-a)*rr]
 g=grid*[k,1,1];r0=lambda i:np.interp(i/cols,[0,.5,1],[1,.72,.42])
 for j in range(len(rows)):
  q=np.array([.0165,.0095,.0085,.0075,.0075])[j] if j<len(rows)-1 else .0060;tube(M,S,g[:,j],[q*r0(i) for i in range(cols+1)],n,'vein',5)
 for i in range(cols+1):tube(M,S,g[i],[.0085*r0(i)]*len(rows),n,'vein',4)
 x0,y0,w,h=S.at['pane']
 for i in range(cols):
  for j in range(len(rows)-1):
   q=np.array([g[i,j],g[i+1,j],g[i,j+1],g[i+1,j+1]]);c=q.mean(0);s=np.linspace(0,1,3);uu,vv=np.meshgrid(s,s,indexing='ij');B=lambda a,b:((q[0]*(1-a)+q[1]*a).T*(1-b)+(q[2]*(1-a)+q[3]*a).T*b).T
   p=np.array([(q[0]*(1-a)+q[1]*a)*(1-b)+(q[2]*(1-a)+q[3]*a)*b for a,b in zip(uu.ravel(),vv.ravel())]);tx,tz=R.normal(0,.055,2);nn=np.tile([0,1.,0],(9,1))+np.c_[-(p[:,0]-c[0])*1.6+tx,0*tx*p[:,0],-(p[:,2]-c[2])*1.8+tz];p=p+np.c_[0*p[:,0],.005-.9*((p[:,0]-c[0])**2+(p[:,2]-c[2])**2)*.25,0*p[:,0]]
   amber=j==0 and i==cols-3;uv=S.uv('amber',uu.ravel(),vv.ravel()) if amber else np.c_[(x0+4+(u0[0]+np.abs(p[:,0])/1.36*.98)*(w-8))/S.w,(y0+4+np.clip(u0[1]+(.10-p[:,2])/1.36,0,1)*(h-8))/S.h];I=np.array([[a*3+b,a*3+b+1,a*3+b+3] for a in(0,1) for b in(0,1)]+[[a*3+b+1,a*3+b+4,a*3+b+3] for a in(0,1) for b in(0,1)]);gr='%s%d'%(n,min(4,i*5//cols));M.add(p,nn,uv,I,gr);M.add(p-[0,.007,0],-nn,uv,I,gr)
 ball(M,S,(.01*k,0,-.03),(.045,.03,.06),n,'back',8,5)
sm=lambda t,a,b:np.clip((t-a)/(b-a),0,1)**2*(3-2*np.clip((t-a)/(b-a),0,1))
tip=lambda t:np.clip((t-.80)/.20,0,1)**2;root=lambda t:.35+.65*sm(t,-.02,.20)
fl=lambda t:.045+.035*np.sin(np.pi*t*.9)-.115*tip(t);ft=lambda t:(-.045-.235*np.sin(np.pi*np.clip(t*.93+.05,0,1))**.75*(1-.10*t))*root(t)+.02-.02*tip(t)
hl=lambda t:.045+.030*np.sin(np.pi*t*.9)-.14*tip(t);ht=lambda t:(-.10-.325*np.sin(np.pi*np.clip(t*.78+.20,0,1))**.8+.03*t)*root(t)+.07*tip(t)
for k,s in((1,'L'),(-1,'R')):
 R=np.random.RandomState(21);wing('F'+s,k,1.24,fl,ft,(0,.02 if k>0 else .30),11,[0,.20,.52,1]);wing('H'+s,k,1.16,hl,ht,(.01,.48 if k>0 else .60),10,[0,.17,.42,.70,1])
# ---- legs like a basket: long, thin, with stiff spines on the inside
for s in'lr':
 for i,(a,b) in enumerate(((.22,.27),(.27,.32),(.32,.40))):
  n='%s%d'%(s,i);tube(M,S,[[0,0,0],[0,.006,a*.5],[0,0,a]],[.024,.021,.016],n+'a','leg',6);tube(M,S,[[0,0,0],[0,.008,b*.5],[0,0,b*.86],[0,-.03,b]],[.016,.012,.009,.003],n+'b','leg',5)
  for q in np.linspace(.12,.88,6):
   for z in(1,-1):thorn(M,S,(0,-.005,b*q),(.55*z,-.8,.35),.075,.0055,n+'b','leg',3)
M.save(C,'glasswing',S,.5,1.9,[0,0,-.1,1.6])
