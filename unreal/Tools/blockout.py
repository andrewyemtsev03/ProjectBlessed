"""Blockout meshes of the shrine as GLB (metres, Y up, origin = centre of the bridge deck).
Usage: blockout.py <piece> ; pieces: see PIECES at the bottom. Output: unreal/Source/blockout/"""
import json, os, struct, sys, numpy as np
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import layout as L
OUT = os.path.normpath(HERE + '/../Source/blockout')
ss = L.ss

# ---------- output
def glb(name, parts):
    """parts: list of (material, V, N, F)"""
    buf = b''; views = []; acc = []; prims = []; mats = []
    def add(a, target, ctype, typ, mm=False):
        nonlocal buf
        b = a.tobytes(); b += b'\0' * (-len(b) % 4)
        views.append(dict(buffer=0, byteOffset=len(buf), byteLength=len(b), target=target)); buf += b
        d = dict(bufferView=len(views) - 1, componentType=ctype, count=len(a), type=typ)
        if mm: d.update(min=a.min(0).tolist(), max=a.max(0).tolist())
        acc.append(d); return len(acc) - 1
    tris = 0
    for m, V, N, F in parts:
        V = V.astype('<f4'); N = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); F = F.astype('<u4'); tris += len(F)
        uv = np.stack([V[:, 0] + V[:, 1] * .37, V[:, 2] + V[:, 1] * .61], -1).astype('<f4') * .5
        prims.append(dict(attributes=dict(POSITION=add(V, 34962, 5126, 'VEC3', True), NORMAL=add(N.astype('<f4'), 34962, 5126, 'VEC3'), TEXCOORD_0=add(uv, 34962, 5126, 'VEC2')), indices=add(F.reshape(-1), 34963, 5125, 'SCALAR'), material=len(mats)))
        mats.append(dict(name=m))
    j = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, name=name)], meshes=[dict(name=name, primitives=prims)], materials=mats, buffers=[dict(byteLength=len(buf))], bufferViews=views, accessors=acc)
    js = json.dumps(j).encode(); js += b' ' * (-len(js) % 4)
    os.makedirs(OUT, exist_ok=True)
    with open(f'{OUT}/{name}.glb', 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(buf))); f.write(struct.pack('<II', len(js), 0x4E4F534A) + js); f.write(struct.pack('<II', len(buf), 0x4E4942) + buf)
    print(name, tris, 'tris', round(len(buf) / 1e6, 1), 'MB', [m['name'] for m in mats])

# ---------- noise
_R = np.random.default_rng(7).random((64, 64, 64)).astype(np.float32)
def noise(P, seed=0):
    return map_coordinates(_R, ((P + seed * 17.31) % 64).T, order=1, mode='grid-wrap') * 2 - 1
def fbm(P, f, octv=4, seed=0, gain=.5):
    r = 0; a = 1; t = 0
    for i in range(octv): r = r + a * noise(P * f * 2 ** i, seed + i * 3); t += a; a *= gain
    return r / t
_c, _s = np.cos(.38), np.sin(.38)
BED = np.array([[_c, _s, 0], [-_s, _c, 0], [0, 0, 1]])   # the rock's bedding leans
def facets(P, cell, seed, squash=(1, .62, 1)):
    """fractured rock: every cell is a block with its own offset and tilt"""
    Q = (P @ BED.T) * np.array(squash) / cell
    rng = np.random.default_rng(seed); lo = np.floor(Q.min(0)).astype(int) - 1; hi = np.ceil(Q.max(0)).astype(int) + 2
    g = np.stack(np.meshgrid(*[np.arange(a, b) for a, b in zip(lo, hi)], indexing='ij'), -1).reshape(-1, 3)
    C = g + rng.random(g.shape) * .95; off = rng.random(len(C)) - .5; tilt = rng.normal(0, .42, C.shape)
    _, i = cKDTree(C).query(Q, workers=4)
    return np.clip(off[i] + ((Q - C[i]) * tilt[i]).sum(1), -.8, .8)

# ---------- volumes
def smax(a, b, k): h = np.clip(.5 + .5 * (a - b) / k, 0, 1); return b + (a - b) * h + k * h * (1 - h)
def smin(a, b, k): return -smax(-a, -b, k)
def surf(d, lo, vox):
    V, F, N, _ = marching_cubes(d.astype(np.float32), 0.0, spacing=(vox,) * 3, gradient_direction='ascent')
    g = np.stack([map_coordinates(d, ((V + e * vox * .5) / vox).T, order=1, mode='nearest') - map_coordinates(d, ((V - e * vox * .5) / vox).T, order=1, mode='nearest') for e in np.eye(3)], -1)   # outward = growing distance
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    if (n * g[F[:, 0]]).sum() < 0: F = F[:, ::-1]
    if (N * g).sum() < 0: N = -N
    return V + np.array(lo), N, F
def grid(lo, hi, vox): return [np.arange(a, b, vox, dtype=np.float32) for a, b in zip(lo, hi)]

