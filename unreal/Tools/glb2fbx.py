"""GLB (metres, Y up) -> binary FBX (cm, Z up; Unreal then shows glTF x,z,y) with normals, two UV sets, vertex colour, one slot per material.
glb2fbx.py in.glb out.fbx [node filter]. The OBJ way loses colour and the wind weights in TEXCOORD_1."""
import json, struct, sys, numpy as np
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4); MX = {5121: 255., 5123: 65535.}
# ---- the FBX container
def P(v):
    if isinstance(v, bool): return b'C' + struct.pack('<?', v)
    if isinstance(v, int): return (b'I' + struct.pack('<i', v)) if abs(v) < 2 ** 31 else (b'L' + struct.pack('<q', v))
    if isinstance(v, float): return b'D' + struct.pack('<d', v)
    if isinstance(v, L): return b'L' + struct.pack('<q', v.v)
    if isinstance(v, str): b = v.encode(); return b'S' + struct.pack('<I', len(b)) + b
    if isinstance(v, bytes): return b'R' + struct.pack('<I', len(v)) + v
    k = {'float64': b'd', 'int32': b'i'}[v.dtype.name]; b = v.tobytes(); return k + struct.pack('<III', v.size, 0, len(b)) + b
class L:
    def __init__(s, v): s.v = v
def node(name, props=(), kids=()):
    return (name, [P(p) for p in props], list(kids))
def size(n): return 13 + len(n[0]) + sum(map(len, n[1])) + (sum(map(size, n[2])) + 13 if n[2] else 0)
def put(f, n):
    e = f.tell() + size(n); f.write(struct.pack('<IIIB', e, len(n[1]), sum(map(len, n[1])), len(n[0])) + n[0].encode()); [f.write(p) for p in n[1]]
    if n[2]: [put(f, k) for k in n[2]]; f.write(b'\0' * 13)
def p70(*rows): return node('Properties70', (), [node('P', r) for r in rows])
def write(dst, name, V, N, U, U2, C, F, FM, mats):
    a = lambda x: np.ascontiguousarray(x, dtype='<f8').ravel(); idx = F.astype('<i4').copy(); idx[:, 2] = -idx[:, 2] - 1
    lay = lambda t, key, x, nm='': node(t, (0,), [node('Version', (101,)), node('Name', (nm,)), node('MappingInformationType', ('ByVertice',)), node('ReferenceInformationType', ('Direct',)), node(key, (a(x),))])
    uv = lambda i, x: node('LayerElementUV', (i,), [node('Version', (101,)), node('Name', (f'UV{i}',)), node('MappingInformationType', ('ByVertice',)), node('ReferenceInformationType', ('Direct',)), node('UV', (a(x),))])
    G = [node('GeometryVersion', (124,)), node('Vertices', (a(V),)), node('PolygonVertexIndex', (idx.ravel(),)), lay('LayerElementNormal', 'Normals', N), uv(0, U)]
    if U2 is not None: G.append(uv(1, U2))
    if C is not None: G.append(lay('LayerElementColor', 'Colors', C, 'Col'))
    G.append(node('LayerElementMaterial', (0,), [node('Version', (101,)), node('Name', ('',)), node('MappingInformationType', ('ByPolygon',)), node('ReferenceInformationType', ('IndexToDirect',)), node('Materials', (FM.astype('<i4'),))]))
    el = lambda t, i=0: node('LayerElement', (), [node('Type', (t,)), node('TypedIndex', (i,))])
    G.append(node('Layer', (0,), [node('Version', (100,)), el('LayerElementNormal'), el('LayerElementUV'), el('LayerElementMaterial')] + ([el('LayerElementColor')] if C is not None else [])))
    if U2 is not None: G.append(node('Layer', (1,), [node('Version', (100,)), el('LayerElementUV', 1)]))
    S = '\x00\x01'; gi, mi = L(1000), L(2000); ob = [node('Geometry', (gi, name + S + 'Geometry', 'Mesh'), G), node('Model', (mi, name + S + 'Model', 'Mesh'), [node('Version', (232,)), p70(('Lcl Translation', 'Lcl Translation', '', 'A', 0., 0., 0.), ('Lcl Rotation', 'Lcl Rotation', '', 'A', 0., 0., 0.), ('Lcl Scaling', 'Lcl Scaling', '', 'A', 1., 1., 1.))])]
    co = [node('C', ('OO', mi, L(0))), node('C', ('OO', gi, mi))]
    for i, m in enumerate(mats): ob.append(node('Material', (L(3000 + i), m + S + 'Material', ''), [node('Version', (102,)), node('ShadingModel', ('phong',)), p70(('DiffuseColor', 'Color', '', 'A', .8, .8, .8))])); co.append(node('C', ('OO', L(3000 + i), mi)))
    I = lambda k, v: (k, 'int', 'Integer', '', v)
    gs = node('GlobalSettings', (), [node('Version', (1000,)), p70(I('UpAxis', 2), I('UpAxisSign', 1), I('FrontAxis', 1), I('FrontAxisSign', -1), I('CoordAxis', 0), I('CoordAxisSign', 1), I('OriginalUpAxis', 2), I('OriginalUpAxisSign', 1), ('UnitScaleFactor', 'double', 'Number', '', 1.0), ('OriginalUnitScaleFactor', 'double', 'Number', '', 1.0))])
    ot = lambda t, n: node('ObjectType', (t,), [node('Count', (n,))])
    top = [node('FBXHeaderExtension', (), [node('FBXHeaderVersion', (1003,)), node('FBXVersion', (7400,)), node('EncryptionType', (0,)), node('Creator', ('glb2fbx',))]), node('FileId', (b'\x28\xb3\x2a\xeb\xb6\x24\xcc\xc2\xbf\xc8\xb0\x2a\xa9\x2b\xfc\xf1',)), node('CreationTime', ('1970-01-01 10:00:00:000',)), node('Creator', ('glb2fbx',)), gs,
           node('Documents', (), [node('Count', (1,)), node('Document', (L(9000), '', 'Scene'), [node('RootNode', (L(0),))])]), node('References'), node('Definitions', (), [node('Version', (100,)), node('Count', (3 + len(mats),)), ot('GlobalSettings', 1), ot('Geometry', 1), ot('Model', 1), ot('Material', len(mats))]), node('Objects', (), ob), node('Connections', (), co)]
    with open(dst, 'wb', buffering=1 << 22) as f:
        f.write(b'Kaydara FBX Binary  \x00\x1a\x00' + struct.pack('<I', 7400)); [put(f, n) for n in top]; f.write(b'\0' * 13)
        f.write(b'\xfa\xbc\xab\x09\xd0\xc8\xd4\x66\xb1\x76\xfb\x83\x1c\xf7\x26\x7e' + b'\0' * 4); f.write(b'\0' * ((16 - f.tell() % 16) or 16)); f.write(struct.pack('<I', 7400) + b'\0' * 120 + b'\xf8\x5a\x8c\x6a\xde\xf5\xd9\x7e\xec\xe9\x0c\xe3\x75\x8f\x29\x0b')
    return dst
