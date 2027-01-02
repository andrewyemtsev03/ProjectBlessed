# A DROWNED WATCHMAN: the men's body (the Rope man's, for its hands and feet) with another head, in the greatcoat of a city's night watch that lay under water. Built by hand: every shape below is a distance in the room, cut into a skin at 8 mm.
#   python make.py D W [parts]     D: the folder with rope_*.bin, rope.json, rope_{color,normal,orm}.png (HERO_MODULES=.. node ../shelldiver/body.mjs D)   -> W/low_*.bin rest.json watchman_{color,normal,orm}.png   then FOE_DIR=world/foes node ../../shore-foes/9_pack.mjs W 5200
#   pictures: ref/coat.png ref/skin.png (painted for him)
import sys,os,json,numpy as np;from scipy import ndimage as nd;from scipy.spatial import cKDTree;from PIL import Image
D,W=sys.argv[1]+'/',sys.argv[2]+'/';me=os.path.dirname(os.path.abspath(__file__));_f=os.path.join(me,'..','mason','stone.py');keep=sys.argv;sys.argv=['stone',D,W,'none'];__file__=_f;exec(open(_f,encoding='utf8').read().split("if WHAT=='head'")[0]);sys.argv=keep
r=lambda n,t,k:np.fromfile(D+'rope_'+n+'.bin',t).reshape(-1,k).copy();OP,ON,OU,OI,OJ,OG=r('p','f4',3).astype('f8'),r('n','f4',3).astype('f8'),r('uv','f4',2),r('i','u4',3).astype(int),r('j','u1',4),r('w','f4',4);M=json.load(open(D+'rope.json'));BN=M['bones'];NB=[b[0] for b in BN];K={n:i for i,n in enumerate(NB)};AT={b[0]:np.array(b[2]) for b in BN}
full=np.zeros((len(OP),len(NB)));np.add.at(full,(np.arange(len(OP))[:,None],OJ),OG);full/=full.sum(1,keepdims=True);col=lambda *k:full[:,[i for i,n in enumerate(NB) if any(q in n for q in k)]].sum(1);skirt=col('Skirt')
un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12);smin=lambda a,b,k:(lambda h:b*(1-h)+a*h-k*h*(1-h))(np.clip(.5+.5*(b-a)/k,0,1));TAU=2*np.pi;f4=lambda a:np.asarray(a,'f4')
H=.008
def cone(X,a,b,ra,rb):# a limb: round, from a to b
 a,b=np.array(a),np.array(b);d=b-a;t=np.clip(sum((X[k]-a[k])*d[k] for k in range(3))/(d@d),0,1);return f4(np.sqrt(sum((X[k]-a[k]-d[k]*t)**2 for k in range(3)))-(ra+(rb-ra)*t)),f4(t)
def egg(X,c,q):s=sum(((X[k]-c[k])/q[k])**2 for k in range(3));return f4((np.sqrt(s)-1)*min(q))
# ---------------------------------------------------------------- the coat
YS=[.30,.50,.80,.98,1.06,1.115,1.18,1.33,1.48,1.545,1.60,1.66];AX=[.385,.350,.290,.248,.226,.212,.216,.236,.224,.170,.108,.090];BZ=[.345,.310,.245,.205,.190,.176,.178,.186,.160,.122,.100,.088]
def folds(a,y):# the cloth hangs in folds from the belt; above it a few that pull toward it
 k=ss((1.10-y)/.35);w=np.sin(8*a+.9*np.sin(2*a+1)+1.1*np.sin(y*3))*.55+np.sin(13*a+2+y*2.2)*.30+np.sin(5*a+4)*.35;u=np.sin(11*a+y*9+1.5*np.sin(3*a))*.5+np.sin(y*34+2.2*np.sin(2*a+.6))*.35;return .034*k*w+.0065*(1-k)*u
