# sounds.py: the Broken Wheel's sounds, mixed from real recordings: heavy shelves and rocks rolling, wood and iron dragged over a floor,
# a rusty oven door, crates, a chain. Source: the FilmCow Royalty Free Sound Effects Library (free in any game, no credit needed;
# https://filmcow.itch.io/filmcow-sfx). The raw library is not kept here. Short thuds and booms: SFX Kit by Wyzowl (CC0, npm @fastmotion/sfx).
# Everything plays at or near its natural speed: slowed far down, a recording turns to mud.
# Run from the repository root (needs ffmpeg): python3 tools/wheel/sounds.py <folder of the library> <folder of the kit>
import glob, json, os, subprocess, sys, wave, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; F = {os.path.basename(f)[:-4]: f for f in glob.glob(sys.argv[1] + '/**/*.wav', recursive=True)}; F.update({os.path.basename(f)[:-5]: f for f in glob.glob(sys.argv[2] + '/**/*.flac', recursive=True)}); rng = np.random.default_rng(7)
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
L = 7.2
# Three voices to choose from. Each has: bed (a loop, his weight moving), stud (one knock of the tread; the game times them to the turning
# wheel), dig (before the charge), crash, thud, strain (getting up), hit (struck by a blade)
n = int((L + .6) * SR)
def loop(name, x, db): x = ring(cut(x[:n], 38), L); write(name, x / np.sqrt(np.mean(x * x)) * 10 ** (db / 20))
def short(x, d): x = x[:int(d * SR)].copy(); k = int(d * SR * .6); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, min(k, len(x)))) ** 2 if len(x) >= k else 1; return x
def part(n, a, l, r=1, lo=None, hi=None, up=.04): x = cut(slow(load(n, a, l), r), lo, hi); k = int(up * SR); x[:k] *= np.linspace(0, 1, k); return x
def rocking(P, t, d, v, q=.8): # a heavy ring settling: knocks that hurry as they fade
    o = [];
    while d > .045: o.append((short(P[len(o) % len(P)], .22), v, t)); t += d; d *= q; v *= q
    return o
