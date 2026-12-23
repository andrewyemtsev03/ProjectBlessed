# sounds.py: the Broken Wheel's sounds, mixed from real recordings: heavy shelves and rocks rolling, wood and iron dragged over a floor,
# a rusty oven door, crates, a chain. Source: the FilmCow Royalty Free Sound Effects Library (free in any game, no credit needed;
# https://filmcow.itch.io/filmcow-sfx). The raw library is not kept here. Slowed, a small heavy thing is a big one.
# Run from the repository root (needs ffmpeg): python3 tools/wheel/sounds.py <folder of the library>
import glob, json, os, subprocess, sys, wave, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; F = {os.path.basename(f)[:-4]: f for f in glob.glob(sys.argv[1] + '/**/*.wav', recursive=True)}; rng = np.random.default_rng(7)
def load(n, a=0, L=None):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', F[n], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float); return x[int(a * SR):][:int(L * SR) if L else None]
slow = lambda x, r: np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def cut(x, lo=None, hi=None):
    if lo: x = sosfiltfilt(butter(2, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfiltfilt(butter(2, hi, 'low', fs=SR, output='sos'), x)
    return x
hit = lambda x, a=.3: x[max(0, int(np.nonzero(np.abs(x) > np.abs(x).max() * a)[0][0] - .008 * SR)):]
def mix(*L):
    y = np.zeros(max(int(t * SR) + len(x) for x, g, t in L))
    for x, g, t in L: i = int(t * SR); y[i:i + len(x)] += x / (np.abs(x).max() + 1e-9) * g
    return y
def loud(x): return max(np.sqrt(np.mean(x[i:i + 2205] ** 2)) for i in range(0, max(1, len(x) - 2205), 1100))
def write(n, x):
    x = np.where(np.abs(x) > .6, np.sign(x) * (.6 + .3 * np.tanh((np.abs(x) - .6) / .3)), x); w = wave.open(f'game/snd/{n}.wav', 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close(); print(f'{n:9s} {len(x) / SR:.2f}s loud {20 * np.log10(loud(x)):.1f} dB peak {np.abs(x).max():.2f}')
def save(n, x, db, tail=.25):
    x = cut(x, 32); e = np.nonzero(np.abs(x) > np.abs(x).max() * .003)[0]; x = x[max(0, e[0] - 60):e[-1] + 1]; x = x * 10 ** (db / 20) / loud(x); k = min(len(x) // 2, int(tail * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; x[:200] *= np.linspace(0, 1, 200); write(n, x)
# one even stretch of a moving sound: its own swells are levelled out, so the game can do the swelling
def bed(names, r, L, lo, hi):
    o = np.zeros(0); f = int(.5 * SR)
    while len(o) < (L + 1.2) * SR:
        for n in names:
            x = cut(slow(load(n), r), lo, hi); e = np.sqrt(cut(x * x, None, 2.5).clip(1e-12)); on = np.nonzero(e > e.max() * .35)[0]; x = (x / (e + e.max() * .08))[on[0]:on[-1]]
            if len(x) < 2.2 * f: continue
            a = np.sin(np.linspace(0, np.pi / 2, f)); x[:f] *= a; x[-f:] *= a[::-1]
            if len(o): o = np.concatenate([o, np.zeros(len(x) - f)]); o[-len(x):] += x
            else: o = x
    return o[f:]
# a loop without a seam: its end runs into its beginning
def ring(x, L): n, f = int(L * SR), int(.6 * SR); a = np.sin(np.linspace(0, np.pi / 2, f)); y = x[:n].copy(); y[:f] = y[:f] * a + x[n:n + f] * a[::-1]; return y
unit = lambda x: x / np.sqrt(np.mean(x * x))
L = 8.4
# iron tyre and oak on wet stone: weight underneath, grain on top, and the studs of the tread knocking past unevenly
low, grain = bed(['big shelves rotated 10', 'big shelves rotated 11', 'big shelves rotated 12', 'big shelves rotated 2'], .8, L, 45, 900), bed(['wood scrape 3', 'wood scrape 5', 'scraping across floor 4'], .5, L, 160, 2200)
n = int((L + .6) * SR); kn = np.zeros(n + SR); R = [hit(cut(slow(load(f'rock {i} low'), .75), 60, 1900)) for i in range(3, 15)]; t = 0
while t < L: x = R[rng.integers(len(R))][:SR]; i = int(t * SR); kn[i:i + len(x)] += x / np.abs(x).max() * rng.uniform(.35, 1); t += rng.normal(.21, .035)
kn[:SR] += kn[int(L * SR):int(L * SR) + SR]; x = unit(low[:n]) * 1 + unit(grain[:n]) * .34 + unit(kn[:n]) * .62; x = ring(cut(x, 38), L); write('wroll0', x / np.sqrt(np.mean(x * x)) * 10 ** (-23 / 20))
# the same wheel when it means it: iron biting stone
g1, g2 = bed(['metal dragged on floor 13', 'metal dragged on floor 14', 'metal dragged on floor 7', 'metal dragged on floor 8'], .34, L, 220, 2600), bed(['rumbling 8'], .9, L, 60, 700); x = unit(g1[:n]) * .8 + unit(g2[:n]) * .75 + unit(grain[:n][::-1]) * .5; x = ring(cut(x, 50), L); write('wgrind0', x / np.sqrt(np.mean(x * x)) * 10 ** (-25 / 20))
# old iron and oak complaining
for i, (o, r, a, l) in enumerate([(3, .62, .85, 2.3), (4, .58, 1.85, 1.1), (9, .66, 1.75, 1.15)]): x = cut(slow(load(f'rusty oven {o}'), r), 90, 2600)[int(a * SR):][:int(l * SR)]; k = int(.18 * SR); x[:k] *= np.linspace(0, 1, k) ** 2; save(f'wcreak{i}', x, -24, .5)
# he goes over: the rim lands, the frame follows, then it rocks itself still, faster and quieter
W = [hit(cut(slow(load(f'wood hitting ground {i}'), .5), 45, 2400)) for i in (7, 11, 12, 13, 14)]
def crash(a, b, c, k):
    S = [(cut(slow(hit(load(a)), .5), 45, 2600), 1, 0), (W[k], .95, 0), (cut(slow(load(b), 1.7), 34, 140), .8, 0), (cut(slow(hit(load(c)), .42), 120, 1900), .26, .01), (cut(slow(load('chain 7', .4, 1.8), .8), 200, 3200), .13, .05)]; t, d, v = .52, .30, .42
    while d > .05: S.append((W[(k + len(S)) % 5][:int(.5 * SR)] * np.exp(-np.arange(min(len(W[(k + len(S)) % 5]), int(.5 * SR))) / SR * 6), v, t)); t += d; d *= .80; v *= .80
    return mix(*S)
save('wcrash0', crash('boxes knocked over 1', 'body fall with lots of bass 5', 'metal hit floor large 5', 0), -15.5, .5); save('wcrash1', crash('boxes knocked over 5', 'body fall with lots of bass 4', 'metal hit floor large 2', 2), -15.5, .5)
# he goes over you; a failed heave and the last thud before he rolls; the straps and chain when he is struck
for i in range(3): save(f'wthud{i}', mix((W[i + 1], 1, 0), (cut(slow(hit(load(f'boxes knocked over {i + 2}')), .7), 60, 1800), .5, 0), (cut(slow(load('body fall with lots of bass 4'), 2), 40, 160), .5, 0))[:int(.95 * SR)], -17, .5)
for i, k in enumerate([(2, .25), (5, .5), (3, 1.4)]): save(f'wchain{i}', cut(slow(load(f'chain {k[0]}', k[1], .9), .78), 180, 3400), -27, .3)
p = 'game/snd/list.json'; J = json.load(open(p)); J.update(wroll=1, wgrind=1, wcreak=3, wcrash=2, wthud=3, wchain=3); open(p, 'w').write(json.dumps(J))
