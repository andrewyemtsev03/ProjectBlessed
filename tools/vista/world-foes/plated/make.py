# THE PLATED ONE, by hand: a millipede 8 m long. Forty rings: under each plate a pale soft body, and a dark domed plate as thick as a finger that can lift, tilt and break off by itself; two legs to each side of every ring. Head and two feelers. The paint is cut out of ref/parts.png.
#   python make.py C -> low_*.bin rest.json low.npz plated_*.png     then FOE_DIR=world/foes node ../shore-foes/9_pack.mjs C 7000
# It rests laid out straight, ring i at z=-.2 i, its middle line at y 0; js/plated.js puts every joint where it belongs. Ahead is +z, its left +x. THE CARD BENDS NO MORE THAN 128 JOINTS (gpu/bend.js), so only every second ring has joints for its legs (L0l L0r L2l ..), and the legs of the ring between go half with each neighbour. K0..K39 the soft body (0 behind the head), T0.. the plates: their 0 is the middle line of the body; L..: 0 is their hip; Head; Fl0 Fl1 Fr0 Fr1 the feelers
import sys,os,numpy as np;from scipy import ndimage as nd;from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(H));from plates import *
C=sys.argv[1]+'/';os.makedirs(C,exist_ok=True);M=Body();S=Sheet(2048,1480);R=np.random.RandomState(20);f=H+'/ref/parts.png';N=40
size=lambda i:float(np.interp(i,[0,1,4,30,36,39],[.80,.88,1,1,.80,.50]))# how thick it is there: the same row stands in js/plated-rules.js (THICK)
grade=lambda c,g,s=1.:np.clip((c*s+(c@[.3,.59,.11])[...,None]*(1-s))*g,0,1)
pl,mp=part(f,(20,30,835,490),'magenta');h,w=mp.shape
# the plate laid flat: every column from its front edge to its rim
xs,a,b=edges(mp,800,3);v=np.linspace(0,1,300)[:,None];flat=np.stack([nd.map_coordinates(pl[...,k],[a+5+(b-a-9)*v,np.broadcast_to(xs,(300,800))],order=1) for k in range(3)],-1)
mud=nd.gaussian_filter(R.normal(size=(300,800)),9);mud=np.clip(mud/mud.std()-.9,0,1)[...,None]
for k,(g,s,fl,m) in enumerate((((.50,.41,.33),1.15,1,.10),((.62,.48,.36),1.25,-1,.0),((.42,.36,.30),1.0,1,.35))):c=grade(flat[:,::fl],np.array(g),s);c=c*(1-mud*m)+np.array([.25,.20,.13])*mud*m;S.lay('p%d'%k,c,0 if k<2 else 810,310*(k%2),.40+.35*mud[...,0]*m*2+.25*np.clip(v*6-5,0,1),1.1)
sk=np.asarray(Image.open(f).convert('RGB')).astype(float)[585:970,130:520]/255;S.lay('skin',grade(sk,np.array([.86,.74,.60])),0,620,.62,1.1)
S.tile('under',400,620,256,128,(.10,.070,.045),(.17,.12,.08),.75);S.tile('feeler',400,760,256,64,(.19,.065,.035),(.10,.035,.02),.40);S.tile('black',400,830,64,64,(.012,.011,.010),(.02,.018,.015),.12);S.tile('jaw',400,900,256,64,(.13,.05,.03),(.06,.03,.02),.35)
hd,mh=part(f,(920,10,1410,535),'magenta');hd,mh=np.rot90(hd,-1),np.rot90(mh,-1);S.lay('head',grade(hd,np.array([.56,.43,.33]),1.15),670,620,.36,1.)
lg,ml=part(f,(605,620,1495,970),'magenta',7);S.lay('leg',grade(lg,np.array([.62,.34,.25]),1.05),0,1110,.36,1.)
AX,AY=.37,.335# half as wide and as high as the plates stand from the middle line
def shell(i):
 s=size(i);n=15;key='p%d'%[0,1,2,0,2,1,0,1][i%8];fl=-1 if (i//3)%2 else 1;th=np.linspace(-1,1,n)*2.12;j1,j2=R.uniform(-.006,.006,2)
 # along it: front edge under the plate before it, the swell, the rim that stands out, and back underneath
 Z=np.array([.150,.118,.030,-.060,-.112,-.128,-.118,-.02,.12]);q=np.array([.900,.955,.985,1.000,1.040,1.010,.945,.930,.870]);V_=np.array([0,.10,.38,.68,.90,.995,1,1,1]);P,U=[],[]
 for z,r,v_ in zip(Z,q,V_):
  e=.030*np.cos(th*.74)*(1 if z>0 else .3);edge=1+.03*np.clip(np.abs(th)-1.7,0,1);P.append(np.stack([np.sin(th)*AX*r*edge*s,np.cos(th)*AY*r*s*(1+j1),z*s**.5+e*0-.018*np.abs(np.sin(th))*(z<0)],-1));U.append(S.uv(key,.5+fl*(th/2.12)*.485,np.full(n,v_)))
 P=np.array(P);U=np.array(U);U[6:]=np.stack([S.uv('under',(th+2.2)/4.4,np.full(n,k/2)) for k in range(3)]);m=len(Z);G=np.gradient(P,axis=0);A=np.gradient(P,axis=1);Nn=un(np.cross(A,G));out=un(P*[1,1,0]);out=np.where((np.arange(m)<6)[:,None,None],out,-out);Nn*=np.sign((Nn*out).sum(-1,keepdims=True)+1e-9)
 Nn[5]=un(out[5]*.3+[0,0,-1]);J=(np.arange(m-1)[:,None]*n+np.arange(n-1)).ravel();M.add(P.reshape(-1,3),Nn.reshape(-1,3),U.reshape(-1,2),np.r_[np.c_[J,J+1,J+n],np.c_[J+1,J+n+1,J+n]],'T%d'%i)
def soft(i):
 s=size(i);n=12;t=np.linspace(0,2*np.pi,n+1);P,U,Q=[],[],[]
 for z,r in((.13,.80),(.055,.87),(0,.84),(-.055,.87),(-.13,.80)):lo=np.where(np.cos(t)<0,.84,1);P.append(np.stack([np.sin(t)*AX*r*s,np.cos(t)*AY*r*s*lo,np.full(n+1,z)],-1));Q.append(un(np.stack([np.sin(t)/AX,np.cos(t)/AY,0*t+ (z*3)],-1)));U.append(S.uv('skin',np.abs((t/np.pi+i*.31)%2-1),np.full(n+1,(z+.13)/.26)))
 J=(np.arange(4)[:,None]*(n+1)+np.arange(n)).ravel();M.add(np.reshape(P,(-1,3)),np.reshape(Q,(-1,3)),np.reshape(U,(-1,2)),np.r_[np.c_[J,J+1,J+n+1],np.c_[J+1,J+n+2,J+n+1]],'K%d'%i)
for i in range(N):
 soft(i);shell(i)
 for k,sd in((1,'l'),(-1,'r')):
  for z in(-.050,.050):
   s=size(i)**.7;t=R.uniform(-.12,.12);L=R.uniform(.47,.52)*s;a=.50+R.uniform(-.09,.09);ca,sa=np.cos(a),np.sin(a);# its z runs out sideways and down
   T=np.array([[0,0,1,0],[0,1,0,0],[-1,0,0,0],[0,0,0,1.]]);D=np.array([[ca,sa,0,0],[-sa,ca,0,0],[0,0,1,0],[0,0,0,1.]]);Y=np.array([[np.cos(t),0,np.sin(t),0],[0,1,0,0],[-np.sin(t),0,np.cos(t),z],[0,0,0,1.]]);F=np.diag([k,1,1,1.])
   loft(M,S,'leg',ml,'L%d%s'%(i,sd),L,None,(1,1),9,5,side=1,line=True,bend=lambda t:(0,.115*s*np.sin(np.pi*min(1,t*1.05))**.9 if t<.95 else 0),at=F@Y@D@T)
# ---- the head: a heavy helmet with a collar; eyes that are only black beads; soft jaws under it, no fangs
loft(M,S,'head',mh,'Head',.56,.60,(.92,.86),20,18,at=np.array([[1,0,0,0],[0,1,0,0],[0,0,1,-.14],[0,0,0,1.]]))
for k in(1,-1):
 for dx,dy,dz,r in((.222,.095,.215,.024),(.236,.060,.185,.022),(.205,.130,.190,.022),(.226,.100,.160,.021),(.200,.120,.240,.019)):ball(M,S,(k*dx,dy,dz),(r,r,r),'Head','black',7,5)
 ball(M,S,(k*.085,-.175,.235),(.085,.070,.120),'Head','jaw',9,6);thorn(M,S,(k*.17,-.12,.16),(k*.25,-.75,.75),.15,.036,'Head','jaw',5,(-.4*k,0,0))
 n='Fl' if k>0 else 'Fr'
 for j,(L,r0,r1) in enumerate(((.36,.030,.024),(.38,.024,.013))):t=np.linspace(0,1,13);tube(M,S,np.stack([0*t,.05*np.sin(t*np.pi),t*L],-1),(r0+(r1-r0)*t)*np.where(np.arange(13)%3==0,.72,1.08)*np.r_[np.ones(12),.3 if j else 1],n+str(j),'feeler',6)
ball(M,S,(0,-.02,-.06),(.15,.13,.13),'K39','under',10,7)
M.save(C,'plated',S,.9,8,[0,.8,-3.5,9])
# laid out straight, and the legs between two joints shared by both
import re;rd=lambda k,t,c:np.fromfile(C+'low_'+k+'.bin',t).reshape(-1,c);p,j=rd('p','f4',3).copy(),rd('j','u1',4);rest=json.load(open(C+'rest.json'));old=[b[0] for b in rest['bones']];hip=lambda i,s:np.array([(1 if s=='l' else -1)*.215*size(i),-.10*size(i)-.02,-.2*i]);new=[n for n in old if not(n[0]=='L' and int(n[1:-1])%2)];where={n:(hip(int(n[1:-1]),n[-1]) if n[0]=='L' else np.array([0,0,-.2*int(n[1:])]) if n[0] in 'KT' else np.array([0,0,.24]) if n=='Head' else np.array([(.13 if n[1]=='l' else -.13),.06,.59+.35*int(n[2])]) if n[0]=='F' else np.zeros(3)) for n in new}
J=np.zeros((len(p),4),'u1');W=np.zeros((len(p),4),'f4')
for k,n in enumerate(old):
 m=j[:,0]==k
 if n[0]=='L' and int(n[1:-1])%2:i=int(n[1:-1]);p[m]+=hip(i,n[-1]);a=new.index('L%d%s'%(i-1,n[-1]));b=new.index('L%d%s'%(min(i+1,38),n[-1]));J[m,0]=a;J[m,1]=b;W[m,0]=W[m,1]=.5
 else:p[m]+=where[n];J[m,0]=new.index(n);W[m,0]=1
rest['bones']=[[n,'root' if n!='root' else None,[float(v) for v in where[n]]] for n in new];assert len(new)<=128,len(new)
p.astype('f4').tofile(C+'low_p.bin');J.tofile(C+'low_j.bin');W.tofile(C+'low_w.bin');json.dump(rest,open(C+'rest.json','w'));print('joints',len(new))
