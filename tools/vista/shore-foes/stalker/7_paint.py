# The last hand on the Surf stalker's pictures: wet slate over tan, rust in the sail, a hard yellow eye, teeth of bone, dark worn claws.   python 7_paint.py W   bake_* -> stalker_color,normal,orm.png     (the steps are explained in runner/7_paint.py)
import sys,numpy as np;from PIL import Image;from scipy import ndimage as nd;from scipy.spatial import cKDTree
W=sys.argv[1]+'/';rd=lambda n:np.asarray(Image.open(W+'bake_'+n+'.png').convert('RGB')).astype('f4')/255;C,RM,N,AO=rd('color'),rd('rm'),rd('normal'),rd('ao')[...,0];S=C.shape[0];L=np.load(W+'low.npz');ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
X=np.zeros((S,S,3),'f4');cov=np.zeros((S,S),bool)
for q,p in zip(L['uv'][L['i']]*S-.5,L['p'][L['i']]):
 a,b,c=q;D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
 if abs(D)<1e-9:continue
 x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+1,S);v,u=np.mgrid[y0:y1,x0:x1];s=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(v-a[1]))/D;t=((b[0]-a[0])*(v-a[1])-(u-a[0])*(b[1]-a[1]))/D;m=(s>=-.02)&(t>=-.02)&(s+t<=1.02);X[v[m],u[m]]=p[0]+s[m][:,None]*(p[1]-p[0])+t[m][:,None]*(p[2]-p[0]);cov[v[m],u[m]]=True
I=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);X=X[I[0],I[1]];x,y,z=X[...,0],X[...,1],X[...,2];a=abs(x);K=np.array([.3,.59,.11],'f4');lum=C@K
BS=np.interp(z,[-1.44,-.74,-.34,.06,.36,.66,.96,1.26,1.56,1.86],[1.24,1.32,1.40,1.50,1.56,1.57,1.52,1.46,1.43,1.42]);sail=ss((y-BS-.02)/.10)*ss((.13-a)/.03)*ss((z+.6)/.3)*ss((1.6-z)/.3)
EY,EZ=1.3465,2.2585;r=np.hypot(y-EY,z-EZ);warm=C[...,0]-C[...,2]
e0=(warm>.07)&(abs(z-EZ)<.045)&(y>EY-.024)&(y<EY+.018)&(a>.05);eye=nd.gaussian_filter(nd.binary_opening(nd.binary_fill_holes(nd.binary_closing(e0,iterations=5)),iterations=2).astype('f4'),1.);print('eye texels',int((eye>.5).sum()))
lip=np.interp(z,[2.35,2.45,2.55,2.65,2.75,2.82],[1.030,.980,.925,.870,.825,.800]);jt=(z>2.50)&(y<1.10)&(y>lip+.003)&(y<lip+.085)&(a>np.interp(z,[2.5,2.60,2.655,2.675],[.056,.047,.022,-1]))# the teeth of the lower jaw, where the sculpt painted many of them red
red=ss((C[...,0]-np.maximum(C[...,1],C[...,2])-.135)/.07)*(z>1.95)*(y<1.26)*(1-jt);red=nd.gaussian_filter(red.astype('f4'),1)
tooth=jt|((z>2.2)&(y<1.20)&(y>1.10)&(lum>.30)&(red<.3)&(a<.16)&(z>2.32))
claw=nd.gaussian_filter(((y<.13)&(warm>.13)&(((z>1.36))|((z>-.22)&(z<.2)))).astype('f4'),1.2)
# scales: the sculpt has the great ones; between them a finer grain, so that near by the hide does not swim
R0=np.random.RandomState(4);tri=L['p'][L['i']].astype('f8');ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)/2;tc=tri.mean(1);size=np.where(tc[:,2]>1.9,.0095,.0150);k=R0.choice(len(tri),230000,p=(ar/size**2)/(ar/size**2).sum());u,v=R0.rand(2,len(k));m=u+v>1;u[m],v[m]=1-u[m],1-v[m];q=tri[k];Z=q[:,0]+u[:,None]*(q[:,1]-q[:,0])+v[:,None]*(q[:,2]-q[:,0]);sz=size[k];keep=np.ones(len(Z),bool)
for i,j in cKDTree(Z).query_pairs(.0135,output_type='ndarray'):
 if keep[i] and keep[j] and np.linalg.norm(Z[i]-Z[j])<.88*sz[j]:keep[j]=False
