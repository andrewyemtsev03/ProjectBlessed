# The skin of the fire head: the same animal as the pale one, burnt. Takes the finished sheets of the ice head (face.py) and burns them: a crazed crust of charcoal over every scale, their thin rims gone to ash, flakes come off, ash in the folds, and a few long tears where the skin has split along the gaps between the scales.
#   python char.py head face coat out        head: head_shape.py, face: face.py, coat: compose.py  ->  out/{color,normal,mask}.png for the head, out/hide_{color,normal,arm}.png for the first twelve metres behind it
# As in face.py nothing is done on the cut up sheet: all of it happens on the skull itself, in metres (x to its side, y up, z out along the snout). mask: r how hot the bottom of a tear is, g the scorched skin beside it, b where a flake came off.
import sys,os,time
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.ndimage import gaussian_filter as GF,map_coordinates
from concurrent.futures import ThreadPoolExecutor as TP
Image.MAX_IMAGE_PIXELS=None;pool=TP(10);H,FA,CO,out=map(os.path.abspath,sys.argv[1:5]);what=sys.argv[5] if len(sys.argv)>5 else 'both';os.makedirs(out,exist_ok=True);ref=Path(__file__).parent/'ref';t0=time.time();say=lambda *a:print(f'{time.time()-t0:5.1f}s',*a,flush=True)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def many(f,n,k=20):return np.concatenate(list(pool.map(lambda j:f(slice(j[0],j[-1]+1)),np.array_split(np.arange(n),k))))
def look(a,k):return many(lambda j:map_coordinates(a,k[:,j],order=1,mode='grid-wrap',output='f4'),k.shape[1])
R=np.random.default_rng(8);N3=[GF(R.random((64,64,64)).astype('f4'),.7,mode='wrap') for _ in range(3)];N3=[(a-a.mean())/a.std() for a in N3]
def noise(p,size,i=0):# soft noise in space, about -2..2; size: metres of one swell
 return look(N3[i%3],((p/size+i*7.3)%64).T)
def ragged(p,i=0):# where a flake came off, and which way its edge falls (metres of height a metre)
 f=lambda q:noise(q,.150,i)*.62+noise(q,.052,i+1)*.34+noise(q,.020,i+2)*.16
 return f(p)
def stands_out(P,l,cell=.035):# how much lighter or darker a place was painted than what lies round it: that is what draws a scale, its dark gap and its worn edge
 lo=P.min(0)-4*cell;k=((P-lo)/cell).astype('f4');n=np.ceil(k.max(0)).astype(int)+5;i=np.ravel_multi_index(np.round(k).astype(int).T,n);a,b=[GF(np.bincount(i,w,n.prod()).reshape(n).astype('f4'),1.6) for w in(l,None)];return (l/np.maximum(look(a/np.maximum(b,1e-6),k.T),1e-4)).clip(.25,2.2)
def tile(name,px):# a painted sheet, made to go on into itself
 a=np.asarray(Image.open(ref/(name+'.png')).convert('RGB').resize((px,px),Image.LANCZOS)).astype('f4')/255;n=px;o=n//6;w=ss(0,1,np.arange(o)/o)[:,None,None]
 b=a[:n-o].copy();b[:o]=a[n-o:]*(1-w)+a[:o]*w;b=b.transpose(1,0,2);c=b[:n-o].copy();c[:o]=b[n-o:]*(1-w)+b[:o]*w;return c.transpose(1,0,2)