# ---- reading glTF
def mat4(n):
    if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
    M = np.eye(4); x, y, z, w = n.get('rotation', (0, 0, 0, 1)); s = np.array(n.get('scale', (1, 1, 1)), float)
    M[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]) * s; M[:3, 3] = n.get('translation', (0, 0, 0)); return M
def load(src):
    if src.endswith('.gltf'): import os; j = json.load(open(src, encoding='utf8')); return j, open(os.path.join(os.path.dirname(src), j['buffers'][0]['uri']), 'rb').read()
    with open(src, 'rb') as f: f.read(12); n, _ = struct.unpack('<II', f.read(8)); j = json.loads(f.read(n)); n, _ = struct.unpack('<II', f.read(8)); return j, f.read(n)
def conv(src, dst, keep=lambda n: True, skip_mats=(), mesh=None, data=None):
    """mesh=index writes that one mesh in its own space (for instances); data=(json, bytes) already loaded"""
    j, b = data or load(src)
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); t = np.dtype(CT[a['componentType']]); c = NC[a['type']]; st = v.get('byteStride')
        r = np.ndarray((a['count'], c), t, b, o, (st, t.itemsize)) if st and st != t.itemsize * c else np.frombuffer(b, t, a['count'] * c, o).reshape(-1, c)
        return r / MX[a['componentType']] if a.get('normalized') else r
    mats = [m['name'] for m in j['materials']]; Q = []
    def walk(i, M):
        n = j['nodes'][i]; M = M @ mat4(n)
        if 'mesh' in n and keep(n.get('name', '')): Q.extend((M, p) for p in j['meshes'][n['mesh']]['primitives'] if mats[p.get('material', 0)] not in skip_mats)
        for k in n.get('children', []): walk(k, M)
    if mesh is None:
        for i in j['scenes'][j.get('scene', 0)]['nodes']: walk(i, np.eye(4))
    else: Q.extend((np.eye(4), p) for p in j['meshes'][mesh]['primitives'])
    has = lambda k: any(k in p['attributes'] for _, p in Q); used = sorted({p.get('material', 0) for _, p in Q}); V = []; N = []; U = []; U2 = []; C = []; F = []; FM = []; base = 0
    for M, p in Q:
        A = p['attributes']; v = acc(A['POSITION']) @ M[:3, :3].T + M[:3, 3]; k = len(v); n = acc(A['NORMAL']) @ np.linalg.inv(M[:3, :3])
        V.append(v[:, [0, 2, 1]] * [100., -100., 100.]); N.append(n[:, [0, 2, 1]] * [1., -1., 1.]); U.append(acc(A['TEXCOORD_0']) * [1., -1.] + [0., 1.])
        if has('TEXCOORD_1'): U2.append(acc(A['TEXCOORD_1']) * [1., -1.] + [0., 1.] if 'TEXCOORD_1' in A else np.tile([0., 1.], (k, 1)))
        if has('COLOR_0'): c = acc(A['COLOR_0']).astype(float) if 'COLOR_0' in A else np.ones((k, 4)); C.append(np.c_[c, np.ones(k)] if c.shape[1] == 3 else c)
        f = acc(p['indices']).reshape(-1, 3).astype(np.int64) + base; F.append(f); FM.append(np.full(len(f), used.index(p.get('material', 0)))); base += k
    cat = lambda x: np.concatenate(x) if x else None; V = cat(V); F = cat(F)
    write(dst, 'mesh', V, cat(N), cat(U), cat(U2), cat(C), F, cat(FM), [mats[i] for i in used]); lo, hi = V.min(0) * [1, -1, 1], V.max(0) * [1, -1, 1]; print(dst.rsplit('/', 1)[-1], len(F), 'tris, Unreal box should be', np.minimum(lo, hi).round(1).tolist(), np.maximum(lo, hi).round(1).tolist(), flush=True)
    return j, b
if __name__ == '__main__': conv(sys.argv[1], sys.argv[2])
