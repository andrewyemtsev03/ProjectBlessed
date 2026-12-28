# The ice on the teeth of the ice head: a sheath round either long fang, a crust of rime that grows down from the gum and frays out, clear ice below it and past the tip; needles of hoar frost that stand on the crust; where icicles hang, from the fangs and between them; and how much frost lies on the gum where flesh meets tooth and lip.
#   python teeth.py head face shape        head: head_shape.py, face: face.py (its arm.png says what is flesh), shape: shape.py's folder  ->  shape/teeth_*.bin, head_gum.bin, teeth.json
# In the frame of the skull. The sheath is measured off the fang itself, so it fits whatever is sculpted.
import sys,os,json
import numpy as np
from scipy.spatial import cKDTree as KD
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
H,A,out=map(os.path.abspath,sys.argv[1:4]);R=np.random.default_rng(23);put=lambda n,a,t='f4':np.asarray(a,t).tofile(f'{out}/{n}.bin');ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
h=np.load(H+'/head.npz');P=h['p'].astype(float);I=h['i'].astype(int);f=h['fang'].astype(float);jaw=h['jaw'];roots=h['fangs'];uv=h['uv']
def lumps(p,size,seed,k=1):# rounded cells of about that size, 1 in the middle, 0 on the seams between them
 q=p/size;lo=np.floor(q.min(0)).astype(int)-2;n=np.ceil(q.max(0)).astype(int)-lo+3;g=np.random.default_rng(seed);c=np.stack(np.meshgrid(*[np.arange(m) for m in n],indexing='ij'),-1).reshape(-1,3)+lo+g.random((n.prod(),3));d,i=KD(c).query(q,k=2);return np.clip((d[:,1]-d[:,0])/.75,0,1),g.random(len(c))[i[:,0]]
def soft(p,size,seed):# a slow wandering number, -1 to 1
 g=np.random.default_rng(seed);w=g.normal(size=(7,3))/size;return np.sin(p@w.T*2.2+g.random(7)*6.283).mean(1)*1.9
ip,inn,ib,iu,ik,ii=[],[],[],[],[],[];count=0;hang=[];info=[]
def give(p,n,b,u,k,i,e,j=0):# k: how far it goes with fang e as that folds, j: with the lower jaw
 global count
 ip.append(p);inn.append(n);ib.append(b);iu.append(u);ik.append(np.c_[k,np.full(len(p),e),np.full(len(p),j)]);ii.append(np.asarray(i)+count);count+=len(p)
