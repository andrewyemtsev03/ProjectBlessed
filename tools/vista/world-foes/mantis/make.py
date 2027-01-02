# THE GREEN MANTIS, by hand: 3.8 m high, 4 m long, AND MADE OF THE MARSH: old straw, as the real reeds of the Slow Water are (tools/vista/green/reeds.py: its colours are taken over here). Forearms and wing cases are bundles of dry stems with dry heads, a mane of whole reeds stands round her neck and hides her head, every knee carries one on. GREEN IS ONLY WHAT SHE SHOWS WHEN SHE OPENS: the inside of her forearms and the two wings under the cases, each with a dark eye.
#   plates (ref/): limbs_dry, body_dry, head_dry, flash. The green ones of her first body (limbs, body, head) are kept, nothing reads them
#   python make.py C -> low_*.bin rest.json low.npz mantis_*.png     then FOE_DIR=world/foes PIECES=1 node ../shore-foes/9_pack.mjs C 8000
# EVERY PIECE HAS ITS JOINT AT 0; all bones rest at 0 under `root`: js/mantis.js puts each where it belongs. Ahead is +z, its left +x. Body; Belly, CoverL/R, WingL/R run backwards along -z; Neck, Coxa, Femur, Tibia (L/R), Stalk, Plume (L/R), thigh, shin, foot (l0 l1 r0 r1: front, hind) run along +z; Head looks along +z
import sys,os,numpy as np;from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(H));from plates import *
C=sys.argv[1]+'/';os.makedirs(C,exist_ok=True);M=Body();S=Sheet(2048,1664);R=np.random.RandomState(9);A,B,G=[H+'/ref/'+n+'.png' for n in('limbs_dry','body_dry','flash')]
STRAW=np.array([.60,.515,.33]);OLD=np.array([.52,.44,.285]);DARK=np.array([.36,.28,.165])
def dry(c,to=STRAW,k=.55,gain=1.):# the paint keeps its light and dark, its colour goes over to the straw of the marsh
 g=c@[.3,.59,.11];g=g/np.median(g)*(to@[.3,.59,.11])*gain;return np.clip((c/np.maximum(c@[.3,.59,.11],.02)[...,None])*(1-k)*g[...,None]+to/(to@[.3,.59,.11])*k*g[...,None],0,1)
def rz(c,k):return np.asarray(Image.fromarray((np.clip(c,0,1)*255).astype('u1')).resize(k,Image.LANCZOS)).astype(float)/255
def lay(n,f,box,x,y,scale=1.,rough=.8,thorns=0,bump=1.,to=STRAW,gain=1.,green=None):
 c,m=part(f,box,'blue',thorns);k=(int(c.shape[1]*scale),int(c.shape[0]*scale));c=rz(c,k);m=np.asarray(Image.fromarray(m).resize(k));c=c*green if green is not None else dry(c,to,gain=gain);S.lay(n,c,x,y,rough,bump);return m
