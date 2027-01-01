# A ROPE MAN out of a Hauler: leaner, the arms longer, no leaves on the shoulders, a second rope crossed over the chest, a belt of stone hooks and coils, one line cut under the eyes of the mask.   python make.py M R
#   M: the Hauler's work folder after ../hauler/7_paint.py     R: this man's own -> low_*.bin, rest.json, ropeman_{color,normal,orm}.png   (then ../../shore-foes/9_pack.mjs R 5600), low.npz and bake_color2.png to look at (see.py)
# The picture is the Hauler's with a strip beside it for the gear (gear.py): 2048 + 512 wide.
import sys,os,json,numpy as np;from PIL import Image;from scipy import ndimage as nd;from scipy.spatial import cKDTree,ConvexHull;from scipy.interpolate import RBFInterpolator
H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H,os.path.join(H,'..','hauler')];import rig;from gear import Gear,hook,pictures
M,R=sys.argv[1]+'/',sys.argv[2]+'/';os.makedirs(R,exist_ok=True);L=np.load(M+'low.npz');P,N,UV,I,G=[L[k].astype('f8') if k!='i' else L[k] for k in('p','n','uv','i','w')];K={k:i for i,k in enumerate(rig.NAMES)};ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1));un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
rd=lambda n:np.asarray(Image.open(M+n+'.png').convert('RGB')).astype('f4')/255;raw,col,nor,orm=rd('bake_color'),rd('hauler_color'),rd('hauler_normal'),rd('hauler_orm');S=raw.shape[0];px=np.clip((UV*S).astype(int),0,S-1);c=raw[px[:,1],px[:,0]];skin=(c[:,0]-c[:,1])>.085
# ---- the bare shoulder under the leaves: how far the skin stands from the middle of the joint, carried on over the top of it
x,y,z=P.T;a=abs(x);O=np.array([.205,1.475,-.045]);LINE=[np.array(q) for q in([(.152,1.72),(.150,1.67),(.105,1.60),(.052,1.51),(0,1.42),(-.08,1.33)],[(.152,1.72),(.155,1.67),(.118,1.58),(.062,1.49),(0,1.42),(-.06,1.35)])]
def band(p):# off the strap he has already, seen from the front and from the back
 D=[]
 for l in LINE:D.append(np.min([np.linalg.norm(p[:,:2]-a_-np.clip((p[:,:2]-a_)@(b_-a_)/((b_-a_)@(b_-a_)),0,1)[:,None]*(b_-a_),axis=1) for a_,b_ in zip(l[:-1],l[1:])],0))
 return np.where(p[:,2]>-.04,D[0],D[1])
