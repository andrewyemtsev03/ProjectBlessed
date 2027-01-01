# The Quarry King's block: a mason's block, 80 cm each way, lashed crosswise with two turns of rope that meet in a knot on the side it is pulled by (+z).   python block.py W  -> W/low_*.bin, kingblock_*.png, rest.json (then ../../shore-foes/9_pack.mjs W 1400)
# One bone. Its middle is 0,0,0; the rope goes on from the point `eye`. js/king-rope.js moves it.
import sys,os,json,numpy as np;from PIL import Image;from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(H,'..','ropeman'));from gear import Gear,pictures
W=sys.argv[1]+'/';os.makedirs(W,exist_ok=True);R_=np.random.RandomState;un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12);h=.40;n=20;S=512
def field(seed,f):# the same in the room, however the faces lie
 g=R_(seed).rand(16,16,16)
 return lambda p:nd.map_coordinates(g,[(q*f+5)%15 for q in np.moveaxis(p,-1,0)],order=3,mode='wrap')*2-1
big,mid,chip,fine=field(1,2.2),field(2,6),field(3,4.5),field(4,16)
def skin(p):# p on a cube of half h -> worn
 a=np.sort(abs(p),-1);edge=a[...,1]/h;c=np.clip(chip(p)-.05,0,1);r=.030+.085*c*np.clip((edge-.72)/.28,0,1);q=np.clip(p,-(h-r[...,None]),h-r[...,None]);d=p-q;l=np.linalg.norm(d,axis=-1,keepdims=True);m=(l>1e-9);o=q+np.where(m,d/np.maximum(l,1e-9),0)*r[...,None];return o*(1+.018*big(p)[...,None]+.006*mid(p)[...,None])
AX=[((0,0,1),(1,0,0)),((0,0,-1),(-1,0,0)),((1,0,0),(0,0,-1)),((-1,0,0),(0,0,1)),((0,1,0),(1,0,0)),((0,-1,0),(1,0,0))]
g=Gear(2);one=np.array([0,1.]);G0=[]
t=np.sin(np.linspace(-1,1,n+1)*np.pi/2*.92)/np.sin(np.pi/2*.92)*h
def face(k,a,b):z,x=[np.array(v,'f8') for v in AX[k]];y=np.cross(z,x);return z*h+x*a[...,None]+y*b[...,None]
e=1e-3
for k in range(6):
 b,a=np.meshgrid(t,t,indexing='ij');p=skin(face(k,a,b));G0.append((p,k,a,b))
# normals of the whole, no seam between two sides
P=np.concatenate([q[0].reshape(-1,3) for q in G0]);T=[]
for k in range(6):i=np.arange((n+1)**2).reshape(n+1,n+1)+k*(n+1)**2;T+=[np.c_[i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,1:].ravel()],np.c_[i[:-1,:-1].ravel(),i[1:,1:].ravel(),i[1:,:-1].ravel()]]
T=np.concatenate(T);_,inv=np.unique(np.round(P*2e4).astype(int),axis=0,return_inverse=True);inv=inv.ravel();N=np.zeros((inv.max()+1,3));c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);[np.add.at(N,inv[T[:,j]],c) for j in range(3)];N=un(N)[inv]
# the picture: 2048 x 1024, six sides of 512, and right of them the rope's own
WW,HH=2048,1024;cell=lambda k:((k%3)*S,(k//3)*S);pad=6;uv=np.concatenate([np.c_[(cell(k)[0]+pad+(a.ravel()/h+1)/2*(S-2*pad))/WW,(cell(k)[1]+pad+(b.ravel()/h+1)/2*(S-2*pad))/HH] for p,k,a,b in G0])
C=np.zeros((HH,WW,3),'f4');Hh=np.zeros((HH,WW),'f4');ro=np.full((HH,WW),.88,'f4');ao=np.ones((HH,WW),'f4');px=(np.arange(S)-pad+.5)/(S-2*pad)*2-1
def noise(s,seed):q=nd.gaussian_filter(R_(seed).normal(size=(S,S)),s,mode='wrap');return (q-q.mean())/q.std()
for k in range(6):
 X,Y=cell(k);b,a=np.meshgrid(px*h,px*h,indexing='ij');p=face(k,a,b);ang=[.5,-.35,.75,-.6,.15,.4][k];u=a*np.cos(ang)+b*np.sin(ang);v=-a*np.sin(ang)+b*np.cos(ang)
 # the mason's point: short slanting furrows in rows, each row struck on its own
 row=np.floor((v+.006*noise(20,k+50))/.052);o=R_(k+7).rand(64);f=(u/.019+o[(row.astype(int)%64)]*7+.22*noise(9,k+70));cut=np.abs((f%1)*2-1)**.7;gap=np.abs(((v/.052)%1)*2-1)**8;L=(.35+.65*(R_(k+9).rand(64)[(row.astype(int)%64)]));wear=np.clip(.55+.5*noise(46,k+20)+.25*mid(p),0,1);tool=(-cut*L*.9-gap*.5)*(1-.8*wear)
 pit=np.clip(noise(1.5,k+30)-1.5,0,2)*.9+np.clip(noise(4,k+31)-1.7,0,2)*1.4;ed=np.maximum(abs(a),abs(b))/h;rub=np.clip((ed-.84)/.16,0,1)*np.clip(.6+.5*noise(14,k+32),0,1);hh=tool*3.4-pit*2.6+.5*noise(1.1,k+33)+2.2*fine(p)
 # limestone: pale and warm, stained where rain ran, bright where it was ground over floors
 col=np.array([.50,.475,.41])*(1+.10*noise(60,k+40)+.05*noise(7,k+41)+.06*tool+.035*noise(1,k+42))[...,None];st=np.clip(noise(30,k+43)*.6+noise(9,k+44)*.35-.35,0,1);col*=1-st[...,None]*np.array([.34,.36,.42]);col*=1-np.clip(pit,0,1)[...,None]*.45;col=col*(1-rub[...,None]*.75)+np.array([.70,.68,.62])*(1+.04*noise(1.2,k+45))[...,None]*rub[...,None]*.75
 if k in(4,5,1):# the sides it has lain on are scraped
  q=nd.gaussian_filter(R_(k+60).normal(size=(S,S)),(26,.9) if k!=1 else (.9,26));q/=q.std();s_=np.clip(q-.6,0,1.4)*.5;col=col*(1-s_[...,None]*.5)+np.array([.74,.72,.66])*s_[...,None]*.5;hh-=s_*2.2
 C[Y:Y+S,X:X+S]=col;Hh[Y:Y+S,X:X+S]=hh;ro[Y:Y+S,X:X+S]=.86+.08*np.clip(pit,0,1);ao[Y:Y+S,X:X+S]=np.clip(1-.35*np.clip(pit,0,1)+.10*tool,.5,1)
dx=(np.roll(Hh,-1,1)-np.roll(Hh,1,1))*.16;dy=-(np.roll(Hh,-1,0)-np.roll(Hh,1,0))*.16;q=un(np.stack([-dx,-dy,np.ones_like(dx)],-1));NM=q*.5+.5;O=np.stack([ao,ro,np.zeros_like(ro)],-1)
gc,gn,go=pictures(1024);x0=3*S;C[:,x0:]=np.clip(gc*np.where(np.mgrid[0:1024,0:512][1][...,None]<.655*512,[1.15,1.10,1.02],1),0,1);NM[:,x0:]=gn;O[:,x0:]=go
o=g.put(P,N,uv,one);g.I.append(T+o)
# ---- the rope round it
w1=lambda C_:np.tile(one,(len(C_),1));r=.032
def laid(C_,closed,rr=r,twist=.20):# three strands round each other
 l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[C_,C_[:1]] if closed else C_,axis=0),axis=1))];T_=l[-1];per=T_/max(1,round(T_/twist));m=int(round(T_/per*5));tt=np.linspace(0,T_,m,endpoint=not closed);Q=np.r_[C_,C_[:1]] if closed else C_;D=np.stack([np.interp(tt,l,Q[:,j]) for j in range(3)],1);X,Y=g.frame(D,closed)
 for k in range(3):f=tt/per*2*np.pi+k*2.0944;A=D+(X*np.cos(f)[:,None]+Y*np.sin(f)[:,None])*rr*.54;g.tube(A,rr*.56,w1,closed=closed,sides=5,kind='fibre')
