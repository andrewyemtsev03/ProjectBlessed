# The floor of the court as the sound knows it: python 34_soundmap.py [write]   (after 10_build.py flags sand outer). One letter a square metre from x -15, z -15: s sand, p sandy paving, . slab, by how much of the square lies under sand. "write" puts it into game/vista/js/sound.js as COURT
import re,sys
from lib import *
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
X,Z=np.meshgrid(np.arange(-15.45,15.5,.1),np.arange(-15.45,15.5,.1))
def top(files):
    V=[];F=[];o=0
    for f in files:
        z=np.load(f'{W}/raw/{f}.npz')
        for k in z.files:
            if k.endswith('|P') and '_stones' not in k:v=z[k];V.append(v);F.append(z[k[:-1]+'F']+o);o+=len(v)
    s=rs.EmbreeScene();TriangleMesh(s,np.concatenate(V).astype(np.float32),np.concatenate(F).astype(np.int32));O=np.stack([X.ravel(),np.full(X.size,30.),Z.ravel()],1).astype(np.float32);return 30-s.run(O,np.tile(np.float32([[0,-1,0]]),(len(O),1)),query='DISTANCE',dists=np.full(len(O),60,np.float32)).reshape(X.shape)
c=(top(['sand','outer'])>top(['flags'])-.002).reshape(31,10,31,10).mean((1,3));rows=[''.join('s' if v>.62 else 'p' if v>.24 else '.' for v in r) for r in c];print('\n'.join(rows));S=os.path.normpath(HERE+'/../../../game/vista/js/sound.js')
t=open(S,encoding='utf8',newline='').read();new=re.sub(r"const COURT = '[^']*'","const COURT = '"+' '.join(rows)+"'",t,count=1);old=re.search(r"const COURT = '([^']*)'",t)[1].split();print('letters that changed',sum(a!=b for p,q in zip(old,rows) for a,b in zip(p,q)),'of',31*31,'rows',len(old))
if 'write' in sys.argv:open(S,'w',encoding='utf8',newline='').write(new)
