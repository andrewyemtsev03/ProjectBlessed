"""GLB (metres, Y up) -> OBJ (cm, Z up; Unreal then shows glTF x,z,y), because the editor's mesh tool only reads FBX/OBJ. glb2obj.py in.glb [out.obj]"""
import io, json, struct, sys, numpy as np
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)
def conv(src, dst=None):
    dst = dst or src[:-4] + '.obj'
    with open(src, 'rb') as f:
        f.read(12); n, _ = struct.unpack('<II', f.read(8)); j = json.loads(f.read(n)); n, _ = struct.unpack('<II', f.read(8)); b = f.read(n)
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); t = np.dtype(CT[a['componentType']]); c = NC[a['type']]; st = v.get('byteStride')
        if st and st != t.itemsize * c: return np.ndarray((a['count'], c), t, b, o, (st, t.itemsize)).copy()
        return np.frombuffer(b, t, a['count'] * c, o).reshape(-1, c)
    with open(dst, 'w', newline='\n', buffering=1 << 22) as f:
        base = 1
        for m in j['meshes']:
            for p in m['primitives']:
                A = p['attributes']; V = acc(A['POSITION'])[:, [0, 2, 1]] * [100., -100., 100.]; N = acc(A['NORMAL'])[:, [0, 2, 1]] * [1, -1, 1]; U = acc(A['TEXCOORD_0']) * [1, -1] + [0, 1]; F = acc(p['indices']).reshape(-1, 3).astype(np.int64) + base
                f.write(f"g {m.get('name','m')}\nusemtl {j['materials'][p.get('material',0)]['name'] if j.get('materials') else 'm'}\n")
                for tag, X, k in (('v', V, 4), ('vt', U, 5), ('vn', N, 4)):
                    c = X.shape[1]; fm = tag + (' %%.%df' % k) * c + '\n'
                    for s in range(0, len(X), 50000): q = X[s:s + 50000]; f.write((fm * len(q)) % tuple(q.ravel().tolist()))
                for s in range(0, len(F), 50000): q = np.repeat(F[s:s + 50000], 3, axis=1); f.write(('f %d/%d/%d %d/%d/%d %d/%d/%d\n' * len(q)) % tuple(q.ravel().tolist()))
                base += len(V)
    return dst
if __name__ == '__main__': print(conv(*sys.argv[1:]))
