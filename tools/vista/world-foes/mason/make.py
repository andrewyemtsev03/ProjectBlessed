# THE MASON out of the bare giant: broader in the shoulders, arms and neck, a mantle of dry leaf and shells, the mask cracked across and bound with cord, wedges and chisels at the belt, and the dust of the guardians all over him.   python make.py M R
#   M: the giant's work folder (../foreman: after ../hauler/7_paint.py)     R: his own -> low_*.bin, rest.json, mason_{color,normal,orm}.png   then FOE_DIR=world/foes ../../shore-foes/9_pack.mjs R 6500
#   python make.py maul R   -> R: the shaft of his maul (masonmaul) and what its head is lashed with; the head itself is stone.py G W head
import sys,os,json,numpy as np;from PIL import Image;from scipy import ndimage as nd;from scipy.spatial import cKDTree
H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H,os.path.join(H,'..','foreman')];import rig;from stuff import *;from gear import Gear,un
X1,Y1,Z1=np.eye(3)
if sys.argv[1]=='maul':
 # along z, metres of the game: the right hand at 0, the stone's middle at -1.10, its end at +.78
 O=sys.argv[2];g=Gear(2);w=lambda P:np.eye(2)[[1]*len(P)];z=np.linspace(-1.42,.78,15);g.tube(np.c_[.010*np.sin(z*2.3),.008*np.cos(z*1.9),z],np.interp(z,[-1.42,-1.38,-.9,-.2,.5,.74,.78],[.030,.056,.056,.047,.046,.058,.034]),w,kind='wood',sides=10)
 f=np.linspace(0,2*np.pi,22,endpoint=False);sq=lambda f,a,b:np.c_[np.sign(np.cos(f))*abs(np.cos(f))**.42*a,np.sign(np.sin(f))*abs(np.sin(f))**.42*b]
 for y in(-.036,-.012,.013,.038):q=sq(f,.262,.252);g.tube(np.c_[q[:,0],np.full(22,y),-1.10+q[:,1]],.0135,w,closed=True,kind='cord',sides=6)# round its waist
 for k in(1,-1):# and crosswise over it, down to the shaft
  for o in(-.018,.012):f2=np.linspace(0,2*np.pi,26,endpoint=False);q=sq(f2,.268,.30);g.tube(np.c_[q[:,0]*.9,k*(.055+.06*np.sin(f2)*-1)*np.cos(f2)*1.6+o,-1.07+q[:,1]],.0125,w,closed=True,kind='cord',sides=5)
 for z0,n,r in((-.80,7,.011),(-.13,10,.008),(.34,8,.008)):rr=.056 if z0<-.5 else .050;f=np.linspace(0,n*2*np.pi,n*9);g.tube(np.c_[np.cos(f)*rr,np.sin(f)*rr,z0+f/(2*np.pi)*r*2.05],r,w,kind='cord',sides=5)
 write(O,'masonmaul',g,[['root',None,[0,0,0]],['Maul','root',[0,0,0]]],height=2.2,length=2.2,ball=[0,0,-.4,1.3]);f=O+'/masonmaul_color.png';c=np.asarray(Image.open(f)).astype('f4');x=c.shape[1];c[:,int(x*.5):int(x*.75)]*=[.56,.48,.38];Image.fromarray(c.astype('u1')).save(f);sys.exit()
