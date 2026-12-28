# The relic itself, after its card (design/approved/relic-cards/hanged-hand.png): the severed hand, four nails in its knuckles, rope round the wrist, a small noose. Built 11.6 times too big, like the hand of a giant, so that every tool of the arms fits, and made small at the very end.
#   python relic.py arms.json workfolder ropefolder out.glb [posefolder]        workfolder: hand.npz and pictures from hand_bake.py
import sys,os,json,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix,diags
from scipy.interpolate import PchipInterpolator as PI,CubicSpline
from scipy.ndimage import distance_transform_edt,binary_dilation,gaussian_filter as G
from joints import joints as find
from noise3 import fbm
import rope as RP,glb
cfg,wd,rd,out=sys.argv[1:5];posed=sys.argv[5] if len(sys.argv)>5 else None;A=json.load(open(cfg))['relic'];h=np.load(wd+'/hand.npz');K_=A['size']/A['hand']['scale'];ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1));lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);sr=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055);unit=lambda a:a/np.linalg.norm(a,axis=-1,keepdims=True);rng=np.random.default_rng(5)
H=h['P'].astype('f8').copy();HN=h['N'].astype('f8').copy();HN[np.linalg.norm(HN,axis=1)<.1]=[0,1,0];P0=h['P0'].astype('f8').copy();F0=h['F0'];HF=h['F'];vm=h['vm'];J=find(A,P0,None);FN=('thumb','index','middle','ring','little')
# ---- skeleton
B=[('root',-1,(0,0,0))];ix={'root':0}
def bone(n,p,w):ix[n]=len(B);B.append((n,ix[p],tuple(float(x) for x in w)))
foot=P0[P0[:,1]<.25];cx,cz=(foot[:,0].min()+foot[:,0].max())/2,(foot[:,2].min()+foot[:,2].max())/2
for q in (H,P0):q[:,0]-=cx;q[:,2]-=cz
for v in J.values():v[:,0]-=cx;v[:,2]-=cz
bone('wrist','root',J['wrist'][0]);curl={}
for n in FN:
 for k in range(3):bone(f'{n}{k+1}','wrist' if k==0 else f'{n}{k}',J[n][k])
 for k in range(3):d=unit(J[n][k+1]-J[n][k]);curl[f'{n}{k+1}']=unit(np.cross(d,np.array([.75,.05,-.65]) if n=='thumb' else np.array([0,0,-1.])))
 if n!='thumb':a=unit(np.mean([curl[f'{n}{k+1}'] for k in range(3)],0));[curl.__setitem__(f'{n}{k+1}',a) for k in range(3)]
NB=[(.02,.10,.30),(0,-.03,.27),(0,-.22,.25),(0,-.55,.25)]
for k,p in enumerate(NB):bone(f'rope{k+1}','wrist' if k==0 else f'rope{k}',p)
nB=len(B)
# ---- weights of the skin, as for the arms: which finger, how far along, evened out over the skin
def weights():
 n0=len(P0);D=[];Sg=[]
 for n in FN:
  L=J[n];l=np.linalg.norm(np.diff(L,axis=0),axis=1);acc=np.r_[0,np.cumsum(l)];back=L[0]-unit(L[1]-L[0])*1.0 if n!='thumb' else J['wrist'][0];b=[];s=[]
  for a,c,o,ln in [(back,L[0],-np.linalg.norm(L[0]-back),np.linalg.norm(L[0]-back))]+[(L[i],L[i+1],acc[i],l[i]) for i in range(3)]:d=(c-a)/ln;t=np.clip((P0-a)@d,0,ln);b.append(np.linalg.norm(P0-a-t[:,None]*d,axis=1));s.append(o+t)
  b=np.array(b);j=b.argmin(0);D.append(b.min(0));Sg.append((np.array(s)[j,np.arange(n0)],acc))
 own=np.array(D).argmin(0);W=np.zeros((n0,nB));w=ss(.30,.75,P0[:,1])
 for fi,n in enumerate(FN):
  s,acc=Sg[fi];m=own==fi;S=[ss(-.24,.18,s),ss(acc[1]-.13,acc[1]+.13,s),ss(acc[2]-.10,acc[2]+.10,s)]
  for a in range(3):W[m,ix[f'{n}{a+1}']]=(S[a]-(S[a+1] if a<2 else 0))[m]
  W[m,ix['wrist']]+=(w*(1-S[0]))[m];W[m,0]+=((1-w)*(1-S[0]))[m]
 E=np.unique(np.sort(np.concatenate([F0[:,[0,1]],F0[:,[1,2]],F0[:,[2,0]]]),1),axis=0);a=np.r_[E[:,0],E[:,1]];b=np.r_[E[:,1],E[:,0]];K=coo_matrix((1/np.maximum(np.linalg.norm(P0[a]-P0[b],axis=1),1e-3),(a,b)),(n0,n0)).tocsr();K=diags(1/np.asarray(K.sum(1)).ravel())@K
 for _ in range(6):W=.5*W+.5*(K@W)
 return W/W.sum(1)[:,None]
