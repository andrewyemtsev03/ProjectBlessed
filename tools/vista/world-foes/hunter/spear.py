# THE NIGHT HUNTER'S SPEAR, 2.6 m: a thin straight shaft rubbed with leaf, a lashing of cord, and a blade of black stone, struck to shape and polished along its flats, so that it catches the sun. Made by hand.
#   python spear.py W  -> low_*.bin rest.json hunterspear_{color,normal,orm}.png; then FOE_DIR=world/foes node ../../shore-foes/9_pack.mjs W 400
#   It lies along +z, its butt on the origin; the flat of the blade looks along y
import sys,os,json,numpy as np;from scipy import ndimage as nd;from PIL import Image
W=sys.argv[1]+'/';os.makedirs(W,exist_ok=True);un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12);R=np.random.RandomState(17);P,N,U,I=[],[],[],[];n=0
def tube(C,r,u0,u1,v0,v1,sides,flat=None,cap=True):
 global n
 C=np.array(C,float);r=np.broadcast_to(r,(len(C),)).astype(float);T=un(np.gradient(C,axis=0));X=np.array([0,1.,0]);X=un(X-T*(T@X)[:,None]);Y=np.cross(T,X);f=np.linspace(0,2*np.pi,sides+1);fl=np.ones(len(C)) if flat is None else np.broadcast_to(flat,(len(C),));d=X[:,None]*np.cos(f)[None,:,None]*fl[:,None,None]+Y[:,None]*np.sin(f)[None,:,None];p=C[:,None]+d*r[:,None,None];nn=un(X[:,None]*np.cos(f)[None,:,None]/fl[:,None,None]+Y[:,None]*np.sin(f)[None,:,None]);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];l/=l[-1];uv=np.stack(np.broadcast_arrays((u0+(u1-u0)*f/2/np.pi)[None],(v0+(v1-v0)*l)[:,None]),-1)
 k,s=len(C),sides+1;P.append(p.reshape(-1,3));N.append(nn.reshape(-1,3));U.append(uv.reshape(-1,2));a=(np.arange(k-1)[:,None]*s+np.arange(sides)).ravel();I.append(np.r_[np.c_[a,a+1,a+s],np.c_[a+1,a+s+1,a+s]]+n);n+=k*s
 if cap:
  for e,sg in((0,-1),(k-1,1)):
   o=n;P.append(np.r_[[C[e]],p[e]]);N.append(np.repeat((T[e]*sg)[None],s+1,0));U.append(np.tile([(u0+u1)/2,(v0,v1)[e>0]*.98+.01],(s+1,1)));j=np.arange(sides);I.append(np.c_[np.full(sides,o),o+1+j,o+2+j]);n+=s+1
z=np.linspace(0,2.26,20);bend=np.c_[.006*np.sin(z*1.9),.005*np.sin(z*2.6+1),z];rr=.0165-.0025*z/2.26+.0007*np.sin(z*19);rr[0]*=.7;tube(bend,rr,0,.44,0,1,8);e=bend[-1]
for k in range(7):s=-.150+k*.024;tube([e+[0,0,s-.013],e+[0,0,s],e+[0,0,s+.013]],[.0165,.0215,.0165],.46,.70,k/7,(k+1)/7,8,cap=False)
# a cord's end hangs loose
c=np.linspace(0,1,7);tube(e+np.c_[.018+.02*c,-.11*c**1.5,-.15-.05*c],.0032,.46,.70,0,1,5)
# the blade: two flats that meet in a ridge, edges chipped
m=22;t=np.linspace(0,1,m);wd=.052*np.interp(t,[0,.10,.30,.55,.85,1],[.34,.62,1,.92,.45,.02])*(1+.05*R.normal(size=m)*(t<.97));th=.0115*np.interp(t,[0,.2,.7,1],[1,1,.75,.1]);Z=e[2]-.05+.40*t
for s in(1,-1):
 for q in(1,-1):
  a=np.c_[np.full(m,e[0]),e[1]+s*th,Z];b=np.c_[e[0]+q*wd*.55,e[1]+s*th*.62,Z];g=np.c_[e[0]+q*wd,np.full(m,e[1]),Z]
  for L0,L1,nx,u0,u1 in((a,b,.18,.74,.87),(b,g,.55,.87,.99)):
   o=n;P.append(np.r_[L0,L1]);N.append(np.tile(un(np.array([q*nx,s,.05])),(2*m,1)));U.append(np.r_[np.c_[np.full(m,u0),t],np.c_[np.full(m,u1),t]]);k=np.arange(m-1);I.append(np.r_[np.c_[k,k+1,k+m],np.c_[k+1,k+m+1,k+m]]+o);n+=2*m
