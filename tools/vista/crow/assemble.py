# assemble.py W out.glb: joints, weights, threads along the torn hems, and everything into one glTF file in metres. He stands on the origin and faces +Z.
import sys, json, struct, numpy as np
from scipy.spatial import cKDTree
W, OUT = sys.argv[1:3]; K = 1.12; O = np.array([.115, 0, .06]); R = np.random.default_rng(4); M = lambda p: (np.asarray(p, float) - O) * K
BONES = [('Root', -1, (.115, 0, .06)), ('Stake', 0, (.115, 0, .06)), ('Waist', 1, (-.07, 1.66, .06)), ('Head', 2, (.02, 2.18, .1)), ('Hat', 3, (.13, 2.44, .1)), ('Tip', 4, (.36, 2.78, .1)), ('ArmL', 2, (-.24, 2.22, .12)), ('BladeL', 6, (-.90, 2.55, .14)), ('ArmR', 2, (.20, 2.08, .12)), ('BladeR', 8, (1.16, 2.03, .15))]
ID = {b[0]: i for i, b in enumerate(BONES)}; C = np.array([M(b[2]) for b in BONES])
lo, hi, hd = np.load(W + '/low.npz'), np.load(W + '/hi.npz'), np.load(W + '/hard.npz'); V, F, LU, N = lo['V'].astype(float), lo['F'], lo['LU'], lo['N'].astype(float); d, i = cKDTree(hi['V']).query(V, k=3); q = 1 / (d + 1e-5); q /= q.sum(1, keepdims=True); w = (hi['W'][i] * q[..., None]).sum(1); cl = (hi['C'][i] * q[..., None]).sum(1); loose, hem = cl[:, 0].copy(), cl[:, 2].copy()
# the brim and the tip of the hat give a little as well
brim = np.hypot(V[:, 0] - .12, V[:, 2] - .10); hat = w[:, ID['Hat']] + w[:, ID['Tip']]; hem = np.maximum(hem * (1 - hat), hat * np.clip((brim - .26) / .24, 0, 1) ** 1.5 * .26 * (V[:, 1] < 2.66)); hem *= np.where(hat > .3, 1, np.maximum(.35, loose))
keyed, inv = np.unique(np.c_[F.ravel(), np.round(LU.reshape(-1, 2) * 1e5)], axis=0, return_inverse=True); inv = inv.ravel(); first = np.zeros(len(keyed), int); first[inv] = np.arange(len(inv)); vi = keyed[:, 0].astype(int); SV, SN, SU, Sw, Sl, Sh = V[vi], N[vi], LU.reshape(-1, 2)[first], w[vi], loose[vi], hem[vi]; SF = inv.reshape(-1, 3)
# threads: where the sheet turns over its own edge, sacking has come undone
fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12; E = {}
for t in range(len(F)):
    for k in range(3): a, b = F[t, k], F[t, (k + 1) % 3]; E.setdefault((min(a, b), max(a, b)), []).append((t, k))
rim = []
for (a, b), l in E.items():
    if len(l) == 2 and fn[l[0][0]] @ fn[l[1][0]] < .25:
        s = max(loose[a], hem[a] * 1.3, .9 * (hat[a] > .5 and brim[a] > .3))
        if s > .35: out = fn[l[0][0]] + fn[l[1][0]]; rim.append((a, b, l[0][0], l[0][1], *(out / (np.linalg.norm(out) + 1e-9)), np.linalg.norm(V[a] - V[b])))
rim = np.array(rim); pr = rim[:, 7] / rim[:, 7].sum(); TV, TF, TU, Tw, Tl, Th = [], [], [], [], [], []; nT = 620; base = len(SV)
for j in R.choice(len(rim), nT, p=pr):
    a, b, t, k = rim[j, :4].astype(int); x = R.random(); p = V[a] * (1 - x) + V[b] * x; o = rim[j, 4:7]; e = V[b] - V[a]; e /= np.linalg.norm(e) + 1e-9; L = R.uniform(.025, .075) * (1.8 if R.random() < .12 else 1); D = o + e * R.uniform(-.7, .7) + R.standard_normal(3) * .25; D /= np.linalg.norm(D); s = np.linspace(0, 1, 3)[:, None]; P = p - o * .004 + D * s * L + np.array([0, -1, 0]) * L * .5 * s ** 2 + e * np.sin(s * 3 + j) * L * .12; B = np.cross(D, R.standard_normal(3)); B /= np.linalg.norm(B); wd = .0042 * R.uniform(.7, 1.3) * 1.25 * np.array([1, .85, .35])[:, None]; n = np.cross(D, B); uv = LU[t, k]
    TV.append(np.stack([P - B * wd / 2, P + B * wd / 2], 1).reshape(-1, 3)); TU.append(np.tile(uv, (6, 1)) + np.repeat(s, 2, 0) * .0004); Tw.append(np.tile(w[a], (6, 1))); Tl.append(np.full(6, loose[a])); Th.append(hem[a] + np.repeat(s[:, 0], 2) * .55); q = np.arange(2) * 2 + base; TF.append(np.vstack([np.c_[q, q + 1, q + 3], np.c_[q, q + 3, q + 2]])); base += 6
