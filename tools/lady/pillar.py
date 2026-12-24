# pillar.py: carves the pillars of the Fallen Window's choir out of one block, and breaks a copy of it into pieces.
# The block is a distance field (stepped foot, blind lancets, corner shafts, a flared capital and an open lily on top), worn with chips and noise.
# The same field is split along random planes for the pieces, and every corner of the whole pillar remembers how far it is from such a split,
# so the cracks that glow while her light eats the stone are the ones it then breaks along.
# Out: game/lady/pillar.bin + pillar.json. Run from the repository root: python3 tools/lady/pillar.py (needs numpy, numba, scikit-image, fast-simplification)
import json, numpy as np, numba as nb, fast_simplification as fs
from skimage.measure import marching_cubes
H = 3.02; rng = np.random.default_rng(23)

@nb.njit(cache=True)
def hs(i, j, k): n = np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return n - np.floor(n)
@nb.njit(cache=True)
def vn(x, y, z):
    i, j, k = np.floor(x), np.floor(y), np.floor(z); f, g, h = x - i, y - j, z - k; f, g, h = f * f * (3 - 2 * f), g * g * (3 - 2 * g), h * h * (3 - 2 * h)
    a = (hs(i, j, k) * (1 - f) + hs(i + 1, j, k) * f) * (1 - g) + (hs(i, j + 1, k) * (1 - f) + hs(i + 1, j + 1, k) * f) * g; b = (hs(i, j, k + 1) * (1 - f) + hs(i + 1, j, k + 1) * f) * (1 - g) + (hs(i, j + 1, k + 1) * (1 - f) + hs(i + 1, j + 1, k + 1) * f) * g; return a * (1 - h) + b * h
@nb.njit(cache=True)
def fbm(x, y, z): return vn(x, y, z) * .5 + vn(x * 2.1 + 5, y * 2.1, z * 2.1) * .27 + vn(x * 4.3, y * 4.3 + 9, z * 4.3) * .15 + vn(x * 8.9, y * 8.9, z * 8.9 + 3) * .08
@nb.njit(cache=True)
def smin(a, b, k): h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25
@nb.njit(cache=True)
def smax(a, b, k): return -smin(-a, -b, k)
@nb.njit(cache=True)
def slab(x, y, z, r, c, y0, y1, e): # a square with its corners cut, standing from y0 to y1
    q = max(max(abs(x), abs(z)) - r, (abs(x) + abs(z)) * .70711 - r * c); return smax(q, max(y0 - y, y - y1), e)
@nb.njit(cache=True)
def lancet(u, v, w, y0, y1): # a pointed window: how far inside its outline, minus is in
    s = y1 - w * 1.55
    if v < s: return max(abs(u) - w, y0 - v)
    R = 1.9 * w; return np.hypot(abs(u) + R - w, v - s) - R
@nb.njit(cache=True)
def lily(x, z): # height of the flower on the flat of the capital, and whether this is flower at all
    r = np.hypot(x, z); a = np.arctan2(z, x) + .26; best = -1.; 
    for i in range(6):
        t = (a - i * np.pi / 3 + np.pi) % (2 * np.pi) - np.pi; long = .86 if i % 2 else .74; off = .0 if i % 2 else .030
        al, ac = r * np.cos(t), r * np.sin(t); q = al / long
        if q <= 0 or q >= 1: continue
        w = (.150 if i % 2 else .205) * np.sin(np.pi * q ** .80) ** .95 * (1 - .10 * q); e = abs(ac) / (w + 1e-6)
        if e >= 1: continue
        h = .012 + (.030 + off + .15 * q * (1 - q) * 1.8 + .050 * q ** 5) * (1 - e ** 2.6) ** .5 + .030 * e ** 2 * q * (1 - e ** 6) - .034 * np.exp(-(ac / .014) ** 2) * (1 - q ** 3) - .007 * np.cos(ac * 170) * (1 - e) * q
        best = max(best, h)
    for i in range(6): # what stands in the middle of it
        t = i * np.pi / 3 + .52; px, pz = .23 * np.cos(t), .23 * np.sin(t); d = np.hypot(x - px, z - pz)
        if d < .030: best = max(best, .125 + np.sqrt(max(0., .030 ** 2 - d * d)))
        l = abs(x * np.sin(t) - z * np.cos(t)); al = x * np.cos(t) + z * np.sin(t)
        if 0 < al < .23 and l < .010: best = max(best, .125)
    if r < .050: best = max(best, .15)
    return best
