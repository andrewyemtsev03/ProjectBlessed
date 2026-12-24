# bake.py: gives the Lady of the Fallen Window's sculpt joints. In: the Meshy download (task 01a2a6de-96d2-7461-a1c8-4933b7199a0d).
# Out: game/lady/lady.bin + lady.json (mesh in metres, joints), c.webp (colour, alpha says what is glass), n.webp (relief in RG, roughness in B).
# The numbers are measured on this one sculpt. Run from the repository root: python3 tools/lady/bake.py Lady.glb
import io, json, struct, sys, numpy as np, scipy.sparse as sp
from scipy.sparse.linalg import splu
from scipy.sparse.csgraph import connected_components
from scipy.ndimage import gaussian_filter, distance_transform_edt, binary_opening
from PIL import Image
SCALE = 2.75
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); o = 28 + n
def get(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; z = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    return np.frombuffer(b, {5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']], a['count'] * z, o + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, z)
P = J['meshes'][0]['primitives'][0]; V, N, UV = (get(P['attributes'][k]).astype('f4') for k in ('POSITION', 'NORMAL', 'TEXCOORD_0')); F = get(P['indices']).reshape(-1, 3).astype(int)
v = J['bufferViews'][J['images'][0]['bufferView']]; T = np.array(Image.open(io.BytesIO(b[o + v['byteOffset']:o + v['byteOffset'] + v['byteLength']])).convert('RGB')).astype('f4') / 255; S = T.shape[0]
ss = lambda q, a, c: (lambda t: t * t * (3 - 2 * t))(np.clip((q - a) / (c - a), 0, 1))
BONES = [('Root', -1, (0, -.952, 0)), ('Body', 0, (.09, .42, -.02)), ('Chest', 1, (.10, .50, -.03)), ('ArmL', 2, (-.13, .76, -.04)), ('ForeL', 3, (-.125, .43, .03)), ('ArmR', 2, (.36, .76, -.04)), ('ForeR', 5, (.45, .43, .03)), ('Head', 2, (.21, .20, .36)), ('Halo', 2, (.11, .86, -.12)), ('Leg', 1, (.10, .06, .02))]
C = np.array([q[2] for q in BONES], float)

# --- what every texel shows ---
pos = np.zeros((S, S, 3), 'f4'); own = np.zeros((S, S), bool)
for t in F:
    p = UV[t] * S; a, c = np.maximum(np.floor(p.min(0)).astype(int), 0), np.minimum(np.ceil(p.max(0)).astype(int), S - 1); X, Y = np.meshgrid(np.arange(a[0], c[0] + 1) + .5, np.arange(a[1], c[1] + 1) + .5); m = np.array([p[1] - p[0], p[2] - p[0]]).T; q = np.linalg.det(m)
    if abs(q) < 1e-9: continue
    s = ((X - p[0, 0]) * m[1, 1] - (Y - p[0, 1]) * m[0, 1]) / q; r = ((Y - p[0, 1]) * m[0, 0] - (X - p[0, 0]) * m[1, 0]) / q; ok = (s > -.03) & (r > -.03) & (s + r < 1.03)
    if ok.any(): iy, ix = Y[ok].astype(int), X[ok].astype(int); pos[iy, ix] = (1 - s - r)[ok][:, None] * V[t[0]] + s[ok][:, None] * V[t[1]] + r[ok][:, None] * V[t[2]]; own[iy, ix] = True
j = distance_transform_edt(~own, return_distances=False, return_indices=True); pos = pos[j[0], j[1]]
hi, lo = T.max(2), T.min(2); L = T @ np.array([.3, .55, .15]); sat = (hi - lo) / np.maximum(hi, .05); inh = np.linalg.norm((pos - C[7]) / np.array([.29, .33, .27]), axis=2) < 1.0
skin = inh & (T[..., 0] > .50) & (T[..., 0] - T[..., 2] > .075) & (T[..., 1] > .42); skin = gaussian_filter(skin.astype('f4'), 1.5) > .5

# --- which corner belongs to the head ---
u, inv = np.unique(np.round(V, 5), axis=0, return_inverse=True); inv = inv.reshape(-1); f = inv[F]; M = len(u)
bar = np.array([(1/3, 1/3, 1/3), (.6, .2, .2), (.2, .6, .2), (.2, .2, .6), (.45, .45, .1), (.1, .45, .45), (.45, .1, .45)]); q = np.einsum('kj,ijd->ikd', bar, UV[F]) * S; q = np.clip(q.astype(int), 0, S - 1); fh = skin[q[..., 1], q[..., 0]].mean(1) > .5
cen = u[f].mean(1); fh |= (np.linalg.norm((cen - C[7]) / np.array([.20, .24, .17]), axis=1) < 1) & (cen[:, 1] > .05)
def graph(sel): e = f[sel]; e = np.vstack([e[:, [0, 1]], e[:, [1, 2]]]); return connected_components(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (M, M)), False)[1]
for val in (True, False): # crumbs change sides, so there are exactly two pieces
    l = graph(fh == val); a = np.bincount(l[f[fh == val][:, 0]]); big = a.argmax(); sel = np.nonzero(fh == val)[0]; fh[sel[l[f[sel, 0]] != big]] = not val
print('head faces', fh.sum(), 'of', len(F))
# the fingers came off with the head. They are their own piece: they hold it while she holds it, and are gone when she lets go
HC, HR = np.array([.233, .27, .371]), np.array([.218, .225, .225]); he = np.linalg.norm((cen - HC) / HR, axis=1); sf = skin[q[..., 1], q[..., 0]].mean(1); ed = np.linalg.norm(u[f] - u[np.roll(f, 1, 1)], axis=2).max(1); fl = fh & ((sf < .5) | (he > 1.17) | ((ed > .05) & (he > 1.0))); l = graph(fh & ~fl); a = np.bincount(l[f[fh & ~fl][:, 0]]); sel = np.nonzero(fh & ~fl)[0]; fl[sel[l[f[sel, 0]] != a.argmax()]] = True; drop = fl & ((sf > .5) | (he > 1.45)); print('fingers', (fl & ~drop).sum(), 'torn off', drop.sum())
hy, hx = np.unravel_index(distance_transform_edt(skin & own & (pos[..., 1] > .36)).argmax(), skin.shape); hr = distance_transform_edt(skin & own & (pos[..., 1] > .36)).max() * .8; print('hair on the sheet', hx, hy, 'radius', hr)
# the pieces get their own copies of the seam, and each hole is closed
key = inv * 2 + np.zeros(len(V), int); Vn, Nn, UVn, Fn, Hn = [V], [N], [UV], F.copy(), np.zeros(len(V), bool); used = np.zeros((len(V), 2), bool); used[F[fh].ravel(), 1] = True; used[F[~fh].ravel(), 0] = True
both = np.nonzero(used.all(1))[0]; remap = np.arange(len(V)); remap[both] = len(V) + np.arange(len(both)); Fn[fh] = remap[F[fh]]; V2, N2, UV2 = np.vstack([V, V[both]]), np.vstack([N, N[both]]), np.vstack([UV, UV[both]]); head = np.zeros(len(V2), bool); head[Fn[fh].ravel()] = True; src = np.r_[np.arange(len(V)), both]
um = np.zeros((len(V2), 2), bool); um[Fn[fh & ~fl].ravel(), 0] = True; um[Fn[fl].ravel(), 1] = True; b2 = np.nonzero(um.all(1))[0]; remap = np.arange(len(V2)); remap[b2] = len(V2) + np.arange(len(b2)); Fn[fl] = remap[Fn[fl]]; loose = np.zeros(len(V2) + len(b2), bool); loose[Fn[fl].ravel()] = True; V2, N2, UV2, head, src = np.vstack([V2, V2[b2]]), np.vstack([N2, N2[b2]]), np.vstack([UV2, UV2[b2]]), np.r_[head, head[b2]], np.r_[src, src[b2]]; F0 = len(F)
cv = T[np.clip((UV[:, 1] * S).astype(int), 0, S - 1), np.clip((UV[:, 0] * S).astype(int), 0, S - 1)]; dark = UV[np.argmin(np.linalg.norm(cv - np.array([.06, .10, .30]), axis=1))]; iron = UV[np.argmin(np.linalg.norm(cv - np.array([.24, .24, .25]), axis=1))] # behind the head there is dark blue glass; the insides of the hands are iron
pale = UV[np.argmin(np.linalg.norm(V - np.array([.21, .45, .36]), axis=1))]; add = []; of = np.r_[inv, inv[both]]; of = np.r_[of, of[b2]]
G = S // 8; ii = np.pad(own.astype(np.int64), ((1, 0), (1, 0))).cumsum(0).cumsum(1); full = ii[G:, G:] - ii[:-G, G:] - ii[G:, :-G] + ii[:-G, :-G]; ry, rx = np.unravel_index(full.argmin(), full.shape); print('free corner of the sheet', rx, ry, G, 'texels in use there', full.min()); ax = np.array([.09, -.02]); ys0 = np.linspace(-.95, .42, 40); rb = np.hypot(V[:, 0] - ax[0], V[:, 2] - ax[1]); wide0 = np.array([np.median(rb[(np.abs(V[:, 1] - q) < .03) & (V[:, 2] < -.08) & (np.abs(V[:, 0] - .09) < .3)] if ((np.abs(V[:, 1] - q) < .03) & (V[:, 2] < -.08) & (np.abs(V[:, 0] - .09) < .3)).any() else [0.]) for q in ys0])
for val in (False, True):
    fs = f[(fh & ~fl) if val else ~fh]; E = np.vstack([fs[:, [0, 1]], fs[:, [1, 2]], fs[:, [2, 0]]]); k = np.sort(E, 1); _, i, c = np.unique(k, axis=0, return_index=True, return_counts=True); rim = E[i[c == 1]]; nxt = {}
    for a, c in rim: nxt.setdefault(a, []).append(c)
    while nxt:
        a = next(iter(nxt)); loop = [a]
        while loop[-1] in nxt:
            t = nxt[loop[-1]]; c = t.pop();
            if not t: del nxt[loop[-1]]
            if c == loop[0]: break
            loop.append(c)
        if len(loop) < 3: continue
        if not val and len(loop) > 100:
            p = u[loop]; th = np.arctan2(p[:, 0] - ax[0], p[:, 2] - ax[1]); rr = np.hypot(p[:, 0] - ax[0], p[:, 2] - ax[1]); c = np.array([th.mean(), p[:, 1].mean()]); lo2 = np.array([th.min(), p[:, 1].min()]) - .01; hi2 = np.array([th.max(), p[:, 1].max()]) + .01; ks = [1., .82, .64, .46, .28, .1]; n = len(p); base = len(V2); vs, uvs, nn = [], [], []
            for k in ks: q = c + (np.c_[th, p[:, 1]] - c) * k; R2 = np.interp(q[:, 1], ys0, wide0) + .006; R2 = R2 + (np.minimum(rr, R2 + .04) - R2) * max(0, (k - .7) / .3); vs.append(np.c_[ax[0] + np.sin(q[:, 0]) * R2, q[:, 1], ax[1] + np.cos(q[:, 0]) * R2] if k < 1 else p); uvs.append((np.array([rx, ry]) + 3 + (q - lo2) / (hi2 - lo2) * (G - 6)) / S); nn.append(np.c_[np.sin(q[:, 0]) * .93, np.full(n, .36), np.cos(q[:, 0]) * .93])
            fs2 = [[base + a * n + (i + 1) % n, base + a * n + i, base + (a + 1) * n + i] for a in range(len(ks) - 1) for i in range(n)] + [[base + a * n + (i + 1) % n, base + (a + 1) * n + i, base + (a + 1) * n + (i + 1) % n] for a in range(len(ks) - 1) for i in range(n)] + [[base + (len(ks) - 1) * n + (i + 1) % n, base + (len(ks) - 1) * n + i, base + (len(ks) - 1) * n] for i in range(1, n - 1)]
            t = n * len(ks); V2 = np.vstack([V2, *vs]).astype('f4'); N2 = np.vstack([N2, *nn]).astype('f4'); UV2 = np.vstack([UV2, *uvs]).astype('f4'); head = np.r_[head, np.zeros(t, bool)]; src = np.r_[src, np.full(t, -1)]; of = np.r_[of, np.tile(loop, len(ks))]; Fn = np.vstack([Fn, fs2]); PATCH = (lo2, hi2, c); print('closed a hole of', n, 'with panes'); continue
        if val and len(loop) > 14: # the hair goes on over the hole, round as a head is
            p = u[loop]; q = (p - HC) / HR; l = np.linalg.norm(q, axis=1); d = q / l[:, None]; m = d.mean(0); m /= np.linalg.norm(m); e0 = np.clip(np.median(l), .92, 1.06); ks = [1., .88, .72, .54, .36, .18, .05]; n = len(p); base = len(V2); vs, uvs, nn = [], [], []; an = np.arange(n) / n * 2 * np.pi; wob = .018 * np.sin(an * 11) + .012 * np.sin(an * 29 + 1)
            for k in ks: dd = m + (d - m) * k; dd /= np.linalg.norm(dd, axis=1)[:, None]; t = max(0, (k - .72) / .28); rad = l * t + (e0 + wob * min(1, k * 2)) * (1 - t); vs.append(HC + dd * rad[:, None] * HR if k < 1 else p); tn = np.cross(dd, m); tn /= np.linalg.norm(tn, axis=1)[:, None] + 1e-6; g0 = dd / HR; g0 /= np.linalg.norm(g0, axis=1)[:, None]; g0 = g0 + tn * (.34 * np.sin(an * 11 + k * 3) + .22 * np.sin(an * 29))[:, None] * min(1, k * 1.6); nn.append(g0 / np.linalg.norm(g0, axis=1)[:, None]); uvs.append((np.array([hx, hy]) + .5 + np.c_[np.cos(an), np.sin(an)] * k * hr) / S)
            fs2 = [[base + a * n + (i + 1) % n, base + a * n + i, base + (a + 1) * n + i] for a in range(len(ks) - 1) for i in range(n)] + [[base + a * n + (i + 1) % n, base + (a + 1) * n + i, base + (a + 1) * n + (i + 1) % n] for a in range(len(ks) - 1) for i in range(n)] + [[base + (len(ks) - 1) * n + (i + 1) % n, base + (len(ks) - 1) * n + i, base + (len(ks) - 1) * n] for i in range(1, n - 1)]
            t = n * len(ks); V2 = np.vstack([V2, *vs]).astype('f4'); N2 = np.vstack([N2, *nn]).astype('f4'); UV2 = np.vstack([UV2, *uvs]).astype('f4'); head = np.r_[head, np.ones(t, bool)]; src = np.r_[src, np.full(t, -1)]; of = np.r_[of, np.tile(loop, len(ks))]; Fn = np.vstack([Fn, fs2]); print('closed a hole of', n, 'with hair', (HC + m * HR).round(2)); continue
        p = u[loop]; m = p.mean(0); base = len(V2); nn = (m - C[7]) if val else (m - np.array([.1, m[1], -.02])); nn /= np.linalg.norm(nn) + 1e-9; V2 = np.vstack([V2, p, m[None]]).astype('f4'); N2 = np.vstack([N2, np.repeat(nn[None], len(p) + 1, 0)]).astype('f4'); UV2 = np.vstack([UV2, np.repeat((pale if val else dark if len(p) > 100 else iron)[None], len(p) + 1, 0)]).astype('f4'); head = np.r_[head, np.full(len(p) + 1, val)]; src = np.r_[src, np.full(len(p) + 1, -1)]; of = np.r_[of, loop, loop[0]]; Fn = np.vstack([Fn, [[base + (i + 1) % len(p), base + i, base + len(p)] for i in range(len(p))]])
        if len(loop) > 8: print('closed a hole of', len(loop), 'in the', 'head' if val else 'body', m.round(2))

# --- joints: seeds that are certain, and between them the weights spread like heat ---
e = np.vstack([f[~fh][:, [0, 1]], f[~fh][:, [1, 2]], f[~fh][:, [2, 0]]]); e = np.unique(np.sort(e, 1), axis=0); e = e[e[:, 0] != e[:, 1]]; d = np.linalg.norm(u[e[:, 0]] - u[e[:, 1]], axis=1); x, y, z = u.T; A = sp.coo_matrix((np.r_[1 / np.maximum(d, 2e-3)] * 1.0, (e[:, 0], e[:, 1])), (M, M)); A = (A + A.T).tocsr()
def seg(a, c): a, c = np.array(a), np.array(c); t = np.clip(((u - a) @ (c - a)) / ((c - a) @ (c - a)), 0, 1); return np.linalg.norm(u - a - t[:, None] * (c - a), axis=1), t
H = np.full(M, -1); H[y < -.14] = 1; H[(y < .36) & (z < .02) & (np.abs(x - .1) < .25)] = 1; H[(y > .56) & (np.abs(x - .11) < .125)] = 2; H[(y > .70) & (np.abs(x - .11) < .105)] = 2
wl, wr = (.0, .17, .30), (.44, .17, .30); al, tl = seg(C[4], wl); ar, tr = seg(C[6], wr); ul, sl = seg(C[3], C[4]); ur, sr = seg(C[5], C[6])
H[(x < -.10) & (y > .52)] = 3; H[(ul < .075) & (sl > .5) & (sl < .93)] = 3; H[(al < .085) & (tl > .12)] = 4; H[(x > .36) & (y > .52)] = 5; H[(ur < .075) & (sr > .5) & (sr < .93)] = 5; H[(ar < .085) & (tr > .12)] = 6
# how wide the skirt is at every height, read off its back, where nothing is in the way: what stands clear of that in front is a hand
ys = np.linspace(-.95, .42, 40); rad = np.hypot(x - .09, z + .02); wide = np.array([np.median(rad[(np.abs(y - q) < .03) & (z < -.08) & (np.abs(x - .09) < .3)] if ((np.abs(y - q) < .03) & (z < -.08) & (np.abs(x - .09) < .3)).any() else [0]) for q in ys]); clear = rad - np.interp(y, ys, wide)
near = np.linalg.norm((u - C[7]) / np.array([.33, .38, .32]), axis=1) < 1; arm = (np.minimum(al, ar) < .10) | (np.minimum(ul, ur) < .09); inbody = np.zeros(M, bool); inbody[f[~fh].ravel()] = True; steel = np.zeros(M, bool)
hand = near & inbody & (y < .24) & ((clear > .075) | (arm & (clear > .03))); H[hand & (x < .24)] = 4; H[hand & (x >= .24)] = 6; H[inbody & (y < .36) & (clear < .035) & ~hand & (H < 0)] = 1; H[inbody & (y < .30) & (clear < .02)] = 1; print('hands', hand.sum())
# the one leg that steps: a tube from the hip out through the gap in the front
lg = np.minimum(np.minimum(seg((.10, -.10, .10), (.10, -.45, .27))[0], seg((.10, -.45, .27), (.11, -.68, .40))[0]), np.minimum(seg((.11, -.68, .40), (.14, -.86, .47))[0], seg((.14, -.86, .47), (.18, -.92, .64))[0])); leg = inbody & (((y < -.12) & (lg < .098) & (rad < np.interp(y, ys, wide) - .10)) | ((y < -.56) & (lg < .115) & (x > .045) & (x < .262) & (z < .72))); H[leg] = 9; print('leg', leg.sum())
use = np.nonzero(inbody)[0]; fr, fx = use[H[use] < 0], use[H[use] >= 0]; Lp = sp.diags(np.asarray(A.sum(1)).ravel()) - A; W = np.zeros((M, 10)); W[fx, H[fx]] = 1; W[fr] = splu(Lp[fr][:, fr].tocsc() + sp.eye(len(fr)) * 1e-6).solve(np.asarray(-Lp[fr][:, fx] @ W[fx])); W = np.clip(W, 0, 1); W /= W.sum(1, keepdims=True) + 1e-9; print('bones', np.bincount(H[use][H[use] >= 0], minlength=10))
w = W[of].copy(); real = src >= 0; w[head] = 0; w[head, 7] = 1; w[w.sum(1) < .5, 1] = 1
grip = w[:, 4] + w[:, 6]; q = Fn; tornf = ((w[:, 9][q].max(1) > .5) & (w[:, 1][q].max(1) > .5)) | (grip[q].max(1) > .5) & (w[:, 1][q].max(1) > .5) & ~head[q].any(1); tornf[:F0] |= drop; Fn = Fn[~tornf]; print('let go of', tornf.sum(), 'faces between hand and skirt')

# --- the halo: a ring of beaten gold with a piece missing, and its rays ---
gold = UV[np.argmin(np.linalg.norm(V - np.array([.03, .93, .06]), axis=1))]; hv, hn, hf = [], [], []; c0 = np.array([.11, 1.05, -.15]); RR = .285
def tube(pts, rad, close=False, m=6):
    base = len(hv); k = len(pts); pts = np.array(pts, float)
    for i, p in enumerate(pts):
        t = pts[min(i + 1, k - 1)] - pts[max(i - 1, 0)]; t /= np.linalg.norm(t); s = np.cross(t, [0, 0, 1.]); s /= np.linalg.norm(s) + 1e-9; q = np.cross(s, t)
        for a in np.arange(m) / m * 2 * np.pi: d = np.cos(a) * s + np.sin(a) * q; hv.append(p + d * rad[i]); hn.append(d)
    for i in range(k - 1):
        for a in range(m): p, q2, r, s2 = base + i * m + a, base + i * m + (a + 1) % m, base + (i + 1) * m + a, base + (i + 1) * m + (a + 1) % m; hf.extend([[p, r, q2], [q2, r, s2]])
ang = np.linspace(np.radians(-118), np.radians(206), 60); tube([c0 + RR * np.array([np.sin(a), np.cos(a), 0]) for a in ang], [.0085 * (1 + .25 * np.sin(i * 1.7)) for i in range(60)])
for deg, ln in ((0, .20), (52, .09), (78, .17), (128, .08), (-52, .09), (-78, .17), (180, .10)):
    a = np.radians(deg); d = np.array([np.sin(a), np.cos(a), 0]); tube([c0 + d * (RR - ln * .55), c0 + d * RR, c0 + d * (RR + ln)], [.0015, .0095, .0012])
hv, hn, hf = np.array(hv, 'f4'), np.array(hn, 'f4'), np.array(hf) + len(V2); V2, N2, UV2, Fn = np.vstack([V2, hv]), np.vstack([N2, hn]), np.vstack([UV2, np.repeat(gold[None], len(hv), 0)]), np.vstack([Fn, hf]); q = np.zeros((len(hv), 10)); q[:, 8] = 1; w = np.vstack([w, q]); head = np.r_[head, np.zeros(len(hv), bool)]

# --- the panes behind the head ---
from scipy.spatial import cKDTree
lo2, hi2, _c = PATCH; g1, g2 = np.meshgrid((np.arange(G) + .5 - 3) / (G - 6), (np.arange(G) + .5 - 3) / (G - 6)); th, yy = lo2[0] + g1 * (hi2[0] - lo2[0]) + np.pi, lo2[1] + g2 * (hi2[1] - lo2[1]); R2 = np.interp(yy, ys0, wide0); q = np.c_[(ax[0] + np.sin(th) * R2).ravel(), yy.ravel(), (ax[1] + np.cos(th) * R2).ravel()]; cand = own & (pos[..., 2] < .05) & (pos[..., 1] > lo2[1] - .1) & (pos[..., 1] < hi2[1] + .1); cy, cx = np.nonzero(cand); i = cKDTree(pos[cy, cx]).query(q)[1]; T[ry:ry + G, rx:rx + G] = T[cy[i], cx[i]].reshape(G, G, 3); pos[ry:ry + G, rx:rx + G] = pos[cy[i], cx[i]].reshape(G, G, 3); skin[ry:ry + G, rx:rx + G] = False; hi, lo = T.max(2), T.min(2); L = T @ np.array([.3, .55, .15]); sat = (hi - lo) / np.maximum(hi, .05)
# --- paint: black steel, old gold, wet glass ---
glass = ((sat > .46) & (hi > .13) & ~skin); lily = (lo > .70) & (hi - lo < .16) & (pos[..., 1] < .2) & ~skin; mask = gaussian_filter((glass * 1. + binary_opening(lily, iterations=1) * .62).clip(0, 1).astype('f4'), .7); mask[inh & skin] = 0
g = ss(L, .30, .60)[..., None]; grain = np.clip(L / np.maximum(gaussian_filter(L, 6), .05), .5, 1.7)[..., None]; metal = (np.array([.105, .098, .108]) * (.55 + L[..., None] * 1.5)) * (1 - g) + np.array([.80, .55, .215]) * (.45 + .62 * L[..., None]) * g; metal *= grain ** .8
Gc = np.clip(T, 0, 1) ** .95; Gc = (Gc * .86 + L[..., None] * .14) * np.array([1.02, .98, 1.0]); sk = np.stack([ss(L, .2, .95) * .92 + .05, ss(L, .22, .97) * .72 + .03, ss(L, .24, 1.0) * .48 + .02], 2); m = mask[..., None]; s = gaussian_filter(skin.astype('f4'), .8)[..., None]
out = (metal * (1 - m) + Gc * m) * (1 - s) + sk * s; rough = np.where(skin, .55, .30 + .45 * (1 - g[..., 0])) * (1 - mask) + .14 * mask
h = gaussian_filter(L, .8) * .8 + gaussian_filter(L, 3) * .5; gx, gy = np.gradient(h, axis=1), np.gradient(h, axis=0); K = np.where(skin, 5., 8.) * (1 - .55 * mask); nz = 1 / np.sqrt(1 + (gx * K) ** 2 + (gy * K) ** 2); Nm = np.stack([-gx * K * nz * .5 + .5, gy * K * nz * .5 + .5, rough], 2)
by = lambda q: (np.clip(q, 0, 1) * 255 + .5).astype('u1'); Image.fromarray(np.dstack([by(out), by(mask)]), 'RGBA').save('game/lady/c.webp', quality=88, method=6, exact=True); Image.fromarray(by(Nm)).save('game/lady/n.webp', quality=84, method=6)

# --- out, in metres, her feet at zero ---
off = np.array([0, .952, 0]); V3 = (V2 + off) * SCALE; C3 = (C + off) * SCALE; hem = ss(-V2[:, 1], -.40, .95) * (w[:, 1] > .5); top = np.argsort(-w, 1)[:, :4]; tw = np.take_along_axis(w, top, 1); tw /= tw.sum(1, keepdims=True); parts, B = {}, b''
for name, a in (('position', V3.astype('<f4')), ('normal', N2.astype('<f4')), ('uv', UV2.astype('<f4')), ('skinWeight', tw.astype('<f4')), ('aCl', np.c_[hem, head * 1. - .5 * np.r_[loose, np.zeros(len(V2) - len(loose))]].astype('<f4')), ('index', Fn.astype('<u2').reshape(-1, 1)), ('skinIndex', top.astype('u1'))): B += b'\0' * (-len(B) % 4); parts[name] = [len(B), a.size, a.shape[1], a.dtype.str]; B += np.ascontiguousarray(a).tobytes()
assert len(V3) < 65536; open('game/lady/lady.bin', 'wb').write(B); json.dump({'parts': parts, 'bones': [[q[0], q[1], *[round(float(t), 4) for t in C3[i]]] for i, q in enumerate(BONES)]}, open('game/lady/lady.json', 'w')); print(len(V3), 'corners', len(Fn), 'faces', len(B) // 1000, 'kB; height %.2f, hem %.2f' % (V3[:len(V), 1].max(), np.hypot(V3[:, 0], V3[:, 2])[:len(V)].max()))