M,R=sys.argv[1]+'/',sys.argv[2]+'/';os.makedirs(R,exist_ok=True);L=np.load(M+'low.npz');P,N,UV,I,G=[L[k].astype('f8') if k!='i' else L[k] for k in('p','n','uv','i','w')];G=G/G.sum(1,keepdims=True)
B=[[n,p,q.copy()] for n,p,q in rig.B];J=len(B);K={b[0]:i for i,b in enumerate(B)};G=np.c_[G,np.zeros((len(P),J-G.shape[1]))];of=lambda *n:G[:,[K[q] for q in n]].sum(1);P0=P.copy()
# ---- as broad as two
WIDE=.058;arms=of(*[s+q for s in('Left','Right') for q in('Arm','ForeArm','Twist','Hand','Fingers','FingerTips','Thumb')]);head=of('Head','Braid')
t=np.minimum(abs(P[:,0])/.262,1)*ss((P[:,1]-1.16)/.26)*(1-head);sx=np.sign(P[:,0]);P[:,0]+=sx*WIDE*(t*(1-arms)+arms);ny=of('Neck')*(P[:,1]<1.70)*(P[:,2]<.06)
fat=.019*of('LeftForeArm','RightForeArm','LeftTwist','RightTwist')+.016*of('LeftArm','RightArm')+.016*ny+.013*of('Spine2','LeftShoulder','RightShoulder','Breath')*ss((P0[:,1]-1.25)/.1)+.007*of('LeftLeg','RightLeg')*ss((P0[:,1]-.14)/.1)
P+=un(N)*fat[:,None]
for b in B:
 n=b[0];k=-1 if n.startswith('Right') else 1
 if any(n.endswith(q) for q in('Arm','Twist','Hand','Fingers','FingerTips','Thumb')) and n!='Spine':b[2][0]+=k*WIDE
 elif n.endswith('Shoulder'):b[2][0]+=k*.018
for s in('Left','Right'):w=of(s+'Hand',s+'Fingers',s+'FingerTips',s+'Thumb');c=B[K[s+'Hand']][2];P+=(P-c)*(.13*w)[:,None];[b[2].__iadd__((b[2]-c)*.13) for b in B if b[0] in(s+'Fingers',s+'FingerTips',s+'Thumb')]
g=Gear(J);rnd=np.random.RandomState(4);body=(head<.3)&(P[:,1]>.9)&(P[:,1]<1.63);BP,BN_,BW=P[body],un(N[body]),G[body];tree=cKDTree(BP);top=(head<.3)&(P[:,1]>1.2)&(P[:,1]<1.70);TP=P[top];T2=cKDTree(TP[:,[0,2]])
def high(x,z):j=T2.query_ball_point([x,z],.03);return TP[j,1].max() if j else None
def lie(a,r0,l,n,lift):# a line that goes outward over his shoulders from the neck, that way
 x,z=np.sin(a)*r0*1.12,-.045+np.cos(a)*r0*.86;h=high(x,z);p=np.array([x,min(h or 1.60,1.625-.02*(1-np.cos(a)))+lift,z]);o=un(np.array([np.sin(a)*1.1,0,np.cos(a)*.9]));pts=[p];was=-.1;st=l/(n-1)
 def out(q):d,j=tree.query(q,k=4);return(((q-BP[j])*BN_[j]).sum(1)*(d<.15)+(d>=.15)*.15).min()
 for _ in range(n-1):# as steep down as the body lets it, but it does not fold
  for e in np.arange(max(-1.45,was-.55),min(was+.6,.12),.09):
   q=p+st*(o*np.cos(e)+np.array([0,np.sin(e),0]))
   if out(q)>=lift:break
  was=e;p=q;pts.append(p)
 p=np.array(pts);p[1:-1]=.25*p[:-2]+.5*p[1:-1]+.25*p[2:]
 return p
