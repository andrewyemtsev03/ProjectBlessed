# THE NIGHT HUNTER: the body of the men of the Watch (the Rope man's), slender, without hooks and coils, his mask painted dark green and worn pale on its heights, and from crown to knee a cloak of living fern fronds, every leaflet a leaf (frond.py). Made by hand, nothing generated.
#   HERO_MODULES=.. node ../shelldiver/body.mjs D; python make.py D W   -> W/low_*.bin rest.json hunter_{color,normal,orm}.png   then FOE_DIR=world/foes node ../../shore-foes/9_pack.mjs W 7000
import sys,os,json,numpy as np;from PIL import Image;from scipy import ndimage as nd;from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from frond import *
D,W=sys.argv[1]+'/',sys.argv[2]+'/';os.makedirs(W,exist_ok=True);r=lambda n,t,k:np.fromfile(D+'rope_'+n+'.bin',t).reshape(-1,k).copy();P,N,U,I,J,G=r('p','f4',3).astype('f8'),r('n','f4',3).astype('f8'),r('uv','f4',2),r('i','u4',3).astype(int),r('j','u1',4),r('w','f4',4);M=json.load(open(D+'rope.json'));BN=M['bones'];K={b[0]:i for i,b in enumerate(BN)};ss=lambda a:(lambda c:c*c*(3-2*c))(np.clip(a,0,1))
# ---- hooks and coils go (as for the Shell diver)
q=np.unique(P.round(5),axis=0,return_inverse=True)[1].ravel();E=q[I];n=q.max()+1;_,l=connected_components(coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,2]])),shape=(n,n)));lab=l[q];off=np.zeros(len(P),bool)
for k in np.unique(lab[U[:,0]>.865]):
 m=lab==k
 if m.sum()<1000:off|=m
I=I[~off[I].any(1)]
full=np.zeros((len(P),len(BN)));np.add.at(full,(np.arange(len(P))[:,None],J),G);full/=full.sum(1,keepdims=True)
# ---- the cloak. a: round him, 0 ahead, + to his left. A frond lies from one ring to a lower and wider one, and bulges out between
R=np.random.RandomState(11);H=Heap();B=len(BN);LEAF=(.9395,.004,.9905,.996);STALK=(.9930,.004,.9990,.996);ONE=lambda **k:(lambda v:[v.__setitem__(K[n],x) for n,x in k.items()] and v)(np.zeros(B))
STR=['F','FL','L','BL','B','BR','R','FR'];sk=lambda a:(lambda h:(lambda i,f:ONE(**{'Skirt'+STR[i%8]:1-f,'Skirt'+STR[(i+1)%8]:f} if f>0 else {'Skirt'+STR[i%8]:1.}))(int(np.floor(h)),h-np.floor(h)))((a/(np.pi/4))%8)
ring=lambda a,rx,rz,y,z0=-.02:np.array([np.sin(a)*rx,y,z0+np.cos(a)*rz])
def lay(a,p0,p1,out,L,pairs,weights,turn=0.,m=13,**o):
 t=np.linspace(0,1,m)[:,None];d=np.array([np.sin(a),0,np.cos(a)]);s=np.array([np.cos(a),0,-np.sin(a)]);k=R.uniform(.5,1.5);C=p0*(1-t)+p1*t+d*(out*np.sin(np.pi*t**.8)+.075*k*t**5)+np.array([0,.05*k,0])*t**6+s*turn*t*t;T=un(np.gradient(C,axis=0));q=un(d*.9+np.array([0,.55,0]))[None]-T*(un(d*.9+np.array([0,.55,0]))@T.T)[:,None];w0,w1,w2=weights;frond(H,C,un(q),lambda t:(lambda u:w0*(1-u[0])+w1*u[0] if 0 else np.where(u[:,None]<.5,w0*(1-2*u[:,None])+w1*2*u[:,None],w1*(2-2*u[:,None])+w2*(2*u[:,None]-1)))(np.asarray(t,float)),L,pairs,LEAF,STALK,R,**o)
def span(k,a0,a1,j=.05):return a0+(a1-a0)*(np.arange(k)+.5)/k+R.normal(size=k)*j
S2,S1,HI,HD,NK=ONE(Spine2=1.),ONE(Spine1=1.),ONE(Hips=1.),ONE(Head=1.),ONE(Neck=1.)
arm=lambda a:ONE(**{('Left' if a>0 else 'Right')+'Arm':1.});PI=np.pi
# the skirts of it first: from the hips to the knee
for a in span(17,.80,2*PI-.80):lay(a,ring(a,.215,.195,1.16),ring(a,.47,.45,.50+.05*R.rand()),.05,.118,17,(HI,sk(a),sk(a)),turn=R.normal()*.05)
for a in span(17,.66,2*PI-.66):lay(a,ring(a,.235,.215,1.36),ring(a,.43,.41,.70+.06*R.rand()),.05,.120,17,(S1,HI*.5+sk(a)*.5,sk(a)),turn=R.normal()*.06)
for a in span(17,.60,2*PI-.60):lay(a,ring(a,.235,.20,1.52),ring(a,.41,.37,.90+.07*R.rand()),.06,.120,16,(S2,S1*.6+HI*.4,HI*.6+sk(a)*.4),turn=R.normal()*.06)
# over the shoulders, and a part of them goes with the arm
for a in span(18,.42,2*PI-.42):
 e=(a+PI)%(2*PI)-PI;k=.34*np.abs(np.sin(e))**2;lay(a,ring(a,.115,.105,1.665,-.03),ring(a,.44,.35,1.18+.07*R.rand()),.085,.118,15,(S2,S2*(1-k)+arm(e)*k,S2*(1-k)+arm(e)*k),turn=R.normal()*.06)