def terrain(side, lo, hi, vox):
    x, y, z = grid(lo, hi, vox); Z, X = np.meshgrid(z, x, indexing='ij')
    if side == 'shrine':
        D = L.polydist(L.SHRINE_OUT, X, Z); h, land, t, o = L.shrine_ground(X, Z)
        P = np.stack([X, Z], -1) - L.ALC; r = P @ L.R; f = P @ L.F
        cliff = 6.2 + 1.3 * np.sin(X * .5 + 1) + .35 * np.maximum(0, -Z - 9) + .25 * np.maximum(0, -X - 11)
        k = ss(-.35, -1.6, f); h = h * (1 - k) + cliff * k          # the mountain behind the alcove
        k = ss(-13.6, -16.5, X) * ss(3.5, -2, Z); h = h * (1 - k) + (1.6 + .5 * np.maximum(0, -Z - 1)) * k
        calm = np.minimum(ss(.05, 1.3, -land), 1); calm = np.where(f < -.5, 1, calm)
        stair = (o > -.3) & (o < L.STW + .35) & (t > L.ST0 - .9) & (t < L.ST1 + .5); calm = np.where(stair, .06, calm)
    else:
        D = L.polydist(L.PATH_OUT, X, Z); h, s, u = L.path_ground(X, Z); calm = ss(1.7, 3.4, np.abs(u)); h = h + .5 * calm * ss(3, 9, np.abs(u))
        h = np.minimum(h, 9)
    D = D.T[:, None]; h = h.T[:, None]; calm = np.maximum(calm.T[:, None], .05); Y = y[None, :, None]
    depth = np.maximum(0, h - Y); batter = .09 * depth + .0035 * depth ** 2 + .35 * np.sin(depth * .9 + D * .4) * ss(1, 4, depth)
    d = smax(-(D + batter), (Y - h) * .86, .5).astype(np.float32); d = np.broadcast_to(d, (len(x), len(y), len(z))).copy()
    if side == 'shrine':                                            # carve the alcove's seat
        r3 = r.T[:, None]; f3 = f.T[:, None]; box = np.maximum(np.maximum(np.abs(r3) - 2.12, np.abs(Y - 1.7) - 2.0), np.maximum(f3 - .4, -f3 - 2.45)); d = np.maximum(d, -box).astype(np.float32)
        seat = np.broadcast_to(ss(.9, .0, box), d.shape)
    i = np.nonzero(np.abs(d) < 1.7); P = np.stack([x[i[0]], y[i[1]], z[i[2]]], -1).astype(np.float64)
    w = np.broadcast_to(calm, d.shape)[i].astype(np.float64)
    if side == 'shrine': w = np.maximum(w * (1 - .9 * seat[i]), .03)
    warp = P + .35 * np.stack([fbm(P, .5, 2, 1), fbm(P, .5, 2, 5), fbm(P, .5, 2, 9)], -1)
    n = 1.05 * facets(warp, 3.1, 11) + .42 * facets(warp, 1.25, 12) + .17 * facets(P, .5, 13) + .16 * fbm(P, .7, 5, 3)
    top = ss(-.2, .5, (P[:, 1] - np.broadcast_to(h, d.shape)[i]) + .5)       # tops keep part of it: boulders under the snow
    d[i] += (n * w * (1 - .45 * top)).astype(np.float32)
    return surf(d, lo, vox)

def far():
    """canyon walls beyond the shrine, placed by hand as ridge lines (x, z, crest height)"""
    lo, hi, vox = (-75, -44, -130), (95, 34, -9), .55
    x, y, z = grid(lo, hi, vox); Z, X = np.meshgrid(z, x, indexing='ij')
    RIDGES = [[(9, -13, -13), (20, -17, -2), (34, -20, 9), (60, -24, 20)], [(7, -27, -17), (16, -30, -8), (30, -35, 6), (52, -42, 24)], [(13, -45, -14), (24, -50, 0), (42, -58, 16), (70, -66, 32)],
              [(-5, -48, -4), (-14, -52, 12), (-34, -58, 26)], [(4, -72, -14), (-8, -76, 6), (-28, -84, 24)], [(22, -78, -6), (36, -88, 14), (60, -100, 30)], [(6, -108, -2), (14, -118, 12), (30, -126, 22)]]
    h = np.full(X.shape, -60.0)
    for R in RIDGES:
        R = np.array(R, float)
        for a, b in zip(R[:-1], R[1:]):
            e = b - a; t = np.clip(((X - a[0]) * e[0] + (Z - a[1]) * e[1]) / (e[0] ** 2 + e[1] ** 2), 0, 1); dist = np.hypot(X - a[0] - e[0] * t, Z - a[1] - e[1] * t)
            h = np.maximum(h, a[2] + e[2] * t - 1.5 * dist - .012 * dist ** 2)
    G = np.stack([X.ravel(), 0 * X.ravel(), Z.ravel()], -1); h = h + 5 * fbm(G, .07, 4, 2).reshape(X.shape)
    d = np.broadcast_to(((y[None, :, None] - h.T[:, None]) * .55).astype(np.float32), (len(x), len(y), len(z))).copy()
    i = np.nonzero(np.abs(d) < 3.6); P = np.stack([x[i[0]], y[i[1]], z[i[2]]], -1).astype(float); warp = P + 1.2 * np.stack([fbm(P, .2, 2, 1), fbm(P, .2, 2, 5), fbm(P, .2, 2, 9)], -1)
    d[i] += (2.6 * facets(warp, 8, 21) + 1.15 * facets(warp, 3.2, 22) + .4 * facets(P, 1.5, 23)).astype(np.float32)
    return surf(d, lo, vox)

