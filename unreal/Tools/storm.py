"""Chains and prayer ribbons, really simulated in the shrine's wind and stored as a film of LOOP seconds that repeats without a seam.
storm.py sim    -> Source/converted: T_Storm_Move (1024 x 2048 half floats: a column per joint, a row per moment, how far it is from its place at rest in cm, alpha = roll of the link),
                   T_Storm_Rest (where every joint hangs at rest), SM_ChainsHung.fbx, storm.json (ribbons, and when chains creak and clink)
storm.py bring  -> into the editor.   The materials M_Shrine_Chain and M_Shrine_Streamer read the film (surfaces.py)."""
import json, math, os, struct, sys, time, numpy as np; import wind, stage as S
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + '/../Source/converted').replace('\\', '/'); NX, NT = 1024, 2048
WX, WZ = wind.DIR; K = wind.K; PITCH = .098
def exr(path, A, half):
    """plain uncompressed OpenEXR, RGBA"""
    h, w, _ = A.shape; t = np.dtype('<f2' if half else '<f4'); at = lambda n, ty, d: n.encode() + b'\0' + ty.encode() + b'\0' + struct.pack('<I', len(d)) + d
    ch = b''.join(c + b'\0' + struct.pack('<IIII', 1 if half else 2, 0, 1, 1) for c in (b'A', b'B', b'G', b'R')) + b'\0'; box = struct.pack('<4i', 0, 0, w - 1, h - 1)
    H = struct.pack('<II', 20000630, 2) + at('channels', 'chlist', ch) + at('compression', 'compression', b'\0') + at('dataWindow', 'box2i', box) + at('displayWindow', 'box2i', box) + at('lineOrder', 'lineOrder', b'\0') + at('pixelAspectRatio', 'float', struct.pack('<f', 1)) + at('screenWindowCenter', 'v2f', struct.pack('<ff', 0, 0)) + at('screenWindowWidth', 'float', struct.pack('<f', 1)) + b'\0'
    n = w * 4 * t.itemsize; B = A[:, :, [3, 2, 1, 0]].transpose(0, 2, 1).astype(t); o = len(H) + 8 * h
    with open(path, 'wb') as f: f.write(H); f.write(b''.join(struct.pack('<Q', o + y * (n + 8)) for y in range(h))); [(f.write(struct.pack('<iI', y, n)), f.write(B[y].tobytes())) for y in range(h)]
def gust(x, z, t):
    u = t - (x * 100 * WX + z * 100 * WZ) / wind.V; g = wind.BASE
    for a, w, p in wind.W: g = g + a * np.sin(w * u + p)
    return np.clip(g, 0, 1)
kf = lambda f: round(f / K) * K                      # nearest frequency that fits the loop
def wob(a, t, f): return .5 + .30 * np.sin(kf(f) * t + a * 2.1 + 1.3 * np.sin(kf(f * .83) * t + a)) + .20 * np.sin(kf(f * 2.9) * t - a * 3.7 + .7)
def ends():
    """spans: post top to post top; None = torn end that hangs free"""
    top = np.array((0, .90, 0)); P = lambda p: np.array(p['pos'], float) + top; L = [(P(a), P(b)) for g in S.RUNS.values() for a, b in zip(g[:-1], g[1:])]; p = S.RUNS['path'][-1]; w = S.WAY[0]['pos']; L.append((P(p), np.array((w[0] + .22, w[1] + .75, w[2] - .10)))); L.append((P(S.RUNS['stair'][-1]), None)); L.append((P(S.RUNS['far'][0]), None)); return L
