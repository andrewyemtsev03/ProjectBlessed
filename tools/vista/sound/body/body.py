"""SIX SMALL SETS, made anew from recordings (Agent 178's list, 5 to 10): the blow he takes, the runners' feet and throats, fire on a body, a fingertip on parchment, the load in the Bottled Hand's glass.
   python -I body.py <folder of the downloads> [set ...]   ->  game/vista/snd/fight/<set><n>.wav, at the loudness written beside it (what it replaces lies in heard/ beside it until the listener has passed the new ones: js/unheard.js)
   Recordings: ../real/sources.json, all CC0. Nothing is synthesised, nothing may hold a note."""
import sys, os, numpy as np, soundfile as sf
from scipy import signal
H = os.path.dirname(os.path.abspath(__file__)); _a = sys.argv; sys.path.insert(0, H+'/../steps'); from steps import load, sos, quiet, soft, shelf, under, calm, k50, lin, SR, u
OUT = H+'/../../../../game/vista/snd/fight/'; RAW = {}
def piece(k, t, T, r=1., clean=0):
    """T seconds of it from second t, at r of its speed"""
    if (k, clean) not in RAW: RAW[k, clean] = quiet(load(k), clean) if clean else load(k)
    x = RAW[k, clean]; x = signal.sosfiltfilt(signal.butter(6, .9/r, output='sos'), x[max(0, int((t-.05)*SR)):int((t+T*r+.1)*SR)]) if r > 1 else x[max(0, int((t-.05)*SR)):int((t+T*r+.1)*SR)]
    n = int(T*SR); return np.interp(min(t, .05)*SR+np.arange(n)*r, np.arange(len(x)), x)
def onset(k, t, w=.12): x = abs(load(k)[int((t-w)*SR):int((t+w)*SR)]); return t-w+int(np.argmax(x > x.max()*.25))/SR-.004
def band(x, lo, hi, n=2): return sos(np.pad(x, 4800), [lo, hi], 'band', n)[4800:-4800]
def env(x, *p): t, d = zip(*p); return x*lin(np.interp(np.arange(len(x))/SR, t, d))
def one(x): return x*lin(-20-k50(x))
def mix(T, *q):
    o = np.zeros(int(T*SR))
    for x, t, g in q: i = int(t*SR); x = one(x)[:len(o)-i]; o[i:i+len(x)] += x*lin(g)
    return o
def ends(x, a, z): a, z = int(a*SR), int(z*SR); x = x.copy(); x[:a] *= np.sin(np.linspace(0, np.pi/2, a))**2; x[-z:] *= np.cos(np.linspace(0, np.pi/2, z))**2; return x

# he is struck: a fist's weight into heavy cloth and a leather coat, and the air goes out of him
LEATHER = (2.40, 4.57, 7.04, 9.20, 14.08); COAT = (4.0, 7.15, 10.25, 16.35, 19.45); FIST = (.27, 2.12, 4.50, 6.55, 8.10); AIR = (26.40, 28.24, 30.52, 32.50, 24.36)
def wound(i):
    a, b, c = onset('jv_leather4', LEATHER[i]), onset('jv_clothfight', COAT[i]), onset('jv_boxing', FIST[i])
    x = mix(.46, (env(band(piece('jv_leather4', a, .3, .9, 10), 90, 5000), (0, 0), (.06, 0), (.3, -24)), 0, 0), (env(band(piece('jv_clothfight', b, .26, .8), 70, 3500), (0, 0), (.05, 0), (.26, -22)), .002, 0), (env(band(piece('jv_boxing', c, .22, .85), 45, 320), (0, 0), (.05, 0), (.22, -20)), 0, -5))
    return ends(soft(shelf(x, 2500, -5), 4)+mix(.46, (env(band(piece('fs_444726', AIR[i], .34, 1., 14), 250, 7000), (0, -6), (.05, 0), (.14, -3), (.34, -24)), .07, -9)), .002, .1)

# a light heavy-toed runner on soft ground: one landing, as a dog's pad made it that came running, and far under it two claws that touch. Nothing after that, so that many of them stay many landings. The listener's moments (Agent 178): the dog before it rushes past (2.2 to 4.25), the softest of the claws
LANDS = (2.621, 2.987, 3.365, 3.751, 3.858, 4.071); CLAW = ((1.681, 1.752), (2.523, 3.066), (12.537, 12.637), (12.883, 13.425), (17.015, 17.721), (17.992, 18.265))
def step(i):
    t = LANDS[i]-.022; foot = env(under(soft(band(piece('fs_827320', t, .15, 1., 12), 110, 4500), 4), 220, -3), (0, -14), (.015, 0), (.05, 0), (.085, -10), (.12, -32)); claw = lambda k: env(band(piece('fs_569255', CLAW[i][k]-.004, .03), 2200, 8000), (0, -6), (.004, 0), (.03, -30))
    return ends(mix(.16, (foot, 0, 0), (claw(0), .028+.004*(i % 3), -13), (claw(1), .052+.005*(i % 2), -16)), .006, .04)

