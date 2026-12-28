# The surfaces. What the bake brought over is sorted into steel, bone, sinew, rope and dried flesh, and each gets the colour, roughness and small relief it has in the approved picture. Everything new is laid in space, so no seam shows.   python paint.py longsword|arm bakefolder thick.npz [size]  ->  g_base g_normal g_orm .png
import sys,os,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from noise import ns,fbm,cells;from look import raster;from shape import ss;from scipy.spatial import cKDTree;from scipy.ndimage import distance_transform_edt,gaussian_filter
name,B,TH=sys.argv[1:4];S=int(sys.argv[4]) if len(sys.argv)>4 else 2048;pic=lambda k:np.array(Image.open(f'{B}/{k}.png').convert('RGB').resize((S,S),Image.LANCZOS) if Image.open(f'{B}/{k}.png').size[0]!=S else Image.open(f'{B}/{k}.png').convert('RGB'),'f4').reshape(-1,3)/255
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);srgb=lambda v:np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055);mix=lambda a,b,t:a+(np.asarray(b)-a)*(t[:,None] if np.ndim(t)==1 and (np.ndim(a)==2 or np.ndim(b)==2 or np.shape(b)==(3,)) else t)
L=np.load(B+'/low.npz');p,nr,uv,I=(L[k] for k in('p','n','uv','i'));X=np.stack([uv[:,0]*S,uv[:,1]*S,0*uv[:,0]],1).astype('f8');T,BU,_=raster(X,I,S,S);hit=T>=0
# a texel at the rim of an island belongs to the triangle beside it
far,(iy,ix)=distance_transform_edt(~hit.reshape(S,S),return_indices=True);full=(iy*S+ix).ravel();use=np.where((far<=3).ravel())[0];src=full[use];t=T[src];w=np.stack([1-BU[src].sum(1),BU[src,0],BU[src,1]],1);at=lambda A:(A[I[t]]*w[:,:,None]).sum(1);P=at(p).astype('f4');N=at(nr);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
a,b,c=(p[I[t,k]] for k in range(3));ua,ub,uc=(uv[I[t,k]] for k in range(3));e1,e2,d1,d2=b-a,c-a,ub-ua,uc-ua;D=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1];D=np.where(abs(D)<1e-14,1e-14,D)[:,None];TX=(e1*d2[:,1:]-e2*d1[:,1:])/D;BX=-(e2*d1[:,:1]-e1*d2[:,:1])/D
for V in(TX,BX):V-=N*(V*N).sum(1,keepdims=True)
TX/=np.linalg.norm(TX,axis=1,keepdims=True)+1e-9;BX-=TX*(BX*TX).sum(1,keepdims=True);BX/=np.linalg.norm(BX,axis=1,keepdims=True)+1e-9
C=lin(pic('base'))[use];AO=pic('ao')[use,0];AO=np.minimum(AO,1.15*pic('dark')[use,0]) if os.path.exists(B+'/dark.png') else AO;soft=lambda A,s:np.stack([gaussian_filter(A[:,k].reshape(S,S),s).ravel() for k in range(A.shape[1])],1)
unpack=lambda k:(lambda m:TX*m[:,:1]+BX*m[:,1:2]+N*np.maximum(m[:,2:],.25))(pic(k)[use]*2-1)
Q=np.load(TH);d,q=cKDTree(Q['p']).query(P,k=1,workers=-1);crack=Q['crack'][q];lum=C@np.array([.3,.6,.1]);H=lambda f,e=.0012:(lambda h:(np.stack([(f(P+(TX*e).astype('f4'))-h)/e,(f(P+(BX*e).astype('f4'))-h)/e],1),h))(f(P))
def relief(O,g):O=O-TX*g[:,:1]-BX*g[:,1:];return O/(np.linalg.norm(O,axis=1,keepdims=True)+1e-9)
if name=='longsword':
 # what is steel, what bone, what sinew: bone and sinew are warm in the generation's picture, steel is grey; of the two the sinew is the dark one. Rust is warm too, so far out nothing counts as grown
 y=P[:,1];x=P[:,0];r=np.hypot(x,P[:,2]);warm=ss(.20,.38,(C[:,0]-C[:,2])/np.maximum(C[:,0],.01))*ss(3.45,3.0,y)*ss(-.345,-.33,y);blur=lambda v,s:gaussian_filter(np.bincount(use,v,S*S).reshape(S,S),s).ravel()[use]/np.maximum(gaussian_filter(np.bincount(use,minlength=S*S).astype('f4').reshape(S,S),s).ravel()[use],1e-3)
 pale=ss(.075,.165,blur(lum,1.2));bone=warm*pale;grip=warm*(1-pale);steel=1-warm;hi=np.clip(lum/(blur(lum,10)+1e-4),.4,1.7)
 # STEEL. Black scale from the forge, torn open where it was drawn: there it is raw and rusts. Worn bright only on what stands out
 g1=fbm(P,(7,3,7),11);g2=ns(P,(60,38,60),13);g3=ns(P,(190,150,190),14);pit=ss(.60,.78,fbm(P,(85,60,85),15,2))*ss(.35,.65,g1);line=lambda V:ss(.60,.86,ns(V,(210,2.6,210),18))*ss(.40,.62,ns(V,(9,1.4,9),19));hs=lambda V:.00045*ns(V,(60,38,60),13)+.00022*ns(V,(190,150,190),14)-.0011*ss(.60,.78,fbm(V,(85,60,85),15,2))-.0007*line(V)
 gs,_=H(hs);fl=unpack('flat');fl/=np.linalg.norm(fl,axis=1,keepdims=True)+1e-9;fs=mix(N*.55+fl*.45,fl,ss(.02,.3,gaussian_filter(np.bincount(use,crack,S*S).reshape(S,S),2).ravel()[use]));fs/=np.linalg.norm(fs,axis=1,keepdims=True)+1e-9;scr=line(P);Os=relief(fs,gs)
 out=ss(.72,1.0,AO);v=abs(x);ridge=ss(.020,.004,v)*ss(1.2,1.5,y);edge=np.zeros(len(P))
 wide=np.array([np.quantile(abs(p[(abs(p[:,1]-k)<.05),0]),.97) if (abs(p[:,1]-k)<.05).sum()>6 else .1 for k in np.arange(1,5.9,.05)]);R=np.interp(y,np.arange(1,5.9,.05),wide);edge=ss(.80,.97,v/np.maximum(R,.01))*ss(1.15,1.4,y)
 worn=np.clip(np.maximum.reduce([edge*.9,ridge*.75,.35*ss(.5,.75,g1)*out])*(.25+1.1*ss(.35,.68,g2*.6+g3*.4))*(1-crack)*(1-.7*pit),0,1);tone=.62+.80*g1+.25*(g2-.5);rust=np.clip(ss(.45,.9,crack)*.55+ss(.55,.80,fbm(P,(4.2,2.2,4.2),17))*.50*(1-worn)+pit*.35,0,1)*ss(-.9,-.4,y)
 tone=tone*hi**.8;tone=tone*(1+.22*scr);base=np.stack([.130*tone,.168*tone,.214*tone],1);base=mix(base,np.array([.088,.045,.026])*(.55+.9*g2)[:,None],rust*.42);base=base*(1-.72*ss(.2,.9,crack))[:,None];cs=mix(base,np.array([.56,.62,.68]),worn);rs=np.clip(.40+.42*(fbm(P,(16,5,16),62)-.5)+.12*(g2-.5)+.12*(g3-.5)+.26*rust-.17*worn,.28,.95);ms=np.clip(.90*(1-.8*rust)+.2*worn,0,1)
 # BONE. Old, yellowed, brown where it lies deep, and full of pores where it is thick
 b1=fbm(P,(6,3,6),31);b2=.35*ns(P,(26,7,26),33)+.65*fbm(P,(95,17,95),34,2);d1_,d2_,_=cells(P,(120,75,120),35);por=ss(.34,.12,d1_)*ss(.45,.70,fbm(P,(9,7,9),36));hair=ss(.055,.0,abs(fbm(P,(17,3.5,17),38)-.5))*ss(.52,.66,ns(P,(3,2,3),39));hb=lambda V:-.0026*ss(.34,.12,cells(V,(120,75,120),35)[0])*ss(.45,.70,fbm(V,(9,7,9),36))-.0022*ss(.055,.0,abs(fbm(V,(17,3.5,17),38)-.5))*ss(.52,.66,ns(V,(3,2,3),39))+.0016*fbm(V,(95,17,95),34,2)
 gb,_=H(hb);nb=unpack('normal');nb/=np.linalg.norm(nb,axis=1,keepdims=True)+1e-9;fb=(nb*.7+fl*.3);fb/=np.linalg.norm(fb,axis=1,keepdims=True)+1e-9;Ob=relief(fb,gb)
 deep=np.clip(ss(.86,.30,AO)+.5*por+.8*hair,0,1);cb=mix(np.array([[.250,.222,.178]])*np.ones((len(P),1)),np.array([.365,.340,.290]),ss(.35,.7,b1))*(hi**1.6*(.70+.50*b2))[:,None];cb=mix(cb,np.array([.105,.058,.034]),.55*ss(.52,.74,fbm(P,(4.5,3,4.5),45)));cb=mix(cb,np.array([.030,.016,.010]),deep*.86);rb=np.clip(.80-.10*b2+.12*deep,.55,.97)
 # SINEW: dried cords round the grip and roots of it out over the steel, red-brown, a little shine on their backs
 cg=np.array([[.125,.066,.044]])*(hi**1.5*(.75+.5*ns(P,(40,60,40),43)))[:,None];cg=mix(cg,np.array([.020,.010,.007]),ss(.86,.30,AO)*.85);rg=.52-.08*b2+.1*ss(.8,.3,AO);Og=Ob
 col=cs*steel[:,None]+cb*bone[:,None]+cg*grip[:,None];ro=rs*steel+rb*bone+rg*grip;me=ms*steel;O=Os*steel[:,None]+Ob*bone[:,None]+Og*grip[:,None]