def near(p,k=8):d,j=tree.query(p,k=k);w=1/(d+.01);w/=w.sum(1,keepdims=True);return (BW[j]*w[...,None]).sum(1)
def blade(p,wide,col,cup=.006,both=True):
 tg=un(np.gradient(p,axis=0));up=near_n(p);sd=un(np.cross(tg,up));nn=un(np.cross(sd,tg));nn*=np.sign((nn*up).sum(1))[:,None];x=np.array([-1,0,1.]);V=p[:,None]+sd[:,None]*(wide[:,None]*x)[...,None]+nn[:,None]*(cup*(1-x**2))[None,:,None];V[-1,[0,2]]-=tg[-1]*.02;W=near(p);W=.55*W[:1]+.45*W;W=np.repeat(W,3,0);k0,k1=strap(col);y0=rnd.uniform(0,.6);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];uv=np.stack([np.broadcast_to(k0+(k1-k0)*(x+1)/2,V.shape[:2]),np.repeat((y0+l*.9/LONG['leaf'])[:,None],3,1)],-1).reshape(-1,2);n=len(p);k=(np.arange(n-1)[:,None]*3+np.arange(2)).ravel()
 for side in((1,-1) if both else (1,)):o=g.put(V.reshape(-1,3)+np.repeat(nn,3,0)*(0 if side>0 else -.0025),np.repeat(nn,3,0)*side+np.tile(x,n)[:,None]*np.repeat(sd,3,0)*.35,uv,W);g.I+=[np.c_[k,k+3,k+1]+o,np.c_[k+1,k+3,k+4]+o]
def near_n(p):d,j=tree.query(p,k=6);return un(BN_[j].mean(1)+[0,.25,0])
# ---- the mantle: three tiers of leaf over each other, the lowest first. On his right shoulder it is thicker and longer: there the shaft lies when he walks
for t,(r0,l,n,lift) in enumerate(((.150,.245,44,.010),(.115,.215,38,.022),(.088,.165,30,.034))):
 for j in range(n):
  a=(j+rnd.uniform(-.3,.3))/n*2*np.pi;s,c=np.sin(a),np.cos(a);k=1+.34*max(0,-s)**2+.22*max(0,-c)**2-.46*max(0,c)**3;p=lie(a+rnd.uniform(-.06,.06),r0,l*1.32*k*rnd.uniform(.78,1.14),7,lift+rnd.uniform(0,.008)+.006*(j%2));p+=np.outer(np.linspace(0,1,7)**2*rnd.uniform(-.004,.016),[0,1,0]);blade(p,rnd.uniform(.019,.032)*np.array([.75,.95,1,1,.9,.66,.12]),rnd.randint(STRAPS))
# ---- shells: fans with ribs, as on the guardians' breasts
def shell(c,nn,dn,r,W):
 nn=un(nn);dn=un(dn-nn*(dn@nn));sd=np.cross(dn,nn);m=13;a=np.radians(np.linspace(-78,78,m));rib=np.arange(m)%2;V,Nn,U=[],[],[];a0,b0=COLS['stone'];rows=(.10,.45,.80,1.)
 for f in rows:
  e=np.outer(np.sin(a),sd)+np.outer(np.cos(a),dn);rr=r*f*(1+.05*rib*(f==1));V.append(c+e*rr[:,None]*1.0+nn*(r*(.30*np.sin(np.pi*min(f*.62+.12,1))+.035*rib*f))[:,None] if 0 else c+e*(rr if np.ndim(rr) else np.full(m,rr))[:,None]+np.outer(r*(.34*(1-f**2)**.5*.9+.05+.05*rib*f),nn));Nn.append(un(nn*1.0+e*(.75*f)+np.outer((rib*2-1)*0+np.sin(np.arange(m)*np.pi/1)*0,sd)));U.append(np.c_[a0+(b0-a0)*(.06+.88*(a/a[-1]*.5+.5)),np.full(m,(c[0]*3+c[2]*5)%.5+f*.16)])
 o=g.put(np.concatenate(V),np.concatenate(Nn),np.concatenate(U),W);k=(np.arange(len(rows)-1)[:,None]*m+np.arange(m-1)).ravel()+o;g.I+=[np.c_[k,k+m,k+1],np.c_[k+1,k+m,k+m+1]]
SH=[]
for a in np.radians(np.arange(-172,180,20)):
 if abs(a)<.35 or abs(a)>2.8:continue
 SH.append((a,.235 if abs(abs(a)-1.57)<.9 else .20,.050+.012*rnd.rand()))
