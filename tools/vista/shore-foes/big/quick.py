# Many poses at once in a few seconds, to judge weights by: python quick.py W kind-folder out.png [--px 90] [--mesh mid|game] [--w bone] pose[@yaw,pitch[,cx,cy,cz,width]] ...
#   red: skin stretched to more than 1.8 times its length; blue: pressed to less than .35. --w: how much of one bone each place has. The sand is the dark line; feet are stood on it as ./stage.mjs does (plant), lying poses rest on their lowest point ("lie":true)
import sys,json,os,numpy as np;from PIL import Image,ImageDraw;from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
def opt(k,d):
 if k in sys.argv:i=sys.argv.index(k);v=sys.argv[i+1];del sys.argv[i:i+2];return v
 return d
def R(d):
 a,b,c=np.radians(d);cx,sx,cy,sy,cz,sz=np.cos(a),np.sin(a),np.cos(b),np.sin(b),np.cos(c),np.sin(c);return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def plant(B,PO):# the hips moved and both feet kept flat: the same sums as in stage.mjs
 J={n:np.array(p) for n,_,p in B};PO={k:list(v) if isinstance(v,list) else v for k,v in PO.items()};mv=np.zeros(3)
 if 'plant' not in PO:return PO,np.array(PO.get('move',[0,0,0]),'f8')
 dy,dz,fl,fr,zl,zr=(PO['plant']+[0]*6)[:6];hp=np.radians(PO.get('Hips',[0,0,0])[0]);r=lambda k:J[k][[2,1]];rot=lambda v,t:np.array([v[0]*np.cos(t)+v[1]*np.sin(t),v[1]*np.cos(t)-v[0]*np.sin(t)]);ang=lambda v:np.arctan2(v[0],v[1]);wr=lambda q:np.degrees(np.arctan2(np.sin(q),np.cos(q)))
 for S,f,z in(('Left',fl,zl),('Right',fr,zr)):
  t=np.radians(f);h,u,l,a,o=(r(k) for k in('Hips',S+'UpLeg',S+'Leg',S+'Foot',S+'ToeBase'));Jp=h+[dz,dy]+rot(u-h,hp);A=o+[z,0]+rot(a-o,t);A1=np.hypot(*(l-u));A2=np.hypot(*(a-l));w=A-Jp;d=min(np.hypot(*w),A1+A2-.002);W=ang(w);c=np.arccos(np.clip((A1*A1+d*d-A2*A2)/(2*A1*d),-1,1));pk=max(([Jp[0]+np.sin(q)*A1,Jp[1]+np.cos(q)*A1] for q in(W+c,W-c)),key=lambda q:q[0]);t1=ang(np.array(pk)-Jp)-ang(l-u);t2=ang(A-pk)-ang(a-l)
  for n,q in(('UpLeg',t1-hp),('Leg',t2-t1),('Foot',t-t2),('ToeBase',-t)):e=PO.get(S+n,[0,0,0]);PO[S+n]=[wr(q),e[1],e[2]]
  if np.hypot(*w)>d+.003:print('leg too short by',round(float(np.hypot(*w)-d),3))
 return PO,np.array([0,dy,dz])
def four(B,PO):# a body on four legs: {"four":[dy,dz,{FL,FR,HL,HR:[outward, forward, turned out, lifted, sole tipped back]}]}, the sums of ../stage.mjs. What they give replaces the turns of the limbs
 dy,dz,at=PO['four'];J={n:np.array(p) for n,_,p in B};par={n:q for n,q,_ in B};PO=dict(PO);mv=np.array([0,dy,dz],'f8')+PO.get('move',[0,0,0])
 def world(n):
  T=np.eye(4)
  c=[]
  while n:c.append(n);n=par[n]
  for n in c[::-1]:A=np.eye(4);v=PO.get(n);A[:3,:3]=turn(v);A[:3,3]=J[n]-(J[par[n]] if par[n] else 0)+(mv if n=='Hips' else 0);T=T@A
  return T
 def arc(u,v):
  u=u/np.linalg.norm(u);v=v/np.linalg.norm(v);c=np.cross(u,v);w=u@v;K=np.array([[0,-c[2],c[1]],[c[2],0,-c[0]],[-c[1],c[0],0]]);return np.eye(3)+K+K@K/(1+w)
 for key,q in at.items():
  k=1 if key[1]=='L' else -1;S='Left' if k>0 else 'Right';A,B_,C=[S+n for n in(('Arm','ForeArm','Hand') if key[0]=='F' else('UpLeg','Leg','Foot'))];pole=np.array([1,.35,-.7 if key[0]=='F' else .8])*[k,1,1];ox,oz,yaw,up,tip=(list(q)+[0]*5)[:5];s=world(A)[:3,3];h=J[C]+[ox*k,up,oz];a1=np.linalg.norm(J[B_]-J[A]);a2=np.linalg.norm(J[C]-J[B_]);d=h-s;l=np.linalg.norm(d);L=min(l,a1+a2-.004)
  if l>L+.004:print(key,'too short by',round(l-L,3))
  e=d/l;c=(a1*a1+L*L-a2*a2)/(2*a1*L);p=pole-e*(pole@e);p/=np.linalg.norm(p);el=s+e*a1*c+p*a1*np.sqrt(max(0,1-c*c));w=s+e*L
  for n,q in((A,arc(J[B_]-J[A],el-s)),(B_,arc(J[C]-J[B_],w-el)),(C,R([0,yaw*k,0])@R([tip,0,0]))):PO[n]=world(par[n])[:3,:3].T@q
 return PO,mv
