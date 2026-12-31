# The last hand on the Tyrant's pictures: dried blood and charcoal instead of pink, scales, wounds round the shafts, a blind and a good eye, lids, stained teeth.   python 7_paint.py W [2048: a quick draft]   bake_* -> tyrant_color,normal (4096), orm (2048).png
import sys,os,numpy as np;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.join(os.path.dirname(os.path.abspath(__file__)),'../big')];from PIL import Image;from scipy import ndimage as nd;from skin import *;from rig import *
W=sys.argv[1]+'/';S=int(sys.argv[2]) if len(sys.argv)>2 else 4096;PX=S/4096;rd=lambda n,m='RGB':np.asarray(Image.open(W+'bake_'+n+'.png').convert(m).resize((S,S),Image.BOX if PX<1 else Image.BILINEAR)).astype('f4')/255
L,X,part,cov=places(W,S);C,N,RM,AO=rd('color'),rd('normal'),rd('rm')[...,1],rd('ao','L');x,y,z=X[...,0],X[...,1],X[...,2];ax=abs(x);body=part==0
size=lambda x,y,z:np.where(z>3.9,np.interp(z,[3.9,4.4,5.2,6],[.040,.030,.024,.021]),np.where(y<1.0,np.interp(y,[0,.3,1.0],[.030,.040,.048]),np.where((z>2.4)&(z<3.05)&(abs(x)>.55)&(y<2.8),.022,np.interp(z,[-6,-4,-1,2.5,3.9],[.024,.040,.052,.052,.044]))))*np.where((y<2.6)&(y>1.7)&(abs(x)<.6),1.25,1)
e,tone=scales(L,X,cov,size,W);plate=ss(e/.40);dome=plate*(.70+.30*ss(e/1.0))
n1,n2,n3=noises(W,X,L['uv'].sum(),(.55,1),(.16,2),(.045,3));lum=C@np.array([.3,.59,.11],'f4');hi=C.max(-1);lo=C.min(-1);sat=(hi-lo)/np.maximum(hi,.03)
# what is what
mouth=(z>4.05)&body;tooth=mouth&(C[...,0]>.42)&(C[...,2]<C[...,0]*.80)&(C[...,1]>C[...,0]*.70)&(y<np.interp(z,[4.8,5.1,5.5,5.95],[3.52,3.41,3.33,3.31]))&(y>np.interp(z,[4.6,4.8,5.0,5.25,5.5,5.75],[3.20,3.10,3.00,2.90,2.83,2.80]));tooth=nd.gaussian_filter(tooth.astype('f4'),1.2);tooth=ss((tooth-.3)/.4)
inner=mouth&(C[...,0]>C[...,1]*1.55)&(AO<.62)&(y<3.68);inner=ss((nd.gaussian_filter(inner.astype('f4'),5)-.35)/.3)*(1-tooth)
from PIL import ImageDraw;tg=Image.new('L',(S,S));tw=L['w'][:,[NAMES.index('Tongue'),NAMES.index('Tongue1')]].sum(1)>.3;[ImageDraw.Draw(tg).polygon([tuple(v) for v in q],fill=255,outline=255) for q in L['uv'][L['i'][tw[L['i']].all(1)]]*S-.5];tg=np.asarray(tg)>0;tg=tg|((nd.grey_dilation(tg.astype("u1"),5)>0)&~cov);tooth=tooth*(1-tg);inner=np.maximum(inner,tg.astype('f4'))# the whole tongue, its pale underside too
claw=body&(y<.36)&(((ax>.60)&(ax<.92)&(z>1.045))|((ax<=.60)&(z>.605-.10*(ax-.40)))|((ax>=.92)&(z>.715)));claw|=body&(z>2.72)&(z<2.95)&(ax>.55)&(ax<.9)&(y<2.035);claw=nd.gaussian_filter(claw.astype('f4'),2.5)
bare=np.clip(tooth+inner+claw+(~body),0,1);sc=(1-bare)*(.66+.34*ss(n2*.5+.5))*np.where(z>3.9,.80,1)
# relief: the sculpt's own, deepened, and the scales on it
V=N*2-1;tl=np.hypot(V[...,0],V[...,1]);V[...,:2]*=(1.12*(1-ss((tl-.62)/.30)))[...,None];V[...,2]=np.maximum(V[...,2],.35)
# broad tilts only mend what thinning took off a ridge; seen from the side they look away from the eye and mirror the sand in torn pale patches. The fine relief stays
wc=nd.gaussian_filter(cov.astype('f4'),9*PX)+1e-3
for q in(0,1):
 b=nd.gaussian_filter(V[...,q]*cov,9*PX)/wc;V[...,q]-=b-.16*np.tanh(b/.16);gx,gy=relief(dome,cov);g2x,g2y=relief(nd.gaussian_filter(n3,1.2)*.5,cov);k=1.25*sc;V[...,0]-=gx*k+g2x*.10*sc;V[...,1]+=gy*k+g2y*.10*sc
