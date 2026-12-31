# The last hand on the Club-tail's pictures: grim hide, fine scales, streaked and pitted bone, moss between the plates, a mouth, two eyes, lids, sand on the feet.   python 7_paint.py W [2048: a quick draft]   bake_* -> clubtail_color,normal (4096), orm (2048).png
import sys,os,numpy as np;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H,os.path.join(H,'../big')];from PIL import Image,ImageDraw;from scipy import ndimage as nd;from scipy.spatial import cKDTree;from importlib import import_module;from skin import *;from rig import *
LIP=import_module('2_fit').LIP;W=sys.argv[1]+'/';S=int(sys.argv[2]) if len(sys.argv)>2 else 4096;PX=S/4096;rd=lambda n,m='RGB':np.asarray(Image.open(W+'bake_'+n+'.png').convert(m).resize((S,S),Image.BOX if PX<1 else Image.BILINEAR)).astype('f4')/255
L,X,part,cov=places(W,S);C,N,RM,AO=rd('color'),rd('normal'),rd('rm')[...,1],rd('ao','L');x,y,z=X[...,0],X[...,1],X[...,2];ax=abs(x);body=part==0
# how high every place stands over the smoothed body (4_weights.py): the hills are the armour, the valleys between them hold the moss
f=W+f'hill_{S}.npz';key=float(L['uv'].sum())
if os.path.exists(f) and float(np.load(f)['key'])==key:q=np.load(f);hill,pl=q['h'],q['p']
else:
 d,i=cKDTree(np.fromfile(W+'mid_q.bin','f4').reshape(-1,3)).query(X[cov],k=3,workers=10);w=1/(d+1e-4);w/=w.sum(1,keepdims=True);hill=np.zeros((S,S),'f4');hill[cov]=(np.load(W+'hill.npy')[i]*w).sum(1);pl=np.zeros((S,S),'i2');pl[cov]=np.load(W+'plates.npy')[i[:,0]];np.savez(f,h=hill,p=pl,key=key)
