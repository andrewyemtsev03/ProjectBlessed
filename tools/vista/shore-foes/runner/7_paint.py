# The last hand on the runner's pictures: old blood instead of pink, a wet eye and mouth, dark claws and spines, the relief of the scales in the colour.   python 7_paint.py W   bake_* -> runner_color,normal,orm.png
import sys,numpy as np;GAIN,GAMMA,SAT,TINT=.80,1.16,1.28,np.array([.99,1.0,.80],'f4');from PIL import Image;from scipy import ndimage as nd
W=sys.argv[1]+'/';rd=lambda n:np.asarray(Image.open(W+'bake_'+n+'.png').convert('RGB')).astype('f4')/255;C,RM,N,AO=rd('color'),rd('rm'),rd('normal'),rd('ao')[...,0];S=C.shape[0];L=np.load(W+'low.npz')
# where on it every point of the pictures lies
X=np.zeros((S,S,3),'f4');cov=np.zeros((S,S),bool)
for q,p in zip(L['uv'][L['i']]*S-.5,L['p'][L['i']]):
 a,b,c=q;D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
 if abs(D)<1e-9:continue
 x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+1,S);v,u=np.mgrid[y0:y1,x0:x1];s=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(v-a[1]))/D;t=((b[0]-a[0])*(v-a[1])-(u-a[0])*(b[1]-a[1]))/D;m=(s>=-.02)&(t>=-.02)&(s+t<=1.02);X[v[m],u[m]]=p[0]+s[m][:,None]*(p[1]-p[0])+t[m][:,None]*(p[2]-p[0]);cov[v[m],u[m]]=True
i=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);X=X[i[0],i[1]];x,y,z=X[...,0],X[...,1],X[...,2];ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1));lum=C@np.array([.3,.59,.11],'f4')
# the hollows between the scales, from the slope of the normals: dark there, a little lighter on the scales
nx,ny=N[...,0]*2-1,N[...,1]*2-1;cv=np.zeros((S,S),'f4')
for r in(1,2.5):cv+=nd.gaussian_filter(nx,r,order=(0,1))*r-nd.gaussian_filter(ny,r,order=(1,0))*r
cv[~nd.binary_erosion(cov,iterations=2)]=0;cv=np.clip(cv/.22,-1,1);head=ss((z-.83)/.05);rnd=nd.gaussian_filter(np.random.RandomState(5).rand(S,S).astype('f4'),4);rnd=(rnd-rnd.mean())/rnd.std()
eye=np.minimum(np.hypot(np.hypot(abs(x)-.041,y-.876),z-.9235),9);red=ss((C[...,0]-np.maximum(C[...,1],C[...,2]*.9)-.10)/.14)*ss((z-.82)/.05)*(1-ss(((C[...,1]-C[...,2])-.10)/.08));inside=red*ss((.80-AO)/.25)
# scales: every texel belongs to the nearest of many thousand seeds spread over the skin; between two scales runs a groove. Fine on the face, larger on shin and tail
from scipy.spatial import cKDTree
R0=np.random.RandomState(2);tri=L['p'][L['i']].astype('f8');ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)/2;tz,ty=tri[:,:,2].mean(1),tri[:,:,1].mean(1);size=np.interp(tz,[-1.1,-.6,0,.55,.82,.9,1.1],[.0050,.0058,.0062,.0058,.0044,.0036,.0030]);size=np.where((ty<.33),.0060,size);k=R0.choice(len(tri),220000,p=(ar/size**2)/(ar/size**2).sum());u,v=R0.rand(2,len(k));m=u+v>1;u[m],v[m]=1-u[m],1-v[m];q=tri[k];Z=q[:,0]+u[:,None]*(q[:,1]-q[:,0])+v[:,None]*(q[:,2]-q[:,0]);sz=size[k]
keep=np.ones(len(Z),bool);tr=cKDTree(Z)# throw out who stands too near another: evenly spread
for a_,b_ in tr.query_pairs(.0056,output_type='ndarray'):
 if keep[a_] and keep[b_] and np.linalg.norm(Z[a_]-Z[b_])<.88*sz[b_]:keep[b_]=False
