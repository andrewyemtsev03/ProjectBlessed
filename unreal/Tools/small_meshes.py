"""Hand-made little meshes that nobody else delivers: the traveller's hooded cloak, candle flames, the lantern's warm glass, chains (via blockout.py). small_meshes.py cloak flames glass -> Source/blockout/*.fbx"""
import json, os, sys, numpy as np; import glb2fbx as X
OUT = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/../Source/blockout').replace('\\', '/'); PROPS = 'A:/ProjectBlessed/ProjectBlessed.crew/mila-i9sk/unreal/Source/shrine/props'
if os.path.isdir(OUT + '/../shrine/props'): PROPS = os.path.normpath(OUT + '/../shrine/props').replace('\\', '/')
def grid_faces(n, m, wrap=False): i = np.arange(n - 1)[:, None]; j = np.arange(m if wrap else m - 1); q = lambda a, b: (a * m + b % m).ravel(); return np.r_[np.c_[q(i, j), q(i + 1, j), q(i, j + 1)], np.c_[q(i, j + 1), q(i + 1, j), q(i + 1, j + 1)]]
def normals(V, F):
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V); [np.add.at(N, F[:, k], n) for k in range(3)]; return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
def out(name, parts):
    """parts: (material, V, F, UV, UV1, colour) in glTF metres"""
    V = []; N = []; U = []; U1 = []; C = []; F = []; M = []; b = 0
    for k, (m, v, f, u, u1, c) in enumerate(parts): V.append(v); N.append(normals(v, f)); U.append(u); U1.append(u1); C.append(np.c_[c, np.ones(len(v))]); F.append(f + b); M.append(np.full(len(f), k)); b += len(v)
    V, N, U, U1, C, F, M = map(np.concatenate, (V, N, U, U1, C, F, M)); X.write(f'{OUT}/{name}.fbx', 'mesh', V[:, [0, 2, 1]] * [100., -100., 100.], N[:, [0, 2, 1]] * [1., -1., 1.], U, U1 * [1., -1.] + [0., 1.], C, F.astype(np.int64), M, [p[0] for p in parts]); print(name, len(F), 'tris', V.min(0).round(2), V.max(0).round(2))
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def cloth(n, m, top, hem, slit, prof, folds, depth, back, seed, tatter):
    """a hanging garment: rows from the shoulders to the hem, columns round the body from the front opening to the front opening. phi 0 = front (+Z)"""
    rng = np.random.default_rng(seed); t = np.linspace(0, 1, n)[:, None]; f = np.linspace(-1, 1, m)[None]; sl = np.radians(slit[0] + (slit[1] - slit[0]) * t); phi = np.pi + f * (np.pi - sl)
    r = lambda k: np.interp(t, prof[0], prof[k]); a = rng.random(6) * 6.28; q = np.linspace(0, 6.28, m)[None]
    w = ss(.10, .75, t); fold = sum(c * np.sin(k * q + a[i] + .8 * np.sin(q * 2 + a[(i + 2) % 6]) + t * (i - 1) * .6) for i, (k, c) in enumerate(folds)) * depth * (w + .05)
    h = top + (hem - top) * t; tear = (np.interp(q, np.linspace(0, 6.28, 90), rng.random(90) ** 2) * tatter + .03 * np.sin(q * 5 + 1)) * ss(.75, 1, t); y = h + tear
    x = np.sin(phi) * (r(1) + fold); z = np.cos(phi) * (r(2) + fold) - back * t ** 1.8 * (.4 + .6 * np.maximum(0, -np.cos(phi))) + r(3)
    V = np.stack([x, y + 0 * x, z], -1).reshape(-1, 3); u = np.stack([np.broadcast_to(q / 6.28 * 3, x.shape), np.broadcast_to(t * 1.6, x.shape)], -1).reshape(-1, 2); u1 = np.stack([np.broadcast_to(t ** 1.25, x.shape), np.broadcast_to(q / 6.28, x.shape)], -1).reshape(-1, 2)
    shade = (.72 + .28 * np.clip(.5 + fold / (depth + 1e-6) * .5, 0, 1)) * (1 - .25 * t * 0) * (.8 + .2 * np.interp(q, np.linspace(0, 6.28, 40), rng.random(40))); c = np.repeat(shade.reshape(-1, 1), 3, 1); return V, grid_faces(n, m), u, u1, c
