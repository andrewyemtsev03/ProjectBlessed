# The last hand on the Tusk hog's pictures: black-brown with a pale crest as on the approved sheet, a small wet eye, stained ivory, a damp snout, dried mud on the legs; and in the strip at the right edge the bristles that stand on the coat.   python 7_paint.py W   bake_* -> hog_color,normal,orm.png, blades.npy      python 7_paint.py W barn: the Barn hog's coat on the same body, grey-brown, no stripe, hardly a scar, half as large -> W/barn/barnhog_*.png
import sys,numpy as np;from PIL import Image;from scipy import ndimage as nd;from scipy.cluster.vq import kmeans2
W=sys.argv[1]+'/';barn=sys.argv[2:]==['barn'];rd=lambda n:np.asarray(Image.open(W+'bake_'+n+'.png').convert('RGB')).astype('f4')/255;C,RM,N,AO=rd('color'),rd('rm'),rd('normal'),rd('ao')[...,0];S=C.shape[0];L=np.load(W+'low.npz');ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1));K=np.array([.3,.59,.11],'f4')
bad=nd.binary_dilation(C.max(2)<.012,iterations=3);J=nd.distance_transform_edt(bad,return_distances=False,return_indices=True);C=C[J[0],J[1]];N=np.where(bad[...,None],np.array([.5,.5,1],'f4'),N)# where the deep fur of the rump was missed
X=np.zeros((S,S,3),'f4');cov=np.zeros((S,S),bool)
for q,p in zip(L['uv'][L['i']]*S-.5,L['p'][L['i']]):
 a,b,c=q;D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
 if abs(D)<1e-9:continue
 x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+1,S);v,u=np.mgrid[y0:y1,x0:x1];s=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(v-a[1]))/D;t=((b[0]-a[0])*(v-a[1])-(u-a[0])*(b[1]-a[1]))/D;m=(s>=-.02)&(t>=-.02)&(s+t<=1.02);X[v[m],u[m]]=p[0]+s[m][:,None]*(p[1]-p[0])+t[m][:,None]*(p[2]-p[0]);cov[v[m],u[m]]=True
I=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);X=X[I[0],I[1]]
ridge=lambda z:np.interp(z,[-.9,-.7,-.5,-.34,-.2,-.1,0,.1,.3,.45,.56,.66],[.70,.78,.81,.81,.84,.90,.94,.94,.89,.80,.79,.75])
def coat(rgb,x,y,z):# the fur's own colour, wherever a hair stands
 g=(rgb@K)[...,None];d=rgb-g;crest=(ss((y-ridge(z)+.07)/.06)*ss((z+.95)/.25)*ss((.78-z)/.08)*ss((.085-abs(x))/.045))[...,None];low=ss((.34-y)/.12)[...,None]
 dark=.36*g**1.14*np.array([1.03,.985,.92],'f4')+d*.50;pale=(1.5*g**.98)*np.array([1.03,.985,.88],'f4')+d*.55;mud=.86*g*np.array([1.03,.98,.89],'f4')+d*.6;c=dark*(1-crest)+pale*crest
 if barn:c=(.80*g**.96)*np.array([1.05,.97,.86],'f4')*(1+.16*np.sin(3.1*x+5.3*z+1.)*np.sin(4.7*y-3.9*z))[...,None]+d*.40
 return np.clip(c*(1-low)+mud*low,0,1)
