# The sculpt of the flyer brought to the approved sheet: the wings longer (5.1 m across), both hind legs of one length, and lifted so that the hips are where they are when it stands.   python 2_fit.py W   high_p,mid_p.bin -> fit_p.bin, mid_q.bin
import sys,numpy as np
W=sys.argv[1]+'/' if len(sys.argv)>1 else '';LONG,UP=1.343,.27
def out(x):# how far out a place on the wing goes: nothing at the body, from the shoulder on evenly longer
 g=np.linspace(0,2.2,2201);s=1+(LONG-1)*np.clip((g-.12)/.12,0,1);return np.interp(x,g,np.r_[0,np.cumsum((s[1:]+s[:-1])/2*np.diff(g))])
LEGS={1:[-.58,-.90,-1.12,-1.35],-1:[-.57,-.76,-.88,-1.10]};TO=[-.58,-.84,-1.02,-1.22]
def fit(p):
 q=p.copy();a=abs(p[:,0]);x=out(a);claw=np.clip((p[:,2]-.30)/.04,0,1)*(a>.70)*(a<.95);x=x*(1-claw)+(out(np.array([.78]))[0]+a-.78)*claw;q[:,0]=np.sign(p[:,0])*x
 for s,k in LEGS.items():
  m=(p[:,0]*s>0)&(p[:,2]<-.52)&(a<.24);m&=~((a<.028)&(p[:,2]>-.66))# not the stub of the tail
  q[m,2]=np.interp(-p[m,2],[.52]+[-v for v in k],[-.52]+TO)
 q[:,1]+=UP;return q
def split(p,i,f,most):# the skin of the wing folds like a fan and needs corners all over it, also where it is flat
 for _ in range(12):
  e=np.sort(np.stack([i[:,[0,1]],i[:,[1,2]],i[:,[2,0]]],1),2);l=np.linalg.norm(p[e[...,0]]-p[e[...,1]],axis=2);k=l.argmax(1);t=np.where(l.max(1)>most)[0]
  if not len(t):break
  # only where the edge is the longest of both its triangles, so that no gap opens
  E=e[np.arange(len(i)),k];key=E[:,0].astype('i8')*len(p)+E[:,1];u,c=np.unique(key[t],return_counts=True);good=u[c==2];
  if not len(good):break
  a,b=good//len(p),good%len(p);new=len(p)+np.arange(len(good));p=np.r_[p,(p[a]+p[b])/2];f=np.r_[f,f[a]];m=np.zeros(len(i),bool);m[t]=np.isin(key[t],good);r=np.where(m)[0];nv=new[np.searchsorted(good,key[r])];kk=k[r];A,B_,C=i[r,kk],i[r,(kk+1)%3],i[r,(kk+2)%3];i=np.r_[i[~m],np.c_[A,nv,C],np.c_[nv,B_,C]]
 return p,i.astype('u4'),f
if __name__=='__main__':
 for a,b in(('high_p','fit_p'),('mid_p','mid_q')):p=np.fromfile(W+a+'.bin','f4').reshape(-1,3);q=fit(p);q.astype('f4').tofile(W+b+'.bin');print(a,q.min(0).round(3),q.max(0).round(3))
 i=np.fromfile(W+'mid_i.bin','u4').reshape(-1,3);f=np.fromfile(W+'mid_from.bin','u4');import os
 if not os.path.exists(W+'mid_i0.bin'):i.tofile(W+'mid_i0.bin');f.tofile(W+'mid_from0.bin')
 i=np.fromfile(W+'mid_i0.bin','u4').reshape(-1,3);f=np.fromfile(W+'mid_from0.bin','u4');q=np.fromfile(W+'mid_q.bin','f4').reshape(-1,3);q,i,f=split(q,i,f,.03);q.astype('f4').tofile(W+'mid_q.bin');i.tofile(W+'mid_i.bin');f.astype('u4').tofile(W+'mid_from.bin');l=np.linalg.norm(q[i[:,0]]-q[i[:,1]],axis=1);print('split: corners',len(q),'triangles',len(i),'longest',l.max().round(3))