for e in(0,1):
 side=1 if roots[e][0][0]>0 else -1;T=I[((f[I]>0).sum(1)>=2)&(P[I[:,0],0]*side>0)];T=np.unique(T,axis=0);a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]];w=R.dirichlet((1,1,1),(len(T),60));S=(w[...,None]*np.stack([a,b,c],1)[:,None]).sum(2).reshape(-1,3);area=np.repeat(np.linalg.norm(np.cross(b-a,c-a),axis=1),60);root,tip=roots[e];far=S@unit(tip-root)-root@unit(tip-root);ln=np.linalg.norm(tip-root)
 # its middle line: the middle of what lies at the same height, smoothed
 t0=np.linspace(.04,.97,24);mid=np.array([np.average(S,axis=0,weights=area*np.exp(-((far/ln-t)/.035)**2)+1e-12) for t in t0]);co=np.polyfit(np.r_[t0,1.],np.r_[mid,tip[None]],3,w=np.r_[np.ones(24),6]);line=lambda t:np.stack([np.polyval(co[:,k],t) for k in range(3)],-1);dl=lambda t:unit(line(t+.004)-line(t-.004))
 def frame(t):
  d=dl(t);x=unit(np.cross(d,[0,0,1.]));return d,x,np.cross(d,x)
 def radius(t,ph):# from the middle outward to the sculpted fang
  o=line(np.clip(t,.02,.975));d,x,y=frame(np.clip(t,.02,.975));q=np.cos(ph)[:,None]*x+np.sin(ph)[:,None]*y;r=np.full(len(t),np.nan)
  for j in range(len(t)):
   e1,e2=b-a,c-a;pv=np.cross(q[j],e2);det=(e1*pv).sum(1);det=np.where(abs(det)<1e-12,1e-12,det);tv=o[j]-a;u_=(tv*pv).sum(1)/det;qv=np.cross(tv,e1);v_=(q[j]*qv).sum(1)/det;s_=(e2*qv).sum(1)/det;ok=(u_>-.01)&(v_>-.01)&(u_+v_<1.01)&(s_>.001)&(s_<.2)
   if ok.any():r[j]=s_[ok].max()
  return r
 NA=26;ts=np.r_[np.linspace(-.05,.50,32)[:-1],np.linspace(.50,1.,24)];ph=np.arange(NA)/NA*2*np.pi;TT,PH=np.meshgrid(ts,ph,indexing='ij');r=radius(TT.ravel(),PH.ravel()).reshape(TT.shape)
 for j in range(len(ts)):# where the ray met nothing: the neighbours
  g=np.isnan(r[j]);r[j]=np.interp(ph,ph[~g],r[j][~g],period=2*np.pi) if (~g).sum()>3 else r[j-1]
 for _ in range(2):r=(np.roll(r,1,1)+2*r+np.roll(r,-1,1))/4
 from scipy.ndimage import gaussian_filter1d as gf;r=gf(r,1.2,axis=0);w9=np.interp(.88,ts,r.mean(1));r=np.where(TT>.88,np.minimum(r,.015+(w9-.015)*np.clip((1.-TT)/.12,0,1)),r);t=TT.ravel();p0=line(np.clip(t,-.05,1));d,x,y=frame(np.clip(t,-.05,1));q=np.cos(PH.ravel())[:,None]*x+np.sin(PH.ravel())[:,None]*y;on=p0+q*r.ravel()[:,None]
 # how far down the crust reaches: in tongues, further on the side the wind blows at (forward), nowhere the same
 reach=.55+.17*soft(np.c_[np.cos(PH.ravel()),np.sin(PH.ravel()),0*t]*.10,.06,40+e)+.10*soft(on,.10,50+e)+.08*(q[:,2]);cover=ss(.16,-.10,t-reach)
 L1,k1=lumps(on*[1,.75,1],.066,60+e);L2,k2=lumps(on*[1,.7,1],.030,70+e);thick=cover*(.010+(.020+.020*ss(.35,-.02,t))*(.35+.9*k1)*np.sqrt(L1)+.012*L2*(.4+k2))
 # islands of it further down, and the clear ice: rings, as it grows drop by drop
 isle=ss(.18,.42,soft(on,.045,80+e)-.55*ss(.35,.95,t))*(1-cover)*.007;ring=.5+.5*np.sin(t*ln/.052+2.2*soft(on,.16,90+e)+PH.ravel()*0);clear=(1-cover)*(.0055+.0045*ring+.004*soft(on,.05,95+e)*.6)*ss(1.1,.80,t)
 rime=np.clip(cover*(.55+.45*np.sqrt(L1))+isle/.007*.75,0,1);off=thick+isle+clear;pp=on+q*off[:,None]-d*(cover*.010)[:,None]
 # past the tip it goes on: an icicle that turns from the way of the fang to straight down
 m=len(ts);ext=.15+.09*R.random();rows=6;E=line(1.);dn=dl(1.);rr=np.linspace(0,1,rows+1)[1:];last=np.linalg.norm(pp.reshape(m,NA,3)[-1]-E,axis=1).mean();cur=E.copy();add=[]
 for v in rr:
  g=unit(dn*(1-v*.8)+np.array([0,-1,0])*v*.9);cur=cur+g*ext/rows;x1=unit(np.cross(g,[0,0,1.]));y1=np.cross(g,x1);w=last*(1.05-v)**.8*(1+.18*np.sin(v*9+e))*(v<.999);add.append(cur+np.cos(ph)[:,None]*x1*w+np.sin(ph)[:,None]*y1*w)
 pp=np.r_[pp,np.concatenate(add)];M=m+rows;fi=[]
 for j in range(M-1):
  for i in range(NA):
   A0,B0=j*NA+i,j*NA+(i+1)%NA;C0,D0=A0+NA,B0+NA;fi+=[(A0,B0,C0)] if j==M-2 else [(A0,B0,C0),(B0,D0,C0)]
 fi=np.array(fi);fn=np.cross(pp[fi[:,1]]-pp[fi[:,0]],pp[fi[:,2]]-pp[fi[:,0]]);ce=pp[fi].mean(1);mid_=np.r_[p0,np.repeat(np.array([z.mean(0) for z in add]),NA,0)]
 if ((ce-mid_[fi].mean(1))*fn).sum()<0:fi=fi[:,[0,2,1]];fn=-fn
 nn=np.zeros_like(pp);[np.add.at(nn,fi[:,k],fn) for k in range(3)];nn=unit(nn);tt=np.r_[t,1+np.repeat(rr,NA)*.2];rm=np.r_[rime,np.zeros(rows*NA)];kf=ss(0,.16,np.clip(tt*1.02,0,1));shade=np.r_[np.clip(.45+.55*np.sqrt(L1)*(.7+.3*L2),0,1)*cover+(1-cover),np.ones(rows*NA)]
 # b: how thick with rime, how far down (1: the tip of the fang, more: the icicle on it), shade, any number
 give(pp,nn,np.c_[rm,np.clip(tt/1.2,0,1),shade,np.full(len(pp),.2+.5*e)],np.c_[np.r_[PH.ravel(),np.tile(ph,rows)]*.075,tt*ln],kf,fi,e)
 # needles of hoar frost, in tufts, most round the root and along the leading edge
 W=(cover*(.25+.75*L1)*(1+1.6*ss(.10,-.03,t)))*(1+.8*np.clip(q[:,2],0,1));W/=W.sum();np_=[];nn_=[];nb=[];nu=[];nk=[];nf=[]
 for s in R.choice(len(W),64,p=W):
  for _ in range(R.integers(4,12)):
   j=min(len(W)-1,max(0,s+R.integers(-2,3)+NA*R.integers(-1,2)))
   if cover[j]<.25:continue
   way=unit(q[j]*(.55+.5*R.random())+d[j]*(.25+.9*R.random())+R.normal(size=3)*.42+np.array([0,-.25,0]));le=(.010+.042*R.random()**2.6)*(1.25 if t[j]<.08 else 1);wi=.0022+le*.060;g1=unit(np.cross(way,R.normal(size=3)));g2=np.cross(way,g1);b0=pp[j]-way*.006;o=len(np_)
   for z in range(3):an=z*2.0944;v=g1*np.cos(an)+g2*np.sin(an);np_.append(b0+v*wi);nn_.append(unit(v+way*.3));nb.append((1,np.clip(t[j]/1.2,0,1),.8,R.random()));nu.append((PH.ravel()[j]*.075+z*.003,t[j]*ln));nk.append(kf[j])
   np_.append(b0+way*le);nn_.append(way);nb.append((1,np.clip(t[j]/1.2,0,1),1,nb[-1][3]));nu.append((PH.ravel()[j]*.075,t[j]*ln+le));nk.append(kf[j]);nf+=[(o,o+1,o+3),(o+1,o+2,o+3),(o+2,o,o+3)]
 give(np.array(np_),np.array(nn_),np.array(nb),np.array(nu),np.array(nk),nf,e)
 # icicles from the fang: off the lower side of the crust
 low=np.where((cover>.25)&(nn[:len(t),1]<-.10)&(t>.06)&(t<.62))[0];got=[]
 for j in R.permutation(low):
  if len(got)>=5:break
  if any(np.linalg.norm(pp[j]-g)<.075 for g in got):continue
  got.append(pp[j]);z=pp[j]-nn[j]*.034;hang.append((*z,.10+.36*R.random()**1.8,kf[j],e))
 info.append((ln,int(cover.sum())))
