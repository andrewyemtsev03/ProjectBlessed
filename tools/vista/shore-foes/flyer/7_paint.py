# The last hand on the flyer's pictures: umber and dried blood on the body, burnt orange skin, fine scales on hide and arms only, a wet eye and mouth.   python 7_paint.py W   bake_* -> flyer_color,normal,orm.png     (the steps are explained in runner/7_paint.py)
import sys,numpy as np;from PIL import Image;from scipy import ndimage as nd;from scipy.spatial import cKDTree
W=sys.argv[1]+'/';rd=lambda n:np.asarray(Image.open(W+'bake_'+n+'.png').convert('RGB')).astype('f4')/255;C,RM,N,AO=rd('color'),rd('rm'),rd('normal'),rd('ao')[...,0];S=C.shape[0];L=np.load(W+'low.npz');ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
X=np.zeros((S,S,3),'f4');cov=np.zeros((S,S),bool)
for q,p in zip(L['uv'][L['i']]*S-.5,L['p'][L['i']]):
 a,b,c=q;D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
 if abs(D)<1e-9:continue
 x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+1,S);v,u=np.mgrid[y0:y1,x0:x1];s=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(v-a[1]))/D;t=((b[0]-a[0])*(v-a[1])-(u-a[0])*(b[1]-a[1]))/D;m=(s>=-.02)&(t>=-.02)&(s+t<=1.02);X[v[m],u[m]]=p[0]+s[m][:,None]*(p[1]-p[0])+t[m][:,None]*(p[2]-p[0]);cov[v[m],u[m]]=True
I=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);X=X[I[0],I[1]];x,y,z=X[...,0],X[...,1],X[...,2];a=abs(x);K=np.array([.3,.59,.11],'f4');lum=C@K
skin=nd.gaussian_filter((ss((C[...,0]-C[...,2]-.20)/.12)*ss((a-.14)/.05)*(z<.30)).astype('f4'),1.5);horn=ss((z-.80)/.12)*(y>.52)
EY,EZ=.637,.814;r=np.hypot(y-EY,z-EZ);eye=(1-ss((r-.024)/.005))*(a>.035)*(a<.12)*(abs(C[...,0]-C[...,2])>-1)
# scales
R0=np.random.RandomState(4);tri=L['p'][L['i']].astype('f8');ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)/2;tc=tri.mean(1);size=np.where(tc[:,2]>.62,.0055,.0085);body=(abs(tc[:,0])<.24)|(tc[:,2]>.10);k=R0.choice(len(tri),200000,p=(ar*body/size**2)/(ar*body/size**2).sum());u,v=R0.rand(2,len(k));m=u+v>1;u[m],v[m]=1-u[m],1-v[m];q=tri[k];Z=q[:,0]+u[:,None]*(q[:,1]-q[:,0])+v[:,None]*(q[:,2]-q[:,0]);sz=size[k];keep=np.ones(len(Z),bool)
for i,j in cKDTree(Z).query_pairs(.0078,output_type='ndarray'):
 if keep[i] and keep[j] and np.linalg.norm(Z[i]-Z[j])<.88*sz[j]:keep[j]=False