turn=lambda v:R(v) if isinstance(v,list) else v if isinstance(v,np.ndarray) and v.shape==(3,3) else np.eye(3)
def joints(B,PO):
 PO,mv=four(B,PO) if 'four' in PO else plant(B,PO);J={n:np.array(p) for n,_,p in B};T={}
 for n,par,p in B:
  A=np.eye(4);v=PO.get(n);A[:3,:3]=turn(v);A[:3,3]=J[n]-(J[par] if par else 0)+(mv if n=='Hips' else 0);T[n]=T[par]@A if par else A
 return T,J
def bend(P,M,B,PO):
 T,J=joints(B,PO);Q=np.zeros_like(P)
 for i,(n,_,_) in enumerate(B):
  X=T[n].copy();X[:3,3]-=X[:3,:3]@J[n];w=M[:,i:i+1]
  if w.any():Q+=w*(P@X[:3,:3].T+X[:3,3])
 return Q
def load(W,which):
 if which=='mid':return np.fromfile(W+'mid_q.bin','f4').reshape(-1,3).astype('f8'),np.fromfile(W+'mid_i.bin','u4').reshape(-1,3),np.load(W+'mid_w.npy')
 L=np.load(W+'low.npz');return L['p'].astype('f8'),L['i'],L['w']
def one(a):
 global KIND;W,PO,spec,px,which,wb,KIND=a;P,I,M=load(W,which);B=json.load(open(W+'bones.json'));name,_,v=spec.partition('@');v=[float(q) for q in v.split(',')] if v else [];yaw,pit=(v+[90,8])[:2] if len(v)>1 else (v[0] if v else 90,8);po=dict(PO.get(name,{}));shut=0
 if which=='mid':sys.path.insert(0,KIND);import rig;shut=rig.SHUT;j=po.get('Jaw',[0,0,0]);po['Jaw']=[j[0]-shut,j[1],j[2]]
 Q=bend(P,M,B,po);feet=np.array(['Toe' in n or n.endswith(('Foot','Hand')) or 'Finger' in n for n,_,_ in B]) if 'LeftToe' in [q[0] for q in B] else np.array(['Toe' in n or n.endswith('Foot') for n,_,_ in B]);low=Q[:,1].min() if po.get('lie') else Q[M[:,feet].sum(1)>.5][:,1].min();Q[:,1]-=low
 y,p_=np.radians([yaw,pit]);D=np.array([np.sin(y)*np.cos(p_),np.sin(p_),np.cos(y)*np.cos(p_)]);X=np.array([np.cos(y),0,-np.sin(y)]);U=np.cross(D,X);cx,cy,cz,wid=v[2:6] if len(v)>=6 else (0,2.3,0,13.4);w=int(px*10);h=int(w*.62);k=w/wid;C=np.array([cx,cy,cz])
 e=[I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]];s=np.stack([np.linalg.norm(Q[q[:,0]]-Q[q[:,1]],axis=1)/np.maximum(np.linalg.norm(P[q[:,0]]-P[q[:,1]],axis=1),1e-6) for q in e],1);hi,lo=s.max(1),s.min(1);big=np.linalg.norm(P[e[0][:,0]]-P[e[0][:,1]],axis=1)>.004
 Tq=Q[I];n=np.cross(Tq[:,1]-Tq[:,0],Tq[:,2]-Tq[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1),1e-12)[:,None];L=np.array([.35,.85,.2])@np.stack([X,U,D]);sh=.28+.62*np.clip(n@L,0,1)+.10*np.clip(n@D,0,1);col=np.repeat(sh[:,None],3,1)*[225,215,200]
 if wb:c=M[:,[q[0] for q in B].index(wb)][I].mean(1);col=col*(1-c[:,None])+c[:,None]*[230,60,30]
 else:col[(hi>1.8)&big]=[235,40,30];col[(lo<.35)&big]=[50,90,235]
 im=np.zeros((h,w,3),'u1');im[:]=(150,156,165);zb=np.full((h,w),-99.);G=np.random.default_rng(1).dirichlet((1,1,1),14 if which=='mid' else 60)
 for g in G:
  q=np.einsum('k,ikj->ij',g,Tq)-C;u=(q@X*k+w/2).astype(int);vv=(h/2-q@U*k).astype(int);f=(u>=0)&(vv>=0)&(u<w)&(vv<h);u,vv,d,c=u[f],vv[f],(q@D)[f],col[f];o=np.argsort(d);u,vv,d,c=u[o],vv[o],d[o],c[o];b=d>=zb[vv,u]-1e-3;zb[vv[b],u[b]]=d[b];im[vv[b],u[b]]=c[b]
 im=Image.fromarray(im);d=ImageDraw.Draw(im);g=h/2+(C@U)*k if abs(pit)<25 else None
 if g:d.line([(0,g),(w,g)],fill=(70,60,50))
 T,J=joints(B,po);d.text((6,4),f'{spec}  high {Q[:,1].max():.2f}  long {np.ptp(Q[:,2]):.1f}  under the sand {Q[:,1].min():.2f}  red {((hi>1.8)&big).sum()} blue {((lo<.35)&big).sum()}',fill=(0,0,0));return im
if __name__=='__main__':
 px=int(opt('--px',90));which=opt('--mesh','mid');wb=opt('--w','');W,kind,out,*S=sys.argv[1:];W+='/';PO=json.load(open(os.path.join(kind,'poses.json')))
 with ProcessPoolExecutor(min(6,len(S))) as ex:R_=list(ex.map(one,[(W,PO,s,px,which,wb,kind) for s in S]))
 c=min(3,len(R_)) if len(R_)>4 else min(2,len(R_));w,h=R_[0].size;o=Image.new('RGB',(c*w,-(-len(R_)//c)*h))
 for i,r in enumerate(R_):o.paste(r,(i%c*w,i//c*h))
 o.save(out)