for a,r,z in((-1.35,.285,.082),(-1.85,.275,.074),(-.95,.265,.070),(1.45,.265,.066),(2.0,.25,.058),(-2.5,.265,.066)):SH.append((a,r,z))
for a,r,z in SH:
 p=lie(a,r-.06,.12,3,.058);n=near_n(p[1:2])[0];shell(p[1]+n*.004,n,p[2]-p[0],z*1.05,near(p[1:2])[0]*np.ones((1,1)))
# the long string of them down his breast, as in the picture
front=lambda x,y:(lambda m:BP[m][:,2].max() if m.any() else .15)((abs(BP[:,0]-x)<.03)&(abs(BP[:,1]-y)<.03))
for x,y,r in((-.085,1.50,.060),(.080,1.50,.058),(-.05,1.415,.066),(.045,1.405,.062),(.0,1.325,.074),(-.03,1.235,.062)):c=np.array([x,y+.03,front(x,y)+.014]);shell(c,np.array([x*.6,.12,1]),np.array([-x*.3,-1,0]),r,near(c[None])[0]*np.ones((1,1)))
for k in(1,-1):
 q=np.array([[k*.115,1.60],[k*.11,1.55],[k*.085,1.50],[k*.05,1.42],[k*.01,1.33],[-.02,1.25]]);f=np.linspace(0,5,20);q=np.c_[np.interp(f,range(6),q[:,0]),np.interp(f,range(6),q[:,1])];p=np.array([[x,y,front(x,y)+.012] for x,y in q]);g.tube(p,.009,lambda c:near(c),kind='cord',sides=6)
# a laid rope round the neck, over the inner ends of the leaves
a=np.linspace(0,2*np.pi,30,endpoint=False)
for dy,r,rr in((.0,.016,.106),(.026,.014,.098)):
 p=np.array([lie(q,rr+.012,.02,2,.045)[0] for q in a]);p[:,1]+=dy-.004
 for _ in range(7):p=.25*np.roll(p,1,0)+.5*p+.25*np.roll(p,-1,0)
 g.tube(p,r,near,closed=True,kind='cord',sides=7)
# ---- the cord that holds the two halves of the mask together
HB=lambda q:np.eye(J)[[K['Head']]*len(q)];hv=P[head>.6];C0=np.array([0,1.80,-.005])
def band(c,tilt,roll,r,turns,step):
 F=np.array([np.sin(roll)*0,np.sin(tilt),np.cos(tilt)]);S_=un(np.array([1,np.sin(roll),0]));up=np.cross(F,S_)
 for i in range(turns):
  o=c+up*(i-(turns-1)/2)*step;a=np.linspace(0,2*np.pi,44,endpoint=False);d=np.outer(np.sin(a),S_)+np.outer(np.cos(a),F);v=hv-o;u=v@up;m=abs(u)<.014;v=v[m];pr=v@d.T;ln=np.linalg.norm(v,axis=1)[:,None];rr=np.where(pr>.93*ln,pr,0).max(0);ok=rr>.05;rr=np.interp(a,a[ok],rr[ok],period=2*np.pi);rr=nd.maximum_filter1d(rr,3,mode='wrap');rr=.25*np.roll(rr,1)+.5*rr+.25*np.roll(rr,-1);g.tube(o+d*(rr+r*.55)[:,None],r,HB,closed=True,kind='cord',sides=6)
