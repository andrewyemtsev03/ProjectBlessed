# model.py: the Scythecrow's shape. In: W/crow_painted.glb (the painted game's body, see all.sh). Out: W/hi.npz (his cloth, smoothed and creased, very fine, for baking) and
# W/hard.npz (new, modelled here: stake with its iron screw, gnarled arms, sockets, scythes, rope; and every blade of straw). Units of the sculpt; assemble.py turns them into metres.
import sys, json, struct, numpy as np, scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
W = sys.argv[1]; R = np.random.default_rng(7); TAU = 2 * np.pi
b = open(W + '/crow_painted.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); o = 28 + n
def get(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; z = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    return np.frombuffer(b, {5121: 'u1', 5123: '<u2', 5126: '<f4'}[a['componentType']], a['count'] * z, o + v['byteOffset']).reshape(-1, z)
P = J['meshes'][0]['primitives'][0]; A = {k: get(v) for k, v in P['attributes'].items()}; F = get(P['indices']).reshape(-1, 3).astype(int); V = A['POSITION'].astype(float); C = A['_CLOTH'].astype(float); UV = A['TEXCOORD_0']
w = np.zeros((len(V), 10)); np.add.at(w, (np.arange(len(V))[:, None], A['JOINTS_0']), A['WEIGHTS_0'])
np.savez(W + '/sculpt.npz', V=V, F=F, UV=UV, C=C)

def seg(a, c): a, c = np.array(a), np.array(c); t = ((V - a) @ (c - a)) / ((c - a) @ (c - a)); return np.linalg.norm(V - a - np.clip(t, 0, 1)[:, None] * (c - a), axis=1), t
# ---- the cloth: everything of the sculpt that is neither stake, pole nor scythe
al, tl = seg((-.24, 2.22, .12), (-.90, 2.55, .14)); ar, tr = seg((.20, 2.08, .12), (1.16, 2.03, .15))
hard = (C[:, 1] > .5) | (w[:, 1] > .5) | ((al < .10) & (tl > .36) & (w[:, 6] > .5)) | ((tl > .80) & (w[:, 6] > .4)) | ((ar < .105) & (V[:, 0] > .76)) | ((V[:, 0] > .93) & (w[:, 8] > .4)) | (w[:, 7] > .5) | (w[:, 9] > .5)
f = F[~hard[F].any(1)]; u, inv = np.unique(np.round(V, 5), axis=0, return_inverse=True); inv = inv.ravel(); f = inv[f]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
at = np.zeros((len(u), 13)); at[inv] = np.c_[w, C]
k, lab = connected_components(sp.coo_matrix((np.ones(len(f) * 2), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), (len(u),) * 2), False); f = f[np.bincount(lab)[lab[f[:, 0]]] > 24]
def tidy(X, f): q, i = np.unique(f, return_inverse=True); return X[q], i.reshape(-1, 3)
def loop(X, f):  # Loop's subdivision, places and everything that hangs on them. The free edge where a sleeve was cut stays where it is
    n = len(X); e = np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); E, i, c = np.unique(e, axis=0, return_inverse=True, return_counts=True); i = i.ravel(); m = len(E); opp = np.r_[f[:, 2], f[:, 0], f[:, 1]]; inner = c == 2
    S = sp.coo_matrix((np.ones(len(i)), (i, opp)), (m, n)).tocsr() @ X; ends = X[E[:, 0]] + X[E[:, 1]]; mid = np.where(inner[:, None], ends * .375 + S * .125, ends * .5)
    G = sp.coo_matrix((np.ones(2 * m), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (n, n)).tocsr(); d = np.asarray(G.sum(1)).ravel(); be = (.625 - (.375 + .25 * np.cos(TAU / np.maximum(d, 3))) ** 2) / np.maximum(d, 1); Y = X * (1 - d * be)[:, None] + (G @ X) * be[:, None]; rim = np.unique(E[~inner]); Y[rim] = X[rim]
    a, b2, c2 = (n + i.reshape(3, -1)); return np.vstack([Y, mid]), np.vstack([np.c_[f[:, 0], a, c2], np.c_[f[:, 1], b2, a], np.c_[f[:, 2], c2, b2], np.c_[a, b2, c2]])
def normals(X, f): q = np.cross(X[f[:, 1]] - X[f[:, 0]], X[f[:, 2]] - X[f[:, 0]]); N = np.zeros_like(X); [np.add.at(N, f[:, i], q) for i in range(3)]; return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
X, f = tidy(np.c_[u, at], f)
for i in range(2): X, f = loop(X, f)
# noise that needs no lattice: waves in many directions. ridged: sharp folds, as wet sacking has
def waves(p, s, seed, n=26): r = np.random.default_rng(seed); d = r.standard_normal((n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); d *= TAU / s * r.uniform(.6, 1.6, (n, 1)); return np.sin(p @ d.T + r.uniform(0, TAU, n)).sum(1) / np.sqrt(n / 2)
p = X[:, :3]; N = normals(p, f); warp = np.stack([waves(p, .5, s) for s in (1, 2, 3)], 1) * .03; q = p - [-.07, 1.66, .06]; L = np.linalg.norm(q, axis=1); az = np.arctan2(q[:, 0], q[:, 2]); rad = np.c_[np.sin(az) * .62, np.cos(az) * .62, L * .24] + warp  # in the skirt the folds run out from the rope, elsewhere downward
low = np.clip((1.62 - p[:, 1]) / .15, 0, 1); hung = p * [1, .30, 1] + warp; ridge = lambda s, seed, k: (1 - np.abs(low * waves(rad, s, seed) + (1 - low) * waves(hung, s, seed + 9)).clip(0, 1)) ** k; cloth = 1 - X[:, 11]; crease = ridge(.21, 4, 1.6) * .0080 + ridge(.085, 5, 2.4) * .0034 + waves(p, .09, 6) * .0007
X[:, :3] = p + N * ((crease - .004) * cloth)[:, None]; print('cloth, fine:', len(X), 'points', len(f), 'triangles')
np.savez(W + '/hi.npz', V=X[:, :3], F=f, W=X[:, 3:13], C=X[:, 13:16])

# ---- what is new. A part: name -> places, corners, uv, bone, material
parts = {}
def add(name, bone, mat, V, F, U, extra=None): parts.setdefault(name, []).append((bone, mat, np.asarray(V, float), np.asarray(F, int), np.asarray(U, float), extra))
def curve(pts, n, closed=False):
    pts = np.asarray(pts, float); q = np.vstack([pts[-1:], pts, pts[:2]]) if closed else np.vstack([2 * pts[0] - pts[1], pts, 2 * pts[-1] - pts[-2]]); m = len(pts) - (0 if closed else 1); t = np.linspace(0, m, n); i = np.minimum(t.astype(int), m - 1); x = (t - i)[:, None]; a, b, c, d = q[i], q[i + 1], q[i + 2], q[i + 3]
    P = .5 * (2 * b + (c - a) * x + (2 * a - 5 * b + 4 * c - d) * x * x + (3 * b - a - 3 * c + d) * x ** 3); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; s = np.linspace(0, L[-1], n); return np.stack([np.interp(s, L, P[:, i]) for i in range(3)], 1), L[-1]
def frames(P, up=None):
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); X = np.zeros_like(P); a = np.array(up if up is not None else ([0, 0, 1] if abs(T[0, 2]) < .9 else [1, 0, 0]), float)
    for i in range(len(P)): a = a - T[i] * (a @ T[i]); a /= np.linalg.norm(a); X[i] = a
    return T, X, np.cross(T, X)
# a skin round a line. rad(s 0..1, angle) -> radius; box: where in the picture it lies, u0 v0 u1 v1
def tube(P, rad, m, box, caps=True, up=None):
    n = len(P); T, X, Y = frames(P, up); th = np.linspace(0, TAU, m + 1); s = np.linspace(0, 1, n)[:, None]; r = rad(s, th[None]) * np.ones((n, m + 1)); r[:, -1] = r[:, 0]; V = P[:, None] + X[:, None] * (np.cos(th) * r)[..., None] + Y[:, None] * (np.sin(th) * r)[..., None]; u0, v0, u1, v1 = box; U = np.stack([u0 + (u1 - u0) * s * np.ones(m + 1), v0 + (v1 - v0) * th[None] / TAU * np.ones((n, 1))], 2); i = np.arange((n - 1) * (m + 1)).reshape(n - 1, m + 1)[:, :-1].ravel(); F = np.vstack([np.c_[i, i + 1, i + m + 2], np.c_[i, i + m + 2, i + m + 1]]); V = V.reshape(-1, 3); U = U.reshape(-1, 2)
    if caps:
        for k, row, d in ((0, 0, -1), (1, n - 1, 1)): j = row * (m + 1) + np.arange(m + 1); c = len(V); V = np.vstack([V, V[j], P[row] + T[row] * d * r[row].mean() * .22]); U = np.vstack([U, U[j], U[j].mean(0)]); q = np.arange(m) + c; F = np.vstack([F, np.c_[q, np.full(m, c + m + 1), q + 1] if d < 0 else np.c_[q, q + 1, np.full(m, c + m + 1)]])
    return V, F, U
# pictures. wood: stake v 0-.36, poles .37-.57, rope .58-.70 (repeats along u), straw .72-1. iron: blades in four bars v 0-.64, all the rest .66-1 (1.5 units to a width)
IRON = lambda L, c, v=None: (lambda u0, v0: (u0, .67 + v0, u0 + L / 1.5, .67 + v0 + min(.32 - v0, c / 1.5)))(R.uniform(0, max(0, 1 - L / 1.5)), R.uniform(0, max(0, .32 - c / 1.5)) if v is None else v)
def rope(name, bone, P, r, twist=9., m=12):  # three strands laid round each other
    L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); ph = R.uniform(0, TAU); u0 = R.uniform(); add(name, bone, 'wood', *tube(P, lambda s, th: r * (.70 + .34 * np.abs(np.cos(1.5 * (th + ph + s * L * twist * TAU / 3 / .6)))) * (1 + .05 * np.sin(s * L * 61)), m, (u0, .59, u0 + L * 1.1, .69)))
    for e, d in ((P[0], P[0] - P[1]), (P[-1], P[-1] - P[-2])):  # frayed ends
        d = d / np.linalg.norm(d)
        for k in range(7): q = d + R.standard_normal(3) * .45; q /= np.linalg.norm(q); l = R.uniform(.02, .05); X, _ = curve([e, e + q * l * .6, e + q * l + [0, -.012, 0]], 4); add(name, bone, 'wood', *tube(X, lambda s, th: .0028 * (1 - .8 * s), 3, (.1, .60, .14, .62), False))

# the stake: hewn, not turned. It leans in the sculpt; its foot is the point he stands on
y = np.linspace(0, 1.55, 90); ax = np.c_[.115 - .11 * y + .012 * np.sin(y * 5), y, .06 + .010 * np.sin(y * 4 + 1)]
def stake(s, th): h = s * 1.55; hewn = .012 * np.cos(5 * th + 1.3 * np.sin(h * 3)) * np.clip(h * 4, 0, 1) + .006 * np.sin(9 * th + h * 7) * np.clip(h * 3, 0, 1); knot = sum(.022 * np.exp(-((h - a) / .05) ** 2 - ((th - c + np.pi) % TAU - np.pi) ** 2 / .22) for a, c in ((.78, 1.2), (1.02, 4.1), (.55, 2.9))); return np.interp(h, [0, .06, .30, .62, 1.0, 1.55], [.004, .016, .050, .076, .084, .080]) + hewn * np.interp(h, [0, .3], [.2, 1]) + knot - .010 * np.exp(-((np.sin(th * 1.5 + h * 1.1)) / .07) ** 2) * np.clip(h * 3, 0, 1)
add('stake', 'Stake', 'wood', *tube(ax, stake, 30, (0, .005, 1, .355)))
# its iron: a flat bar wound round the point like a screw, a hoop, a tongue nailed on
h = np.linspace(.10, .72, 130); th = (h - .10) / .62 * TAU * 2.6 + .5; rr = np.interp(h, [0, .06, .30, .62, 1], [.004, .016, .050, .076, .084]) + .010
def on(h, th, r): return np.c_[.115 - .11 * h + .012 * np.sin(h * 5) + np.cos(th) * r, h, .06 + .010 * np.sin(h * 4 + 1) + np.sin(th) * r]
def strap(P, out, wide, thick, box, taper=True):  # a flat bar: P its middle line, out: away from what it lies on
    n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); out = out - T * (out * T).sum(1, keepdims=True); out /= np.linalg.norm(out, axis=1, keepdims=True); B = np.cross(T, out); k = np.minimum(1, np.minimum(np.linspace(0, 1, n), np.linspace(1, 0, n)) * 9 + .25)[:, None] if taper else np.ones((n, 1)); c = [(-1, 0), (-1, .6), (-.7, 1), (.7, 1), (1, .6), (1, 0)]; V = []; U = []; u0, v0, u1, v1 = box; s = np.linspace(0, 1, n); wob = 1 + .10 * np.sin(s * n * .31) + .06 * R.standard_normal(n)
    for j, (x, z) in enumerate(c): V.append(P + B * (x * wide / 2 * k[:, 0] * wob)[:, None] + out * (z * thick) * k); U.append(np.c_[u0 + (u1 - u0) * s, np.full(n, v0 + (v1 - v0) * j / 5)])
    V, U = np.stack(V, 1).reshape(-1, 3), np.stack(U, 1).reshape(-1, 2); i = (np.arange(n - 1)[:, None] * 6 + np.arange(5)).ravel(); return V, np.vstack([np.c_[i, i + 6, i + 7], np.c_[i, i + 7, i + 1]]), U
