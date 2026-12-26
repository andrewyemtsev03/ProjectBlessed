"""The lying snow as a real surface: it settles on the terrain's height map, fills corners, drifts in the lee of posts, steps and stones, thins out where boots and wind go and dies away round everything warm.
snow.py bake -> Source/converted/SM_Snow.fbx (Nanite) and SM_Walk_<surface>.fbx (what the feet stand on), snow.npz (depth, for footsteps)      snow.py bring place"""
import math, sys, time, numpy as np; from scipy import ndimage as ND
import stage as S, layout as L, wind, glb2fbx as X, blockout as BL
from height import OUT as HF, C, X0, Z0, W, D
O = HF.rsplit('/', 1)[0]; ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); G = ND.gaussian_filter
def noise(seed, *o):
    r = np.random.default_rng(seed); n = sum(a * (lambda v: (v - v.mean()) / v.std())(G(r.normal(size=(D, W)).astype(np.float32), s)) for s, a in o); return n / math.sqrt(sum(a * a for _, a in o))
def streaks(seed, along, across):
    """noise drawn out along the wind"""
    a = math.degrees(math.atan2(wind.DIR[1], wind.DIR[0])); n = np.random.default_rng(seed).normal(size=(D * 2, W * 2)).astype(np.float32); n = ND.rotate(G(n, (across, along)), -a, reshape=False, order=1)[D // 2:D // 2 + D, W // 2:W // 2 + W]; return (n - n.mean()) / n.std()
def shelter(H, B, way, reach, fall):
    """how high something stands in front of a place, looking `way` (+1 = into the wind)"""
    o = np.zeros_like(B)
    for s in np.arange(1, reach / C): i, j = int(round(way * wind.DIR[0] * s)), int(round(way * wind.DIR[1] * s)); o = np.maximum(o, np.roll(H, (j, i), (0, 1)) - B - s * C * fall)
    return o
FEET = ('snow', 'deepsnow', 'wetstone', 'stone')
def bake():
    t = time.time(); d = np.load(HF); B, H = d['B'].astype(np.float32), d['H'].astype(np.float32); zz, xx = np.meshgrid(Z0 + (np.arange(D) + .5) * C, X0 + (np.arange(W) + .5) * C, indexing='ij')
    b2 = G(B, 2.5); gz, gx = np.gradient(b2, C); flat = ss(.52, .86, 1 / np.sqrt(1 + gx ** 2 + gz ** 2))
    a = xx * L.A[0] + zz * L.A[1]; n = xx * L.N[0] + zz * L.N[1]; s, u = L.path_uv(xx, zz); land = ss(-.35, .15, L.polydist(L.LANDING, xx, zz)); deck = (1 - ss(4.5, 4.9, np.abs(a))) * (1 - ss(1.55, 1.75, np.abs(n))); path = (1 - ss(.75, 1.55, np.abs(u))) * ss(4.4, 5.2, a) * (xx > 3)
    n1, n2 = noise(1, (38, 1), (14, .55)), noise(2, (7, 1), (3, .5)); st = streaks(3, 34, 5)
    dep = .070 + .040 * n1; dep = dep * (1 - land) + land * (.034 + .028 * n1); side = ss(.55, 1.45, np.abs(n)); dep = dep * (1 - deck) + deck * (-.012 + .038 * ss(-3.2, 2.2, a + .8 * n1) + .026 * n1 + .040 * side); dep = dep * (1 - path) + path * (.022 + .022 * n1)
    ridge = B - G(B, 7); big = B - G(B, 26); dep += .020 * st + .006 * n2 - 1.5 * np.clip(ridge, 0, .06) - .22 * np.clip(big, 0, .5); lee = shelter(H, B, 1, 1.9, .30); luv = shelter(H, B, -1, .5, .9); lee = G(lee, 3.5) * np.clip(.75 + .35 * n1 + .2 * n2, .1, 1.5); lee = lee * (1 - .45 * deck); dep += .34 * np.minimum(lee, .55) + .20 * np.minimum(luv, .45); dep = np.maximum(dep, 0) * flat; bare = ss(.012, .0, dep)
    # settle: it slides into corners and rounds itself off, but a little always stays on flat places
    lo = B + .30 * dep - .03 * (1 - flat) - .02 * (dep <= .004); T = B + dep
    for i in range(70): T = np.maximum(T + .22 * (np.roll(T, 1, 0) + np.roll(T, -1, 0) + np.roll(T, 1, 1) + np.roll(T, -1, 1) - 4 * T), lo) if i < 60 else np.maximum(G(T, .8), lo)
    T = np.minimum(T, B + .50); de = T - B - .035 * bare
    # warmth
    hr = np.full((D, W), 9., np.float32)
    for x, y, z, r in [S.HEAT0] + list(S.HEATS): q = np.sqrt((xx * 100 - x) ** 2 + (zz * 100 - y) ** 2 + ((B * 100 - z) * 1.25) ** 2) / r; hr = np.minimum(hr, q)
    hw = hr + .13 * n1 + .04 * n2 + .06 * st; keep = ss(.86, 1.22, hw); de = de * keep - .035 * (1 - ss(.80, .98, hw)); T = B + de; wet = 1 - ss(.95, 1.45, hw)
    # where the ground breaks off, the snow thins and rolls over the lip; where a wall rises, it runs into the wall
    gz, gx = np.gradient(G(B, 1.2), C); steep = np.hypot(gx, gz) > 1.75; hi, lo_ = ND.maximum_filter(B, 9), ND.minimum_filter(B, 9); lip = (B - lo_ > .28); wall = (hi - B > .10) & ~lip
    away = ND.distance_transform_edt(~(steep & lip)) * C; de = np.where(away < .30, np.minimum(de, .012 + .34 * np.maximum(away - .05, 0)) - .05 * ss(.10, .0, away), de)
    # it feathers out to nothing over bare stone instead of ending in a pillow's edge
    out = (de <= .002) & ~steep; edge = ND.distance_transform_edt(~out) * C; de = np.where(de > 0, np.minimum(de + .006 * n2, .006 + .13 * edge + .35 * np.maximum(edge - .20, 0)), de); de = np.where(de > -.01, G(de, 1.6), de)
    good = (de > -.014) & (de < .52) & (b2 > -9.5) & ~d['hole'] & ~steep & ~(ND.binary_dilation(steep & lip, iterations=2)); good = ND.binary_opening(good, np.ones((5, 5))); lab, n_ = ND.label(good); size = np.bincount(lab.ravel()); good &= size[lab] > 400
    T = B + de; ix = ND.distance_transform_edt(~good, return_distances=False, return_indices=True); far = ND.distance_transform_edt(~good); near = T[tuple(ix)]; dip = near - B      # > 0: the ground drops away here, < 0: it rises
    rim = good | (far <= np.where(dip < -.02, 3.0, 1.5)); T = np.where(good, T, np.where(dip < 0, near - .004 * far, np.maximum(near - .022 * far ** 1.5, B - .02)))
    T = np.where(good, T, T); ok = good; de = np.where(good, de, .02); gz, gx = np.gradient(np.where(rim, T, near), C); nn = 1 / np.sqrt(1 + gx ** 2 + gz ** 2)
    q = rim[:-1, :-1] & rim[1:, :-1] & rim[:-1, 1:] & rim[1:, 1:] & (ok[:-1, :-1] | ok[1:, 1:] | ok[1:, :-1] | ok[:-1, 1:]); use = np.zeros_like(rim)
    for i, j in ((0, 0), (1, 0), (0, 1), (1, 1)): use[i:D - 1 + i, j:W - 1 + j] |= q
    num = np.cumsum(use.ravel()).reshape(D, W) - 1; V = np.stack([xx, T, zz], -1)[use]; N = np.stack([-gx * nn, nn, -gz * nn], -1)[use]; col = np.stack([np.clip(de / .10, 0, 1), wet, np.clip(lee / .4, 0, 1), np.ones_like(de)], -1)[use]; j, i = np.nonzero(q); f = np.stack([num[j, i], num[j + 1, i], num[j, i + 1], num[j + 1, i + 1]], 1); F = np.r_[f[:, [0, 1, 2]], f[:, [2, 1, 3]]]
    X.write(O + '/SM_Snow.fbx', 'mesh', V[:, [0, 2, 1]] * [100., -100., 100.], N[:, [0, 2, 1]] * [1., -1., 1.], V[:, [0, 2]] / 2.36, None, col, F.astype(np.int64), np.zeros(len(F), int), ['snow']); print('snow', len(F), 'triangles', round(time.time() - t), 's'); sys.stdout.flush()
    # what one walks on: stones and snow, without their small bumps
    A = np.where(good, np.maximum(B, T), B); A = G(ND.grey_closing(A, 5), 3.2)[::3, ::3]; ax, az = xx[::3, ::3], zz[::3, ::3]; sx, ux = L.path_uv(ax, az); an, nn_ = ax * L.A[0] + az * L.A[1], ax * L.N[0] + az * L.N[1]; walk = (L.polydist(L.LANDING, ax, az) > -.25) | ((np.abs(an) < 5.6) & (np.abs(nn_) < 1.75)) | ((np.abs(ux) < 1.9) & (sx < 17) & (an > 4.2))
    q = walk[:-1, :-1] & walk[1:, :-1] & walk[:-1, 1:] & walk[1:, 1:]; use = np.zeros_like(walk)
    for i, j in ((0, 0), (1, 0), (0, 1), (1, 1)): use[i:walk.shape[0] - 1 + i, j:walk.shape[1] - 1 + j] |= q
    num = np.cumsum(use.ravel()).reshape(use.shape) - 1; A = np.where(np.abs(nn_) < 1.75, np.where(np.abs(an) < 4.6, np.maximum(A, -.01), A), A); V = np.stack([ax, A, az], -1)[use]; j, i = np.nonzero(q); f = np.stack([num[j, i], num[j + 1, i], num[j, i + 1], num[j + 1, i + 1]], 1); F = np.r_[f[:, [0, 1, 2]], f[:, [2, 1, 3]]]
    dd = ND.median_filter(np.maximum(G(np.where(good, de, 0), 2.5), 0)[::3, ::3], 5); ww = G(wet, 2.5)[::3, ::3]; kind = np.where((ww > .45) & (dd < .06), 2, np.where(dd > .06, 1, np.where(dd > .012, 0, 3))); kind = ND.median_filter(kind, 5)[j, i]; kind = np.r_[kind, kind]
    for k, nm in enumerate(FEET):      # one piece per surface, so a step knows what it lands on
        f = F[kind == k]; u, v = np.unique(f, return_inverse=True); X.write(f'{O}/SM_Walk_{nm}.fbx', 'mesh', V[u][:, [0, 2, 1]] * [100., -100., 100.], np.tile([0., 0, 1], (len(u), 1)), V[u][:, [0, 2]], None, None, v.reshape(-1, 3).astype(np.int64), np.zeros(len(f), int), ['walk']); print('walk', nm, len(f), 'triangles')
    np.savez_compressed(O + '/snow.npz', depth=np.where(good, np.maximum(de, 0), 0).astype(np.float32), wet=wet.astype(np.float32), top=np.where(good, np.maximum(B, T), B).astype(np.float32))
    from PIL import Image; l = np.clip((gx * .5 - gz * .3 + .8) * nn, 0, 1); c = np.where(good[..., None], np.stack([l * .9, l * .95, l], -1), np.stack([l * .3, l * .28, l * .25], -1) * (1 - .5 * wet[..., None])); Image.fromarray((c * 255).clip(0, 255).astype('u1')).save('A:/ProjectBlessed/tmp/viktor/snow.png'); print('done', round(time.time() - t), 's')
def bring():
    import os, ue, terrain as T; from import_mesh import AT, SM, OT; import json
    for n, m in (('SM_Snow', '/Game/Materials/M_Shrine_Drift.M_Shrine_Drift'), *((f'SM_Walk_{k}', '') for k in FEET)):
        p = f'{T.F}/{n}'
        if ue.call(AT, 'exists', dict(path=p)): ue.call(AT, 'delete', dict(path=p))
        r = ue.call(SM, 'import_file', dict(folder_path=T.F, asset_name=n, source_file=f'{O}/{n}.fbx', import_materials=False, import_textures=False, combine_meshes=True), 900)[0]
        if m: ue.call(SM, 'set_nanite_enabled', dict(mesh=r, enabled=True), 900); [ue.call(SM, 'set_material', dict(mesh=r, slot_name=q, material=dict(refPath=m))) for q in ue.call(SM, 'get_material_slots', dict(mesh=r))]
        else: b = json.loads(ue.call(OT, 'get_properties', dict(instance=r, properties=['BodySetup'])))['BodySetup']; ue.call(OT, 'set_properties', dict(instance=b, values=json.dumps(dict(CollisionTraceFlag='CTF_UseComplexAsSimple'))))
        ue.call(AT, 'save_assets', dict(asset_paths=[p])); print(n, 'in')
def place():
    from dress import wipe, add; from import_mesh import X as TX; wipe('Snow'); add([('/Game/Shrine/Terrain/SM_Snow', 'Snow_Lying', TX(), 'Snow', {})])
if __name__ == '__main__':
    for k in sys.argv[1:]: globals()[k]()