def coat():
 ax,X=grid((-.66,.28,-.44),(.66,1.74,.44),H);X=[f4(q) for q in X];x,y,z=X;sh=x.shape;n1,n2=f4(noise(sh,9,1)),f4(noise(sh,3.5,2));a=np.arctan2(x,z+.02);A_,B_=np.interp(y,YS,AX),np.interp(y,YS,BZ);back=ss((-z)/.1)*.018*ss((y-1.2)/.2)
 q=np.sqrt((x/A_)**2+((z+.018+back*.4)/B_)**2);body=f4((q-1-folds(a,y)/np.maximum(.2,(A_+B_)/2))*np.minimum(A_,B_)+.0045*n1);body=np.maximum(body,y-1.64)
 arms=None;cuff=None
 for s in(1,-1):
  S,E,Hn=[AT['Left'+k]*[s,1,1] for k in('Arm','ForeArm','Hand')];S=S+[-.02*s,-.005,0];F=E+(Hn-E)*1.0
  u,t1=cone(X,S,E,.083,.072);l,t2=cone(X,E,F,.071,.080);ring=.0055*np.sin(t1*26+3*np.sin(3*a)+2*n1)*ss(t1/.3)+.0075*np.sin(t2*30+n1*2.5+4*z/.08)*ss((1-t2)/.25);arm=smin(u,l,.03)+ring+.004*n2
  d=un(F-E);on=sum((X[k]-E[k])*d[k] for k in range(3))/np.linalg.norm(F-E);end=.90+.06*np.sin(5*np.arctan2(y-np.interp(on,[0,1],[E[1],F[1]]),z)+s)+.05*n1;arm=np.maximum(arm,(on-end)*.25);inn,_=cone(X,E+d*.13,F+d*.1,.045,.066);arm=np.maximum(arm,-(inn+.003))
  arms=arm if arms is None else np.minimum(arms,arm)
 base=smin(body,arms,.055)
 # below the belt it is a sheet of cloth, open before him and torn
 hem=.44+.055*np.sin(3*a+1)+.05*n1+.13*np.clip(np.sin(7*a+2.4*np.sin(3*a)+.5)-.55,0,1)*2;gap=.05+.30*ss((1.02-y)/.6);slit=np.abs(np.arctan2(np.sin(a-.18),np.cos(a-.18)))<gap*(1+.25*n1);vent=(np.abs(np.arctan2(np.sin(a-np.pi-.1),np.cos(a-np.pi-.1)))<.05+.05*n1)&(y<.78)
 solid=base<0;solid&=~((y<1.035)&(base<-.027));solid&=~((y<hem)|(slit&(y<1.04))|vent)
 # a short cape over the shoulders, as the watch has against the rain, and a collar that stands
 low=1.315+.030*np.sin(4*a+.6)+.022*n1-.07*ss((np.abs(x)-.20)/.16)+.05*np.clip(np.sin(9*a+1)-.5,0,1);cd=base-.030-.009*np.sin(10*a+y*4)*ss((1.5-y)/.15);cape=(cd<0)&(y>low)&(y<1.60);solid|=cape
 cr=np.sqrt((x/(.100+(y-1.58)*.28))**2+((z+.035)/(.098+(y-1.58)*.28))**2);top=1.715+.02*np.cos(a)+.012*n1-.05*ss((.45-np.abs(a))/.25);collar=(np.abs(cr-1)*.105<.011)&(y>1.56)&(y<top)&(np.abs(a)>.16);solid|=collar
 # belt, and the pale strap across him: what one sees of him from above
 belt=(np.abs(y-1.112-.010*np.sin(a+.5))<.026)&(base<.013);by=(y-1.33)*.80+(x)*.66;strap=(np.abs(by-.01)<.029)&(base<(.043+.004*n2)*(y>low)+.016*(y<=low))&(y>1.09)&(np.abs(x)<.235)&(base>-.02);plate=(np.maximum(np.abs(x-.02),np.abs(y-1.112))<.036)&(base<.021)&(z>0);solid|=belt|strap|plate
 knobs=np.zeros(sh,bool)
 for h in(1.19,1.25,1.31):
  for s in(.055,-.045):knobs|=((x-s)**2+(y-h)**2<.0105**2)&(base<.011)&(z>0)
 solid|=knobs;solid=solid|(f4(nd.gaussian_filter(f4(solid),.6))>.62)
 tag=lambda Q:None
 return solid,ax,dict(base=base,strap=by,low=f4(low))
