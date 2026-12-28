# Everything of her that has a shape, for the game: the head with its tongue (either end has the same skull; what is burnt about the fire end is its skin, char.py), the hide as one skin along her, the rough crest on nape and neck. Plain lists for pack.mjs.
#   python shape.py head coat out        head: head_shape.py, coat: compose.py  ->  out/*.bin, shape.json
# The hide lies in her rest space: x to her right, y up, s along her from the ice snout (js/serpent-spine.js). Its corners stand as far off as the sculpture says; their normals are those of a plain round body, for the sheet of leanings was peeled off one.
import sys,os,json
import numpy as np
H,C,out=map(os.path.abspath,sys.argv[1:4]);os.makedirs(out,exist_ok=True);R=np.random.default_rng(5);put=lambda n,a,t='f4':np.asarray(a,t).tofile(f'{out}/{n}.bin')
SEAT=3.08;LONG=3.08+7.5+26+7.5+2.92;END=LONG-2.92;ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));girth=lambda s:.87+(1.08-.87)*ss(3,13,np.minimum(s-SEAT,END-s))
J=json.load(open(C+'/hide.json'));S0=SEAT+J['from'];hi=[np.load(f'{C}/high_{n}.npy') for n in('ice','mid')]
def tap(a,u,v):# u wraps, v in rows
 n,w=a.shape;x=(u%1)*w-.5;x0=np.floor(x).astype(int);fx=x-x0;y=np.clip(v*n-.5,0,n-1.001);y0=np.floor(y).astype(int);fy=y-y0;f=lambda i,j:a[np.minimum(i,n-1),j%w];return (f(y0,x0)*(1-fx)+f(y0,x0+1)*fx)*(1-fy)+(f(y0+1,x0)*(1-fx)+f(y0+1,x0+1)*fx)*fy
def off(phi,s):# how far from her middle the hide stands there
 u=phi/(2*np.pi);d=s-S0;r=np.where(d<J['long'],tap(hi[0],u,np.clip(d/J['long'],0,1)),tap(hi[1],u,((d-J['long'])/J['mid'])%1));return r*girth(s)*build(phi,s)
# her build: slim behind the skull, broad where the neck carries, and never the same all round: ridges of muscle that run along her and slowly change sides
def build(phi,s):
 d=np.asarray(s,float)-SEAT;slim=ss(.25,1.3,d)*ss(6.5,2.4,d);broad=ss(4.5,8.5,d)*ss(16,10.5,d);low=.5-.5*np.cos(phi);k=ss(.3,1.5,d)*ss(END-SEAT-4.2,END-SEAT-5.5,d)
 m=.022*np.sin(2*phi+.9*np.sin(d*.41+.6))+.016*np.sin(3*phi-1.1*np.sin(d*.63))+.020*np.sin(d*1.13+1.7*np.cos(phi))*np.cos(phi*.5)**2+.012*np.sin(5*phi+d*.8)
 return 1-slim*(.125-.055*low)+broad*.045*(1-low)+m*k*(1-.75*low)
# THE HEAD. Its rim sinks into the hide, that begins under it
h=np.load(H+'/head.npz');P=h['p'].astype('f8');I=h['i'].astype('i8');uv=h['uv'].copy();uv[:,1]=1-uv[:,1];_,inv=np.unique(np.round(P*2e4).astype('i8'),axis=0,return_inverse=True);inv=inv.ravel();n=inv.max()+1
N=np.zeros((n,3));T=P[I];fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);fn/=np.maximum(np.linalg.norm(fn,axis=1),1e-14)[:,None]
for k in range(3):# by the angle each triangle has there, as the painter of the sheets did
 a=T[:,(k+1)%3]-T[:,k];b=T[:,(k+2)%3]-T[:,k];w=np.arccos(np.clip((a*b).sum(1)/np.maximum(np.linalg.norm(a,axis=1)*np.linalg.norm(b,axis=1),1e-14),-1,1));np.add.at(N,inv[I[:,k]],fn*w[:,None])