Z=Z[keep];sz=sz[keep];cv=nd.binary_dilation(cov,iterations=4);d,id_=cKDTree(Z).query(X[cv],k=2,workers=8);edge=np.zeros((S,S),'f4');edge[cv]=(d[:,1]-d[:,0])/sz[id_[:,0]];tone=np.zeros((S,S),'f4');tone[cv]=R0.normal(size=len(Z))[id_[:,0]];plate=ss(edge/.42);dome=plate*(.75+.25*ss(edge));sc=(1-np.clip(red+eye+tooth+claw,0,1))*(1-.7*sail);sc=nd.gaussian_filter(sc.astype('f4'),2)*.55;print('scales',len(Z))
gx,gy=nd.gaussian_filter(dome,.7,order=(0,1)),nd.gaussian_filter(dome,.7,order=(1,0));mk=nd.binary_erosion(cov);V=N*2-1;V[...,:2]*=.80;V[...,0]-=gx*.8*sc*mk;V[...,1]+=gy*.8*sc*mk
t=np.hypot(V[...,0],V[...,1]);f=.52*np.tanh(t/.52)/np.maximum(t,1e-6);V[...,0]*=f;V[...,1]*=f;V[...,:2]*=(1-.85*eye)[...,None];V[...,:2]*=np.clip(nd.distance_transform_edt(cov)/3.5,0,1)[...,None]
V[...,2]=np.sqrt(np.clip(1-V[...,0]**2-V[...,1]**2,0,1));N=V*.5+.5
# colour, measured on the sheet: slate that is hardly blue, near black in the stripes, tan below, rust between the rays of the sail
H=np.clip(C+.65*(C-nd.gaussian_filter(C,(2.5,2.5,0))),0,1);g=(H@K)[...,None];d_=H-g;cool=ss((-warm+.03)/.09)[...,None];col=np.clip(.80*(g**1.22+d_*(1.12-.42*cool))*np.array([1.0,.99,.93],'f4'),0,1)*(1+sc*(.30*(plate-.72)+.10*tone))[...,None]
rust=(sail*ss((warm-.02)/.10))[...,None];col=col*(1-rust)+np.clip(col*np.array([1.12,.90,.70],'f4'),0,1)*rust
gum=np.stack([lum*.66+.015,lum*.20,lum*.18],-1);col=col*(1-red[...,None])+gum*red[...,None]
root=np.where(y>1.05,ss((1.215-y)/.035),ss((y-lip-.004)/.035));tm=nd.gaussian_filter(tooth.astype('f4'),.8)[...,None];tl=np.clip(lum*1.5*(1+.35*jt)+.10*jt,.10,.74);bone=np.stack([tl*.96,tl*.84,tl*.62],-1)*(.60+.40*root)[...,None];col=col*(1-tm)+bone*tm
cl=claw[...,None];col=col*(1-cl)+np.clip(g*np.array([.62,.48,.34],'f4'),0,1)*cl
for sd in(1,-1):
 e=(eye*(x*sd>0))[...,None];cz=EZ;cy=EY-.002;q=np.hypot(y-cy,z-cz);th=np.arctan2(y-cy,z-cz);ray=.10*np.sin(th*23+3*np.sin(th*5))+.06*np.sin(th*41);tt=np.clip(q/.027,0,1);ir=np.stack([.88-.30*tt**3+.10*ray,.62-.32*tt**2+.10*ray,.05+0*tt],-1);pu=ss((1-np.hypot((z-cz)/.0062,(y-cy)/.017))/.30)[...,None]# an upright slit
 ri=ss((q-.0235)/.005)[...,None];ir=ir*(1-pu)+.010*pu;ir=ir*(1-ri)+np.array([.055,.04,.025],'f4')*ri;lid=ss((y-cy-.0085+.22*(z-cz))/.003)[...,None];ir=ir*(1-lid)+np.array([.03,.026,.022],'f4')*lid;col=col*(1-e)+ir*e
R=RM[...,1];R=np.clip(.62+(R-np.median(R[cov]))*.8+.12*(.7-plate)*sc,.44,.85);R=R+(.72-R)*sail*.6;R=R+(.32-R)*red;R=R+(.36-R)*tm[...,0];R=R+(.09-R)*eye;ao=np.clip(AO**1.12*(1-.18*sc*(1-plate)),0,1);ao=ao+(1-ao)*eye*.7;orm=np.stack([ao,R,np.zeros_like(R)],-1)
for n,q in(('color',col),('orm',orm),('normal',N)):Image.fromarray((np.clip(q[I[0],I[1]],0,1)*255+.5).astype('u1')).save(W+'stalker_'+n+'.png')
Image.fromarray((np.clip(col[I[0],I[1]],0,1)*255+.5).astype('u1')).save(W+'bake_color2.png')