else:
 y=P[:,1];chroma=(C[:,0]-C[:,2])/np.maximum(C[:,0],.02);ao2=AO
 from rig import WRIST
 rope=ss(.40,.62,chroma)*(abs(y-WRIST+.005)<.13)*ss(.42,.30,lum);bone=ss(.36,.56,chroma)*ss(.16,.30,lum)*(1-rope);flesh=1-np.maximum(bone,rope)
 blur=lambda v,s:gaussian_filter(np.bincount(use,v,S*S).reshape(S,S),s).ravel()[use]/np.maximum(gaussian_filter(np.bincount(use,minlength=S*S).astype('f4').reshape(S,S),s).ravel()[use],1e-3);ls=np.clip(lum/(blur(lum,12)+1e-4),.45,1.7);g1=fbm(P,(5,4,5),51);g2=ns(P,(30,12,30),52);g3=ns(P,(240,60,240),53)
 # DRIED FLESH: brown meat gone hard, and over it the tendons, ash and ivory. Which is which goes by the run of the strands; down between them it is nearly black
 deep=np.clip(ss(.86,.30,AO),0,1);hi=np.clip(ls,.35,1.75);meat=ss(.40,.52,fbm(P,(5.5,1.7,5.5),57)*.8+.2*fbm(P,(24,5,24),58))*ss(1.60,1.12,hi)
 cf=mix(np.array([[.198,.178,.150]])*np.ones((len(P),1)),np.array([.268,.248,.214]),ss(.35,.70,g1));cf=mix(cf,np.array([.118,.066,.046]),meat*.85);cf=cf*(hi**1.45*(.80+.40*g2))[:,None];cf=mix(cf,np.array([.030,.015,.010]),deep*.86);rf=np.clip(.76-.12*(hi-1)-.10*meat+.12*deep+.10*(g3-.5),.40,.95)
 d1_,_,_=cells(P,(150,95,150),35);por=ss(.32,.12,d1_)*ss(.45,.68,fbm(P,(11,9,11),36));cb=mix(np.array([[.262,.230,.182]])*np.ones((len(P),1)),np.array([.365,.336,.282]),ss(.35,.7,g1))*(hi**1.35*(.76+.38*g2))[:,None];cb=mix(cb,np.array([.040,.020,.012]),np.clip(ss(.86,.30,AO)+.5*por,0,1)*.84);rb=np.clip(.72-.08*g2+.2*por,.45,.97)
 cr=np.array([[.125,.082,.046]])*(hi**1.3*(.8+.4*g2))[:,None];cr=mix(cr,np.array([.018,.011,.007]),deep*.8)
 hf=lambda V:.0009*ns(V,(240,60,240),53)+.0006*ns(V,(90,26,90),54);gf,_=H(hf);nb=unpack('normal');nb/=np.linalg.norm(nb,axis=1,keepdims=True)+1e-9;O=relief(nb,gf*(1-rope)[:,None])
 col=cf*flesh[:,None]+cb*bone[:,None]+cr*rope[:,None];ro=rf*flesh+rb*bone+.88*rope;me=0*ro