def peaks():
    """the horizon: hand-set summits (x, z, height, radius) over a floor that drowns in fog"""
    n = 560; S = 2400; a = np.linspace(-S, S, n); X, Z = np.meshgrid(a, a, indexing='ij')
    TOPS = [(420, -760, 210, 420), (640, -560, 150, 300), (180, -980, 150, 380), (900, -900, 330, 560), (1250, -420, 260, 520), (-260, -1150, 220, 480), (-700, -900, 280, 520), (1500, 300, 240, 560), (760, 240, 90, 300), (-1100, -300, 300, 600), (-900, 700, 260, 600), (300, 1100, 220, 560), (1300, 1200, 300, 700), (560, -1500, 420, 700), (-300, -1900, 380, 700)]
    h = np.full(X.shape, -190.0); G = np.stack([X.ravel(), 0 * X.ravel(), Z.ravel()], -1)
    w = np.stack([fbm(G, .004, 3, 1).reshape(X.shape), fbm(G, .004, 3, 6).reshape(X.shape)]) * 90
    for x, z, H, r in TOPS: dd = np.hypot(X + w[0] - x, Z + w[1] - z) / r; h = np.maximum(h, -190 + (H + 190) * np.clip(1 - dd, 0, 1) ** 1.25)
    rid = 0; amp = 1; f = .006
    for o in range(6): v = 1 - np.abs(noise(G * f + 3.1 * o, o)); rid = rid + amp * v ** 2; amp *= .5; f *= 2.05
    h = h + (rid.reshape(X.shape) - 1.0) * 75 * np.clip((h + 190) / 160, .1, 1)
    h = np.where(np.hypot(X, Z) < 150, np.minimum(h, -90), h)
    V = np.stack([X, h, Z], -1); N = np.cross(np.gradient(V, axis=1), np.gradient(V, axis=0)); N[N[..., 1] < 0] *= -1
    q = np.arange((n - 1) * n).reshape(n - 1, n)[:, :-1].ravel(); F = np.r_[np.c_[q, q + 1, q + n], np.c_[q + 1, q + n + 1, q + n]]
    return V.reshape(-1, 3), N.reshape(-1, 3), F

# ---------- masonry
_cache = {}
def _box(n):
    if n not in _cache:
        V = []; F = []
        for ax in range(3):
            for sg in (-1, 1):
                u, v = [k for k in range(3) if k != ax]; U, W = np.meshgrid(np.linspace(-1, 1, n[u] + 1), np.linspace(-1, 1, n[v] + 1), indexing='ij'); p = np.zeros(U.shape + (3,)); p[..., ax] = sg; p[..., u] = U; p[..., v] = W
                b = sum(len(a) for a in V); V.append(p.reshape(-1, 3)); m = n[v] + 1; q = (np.arange(n[u])[:, None] * m + np.arange(n[v])).ravel() + b
                f = np.r_[np.c_[q, q + m, q + 1], np.c_[q + 1, q + m, q + m + 1]]; F.append(f if (sg > 0) == (ax != 1) else f[:, ::-1])
        _cache[n] = np.concatenate(V), np.concatenate(F)
    return _cache[n]
_sid = 0
def stone(size, M=None, at=(0, 0, 0), res=.045, r=.035, wear=1.0, warp=None):
    """one hewn block, centred; M rotates, at moves; worn edges and hammered faces"""
    global _sid; _sid += 1; size = np.asarray(size, float); n = tuple(int(max(3, min(60, round(s / res)))) for s in size); V, F = _box(n); h = size / 2
    P = V * h; rr = min(r, h.min() * .8); rng = np.random.default_rng(_sid); Q = P + _sid * 3.7
    chip = np.clip(fbm(Q, 3.2, 2, 4) - .12, 0, 1); inner = np.clip(P, -(h - rr), h - rr); D = P - inner; ln = np.linalg.norm(D, axis=1, keepdims=True); N = D / np.maximum(ln, 1e-9)
    edge = np.clip((np.sort(np.abs(P) / h, axis=1)[:, 1] - .72) / .28, 0, 1)
    P = inner + N * rr + N * ((.007 * fbm(Q, 9, 3, 1) + .012 * fbm(Q, 1.6, 2, 2)) * wear - .06 * wear * chip * edge ** 2)[:, None]
    P = P * (1 + rng.normal(0, .006, 3)); 
    if warp: P = warp(P)
    if M is not None: P = P @ np.asarray(M).T
    return P + np.asarray(at), F
def yaw(v):
    """columns: along v (x,z), up, across; right-handed"""
    a = np.array([v[0], 0, v[1]]) / np.hypot(*v); u = np.array([0, 1., 0]); return np.stack([a, u, np.cross(a, u)], 1)
def tilt(rng, k=.012): a, b = rng.normal(0, k, 2); return np.array([[1, -a, 0], [a, 1, -b], [0, b, 1]])
def join(parts):
    V = []; F = []; b = 0
    for v, f in parts: V.append(v); F.append(f + b); b += len(v)
    V = np.concatenate(V); F = np.concatenate(F)
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, F[:, k], n)
    # weld normals of coincident box seams
    key = np.round(V * 4000).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); A = np.zeros((inv.max() + 1, 3)); np.add.at(A, inv.ravel(), N); return V, A[inv.ravel()], F
v3 = lambda xz, y: np.array([xz[0], y, xz[1]])

def paving():
    rng = np.random.default_rng(3); out = []
    a = yaw(L.R); f = -5.2                                        # courses run parallel to the alcove front
    P = np.array(L.LANDING); o = L.ALC
    f = .02
    while f < 9:
        d = rng.uniform(.72, 1.05); r = -7 - rng.random()
        while r < 9:
            w = rng.uniform(.75, 1.5); c = o + L.R * (r + w / 2) + L.F * (f + d / 2)
            cs = np.array([o + L.R * (r + w * i) + L.F * (f + d * j) for i in (.12, .88) for j in (.12, .88)])
            if (L.polydist(P, cs[:, 0], cs[:, 1]) > -.1).all():
                out.append(stone((w - .035, .24, d - .035), a @ tilt(rng), v3(c, -.12 + rng.normal(0, .011)), res=.04, r=.03))
            r += w
        f += d
    # inside the alcove
    for i in range(4):
        for j in range(2): out.append(stone((.72, .3, .95), a @ tilt(rng, .006), v3(o + L.R * (-1.08 + .72 * i) - L.F * (.55 + .97 * j), .02), res=.045))
    # stones that hold the rim where the landing breaks off
    for p, q in zip(L.LANDING, L.LANDING[1:] + L.LANDING[:1]):
        p, q = np.array(p), np.array(q); m = (p + q) / 2
        if (m - o) @ L.F < .3 or np.hypot(*(q - p)) < .5: continue
        n = max(1, int(np.hypot(*(q - p)) / .85)); e = (q - p) / n
        for i in range(n): out.append(stone((np.hypot(*e) - .03, .42, .5), yaw(e) @ tilt(rng, .02), v3(p + e * (i + .5), -.2 + rng.normal(0, .015)), res=.045, r=.05, wear=1.5))
    return join(out)