def band(ax,off):# a turn round the block in the plane across `ax`, laid on its worn skin
 a=np.linspace(0,2*np.pi,72,endpoint=False);d=np.stack([np.sin(a),np.cos(a)],1);d=d/abs(d).max(1,keepdims=True)*h;p=np.zeros((72,3));j=[i for i in range(3) if i!=ax];p[:,j]=d;p[:,ax]=off+.012*np.sin(a*2+off*9);q=skin(p);c_=un(q*np.array([0 if i==ax else 1 for i in range(3)]));return q+c_*(r*.80)
for ax,o_ in((0,-.045),(0,.045),(1,-.040),(1,.050)):laid(band(ax,o_),True)
# the knot on +z: a fist of rope, and the eye the long rope comes out of
def knot(c,s,turns,tilt):
 a=np.linspace(0,2*np.pi*turns,int(26*turns));e_=np.stack([np.cos(a)*(1+.10*np.sin(a*3)),np.sin(a)*(1+.10*np.cos(a*2)),.55*np.sin(a*1.5+tilt)],1)*s;return c+e_
laid(knot(np.array([0,.005,h+.075]),.088,2.5,.3),False,.030);laid(knot(np.array([0,.0,h+.10]),.055,2,1.4),False,.030)
laid(np.array([[.02,-.01,h+.05],[.0,.0,h+.10],[0,0,h+.16],[0,0,h+.22]]),False,.032)
for sx,sy in((1,.6),(-.8,-.9)):laid(np.array([[0,0,h+.07],[sx*.10,sy*.06,h+.085],[sx*.17,sy*.13,h+.05],[sx*.21,sy*.20,h+.035]]),False,.024)
P,N,U,G,I=g.done();m=np.zeros(len(P),bool);m[:len(uv)]=True;U=U.copy();U[~m]=np.c_[(x0+U[~m][:,0]*512)/WW,U[~m][:,1]]
o=np.zeros((len(P),4),'u1');o[:,0]=1;w=np.zeros((len(P),4),'f4');w[:,0]=1
for k,a,t_ in(('p',P,'f4'),('n',N,'f4'),('uv',U,'f4'),('i',I,'u4'),('j',o,'u1'),('w',w,'f4')):np.asarray(a).astype(t_).tofile(W+'low_'+k+'.bin')
json.dump({'bones':[['root',None,[0,0,0]],['Block','root',[0,0,0]]],'kind':'kingblock','points':{'eye':['Block',0,0,h+.20]},'height':.8,'length':.8,'ball':[0,0,0,.95]},open(W+'rest.json','w'))
for k,a in(('color',C),('normal',NM),('orm',O)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'kingblock_'+k+'.png')
print('block',len(I),'triangles',len(P),'corners')