SP = on(h, th, rr); add('stake', 'Stake', 'iron', *strap(SP, SP - ax[np.searchsorted(y, h).clip(0, 89)], .040, .013, IRON(1.2, .08)))
for hh, wd in ((.80, .05), (1.06, .04)): t = np.linspace(0, TAU, 40); r0 = stake(np.array([[hh / 1.55]]), t[None])[0] + .004; HP = on(np.full(40, hh) + .006 * np.sin(t * 2), t, r0); add('stake', 'Stake', 'iron', *strap(HP, HP - on(np.full(40, hh), t, 0 * r0), wd, .011, IRON(.55, .08), False))
def nail(name, bone, p, d, r=.011):
    d = np.array(d, float) / np.linalg.norm(d); add(name, bone, 'iron', *tube(np.array([p, p + d * r * .5, p + d * r * .9]), lambda s, th: r * (1.05 - .55 * s ** 2) * (1 + .08 * np.cos(3 * th)), 8, IRON(.02, .05)))
for hh, t in ((.80, .4), (.80, 2.6), (.80, 4.6), (1.06, 1.1), (1.06, 3.9), (.22, 2.95), (.5, 1.75)): nail('stake', 'Stake', on(np.array([hh]), np.array([t]), stake(np.array([[hh / 1.55]]), np.array([[t]]))[0] + .012)[0], (np.cos(t), 0, np.sin(t)))