def stairs():
    rng = np.random.default_rng(5); out = []
    def row(c, t, run, width, y, k):
        a = yaw(np.array([-t[1], t[0]])); cuts = np.sort(np.r_[0, 1, rng.uniform(.28, .72, 1 if width < 2.5 else 2) if k % 3 else [.5]]); cuts = cuts[np.r_[True, np.diff(cuts) > .12]]; cuts[-1] = 1
        ax = np.array([-t[1], t[0]])
        for p, q in zip(cuts[:-1], cuts[1:]):
            w = (q - p) * width; out.append(stone((w - .02, .3, run + .16), a @ tilt(rng, .022), v3(c + ax * ((p + q) / 2 - .5) * width + t * rng.normal(0, .025), y - .15 + rng.normal(0, .012)), res=.04, r=.045, wear=1.7))
    for i in range(1, len(L.STEP_S)):
        s = (L.STEP_S[i - 1] + L.STEP_S[i]) / 2; c, t = L.path_at(s); row(c, t, L.STEP_S[i] - L.STEP_S[i - 1], 3.0 + rng.normal(0, .12), L.STEP_Y[i], i)
    c, t = L.path_at(.62); row(c, t, 1.2, 3.1, .0, 1)
    dt = (L.ST1 - L.ST0) / L.ST_N
    for i in range(L.ST_N): c = np.array(L.near(L.ST0 + dt * (i + .5), L.STW / 2)); row(c, L.A, dt, L.STW, -L.ST_DROP + L.ST_DROP * (i + 1) / L.ST_N - .02, i + 1)
    return join(out)

def bridge():
    rng = np.random.default_rng(9); out = []; a = yaw(L.A); M = lambda p: a @ np.asarray(p, float)
    x = -4.5
    while x < 4.45:                                                # deck
        d = min(rng.uniform(.7, 1.05), 4.5 - x); d = 4.5 - x if 4.5 - x - d < .4 else d; cut = np.sort(rng.uniform(-.85, .85, 2)); cut = [-1.32, min(cut[0], -.25), max(cut[1], .3), 1.32]
        for p, q in zip(cut[:-1], cut[1:]): out.append(stone((d - .03, .22, q - p - .03), a @ tilt(rng, .012), M((x + d / 2, -.11 + rng.normal(0, .008), (p + q) / 2)), res=.04))
        x += d
    for sd in (-1, 1):                                             # kerbs
        x = -4.5
        while x < 4.45: d = min(rng.uniform(.6, 1.0), 4.5 - x); d = 4.5 - x if 4.5 - x - d < .35 else d; out.append(stone((d - .02, .36, .34), a @ tilt(rng, .014), M((x + d / 2, -.03, sd * 1.5)), res=.04, r=.045, wear=1.6)); x += d
    half, spring, rise = 3.35, -3.1, 2.45; Rr = (half ** 2 + rise ** 2) / (2 * rise); cy = spring + rise - Rr; th = np.arcsin(half / Rr); arch = lambda x: cy + np.sqrt(np.maximum(Rr ** 2 - x ** 2, 0))
    n = 17
    for i in range(n):                                             # voussoirs through the whole width
        g = -th + 2 * th * (i + .5) / n; c, s = np.cos(g), np.sin(g); R2 = np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]])
        for sd in (-1, 0, 1): w = Rr * 2 * th / n; out.append(stone((w - .025, .5 + .05 * (i % 2), 1.0 if sd else .95), a @ R2, M(((Rr + .24) * s, cy + (Rr + .24) * c, sd * .98)), res=.05, wear=1.3))
    y = -.26; k = 0
    while y > spring - .6:                                         # spandrels and piers
        hh = .4; k += 1; x = -4.55 - (.3 if k % 2 else 0)
        while x < 4.6:
            w = rng.uniform(.5, .95); m = x + w / 2; ins = abs(m) - w * .3 < half + .1 and y - hh * .7 < arch(np.clip(abs(m) - w * .3, 0, half)) + .5
            if not ins and abs(m) < 4.75:
                for sd in (-1, 1): out.append(stone((w - .02, hh - .02, .5), a @ tilt(rng, .008), M((m, y - hh / 2, sd * 1.16)), res=.055, wear=1.2))
            x += w
        y -= hh
    for sx in (-1, 1):                                             # piers go down into the rock
        for j in range(16):
            for sd in (-.95, 0, .95): out.append(stone((1.25 + .02 * j, .52, .98), a @ tilt(rng, .01), M((sx * 4.05, spring - .1 - .54 * j, sd * 1.02)), res=.07, wear=1.4))
    return join(out)

def post():
    p = [stone((.44, .16, .44), at=(0, .08, 0), res=.018, r=.02), stone((.33, .8, .33), at=(0, .55, 0), res=.018, r=.018), stone((.42, .15, .42), at=(0, 1.0, 0), res=.018, r=.025), stone((.30, .12, .30), at=(0, 1.12, 0), res=.018, r=.04)]
    return join(p)

def sdf_mesh(fn, lo, hi, vox, rough=.004, f=6):
    x, y, z = grid(lo, hi, vox); X, Y, Z = np.meshgrid(x, y, z, indexing='ij'); d = fn(X, Y, Z).astype(np.float32)
    i = np.nonzero(np.abs(d) < .1); P = np.stack([x[i[0]], y[i[1]], z[i[2]]], -1).astype(float); d[i] += (rough * (fbm(P, f, 4, 2) + 1.2 * fbm(P, f * .3, 2, 5))).astype(np.float32); return surf(d, lo, vox)
