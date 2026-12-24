# build.py: the two parts of the ribbon hero that are not loose cloth: hands with long pointed fingers, and pointed heels. Round shapes along the
# joints of game/hero/hero.json, melted together. Everything else about him is woven live by game/js/silk.js, after concept.jpg (the owner's picture).
# Writes game/hero/silk.json. Run from the repository root: python3 tools/models/hero-silk/build.py
import base64, json, numpy as np
from skimage.measure import marching_cubes
J = {b['n']: (i, np.array(b['w'], float)) for i, b in enumerate(json.load(open('game/hero/hero.json'))['bones'])}; at = lambda n: J[n][1].copy(); V = lambda *a: np.array(a, float); unit = lambda v: v / np.linalg.norm(v)
def part(rods, step, melt, even=False):
    lo = np.min([np.minimum(r[1], r[2]) - max(r[3], r[4]) for r in rods], 0) - .02; hi = np.max([np.maximum(r[1], r[2]) + max(r[3], r[4]) for r in rods], 0) + .02
    def field(P, full=False):
        D, A = [], []
        for _, a, b, r0, r1, *_r in rods: d = b - a; t = np.clip((P - a) @ d / max(d @ d, 1e-9), 0, 1); D.append(np.linalg.norm(P - a - t[:, None] * d, axis=1) - (r0 + (r1 - r0) * t)); A.append(t)
        D, A = np.array(D), np.array(A); m = D.min(0); r = np.array([min(x[3], x[4]) for x in rods])[D.argmin(0)]; k = .0065 if even else np.clip(r * melt, .0012, .012); f = m - k * np.log(np.exp(-(D - m) / k).sum(0).clip(1)) + k * .4; return (f, D, A) if full else f
    ax = [np.arange(l, u, step) for l, u in zip(lo, hi)]; Y = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); f = np.concatenate([field(Y[i:i + 150000]) for i in range(0, len(Y), 150000)]).reshape([len(a) for a in ax]); v, F, _, _ = marching_cubes(f, 0, spacing=(step,) * 3); v = v + lo
    N = np.stack([field(v + d) - field(v - d) for d in np.eye(3) * .0012], 1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    if (np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]]) * N[F[:, 0]]).sum() < 0: F = F[:, ::-1]
    _, D, A = field(v, True); own = D.argmin(0); Q = np.zeros((len(v), 4)); T = np.zeros((len(v), 3)); wrap = [x[5] if len(x) > 5 else 0. for x in rods]
    # where on its finger a point is: two coordinates across it and one along, so that the shader can wind a band round it
    for i, (_, a, b, r0, r1, *_r) in enumerate(rods): m = own == i; d = unit(b - a); e = unit(np.cross(d, V(0, .2, 1) if abs(d[2]) < .9 else V(0, 1, 0))); g = np.cross(d, e); o = v[m] - a; Q[m, 0], Q[m, 1], Q[m, 2] = o @ e, o @ g, o @ d + wrap[i]; T[m] = d
    if even:  # a shoe is one piece: no step in the seams where one round shape becomes the next
        S = np.exp(-(D - D.min(0)) / .010); S /= S.sum(0); Q[:] = 0; T[:] = 0
        for i, (_, a, b, *_r) in enumerate(rods): d = unit(b - a); e = unit(np.cross(V(0, .55, 1) if d[1] < -.2 or d[2] > .3 else V(0, 0, 1), V(1, 0, 0))); o = v - a; Q[:, 0] += S[i] * o[:, 0]; Q[:, 1] += S[i] * (o @ e - np.clip(o @ d, 0, np.linalg.norm(b - a)) * (d @ e)); Q[:, 2] += S[i] * (np.clip(o @ d, 0, np.linalg.norm(b - a)) + wrap[i]); T += S[i][:, None] * d
        T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    B = np.full((len(J), len(v)), 9.)
    for i, x in enumerate(rods): B[J[x[0]][0]] = np.minimum(B[J[x[0]][0]], D[i])
    W = np.exp(-(B - B.min(0)) / .008).T; top = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, top, 1); w /= w.sum(1, keepdims=True); wi = np.round(w * 255).astype(int); wi[:, 0] += 255 - wi.sum(1); return v, N, F, Q, T, top, wi