Z=Z[keep];sz=sz[keep];cv=nd.binary_dilation(cov,iterations=4);d,id_=cKDTree(Z).query(X[cv],k=2,workers=8);edge=np.zeros((S,S),'f4');edge[cv]=(d[:,1]-d[:,0])/sz[id_[:,0]];tone=np.zeros((S,S),'f4');tone[cv]=R0.normal(size=len(Z))[id_[:,0]];plate=ss(edge/.42);dome=plate*(.75+.25*ss(edge));sc=(1-skin)*(1-eye)*(1-.75*horn)*(1-.6*((y>.74)&(z>.3)));sc=nd.gaussian_filter(sc.astype('f4'),2)*.8;print('scales',len(Z))
gx,gy=nd.gaussian_filter(dome,.7,order=(0,1)),nd.gaussian_filter(dome,.7,order=(1,0));mk=nd.binary_erosion(cov);V=N*2-1;V[...,:2]*=(.70-.38*skin)[...,None];V[...,0]-=gx*1.0*sc*mk;V[...,1]+=gy*1.0*sc*mk
t=np.hypot(V[...,0],V[...,1]);f=.55*np.tanh(t/.55)/np.maximum(t,1e-6);V[...,0]*=f;V[...,1]*=f;V[...,:2]*=(1-.8*eye)[...,None];V[...,:2]*=np.clip(nd.distance_transform_edt(cov)/3.5,0,1)[...,None];# flat at the seams: no light line there
V[...,2]=np.sqrt(np.clip(1-V[...,0]**2-V[...,1]**2,0,1));N=V*.5+.5
# colour: what was light grey-pink becomes umber and old blood; the skin of the wing burns orange, brown at the bones and dirty toward its torn edge
H=np.clip(C+.6*(C-nd.gaussian_filter(C,(2.5,2.5,0))),0,1);g=(H@K)[...,None];back=ss((y-.60)/.07)[...,None]
hide=np.clip(.70*(g**1.22+(H-g)*.95)*np.array([.98,.97,.86],'f4')*(1-.22*back),0,1)*(1+sc*(.34*(plate-.72)+.10*tone))[...,None]
web=np.clip(.80*(g**1.12+(H-g)*1.02)*np.array([.98,1.03,.80],'f4'),0,1);col=hide*(1-skin[...,None])+web*skin[...,None]
# red ridge of the crest, bone-coloured beak
cr=(ss((y-.72)/.10)*(z>.30))[...,None];col=col*(1-cr)+np.clip(col*np.array([1.14,.90,.80],'f4'),0,1)*cr;bk=(ss((z-.95)/.3)*(y>.52))[...,None];col=col*(1-bk*.5)+np.clip(col*np.array([1.18,1.12,1.0],'f4'),0,1)*bk*.5
red=ss((C[...,0]-np.maximum(C[...,1],C[...,2])-.10)/.10)*(z>.66)*(y<.56)*(1-skin);ins=red*ss((.85-AO)/.25);gum=np.stack([lum*.62+.02,lum*.17,lum*.15],-1);col=col*(1-ins[...,None])+gum*ins[...,None]
for sd in(1,-1):
 e=(eye*(x*sd>0))[...,None];th=np.arctan2(y-EY,z-EZ);ray=.10*np.sin(th*23+3*np.sin(th*5));q=np.clip(r/.0165,0,1);ir=np.stack([.86-.26*q**3+.1*ray,.52-.24*q**2+.08*ray,.04+0*q],-1);pu=ss((.0062-r)/.0016)[...,None];ri=ss((r-.0140)/.003)[...,None];ir=ir*(1-pu)+.012*pu;ir=ir*(1-ri)+np.array([.05,.03,.02],'f4')*ri;lid=ss((y-EY-.0088+.40*(z-EZ))/.0025)[...,None];ir=ir*(1-lid)+np.array([.05,.035,.025],'f4')*lid;col=col*(1-e)+ir*e
R=RM[...,1];R=np.clip(.70+(R-np.median(R[cov]))*.8+.12*(.7-plate)*sc,.5,.92);R=R*(1-skin)+(R*.3+.95*.7)*skin;R=R+(.34-R)*ins;R=R+(.10-R)*eye*(r<.018);ao=np.clip(AO**1.1*(1-.18*sc*(1-plate)),0,1);ao=ao+(1-ao)*eye*.7;orm=np.stack([ao,R,np.zeros_like(R)],-1)
for n,q in(('color',col),('orm',orm),('normal',N)):Image.fromarray((np.clip(q[I[0],I[1]],0,1)*255+.5).astype('u1')).save(W+'flyer_'+n+'.png')
Image.fromarray((np.clip(col[I[0],I[1]],0,1)*255+.5).astype('u1')).save(W+'bake_color2.png')