size=lambda x,y,z:np.where(z>3.45,.017,np.where(y<.5,.020,np.where(z<-3.45,.040,np.interp(y,[.5,1.2,1.8,2.2],[.024,.028,.026,.030]))))
e,tone=scales(L,X,cov,size,W);plate=ss(e/.42);n1,n2,n3=noises(W,X,L['uv'].sum(),(.60,1),(.15,2),(.035,3))
g=C@np.array([.3,.59,.11],'f4');hi=C.max(-1);warm=C[...,0]-C[...,2];green=C[...,1]-np.maximum(C[...,0],C[...,2]*1.0)
# ---- what is what
hw=np.interp(z,[3.6,3.7,3.8,3.9,4.0,4.1,4.17,4.3],[.50,.455,.415,.345,.29,.235,.20,.12]);lip=np.interp(z,*LIP.T);dark=(C.max(-1)<.20)&(z>3.95)&(y<1.90)&(y>1.60)&(ax<.24)
inner=body&(((z>3.575)&(z<4.17)&(ax<hw-.022)&(y>lip-.115)&(y<lip+.10)&(y>np.interp(z,[3.6,3.9,4.1],[1.60,1.635,1.655])))|dark);tw=L['w'][:,NAMES.index('Tongue')]>.25;tg=Image.new('L',(S,S));[ImageDraw.Draw(tg).polygon([tuple(v) for v in q],fill=255,outline=255) for q in L['uv'][L['i'][tw[L['i']].all(1)]]*S-.5];tg=(np.asarray(tg)>0)&cov
# not the sculpt's own skin that looks outward: under the lower lip it lies further in than the walls of the mouth
q=inner&~tg;k=cKDTree(np.fromfile(W+'fit_p.bin','f4').reshape(-1,3)).query(X[q],workers=10)[0];l=L['n'][cKDTree(L['p']).query(X[q],k=3,workers=10)[1]].mean(1);inner[q]=~((k<.013)&((l[:,0]*np.sign(X[q][:,0])>.12)|(l[:,1]<-.35)&(X[q][:,1]<np.interp(X[q][:,2],*LIP.T)-.03)))
inner=nd.gaussian_filter((inner|tg).astype('f4')*cov,1.6*PX+.4)/(nd.gaussian_filter(cov.astype('f4'),1.6*PX+.4)+1e-3);inner=ss((inner-.3)/.4)*cov
beak=ss((z-(4.13+.10*(y-1.85)+.012*n3))/.05)*(y<2.12)*(1-inner)*body;gs,ws=(nd.gaussian_filter(q*cov,8*PX)/(nd.gaussian_filter(cov.astype('f4'),8*PX)+1e-3) for q in(g,warm));claw=body*(y<.215)*ss((gs-.40)/.10)*ss((ws-.10)/.06)
club=ss((-3.44-z)/.06)
up=ss((y-1.60-.04*n3)/.13)*ss((3.82-z+.04*n2+.02*n3)/.16);bone=np.maximum(up*ss((hill-.045+.010*n3)/.035)*ss((warm-.105+.02*n3)/.055)*(z>-3.46),np.maximum(beak,claw))*body;bone=np.maximum(bone,club*(.35+.45*ss((gs-.30)/.16)))
bone=nd.gaussian_filter(bone.astype('f4'),1.0)*(1-inner)
# ---- relief: the sculpt's own a little deeper; fine scales on the hide, grain and pits on the bone
V=N*2-1;V[~cov]=[0,0,1];inn=inner[...,None];V=V*(1-inn)+np.array([0,0,1],'f4')*inn;tl=np.hypot(V[...,0],V[...,1]);V[...,:2]*=(1.15*(1-ss((tl-.66)/.30)))[...,None];V[...,2]=np.maximum(V[...,2],.35);wc=nd.gaussian_filter(cov.astype('f4'),9*PX)+1e-3
hide=(1-bone)*(1-inner)*body;rng=np.random.RandomState(9)
# grain: noise drawn out along the slope of the hill, from the root of the spike to its tip
a=noise3(X,.0055,11);hs=nd.gaussian_filter(hill,8*PX);wc_=nd.gaussian_filter(cov.astype("f4"),8*PX)+1e-3;hs/=wc_;gx=nd.gaussian_filter(hs,6*PX,order=(0,1));gy=nd.gaussian_filter(hs,6*PX,order=(1,0));l=np.hypot(gx,gy)+1e-7;gx/=l;gy/=l;gr=np.zeros((S,S),'f4');jj,ii=np.meshgrid(np.arange(S),np.arange(S))
for k in range(-9,10):gr+=a[np.clip((ii+gy*k*2.6*PX).astype(int),0,S-1),np.clip((jj+gx*k*2.2*PX).astype(int),0,S-1)]
gr/=4.4;del a;pit=ss((noise3(X,.0085,13)-1.05)/.45)*ss((n2+.4)/.8);split=(1-ss(abs(gr)/.11))*ss((n3+.25)/.7)# short fine splits along the grain
for q in(0,1):b=nd.gaussian_filter(V[...,q]*cov,9*PX)/wc;V[...,q]-=b-.20*np.tanh(b/.20)
dx,dy=relief(plate*(.75+.25*ss(e)),cov);g2x,g2y=relief(gr*.30-pit*.8-split*.9,cov);k=.85*hide*(.6+.4*ss(n2*.5+.5));V[...,0]-=dx*k+g2x*.75*bone;V[...,1]+=dy*k+g2y*.75*bone
nx,ny=N[...,0]*2-1,N[...,1]*2-1;cv=np.zeros((S,S),'f4')
for r in(1.5,4):cv+=nd.gaussian_filter(nx,r*PX+.3,order=(0,1))*r-nd.gaussian_filter(ny,r*PX+.3,order=(1,0))*r
cv[~nd.binary_erosion(cov,iterations=3)]=0;cv=np.clip(cv/.20,-1,1);del nx,ny
# ---- colour
soft=nd.gaussian_filter(C,(3*PX,3*PX,0));C=np.clip(C+.55*(C-soft),0,1);del soft;g=C@np.array([.3,.59,.11],'f4');belly=ss((1.45-y)/.45)*ss((1.15-ax)/.25)*(z>-.3)*(z<2.9)*ss((y-.9)/.05)
h=C*.55+g[...,None]*np.array([1.03,.985,.93],'f4')*.45;h=h*(.70+.12*belly)[...,None]*(1+.10*n1*.6+.07*n2)[...,None];h*=(1+.20*cv+hide*(.30*(plate-.70)+.075*tone))[...,None]
rust=ss((n2*.7+n1*.5-.35)/.8)*.30*(1-belly);h=h*(1-rust[...,None])+g[...,None]*np.array([.98,.74,.53],'f4')*.72*rust[...,None]
# bone: old horn, pale at the wear, brown in the grain, split and dirty at the root
root=1-ss((hill-.04)/.10);root=np.where((beak>.4)|(club>.5)|(y<.3),.25,root);bn=g[...,None]*np.array([1.10,.965,.785],'f4')*1.24;b=(nd.gaussian_filter(g*bone,7*PX)/(nd.gaussian_filter(bone,7*PX)+1e-3)/np.maximum(g,.05))*.55+.45;bn=bn*np.clip(b,.7,1.7)[...,None];bn=bn*(1-.14*ss((gr-.10)/.6)-.34*pit-.42*split)[...,None];bn=bn*(1-.34*root)[...,None]*np.array([1,.97,.92],'f4')**root[...,None];bn=bn*(1+.07*cv+.05*n2)[...,None]
tip=ss((hill-.20)/.12);bn=bn*(1+.10*tip)[...,None]
col=h*(1-bone[...,None])+bn*bone[...,None]
# moss: where the sculpt has it and in the valleys of the back, thick and thin
val=(1-ss((hill-.004)/.034))*up*(z>-3.3)*(z<3.35)*ss((y-1.72)/.18)*(ax<1.38);mo=np.maximum(ss((green+.004)/.030)*(y>1.5)*(z<3.7),val*ss((n1*.45+n2*.55+.55)/.7));mo=np.clip(mo*(.62+.38*ss(n3*.6+.5))*(1-.75*bone),0,1)*body*(1-inner);mo=np.maximum(mo,club*ss((.55-AO)/.25)*ss((n1+n2*.5+.5)/.8)*.8)
mn=noise3(X,.012,17);mc=np.array([.165,.190,.052],'f4')*(1+.28*mn+.16*n3)[...,None];mc=mc*(1-.35*ss(n2*.8)[...,None])+np.array([.20,.175,.07],'f4')*.35*ss(n2*.8)[...,None];col=col*(1-.88*mo[...,None])+mc*.88*mo[...,None];dx,dy=relief(mn*.8,cov);V[...,0]-=dx*mo*.55;V[...,1]+=dy*mo*.55
col*=(1-.45*(1-ss((AO-.20)/.55))*(1-inner))[...,None]
# sand worked into feet and shins
d=(1-ss((y-.04)/.75))*(.42+.35*ss(n2*.6+.4)+.23*(1-plate))*.60*(1-.5*claw);col=col*(1-d[...,None])+np.array([.50,.415,.315],'f4')*(.72+.55*g)[...,None]*d[...,None]
# mouth: dark flesh, blacker towards the throat; the tongue a dull red
deep=ss((4.15-z)/.42);m_=np.array([.235,.085,.072],'f4')*(1+.16*n3+.10*mn)[...,None]*(1-.72*deep)[...,None];t_=np.array([.32,.125,.105],'f4')*(1+.14*mn+.08*n3)[...,None]*(1-.90*ss((4.16-z)/.30))[...,None];m_=np.where(tg[...,None],t_,m_);col=col*(1-inn)+m_*inn
R=np.clip(.80+(RM-np.median(RM[cov]))*.35+.08*(.7-plate)*hide-.17*bone*(1-.6*root)+.10*d+.12*mo,.56,.96);R=R*(1-inner)+(.55+.30*deep)*inner
ao=np.clip(AO**1.1*(1-.18*hide*(1-plate)),0,1);ao=ao*(1-inner)+(.62-.45*deep)*inner
# ---- the socket, the eyes, the lids
for sd in(1,-1):
 q=body&(x*sd>.2)&(abs(z-EYE[2])<.25)&(abs(y-EYE[1])<.2);D=np.linalg.norm(X[q]-[EYE[0]*sd,EYE[1],EYE[2]],axis=1);k=(1-ss((D-BALL*1.10)/.022))[:,None];l=g[q][:,None];c=col[q];c=c*(1-k)+(l*np.array([.26,.20,.17],'f4')+.010)*k;k2=((1-ss((D-BALL*1.15)/.07)))[:,None]*.35*(1-k);col[q]=c*(1-k2)+l*np.array([.50,.40,.34],'f4')*k2;R[q]=R[q]+(.40-R[q])*k[:,0]
