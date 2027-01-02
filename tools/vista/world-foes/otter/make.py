# A RIVER OTTER, by hand: 3.4 m from nose to tail, soaked. One skin from the brow to the tip of the tail along twelve joints, head and paw out of a painted plate (ref/otter.png), a mouth that opens, and wet locks that stand off the back.
#   python make.py C -> low_*.bin rest.json low.npz otter_*.png     then FOE_DIR=world/foes node ../shore-foes/9_pack.mjs C 3600
# REST: it lies straight along z at y 0, nose ahead (+z), its left +x. Spine joints S0..S5, T0..T4 and Head stand where SP says. Legs lie beside it (every piece runs along +z from its joint): js/otter.js puts all of them where they belong
import sys,os,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(H));from plates import *
C=sys.argv[1]+'/';os.makedirs(C,exist_ok=True);M=Body();S=Sheet(2048,1592);R=np.random.RandomState(4);A=H+'/ref/otter.png';pl=np.asarray(Image.open(A).convert('RGB')).astype(float)/255
rs=lambda c,w,h:np.asarray(Image.fromarray((np.clip(c,0,1)*255).astype('u1')).resize((w,h),Image.LANCZOS)).astype(float)/255
SP=[('Head',.80),('S0',.62),('S1',.38),('S2',.10),('S3',-.18),('S4',-.45),('S5',-.70),('T0',-.95),('T1',-1.20),('T2',-1.45),('T3',-1.70),('T4',-1.92)]
Z0,Z1=-2.07,.80
# ---- the sheet
p=rs(pl[618:996,28:1508],2048,532)*.86;yy,xx=np.mgrid[0:532,0:2048];z=Z0+(Z1-Z0)*xx/2047;v=yy/531.;n=lambda s,k:(lambda q:q/q.std())(nd.gaussian_filter(np.random.RandomState(k).normal(size=(532,2048)),s))
L=p@[.3,.59,.11];L=L/nd.gaussian_filter(L,30);cream=np.clip(L[...,None]**.75,.45,1.5)*np.array([.58,.50,.36]);tn=np.array([1.12,.97,.86]);bare=p
def throat(high,ragged,blot):# high: how far up its sides the cream goes; ragged: its edge; blot: where it is dark again, 0..1
 edge=np.clip((v-(.99-high*np.clip((z-.28)/.5,0,1)**.8)+ragged*n((10,26),1)+.02*n((3,14),5))/.05,0,1)*np.clip((z-.26)/.10,0,1);k=(edge*(1-np.clip(blot,0,1)*.93))[...,None];p=bare*(1-k)+cream*k;bp=p@[.3,.59,.11];rd=(np.clip((p[...,0]-p[...,2])*6-.2,0,1)*(1-k[...,0])*.75)[...,None];return p*(1-rd)+bp[...,None]*tn*.72*rd