# the crown: a rosette round the head, short over the mask
for a in span(15,.62,2*PI-.62,.07):f=np.cos(a);lay(a,ring(a,.05,.05,1.90,-.06),ring(a,.33,.30,1.50+.09*R.rand(),-.06),.055,.088,13,(HD,HD*.8+S2*.2,HD*.3+S2*.7),turn=R.normal()*.06)
for a in span(13,-PI,PI,.1):f=ss((np.cos(a)-.35)/.5);lay(a,ring(a,.012,.012,1.955,-.05),ring(a,.215-.02*f,.235-.05*f,1.76+.10*f+.04*R.rand(),-.05),.045,.072-.018*f,11,(HD,HD,HD),turn=R.normal()*.05)
p,n,u,w,i=H.all();i=faces(p,n,i);print('cloak',len(i),'triangles')
# slender: a tenth narrower than the others of the Watch. The hem is seen from below where it flies: the two lowest rows have a back
P=np.r_[P,p];N=np.r_[N,n];U=np.r_[U,u];full=np.r_[full,w];I=np.r_[I,i+len(off)];used=np.unique(I);at=np.full(len(P),-1);at[used]=np.arange(len(used));P,N,U,full,I=P[used],N[used],U[used],full[used],at[I]
o=np.argsort(-full,1)[:,:4];g=np.take_along_axis(full,o,1);g/=g.sum(1,keepdims=True);o=np.where(g>0,o,0)
# ---- the picture
rd=lambda k:np.asarray(Image.open(D+'rope_'+k+'.png').convert('RGB')).astype('f4')/255;col,nor,orm=rd('color'),rd('normal'),rd('orm');S,BB=col.shape[:2];L=col@np.array([.3,.59,.11],'f4');mask=ss((nd.gaussian_filter(L,3)-.50)/.08);lum=nd.gaussian_filter(L,1.2);high=ss((lum-nd.gaussian_filter(L,14))/.05+.15);RN=np.random.RandomState(5);spot=nd.zoom(RN.normal(size=(S//24+2,BB//24+2)),24,order=3)[:S,:BB];fine=nd.zoom(RN.normal(size=(S//7+2,BB//7+2)),7,order=3)[:S,:BB];worn=np.clip(high*.16*ss((spot+.2)/1.)+ss((spot+.35*fine-1.35)/.35)*.8,0,.80);pale=np.array([.36,.33,.24])*(.55+.45*L)[...,None]
green=np.array([.040,.074,.034])*(.75+.6*L)[...,None];col=col*(1-mask[...,None])+(green*(1-worn)[...,None]+pale*worn[...,None])*mask[...,None];col=np.where(mask[...,None]>.02,col,col*np.array([.66,.72,.58]));orm[...,1]=np.where(mask>.3,.62+.2*worn,orm[...,1]);orm[...,2]=np.where(mask>.1,0,orm[...,2])
x0=int(.9385*BB);ww=BB-x0;lw=int(round((.9905-.9395)*BB));a0=int(round(.9395*BB));c,h=leaves(lw,S);col[:,x0:]=np.array([.16,.13,.05]);col[:,a0:a0+lw]=c;orm[:,x0:]=[1,.62,0];hh=np.zeros((S,ww));hh[:,a0-x0:a0-x0+lw]=h;dx,dy=(np.roll(hh,-1,1)-np.roll(hh,1,1))*.22,-(np.roll(hh,-1,0)-np.roll(hh,1,0))*.22;q=un(np.stack([-dx,-dy,np.ones_like(dx)],-1));nor[:,x0:]=q*.5+.5
for k_,a,t in(('p',P,'f4'),('n',un(N),'f4'),('uv',U,'f4'),('i',I,'u4'),('j',o,'u1'),('w',g,'f4')):np.asarray(a).astype(t).tofile(W+'low_'+k_+'.bin')
json.dump({'bones':BN,'kind':'hunter',**M['foe']},open(W+'rest.json','w'));np.savez(W+'low.npz',p=P.astype('f4'),n=un(N).astype('f4'),uv=U.astype('f4'),i=I)
for k_,a in(('color',col),('normal',nor),('orm',orm)):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(W+'hunter_'+k_+'.png')
print('hunter',len(I),'triangles',len(P),'corners')