out = []
for s, k in (('Left', 1), ('Right', -1)):
    H, M = at(s + 'Hand'), at(s + 'HandMiddle4'); d = unit(M - H); z = V(0, 0, 1.); z = unit(z - d * (z @ d)); n = np.cross(d, z) * k; hand = s + 'Hand'; R = [(hand, H - d * .012, H + d * .040, .016, .021, 0), (hand, H + d * .035 - z * .010, H + d * .066 - z * .014, .015, .013, .05), (hand, H + d * .035 + z * .010, H + d * .066 + z * .014, .015, .012, .05)]
    if k > 0:  # the free hand: slim fingers, a little bent and apart, drawn out to points
        for o, l, c, sp in ((-.025, .078, .42, -.30), (-.009, .096, .30, -.10), (.008, .100, .24, .08), (.024, .088, .34, .26)):
            p = [H + d * .062 + z * o]; e = unit(d + z * sp)
            for j, (f, a) in enumerate(((.40, .1), (.33, 1.), (.27, 1.5))): p.append(p[-1] + unit(e * np.cos(c * a) - n * np.sin(c * a)) * l * f)
            for j, (r0, r1) in enumerate(((.0088, .0074), (.0074, .0054), (.0054, .0012))): R.append((hand, p[j], p[j + 1], r0, r1, .1 + j * l * .35))
        a = H + d * .016 + z * .018; b = a + unit(d * .75 + z * .8 - n * .2) * .042; c = b + unit(d * .95 + z * .25 - n * .3) * .046; R += [(hand, a, b, .011, .0082, 0), (hand, b, c, .0082, .0014, .04)]
    else:  # the other is closed round a grip
        g = M * .98 + H * .02
        for o in (-.029, -.010, .009, .028):
            t = np.linspace(-1.9, 2.15, 7); p = [g + z * o + (d * np.cos(x) + n * np.sin(x)) * .030 for x in t]; r = np.linspace(.0100, .0040, 7)
            for j in range(6): R.append((hand, p[j], p[j + 1], r[j], r[j + 1], .1 + j * .017))
        R += [(hand, H + d * .02 + z * .018, H + d * .055 + z * .048 + n * .012, .0115, .0088, 0), (hand, H + d * .055 + z * .048 + n * .012, g + z * .044 + n * .034, .0088, .003, .04)]
    out.append((0, part(R, .0034, .30)))
    A, B, E = at(s + 'Foot'), at(s + 'ToeBase'), at(s + 'Toe_End'); f = unit((E - A) * V(1, 0, 1)); h = A - f * .018; ball = V(B[0], .030, B[2]) + f * .012; tip = V(E[0], .0085, E[2]) + f * .062; heel = V(h[0], .098, h[2]); up = V(0, 1, 0)
    # one sleek line from the ankle over the instep to the point, a small cup for the heel, and the spike under it
    top = V(A[0], A[1], A[2]) + f * .004; mid = top * .45 + ball * .55 + f * .004 + up * .004; nose = ball * .42 + tip * .58 + up * .002; F_, T_ = s + 'Foot', s + 'ToeBase'
    out.append((1, part([(F_, top + up * .012, top, .022, .025, 0), (F_, top, mid, .025, .0235, .012), (F_, mid, ball, .0235, .0225, .07), (T_, ball, nose, .0225, .0130, .12), (T_, nose, tip, .0130, .0050, .17), (F_, top - f * .004, heel + f * .004, .024, .0215, .012), (F_, heel + f * .004, (heel + ball) / 2 + up * .006, .0205, .0175, .04), (F_, (heel + ball) / 2 + up * .006, ball, .0175, .020, .07), (F_, heel - f * .008 - up * .006, V(h[0], .0, h[2]) - f * .012, .0135, .0066, .06)], .0036, 0, True)))
b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode(); pad = lambda a: np.c_[a, np.zeros(len(a))]; c = lambda i: np.concatenate([q[i] for _, q in out]); base = np.cumsum([0] + [len(q[0]) for _, q in out]); F = np.concatenate([q[2] + base[i] for i, (_, q) in enumerate(out)]); v = c(0); R = np.concatenate([np.tile([255 * (g == 0), 255 * (g == 1), 0, 0], (len(q[0]), 1)) for g, q in out])
json.dump({'G': {'silk': {'n': len(v), 'p': b64(np.round(pad(v / 2.2) * 32767).astype('<i2')), 'nm': b64(np.round(pad(c(1)) * 127).astype('i1')), 'uv': b64(np.zeros((len(v), 2), '<u2')), 'q': b64(np.round((c(3) / .5).clip(-1, 1) * 32767).astype('<i2')), 'tg': b64(np.round(pad(c(4)) * 127).astype('i1')), 'j': b64(c(5).astype('u1')), 'w': b64(c(6).astype('u1')), 'r': b64(R.astype('u1')), 'i': b64(F.astype('<u2' if len(v) < 65536 else '<u4').reshape(-1))}}}, open('game/hero/silk.json', 'w'), separators=(',', ':')); print(len(v), 'points', len(F), 'triangles')