Z=Z[keep];sz=sz[keep];cv_=nd.binary_dilation(cov,iterations=6);d,id_=cKDTree(Z).query(X[cv_],k=2,workers=8);edge=np.zeros((S,S),'f4');edge[cv_]=(d[:,1]-d[:,0])/sz[id_[:,0]];tone=np.zeros((S,S),'f4');tone[cv_]=R0.normal(size=len(Z))[id_[:,0]];plate=ss(edge/.42);dome=plate*(.75+.25*ss(edge/1.0));print('scales',len(Z))
bare=np.clip(red+ss((.026-eye)/.006)+((y<.045)&(z>.205)&(lum<.4)),0,1);sc=nd.gaussian_filter((1-bare).astype('f4'),2)*.9
gx,gy=nd.gaussian_filter(dome,.7,order=(0,1)),nd.gaussian_filter(dome,.7,order=(1,0));mask=nd.binary_erosion(cov,iterations=1);gx*=mask;gy*=mask
V=N*2-1;V[...,:2]*=.72;V[...,0]-=gx*1.15*sc;V[...,1]+=gy*1.15*sc;V/=np.linalg.norm(V,axis=2,keepdims=True)+1e-9;N=V*.5+.5
soft=nd.gaussian_filter(C,(2.5,2.5,0));hide=np.clip(C+.55*(C-soft),0,1);hide=hide*(1+.05*cv+sc*(.34*(plate-.72)+.085*tone))[...,None]
# olive over sand as on the sheet, measured there: less yellow, more between stripe and ground
g=(hide@np.array([.3,.59,.11],'f4'))[...,None];hide=np.clip(GAIN*(np.clip(g,0,1)**GAMMA+(hide-g)*SAT)*TINT,0,1)
# blood: thick along the lips, broken by the scales farther up, and where the sculpt was painted pink all over there is hide again
lip=np.where(y>.80,ss((.849-y)/.013)*.9+.25*ss((z-1.06)/.03),.45+.3*ss((z-1.0)/.04));bl=ss((lip*1.5-.50+rnd*.30-.22*plate*(rnd<.8)+.05*tone)/.30)
under=np.stack([lum*.66+.03]*3,-1)*np.array([1.12,.95,.60],'f4')*(1+sc*0+.30*(plate-.72)+.06*tone)[...,None];gum=np.stack([lum*.62+.01,lum*.20,lum*.17],-1);blood=np.stack([lum*.62+.055,lum*.05+.008,lum*.035+.006],-1)*(.85+.25*plate)[...,None]
skin=hide*(1-red[...,None])+under*red[...,None];out=red*(1-inside);sm=ss((z-.965)/.06)*(1-red)*ss((rnd+.25*tone-.42)/.5)*.75;wetb=np.clip(out*bl+sm,0,1);col=skin*(1-wetb[...,None])+blood*wetb[...,None];col=col*(1-inside[...,None])+gum*inside[...,None]
# the outer half of the lips where the shade already begins stays red: no pale seam between gum and blood
e=(C[...,0]>.42)&(C[...,0]-C[...,2]>.26)&(eye<.03);e=nd.gaussian_filter(nd.binary_fill_holes(nd.binary_closing(e,iterations=6)).astype('f4'),1.2);k=e[...,None];iris=col
for sd in(1,-1):# a round pupil, a yellow iris that darkens to its rim, the lid drawn low over it towards the nose: it glares
 m=(e>.6)&(x*sd>0);cy,cz=.8770,.9235;r=np.hypot(y-cy,z-cz);print('eye radius',np.percentile(r[m],95).round(4));a=np.arctan2(y-cy,z-cz);ray=.10*np.sin(a*23+3*np.sin(a*5))+.07*np.sin(a*41);t=np.clip(r/.0105,0,1);ir=np.stack([.84-.26*t**3+.10*ray,.64-.30*t**2+.10*ray,.045+0*t],-1);pu=ss((.0040-r)/.0011)[...,None];ri=ss((r-.0092)/.0022)[...,None];ir=ir*(1-pu)+.012*pu;ir=ir*(1-ri)+np.array([.05,.035,.02],'f4')*ri;lid=ss((y-cy-.0036+.42*(z-cz))/.0016)[...,None];ir=ir*(1-lid)+np.array([.045,.036,.022],'f4')*lid;q=(k*(x*sd>0)[...,None]);col=col*(1-q)+ir*q
claw=((y<.045)&(z>.205)|(y<.47)&(abs(x)>.10)&(z>.54)&(z<.63))&(lum<.42);claw=nd.gaussian_filter(claw.astype('f4'),1.5)
R=RM[...,1];R=np.clip(.70+(R-np.median(R[cov]))*.8+.12*(.7-plate)*sc,.5,.92);wet=np.maximum(inside,wetb*.75);R=R+(.34-R)*wet;R=R+(.10-R)*e;R=R+(.42-R)*claw*.8
ao=np.clip(AO**1.15*(1-.18*sc*(1-plate)),0,1);ao=ao+(1-ao)*e*.7;orm=np.stack([ao,R,np.zeros_like(R)],-1);N[...,:2]=.5+(N[...,:2]-.5)*(1-.8*e[...,None])
# no normal leans so far that it looks away from who looks at it: there it mirrored the sky in torn pale patches. And every picture is filled out between its islands
q=N*2-1;t=np.hypot(q[...,0],q[...,1]);f=.50*np.tanh(t/.50)/np.maximum(t,1e-6);q[...,0]*=f;q[...,1]*=f;q[...,2]=np.sqrt(np.clip(1-q[...,0]**2-q[...,1]**2,0,1));N=q*.5+.5
i=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);col,orm,N=(a[i[0],i[1]] for a in (col,orm,N))
for n,a in(('color',col),('orm',orm),('normal',N)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'runner_'+n+'.png')
Image.fromarray((np.clip(col,0,1)*255+.5).astype('u1')).save(W+'bake_color2.png');print('painted; eye',int((e>.5).sum()),'points, red',int((red>.5).sum()))