p=throat(0,0,1)
# SIX THROATS, no two alike, side by side under the rest: every otter takes one (js/otter.js: THROAT). In order: blotched, a clean bib, a dark stripe down the middle, spotted, two bars, hardly any
ZT=.22;cw,ch=341,440;zt=(z-ZT)/(Z1-ZT);bar=lambda a,w_:np.exp(-((zt-a+.03*n((18,40),8))/w_)**2)
for i,q in enumerate((throat(.40,.030,(n((15,26),3)-.62)/.35),throat(.44,.010,0*z),throat(.46,.026,(v-.86+.02*n((9,30),4))/.03),throat(.42,.022,(n((7,10),11)-.95)/.2),throat(.47,.024,np.clip((bar(.50,.07)+bar(.80,.06)-.35)/.2,0,1)),throat(.20,.045,(n((11,20),14)-.9)/.3))):S.lay('throat%d'%i,rs(q[:,int((ZT-Z0)/(Z1-Z0)*2047):],cw,ch),i*cw,1152,.33,.9)
S.lay('pelt',p,0,0,.33,.9)
h,mH=part(A,(22,30,896,566),'magenta');HX,HY=0,540;xs=np.where(mH.sum(0)>30)[0][-1]+1;h,mH=h[:,:xs],mH[:,:xs];hx=np.arange(h.shape[1])[None,:]/h.shape[1];bl=h@[.3,.59,.11];tone=np.median(p[100:300].reshape(-1,3),0);tone=tone/(tone@[.3,.59,.11]);br=np.clip((h[...,0]-h[...,2])*5-.1,0,1)*np.clip((.62-bl)*6,0,1)# the red of its cheeks goes into the nearly black of the pelt
k=(br*(.45+.55*np.clip(1-hx*1.9,0,1)))[...,None];h=(h*(1-k)+bl[...,None]*tone*.80*k)*(.66+.22*np.clip(hx*1.8,0,1))[...,None];S.lay('head',h,HX,HY,.32,.8);hw,hh=h.shape[1],h.shape[0]
q,mP=part(A,(938,15,1522,568),'magenta');S.lay('paw',(q*.45+(q@[.3,.59,.11])[...,None]*np.array([1.1,.97,.88])*.55)*.72,880,540,.35,.9)
S.tile('mouth',1480,540,256,128,(.20,.045,.045),(.34,.10,.10),.25);S.tile('tooth',1480,690,128,64,(.62,.56,.42),(.74,.70,.58),.3);S.tile('eye',1620,690,128,64,(.012,.010,.009),(.03,.022,.018),.08);S.tile('hair',1480,770,128,32,(.55,.50,.42),(.42,.38,.30),.5);S.lay('ear',pl[118:212,232:326]*.85,1760,540,.5)
# ---- joints
for a,b in SP:M.bone(a);[x for x in M.B if x[0]==a][0][2]=[0,0,b]
M.bone('Jaw');JW=[];names=[b[0] for b in M.B];idx={k:i for i,k in enumerate(names)};zs=np.array([b for _,b in SP][::-1]);zi=[idx[a] for a,_ in SP][::-1]
W2=[]# per part: second joint and its share
def skin(P,N,U,I,hard=None):# a part that bends with the spine: shared between the two joints it lies between
 P=np.asarray(P,float);M.add(P,N,U,I,'S0' if hard is None else hard)
 if hard is not None:return W2.append(None)
 k=np.clip(np.searchsorted(zs,P[:,2])-1,0,len(zs)-2);t=np.clip((P[:,2]-zs[k])/(zs[k+1]-zs[k]),0,1);t=t*t*(3-2*t);M.J[-1]=np.array(zi)[k];W2.append((np.array(zi)[k+1],t))
def rig(f):# the helpers of plates.py add one or more stiff parts
 a=len(M.P);f();W2.extend([None]*(len(M.P)-a))
def net(P,N,U,hard=None):
 P,N,U=map(np.asarray,(P,N,U));a,b=P.shape[:2];j=(np.arange(a-1)[:,None]*b+np.arange(b-1)).ravel();skin(P.reshape(-1,3),N.reshape(-1,3),U.reshape(-1,2),np.r_[np.c_[j,j+1,j+b],np.c_[j+1,j+b+1,j+b]],hard)
def normals(P):
 a=np.gradient(P,axis=0);b=np.gradient(P,axis=1);b[:,0]=P[:,1]-P[:,-2];b[:,-1]=b[:,0];n=un(np.cross(b,a));s=np.sign((n*(P-P.mean(1,keepdims=True))).sum(-1).mean());return n*s
# ---- the body: where, half as wide, over and under the middle
PR=np.array([[.80,.132,.146,.146],[.70,.150,.158,.160],[.58,.178,.178,.185],[.42,.212,.200,.212],[.26,.214,.204,.214],[.05,.204,.200,.204],[-.15,.216,.212,.204],[-.35,.236,.224,.206],[-.50,.232,.220,.196],[-.66,.188,.182,.168],[-.80,.142,.138,.130],[-.95,.118,.108,.104],[-1.20,.102,.086,.084],[-1.45,.088,.070,.068],[-1.70,.070,.053,.051],[-1.90,.046,.035,.034],[-2.02,.022,.018,.018],[-2.07,.003,.003,.003]])[::-1]
pr=lambda z:np.array([nd.gaussian_filter1d(np.interp(G,PR[:,0],PR[:,i]),3)[np.clip(np.searchsorted(G,z),0,len(G)-1)] if 0 else np.interp(z,G,SM[i-1]) for i in(1,2,3)])
G=np.linspace(Z0,Z1,400);SM=[np.interp(G,PR[:,0],PR[:,i]) for i in(1,2,3)];SM=[np.where((G>-2.0)&(G<.76),nd.gaussian_filter1d(s,7),s) for s in SM]
def ring(z,f,lift=0.):
 w,u,d=pr(z);c=np.cos(f);s=np.sin(f);e=.90;x=np.sign(s)*np.abs(s)**e*(w+lift);y=np.sign(c)*np.abs(c)**e*np.where(c>0,u+lift,d+lift);return np.stack([x,y,np.full_like(x,z)],-1)
