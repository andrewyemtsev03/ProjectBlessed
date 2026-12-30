import json,struct,numpy as np
def glb(fn):
    f=open(fn,'rb').read();n=struct.unpack('<I',f[12:16])[0];return json.loads(f[20:20+n]),f[28+n:]
def acc(j,B,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'f4',5125:'u4',5123:'u2',5121:'u1'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];s=np.dtype(t).itemsize
    q=np.ndarray((a['count'],k),t,B,v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride') or k*s,s)).copy()
    if a.get('normalized'):q=q.astype('f4')/np.iinfo(t).max
    return q
def hero(fn='game/vista/assets/hero/hero.glb'):
    j,B=glb(fn);out={}
    for p in [p for m in j['meshes'] for p in m['primitives']]:
        A=p['attributes'];out[j['materials'][p['material']]['name']]={'P':acc(j,B,A['POSITION']),'N':acc(j,B,A['NORMAL']),'H':acc(j,B,A['TEXCOORD_1']),'J':acc(j,B,A['JOINTS_0']),'W':acc(j,B,A['WEIGHTS_0']),'I':acc(j,B,p['indices']).reshape(-1,3).astype('i4')}
    s=j['skins'][0];names=[j['nodes'][i]['name'] for i in s['joints']];inv=acc(j,B,s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);return out,names,np.linalg.inv(inv)
