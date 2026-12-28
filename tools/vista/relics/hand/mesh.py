# A generation (plain glb of millions of triangles) as arrays, once: python mesh.py in.glb out.npz + pictures beside it (out_base.png, out_normal.png, out_rm.png). Y up, the back of the hand to +Z, height 1, foot at 0. No Blender.
import sys,json,struct,numpy as np,io
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
f,out=sys.argv[1:3];b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=memoryview(b)[28+n:]
T={5126:('f4',4),5125:('u4',4),5123:('u2',2)};S={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
 a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t,s=T[a['componentType']];k=S[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',s*k)
 if st==s*k:return np.frombuffer(B,t,a['count']*k,o).reshape(-1,k).copy()
 return np.lib.stride_tricks.as_strided(np.frombuffer(B,'u1',st*(a['count']-1)+s*k,o),(a['count'],s*k),(st,1)).copy().view(t)
p=J['meshes'][0]['primitives'][0];P=acc(p['attributes']['POSITION']);N=acc(p['attributes']['NORMAL']);U=acc(p['attributes']['TEXCOORD_0']);I=acc(p['indices']).astype('u4').reshape(-1,3)
print(P.shape,I.shape,np.ptp(P,0),J['nodes'])
R=lambda a:np.stack([-a[:,2],a[:,1],a[:,0]],1)      # +X (its front) to +Z
P=R(P);N=R(N);lo,hi=P.min(0),P.max(0);k=1/(hi[1]-lo[1]);P=(P-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*k
np.savez(out,lo=lo,hi=hi,k=k,P=P.astype('f4'),N=N.astype('f4'),U=U,I=I)
for t in J['images']:
 v=J['bufferViews'][t['bufferView']];q=Image.open(io.BytesIO(bytes(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]))).convert('RGB');nm=t.get('name','');k='base' if 'base' in nm else 'normal' if 'normal' in nm else 'rm';q.save(out.replace('.npz','_'+k+'.png'),compress_level=1);print(k,q.size)