P,N,U,I=[np.concatenate(q) for q in(P,N,U,I)];c=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);bad=(c*N[I].sum(1)).sum(1)<0;I[bad]=I[bad][:,::-1];I=I[np.linalg.norm(c,axis=1)>1e-10]
S=512;ns=lambda s,k:(lambda q:(q-q.mean())/q.std())(nd.gaussian_filter(np.random.RandomState(k).normal(size=(S,S)),s,mode='wrap'));v,u=np.mgrid[0:S,0:S]/S;g1,g2,g3=ns((40,1.2),1),ns((14,1),2),ns((30,16),3)
wood=np.array([.150,.120,.070])*(1+.18*g1+.10*g2+.18*g3)[...,None];rub=np.clip(.5+.5*g3,0,1)[...,None]*.5;wood=wood*(1-rub)+np.array([.075,.095,.042])*rub;tw=np.sin((v*7*3+u*9)*2*np.pi);cord=np.array([.33,.27,.16])*(1+.22*tw+.12*g2)[...,None];q1,q2=ns(9,4),ns((3,2),5);scar=np.abs(ns((7,5),6));stone=np.array([.030,.040,.036])*(1+.25*q1+.15*q2)[...,None]+np.array([.05,.06,.05])*np.clip(.12-scar,0,1)[...,None]*4*(u>.87)[...,None]
B,K=u>.72,(u>.45)&(u<=.72);C=np.where(B[...,None],stone,np.where(K[...,None],cord,wood));H=np.where(B,np.where(u>.87,ns((7,5),6)*3.2,q2*.15),np.where(K,tw*2.4,g1*1.1+g2*.5));dx,dy=(np.roll(H,-1,1)-np.roll(H,1,1))*.28,-(np.roll(H,-1,0)-np.roll(H,1,0))*.28;nr=un(np.stack([-dx,-dy,np.ones_like(dx)],-1))*.5+.5;orm=np.stack([np.where(K,.8+.2*tw,1),np.where(B,np.where(u>.87,.34,.16+.04*q1),np.where(K,.9,.52)),0*u],-1)
j=np.zeros((len(P),4),'u1');j[:,0]=1;w=np.zeros((len(P),4),'f4');w[:,0]=1
for k,x,t in(('p',P,'f4'),('n',N,'f4'),('uv',U,'f4'),('i',I,'u4'),('j',j,'u1'),('w',w,'f4')):np.asarray(x).astype(t).tofile(W+'low_'+k+'.bin')
json.dump({'bones':[['root',None,[0,0,0]],['Pole','root',[0,0,0]]],'kind':'hunterspear','points':{},'height':.2,'length':2.6,'ball':[0,0,1.3,1.4]},open(W+'rest.json','w'))
for k,x in(('color',C),('normal',nr),('orm',orm)):Image.fromarray((np.clip(x,0,1)*255+.5).astype('u1')).save(W+'hunterspear_'+k+'.png')
np.savez(W+'low.npz',p=P.astype('f4'),n=N.astype('f4'),uv=U.astype('f4'),i=I);print('spear',len(I),'triangles, long',np.ptp(P[:,2]).round(2))