def legs():
 ax,X=grid((-.34,.24,-.18),(.34,1.02,.20),H);x,y,z=[f4(q) for q in X];n1=f4(noise(x.shape,7,3));d=None
 for s in(1,-1):
  U,L,F=[AT['Left'+k]*[s,1,1] for k in('UpLeg','Leg','Foot')];u,t=cone(X,U,L,.104,.074);l,t2=cone(X,L,F,.074,.062);e=smin(u,l,.03)+.006*np.sin(t2*34+n1*3)+.006*np.sin(t*18+4*z/.08+n1)+.004*n1;d=e if d is None else np.minimum(d,e)
 hem=.33+.05*n1+.04*np.sin(x*40);return(d<0)&(y>hem),ax,{}
def head():
 h=.006;ax,X=grid((-.13,1.54,-.17),(.13,1.97,.15),h);x,y,z=[f4(q) for q in X];n1,n2=f4(noise(x.shape,6,5)),f4(noise(x.shape,2.5,6));ax_=np.abs(x);N=AT['Neck'];Hd=AT['Head']
 d=egg(X,(0,1.835,-.018),(.082,.092,.103));d=smin(d,egg(X,(0,1.775,.030),(.066,.072,.074)),.03);d=smin(d,egg(X,(.004,1.700,.040),(.047,.040,.052)),.028);d=smin(d,cone(X,(0,1.56,-.06),(0,1.74,-.025),.060,.050)[0],.03)
 d=smin(d,egg([ax_,y,z],(.050,1.772,.050),(.022,.017,.030)),.022);d=smin(d,egg([ax_,y,z],(.030,1.822,.076),(.030,.011,.014)),.016)# cheek, brow
 cut=lambda d,e,k:-smin(-d,e,k)
 d=cut(d,egg([ax_,y,z],(.032,1.795,.096),(.021,.016,.030)),.012);d=cut(d,egg([ax_,y,z],(.008,1.755,.106),(.007,.014,.022)),.008);d=cut(d,egg(X,(.003,1.706,.100),(.024,.017,.040)),.010);d=smin(d,egg(X,(0,1.776,.096),(.011,.018,.010)),.014)
 d=smin(d,egg([ax_,y,z],(.082,1.785,-.015),(.008,.024,.016)),.008);hair=egg(X,(0,1.842,-.030),(.090,.096,.106));g=np.arctan2(x,z+.03);edge=1.838-.055*ss((-.02-z)/.05)-.16*ss((-.06-z)/.05)*1;hair=hair+.0045*np.sin(31*g+5*np.sin(y*22)+n1*1.5)+.003*n2;fall=egg(X,(0,1.74,-.088),(.070,.100,.040))+.005*np.sin(x*260+n1*3);hair=np.minimum(hair,fall);hr=(hair<0)&(y>edge)&(y>1.665);return(d+.0016*n1<0)|hr,ax,dict(hair=np.where(hr&(d>-.004),1,0).astype('f4'))
import pickle;parts=[];info={};only=sys.argv[3].split(',') if len(sys.argv)>3 else ['coat','legs','head']# the others as they were cut last time
for n,fn,t in(('coat',coat,7600),('legs',legs,900),('head',head,1900)):
 c_=W+n+'.pkl'
 if n in only or not os.path.exists(c_):s,ax,x=fn();h=ax[0][1]-ax[0][0];p,i,b=skin(s,ax,h,t,n);pickle.dump((p,i,b,ax,h,x),open(c_,'wb'))
 p,i,b,ax,h,x=pickle.load(open(c_,'rb'));parts.append((n,p,i));info[n]=(b,ax,h,x)
# what stays of the man himself: hands, shins and feet
ids=np.zeros(len(OP),bool);ids|=(col('Hand','Finger','Thumb')>.5);f=AT['LeftForeArm']+(AT['LeftHand']-AT['LeftForeArm'])*.55;ids|=(col('Twist','ForeArm')>.4)&(np.abs(OP[:,0])>f[0]);ids|=(col('Leg','Foot','Toe')>.5)&(OP[:,1]<.60)&(skirt<.05);I=OI[ids[OI].all(1)];e=np.cross(OP[I[:,1]]-OP[I[:,0]],OP[I[:,2]]-OP[I[:,0]]);I=I[np.linalg.norm(e,axis=1)>1e-9];u,k=np.unique(I,return_inverse=True);k=k.reshape(-1,3);print('of the man',len(I))
import xatlas;at=xatlas.Atlas();L=[(p,i) for _,p,i in parts]+[(OP[u],k)]
Ns=[normals(p,i) for p,i in L[:-1]]+[ON[u]]
for(p,i),n in zip(L,Ns):at.add_mesh(p.astype('f4'),i.astype('u4'),n.astype('f4'))
co=xatlas.ChartOptions();co.max_iterations=3;po=xatlas.PackOptions();po.resolution=2048;po.padding=4;po.bilinear=True;at.generate(co,po);print('islands',at.chart_count,'pages',at.atlas_count);P,N,U,I,Kd,OUV=[],[],[],[],[],[];o=0
for j,((p,i),n) in enumerate(zip(L,Ns)):
 vm,ix,uv=at[j];P.append(p[vm]);N.append(n[vm]);U.append(uv);I.append(ix.astype(int)+o);Kd.append(np.full(len(vm),j));OUV.append(OU[u][vm] if j==3 else np.zeros((len(vm),2)));o+=len(vm)
