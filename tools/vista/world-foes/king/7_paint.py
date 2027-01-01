# The last hand on the King's pictures: silver hair gone white with stone dust where it falls from above, black bare skin, the old burns of the rope round the right shoulder; and the strip for the mouth.   python 7_paint.py W   bake_* -> quarryking_color,normal,orm.png
import sys,numpy as np;from PIL import Image;from scipy import ndimage as nd
W=sys.argv[1]+'/';rd=lambda n:np.asarray(Image.open(W+'bake_'+n+'.png').convert('RGB')).astype('f4')/255;C,RM,N,AO=rd('color'),rd('rm'),rd('normal'),rd('ao')[...,0];S=C.shape[0];L=np.load(W+'low.npz');ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1));K=np.array([.3,.59,.11],'f4')
X=np.zeros((S,S,6),'f4');cov=np.zeros((S,S),bool);I=L['i'];A=np.c_[L['p'],L['n']]
for q,p in zip(L['uv'][I]*S-.5,A[I]):
 a,b,c=q;D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
 if abs(D)<1e-9:continue
 x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+1,S);v,u=np.mgrid[y0:y1,x0:x1];s=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(v-a[1]))/D;t=((b[0]-a[0])*(v-a[1])-(u-a[0])*(b[1]-a[1]))/D;m=(s>=-.02)&(t>=-.02)&(s+t<=1.02);X[v[m],u[m]]=p[0]+s[m][:,None]*(p[1]-p[0])+t[m][:,None]*(p[2]-p[0]);cov[v[m],u[m]]=True
bad=cov&(C.max(2)<.012);J=nd.distance_transform_edt(~cov|bad,return_distances=False,return_indices=True);C,RM,N,X=(q[J[0],J[1]] for q in(C,RM,N,X));AO=AO[J[0],J[1]];print('not met',bad.sum(),'of',cov.sum())
x,y,z,nx,ny,nz=np.moveaxis(X,2,0);lum=C@K;a=abs(x)
def noise(f,seed):
 r=np.random.RandomState(seed);g=r.rand(48,48,48).astype('f4');return nd.map_coordinates(g,[(q*f)%47 for q in(x+6,y+6,z+6)],order=1)
n=.5*noise(5,1)+.3*noise(13,2)+.2*noise(31,3)
# bare skin: hands, feet, face, breast: smooth there, dark and bluish
chest=ss((.62-a)/.06)*ss((y-2.78)/.05)*ss((3.42-y)/.05)*ss((z-.42)/.06);face=ss((.235-a)/.03)*ss((y-3.50)/.05)*ss((4.06-y)/.03)*ss((z-.58)/.05);hand=ss((1.20-.0*a-y)/.05)*(a>2.05);foot=ss((.22-y)/.06)*(a<1.5);flat=ss((.36-lum)/.10);skin=np.clip(np.maximum(np.maximum(chest*flat,face*flat),np.maximum(hand*ss((.44-lum)/.1),foot*ss((.44-lum)/.1))),0,1);skin=nd.gaussian_filter(skin,1.5)
burn=ss((C[...,0]-C[...,2]-.030)/.04)*(x<-.75)*(y>2.7)*(y<3.8)*ss((.38-lum)/.10);burn=nd.gaussian_filter(burn,1.2)
soft=nd.gaussian_filter(C,(3,3,0));col=np.clip(C+.55*(C-soft),0,1);g=(col@K)[...,None]
# the coat: silver, cold in the depth; tips pale; dust on all that looks up, most on back, shoulders and crown
up=ss((ny+.15)/1.0);back=ss((-nz+.2)/1.0)*ss((y-1.5)/1.2);dust=np.clip((.16+.50*np.maximum(up,back*.8)+.15*ss((y-2.4)/1.4))*ss((n-.28)/.36),0,.62)[...,None]
coat=(g**1.12)*np.array([1.18,1.19,1.20],'f4')*1.04*(.86+.28*n[...,None]);coat=coat*(1-dust)+(np.array([.80,.785,.745],'f4')*(.42+.85*g))*dust
coat*=(.55+.45*ss((AO-.25)/.6))[...,None]
sk=col*np.array([.45,.45,.485],'f4');grey=(.16*dust+.05*ss((n-.5)/.2)[...,None]);sk=sk*(1-grey)+np.array([.56,.54,.51],'f4')*grey*(.5+g)
k=skin[...,None];out=coat*(1-k)+sk*k;b=burn[...,None];out=out*(1-b)+(np.array([.20,.105,.085],'f4')*(.6+1.6*g))*b
eye=ss((C[...,0]-C[...,2]-.12)/.08)*face*(abs(y-3.97)<.09);out=out*(1-eye[...,None])+np.clip(col*np.array([.80,.62,.42],'f4'),0,1)*eye[...,None]
V=N*2-1;V[...,2]=np.sqrt(np.clip(1-V[...,0]**2-V[...,1]**2,0,1));N=V*.5+.5;R=.86*(1-skin)+(.50+.30*dust[...,0])*skin;R=R*(1-.35*burn);R=R*(1-eye)+.18*eye;orm=np.stack([np.clip(AO,0,1)**1.2,np.clip(R+.08*(n-.5),.15,1),np.zeros_like(R)],-1)
J=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);P={'color':out[J[0],J[1]],'orm':orm[J[0],J[1]],'normal':N[J[0],J[1]]}
# the strip at the right edge: gum and throat (top half, darker toward the left), tooth (lower half)
w=int(S*.970);h=S//2;u=np.linspace(0,1,S-w)[None,:,None];r=np.random.RandomState(4);gr=nd.gaussian_filter(r.rand(S,S-w),2)[...,None];gr=(gr-gr.min())/np.ptp(gr)
P['color'][:h,w:]=np.array([.24,.085,.080])*(.12+.95*u)*(.8+.4*gr[:h]);P['color'][h:,w:]=np.array([.20,.165,.105])*(.40+.62*u)*(.85+.25*gr[h:]);P['normal'][:,w:]=[.5,.5,1];P['orm'][:h,w:]=[1,.34,0];P['orm'][h:,w:]=[1,.42,0]
for name,q in P.items():Image.fromarray((np.clip(q,0,1)*255+.5).astype('u1')).save(W+'quarryking_'+name+'.png')
Image.open(W+'quarryking_color.png').save(W+'bake_color2.png');print('painted; skin',round(float(skin[cov].mean()),3),'burn',round(float(burn[cov].mean()),4),'eye',round(float(eye[cov].mean()),5),'mean',out[cov].mean(0).round(3))