def sim():
    t0 = time.time(); spans = ends(); N = []; R = np.random.default_rng(7)
    for a, b in spans:
        if b is None: n = 13; d = np.array([.5, -.8, .3]); d /= np.linalg.norm(d); a = a + d * [.2, 0, .2]; pts = a + d * (np.arange(n + 1) * PITCH)[:, None]; seg = PITCH; free = True
        else:
            d = b - a; D = np.hypot(d[0], d[2]); e = np.array([d[0], 0, d[2]]) / D; a = a + e * .17; b = b - e * .17; l = np.linalg.norm(b - a); sag = min(.215 * l ** 1.05, .62); arc = l * (1 + 8 / 3 * (sag / l) ** 2); n = round(arc / PITCH); seg = arc / n; t = np.linspace(0, 1, n + 1)[:, None]; pts = a + (b - a) * t; pts[:, 1] -= (sag * 4 * t * (1 - t))[:, 0]; free = False
        N.append((pts, seg, free))
    M = len(N); m = max(len(p) for p, _, _ in N); x = np.zeros((M, m, 3)); w = np.zeros((M, m)); L = np.ones((M, m - 1)) * PITCH; on = np.zeros((M, m - 1))
    for i, (p, s, fr) in enumerate(N): k = len(p); x[i, :k] = p; x[i, k:] = p[-1]; w[i, 1:k - (0 if fr else 1)] = 1; L[i, :k - 1] = s; on[i, :k - 1] = 1
    idx = np.arange(m)[None] * .11 + np.arange(M)[:, None] * 7.7; base = np.cumsum([0] + [len(p) for p, _, _ in N]); assert base[-1] < 700, base[-1]
    # ribbons: tied to links, to crooks, to the alcove's face
    Q = []; q = 8
    for i, (p, s, fr) in enumerate(N):
        k = len(p); l = k * s; c = 1 if fr else max(1, round(l / .85)); f = [.55] if fr else (np.arange(c) + .5) / c + R.normal(0, .05, c); Q += [dict(span=i, link=int(np.clip(round(v * (k - 1)), 2, k - 3)), len=.42 + .34 * R.random(), calm=1.0) for v in f]
    fx = [(np.array((l['pole'][0], l['pole'][1] + 2.02, l['pole'][2])), .62, 1.0) for l in S.LANTERNS] + [(np.array(S.inside(*v[:3])), v[3], .8) for v in ((-2.05, 3.05, 1.42, .95), (-1.72, 3.10, 1.42, .7), (2.0, 3.05, 1.42, .9), (1.62, 2.95, 1.42, .6), (.55, 3.72, 1.45, .7))]
    Q += [dict(at=a, len=l, calm=c) for a, l, c in fx]; J = len(Q); rl = np.array([r['len'] for r in Q]) / q; calm = np.array([r['calm'] for r in Q]); sd = R.random(J) * 50; tw = R.random(J) * 6.28
    tied = np.array([[r['span'], r['link']] if 'span' in r else [-1, 0] for r in Q]); fixed = np.array([r.get('at', (0, 0, 0)) for r in Q], float); top = lambda: np.where(tied[:, :1] >= 0, x[tied[:, 0], tied[:, 1]] - [0, .025, 0], fixed)
    y = top()[:, None] - np.arange(q + 1)[None, :, None] * rl[:, None, None] * [0, 1, 0] + np.arange(q + 1)[None, :, None] * .002 * R.normal(size=(J, 1, 3)); oy = y.copy(); ox = x.copy(); wy = np.ones(q + 1); wy[0] = 0; assert base[-1] + J * (q + 1) <= NX, (base, J)
    def pull(X, W, a, b, L, s=1.0):
        d = X[:, b] - X[:, a]; l = np.sqrt((d * d).sum(-1)) + 1e-9; ws = W[..., a] + W[..., b]; e = np.where(ws > 0, (l - L) / l / np.maximum(ws, 1), 0) * s; e = e[..., None] * d; X[:, a] += e * (W[..., a][..., None] if W.ndim > 1 else W[a][None, :, None]); X[:, b] -= e * (W[..., b][..., None] if W.ndim > 1 else W[b][None, :, None])
    ev, od = np.arange(0, m - 1, 2), np.arange(1, m - 1, 2); re, ro = np.arange(0, q, 2), np.arange(1, q, 2); h = 1 / 180.; WD = np.array([WX, 0, WZ]); SIDE = np.array([-WZ, 0, WX])
    roll = np.zeros((M, m)); rv = np.zeros((M, m))
    def step(t, blow):
        nonlocal x, ox, y, oy, roll, rv
        v = (x - ox) / h; g = gust(x[:, :1, 0], x[:, :1, 2], t) * blow; sp = (2.4 + 6.4 * g) * blow; u = sp * (.35 + 1.30 * wob(idx, t, 2.9)); cr = sp * (.9 + 1.2 * g) * (wob(idx * .5 + 3, t, 4.6) - .5) * 2; f = 1.45 * (WD * u[..., None] + SIDE * cr[..., None] - v * [1, .35, 1]); f[..., 1] += -9.8 + (wob(idx * 2.3 + 4, t, 5.1) - .5) * 26 * g
        n = x + (v * h * .9990 + f * h * h) * w[..., None]; ox = x; x = n
        for _ in range(14): pull(x, w, ev, ev + 1, L[:, ev]); pull(x, w, od, od + 1, L[:, od])
        kick = (wob(np.arange(m)[None] * 3.7 + np.arange(M)[:, None], t, 6.) - .5) * g * 300; rv += (kick - roll * 240 - rv * 7) * h; roll = np.clip(roll + rv * h, -.75, .75)
        T = top(); vy = (y - oy) / h; gy = gust(T[:, :1, None][:, 0], T[:, 2:3], t)[:, 0] * blow; uy = ((2.6 + 7.0 * gy) * calm * blow)[:, None]; s = np.arange(q + 1)[None] / q; a = sd[:, None]; fl = (wob(a - s * 1.5, t, 6.4) - .5) * 2.2; li = (wob(a + 7 - s * 1.3, t, 5.2) - .5) * 2.2
        f = 2.9 * (WD * uy[..., None] + SIDE * (fl * uy * .85)[..., None] - vy * [1, .7, 1]); f[..., 1] += -9.8 + li * uy * 2.6; n = y + (vy * h * .998 + f * h * h) * wy[None, :, None]; oy = y; y = n; y[:, 0] = T; oy[:, 0] = T
        for _ in range(5):
            pull(y, wy, re, re + 1, rl[:, None]); pull(y, wy, ro, ro + 1, rl[:, None]); d = y[:, 2:] - y[:, :-2]; l = np.sqrt((d * d).sum(-1)) + 1e-9; k = np.minimum(0, l - rl[:, None] * 1.75) / l * .22; y[:, 2:] -= k[..., None] * d; y[:, 1:-2] += (k[..., None] * d)[:, 1:]
    flat = lambda: np.concatenate([x[i, :len(p)] for i, (p, _, _) in enumerate(N)] + [y.reshape(-1, 3)])
    x0 = None
    for i in range(1400): step(0, 0)
    rest = flat().copy(); rx = x.copy(); print('rest', round(time.time() - t0), 's', base[-1], 'chain joints', J, 'ribbons', flush=True)
    steps = int(wind.LOOP / h); rows = np.zeros((NT, NX, 4), np.float32); tot = len(rest); pre = 12.0; fade = 2.0; P = np.zeros((NT, tot, 4)); lead = []; k = 0; sp = lambda t: (t % wind.LOOP)
    for i in range(int(pre / h)): t = wind.LOOP - pre + i * h; step(t, min(1, i * h / 3)); (t > wind.LOOP - fade) and lead.append(np.c_[flat(), np.r_[np.concatenate([roll[j, :len(p)] for j, (p, _, _) in enumerate(N)]), np.zeros(J * (q + 1))]])
    lead = np.array(lead); trace = np.zeros((steps, M, 3), np.float32)
    for i in range(steps + 1):
        t = i * h
        while k < NT and k * wind.LOOP / NT <= t + 1e-9: P[k] = np.c_[flat(), np.r_[np.concatenate([roll[j, :len(p)] for j, (p, _, _) in enumerate(N)]), np.zeros(J * (q + 1))]]; k += 1
        if i < steps: step(t, 1); trace[i] = [x[j, len(p) // 2 if not N[j][2] else len(p) - 1] for j, (p, _, _) in enumerate(N)]
        if i % 3000 == 0: print(' ', round(t), 's of storm', round(time.time() - t0), 's', flush=True)
    for r in range(NT):                                  # the end flows into the beginning
        t = r * wind.LOOP / NT - (wind.LOOP - fade)
        if t > 0: a = t / fade; a = a * a * (3 - 2 * a); P[r] = P[r] * (1 - a) + lead[min(len(lead) - 1, int(t / h))] * a
    d = (P[..., :3] - rest[None]) * 100; rows[:, :tot, 0] = d[..., 0]; rows[:, :tot, 1] = d[..., 2]; rows[:, :tot, 2] = d[..., 1]; rows[:, :tot, 3] = P[..., 3]; exr(OUT + '/T_Storm_Move.exr', rows, True)
    rr = np.zeros((1, NX, 4), np.float32); rr[0, :tot, :3] = rest[:, [0, 2, 1]] * 100; exr(OUT + '/T_Storm_Rest.exr', np.repeat(rr, 4, 0), False)
    print('greatest swing cm', np.abs(d[:, :base[-1]]).max(), 'ribbons', np.abs(d[:, base[-1]:]).max(), 'middle of the spans, typical sideways travel cm', [round(float(np.ptp(np.percentile((trace[:, j] @ SIDE), [5, 95])) * 100)) for j in range(M)], [round(float(np.ptp(np.percentile((trace[:, j] @ WD), [5, 95])) * 100)) for j in range(M)])
    # ---- the chain mesh, links set between the joints at rest
    import blockout as BL, glb2fbx as X; V0, F0 = BL.link_ring(18, 8, .040, .0100, 1.6); V = []; F = []; U1 = []; b = 0; rng = np.random.default_rng(4)
    for i, (p, s, fr) in enumerate(N):
        for j in range(len(p) - 1):
            a, c = rest[base[i] + j], rest[base[i] + j + 1]; e = (c - a) / np.linalg.norm(c - a); u = np.cross(e, (0, 1, 0)); u = u / np.linalg.norm(u) if np.linalg.norm(u) > .05 else np.array([1., 0, 0]); v = np.cross(u, e); r = (j % 2) * np.pi / 2 + rng.normal(0, .12) + .5; o = np.stack([e, u * np.cos(r) + v * np.sin(r), -u * np.sin(r) + v * np.cos(r)], 1)
            V.append(V0 @ o.T + (a + c) / 2); F.append(F0 + b); U1.append(np.tile([base[i] + j, 0.], (len(V0), 1))); b += len(V0)
    V, F, U1 = map(np.concatenate, (V, F, U1)); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); NN = np.zeros_like(V); [np.add.at(NN, F[:, k], n) for k in range(3)]; NN /= np.linalg.norm(NN, axis=1, keepdims=True); X.write(OUT + '/SM_ChainsHung.fbx', 'mesh', V[:, [0, 2, 1]] * [100., -100., 100.], NN[:, [0, 2, 1]] * [1., -1., 1.], np.stack([V[:, 0] + V[:, 1], V[:, 2]], -1), U1 * [1., -1.] + [0., 1.], np.ones((len(V), 4)), F.astype(np.int64), np.zeros(len(F), int), ['iron']); print('chain', len(F), 'triangles')
    # ---- when it creaks (a span comes to the end of its swing) and clinks (it is jerked)
    E = []
    for j in range(M):
        s = trace[:, j] @ SIDE + (trace[:, j] @ WD) * .6; s = np.convolve(np.r_[s, s, s], np.ones(9) / 9, 'same')[steps:2 * steps]; v = np.gradient(s, h); a = np.gradient(v, h); c = rest[base[j] + len(N[j][0]) // 2]; last = -9; lj = -9
        for i in range(1, steps):
            t = i * h
            if v[i - 1] * v[i] < 0 and t - last > .9: e = abs(a[i]); (e > 5) and (E.append([round(t, 2), j, 0, round(min(1, e / 22), 2)]), ) and (last := t)
            if abs(a[i]) > 17 and t - lj > .8: E.append([round(t, 2), j, 1, round(min(1, abs(a[i]) / 40), 2)]); lj = t
    mid = [(rest[base[j] + len(N[j][0]) // 2] * 100).round(1).tolist() for j in range(M)]; E.sort(); print('creaks', sum(e[2] == 0 for e in E), 'clinks', sum(e[2] == 1 for e in E), 'in', wind.LOOP, 's')
    json.dump(dict(joints=int(base[-1]), ribbons=[dict(node=int(base[-1] + i * (q + 1)), len=r['len'], pos=(rest[base[-1] + i * (q + 1)]).tolist(), twist=float(tw[i])) for i, r in enumerate(Q)], spans=mid, events=E), open(OUT + '/storm.json', 'w')); print('done', round(time.time() - t0), 's')
def bring():
    """film, rest pose and chain mesh into the editor"""
    import ue; from import_mesh import AT, OT, SM
    for n, c in (('T_Storm_Move', 'TC_HDR'), ('T_Storm_Rest', 'TC_HDR_F32')):
        p = f'/Game/Textures/{n}'; ue.call(AT, 'exists', dict(path=p)) and ue.call(AT, 'delete', dict(path=p)); r = ue.call('editor_toolset.toolsets.texture.TextureTools', 'import_file', dict(folder_path='/Game/Textures', asset_name=n, source_file=f'{OUT}/{n}.exr'))[0]
        print(n, ue.call(OT, 'set_properties', dict(instance=r, values=json.dumps(dict(CompressionSettings=c, SRGB=False, MipGenSettings='TMGS_NoMipmaps', NeverStream=True, Filter='TF_Bilinear' if 'Move' in n else 'TF_Nearest', AddressX='TA_Clamp', AddressY='TA_Wrap'))))); ue.call(AT, 'save_assets', dict(asset_paths=[p]))
    D = '/Game/Shrine/Made'; n = 'SM_ChainsHung'; p = f'{D}/{n}'; ue.call(AT, 'exists', dict(path=p)) and ue.call(AT, 'delete', dict(path=p)); m = ue.call(SM, 'import_file', dict(folder_path=D, asset_name=n, source_file=f'{OUT}/{n}.fbx', import_materials=False, import_textures=False, combine_meshes=True), 600)[0]; ue.call(SM, 'set_nanite_enabled', dict(mesh=m, enabled=False)); ue.call(AT, 'save_assets', dict(asset_paths=[p])); print(m)
if __name__ == '__main__': globals()[sys.argv[1]]()