nx,ny=N[...,0]*2-1,N[...,1]*2-1;cv=np.zeros((S,S),'f4')
for r in(1.5,4):cv+=nd.gaussian_filter(nx,r,order=(0,1))*r-nd.gaussian_filter(ny,r,order=(1,0))*r
cv[~nd.binary_erosion(cov,iterations=3)]=0;cv=np.clip(cv/.20,-1,1);del nx,ny
# hide. The sheet: charcoal (.29 .26 .26) breaking into dried blood (.31 .20 .165), clay belly (.43 .34 .26). The red of the sculpt was pink
soft=nd.gaussian_filter(C,(3,3,0));C=np.clip(C+.6*(C-soft),0,1);del soft;g=(C@np.array([.3,.59,.11],'f4'));red=ss((C[...,0]-np.maximum(C[...,1],C[...,2])-.055)/.13);scar=ss((nd.gaussian_filter(g,1.5)-.47)/.10)*red*(z<3.6);scar=np.maximum(scar,ss((g-.52)/.08)*ss((sat-.16)/.1)*(z>4.8)*(y>3.45));pale=ss((g-.30)/.16)*(1-red)
k=np.clip(g,0,1)**1.12*1.02;char=k[...,None]*np.array([1.00,.955,.945],'f4')*.86;clay=k[...,None]*np.array([1.13,.955,.79],'f4')*.98;blood=k[...,None]*np.array([1.13,.76,.65],'f4')*.84;hide=char*(1-pale[...,None])+clay*pale[...,None];hide=hide*(1-red[...,None])+blood*red[...,None]
rn=ss((n1*.6+n2*.5+.25*tone-.35)/.7)*(1-pale)*.35*(z<4.2);hide=hide*(1-rn[...,None])+k[...,None]*np.array([1.16,.80,.70],'f4')*.84*rn[...,None]
hide*=(1+.16*cv+sc*(.36*(plate-.74)+.085*tone)+.05*n2+.05*n3)[...,None];sk=(.60+.10*n3+.20*(g-.5))[...,None]*np.array([.86,.64,.55],'f4');hide=hide*(1-.8*scar[...,None])+sk*.8*scar[...,None]
hide*=(1-.42*(1-ss((AO-.25)/.5)))[...,None]# old dirt in the folds
# pale sand worked into feet and shins
d=(1-ss((y-.05)/.85))*(.40+.35*ss(n2*.6+.4)+.25*(1-plate))*(1-claw*.6)*.62;hide=hide*(1-d[...,None])+np.array([.50,.415,.315],'f4')*(.75+.5*g)[...,None]*d[...,None]
# where the shafts went in and the staple: a black mouth, torn raw edge, crust, and what ran down from it long ago
mq=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3);r=mq[mq[:,0]<-.6];wet=np.zeros((S,S),'f4')
for i,(nm,(q,dr)) in enumerate([*SPEARS.items(),('staple',STAPLE)]):
 c=r[np.linalg.norm(r-q,axis=1).argmin()];big=.62 if nm=='staple' else 1;near=(x<-.5)&(abs(z-c[2])<.55)&(y>c[1]-1.6)&(y<c[1]+.5)&body;D=np.linalg.norm(X[near]-c,axis=1)/big;w=n3[near]*.012+n2[near]*.022;D=D+w;hole=1-ss((D-.062)/.022);raw=(1-ss((D-.10)/.05))*(1-hole);crust=(1-ss((D-.15)/.12));zz=z[near]-c[2];yy=c[1]-y[near];run=0
 for j,(o,wd,ln) in enumerate(((0,.045,.95),(.075,.026,.60),(-.085,.030,.72),(.03,.020,1.25))):wob=.03*np.sin(yy*7+j*2+i)+.012*np.sin(yy*19+j);run=np.maximum(run,(1-ss((abs(zz-o-wob)-wd*.5)/(wd*.9)))*ss((yy+.02)/.06)*(1-ss((yy/big-ln*.55)/(ln*.45))))
 run=run*(.55+.45*ss(.5+.7*n3[near]-.35*tone[near]*0+.5*(1-plate[near])));h=hide[near];l=g[near][:,None];h=h*(1-.80*np.maximum(crust*.8,run)[:,None])+(l*np.array([.34,.085,.055],'f4')+np.array([.035,.008,.005],'f4'))*.80*np.maximum(crust*.8,run)[:,None];h=h*(1-raw[:,None])+(np.array([.23,.045,.032],'f4')*(.8+.5*l))*raw[:,None];h=h*(1-hole[:,None])+np.array([.028,.007,.006],'f4')*hole[:,None];hide[near]=h;wet[near]=np.maximum(wet[near],raw*.75+hole*.5+run*.12);sc[near]*=1-np.maximum(raw,hole)
 bump=np.zeros((S,S),'f4');bump[near]=1-ss((abs(D-.105)-.0)/.06);bx,by=relief(bump*6,cov);V[...,0]-=bx;V[...,1]+=by