# the arms: two boughs, dead for years
def bough(name, bone, a, c, r0, u, seed):
    a, c = np.array(a), np.array(c); d = c - a; L = np.linalg.norm(d); n = 46; s = np.linspace(0, 1, n)[:, None]; g = np.random.default_rng(seed); kn = [(g.uniform(.1, .95), g.uniform(0, TAU), g.uniform(.010, .020)) for _ in range(5)]; P = a + d * s + np.c_[np.zeros(n), .010 * np.sin(s[:, 0] * 7 + seed), .009 * np.sin(s[:, 0] * 6 + 2 * seed)]
    add(name, bone, 'wood', *tube(P, lambda s, th: r0 * (1.05 - .16 * s) + .0045 * np.cos(5 * th + 5 * s) + .0035 * np.sin(8 * th - s * 11) + sum(k * np.exp(-((s - p) * L / .035) ** 2 - ((th - q + np.pi) % TAU - np.pi) ** 2 / .3) for p, q, k in kn) - .008 * np.exp(-(np.sin(th * 1. + s * 1.7 + seed) / .06) ** 2), 22, (u, .375, u + .49, .565)))
    for p, q, k in kn[:3]:  # stubs of twigs
        T, X, Y = frames(P); i = int(p * (n - 1)); e = X[i] * np.cos(q) + Y[i] * np.sin(q); Q, _ = curve([P[i] + e * r0 * .7, P[i] + e * (r0 + .035) + T[i] * .012, P[i] + e * (r0 + g.uniform(.05, .11)) + T[i] * g.uniform(.02, .06)], 7); add(name, bone, 'wood', *tube(Q, lambda s, th: .012 * (1 - .55 * s) + .002 * np.cos(3 * th), 7, (u + .05, .38, u + .15, .43)))
    return P