# THE CRUST: painted. what stands out, how it leans, its tone
a=tile('char',900);hh=a.mean(2);hh=hh/GF(hh,24,mode='wrap')-1;hh=hh.clip(-.75,.8);hs=float(hh.std());gy,gx=np.gradient(np.pad(GF(hh,.55,mode='wrap'),3,mode='wrap'));sl=np.stack([gx,gy],2)[3:-3,3:-3];sl*=.20/sl.std();CRUST=np.dstack([hh/hs,sl]).astype('f4')
# colours, as light: black crust, its burnt rims, ash, the dried skin under a flake, the flesh inside a tear
BLACK=np.array([.0255,.0245,.0240],'f4');GREY=np.array([.078,.0765,.075],'f4');ASH=np.array([.125,.123,.120],'f4');SKIN=np.array([.046,.0245,.0165],'f4');RAW=np.array([.070,.0150,.0090],'f4');HORN=np.array([.022,.0190,.0168],'f4')
def burn(C,D,G,ao,P,crust,lean,dry,up,big):
 """C: its tone as it was, D: how it leans, G: how it would without scales, ao: shade in the gaps, crust: stands out, lean: 3d lean of the crust, dry: 1 where there is hide, up: how far it looks up, big: how strong the crust is there. Gives tone, lean, shade, what is off"""
 l=C@np.array([.30,.55,.15],'f4');tilt=1-(D*G).sum(1);seam=ss(.74,.34,ao);n1=noise(P,.34);n2=noise(P,.11,1);n3=noise(P,.030,2)
 # what is left of the old colours: slate burns blacker than bone
 tone=BLACK*(.70+.60*ss(.02,.30,l)+.16*n2+.20*n1)[:,None]+HORN*(.42*ss(.10,.42,l)*ss(.9,-.6,n1))[:,None]
 tone*=(1+.26*crust.clip(-1.8,1.6)*big)[:,None]*(.26+.74*ss(.25,.85,ao))[:,None];tone*=(stands_out(P,l)**.85).clip(0,1.28)[:,None]
 # thin rims of the scales are burnt through: grey, broken
 rim=ss(.10,.30,tilt)*ss(.42,.66,ao)*ss(-.35,.75,n3+.5*n2);
 for x,y,z,r in((.47,.14,2.42,.27),(.29,.08,2.92,.17)):rim*=1-.80*np.exp(-(((np.abs(P[:,0])-x)**2+(P[:,1]-y)**2+(P[:,2]-z)**2)/(r*r))**2)# not the walls of the pits and the nostrils: they are steep, but no edges
 tone+=(GREY-tone)*(rim*.74)[:,None];tone+=(GREY-tone)*(ss(1.2,2.3,crust)*.14*big)[:,None]
 # flakes
 f=ragged(P);off=ss(1.02,1.16,f)*ss(.45,.75,ao);edge=ss(.90,1.02,f)*(1-ss(1.02,1.10,f))*ss(.45,.75,ao);tone+=(SKIN*(1+.30*n3+.22*crust)[:,None].clip(.3,2)-tone)*(off*.86)[:,None];tone+=(ASH*.62-tone)*(edge*ss(-.4,.8,n3)*.12)[:,None]
 e=.006;g=np.stack([(ragged(P+e*np.eye(3,dtype='f4')[k])-f)/e for k in range(3)],1);g-=(g*G).sum(1,keepdims=True)*G;band=ss(.94,1.04,f)*(1-ss(1.10,1.20,f));step=g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-5)*(band*.60*ss(.45,.75,ao))[:,None]# it sinks inward: the wall looks at the hole
 # ash: it lies in the folds and as a thin dust on what looks up
 lie=ss(-.55,.35,up);ash=seam*lie*ss(-.7,.9,n2+.6*n1+.2)*.62*(1-.8*ss(1.9,2.5,P[:,2]));dust=ss(.25,.95,up)*ss(-.2,1.5,n1+.5*n2+.35*n3)*.22*(1-.5*rim)+ss(-1.2,-2.4,crust)*.12*big*lie;ash=np.maximum(ash,dust)
 tone+=(ASH*(.78+.24*n3+.14*n2)[:,None].clip(.3,1.4)-tone)*(ash*.80)[:,None]
 D=unit(D+(lean*(.34*big*(1-.35*off))[:,None]+step)*dry[:,None]);D=unit(D*(1-.22*ash[:,None])+G*(.22*ash[:,None]));return tone,D,np.clip(ao*(1-.10*(crust<-1.2)*big),0,1),off,ash
