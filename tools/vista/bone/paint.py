# The surfaces. What the bake brought over is sorted into steel, bone, sinew, rope and dried flesh, and each gets the colour, roughness and small relief it has in the approved picture. Everything new is laid in space, so no seam shows.   python paint.py longsword|arm-r|arm-l|torch|dagger|thornblade bakefolder thick.npz [size]  ->  g_base g_normal g_orm .png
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
elif name[:3]=='arm':
 # THE ARM. The generation knows what is what (cloth red, rope yellow, bone pale, all else meat and tendon); what it does not know is how old it is
 from shape import height
 y=P[:,1];o=0 if name=='arm-r' else 60;PP=P+np.float32(o);blur=lambda v,s:gaussian_filter(np.bincount(use,v,S*S).reshape(S,S),s).ravel()[use]/np.maximum(gaussian_filter(np.bincount(use,minlength=S*S).astype('f4').reshape(S,S),s).ravel()[use],1e-3)
 rg=C[:,0]/np.maximum(C[:,1],.004);chroma=(C[:,0]-C[:,2])/np.maximum(C[:,0],.01);cloth=ss(.35,.65,Q['kind'][q]);rope=ss(.655,.715,chroma)*ss(.105,.085,abs(y-height(.2045)))*(1-cloth);bone=ss(1.86,1.62,rg)*ss(.10,.22,blur(lum,1.5))*(1-rope)*(1-cloth);bone=bone*(Q['cord'][q]<.5);rope=rope*(Q['cord'][q]<.5);flesh=np.clip(1-cloth-rope-bone,0,1)
 hi=np.clip(lum/(blur(lum,14)+2e-3),.35,1.9);g1=fbm(PP,(5,4,5),51);g2=ns(PP,(30,12,30),52);g3=ns(PP,(240,60,240),53);deep=np.clip(ss(.90,.34,AO),0,1);black=np.array([.016,.0085,.0062])
 # MEAT AND TENDON. The generation's own colour, made old: grey-brown instead of pink, black where it lies between the bellies, dry and pale only along what stands out. The cords that run over it are its driest and hardest part
 band=gaussian_filter(np.bincount(use,Q['cord'][q]>0,S*S).reshape(S,S),1.).ravel()[use]/np.maximum(gaussian_filter(np.bincount(use,minlength=S*S).astype('f4').reshape(S,S),1.).ravel()[use],1e-3);flat=unpack('flat');flat/=np.linalg.norm(flat,axis=1,keepdims=True)+1e-9
 up=np.clip(crack,0,1);dn=ss(-.05,-.75,crack);f1=ns(PP,(150,9,150),58);f2=ns(PP,(300,22,300),57);pale=ss(2.15,1.70,blur(rg,1.))*ss(.055,.16,blur(lum,1.))
 cf=mix(C*np.array([.98,.80,.74]),lum[:,None]*np.array([1.22,.96,.72]),.24+.46*pale)*(np.minimum(np.clip(hi,.5,1.35)**.42,1.12)*(.60+.40*g1+.08*up+.26*pale))[:,None]*(.80+.26*f1+.16*f2)[:,None]
 # it has to stand out from burnt ground at night: what is raised is lighter than the generation had it, the gaps are not
 cf=cf*(1.14+.62*ss(-.35,.45,crack)*(1-deep))[:,None]
 # old blood gone black, and places where it has dried to ash
 cf=mix(cf,cf*np.array([.46,.40,.40]),.85*ss(.50,.70,fbm(PP,(4.2,2.2,4.2),59)));cf=mix(cf,lum[:,None]*np.array([.98,.90,.80])*1.05,.45*ss(.56,.72,fbm(PP,(7,3,7),60)))
 k=(.34+.80*f1+.62*f2)*(.55+.70*ss(.40,.98,AO))*(.70+.55*g1);ct=np.array([[.300,.220,.138]])*k[:,None];ct=mix(ct,np.array([.330,.262,.172]),.50*ss(.80,1.02,AO)*ss(.50,.80,f1*.6+g2*.4));ct=mix(ct,np.array([.070,.026,.016]),.72*ss(.46,.68,fbm(PP,(9,5,9),61)));cf=mix(cf,ct,band)
 cf=mix(cf,black,np.maximum(deep*.90,dn*.50*(1-band)))*(.84+.32*g2)[:,None];rf=np.clip(.62+.10*band-.12*(hi-1)*(1-band)+.14*deep+.16*(g3-.5)-.10*ss(.5,.8,f1)*(1-pale),.36,.95)
 # BARE BONE
 d1_,_,_=cells(PP,(150,95,150),35);por=ss(.32,.12,d1_)*ss(.45,.68,fbm(PP,(11,9,11),36));cb=mix(np.array([[.335,.285,.205]])*np.ones((len(P),1)),np.array([.455,.410,.320]),ss(.35,.7,g1))*(hi**1.5*(.74+.40*g2))[:,None];cb=mix(cb,np.array([.105,.055,.030]),.62*ss(.50,.72,fbm(PP,(9,7,9),45)));cb=mix(cb,black*1.6,np.clip(ss(.86,.30,AO)+.5*por+.35*dn,0,1)*.86);rb=np.clip(.66-.08*g2+.2*por,.42,.97)
 # ROPE, and the rag of his own coat
 cr=np.array([[.118,.074,.038]])*(hi**1.5*(.75+.5*g2))[:,None];cr=mix(cr,black,deep*.86);lc=np.clip(lum/.020,.25,2.2);cc=np.array([[.190,.0155,.0140]])*(np.clip(lc,.45,1.6)**.8*(.72+.56*g1))[:,None];cc=mix(cc,black*.7,deep*.62)
 hf=lambda V:.0011*ns(V,(240,60,240),53)+.0008*ns(V,(90,26,90),54)+.0016*ns(V,(150,9,150),58)+.0009*ns(V,(300,22,300),57);gf,_=H(hf);nb=unpack('normal');nb/=np.linalg.norm(nb,axis=1,keepdims=True)+1e-9;nb=mix(nb,flat,band);O=relief(nb,gf*((1-rope)*(1-.75*bone)*(1+.5*band))[:,None])
 col=cf*flesh[:,None]+cb*bone[:,None]+cr*rope[:,None]+cc*cloth[:,None];ro=rf*flesh+rb*bone+.90*rope+.93*cloth;me=0*ro;print('cloth %.2f rope %.2f bone %.2f'%(cloth.mean(),rope.mean(),bone.mean()))