def wound(name, bone, P, t, turns, r, thick, tail, seed):  # rope wound round a bough, one end hanging
    g = np.random.default_rng(seed); T, X, Y = frames(P); i = int(t * (len(P) - 1)); a = np.linspace(0, TAU * turns, int(26 * turns)); s = a / TAU * thick * 1.9; C = P[i] + T[i] * s[:, None] + (X[i] * np.cos(a)[:, None] + Y[i] * np.sin(a)[:, None]) * (r + thick * .55); d = np.array([0, -1, 0]); last = C[-1]; Q = np.vstack([C, *[last + d * tail * k + np.array([.012, 0, .02]) * np.sin(k * 5 + seed) + T[i] * .02 * k for k in np.linspace(.12, 1, 8)]]); Q, _ = curve(Q[::2], len(Q)); rope(name, bone, Q, thick)
PL = bough('armL', 'ArmL', (-.36, 2.28, .124), (-.915, 2.557, .14), .060, 0, 3); PR = bough('armR', 'ArmR', (.70, 2.052, .134), (1.175, 2.029, .15), .058, .5, 5)
wound('armL', 'ArmL', PL, .42, 2.2, .057, .0125, .16, 1); wound('armL', 'ArmL', PL, .66, 1.3, .056, .0115, .09, 2); wound('armR', 'ArmR', PR, .36, 1.6, .056, .0120, .13, 3); wound('armR', 'ArmR', PR, .68, 2.3, .054, .0120, .19, 4)

