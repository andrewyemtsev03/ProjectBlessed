# THE MOSS SLOTH, by hand: 5 m long, 2.2 m wide, 4.5 m high when it stands. One skin from the root of the tail to the neck along eight joints, long brown hair that hangs off it, a head out of a painted plate (ref/sloth.png), three claws on each hand, and on its back FOURTEEN CUSHIONS OF REAL MOSS (ref/moss.png) WITH THEIR FERNS, every one a bone of its own: they come off as it is struck (js/sloth.js).
#   python make.py C -> low_*.bin rest.json low.npz sloth_*.png     then FOE_DIR=world/foes node ../shore-foes/9_pack.mjs C 7000     (NOT with PIECES=1: its back is one skin)
# REST: it lies straight along z at y 0, head ahead (+z), its left +x. Tail Hips S1 S2 S3 N1 N2 Head stand where SP says. Arms and legs lie beside it (every piece runs along +z from its joint): js/sloth.js puts all of them where they belong. M0..M13: the cushions, each with its joint in its own middle on the skin
import sys,os,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(H));from plates import *
C=sys.argv[1]+'/';os.makedirs(C,exist_ok=True);M=Body();S=Sheet(2048,2048);R=np.random.RandomState(17);A=H+'/ref/sloth.png';pl=np.asarray(Image.open(A).convert('RGB')).astype(float)/255
rs=lambda c,w,h:np.asarray(Image.fromarray((np.clip(c,0,1)*255).astype('u1')).resize((w,h),Image.LANCZOS)).astype(float)/255
SP=[('Head',2.10),('N2',1.65),('N1',1.20),('S3',.75),('S2',.10),('S1',-.60),('Hips',-1.30),('Tail',-2.00)];Z0,Z1=-2.72,2.16
# ---- the sheet
noise=lambda s,k,sh=(700,2048):(lambda q:q/q.std())(nd.gaussian_filter(np.random.RandomState(k).normal(size=sh),s))
p=pl[668:990,28:1510];yy=np.linspace(0,1,700)[:,None];p=np.vstack([rs(p,2048,420),rs(p[::-1],2048,280)*.72]);z=Z0+(Z1-Z0)*np.linspace(0,1,2048)[None,:]
ms=np.asarray(Image.open(H+'/ref/moss.png').convert('RGB')).astype(float)/255;mt=rs(ms,620,620);til=np.tile(mt,(2,4,1))[:700,:2048]
k=np.clip((.40-yy+.10*noise((14,22),3)+.05*noise((4,8),4))/.12,0,1)*np.clip((z+2.3)/.4,0,1)*np.clip((1.35-z)/.5,0,1);g_=p@[.3,.59,.11];p=(p*.45+g_[...,None]*np.array([1.02,.98,.90])*.55)*.74;p=p*(1-k[...,None]*.42)+(til*np.array([.46,.48,.36]))*k[...,None]*.42# where the cushions sat the hair is stained green
S.lay('pelt',p*.92,0,0,.88,1.3)
h,mH=part(A,(20,25,775,618),'magenta');HX,HY=0,710;S.lay('head',(h*.5+(h@[.3,.59,.11])[...,None]*np.array([1.03,.98,.90])*.5)*.80,HX,HY,.72,1.1);S.lay('moss',mt*np.array([.74,.72,.66]),780,710,.95,1.6)
c_,_m=part(A,(1130,190,1500,420),'magenta');_x=np.where(_m.sum(0)>20)[0];c_=np.stack([c_[int(np.where(_m[:,i])[0][0])+3:int(np.where(_m[:,i])[0][-1])-2][np.linspace(0,np.where(_m[:,i])[0][-1]-np.where(_m[:,i])[0][0]-6,60).astype(int),i] for i in _x[4:-10]],1);S.lay('claw',rs(c_,420,96)*np.array([.62,.58,.52]),1410,710,.34,1.2);S.tile('fern',1410,820,256,128,(.17,.25,.07),(.30,.38,.12),.8);S.tile('stalk',1680,820,128,64,(.20,.15,.07),(.25,.28,.10),.8);S.tile('eye',1680,900,64,64,(.010,.008,.007),(.03,.02,.014),.10);S.tile('mouth',1760,900,64,64,(.16,.06,.05),(.25,.11,.09),.5);S.tile('sole',1410,960,256,64,(.19,.15,.11),(.27,.21,.16),.9)
# ---- joints
for a,b in SP:M.bone(a);[x for x in M.B if x[0]==a][0][2]=[0,0,b]
idx={b[0]:i for i,b in enumerate(M.B)};zs=np.array([b for _,b in SP][::-1]);zi=[idx[a] for a,_ in SP][::-1];W2=[]
def skin(P,N,U,I):
 P=np.asarray(P,float);M.add(P,N,U,I,'S1');k=np.clip(np.searchsorted(zs,P[:,2])-1,0,len(zs)-2);t=np.clip((P[:,2]-zs[k])/(zs[k+1]-zs[k]),0,1);t=t*t*(3-2*t);M.J[-1]=np.array(zi)[k];W2.append((np.array(zi)[k+1],t))