P,N,U,I,Kd,OUV=[np.concatenate(q) for q in(P,N,U,I,Kd,OUV)];S=2048;X=raster(P,N,U,I,S,Kd);old=raster(np.c_[OUV,np.zeros(len(P))],N,U,I[Kd[I[:,0]]==3],S)[...,:2];which=X[...,12].round();Q=X[...,:3];nn=un(X[...,3:6])
# ---------------------------------------------------------------- the pictures
load=lambda n:np.asarray(Image.open(os.path.join(me,'ref',n)).convert('RGB').resize((1024,1024),Image.LANCZOS)).astype('f4')/255
def at_(T,u,v):return np.stack([nd.map_coordinates(T[...,c],[(v%1)*1024,(u%1)*1024],order=1,mode='wrap') for c in range(3)],-1)
def round_(T,Q,nn,m,turn=None):# laid on from the sides and from above
 a=np.abs(nn)**4;a/=a.sum(-1,keepdims=True);return at_(T,Q[...,2]/m,-Q[...,1]/m)*a[...,:1]+at_(T,Q[...,0]/m,Q[...,2]/m)*a[...,1:2]+at_(T,Q[...,0]/m+.37,-Q[...,1]/m)*a[...,2:3]
CO,SK=load('coat.png'),load('skin.png');cloth=round_(CO,Q,nn,.40);hide=round_(SK,Q,nn,.30);b1,b2,b3=[f4(lattice(Q,f,i)) for i,f in enumerate((3.1,9,27))];C=np.zeros((S,S,3),'f4');ro=np.full((S,S),.6,'f4');ao=np.ones((S,S),'f4');ht=np.zeros((S,S),'f4');lum=cloth.mean(-1);w=nn.copy()
samp=lambda a,ax,h,q:nd.map_coordinates(a,[(q[:,k]-ax[k][0])/h for k in range(3)],order=1,mode='nearest')
for j,n in enumerate(('coat','legs','head')):
 b,ax,h,x=info[n];m=which==j;q=Q[m];t=true(b,ax,h,q,1.0);w[m]=np.where(((t*nn[m]).sum(-1)>.2)[:,None],t,nn[m]);a=sum(nd.gaussian_filter(f4(b),s/h)*g for s,g in((.012,.35),(.035,.35),(.09,.30)));ao[m]=np.clip(1.60-samp(a,ax,h,q)*1.42,.16,1)
m=which==0;q=Q[m];b,ax,h,x=info['coat'];wet=ss((.95-q[:,1])/.5);c=cloth[m]*np.array([1.0,1.06,1.06])*1.0;c=c*(1-.28*wet)[:,None];silt=ss((b1[m]*.6+b2[m]*.4-.50)/.25)*ss((1.0-q[:,1])/.6);c=c*(1-silt[:,None]*.55)+np.array([.20,.185,.145])*silt[:,None]*.55
fade=ss((nn[m][:,1]-.25)/.5)*.35;c=c*(1+fade[:,None])+fade[:,None]*.016;r_=.56-.16*wet+.10*silt
by=samp(x['strap'],ax,h,q);bs=samp(x['base'],ax,h,q);lo=samp(x['low'],ax,h,q);st=(np.abs(by-.01)<.032)&(bs>np.where(q[:,1]>lo,.0335,.007))&(q[:,1]>1.10)&(np.abs(q[:,0])<.25);ed=ss((np.abs(by-.01)-.021)/.006);lea=np.array([.47,.43,.335])*(.60+.42*b2[m]+.26*b3[m])[:,None]*(1-.45*ed)[:,None];c=np.where(st[:,None],lea,c);r_=np.where(st,.50,r_)
be=(np.abs(q[:,1]-1.112)<.032)&(bs>.0055)&(np.abs(q[:,0])<.30)&~st;c=np.where(be[:,None],np.array([.085,.060,.042])*(.6+.9*b2[m])[:,None],c);r_=np.where(be,.42,r_)
pl=(np.maximum(np.abs(q[:,0]-.02),np.abs(q[:,1]-1.112))<.040)&(bs>.0140)&(q[:,2]>0);kn=np.zeros(len(q),bool)
for h_ in(1.19,1.25,1.31):
 for s in(.055,-.045):kn|=((q[:,0]-s)**2+(q[:,1]-h_)**2<.0125**2)&(bs>.004)&(q[:,2]>0)