# mouth: gums dark, teeth of old horn, brown at the root and split
gum=g[...,None]*np.array([.86,.27,.23],'f4')*.80+np.array([.012,.002,.002],'f4');col=hide*(1-inner[...,None])+gum*inner[...,None];tl=np.clip(lum*1.0,0,1);st=ss(((.62-tl)/.30))*.7+.25*ss(n3*.8+.2);t_=tl[...,None]*np.array([1.03,.88,.63],'f4')*.93;t_=t_*(1-st[...,None])+tl[...,None]*np.array([.80,.56,.34],'f4')*st[...,None];col=col*(1-tooth[...,None])+t_*tooth[...,None]
lip=ss((np.where(y>3.0,0,1)*0+red)*1.0)*(z>4.2)*(AO<.85)*(1-tooth)*(1-inner);col=col*(1-.35*lip[...,None])+g[...,None]*np.array([.95,.36,.29],'f4')*.35*lip[...,None]
kr=g[...,None]*np.array([.66,.60,.55],'f4')*(1+.18*np.sin(z*95+n2*2)*.5+.12*n3)[...,None];col=col*(1-claw[...,None]*.85)+kr*claw[...,None]*.85
R=np.clip(.78+(RM-np.median(RM[cov]))*.5+.10*(.7-plate)*sc-.05*tone*sc*.4+.10*d,.56,.94);R=R+(.50-R)*inner*.9;R=R+(.90-R)*(z>4.05)*body*(1-tooth)*(1-tg)*ss((.62-AO)/.25);R=R+(.34-R)*np.clip(wet,0,1);R=R+(.40-R)*tooth*.9;R=R+(.50-R)*claw*.7;R=R+.06*scar*(-1)
ao=np.clip(AO**1.1*(1-.22*sc*(1-plate)),0,1)
# the socket: wet dark skin round the ball; the blind one torn and red
for sd,blind in((1,0),(-1,1)):
 q=body&(x*sd>.2)&(abs(z-EYE[2])<.4)&(abs(y-EYE[1])<.35);D=np.linalg.norm(X[q]-[EYE[0]*sd,EYE[1],EYE[2]],axis=1);k=(1-ss((D-BALL*1.12)/.035));h=col[q];l=g[q][:,None];h=h*(1-k[:,None])+(l*np.array([.42,.20,.17] if blind else [.30,.24,.21],'f4')+.012)*k[:,None];k2=(1-ss((D-BALL*1.15)/.12))*(.55 if blind else .30)*(1-k);h=h*(1-k2[:,None])+l*np.array([1.0,.42,.34] if blind else [.62,.52,.46],'f4')*k2[:,None];col[q]=h;R[q]=R[q]+(.36-R[q])*k