H = lambda n, r=1, lo=None, hi=None: cut(slow(hit(load(n)), r), lo, hi)
# a: iron. Hatches, canisters, sheet and bar
loop('wabed0', unit(bed(['metal dragged on floor 13', 'metal dragged on floor 14', 'metal dragged on floor 7'], .8, L, 260, 4200)[:n]) * .55 + unit(bed(['big shelves rotated 10', 'big shelves rotated 12'], 1, L, 45, 500)[:n]), -27)
for i, (a, b) in enumerate([(4, 3), (6, 10), (7, 12), (4, 19), (6, 24), (7, 31)]): save(f'wastud{i}', short(mix((H(f'metal hit {a}', .9 + i * .03, 90, 3800), .7, 0), (H(f'rock {b}', 1, 90, 5000), .8, 0)), .17), -25, .08)
P = [H(f'gas canister dropped {i}', .95, 60, 5000) for i in (1, 2, 5, 6)]
for i, (a, b) in enumerate([(3, 1), (1, 2)]): save(f'wacrash{i}', mix((H(f'metal hatch {a}', .92, 40, 6500), 1, 0), (H('impact-deep-hard'), .75, 0), (H(f'body hits metal {5 + 5 * i}', 1, 80, 5000), .35, .01), (H('chain 7', 1, 200, 7000), .14, .06), *rocking(P, .46, .26, .34)), -17, .5)
for i, b in enumerate((1, 2, 5)): save(f'wathud{i}', short(mix((P[i], .8, 0), (H('impact-heavy-hard'), .8, 0)), .5), -19)
for i, (o, a, l) in enumerate([(3, .5, 1.6), (4, 1.0, .75), (9, 1.1, .8)]): save(f'wastrain{i}', part(f'rusty oven {o}', a, l, .92, 140, 6000, .1), -25)
for i in range(3): save(f'wahit{i}', short(mix((H(f'metal hit {(4, 6, 7)[i]}', 1.1, 150, 6000), .8, 0), (H(f'chain {(2, 5, 9)[i]}', 1, 250, 8000), .5, .02)), .4), -25)
save('wadig0', part('metal dragged on floor 10', .25, 1.0, .9, 200, 6000, .3), -24)
# b: oak on stone. Logs, crates, stones; hardly any iron
loop('wbbed0', unit(bed(['big shelves rotated 5', 'big shelves rotated 7', 'big shelves rotated 9'], 1, L, 50, 1400)[:n]) + unit(bed(['wood scrape 3', 'wood scrape 5'], .85, L, 200, 4000)[:n]) * .22, -26)
W = [H(f'wood hitting ground {i}', .92, 50, 7000) for i in (7, 11, 13, 9, 10, 17)]
for i in range(6): save(f'wbstud{i}', short(mix((W[i], .8, 0), (H(f'rock {(2, 10, 12, 16, 22, 28)[i]}', 1, 80, 6000), .55, .004)), .19), -25, .09)
for i in range(2): save(f'wbcrash{i}', mix((H(f'boxes knocked over {(1, 5)[i]}', .9, 40, 6500), 1, 0), (H('impact-deep-hard'), .7, 0), (W[i + 1], .9, 0), (H(f'wood and metal cabinet closed {(4, 1)[i]}', .9, 45, 6000), .5, .08), *rocking(W[:4], .50, .28, .38)), -17, .5)
for i in range(3): save(f'wbthud{i}', short(mix((W[i], 1, 0), (H('impact-heavy-hard'), .5, 0)), .6), -19)
for i, (o, a, l) in enumerate([(1, 1.0, 1.8), (4, 2.3, .8), (3, 5.0, .8)]): save(f'wbstrain{i}', part(f'crate moved around {o}', a, l, .92, 90, 6500, .1), -24)
for i in range(3): save(f'wbhit{i}', short(mix((H(f'wood hit {(4, 9, 13)[i]}', .8, 120, 6000), 1, 0), (H(f'chain {(2, 5, 9)[i]}', 1, 250, 8000), .22, .02)), .35), -25)
save('wbdig0', part('wood scrape 5', 0, 1.1, .85, 120, 5000, .3), -24)
# c: weight only. Low, dark and sparse: you feel him more than you hear him
loop('wcbed0', bed(['big shelves rotated 10', 'big shelves rotated 11', 'big shelves rotated 12'], .95, L, 38, 230), -24)
for i in range(3): save(f'wcstud{i}', short(H(('impact-medium-soft', 'impact-heavy-soft', 'impact-medium-firm')[i], 1, None, 1500), .22), -26, .1)
for i in range(2): save(f'wccrash{i}', mix((H(('cinematic-slam-big', 'cinematic-drum-big')[i]), 1, 0), (H(f'suitcase dropped to floor {(2, 6)[i]}', 1, 40, 3000), .7, 0), (H('chain 7', 1, 200, 5000), .10, .10)), -16, .5)
for i in range(3): save(f'wcthud{i}', short(H(('impact-deep-firm', 'impact-heavy-firm', 'impact-deep-soft')[i]), .6), -19)
for i, (o, a, l) in enumerate([(3, .2, 1.8), (2, .3, .9), (5, .3, .9)]): save(f'wcstrain{i}', part(f'chain {o}', a, l, .95, 150, 5000, .1), -29)
for i in range(3): save(f'wchit{i}', short(H(f'chain {(2, 5, 9)[i]}', 1, 250, 7000), .4), -28)
save('wcdig0', part('bass-rumble-short', 0, 1.4, 1, 30, 400, .4), -20)
p = 'game/snd/list.json'; J = json.load(open(p)); [J.pop(k, None) for k in ('wroll', 'wgrind', 'wcreak', 'wthud', 'wchain')]; J.pop('wcrash', None)
for v in 'abc': J.update({f'w{v}bed': 1, f'w{v}stud': 3 if v == 'c' else 6, f'w{v}crash': 2, f'w{v}thud': 3, f'w{v}strain': 3, f'w{v}hit': 3, f'w{v}dig': 1})
open(p, 'w').write(json.dumps(J))
