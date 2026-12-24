# bake.py: gives the Bottled Hand's sculpt its joints. In: the Meshy download (task 01a2a6c6-0541-73c6-901c-79de3a927a4d).
# Out: game/hand/hand.glb (mesh, 17 joints, what every point is made of), c.webp (colour), n.webp (relief in RG, roughness in B).
# The bottle, the fluid and the eye are not in here: js/hand.js builds them, so that the glass is glass and the eye can look at you.
# The joints are measured on this one sculpt. Run from the repository root: python3 tools/hand/bake.py hand.glb
import io, json, struct, sys, numpy as np, scipy.sparse as sp
from scipy.sparse.linalg import splu
from scipy.sparse.csgraph import dijkstra
from scipy.ndimage import gaussian_filter, distance_transform_edt
from PIL import Image
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); o = 28 + n
def get(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; z = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    return np.frombuffer(b, {5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']], a['count'] * z, o + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, z)
P = J['meshes'][0]['primitives'][0]; V, N, UV = (get(P['attributes'][k]).astype('f4') for k in ('POSITION', 'NORMAL', 'TEXCOORD_0')); F = get(P['indices']).reshape(-1, 3).astype(int)
v = J['bufferViews'][J['images'][0]['bufferView']]; T = np.array(Image.open(io.BytesIO(b[o + v['byteOffset']:o + v['byteOffset'] + v['byteLength']])).convert('RGB')).astype('f4') / 255; S = T.shape[0]

# every finger from the palm out: where it leaves the palm, first knuckle, last knuckle, point of the nail. Then how far (along the skin, from the nail) the knuckles are
FING = [([-.34, .02, -.21], [-.61, .035, -.14], [-.779, -.207, -.038], [-.937, -.465, .029], (.30, .65, .95)), ([-.21, -.085, .10], [-.335, -.07, .30], [-.432, -.246, .518], [-.509, -.486, .675], (.30, .62, .86)),
        ([.12, -.08, .17], [.225, -.10, .45], [.30, -.262, .65], [.370, -.488, .808], (.28, .58, .86)), ([.39, -.03, -.076], [.655, -.01, .065], [.82, -.22, .193], [.934, -.471, .279], (.29, .61, .89)), ([.335, -.085, -.285], [.535, -.09, -.365], [.612, -.29, -.357], [.710, -.474, -.396], (.22, .46, .66))]
AX, TOP = np.array([.172, .901, -.399]), np.array([.011, .366, -.584]); AX /= np.linalg.norm(AX); WR = TOP - AX * .27
BONES = [('Palm', [0, 0, 0]), ('Wrist', WR)] + [(f'F{i}{k}', q[k]) for i, q in enumerate(FING) for k in range(3)]; C = np.array([q[1] for q in BONES], float)
u, inv = np.unique(np.round(V, 5), axis=0, return_inverse=True); inv = inv.reshape(-1); f = inv[F]; M = len(u)
e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.unique(np.sort(e, 1), axis=0); e = e[e[:, 0] != e[:, 1]]; d = np.linalg.norm(u[e[:, 0]] - u[e[:, 1]], axis=1); G = lambda w: sp.coo_matrix((np.r_[w, w], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (M, M)).tocsr()
ss = lambda q, a, c: (lambda t: t * t * (3 - 2 * t))(np.clip((q - a) / (c - a), 0, 1))
D = np.array([dijkstra(G(d), indices=int(np.linalg.norm(u - np.array(q[3]), axis=1).argmin())) for q in FING]); own = D.argmin(0)
# what surely belongs to one bone is held. Between, the weights spread like heat, a hand's breadth of skin round every knuckle
H = np.zeros(M, int); near = np.zeros(M, bool); gap = .055
for i, q in enumerate(FING):
    a, bb, c = q[4]; m = own == i; s = D[i]; H[m & (s < a - gap)] = 4 + i * 3; H[m & (s > a + gap) & (s < bb - gap)] = 3 + i * 3; H[m & (s > bb + gap) & (s < c - .04)] = 2 + i * 3; H[m & (((s >= a - gap) & (s <= a + gap)) | ((s >= bb - gap) & (s <= bb + gap)) | ((s >= c - .04) & (s < c + .13)))] = -1
h = (u - TOP) @ AX; r = np.linalg.norm((u - TOP) - h[:, None] * AX, axis=1); brass = (h > -.185) & (r < .32) & (u[:, 2] < -.2); H[(h <= -.185) & (h > -.36) & (r < .42)] = -1; H[brass] = 1
A = G(1 / np.maximum(d, 2e-3)); L = sp.diags(np.asarray(A.sum(1)).ravel()) - A; fr, fx = np.nonzero(H < 0)[0], np.nonzero(H >= 0)[0]; W = np.zeros((M, len(BONES))); W[fx, H[fx]] = 1
W[fr] = splu(L[fr][:, fr].tocsc() + sp.eye(len(fr)) * 1e-7).solve(np.asarray(-L[fr][:, fx] @ W[fx])); W = np.clip(W, 0, 1); W /= W.sum(1, keepdims=True) + 1e-9
top = np.argsort(-W, 1)[:, :4]; tw = np.take_along_axis(W, top, 1); tw /= tw.sum(1, keepdims=True); print('held', np.bincount(H[H >= 0], minlength=17), 'free', len(fr))
# nails: the black tips
lu = np.zeros(M); lu[inv] = T[np.clip((UV[:, 1] * S).astype(int), 0, S - 1), np.clip((UV[:, 0] * S).astype(int), 0, S - 1)].mean(1); nail = ((lu < .17) & (D.min(0) < .24)).astype(float); under = ss(-u[:, 1], .0, .3) * (D.min(0) > .9)

# what every texel shows: walk the triangles across the picture
pos = np.zeros((S, S, 3), 'f4'); on = np.zeros((S, S), bool); vx = np.c_[nail, brass, under][inv]
for t in F:
    p = UV[t] * S; a, c = np.maximum(np.floor(p.min(0)).astype(int), 0), np.minimum(np.ceil(p.max(0)).astype(int), S - 1); X, Y = np.meshgrid(np.arange(a[0], c[0] + 1) + .5, np.arange(a[1], c[1] + 1) + .5); m = np.array([p[1] - p[0], p[2] - p[0]]).T; q = np.linalg.det(m)
    if abs(q) < 1e-9: continue
    s = ((X - p[0, 0]) * m[1, 1] - (Y - p[0, 1]) * m[0, 1]) / q; k = ((Y - p[0, 1]) * m[0, 0] - (X - p[0, 0]) * m[1, 0]) / q; ok = (s > -.02) & (k > -.02) & (s + k < 1.02)
    if ok.any(): iy, ix = Y[ok].astype(int), X[ok].astype(int); pos[iy, ix] = (1 - s - k)[ok][:, None] * vx[t[0]] + s[ok][:, None] * vx[t[1]] + k[ok][:, None] * vx[t[2]]; on[iy, ix] = True
j = distance_transform_edt(~on, return_distances=False, return_indices=True); pos = pos[j[0], j[1]]; T = T[j[0], j[1]]; nl, br, un = (pos[..., i] for i in range(3))
# drowned skin: the grey goes greener, the knuckles stay raw, creases go deep. The palm underneath was never painted; it stays dark
l = T @ np.array([.3, .55, .15]); red = ss(T[..., 0] - T[..., 1], .10, .22); skin = (1 - nl) * (1 - br); wide = gaussian_filter(l, 14); soft = np.stack([gaussian_filter(T[..., i], 5) for i in range(3)], 2); T = T + (soft - T) * (.85 * un * skin)[..., None]; T = T * (1 + (skin * (1 - .9 * un))[..., None] * (np.clip((l - wide) * 2.6, -.4, .35))[..., None]); T = T * (1 - skin[..., None]) + skin[..., None] * T * (np.array([.95, 1.0, .88]) * (1 - red[..., None]) + np.array([1.12, .84, .76]) * red[..., None]); T = np.clip(T * (1 - .45 * un[..., None] * skin[..., None]), 0, 1)
l = l * (1 - un) + gaussian_filter(l, 6) * un; hh = gaussian_filter(l, .8) * .7 + gaussian_filter(l, 3) * .7; gx, gy = np.gradient(hh, axis=1), np.gradient(hh, axis=0); K = 10.; nz = 1 / np.sqrt(1 + (gx * K) ** 2 + (gy * K) ** 2); rough = np.clip(skin * (.62 - .18 * ss(l, .3, .7)) + nl * .16 + br * (.55 - .3 * ss(l, .2, .6)), .05, 1)
Nm = np.stack([-gx * K * nz * .5 + .5, gy * K * nz * .5 + .5, rough], 2); pic = lambda q, name, Q: Image.fromarray((np.clip(q, 0, 1) * 255 + .5).astype('u1')).save('game/hand/' + name, quality=Q, method=6); pic(T, 'c.webp', 88); pic(Nm, 'n.webp', 82)

B, views, acc = b'', [], []
def put(a, typ, comp, mm=False, target=34962):
    global B
    a = np.ascontiguousarray(a); B += b'\0' * (-len(B) % 4); views.append({'buffer': 0, 'byteOffset': len(B), 'byteLength': a.nbytes, **({'target': target} if target else {})}); B += a.tobytes(); q = {'bufferView': len(views) - 1, 'componentType': comp, 'count': len(a), 'type': typ}
    if mm: q['min'], q['max'] = a.min(0).tolist(), a.max(0).tolist()
    acc.append(q); return len(acc) - 1
at = {'POSITION': put(V, 'VEC3', 5126, mm=True), 'NORMAL': put(N.astype('<f4'), 'VEC3', 5126), 'TEXCOORD_0': put(UV, 'VEC2', 5126), 'JOINTS_0': put(top[inv].astype('u1'), 'VEC4', 5121), 'WEIGHTS_0': put(tw[inv].astype('<f4'), 'VEC4', 5126), '_KIND': put(vx.astype('<f4'), 'VEC3', 5126)}
idx = put(F.astype('<u2').reshape(-1), 'SCALAR', 5123, target=34963); im = np.tile(np.eye(4), (len(BONES), 1, 1)); im[:, :3, 3] = -C; ib = put(im.transpose(0, 2, 1).reshape(-1, 16).astype('<f4'), 'MAT4', 5126, target=None); assert len(V) < 65536
nodes = [{'name': q[0], 'translation': [round(float(t), 5) for t in q[1]]} for q in BONES]; nodes[0]['children'] = list(range(1, len(BONES))); nodes[0]['extras'] = {'top': TOP.tolist(), 'axis': AX.tolist(), 'tips': [q[3] for q in FING]}; nodes.append({'name': 'BottledHand', 'mesh': 0, 'skin': 0}); B += b'\0' * (-len(B) % 4)
j = json.dumps({'asset': {'version': '2.0', 'generator': 'tools/hand/bake.py'}, 'extensionsUsed': ['EXT_texture_webp'], 'extensionsRequired': ['EXT_texture_webp'], 'scene': 0, 'scenes': [{'nodes': [0, len(BONES)]}], 'nodes': nodes, 'skins': [{'joints': list(range(len(BONES))), 'inverseBindMatrices': ib, 'skeleton': 0}], 'meshes': [{'primitives': [{'attributes': at, 'indices': idx, 'material': 0}]}],
    'materials': [{'doubleSided': True, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .6}}], 'textures': [{'extensions': {'EXT_texture_webp': {'source': 0}}}], 'images': [{'uri': 'c.webp', 'mimeType': 'image/webp'}], 'buffers': [{'byteLength': len(B)}], 'bufferViews': views, 'accessors': acc}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
open('game/hand/hand.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(B)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(B), b'BIN\0') + B)