def box(X, Y, Z, c, h, r=.02):
    q = [np.abs(A - c[i]) - (h[i] - r) for i, A in enumerate((X, Y, Z))]; return np.sqrt(sum(np.maximum(a, 0) ** 2 for a in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r
def cap(X, Y, Z, a, b, ra, rb=None):
    a, b = np.array(a, float), np.array(b, float); e = b - a; rb = ra if rb is None else rb; t = np.clip(((X - a[0]) * e[0] + (Y - a[1]) * e[1] + (Z - a[2]) * e[2]) / (e @ e), 0, 1); return np.sqrt((X - a[0] - e[0] * t) ** 2 + (Y - a[1] - e[1] * t) ** 2 + (Z - a[2] - e[2] * t) ** 2) - (ra + (rb - ra) * t)

def alcove():
    def f(X, Y, Z):
        Xa = np.abs(X); body = box(X, Y, Z, (0, 1.8, 0), (2.02, 1.8, 1.16)); step = box(X, Y, Z, (0, 3.6, 0), (1.35, .3, 1.18)); d = np.minimum(body, step)
        for y, hh, ex in ((.25, .25, .16), (.95, .07, .1), (2.82, .06, .1), (3.12, .07, .16)): d = np.minimum(d, box(Xa, Y, Z, (1.68, y, .1), (.42 + ex * .5, hh, 1.12 + ex * .5)))
        d = np.minimum(d, box(Xa, Y, Z, (1.68, 1.5, .1), (.4, 1.6, 1.12)))
        niche = np.minimum(np.maximum(np.maximum(np.abs(Xa - 1.68) - .24, np.abs(Y - 1.7) - .55), -Z + 1.13), np.maximum(np.hypot(Xa - 1.68, Y - 2.25) - .24, -Z + 1.13)); d = np.maximum(d, -niche)
        d = np.minimum(d, cap(Xa, Y, Z, (1.68, 1.25, 1.14), (1.68, 2.0, 1.14), .15, .1)); d = np.minimum(d, cap(Xa, Y, Z, (1.68, 2.2, 1.15), (1.68, 2.24, 1.15), .085))
        ring = np.maximum(np.abs(np.hypot(X, Y - 2.05) - 1.42) - .17, np.maximum(np.abs(Z - 1.1) - .16, 2.0 - Y)); seg = np.abs(np.mod(np.arctan2(X, Y - 2.05) * 6.2, 1) - .5) * .23; ring = np.maximum(ring, -(seg - .105) * 1.0 if False else ring); d = np.minimum(d, ring)
        hole = np.minimum(np.maximum(np.abs(X) - 1.2, np.abs(Y - 1.0) - 1.05), np.hypot(X, Y - 2.05) - 1.2); hole = np.maximum(hole, -Z - 1.0); hole = np.maximum(hole, .16 - Y); d = np.maximum(d, -hole)
        joint = np.minimum(np.abs(np.mod(Y, .42) - .21), 1); j2 = np.abs(np.mod(X + .37 * np.floor(Y / .42), .78) - .39); return d + .012 * np.exp(-(joint / .012) ** 2) + .010 * np.exp(-(j2 / .012) ** 2)
    return sdf_mesh(f, (-2.4, -.1, -1.35), (2.4, 4.1, 1.45), .024, .012, 5)

def statue():
    def f(X, Y, Z):
        c = lambda *a: cap(X, Y, Z, *a); d = box(X, Y, Z, (0, .16, 0), (1.05, .18, .95), .06)
        torso = smin(c((-.12, 1.0, -.15), (.02, 1.55, .0), .36, .40), c((-.42, 1.72, .02), (.44, 1.72, .06), .24), .15); head = np.sqrt((X - .1) ** 2 + ((Y - 2.13) / 1.15) ** 2 + (Z - .36) ** 2) - .225; torso = smin(torso, c((.03, 1.8, .1), (.09, 2.0, .28), .15), .1)
        legs = np.minimum(smin(c((.2, .98, .0), (.42, 1.02, .72), .21, .18), c((.42, 1.0, .74), (.42, .42, .72), .16, .13), .06), smin(c((-.22, .9, -.05), (-.36, .5, .42), .21, .17), c((-.36, .48, .42), (-.38, .42, -.5), .15), .06)); legs = np.minimum(legs, c((.42, .4, .72), (.42, .38, .96), .1))
        arms = np.minimum(smin(c((-.5, 1.68, .06), (-.44, 1.32, .42), .15, .12), c((-.44, 1.3, .44), (.06, 1.5, .74), .115, .09), .05), smin(c((.52, 1.68, .08), (.52, 1.3, .44), .15, .12), c((.52, 1.3, .46), (.12, 1.5, .76), .115, .09), .05)); hands = c((.02, 1.53, .76), (.16, 1.55, .78), .1)
        ang = np.arctan2(X, -(Z - .1)); rad = np.hypot(X * .95, Z - .05); wr = .32 + .62 * np.clip((1.8 - Y) / 1.5, 0, 1) ** 1.25 + .05 * np.sin(ang * 9 + Y * 2) * np.clip((1.7 - Y) / .8, 0, 1); cloak = np.maximum(np.maximum(np.abs(rad - wr) * .7 - .05, Y - 1.86), np.maximum(.3 - Y, Z - .12 - .25 * (1.8 - Y)))
        shoulder = np.minimum(np.sqrt((X + .52) ** 2 + ((Y - 1.72) * 1.2) ** 2 + (Z - .05) ** 2) - .27, np.sqrt((X - .54) ** 2 + ((Y - 1.72) * 1.2) ** 2 + (Z - .07) ** 2) - .27)
        sword = np.minimum(np.minimum(box(X, Y, Z, (.09, .87, .84), (.075, .56, .025), .012), box(X, Y, Z, (.09, 1.42, .84), (.3, .045, .045), .02)), c((.09, 1.42, .84), (.09, 1.66, .82), .035)); crest = box(X, Y, Z, (.1, 2.2, .36), (.018, .22, .24), .01); visor = box(X, Y, Z, (.1, 2.08, .56), (.16, .018, .1), .005)
        b = smin(smin(torso, legs, .08), smin(arms, shoulder, .04), .05); b = np.minimum(np.minimum(b, np.minimum(head, crest)), np.minimum(hands, sword)); b = np.maximum(b, -visor); return np.minimum(d, smin(b, cloak, .06))
    return sdf_mesh(f, (-1.15, -.05, -1.1), (1.15, 2.6, 1.15), .017, .006, 9)

def brazier():
    prof = lambda Y: .30 + .19 * np.clip((Y - .38) / .42, 0, 1) ** .7
    def f(X, Y, Z):
        r = np.hypot(X, Z); a = np.arctan2(X, Z); bowl = np.maximum(np.abs(r - prof(Y)) - .016, np.maximum(.36 - Y, Y - .88)); bot = np.maximum(r - .31, np.abs(Y - .375) - .02)
        k = 10; aa = (np.mod(a / (2 * np.pi) * k, 1) - .5) * 2 * np.pi / k * prof(Y); yy = Y - .62; cut = np.minimum(np.minimum(np.hypot(aa, yy - .055), np.hypot(aa, yy + .055)), np.minimum(np.hypot(aa - .05, yy), np.hypot(aa + .05, yy))) - .031; cut = np.minimum(cut, np.hypot(aa, yy) - .035); bowl = np.maximum(bowl, -cut)
        rim = np.minimum(np.maximum(np.abs(r - .495) - .032, np.abs(Y - .85) - .045), np.maximum(np.abs(r - .335) - .03, np.abs(Y - .41) - .032)); d = np.minimum(np.minimum(bowl, bot), rim)
        for i in range(4): g = i * np.pi / 2 + .4; s, c = np.sin(g), np.cos(g); d = np.minimum(d, smin(cap(X, Y, Z, (s * .24, .36, c * .24), (s * .33, .1, c * .33), .055, .045), cap(X, Y, Z, (s * .33, .1, c * .33), (s * .43, .09, c * .43), .055, .04), .03))
        aa = (np.mod(a / (2 * np.pi) * 16, 1) - .5) * 2 * np.pi / 16 * .53; d = np.minimum(d, np.sqrt(aa ** 2 + (Y - .85) ** 2 + (r - .53) ** 2) - .02); return np.minimum(d, np.maximum(r - .5, np.abs(Y - .035) - .035))
    return sdf_mesh(f, (-.6, -.03, -.6), (.6, .95, .6), .0085, .0025, 30)
def coals():
    rng = np.random.default_rng(2); p = []
    for i in range(70): r = .38 * np.sqrt(rng.random()); g = rng.random() * 6.3; q = np.linalg.qr(rng.normal(size=(3, 3)))[0]; q *= np.sign(np.linalg.det(q)); s = rng.uniform(.06, .13); p.append(stone((s, s * .8, s * 1.1), q, (r * np.cos(g), .60 + .13 * (1 - r / .4) + rng.uniform(-.05, .05), r * np.sin(g)), res=.02, r=.02, wear=1))
    for g, y in ((.3, .8), (1.9, .82), (3.6, .78)): v = np.array([np.cos(g), np.sin(g)]); M = yaw(v); c, s = np.cos(.35), np.sin(.35); p.append(stone((.62, .11, .11), M @ np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]]), (v[0] * -.05, y, v[1] * -.05), res=.02, r=.045, wear=1.2))
    return join(p)