low=np.interp(a,[.10,.13,.17,.21,.30,.36],[1.615,1.585,1.535,1.505,1.475,1.47]);Dl=np.linalg.norm(P*np.c_[np.sign(x),np.ones(len(x)),np.ones(len(x))]-O,axis=1);deep=np.minimum(np.minimum(y-low,(a-.112)*1.2),np.where(x>0,band(P)-.034,9));plate=(deep>0)&(Dl<.26);feather=ss(deep[plate]/.016);m=(x<0)&(a>.07)&(a<.34)&(y>1.38)&(y<1.66)&skin&(deep<-.004)
Q=(P[m]*[-1,1,1])-O;r=np.linalg.norm(Q,axis=1);d=Q/r[:,None];k=(d[:,1]>-.55)&(r<.25);d,r=d[k],r[k];o=np.random.RandomState(1).permutation(len(r))[:900]
# a ball to aim for where nothing is known
cap=un(np.array([[.25,1,-.0],[.55,1,.3],[.55,1,-.4],[.8,.7,0],[-.1,1,0]]));D=np.r_[d[o],cap];Y=np.r_[r[o],[.118,.118,.118,.120,.128]];F=RBFInterpolator(D,Y,kernel='thin_plate_spline',smoothing=2e-3,neighbors=None)
q=(P[plate]*np.c_[np.sign(x[plate]),np.ones(plate.sum()),np.ones(plate.sum())])-O;d=un(q);to=O+d*np.clip(F(d),.09,.19)[:,None];e=1e-2;t1=un(np.cross(d,[0,0,1.]));t2=np.cross(d,t1);f=lambda v:(lambda u:u*np.clip(F(u),.09,.19)[:,None])(un(v));n=un(np.cross(f(d+t1*e)-f(d-t1*e),f(d+t2*e)-f(d-t2*e)));n*=np.sign((n*d).sum(1))[:,None];s=np.c_[np.sign(x[plate]),np.ones(plate.sum()),np.ones(plate.sum())];was=np.linalg.norm(to*s-P[plate],axis=1);fe=feather[:,None];P[plate]+=(to*s-P[plate])*fe;N[plate]=un(N[plate]*(1-fe)+n*s*fe);print('leaves taken off',plate.sum(),'moved by',was.mean().round(3),was.max().round(3))
# the leaves lay over each other with slits between: a whole cap under them, half a millimetre deeper, of one plain skin
cr=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);I=I[~(plate[I].all(1)&((cr*N[I].sum(1)).sum(1)<=0))]# undersides of leaves that now look inward
deepest=np.argmax(np.where(plate,deep,-1));tr=cKDTree(P[plate]);pw=G[plate]
for sg in(1,-1):
 th,ph=np.meshgrid(np.linspace(.0,1.9,20),np.linspace(0,2*np.pi,37));ax=un(np.array([.55,1,0]));e1=un(np.cross(ax,[0,0,1.]));e2=np.cross(ax,e1);D=(np.cos(th)[...,None]*ax+np.sin(th)[...,None]*(np.cos(ph)[...,None]*e1+np.sin(ph)[...,None]*e2)).reshape(-1,3);C=O+f(D)*.994;ab=C[:,0];lo=np.interp(ab,[.10,.13,.17,.21,.30,.36],[1.615,1.585,1.535,1.505,1.475,1.47]);C=C*[sg,1,1];ok=(C[:,1]>lo+.004)&(ab>.118)&((sg<0)|(band(C)>.030));n=un(np.cross(f(D+np.cross(D,[.1,.2,1.])*1e-2)-f(D-np.cross(D,[.1,.2,1.])*1e-2),f(D+np.cross(D,np.cross(D,[.1,.2,1.]))*1e-2)-f(D-np.cross(D,np.cross(D,[.1,.2,1.]))*1e-2)));n*=np.sign((n*D).sum(1))[:,None];n=n*[sg,1,1];j=np.arange(37*20).reshape(37,20);q=np.c_[j[:-1,:-1].ravel(),j[1:,:-1].ravel(),j[1:,1:].ravel(),j[:-1,1:].ravel()];q=q[ok[q].all(1)];t3=np.r_[q[:,[0,1,2]],q[:,[0,2,3]]];cr=(np.cross(C[t3[:,1]]-C[t3[:,0]],C[t3[:,2]]-C[t3[:,0]])*n[t3[:,0]]).sum(1);t3[cr<0]=t3[cr<0][:,::-1];t3=t3[abs(cr)>1e-9];use,t3=np.unique(t3,return_inverse=True);t3=t3.reshape(-1,3);I=np.r_[I,t3+len(P)];_,jj=tr.query(C[use],k=6);P=np.r_[P,C[use]];N=np.r_[N,n[use]];G=np.r_[G,pw[jj].mean(1)];UV=np.r_[UV,np.repeat(UV[deepest][None],len(use),0)]
# ---- leaner: every bone draws in what hangs on it, and its children go where that puts them. (girth, length)
LEAN={'Hips':(.90,1),'Spine':(.86,1),'Spine1':(.87,1),'Spine2':(.90,1),'Breath':(.90,1),'Neck':(.86,1.03),'Head':(.97,.97),'Braid':(.95,1),'Shoulder':(.90,.93),'Arm':(.80,1.06),'ForeArm':(.85,1.08),'Twist':(.86,1.08),'Hand':(.96,1.04),'Fingers':(.96,1.04),'FingerTips':(.96,1.04),'Thumb':(.96,1.04),'UpLeg':(.83,1),'Leg':(.86,1),'Foot':(.95,1),'ToeBase':(.95,1)};AT={k:v.copy() for k,v in rig.AT.items()};NEW={};MAP={}
KID={'Shoulder':'Arm','Arm':'ForeArm','ForeArm':'Hand','Twist':'Hand','Hand':'Fingers','Fingers':'FingerTips','UpLeg':'Leg','Leg':'Foot'}
for k,p,_ in rig.B:
 side='Left' if k.startswith('Left') else 'Right' if k.startswith('Right') else '';s=k[len(side):];g,l=LEAN.get(s,(.90,.84) if k.startswith('Skirt') else (1,1));NEW[k]=AT[k]*1. if p is None else MAP[p][1]+MAP[p][0]@(AT[k]-MAP[p][2]);ax=np.array([0,1.,0]) if s not in KID else un(AT[side+KID[s]]-AT[k]);A=g*np.eye(3)+(l-g)*np.outer(ax,ax)
 if s=='FingerTips':ax=un(AT[k]-AT[side+'Fingers']);A=g*np.eye(3)+(l-g)*np.outer(ax,ax)
 MAP[k]=(A,NEW[k],AT[k])