green=ss((b2[m]-.45)/.2);br=np.array([.42,.31,.14])*(1-green)[:,None]+np.array([.16,.27,.21])*green[:,None];c=np.where((pl|kn)[:,None],br,c);r_=np.where(pl|kn,.45,r_);metal=np.zeros((S,S),'f4');metal[m]=np.where(pl|kn,.75*(1-green*.8),0);C[m]=c;ro[m]=r_
m=which==1;C[m]=cloth[m]*np.array([1.25,1.05,.85])*.95;ro[m]=.50
m=which==2;q=Q[m];b,ax,h,x=info['head'];hr=ss((samp(nd.gaussian_filter(x['hair'],.7),ax,h,q)-.30)/.25);c=hide[m]*np.array([.62,.69,.64]);hol=ss((.72-ao[m])/.30);c=c*(1-hol[:,None]*np.array([.80,.82,.80]));c=c*(1-.25*ss((1.72-q[:,1])/.08))[:,None];hc=np.array([.040,.040,.032])*(.55+1.1*b3[m])[:,None];C[m]=c*(1-hr[:,None])+hc*hr[:,None];ro[m]=.46-.12*hr
# the man's own hands and feet: his shape, another skin. The bands on his shins stay, and rot
m=which==3;rd=lambda n:np.asarray(Image.open(D+'rope_'+n+'.png').convert('RGB')).astype('f4')/255;oc,on,oo=rd('color'),rd('normal'),rd('orm');hh,ww=oc.shape[:2];uv=old[m];iy,ix=uv[:,1]*hh-.5,uv[:,0]*ww-.5;g=lambda T:np.stack([nd.map_coordinates(T[...,c],[iy,ix],order=1,mode='nearest') for c in range(3)],-1);oc_,on_,oo_=g(oc),g(on),g(oo);flesh=ss((oc_[:,0]-oc_[:,1]-.075)/.05);l=oc_.mean(1);lf=np.median(l[flesh>.5]);sk=hide[m]*np.array([.64,.71,.66])*np.clip(l/lf,.45,1.25)[:,None]**.8;dirt=ss((.16-Q[m][:,1])/.14)*(.3+.5*b2[m]);sk*=(1-dirt*.6)[:,None];band=np.array([.15,.155,.11])*np.clip(l/.30,.3,1.5)[:,None]*(.7+.6*b2[m])[:,None];C[m]=sk*flesh[:,None]+band*(1-flesh[:,None]);ro[m]=.44;ao[m]=oo_[:,0]
tn=on_*2-1;T_,B_=X[...,6:9][m],X[...,9:12][m]
c_=ndimage_h=nd.gaussian_filter(lum,1.0);ht=np.where(which<2,(c_-nd.gaussian_filter(lum,8))*10,np.where(which==2,(nd.gaussian_filter(hide.mean(-1),1)-nd.gaussian_filter(hide.mean(-1),8))*12,0));gy,gx=np.gradient(ht)
n3=np.stack([(w*X[...,6:9]).sum(-1)-gx*.55,(w*X[...,9:12]).sum(-1)+gy*.55,np.maximum((w*nn).sum(-1),.15)],-1);n3[m]=un(tn*[1,1,1]);nor=un(n3)*.5+.5;C*=(.50+.50*ao)[...,None]
# ---------------------------------------------------------------- what bears what
W_=np.zeros((len(P),len(NB)))
def like(p,mask,k=10):
 T=cKDTree(OP[mask]);d,j=T.query(p,k=k);g=1/(d+.01);g/=g.sum(1,keepdims=True);v=(full[mask][j]*g[...,None]).sum(1);return v/v.sum(1,keepdims=True)