SN = np.vstack([SN, np.repeat([v / np.linalg.norm(v) for v in [np.cross(x[2] - x[0], x[1] - x[0]) for x in TV]], 6, 0)]); SV = np.vstack([SV, *TV]); SU = np.vstack([SU, *TU]); Sw = np.vstack([Sw, *Tw]); Sl = np.r_[Sl, *Tl]; Sh = np.r_[Sh, *Th]; SF = np.vstack([SF, *TF])
def four(w): t = np.argsort(-w, 1)[:, :4]; x = np.take_along_axis(w, t, 1); x[x < .01] = 0; x /= x.sum(1, keepdims=True); x = np.round(x * 255); x[:, 0] += 255 - x.sum(1); return np.where(x > 0, t, 0).astype('u1'), x.astype('u1')
def faceted(V, F, ang=48):  # soft where the shape is soft, hard at the forged edges
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); u = fn / (np.linalg.norm(fn, axis=1, keepdims=True) + 1e-15); _, wl = np.unique(np.round(V, 5), axis=0, return_inverse=True); wl = wl.ravel(); at = [[] for _ in range(wl.max() + 1)]; [at[wl[F[t, k]]].append(t) for t in range(len(F)) for k in range(3)]; c = np.cos(np.radians(ang)); N = np.zeros((len(F), 3, 3))
    for t in range(len(F)):
        for k in range(3): l = at[wl[F[t, k]]]; m = u[l] @ u[t] > c; N[t, k] = fn[l][m].sum(0)
    N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-15; _, first, inv = np.unique(np.c_[F.ravel(), np.round(N.reshape(-1, 3), 2)], axis=0, return_index=True, return_inverse=True); return F.ravel()[first], N.reshape(-1, 3)[first], inv.reshape(-1, 3)
B = b''; views, acc, meshes, nodes = [], [], [], []
def view(b, target=None): global B; B += b'\0' * (-len(B) % 4); views.append({'buffer': 0, 'byteOffset': len(B), 'byteLength': len(b), **({'target': target} if target else {})}); B += b; return len(views) - 1
def put(a, typ, comp, norm=False, mm=False, target=34962):
    a = np.ascontiguousarray(a); q = {'bufferView': view(a.tobytes(), target), 'componentType': comp, 'count': a.size if typ == 'SCALAR' else len(a), 'type': typ}
    if norm: q['normalized'] = True
    if mm: q['min'], q['max'] = a.min(0).tolist(), a.max(0).tolist()
    acc.append(q); return len(acc) - 1
MAT = {'sack': 0, 'wood': 1, 'iron': 2}
def unit(N): return (N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)).astype('<f4')
def prim(V, N, U, F, mat, skin=None, uv1=None, col=None):
    N = unit(N); N[np.linalg.norm(N, axis=1) < .5] = [0, 1, 0]; A = {'POSITION': put(V.astype('<f4'), 'VEC3', 5126, mm=True), 'NORMAL': put(N, 'VEC3', 5126), 'TEXCOORD_0': put(U.astype('<f4'), 'VEC2', 5126)}
    if skin: A['JOINTS_0'] = put(skin[0], 'VEC4', 5121); A['WEIGHTS_0'] = put(skin[1], 'VEC4', 5121, norm=True)
    if uv1 is not None: A['TEXCOORD_1'] = put(uv1.astype('<f4'), 'VEC2', 5126)
    if col is not None: A['COLOR_0'] = put(np.c_[np.repeat(np.round(np.clip(col, 0, 1) * 255)[:, None], 3, 1), np.full(len(col), 255)].astype('u1'), 'VEC4', 5121, norm=True)
    F = F.reshape(-1); return {'attributes': A, 'indices': put(F.astype('<u2') if len(V) < 65536 else F.astype('<u4'), 'SCALAR', 5123 if len(V) < 65536 else 5125, target=34963), 'material': MAT[mat]}
for i, b in enumerate(BONES): nodes.append({'name': b[0], 'translation': [round(float(x), 6) for x in (C[i] - C[b[1]] if b[1] >= 0 else C[i])]})
def child(p, n): nodes.append(n); nodes[p].setdefault('children', []).append(len(nodes) - 1); return len(nodes) - 1
for i, b in enumerate(BONES):
    if b[1] >= 0: nodes[b[1]].setdefault('children', []).append(i)