W=G/G.sum(1,keepdims=True);q=np.zeros_like(P);nn=np.zeros_like(P)
for k,i in K.items():
 A,b,o=MAP[k];w=W[:,i:i+1]
 if w.any():q+=w*((P-o)@A.T+b);nn+=w*(N@np.linalg.inv(A))
P,N=q,un(nn);print('\narm',np.linalg.norm(NEW['LeftHand']-NEW['LeftArm']).round(3),'was',np.linalg.norm(AT['LeftHand']-AT['LeftArm']).round(3),'tall',P[:,1].max().round(3))
# ---- the gear
g=Gear(len(rig.NAMES));trunk=W[:,[K[k] for k in('Hips','Spine','Spine1','Spine2','Breath','LeftShoulder','RightShoulder','Neck')]].sum(1)>.55;tree=cKDTree(P[trunk]);TW=W[trunk]
def like(p,keep=None):
 _,j=tree.query(p,k=10);w=TW[j].mean(1)
 if keep:b=np.zeros(w.shape[1],bool);b[[K[k] for k in keep]]=True;w=w*b
 return w/w.sum(1,keepdims=True)
# the second rope, taut round the chest from the right shoulder to the left hip: the hull of him in its own plane
A0,A1=np.array([-.135,1.66]),np.array([.185,1.175]);u=un(A1-A0);mid=(A0+A1)/2;across=np.array([-u[1],u[0]]);T=P[trunk];s=(T[:,:2]-mid)@across;h=abs(s)<.022;X=np.c_[(T[h][:,:2]-mid)@u,T[h][:,2]];X=X[abs(X[:,0])<.34];X=X[ConvexHull(X).vertices];X=np.r_[X,X[:1]];l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))];n_=240;t=np.linspace(0,l[-1],n_,endpoint=False);X=np.c_[np.interp(t,l,X[:,0]),np.interp(t,l,X[:,1])];X=nd.gaussian_filter1d(X,5,axis=0,mode='wrap');C=np.c_[mid[0]+X[:,0]*u[0],mid[1]+X[:,0]*u[1],X[:,1]];tg=un(np.roll(C,-1,0)-np.roll(C,1,0));B=np.r_[across,0];out=un(np.cross(tg,B));out*=np.sign((out*(C-C.mean(0))).sum(1))[:,None];C+=out*.013
g.plait(C,out,.86,lambda p:like(p),closed=True);print('rope round the chest',l[-1].round(2),'m')
# a rope more round the hips, hooks on it and coils
ring=lambda t,y,add=0:(lambda d:d)(None)
hips=(P[:,1]>1.095)&(P[:,1]<1.165)&(W[:,[K['LeftArm'],K['LeftForeArm'],K['LeftHand'],K['LeftTwist'],K['RightArm'],K['RightForeArm'],K['RightHand'],K['RightTwist']]].sum(1)<.1)&(abs(P[:,0])<.33);ZM=-.012;an=np.arctan2(P[hips][:,0],P[hips][:,2]-ZM);rr=np.hypot(P[hips][:,0],P[hips][:,2]-ZM)
ts=np.linspace(-np.pi,np.pi,144,endpoint=False);RR=np.array([np.percentile(rr[abs((an-t+np.pi)%(2*np.pi)-np.pi)<.09],96) for t in ts]);RR=nd.gaussian_filter1d(RR,3,mode='wrap');Rr=lambda t:np.interp(t,ts,RR,period=2*np.pi)
t=np.linspace(0,2*np.pi,150,endpoint=False);BY=1.118;C=np.c_[np.sin(t)*(Rr(t)+.010),BY+.010*np.sin(3*t+1)-.012*np.cos(t),ZM+np.cos(t)*(Rr(t)+.010)];g.tube(C,.0125,lambda p:like(p,['Hips','Spine']),closed=True)
def strip(t):# the two leaves of the skirt it hangs over
 h=(t/(np.pi/4))%8;i=int(h);f=h-i;w=np.zeros(len(rig.NAMES));w[K['Skirt'+rig.STRIPS[i]]]=1-f;w[K['Skirt'+rig.STRIPS[(i+1)%8]]]=f;return w
