"""Height of everything that lies still, seen from straight above, on a 2.5 cm grid: height.py  -> Source/converted/height.npz (metres, glTF axes, row = z, column = x).
H = top surface with posts, stones and drifts. G = the same without posts, waymarkers, braziers, plants (what one stands on)."""
import json, math, os, sys, time, numpy as np, glb2fbx as X
from scipy import ndimage as ND
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.normpath(HERE + '/../Source/shrine').replace('\\', '/'); OUT = os.path.normpath(HERE + '/../Source/converted/height.npz').replace('\\', '/')
C = .025; X0, X1, Z0, Z1 = -17.0, 21.0, -12.0, 19.0; W, D = round((X1 - X0) / C), round((Z1 - Z0) / C); LOW = -40.0
def rot(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def put(A, p):
    i = np.floor((p[:, 0] - X0) / C).astype(np.int32); j = np.floor((p[:, 2] - Z0) / C).astype(np.int32); k = (i >= 0) & (i < W) & (j >= 0) & (j < D); np.maximum.at(A.reshape(-1), j[k] * W + i[k], p[k, 1].astype(np.float32))
def splat(A, V, F=None):
    put(A, V)
    if F is None: return
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; lo = np.minimum(np.minimum(a, b), c); hi = np.maximum(np.maximum(a, b), c); k = (hi[:, 0] > X0) & (lo[:, 0] < X1) & (hi[:, 2] > Z0) & (lo[:, 2] < Z1); a, b, c = a[k], b[k], c[k]; n = np.clip(np.ceil(np.maximum(hi - lo, 0)[k][:, [0, 2]].max(1) / C * 1.4), 1, 24).astype(int)
    for q in np.unique(n):                          # enough points on every triangle to leave no cell out
        m = n == q; A_, B_, C_ = a[m], b[m], c[m]
        if q == 1: put(A, (A_ + B_ + C_) / 3); continue
        for u in range(q + 1):
            for v in range(q + 1 - u): put(A, A_ + (B_ - A_) * (u / q) + (C_ - A_) * (v / q))
def meshes(src):
    j, b = X.load(src); CT = X.CT
    def acc(i): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); n = X.NC[a['type']]; t = np.dtype(CT[a['componentType']]); s = v.get('byteStride') or t.itemsize * n; return np.ndarray((a['count'], n), t, b, o, (s, t.itemsize))
    return j, lambda m: [(np.asarray(acc(p['attributes']['POSITION']), np.float32), np.asarray(acc(p['indices'])).reshape(-1, 3)) for p in j['meshes'][m]['primitives']]
def scene(A, f, faces=True):
    j, get = meshes(f'{SRC}/shrine_{f}.gltf'); have = {}
    for n in j['nodes']:
        if 'mesh' not in n: continue
        m = n['mesh']; M = X.mat4(n)
        if m not in have: have = {m: get(m)}
        for V, F in have[m]:
            q = V @ M[:3, :3].T.astype(np.float32) + M[:3, 3].astype(np.float32); lo, hi = q.min(0), q.max(0)
            if hi[0] < X0 or lo[0] > X1 or hi[2] < Z0 or lo[2] > Z1: continue
            splat(A, q, F if faces else None)
def prop(A, f, pos, a, s=1.0):
    j, get = meshes(f'{SRC}/props/{f}.glb'); R = rot(a) * s
    for n in j['nodes']:
        if 'mesh' in n: M = X.mat4(n); [splat(A, (V @ M[:3, :3].T + M[:3, 3]) @ R.T + pos, F) for V, F in get(n['mesh'])]
def fill(A):
    bad = A <= LOW + 1; print('  empty cells', round(float(bad.mean()) * 100, 2), '%'); i = ND.distance_transform_edt(bad, return_distances=False, return_indices=True); return A[tuple(i)], bad
if __name__ == '__main__':
    t = time.time(); G = np.full((D, W), LOW, np.float32)
    for f in ('path_ground', 'path_stairs', 'landing_ground', 'landing_stones', 'crevasse_core', 'rocks'): scene(G, f); print(f, round(time.time() - t), 's', flush=True)
    for f in ('crevasse_ledges', 'crevasse_strata', 'crevasse_mountainside'): scene(G, f, False); print(f, round(time.time() - t), 's', flush=True)
    import stage as S; prop(G, 'bridge', np.array([0., 0, 0]), S.A32); B = G.copy(); scene(B, 'snow_ice'); H = B.copy()
    for p in S.POSTS: prop(H, 'post', np.array(p['pos'], float), p['rot'])
    for p in S.WAY: prop(H, 'waymarker', np.array(p['pos'], float), p['rot'], p['s'])
    for p in (S.FIRE, S.COLD): prop(H, 'brazier', np.array(p['pos'], float), p['rot'])
    prop(H, 'alcove', np.array(S.ALCOVE['pos'], float), S.ALCOVE['rot'])
    r = {k: fill(ND.grey_closing(v, 3)) for k, v in dict(G=G, B=B, H=H).items()}
    np.savez_compressed(OUT, **{k: v[0] for k, v in r.items()}, hole=r['G'][1], box=np.array([X0, Z0, C])); print('done', round(time.time() - t), 's')