W0=weights()
def four(W):j=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,j,1);w/=w.sum(1)[:,None];return np.where(w>0,j,0),w
tree=cKDTree(P0);near=lambda p:W0[tree.query(p)[1]]
# ---- the torn end: the rim frays, inside it is hollow and dark
e=np.sort(np.concatenate([F0[:,[0,1]],F0[:,[1,2]],F0[:,[2,0]]]),1);u_,c_=np.unique(e,axis=0,return_counts=True);rim=np.unique(u_[c_==1]);rim=rim[P0[rim,1]<A['join']+.12];an=np.arctan2(P0[rim,2],P0[rim,0]);rim=rim[np.argsort(an)];an=np.sort(an)
drop=-.055*np.interp(an,np.linspace(-np.pi,np.pi,24),rng.random(24))**1.3-.018*rng.random(len(rim))-.02*np.sin(an*2+1);mv=dict(zip(rim,drop))
for i,v in enumerate(vm):
 if v in mv:H[i,1]+=mv[v]
R=P0[rim].copy();R[:,1]+=drop;n=len(R);CP=[];CN=[];CU=[];SZ=Image.open(wd+'/base.png').size[0]
for k,(s,y) in enumerate([(1,0),(.86,.015),(.74,.10),(.40,.13),(.02,.10)]):q=R.copy();q[:,[0,2]]*=s;q[:,1]=R[:,1]*(1-min(1,k*.6))+y*(1 if k else 0);CP.append(q);CN.append(np.tile([0,-1.,0],(n,1)));CU.append(np.stack([np.arange(n)/n*.4+.01,np.full(n,(2+k*2.6)/SZ)],1))
CF=[]
for k in range(4):
 for i in range(n):a,b=k*n+i,k*n+(i+1)%n;CF+=[[a,b,a+n],[b,b+n,a+n]]