band(C0+[0,.072,0],-.05,.05,.0080,3,.0145);band(C0+[0,-.005,0],-.60,-.09,.0080,3,.0145)
# ---- his tools at the belt: wedges of wood, chisels of bronze
hip=lambda q:np.eye(J)[[K['Hips']]*len(q)]
for a,kind,hl,w_ in((-1.95,'wood',.085,.020),(-2.25,'wood',.095,.022),(-2.55,'wood',.080,.020),(1.95,'bronze',.105,.013),(2.2,'bronze',.12,.014),(2.45,'bronze',.10,.012)):
 d=np.array([np.sin(a),0,np.cos(a)]);c=d*[.265,1,.235]+np.array([0,1.115-hl*.35,-.01]);down=un(np.array([d[0]*.20,-1,d[2]*.20]));s=un(np.cross(down,d));box(g,c,[s,np.cross(s,down),down],[w_*1.25,w_*.8,hl],hip,kind,bevel=.5)
# ---- the picture: the giant's, a crack, dust, and the strip beside it
rd=lambda n:np.asarray(Image.open(M+n+'.png').convert('RGB')).astype('f4')/255;col,nor,orm=rd('hauler_color'),rd('hauler_normal'),rd('hauler_orm');S=col.shape[0];X=np.zeros((S,S,7),'f4');cov=np.zeros((S,S),bool);A=np.c_[P0,N,of('LeftForeArm','RightForeArm','LeftTwist','RightTwist','LeftHand','RightHand','LeftFingers','RightFingers','LeftFingerTips','RightFingerTips','LeftThumb','RightThumb')]
for q,p in zip(L['uv'][I]*S-.5,A[I]):
 a_,b_,c_=q;D=(b_[0]-a_[0])*(c_[1]-a_[1])-(c_[0]-a_[0])*(b_[1]-a_[1])
 if abs(D)<1e-9:continue
 x0,y0=np.maximum(np.floor(q.min(0)).astype(int)-1,0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+2,S);v_,uu_=np.mgrid[y0:y1,x0:x1];s_=((uu_-a_[0])*(c_[1]-a_[1])-(c_[0]-a_[0])*(v_-a_[1]))/D;t_=((b_[0]-a_[0])*(v_-a_[1])-(uu_-a_[0])*(b_[1]-a_[1]))/D;m=(s_>=-.3)&(t_>=-.3)&(s_+t_<=1.3);X[v_[m],uu_[m]]=p[0]+s_[m][:,None]*(p[1]-p[0])+t_[m][:,None]*(p[2]-p[0]);cov[v_[m],uu_[m]]=True
x,y,z,nx,nY,nz,fo=np.moveaxis(X,2,0)
def lat(f,seed):r=np.random.RandomState(seed).rand(48,48,48).astype('f4');return nd.map_coordinates(r,[(q*f)%47 for q in(x+3,y+3,z+3)],order=1)
n1,n2,n3=lat(5,1),lat(16,2),lat(60,3)
# the crack, from the brow over the nose to the jaw, and a splinter gone at its upper end
line=np.array([[-.070,1.960],[-.052,1.905],[-.030,1.872],[-.043,1.842],[-.008,1.806],[.016,1.770],[.008,1.742],[.046,1.712],[.056,1.655]]);face=(z>.035)*(y>1.645)*(abs(x)<.13)*(lab_:=ss((col.min(2)-.34)/.10));d=np.full((S,S),9.,'f4');sd=np.zeros((S,S),'f4');wx,wy=x+.006*(n3-.5),y+.006*(n2-.5)
def seg(a,b):
 u=b-a;t=np.clip(((wx-a[0])*u[0]+(wy-a[1])*u[1])/(u@u),0,1);return np.hypot(wx-a[0]-u[0]*t,wy-a[1]-u[1]*t),(wx-a[0])*u[1]-(wy-a[1])*u[0]