def cloak():
    P = [0, .10, .22, .5, 1]
    robe = cloth(170, 260, 1.505, .16, (5, 13), (P, [.105, .215, .245, .270, .335], [.095, .135, .165, .215, .300], [-.015, -.01, -.01, -.02, -.05]), ((7, .5), (11, .45), (17, .25), (29, .10)), .052, .16, 3, .20)
    P2 = [0, .22, .5, 1]
    cape = cloth(80, 220, 1.555, 1.10, (12, 26), (P2, [.090, .225, .262, .290], [.090, .150, .185, .215], [-.012, -.01, -.01, -.02]), ((6, .5), (10, .4), (23, .18)), .030, .05, 5, .09)
    out('SM_Cloak', [('cloak', *robe), ('cloak_top', *cape)])
    # hood: a deep cowl, open to the front, its point falls back
    n, m = 90, 150; t = np.linspace(0, 1, n)[:, None]; f = np.linspace(-1, 1, m)[None]; a = f * np.radians(128); rng = np.random.default_rng(9)
    # t: from the rim round the face (front) to the back of the head; a: round the rim, 0 = top
    zc = .135 - t * .31; R = np.interp(t, [0, .10, .35, .58, .74, .86, .94, .98, 1], [.142, .149, .157, .152, .132, .098, .060, .030, .002]); drop = -.075 * t ** 2.4; sag = (.0085 * np.sin(a * 4 + t * 5) + .0045 * np.sin(a * 9 - t * 7 + 1)) * (R / .15) ** 1.5
    x = np.sin(a) * (R * .93 + sag); y = np.cos(a) * (R * 1.10 + sag) + drop + .022 * np.exp(-(a / .5) ** 2) * (1 - t); z = zc + 0 * a + .02 * np.cos(a * 2); low = ss(.5, -.2, np.cos(a)); x = x * (1 + .10 * low); y = y - .035 * low
    V = np.stack([x, y, z + 0 * x], -1).reshape(-1, 3); q = (f + 1) / 2; u = np.stack([np.broadcast_to(q * 1.2, x.shape), np.broadcast_to(t, x.shape)], -1).reshape(-1, 2); u1 = np.zeros((n * m, 2)); c = np.repeat((.78 + .22 * np.clip(.5 + np.broadcast_to(sag, x.shape) * 40, 0, 1)).reshape(-1, 1), 3, 1)
    neck = cloth(40, 150, .03, -.20, (6, 30), ([0, .35, .7, 1], [.128, .140, .175, .215], [.120, .128, .150, .165], [0, -.005, -.01, -.015]), ((5, .5), (9, .4)), .018, .02, 12, .01); nv = neck[0] + [0, -.10, -.01]
    out('SM_Hood', [('cloak', V, grid_faces(n, m)[:, [0, 2, 1]], u, u1, c), ('cloak', nv, neck[1], neck[2], neck[3] * 0, neck[4])])
def sleeves():
    """the torch arm: tube from the shoulder to the elbow, and a forearm with a wide torn cuff. Local up = along the arm"""
    for name, L, R, sag, tat, sd in (('SM_SleeveUpper', .31, ([0, .15, .6, 1], [.060, .085, .082, .088]), .02, .0, 4), ('SM_SleeveLower', .245, ([0, .2, .6, 1], [.082, .080, .098, .128]), .05, .05, 8)):
        n, m = 60, 110; t = np.linspace(0, 1, n)[:, None]; q = np.linspace(0, 2 * np.pi, m, endpoint=False)[None]; rng = np.random.default_rng(sd); e = np.interp(q, np.linspace(0, 6.283, 40), np.r_[rng.random(39), 0]); e = np.where(q > 6.1, e * 0 + e[:, :1], e)
        f = .009 * np.sin(q * 3 + t * 7 + 1) + .006 * np.sin(q * 7 - t * 5) * (.4 + t) + .006 * np.sin(t * 34 + np.sin(q * 2) * 2) * (1 - t); r = np.interp(t, *R) + f; x = r * np.cos(q); z = r * np.sin(q); y = t * L + 0 * q - e * tat * ss(.7, 1, t)
        V = np.stack([x, y, z], -1).reshape(-1, 3); u = np.stack([np.broadcast_to(q / 6.283, x.shape), np.broadcast_to(t * .5, x.shape)], -1).reshape(-1, 2); c = np.repeat((.75 + .25 * np.clip(.5 + f / .03, 0, 1)).reshape(-1, 1), 3, 1); out(name, [('cloak', V, grid_faces(n, m, True), u, u * 0, c)])
def drop(c, r, h, n=22, m=14):
    """one candle flame: a drop that starts at c. UV1.x = height 0..1, UV1.y = own phase"""
    t = np.linspace(0, 1, n)[:, None]; a = np.linspace(0, 2 * np.pi, m, endpoint=False)[None]; R = r * np.sin(np.pi * np.clip(t, 0, 1) ** .62) ** .8 * (1 - .35 * t) + 1e-4; V = np.stack([R * np.cos(a), t * h + 0 * a, R * np.sin(a)], -1).reshape(-1, 3) + c
    return V, grid_faces(n, m, True)[:, [0, 2, 1]], np.broadcast_to(t, (n, m))
def flames():
    for k in ('candles_a', 'candles_b', 'candles_c', 'lantern'):
        J = json.load(open(f'{PROPS}/{k}.json'))['flames']; big = 1.7 if k == 'lantern' else 1.45; P = []; b = 0; V = []; F = []; U1 = []
        for i, f in enumerate(J): h = f['flameHeight'] * big; v, g, t = drop(np.array(f['pos']) + (0, -.004, 0), h * .20, h); V.append(v); F.append(g + b); b += len(v); U1.append(np.stack([t.ravel(), np.full(t.size, (i * .618 + .13) % 1)], -1))
        V, F, U1 = map(np.concatenate, (V, F, U1)); name = 'SM_Flames_' + k.split('_')[-1].capitalize(); out(name, [('flame', V, F, U1, U1, np.ones((len(V), 3)))])
def glass():
    j, b = X.load(f'{PROPS}/lantern.glb'); X.conv(f'{PROPS}/lantern.glb', f'{OUT}/SM_LanternGlass.fbx', keep=lambda n: 'glass' in n)
if __name__ == '__main__':
    for k in sys.argv[1:]: globals()[k]()
