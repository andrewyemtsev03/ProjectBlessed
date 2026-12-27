# Looks from the middle at the wall and the dome, once at the raw stones and once at the finished files, and lists where something was lost in thinning out. python 26_holes.py
import os,glob,json,math,numpy as np
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
W=os.environ['W']
def scene(V,F):s=rs.EmbreeScene();TriangleMesh(s,np.concatenate(V).astype(np.float32),np.concatenate(F).astype(np.int32));return s
V=[];F=[];N=[];o=0
for f in ('wall','vault','pier','crust'):
    z=np.load(f'{W}/raw/{f}.npz')
    for k in z.files:
        if k.endswith('|P'):V.append(z[k]);F.append(z[k[:-1]+'F']+o);N+=[k[:-2]]*len(F[-1]);o+=len(V[-1])
A=scene(V,F);NA=np.array(N);B=open(W+'/final.bin','rb').read();V=[];F=[];N=[];at=o=0
for n,nv,nf in json.load(open(W+'/final.json')):
    v=np.frombuffer(B,np.float32,nv*3,at).reshape(-1,3);at+=nv*12;f=np.frombuffer(B,np.uint32,nf*3,at).reshape(-1,3).astype(np.int64);at+=nf*12
    if n.startswith(('floor','rubble','rock','drift','entry')):continue
    V.append(v);F.append(f+o);N+=[n]*nf;o+=nv
C=scene(V,F);NC=np.array(N);az,y=np.meshgrid(np.arange(-96,106,.25),np.arange(.5,12.4,.08));a=np.radians(az.ravel());d=np.c_[np.sin(a),0*a,-np.cos(a)].astype(np.float32);O=(d*13.0+np.c_[0*a,y.ravel(),0*a]).astype(np.float32);h=lambda s:s.run(O.copy(),d.copy(),output=True)
p,q=h(A),h(C);z=q['tfar']-p['tfar'];hit=p['primID']>=0;gone=hit&(z>.035);over=hit&(z<-.03);back=hit&(np.char.find(NC[np.maximum(q['primID'],0)],'backing')>=0)&(np.char.find(NA[np.maximum(p['primID'],0)],'backing')<0)
print(f'{len(z)} looks at wall and dome: {100*gone.mean():.2f}% fall deeper than in the raw stones, {100*over.mean():.2f}% end earlier, {100*back.mean():.2f}% see the sheet behind the joints where a stone was');raise SystemExit(back.mean()>.01)