N/=np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None];N=N[inv];k=ss(-.20,-.36,P[:,2])*.03;l=np.hypot(P[:,0],P[:,1]);P[:,0]*=1-k/l;P[:,1]*=1-k/l
# the sculpted eyeballs sink: living ones take their place
for q in h['eyes']:
 d=P-q[:3];r=np.linalg.norm(d,axis=1);on=(r<q[3]+.012)&((d@q[4:7])>.35*q[3]);P[on]-=d[on]/r[on][:,None]*.05
jaw=h['jaw'];soft=h['soft'];fang=h['fang'];t=np.zeros(len(P))
# THE TONGUE: along the floor of the mouth, out between the lips, forked. y: how far out a corner is
way=np.array([(-.2,-.30),(.3,-.33),(.71,-.33),(1.37,-.545),(1.85,-.70),(2.2,-.86),(2.5,-1.03),(2.78,-1.27),(2.98,-1.58)]);L=np.r_[0,np.cumsum(np.hypot(*np.diff(way,axis=0).T))];from scipy.interpolate import CubicSpline as CS;cz,cy=CS(L,way[:,0]),CS(L,way[:,1]);tp,tn,tt,ti=[],[],[],[];Q=6;FORK=L[-1]-.55
def rod(at,wide,ls,x0):
 o=sum(len(a) for a in tp)
 for a in ls:
  y,z=cy(a),cz(a);g=np.array([0,cy(a,1),cz(a,1)]);g/=np.linalg.norm(g);up=np.array([0,g[2],-g[1]]);w,hh=wide(a);c=np.array([x0(a),y,z]);f=np.arange(Q)/Q*2*np.pi;tp.append(c+np.cos(f)[:,None]*np.array([w,0,0])+np.sin(f)[:,None]*up*hh);m=np.cos(f)[:,None]*np.array([1/w,0,0])+np.sin(f)[:,None]*up/hh;tn.append(m/np.linalg.norm(m,axis=1)[:,None]);tt.append(np.full(Q,np.clip((a-.75)/(L[-1]-.75),0.001,1)))
 for j in range(len(ls)-1):
  for i in range(Q):a,b=o+j*Q+i,o+j*Q+(i+1)%Q;ti.extend([(a,a+Q,b),(b,a+Q,b+Q)])
