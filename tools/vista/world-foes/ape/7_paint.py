# The last hand on the Bough apes' pictures: dark grey-brown coat, thin on the breast, a dark bare face with a grizzled chin, pale palms; and the strip for the mouth (../king/7_paint.py, with the places and colours of this one).   python 7_paint.py W   bake_* -> boughape_color,normal,orm.png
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
# bare skin: the face, the ears, hands, feet, and the breast where the hair is thin
chest=ss((.40-a)/.10)*ss((y-2.65)/.12)*ss((3.52-y)/.12)*ss((z-.06)/.06);face=ss((.285-a)/.03)*ss((y-3.72)/.06)*ss((4.34-y)/.04)*ss((z-.40)/.06);ear=ss((a-.33)/.02)*ss((y-4.06)/.03)*(y<4.5)*ss((z+.02)/.05);hand=ss((1.70-y)/.10)*(a>1.45);foot=ss((.24-y)/.07)*(a<1.3);red=C[...,0]-C[...,2];bare=ss((red-.05)/.05)
soft=nd.gaussian_filter(C,(3,3,0));col=np.clip(C+.15*(C-soft),0,1);g=(col@K)[...,None];g0=nd.gaussian_filter(lum,24)[...,None]
palm=hand*ss((-nx*np.sign(x)+.10)/.35);sole=ss((.20-y)/.06)*ss((-ny-.15)/.3)*(a<1.3);skin=np.clip(np.maximum.reduce([chest*(.30+.35*bare),face,ear*.9,hand,foot]),0,1);skin=nd.gaussian_filter(skin,1.5)
# the coat: dark grey-brown, nearly black in the depth, the tips of the hair dry and paler; browner on the back and the arms, grey at the flanks
rel=np.clip(g/np.maximum(g0,.05),.45,2.0);rel=np.where(rel>1.15,1.15+(rel-1.15)*.45,rel);up=ss((ny+.25)/1.0);dry=np.clip(.10+.34*up*ss((n-.34)/.3)+.10*ss((y-2.4)/1.4),0,.5)[...,None]
coat=np.array([.190,.131,.087],'f4')*(.30+.72*rel)*(.80+.42*n[...,None]);coat=coat*(1-dry)+np.array([.285,.208,.140],'f4')*(.30+.62*rel)*dry
flank=(ss((.75-a)/.3)*ss((2.9-y)/.5)*ss((y-1.5)/.4))[...,None];coat=coat*(1-.25*flank)+coat.mean(2,keepdims=True)*np.array([1.0,.95,.88],'f4')*.25*flank
coat*=(.50+.50*ss((AO-.25)/.6))[...,None]
chin=(ss((3.86-y)/.08)*ss((y-3.52)/.05)*ss((.26-a)/.06)*ss((z-.30)/.08)*ss((rel[...,0]-.8)/.3))[...,None];coat=coat*(1-.55*chin)+np.array([.47,.45,.42],'f4')*(.35+.65*rel)*.55*chin
# dark skin, a little paler round the mouth; the palms and the soles pale
mouth=ss((.24-np.hypot(x,(y-3.90)*1.15))/.10)*face;sk=np.array([.150,.112,.092],'f4')*(.35+.68*rel)*(.86+.3*n[...,None]);sk=sk*(1-.45*mouth[...,None])+np.array([.27,.205,.170],'f4')*(.35+.68*rel)*.45*mouth[...,None]
pale=np.clip(palm+sole,0,1)[...,None];sk=sk*(1-pale)+np.array([.47,.345,.290],'f4')*(.42+.62*rel)*(.88+.2*n[...,None])*pale;sk*=(.55+.45*ss((AO-.2)/.6))[...,None]
k=skin[...,None];out=coat*(1-k)+sk*k
# the eyes: amber brown, wet
e=np.hypot((a-.120)/.050,(y-4.215)/.030);eye=ss((1.05-e)/.25)*(z>.48);iris=ss((.62-np.hypot((a-.118)/.050,(y-4.215)/.044))/.2);pupil=ss((.28-np.hypot((a-.118)/.050,(y-4.215)/.044))/.12);ev=np.array([.10,.075,.06],'f4')*(1-iris[...,None])+np.array([.34,.17,.06],'f4')*iris[...,None];ev=ev*(1-.92*pupil[...,None]);lid=ss((1.7-e)/.5)*(z>.48)*(1-eye);out*=(1-.45*lid)[...,None];out=out*(1-eye[...,None])+ev*eye[...,None]
V=N*2-1;V[...,:2]*=(.70+.30*skin)[...,None];V[...,2]=np.sqrt(np.clip(1-V[...,0]**2-V[...,1]**2,0,1));N=V*.5+.5;R=.86*(1-skin)+(.56+.12*n)*skin;R=R*(1-eye)+.18*eye;orm=np.stack([np.clip(AO,0,1)**1.2,np.clip(R+.08*(n-.5),.15,1),np.zeros_like(R)],-1)
J=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);P={'color':out[J[0],J[1]],'orm':orm[J[0],J[1]],'normal':N[J[0],J[1]]}
# the strip at the right edge: gum and throat (top half, darker toward the left), tooth (lower half)
w=int(S*.970);h=S//2;u=np.linspace(0,1,S-w)[None,:,None];r=np.random.RandomState(4);gr=nd.gaussian_filter(r.rand(S,S-w),2)[...,None];gr=(gr-gr.min())/np.ptp(gr)
P['color'][:h,w:]=np.array([.24,.085,.080])*(.12+.95*u)*(.8+.4*gr[:h]);P['color'][h:,w:]=np.array([.20,.165,.105])*(.40+.62*u)*(.85+.25*gr[h:]);P['normal'][:,w:]=[.5,.5,1];P['orm'][:h,w:]=[1,.34,0];P['orm'][h:,w:]=[1,.42,0]
for name,q in P.items():Image.fromarray((np.clip(q,0,1)*255+.5).astype('u1')).save(W+'boughape_'+name+'.png')
Image.open(W+'boughape_color.png').save(W+'bake_color2.png');print('painted; skin',round(float(skin[cov].mean()),3),'eye',round(float(eye[cov].mean()),5),'mean',out[cov].mean(0).round(3))