HB=np.zeros(len(rig.NAMES));HB[K['Hips']]=1
def hangs(t,top,deep):return lambda p:(lambda k:HB[None]*(1-k)+strip(t)[None]*k)(ss((top-p[:,1])/deep)[:,None])
skirt=W[:,[K['Skirt'+s] for s in rig.STRIPS]].sum(1)>.5;ST=P[skirt];
def over(t,y):# how far the leaves stand out there
 A=np.arctan2(ST[:,0],ST[:,2]-ZM);m=(abs((A-t+np.pi)%(2*np.pi)-np.pi)<.16)&(abs(ST[:,1]-y)<.03);return max(Rr(t),np.percentile(np.hypot(ST[m][:,0],ST[m][:,2]-ZM),95)) if m.sum()>5 else Rr(t)
for i,(t,size) in enumerate([(.42,1),(-.50,.94),(1.02,1.08),(-1.12,1),(2.30,1.05),(-2.36,1),(3.05,.92)]):
 e=np.array([np.sin(t),0,np.cos(t)]);sd=np.array([np.cos(t),0,-np.sin(t)]);top=np.array([0,BY-.004,ZM])+e*(Rr(t)+.026);low=np.array([0,BY-.20*size,ZM])+e*(over(t,BY-.16)+.022);dn=un(low-top);w=hangs(t,BY-.02,.06)
 # a loop of cord over the belt, and the hook in it
 loop=[top+e*(.020*np.sin(f))+np.array([0,1,0])*(.024*np.cos(f)) +sd*.006*np.sin(f*.5) for f in np.linspace(0,2*np.pi,14,endpoint=False)];g.tube(np.array(loop),.0055,w,closed=True,sides=5)
 cord=top+dn*.018;g.tube(np.array([cord+dn*f for f in np.linspace(-.005,.045,4)]),.0065,w,sides=5);hook(g,cord+dn*.036,dn,sd*(1 if i%2 else -1),e,.150*size,w)
for t,many in((1.62,4),(-1.66,4)):# two coils, one on either hip
 for j in range(many):
  tj=t+(j-(many-1)/2)*.13;e=np.array([np.sin(tj),0,np.cos(tj)]);sd=np.array([np.cos(tj),0,-np.sin(tj)]);deep=.25+.035*((j*2)%3);wide=.062+.006*((j*5)%3);b=over(tj,BY-.18)+.018+.010*(j%2);f=np.linspace(0,2*np.pi,34,endpoint=False);v=(1-np.cos(f))/2;C=np.array([0,0,ZM])+np.outer((Rr(tj)+.022)*(1-v)+b*v+.006*np.sin(f),e)+np.outer(wide*np.sin(f)*(.55+.45*v),sd);C[:,1]=BY+.012-deep*v;g.tube(C,.0095,hangs(tj,BY-.02,.08),closed=True,sides=6)
 tj=t;e=np.array([np.sin(tj),0,np.cos(tj)]);sd=np.array([np.cos(tj),0,-np.sin(tj)]);f=np.linspace(0,2*np.pi,18,endpoint=False)
 for q in(-.010,.006,.022):C=np.array([0,BY-.055+q,ZM])+e*(Rr(tj)+.030)+np.outer(np.cos(f)*.026,e)+np.outer(np.sin(f)*.066,sd);g.tube(C,.0075,hangs(tj,BY-.02,.08),closed=True,sides=5)
# ---- the picture
X=np.zeros((S,S,4),'f4');cov=np.zeros((S,S),bool);A=np.c_[L['p'],plate.astype('f4')]
for q,p in zip(L['uv'][L['i']]*S-.5,A[L['i']]):
 a0,b,c0=q;D=(b[0]-a0[0])*(c0[1]-a0[1])-(c0[0]-a0[0])*(b[1]-a0[1])
 if abs(D)<1e-9 or not(p[:,3].any() or p[0,1]>1.6 and p[0,2]>.0):continue
 x0,y0=np.maximum(np.floor(q.min(0)).astype(int)-2,0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+3,S);v,uu=np.mgrid[y0:y1,x0:x1];s=((uu-a0[0])*(c0[1]-a0[1])-(c0[0]-a0[0])*(v-a0[1]))/D;t=((b[0]-a0[0])*(v-a0[1])-(uu-a0[0])*(b[1]-a0[1]))/D;e=2.2/max(4,np.sqrt(abs(D)));m=(s>=-e)&(t>=-e)&(s+t<=1+e)&~(cov[y0:y1,x0:x1]&((s<0)|(t<0)|(s+t>1)));X[v[m],uu[m]]=p[0]+s[m][:,None]*(p[1]-p[0])+t[m][:,None]*(p[2]-p[0]);cov[v[m],uu[m]]=True
