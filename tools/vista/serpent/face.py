# The skin of the ice head gone over once more, after head_bake.py: the soft lumps the sculptor left on every scale are taken off, snout and lore get small scales of their own, everything a dry grain and wear; the lips get a dark wet gum line, the mouth veined, uneven flesh.
#   python face.py head shape out        head: head_bake.py, shape: shape.py (its normals are the ones the game leans the sheets on)  ->  out/{base,normal,rm,ao,mask}.png
# The sheets are cut into three thousand islands, so nothing here is done on the sheet: every texel is laid back onto the skull, and all smoothing and all patterns live in the space round it (metres; x to her right, y up, z out along the snout).
import sys,os,time
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt,gaussian_filter,map_coordinates
from concurrent.futures import ThreadPoolExecutor as TP
pool=TP(12)
def look(a,k):# a value between the points of a table that goes on into itself, by many hands
 c=np.array_split(np.arange(k.shape[1]),12) if k.shape[1]>200000 else [slice(None)];return np.concatenate(list(pool.map(lambda j:map_coordinates(a,k[:,j[0]:j[-1]+1] if not isinstance(j,slice) else k,order=1,mode='grid-wrap',output='f4'),c)))
H,S,out=map(os.path.abspath,sys.argv[1:4]);os.makedirs(out,exist_ok=True);ref=Path(__file__).parent/'ref';t0=time.time();say=lambda *a:print(f'{time.time()-t0:5.1f}s',*a,flush=True)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9);pic=lambda n:np.asarray(Image.open(f'{H}/{n}.png').convert('RGB'))
h=np.load(H+'/head.npz');P0=h['p'].astype('f4');I=h['i'].astype('i8');uv=h['uv'].astype('f8').copy();uv[:,1]=1-uv[:,1];G0=np.fromfile(S+'/head_n.bin','f4').reshape(-1,3)[:len(P0)];n=pic('base').shape[0]
# ---- every texel back onto the skull
if len(sys.argv)>4 and os.path.exists(out+'/lay.npz'):# try other numbers without laying it out again
 q=np.load(out+'/lay.npz');T,P,G,Tu,Tv,D,C,ro,ao,flesh,jaw,fang,fill=[q[k] for k in('T','P','G','Tu','Tv','D','C','ro','ao','flesh','jaw','fang','fill')]