mF=lay('femur',A,(60,35,1470,395),0,0,.72,.8,19,1.5,gain=.92);mT=lay('tibia',A,(255,405,1180,630),1030,0,.72,.75,9,1.4,OLD,.74);mC=lay('coxa',A,(100,630,1445,830),0,262,.72,.8,0,1.4,gain=.9);mL=lay('reed',A,(60,888,1480,985),0,410,1.,.8,0,1.3,gain=.80)
mW=lay('cover',B,(34,22,1505,310),0,510,1.,.85,5,1.5,gain=.95);mN=lay('neck',B,(62,345,1470,565),0,800,.9,.8,0,1.4,OLD,1.05);mB=lay('belly',B,(40,590,1505,1002),0,1002,.9,.85,0,1.4,OLD)
mG=lay('wing',G,(20,95,1516,572),0,1376,.50,.42,0,1.,green=np.array([.85,.80,.8]));mI=lay('inner',G,(30,632,1516,922),752,1376,.46,.30,0,1.,green=np.array([.85,.80,.8]))
f=np.asarray(Image.open(B).convert('RGB')).astype(float)/255;S.lay('skin',dry(f[690:850,120:420],OLD,gain=.8),1500,410,.85,1.3);S.lay('blade',dry(f[95:160,160:900],STRAW,gain=1.05),1290,700,.85);S.tile('straw',1290,780,512,64,(.55,.455,.275),(.70,.60,.385),.9);S.tile('dry',1290,850,512,64,(.44,.355,.215),(.58,.475,.30),.9);S.tile('thorn',1290,920,256,64,(.50,.36,.17),(.06,.042,.03),.5);S.tile('joint',1560,920,256,64,(.13,.17,.06),(.20,.24,.09),.6);S.tile('hook',1290,990,256,64,(.24,.155,.08),(.026,.02,.016),.35);S.tile('head_',1560,990,256,64,(.47,.385,.25),(.68,.58,.41),.95);S.tile('tie',1840,920,128,64,(.27,.215,.13),(.38,.305,.19),.95);S.tile('mud',1840,990,128,64,(.22,.175,.11),(.42,.34,.21),.95)
h_,mH=part(H+'/ref/head_dry.png',(0,0,1254,1254));h_=np.rot90(h_);mH=np.rot90(mH);k=(560,560);h_=rz(h_,k);mH=np.asarray(Image.fromarray(mH).resize(k));S.lay('head',dry(h_,OLD,.4),1440,1060,.75,1.1);f=np.asarray(Image.open(H+'/ref/head_dry.png').convert('RGB')).astype(float)/255;S.lay('eye',rz(f[75:575,45:385],(170,250))*.62,1840,400,.30,.5)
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
def plume(bone,p,d,l,n=11,side=None):# a dry head: wisps that leave one rib, go over and hang to one side, as the wind has combed them
 p=np.array(p,float);d=un(np.array(d,float));side=un(np.array(side if side is not None else [R.uniform(-1,1),R.uniform(-.2,.4),R.uniform(-1,1)],float));side=un(side-d*(side@d));t=np.linspace(0,1,5)[:,None];rib=p+d*l*t*(1-.28*t)+side*l*.50*t**2.2;tube(M,S,rib,np.array([.011,.014,.014,.010,.002]),bone,'head_',4)
 for i in range(n):
  a=.04+.86*i/(n-1);q=np.array([np.interp(a,t[:,0],rib[:,j]) for j in range(3)]);f=i*2.4;o=un(np.cross(d,side))*np.cos(f)+(side*.6+d*.1)*np.sin(f);w=l*(.42-.22*a)*R.uniform(.75,1.2);v=np.array([0,.35,.72,1.])[:,None];tube(M,S,q+(d*.72+o*.42)*w*v+(side*.55-d*.25)*w*v**2,np.array([.006,.017,.014,.002])*(l/.45),bone,'head_',3,.55)
def stem(bone,p,d,l,r=.014,head=.42,bend=.06,leaves=1,side=None,key='straw'):# one whole reed that has grown on her
 p=np.array(p,float);d=un(np.array(d,float));s_=un(np.cross(d,[R.uniform(-1,1),R.uniform(-1,1),.3]));t=np.linspace(0,1,4)[:,None];c=p+d*l*t+s_*l*bend*t**2;tube(M,S,c,np.array([1.15,1.,.85,.6])*r,bone,key,4)
 for i in range(leaves):a=R.uniform(.25,.8);q=p+d*l*a+s_*l*bend*a*a;blade(bone,q,un(d*.9+np.array([R.uniform(-1,1),R.uniform(-.5,1),R.uniform(-1,1)])*.8),R.uniform(.35,.65),R.uniform(.018,.028),.5,['straw','blade','dry'][int(R.randint(3))],5,.3)
 if head:plume(bone,c[-1]-d*.02,c[-1]-c[-2],head,side=side)