def tears(cP,cao,G_,ways,seed,near=10,reach=.022,step=.0028):# ways: [from, to, widest (metres), how hot]. Each runs along the gaps between the scales, where the skin is thinnest, and frays into short side splits
 T=cKDTree(cP);d,j=T.query(cP,near,distance_upper_bound=reach,workers=-1);i=np.repeat(np.arange(len(cP)),near).reshape(-1,near);ok=(j<len(cP))&(d>0);R=np.random.default_rng(seed);r=R.random(len(cP)).astype('f4');r=.5+.5*noise(cP,.06,1).clip(-1,1);c=cao.clip(.05,1);i,j,d=i[ok],j[ok],d[ok];M=csr_matrix((d*(.12+1.5*((c[i]+c[j])/2)**2+.55*r[j]),(i,j)),shape=(len(cP),)*2);S=[]
 M=M.maximum(M.T).tocsr()
 def run(a,b,W,heat):
  D,pr=dijkstra(M,indices=a,return_predecessors=True,limit=.3+2.2*float(np.linalg.norm(cP[a]-cP[b])));k=[b]
  while k[-1]!=a and k[-1]>=0:k.append(pr[k[-1]])
  if k[-1]!=a:return None
  p=cP[k[::-1]].astype('f8');
  for _ in range(2):p[1:-1]=(p[:-2]+2*p[1:-1]+p[2:])/4
  L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];n=max(8,int(L[-1]/step));t=np.linspace(0,L[-1],n);q=np.stack([np.interp(t,L,p[:,m]) for m in range(3)],1);u=t/L[-1];z=np.interp(t,np.arange(0,L[-1]+.12,.045),R.random(len(np.arange(0,L[-1]+.12,.045))));z2=np.interp(t,np.arange(0,L[-1]+.4,.19),R.random(len(np.arange(0,L[-1]+.4,.19))))
  w=W*np.clip(np.sin(np.pi*u.clip(0,1)),0,1)**.55*(.30+.50*z+.75*z2**2);w*=np.where(z2<.16,.35,1);tg=np.gradient(q,axis=0);tg/=np.maximum(np.linalg.norm(tg,axis=1),1e-9)[:,None];S.append(np.c_[q,tg,np.maximum(w,.0006),heat*ss(.38,.80,z2*.75+z*.35)*ss(0,.12,u)*ss(1,.88,u)]);return k,L[-1]
 for a,b,W,heat in ways:
  o=run(T.query(a)[1],T.query(b)[1],W,heat)
  if not o:print('no way',a,b);continue
  k,L=o
  for _ in range(int(L/.16)):# side splits
   m=k[R.integers(len(k)//8,max(len(k)//8+1,len(k)*7//8))];v=R.normal(size=3);e=T.query(cP[m]+v/np.linalg.norm(v)*(.05+.11*R.random()))[1];e!=m and run(m,e,W*(.22+.25*R.random()),heat*.45)
 return np.concatenate(S).astype('f4')
def split(P,G,S):# for every place: how far from the nearest tear, in widths of it; which way out; how hot
 d,j=cKDTree(S[:,:3]).query(P,distance_upper_bound=.14,workers=-1);on=np.where(j<len(S))[0];q=S[j[on]];v=P[on]-q[:,:3];v-=(v*q[:,3:6]).sum(1,keepdims=True)*q[:,3:6];v-=(v*G[on]).sum(1,keepdims=True)*G[on];l=np.linalg.norm(v,axis=1);return on,l,v/np.maximum(l,1e-6)[:,None],q[:,6],q[:,7]
def open_(tone,D,G,ao,P,S,dry):
 on,l,v,w,h=split(P,G,S);k=dry[on];e=l/w;i=ss(1.12,.80,e)*k;deep=np.clip(1-e,0,1);n=noise(P[on],.024,1)
 lip=np.exp(-((l-w-.0045)/.0050)**2)*ss(.0012,.0045,w)*k;soot=np.exp(-np.maximum(l-w,0)/.040)*ss(.001,.006,w)*k
 t=tone[on];t*=(1-.55*soot*(1-i))[:,None];t+=(ASH*.80-t)*(lip*ss(-.6,.6,n)*.70)[:,None];t+=(RAW*(1-.60*deep)[:,None]*(1+.35*n)[:,None].clip(.2,2)-t)*i[:,None];tone[on]=t
 a=ao[on];a*=1-i*(.35+.50*deep);ao[on]=a;roll=np.where(l>w+.0045,1,-1)*lip*.75;D[on]=unit(D[on]*(1-.75*i)[:,None]+G[on]*(.75*i)[:,None]+v*(roll-i*ss(0,.35,e)*1.05)[:,None])
 heat=np.zeros(len(P),'f4');heat[on]=deep**.8*h*k*ss(.0015,.005,w);sc=np.zeros(len(P),'f4');sc[on]=soot;return tone,D,ao,heat,sc
# ------------------------------------------------------------------ THE HEAD
if what!='hide':
 q=np.load(FA+'/lay.npz');T,P,G,Tu,Tv,jaw,fang,fill=[q[k] for k in('T','P','G','Tu','Tv','jaw','fang','fill')];n=int(round(len(fill)**.5));pic=lambda k:np.asarray(Image.open(f'{FA}/{k}.png').convert('RGB')).reshape(-1,3)[T].astype('f4')/255;base,nm,arm=pool.map(pic,['base','normal','arm']);x=nm*2-1;D=unit(Tu*x[:,:1]+Tv*x[:,1:2]+G*np.maximum(x[:,2:],.05));C=base**2.2;ao,ro,wet=arm.T;say(len(P),'texels')
 k3=CRUST.shape[0];ME=1.25;w=np.abs(G)**5;w/=w.sum(1,keepdims=True);crust=np.zeros(len(P),'f4');lean=np.zeros((len(P),3),'f4')
 for ax,(u,v) in enumerate(((2,1),(2,0),(0,1))):
  k=np.stack([(P[:,v]/ME+.37*ax)*k3-.5,(P[:,u]/ME+.61*ax)*k3-.5]);c,lu,lv=[look(CRUST[:,:,m],k) for m in range(3)];crust+=c*w[:,ax];lean[:,u]-=lu*w[:,ax];lean[:,v]-=lv*w[:,ax]
 say('crust');dry=((1-ss(.25,.60,wet))*(fang<.004)).astype('f4');big=(.72+.28*noise(P,.27,2).clip(-1.5,1.5)).clip(.2,1.2)*np.where(P[:,1]<-.55,.62,1);tone,D2,a2,off,ash=burn(C,D,G,ao,P,crust,lean,dry,G[:,1],big.astype('f4'));say('burnt')
 # flesh: raw, dark red, hotter toward the throat, blackened along the lip; the old bone of the teeth, scorched at the root
 l=C@np.array([.30,.55,.15],'f4');dp=ss(2.4,.6,P[:,2]);n2=noise(P,.10,1);meat=C*np.array([.92,.56,.52],'f4')*(1-.35*dp)[:,None]*(1+.20*n2)[:,None].clip(.4,1.6);edge=ss(.95,.50,wet)*ss(.10,.5,wet);meat*=(1-.72*edge)[:,None]
 bone=C*np.array([1.0,.86,.66],'f4')*(.14+.80*ss(.02,.60,fang+.10*n2))[:,None];grainy=noise(P*np.array([1,.16,1],'f4'),.016,2);bone*=(1-.38*ss(.55,1.5,grainy))[:,None]
 col=np.where((fang>.004)[:,None],bone,tone*dry[:,None]+meat*(1-dry)[:,None]);D2=np.where((dry>.02)[:,None],D2,D);a2=np.where(dry>.5,a2,ao)
 # THE TEARS, set by hand: where a face like this has to give way when it opens its mouth
 cell=np.floor(P/.0085).astype('i8')+4096;side=(G>0)@np.array([1,2,4]);key=((cell[:,0]*8192+cell[:,1])*8192+cell[:,2])*8+side;ok=dry>.9;_,at=np.unique(key[ok],return_inverse=True);cn=np.bincount(at);cP=np.stack([np.bincount(at,P[ok,k])/cn for k in range(3)],1).astype('f4');cao=(np.bincount(at,ao[ok])/cn).astype('f4');say(len(cP),'grains')
 W=[((.80,.42,1.25),(.93,.44,.15),.017,1.),((.86,-.02,1.35),(.96,.02,.80),.011,.8),((-.78,.45,1.30),(-.86,.56,.25),.019,1.),((-.90,-.02,1.25),(-.99,.10,.70),.010,.75),((.14,.74,1.15),(-.10,.86,.45),.010,.7),((.92,-.42,.80),(.74,-.58,1.40),.010,.7),((-.90,-.45,.70),(-.70,-.58,1.35),.010,.7),((.42,-.88,.55),(.30,-.92,-.15),.011,.7)]
 S=tears(cP,cao,None,W,4);say('tears',len(S));col,D2,a2,heat,sc=open_(col.astype('f4'),D2.astype('f4'),G,a2.astype('f4'),P,S,dry);say('split')
 def sheet(v,name,size=None):
  a=np.zeros((n*n,3),'u1');a[T]=(v.clip(0,1)*255+.5).astype('u1');m=Image.fromarray(a[fill].reshape(n,n,3));(m.resize((size,size),Image.BOX) if size else m).save(f'{out}/{name}.png',compress_level=1)
 D2=unit(D2+G*np.maximum(.12-(D2*G).sum(1,keepdims=True),0));tt=(Tu*Tv).sum(1);du,dv,dn=(D2*Tu).sum(1),(D2*Tv).sum(1),(D2*G).sum(1);k=1/np.maximum(1-tt*tt,.2);nn=unit(np.stack([(du-tt*dv)*k,(dv-tt*du)*k,dn],1))
 shade=np.where(dry>.5,(.55+.45*a2/np.maximum(ao,.05)).clip(.25,1),1)# what the crust and the tears add to the shade of the old sheet goes into the tone: that sheet serves both heads
 list(pool.map(lambda q:sheet(*q),[((col*shade[:,None]).clip(0,1)**(1/2.2),'color'),(nn*.5+.5,'normal'),(np.stack([heat,sc,off*dry],1),'mask',2048)]));say('head done')
# ------------------------------------------------------------------ THE NECK BEHIND IT: the sheet of the ice neck, turned round and burnt. It lies round her: across is once about her, down is metres from under the skull
if what!='head':
 import json
 J=json.load(open(CO+'/hide.json'));p=[np.asarray(Image.open(f'{CO}/ice_{k}.png').convert('RGB')).astype('f4')/255 for k in('color','normal','arm')];h_,w_=p[0].shape[:2];A=((np.arange(w_)+.5)/w_*2*np.pi).astype('f4');z=(-J['from']-(np.arange(h_)+.5)/h_*J['long']).astype('f4');rad=.89
 A,Z=[a.ravel() for a in np.meshgrid(A,z)];s,c=np.sin(A),np.cos(A);o=0*s;P=np.stack([-s*rad,c*rad,Z],1).astype('f4');G=np.stack([-s,c,o],1).astype('f4');U=np.stack([-c,-s,o],1).astype('f4');V=np.array([0,0,-1],'f4');C=p[0].reshape(-1,3)**2.2;x=p[1].reshape(-1,3)*2-1;ao,_,rise=p[2].reshape(-1,3).T;D=unit(U*x[:,:1]-V*x[:,1:2]+G*np.maximum(x[:,2:],.2));say('neck',P.shape)
 k3=CRUST.shape[0];ME=1.25;un=2*np.pi*rad/round(2*np.pi*rad/ME);k=np.stack([(A*rad/un)*k3-.5,(-Z/ME)*k3-.5]);cr,lu,lv=[look(CRUST[:,:,m],k) for m in range(3)];lean=-(U*lu[:,None]+V*lv[:,None]);big=((.72+.28*noise(P,.27,2).clip(-1.5,1.5)).clip(.2,1.2)*np.where(c<-.45,.55,1)*.9).astype('f4');dry=np.ones(len(P),'f4')
 tone,D2,a2,off,ash=burn(C,D,G,ao,P,cr,lean,dry,G[:,1],big);say('burnt')
 g=np.zeros((h_,w_),bool);g[2::4,2::4]=True;g=g.ravel();cP=P[g];ca=np.asarray(Image.fromarray(ao.reshape(h_,w_)).resize((w_//4,h_//4),Image.BOX)).ravel()
 at=lambda f,z:(-np.sin(np.radians(f))*rad,np.cos(np.radians(f))*rad,z)# f: degrees round her from her back
 W=[(at(-66,-.55),at(-40,-2.3),.018,1.),(at(72,-.40),at(96,-1.8),.015,.9),(at(16,-1.6),at(-6,-3.2),.011,.8),(at(-100,-2.6),at(-78,-4.4),.016,.95),(at(48,-3.2),at(66,-5.0),.015,.9),(at(-20,-4.9),at(2,-6.4),.012,.8),(at(105,-4.6),at(82,-6.4),.012,.8),(at(-70,-6.6),at(-90,-8.4),.012,.75),(at(32,-7.4),at(50,-9.2),.010,.7)]
 S=tears(cP,ca,None,W,9,near=12,reach=.026);say('tears',len(S));tone,D2,a2,heat,sc=open_(tone.astype('f4'),D2.astype('f4'),G,a2.astype('f4'),P,S,dry);D2=unit(D2+G*np.maximum(.2-(D2*G).sum(1,keepdims=True),0))
 put=lambda a,n:Image.fromarray((a.reshape(h_,w_,3).clip(0,1)*255+.5).astype('u1')).save(f'{out}/{n}.png',compress_level=1);list(pool.map(lambda q:put(*q),[(tone.clip(0,1)**(1/2.2),'hide_color'),(np.stack([(D2*U).sum(1),-(D2@V),(D2*G).sum(1)],1)*.5+.5,'hide_normal'),(np.stack([a2,heat,rise],1),'hide_arm')]));say('neck done')
