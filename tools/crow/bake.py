# bake.py: gives the Scythecrow's sculpt joints. In: the sized Meshy download (task 01a2a334-2386-777e-a63e-26812664782c).
# Out: game/crow/crow.glb (mesh, joints, how loose every point of the cloth is), c.webp (colour), n.webp (relief in RG, roughness in B).
# The pivots are measured on this one sculpt. Run from the repository root: python3 tools/crow/bake.py 12-Scythecrow.glb
import io, json, struct, sys, numpy as np, scipy.sparse as sp
from scipy.sparse.linalg import splu
from scipy.sparse.csgraph import connected_components, dijkstra
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, distance_transform_edt
from PIL import Image
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); o = 28 + n
def get(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; z = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    return np.frombuffer(b, {5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']], a['count'] * z, o + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, z)
P = J['meshes'][0]['primitives'][0]; V, N, UV = (get(P['attributes'][k]).astype('f4') for k in ('POSITION', 'NORMAL', 'TEXCOORD_0')); F = get(P['indices']).reshape(-1, 3).astype(int)
v = J['bufferViews'][J['images'][0]['bufferView']]; T = np.array(Image.open(io.BytesIO(b[o + v['byteOffset']:o + v['byteOffset'] + v['byteLength']])).convert('RGB')).astype('f4') / 255

# name, parent, where it turns
BONES = [('Root', -1, (.115, 0, .06)), ('Stake', 0, (.115, 0, .06)), ('Waist', 1, (-.07, 1.66, .06)), ('Head', 2, (.02, 2.18, .1)), ('Hat', 3, (.13, 2.44, .1)), ('Tip', 4, (.36, 2.78, .1)),
         ('ArmL', 2, (-.24, 2.22, .12)), ('BladeL', 6, (-.90, 2.55, .14)), ('ArmR', 2, (.20, 2.08, .12)), ('BladeR', 8, (1.16, 2.03, .15))]
C = np.array([q[2] for q in BONES]); u, inv = np.unique(np.round(V, 5), axis=0, return_inverse=True); inv = inv.reshape(-1); f = inv[F]; M = len(u)
e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.unique(np.sort(e, 1), axis=0); e = e[e[:, 0] != e[:, 1]]; d = np.linalg.norm(u[e[:, 0]] - u[e[:, 1]], axis=1)
# loose crumbs are tied to whatever they touch, so nothing floats
G = lambda e, w: sp.coo_matrix((np.r_[w, w], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (M, M)).tocsr()
k, lab = connected_components(G(e, d), False); big = np.bincount(lab).argmax(); main = np.nonzero(lab == big)[0]; tree = cKDTree(u[main]); add = []
for i in range(k):
    if i == big: continue
    q = np.nonzero(lab == i)[0]; D, j = tree.query(u[q]); s = np.argsort(D)[:4]; add += [(q[a], main[j[a]]) for a in s]
add = np.array(add); e2 = np.vstack([e, add]); d2 = np.r_[d, np.maximum(1e-3, np.linalg.norm(u[add[:, 0]] - u[add[:, 1]], axis=1))]
x, y, z = u.T
def seg(a, c): a, c = np.array(a), np.array(c); t = np.clip(((u - a) @ (c - a)) / ((c - a) @ (c - a)), 0, 1); return np.linalg.norm(u - a - t[:, None] * (c - a), axis=1), t
# the scythes: everything past the bracket that hangs together with the point of the blade
def blade(side, piv, dirn):
    out = (u - piv) @ dirn > 0; keep = out & (np.abs(z - piv[2]) < .24) & (side * x > .74); w = keep[e2[:, 0]] & keep[e2[:, 1]]; _, l = connected_components(G(e2[w], d2[w]), False); tip = np.nonzero(keep)[0]; tip = tip[(side * u[tip, 0]).argmax()]; return l == l[tip]
AL, AR = (C[7] - C[6]) / np.linalg.norm(C[7] - C[6]), (C[9] - C[8]) / np.linalg.norm(C[9] - C[8]); BL, BR = blade(-1, C[7], AL), blade(1, C[9], AR)
H = np.full(M, -1); al, tl = seg(C[6], C[7]); ar, tr = seg(C[8], C[9]); ax = np.hypot(x - (.115 - .11 * y), z - .06)
H[(ax < .13) & (y < 1.35)] = 1; H[(np.hypot(x + .07, z - .06) < .27) & (y > 1.58) & (y < 1.80)] = 2; H[(np.abs(x) < .16) & (np.abs(z - .08) < .22) & (y > 1.80) & (y < 2.08)] = 2
H[(np.hypot(x - .07, z - .1) < .17) & (y > 2.24) & (y < 2.44)] = 3; hat = (y > 2.46) & (x > -.33) & (x < .75); H[hat] = 4; H[(y > 2.36) & (np.hypot(x - .13, z - .1) > .24) & (x > -.28) & (x < .8) & (al > .1)] = 4; H[hat & (x > .47)] = 5
H[(al < .085) & (tl > .4)] = 6; H[(ar < .085) & (tr > .35)] = 8; H[BL] = 7; H[BR] = 9
# between the joints the weights spread like heat through the cloth
w = 1 / np.maximum(d2, 2e-3); A = G(e2, w); Lp = sp.diags(np.asarray(A.sum(1)).ravel()) - A; fr, fx = np.nonzero(H < 0)[0], np.nonzero(H >= 0)[0]; W = np.zeros((M, len(BONES))); W[fx, H[fx]] = 1
W[fr] = splu(Lp[fr][:, fr].tocsc() + sp.eye(len(fr)) * 1e-7).solve(np.asarray(-Lp[fr][:, fx] @ W[fx])); W = np.clip(W, 0, 1); W /= W.sum(1, keepdims=True) + 1e-9
top = np.argsort(-W, 1)[:, :4]; tw = np.take_along_axis(W, top, 1); tw /= tw.sum(1, keepdims=True)
# how far along the cloth from anything solid: that is how loose it is
D = dijkstra(G(e2, d2), indices=fx, min_only=True); D[~np.isfinite(D)] = 0; ss = lambda q, a, c: (lambda t: t * t * (3 - 2 * t))(np.clip((q - a) / (c - a), 0, 1)); steel = ((BL | BR)).astype(float)
loose = ss(D, .02, .42) * ss(-y, -1.86, -1.5) * (1 - W[:, 3:6].sum(1)); hem = ss(D, .03, .25) * (1 - steel)
print('blade points', BL.sum(), BR.sum(), 'handles', np.bincount(H[H >= 0]), 'reach L %.2f R %.2f' % (np.abs(x[BL] - .115).max(), np.abs(x[BR] - .115).max()))

# what every texel shows: walk the triangles across the picture
S = T.shape[0]; pos = np.zeros((S, S, 5), 'f4'); own = np.zeros((S, S), bool); vx = np.c_[V, loose[inv], steel[inv]]
for t in F:
    p = UV[t] * S; a, c = np.floor(p.min(0)).astype(int), np.ceil(p.max(0)).astype(int); a = np.maximum(a, 0); c = np.minimum(c, S - 1); X, Y = np.meshgrid(np.arange(a[0], c[0] + 1) + .5, np.arange(a[1], c[1] + 1) + .5); m = np.array([p[1] - p[0], p[2] - p[0]]).T; q = np.linalg.det(m)
    if abs(q) < 1e-9: continue
    s = ((X - p[0, 0]) * m[1, 1] - (Y - p[0, 1]) * m[0, 1]) / q; r = ((Y - p[0, 1]) * m[0, 0] - (X - p[0, 0]) * m[1, 0]) / q; ok = (s > -.02) & (r > -.02) & (s + r < 1.02)
    if ok.any(): iy, ix = Y[ok].astype(int), X[ok].astype(int); pos[iy, ix] = (1 - s - r)[ok][:, None] * vx[t[0]] + s[ok][:, None] * vx[t[1]] + r[ok][:, None] * vx[t[2]]; own[iy, ix] = True
j = distance_transform_edt(~own, return_distances=False, return_indices=True); pos = pos[j[0], j[1]]
# the sculptor left the torn edges unpainted: pale grey. They take the colour of the cloth beside them, darker, as a wet edge is
hi, lo = T.max(2), T.min(2); pale = (hi > .42) & ((hi - lo) < .17 * hi + .02) & (pos[..., 4] < .5) & (pos[..., 1] < 2.35); pale |= (gaussian_filter(pale.astype('f4'), 1.6) > .22) & (pos[..., 4] < .5) & ((hi - lo) < .42 * hi)
good = own & ~pale & (pos[..., 4] < .5); num = np.stack([gaussian_filter(T[..., i] * good, 9) for i in range(3)], 2); den = gaussian_filter(good.astype('f4'), 9)[..., None]; near = np.where(den > .02, num / np.maximum(den, 1e-4), np.array([.30, .20, .09])); print('repainted %.2f%% of the picture' % (100 * (pale & own).mean()))
rng = np.random.default_rng(3); grain = gaussian_filter(rng.standard_normal((S, S)), 1.2)[..., None]; a = gaussian_filter(pale.astype('f4'), .8)[..., None]; T = T * (1 - a) + near * (.62 + grain * .5) * a
# he belongs to a rainy night: the yellow is old and wet, not golden
l = T @ np.array([.3, .55, .15]); warm = ss(T[..., 0] - T[..., 2], .22, .6) * (1 - pos[..., 4]); T = T * (1 - .20 * warm[..., None]) + (l[..., None] - T) * .20 * warm[..., None]; T = np.clip(T, 0, 1)
h = gaussian_filter(l, .8) * .7 + gaussian_filter(l, 3) * .6; gx, gy = np.gradient(h, axis=1), np.gradient(h, axis=0); K = 9.; nz = 1 / np.sqrt(1 + (gx * K) ** 2 + (gy * K) ** 2); st = pos[..., 4]; rough = np.where(st > .5, .62 - .42 * ss(l, .25, .65), .88 - .16 * (1 - ss(l, .05, .3)))
Nm = np.stack([-gx * K * nz * .5 + .5, gy * K * nz * .5 + .5, rough], 2); pic = lambda q, name, Q: Image.fromarray((np.clip(q, 0, 1) * 255 + .5).astype('u1')).save('game/crow/' + name, quality=Q, method=6); pic(T, 'c.webp', 90); pic(Nm, 'n.webp', 86)

nm = np.zeros((M, 3)); np.add.at(nm, inv, N); nm /= np.linalg.norm(nm, axis=1, keepdims=True) + 1e-9
B, views, acc = b'', [], []
def put(a, typ, comp, norm=False, mm=False, target=34962):
    global B
    a = np.ascontiguousarray(a); B += b'\0' * (-len(B) % 4); views.append({'buffer': 0, 'byteOffset': len(B), 'byteLength': a.nbytes, **({'target': target} if target else {})}); B += a.tobytes(); q = {'bufferView': len(views) - 1, 'componentType': comp, 'count': len(a), 'type': typ}
    if norm: q['normalized'] = True
    if mm: q['min'], q['max'] = a.min(0).tolist(), a.max(0).tolist()
    acc.append(q); return len(acc) - 1
at = {'POSITION': put(V, 'VEC3', 5126, mm=True), 'NORMAL': put(N.astype('<f4'), 'VEC3', 5126), 'TEXCOORD_0': put(UV, 'VEC2', 5126), 'JOINTS_0': put(top[inv].astype('u1'), 'VEC4', 5121), 'WEIGHTS_0': put(tw[inv].astype('<f4'), 'VEC4', 5126), '_CLOTH': put(np.c_[loose, steel, hem][inv].astype('<f4'), 'VEC3', 5126)}
idx = put(F.astype('<u2').reshape(-1) if len(V) < 65536 else F.astype('<u4').reshape(-1), 'SCALAR', 5123 if len(V) < 65536 else 5125, target=34963); im = np.tile(np.eye(4), (len(BONES), 1, 1)); im[:, :3, 3] = -C; ib = put(im.transpose(0, 2, 1).reshape(-1, 16).astype('<f4'), 'MAT4', 5126, target=None)
nodes = [{'name': q[0], 'translation': [round(float(t), 5) for t in (C[i] - (C[q[1]] if q[1] >= 0 else 0))]} for i, q in enumerate(BONES)]
for i, q in enumerate(BONES):
    if q[1] >= 0: nodes[q[1]].setdefault('children', []).append(i)
nodes.append({'name': 'Scythecrow', 'mesh': 0, 'skin': 0}); tx = lambda i: {'extensions': {'EXT_texture_webp': {'source': i}}}; B += b'\0' * (-len(B) % 4)
j = json.dumps({'asset': {'version': '2.0', 'generator': 'tools/crow/bake.py'}, 'extensionsUsed': ['EXT_texture_webp'], 'extensionsRequired': ['EXT_texture_webp'], 'scene': 0, 'scenes': [{'nodes': [0, len(BONES)]}], 'nodes': nodes, 'skins': [{'joints': list(range(len(BONES))), 'inverseBindMatrices': ib, 'skeleton': 0}], 'meshes': [{'primitives': [{'attributes': at, 'indices': idx, 'material': 0}]}],
    'materials': [{'doubleSided': True, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .85}}], 'textures': [tx(0)], 'images': [{'uri': 'c.webp', 'mimeType': 'image/webp'}], 'buffers': [{'byteLength': len(B)}], 'bufferViews': views, 'accessors': acc}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
open('game/crow/crow.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(B)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(B), b'BIN\0') + B)
if len(sys.argv) > 2: np.savez(sys.argv[2], V=V, UV=UV, F=F, W=W[inv], loose=loose[inv], steel=steel[inv], hem=hem[inv], T=(T * 255).astype('u1'))
