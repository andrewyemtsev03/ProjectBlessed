# bake.py: what the monsters' paint (game/js/finish.js) needs to know about every point of a sculpt, worked out once from its shape.
# Out: game/<monster>/finish.bin, eight bytes a vertex. First how much sky reaches it, how sharp an edge it is, how deep a crease, a free
# byte; then what it is made of: metal, skin, cloth, wood. Needs: pip install embreex trimesh scipy pillow. From the repository root:
# python3 tools/finish/bake.py [wheel crow hand door snail]
import base64, io, json, struct, sys, numpy as np, scipy.sparse as sp, trimesh
from PIL import Image
from trimesh.ray.ray_pyembree import RayMeshIntersector
CT = {5120: '<i1', 5121: '<u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def glb(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); o = 28 + n
    def get(i): a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; c = NC[a['type']]; return np.frombuffer(b, CT[a['componentType']], a['count'] * c, o + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
    def img(i): v = J['bufferViews'][J['images'][i]['bufferView']]; return np.array(Image.open(io.BytesIO(b[o + v.get('byteOffset', 0):o + v.get('byteOffset', 0) + v['byteLength']])).convert('RGB')).astype('f4') / 255
    return J, get, img
web = lambda f: np.array(Image.open(f).convert('RGB')).astype('f4') / 255
def pick(T, uv): h, w = T.shape[:2]; q = uv % 1.; return T[np.minimum((q[:, 1] * h).astype(int), h - 1), np.minimum((q[:, 0] * w).astype(int), w - 1)]
ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
class Shape:
    def __init__(s, V, F, far, ground=True, extra=None):
        s.V = V.astype('f8'); u, inv = np.unique(np.round(V, 5), axis=0, return_inverse=True); s.inv = inv = inv.reshape(-1); s.u = u; f = inv[F]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; M = len(u)
        fn = np.cross(u[f[:, 1]] - u[f[:, 0]], u[f[:, 2]] - u[f[:, 0]]); n = np.zeros((M, 3)); [np.add.at(n, f[:, k], fn) for k in range(3)]; s.n = n = n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12)
        e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); A = sp.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (M, M)).tocsr(); A.data[:] = 1; s.P = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
        # rays over the half-sphere round every normal. A floor is added, so that what is low is dark
        VV, FF = u, f
        if ground: y = u[:, 1].min() - .004; k = len(VV); VV = np.vstack([VV, [[-30, y, -30], [30, y, -30], [30, y, 30], [-30, y, 30]]]); FF = np.vstack([FF, [[k, k + 2, k + 1], [k, k + 3, k + 2]]])
        T = RayMeshIntersector(trimesh.Trimesh(VV, FF, process=False)); R = 96; i = np.arange(R); z = np.sqrt((i + .5) / R); ph = i * 2.399963; loc = np.c_[np.sqrt(1 - z * z) * np.cos(ph), np.sqrt(1 - z * z) * np.sin(ph), z]
        t = np.where(np.abs(n[:, :1]) < .8, [[1., 0, 0]], [[0, 1., 0]]); t = np.cross(t, n); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-12; b = np.cross(n, t); s.ao = np.zeros(M)
        for d in loc:
            D = t * d[0] + b * d[1] + n * d[2]; O = u + n * .004 + D * .002; tri, ray, pt = T.intersects_id(O, D, multiple_hits=False, return_locations=True); q = np.ones(M); q[ray] = np.clip(np.linalg.norm(pt - O[ray], axis=1) / far, 0, 1) ** .7; s.ao += q / R
        s.ao = s.soft(s.ao, 1)
        L = np.linalg.norm(u[e[:, 0]] - u[e[:, 1]], axis=1).mean(); c = np.einsum('ij,ij->i', u - s.P @ u, n) / L; s.edge = ss(s.soft(c, 1), .05, .30)
        w = u.copy()
        for _ in range(10): w = s.P @ w
        s.cav = ss(-np.einsum('ij,ij->i', u - w, n), .001, .016)
    def soft(s, x, k):
        for _ in range(k): x = .5 * x + .5 * (s.P @ x)
        return x
    def weld(s, x): q = np.zeros(len(s.u)); c = np.zeros(len(s.u)); np.add.at(q, s.inv, x); np.add.at(c, s.inv, 1); return q / c
    def out(s, f, metal, skin, cloth, wood, spare=None):
        K = np.stack([metal, skin, cloth, wood], 1); K = np.clip(K, 0, 1); K /= np.maximum(K.sum(1, keepdims=True), 1); X = np.stack([s.ao, s.edge, s.cav, np.zeros(len(s.u)) if spare is None else spare], 1); by = lambda q: (np.clip(q, 0, 1) * 255 + .5).astype('u1')[s.inv]; open(f, 'wb').write(by(X).tobytes() + by(K).tobytes()); print(f, len(s.V), 'ao %.2f edge %.2f cav %.2f' % (s.ao.mean(), s.edge.mean(), s.cav.mean()), 'made of', K.mean(0).round(2))
