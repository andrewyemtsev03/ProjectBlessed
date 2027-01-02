# THE GREEN MANTIS, by hand: 3.8 m high, 4 m long, and dressed as what she stands in. Her legs are reed stems with their knots and dry leaves, her two feelers are the plumes of reeds, her wing covers long green blades with a browned edge. Body out of two painted plates (ref/limbs.png, ref/body.png), plumes, leaves, thorns, head by hand.
#   python make.py C -> low_*.bin rest.json low.npz mantis_*.png     then FOE_DIR=world/foes node ../shore-foes/9_pack.mjs C 6000
# EVERY PIECE HAS ITS JOINT AT 0; all bones rest at 0 under `root`: js/mantis.js puts each where it belongs. Ahead is +z, its left +x. Body; Belly, CoverL/R run backwards along -z; Neck, Coxa, Femur, Tibia (L/R), Stalk, Plume (L/R), thigh, shin, foot (l0 l1 r0 r1: front, hind) run along +z; Head looks along +z
import sys,os,numpy as np;from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(H));from plates import *
C=sys.argv[1]+'/';os.makedirs(C,exist_ok=True);M=Body();S=Sheet(2048,1664);R=np.random.RandomState(9);A,B=H+'/ref/limbs.png',H+'/ref/body.png';TH=.72
def lay(n,f,box,x,y,scale=1.,rough=.5,thorns=0,bump=1.,tone=1.):
 c,m=part(f,box,'blue',thorns);k=(int(c.shape[1]*scale),int(c.shape[0]*scale));c=np.asarray(Image.fromarray((np.clip(c,0,1)*255).astype('u1')).resize(k,Image.LANCZOS)).astype(float)/255;m=np.asarray(Image.fromarray(m).resize(k));g=c.mean(-1,keepdims=True);S.lay(n,(c*.86+g*.14)*tone,x,y,rough,bump);return m
mF=lay('femur',A,(60,35,1470,395),0,0,.72,.46,19,tone=.80);mT=lay('tibia',A,(255,405,1180,630),1030,0,.72,.46,9,tone=.80);mC=lay('coxa',A,(100,630,1445,830),0,262,.72,.48,tone=.80);mL=lay('reed',A,(60,890,1480,985),0,410,1.,.62,tone=.86)
mW=lay('cover',B,(34,25,1505,310),0,510,1.,.60,5,.8,.80);mN=lay('neck',B,(62,345,1470,565),0,800,.9,.50,tone=.78);mB=lay('belly',B,(40,590,1505,1002),0,1002,.9,.52,tone=.78)
f=np.asarray(Image.open(B).convert('RGB')).astype(float)/255;S.lay('skin',f[690:850,120:420]*.78,1500,410,.46);S.lay('blade',f[95:160,160:900]*[.72,.80,.62],1290,700,.62);S.tile('straw',1290,780,512,64,(.40,.33,.17),(.56,.47,.27),.85);S.tile('dry',1290,850,512,64,(.34,.27,.13),(.46,.38,.20),.85);S.tile('thorn',1290,920,256,64,(.55,.36,.07),(.035,.022,.016),.34);S.tile('joint',1560,920,256,64,(.50,.42,.16),(.60,.50,.20),.45);S.tile('hook',1290,990,256,64,(.20,.11,.04),(.020,.014,.012),.25);S.tile('jaw',1560,990,256,64,(.10,.09,.03),(.20,.15,.05),.4)
h_,mH=part(H+'/ref/head.png',(0,0,1254,1254));h_=np.rot90(h_);mH=np.rot90(mH);k=(560,560);h_=np.asarray(Image.fromarray((h_*255).astype('u1')).resize(k,Image.LANCZOS)).astype(float)/255;mH=np.asarray(Image.fromarray(mH).resize(k));S.lay('head',(h_*.86+h_.mean(-1,keepdims=True)*.14)*.82,1440,1060,.36,.8);f=np.asarray(Image.open(H+'/ref/head.png').convert('RGB')).astype(float)/255;e=f[75:575,45:385];e=np.asarray(Image.fromarray((e*255).astype('u1')).resize((170,250),Image.LANCZOS)).astype(float)/255;S.lay('eye',e*.80,1840,400,.14,.5)
def at(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=(1,1,1)):
 cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz);Q=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]);m=np.eye(4);m[:3,:3]=Q*np.array(s);m[:3,3]=[x,y,z];return m