CP=np.concatenate(CP);CN=np.concatenate(CN);CU=np.concatenate(CU);CF=np.array(CF);f=np.cross(CP[CF[:,1]]-CP[CF[:,0]],CP[CF[:,2]]-CP[CF[:,0]])
if f[:,1].sum()>0:CF=CF[:,::-1]
skin={'name':'skin','mat':0,'P':np.concatenate([H,CP]),'N':np.concatenate([HN,CN]),'U':np.concatenate([h['U'],CU]),'F':np.concatenate([HF,CF+len(H)])};cw=np.zeros((len(CP),nB));cw[:,0]=1;skin['J'],skin['W']=four(np.concatenate([W0[vm],cw]))
# ---- nails: forged, square in the shank, a hammered head, each one driven in a little differently
iron=[];hole=[]
for i,n in enumerate(FN[1:]):
 j=J[n][0];c=P0[(np.hypot(P0[:,0]-j[0],P0[:,1]-j[1])<.09)];z=np.percentile(c[:,2],92);base=np.array([j[0],j[1]+.01,z]);ax=unit(np.array([[-.20,.42,.9],[-.02,.46,.9],[.05,.44,.9],[.16,.42,.9]][i])+rng.normal(0,.03,3));a=unit(np.cross(ax,[0,1,0]));a=a*np.cos(.5+i)+np.cross(ax,a)*np.sin(.5+i);b=np.cross(ax,a);L=[.27,.29,.27,.25][i];hole.append(base);V=[];N=[];U=[];F=[];w=near(base[None])[0]
 def ring(s,rads,uv,m,nz=0):
  k=len(rads);g=np.arange(k+1)/k*2*np.pi;rr=np.r_[rads,rads[:1]];p=base+ax*s+a*(rr*np.cos(g))[:,None]+b*(rr*np.sin(g))[:,None];V.append(p);N.append(unit((a*np.cos(g)[:,None]+b*np.sin(g)[:,None])*(1-abs(nz))+ax*nz));U.append(np.stack([g/6.283*.5+m,np.full(k+1,uv)],1));return k+1
 def tube(rs):   # rings of the same count joined
  o=sum(map(len,V));c=[ring(*r) for r in rs];q=c[0]
  for t in range(len(rs)-1):
   for x in range(q-1):p=o+t*q+x;F.extend([[p,p+1,p+q],[p+1,p+q+1,p+q]])
 sh=np.array([1,.86,1,.86,1,.86,1,.86])*.045;tube([(-.12,sh*.8,.95,0),(.0,sh,.7,0),(L-.03,sh*1.08,.3,0)]);hd=.088*rng.uniform(.93,1.07,9)
 tube([(L-.045,hd*.55,.60,.5,-.8),(L-.02,hd*.98,.52,.5,-.3),(L+.012,hd,.42,.5,.2),(L+.03,hd*.80,.30,.5,.8),(L+.036,hd*.02,.05,.5,1)]);V=np.concatenate(V);N=np.concatenate(N);U=np.concatenate(U);F=np.array(F);iron.append((V,N,U,F,np.tile(w,(len(V),1))))
def join(parts,name,mat):
 o=0;Fs=[]
 for p in parts:Fs.append(p[3]+o);o+=len(p[0])
 m={'name':name,'mat':mat,**{k:np.concatenate([p[i] for p in parts]) for i,k in ((0,'P'),(1,'N'),(2,'U'))},'F':np.concatenate(Fs)}
 f=np.cross(m['P'][m['F'][:,1]]-m['P'][m['F'][:,0]],m['P'][m['F'][:,2]]-m['P'][m['F'][:,0]]);bad=(f*m['N'][m['F']].mean(1)).sum(1)<0;m['F'][bad]=m['F'][bad][:,::-1];m['J'],m['W']=four(np.concatenate([p[4] for p in parts]));return m