def rig(f):a=len(M.P);f();W2.extend([None]*(len(M.P)-a))
def soft(f):# what the helpers of plates.py make, bent with the body
 T=Body();f(T);o=0
 for P,N,U,I in zip(T.P,T.N,T.U,T.I):skin(P,N,U,I-o);o+=len(P)
def grid(P,N,U):
 a,b=P.shape[:2];j=(np.arange(a-1)[:,None]*b+np.arange(b-1)).ravel();return P.reshape(-1,3),N.reshape(-1,3),U.reshape(-1,2),np.r_[np.c_[j,j+1,j+b],np.c_[j+1,j+b+1,j+b]]
def normals(P,wrap=True):
 a=np.gradient(P,axis=0);b=np.gradient(P,axis=1)
 if wrap:b[:,0]=P[:,1]-P[:,-2];b[:,-1]=b[:,0]
 return un(np.cross(b,a))
# ---- the body: where, half as wide, over and under its middle
PR=np.array([[-2.72,.015,.015,.015],[-2.62,.10,.10,.10],[-2.40,.19,.18,.17],[-2.15,.34,.33,.31],[-1.90,.64,.62,.55],[-1.62,.90,.90,.74],[-1.30,1.05,1.07,.86],[-.90,1.10,1.13,.92],[-.40,1.07,1.08,.92],[.10,.99,.98,.85],[.50,.87,.87,.74],[.85,.71,.74,.60],[1.15,.52,.56,.48],[1.45,.38,.40,.37],[1.80,.325,.335,.325],[2.16,.31,.33,.32]])
G=np.linspace(Z0,Z1,500);SM=[np.interp(G,PR[:,0],PR[:,i]) for i in(1,2,3)];SM=[np.where((G>-2.6)&(G<2.05),nd.gaussian_filter1d(s,9),s) for s in SM];lump=noise((16,26),21,(64,160))
def ring(z,f,lift=0.):
 z=np.broadcast_to(z,np.shape(f)).astype(float);w,u,d=[np.interp(z,G,s) for s in SM];c=np.cos(f);s=np.sin(f);e=.92;q=1+.035*lump[(np.abs(np.asarray(f))/np.pi*60).astype(int)%64,np.clip(((z-Z0)/(Z1-Z0)*159).astype(int),0,159)]*np.clip(w*2,0,1);return np.stack([np.sign(s)*np.abs(s)**e*(w*q+lift),np.sign(c)*np.abs(c)**e*(np.where(c>0,u,d)*q+lift),z],-1)
uvb=lambda z,f:S.uv('pelt',(np.asarray(z)-Z0)/(Z1-Z0),np.abs(((np.asarray(f)+np.pi)%(2*np.pi))-np.pi)/np.pi)
out_=lambda z,a:un((lambda q,e:np.cross(q[1]-q[0],e[1]-e[0]))(ring(np.array([z,z]),np.array([a-.06,a+.06])),ring(np.array([z-.06,z+.06]),np.array([a,a])))*-1)
f=np.linspace(0,2*np.pi,33);ZZ=np.r_[Z0,-2.68,np.linspace(-2.6,Z1,42)];P=np.array([ring(z,f) for z in ZZ]);n=normals(P);n*=np.sign((n*(P-P.mean(1,keepdims=True))).sum());skin(*grid(P,n,np.array([uvb(np.full(33,z),f) for z in ZZ])))
# ---- its hair: long locks that hang off the back, over the flanks, and under the belly as a fringe
def lock(T,bone,p0,o,d,l,r,z_,v_,fall):
 S.at['lock']=(int(20+np.clip(z_,0,1)*1800),int(20+np.clip(v_,0,1)*560),170,54);p0=np.array(p0,float);o=np.array(o,float);d=un(np.array(d,float));tube(T,S,[p0-o*.04,p0+d*l*.35+o*.030,p0+d*l*.72+o*.028+np.array([0,-fall*.35,0]),p0+d*l+np.array([0,-fall,0])+o*.012],np.array([.9,1.,.72,.06])*r,bone,'lock',3,.62)