body=np.arange(0,FORK+.03,.06);rod(None,lambda a:(.085-.056*ss(.5,2.9,a),.034-.016*ss(.5,2.9,a)),body,lambda a:0.)
for e in(-1,1):rod(None,lambda a:(.016*(1-ss(FORK,L[-1]+.12,a))+.003,.012*(1-ss(FORK,L[-1]+.12,a))+.003),np.arange(FORK-.06,L[-1]+.001,.06),lambda a:e*(.014+.20*ss(FORK-.05,L[-1]+.1,a)**1.3))
tp,tn,tt=np.concatenate(tp),np.concatenate(tn),np.concatenate(tt);ti=np.array(ti);g=np.cross(tp[ti[:,1]]-tp[ti[:,0]],tp[ti[:,2]]-tp[ti[:,0]]);ti=np.where(((g*tn[ti[:,0]]).sum(1)<0)[:,None],ti[:,[0,2,1]],ti)
o=len(P);P=np.r_[P,tp];N=np.r_[N,tn];uv=np.r_[uv,np.c_[np.zeros(len(tp)),tt]];I=np.r_[I,ti+o];one=np.ones(len(tp));jaw=np.r_[jaw,ss(.35,1.1,tp[:,2])];soft=np.r_[soft,np.zeros((len(tp),4))];fang=np.r_[fang,one*0];t=np.r_[t,tt]
put('head_p',P);put('head_n',N);put('head_uv',uv);put('head_i',I,'u4');put('head_jaw',np.c_[jaw,t]);put('head_soft',soft);put('head_fang',fang);print('head',len(P),'corners',len(I),'triangles, tongue',len(ti),'long',L[-1].round(2),flush=True)
# THE HIDE: rings along her, closer round back and flanks than below. The first and the last lie under the rims of the heads. From TURN on it is the neck of the fire head: the same twelve metres, turned round
TURN=LONG-S0-11.0;s=np.r_[np.arange(S0+.05,S0+14,.065),np.linspace(S0+14,LONG-S0-12,int(round((LONG-2*S0-26)/.085))),(LONG-S0-np.arange(.05,12,.072))[::-1]];a=np.r_[np.linspace(-np.pi,-2.30,9)[:-1],np.linspace(-2.30,2.30,81),np.linspace(2.30,np.pi,9)[1:]];A,S=np.meshgrid(a,s);k=ss(TURN-.8,TURN+.8,S);r=off(A,S)*(1-k)+off(-A,LONG-S)*k
hp=np.stack([np.sin(A)*r,np.cos(A)*r,S],2).reshape(-1,3);hn=np.stack([np.sin(A),np.cos(A),0*A],2).reshape(-1,3);put('hide_p',hp);put('hide_n',hn);put('hide_uv',np.stack([A/(2*np.pi),S-S0],2).reshape(-1,2));print('hide',S.shape,'rings x corners,',(len(s)-1)*(len(a)-1)*2,'triangles',flush=True)
# THE CREST: rough worn scales that stand up along back and nape, ragged, no two alike. Each keeps its shape and is held at its root
bp,bn,bu,bb,bi=[],[],[],[],[]
def blade(b,back,upw,side,le,wi,ra,yaw,root,uvb,skull,ds,rows=[(0,.62,.0),(.30,1,.55),(.62,.72,.85),(.86,.30,.6),(1,0,0)]):# rows: how far out, how wide, how thick; b: root, back: which way along her it points, ds: the same as metres of s
 o=len(bp);cr,sr=np.cos(ra),np.sin(ra);cyw,syw=np.cos(yaw),np.sin(yaw);A_=back*cyw+side*syw;B_=side*cyw-back*syw
 for v,w,k in rows:
  c=b+A_*(v*le*cr)+upw*(v*le*sr-.030*(1-v)+.035*le*np.sin(v*np.pi)-.10*le*v**3)
  for x in(-1,0,1):
   p=c+B_*(x*w*wi*.5)+upw*(k*wi*.20*(x==0));nn=upw*cr-A_*sr*.8+B_*x*.55+(A_*.35*v);bp.append(p);bn.append(nn/np.linalg.norm(nn));bu.append((uvb[0]+x*w*wi*.5/(2*np.pi*.95)*np.sign(ds or 1),uvb[1]+v*le*.8));bb.append((v,abs(x)*.6+.4*v,root,skull))
 for j in range(4):
  for i in range(2):a_,b_=o+j*3+i,o+j*3+i+1;bi.append((a_,b_,a_+3));(j<3) and bi.append((b_,b_+3,a_+3))
  a_,b_=o+j*3,o+j*3+2;bi.append((a_,a_+3,b_));(j<3) and bi.append((b_,a_+3,b_+3))# what one sees of it from below
nb=0;ridge=lambda d:.20*np.sin(d*.83+.6)+.12*np.sin(d*2.3+2.)# they stand in torn groups along a ridge that wanders, with bare hide between, and thin out down the neck. Most are short, one in three is broken off
def spine(d,f,le,stands):
 global nb
 s_=SEAT+d;snap=R.random()<.36;wi=le*(.34+.24*R.random());r_=float(off(np.array([f]),np.array([s_]))[0])-.012;u_=np.array([np.sin(f),np.cos(f),0]);sd=np.array([np.cos(f),-np.sin(f),0]);kw={}
 if snap:e=.42+.26*R.random();kw=dict(rows=[(0,.62,.0),(.26,1,.6),(e-.10,.92,1.),(e,.74+.2*R.random(),1.),(e+.05*R.random()+.02,.30,.5)])
 blade(u_*r_+np.array([0,0,s_]),np.array([0,0,1.]),u_,sd,le*(1.25 if snap else 1),wi*(1.35 if snap else 1),stands,R.normal()*.34-np.sign(f)*.05,s_,(f/(2*np.pi),s_-S0),0,1,**kw);nb+=1
