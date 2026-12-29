# Reads hero.glb without Blender: every mesh as plain arrays in the bind pose (metres, Y up, he faces +Z), the skeleton, the pictures.
import json,struct,io,numpy as np
T={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class Glb:
    def __init__(s,path):
        b=open(path,'rb').read();n=struct.unpack('<I',b[12:16])[0];s.j=json.loads(b[20:20+n]);s.bin=b[28+n:]
    def acc(s,i):
        a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];k=N[a['type']];t=np.dtype(T[a['componentType']]);o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or t.itemsize*k
        r=np.ndarray((a['count'],k),t,s.bin,o,(st,t.itemsize)).copy()
        if a.get('normalized'):r=r/np.iinfo(t).max
        return r
    def parts(s):
        out=[]
        for m in s.j['meshes']:
            for p in m['primitives']:
                A=p['attributes'];q={k:s.acc(A[n]) for k,n in dict(P='POSITION',N='NORMAL',U='TEXCOORD_0',H='TEXCOORD_1',J='JOINTS_0',W='WEIGHTS_0').items()};q['I']=s.acc(p['indices']).reshape(-1,3).astype(np.int64);q['name']=s.j['materials'][p['material']]['name'];out.append(q)
        return out
    def joints(s):
        k=s.j['skins'][0];return [s.j['nodes'][i]['name'] for i in k['joints']],s.acc(k['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    def bind(s):
        n,I=s.joints();return {a:np.linalg.inv(m) for a,m in zip(n,I)}