# the scythes: spine and edge as in the sculpt, everything between them new. back: the line of the spine, edge: the line that cuts
BL = dict(back=[(-1.205, 2.507), (-1.290, 2.440), (-1.413, 2.320), (-1.491, 2.200), (-1.546, 2.080), (-1.579, 1.960), (-1.600, 1.840), (-1.6075, 1.720), (-1.604, 1.600), (-1.586, 1.490), (-1.553, 1.405)], edge=[(-1.015, 2.388), (-1.130, 2.320), (-1.296, 2.200), (-1.408, 2.080), (-1.485, 1.960), (-1.536, 1.840), (-1.566, 1.720), (-1.581, 1.600), (-1.574, 1.490), (-1.553, 1.405)])
BR = dict(back=[(1.385, 1.965), (1.428, 1.890), (1.496, 1.770), (1.549, 1.650), (1.587, 1.530), (1.606, 1.380), (1.605, 1.290), (1.594, 1.170), (1.568, 1.050), (1.527, .930), (1.476, .810), (1.409, .690), (1.300, .555)], edge=[(1.225, 1.775), (1.337, 1.650), (1.406, 1.530), (1.450, 1.410), (1.476, 1.290), (1.490, 1.170), (1.490, 1.050), (1.471, .930), (1.439, .810), (1.387, .690), (1.300, .555)])
def blade(name, bone, D, bar, Z, seed):
    n = 170; g = np.random.default_rng(seed); z3 = lambda l: np.c_[np.array(l), np.full(len(l), Z)]; S, L = curve(z3(D['back']), n); E, _ = curve(z3(D['edge']), n); s = np.linspace(0, 1, n); W2 = E - S; wd = np.linalg.norm(W2, axis=1)
    # nicks: what he has met
    nick = np.zeros(n)
    for _ in range(9): c = g.uniform(.06, .93); nick += g.uniform(.04, .13) * np.exp(-((s - c) / g.uniform(.002, .006)) ** 2)
    nick += .010 * np.sin(s * 23 + seed) + .006 * np.sin(s * 57); nick *= np.minimum(1, wd / .1)
    # across: spine bead, groove, flat, long bevel down to nothing. x: 0 spine .. 1 edge, h: half thickness
    prof = [(-.055, .0), (-.045, .0085), (.0, .0130), (.055, .0125), (.085, .0075), (.13, .0058), (.40, .0060), (.62, .0066), (.665, .0060), (.80, .0036), (.93, .0014), (1.0, .0002)]; m = len(prof); V = []; U = []; F = []
    warpz = .010 * np.sin(s * 3.1 + seed) + .004 * np.sin(s * 9)  # beaten out by hand, never quite flat
    for side in (1, -1):
        base = sum(map(len, V)); v0 = bar + (0 if side > 0 else .16)
        for j, (x, h) in enumerate(prof): k = np.minimum(x, 1) - np.where(x > .6, nick * (x - .6) / .4, 0); th = h * np.minimum(1, wd / .16) ** .8 * (1.25 - .4 * s) * (1 + .10 * np.sin(s * 40 + j * 2 + seed) * (x < .6)); V.append(S + W2 * k[:, None] + np.c_[np.zeros((n, 2)), warpz + side * th]); U.append(np.c_[.004 + .992 * s, v0 + .004 + .152 * np.full(n, (x + .055) / 1.055)])
        i = (base + np.arange(m - 1)[:, None] * n + np.arange(n - 1)).ravel(); q = np.vstack([np.c_[i, i + n, i + n + 1], np.c_[i, i + n + 1, i + 1]]); F.append(q if side * (1 if D is BR else -1) > 0 else q[:, ::-1])
    add(name, bone, 'iron', np.vstack(V), np.vstack(F), np.vstack(U)); return S, E
