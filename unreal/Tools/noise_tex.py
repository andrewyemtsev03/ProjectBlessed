"""Tileable noise for materials: R soft fbm, G ridged, B cells, A fine."""
import os, numpy as np; from PIL import Image
OUT = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/../Source/blockout'); N = 1024
def spec(seed, lo, hi, p):
    r = np.random.default_rng(seed); f = np.fft.fft2(r.normal(size=(N, N))); k = np.hypot(np.fft.fftfreq(N) * N, (np.fft.fftfreq(N) * N)[:, None]); a = np.where((k >= lo) & (k <= hi), np.maximum(k, 1) ** -p, 0); v = np.fft.ifft2(f * a).real; return v / v.std()
def u(v): from_ = np.sort(v.ravel())[::997]; return np.interp(v, from_, np.linspace(0, 1, len(from_)))
from scipy.spatial import cKDTree
r = np.random.default_rng(3); P = r.random((300, 2)); Q = np.concatenate([P + (i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)]); g = np.stack(np.meshgrid(np.arange(N), np.arange(N)), -1).reshape(-1, 2) / N; d = cKDTree(Q).query(g, k=2, workers=4)[0]
A = np.stack([u(spec(1, 2, 300, 1.7)), 1 - np.clip(np.abs(spec(2, 3, 200, 1.6)) / 1.6, 0, 1), np.clip((d[:, 1] - d[:, 0]) * 26, 0, 1).reshape(N, N), u(spec(4, 24, 400, .9))], -1)
Image.fromarray((A * 255).round().astype(np.uint8), 'RGBA').save(OUT + '/T_Noise.png'); print('noise ok')