@nb.njit(cache=True)
def stone(x, y, z, CH):
    d = slab(x, y, z, 1.05, 1.27, 0., .21, .035); d = smin(d, slab(x, y, z, .91, 1.25, .15, .40, .03), .02); d = smin(d, slab(x, y, z, .80 - max(0., y - .40) * .85, 1.24, .30, .60, .03), .03)
    s = slab(x, y, z, .555, 1.16, .5, 2.52, .02)
    # two blind lancets on every side, an eye above them, and a frame round the pair
    u, v = (z, x) if abs(x) > abs(z) else (x, z); fc = abs(v); n = min(lancet(u - .19, y, .125, .80, 2.02), lancet(u + .19, y, .125, .80, 2.02)); eye = np.hypot(u, y - 2.13) - .10; four = 9.
    for i in range(4): four = min(four, np.hypot(u - .058 * np.cos(i * 1.5708), y - 2.13 - .058 * np.sin(i * 1.5708)) - .056)
    big = lancet(u, y, .39, .72, 2.44); s = smax(s, -max(big, .52 - fc), .012); s = smax(s, -max(min(n, four), .40 - fc), .010); s = min(s, max(max(abs(n + .0) - .017, .50 - fc), fc - .545)); s = min(s, max(max(abs(eye + .0) - .016, .50 - fc), fc - .545))
    d = smin(d, s, .03)
    for i in range(4): # shafts at the corners, with a ring round each
        a = .7854 + i * 1.5708; px, pz = .665 * np.cos(a), .665 * np.sin(a); r = np.hypot(x - px, z - pz); d = smin(d, max(r - .082, max(.55 - y, y - 2.50)), .015)
        for yy in (.66, 1.55, 2.40): d = smin(d, np.hypot(r - .088, y - yy) - .030, .012)
    t = min(1., max(0., (y - 2.40) / .32)); fl = .56 + .27 * t ** 1.8; d = smin(d, slab(x, y, z, fl, 1.17 + .05 * t, 2.36, 2.74, .02), .03)
    a = np.arctan2(z, x); lf = np.cos(a * 12.) * .5 + .5; d = smin(d, np.hypot(max(abs(x), abs(z), (abs(x) + abs(z)) * .845) - (.62 + .20 * t), y - 2.60) - (.028 + .038 * lf * lf), .03) # leaves under the slab
    ab = slab(x, y, z, .905, 1.235, 2.70, 2.96, .03); ab = smax(ab, -(np.hypot(max(max(abs(x), abs(z)) - .905, (abs(x) + abs(z)) * .70711 - .905 * 1.235), y - 2.80) - .028), .02); d = smin(d, ab, .015)
    r8 = max(max(abs(x), abs(z)) - .80, (abs(x) + abs(z)) * .70711 - .80 * 1.235); d = max(d, -max(r8, 2.925 - y)) # a sunk field with the flower lying in it
    if y > 2.80:
        h = lily(x, z)
        if h > 0: d = min(d, max((y - 2.92 - h) * .8, 2.88 - y))
    # weather: soft hollows, then chips out of the edges
    d += (fbm(x * 2.3 + 7, y * 2.3, z * 2.3) - .5) * .030 + (fbm(x * 11, y * 11, z * 11 + 4) - .5) * .014
    for i in range(CH.shape[0]):
        q = np.sqrt((x - CH[i, 0]) ** 2 + ((y - CH[i, 1]) * CH[i, 4]) ** 2 + (z - CH[i, 2]) ** 2) - CH[i, 3] + (vn(x * 13, y * 13, z * 13) - .5) * .05
        d = smax(d, -q, .015)
    return d
@nb.njit(cache=True)
def split(x, y, z, P, me): # distance to the wall between the nearest two seeds. me >= 0: how far outside seed me's cell
    # the same bends are in the pillar's shader (lady-look.js, crk), which draws the cracks per pixel
    X, Y, Z = x, y, z; x = X + .060 * np.sin(Y * 5.1 + Z * 3.3) + .030 * np.sin(Z * 13. + Y * 7.); y = Y + .070 * np.sin(X * 6.3 + Z * 4.1) + .030 * np.sin(X * 15. - Z * 9.); z = Z + .060 * np.sin(Y * 4.7 - X * 3.9) + .030 * np.sin(X * 12. + Y * 8.); a = b = 1e9; ia = -1
    for i in range(P.shape[0]):
        q = (x - P[i, 0]) ** 2 + ((y - P[i, 1]) * .8) ** 2 + (z - P[i, 2]) ** 2
        if me >= 0:
            if i == me: a = q
            elif q < b: b = q
        elif q < a: b = a; a = q; ia = i
        elif q < b: b = q
    return (np.sqrt(a) - np.sqrt(b)) * .5
@nb.njit(parallel=True, cache=True)
def field(o, n, s, CH, P, me):
    F = np.empty((n[0], n[1], n[2]), np.float32)
    for i in nb.prange(n[0]):
        for j in range(n[1]):
            for k in range(n[2]):
                x, y, z = o[0] + i * s, o[1] + j * s, o[2] + k * s; d = stone(x, y, z, CH)
                if me >= 0: d = max(d, split(x, y, z, P, me))
                F[i, j, k] = d
    return F