def noise(f,seed):r=np.random.RandomState(seed);b=r.rand(48,48,48).astype('f4');return nd.map_coordinates(b,[(q*f)%47 for q in(X[...,0]+3,X[...,1]+3,X[...,2]+3)],order=1)
k=(ss(X[...,3]*1.6-.3)*cov)[...,None];nz=.5*noise(14,1)+.3*noise(37,2)+.2*noise(90,3);sk=np.median(col[px[skin&(L['p'][:,1]>1.35)&(L['p'][:,1]<1.55)][:,1],px[skin&(L['p'][:,1]>1.35)&(L['p'][:,1]<1.55)][:,0]],axis=0);print('skin',sk.round(3))
dust=ss((nz-.50)/.30)[...,None]*.30;new=sk*(.84+.52*nz)[...,None]*(1-dust)+np.array([.40,.36,.30])*dust;col=col*(1-k)+new*k;nor=nor*(1-k)+np.array([.5,.5,1.])*k;orm=orm*(1-k)+np.stack([np.full((S,S),.96),.66+.2*nz,np.zeros((S,S))],-1)*k
# one line under the eyes, from one edge of the mask to the other: cut, and dark with use
mask=cov&(X[...,2]>.030)&(X[...,1]>1.655)&(abs(X[...,0])<.12)&(raw@np.array([.3,.59,.11],'f4')>.28);ly=1.7525-.45*X[...,0]**2;w=abs(X[...,1]-ly)/.0042;cut=(ss(1.25-w)*mask)[...,None];lip=(ss(1-abs(w-1.7)/.7)*mask)[...,None];col=col*(1-cut*.93)*(1+.06*lip);orm[...,0]*=1-.6*cut[...,0];print('cut',int((cut>.5).sum()))
gc,gn,go=pictures(S);big=lambda a,b:np.concatenate([a,b],1);u_=S/(S+gc.shape[1]);GP,GN,GU,GW,GI=g.done();GU=np.c_[u_+GU[:,0]*(1-u_),GU[:,1]]
P,N,UV,W,I=np.r_[P,GP],np.r_[N,GN],np.r_[UV*[u_,1],GU],np.r_[W,GW],np.r_[I,GI+len(P)]
for n,q in(('color',big(col,gc)),('normal',big(nor,gn)),('orm',big(orm,go))):Image.fromarray((np.clip(q,0,1)*255+.5).astype('u1')).save(R+'ropeman_'+n+'.png')
Image.open(R+'ropeman_color.png').save(R+'bake_color2.png');np.savez(R+'low.npz',p=P.astype('f4'),n=N.astype('f4'),uv=UV.astype('f4'),i=I,w=W.astype('f4'));o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);o=np.where(w>0,o,0)
for k,a_,t in(('p',P,'f4'),('n',N,'f4'),('uv',UV,'f4'),('i',I,'u4'),('j',o,'u1'),('w',w,'f4')):np.asarray(a_).astype(t).tofile(R+'low_'+k+'.bin')
go_=lambda b,p:(MAP[b][1]+MAP[b][0]@(np.array(p)-MAP[b][2])).round(4).tolist();json.dump({'bones':[[n,p,NEW[n].round(5).tolist()] for n,p,_ in rig.B],'kind':'ropeman','points':{k:[v[0],*go_(v[0],v[1:])] for k,v in rig.POINTS.items()},'height':round(float(P[:,1].max()),3),'length':round(float(np.ptp(P[:,2])),3),'ball':[0,.9,0,1.9]},open(R+'rest.json','w'));json.dump([[n,p,NEW[n].round(5).tolist()] for n,p,_ in rig.B],open(R+'bones.json','w'));print('corners',len(P),'triangles',len(I),'of them gear',len(GI))