for i in range(700):
 z=R.uniform(-2.45,1.98);a=R.uniform(.25,np.pi*.98)*R.choice([1,-1])
 if abs(a)<1.78 and -2.3<z<1.10:continue# the garden grows there, and once it is off no single hairs may stand along its edge
 side=np.sin(abs(a));o=out_(z,a);o=o if o@(ring(z,np.array([a]))[0]*[1,1,0])>0 else -o;dn=np.array([0,-1.,0]);d=un(dn-o*(dn@o))*(.25+.9*side)+np.array([0,0,-1.])*(.95-.45*side)+o*(.10+.05*R.rand());under=max(0,-np.cos(a));l=R.uniform(.30,.55)*(1-.35*(z>1.1))*(1+.25*under);soft(lambda T:lock(T,'S1',ring(z,np.array([a]))[0],o,d,l,R.uniform(.030,.050),(z-Z0)/(Z1-Z0),abs(a)/np.pi*.9,l*(.10+.45*under+.20*side)))
# ---- the head: small, gentle, far too small for the rest of it
TH=np.eye(4);TH[2,3]=2.10-.10;rig(lambda:loft(M,S,'head',mH,'Head',1.08,.72,(.70,.70),30,16,side=1,at=TH))
hh=mH.shape[0];xe,a_,b_=edges(mH,40);sc=1.08/(xe[-1]-xe[0]);hw=lambda x:np.interp(x,xe,(b_-a_)/2)*(.72/(b_-a_).max())*.70;c0=np.median((a_+b_)/2);hy=lambda y:(c0-y)*(.72/(b_-a_).max())
for sg in(1,-1):
 ex,ey=(678-520)*2.954-20,(628-550)*2.954-25;rig(lambda:ball(M,S,(sg*hw(ex)*.93,hy(ey)+.036,1.995+(ex-xe[0])*sc),(.016,.022,.024),'Head','eye',10,8))
 for i in range(36):
  x=R.uniform(10,410);y=np.interp(x,xe,a_)+R.uniform(.12,.85)*np.interp(x,xe,b_-a_);q=(y-np.interp(x,xe,(a_+b_)/2))/np.interp(x,xe,(b_-a_)/2);p0=(sg*hw(x)*np.sqrt(max(.05,1-q*q)),hy(y),2.0+(x-xe[0])*sc);rig(lambda:lock(M,'Head',p0,(sg*.9,-q*.4,0),(sg*.16,-.45-.3*max(0,q),-1),R.uniform(.16,.30),R.uniform(.018,.028),R.rand(),.15+.5*R.rand(),.06))
for i in range(90):a=R.uniform(-np.pi,np.pi);z=R.uniform(1.92,2.12);p0=ring(z,np.array([a]))[0];o=un(p0*[1,1,0]);rig(lambda:lock(M,'Head',p0,o,o*.16+[0,-.25,-1],R.uniform(.22,.40),.030,R.rand(),abs(a)/np.pi*.8,.08+.1*max(0,-o[1])))
# ---- arms to the ground, claws as long as a forearm; short thick legs that stand on the outside of their feet
def piece(n,at_):M.bone(n);[b for b in M.B if b[0]==n][0][2]=list(map(float,at_));T=np.eye(4);T[:3,3]=at_;return T
def limb(C,r,bone,sides,at,key='fur'):
 tube(M,S,C,r,bone,key,sides,at=at,u=(1,0));z=np.array(C,float)[:,2];k=len(z);sl=np.gradient(np.asarray(r,float),z);o=sides+1;n=np.asarray(M.N[-1],float).reshape(k,o,3).copy();n[...,2]-=np.clip(sl,-6,6)[:,None];n[0]=[0,0,-1];n[-1]=[0,0,1];M.N[-1]=un(n).reshape(-1,3)