def strip(a,deep):
 h=(a/(np.pi/4))%8;i=np.floor(h).astype(int);f=h-i;w=np.zeros((len(a),len(NB)));STR=['F','FL','L','BL','B','BR','R','FR'];ix=np.array([K['Skirt'+s] for s in STR]);w[np.arange(len(a)),ix[i%8]]=1-f;w[np.arange(len(a)),ix[(i+1)%8]]+=f;return w
j=np.where(Kd==0)[0];p=P[j];tr=(skirt<.02)&(col('Head','Braid','Leg','Foot','Toe','Hand','Finger','Thumb')<.05);v=like(p,tr);v=v.copy();arm_=[i for i,n in enumerate(NB) if 'Arm' in n or 'Twist' in n];capeish=ss((1.62-p[:,1])/.02)*ss((p[:,1]-1.24)/.06)*(np.abs(p[:,0])<.36)*.25;lost=v[:,arm_]*capeish[:,None];v[:,arm_]-=lost;v[:,K['Spine2']]+=lost.sum(1)
inarm=np.abs(p[:,0])-np.interp(p[:,1],[.80,.98,1.05,1.3,1.5],[.66,.44,.36,.30,.2])>0;k_=(ss((1.075-p[:,1])/.14)*(~inarm))[:,None];v[:,:]=v*(1-k_)+strip(np.arctan2(p[:,0],p[:,2]+.012),None)*k_;W_[j]=v
j=np.where(Kd==1)[0];lg=(col('UpLeg','Leg')>.5)&(OP[:,1]<.95)&(skirt<.05);v=like(P[j],lg,6);k_=ss((P[j][:,1]-.86)/.12)[:,None];hp=np.zeros(len(NB));hp[K['Hips']]=1;
for s in('Left','Right'):o_=[i for i,n in enumerate(NB) if n.startswith('Right' if s=='Left' else 'Left')];sd=(P[j][:,0]>0)==(s=='Left');v[np.ix_(sd,o_)]=0
v=v/np.maximum(v.sum(1,keepdims=True),1e-6);W_[j]=v*(1-k_)+hp*k_
j=np.where(Kd==2)[0];k_=ss((P[j][:,1]-1.62)/.09)*1.;W_[j,K['Head']]=k_;W_[j,K['Neck']]=1-k_
j=np.where(Kd==3)[0];T=cKDTree(OP);_,q_=T.query(P[j]);W_[j]=full[q_]
# ---------------------------------------------------------------- weed and hair: ribbons that lie on him
SX=.9385;U=U*[SX,1];RR=np.random.RandomState(4);tree=cKDTree(P);out=[[],[],[],[]];IL=[];cnt=len(P)
def on(p,lift):d,j=tree.query(p,k=6);g=1/(d+.004);g/=g.sum();c=(P[j]*g[:,None]).sum(0);n=un((N[j]*g[:,None]).sum(0));return p+n*max(0,lift-(p-c)@n),n,(W_[j]*g[:,None]).sum(0)
def ribbon(p,Ln,wd,seg,lift,kind):
 global cnt
 C_,N_,Wt=[],[],[];ph=RR.uniform(0,6)
 for i in range(seg+1):q,n,wt=on(p,lift+.006*np.sin(i*1.7+ph)+.008*i/seg);C_.append(q);N_.append(n);Wt.append(wt);t=np.array([RR.uniform(-.1,.1),-1,0]);t=un(un(t-n*(t@n)*.9)+np.array([.15*np.sin(i*1.3+ph),0,.1*np.cos(i+ph)]));p=q+t*Ln/seg
 C_,N_,Wt=map(np.array,(C_,N_,Wt));S_=un(np.cross(un(np.gradient(C_,axis=0)),N_));e=np.linspace(0,1,seg+1);hw=wd*np.interp(e,[0,.15,.6,1],[.5,1,.85,.08]);v=np.empty((2*(seg+1),3));v[0::2],v[1::2]=C_+S_*hw[:,None],C_-S_*hw[:,None];nr=np.repeat(N_,2,0);uv=np.empty((len(v),2));uv[:,0]=.9415+.0185*kind+np.tile([0,.0165],seg+1);v0=RR.uniform(0,.68);uv[:,1]=np.repeat(v0+e*.30,2);i=np.arange(seg)*2;f=np.r_[np.c_[i,i+2,i+1],np.c_[i+1,i+2,i+3]]
 for sg in(1,-1):
  out[0].append(v-nr*.0007*(sg<0));out[1].append(nr*sg);out[2].append(uv);out[3].append(np.repeat(Wt,2,0));c=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=(c*nr[f[:,0]]).sum(1)*sg<0;h=f.copy();h[bad]=h[bad][:,::-1];IL.append(h+cnt);cnt+=len(v)