f=np.linspace(0,2*np.pi,23);ZZ=np.r_[np.linspace(Z0,-1.95,4),np.linspace(-1.86,Z1,38)];q=ZZ[np.argmin(np.abs(ZZ-ZT))];P=np.array([ring(z,f) for z in ZZ]);vv=1-np.abs(f/np.pi-1);NN=normals(P);a=ZZ<=q;b=ZZ>=q;net(P[a],NN[a],np.array([S.uv('pelt',np.full(23,(z-Z0)/(Z1-Z0)),vv) for z in ZZ[a]]));net(P[b],NN[b],np.array([S.uv('throat0',np.full(23,(z-ZT)/(Z1-ZT)),vv) for z in ZZ[b]]))# the breast by itself, on the first of the throats
# wet locks along the back, the flanks and the root of the tail
for i in range(330):
 z=R.uniform(-1.55,.74);a=R.normal(0,.85);a=np.clip(a,-2.2,2.2);p0=ring(z,np.array([a]))[0];out=un(np.array([p0[0],p0[1],0]));l=R.uniform(.07,.13)*(1 if z>-.9 else .7);d=un(np.array([0,0,-1.])+out*R.uniform(.05,.17)+np.array([R.normal(0,.18),0,0]));b=zi[int(np.clip(np.searchsorted(zs,z),0,len(zs)-1))];nm=names[b]
 S.at['lock']=(int(40+(z-Z0)/(Z1-Z0)*1900),int(30+min(.55,abs(a)/np.pi)*480),90,40);rig(lambda:thorn(M,S,p0-out*.006,d,l,.017,nm,'lock',3,out*-.10))
for i in range(110):# a collar of them over the place where head and neck meet
 z=R.uniform(.74,.93);a=R.uniform(-np.pi,np.pi);p0=ring(z,np.array([a]),.004)[0];p0[2]=z;out=un(np.array([p0[0],p0[1],0]));S.at['lock']=(int(1880+R.uniform(-60,60)),int(30+(1-abs(abs(a)/np.pi-0))*0+abs(a)/np.pi*440),90,40);rig(lambda:thorn(M,S,p0-out*.021,un(np.array([0,0,-1.])+out*R.uniform(.17,.30)),R.uniform(.10,.16),.020,'Head' if z>.80 else 'S0','lock',3,out*-.06))
# ---- the head, over the plate: metres to a pixel, and where the plate's own middle line lies
sc=.56/852;X0=8;CY=345-30;x_=np.r_[np.linspace(X0,hw-60,26),np.linspace(hw-48,hw-4,7)];cols=[np.where(mH[:,int(np.clip(x,0,hw-1))])[0] for x in x_];top=np.array([c[0] for c in cols],float);bot=np.array([c[-1] for c in cols],float);top[:-2]=nd.gaussian_filter1d(top,1.)[:-2]
MX=615-22;JX=838-22;mouth=lambda x:np.interp(x,[MX-30,MX+60,JX-60,JX,hw],[322-30,327-30,318-30,300-30,262-30]);W=lambda x:np.interp(x,[0,120,260,400,520,640,760,820,852,hw],[.132,.130,.128,.122,.104,.084,.072,.060,.040,.016])
zx=lambda x:Z1+(x-X0)*sc;yp=lambda y:(CY-y)*sc
m=25;f=np.linspace(0,2*np.pi,m);P,U=[],[]
for x,t,b in zip(x_,top,bot):
 open_=x>MX;lo=mouth(x) if open_ else b;c=(t+b)/2 if not open_ else (t+lo)/2;u=(c-t);d=(lo-c);s=np.sin(f);co=np.cos(f);e=.82 if x<hw-60 else .95;X=np.sign(s)*np.abs(s)**e*W(x);Y=c-np.sign(co)*np.abs(co)**(e if not open_ else .8)*np.where(co>0,u,d);vv=1-np.abs(f/np.pi-1);P.append(np.stack([X,yp(Y),np.full(m,zx(x))],-1));pv=t+2+vv*(lo-t-4);U.append(np.stack([(HX+np.clip(x,2,hw-3)+0*f)/S.w,(HY+pv)/S.h],-1))
