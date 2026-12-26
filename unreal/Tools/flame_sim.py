"""A small 2D combustion simulation (semi-Lagrangian, FFT pressure, vorticity confinement) baked to an 8x8 looping flipbook.
R = heat, G = fuel still unburnt (white core), B = thin smoke. Own work, no outside source. flame_sim.py out.png [preview.png]"""
import sys, numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
W, H = 176, 352; rng = np.random.default_rng(11); Y, X = np.mgrid[0:H, 0:W].astype(np.float32)     # y = 0 is the bottom
kx = np.fft.fftfreq(W) * 2 * np.pi; ky = np.fft.fftfreq(H * 2) * 2 * np.pi; KX, KY = np.meshgrid(kx, ky); K2 = KX**2 + KY**2; K2[0, 0] = 1
def project(u, v):
    U = np.concatenate([u, u[::-1]]); V = np.concatenate([v, -v[::-1]]); fu, fv = np.fft.fft2(U), np.fft.fft2(V); d = (KX * fu + KY * fv) / K2
    return np.fft.ifft2(fu - KX * d).real[:H].astype(np.float32), np.fft.ifft2(fv - KY * d).real[:H].astype(np.float32)
def adv(q, u, v, dt, o=1): return map_coordinates(q, [Y - (v + UP) * dt, X - (u + PINCH) * dt], order=o, mode='constant', cval=0, prefilter=False)
u = np.zeros((H, W), np.float32); v = u.copy(); T = u.copy(); S = u.copy(); Q = u.copy(); frames = []; dt = 1.0; WARM = 150; EVERY = 3; N = 64; OV = 16
UP = 1.9 * np.clip((Y - 4) / 30, 0, 1)                                        # draught through the bowl keeps the tongues upright
PINCH = -(X - W / 2) / W * 1.5 * np.exp(-((Y - 60) / 60)**2)
lumps = [(rng.uniform(-1, 1), rng.uniform(.5, 1.1), rng.uniform(0, 6.28), rng.uniform(.035, .11)) for _ in range(9)]
for t in range(WARM + (N + OV) * EVERY):
    src = np.zeros((H, W), np.float32)
    for cx, a, ph, w in lumps:
        x = W / 2 + cx * W * .20 + 3 * np.sin(t * w * .7 + ph); s = 5.5 + 2 * np.sin(t * w + ph); src += a * (.45 + .75 * max(0, np.sin(t * w * 1.3 + ph * 2))) * np.exp(-((X - x)**2 + ((Y - 14) * 1.2)**2) / (2 * s * s))
    src = np.clip(src * 1.5, 0, 1); Q = np.maximum(Q, src); T = np.maximum(T, src)
    v += dt * (.105 * T - .012 * S); u += dt * .012 * T * np.sin(t * .021)                                                              # hot gas climbs
    w = np.gradient(v, axis=1) - np.gradient(u, axis=0); aw = gaussian_filter(np.abs(w), 1.0); gy, gx = np.gradient(aw); m = np.sqrt(gx * gx + gy * gy) + 1e-5; u += .24 * dt * gy / m * w; v -= .24 * dt * gx / m * w
    if t % 4 == 0: n = gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), 5) * 5; u += n * .55 * np.clip(T * 2, 0, 1)
    u, v = project(u, v); u *= .995; v *= .995; edge = np.clip(np.minimum(X, W - 1 - X) / 20, 0, 1) * np.clip((H - 1 - Y) / 30, 0, 1); u *= .9 + .1 * edge; v *= .9 + .1 * edge
    uu, vv = adv(u, u, v, dt), adv(v, u, v, dt); T, S, Q = adv(T, u, v, dt), adv(S, u, v, dt), adv(Q, u, v, dt); u, v = uu, vv
    burn = np.minimum(Q, .020); Q -= burn; T = np.clip(T + burn * .8 - .0055 - .012 * T * T * T - .010 * T, 0, 1.2); S = np.clip(S * .985 + .02 * ((T > .02) & (T < .18)), 0, 1)
    if t >= WARM and (t - WARM) % EVERY == 0: frames.append(np.stack([T, Q, S], -1).copy())
F = np.stack(frames); L = F[:N].copy()
for i in range(OV): a = (i + .5) / OV; L[i] = F[i] * a + F[N + i] * (1 - a)              # the end melts into the beginning
fade = (np.clip(np.minimum(X, W - 1 - X) / 14, 0, 1) * np.clip((H - 1 - Y) / 40, 0, 1))[None, :, :, None]; L = np.clip(L * fade, 0, 1)
cw, ch = 256, 512; at = Image.new('RGB', (cw * 8, ch * 8))
for i in range(N): at.paste(Image.fromarray((np.sqrt(L[i, ::-1]) * 255).astype(np.uint8)).resize((cw, ch), Image.BICUBIC), (i % 8 * cw, i // 8 * ch))
at.save(sys.argv[1]); print(at.size, 'max heat height', [int(np.max(np.nonzero(L[i, :, :, 0].max(1) > .1)[0])) for i in range(0, N, 8)])
if len(sys.argv) > 2:
    p = Image.new('RGB', (W * 6, H))
    for k in range(6):
        h = L[k * 9, ::-1]; q = h[..., 0]; c = np.stack([np.clip(q * 3.2, 0, 1), np.clip(q * 1.9 - .22, 0, 1)**1.3, np.clip(q * 1.4 - .62, 0, 1) + h[..., 1] * .2], -1); p.paste(Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)), (k * W, 0))
    p.save(sys.argv[2])