def fittings(name, bone, arm, P, S, E, sg, Z, seed):
    g = np.random.default_rng(seed); heel = (S[0] + E[0]) / 2; tip = P[-1]; ad = P[-1] - P[-6]; ad /= np.linalg.norm(ad); bd = heel - tip; bl = np.linalg.norm(bd); bd /= bl; across = (E[0] - S[0]) / np.linalg.norm(E[0] - S[0]); z = np.array([0, 0, 1.])
    # the shoe over the end of the bough, and its rolled lip
    Q, _ = curve([tip - ad * .10, tip - ad * .03, tip + ad * .035], 12); add(name, bone, 'iron', *tube(Q, lambda s, th: .061 + .004 * np.cos(4 * th + s * 3) + .007 * np.exp(-((s - .04) / .07) ** 2) + .006 * np.exp(-((s - .9) / .1) ** 2), 26, IRON(.14, .38, 0)))
    # two cheeks riveted through the heel of the blade
    for d in (1, -1):
        a = tip - ad * .045 + z * d * .052; q, _ = curve([a, tip + bd * bl * .38 + z * d * .046, heel - bd * .02 + z * d * .022, heel + (S[16] + E[16] - S[0] - E[0]) / 2 * .9 + z * d * .012], 26); add(name, bone, 'iron', *strap(q, np.tile(z * d, (26, 1)) + 0., .125, .012, IRON(.34, .2)))
        for k in (3, 15, 21): nail(name, bone, q[k] + z * d * .010 + across * (.022 if k > 10 else 0), z * d, .014)
    # two bent hoops that hold the heel, thick as a thumb, one of them open
    for c, tilt, rad in ((tip + bd * bl * .30, .5, .098), (heel - bd * .025, 1.15, .092)):
        t = np.linspace(.35, TAU - .1, 44); e1 = across * np.cos(tilt * .35) + bd * np.sin(tilt * .35); q = c + e1 * (np.cos(t) * rad * (1.12 if tilt > 1 else .92))[:, None] + z * (np.sin(t) * rad * (.62 if tilt > 1 else 1.05))[:, None] + bd * (.03 * np.cos(t * 1 + tilt))[:, None]; add(name, bone, 'iron', *tube(q, lambda s, th: .0125 * (1 + .12 * np.sin(s * 17) + .10 * np.cos(3 * th)) * np.minimum(1, .55 + 6 * np.minimum(s, 1 - s)), 10, IRON(.62, .1)))
    # the horn: a hook bent back over the arm, forged to a point
    b0 = S[0] - across * .012 + z * .012; up = np.array([0, 1, 0.]); q, _ = curve([b0 + (S[22] - S[0]) * .9, b0 + (S[8] - S[0]) - across * .006, b0 - bd * .02 - across * .012, b0 - bd * .10 - across * .035, b0 - bd * .20 - across * .040 + up * .012, b0 - bd * .265 - ad * .02 + across * .005, b0 - bd * .262 - ad * .03 + across * .052, b0 - bd * .222 - ad * .02 + across * .070], 40); add(name, bone, 'iron', *tube(q, lambda s, th: np.interp(s, [0, .12, .35, .75, 1], [.003, .013, .021, .016, .003]) * (1 + .10 * np.cos(4 * th) + .05 * np.sin(s * 40)), 12, IRON(.6, .13)))
