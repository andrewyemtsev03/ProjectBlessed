# Puts an arm together: forearm (fore.py), hand (hand_bake.py) and rope (rope.py, rope_tex.py) on one skeleton, coloured, with its poses.
#   python arm.py arms.json key workfolder ropefolder out.glb [posefolder]      posefolder: also every pose as a still glb, to look at
import sys,os,json,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as G,map_coordinates,distance_transform_edt
from joints import joints as find
import rope as RP,glb
cfg,key,wd,rd,out=sys.argv[1:6];posed=sys.argv[6] if len(sys.argv)>6 else None;A=json.load(open(cfg))[key];f=np.load(wd+'/fore.npz');h=np.load(wd+'/hand.npz');ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1));lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);sr=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
rng=np.random.default_rng(11);unit=lambda a:a/np.linalg.norm(a,axis=-1,keepdims=True);ys,C,R=f['ys'],f['C'],f['R'];at=lambda y:np.stack([np.interp(y,ys,C[:,a]) for a in (0,1)],-1);H=h['P'].astype('f8');J=find(A,H,None) if False else find(A,h['P0'].astype('f8'),f)
TIP,EL,WR,JO=A['tip'],A['elbow'],float(J['wrist'][0][1]),A['join']
# ---- skeleton: every bone stands unturned, so a turn of a bone is a turn about the axes of the world
B=[('root',-1,(0,0,0))];ix={'root':0}
def bone(n,p,w):ix[n]=len(B);B.append((n,ix[p],tuple(float(x) for x in w)));return ix[n]
fy=A['bones'];nf=len(fy)
for i,y in enumerate(fy):c=at(y);bone(f'fore{i+1}',f'fore{i}' if i else 'root',(c[0],y,c[1]))
elbow=f'fore{int(np.argmin([abs(y-EL) for y in fy]))+1}';bone('wrist',f'fore{nf}',J['wrist'][0]);FN=('thumb','index','middle','ring','little');curl={}
for n in FN:
 for k in range(3):bone(f'{n}{k+1}','wrist' if k==0 else f'{n}{k}',J[n][k])
 for k in range(3):
  d=unit(J[n][k+1]-J[n][k]);to=np.array(A.get('thumbto',[.75,.05,-.65])) if n=='thumb' else np.array([0,0,-1.]);curl[f'{n}{k+1}']=unit(np.cross(d,to))
 if n!='thumb':    # one plane for the whole finger, or it corkscrews
  a=unit(np.mean([curl[f'{n}{k+1}'] for k in range(3)],0));[curl.__setitem__(f'{n}{k+1}',a) for k in range(3)]
fj=[ix[f'fore{i+1}'] for i in range(nf)]+[ix['wrist']];fw=list(fy)+[WR]
def along(y):          # weights of a point on the arm by its height: each bone takes over softly round its own joint
 y=np.asarray(y,float);S=[np.ones_like(y)]
 for i in range(1,nf+1):lo=min(fw[i]-fw[i-1],(fw[i+1]-fw[i]) if i<nf else .5);w=lo*.80;S.append(ss(fw[i]-w,fw[i]+w,y))
 S=np.array(S+[np.zeros_like(y)]);W=np.zeros((len(y),len(B)));
 for i in range(nf+1):W[:,fj[i]]=S[i]-S[i+1]
 W=np.maximum(W,0);return W/W.sum(1)[:,None]
def four(W):j=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,j,1);w/=w.sum(1)[:,None];return np.where(w>0,j,0),w
# ---- the tube
Y=[A['bottom']]
def go(to,step):n=max(1,int(round((to-Y[-1])/step/A.get('coarse',1))));Y.extend(np.linspace(Y[-1],to,n+1)[1:])
EB=A['body'].get('elbow',EL);go(float(f['yg']),.42);go(EB-1.15,.2);go(EB+1.15,.115);go(float(f['top']),.165);Y=np.array(Y);NS=A.get('sides',30);k=np.arange(NS+1)/NS;TH=f['c'].shape[0];TW=f['c'].shape[1]
def skinpoint(y,a):    # a: 0..1 round
 i=(y-ys[0])/(ys[1]-ys[0]);r=map_coordinates(R,[i,(a*R.shape[1]-.5)%R.shape[1]],order=1,mode='grid-wrap');c=at(y);t=a*2*np.pi;return np.stack([c[...,0]+r*np.cos(t),y,c[...,1]+r*np.sin(t)],-1)
