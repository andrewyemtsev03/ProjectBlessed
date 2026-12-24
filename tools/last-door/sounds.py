# sounds.py: the Last Door's sounds, cut from real recordings. Doors, latch, wood and low booms are Kenney's (CC0, in src/); the light
# and the draught are the game's own rain recording, slowed until it roars. A small door slowed to half speed is a big one.
# Run from the repository root (needs ffmpeg): python3 tools/last-door/sounds.py
import json, subprocess, wave, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; S = 'tools/last-door/src/'
def load(f, a=0, L=None):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float); return x[int(a * SR):][:int(L * SR) if L else None]
slow = lambda x, r: np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def cut(x, lo=None, hi=None):
    if lo: x = sosfiltfilt(butter(2, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfiltfilt(butter(2, hi, 'low', fs=SR, output='sos'), x)
    return x
def mix(*L):
    n = max(int(t * SR) + len(x) for x, g, t in L); y = np.zeros(n)
    for x, g, t in L: i = int(t * SR); y[i:i + len(x)] += x / (np.abs(x).max() + 1e-9) * g
    return y
def loud(x): return max(np.sqrt(np.mean(x[i:i + 2205] ** 2)) for i in range(0, max(1, len(x) - 2205), 1100))
# db: how loud its loudest twentieth of a second is, so everything sits with the game's older sounds (a coffin slam is -12.5)
def save(n, x, db, tail=.12):
    e = np.nonzero(np.abs(x) > np.abs(x).max() * .004)[0]; x = x[max(0, e[0] - 60):e[-1] + 1]; x = x * 10 ** (db / 20) / loud(x); p = np.abs(x).max(); x = np.where(np.abs(x) > .7, np.sign(x) * (.7 + .25 * np.tanh((np.abs(x) - .7) / .25)), x)
    k = min(len(x) // 2, int(tail * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; x[:90] *= np.linspace(0, 1, 90)
    w = wave.open(f'game/snd/{n}.wav', 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close(); print(f'{n:9s} {len(x) / SR:.2f}s peak {p:.2f}')
# start where the blow lands, so the bang and the picture meet
hit = lambda x, a=.4: x[max(0, int(np.nonzero(np.abs(x) > np.abs(x).max() * a)[0][0] - .012 * SR)):]
c1, c2, c3 = (load(S + f'creak{i}.ogg') for i in (1, 2, 3)); o1, o2 = load(S + 'doorOpen_1.ogg'), load(S + 'doorOpen_2.ogg'); d1, d2, d4 = (load(S + f'doorClose_{i}.ogg') for i in (1, 2, 4)); W = [load(S + f'woodheavy_{i}.ogg') for i in range(4)]; boom0, boom1 = load(S + 'lowFrequency_explosion_000.ogg'), load(S + 'lowFrequency_explosion_001.ogg'); latch = load(S + 'metalLatch.ogg'); o1, o2, d1, d2, d4 = hit(o1), hit(o2), hit(d1), hit(d2), hit(d4); boom0, boom1 = hit(boom0, .3), hit(boom1, .3); rain = load('game/snd/rain.mp3', 8, 9)
# old hinges under a great weight
save('hinge0', cut(slow(c1, .46), 120, 3600), -21); save('hinge1', cut(slow(c2, .50), 120, 3600), -21); save('hinge2', mix((cut(slow(c3, .42), 120, 3200), 1, 0), (cut(slow(c1, .52), 120, 3200), .6, .55)), -21)
# the leaves let go; the leaves meet
save('gate0', mix((cut(slow(o1, .60), 50, 5200), 1, 0), (slow(boom1, .9), .45, 0), (cut(slow(c3, .5), 150, 3000), .22, .35)), -15); save('gate1', mix((cut(slow(o2, .62), 50, 5200), 1, 0), (slow(boom1, .8), .45, 0), (cut(slow(c2, .55), 150, 3000), .20, .4)), -15)
save('shut0', mix((cut(slow(d1, .62), 60, 4200), .8, 0), (slow(W[0], .8), 1, .005), (slow(boom1, 1.1), .5, 0)), -12); save('shut1', mix((cut(slow(d4, .66), 60, 4600), 1, 0), (slow(W[1], .75), .9, .005), (slow(boom1, 1.2), .4, .0)), -12); save('shut2', mix((cut(slow(d2, .60), 60, 2600), 1, 0), (slow(W[2], .8), .9, .005), (slow(boom1, 1.05), .4, .02)), -12)
# a fist on thick oak, from either side; a blade in it
kn = [load(f'game/snd/knock{i}.wav') for i in range(3)]; pl = [load(f'game/snd/plank{i}.wav') for i in range(3)]
for i in range(3): save(f'pound{i}', mix((slow(W[i], .9), 1, 0), (cut(slow(kn[i], .62), 90, 2600), .55, 0)), -14); save(f'oak{i}', mix((slow(W[i], 1.25), .8, 0), (cut(slow(pl[i], .80), 180, 4200), .8, .004), (cut(kn[i], 200, 3000), .35, 0)), -16)
save('latch0', mix((cut(slow(latch, .55), 300, 5200), 1, 0), (cut(slow(kn[0], .8), 200, 2500), .5, .03)), -23)
# the light: slowed rain, breathing a little, over one low push
def roar(r, L, lo, hi, a): x = cut(slow(rain, r), lo, hi)[a:a + int(L * SR)]; return x / np.sqrt(np.mean(x ** 2)) * .16
t = np.arange(int(1.75 * SR)) / SR; rng = np.random.default_rng(4); fl = np.interp(t, np.arange(0, 1.9, .07), rng.uniform(.75, 1, 28)); env = np.clip(t / .09, 0, 1) ** .7 * np.where(t < 1.18, 1, np.exp(-(t - 1.18) * 6)); x = (roar(.30, 1.75, 90, 700, 0) * 1.3 + roar(.42, 1.75, 500, 2400, 9000) * .55) * fl * env; b = slow(boom0, 1.15)[:len(x)]; x[:len(b)] += b / np.abs(b).max() * .42; save('light_out0', x, -15, .3)
# the draught before he takes somebody: it only ever rises, and stops dead when the doors do
t = np.arange(int(1.15 * SR)) / SR; k = t / 1.15; lo, hi = roar(.34, 1.15, 120, 600, 4000), roar(.55, 1.15, 500, 2600, 20000); save('draught0', (lo * (1 - k * .5) + hi * k ** 1.5 * 1.2) * k ** 1.6 * np.clip((1.15 - t) / .06, 0, 1), -19, .05)
save('topple0', mix((slow(boom0, .85), .8, 0), (cut(slow(d1, .5), 50, 3200), .9, .0), (slow(W[3], .6), 1, .005), (cut(slow(d4, .55), 60, 3000), .5, .20)), -10.5, .3)
p = 'game/snd/list.json'; L = json.load(open(p)); [L.pop(k, None) for k in ('creak', 'blaze')]; L.update(hinge=3, gate=2, shut=3, pound=3, oak=3, latch=1, light_out=1, draught=1, topple=1); open(p, 'w').write(json.dumps(L))