for n, b, p in (('eyes', 'Hat', (.12, 2.45, .47)), ('eye_left', 'Hat', (.285, 2.42, .42)), ('eye_right', 'Hat', (-.045, 2.52, .42)), ('blade_tip_left', 'BladeR', (1.302, .56, .152)), ('blade_tip_right', 'BladeL', (-1.553, 1.41, .15)), ('blade_mid_left', 'BladeR', (1.47, 1.30, .152)), ('blade_mid_right', 'BladeL', (-1.50, 1.93, .15)), ('chest', 'Waist', (.0, 1.98, .16)), ('perch_left', 'ArmR', (.80, 2.05, .135)), ('perch_right', 'ArmL', (-.60, 2.40, .13)), ('foot', 'Stake', (.115, 0, .06))): child(ID[b], {'name': n, 'translation': [round(float(x), 6) for x in M(p) - C[ID[b]]]})
# the hard parts hang stiff on their joints
tri = 0
for nm in hd['names']:
    nm = str(nm); bone = str(hd[nm + '_B']); mat = nm.split('_')[1]; P, F2, U = hd[nm + '_V'], hd[nm + '_F'], hd[nm + '_U']; vi, n, f = faceted(P, F2, 85 if nm.startswith('rope') else 48); ao = np.clip(lo['ao_' + nm][vi], 0, 1); meshes.append({'name': 'scythecrow_' + nm, 'primitives': [prim(M(P[vi]) - C[ID[bone]], n, U[vi], f, mat, col=.30 + .70 * ao ** .9)]}); child(ID[bone], {'name': 'scythecrow_' + nm, 'mesh': len(meshes) - 1}); tri += len(f); print(nm, len(vi), 'points')
sw = np.zeros((len(hd['straw_V']), 10)); sw[np.arange(len(sw)), [ID[str(b)] for b in hd['straw_B']]] = 1; Ps, Fs = hd['straw_V'], hd['straw_F']; ns = np.zeros_like(Ps); q = np.cross(Ps[Fs[:, 1]] - Ps[Fs[:, 0]], Ps[Fs[:, 2]] - Ps[Fs[:, 0]]); [np.add.at(ns, Fs[:, i], q) for i in range(3)]; g = hd['straw_G']; stake = hd['straw_B'] == 'Stake'
meshes.append({'name': 'scythecrow_cloth', 'primitives': [prim(M(SV), SN, SU, SF, 'sack', four(Sw), np.c_[Sl, Sh]), prim(M(Ps), ns, hd['straw_U'], Fs, 'wood', four(sw), np.c_[0 * g, g * np.where(stake, .7, 1)])]}); nodes.append({'name': 'scythecrow_cloth', 'mesh': len(meshes) - 1, 'skin': 0}); body = len(nodes) - 1
im = np.tile(np.eye(4), (10, 1, 1)); im[:, :3, 3] = -C; ib = put(im.transpose(0, 2, 1).reshape(-1, 16).astype('<f4'), 'MAT4', 5126, target=None)
images = []; textures = []
def tex(n): images.append({'name': n, 'mimeType': 'image/webp', 'bufferView': view(open(f'{W}/{n}.webp', 'rb').read())}); textures.append({'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': len(images) - 1}}}); return {'index': len(textures) - 1}
mats = []
for m in MAT: o = tex(m + '_o'); mats.append({'name': 'scythecrow_' + m, 'doubleSided': m != 'iron', 'alphaMode': 'MASK', 'alphaCutoff': 0, 'pbrMetallicRoughness': {'baseColorTexture': tex(m + '_c'), 'metallicRoughnessTexture': o}, 'normalTexture': tex(m + '_n'), 'occlusionTexture': o, **({'emissiveTexture': tex(m + '_e'), 'emissiveFactor': [1, 1, 1] if m == 'sack' else [0, 0, 0]} if m != 'wood' else {})})
info = {'height': 3.1, 'radius': .42, 'scale': K, 'waist': [round(float(x), 5) for x in C[2]], 'perch': {'left': [0, 1, 0], 'right': [0, 1, 0]}}
B += b'\0' * (-len(B) % 4); j = json.dumps({'asset': {'version': '2.0', 'generator': 'Project Blessed, tools/vista/crow', 'copyright': 'Project Blessed. The Scythecrow, made by the studio. Scans: Poly Haven, CC0'}, 'extensionsUsed': ['EXT_texture_webp'], 'extensionsRequired': ['EXT_texture_webp'], 'scene': 0, 'scenes': [{'name': 'scythecrow', 'nodes': [0, body]}], 'nodes': [{**n, **({'extras': {'scythecrow': info}} if i == 0 else {})} for i, n in enumerate(nodes)], 'skins': [{'name': 'scythecrow', 'joints': list(range(10)), 'inverseBindMatrices': ib, 'skeleton': 0}], 'meshes': meshes, 'materials': mats, 'textures': textures, 'images': images, 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}], 'buffers': [{'byteLength': len(B)}], 'bufferViews': views, 'accessors': acc}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
open(OUT, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(B)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(B), b'BIN\0') + B); print('cloth', len(SV), 'points', len(SF), 'triangles; straw', len(Ps), len(Fs), '; stiff', tri, 'triangles;', round((28 + len(j) + len(B)) / 1e6, 2), 'MB')