yy,kk=np.meshgrid(Y,k,indexing='ij');P=skinpoint(yy,kk);e=.03;du=skinpoint(yy+e,kk)-skinpoint(yy-e,kk);dv=skinpoint(yy,kk+e/2.6)-skinpoint(yy,kk-e/2.6);N=unit(np.cross(du,dv));N*=np.sign((N*(P-np.stack([at(yy)[...,0],yy,at(yy)[...,1]],-1))).sum(-1,keepdims=True))
yg,yb,Lm=float(f['yg']),float(f['yb']),float(f['Lm']);tt=np.where(yy<yg,(yy-yb)*.35,(yg-yb)*.35+(yy-yg));SZ=TW;PADT=8;U=np.stack([tt/Lm,(PADT+kk*TH)/SZ],-1);q=NS+1;i=(np.arange(len(Y)-1)[:,None]*q+np.arange(NS)[None]).ravel();F=np.stack([i,i+q,i+1,i+1,i+q,i+q+1],1).reshape(-1,3)
P,N,U=P.reshape(-1,3),N.reshape(-1,3),U.reshape(-1,2);
if (np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])*N[F[:,0]]).sum()<0:F=F[:,[0,2,1]]
WT=along(P[:,1])
# ---- the hand's weights: which finger, how far along it, then evened out over the skin itself, so that nothing jumps from finger to finger
P0=h['P0'].astype('f8');F0=h['F0'];n0=len(P0);D=[];Sg=[]
for n in FN:
 L=J[n];b=[];s=[];l=np.linalg.norm(np.diff(L,axis=0),axis=1);acc=np.r_[0,np.cumsum(l)];back=L[0]-unit(L[1]-L[0])*1.2 if n!='thumb' else J['wrist'][0]+(L[0]-J['wrist'][0])*.0
 for a,c,o,ln in [(back,L[0],-np.linalg.norm(L[0]-back),np.linalg.norm(L[0]-back))]+[(L[i],L[i+1],acc[i],l[i]) for i in range(3)]:
  d=(c-a)/ln;t=np.clip((P0-a)@d,0,ln);b.append(np.linalg.norm(P0-a-t[:,None]*d,axis=1));s.append(o+t)
 b=np.array(b);j=b.argmin(0);D.append(b.min(0));Sg.append((np.array(s)[j,np.arange(n0)],acc))
D=np.array(D);own=D.argmin(0);W0=np.zeros((n0,len(B)));base=along(P0[:,1])
for fi,n in enumerate(FN):
 s,acc=Sg[fi];m=own==fi;w=[A.get('kn',.20) if n!='thumb' else .24,.14,.11];S=[ss(-w[0]*1.15,w[0]*.85,s),ss(acc[1]-w[1],acc[1]+w[1],s),ss(acc[2]-w[2],acc[2]+w[2],s)]
 for a in range(3):W0[m,ix[f'{n}{a+1}']]=(S[a]-(S[a+1] if a<2 else 0))[m]
 W0[m]+=base[m]*(1-S[0][m])[:,None]