# THE SMALL TEETH of the lower jaw: each a cap of rime with a few needles
k=np.where((jaw>.9)&(P[:,2]>2.0)&(abs(P[:,0])<.62))[0];tree=KD(P[k]);small=[]
for i in k[np.argsort(-P[k,1])]:
 n_=k[tree.query_ball_point(P[i],.085)];d_=np.hypot(*(P[n_]-P[i])[:,[0,2]].T);far=n_[d_>.04]
 if len(far)<4 or P[i,1]<P[n_[d_<.03],1].max()-1e-9 or P[i,1]-np.median(P[far,1])<.024 or P[i,2]<2.12 or any(np.linalg.norm(P[i]-g[:3])<.06 for g in small):continue
 small.append(np.r_[P[i],np.clip((P[i,1]-np.median(P[far,1]))/.045,.6,1.25)])
for z in small:
 big=z[3];z=z[:3];NA_=9;hs=np.array([-.060,-.040,-.018,.002,.026])*big;w=np.array([.034,.029,.020,.011,0])*big;le=np.array([R.normal()*.10,1,-.10+R.normal()*.10]);an=np.arange(NA_)/NA_*2*np.pi;p=np.concatenate([z+le*a+np.c_[np.cos(an),0*an,np.sin(an)]*(b*(.8+.4*R.random((NA_,1)))) for a,b in zip(hs,w)]);n=unit(np.concatenate([np.c_[np.cos(an),0*an+.45,np.sin(an)] for _ in hs]));tr=[]
 for j in range(4):
  for i in range(NA_):A0,B0=j*NA_+i,j*NA_+(i+1)%NA_;tr+=[(A0,A0+NA_,B0),(B0,A0+NA_,B0+NA_)]
 give(p,n,np.c_[np.repeat([1,1,.95,.6,.35],NA_),np.full(len(p),.05),np.repeat([.6,.8,1,1,1],NA_),np.full(len(p),R.random())],np.c_[np.tile(an,5)*.03,np.repeat(hs,NA_)],np.zeros(len(p)),tr,-1,1);np_,nn_,nb,nf=[],[],[],[]
 for _ in range(9):
  a_=R.random()*6.283;way=unit(np.array([np.cos(a_),.35+.8*R.random(),np.sin(a_)]));b0=z+np.array([np.cos(a_)*.024,-.035+.03*R.random(),np.sin(a_)*.024]);l=.012+.026*R.random();g1=unit(np.cross(way,[.3,.2,1]));g2=np.cross(way,g1);o=len(np_)
  for c_ in range(3):v=g1*np.cos(c_*2.0944)+g2*np.sin(c_*2.0944);np_.append(b0+v*(.003+l*.08));nn_.append(unit(v+way*.3));nb.append((1,.05,.8,R.random()))
  np_.append(b0+way*l);nn_.append(way);nb.append((1,.05,1,.5));nf+=[(o,o+1,o+3),(o+1,o+2,o+3),(o+2,o,o+3)]
 give(np.array(np_),np.array(nn_),np.array(nb),np.zeros((len(np_),2)),np.zeros(len(np_)),nf,-1,1)