N=V/(np.linalg.norm(V,axis=2,keepdims=True)+1e-9);del V
for pt,sd,blind in((1,1,0),(2,-1,1)):
 m=nd.binary_dilation(part==pt,iterations=1)&(part==pt);p=(X[m]-[EYE[0]*sd,EYE[1],EYE[2]])/(BALL*1.03);fw=np.radians(17);p=np.stack([(p[:,0]*sd*np.cos(fw)+p[:,2]*np.sin(fw))*sd,p[:,1],-p[:,0]*sd*np.sin(fw)+p[:,2]*np.cos(fw)],1);t=np.arccos(np.clip(p[:,0]*sd,-1,1));a=np.arctan2(p[:,1],p[:,2]);ray=.5*np.sin(a*31+2.5*np.sin(a*7))+.35*np.sin(a*57+np.sin(a*13)*2);n=n3[m];s=lambda lo_,hi_:ss((t-lo_)/(hi_-lo_))[:,None]
 if blind:c=np.array([.74,.735,.70])*(1-.10*(n*.5+.5)[:,None]);ir=np.array([.47,.515,.515])*(1+.10*ray)[:,None];c=ir*(1-s(.50,.66))+c*s(.50,.66);c=c*(1-.30*(ss((t-.40)/.12)*(1-ss((t-.56)/.10)))[:,None]);c=c*(1-.34*(1-s(.12,.32)));v=ss((abs(np.sin(a*9+2.2*np.sin(t*7+a*3)))-.975)/.02)*ss((t-.75)/.3);c=c*(1-.35*v[:,None])+np.array([.45,.10,.08])*.35*v[:,None];c=c*(1-s(.80,1.15))+np.array([.36,.13,.105])*s(.80,1.15);c*=.93
 else:c=np.array([.37,.185,.05])*(1+.34*ray)[:,None]*(1.15-.60*t[:,None]);c=c*(1-s(.50,.66))+np.array([.075,.035,.018])*s(.50,.66);pu=1-ss((t-.255)/.035);c=c*(1-pu[:,None])+.006*pu[:,None];c=c*(1-s(.85,1.1))+np.array([.05,.022,.016])*s(.85,1.1)
 col[m]=np.clip(c,0,1);R[m]=.20 if blind else .10;ao[m]=.95;N[m]=[0,0,1]
for pt,sd in((3,1),(4,-1)):
 m=part==pt;p=X[m]-[EYE[0]*sd,EYE[1],EYE[2]];r=np.linalg.norm(p,axis=1);a=np.degrees(np.arctan2(p[:,1],p[:,0]*sd));w=np.sin(np.radians(a*9))*.5+np.sin(p[:,2]*260)*np.sin(np.radians(a*24))*.5;c=np.array([.27,.215,.185])*(1+.16*w+.10*n3[m])[:,None];ed=1-ss((a-25)/7);c=c*(1-ed[:,None])+np.array([.055,.03,.026])*ed[:,None];col[m]=c;R[m]=.66-.26*ed;ao[m]=.85;N[m]=[0,0,1]
# no normal leans so far that it mirrors the sky in torn pale patches
t=np.hypot(N[...,0],N[...,1]);f=.44*np.tanh(t/.44)/np.maximum(t,1e-6);N[...,0]*=f;N[...,1]*=f;N[...,2]=np.sqrt(np.clip(1-N[...,0]**2-N[...,1]**2,0,1));N=N*.5+.5
i=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);out=lambda a:a[i[0],i[1]]
sv=lambda a,n,q=S:Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).resize((q,q),Image.BOX if q<S else Image.NEAREST).save(W+n+'.png',compress_level=1)
sv(out(col),'tyrant_color');sv(out(N),'tyrant_normal');sv(np.stack([out(ao),out(R),np.zeros((S,S),'f4')],-1),'tyrant_orm',min(S,2048));sv(out(col),'bake_color2');print('painted: tooth',int((tooth>.5).sum()),'inner',int((inner>.5).sum()),'claw',int((claw>.5).sum()),'median',np.median(col[cov&body],0).round(3))