def blade(bone,p,d,l,w,droop=.5,key='blade',k=6,tw=0.):# one reed leaf: a strip that arches over
 p=np.array(p,float);d=un(np.array(d,float));down=np.array([0,-1.,0]);up=un(np.cross(np.cross(d,[0,1.,0]) if abs(d[1])<.97 else [1.,0,0],d));s=un(np.cross(d,up));P=[];q=p.copy();t=d.copy()
 for i in range(k):
  a=i/(k-1);ww=w*np.sin(np.pi*min(1,a*.86+.16))**.6*(1-a**6);S_=un(s+up*tw*a);P+=[q-S_*ww,q+un(np.cross(t,S_))*-.18*ww,q+S_*ww];t=un(t+down*droop*2.2/k*(.4+a));q=q+t*l/(k-1)
 P=np.array(P);n=np.zeros_like(P);I=[]
 for i in range(k-1):
  o=i*3;I+=[[o,o+1,o+3],[o+1,o+4,o+3],[o+1,o+2,o+4],[o+2,o+5,o+4]]
 I=np.array(I);c=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])
 for j in range(3):np.add.at(n,I[:,j],c)
 n=un(n);uv=S.uv(key,np.repeat(np.linspace(.04,.96,k),3),np.tile([.1,.5,.9],k));M.add(P,n,uv,I,bone);M.add(P-n*.004,-n,uv,I,bone)
# ---- the middle, the belly, the long neck shield
ball(M,S,(0,0,0),(.19,.22,.46),'Body','skin',14,10);ball(M,S,(0,.10,.28),(.15,.14,.22),'Body','skin',10,8)
bow=lambda t:(0,-.10*np.sin(np.pi*t)-.10*t);loft(M,S,'belly',mB,'Belly',1.95,.60,(.62,.80),30,16,bend=bow,back=True)
nk=lambda t:(0,.05*np.sin(np.pi*t));t,r=loft(M,S,'neck',mN[:,::-1].copy(),'Neck',1.62,.30,(.70,.72),30,12,bend=nk)
x,y,w,h=S.at['neck'];
for sg in(1,-1):
 for i in range(26):
  a=.06+.88*i/25;rr=np.interp(a,t,r);thorn(M,S,(sg*rr*.97,nk(a)[1],a*1.62),(sg,.25,.1),.035,.010,'Neck','joint',4)
# ---- covers: two long blades that lie over the belly like a roof
for s,sg in(('L',1),('R',-1)):
 loft(M,S,'cover',mW,'Cover'+s,2.28,.60,(.055,.03),26,10,bend=lambda t,sg=sg:(0,.10*np.sin(np.pi*t)-.14*t*t),back=True,at=at(sg*.13,0,0,0,sg*.035,-sg*.42))
 tube(M,S,[[sg*.06,.05,-.05],[sg*.07,.13,-.7],[sg*.07,.09,-1.4],[sg*.06,-.03,-2.15]],[.022,.018,.013,.004],'Cover'+s,'straw',6)
 for z,l,a in((-.35,.95,.5),(-.95,.85,.62),(-1.5,.70,.4)):blade('Cover'+s,(sg*.12,.10+.02*z,z),(sg*a,.30,-1),l,.032,.38,['straw','dry','blade'][int(R.randint(3))])
# ---- the small turning head: three-cornered, the eyes at its corners
loft(M,S,'head',mH,'Head',.66,.64,(.40,.34),34,16,at=at(0,.20,.13,np.pi/2))
for sg in(1,-1):ball(M,S,(0,0,0),(.088,.150,.128),'Head','eye',14,11,at=at(sg*.232,.052,.135,.05,0,-sg*.22)@at(0,0,0,0,0 if sg>0 else np.pi,0))
# ---- two feelers that are the plumes of a reed
for s,sg in(('L',1),('R',-1)):
 tube(M,S,[[0,0,0],[0,.01,.25],[0,0,.55]],[.021,.016,.014],'Stalk'+s,'straw',6);tube(M,S,[[0,0,0],[0,.01,.35],[0,-.03,.70],[0,-.12,.98]],[.014,.010,.007,.003],'Plume'+s,'straw',5)
 for i in range(120):
  a=i/119;z=.02+.90*a;f=i*2.4;l=.34*np.sin(np.pi*min(1,a*.80+.16))**.8*R.uniform(.75,1.15);d=np.array([np.cos(f)*.55,np.sin(f)*.45+.10,1.]);p=[0,np.interp(z,[0,.35,.7,.98],[0,.01,-.03,-.12]),z];c=np.array([np.cos(f)*.25,-.75,-.25]);d=un(d);ts=np.array([0,.3,.65,1.])[:,None];tube(M,S,np.array(p)+d*l*ts+c*l*ts**2,np.array([.004,.011,.013,.002]),'Plume'+s,'straw' if i%3 else 'dry',3,.7)