x,y,z=X[...,0],X[...,1],X[...,2];a=abs(x);lum=C@K;soft=nd.gaussian_filter(C,(3,3,0));H=np.clip(C+.55*(C-soft),0,1);col=coat(H,x,y,z)
warm=C[...,0]-C[...,2];tusk=(a>.070)&(z>.77)&(z<.885)&(y>.485)&(warm>.20)&(lum>.33);tusk=nd.gaussian_filter(nd.binary_closing(tusk,iterations=3).astype('f4'),1.2)[...,None]
scar=(ss((C[...,0]-C[...,1]-.105)/.06)*(1-tusk[...,0])*(y>.42)*(z<.60))[...,None]*(.25 if barn else 1);col=col*(1-.75*scar)+np.clip(np.stack([lum*1.02,lum*.56,lum*.46],-1),0,1)*.75*scar
st=ss((y-.515)/.07)[...,None];ivory=np.clip(lum[...,None]*1.02,0,.80)*np.array([1.0,.90,.70],'f4');ivory=ivory*(.45+.55*st)*(np.array([.92,.80,.62],'f4')*(1-st)+st);col=col*(1-tusk)+ivory*tusk
sn=(ss((z-.915)/.03)*(1-tusk[...,0]))[...,None];col=col*(1-sn)+np.clip(lum[...,None]**1.05*np.array([.86,.66,.58],'f4')*.85,0,1)*sn# the disc of the snout is bare
mouth=((a<.052)&(z>.735)&(z<.918)&(y>np.interp(z,[.74,.79,.85,.915],[.505,.497,.474,.452]))&(y<np.interp(z,[.74,.79,.85,.915],[.565,.552,.520,.486]))&(AO<.80));mouth=nd.gaussian_filter(nd.binary_closing(mouth,iterations=2).astype('f4'),1.)[...,None];col=col*(1-mouth)+np.stack([lum*.50+.03,lum*.17+.008,lum*.15+.008],-1)*mouth
EY,EZ=.7200,.6800;r=np.hypot((y-EY)/.0085,(z-EZ)/.0115);eye=(ss((1.15-r)/.25)*(a>.05))[...,None];iris=np.array([.20,.090,.030],'f4')*(1-ss((.55-r)/.2))[...,None]+.006;col=col*(1-eye)+iris*eye;rim=(ss((2.1-r)/.9)*(1-eye[...,0])*(a>.05))[...,None];col*=1-.55*rim
hoof=(ss((.055-y)/.02)*(1-ss((lum-.5)/.2)))[...,None];col=col*(1-hoof)+np.clip(lum[...,None]*np.array([.62,.55,.46],'f4'),0,1)*hoof
V=N*2-1;V[...,:2]*=.95;t=np.hypot(V[...,0],V[...,1]);f=.62*np.tanh(t/.62)/np.maximum(t,1e-6);V[...,0]*=f;V[...,1]*=f;V[...,:2]*=(1-.9*eye)*np.clip(nd.distance_transform_edt(cov)/3.,0,1)[...,None];V[...,2]=np.sqrt(np.clip(1-V[...,0]**2-V[...,1]**2,0,1));N=V*.5+.5
R=RM[...,1];R=np.clip(.86+(R-np.median(R[cov]))*.7,.68,.97);e,t_,sn,m_=eye[...,0],tusk[...,0],sn[...,0],mouth[...,0];R=R+(.48-R)*sn;R=R+(.34-R)*t_;R=R+(.35-R)*m_;R=R+(.08-R)*e;ao=np.clip(AO**1.1,0,1);ao=ao+(1-ao)*e*.7;orm=np.stack([ao,R,np.zeros_like(R)],-1)
col,orm,N=(q[I[0],I[1]].copy() for q in(col,orm,N))
# ---- the bristles: 64 kinds of hair, one below the other, root to tip from left to right
F=np.load(W+'tufts.npy');tip=F[:,1];rgb=coat(np.clip(F[:,2].astype('f4')*1.05,0,1),*tip.T);np.random.seed(3);ce,kind=kmeans2(rgb.astype('f8'),64,minit='++',iter=25);x0=int(.968*S);w=S-x0;u=np.linspace(0,1,w)[None,:,None];R0=np.random.RandomState(8)
for k in range(64):
 j0,j1=k*S//64,(k+1)*S//64;h=j1-j0;st=nd.gaussian_filter1d(R0.normal(size=(h,1,1)),1.1,axis=0);st=st/st.std();c=np.clip(ce[k][None,None]*(.36+.46*ss(u/.55)+.16*ss((u-.7)/.3))*(1+.20*st),0,1);col[j0:j1,x0:]=c;orm[j0:j1,x0:]=np.concatenate([np.repeat(.45+.40*ss(u/.5),h,0),np.full((h,w,1),.95),np.zeros((h,w,1))],2)
N[:,x0:]=[.5,.5,1];out=W+('barn/barnhog_' if barn else 'hog_')
if barn:
 import os;os.makedirs(W+'barn',exist_ok=True)
np.save(W+('barn/' if barn else '')+'blades.npy',kind.astype('i4'));np.save(W+'tusk.npy',tusk[...,0].astype('f2'))
for n,q in(('color',col),('orm',orm),('normal',N)):Image.fromarray((np.clip(q,0,1)*255+.5).astype('u1')).resize((S//2,S//2) if barn else (S,S),Image.LANCZOS).save(out+n+'.png')
Image.fromarray((np.clip(col,0,1)*255+.5).astype('u1')).save(W+'bake_color2.png');print('painted; eye',int((e>.5).sum()),'tusk',int((t_>.5).sum()),'mouth',int((m_>.5).sum()),'mean',col[cov].mean(0).round(3))