S.at['fur']=(300,230,1200,330)
def rod(l,a,b,c,top=.0):return [[0,top*np.sin(np.pi*t),l*t] for t in(-.16,-.14,-.07,0,.2,.45,.7,.9,1.0,1.06,1.075)],np.array([.01,.45,.82,1,1.06,1.,.92,.86,.72,.35,.01])*np.interp([-.16,-.14,-.07,0,.2,.45,.7,.9,1.,1.06,1.075],[0,.45,1],[a,b,c])
def shag(bone,T,l,r,n,long,down=(0,-1,0)):# hair along a limb: it hangs back over the elbow and down
 for i in range(n):
  z=l*R.uniform(-.05,.98);a=R.uniform(-np.pi,np.pi);o=np.array([np.sin(a),np.cos(a),0]);p0=o*np.interp(z,[0,l],r)+[0,0,z]+T[:3,3];hg=R.uniform(.7,1.2)*long*(1+.5*max(0,-o[1]));rig(lambda:lock(M,bone,p0,o,o*.12+np.array([0,-.55 if o[1]<.3 else -.15,.75]),hg,R.uniform(.026,.042),R.uniform(.1,.9),R.uniform(.2,.85),hg*.25))
for s,sg in(('L',1),('R',-1)):
 T=piece('Up'+s,(sg*2.6,0,0));C_,r=rod(.95,.34,.31,.25);rig(lambda:limb(C_,r,'Up'+s,12,T));shag('Up'+s,T,.95,(.33,.25),46,.36)
 T=piece('Fore'+s,(sg*3.6,0,0));C_,r=rod(1.05,.25,.27,.19,.03);rig(lambda:limb(C_,r,'Fore'+s,12,T));shag('Fore'+s,T,1.05,(.26,.19),80,.44)
 T=piece('Hand'+s,(sg*4.5,0,0));rig(lambda:ball(M,S,(0,0,.13),(.20,.125,.24),'Hand'+s,'fur',14,10,at=T));shag('Hand'+s,T,.26,(.15,.15),26,.22)
 for j in(-1,0,1):# long, blunt, hooked inwards: thicker than high, a ridge on top
  L=[.74,.84,.70][j+1];t=np.linspace(0,1,9)[:,None];C_=np.array([j*.125,.03,.24])+np.hstack([j*.07*t+sg*-.05*t*t,-.02-.06*t-.30*t**2.4+.05*np.sin(np.pi*t),L*(t-.10*t**3)]);rig(lambda:tube(M,S,C_,np.array([.072,.078,.072,.066,.058,.048,.036,.022,.006]),'Hand'+s,'claw',9,1.15,at=T));rig(lambda:ball(M,S,(j*.12,.02,.26),(.085,.085,.10),'Hand'+s,'fur',9,7,at=T))
 T=piece('Thigh'+s,(sg*2.6,0,-2.2));C_,r=rod(.72,.46,.42,.33);rig(lambda:limb(C_,r,'Thigh'+s,12,T));shag('Thigh'+s,T,.72,(.45,.33),44,.34)
 T=piece('Shin'+s,(sg*3.6,0,-2.2));C_,r=rod(.62,.33,.29,.24);rig(lambda:limb(C_,r,'Shin'+s,12,T));shag('Shin'+s,T,.62,(.32,.24),44,.34)
 T=piece('Foot'+s,(sg*4.5,0,-2.2));rig(lambda:ball(M,S,(0,0,.14),(.23,.15,.42),'Foot'+s,'fur',14,10,at=T));shag('Foot'+s,T,.34,(.18,.18),22,.20)
 for j in(-1,0,1):t=np.linspace(0,1,6)[:,None];C_=np.array([j*.10,-.03,.44])+np.hstack([j*.05*t,.02*np.sin(np.pi*t)-.09*t**2,.30*t]);rig(lambda:tube(M,S,C_,np.array([.052,.052,.046,.036,.022,.005]),'Foot'+s,'claw',7,1.1,at=T))
