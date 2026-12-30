# low.npz and the skeleton as plain files for 8_pack.mjs.   python dump.py W
import sys,os,json,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from rig import *;W=sys.argv[1]+'/';L=np.load(W+'low.npz');w=L['w'];o=np.argsort(-w,1)[:,:4];v=np.take_along_axis(w,o,1);v/=v.sum(1,keepdims=True);o[v<=0]=0
# where a spike closes on itself the summed normal is nothing: take the largest face there, so every normal has length one
n=L['n'].copy();i=L['i'].astype(int);p=L['p'];f=np.cross(p[i[:,1]]-p[i[:,0]],p[i[:,2]]-p[i[:,0]]);bad=np.where(abs(np.linalg.norm(n,axis=1)-1)>1e-4)[0]
for q in bad:
    c=f[(i==q).any(1)];c=c[np.argmax((c**2).sum(1))] if len(c) else np.zeros(3);l=np.linalg.norm(c);n[q]=c/l if l>1e-14 else (0,1,0)
print(len(bad),'normals mended')
# the sculpture has its mouth open; at rest it is nearly shut, the long teeth past one another. The joints themselves stay where they are
from pose import turn
SHUT=-6.;c=B['Jaw'][1];r=turn(SHUT,0,0);mouth=[NAMES.index(k) for k in('Jaw','Tongue','Tongue1')];s=(v*np.isin(o,mouth)).sum(1)[:,None];p=p*(1-s)+((p-c)@r.T+c)*s;n=n*(1-s)+(n@r.T)*s;n/=np.linalg.norm(n,axis=1,keepdims=True)
# the points of the front claws back to where those of the first body were: the scratches on the floor (js/scorpion-tells.js CLAWS) are drawn for them
u=np.clip((p[:,2]-1.62)/.5,0,1);p[:,2]-=.075*u*u*(3-2*u)*np.clip((.75-p[:,1])/.3,0,1)*(p[:,2]<2.6)*(abs(p[:,0])>.2)
for k,a,t in(('p',p,'f4'),('n',n,'f4'),('uv',L['uv'],'f4'),('i',L['i'],'u4'),('j',o,'u1'),('w',v,'f4'),('part',L['part'],'u4')):np.ascontiguousarray(a).astype(t).tofile(W+f'low_{k}.bin')
json.dump([[k,B[k][0],[round(float(x),4) for x in B[k][1]]] for k in NAMES],open(W+'bones.json','w'))
