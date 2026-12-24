# pack.py: turns game/last-door/Last-Door-Animated.glb into what js/door.js loads: door.json (bones, clips, geometry by texture) and small webp textures.
# Run from the repository root: python3 tools/last-door/pack.py
import base64, json, struct, io, sys, numpy as np
from PIL import Image
D = 'game/last-door/'
b = open(D + 'Last-Door-Animated.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); B0 = 20 + n + 8
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t = np.dtype(CT[a['componentType']]); c = NC[a['type']]; o = B0 + v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0)
    x = np.frombuffer(b, t, a['count'] * c, o).reshape(-1, c) if st in (0, t.itemsize * c) else np.stack([np.frombuffer(b, t, c, o + k * st) for k in range(a['count'])])
    return x.astype(np.float32) / np.iinfo(t).max if a.get('normalized') else x
N = J['nodes']; id = {x['name']: i for i, x in enumerate(N)}; par = {c: i for i, x in enumerate(N) for c in x.get('children', [])}
# bones: every joint of the skin, both leaves and whatever stands still on the casing. The one 'Feet' joint becomes two, so he can walk
sk = J['skins'][0]; IB = acc(sk['inverseBindMatrices']); names, inv = [], []
def bone(name, m=None):
    names.append(name); inv.append(np.eye(4, dtype=np.float32).T.reshape(16) if m is None else m); return len(names) - 1