P=np.array(P);kb=np.clip(1-(x_-X0)/190,0,1);kb=(kb*kb*(3-2*kb))[:,None,None];RB=np.repeat(ring(Z1,f,.004)[None],len(x_),0);RB[...,2]=P[...,2];P=P*(1-kb)+RB*kb;net(np.concatenate([P,P[-1:]*[0,0,1]+[0,P[-1,:,1].mean(),.004]]),np.concatenate([normals(P),np.tile([0,0,1.],(1,m,1))]),np.concatenate([U,U[-1:]]),'Head')
# the lower jaw, its joint where the lips meet
jz,jy=zx(MX-10),yp(mouth(MX));[b for b in M.B if b[0]=='Jaw'][0][2]=[0,jy,jz];xj=np.r_[np.linspace(MX-40,JX-20,11),JX-8,JX];P,U=[],[]
for x in xj:
 b=np.where(mH[:,int(x)])[0][-1];t=mouth(x)+2;b=max(b,t+4) if x<JX else t+10;c=(t*.72+b*.28);s=np.sin(f);co=np.cos(f);X=np.sign(s)*np.abs(s)**.8*W(x)*.90*(1 if x<JX-10 else .8 if x<JX else .3);Y=c-co*np.where(co>0,c-t,b-c);vv=1-np.abs(f/np.pi-1);P.append(np.stack([X,yp(Y),np.full(m,zx(x))],-1));U.append(np.stack([np.full(m,(HX+x)/S.w),(HY+t+5+vv*max(1,b-t-8))/S.h],-1))
P=np.array(P);net(P,normals(P),U,'Jaw')
def sheet(y,bone,up,a,b,k):# palate, and the floor of the mouth
 xs=np.linspace(a,b,7);g=np.linspace(-1,1,6);P=np.array([[[g_*W(x)*k,yp(mouth(x))+y-(.008*up)*(1-g_*g_)*-1,zx(x)] for g_ in g] for x in xs]);net(P,np.tile([0,up,0.],(7,6,1)),[[S.uv('mouth',(i/6),(j/5)) for j in range(6)] for i in range(7)],bone)