V[...,:2]*=(1-.45*body*ss((z-2.7)/.25)*(1-ss((z-3.65)/.15))*(1-ss((y-1.55)/.15)))[...,None]# the throat's folds, calmer
N=V/(np.linalg.norm(V,axis=2,keepdims=True)+1e-9);del V
for pt,sd in((1,1),(2,-1)):
 m=part==pt;p=(X[m]-[EYE[0]*sd,EYE[1],EYE[2]])/(BALL*1.03);w=np.radians(GAZE);t=np.arccos(np.clip(p[:,0]*sd*np.cos(w)+p[:,2]*np.sin(w),-1,1));a=np.arctan2(p[:,1],-p[:,0]*sd*np.sin(w)+p[:,2]*np.cos(w));ray=.5*np.sin(a*29+2.5*np.sin(a*7))+.35*np.sin(a*53+np.sin(a*13)*2);s=lambda lo_,hi_:ss((t-lo_)/(hi_-lo_))[:,None];c=np.array([.27,.150,.048])*(1+.34*ray)[:,None]*(1.15-.55*t[:,None]);c=c*(1-s(.56,.74))+np.array([.060,.032,.018])*s(.56,.74)
 pu=1-ss((np.hypot(p[:,1]*.62,np.sin(t)*np.cos(a))-.17)/.05)*1.;pu=pu*(t<.9);c=c*(1-pu[:,None])+.006*pu[:,None];c=c*(1-s(.90,1.15))+np.array([.05,.022,.016])*s(.90,1.15);col[m]=np.clip(c,0,1);R[m]=.10;ao[m]=.95;N[m]=[0,0,1]