@nb.njit(parallel=True, cache=True)
def dress(V, CH, P, me): # normal, shade of the hollows, flower, distance to the nearest crack
    N = np.empty((len(V), 3), np.float32); A = np.empty((len(V), 4), np.float32); e = .006
    for i in nb.prange(len(V)):
        x, y, z = V[i]
        def_ = lambda a, b, c: max(stone(a, b, c, CH), split(a, b, c, P, me)) if me >= 0 else stone(a, b, c, CH)
        g = np.array([def_(x + e, y, z) - def_(x - e, y, z), def_(x, y + e, z) - def_(x, y - e, z), def_(x, y, z + e) - def_(x, y, z - e)]); g /= np.sqrt((g * g).sum()) + 1e-9; N[i] = g; ao = 0.
        for q in (.03, .07, .14, .26): ao += max(0., q - stone(x + g[0] * q, y + g[1] * q, z + g[2] * q, CH)) / q * .30
        ao += max(0., .12 - y) * 1.5 * (1 - max(0., g[1])); A[i, 0] = max(0., 1 - ao); A[i, 1] = 1. if (y > 2.90 and lily(x, z) > .004) else 0.; A[i, 2] = min(1., -split(x, y, z, P, -1) / .25); A[i, 3] = 1. if me >= 0 and stone(x, y, z, CH) < -.02 else 0.
    return N, A
# where it has lost a corner. Edges and corners go first
CH = []
for (r, y, n, a, b) in ((1.05, .20, 11, .05, .15), (.91, .39, 6, .04, .10), (.905, 2.95, 12, .05, .14), (.905, 2.71, 5, .04, .10), (.56, 1.5, 5, .03, .06)):
    for _ in range(n):
        t = rng.uniform(-1, 1); s = rng.integers(4); p = [(r, t * r * .8), (-r, t * r * .8), (t * r * .8, r), (t * r * .8, -r)][s] if rng.random() < .55 else (np.array([1, 1]) * r * .88 * rng.choice([-1, 1], 2)); CH.append([p[0], y + rng.uniform(-.03, .03), p[1], rng.uniform(a, b), rng.uniform(.9, 1.6)])
CH = np.array(CH); nP = 17; P = np.array([[*(rng.uniform(-.75, .75, 2) * (1 if yy < .5 or yy > 2.5 else .55)), yy] for yy in np.linspace(.12, 2.9, nP)])[:, [0, 2, 1]]
def mesh(me, step, faces, lo=(-1.12, -.03, -1.12), hi=(1.12, 3.14, 1.12)):
    o = np.array(lo); n = np.ceil((np.array(hi) - o) / step).astype(int) + 1; F = field(o, n, step, CH, P, me)
    if F.min() > 0: return None
    v, f, _, _ = marching_cubes(np.pad(F, 1, constant_values=1.), 0.); v = (v - 1) * step + o; k = len(f); v, f = v.astype('f4'), f.astype('i4')
    if k > faces: v, f = fs.simplify(v, f, target_count=faces, agg=4)
    N, A = dress(v.astype(float), CH, P, me); a = v[f]; q = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]); keep = np.linalg.norm(q, axis=1) > 1e-9; f = f[keep]
    if (np.einsum('ij,ij->i', q[keep], N[f].mean(1)) < 0).mean() > .5: f = f[:, ::-1]
    return v, f, N, A
B, J = b'', {'parts': [], 'h': H, 'seeds': [[round(float(t), 4) for t in q] for q in P]}
def put(m, at):
    global B
    v, f, N, A = m; r = {'at': [round(float(t), 3) for t in at]}
    for k, a in (('position', (v - at).astype('<f4')), ('aS', (np.clip(A, 0, 1) * 255 + .5).astype('u1')), ('normal', np.clip(np.c_[N, np.zeros(len(N))] * 127, -127, 127).astype('i1')), ('index', f.astype('<u2').reshape(-1, 1))): B += b'\0' * (-len(B) % 4); r[k] = [len(B), a.size, a.shape[1], a.dtype.str]; B += np.ascontiguousarray(a).tobytes()
    J['parts'].append(r); return len(v), len(f)
print('whole', put(mesh(-1, .0115, 26000), np.zeros(3)))
for i in range(nP):
    m = mesh(i, .035, 420)
    if m is None or len(m[1]) < 60: continue
    print('piece', i, put(m, m[0].mean(0)), end=' ')
open('game/lady/pillar.bin', 'wb').write(B); json.dump(J, open('game/lady/pillar.json', 'w')); print('\n', len(J['parts']) - 1, 'pieces', len(B) // 1000, 'kB')
