# paint.py W [sack|wood|iron]: his surfaces, as plain glTF maps: colour (alpha: the order in which he burns), normal, orm (shade, roughness, metal), glow. No light is painted in.
# From the bakes and CC0 scans of Poly Haven (hessian_230, hessian_380, rough_wood, rust_coarse_01, rusty_metal_04), in W/scans (fetch.mjs)
import sys, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates, zoom
Image.MAX_IMAGE_PIXELS = None; W = sys.argv[1]; what = sys.argv[2:] or ['sack', 'wood', 'iron']
ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); lum = lambda c: c @ np.array([.3, .59, .11], 'f4')
def scan(id, k, n, gray=False):
    f = f'{W}/scans/{id}_{k}.' + ('png' if k in 'nh' else 'jpg'); im = Image.open(f)
    if im.mode.startswith('I'): a = np.array(im).astype('f4'); im = Image.fromarray((a - a.min()) / max(1, np.ptp(a)) * 1.); return np.array(im.resize((n, n), Image.LANCZOS)).astype('f4')
    gray = gray or k == 'h'; a = np.array((im.convert('L') if gray else im.convert('RGB')).resize((n, n), Image.LANCZOS)).astype('f4') / 255; return a
class Noise:
    def __init__(s, seed): s.g = np.random.default_rng(seed).random((48, 48, 48)).astype('f4')
    def __call__(s, p, f, o=(0, 0, 0)): return map_coordinates(s.g, [(p[..., i] * f + o[i] + 7.3 * i) for i in range(3)], order=1, mode='grid-wrap')
n3 = Noise(5)
def fbm(p, f, k=3): return sum(n3(p, f * 2.1 ** i, (3.1 * i, 1.7 * i, .4 * i)) * .5 ** i for i in range(k)) / (2 - .5 ** (k - 1))
def even(x): o = np.argsort(x[::97]); s = x[::97][o]; return np.interp(x, s, np.linspace(0, 1, len(s)))  # any noise to an even spread of 0..1
def fromheight(h, k): gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5; return -gx * k, gy * k
def save(name, a, q, mode='RGB', aq=60): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1'), mode).save(f'{W}/{name}.webp', quality=q, method=5, **({'alpha_quality': aq} if mode == 'RGBA' else {})); print(name, a.shape[0])
def normal(nx, ny): l = np.sqrt(nx * nx + ny * ny + 1); return np.dstack([nx / l * .5 + .5, ny / l * .5 + .5, .5 + .5 / l])
def spread(own, *maps):  # colour runs a little way past every island, beyond that the picture rests
    d, j = distance_transform_edt(~own, return_indices=True); far = d > 14; out = []
    for m in maps: a = m[j[0], j[1]]; a[far] = m[own][::64].mean(0); out.append(a)
    return out
