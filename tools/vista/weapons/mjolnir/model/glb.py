import json,struct,numpy as np
def load(path):
  f=open(path,'rb').read();n=struct.unpack('<I',f[12:16])[0];J=json.loads(f[20:20+n]);B=f[28+n:]
  def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];t={5126:'f4',5125:'u4',5123:'u2'}[a['componentType']]
    sz=np.dtype(t).itemsize*c;st=v.get('byteStride') or sz;o=v.get('byteOffset',0)+a.get('byteOffset',0);b=np.frombuffer(B,'u1',st*(a['count']-1)+sz,o);b=np.lib.stride_tricks.as_strided(b,(a['count'],sz),(st,1)).copy()
    return b.view(t).reshape(-1,c)
  p=J['meshes'][0]['primitives'][0];A={k:acc(i) for k,i in p['attributes'].items()};T=J['nodes'][0].get('translation',[0,0,0])
  A['POSITION']=A['POSITION']+np.array(T,'f4');return A,acc(p['indices']).reshape(-1,3).astype('i8')