sheet(-.0055,'Head',-1,MX-30,JX+10,.90);sheet(.0045,'Jaw',1,MX-30,JX-6,.80);rig(lambda:tube(M,S,[[0,yp(mouth(x))+.010+y,zx(x)] for x,y in((MX-20,0),(MX+60,.006),(MX+130,.006),(JX-30,.002))],[.026,.030,.026,.008],'Jaw','mouth',8,flat=.45))
for sg in(1,-1):
 for x,l,r in((JX-22,.036,.0068),(JX+2,.012,.004),(JX-60,.012,.006),(JX-88,.014,.007),(JX-118,.014,.008),(JX-150,.012,.008)):rig(lambda:thorn(M,S,(sg*W(x)*.74,yp(mouth(x))-.002,zx(x)),(sg*.05,-1,-.10),l,r,'Head','tooth',5))
 for x,l,r in((JX-34,.030,.0060),(JX-14,.010,.0035),(JX-74,.011,.006),(JX-104,.012,.007),(JX-136,.011,.007)):rig(lambda:thorn(M,S,(sg*W(x)*.66,yp(mouth(x))+.001,zx(x)),(sg*.05,1,-.08),l,r,'Jaw','tooth',5))
 # eye, ear, whiskers
 ex,ey=637-22,150-30;rig(lambda:ball(M,S,(sg*(W(ex)*.80),yp(ey),zx(ex)+.004),(.0125,.0135,.0135),'Head','eye',10,8));ax,ay=282-22,165-30;rig(lambda:ball(M,S,(sg*(W(ax)*.83),yp(ay)+.004,zx(ax)),(.016,.034,.027),'Head','ear',10,7))
 for i in range(9):y=230+18*(i%3)-30;x=770+26*(i//3)-22;rig(lambda:thorn(M,S,(sg*W(x)*.92,yp(y),zx(x)),(sg*1,-.12-.16*(i%3)+.1,-.15-.3*(2-i//3)),R.uniform(.12,.19),.0020,'Head','hair',3,(0,-.16,-.2)))
# ---- legs: each piece beside the body, so that no two of them lie in one place
def piece(n,at_,fn):M.bone(n);[b for b in M.B if b[0]==n][0][2]=list(map(float,at_));T=np.eye(4);T[:3,3]=at_;rig(lambda:fn(T))
def limb(M,S,C,r,bone,key,sides,at=None,u=(1,0)):# a tube with round ends: its skin faces outward at the ends as well, and is not pinched there
 tube(M,S,C,r,bone,key,sides,at=at,u=u);z=np.array(C,float)[:,2];k=len(z);sl=np.gradient(np.asarray(r,float),z);o=sides+1;M.N[-1]=np.asarray(M.N[-1],float).reshape(k,o,3).copy();n=M.N[-1];n[...,2]-=np.clip(sl,-6,6)[:,None];n[0]=[0,0,-1];n[-1]=[0,0,1];n/=np.linalg.norm(n,axis=-1,keepdims=True);M.N[-1]=n.reshape(-1,3)
S.at['leg']=(300,180,640,330)
for n in('l0','l1','r0','r1'):
 k=1 if n[0]=='l' else -1;h1=n[1]=='1';g=1.14 if h1 else 1.;x0=k*(.55 if h1 else .95);z0=-1.0 if h1 else .2
 piece(n+'a',(x0,0,z0),lambda T:limb(M,S,[[0,0,-.092],[0,0,-.080],[0,0,-.05],[0,0,.0],[0,.0,.10*g],[0,0,.20*g],[0,0,.245*g],[0,0,.268*g],[0,0,.276*g]],np.array([.001,.034,.066,.088,.098,.078,.056,.028,.001])*g,n+'a','leg',10,at=T,u=(1,0)));piece(n+'b',(x0,.35,z0),lambda T:limb(M,S,[[0,0,-.070],[0,0,-.060],[0,0,-.036],[0,0,0],[0,0,.10*g],[0,0,.20*g],[0,0,.240*g],[0,0,.258*g],[0,0,.264*g]],np.array([.001,.028,.052,.068,.060,.048,.036,.018,.001])*g,n+'b','leg',9,at=T,u=(1,0)))
 piece(n+'c',(x0,.7,z0),lambda T:loft(M,S,'paw',mP,n+'c',.27*g,.21*g,(.19,.10),16,10,at=T@np.array([[1,0,0,0],[0,1,0,0],[0,0,1,-.05],[0,0,0,1.]])))
# ---- as 9_pack.mjs wants it, two joints to a corner
W2=(W2+[None]*len(M.P))[:len(M.P)];P,N,U,J,I=[np.concatenate(q) for q in(M.P,M.N,M.U,M.J,M.I)];J4=np.zeros((len(P),4),int);J4[:,0]=J;w=np.zeros((len(P),4));w[:,0]=1;o=0
for q,e in zip(M.P,W2):
 if e is not None:J4[o:o+len(q),1]=e[0];w[o:o+len(q),1]=e[1];w[o:o+len(q),0]=1-e[1]
 o+=len(q)
for k,a,t in(('p',P,'f4'),('n',N,'f4'),('uv',U,'f4'),('i',I,'u4'),('j',J4,'u1'),('w',w,'f4')):np.asarray(a).astype(t).tofile(C+'low_'+k+'.bin')
json.dump({'bones':M.B,'kind':'otter','points':{},'height':.8,'length':3.4,'ball':[0,.4,-.3,2.6]},open(C+'rest.json','w'));np.savez(C+'low.npz',p=P.astype('f4'),n=N.astype('f4'),uv=U.astype('f4'),i=I,j=J);S.save(C+'otter');print('bones',len(M.B),'triangles',len(I),'corners',len(P))