def tile(a, S): r = -(-S // a.shape[0]); return np.tile(a, (r, r) + (1,) * (a.ndim - 2))[:S, :S]

def sack():
    L = lambda k: np.load(f'{W}/bake_{k}.npy').astype('f4'); pos = L('pos'); own = pos[..., 3] > .5; S = len(own); k = S / 4096; p = np.stack([pos[..., 0], pos[..., 2], -pos[..., 1]], 2)[own]; del pos; no = L('nor')[..., :3][own] * 2 - 1; up = no[:, 2]; ao = L('ao')[..., 0]; col = L('col')
    has = own & (col[..., 3] > .5); c = col[..., :3]; c = spread(has, c)[0]; m = own.astype('f4'); G = lambda a, s: gaussian_filter(a * m, s * k) / np.maximum(gaussian_filter(m, s * k), 1e-3)
    # what the sculptor left grey: the torn edges
    hi, lo = c.max(2), c.min(2); pale = ((hi > .40) & (hi - lo < .17 * hi + .02)).astype('f4'); rag = ss(gaussian_filter(pale, 3 * k), .15, .6)[own]
    l = lum(c); tone = np.stack([G(c[..., i] * (1 - pale) + .30 * pale * [1, .8, .5][i], 7) for i in range(3)], 2); big = G(l, 46); fold = np.clip(G(l, 2.2) / np.maximum(big, .03), .55, 1.6)[own]; gold = ss((tone[..., 0] - tone[..., 2]) / np.maximum(hi * 0 + lum(tone), .02), .55, 1.15)[own]; del c, hi, lo, l, tone, big, col
    # two cloths: coarse sacking, and an old dark wool that was a coat once
    n1 = int(384 * k); a1 = scan('hessian_230', 'c', n1); a2 = scan('hessian_380', 'c', int(300 * k)); W1 = tile(lum(a1) / lum(a1).mean(), S); W2 = tile(lum(a2) / lum(a2).mean(), S); H1 = tile(scan('hessian_230', 'h', n1), S); H2 = tile(scan('hessian_380', 'h', int(300 * k)), S); g2 = np.zeros((S, S), 'f4'); g2[own] = gold; h = (H1 / H1.std() * g2 + H2 / H2.std() * (1 - g2) * .7); weave = (W1[own] ** 2.1 * gold + W2[own] ** 2 * (1 - gold)); del W1, W2, H1, H2, g2
    A, B, C = fbm(p, 2.2), fbm(p, 6.5), fbm(p, 23.); y = p[:, 1]
    # what he wears is told apart from far off by how light it is: a black hat, pale sacking on body, arms and face, dark wool below the rope. (Which is which: his joints)
    hd = np.load(W + '/hi.npz'); q = p[::1]; j = cKDTree(hd['V']).query(q, workers=-1)[1]; bw = hd['W'][j]; hat = ss(bw[:, 4] + bw[:, 5], .3, .7); face = ss(bw[:, 3], .4, .8) * (1 - hat); skirt = ss(1.66 + (B - .5) * .10 - y, -.02, .03) * (1 - ss(bw[:, 6] + bw[:, 8], .25, .6)) * (1 - hat) * (1 - face); del hd, j, bw
    V3 = lambda *c: np.array(c, 'f4'); rim = ss(np.hypot(p[:, 0] - .12, p[:, 2] - .10), .40, .56) * hat; g = gold[:, None]; shirt = V3(.66, .605, .49) * g + V3(.50, .465, .395) * (1 - g); wool = V3(.375, .362, .372) * g + V3(.280, .272, .295) * (1 - g); felt = V3(.150, .142, .150) * (1 - rim[:, None]) + V3(.235, .215, .200) * rim[:, None]
    base = shirt * (1 + .06 * face[:, None]); base += (wool - base) * skirt[:, None]; base += (felt - base) * hat[:, None]; al = base * (weave * (.30 + .70 * fold) * (.72 + .56 * A))[:, None]
    grey = lum(al)[:, None]; al = al * .86 + grey * .14 * np.array([1.02, 1, .95], 'f4')  # rained on for years
    # rain runs down him and leaves its marks: long stains, tide marks, rot at the hems, mould where he never dries, soot under the brim
    st = n3(p * np.array([1, .10, 1], 'f4'), 17.); stain = ss(st * .6 + B * .6, .62, .80); tide = np.exp(-((A - .52) / .012) ** 2) * .5; al *= (1 - .38 * stain)[:, None]; al *= (1 - tide * .45)[:, None]
    hem = ss(1.30 + (B - .5) * 1.1 - y, 0, .85); al *= (1 - .32 * hem)[:, None]; mould = ss(B * .7 + C * .4, .50, .72) * ss(y, 1.25, 1.95) * ss(2.55 - y, 0, .3) * ss(up, -.1, .5); al = al * (1 - .55 * mould[:, None]) + np.array([.115, .125, .070], 'f4') * (.55 * mould)[:, None]
    white = ss(C, .66, .78) * ss(A, .5, .7) * (1 - hem) * .22; al = al * (1 - white[:, None]) + np.array([.42, .41, .36], 'f4') * white[:, None]
    al *= (1 - .62 * rag * (.5 + C))[:, None]; dirt = ss(1 - ao[own], .35, .95) * (.6 + .8 * B); al *= (1 - np.clip(.42 * dirt, 0, .8))[:, None]
    # the brim has burnt through in two places. In the holes stands the fire
    hole = np.zeros(len(p), 'f4'); burnt = hole.copy(); w = n3(p, 31.) - .5
    for s in (-1., 1.):
        cs, sn = np.cos(.46 * s), np.sin(.46 * s); q = np.stack([p[:, 0] - .12 - s * .165, p[:, 2] - .405], 1); q = np.stack([cs * q[:, 0] + sn * q[:, 1], -sn * q[:, 0] + cs * q[:, 1]], 1); d = np.hypot(q[:, 0], q[:, 1] * (2.25 + .5 * (q[:, 1] > 0))) + w * .041; d = np.where((y > 2.36) & (y < 2.74) & (p[:, 2] > .16), d / .090, 9.); hole = np.maximum(hole, ss(-d, -1, -.66)); burnt = np.maximum(burnt, ss(-d, -1.75, -.85))
        d = np.hypot(p[:, 0] - .02 - s * .105, 0); q = np.stack([p[:, 0] - .02 - s * .105, -(y - 2.245)], 1); q = np.stack([cs * q[:, 0] + sn * q[:, 1], -sn * q[:, 0] + cs * q[:, 1]], 1); d = np.where((p[:, 2] > .12) & (y < 2.36), (np.hypot(q[:, 0], q[:, 1] * (2.25 + .5 * (q[:, 1] > 0))) + w * .033) / .062, 9.); burnt = np.maximum(burnt, ss(-d, -2.5, -.9) * .75)
    al *= (1 - .90 * burnt)[:, None]; q0 = hole * (.42 + .8 * fbm(p, 24., 2)); f1, f2, f3 = np.array([.50, .045, .004]), np.array([1., .17, .012]), np.array([1., .34, .040]); fire = f1 + (f2 - f1) * ss(q0, .12, .5)[:, None]; fire = fire + (f3 - fire) * ss(q0, .58, .95)[:, None]; ember = burnt ** 2 * (1 - hole) * ss(fbm(p, 50., 2), .54, .74); glow = fire * ss(hole, 0, .35)[:, None] + np.array([.85, .16, .02]) * (ember * .34)[:, None]
    rough = np.clip(.93 - .20 * hem * (.4 + C) - .06 * mould - .10 * stain, .5, 1); metal = 0 * rough
    burn = even(n3(p, 7.) * .55 + n3(p, 21.) * .3 + n3(p, 60., (1, 2, 3)) * .15) * .93 + .06; burn = burn * (1 - .8 * burnt)
    def full(v, d=0): a = np.zeros((S, S) + v.shape[1:], 'f4'); a[own] = v; return a
    C4 = full(np.c_[al, burn]); O = full(np.stack([.28 + .72 * ao[own] ** .8, rough, metal], 1)); E = full(glow); N = L('normal')[..., :2] * 2 - 1; N = np.where((np.abs(N).max(2) > .93)[..., None], 0, N); nx, ny = fromheight(gaussian_filter(h, .5), .62 / k); nx, ny = N[..., 0] * 1.15 + nx, -(-N[..., 1]) * 1.15 + ny; C4, O, E, nx, ny = spread(own, C4, O, E, nx, ny)
    save('sack_c', C4, 74, 'RGBA', 30); save('sack_n', normal(nx, ny), 66); save('sack_o', O[::2, ::2], 82); save('sack_e', np.clip(E[::2, ::2], 0, 1) ** (1 / 2.2), 88)

def wood(S=2048):
    v, u = np.mgrid[0:S, 0:S].astype('f4') / S; al = np.zeros((S, S, 3), 'f4'); h = np.zeros((S, S), 'f4'); ro = np.full((S, S), .88, 'f4'); p = np.dstack([u * 9, v * 9, 0 * u]); A, B, C = fbm(p, .9), fbm(p, 4), fbm(p, 17)
    t = scan('rough_wood', 'c', 700).transpose(1, 0, 2); th = scan('rough_wood', 'h', 700).T; tr = scan('rough_wood', 'r', 700, True).T; T, TH, TR = tile(t, S), tile(th, S), tile(tr, S); tl = lum(T); tl = tl / tl.mean(); w = v < .575
    crack = ss(-TH, -.42, -.18); bough = ((v >= .36) & (v < .575)).astype('f4')[..., None]; bark = (np.array([.250, .200, .158], 'f4') * (1 - bough) + np.array([.47, .435, .39], 'f4') * bough) * (tl ** 1.25 * (.62 + .75 * A))[..., None]; bark = bark * (1 - .35 * ss(B, .5, .75))[..., None] + np.array([.10, .115, .06], 'f4') * (.28 * ss(B * .6 + C * .5, .55, .75))[..., None]; bark *= (1 - .75 * crack)[..., None]; pale = ss(tl, 1.15, 1.5) * .35; bark = bark * (1 - pale)[..., None] + np.array([.40, .37, .33], 'f4') * pale[..., None]
    foot = (v < .36) * ss(.52 + (B - .5) * .3 - u, 0, .34); bark = bark * (1 - .72 * foot)[..., None] + np.array([.045, .036, .028], 'f4') * (.72 * foot)[..., None]; al[w] = bark[w]; h[w] = (TH * 5.5 + tl * .5)[w]; ro[w] = np.clip(.98 - .15 * (1 - TR) - .38 * foot * (.5 + C), .4, 1)[w]
    r = (v >= .575) & (v < .705); f = np.sin((v * 260 + 1.2 * np.sin(u * 2 * np.pi * 14)) * 2 * np.pi * .35 + n3(np.dstack([u * 48, v * 260, 0 * u]), 1) * 5); hemp = np.array([.52, .445, .32], 'f4') * (.62 + .30 * f + .5 * (B - .5) + .55 * (C - .5))[..., None]; al[r] = hemp[r]; h[r] = (f * .5 + C)[r]; ro[r] = .93
    s = v >= .715; cu, cv = np.floor(u * 8), np.floor((v - .725) / .068); idx = (cu + cv * 8).astype(int) % 32; g = np.random.default_rng(3); tone = g.uniform(0, 1, 32)[idx]; lu = u * 8 - cu; lv = (v - .725) / .068 - cv; streak = n3(np.dstack([u * 40, v * 900, 0 * u]), 1); st = (np.array([.88, .795, .57], 'f4') * tone[..., None] + np.array([.62, .52, .34], 'f4') * (1 - tone[..., None])) * (.70 + .45 * streak + .3 * (B - .5))[..., None]; st *= (1 - .45 * ss(lu, .72, 1))[..., None] * (1 - .5 * ss(.14 - lu, 0, .14))[..., None] * (1 - .55 * np.exp(-((lu - .37 - .2 * tone) / .014) ** 2))[..., None]; al[s] = st[s]; h[s] = (streak * .8 - np.abs(lv - .45) * 1.2)[s]; ro[s] = .78
    burn = even((n3(p, 5.) * .6 + n3(p, 16.) * .4).ravel()).reshape(S, S); burn = np.where(s, .05 + .55 * burn, np.where(r, .1 + .6 * burn, .30 + .68 * burn)); nx, ny = fromheight(gaussian_filter(h, .7), 1.5); save('wood_c', np.dstack([al, burn]), 76, 'RGBA', 30); save('wood_n', normal(nx, ny), 74); save('wood_o', np.dstack([1 - .5 * crack * w, ro, 0 * ro]), 82)

def iron(S=2048):
    v, u = np.mgrid[0:S, 0:S].astype('f4') / S; bar = np.minimum((v / .16).astype(int), 4); bl = v < .64; x = np.where(bl, (v - bar * .16 - .004) / .152 * 1.055 - .055, .3); p = np.dstack([u * 8 + bar * 3.7, v * 8, 0 * u]); A, B, C, D = fbm(p, 1.1), fbm(p, 3.2), fbm(p, 11), fbm(p, 38, 2)
    r1 = tile(scan('rust_coarse_01', 'c', 1024), S); h1 = tile(scan('rust_coarse_01', 'h', 1024), S); r4 = tile(scan('rusty_metal_04', 'c', 1024), S); red = ss(r4[..., 0] - r4[..., 2], .02, .22); rl = lum(r1); rl = rl / rl.mean()
    heel = ss(.16 - u, 0, .16); keen = ss(x, .60, .72) * bl; edge = ss(x, .88, 1.0) * bl
    back = ss(.30 - x, 0, .30); rust = np.clip(ss(A * .45 + B * .4 + red * .45 + heel * .45 + back * .42 - keen * .9 - .16, .62, .92), 0, 1); rust = np.where(bl, rust, ss(A * .4 + B * .5 + red * .5, .28, .62)); pit = ss(C * .6 + D * .5, .60, .74) * (1 - .6 * edge)
    grind = n3(np.dstack([u * 420 + 30 * x, v * 10, 0 * u]), 1); steel = np.array([.70, .745, .79], 'f4') * (.62 + .30 * B + .14 * C)[..., None]; bev = np.array([.80, .84, .90], 'f4') * (.72 + .36 * grind)[..., None]; steel = steel * (1 - keen[..., None]) + bev * keen[..., None]
    rc = np.array([.150, .086, .056], 'f4') * (rl ** 1.4 * (.6 + .8 * B))[..., None]; bright = ss(C, .62, .8)[..., None]; rc = rc * (1 - .5 * bright) + np.array([.27, .128, .056], 'f4') * .5 * bright; al = steel * (1 - rust[..., None]) + rc * rust[..., None]; al *= (1 - .6 * pit)[..., None]
    # what they have cut: dried black-red from the edge inward, in runs
    gore = ss(B * .5 + n3(np.dstack([u * 60, x * 3., 0 * u]), 1) * .45 + ss(1 - x, .25, .8) * .22 - ss(np.abs(u - .55), .25, .5) * .3, .72, .86) * bl * .7; al = al * (1 - gore[..., None]) + np.array([.085, .018, .014], 'f4') * (.7 + .6 * C)[..., None] * gore[..., None]
    met = np.clip((1 - rust) * (1 - .7 * pit) * (1 - .85 * gore), 0, 1) * (.64 - .10 * keen) + .03; ro = np.clip((.44 + .12 * B - .08 * edge) * (1 - rust) + rust * (.80 + .15 * C), .2, 1); ro = ro * (1 - gore) + (.42 + .25 * C) * gore; ro = np.clip(ro + pit * .2, 0, 1)
    h = h1 * 2.2 * rust + B * 1.8 - pit * .75 + grind * .20 * keen + rust * .7; nx, ny = fromheight(gaussian_filter(h, .8), 1.25)
    hot = (ss(x, .70, 1.0) ** 2.2 * bl * ss(u, .02, .2) * (.55 + .6 * C)); E = np.stack([ss(hot, 0, .55), ss(hot, .12, .95) * .55, ss(hot, .5, 1.1) * .22], 2)
    burn = even((n3(p, 5.) * .6 + n3(p, 16.) * .4).ravel()).reshape(S, S) * .5 + .49; save('iron_c', np.dstack([al, burn]), 76, 'RGBA', 25); save('iron_n', normal(nx, ny), 72); save('iron_o', np.dstack([1 - .45 * pit, ro, met]), 72); save('iron_e', np.clip(E[::2, ::2], 0, 1) ** (1 / 2.2), 84)
for k in what: globals()[k]()