# ---- rope
RO=A['rope'];r=RO['r'];tile=2*np.pi*r*2;tr=H[HF];tr=tr[tr[:,:,1].min(1)<1.2];dense=np.concatenate([tr[:,0]*(1-u-v)+tr[:,1]*u+tr[:,2]*v for u in (0,.25,.5,.75) for v in (0,.25,.5,.75) if u+v<=1]+[np.stack([x[:,0],x[:,1]*0+y,x[:,2]],1) for x in [H[H[:,1]<.12]] for y in (-.05,0,.05)]);RA=RP.Arm(dense,-.05,1.1);parts=[]
w=np.array(RO['winds'],float);aa=np.radians(w[:,0]);t=np.arange(aa[0],aa[-1],.05/.40);y=PI(aa,w[:,1])(t)+.012*np.sin(t*1.7)+.008*np.sin(t*4.1);lay=PI(aa,w[:,2])(t);c=RA.mid(y);ro=RA.rad(y,t%(2*np.pi))+r*(1+1.9*lay);p=RP.settle(np.stack([c[:,0]+ro*np.cos(t),y,c[:,1]+ro*np.sin(t)],1),RA,r,it=420,hold=.04,press=.35);lie=p
q_,ln=RP.resample(p,.10);V,N,U,F,wi=RP.tube(q_,r,8,tile);wr=lambda y:(lambda k:np.concatenate([np.eye(nB)[[0]]*(1-k)[:,None]+np.eye(nB)[[1]]*k[:,None]]))(ss(.30,.75,np.asarray(y,float)));parts.append((V,N,U,F,wr(q_[:,1])[wi]))
s0=p[0]                                                              # the noose is the other end of the same rope
def hang(y):y=np.asarray(y,float);S=[np.ones_like(y),ss(.04,-.10,y),ss(-.15,-.29,y),ss(-.40,-.70,y),0*y];W=np.zeros((len(y),nB));[W.__setitem__((slice(None),ix[f'rope{k+1}']),S[k]-S[k+1]) for k in range(4)];g=ss(.13,.03,y)[:,None];return W*g+wr(y)*(1-g)
rn=.047;lead=CubicSpline([0,.35,.7,1],[s0,[s0[0]*.55+.005,.07,s0[2]+.03],[.004,-.03,.29],[0,-.12,.25]])(np.linspace(0,1,7));V,N,U,F,wi=RP.tube(lead,rn,8,tile);parts.append((V,N,U,F,hang(lead[:,1])[wi]))
th=np.linspace(0,2*np.pi,40);loop=np.stack([.262*np.sin(th)*np.sin(th/2)**1.15,-.50+.36*np.cos(th),.25+.02*np.sin(th)],1);loop[:,0]+=np.where(th<np.pi,1,-1)*.034*np.exp(-(np.minimum(th,2*np.pi-th)/.5)**2);loop=RP.resample(loop,.062)[0];V,N,U,F,wi=RP.tube(loop,rn,8,tile);parts.append((V,N,U,F,hang(loop[:,1])[wi]))
ph=np.linspace(0,2*np.pi*4,45);co=np.stack([.098*np.cos(ph),-.05-.17*ph/ph[-1],.25+.080*np.sin(ph)],1);V,N,U,F,wi=RP.tube(co,rn*.86,7,tile);parts.append((V,N,U,F,hang(co[:,1])[wi]))
def wisps(at,d,n,l,W):    # yarns that have come loose
 for _ in range(n):
  s=np.linspace(0,1,7)[:,None];v=unit(d+rng.normal(0,.42,3));b=rng.normal(0,.45,3)+[0,-.38,0];cu=np.sin(s*rng.uniform(3,6)+rng.random()*6)*rng.normal(0,.10,3);pp=at+rng.normal(0,.02,3)+v*s*l*rng.uniform(.5,1.3)+(b*s**2+cu*s)*l;V,N,U,F,wi=RP.tube(pp,r*.115*np.array([1,1.1,1,.9,.8,.6,.15]),3,tile*.5,v0=rng.random(),cap=False);U[:,0]=U[:,0]*.2+rng.random();parts.append((V,N,U,F,np.tile(W,(len(V),1))))
for side in (1,-1):
 for y0 in (.60,.24,.14):
  k=np.argmin(np.abs(lie[:,1]-y0)-side*lie[:,0]*2);wisps(lie[k]+[side*r*.8,0,0],np.array([side*1.,-.1,.25]),7,.30,wr([lie[k][1]])[0])