# ---- the garden on its back
PA=[(-2.0,0,.38,.74),(-1.50,.62,.50,.56),(-1.48,-.60,.50,.56),(-1.60,0,.34,.40),(-.98,0,.50,.46),(-.90,1.02,.50,.50),(-.86,-1.00,.50,.50),(-.34,.46,.50,.50),(-.30,-.48,.50,.50),(.14,0,.44,.42),(.18,1.02,.50,.50),(.22,-1.02,.50,.50),(.66,.42,.42,.60),(.70,-.44,.42,.60)]
def frond(bone,T,p,d,l,w):# a small fern: a rib, and leaflets that grow shorter towards its point; cut out, not painted on
 p=np.array(p,float);d=un(np.array(d,float));dn=np.array([0,-1.,0]);t=np.linspace(0,1,7)[:,None];rib=p+d*l*t+dn*l*.55*t**2.2;rig(lambda:tube(M,S,rib,np.linspace(.008,.002,7),bone,'stalk',3,at=T));s=un(np.cross(d,[0,1.,0]));up=un(np.cross(s,d));P=[];I=[];k=12
 for i in range(k):
  a=.10+.88*i/(k-1);c=np.array([np.interp(a,t[:,0],rib[:,j]) for j in range(3)]);ww=w*(1-a)**.7*min(1,a*5+.35)+.008;e=l/k*.50
  for sg in(1,-1):o=len(P);P+=[c-d*e,c+d*e,c+s*sg*ww+d*ww*.35+dn*ww*.28];I.append([o,o+1,o+2])
 P=np.array(P);N=np.tile(up,(len(P),1));U=S.uv('fern',np.tile([.1,.3,.95],len(I)),np.tile([.2,.8,.5],len(I)));rig(lambda:(M.add(P,N,U,np.array(I),bone,T),M.add(P-up*.003,-N,U,np.array(I),bone,T)))
for i,(z,a,rz,ra) in enumerate(PA):
 c=ring(z,np.array([a]))[0];bn='M%d'%i;T=piece(bn,c);g=np.linspace(-1,1,11);P=[];U=[];nz=noise((1.1,1.1),60+i,(11,11));low=noise((2.2,2.2),90+i,(11,11));ox,oy=R.uniform(0,.45),R.uniform(0,.45)
 for v in g:
  row=[];ru=[]
  for u in g:
   d=np.hypot(u,v);th=np.arctan2(v,u);e=1+.16*np.sin(3*th+i)+.10*np.sin(5*th+2*i);q=max(0,1-(d/1.02)**2)**.5 if d<1.02 else 0;x=u*np.sqrt(1-v*v/2)*e;y=v*np.sqrt(1-u*u/2)*e;j,k=int((v+1)*5),int((u+1)*5);rim=max(abs(u),abs(v))>.99;h_=-.05 if rim else .05+.105*(1-max(abs(u),abs(v))**3)+.030*nz[j,k]+.022*low[j,k];row.append(ring(z+y*rz,np.array([a+x*ra]),h_)[0]-c);ru.append([ox+(u+1)*.27,oy+(v+1)*.27])
  P.append(row);U.append(ru)
 P=np.array(P);n=normals(P,False);n*=np.sign((n@un(c*[1,1,0])).sum());u_=np.array(U);rig(lambda:M.add(*(lambda p_,n_,uv,I:(p_,n_,S.uv('moss',uv[:,0],uv[:,1]),I,bn,T))(*grid(P,n,u_))));o=un(c*[1,1,0])
 for q in range([3,2,2,4,3,2,2,3,3,4,1,1,3,2][i]):
  b=R.uniform(0,6.28);r_=R.uniform(.05,.55);pt=ring(z+np.cos(b)*r_*rz,np.array([a+np.sin(b)*r_*ra]),.12)[0]-c
  for w_ in range(R.randint(2,5)):b2=b+w_*1.7+R.uniform(-.5,.5);frond(bn,T,pt,o*.75+np.array([np.sin(b2),.1,np.cos(b2)])*.85,R.uniform(.22,.44),R.uniform(.055,.085))
# ---- as 9_pack.mjs wants it, two joints to a corner
W2=(W2+[None]*len(M.P))[:len(M.P)];P,N,U,J,I=[np.concatenate(q) for q in(M.P,M.N,M.U,M.J,M.I)];J4=np.zeros((len(P),4),int);J4[:,0]=J;w=np.zeros((len(P),4));w[:,0]=1;o=0
for q,e in zip(M.P,W2):
 if e is not None:J4[o:o+len(q),1]=e[0];w[o:o+len(q),1]=e[1];w[o:o+len(q),0]=1-e[1]
 o+=len(q)
for k,a,t in(('p',P,'f4'),('n',N,'f4'),('uv',U,'f4'),('i',I,'u4'),('j',J4,'u1'),('w',w,'f4')):np.asarray(a).astype(t).tofile(C+'low_'+k+'.bin')
json.dump({'bones':M.B,'kind':'sloth','points':{},'height':4.5,'length':5.0,'ball':[0,1.8,.3,4.4]},open(C+'rest.json','w'));np.savez(C+'low.npz',p=P.astype('f4'),n=N.astype('f4'),uv=U.astype('f4'),i=I,j=J);S.save(C+'sloth');print('bones',len(M.B),'triangles',len(I),'corners',len(P))