else:
 # TORCH, DAGGER, THORN-IRON BLADE. What a place is made of is told by the generation's colour and by where it lies; every stuff then gets its own colour, wear and grain
 from shape import torch_at,dagger_at,thorn_at
 y=P[:,1];x=abs(P[:,0]);n=len(P);blur=lambda v,s:gaussian_filter(np.bincount(use,v,S*S).reshape(S,S),s).ravel()[use]/np.maximum(gaussian_filter(np.bincount(use,minlength=S*S).astype('f4').reshape(S,S),s).ravel()[use],1e-3)
 cs=np.stack([blur(C[:,k],1.3) for k in range(3)],1);rg=cs[:,0]/np.maximum(cs[:,1],.004);ch=(cs[:,0]-cs[:,2])/np.maximum(cs[:,0],.01);ls=cs@np.array([.3,.6,.1]);hi=np.clip(lum/(blur(lum,12)+2e-3),.35,1.8);deep=np.clip(ss(.88,.32,AO),0,1);black=np.array([.014,.009,.007]);flat=unpack('flat');flat/=np.linalg.norm(flat,axis=1,keepdims=True)+1e-9;nb=unpack('normal');nb/=np.linalg.norm(nb,axis=1,keepdims=True)+1e-9
 g1=fbm(P,(6,3,6),31);g2=ns(P,(60,38,60),13);g3=ns(P,(190,150,190),14);b2=.35*ns(P,(26,7,26),33)+.65*fbm(P,(95,17,95),34,2);tint=lambda a,b,t:mix(np.tile(np.array(a,'f4'),(n,1)),np.array(b,'f4'),t);L=[]
 def grain(N0,w,f,e=.0012):
  """small relief of one stuff, worked out only where there is any of it"""
  i=np.where(w>.02)[0];p_=P[i];h=f(p_);O=N0.copy();O[i]=N0[i]-TX[i]*((f(p_+(TX[i]*e).astype('f4'))-h)/e)[:,None]-BX[i]*((f(p_+(BX[i]*e).astype('f4'))-h)/e)[:,None];return O/(np.linalg.norm(O,axis=1,keepdims=True)+1e-9)
 # old bone, yellowed, brown and black where it lies deep, full of pores; the same as on the longsword
 def bone(w):
  d1_,_,_=cells(P,(120,75,120),35);por=ss(.34,.12,d1_)*ss(.45,.70,fbm(P,(9,7,9),36));c=tint((.250,.208,.150),(.345,.304,.232),ss(.35,.7,g1))*(np.minimum(hi,1.30)**1.5*(.70+.50*b2))[:,None];c=mix(c,np.array([.105,.058,.034]),.55*ss(.52,.74,fbm(P,(4.5,3,4.5),45)));c=mix(c,np.array([.030,.016,.010]),np.clip(deep+.5*por,0,1)*.86);L.append((w,c,np.clip(.80-.10*b2+.12*deep,.55,.97),0,grain(nb,w,lambda V:-.0026*ss(.34,.12,cells(V,(120,75,120),35)[0])*ss(.45,.70,fbm(V,(9,7,9),36))+.0016*fbm(V,(95,17,95),34,2))))
 def sinew(w):L.append((w,mix(tint((.118,.046,.032),(.165,.082,.056),g2)*(hi**1.5)[:,None],np.array([.020,.009,.007]),deep*.85),.50-.08*b2+.12*deep,0,nb))
 def leather(w):L.append((w,mix(tint((.030,.019,.014),(.078,.050,.034),ss(.3,.8,.6*g1+.4*g2))*(hi**1.4)[:,None],black,deep*.85),.62+.16*(g2-.5)+.1*deep,0,grain(nb,w,lambda V:.0009*ns(V,(150,150,150),41)+.0007*ns(V,(60,240,60),42))))
 def wood(w,pale):L.append((w,mix(mix(tint((.040,.027,.019),(.098,.070,.048),ss(.3,.75,g1))*(hi**1.7*(.72+.56*ns(P,(70,9,70),46)))[:,None],np.array([.215,.140,.082])*(hi**1.3*(.7+.5*ns(P,(120,7,120),47)))[:,None],pale),black*.8,deep*.90),.88-.10*pale,0,grain(nb,w,lambda V:.0024*ns(V,(90,10,90),46)+.0012*ns(V,(210,30,210),48))))
 # iron that has lain in rain: black scale, rust in the hollows, a dull shine on what stands out
 def iron(w,dark,shine,worn,rustc):
  pit=ss(.60,.78,fbm(P,(85,60,85),15,2))*ss(.35,.65,g1);out=ss(.80,1,AO);wo=np.clip(worn*ss(1.04,1.42,hi)*out*(.35+.9*ss(.35,.68,g2*.6+g3*.4))*(1-.7*pit),0,1);ru=np.clip(ss(.52,.78,fbm(P,(5,3,5),17))*.62*(1-wo)+pit*.35+.25*deep,0,1)*rustc;c=np.array(dark)*(.55+.85*g1+.3*(g2-.5))[:,None]*(hi**.8)[:,None];c=mix(c,np.array([.092,.040,.021])*(.5+.95*g2)[:,None],ru);c=mix(c,black*.7,deep*.78);c=mix(c,np.array(shine),wo);L.append((w,c,np.clip(.50+.30*(fbm(P,(16,5,16),62)-.5)+.14*(g3-.5)+.30*ru-.18*wo,.30,.95),np.clip(.88*(1-.85*ru)+.2*wo,0,1),grain(nb*.75+flat*.25,w,lambda V:.0006*ns(V,(60,38,60),13)+.0003*ns(V,(190,150,190),14)-.0012*ss(.60,.78,fbm(V,(85,60,85),15,2)))))
 if name=='dagger':
  hilt=ss(dagger_at(-.262)+.02,dagger_at(-.262)-.02,y);st=ss(.33,.26,ch)*ss(.36,.42,y);fe=np.maximum(ss(dagger_at(-.428)+.012,dagger_at(-.428)-.012,y),ss(.62,.50,ch)*ss(.13,.17,x)*ss(.05,.03,abs(y-.40)-.06)*ss(.10,.07,ls)*(1-hilt));si=ss(1.95,2.3,rg)*(1-st)*(1-fe);le=hilt*(1-fe)*(1-si);bo=np.clip(1-st-fe-si-le,0,1);bone(bo);sinew(si);leather(le);iron(fe,(.050,.044,.040),(.20,.18,.16),.5,.9)
  # THE BLADE, as on the longsword: black scale, torn open where it was drawn, bright only on the edges
  tip=p[:,1].max();k=np.arange(.4,tip,.04);wide=np.array([np.quantile(abs(p[abs(p[:,1]-a)<.05,0]),.97) if (abs(p[:,1]-a)<.05).sum()>5 else .02 for a in k]);v=x/np.maximum(np.interp(y,k,wide),.01);edge=ss(.74,.96,v);pit=ss(.60,.78,fbm(P,(85,60,85),15,2))*ss(.35,.65,g1);line=lambda V:ss(.60,.86,ns(V,(210,2.6,210),18))*ss(.40,.62,ns(V,(9,1.4,9),19));scr=line(P);cut=np.clip(ss(.90,.55,AO)+ss(.72,.42,hi),0,1);worn=np.clip(np.maximum(edge*.85,.42*ss(.5,.75,g1)*ss(1.,1.3,hi))*(.25+1.1*ss(.35,.68,g2*.6+g3*.4))*(1-.7*pit)*(1-cut),0,1);tone=(.60+.80*g1+.25*(g2-.5))*hi**1.2*(1+.22*scr);rust=np.clip(ss(.55,.80,fbm(P,(4.2,2.2,4.2),17))*.55*(1-worn)+pit*.35+.5*cut,0,1);c=np.stack([.125*tone,.160*tone,.203*tone],1);c=mix(c,np.array([.088,.045,.026])*(.55+.9*g2)[:,None],rust*.45)*(1-.70*cut)[:,None];c=mix(c,np.array([.56,.62,.68]),worn);L.append((st,c,np.clip(.42+.40*(fbm(P,(16,5,16),62)-.5)+.12*(g3-.5)+.26*rust-.17*worn,.28,.95),np.clip(.90*(1-.8*rust)+.2*worn,0,1),grain(nb*.6+flat*.4,st,lambda V:.00045*ns(V,(60,38,60),13)+.00022*ns(V,(190,150,190),14)-.0011*ss(.60,.78,fbm(V,(85,60,85),15,2))-.0007*line(V))));grown=1-np.maximum.reduce([st,fe,le])
 elif name=='torch':
  a,r=torch_at(-.246),torch_at(.168);head=ss(r-.01,r+.03,y);co=head*ss(.30,.18,ch);fe=head*(1-co);hilt=ss(a+.02,a-.02,y)*ss(torch_at(-.386)-.02,torch_at(-.386)+.02,y);si=ss(1.85,2.2,rg)*(1-head);le=hilt*(1-si);foot=ss(torch_at(-.386)+.02,torch_at(-.386)-.02,y);bo=ss(.095,.17,ls)*ss(1.85,1.7,rg)*ss(1.75,1.45,y)*(1-hilt)*(1-head)*(1-foot)*(1-si)*ss(.40,.48,ch);wo=np.clip(1-co-fe-si-le-bo,0,1);bone(bo);sinew(si);leather(le);iron(fe,(.052,.044,.040),(.17,.15,.13),.45,1.);wood(wo,np.clip(ss(.12,.24,ls)*ss(1.3,1.6,y)+.55*foot*ss(.07,.2,ls),0,1))
  ash=ss(1.05,1.5,hi)*ss(.45,.7,g1)*ss(.75,1,AO);c=mix(tint((.0085,.0082,.0084),(.021,.020,.020),g2)*(hi**1.2)[:,None],np.array([.115,.108,.100]),ash*.55);L.append((co,mix(c,np.array([.004,.0036,.0034]),deep*.8),.80-.22*ss(.55,.8,g2)*(1-ash),0,grain(nb,co,lambda V:.0022*ns(V,(60,75,60),49)+.0012*ns(V,(170,170,170),50))));grown=np.maximum(bo,si*(1-hilt))
 else:
  hilt=ss(thorn_at(-.283)+.02,thorn_at(-.283)-.03,y)*ss(thorn_at(-.431)-.02,thorn_at(-.431)+.02,y);he=ss(1.75,2.3,rg)*(1-hilt)*ss(thorn_at(-.20),thorn_at(-.15),y)+ss(1.9,2.4,rg)*ss(thorn_at(-.431)+.02,thorn_at(-.431)-.02,y);bo=ss(.36,.46,ch)*ss(2.9,2.4,y)*ss(thorn_at(-.431)-.02,thorn_at(-.431)+.02,y)*(1-hilt)*(1-he);pl=hilt*ss(.12,.20,ls);le=hilt*(1-pl);ir=np.clip(1-hilt-he-bo,0,1);bone(np.clip(bo+pl,0,1));leather(le);iron(ir,(.046,.050,.057),(.34,.36,.39),.95,.55)
  # the heart, which lives in his own and is dead and dry in this one
  L.append((he,mix(tint((.050,.0085,.008),(.092,.020,.015),g2)*(hi**1.4)[:,None],np.array([.012,.004,.004]),deep*.85),.55+.1*g2,0,nb));grown=bo
 tot=sum(l[0] for l in L)+1e-6;col=sum(l[1]*l[0][:,None] for l in L)/tot[:,None];ro=sum(l[2]*l[0] for l in L)/tot;me=sum(l[3]*l[0] for l in L)/tot;O=sum(l[4]*l[0][:,None] for l in L)