def wheel():
    J, get, img = glb('game/wheel/Broken-Wheel.glb'); A = J['meshes'][0]['primitives'][0]; V, uv, F = get(A['attributes']['POSITION']), get(A['attributes']['TEXCOORD_0']), get(A['indices']).reshape(-1, 3).astype(int); s = Shape(V, F, .9, ground=False); c = pick(img(1), uv); m = pick(img(2), uv)[:, 2]
    j, w = get(A['attributes']['JOINTS_0']), get(A['attributes']['WEIGHTS_0']); s.man = s.weld((w * (j > 0)).sum(1)); C = np.stack([s.soft(s.weld(c[:, i]), 3) for i in range(3)], 1); r, g, b = C.T; l = C.mean(1); metal = ss(s.soft(s.weld(m), 2), .35, .6); red = ss(r / (g + .02), 1.55, 1.9) * ss(r, .15, .25)
    pale = ss(l, .30, .40) * ss(r - b, .30, .17); rad = np.linalg.norm(s.u[:, 1:], axis=1); front = ss(s.u[:, 0], .02, .10); metal = metal * (1 - s.man); mid = s.man * ss(s.u[:, 1], .80, .70) * ss(rad, 1.1, .95); skin = s.soft(np.clip(pale * front * ss(rad, 1.27, 1.17) * (1 - metal) * (1 - red) + s.man * ss(l, .16, .24) * (1 - red) + mid * (1 - red) * ss(l, .12, .18), 0, 1), 3); cloth = np.clip(red + s.man * ss(l, .22, .14), 0, 1) * (1 - metal) * (1 - skin); return s, metal * (1 - skin), skin, cloth, 1 - np.clip(metal + skin + cloth, 0, 1)
def crow():
    J, get, img = glb('game/crow/crow.glb'); A = J['meshes'][0]['primitives'][0]; V, uv, F = get(A['attributes']['POSITION']), get(A['attributes']['TEXCOORD_0']), get(A['indices']).reshape(-1, 3).astype(int); s = Shape(V, F, .8); cl = get(A['attributes']['_CLOTH']); steel = s.weld(cl[:, 1]); loose = s.weld(cl[:, 0]); c = pick(web('game/crow/c.webp'), uv); C = np.stack([s.soft(s.weld(c[:, i]), 2) for i in range(3)], 1); gold = ss(C[:, 0] - C[:, 2], .12, .28); low = ss(s.u[:, 1], .62, .4); return s, steel, np.zeros(len(s.u)), (1 - steel) * np.maximum(gold, loose), (1 - steel) * low
def hand():
    J, get, img = glb('game/hand/hand.glb'); A = J['meshes'][0]['primitives'][0]; V, uv, F = get(A['attributes']['POSITION']), get(A['attributes']['TEXCOORD_0']), get(A['indices']).reshape(-1, 3).astype(int); s = Shape(V, F, .7); k = get(A['attributes']['_KIND']); nail, brass = s.weld(k[:, 0]), s.weld(k[:, 1]); s.spare = nail; return s, np.clip(brass, 0, 1), np.clip(1 - brass - nail, 0, 1), np.zeros(len(s.u)), np.zeros(len(s.u))