SL, EL = blade('bladeL', 'BladeL', BL, 0, .15, 11); fittings('bladeL', 'BladeL', 'ArmL', PL, SL, EL, -1, .15, 21); SR, ER = blade('bladeR', 'BladeR', BR, .32, .152, 12); fittings('bladeR', 'BladeR', 'ArmR', PR, SR, ER, 1, .152, 22)

# the rope at his waist: three rounds over the sculpted one, a knot, two ends
X = np.load(W + '/hi.npz')['V']; c0 = np.array([-.07, .06])
def girth(y, a): m = np.abs(X[:, 1] - y) < .018; q = X[m][:, [0, 2]] - c0; r = np.hypot(*q.T); t = np.arctan2(q[:, 1], q[:, 0]); r = np.where(r < .34, r, 0); out = np.zeros(72); np.maximum.at(out, ((t / TAU) % 1 * 72).astype(int) % 72, r); out[out == 0] = out[out > 0].mean(); out = np.clip(out, np.median(out) * .97, np.median(out) * 1.30); k = np.exp(-(np.arange(-5, 6) / 2.) ** 2); out = np.convolve(np.r_[out[-5:], out, out[:5]], k / k.sum(), 'valid'); return np.interp(a % TAU, np.arange(73) * TAU / 72, np.r_[out, out[0]])
for y0, ph, r in ((1.655, .3, .0215), (1.695, 2.2, .0225), (1.735, 4.4, .0205)):
    a = np.linspace(0, TAU, 120) + ph; yy = y0 + .012 * np.sin(a * 2 + ph) + .008 * np.sin(a * 3); g0 = np.array([girth(q, np.array([t]))[0] for q, t in zip(yy, a)]); Q = np.c_[c0[0] + np.cos(a) * (g0 + .010), yy, c0[1] + np.sin(a) * (g0 + .010)]; rope('rope', 'Waist', Q, r, 9, 14)
a = 1.25; g1 = girth(1.69, np.array([a]))[0] + .03; kn = np.array([c0[0] + np.cos(a) * g1, 1.692, c0[1] + np.sin(a) * g1]); t = np.linspace(0, TAU, 60); rope('rope', 'Waist', kn + np.c_[.045 * np.sin(t) + .02 * np.sin(2 * t), .040 * np.cos(t) + .012 * np.cos(3 * t), .022 * np.sin(3 * t) + .01], .0195, 9, 12)
knot = kn