def waymarker():
    def f(X, Y, Z):
        w = .29 - .02 * Y; d = np.minimum(np.maximum(np.maximum(np.abs(X) - w, np.abs(Z) - .13), np.maximum(-Y - .3, Y - 1.38)), np.maximum(np.hypot(X, Y - 1.36) - .262, np.abs(Z) - .125)); n = np.minimum(np.maximum(np.abs(X) - .19, np.abs(Y - .95) - .38), np.hypot(X, Y - 1.33) - .19); d = np.maximum(d, -np.maximum(n, .085 - Z))
        fig = np.minimum(cap(X, Y, Z, (0, .66, .08), (.0, 1.15, .085), .11, .075), np.sqrt((X + .01) ** 2 + (Y - 1.31) ** 2 + (Z - .09) ** 2) - .06); fig = np.minimum(fig, cap(X, Y, Z, (.12, .6, .1), (.12, 1.32, .1), .014)); return np.minimum(d, np.maximum(fig, Z - .14))
    return sdf_mesh(f, (-.4, -.35, -.22), (.4, 1.72, .22), .0095, .010, 7)

# ---------- chains, ribbons, ice; world space
def ground(x, z):
    X, Z = np.array([[x]]), np.array([[z]]); d = 1.
    if L.polydist(L.SHRINE_OUT, X, Z)[0, 0] > L.polydist(L.PATH_OUT, X, Z)[0, 0]: return float(L.shrine_ground(X, Z)[0][0, 0])
    return float(PG(x, z))
_pg = None
def PG(x, z):
    global _pg
    if _pg is None:
        from scipy.interpolate import RegularGridInterpolator
        a = np.linspace(-6, 22, 200); b = np.linspace(-6, 22, 200); Z, X = np.meshgrid(b, a, indexing='ij'); _pg = RegularGridInterpolator((b, a), L.path_ground(X, Z)[0])
    return _pg((z, x))
