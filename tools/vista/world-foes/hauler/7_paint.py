# The last hand on a masked man's pictures: the sculpt's own colours, stone dust on skin, leaf and cord, the mask pale enough to be seen from above, and how dull each of them is.   python 7_paint.py W   bake_* -> hauler_color,normal,orm.png
import sys,numpy as np;from PIL import Image;from scipy import ndimage as nd
W=sys.argv[1]+'/';rd=lambda n:np.asarray(Image.open(W+'bake_'+n+'.png').convert('RGB')).astype('f4')/255;C,RM,N,AO=rd('color'),rd('rm'),rd('normal'),rd('ao')[...,0];S=C.shape[0];L=np.load(W+'low.npz');ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1));K=np.array([.3,.59,.11],'f4')
X=np.zeros((S,S,6),'f4');cov=np.zeros((S,S),bool);I=L['i'];A=np.c_[L['p'],L['n']]
for q,p in zip(L['uv'][I]*S-.5,A[I]):
 a,b,c=q;D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
 if abs(D)<1e-9:continue
 x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+1,S);v,u=np.mgrid[y0:y1,x0:x1];s=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(v-a[1]))/D;t=((b[0]-a[0])*(v-a[1])-(u-a[0])*(b[1]-a[1]))/D;m=(s>=-.02)&(t>=-.02)&(s+t<=1.02);X[v[m],u[m]]=p[0]+s[m][:,None]*(p[1]-p[0])+t[m][:,None]*(p[2]-p[0]);cov[v[m],u[m]]=True
bad=cov&(C.max(2)<.012);J=nd.distance_transform_edt(~cov|bad,return_distances=False,return_indices=True);C,RM,N,X=(q[J[0],J[1]] for q in(C,RM,N,X));AO=AO[J[0],J[1]];print('not met',bad.sum(),'of',cov.sum())
x,y,z,nx,ny,nz=np.moveaxis(X,2,0);lum=C@K;sat=(C[...,0]-C[...,2])/(C.max(2)+1e-3)
mask=ss((z-.030)/.012)*ss((y-1.655)/.006)*(abs(x)<.12)*ss((lum-.30)/.12)
skin=ss((C[...,0]-C[...,1]-.055)/.05)*ss((sat-.28)/.12)*(1-mask)*(1-((y<1.10)&(y>.62)&(abs(x)<.34)&(np.hypot(x/.27,z/.19)>.93)));skin=nd.gaussian_filter(skin,1.2)
def noise(f,seed):# the same in the room, whatever the picture's seams
 r=np.random.RandomState(seed);g=r.rand(48,48,48).astype('f4');return nd.map_coordinates(g,[(q*f)%47 for q in(x+3,y+3,z+3)],order=1)
n=.5*noise(14,1)+.3*noise(37,2)+.2*noise(90,3);up=ss((ny+.25)/1.1);dust=np.clip((.20+.45*up+.30*ss((.62-y)/.5)+.35*ss((a:=abs(x))/.5-.75)*0)*ss((n-.34)/.34)*.5,0,.36)
stone=np.array([.56,.53,.48],'f4');col=C.copy();soft=nd.gaussian_filter(C,(3,3,0));col=np.clip(col+.45*(C-soft),0,1)
sk=col*np.array([.74,.69,.67],'f4');sk=sk*(1-dust[...,None])+(stone*(.55+.75*lum[...,None]))*dust[...,None]
rest=col*np.array([.64,.59,.48],'f4');d2=(dust*.45)[...,None];rest=rest*(1-d2)+stone*(.35+.8*lum[...,None])*d2
m=mask[...,None];g=(lum**.9)[...,None]*np.array([1.06,1.03,.95],'f4')*1.06;stain=(ss((n-.52)/.2)*.16+ss((AO<.72)*1.)*.10)[...,None];g=g*(1-stain*np.array([.7,.95,1.3],'f4'));k=skin[...,None];col=np.clip((sk*k+rest*(1-k))*(1-m)+g*m,0,.90)
V=N*2-1;V[...,2]=np.sqrt(np.clip(1-V[...,0]**2-V[...,1]**2,0,1));N=V*.5+.5;R=.90*(1-k[...,0])+(.58+.34*dust)*k[...,0];R=R*(1-mask)+.52*mask;ao=np.clip(AO,0,1)**1.15;orm=np.stack([ao,np.clip(R+.10*(n-.5),.4,1),np.zeros_like(R)],-1)
J=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True)
for name,q in(('color',col),('orm',orm),('normal',N)):Image.fromarray((np.clip(q[J[0],J[1]],0,1)*255+.5).astype('u1')).save(W+'hauler_'+name+'.png')
Image.open(W+'hauler_color.png').save(W+'bake_color2.png');print('painted; skin',round(float(skin[cov].mean()),3),'mask',round(float(mask[cov].mean()),3),'mean',col[cov].mean(0).round(3))