# ---- straw: single stalks, each its own bend. They are bent with the cloth by the wind. extra: how far a point gives (0 at the root)
stalks = []
def stalk(root, d, L, bone, droop=.5, width=.0075, give=1.):
    n = 6; s = np.linspace(0, 1, n)[:, None]; d = np.array(d, float); d /= np.linalg.norm(d); side = np.cross(d, R.standard_normal(3)); side /= np.linalg.norm(side); kink = R.uniform(-.10, .10, 3) * L; P = root + d * s * L + np.array([0, -1, 0]) * droop * L * s ** 2 * .5 + side * np.sin(s * np.pi * R.uniform(.5, 1.6)) * L * R.uniform(-.13, .13) + kink * np.maximum(0, s - R.uniform(.3, .8)); wd = width * R.uniform(.6, 1.25) * np.interp(s[:, 0], [0, .15, .8, 1], [.8, 1, .75, .25]); T = np.gradient(P, axis=0); B = np.cross(T, side); B /= np.linalg.norm(B, axis=1, keepdims=True); N2 = np.cross(T, B); N2 /= np.linalg.norm(N2, axis=1, keepdims=True); k = R.integers(0, 32); u0 = (k % 8) / 8 + .004; v0 = .725 + (k // 8) * .068
    # an open fold, like a split stalk: three lines of points
    V = np.stack([P - B * wd[:, None] * .5, P + N2 * wd[:, None] * .28, P + B * wd[:, None] * .5], 1).reshape(-1, 3); U = np.stack([np.c_[u0 + s * .117, np.full(n, v0 + q * .06)] for q in (0, .5, 1)], 1).reshape(-1, 2); i = (np.arange(n - 1)[:, None] * 3 + np.arange(2)).ravel(); stalks.append((V, np.vstack([np.c_[i, i + 1, i + 4], np.c_[i, i + 4, i + 3]]), U, bone, np.repeat((s[:, 0] ** 1.6) * min(1.6, L / .22) * give, 3)))
def tuft(P0, axis, r, n, L, spread, bone, droop=.5, skip=None, give=1., out=.5):
    ax = np.array(axis, float) / np.linalg.norm(axis); T, X, Y = ax, *np.linalg.svd(ax[None])[2][1:]
    for _ in range(n):
        a = R.uniform(0, TAU); e = X * np.cos(a) + Y * np.sin(a)
        if skip is not None and skip(e): continue
        stalk(np.array(P0) + e * r * R.uniform(.55, 1.05) + ax * R.uniform(-.02, .02), ax * R.uniform(.5, 1.1) + e * spread * R.uniform(.4, 1.3) + R.standard_normal(3) * .12, R.uniform(*L), bone, droop, give=give)
dl = PL[-1] - PL[0]; dr = PR[-1] - PR[0]
tuft(PL[3], dl, .066, 96, (.13, .40), .55, 'ArmL', 1.0); tuft(PR[5], dr, .066, 104, (.12, .38), .55, 'ArmR', 1.0); tuft(PL[2], -dl, .05, 14, (.08, .16), .8, 'ArmL', .3); tuft((.02, 2.17, .10), (0, .25, 0), .105, 60, (.10, .22), 1.5, 'Waist', 1.1); tuft((-.07, 1.77, .06), (0, 1, 0), .19, 44, (.07, .16), .7, 'Waist', .7); tuft((-.07, 1.64, .06), (0, -1, 0), .20, 58, (.12, .28), .55, 'Waist', .3)
tuft((.10, 2.40, .06), (0, -1, 0), .20, 120, (.16, .40), .55, 'Head', .4, skip=lambda e: e[2] > .15); tuft((-.03, 1.32, .06), (0, -1, 0), .11, 90, (.25, .55), .28, 'Stake', .2)
out = {}; names = []
for nm, L in parts.items():
    for mat in ('wood', 'iron'):
        l = [q for q in L if q[1] == mat]
        if not l: continue
        base = np.cumsum([0] + [len(q[2]) for q in l]); key = nm + '_' + mat; names.append(key); out[key + '_V'] = np.vstack([q[2] for q in l]); out[key + '_F'] = np.vstack([q[3] + b for q, b in zip(l, base)]); out[key + '_U'] = np.vstack([q[4] for q in l]); out[key + '_B'] = l[0][0]; out[key + '_P'] = np.concatenate([np.full(len(q[2]), i) for i, q in enumerate(l)]); print(key, len(out[key + '_V']), 'points', len(out[key + '_F']), 'triangles')
base = np.cumsum([0] + [len(q[0]) for q in stalks]); out.update(straw_V=np.vstack([q[0] for q in stalks]), straw_F=np.vstack([q[1] + b for q, b in zip(stalks, base)]), straw_U=np.vstack([q[2] for q in stalks]), straw_B=np.concatenate([[q[3]] * len(q[0]) for q in stalks]), straw_G=np.concatenate([q[4] for q in stalks]), PL=PL, PR=PR, knot=knot, names=np.array(names)); print('straw', len(stalks), 'stalks', len(out['straw_V']), 'points'); np.savez(W + '/hard.npz', **out)