for a,b in zip(line[:-1],line[1:]):q,s_=seg(a,b);m=q<d;d[m]=q[m];sd[m]=s_[m]
for a,b in(([-.008,1.806],[.040,1.822]),([.040,1.822],[.078,1.805]),([-.043,1.842],[-.085,1.822])):d=np.minimum(d,seg(np.array(a),np.array(b))[0]*1.9)
gap=ss((.0060-d)/.0022)*face;chip=ss((.019-np.hypot(wx+.050,wy-1.902)*(1+.5*(n3-.5)))/.004)*face;rim=ss((.015-d)/.009)*face*(1-gap);side=(sd>0)*face;col=col*(1-.10*side*ss((.05-d)/.05+.5))[...,None]*(1-.22*rim*n2)[...,None];hole=np.clip(gap+chip*.9,0,1)[...,None];col=col*(1-hole)+np.array([.075,.055,.040],'f4')*hole;grad=np.stack(np.gradient(nd.gaussian_filter(np.maximum(gap,chip),1.0)),-1);nor[...,0]+=grad[...,1]*.9;nor[...,1]-=grad[...,0]*.9;q=nor*2-1;nor=q/np.linalg.norm(q,axis=-1,keepdims=True)*.5+.5
# the dust: on what looks up, thick on his forearms and hands, his feet and shins, the kilt in front. He has been at it for years
dust=np.clip(.10+.42*ss((nY-.05)/.7)+.55*fo*ss((1.34-y)/.15)+.50*ss((.52-y)/.45)+.25*ss((1.12-y)/.1)*ss((y-.5)/.2)*ss((z-.05)/.1),0,.95)*ss((.42*n1+.33*n2+.25*n3-.28)/.26)*(1-face)*cov*(y<1.72);lum=col@np.array([.3,.59,.11],'f4');col=col*(1-.72*dust[...,None])+np.array([.66,.63,.555],'f4')*(.62+.75*lum+.10*(n3-.5))[...,None]*.72*dust[...,None];orm[...,1]=orm[...,1]*(1-dust*.8)+.95*dust*.8
# skin darker and warmer between, as in the picture
gc,gn,go=pictures(S,S//2);gc=np.array(gc);w2=gc.shape[1]
for k,t in(('leaf',(.74,.655,.50)),('wood',(.74,.68,.56)),('stone',(.93,.90,.84))):x0,x1=[int(q*w2) for q in COLS[k]];gc[:,max(0,x0-6):x1+6]*=np.array(t)
big=lambda a,b:np.concatenate([a,b],1);u_=S/(S+gc.shape[1]);GP,GN,GU,GW,GI=g.done();GU=np.c_[u_+GU[:,0]*(1-u_),GU[:,1]];P,N,UV,W,I=np.r_[P,GP],np.r_[N,GN],np.r_[UV*[u_,1],GU],np.r_[G,GW],np.r_[I,GI+len(P)]
for n,q in(('color',big(col,gc)),('normal',big(nor,gn)),('orm',big(orm,go))):Image.fromarray((np.clip(q,0,1)*255+.5).astype('u1')).save(R+'mason_'+n+'.png')
np.savez(R+'low.npz',p=P.astype('f4'),n=N.astype('f4'),uv=UV.astype('f4'),i=I);o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);o=np.where(w>0,o,0)
for k,a_,t in(('p',P,'f4'),('n',N,'f4'),('uv',UV,'f4'),('i',I,'u4'),('j',o,'u1'),('w',w,'f4')):np.asarray(a_).astype(t).tofile(R+'low_'+k+'.bin')
pt={k:[v[0],*[float(q) for q in v[1:]]] for k,v in rig.POINTS.items()}
for k in pt:
 if k[:4] in('hand','grip'):pt[k][1]+=WIDE*1.15*(1 if k[-1]=='L' else -1)
json.dump({'bones':[[n,p,q.round(5).tolist()] for n,p,q in B],'kind':'mason','points':{k:[v[0],*[round(q,4) for q in v[1:]]] for k,v in pt.items()},'height':round(float(P[:,1].max()),3),'length':1.0,'ball':[0,1,0,1.7]},open(R+'rest.json','w'));print('corners',len(P),'triangles',len(I),'of them gear',len(GI),'bones',J,'wide',np.ptp(P[:,0]).round(2))