def posts():
    e = 1.52; far_ = [(-5.05, -5.0), L.br(-4.35, e), L.br(-1.9, e), L.br(1.6, e), L.br(4.4, e), (8.3, 2.55), (11.6, 3.1)]; near_ = [L.br(-4.35, -e), L.br(4.4, -e), (5.55, 5.0), (7.15, 7.1)]; left = [(-13.35, -3.75), (-11.2, -1.75)]
    Y = lambda p: .02 if abs(np.dot(p, L.A)) < 4.55 and abs(np.dot(p, L.N)) < 1.7 else (-.02 if L.polydist(L.LANDING, np.array([[p[0]]]), np.array([[p[1]]]))[0, 0] > 0 else ground(*p) - .05)
    return [[(x, Y((x, z)), z) for x, z in g] for g in (far_, near_, left)]
def link_ring(n=14, m=7, R=.052, r=.0125, s=1.55):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); b = np.linspace(0, 2 * np.pi, m, endpoint=False); A, B = np.meshgrid(a, b, indexing='ij'); c = (R + r * np.cos(B)); V = np.stack([c * np.cos(A) * s, c * np.sin(A), r * np.sin(B)], -1).reshape(-1, 3)
    i = np.arange(n)[:, None]; j = np.arange(m); q = lambda i, j: ((i % n) * m + j % m).ravel(); F = np.r_[np.c_[q(i, j), q(i + 1, j), q(i, j + 1)], np.c_[q(i, j + 1), q(i + 1, j), q(i + 1, j + 1)]]; return V, F
def chains():
    """every link of every span with its second UV set (how far it hangs under the straight line in cm, phase of the span) and the span's side vector as colour; also writes where ribbons are tied"""
    import stage as S; V0, F0 = link_ring(20, 9, .040, .0098, 1.6); rng = np.random.default_rng(4); parts = []; U1 = []; C = []; knots = []; top = .93
    ends = dict(path=(5.0, -2.001 + .7, 7.55), stair=None, far=None, deck=None)
    spans = [(p['pos'], q['pos'], top, top) for g in S.RUNS.values() for p, q in zip(g[:-1], g[1:])] + [(S.RUNS['path'][-1]['pos'], ends['path'], top, 0.0)]
    for si, (p, q, h0, h1) in enumerate(spans):
        a, b = np.array(p, float) + (0, h0, 0), np.array(q, float) + (0, h1, 0); d = (b - a)[[0, 2]]; D = np.hypot(*d); d /= D; a[[0, 2]] += d * .19; b[[0, 2]] -= d * (.19 if h1 else 0); D = np.hypot(*(b - a)[[0, 2]])
        sag = .115 * D ** 1.12; t = np.linspace(0, 1, 500); k = 2.2; w = 1 - (np.cosh(k * (2 * t - 1)) - 1) / (np.cosh(k) - 1); P = a + (b - a) * t[:, None]; P[:, 1] -= sag * w; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = int(s[-1] / .098); ph = (si * .618) % 1; side = np.array([-d[1], d[0]])
        at = lambda z: np.array([np.interp(z, s, P[:, j]) for j in range(3)])
        for i in range(n):
            z = (i + .5) / n * s[-1]; c = at(z); e = at(min(z + .03, s[-1])) - at(max(z - .03, 0)); e /= np.linalg.norm(e); u = np.cross(e, (0, 1, 0)); u /= np.linalg.norm(u); v = np.cross(u, e); r = (i % 2) * np.pi / 2 + rng.normal(0, .12) + .5
            M = np.stack([e, u * np.cos(r) + v * np.sin(r), -u * np.sin(r) + v * np.cos(r)], 1); parts.append((V0 @ M.T + c, F0)); U1.append(np.tile([np.interp(z, s, sag * w) * 100, ph], (len(V0), 1))); C.append(np.tile([side[0] * .5 + .5, side[1] * .5 + .5, 0], (len(V0), 1)))
        m = max(1, int(D / 1.15))
        for f in (np.arange(m) + .5) / m + rng.normal(0, .035, m): z = f * s[-1]; knots.append(dict(pos=at(z).tolist(), dir=d.tolist(), sag=float(np.interp(z, s, sag * w) * 100), phase=ph, side=side.tolist()))
    json.dump(knots, open(OUT + '/knots.json', 'w'), indent=1); V, N, F = join(parts); return V, N, F, np.concatenate(U1), np.concatenate(C)
def ribbon(c, rng, length=None):
    """a stiff frozen strip: root at the chain, blown toward +X; torn end"""
    ln = length or rng.uniform(.38, .8); w = rng.uniform(.05, .1); n, m = 26, 7; t = np.linspace(0, 1, n)[:, None]; u = np.linspace(-1, 1, m)[None]; g = rng.uniform(-.5, .5); blow = rng.uniform(.18, .5)
    x = blow * ln * t ** 1.4 + .03 * np.sin(t * 9 + rng.random() * 6) + 0 * u; y = -np.sqrt(np.maximum(0, 1 - blow ** 2)) * ln * t * (1 - .12 * np.abs(u) * (t > .9) * rng.random(m)); z = u * w * (.45 + .7 * t) + .025 * np.sin(u * 4 + t * 6 + g) ; fold = .022 * np.sin(u * 5 + t * 5 + g * 3); x = x + fold; c0, s0 = np.cos(g), np.sin(g)
    V = np.stack([x * c0 - z * s0, y + 0 * u, x * s0 + z * c0], -1).reshape(-1, 3) + c; q = (np.arange(n - 1)[:, None] * m + np.arange(m - 1)).ravel(); F = np.r_[np.c_[q, q + m, q + 1], np.c_[q + 1, q + m, q + m + 1]]; return V, F