E0=np.unique(np.sort(np.concatenate([F0[:,[0,1]],F0[:,[1,2]],F0[:,[2,0]]]),1),axis=0);from scipy.sparse import coo_matrix,diags
a=np.r_[E0[:,0],E0[:,1]];b=np.r_[E0[:,1],E0[:,0]];w=1/np.maximum(np.linalg.norm(P0[a]-P0[b],axis=1),1e-3);K=coo_matrix((w,(a,b)),(n0,n0)).tocsr();K=diags(1/np.asarray(K.sum(1)).ravel())@K
low=P0[:,1]<JO+.12
for _ in range(A.get('even',7)):W0=.5*W0+.5*(K@W0);W0[low]=base[low]
W0[W0<.004]=0;WH=(W0/W0.sum(1)[:,None])[h['vm']]
skinm={'name':'skin','mat':0,'P':np.concatenate([P,H]),'N':np.concatenate([N,h['N']]),'U':np.concatenate([U,h['U']]),'F':np.concatenate([F,h['F']+len(P)])};skinm['J'],skinm['W']=four(np.concatenate([WT,WH]))
# ---- rope
yy,kk=np.meshgrid(np.arange(A['bottom'],JO+.03,.03),np.arange(160)/160,indexing='ij');dense=[skinpoint(yy,kk).reshape(-1,3)];
tr=H[h['F']];
for u,v in ((.33,.33),(.6,.2),(.2,.6),(.2,.2),(0,0)):dense.append(tr[:,0]*(1-u-v)+tr[:,1]*u+tr[:,2]*v)
dense=np.concatenate(dense);RA=RP.Arm(dense[dense[:,1]<WR+.35],-1.0,WR+.3);RO=A['rope'];parts=[];lie=[]
SID=RO.get('sides',7)
def add(V,N,U,F,W):parts.append((V,N,U,F,W))
for ri,L in enumerate(RO['lines']):
 r=L.get('r',.05);tile=2*np.pi*r*2;w=np.array(L['winds'],float);aa=np.radians(w[:,0]);from scipy.interpolate import PchipInterpolator as PI
 t=np.arange(aa[0],aa[-1],.05/.42);y=PI(aa,w[:,1])(t);lay=PI(aa,w[:,2])(t);y+=.012*np.sin(t*1.7+ri)+.008*np.sin(t*4.1+2*ri);c=RA.mid(y);ro=RA.rad(y,t%(2*np.pi))+r*(1+1.9*lay);p=np.stack([c[:,0]+ro*np.cos(t),y,c[:,1]+ro*np.sin(t)],1);tail=L.get('tail',0);free=np.zeros(len(p))
 if L.get('slack'):free=ss(0,1,PI(aa,w[:,3])(t))
 if tail:   # it leaves the winding, turns down and hangs
  d=unit(p[-1]-p[-3]);x=p[-1];Q=[];s=.05;c0=RA.mid(np.array([x[1]]))[0];o=unit(np.array([x[0]-c0[0],0,x[2]-c0[1]]));n=int((tail+.25)/s)
  for k_ in range(n):g=ss(0,1,k_*s/.30);v=unit(d*(1-g)+np.array([0,-1,0])*g+o*.10*(1-g));x=x+v*s;Q.append(x)
  nt=len(p);p=np.concatenate([p,Q]);free=np.r_[free,np.ones(len(Q))]
 p=RP.settle(p,RA,r,it=L.get('it',420),free=free,hold=.03,press=.35);lie.append((p[:nt] if tail else p,r))
 cut=nt if tail else len(p);pc=p[:cut+1] if tail else p;q_,ln=RP.resample(pc,RO.get('step',.105));taper=np.ones(len(q_));taper[0]=.8
 V,Nn,Uu,Ff,wi=RP.tube(q_,r*taper,SID,tile);W=along(q_[:,1])[wi]
 if L.get('slack'):    # a loop that stands off the arm still turns with the piece of arm it is tied to
  pass
 add(V,Nn,Uu,Ff,W);v0=ln/tile
 if tail:
  T,tl=RP.resample(p[cut:],.105 if SID>5 else .21);nb=L['bones'];nm='rope'+'ABCD'[ri].replace('A','');sb=np.linspace(0,tl,nb+1)[:-1];cum=np.r_[0,np.cumsum(np.linalg.norm(np.diff(T,axis=0),axis=1))]
  par=['fore%d'%(i+1) for i in range(nf)]+['wrist'];pa=par[int(along(T[:1,1])[0][fj].argmax())]
  for k_,s in enumerate(sb):bone(f'{nm}{k_+1}',pa if k_==0 else f'{nm}{k_}',[np.interp(s,cum,T[:,a]) for a in range(3)])
  def hang(s,anch=True):
   s=np.asarray(s,float);S=[np.ones_like(s)]+[ss(b-tl/nb*.5,b+tl/nb*.5,s) for b in sb[1:]]+[np.zeros_like(s)];W=np.zeros((len(s),len(B)))
   for k_ in range(nb):W[:,ix[f'{nm}{k_+1}']]=np.maximum(S[k_]-S[k_+1],0)
   if anch:g=ss(.0,.12,s)[:,None];a=along(np.full(len(s),T[0,1]));a=np.pad(a,((0,0),(0,len(B)-a.shape[1])));W=W*g+a*(1-g)
   return W/W.sum(1)[:,None]
  fray=L.get('fray',.32);e1=np.searchsorted(cum,tl-fray*.75);V,Nn,Uu,Ff,wi=RP.tube(T[:e1+1],r*np.r_[np.ones(e1),1.12],SID,tile,v0=v0);add(V,Nn,Uu,Ff,hang(cum[:e1+1])[wi])
  tg=unit(np.gradient(T,axis=0));fr=lambda s:(np.stack([np.interp(s,cum,T[:,a]) for a in range(3)],-1),unit(np.stack([np.interp(s,cum,tg[:,a]) for a in range(3)],-1)))
  def helix(s0,s1,n,rad,r2,seg,tilt=0,jit=0):
   ph=np.linspace(0,2*np.pi*n,int(n*seg)+1);s=s0+(s1-s0)*ph/ph[-1];o,d=fr(s);a=unit(np.cross(d,[.3,0,1.]));b=np.cross(d,a);rr=rad*(1+jit*np.sin(ph*.37+1));return o+a*(rr*np.cos(ph))[:,None]+b*(rr*np.sin(ph))[:,None],s
  if L.get('noose'):     # the hangman's turns round the doubled rope
   s0,n=.16,L['noose'];s1=s0+2*r*.97*n;p2,s=helix(s0,s1,n,2.0*r,r*.98,10,jit=.04);V,Nn,Uu,Ff,wi=RP.tube(p2,r*.98,6,tile);add(V,Nn,Uu,Ff,hang(s)[wi])
   for sg in (1,-1):   # the doubled strand beside the standing one, showing above and below the turns
    s=np.linspace(s0-.10,s1+.13,9);o,d=fr(s);a=unit(np.cross(d,[.3,0,1.]))*sg;p2=o+a*r*(1.02-.35*(np.abs(s-(s0+s1)/2)>(s1-s0)/2+.05))[:,None];V,Nn,Uu,Ff,wi=RP.tube(p2,r*.9,6,tile,v0=.3*sg);add(V,Nn,Uu,Ff,hang(s)[wi])
  else:                   # a cinch: three turns where it is tied off
   p2,s=helix(.05,.05+2*r*2.7,2.7,1.85*r,r*.92,10 if SID>5 else 5,jit=.06);V,Nn,Uu,Ff,wi=RP.tube(p2,r*.92,min(6,SID),tile);add(V,Nn,Uu,Ff,hang(s)[wi])
  p2,s=helix(tl-fray-.02,tl-fray+.10,2.5 if SID>5 else 1.2,1.0*r,r*.4,8 if SID>5 else 4);V,Nn,Uu,Ff,wi=RP.tube(p2,r*.36,4,tile*.36);add(V,Nn,Uu,Ff,hang(s)[wi])   # whipping, or it would have come apart long ago
  o,d=fr(tl-fray+.05);a=unit(np.cross(d,[.3,0,1.]));b=np.cross(d,a);NY=L.get('yarns',16)
  for k_ in range(NY):     # the end has come apart into its yarns
   g=k_*2.39996;q0=np.sqrt((k_+.5)/NY);l=fray*rng.uniform(.65,1.25);s=np.linspace(0,1,5);sp=q0*rng.uniform(.9,2.1);cv=rng.normal(0,.35,2);rad=r*.8*q0+r*sp*1.1*s**1.4+.0*s;ang=g+s*rng.uniform(.6,1.6);p2=o+d*(s*l)[:,None]+a*(rad*np.cos(ang)+cv[0]*r*s**2*1.6)[:,None]+b*(rad*np.sin(ang)+cv[1]*r*s**2*1.6)[:,None]
   V,Nn,Uu,Ff,wi=RP.tube(p2,r*.25*np.array([1,1.05,.95,.75,.12]),3,tile*.5,v0=rng.random(),cap=False);Uu[:,0]=Uu[:,0]*.22+rng.random();add(V,Nn,Uu,Ff,hang(tl-fray+.05+s*l*.9)[wi])