ropem=join(parts,'rope',1);ironm=join(iron,'iron',2);print('triangles: skin',len(skin['F']),'rope',len(ropem['F']),'iron',len(ironm['F']),'bones',nB,flush=True)
# ---- the picture of the skin
im=lambda n:np.asarray(Image.open(f'{wd}/{n}.png').convert('RGB')).astype('f4')/255;top=int(h['top']);col=lin(im('base'));nn=im('normal')*2-1;ao=im('ao')[...,0].copy();bad=binary_dilation(nn[...,2]<.12,iterations=2);nn[bad]=[0,0,1];pos=np.full((SZ,SZ,3),np.nan,'f4');uv=h['U'][HF]*SZ
for t in range(len(uv)):
 a,b,c=uv[t];x0,y0=np.floor(uv[t].min(0)).astype(int)-2;x1,y1=np.ceil(uv[t].max(0)).astype(int)+3;x0=max(x0,0);y0=max(y0,top);X_,Y_=np.meshgrid(np.arange(x0,min(x1,SZ))+.5,np.arange(y0,min(y1,SZ))+.5);d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 if abs(d)<1e-9:continue
 v=((X_-a[0])*(c[1]-a[1])-(Y_-a[1])*(c[0]-a[0]))/d;w=((b[0]-a[0])*(Y_-a[1])-(b[1]-a[1])*(X_-a[0]))/d;m=(v>-.35)&(w>-.35)&(v+w<1.35)
 if m.any():p3=H[HF[t]];pp=p3[0]+v[...,None]*(p3[1]-p3[0])+w[...,None]*(p3[2]-p3[0]);S=pos[y0:y0+m.shape[0],x0:x0+m.shape[1]];inn=(v>=0)&(w>=0)&(v+w<=1);g=m&(inn|np.isnan(S[...,0]));S[g]=pp[g]
