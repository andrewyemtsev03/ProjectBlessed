# build.py: what the hero is under his clothes: a slim figure, made of round shapes along the joints of game/hero/hero.json, melted together.
# Writes game/hero/spirit.json. The look (outlines, currents, wisps) is js/spirit.js. Run from the repository root: python3 tools/models/hero-spirit/build.py
import base64, json, numpy as np
from skimage.measure import marching_cubes
J = {b['n']: (i, np.array(b['w'], float)) for i, b in enumerate(json.load(open('game/hero/hero.json'))['bones'])}; at = lambda n: J[n][1].copy(); V = lambda *a: np.array(a, float)
S = []  # bone, from, to, radius at each end, squash in x y z, how softly it melts
def rod(b, a, c, r0, r1, sq=(1, 1, 1)): S.append((J[b][0], np.asarray(a, float), np.asarray(c, float), r0, r1, np.array(sq, float)))
rod('Hips', at('Hips') + V(-.045, -.02, 0), at('Hips') + V(.045, -.02, 0), .088, .088, (1, 1, 1.05)); rod('Spine', at('Spine') + V(0, -.03, 0), at('Spine1') + V(0, -.04, 0), .080, .080, (.88, 1, 1.12))
rod('Spine1', at('Spine1') + V(-.03, 0, 0), at('Spine1') + V(.03, 0, 0), .084, .084, (.92, 1, 1.05)); rod('Spine2', at('Spine2') + V(-.062, -.03, .006), at('Spine2') + V(.062, -.03, .006), .088, .088, (1, 1, 1.02)); rod('Neck', at('Neck') + V(0, -.03, -.004), at('Head') + V(0, .04, .004), .046, .042)
h = at('Head'); rod('Head', h + V(.004, .165, .008), h + V(.004, .165, .008), .104, .104, (1.24, .86, 1.04)); rod('Head', h + V(.004, .075, .036), h + V(.004, .10, .030), .046, .062, (1.05, 1, 1))
for s, k in (('Left', 1), ('Right', -1)):
    A, F, H, M = (at(s + n) for n in ('Arm', 'ForeArm', 'Hand', 'HandMiddle4')); rod(s + 'Shoulder', at(s + 'Shoulder') + V(k * .03, 0, 0), A + V(-k * .02, -.005, 0), .040, .050); rod(s + 'Arm', A, A + (F - A) * .45, .053, .043); rod(s + 'Arm', A + (F - A) * .45, F, .043, .034); rod(s + 'ForeArm', F, F + (H - F) * .3, .034, .037); rod(s + 'ForeArm', F + (H - F) * .3, H, .037, .021)
    d = (M - H) / np.linalg.norm(M - H); z = V(0, 0, 1.); z -= d * (z @ d); z /= np.linalg.norm(z); n = np.cross(d, z) * k
    if k > 0:  # the free hand, open. Fingers a little apart
        rod('LeftHand', H + d * .015, H + d * .062, .023, .027)
        for i, (o, l, c) in enumerate(((-.026, .056, .3), (-.009, .068, .15), (.009, .070, .1), (.026, .064, .2))): a = H + d * .070 + z * o; b = a + (d + z * o * 5) * l * .55 ; rod('LeftHand', a, b, .0095, .0085); rod('LeftHand', b, b + (d * .92 + z * o * 4 - n * c * -.8) * l * .55, .0085, .006)
        rod('LeftHand', H + d * .025 + z * .022, H + d * .060 + z * .058, .012, .009); rod('LeftHand', H + d * .060 + z * .058, H + d * .092 + z * .066, .009, .0065)
    else:  # the other one is always closed round a grip
        rod('RightHand', H + d * .01, H + d * .055, .023, .029); g = M * .98 + H * .02
        for o in (-.030, -.010, .010, .030):
            p = [g + z * o + (d * np.cos(t) + n * np.sin(t)) * .030 for t in np.linspace(-1.9, 1.9, 6)]
            for a, b in zip(p, p[1:]): rod('RightHand', a, b, .0115, .0115)
        rod('RightHand', H + d * .03 + z * .026, g + z * .046 + n * .012, .013, .010)
    U, L, T, B, E = (at(s + n) for n in ('UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End')); rod(s + 'UpLeg', U + V(0, .01, 0), U + (L - U) * .5, .082, .064); rod(s + 'UpLeg', U + (L - U) * .5, L, .064, .045); rod(s + 'Leg', L, L + (T - L) * .32 + V(0, 0, -.010), .044, .050); rod(s + 'Leg', L + (T - L) * .32 + V(0, 0, -.010), T, .050, .027)
    rod(s + 'Foot', T + V(0, -.075, -.030), T + V(0, -.02, 0), .030, .030); rod(s + 'Foot', T + V(0, -.05, .01), B + V(0, .002, 0), .034, .030, (1.1, 1, 1)); rod(s + 'ToeBase', B, E + V(0, -.004, .01), .029, .020, (1.25, .85, 1))