# ---- the middle, the belly, the long neck shield
ball(M,S,(0,0,0),(.19,.22,.46),'Body','skin',14,10);ball(M,S,(0,.10,.28),(.15,.14,.22),'Body','skin',10,8)
bow=lambda t:(0,-.10*np.sin(np.pi*t)-.10*t);loft(M,S,'belly',mB,'Belly',1.95,.70,(.66,.86),30,16,bend=bow,back=True)
nk=lambda t:(0,.05*np.sin(np.pi*t));t,r=loft(M,S,'neck',mN[:,::-1].copy(),'Neck',1.62,.34,(.70,.74),30,12,bend=nk)
x,y,w,h=S.at['neck'];
for sg in(1,-1):
 for i in range(26):
  a=.06+.88*i/25;rr=np.interp(a,t,r);thorn(M,S,(sg*rr*.97,nk(a)[1],a*1.62),(sg,.25,.1),.035,.010,'Neck','thorn',4)
# ---- covers: two long blades that lie over the belly like a roof
for s,sg in(('L',1),('R',-1)):
 loft(M,S,'cover',mW,'Cover'+s,2.28,.66,(.075,.04),26,10,bend=lambda t,sg=sg:(0,.10*np.sin(np.pi*t)-.14*t*t),back=True,at=at(sg*.13,0,0,0,sg*.035,-sg*.42))
 tube(M,S,[[sg*.06,.05,-.05],[sg*.07,.13,-.7],[sg*.07,.09,-1.4],[sg*.06,-.03,-2.15]],[.022,.018,.013,.004],'Cover'+s,'straw',6)
 for z,l,a in((-.35,.95,.5),(-.95,.85,.62),(-1.5,.70,.4)):blade('Cover'+s,(sg*.12,.10+.02*z,z),(sg*a,.30,-1),l,.030,.38,['straw','dry','blade'][int(R.randint(3))])
 # a wing case is a sheaf: stems along it, two cords of husk round it, and the heads stand out behind
 for i,(x,z0,l,hd) in enumerate(((.02,-.10,1.95,.46),(.10,-.25,1.55,.36),(.18,-.05,1.35,0),(.25,-.30,1.55,.40),(.31,-.45,.95,.30),(.06,-.55,1.60,.42))):stem('Cover'+s,(sg*x,.135-.35*x*.5,z0),(sg*(.05*(i-2)),.02+.02*(i%3),-1),l,.017-.002*(i%3),hd,.05,1,(sg*.5,-.6,-.2),['straw','dry','straw'][i%3])
 for z,w in((-.50,.30),(-1.25,.27)):tube(M,S,[[sg*(.13+w*np.cos(a)*.98),.03+.02*z*.5+np.sin(a)*.14-abs(np.cos(a))*.05*sg*np.sign(np.cos(a))*sg,z+.02*np.sin(a*3)] for a in np.linspace(-.35,np.pi+.35,11)],.017,'Cover'+s,'tie',4)
 # and under it, folded away, the one green thing
 loft(M,S,'wing',mG,'Wing'+s,2.05,.98,(.020,.012),22,8,bend=lambda t:(0,.16*np.sin(np.pi*t)-.05*t),back=True,at=at(sg*.10,0,0,0,0,0,(sg,1,1)))
# ---- the small turning head: three-cornered, the eyes at its corners
loft(M,S,'head',mH,'Head',.66,.64,(.40,.34),34,16,at=at(0,.20,.13,np.pi/2))
for sg in(1,-1):ball(M,S,(0,0,0),(.088,.150,.128),'Head','eye',14,11,at=at(sg*.232,.052,.135,.05,0,-sg*.22)@at(0,0,0,0,0 if sg>0 else np.pi,0))
# ---- her mane: whole reeds that grow out of the shield and stand up past her head
for i,(a,z,l,o,hd) in enumerate(((.5,.30,1.70,.10,.46),(-.6,.42,1.50,.12,.42),(1.35,.62,1.45,.20,.44),(-1.45,.55,1.62,.18,.50),(2.3,.35,1.75,.10,.40),(-2.4,.50,1.58,.12,.46),(.1,.75,1.18,.16,.36),(3.0,.80,1.22,.10,.40),(1.9,.95,1.02,.26,.38),(-1.9,1.0,.98,.24,.34))):
 c,q=np.cos(a),np.sin(a);rr=.13;stem('Neck',(q*rr,.04+c*rr*.7,z),(q*o,c*o,1),l,.0165-.001*(i%4),hd,.07,2,(q,c,-.35),['straw','straw','dry'][i%3])