nB=len(B);o=0;PV=[];PN=[];PU=[];PF=[];PW=[]
for V,N_,U_,F_,W in parts:PV.append(V);PN.append(N_);PU.append(U_);PF.append(F_+o);PW.append(np.pad(W,((0,0),(0,nB-W.shape[1]))));o+=len(V)
ropem={'name':'rope','mat':1,'P':np.concatenate(PV),'N':np.concatenate(PN),'U':np.concatenate(PU),'F':np.concatenate(PF)};ropem['J'],ropem['W']=four(np.concatenate(PW))
print('triangles: skin',len(skinm['F']),'(tube',len(F),') rope',len(ropem['F']),'bones',nB,'elbow',elbow,flush=True)
# ---- the picture
top=int(h['top']);col=np.zeros((SZ,SZ,3),'f4');nor=np.zeros((SZ,SZ,3),'f4');nor[...,2]=1;ao=np.ones((SZ,SZ),'f4');pos=np.full((SZ,SZ,3),np.nan,'f4');rough=np.full((SZ,SZ),.8,'f4');r0=(np.arange(-PADT,TH+PADT))%TH;col[:TH+2*PADT]=f['c'][r0];nor[:TH+2*PADT]=f['n'][r0];ao[:TH+2*PADT]=f['ao'][r0]
yy,kk=np.meshgrid(f['ty'],(r0+.5)/TH,indexing='xy');pos[:TH+2*PADT]=skinpoint(yy,kk)
im=lambda n:np.asarray(Image.open(f'{wd}/{n}.png').convert('RGB')).astype('f4')/255
hb,hn,ha,hr=im('base'),im('normal'),im('ao')[...,0],im('rm');s0=TH+2*PADT;assert top==s0;nn=hn*2-1;bad=nn[...,2]<.12
from scipy.ndimage import binary_dilation;bad=binary_dilation(bad,iterations=3);i_=distance_transform_edt(bad,return_distances=False,return_indices=True);nn[bad]=[0,0,1]
col[s0:]=lin(hb[s0:]);nor[s0:]=nn[s0:];ao[s0:]=ha[s0:]
uv=h['U'][h['F']]*SZ
for t in range(len(uv)):      # where in space every pixel of the hand lies
 a,b,c=uv[t];x0,y0=np.floor(uv[t].min(0)).astype(int)-2;x1,y1=np.ceil(uv[t].max(0)).astype(int)+3;x0=max(x0,0);y0=max(y0,s0);X_,Y_=np.meshgrid(np.arange(x0,min(x1,SZ))+.5,np.arange(y0,min(y1,SZ))+.5);d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 if abs(d)<1e-9:continue
 v=((X_-a[0])*(c[1]-a[1])-(Y_-a[1])*(c[0]-a[0]))/d;w=((b[0]-a[0])*(Y_-a[1])-(b[1]-a[1])*(X_-a[0]))/d;m=(v>-.35)&(w>-.35)&(v+w<1.35)
 if m.any():p3=H[h['F'][t]];pp=p3[0]+v[...,None]*(p3[1]-p3[0])+w[...,None]*(p3[2]-p3[0]);S=pos[y0:y0+m.shape[0],x0:x0+m.shape[1]];inn=(v>=0)&(w>=0)&(v+w<=1);g=m&(inn|np.isnan(S[...,0]));S[g]=pp[g]