# fire lives on a body: it breathes, quietly and never evenly. The listener's moments (Agent 178): paper burning, the soft places between its snaps, without the rumble of the wind; and far under it the slow flutter of a torch
SOFT = (10.12, 12.04, 24.12, 29.04); FLUTTER = (17.06, 18.86, 23.0, 24.92); SWELL = (((.14, -2), (.30, -7), (.52, 0), (.70, -6)), ((.22, 0), (.44, -8), (.60, -3), (.74, -7)), ((.10, -5), (.26, -1), (.50, -9), (.66, -2)), ((.32, 0), (.52, -5), (.62, -4), (.78, -10)))
def burn(i):
    T = .95; x = calm(band(piece('fs_528662', SOFT[i], T), 320, 9000), 3); y = band(piece('jv_cloththorch', FLUTTER[i], T), 110, 1600)
    return ends(env(mix(T, (x, 0, 0), (y, 0, -9)), (0, -20), *SWELL[i], (T, -30)), .05, .2)

# one fingertip, drawn a little way over stiff old parchment: the quietest and evenest places of the unrolling
def look(i):
    x = band(quiet(load('fs_753282')), 250, 6500); T = .13; S = []
    for a in np.arange(1.5, 20, .045):
        c = x[int(a*SR):int((a+T)*SR)]; e = np.sqrt(u(c**2, 192)+1e-14); S.append((20*np.log10(e.max()/(np.median(e)+1e-9))+abs(20*np.log10(np.sqrt((c**2).mean())+1e-9)+50)*.25, a))
    got = []
    for s, a in sorted(S):
        if all(abs(a-b) > .4 for b in got): got.append(a)
    a = got[i]; c = env(x[int(a*SR):int((a+T)*SR)], (0, -8), (.045, 0), (.08, -2), (T, -16)); return ends(soft(shelf(c, 3000, -4), 3), .02, .05)

# a runner's throat: one breath pressed out of it, whole, as it was recorded. The listener's moments: an alligator's long hiss, never its loud opening
HISS = ((19.25, 1.45), (21.0, 1.5), (6.0, 1.5), (9.22, 1.34))
def throat(i):
    t, T = HISS[i]; return ends(env(band(piece('fs_675513', t, T), 90, 11000), (0, -6), (.16, 0), (T*.55, -2), (T*.8, -8), (T, -26)), .07, T*.3)

# a heavy glass, not full: it is tipped and the load runs, it stops, and it comes back as the glass turns
TIP = ((7.62, 11.28), (13.2, 16.68), (19.42, 22.88))
def slosh(i):
    a, b = TIP[i]; f = lambda t, L: calm(band(piece('fs_199450', t, L, .84, 20), 130, 5500), 5)
    return ends(soft(shelf(mix(1.05, (env(f(a, .78), (0, -6), (.06, 0), (.5, 0), (.78, -22)), 0, 0), (env(f(b, .5), (0, -10), (.08, 0), (.3, 0), (.5, -24)), .52, -5)), 2500, -4), 4), .012, .15)

# which take of it goes into which file, and how loud (loudest twentieth of a second). The listener threw out the blows 0 and 1, the parchment 2 and 3, the glass 0, and had the rest of these three 2, 4 and 3 dB lower
SETS = {'wound': (wound, {2: ('wound0', -15.97), 3: ('wound1', -15.09), 4: ('wound2', -15.10)}), 'step': (step, {i: (f'shore/runner-step{i}', -24.75) for i in range(6)}), 'burn': (burn, {i: (f'more/burn{i}', -26.5 if i < 3 else -28.5) for i in range(4)}),
        'look': (look, {i: (f'more/ui_look{n}', -38.16) for n, i in enumerate((0, 1, 4, 5))}), 'throat': (throat, {i: (f'shore/runner-click{i}', -25) for i in range(4)}), 'slosh': (slosh, {i: (f'hand/handslosh{n}', -29.81) for n, i in enumerate((1, 2))})}
if __name__ == '__main__':
    for s in _a[2:] or SETS:
        f, L = SETS[s]
        for i, (n, g) in L.items():
            x = f(i); x = x*lin(g-k50(x)); top = abs(x).max(); x = np.where(abs(x) > .7, np.sign(x)*(.7+.25*np.tanh((abs(x)-.7)/.25)), x); sf.write(OUT+n+'.wav', signal.resample_poly(x, 147, 160), 44100, subtype='PCM_16')
            e = u(x**2, 480); print(f'{n:22s} {len(x)/SR:.2f} s  k50 {g:.1f}  top {top:.2f}  loudest at {np.argmax(e)/SR*1000:.0f} ms', flush=True)
