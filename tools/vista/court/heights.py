# How high the ground and the tops of the walls lie, on a grid of 10 cm, for the placing of the props: python heights.py -> W/heights.bin (ground, then tops; float32) and W/heights.json
import json,glob
from lib import *
import sandfield as SF
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
X0,Z0,ST,N=-22.,-24.,.1,460
def cast(files):
    V=[];F=[];o=0
    for f in files:
        z=np.load(f'{W}/raw/{f}.npz')
        for k in z.files:
            if k.endswith('|P') and 'backing' not in k:v=z[k];V.append(v);F.append(z[k[:-1]+'F']+o);o+=len(v)
    s=rs.EmbreeScene();TriangleMesh(s,np.concatenate(V).astype(np.float32),np.concatenate(F).astype(np.int32));x,z=np.meshgrid(X0+ST*np.arange(N),Z0+ST*np.arange(N));O=np.stack([x.ravel(),np.full(x.size,30.),z.ravel()],1).astype(np.float32);D=np.tile(np.float32([[0,-1,0]]),(len(O),1));return (30-s.run(O,D,query='DISTANCE',dists=np.full(len(O),40,np.float32))).reshape(N,N).astype(np.float32)
g=cast(['flags','sand','outer']);t=cast(['back','right','gate','left','near'])
open(W+'/heights.bin','wb').write(g.tobytes()+t.tobytes());json.dump(dict(x0=X0,z0=Z0,step=ST,n=N),open(W+'/heights.json','w'));print('heights',g.min(),t.max())
