# sounds.py: the Scythecrow's sounds, mixed from recordings the game already has in game/snd (their sources are named in js/audio.js,
# tools/wheel/sounds.py and tools/last-door/sounds.py). Straw, wood, wet stone and dragged steel; nothing musical, no voice.
# Run from the repository root (needs ffmpeg): python3 tools/crow/sounds.py . The results stand alone, so the Wheel's sets may be deleted later.
import json, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100
def load(n, a=0, L=None): x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'game/snd/{n}.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float); return x[int(a * SR):][:int(L * SR) if L else None]
slow = lambda x, r: np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def cut(x, lo=None, hi=None):
    if lo: x = sosfiltfilt(butter(2, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfiltfilt(butter(2, hi, 'low', fs=SR, output='sos'), x)
    return x
P = lambda n, r=1, lo=None, hi=None: cut(slow(load(n), r), lo, hi)
def mix(*L):
    y = np.zeros(max(int(t * SR) + len(x) for x, g, t in L))
    for x, g, t in L: i = int(t * SR); y[i:i + len(x)] += x / (np.abs(x).max() + 1e-9) * g
    return y
def loud(x): return max(np.sqrt(np.mean(x[i:i + 2205] ** 2)) for i in range(0, max(1, len(x) - 2205), 1100))
def save(n, x, db, L=None, tail=.2):
    x = cut(x, 35); e = np.nonzero(np.abs(x) > np.abs(x).max() * .004)[0]; x = x[max(0, e[0] - 60):e[-1] + 1]; x = x[:int(L * SR)] if L else x; x = x * 10 ** (db / 20) / loud(x); k = min(len(x) // 2, int(tail * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; x[:200] *= np.linspace(0, 1, 200)
    x = np.where(np.abs(x) > .6, np.sign(x) * (.6 + .3 * np.tanh((np.abs(x) - .6) / .3)), x); w = wave.open(f'game/snd/{n}.wav', 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close(); print(f'{n:12s} {len(x) / SR:.2f}s loud {20 * np.log10(loud(x)):.1f} dB peak {np.abs(x).max():.2f}')
for i in range(4): save(f'crowhop{i}', mix((P(f'wbstud{i}', .82, 60, 5000), 1, 0), (P(f'stone{i * 2}', .8, 80, 6000), .5, .004), (P(f'straw{i}', 1.1, 400, 9000), .28, .02)), -24, .34)
for i in range(2): # the stake grinds its way in: wood against stone, three bites
    save(f'crowdrill{i}', mix((P('wbdig0', .95 + i * .06, 90, 5000), .8, 0), *[(P(f'wbstud{(i + k) % 6}', .8 - k * .04, 60, 4500), .5 + k * .2, .12 + k * .2) for k in range(3)], (P('wadig0', 1.05, 500, 6500), .35, .15)), -22, .95, .25)
for i in range(2): save(f'crowopen{i}', mix((P('wadig0', 1.35 + i * .1, 700, 9000), 1, 0), (P(f'claw{i}', .9, 500, 9000), .4, .22), (P(f'wahit{i}', .9, 200, 7000), .5, .36)), -23, .7, .2)
for i in range(3): # two blades going past, one after the other, with the cloth behind them
    save(f'crowreap{i}', mix((P(f'swing{i}', .62, 120, 7000), 1, 0), (P(f'swing{i + 3}', .56, 100, 6500), 1, .24), (P(f'lash{i}', .6, 200, 6000), .3, .12), (P(f'straw{i}', .8, 300, 8000), .22, .1)), -17, .95, .3)
for i in range(3): save(f'crowhit{i}', mix((P(f'straw{i}', 1, 200, 10000), 1, 0), (P(f'wbhit{i}', 1.1, 120, 6000), .55, 0)), -24, .4)
for i in range(2): save(f'crowtug{i}', mix((P(f'wbstrain{i + 1}', 1.05, 110, 6500), 1, 0), (P(f'oak{i}', .9, 80, 5000), .35, .3)), -24, .8)
save('crowfree0', mix((P('wbthud0', 1.15, 60, 6000), 1, 0), (P('straw3', .9, 300, 9000), .5, .02), (P('wood1', .9, 100, 7000), .4, .01)), -21, .6)
save('crowfold0', mix((P('wahit1', 1.25, 300, 9000), .7, 0), (P('claw2', 1.2, 700, 10000), .4, .02), (P('straw1', 1.2, 400, 9000), .5, .03)), -25, .4)
save('crowfall0', mix((P('wbcrash1', 1.05, 50, 7000), .9, 0), (P('straw0', .8, 200, 9000), .7, 0), (P('straw2', .7, 200, 9000), .5, .14), (P('wahit2', .85, 150, 7000), .4, .1)), -18, 1.2, .4)
p = 'game/snd/list.json'; J = json.load(open(p)); J.update(crowhop=4, crowdrill=2, crowopen=2, crowreap=3, crowhit=3, crowtug=2, crowfree=1, crowfold=1, crowfall=1); open(p, 'w').write(json.dumps(J))