def sow(m,n,Ln,wd,seg,kind,lift=.008):
 for i in RR.choice(np.where(m)[0],n):ribbon(P[i]+N[i]*.004,RR.uniform(*Ln),RR.uniform(*wd),seg,lift+RR.uniform(0,.012),kind if kind is not None else RR.randint(2))
x,y,z=P.T;sow((Kd==2)&(y>1.86),34,(.14,.30),(.005,.010),6,2,.004);sow((Kd==0)&(y>1.53)&(y<1.60)&(abs(x)>.06)&(abs(x)<.24)&(N[:,1]>.3),13,(.22,.55),(.011,.022),7,None);sow((Kd==0)&(y>1.07)&(y<1.15)&(abs(x)<.25),8,(.18,.42),(.010,.018),6,None);sow((Kd==0)&(abs(x)>.34)&(y>1.2)&(N[:,1]>.2),5,(.12,.24),(.009,.014),4,None);sow((Kd==2)&(y>1.90),4,(.25,.42),(.010,.016),7,0,.006)
P,N,U,W_=[np.r_[a,np.concatenate(b)] for a,b in zip((P,N,U,W_),out)];I=np.r_[I,np.concatenate(IL)]
F=lambda a:np.asarray(Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).resize((int(round(SX*2048)),2048),Image.LANCZOS)).astype('f4')/255;x0=int(round(SX*2048));bg=2048-x0;yy,xx=np.mgrid[0:2048,0:bg];u_=(xx/2048+SX-.9415)/.0185;band=np.clip(u_,0,2.999);j=band.astype(int);f=np.clip((band-j)/.892,0,1);R=np.random.RandomState(5);ns=lambda s:(lambda a:(a-a.mean())/a.std())(nd.gaussian_filter(R.normal(size=(2048,bg)),s,mode='wrap'));f1,f2,f3=ns((26,2)),ns((9,1)),ns((60,30));c=np.array([[.125,.150,.055],[.165,.150,.062],[.045,.043,.034]])[j]*(1+.20*f1+.14*f2+.2*f3)[...,None];rib=np.exp(-((f-.5)/.10)**2)*(j<2);c=c*(1+.4*rib[...,None]);h_=rib*3+f2*.5+np.sin(f*25)*.5;dx=(np.roll(h_,-1,1)-np.roll(h_,1,1))*.3;q=un(np.stack([-dx,0*dx,np.ones_like(dx)],-1))*.5+.5
J2=lambda a,b:np.concatenate([a,b],1);pics={'color':J2(F(C),np.clip(c,0,1)),'normal':J2(F(nor),q),'orm':J2(F(np.stack([ao,ro,metal],-1)),np.stack([np.clip(.85+.1*f1,.5,1),np.full_like(f1,.36),0*f1],-1))}
o=np.argsort(-W_,1)[:,:4];g=np.take_along_axis(W_,o,1);g/=g.sum(1,keepdims=True);o=np.where(g>0,o,0)
for k,a,t in(('p',P,'f4'),('n',un(N),'f4'),('uv',U,'f4'),('i',I,'u4'),('j',o,'u1'),('w',g,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k+'.bin')
for n,a in pics.items():Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'watchman_'+n+'.png')
np.savez(W+'low.npz',p=P.astype('f4'),n=un(N).astype('f4'),uv=U.astype('f4'),i=I);json.dump({'bones':BN,'kind':'watchman',**M['foe'],'height':1.94},open(W+'rest.json','w'));print('man',len(I),'triangles',len(P),'corners')