use=np.isfinite(pos[...,0])
from noise3 import fbm
Q=pos[use];half=np.zeros((SZ,SZ),bool);half[::2,::2]=True;hu=half&use;hi=np.full((SZ//2+1,SZ//2+1),0);hi[:SZ//2,:SZ//2][hu[::2,::2]]=np.arange(hu.sum());ii=distance_transform_edt(~hu[::2,::2],return_distances=False,return_indices=True);yx=np.nonzero(use);pick=hi[ii[0][yx[0]//2,yx[1]//2],ii[1][yx[0]//2,yx[1]//2]];Qh=pos[hu];slow=lambda m,o,s:fbm(Qh*m+o,s)[pick]      # the soft ones at half the fineness
n1=slow(1.1,0,1);n2=slow(4.2,9,2);n3=fbm(Q*[13,9,13]+3,3);n4=slow([3.1,2.3,3.1],5,4)
# rope: dark where it lies on the skin, a red-brown burn beside it
rp=np.concatenate([RP.resample(p,.02)[0] for p,_ in lie]);rr=lie[0][1];d=cKDTree(rp).query(Q,distance_upper_bound=.5,workers=4)[0];d=np.where(np.isfinite(d),d,9);under=1-ss(rr*.9,rr*2.9,d);chafe=(1-ss(rr*2,rr*4.5,d))*(.4+.9*n2)
# grading: the generated skin is that of a living old person. The dead one is greyer, darker, unevenly so
G_=A.get('grade',{});c=col[use];a_=ao[use];l=c@np.array([.25,.65,.10]);c=l[:,None]+(c-l[:,None])*G_.get('sat',.40);m=l[Q[:,1]>-.5].mean();c=c/m*G_.get('level',.125);c*=np.array(G_.get('tint',[1.0,.985,.955]));l=c.mean(1,keepdims=True);c=c*(np.maximum(l,1e-4)/G_.get('level',.125))**G_.get('contrast',.18)
liv=ss(.50,.74,n1)[:,None]*G_.get('livor',.55);c*=1-liv*np.array([.44,.36,.27]);pale=ss(.55,.8,slow(1.7,31,5))[:,None];c*=1+.22*pale*np.array([.95,1,.98])
i=(Q[:,1]-ys[0])/(ys[1]-ys[0]);ca=at(Q[:,1]);ag=(np.arctan2(Q[:,2]-ca[:,1],Q[:,0]-ca[:,0])/(2*np.pi))%1;hol=map_coordinates(f['hollow'],[i,(ag*f['hollow'].shape[1]-.5)%f['hollow'].shape[1]],order=1,mode='grid-wrap')*(1-ss(JO-.5,JO,Q[:,1]));c*=np.exp(np.clip(hol*3.6,-.30,.16))[:,None]      # muscle and hollow, as the light of a whole sky would leave them
dirt=np.clip(.75*ss(.75,.35,a_)+ss(.52,.80,n2*.55+n3*.45)*.45+ss(TIP-1.3,TIP-.1,Q[:,1])*.38*ss(.35,.6,n3),0,1)*G_.get('dirt',.8);c=c*(1-dirt[:,None])+np.array([.021,.018,.015])*dirt[:,None]*(.7+.6*n3[:,None])
# mud and black water: what stood in it is black and wet, with runs coming down from above and splashes over the edge
strk=fbm(np.stack([np.cos(ag*2*np.pi)*2.4,Q[:,1]*.5,np.sin(ag*2*np.pi)*2.4],1),41);ML=A.get('mud',2.0);line=ML+.9*(strk-.5)+.6*(n2-.5);mud=ss(line+.16,line-.10,Q[:,1]);spl=ss(.60,.70,fbm(Q*[5,3.6,5],42)*.75+n3*.25)*ss(ML+1.3,ML-.2,Q[:,1]);mud=np.maximum(mud,.9*spl);damp=ss(line+1.15,line-.1,Q[:,1]+.8*(.5-strk))
c*=(1-.42*damp)[:,None];thick=ss(.35,.65,n4*.5+n3*.5);c=c*(1-mud[:,None])+np.array([.0070,.0072,.0080])*mud[:,None]*(.7+.6*thick[:,None])
c*=1-(chafe*.30)[:,None]*np.array([.55,1,1.05]);c*=(1-.72*under)[:,None];col[use]=c;ao[use]=a_*(1-.62*under)
R_=.76+.12*dirt-.14*ss(.50,.8,n2)*(1-dirt)-.05*(a_>.93);R_=R_*(1-.38*damp*(.4+.6*ss(.4,.65,strk)));R_=R_*(1-mud)+(.40+.42*np.maximum(thick*ss(.35,.65,n3),ss(.8,.55,a_)))*mud;R_=np.clip(R_,.22,.95);rough[use]=R_
hole=~use;ii=distance_transform_edt(hole,return_distances=False,return_indices=True);col=col[ii[0],ii[1]];nor[hole]=[0,0,1];nor=unit(nor*[1,1,1]);b8=lambda x:(np.clip(x,0,1)*255+.5).astype('u1');print('colour',sr(col[use].mean(0)).round(3),flush=True)
SH=A.get('shrink',1);less=lambda a,k:np.asarray(Image.fromarray(a).resize((a.shape[1]//k,a.shape[0]//k),Image.BOX)) if k>1 else a
sk={'name':'skin','base':less(b8(sr(col)),SH),'normal':less(b8(nor*.5+.5),SH),'orm':np.asarray(Image.fromarray(b8(np.stack([ao,rough,np.zeros_like(ao)],-1))).resize((SZ//2//SH,SZ//2//SH),Image.BOX))};im2=lambda n:np.asarray(Image.open(f'{rd}/rope_{n}.png').convert('RGB'));rb=lin(im2('base')/255.);l=rb.mean(-1,keepdims=True);rb=(l+(rb-l)*RO.get('sat',.85))*RO.get('level',.9);ro={'name':'rope','base':less(b8(sr(rb)),2*SH if SH>1 else 1),'normal':less(im2('normal'),2*SH if SH>1 else 1),'orm':less(im2('orm'),2*SH)}
# ---- poses
Qn=lambda n,d:glb.quat(curl[n],d);X=lambda d:glb.quat([1,0,0],d);Zq=lambda d:glb.quat([0,0,1],d);CY=A['clench'];OUT={'index':6,'middle':1.5,'ring':-5,'little':-11}
def pose(c1,c2,c3,th=(0,0,0),wr=0,fan=1.,uneven=None):
 p={};u=uneven or {}
 for n in FN[1:]:
  for k_,d in enumerate((c1,c2,c3)):q=Qn(f'{n}{k_+1}',d*u.get(n,1));p[ix[f'{n}{k_+1}']]=glb.mul(Zq(OUT[n]*fan),q) if k_==0 else q
 for k_ in range(3):p[ix[f'thumb{k_+1}']]=Qn(f'thumb{k_+1}',th[k_])
 p[ix['wrist']]=X(wr);return p
def clench(r,push=.015):     # closes joint by joint until the skin lies on a round body of that radius before the palm
 m=skinm;pw=np.zeros((len(m['P']),nB));np.add.at(pw,(np.arange(len(pw))[:,None],m['J']),m['W']);palm=m['P'][(m['P'][:,1]>CY['y']-.35)&(m['P'][:,1]<CY['y']+.35)&(m['P'][:,0]>-.25)&(m['P'][:,0]<.55)];cy,cz=CY['y'],np.percentile(palm[:,2],1.5)-r+.03;p={};lim=(80,88,75);
 for n in FN:
  for k_ in range(3):
   b=[ix[f'{n}{j+1}'] for j in range(k_,3)];sel=pw[:,b].sum(1)>.6;sub={**{a:m[a][sel] for a in ('P','N','J','W')}};best=0
   for d in np.arange(-34 if n=='thumb' and k_==0 else 0,(lim if n!='thumb' else (52,50,60))[k_]+.1,2):
    p[ix[f'{n}{k_+1}']]=glb.mul(Zq(OUT.get(n,0)*.35),Qn(f'{n}{k_+1}',d)) if k_==0 and n!='thumb' else Qn(f'{n}{k_+1}',d);x=glb.skin(sub,B,p)[0]
    if (np.hypot(x[:,1]-cy,x[:,2]-cz)<r-push).sum()>2:break
    best=d
    if n=='little' and k_==2 and d>=24:break      # a stub of a finger may never reach it
   p[ix[f'{n}{k_+1}']]=glb.mul(Zq(OUT.get(n,0)*.35),Qn(f'{n}{k_+1}',best)) if k_==0 and n!='thumb' else Qn(f'{n}{k_+1}',best);print(n,k_+1,best,end='  ')
 print('body at',round(cy,2),round(cz,2));return p,(cy,cz)
clips={'open':pose(-8,4,3,(-10,2,2),10,1.0),'reach':pose(14,34,26,(-6,14,20),16,1.25,{'index':.8,'middle':1.05,'ring':1.15,'little':.9})};clips['clenched'],body=clench(1.25);clips['fist']=pose(78,85,62,(34,30,42),0,-.35)
big=max(1,1);ex={'elbow':elbow,'bend':A['body']['bend'],'curl':{n:[round(float(x),4) for x in v] for n,v in curl.items()},'body':{'radius':1.25,'y':round(float(body[0]),3),'z':round(float(body[1]),3)},'wrap':'clenched holds a body of this radius that lies along X before the palm'}
meshes=[skinm,ropem];print(os.path.basename(out),glb.write(out,meshes,[sk,ro],B,clips,ex,'arm-'+key)//1024,'kB','box',np.concatenate([m['P'] for m in meshes]).min(0).round(2),np.concatenate([m['P'] for m in meshes]).max(0).round(2))
if posed:
 os.makedirs(posed,exist_ok=True);el=ix[elbow];tw=[ix[f'fore{i}'] for i in range(int(elbow[4:])+1,nf+1)]+[ix['wrist']];bent={ix[n]:X(-86*v) for n,v in A['body']['bend'].items()}
 for t in tw:bent[t]=glb.mul(bent.get(t,np.array([0,0,0,1.])),glb.quat([0,1,0],90/len(tw)))
 clips['rest']={};clips['bent']={**clips['reach'],**bent};clips['bent'][ix['wrist']]=glb.mul(glb.quat([0,1,0],90/len(tw)),X(-45))
 for n,p in clips.items():
  M=[]
  for m in meshes:q_=dict(m);q_['P'],q_['N']=glb.skin(m,B,p);q_.pop('J');q_.pop('W');M.append(q_)
  if n=='clenched':
   a=np.linspace(0,2*np.pi,65);V=np.concatenate([np.stack([np.full(65,x),body[0]+1.25*np.cos(a),body[1]+1.25*np.sin(a)],1) for x in (-2,2.2)]);Nn=np.tile(np.stack([a*0,np.cos(a),np.sin(a)],1),(2,1));i=np.arange(64);Ff=np.concatenate([np.stack([i,i+1,i+65],1),np.stack([i+1,i+66,i+65],1)]);M.append({'name':'body','mat':2,'P':V,'N':Nn,'U':V[:,:2],'F':Ff})
  glb.write(f'{posed}/{n}.glb',M,[sk,ro,{'name':'body'}],name=n)