# WHERE FLESH MEETS TOOTH AND LIP: how near a corner of the mouth is to the border
arm=np.asarray(Image.open(A+'/arm.png').convert('RGB'))[...,2];q_=arm.shape[0];px=np.clip(np.c_[uv[:,0],1-uv[:,1]]*q_,0,q_-1).astype(int);flesh=arm[px[:,1],px[:,0]]/255
inside=(flesh>.5)&(f<=0)&(P[:,2]>.55);skin=(flesh<.2)&(f<=0);d1=KD(P[skin]).query(P)[0];d2=KD(P[(f>0)&(f<.2)]).query(P)[0];d3=KD(np.array(small)[:,:3]).query(P)[0];gum=np.maximum.reduce([ss(.10,.015,d1)*.62*(jaw<.5)*ss(1.3,2.1,P[:,2]),ss(.24,.05,d2),ss(.11,.03,d3)*(jaw>.5),ss(.07,.01,d1)*.32*(jaw>.5)*ss(1.9,2.25,P[:,2])])*inside;put('head_gum',gum)
# and icicles along the upper lip, between the fangs and beside them, longest near them
n_=np.zeros_like(P);fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);[np.add.at(n_,I[:,k],fn) for k in range(3)];n_=unit(n_);cand=np.where((jaw<.05)&inside&(gum>.25)&(n_[:,1]<-.35)&(P[:,2]>1.05))[0];got=[]
for j in R.permutation(cand):
 if len(got)>=52:break
 z=P[j];near=np.exp(-((z[2]-2.6)/.42)**2)
 if any(np.linalg.norm(z-g)<.042+.09*(1-near) for g in got):continue
 got.append(z);hang.append((z[0],z[1]+.034,z[2],(.06+.50*R.random()**2.6)*(.45+.75*near),0,-1))
ip,inn,ib,iu,ik,ii=map(np.concatenate,(ip,inn,ib,iu,ik,ii));put('teeth_p',ip);put('teeth_n',inn);put('teeth_b',ib);put('teeth_uv',iu);put('teeth_k',ik);put('teeth_i',ii,'u4');json.dump({'hang':[[round(float(v),4) for v in q] for q in hang]},open(out+'/teeth.json','w'));print('teeth: corners',len(ip),'triangles',len(ii),'icicles',len(hang),'lip',len(got),'small teeth',len(small),'gum corners',int((gum>.1).sum()),'flesh',int(inside.sum()),info)