d=-.05
while d<11.2:
 far=ss(12.,3.,d);n_g=1+int(R.integers(2,8)*(.45+.55*far));mid=ridge(d)+R.normal()*.13;tall=.75+.55*R.random()
 for _ in range(n_g):g=R.normal()*.17;q=R.normal()*.17;spine(max(-.05,d+g),mid+q,np.clip((.065+.150*R.random()**2.)*tall*(.55+.45*far)*np.exp(-(q/.34)**2),.05,.27),.24+.52*R.random()**1.3*np.exp(-(q/.30)**2))
 for _ in range(R.integers(2,6)):spine(max(-.05,d+R.random()*.7),ridge(d)+R.normal()*.42,.045+.05*R.random(),.05+.12*R.random())# and low worn ones about them
 d+=(.30+.75*R.random()**1.6)*(1.25-.40*far)
top=np.where((h['jaw']<.01)&(N[:len(h['jaw']),1]>.55)&(P[:len(h['jaw']),2]>.12)&(P[:len(h['jaw']),2]<1.75)&(np.abs(P[:len(h['jaw']),0])<.62)&(P[:len(h['jaw']),1]>.45))[0];used=[]
for i in R.permutation(top):
 p=P[i];z=p[2]
 if any(np.hypot(p[0]-q[0],z-q[2])<.105+.05*abs(p[0]) for q in used) or len(used)>=70:continue
 used.append(p);n_=N[i]*.6+np.array([0,.4,0]);n_/=np.linalg.norm(n_);bk=np.array([0,0,-1.]);bk-=n_*(bk@n_);bk/=np.linalg.norm(bk);sd=np.cross(bk,n_);le=min((.07+.10*R.random()**2)*(1-.45*ss(.8,1.75,z)),max(.06,z-.02));blade(p-n_*.012,bk,n_,sd,le,le*(.32+.3*R.random()),.06+.26*R.random()**2,R.normal()*.25,SEAT,(.5*np.arctan2(-p[0],p[1])/np.pi,.45+.5*R.random()),1,-1);nb+=1
bp=np.array(bp);bn=np.array(bn);bb=np.array(bb);bi=np.array(bi)
# those on the skull are in its frame: over to her rest space (she looks toward smaller s: half a turn)
k=bb[:,3]>.5;bp[k]=np.stack([-bp[k,0],bp[k,1],SEAT-bp[k,2]],1);bn[k]=np.stack([-bn[k,0],bn[k,1],-bn[k,2]],1)
g=np.cross(bp[bi[:,1]]-bp[bi[:,0]],bp[bi[:,2]]-bp[bi[:,0]]);# faces that look up go one way round, those below the other
low=np.arange(len(bi))%14>=0;up_=(g*bn[bi[:,0]]).sum(1)>0;q=0;fix=[]
for j,f in enumerate(bi):
 u=f//3;under=len({int(v)%3 for v in f}&{1})==0;w=up_[j]!=under;fix.append(f if w else f[[0,2,1]])
bi=np.array(fix);put('crest_p',bp);put('crest_n',bn);put('crest_uv',bu);put('crest_b',bb);put('crest_i',bi,'u4');print('crest',nb,'scales',len(bi),'triangles')
json.dump({'from':S0,'long':J['long'],'mid':J['mid'],'rings':len(s),'across':len(a),'turn':TURN,'hinge':h['hinge'].tolist(),'fangs':h['fangs'].tolist(),'eyes':h['eyes'].tolist()},open(out+'/shape.json','w'))