for z in(.34,.92):tube(M,S,[[np.sin(a)*(.165+.012*np.sin(3*a)),.045+np.cos(a)*.135,z+.018*np.sin(2*a)] for a in np.linspace(0,2*np.pi,15)],.016,'Neck','tie',4)
# ---- two feelers that are the plumes of a reed
for s,sg in(('L',1),('R',-1)):
 tube(M,S,[[0,0,0],[0,.01,.25],[0,0,.55]],[.021,.016,.014],'Stalk'+s,'straw',6);tube(M,S,[[0,0,0],[0,.01,.35],[0,-.03,.70],[0,-.12,.98]],[.014,.010,.007,.003],'Plume'+s,'straw',5)
 for i in range(84):
  a=i/83;z=.02+.90*a;f=i*2.4;l=.34*np.sin(np.pi*min(1,a*.80+.16))**.8*R.uniform(.75,1.15);d=np.array([np.cos(f)*.55,np.sin(f)*.45+.10,1.]);p=[0,np.interp(z,[0,.35,.7,.98],[0,.01,-.03,-.12]),z];c=np.array([np.cos(f)*.25,-.75,-.25]);d=un(d);ts=np.array([0,.3,.65,1.])[:,None];tube(M,S,np.array(p)+d*l*ts+c*l*ts**2,np.array([.004,.011,.013,.002]),'Plume'+s,'head_',3,.7)
# ---- arms. The thorns stand in two rows on the inside of the long piece, and the sickle folds between them
for s,sg in(('L',1),('R',-1)):
 loft(M,S,'coxa',mC,'Coxa'+s,.88,.25,(.78,.78),20,12,side=1);ball(M,S,(0,0,0),(.070,.085,.06),'Coxa'+s,'joint',9,7)
 LF=1.30;t,r=loft(M,S,'femur',mF,'Femur'+s,LF,.40,(.52,.52),30,14,side=1,line=True);ball(M,S,(0,0,.02),(.06,.078,.06),'Femur'+s,'joint',9,7)
 for i,a in enumerate(np.linspace(.17,.90,11)):
  rr=np.interp(a,t,r);l=[.11,.20,.10,.27,.15,.11,.23,.12,.22,.11,.17][i]
  for k in(1,-1):thorn(M,S,(k*rr*.24,-rr*.86+.005,a*LF),(k*.28,-1,.10),l*(1 if k>0 else .7),.021+.05*l,'Femur'+s,'thorn',6,(0,.05,.22))
 t,r=loft(M,S,'tibia',mT,'Tibia'+s,.84,.15,(.66,.66),22,10,side=1,bend=lambda t:(0,.10*np.sin(np.pi*t*.95)));ball(M,S,(0,0,.01),(.040,.046,.045),'Tibia'+s,'joint',8,6)
 tube(M,S,[[0,.02,.78],[0,.01,.90],[0,-.05,1.02],[0,-.16,1.09],[0,-.27,1.09]],[.050,.046,.034,.020,.003],'Tibia'+s,'hook',8)
 for a in np.linspace(.16,.93,15):thorn(M,S,(0,-np.interp(a,t,r)*.85+.10*np.sin(np.pi*a*.95),a*.84),(0,-1,.35),.055,.010,'Tibia'+s,'hook',4)
