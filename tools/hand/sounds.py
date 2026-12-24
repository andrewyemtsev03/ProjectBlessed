# sounds.py: the Bottled Hand's sounds, cut from real recordings. Glass, splash, drip and chalk: SFX Kit by Wyzowl (CC0, npm @fastmotion/sfx,
# in src/). Stone, claws, flesh and wood come from what the game already has in game/snd. Nothing musical: a glass is never left to ring.
# Run from the repository root (needs ffmpeg): python3 tools/hand/sounds.py
import json, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; rng = np.random.default_rng(11)
def load(n): f = f'tools/hand/src/{n}.flac' if '-' in n else f'game/snd/{n}.wav'; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float); a = np.nonzero(np.abs(x) > np.abs(x).max() * .02)[0]; return x[max(0, a[0] - 40):]
slow = lambda x, r: np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def cut(x, lo=None, hi=None):
    if lo: x = sosfiltfilt(butter(2, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfiltfilt(butter(2, hi, 'low', fs=SR, output='sos'), x)
    return x
def P(n, r=1, lo=None, hi=None, die=None): x = cut(slow(load(n), r), lo, hi); return x * np.exp(-np.arange(len(x)) / SR / die) if die else x
def mix(*L):
    y = np.zeros(max(int(t * SR) + len(x) for x, g, t in L))
    for x, g, t in L: i = int(t * SR); y[i:i + len(x)] += x / (np.abs(x).max() + 1e-9) * g
    return y
def loud(x): return max(np.sqrt(np.mean(x[i:i + 2205] ** 2)) for i in range(0, max(1, len(x) - 2205), 1100))
def save(n, x, db, L=None, tail=.12):
    x = cut(x, 35); e = np.nonzero(np.abs(x) > np.abs(x).max() * .004)[0]; x = x[max(0, e[0] - 60):e[-1] + 1]; x = x[:int(L * SR)] if L else x; x = x * 10 ** (db / 20) / loud(x); k = min(len(x) // 2, int(tail * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; x[:100] *= np.linspace(0, 1, 100)
    x = np.where(np.abs(x) > .6, np.sign(x) * (.6 + .3 * np.tanh((np.abs(x) - .6) / .3)), x); w = wave.open(f'game/snd/{n}.wav', 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close(); print(f'{n:12s} {len(x) / SR:.2f}s loud {20 * np.log10(loud(x)):.1f} dB peak {np.abs(x).max():.2f}')
G, SL, CH = 'foley-glass-touch', 'foley-glass-slide', 'writing-chalk-tick'
for i in range(6): save(f'handstep{i}', mix((P(CH, .75 + i * .06, 300, 7000, .05), 1, 0), (P(f'stone{i}', 1.25, 250, 7000, .05), .5, .002)), -29, .12, .05)
# a tap: a nail as long as a finger on wet stone. Hard, short, with some weight under it
for i in range(5): save(f'handtap{i}', mix((P(CH, .5 + i * .02, 150, 6500, .07), 1, 0), (P(f'stone{i}', .8, 90, 6000, .10), .9, .001), (P(f'oak{i % 3}', 1.1, 70, 2500, .06), .45, 0)), -21, .26, .1)
for i in range(3): save(f'handclink{i}', mix((P(G, .72 + i * .09, 500, 9000, .06), 1, 0), (P(CH, 1.2, 900, 9000, .04), .3, 0)), -27, .22)
for i in range(3): save(f'handhit{i}', mix((P(f'flesh{i}', .85, 60, 6000), 1, 0), (P('props-drip', .7 + i * .1, 200, 5000), .3, .03)), -23, .4)
for i in range(3): save(f'handslosh{i}', mix((P('props-splash', 1.0 + i * .14, 120, 2600), 1, 0), (P('props-drip', .55 + i * .08, 150, 3000), .5, .16)), -27, .7, .3)
save('handshut0', mix((P('props-drip', .45, 90, 3200, .12), 1, 0), (P('flesh4', 1.5, 200, 5000, .05), .7, .012), (P(G, .5, 300, 4000, .04), .35, .01)), -21, .3)
for i in range(2): save(f'handleap{i}', mix((P(f'swing{i}', .7, 100, 6000), 1, 0), (P(f'claw{i}', 1.1, 400, 8000), .4, 0), (P(f'stone{i + 5}', .7, 80, 5000), .7, 0)), -21, .5, .2)
# it lands: five nails go into the paving not quite together, and the palm slaps down behind them
for i in range(2): save(f'handclamp{i}', mix(*[(P(f'stone{(i + j) % 8}', .62 + .05 * j, 60, 6000, .16), .8, j * .011 + rng.random() * .006) for j in range(5)], (P(f'flesh{i + 1}', .6, 50, 4000), 1, .015), (P(f'oak{i}', .7, 45, 1800), .8, .008), (P(f'claw{i}', .8, 500, 8000), .35, .03)), -16, .7, .25)
for i in range(2): save(f'handpull{i}', mix((P(f'crowtug{i}', 1.2, 300, 6000), .7, 0), (P(f'claw{i + 1}', .6, 400, 7500), .8, .05), (P(SL, .8 + i * .1, 500, 6000), .25, .1)), -25, .65, .25)
# the bottle goes: many pieces, each cut short, thinning out, over one crack and what was in it
L = [(P(G, .5, 200, 9000, .05), 1, 0), (P('wood1', 1.2, 300, 8000, .08), .8, 0), (P('props-splash', .8, 90, 4000), .7, .03)]
for j in range(46): t = .004 + .9 * rng.random() ** 2.4; L.append((P(G, .55 + 1.5 * rng.random(), 700, 13000, .012 + .03 * rng.random()), (.75 - .55 * t) * (.4 + .6 * rng.random()), t))
save('handsmash0', mix(*L), -15, 1.25, .35)
save('handcurl0', mix(*[(P(f'crowhit{j % 3}', 1.3 + .1 * j, 300, 6000, .05), .8 - j * .08, .05 + j * .11 + rng.random() * .04) for j in range(6)], (P('claw2', .7, 400, 6000), .4, .2)), -27, .9, .3)
p = 'game/snd/list.json'; J = json.load(open(p)); J.update(handstep=6, handtap=5, handclink=3, handhit=3, handslosh=3, handshut=1, handleap=2, handclamp=2, handpull=2, handsmash=1, handcurl=1); open(p, 'w').write(json.dumps(J))
