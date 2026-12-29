# low.npz and the skeleton as plain files for 8_pack.mjs.   python dump.py W
import sys,os,json,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *;W=sys.argv[1]+'/';L=np.load(W+'low.npz');w=L['w'];o=np.argsort(-w,1)[:,:4];v=np.take_along_axis(w,o,1);v/=v.sum(1,keepdims=True);o[v<=0]=0
# where a spike closes on itself the summed normal is nothing: take the largest face there, so every normal has length one
n=L['n'].copy();i=L['i'].astype(int);p=L['p'];f=np.cross(p[i[:,1]]-p[i[:,0]],p[i[:,2]]-p[i[:,0]]);bad=np.where(abs(np.linalg.norm(n,axis=1)-1)>1e-4)[0]
for q in bad:
    c=f[(i==q).any(1)];c=c[np.argmax((c**2).sum(1))] if len(c) else np.zeros(3);l=np.linalg.norm(c);n[q]=c/l if l>1e-14 else (0,1,0)
print(len(bad),'normals mended')
# the sheet stands him wider behind than the sculpture: near hind paw further back, far one a little forward, soles kept flat. This becomes the rest pose, so every joint is put where it then is
from scipy.optimize import least_squares;from pose import turn
P={};T={'Left':(-.32,.03,-.44),'Right':(.14,0,.18)}# hock back/forward, hock up, ankle back/forward
for s,(hz,hy,az) in T.items():
    J=[B[s+k][1][1:] for k in('UpLeg','Leg','Foot','ToeBase')]
    def at(a):
        q=[J[0]];t=0
        for k in range(3):t+=np.radians(a[k]);d=J[k+1]-J[k];q.append(q[-1]+np.array([d[0]*np.cos(t)-d[1]*np.sin(t),d[0]*np.sin(t)+d[1]*np.cos(t)]))
        return q
    a=least_squares(lambda a:np.r_[(at(a)[2]-J[2]-(hy,hz))*.5,(at(a)[3]-J[3]-(0,az))*4,np.array(a)*.0005],[1.,1.,1.]).x;print(s,'hind leg turned',a.round(1),'hock and ankle now',np.round(at(a)[2:],2).tolist())
    for k,g in zip(('UpLeg','Leg','Foot','ToeBase'),(*a,-sum(a))):P[s+k]=(g,0,0)
G={};p2=np.zeros_like(p);n2=np.zeros_like(p);at={}
for i,k in enumerate(NAMES):
    par,j=B[k];Rp,tp=G[par] if par else (np.eye(3),np.zeros(3));at[k]=Rp@j+tp;r=Rp@turn(*P.get(k,(0,0,0)));t=at[k]-r@j;G[k]=(r,t);wi=np.zeros(len(p));wi[:]=(v*(o==i)).sum(1);p2+=wi[:,None]*(p@r.T+t);n2+=wi[:,None]*(n@r.T)
p=p2;n=n2/np.linalg.norm(n2,axis=1,keepdims=True)
for k,a,t in(('p',p,'f4'),('n',n,'f4'),('uv',L['uv'],'f4'),('i',L['i'],'u4'),('j',o,'u1'),('w',v,'f4'),('part',L['part'],'u4')):np.ascontiguousarray(a).astype(t).tofile(W+f'low_{k}.bin')
json.dump([[k,B[k][0],[round(float(x),4) for x in at[k]]] for k in NAMES],open(W+'bones.json','w'))