else:
 tri=np.full(n*n,-1,'i4');b1=np.zeros(n*n,'f4');b2=np.zeros(n*n,'f4');X=uv[I]*n;lo=np.floor(X.min(1)-.5).astype(int).clip(0,n-1);hi=np.ceil(X.max(1)+.5).astype(int).clip(0,n-1);e1=X[:,1]-X[:,0];e2=X[:,2]-X[:,0];area=e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0];eps=1/np.maximum(np.sqrt(np.abs(area)),.5)*.8
 wd,ht=(hi-lo+1).T;big=np.maximum(wd,ht)
 for size in(4,8,16,32,64,128,4096):# triangles of like size together
  k=np.where((big<=size)&(big>(0 if size==4 else size//2 if size<4096 else 128))&(np.abs(area)>1e-6))[0]
  if not len(k):continue
  m=int(big[k].max());oy,ox=np.mgrid[:m,:m]
  for c in np.array_split(k,max(1,int(len(k)*m*m/3e7))):
   x=lo[c,0][:,None]+ox.ravel();y=lo[c,1][:,None]+oy.ravel();dx=x+.5-X[c,0,0][:,None];dy=y+.5-X[c,0,1][:,None];u=(dx*e2[c,1][:,None]-dy*e2[c,0][:,None])/area[c][:,None];v=(dy*e1[c,0][:,None]-dx*e1[c,1][:,None])/area[c][:,None];q=eps[c][:,None];ok=(u>=-q)&(v>=-q)&(u+v<=1+q)&(x<n)&(y<n);a,b=np.where(ok);at=y[a,b]*n+x[a,b];deep=np.minimum(np.minimum(u[a,b],v[a,b]),1-u[a,b]-v[a,b]);o=np.argsort(deep);at,a,b=at[o],a[o],b[o];inside=deep[o]>=0;keep=inside|(tri[at]<0);tri[at[keep]]=c[a[keep]];b1[at[keep]]=u[a[keep],b[keep]];b2[at[keep]]=v[a[keep],b[keep]]
 T=np.where(tri>=0)[0];f=tri[T];w=np.stack([1-b1[T]-b2[T],b1[T],b2[T]],1).clip(-.2,1.2);mixv=lambda A:sum(A[I[f,k]]*w[:,k:k+1] for k in range(3));P=mixv(P0);G=mixv(G0);G=unit(np.where((G*G).sum(1,keepdims=True)>1e-6,G,np.array([0,1,0],'f4')));say(len(T),'texels of',n*n)
 # which way u and v run there, as the game finds it
 A=P0[I];E1,E2=A[:,1]-A[:,0],A[:,2]-A[:,0];nn=np.cross(E1,E2);d=np.maximum((nn*nn).sum(1),1e-16)[:,None];r1,r2=np.cross(E2,nn)/d,np.cross(nn,E1)/d;d1,d2=uv[I[:,1]]-uv[I[:,0]],uv[I[:,2]]-uv[I[:,0]];gu=(r1*d1[:,:1]+r2*d2[:,:1]).astype('f4');gv=-(r1*d1[:,1:]+r2*d2[:,1:]).astype('f4');lay=lambda g:unit(g-(g*G).sum(1,keepdims=True)*G);Tu,Tv=lay(gu[f]),lay(gv[f])
 base,nm,rm,ao=[pic(k).reshape(-1,3)[T] for k in('base','normal','rm','ao')];x=nm.astype('f4')/127.5-1;D=unit(Tu*x[:,:1]+Tv*x[:,1:2]+G*np.maximum(x[:,2:],.05));C=(base.astype('f4')/255)**2.2;ro=rm[:,1].astype('f4')/255;ao=ao[:,0].astype('f4')/255
 r_,g_,b_=base.astype('f4').T;flesh=np.clip(((r_-(g_*.75+b_*.25))/np.maximum(24,r_)-.24)/.14,0,1);jaw=mixv(h['jaw'].reshape(-1,1).astype('f4'))[:,0];fang=mixv(h['fang'].reshape(-1,1).astype('f4'))[:,0]
 full=np.ones(n*n,bool);full[T]=False;_,(fy,fx)=distance_transform_edt(full.reshape(n,n),return_indices=True);fill=(fy.astype('i4')*n+fx).ravel()# round every island its colour runs on
 np.savez(out+'/lay.npz',fill=fill,T=T.astype('i4'),P=P,G=G,Tu=Tu,Tv=Tv,D=D,C=C.astype('f4'),ro=ro,ao=ao,flesh=flesh.astype('f4'),jaw=jaw,fang=fang)
say(len(T),'texels of',n*n)
R=np.random.default_rng(3);N3=[gaussian_filter(R.random((64,64,64)).astype('f4'),.7,mode='wrap') for _ in range(3)];N3=[(a-a.mean())/a.std() for a in N3]
def noise(p,size,i=0):# soft noise in space, about -2..2; size: metres of one swell
 q=(p/size+i*7.3)%64;return look(N3[i%3],q.T)
# ---- the same skull as grains six millimetres wide, on which things are smoothed
def grains(size,*A):
 k=np.floor(P/size).astype('i8')+4096;side=(G>0)@np.array([1,2,4]);key=((k[:,0]*8192+k[:,1])*8192+k[:,2])*8+side;_,at=np.unique(key,return_inverse=True);c=np.bincount(at).astype('f4');return at,[np.stack([np.bincount(at,a[:,j]) for j in range(a.shape[1])],1).astype('f4')/c[:,None] if a.ndim>1 else (np.bincount(at,a)/c).astype('f4') for a in A]
def smooth(p,g,vals,spread,near,sel=None,bar=None,edge=None,reach=None,rounds=1):# mean over the neighbours on the same side. edge: which value may not change much, and how much; bar: how much each neighbour counts
 tree=cKDTree(p);sel=np.arange(len(p)) if sel is None else sel;vals=[v.copy() for v in vals]
 for r in range(rounds):
  new=[v[sel].copy() for v in vals]
  for c in np.array_split(np.arange(len(sel)),max(1,len(sel)*near//12000000)):
   d,j=tree.query(p[sel[c]],near,distance_upper_bound=spread*2.4,workers=-1);no=j==len(p);j[no]=0;w=np.exp(-(d/spread)**2/2,where=~no,out=np.zeros_like(d)).astype('f4')*np.maximum((g[j]*g[sel[c]][:,None]).sum(2),0)
   if bar is not None:w*=bar[j]
   if edge is not None:w*=np.exp(-np.maximum(1-(vals[0][j]*vals[0][sel[c]][:,None]).sum(2),0)/edge[sel[c]][:,None])*np.exp(-(d/reach[sel[c]][:,None])**2/2)
   w+=(j==sel[c][:,None])*1e-4;w/=np.maximum(w.sum(1,keepdims=True),1e-9)
   for v,o in zip(vals,new):o[c]=(v[j]*w[...,None]).sum(1) if v.ndim>1 else (v[j]*w).sum(1)
  new[0]=unit(new[0]) if new[0].ndim>1 else new[0]
  for v,o in zip(vals,new):v[sel]=o
 return [v[sel] for v in vals]
def back(p,vals,q,near=4):# from the grains to places between them
 d,j=cKDTree(p).query(q,near,workers=-1);w=(1/(d+1e-3)**2).astype('f4');w/=w.sum(1,keepdims=True);return [(v[j]*w[...,None]).sum(1) if v.ndim>1 else (v[j]*w).sum(1) for v in vals]
at,(cP,cG,cD,cC,cao,cro,cfl,cjaw,cfa)=grains(.0065,P,G,D,C,ao,ro,flesh,jaw,fang);cG=unit(cG);cD=unit(cD);say(len(cP),'grains')
# ---- 1. where the wet flesh is: what is red, lies inside the lips and hangs together; a red scar on the cheek is hide
inside=(cP[:,1]<.02-.0*cP[:,2])&(cP[:,2]>.25);cfl=np.where(inside&(cfa<.01),cfl,0);cfl=smooth(cP,cG,[cfl],.014,24)[0];wet=cfl>.42
# hide this near to it, and turned toward the other jaw or inward, is gum as well: it gives the lip its thickness
d,_=cKDTree(cP[wet]).query(cP,distance_upper_bound=.30,workers=-1);d=np.minimum(d,.30).astype('f4');lowr=ss(.35,.65,cjaw);turn=np.where(lowr>.5,cG[:,1],-cG[:,1]);inward=-cG[:,0]*np.sign(cP[:,0]);far=.040+(.17-.07*lowr)*np.clip(turn,0,1)**1.5+.045*np.clip(inward,0,1);line=ss(far+.030,far-.012,d+.009*noise(cP,.05))*ss(-.30,.10,np.maximum(turn,inward)+.10*noise(cP,.09,1))
line=np.where((cP[:,2]>.35)&(cfa<.01),line,0);cgum=np.maximum(cfl.clip(0,1)*ss(.2,.5,cfl),line).astype('f4')
# ---- 2. the scales lose their lumps: leaning and tone are evened out within each of them, never across its rim
rim=np.clip(ss(.80,.45,cao)+ss(.55,.18,(cD*cG).sum(1)),0,1);bar=1.02-rim;hide=np.where((cfa<.01))[0]
little=ss(1.95,2.25,cP[:,2])*(cjaw<.4)*ss(-.10,-.04,cP[:,1]);sD,sC=smooth(cP,cG,[cD,cC],.0135,30,sel=hide,bar=bar,edge=(.085-.062*little).astype('f4'),reach=(.030-.021*little).astype('f4'),rounds=2);k=np.maximum(rim,.35*little)[hide][:,None];cD2,cC2=cD.copy(),cC.copy();cD2[hide]=unit(sD*(1-k*.55)+cD[hide]*k*.55);cC2[hide]=sC*(1-k*.7)+cC[hide]*k*.7;say('lumps')
# ---- 3. snout, crown and lore get small scales of their own, laid like shingles toward the neck. Brows, lips and cheeks keep the big ones
z=cP[:,2];x_=np.abs(cP[:,0]);y=cP[:,1];eyes=np.min([np.linalg.norm(cP-e[:3],axis=1) for e in h['eyes']],0);holes=np.array([(z>2.80)&(z<3.07)&(x_>.12)&(np.abs(y-.05)<.12)&(cao<.42),(z>2.47)&(z<2.75)&(np.abs(y-.15)<.13)&(x_>.2)&(cao<.42)]);hole=np.min([cKDTree(cP[k]).query(cP,workers=-1,distance_upper_bound=.3)[0].clip(0,.3) for k in holes],0)
crown=ss(.25,.50,cG[:,1])*ss(1.45,1.80,z)*ss(.05,-.03,x_-(.42-.14*(z-2.)));lore=ss(.25,.50,np.abs(cG[:,0]))*ss(2.05,2.20,z)*ss(-.13,-.08,y+.10*ss(2.6,3.,z))*ss(.20,.15,y-.10*(2.6-z).clip(0,1))
want=np.maximum(crown,lore)*ss(.33,.38,eyes)*ss(.035,.060,hole)*(cjaw<.3)*(cfa<.01)*(cgum<.05);LONG_=1.35;flat=lambda p:p*np.array([1,1,1/LONG_],'f4');size=np.where(crown>.4,.056-.018*ss(1.7,3.0,z),.036)*(1+.30*noise(cP,.16).clip(-1.4,1.4))
near=np.where((z>1.1)&(cjaw<.4)&(cfa<.01)&(cgum<.3))[0];pick=R.permutation(near)[:60000];qs=np.zeros((9000,3),'f4');rs=np.zeros(9000,'f4');m=0;fp=flat(cP)
for i in pick:
 r=max(size[i],.022)
 if m and (((qs[:m]-fp[i])**2).sum(1)<(.5*(rs[:m]+r)*1.02)**2).any():continue
 if m<9000:qs[m]=fp[i];rs[m]=r;m+=1
qs=qs[:m];site=cKDTree(qs);_,j=cKDTree(fp).query(qs,24);mine=want[j].mean(1)>.42
_,j=site.query(qs,8);mine=(mine[j].mean(1)>.45);mine&=mine[j].mean(1)>.35;tone=R.normal(0,.11,m).astype('f4');say(m,'scales laid,',int(mine.sum()),'of them kept')
wide=np.where(want>.01)[0];cD3,cC3=smooth(cP,cG,[cD2,cC2],.026,40,sel=wide,bar=np.where(cfa<.01,1.02-rim*.8,0).astype('f4'));cE,cF=cD2.copy(),cC2.copy();cE[wide]=unit(cD3*.75+cD2[wide]*.25);cF[wide]=cC3*.75+cC2[wide]*.25;cH=cao.copy();cH[wide]=np.maximum(cao[wide],.70+.3*cao[wide]);say('ground for them')
# ---- 4. back onto the sheets
D2,C2,E_,F_,H_,a2,gum,rim2,hol=back(cP,[cD2,cC2,cE,cF,cH,cao,cgum,rim,hole.astype('f4')],P);say('back on the sheets')
up=np.where((P[:,2]>1.2)&(jaw<.4)&(gum<.4)&(fang<.01))[0];q=flat(P[up]);q=q+np.stack([noise(P[up],.05,k)*.0055+noise(P[up],.017,k+1)*.0016 for k in range(3)],1);d,j=site.query(q,4,workers=-1);on=mine[j[:,0]];up,q,d,j=up[on],q[on],d[on],j[on];c1=qs[j[:,0]];r=rs[j[:,0]];lean=((q-c1)/r[:,None]*.34).astype('f4');dark=np.ones(len(up),'f4');worn=np.zeros(len(up),'f4')# a low dome
for k in(1,2,3):# each lies with its hind rim over the next: the rim is sharp and worn pale, the front of the next comes out of its shade
 v=qs[j[:,k]]-c1;l=np.maximum(np.linalg.norm(v,axis=1),1e-5);e=np.maximum((d[:,k]**2-d[:,0]**2)/(2*l),0);way=np.clip(v[:,2]/l*1.5,-1,1);under=.5+.5*way;v/=l[:,None];lean+=v*(np.exp(-(e/(.10*r))**2)*(1-under)*1.05+np.exp(-(e/(.26*r))**2)*under*.42)[:,None];dark*=1-np.exp(-e/(.05+.17*under)/r)*(.30+.42*under);worn=np.maximum(worn,np.exp(-((e-.10*r)/(.07*r))**2)*(1-under))
lean[:,2]+=.13;lean-=(lean*E_[up]).sum(1,keepdims=True)*E_[up];D2[up]=unit(E_[up]+lean);C2[up]=F_[up]*((1+tone[j[:,0]])*(.22+.78*dark)*(1+.16*worn))[:,None];a2=a2.copy();a2[up]=H_[up]*(.40+.60*dark);rim2[up]=1-dark;say('small scales on',len(up))
# ---- 5. dry horn: its grain, chips and scratches. Laid on from three sides
def tile(name,px,soft=0):
 a=np.asarray(Image.open(ref/(name+'.png')).convert('RGB').resize((px,px),Image.LANCZOS)).astype('f4')/255;return a
def three(a,metres,also=()):# the picture's x runs along her head on every side
 n_=a.shape[0];w=np.abs(G)**5;w/=w.sum(1,keepdims=True);o=0
 for ax,(u,v) in enumerate(((2,1),(2,0),(0,1))):
  k=np.stack([(P[:,v]/metres+.37*ax)*n_-.5,(P[:,u]/metres+.61*ax)*n_-.5]);g=[look(c,k)*w[:,ax] for c in a.transpose(2,0,1)]
  r=[g[i] for i in range(a.shape[2])];L=np.zeros((len(P),3),'f4')
  if a.shape[2]>=5:L[:,u]+=r[3];L[:,v]+=r[4];r=r[:3]
  o=[p+q for p,q in zip(o,[*r,L])] if ax else [*r,L]
 return o
def slopes(hh,deep):gy,gx=np.gradient(np.pad(hh,4,mode='wrap'));return np.stack([gx,gy],2)[4:-4,4:-4]*deep
a=tile('horn',470);hh=a.mean(2);hh=hh/gaussian_filter(hh,30,mode='wrap')-1;sl=slopes(gaussian_filter(hh,.6,mode='wrap'),1.);sl*=.125/sl.std();g1,_,_,L=three(np.dstack([hh,hh,hh,sl]),.62);dry=(1-gum)*(fang<.01);D2=unit(D2-L*(dry*(1-.5*rim2))[:,None]);patch=noise(P,.11,1)*.5+noise(P,.035,2)*.5;C2=C2*(1+(dry*(g1/hh.std()*.10+patch*.11)).clip(-.6,.8))[:,None];say('horn')
o=np.argsort(P[:,2]);Ps=P[o];zs=Ps[:,2].copy();cut=np.zeros(len(P),'f4');skin=np.where((cgum<.02)&(cfa<.01)&(cP[:,2]>-.1)&(rim<.3))[0]
def scratch(a):
 i,way,long_,deep=a;c,g=cP[i],cG[i];t=unit(np.cross(np.cross(g,way),g)[None])[0].astype('f4');si=np.cross(t,g).astype('f4');l=.02+.16*long_**2.5;lz=l*abs(t[2])+.04;k=slice(np.searchsorted(zs,c[2]-lz),np.searchsorted(zs,c[2]+lz));at=np.where((np.abs(Ps[k,0]-c[0])<l+.03)&(np.abs(Ps[k,1]-c[1])<l+.03))[0]+k.start;q=Ps[at]-c;s_=q@si+.004*np.sin(q@t*40+i);return at,np.exp(-(s_/.0015)**2)*ss(l,l*.5,np.abs(q@t))*(np.abs(q@g)<.035)*(.4+.6*deep)
for k,v in pool.map(scratch,[(i,R.normal(size=3)*np.array([.7,.7,1.6]),R.random(),R.random()) for i in R.choice(skin,260)]):cut[k]=np.maximum(cut[k],v)
cut[o]=cut.copy();C2*=(1+cut*dry*.55)[:,None];say('scratches')
# ---- 6. the mouth: painted flesh, its folds and veins, wet only in places; along the lip a dark band
a=tile('gum',730);lum=a.mean(2);low=gaussian_filter(lum,3,mode='wrap');sl=slopes(low,1.);sl*=.30/sl.std();col=a**2.2;fr,fg,fb,L=three(np.dstack([col.transpose(1,0,2),sl[...,::-1].transpose(1,0,2)]),.95);F=np.stack([fr,fg,fb],1);blot=noise(P,.20)*.55+noise(P,.06,1)*.45;grade=np.array([.86,.80,.84],'f4')*(1+.30*blot.clip(-1.6,1.6))[:,None]
true=ss(.35,.65,back(cP,[cfl],P)[0]);F=F*grade*(.34+.66*true)[:,None]*(.30+.70*ss(.25,.85,a2))[:,None];edge=ss(.30,.70,gum+.10*noise(P,.018,2))*(fang<.02);C2=C2*(1-.45*ss(.02,.45,gum)*(1-edge))[:,None];C2=C2*(1-edge)[:,None]+F*edge[:,None];D2=unit(D2*(1-edge*.25)[:,None]+G*(edge*.25)[:,None]-L*edge[:,None])
wetm=ss(-.35,.95,noise(P,.085,1)*.7+noise(P,.30,2)*.5-(blot*.35))*(.10+.90*true);r2=ro*.55+.40;r2=np.clip(r2+g1/hh.std()*.05+rim2*.08-cut*.06,.5,.98);r2=r2*(1-edge)+(.74-.50*wetm)*edge;r2=np.where(fang>.01,ro,r2)
C2*=(1-.80*ss(.03,.0,hol)*(1-edge))[:,None];a2=a2*(1-.75*ss(.045,.005,hol)*(1-edge))
# ---- 7. out
def sheet(v,name):
 a=np.zeros((n*n,v.shape[1]),'u1');a[T]=(v.clip(0,1)*255+.5).astype('u1');Image.fromarray(a[fill].reshape(n,n,-1).squeeze()).save(f'{out}/{name}.png',compress_level=1)
D2=unit(D2+G*np.maximum(.12-(D2*G).sum(1,keepdims=True),0));tt=(Tu*Tv).sum(1);du,dv,dn=(D2*Tu).sum(1),(D2*Tv).sum(1),(D2*G).sum(1);k=1/np.maximum(1-tt*tt,.2);nn=unit(np.stack([(du-tt*dv)*k,(dv-tt*du)*k,dn],1))
list(pool.map(lambda q:sheet(*q),[(C2.clip(0,1)**(1/2.2),'base'),(nn*.5+.5,'normal'),(np.stack([a2,r2,np.where(fang>.01,0,edge)],1),'arm')]))
say('done')
if len(sys.argv)>4:np.savez(out+'/grain.npz',P=P[::3],D=D2[::3],C=C2[::3],r=r2[::3],a=a2[::3],m=edge[::3])