for s,sg in(('L',1),('R',-1)):
 # the forearm is a sheaf too: stems along its outer side, two cords, and the heads stand past her wrist. On its inside: green, with an eye
 for i,(y,z0,l,hd) in enumerate(((.13,.10,1.20,.44),(.06,.02,1.30,.34),(.00,.22,.86,0),(.16,.34,1.10,.38),(-.05,.12,.98,0),(.10,.50,.98,.30))):stem('Femur'+s,(sg*(.095-.25*abs(y-.03)),y,z0),(sg*.05*(i%3-.5),.03+.03*(i%2),1),l,.018-.002*(i%3),hd,.05,1,(sg*.6,.5,-.5),['straw','dry','straw'][i%3])
 for z,w in((.30,.175),(.86,.135)):tube(M,S,[[sg*np.cos(a)*w*.66,.01+np.sin(a)*w,z+.015*np.sin(a*2)] for a in np.linspace(-1.9,1.9,12)],.016,'Femur'+s,'tie',4)
 for i in range(5):a=i*2.4+.4;blade('Femur'+s,(sg*.05*np.cos(a),.07+.05*np.sin(a),[1.16,.95,.70,1.05,.50][i]),(np.cos(a)*.8,.55+.3*np.sin(a),[.7,.5,.4,-.2,.5][i]),[.75,.62,.60,.70,.52][i],.031,.75,['straw','blade','dry'][i%3],6,.3)
 stem('Tibia'+s,(sg*.02,.10,.72),(sg*.05,.10,-1),.80,.015,.36,.08,2,(sg*.5,.5,0));stem('Tibia'+s,(-sg*.02,.13,.50),(-sg*.10,.16,-1),.66,.012,.30,.10,1,(sg*.2,.7,0),'dry')
 for z in(.22,.46,.66):a=R.uniform(-1,1);blade('Tibia'+s,(0,.11,z),(a,.9,R.uniform(-.8,.3)),R.uniform(.35,.55),.026,.6,['straw','dry','blade'][int(R.randint(3))],5,.3)
 loft(M,S,'inner',mI,'Femur'+s,1.14,.285,(.10,.42),22,8,side=1,at=at(-sg*.085,.035,.07,0,0,0,(1 if sg<0 else -1,1,1)))
 for i,(y,z0,l) in enumerate(((.06,.05,.95),(-.02,.10,.70))):stem('Coxa'+s,(sg*(.085-.3*abs(y)),y,z0),(sg*.10,.02,1),l,.015,.30 if i==0 else 0,.05,1,(sg,.3,-.4))
# ---- four legs: reeds, with knots, and dry leaves that hang from them
cut=int(mL.shape[1]*.62);X,Y,W,h=S.at['reed'];S.at['reed_a']=(X,Y,cut,h)
for n in('l0','l1','r0','r1'):
 k=0 if n[1]=='0' else 1;a,b=(1.42,1.86) if k==0 else (1.58,2.02);loft(M,S,'reed_a',mL[:,:cut],n+'thigh',a,.155,(1,1),26,8,side=1);loft(M,S,'reed',mL,n+'shin',b,.120,(1,1),34,7,side=1);ball(M,S,(0,0,0),(.052,.056,.05),n+'thigh','joint',8,6);ball(M,S,(0,0,0),(.044,.044,.045),n+'shin','joint',8,6)
 tube(M,S,[[0,0,0],[0,.02,.16],[0,0,.40]],[.024,.018,.007],n+'foot','joint',5);[thorn(M,S,(sg*.005,0,.37),(sg*.6,-.25,1),.10,.009,n+'foot','hook',4) for sg in(1,-1)]
 for z,l in((.52,.60),(1.04,.75)):sg=R.choice([1,-1]);blade(n+'thigh',(0,.03,z),(sg*.7,.55,.75),l,.026,.55,'straw' if R.rand()<.6 else 'blade',6,.3)
 for z,l in((.30,.55),(.68,.80),(1.22,.62)):sg=R.choice([1,-1]);blade(n+'shin',(0,.02,z),(sg*.8,R.uniform(.3,.9),-.55),l,.027,.30,'dry' if R.rand()<.6 else 'straw',6,.3)
 # the reed goes on past the knee, and its foot is black with the mud it stands in
 sg=1 if n[0]=='l' else -1;stem(n+'shin',(0,.01,.25),(sg*.06,.03,-1),[.95,.75][k],.017,[.46,.40][k],.10,1,(sg,.3,.2));stem(n+'shin',(sg*.02,.03,.55),(-sg*.10,.08,-1),[.85,1.0][k],.013,[.34,.38][k],.10,1,(sg*.3,.6,.2),'dry')
 tube(M,S,[[0,0,b-.42],[0,0,b-.2],[0,0,b]],[.027,.032,.030],n+'shin','mud',7)
M.save(C,'mantis',S,3.8,4.0,[0,1.9,0,3.4])