def icicle(c, ln, r, rng):
    n, m = 22, 10; t = np.linspace(0, 1, n)[:, None]; a = np.linspace(0, 2 * np.pi, m, endpoint=False)[None]; R = r * (1 - t) ** .8 * (1 + .16 * np.sin(t * 26 + rng.random() * 6) * (1 - t)) * (1 + .13 * np.sin(a * 2 + rng.random() * 6)) + .0025; bend = rng.normal(0, .04, 2) * ln
    V = np.stack([R * np.cos(a) + bend[0] * t ** 2, -t * ln + 0 * a, R * np.sin(a) + bend[1] * t ** 2], -1).reshape(-1, 3) + c; i = np.arange(n - 1)[:, None]; j = np.arange(m); q = lambda i, j: (i * m + j % m).ravel(); F = np.r_[np.c_[q(i, j), q(i, j + 1), q(i + 1, j)], np.c_[q(i, j + 1), q(i + 1, j + 1), q(i + 1, j)]]; return V, F
def ice():
    rng = np.random.default_rng(8); p = []
    def fringe(a, b, y0, lo, hi, dens, clump):
        a, b = np.array(a, float), np.array(b, float); n = int(np.linalg.norm(b - a) * dens)
        for t in np.sort(rng.random(n)): k = .5 + .5 * np.sin(t * clump + y0 * 7); k = max(0, k - .25) ** 1.6; ln = lo + (hi - lo) * k * rng.uniform(.35, 1); c = a + (b - a) * t + rng.normal(0, .035, 3); p.append(icicle(c, ln, .012 + .038 * ln ** .7 * rng.uniform(.7, 1.3), rng))
    e = 1.66
    for sd in (-1, 1): q = [v3(L.br(x, sd * e), -.17) for x in (-4.4, 4.4)]; fringe(q[0], q[1], 1.3 * sd, .1, 1.75, 17, 31)
    c = L.ALC - L.F * 1.25; w = lambda r, y, f: v3(c + L.R * r + L.F * f, y)
    fringe(w(-1.3, 3.28, 1.3), w(1.3, 3.28, 1.3), 2, .15, 1.15, 26, 15); fringe(w(-2.1, 3.05, 1.32), w(-1.3, 3.05, 1.32), 3, .1, .7, 22, 12); fringe(w(1.3, 3.05, 1.32), w(2.1, 3.05, 1.32), 4, .1, .7, 22, 14)
    for a, b, y in ((L.near(.3, 1.9), L.near(1.6, 2.7), -1.35), (L.near(1.9, 2.65), L.near(5.0, 3.1), -1.5), ((-4.7, -7.7), (-3.05, -5.7), -.45), ((3.2, 7.8), (4.7, 6.3), -3.4), ((-12.8, -.35), (-15.5, .5), -.3)): fringe(v3(a, y), v3(b, y), y, .2, 2.3, 19, 23)
    return join(p)

def place():
    al = L.ALC - L.F * 1.25; hero, _ = L.path_at(6.6); q = lambda x, z, dy=0: [x, ground(x, z) + dy, z]
    j = dict(alcove=dict(pos=[al[0], 0, al[1]], yaw=L.FAC), statue=dict(pos=[*(al + L.F * .15)[:1], .17, (al + L.F * .15)[1]], yaw=L.FAC), brazier=dict(pos=[*L.al(2.85, 1.35)[:1], 0.0, L.al(2.85, 1.35)[1]]), cold=dict(pos=q(12.75, 5.2, .02)), way=[dict(pos=q(4.75, 7.0, -.05), yaw=28, s=1.35), dict(pos=q(13.6, 1.6, -.05), yaw=-30, s=1.5), dict(pos=q(14.2, 4.4, -.05), yaw=-38, s=1.35)],
             posts=[p for g in posts() for p in g], hero=[hero[0], float(np.interp(6.6, L.STEP_S, L.STEP_Y)), hero[1]], head=L.HEAD, steps=[[*L.path_at(s)[0].tolist(), float(y)] for s, y in zip(L.STEP_S, L.STEP_Y)])
    json.dump(j, open(OUT + '/place.json', 'w'), indent=1, default=float); print('placed')

one = lambda n, m, f: lambda: glb(n, [(m, *f())])
def _chains():
    """straight to FBX, because the second UV set matters here"""
    import glb2fbx as X; V, N, F, U1, C = chains(); N = N / np.linalg.norm(N, axis=1, keepdims=True); U = np.stack([V[:, 0] + V[:, 1], V[:, 2]], -1); X.write(OUT + '/SM_ChainsHung.fbx', 'mesh', V[:, [0, 2, 1]] * [100., -100., 100.], N[:, [0, 2, 1]] * [1., -1., 1.], U, U1 * [1., -1.] + [0., 1.], np.c_[C, np.ones(len(C))], F.astype(np.int64), np.zeros(len(F), int), ['iron']); print('chains', len(F), 'tris')
def _brazier(): glb('SM_Brazier', [('iron', *brazier())]); glb('SM_Coals', [('coal', *coals())])
PIECES = dict(cliff_shrine=one('SM_Cliff_Shrine', 'rock', lambda: terrain('shrine', (-24, -34, -20), (-1, 13, 9), .125)), cliff_path=one('SM_Cliff_Path', 'rock', lambda: terrain('path', (-5, -34, -9), (25, 10, 23), .135)), far=one('SM_Far_Cliffs', 'rock', far), peaks=one('SM_Peaks', 'rock', peaks), paving=one('SM_Paving', 'stone', paving), stairs=one('SM_Stairs', 'stone', stairs), bridge=one('SM_Bridge', 'stone', bridge),
              post=one('SM_Post', 'stone', post), alcove=one('SM_Alcove', 'stone', alcove), statue=one('SM_Statue', 'stone', statue), brazier=_brazier, waymarker=one('SM_Waymarker', 'stone', waymarker), chains=_chains, ice=one('SM_Icicles', 'ice', ice), place=place)
if __name__ == '__main__':
    for p in sys.argv[1:]: PIECES[p]()