JT = [bone(N[j]['name'], IB[k]) for k, j in enumerate(sk['joints'])]; FEET = JT[[N[j]['name'] for j in sk['joints']].index('Feet')]; names[FEET] = 'Feet_W'; FE = bone('Feet_E', IB[[N[j]['name'] for j in sk['joints']].index('Feet')])
srgb = lambda v: np.where(v <= .0031308, v * 12.92, 1.055 * np.maximum(v, 1e-9) ** (1 / 2.4) - .055)
SKIP = {'Threshold', 'Sanctuary_glow', 'FX_Focus', 'Golden_haze', 'Sill_reflection', 'Latch_light', 'FX_Judgement'}; G = {}; mouth = None
for ni, nd in enumerate(N):
    if 'mesh' not in nd: continue
    nm = nd['name']
    if nm == 'Threshold': p = J['meshes'][nd['mesh']]['primitives'][0]; mouth = (acc(p['attributes']['POSITION']), acc(p['attributes']['TEXCOORD_0']), acc(p['indices']).ravel())
    if nm in SKIP or nm.startswith('FX_'): continue
    rigid = None if 'skin' in nd else bone('=' + nm)
    for p in J['meshes'][nd['mesh']]['primitives']:
        m = J['materials'][p['material']]; mn = m['name']; pb = m['pbrMetallicRoughness']
        if mn.endswith('light under oak'): continue
        A = p['attributes']; P = acc(A['POSITION']); k = len(P); I = acc(p['indices']).ravel().astype(np.int64); f = np.array(pb.get('baseColorFactor', [1, 1, 1, 1])[:3], np.float32)[None].repeat(k, 0)
        if 'COLOR_0' in A: f = f * acc(A['COLOR_0'])[:, :3]
        em = m.get('emissiveFactor', [0, 0, 0]) if 'emissiveTexture' not in m else [0, 0, 0]; glow = max(em)
        if glow > .3: f = np.array(em, np.float32)[None].repeat(k, 0) # these burn by themselves
        t = pb.get('baseColorTexture', {}).get('index', -1) if glow <= .3 else -1; uv = acc(A['TEXCOORD_0']) if 'TEXCOORD_0' in A else np.zeros((k, 2), np.float32)
        if rigid is None: S = np.array(JT)[acc(A['JOINTS_0']).astype(int)]; W = acc(A['WEIGHTS_0']); W = W / W.sum(1, keepdims=True); S = np.where((S == FEET) & (P[:, :1] > 0), FE, S)
        else: S = np.zeros((k, 4), int); S[:, 0] = rigid; W = np.zeros((k, 4)); W[:, 0] = 1
        line = .52 if nm.endswith('_leaf') else .36 if rigid is None else .40 if 'oak' in nm else .46
        if pb.get('metallicFactor', 1) > .4: line += .05
        prop = np.array([pb.get('roughnessFactor', 1), pb.get('metallicFactor', 1), min(1, glow), line])[None].repeat(k, 0)
        q = lambda x, s, t: np.clip(np.round(x * s), np.iinfo(t).min, np.iinfo(t).max).astype(t)
        assert abs(P).max() < 4 and abs(uv).max() < 8, (nm, abs(P).max(), abs(uv).max())
        w8 = np.round(W * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
        rec = np.concatenate([q(P, 8191, np.int16).view(np.uint8).reshape(k, -1), q(uv, 4095, np.int16).view(np.uint8).reshape(k, -1), q(acc(A['NORMAL']), 127, np.int8).view(np.uint8).reshape(k, -1), q(srgb(f), 255, np.uint8), q(prop, 255, np.uint8), S.astype(np.uint8), w8.clip(0, 255).astype(np.uint8)], 1)
        g = G.setdefault(t, [[], [], 0]); g[0].append(rec); g[1].append(I + g[2]); g[2] += k
out, groups = [], []; off = 0
def put(a):
    global off
    r = a.tobytes(); r += b'\0' * (-len(r) % 4); out.append(r); o = off; off += len(r); return o
tot = 0
for t, (R, I, _) in sorted(G.items()):
    R = np.concatenate(R); I = np.concatenate(I); u, ix = np.unique(R, axis=0, return_inverse=True); I = ix.ravel()[I].reshape(-1, 3); I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
    # vertices in the order they are first used
    _, first = np.unique(I.ravel(), return_index=True); order = I.ravel()[np.sort(first)]; back = np.zeros(len(u), int); back[order] = np.arange(len(order)); u = u[order]; I = back[I]; k = len(u); tot += len(I); c = [0, 6, 10, 13, 16, 20, 24, 28]
    w = np.uint16 if k < 65536 else np.uint32; pad = lambda a: np.concatenate([a, np.zeros((k, 1), np.uint8)], 1)
    groups.append(dict(t=t, n=k, i=len(I) * 3, big=k >= 65536, p=put(np.concatenate([u[:, 0:6], np.zeros((k, 2), np.uint8)], 1)), uv=put(u[:, 6:10]), nm=put(pad(u[:, 10:13])), c=put(pad(u[:, 13:16])), k=put(u[:, 16:20]), s=put(u[:, 20:24]), w=put(u[:, 24:28]), ix=put(I.astype(w))))
# clips at 30 frames a second: position, turn and size of every moving node
ST = lambda i, k, d: np.array(N[i].get(k) or d, np.float32); nodes = [];
for nm in names:
    r = nm.lstrip('=').replace('Feet_W', 'Feet').replace('Feet_E', 'Feet')
    for a in ([r] if r in ('Feet',) else [r]):
        if a not in nodes: nodes.append(a)
nodes += [x for x in ('Inner_sanctum', 'FX_Judgement', 'Latch_light', 'Threshold') if x not in nodes]
def up(i, L):
    if i in par: up(par[i], L)
    L.append(i)
clips = {}
for a in J['animations']:
    ch = {}; T = 0
    for c in a['channels']:
        s = a['samplers'][c['sampler']]; x = acc(s['input']).ravel(); ch[(c['target']['node'], c['target']['path'])] = (x, acc(s['output'])); T = max(T, x[-1])
    F = int(round(T * 30)) + 1; tm = np.minimum(np.arange(F) / 30, T); Z = np.zeros((F, len(nodes), 10), np.float32)
    for k, nm in enumerate(nodes):
        i = id[nm]
        for path, o, d in (('translation', 0, [0, 0, 0]), ('rotation', 3, [0, 0, 0, 1]), ('scale', 7, [1, 1, 1])):
            w = len(d)
            if (i, path) in ch:
                x, y = ch[(i, path)]
                if path == 'rotation':
                    y = y.copy()
                    for e in range(1, len(y)):
                        if (y[e] * y[e - 1]).sum() < 0: y[e] *= -1
                v = np.stack([np.interp(tm, x, y[:, e]) for e in range(w)], 1)
                if path == 'rotation': v /= np.linalg.norm(v, axis=1, keepdims=True)
            else: v = ST(i, path, d)[None].repeat(F, 0)
            Z[:, k, o:o + w] = v
    s = np.array([4096] * 3 + [32767] * 4 + [4096] * 3); clips[a['name']] = dict(f=F, len=float(T), o=put(np.clip(np.round(Z * s), -32767, 32767).astype(np.int16)))
mo = dict(n=len(mouth[0]), i=len(mouth[2]), p=put(mouth[0].astype(np.float32)), uv=put(mouth[1].astype(np.float32)), ix=put(mouth[2].astype(np.uint16)))
H = json.dumps(dict(bones=names, inv=[[round(float(x), 6) for x in m] for m in inv], nodes=nodes, par=[nodes.index(N[par[id[x]]]['name']) if id[x] in par and N[par[id[x]]]['name'] in nodes else -1 for x in nodes], groups=groups, clips=clips, mouth=mo), separators=(',', ':')).encode(); H += b' ' * (-len(H) % 4)
json.dump(base64.b64encode(struct.pack('<I', len(H)) + H + b''.join(out)).decode(), open(D + 'door.json', 'w'))
for i, size in ((0, 1024), (1, 1024), (4, 1024), (6, 512), (8, 512), (9, 512), (10, 512)):
    v = J['bufferViews'][J['images'][i]['bufferView']]; o = B0 + v.get('byteOffset', 0); im = Image.open(io.BytesIO(b[o:o + v['byteLength']])).convert('RGB'); k = size / max(im.size); im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS) if k < 1 else im; im.save(f'{D}t{i}.webp', quality=88 if i != 1 else 80, method=6)
print('triangles', tot, 'vertices', sum(g['n'] for g in groups), 'groups', [(g['t'], g['n']) for g in groups], 'bones', len(names), 'nodes', nodes)
