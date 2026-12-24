# sounds.py: the Lady's sounds. Glass, stone, wet air and heat; nothing musical, no voice. Glass is built the way it breaks: many small real
# clinks (Kenney, Interface Sounds, CC0) at different sizes, thrown close together and thinning out. Air, booms and the slide of glass: SFX Kit
# (npm @fastmotion/sfx, CC0). Stone steps and slams come from game/snd. Raw recordings are kept in src/.
# Run from the repository root (needs ffmpeg): python3 tools/lady/sounds.py
import glob, os, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; rng = np.random.default_rng(11); SRC = 'tools/lady/src/'
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
slow = lambda x, r: np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def cut(x, lo=None, hi=None):
    if lo: x = sosfiltfilt(butter(2, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfiltfilt(butter(2, hi, 'low', fs=SR, output='sos'), x)
    return x
unit = lambda x: x / (np.abs(x).max() + 1e-9)
S = lambda n, r=1, lo=None, hi=None: unit(cut(slow(load(glob.glob(SRC + n + '.*')[0]), r), lo, hi))
Q = lambda n, r=1, lo=None, hi=None: unit(cut(slow(load(f'game/snd/{n}.wav'), r), lo, hi))
CL = [unit(load(f'{SRC}glass{i}.wav')) for i in range(1, 7)]; CL = [c[np.nonzero(np.abs(c) > .02)[0][0]:][:int(.35 * SR)] for c in CL]; ST = [unit(load(f'game/snd/stone{i}.wav')) for i in range(8)]
def mix(*L):
    y = np.zeros(max(int(t * SR) + len(x) for x, g, t in L))
    for x, g, t in L: i = int(t * SR); y[i:i + len(x)] += x * g
    return y
# n pieces of glass at the given times; big ones are slow and low, splinters quick and high
def glass(times, lo=.55, hi=1.9, damp=.09, src=CL):
    L = []
    for t in times: r = lo * (hi / lo) ** rng.random(); c = slow(src[rng.integers(len(src))], r); c = c * np.exp(-np.arange(len(c)) / SR / (damp * (.4 + 1.2 * rng.random()) / r ** .5)); L.append((c, .25 + .75 * rng.random() ** 2, max(0, t)))
    return unit(mix(*L))
burst = lambda n, T, k=3.: np.sort(rng.exponential(T / k, n)); even = lambda n, a, b: a + (b - a) * np.sort(rng.random(n)); rise = lambda n, T: T * np.sort(rng.random(n)) ** .45
def noise(T, lo, hi): return unit(cut(rng.standard_normal(int(T * SR)), lo, hi))
def env(x, pts): t, v = zip(*pts); return x * np.interp(np.arange(len(x)) / SR, t, v)
# heat: air that tears, with small snaps in it
def heat(T, lo=300, hi=5200): n = noise(T, lo, hi); m = np.interp(np.arange(len(n)), np.linspace(0, len(n), int(T * 26)), .55 + .45 * rng.random(int(T * 26))); k = np.zeros(len(n)); p = rng.integers(0, len(n) - 400, int(T * 38)); k[p] = rng.random(len(p)) ** 3 * 3; k = np.convolve(k, np.exp(-np.arange(300) / 40) * rng.standard_normal(300), 'same'); return unit(n * m * .5 + cut(k, 1200) * .5)
# stone over stone: it catches and lets go
def grind(T): n = noise(T, 60, 900); a = np.abs(cut(rng.standard_normal(len(n)), None, 14)); a = a / a.max(); return unit(n * (.25 + a) + .4 * noise(T, 900, 3500) * a ** 2)
def loud(x): return max(np.sqrt(np.mean(x[i:i + 2205] ** 2)) for i in range(0, max(1, len(x) - 2205), 1100))
def save(n, x, db, L=None, tail=.2):
    x = cut(x, 32); e = np.nonzero(np.abs(x) > np.abs(x).max() * .004)[0]; x = x[max(0, e[0] - 60):e[-1] + 1]; x = x[:int(L * SR)] if L else x; x = x * 10 ** (db / 20) / loud(x); k = min(len(x) // 2, int(tail * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; x[:120] *= np.linspace(0, 1, 120)
    x = np.where(np.abs(x) > .6, np.sign(x) * (.6 + .3 * np.tanh((np.abs(x) - .6) / .3)), x); w = wave.open(f'game/lady/snd/lady{n}.wav', 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close(); print(f'{n:8s} {len(x) / SR:.2f}s loud {20 * np.log10(loud(x)):.1f} dB peak {np.abs(x).max():.2f}')
for i in range(4): save(f'crack{i}', mix((glass(burst(9, .16), .6, 1.7, .05), 1, 0), (Q(f'dent{i}', .8, 150, 4500), .35, 0), (noise(.05, 1500, 9000) * np.exp(-np.arange(int(.05 * SR)) / 300), .5, 0)), -21, .45)
for i in range(3): save(f'shat{i}', mix((glass(burst(70, 1.0), .42, 2.1, .08), 1, 0), (glass(burst(26, .12), .35, .9, .10), .9, 0), (S('boom-hit-medium', 1.2, 40, 2500), .7, 0), (Q('burst0', .9, 80, 6000), .5, 0)), -17, 1.5, .5)
for i in range(2): save(f'turn{i}', mix((S('whoosh-medium-hard', .85 + i * .06, 90, 7000), 1, 0), (glass(even(34, .05, .62), .6, 1.5, .045), .55, 0), (S('foley-glass-slide', .7, 200, 7000), .35, .05)), -18, 1.0, .3)
for i in range(2): save(f'rush{i}', mix((S('whoosh-fast-hard', .62 + i * .05, 70, 6000), 1, 0), (glass(even(30, 0, .7), .5, 1.3, .05), .5, 0), (grind(.7), .35, .02)), -17, .95, .3)
for i in range(2): save(f'wind{i}', mix((env(glass(rise(34, .72), .7, 1.6, .035), [(0, .1), (.7, 1), (.9, .8)]), 1, 0), (env(S('foley-glass-slide', .6 + i * .1, 200, 6000), [(0, .2), (.6, 1)]), .4, 0)), -25, .85, .15)
save('open0', mix((env(heat(1.7), [(0, 0), (1.45, 1), (1.7, .7)]), 1, 0), (env(glass(rise(40, 1.5), .8, 2.2, .04), [(0, .1), (1.5, 1)]), .45, 0), (env(S('bass-rumble-medium', 1, 35, 300), [(0, .2), (1.4, 1)]), .6, 0)), -20, 1.7, .25)
save('blaze0', mix((env(heat(5.0, 140, 3800), [(0, 1), (.25, .8), (4.2, .75), (5, .3)]), 1, 0), (S('boom-hit-strong', .9, 35, 1600), .9, 0), (env(noise(5, 60, 260), [(0, .9), (4.5, .7), (5, 0)]), .7, 0), (glass(even(50, .1, 4.6), .9, 2.4, .03), .16, 0)), -18, 5, .6)
for i in range(3): save(f'tear{i}', mix((env(heat(.8, 1400, 9000), [(0, 1), (.12, .6), (.8, 0)]), 1, 0), (Q('thump0', 1.5 + i * .15, 60, 900), .6, 0), (glass(burst(4, .1), 1.1, 2.0, .04), .25, .01)), -23, .7, .35)
for i in range(2): save(f'grind{i}', mix((env(grind(2.0), [(0, .3), (.3, 1), (1.6, .9), (2, 0)]), 1, 0), (S('bass-rumble-medium', 1.0, 35, 260), .8, 0), *[(slow(ST[rng.integers(8)], .5), .3, t) for t in even(12, .1, 1.6)]), -19, 2.0, .5)
for i in range(2): save(f'stone{i}', mix((S('boom-hit-strong', 1.05, 35, 2200), 1, 0), (Q(f'slam{i}', .75, 50, 5000), .8, 0), *[(slow(ST[rng.integers(8)], .35 + .5 * rng.random()), .35 + .4 * rng.random(), t) for t in burst(34, 1.0)]), -16, 1.5, .5)
for i in range(3): save(f'drag{i}', mix((S('foley-glass-slide', .55 + i * .07, 150, 5000), 1, 0), (glass(even(5, .02, .3), .6, 1.2, .04), .35, 0), (grind(.4), .25, 0)), -28, .5, .2)
save('fall0', mix((glass(burst(90, 1.6, 2.4), .36, 1.9, .10), 1, 0), (S('boom-hit-strong', .85, 32, 1500), 1, 0), (Q('slam0', .6, 40, 4000), .7, .05), (Q('dent2', .55, 80, 4000), .5, .12), (Q('dent0', .6, 80, 4000), .4, .34)), -16, 2.2, .8)
for i in range(2): save(f'shed{i}', mix((glass(burst(40, .4), .5, 1.6, .06), 1, 0), (S('whoosh-fast-hard', .8 + i * .08, 120, 8000), .9, 0)), -18, .8, .3)
save('out0', mix((env(heat(1.1, 200, 4000), [(0, 1), (.2, .5), (1.1, 0)]), 1, 0), (env(S('whoosh-slow-medium', .8, 60, 2500), [(0, 1), (1.2, .4)]), .8, 0)), -22, 1.2, .5)
# her one iron foot, coming down on wet stone, and what it does to the glass above it
for i in range(4): save(f'step{i}', mix((Q(f'slam{i % 2}', 1.15 + i * .07, 45, 2600), 1, 0), (Q(f'dent{i % 3}', .62 + i * .05, 180, 5000), .42, .004), (slow(ST[i * 2], .55), .6, .01), (env(noise(.28, 900, 7000), [(0, 0), (.02, 1), (.28, 0)]), .22, .02), (glass(burst(5, .16), .7, 1.5, .035), .24, .03)), -21, .5, .2)
# the eyes catch: air dries out, a few panes tick
for i in range(2): save(f'glint{i}', mix((env(heat(.6, 1800, 9500), [(0, 0), (.5, 1), (.6, .8)]), 1, 0), (glass(rise(12, .52), 1.3, 2.6, .025), .7, 0), (env(S('whoosh-slow-medium', 1.5, 200, 3000), [(0, .2), (.5, 1)]), .4, 0)), -22, .62, .08)
for i in range(2): save(f'glance{i}', mix((S('whoosh-fast-hard', .95 + i * .08, 120, 7000), .9, 0), (env(heat(.8, 160, 5000), [(0, .5), (.12, 1), (.45, .8), (.8, 0)]), 1, 0), (S('boom-hit-medium', 1.1, 40, 1200), .55, 0)), -17, .8, .3)
for i in range(4): save(f'tick{i}', mix((slow(ST[(i * 3 + 1) % 8], 1.1 + .15 * i), 1, 0), (env(noise(.09, 700, 6000), [(0, 1), (.015, .5), (.09, 0)]), .8, 0), (slow(ST[(i * 3 + 2) % 8], 1.6), .5, .05 + .03 * i)), -27, .25, .1)
for i in range(4): save(f'chunk{i}', mix((Q(f'slam{i % 2}', .82 + .11 * i, 50, 3200), 1, 0), (slow(ST[i], .42), .9, .01), (slow(ST[7 - i], .6), .5, .09), (S('boom-hit-medium', 1.5, 45, 700), .35, 0)), -23, .5, .2)
save('waltz0', mix(*[(S('whoosh-medium-hard', .78 + .05 * k, 80, 7000), .8, .52 * k) for k in range(5)], (glass(even(120, .05, 2.6), .5, 1.6, .045), .5, 0), (env(grind(2.8), [(0, 0), (.3, 1), (2.5, .8), (2.8, 0)]), .4, 0)), -18, 2.9, .4)
save('leak0', mix((env(heat(2.6, 90, 2600), [(0, 0), (.5, 1), (1.8, .8), (2.6, 0)]), 1, 0), (env(S('bass-rumble-medium', .8, 32, 240), [(0, .3), (1, 1), (2.6, .2)]), .8, 0), (glass(even(26, .2, 2.4), .8, 2.2, .04), .2, 0)), -20, 2.6, .6)
# glass coming down again, after it was thrown up
save('pour0', mix((glass(np.r_[burst(60, 1.3, 1.6), burst(50, 2.2, 1.2)], .5, 2.2, .07), 1, 0), (glass(even(16, .1, 1.4), .34, .7, .1), .5, 0)), -20, 2.6, .8)