O/=np.linalg.norm(O,axis=1,keepdims=True)+1e-9;m=np.stack([(O*TX).sum(1),(O*BX).sum(1),np.maximum((O*N).sum(1),.12)],1);m/=np.linalg.norm(m,axis=1,keepdims=True)
def out(k,v,empty):
 A=np.tile(np.array(empty,'f4'),(S*S,1));A[use]=v;idx=np.arange(S*S);idx[use]=use
 # beyond the rim the nearest colour goes on, so that the small sizes of the picture stay clean
 d_,(iy,ix)=distance_transform_edt(~np.isin(idx,use,assume_unique=True).reshape(S,S),return_indices=True);A=A[(iy*S+ix).ravel()];Image.fromarray((np.clip(A,0,1)*255+.5).astype('u1').reshape(S,S,3)).save(f'{B}/g_{k}.png')
out('base',srgb(np.clip(col,0,1)),(.2,.2,.2));out('normal',m*.5+.5,(.5,.5,1));out('orm',np.stack([AO,ro,me],1),(1,.7,0))
# THE ORDER IN WHICH IT COMES, and goes: up the arm and out along the blade, in lumps, ragged at the front
LIMB=name[:3]=='arm';lo,up=P[:,1].min(),P[:,1].max();way=(P[:,1]+.67)/6.54 if name=='longsword' else (P[:,1]+.10)/2.04 if LIMB else (P[:,1]-lo)/(up-lo);_,_,lump=cells(P,(13,8,13) if LIMB else (9,5,9),71);order=np.clip(.03+.74*way+.15*lump+.08*fbm(P,(40,14,40),72),.02,.97)
# his weapon itself is there from the first moment, it only stretches; bone and sinew creep over it
if not LIMB:order=np.where((steel if name=='longsword' else 1-grown)>.5,.004,order)
A=np.full(S*S,.5,'f4');A[use]=1-order;d_,(iy,ix)=distance_transform_edt(~np.isin(np.arange(S*S),use,assume_unique=True).reshape(S,S),return_indices=True);Image.fromarray((A[(iy*S+ix).ravel()]*255+.5).astype('u1').reshape(S,S)).save(B+'/grow.png')
print(name,'painted, mean colour',np.round(srgb(col.mean(0)),3))