def field(P):
    D = np.empty((len(S), len(P)), 'f4')
    for i, (_, a, b, r0, r1, sq) in enumerate(S): q, d = (P - a) * sq, (b - a) * sq; t = np.clip(q @ d / max(d @ d, 1e-9), 0, 1); D[i] = np.linalg.norm(q - t[:, None] * d, axis=1) - (r0 + (r1 - r0) * t)
    return D
small = np.array([max(s[3], s[4]) < .016 for s in S])
def melt(D): m = D.min(0); r = np.array([min(s[3], s[4]) for s in S])[D.argmin(0)]; k = np.where(small[D.argmin(0)], .004, np.clip(r * .42, .010, .034)); return m - k * np.log(np.exp(-(D - m) / k).sum(0).clip(1)) + k * .55
step = .0085; lo, hi = V(-.72, -.03, -.16), V(.72, 1.97, .27); ax = [np.arange(l, u, step) for l, u in zip(lo, hi)]; Y = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3).astype('f4')
f = np.concatenate([melt(field(Y[i:i + 200000])) for i in range(0, len(Y), 200000)]).reshape([len(a) for a in ax]); v, F, _, _ = marching_cubes(f, 0, spacing=(step,) * 3); v = v + lo; e = .003
N = np.stack([melt(field(v + d)) - melt(field(v - d)) for d in np.eye(3) * e], 1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
if (np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]]) * N[F[:, 0]]).sum() < 0: F = F[:, ::-1]
D = field(v); nb = len(J); B = np.full((nb, len(v)), 9., 'f4')
for i, s in enumerate(S): B[s[0]] = np.minimum(B[s[0]], D[i])
W = np.exp(-(B - B.min(0)) / .024).T; top = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, top, 1); w /= w.sum(1, keepdims=True); wi = np.round(w * 255).astype(int); wi[:, 0] += 255 - wi.sum(1)
# r: which garment covers this place (gloves, boots, coat), and how near it is to the heart. uv.x: how far the power has come from there
own = B.argmin(0); names = {i: n for n, (i, _) in J.items()}; R = np.zeros((len(v), 4)); hand = np.array(['Hand' in names[i] for i in own]); foot = np.array([('Foot' in names[i] or 'Toe' in names[i] or (names[i].endswith('Leg') and 'Up' not in names[i])) for i in own]); R[:, 0] = hand; R[:, 1] = foot & (v[:, 1] < .40); R[:, 2] = np.array([any(k in names[i] for k in ('Spine', 'Shoulder', 'Arm', 'Hips')) for i in own]) & (v[:, 1] < 1.53); heart = V(.02, 1.44, .06); dist = np.linalg.norm(v - heart, axis=1); R[:, 3] = np.exp(-(dist / .10) ** 2)
b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode(); pad = lambda a, z=0: np.c_[a, np.full(len(a), z)]
json.dump({'G': {'spirit': {'n': len(v), 'p': b64(np.round(pad(v / 2.2) * 32767).astype('<i2')), 'nm': b64(np.round(pad(N) * 127).astype('i1')), 'uv': b64(np.round(np.c_[dist / 1.6, v[:, 1] / 2].clip(0, 1) * 65535).astype('<u2')), 'j': b64(top.astype('u1')), 'w': b64(wi.astype('u1')), 'r': b64(np.round(R * 255).astype('u1')), 'i': b64(F.astype('<u2' if len(v) < 65536 else '<u4').reshape(-1))}}}, open('game/hero/spirit.json', 'w'), separators=(',', ':')); print(len(v), 'points', len(F), 'triangles', v.min(0).round(2), v.max(0).round(2))