def door():
    raw = base64.b64decode(json.load(open('game/last-door/door.json'))); n = struct.unpack('<I', raw[:4])[0]; J = json.loads(raw[4:4 + n]); o = 4 + n; at = lambda t, p, k: np.frombuffer(raw, t, k, o + p); fr = J['clips']['Idle']; nn = len(J['nodes']); Z = at('<i2', fr['o'], fr['f'] * nn * 10)[:nn * 10].astype('f8').reshape(nn, 10); T = Z[:, :3] / 4096; Q = Z[:, 3:7] / 32767; S = Z[:, 7:] / 4096; Wm = [None] * nn
    def M(i):
        if Wm[i] is None:
            x, y, z, w = Q[i] / np.linalg.norm(Q[i]); R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]); m = np.eye(4); m[:3, :3] = R * S[i]; m[:3, 3] = T[i]; Wm[i] = m if J['par'][i] < 0 else M(J['par'][i]) @ m
        return Wm[i]
    B = [M(J['nodes'].index({'Feet_W': 'Feet', 'Feet_E': 'Feet'}.get(b, b.replace('=', '')))) @ np.array(J['inv'][i]).reshape(4, 4).T for i, b in enumerate(J['bones'])]; limb = np.array([1. if any(k in b for k in ('Feet', 'knee', 'Shoulder', 'Elbow', 'Grasp', 'Fingers', 'Bend', 'Hook')) and b[0] != '=' else 0. for b in J['bones']]); VV, FF, C, K, L, I, X1, k0 = [], [], [], [], [], [], [], 0; lf = np.array([1. if b in ('=West_leaf', '=East_leaf') else 0. for b in J['bones']])
    tex = {i: web(f'game/last-door/t{i}.webp') for i in (0, 1, 4, 6, 8, 9, 10)}
    for q in J['groups']:
        N = q['n']; p = np.maximum(at('<i2', q['p'], N * 4).reshape(-1, 4)[:, :3] / 32767., -1) * 4; uv = np.maximum(at('<i2', q['uv'], N * 2).reshape(-1, 2) / 32767., -1) * 8; j = at('<u1', q['s'], N * 4).reshape(-1, 4); w = at('<u1', q['w'], N * 4).reshape(-1, 4) / 255.; X = np.zeros((N, 3))
        for a in range(4): X += w[:, a:a + 1] * np.einsum('nij,nj->ni', np.array(B)[j[:, a]], np.c_[p, np.ones(N)])[:, :3]
        VV.append(X); FF.append(at('<u4' if q['big'] else '<u2', q['ix'], q['i']).reshape(-1, 3).astype(int) + k0); k0 += N; C.append((pick(tex[q['t']], uv) if q['t'] >= 0 else np.ones((N, 3))) * at('<u1', q['c'], N * 4).reshape(-1, 4)[:, :3] / 255.); K.append(at('<u1', q['k'], N * 4).reshape(-1, 4) / 255.); L.append((w * limb[j]).sum(1)); X1.append((w * lf[j]).sum(1) * np.clip(np.abs(p[:, 0]) / .76, .03, 1)); I.append(np.full(N, q['t']))
    V, F, C, K, L, I = np.vstack(VV), np.vstack(FF), np.vstack(C), np.vstack(K), np.hstack(L), np.hstack(I); s = Shape(V, F, 1.0); c = np.stack([s.soft(s.weld(C[:, i]), 3) for i in range(3)], 1); r, g, b = c.T; l = c.mean(1); fire = s.weld(K[:, 2]); gold = ss(r - b, .22, .4) * ss(r, .35, .55); metal = np.clip(np.maximum(s.weld(K[:, 1]), gold), 0, 1); limb = s.weld(L * (I == 0))
    side = ss(np.abs(s.u[:, 0]), .98, 1.12); low = ss(s.u[:, 1], .75, .55) * ss(np.abs(s.u[:, 0]), .55, .75); skin = np.clip(np.maximum(limb, np.maximum(side, low) * ss(l, .20, .27) * ss(r - b, .16, .10)), 0, 1) * (1 - metal); skin = s.soft(skin, 3); leaf = s.weld(np.hstack(X1)); y = s.u[:, 1]; s.spare = np.maximum(leaf, ss(y, 3.0, 3.06) * ss(y, 3.80, 3.70) * ss(np.abs(s.u[:, 0]), .92, .84) * ss(s.n[:, 2], .2, .6) * (s.u[:, 2] > -.1) * (leaf < .01)); return s, metal * (1 - fire), skin, np.zeros(len(s.u)), np.clip(1 - metal - skin - fire, 0, 1)
def snail():
    J, get, img = glb('game/grave-snail/Grave-Snail.glb'); A = next(m for m in J['meshes'] if m['name'] == 'Snail')['primitives'][0]; V, uv, F = get(A['attributes']['POSITION']), get(A['attributes']['TEXCOORD_0']), get(A['indices']).reshape(-1, 3).astype(int); s = Shape(V, F, .9); tx = J['textures'][J['materials'][A['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]; T = img(tx.get('source', tx.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))); c = pick(T, uv); C = np.stack([s.soft(s.weld(c[:, i]), 3) for i in range(3)], 1); s.C = C
    r, g, b = C.T; l = C.mean(1); y = s.u[:, 1]; flesh = np.clip(ss(y, .62, .45) * ss(r - g, -.01, .03) + ss(s.u[:, 2], .75, .95), 0, 1); flesh = s.soft(flesh, 3); bronze = ss(r - b, .22, .38); return s, bronze * (1 - flesh), flesh, np.zeros(len(s.u)), np.zeros(len(s.u))
DIR = {'wheel': 'wheel', 'crow': 'crow', 'hand': 'hand', 'door': 'last-door', 'snail': 'grave-snail'}
if __name__ == '__main__':
    for k in sys.argv[1:] or DIR: s, *K = globals()[k](); s.out(f'game/{DIR[k]}/finish.bin', *K, spare=getattr(s, 'spare', None))