for pt,sd in((3,1),(4,-1)):
 m=part==pt;p=X[m]-[EYE[0]*sd,EYE[1],EYE[2]];a=np.degrees(np.arctan2(p[:,1],p[:,0]*sd));w=np.sin(np.radians(a*9))*.5+np.sin(p[:,2]*420)*np.sin(np.radians(a*24))*.5;c=np.array([.245,.205,.175])*(1+.16*w+.10*n3[m])[:,None];ed=1-ss((a-25)/7);c=c*(1-ed[:,None])+np.array([.055,.032,.026])*ed[:,None];col[m]=c;R[m]=.68-.22*ed;ao[m]=.85;N[m]=[0,0,1]
# no normal leans so far that it mirrors the sky in torn pale patches
t=np.hypot(N[...,0],N[...,1]);f=.46*np.tanh(t/.46)/np.maximum(t,1e-6);N[...,0]*=f;N[...,1]*=f;N[...,2]=np.sqrt(np.clip(1-N[...,0]**2-N[...,1]**2,0,1));N=N*.5+.5
i=nd.distance_transform_edt(~cov,return_distances=False,return_indices=True);out=lambda a:a[i[0],i[1]]
sv=lambda a,n,q=S:Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).resize((q,q),Image.BOX if q<S else Image.NEAREST).save(W+n+'.png',compress_level=1)
sv(out(col),'clubtail_color');sv(out(N),'clubtail_normal');sv(np.stack([out(ao),out(R),np.zeros((S,S),'f4')],-1),'clubtail_orm',min(S,2048));q=cov&body;print('painted: bone',round(float((bone>.5)[q].mean()),2),'moss',round(float((mo>.5)[q].mean()),3),'mouth',int((inner>.5).sum()),'median hide',np.median(col[q&(bone<.1)&(mo<.1)],0).round(3),'bone',np.median(col[q&(bone>.8)],0).round(3))