O/=np.linalg.norm(O,axis=1,keepdims=True)+1e-9;m=np.stack([(O*TX).sum(1),(O*BX).sum(1),np.maximum((O*N).sum(1),.12)],1);m/=np.linalg.norm(m,axis=1,keepdims=True)
def out(k,v,empty):
 A=np.tile(np.array(empty,'f4'),(S*S,1));A[use]=v;idx=np.arange(S*S);idx[use]=use
 # beyond the rim the nearest colour goes on, so that the small sizes of the picture stay clean
 d_,(iy,ix)=distance_transform_edt(~np.isin(idx,use,assume_unique=True).reshape(S,S),return_indices=True);A=A[(iy*S+ix).ravel()];Image.fromarray((np.clip(A,0,1)*255+.5).astype('u1').reshape(S,S,3)).save(f'{B}/g_{k}.png')
out('base',srgb(np.clip(col,0,1)),(.2,.2,.2));out('normal',m*.5+.5,(.5,.5,1));out('orm',np.stack([AO,ro,me],1),(1,.7,0))
# THE ORDER IN WHICH IT COMES, and goes: up the arm and out along the blade, in lumps, ragged at the front
way=(P[:,1]+.67)/6.54 if name=='longsword' else (P[:,1]+.16)/2.12;_,_,lump=cells(P,(9,5,9) if name=='longsword' else (13,8,13),71);order=np.clip(.03+.74*way+.15*lump+.08*fbm(P,(40,14,40),72),.02,.97);
if name=='longsword':order=np.where(steel>.5,.004,order)# his steel is there from the first moment, it only stretches; bone and sinew creep over it
A=np.full(S*S,.5,'f4');A[use]=1-order;d_,(iy,ix)=distance_transform_edt(~np.isin(np.arange(S*S),use,assume_unique=True).reshape(S,S),return_indices=True);Image.fromarray((A[(iy*S+ix).ravel()]*255+.5).astype('u1').reshape(S,S)).save(B+'/grow.png')
print(name,'painted, mean colour',np.round(srgb(col.mean(0)),3))