# ---- arms. The thorns stand in two rows on the inside of the long piece, and the sickle folds between them
for s,sg in(('L',1),('R',-1)):
 loft(M,S,'coxa',mC,'Coxa'+s,.88,.215,(.72,.72),20,12,side=1);ball(M,S,(0,0,0),(.070,.085,.06),'Coxa'+s,'joint',9,7)
 LF=1.30;t,r=loft(M,S,'femur',mF,'Femur'+s,LF,.33,(.46,.46),30,14,side=1,line=True);ball(M,S,(0,0,.02),(.06,.078,.06),'Femur'+s,'joint',9,7)
 for i,a in enumerate(np.linspace(.17,.90,11)):
  rr=np.interp(a,t,r);l=[.11,.20,.10,.27,.15,.11,.23,.12,.22,.11,.17][i]
  for k in(1,-1):thorn(M,S,(k*rr*.24,-rr*.86+.005,a*LF),(k*.28,-1,.10),l*(1 if k>0 else .7),.021+.05*l,'Femur'+s,'thorn',6,(0,.05,.22))
 t,r=loft(M,S,'tibia',mT,'Tibia'+s,.84,.15,(.66,.66),22,10,side=1,bend=lambda t:(0,.10*np.sin(np.pi*t*.95)));ball(M,S,(0,0,0),(.055,.062,.06),'Tibia'+s,'joint',8,6)
 tube(M,S,[[0,.02,.78],[0,.01,.90],[0,-.05,1.02],[0,-.16,1.09],[0,-.27,1.09]],[.050,.046,.034,.020,.003],'Tibia'+s,'hook',8)
 for a in np.linspace(.16,.93,15):thorn(M,S,(0,-np.interp(a,t,r)*.85+.10*np.sin(np.pi*a*.95),a*.84),(0,-1,.35),.055,.010,'Tibia'+s,'hook',4)
# ---- four legs: reeds, with knots, and dry leaves that hang from them
cut=int(mL.shape[1]*.62);X,Y,W,h=S.at['reed'];S.at['reed_a']=(X,Y,cut,h)
for n in('l0','l1','r0','r1'):
 k=0 if n[1]=='0' else 1;a,b=(1.42,1.86) if k==0 else (1.58,2.02);loft(M,S,'reed_a',mL[:,:cut],n+'thigh',a,.155,(1,1),26,8,side=1);loft(M,S,'reed',mL,n+'shin',b,.120,(1,1),34,7,side=1);ball(M,S,(0,0,0),(.052,.056,.05),n+'thigh','joint',8,6);ball(M,S,(0,0,0),(.044,.044,.045),n+'shin','joint',8,6)
 tube(M,S,[[0,0,0],[0,.02,.16],[0,0,.40]],[.024,.018,.007],n+'foot','joint',5);[thorn(M,S,(sg*.005,0,.37),(sg*.6,-.25,1),.10,.009,n+'foot','hook',4) for sg in(1,-1)]
 for z,l in((.52,.60),(1.04,.75)):sg=R.choice([1,-1]);blade(n+'thigh',(0,.03,z),(sg*.7,.55,.75),l,.026,.55,'straw' if R.rand()<.6 else 'blade',6,.3)
 for z,l in((.30,.55),(.68,.80),(1.22,.62)):sg=R.choice([1,-1]);blade(n+'shin',(0,.02,z),(sg*.8,R.uniform(.3,.9),-.55),l,.027,.30,'dry' if R.rand()<.6 else 'straw',6,.3)
M.save(C,'mantis',S,3.8,4.0,[0,1.9,0,3.4])