use=np.isfinite(pos[...,0]);Q=pos[use];gr=A['grade'];c=col[use];a_=ao[use];l=c@np.array([.25,.65,.10]);horn=ss(.02,.10,(c[:,1]-.62*c[:,0]-.25*c[:,2])/(l+.02))*0
c=l[:,None]+(c-l[:,None])*gr['sat'];c=c/l.mean()*gr['level']*np.array(gr['tint']);l=c.mean(1,keepdims=True);c=c*(np.maximum(l,1e-4)/gr['level'])**gr['contrast'];n1=fbm(Q*1.3,1);n2=fbm(Q*5+9,2);n3=fbm(Q*14+3,3);c*=1-ss(.5,.75,n1)[:,None]*.5*np.array([.24,.34,.28])
dirt=np.clip(.8*ss(.78,.35,a_)+ss(.52,.8,n2*.55+n3*.45)*.55+ss(.9,.0,Q[:,1])*.5*ss(.3,.7,n2),0,1)*gr['dirt'];c=c*(1-dirt[:,None])+np.array([.026,.019,.013])*dirt[:,None]*(.7+.6*n3[:,None])
d=cKDTree(np.array(hole)).query(Q)[0];st=ss(.20,.05,d+.10*(n2-.5))+.55*ss(.09,.0,np.abs(np.hypot(*(Q[:,None,:2]-np.array(hole)[None,:,:2]-[0,-.0]).transpose(2,0,1)).min(1)))*0;c=c*(1-.75*st[:,None])+np.array([.050,.020,.011])*.75*st[:,None];c*=(1-.75*ss(.075,.045,d))[:,None]          # rust has run into the skin round the nails
d=cKDTree(RP.resample(lie,.02)[0]).query(Q,distance_upper_bound=.5)[0];und=1-ss(r*.9,r*2.9,np.where(np.isfinite(d),d,9));c*=(1-.70*und)[:,None];col[use]=c;ao[use]=a_*(1-.6*und);rough=np.full((SZ,SZ),.8,'f4');rough[use]=np.clip(.80+.1*dirt-.10*ss(.55,.8,n2)*(1-dirt),.62,.95)
hole_=~use;ii=distance_transform_edt(hole_,return_distances=False,return_indices=True);col=col[ii[0],ii[1]];nn[hole_]=[0,0,1];gx=np.random.default_rng(1).random((top,SZ,1));gx=G(gx,[1,2,0]);col[:top]=np.array([.030,.014,.010])*(.4+1.8*gx);ao[:top]=.5;rough[:top]=.7
b8=lambda x:(np.clip(x,0,1)*255+.5).astype('u1');less=lambda a,k:np.asarray(Image.fromarray(a).resize((a.shape[1]//k,a.shape[0]//k),Image.BOX));sk={'name':'skin','base':less(b8(sr(col)),2),'normal':less(b8(unit(nn)*.5+.5),2),'orm':less(b8(np.stack([ao,rough,0*ao],-1)),4)}
im2=lambda n:np.asarray(Image.open(f'{rd}/rope_{n}.png').convert('RGB'));rb=lin(im2('base')/255.);l=rb.mean(-1,keepdims=True);rb=(l+(rb-l)*RO['sat'])*RO['level'];rom={'name':'rope','base':b8(sr(rb)),'normal':im2('normal'),'orm':less(im2('orm'),2)}
# forged iron, black scale, rust where the hammer did not rub it; the heads are rubbed bright
g=np.stack(np.meshgrid(np.arange(256)/256,np.arange(256)/256,indexing='ij'),-1).reshape(-1,2);cy=lambda f:np.stack([np.cos(g[:,1]*2*np.pi)*f,np.sin(g[:,1]*2*np.pi)*f,g[:,0]*f*4],1);a=fbm(cy(1.6),7).reshape(256,256);b=fbm(cy(7)+3,8).reshape(256,256);he=a*.6+b*.4;ru=ss(.50,.68,a*.5+b*.5)[...,None];c=np.array([.055,.052,.050])*(.6+.9*b[...,None])*(1-ru)+np.array([.085,.036,.017])*(.6+.8*b[...,None])*ru;hv=(np.arange(256)+.5)/256;top_=(ss(.50,.40,hv)[:,None]*(.35+.65*ss(.36,.60,b))*(1-.8*ru[...,0]))[...,None];c=c*(1-top_)+np.array([.20,.235,.29])*(.45+.95*b[...,None])*top_;gy,gx=np.gradient(G(he,1,mode='wrap'));nr=unit(np.stack([-gx*16,gy*16,np.ones_like(gx)],-1));irm={'name':'iron','metal':1,'base':b8(sr(c*.75)),'normal':b8(nr*.5+.5),'orm':b8(np.stack([1-.3*ru[...,0],.42+.40*ru[...,0]+.15*b-.10*top_[...,0],.55*(1-ru[...,0])+.40*top_[...,0]],-1))}
# ---- poses, small again
qn=lambda n,d:glb.quat(curl[n],d);X=lambda d:glb.quat([1,0,0],d)
def pose(c,th,wr=0,u={}):
 p={}
 for n in FN[1:]:
  for k in range(3):p[ix[f'{n}{k+1}']]=qn(f'{n}{k+1}',c[k]*u.get(n,1))
 for k in range(3):p[ix[f'thumb{k+1}']]=qn(f'thumb{k+1}',th[k])
 p[ix['wrist']]=X(wr);return p
clips={'open':pose((-4,3,2),(-6,2,2)),'reach':pose((16,28,20),(8,12,14),0,{'index':.7,'middle':.95,'ring':1.15,'little':1.0}),'clenched':pose((62,72,45),(26,26,34)),'dig':pose((10,46,34),(14,20,24),0,{'index':.9,'little':1.1})}
ms=[skin,ropem,ironm]
for m in ms:m['P']=m['P']*K_
B=[(n,p,tuple(np.array(w)*K_)) for n,p,w in B];mats=[sk,rom,irm];ex={'curl':{n:[round(float(x),4) for x in v] for n,v in curl.items()}};print(os.path.basename(out),glb.write(out,ms,mats,B,clips,ex,'relic')//1024,'kB','box',np.concatenate([m['P'] for m in ms]).min(0).round(3),np.concatenate([m['P'] for m in ms]).max(0).round(3))
if posed:
 os.makedirs(posed,exist_ok=True);clips['rest']={}
 for n,p in clips.items():
  M=[]
  for m in ms:q=dict(m);q['P'],q['N']=glb.skin(m,B,p);q.pop('J');q.pop('W');M.append(q)
  glb.write(f'{posed}/{n}.glb',M,mats,name=n)
