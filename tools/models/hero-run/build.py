# build.py: reshapes the recorded sprint in game/hero/hero.json into a run for a man with a sword: the heels stay low, he leans into it, the free arm
# pumps from the shoulder against the legs, and the sword arm hangs back so the blade trails. The legs keep their recorded timing.
# Run once, on the untouched recording: git show 01b0ef9:game/hero/hero.json > old.json && python3 tools/models/hero-run/build.py old.json
import base64, json, sys, numpy as np
from scipy.spatial.transform import Rotation as Ro
from scipy.ndimage import gaussian_filter1d
d = json.load(open(sys.argv[1])); B = d['bones']; n = len(B); I = {b['n']: i for i, b in enumerate(B)}; par = [b['p'] for b in B]; off = np.array([b['t'] for b in B], float); c = d['clips']['run']; f = c['f']
Q = np.frombuffer(base64.b64decode(c['q']), '<i2').reshape(f, n, 4) / 32767.; H = np.frombuffer(base64.b64decode(c['h']), '<f4').reshape(f, 3).astype(float).copy(); m = f - 1  # the last frame repeats the first
def fk(q, h):
    P, R = np.zeros((n, 3)), [None] * n
    for i in range(n): r = Ro.from_quat(q[i]); R[i] = r if par[i] < 0 else R[par[i]] * r; P[i] = h if par[i] < 0 else P[par[i]] + R[par[i]].apply(off[i])
    return P, R
bind = fk(np.array([b['q'] for b in B], float), np.array(B[0]['w']))
smooth = lambda x: gaussian_filter1d(x[:m], 1.1, axis=0, mode='wrap')
unit = lambda v: v / np.linalg.norm(v)
def between(a, b): a, b = unit(a), unit(b); x = np.cross(a, b); s = np.linalg.norm(x); return Ro.from_rotvec(x / s * np.arctan2(s, a @ b)) if s > 1e-8 else Ro.identity()
F = [fk(Q[i], H[i]) for i in range(f)]; P = np.array([p for p, _ in F]); thigh = {s: smooth(np.arctan2(P[:, I[s + 'Leg'], 2] - P[:, I[s + 'UpLeg'], 2], P[:, I[s + 'UpLeg'], 1] - P[:, I[s + 'Leg'], 1])) for s in ('Left', 'Right')}
sway = thigh['Left'] - thigh['Right']; sway = sway / np.abs(sway).max(); out = np.zeros((f, n, 4)); X, Y = np.array([1., 0, 0]), np.array([0, 1., 0])
fing = unit(bind[0][I['RightHandMiddle4']] - bind[0][I['RightHand']]); blade0 = bind[1][I['RightHand']].inv().apply(unit(np.array([0, .1, 1]) + .35 * fing))
for i in range(m):
    q = [Ro.from_quat(Q[i, j]) for j in range(n)]
    # knees: past seventy degrees the bend is squeezed, so the heel no longer flies up to the hips
    for s in ('Left', 'Right'):
        k = I[s + 'Leg']; a, b = P[i, k] - P[i, I[s + 'UpLeg']], P[i, I[s + 'Foot']] - P[i, k]; bend = np.arccos(np.clip(unit(a) @ unit(b), -1, 1)); lim = np.radians(62); want = lim + (bend - lim) * .55 if bend > lim else bend
        if bend > lim: ax = unit(np.cross(a, b)); par_r = F[i][1][par[k]]; q[k] = par_r.inv() * Ro.from_rotvec(ax * (want - bend)) * par_r * q[k]
    s = sway[i]
    def W(j):
        r = q[j]; j = par[j]
        while j >= 0: r = q[j] * r; j = par[j]
        return r
    def turn(j, r): p = W(par[j]) if par[j] >= 0 else Ro.identity(); q[j] = p.inv() * r * p * q[j]
    # the trunk leans from the hips up and winds against the legs; the head looks where he is going
    for j, l, t in (('Spine', 3.5, .05), ('Spine1', 4, .07), ('Spine2', 2.5, .08)): turn(I[j], Ro.from_rotvec(Y * -t * s) * Ro.from_rotvec(X * np.radians(l)))
    for j in ('Neck', 'Head'): turn(I[j], Ro.from_rotvec(Y * .08 * s) * Ro.from_rotvec(X * np.radians(-7)))
    def aim(j, child, v): turn(I[j], between(W(I[j]).apply(off[I[child]]), np.array(v, float)))
    # left leg forward is s = 1: then the left arm is back
    a = np.radians(-8 - 38 * s); aim('LeftArm', 'LeftForeArm', (.30, -np.cos(a), np.sin(a))); b = a + np.radians(66 + 13 * s); aim('LeftForeArm', 'LeftHand', (-.10 + .06 * s, -np.cos(b), np.sin(b))); aim('LeftHand', 'LeftHandMiddle4', (-.12, -np.cos(b + .15), np.sin(b + .15)))
    a = np.radians(-34 + 11 * s); aim('RightArm', 'RightForeArm', (-.42, -np.cos(a), np.sin(a))); b = a + np.radians(14 + 6 * s); aim('RightForeArm', 'RightHand', (-.34, -np.cos(b), np.sin(b)))
    # the blade points back and a little down, and the hand stays in line with the arm that holds it: that takes a turn of the wrist
    bt = unit(np.array([-.20 - .05 * s, -.34 + .06 * s, -.92])); fd = unit(np.array([-.34, -np.cos(b), np.sin(b)])); fr = lambda u, v: np.stack([u, unit(v - u * (v @ u)), np.cross(u, unit(v - u * (v @ u)))], 1); f0 = bind[1][I['RightHand']].inv().apply(fing); q[I['RightHand']] = W(par[I['RightHand']]).inv() * Ro.from_matrix(fr(bt, fd) @ fr(blade0, f0).T)
    out[i] = np.array([r.as_quat() for r in q])
for i in range(1, m): out[i] *= np.where((out[i] * out[i - 1]).sum(1, keepdims=True) < 0, -1, 1)
for j in [I[k] for k in ('Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand')]: v = gaussian_filter1d(out[:m, j], .8, axis=0, mode='wrap' if (out[0, j] * out[m - 1, j]).sum() > 0 else 'nearest'); out[:m, j] = v / np.linalg.norm(v, axis=1, keepdims=True)
out[m] = out[0]; H[m] = H[0]
c['q'] = base64.b64encode(np.round(out * 32767).astype('<i2').tobytes()).decode(); c['h'] = base64.b64encode(H.astype('<f4').tobytes()).decode(); json.dump(d, open('game/hero/hero.json', 'w'), separators=(',', ':'))
