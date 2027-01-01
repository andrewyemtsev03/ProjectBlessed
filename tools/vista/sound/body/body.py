"""SIX SMALL SETS, made anew from recordings (Agent 178's list, 5 to 10): the blow he takes, the runners' feet and throats, fire on a body, a fingertip on parchment, the load in the Bottled Hand's glass.
   python -I body.py <folder of the downloads> [set ...]   ->  game/vista/snd/fight/<set><n>.wav, each as loud as the take it replaces (that one lies in heard/ beside it until the listener has passed the new ones: js/unheard.js)
   Recordings: ../real/sources.json, all CC0. Nothing is synthesised, nothing may hold a note."""
import sys, os, glob, shutil, numpy as np, soundfile as sf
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

# a heavy bird runs on loose sand: three toes sink, the claws draw back through it, a little grit follows
def step(i):
    t = (1.0, 2.0, 2.96, 4.04, 5.95, 6.98)[i]; t = onset('fs_571948', t, .2); d = (1.35, 2.5, 3.72, 5.0, 6.3, 7.6)[i]; rng = np.random.default_rng(i+40)
    foot = env(band(piece('fs_571948', t, .2, .78), 60, 6000), (0, 0), (.05, 0), (.11, -7), (.2, -24)); claw = env(band(piece('fs_571950', d, .16, 1.25), 500, 7000), (0, -30), (.03, -6), (.07, 0), (.16, -26)); grit = env(band(piece('fs_571955', rng.uniform(2, 9), .14), 1200, 8000), (0, -20), (.05, 0), (.14, -24))
    return ends(soft(mix(.25, (foot, 0, 0), (claw, .055, -7), (grit, .08, -15)), 4), .004, .05)

# fire lives on a body: it flares as cloth does, sinks, and takes again. No clap at the front; the embers only tick in it
FLARE = ((28.12, .75), (31.62, .75), (17.42, .72), (19.9, .75))
def burn(i):
    t, T = FLARE[i]; T = .82; w = ((.10, .36, .58), (.16, .30, .62), (.08, .44, .66), (.20, .40, .56))[i]
    x = env(band(piece('fs_483316', t, T, .92, 8), 110, 7000), (0, -14), (w[0], 0), (w[1], -7), (w[2], -2), (T, -26)); e = env(band(piece('jv_campcrackle', (6.0, 13.0, 21.0, 30.0)[i], T, 1., 16), 900, 6000), (0, -12), (.1, 0), (.6, -3), (T, -24))
    return ends(soft(mix(T, (x, 0, 0), (calm(e, 7), 0, -11)), 4), .03, .15)

# one fingertip, drawn a little way over stiff old parchment: the quietest and evenest places of the unrolling
def look(i):
    x = band(quiet(load('fs_753282')), 250, 6500); T = .13; S = []
    for a in np.arange(1.5, 20, .045):
        c = x[int(a*SR):int((a+T)*SR)]; e = np.sqrt(u(c**2, 192)+1e-14); S.append((20*np.log10(e.max()/(np.median(e)+1e-9))+abs(20*np.log10(np.sqrt((c**2).mean())+1e-9)+50)*.25, a))
    got = []
    for s, a in sorted(S):
        if all(abs(a-b) > .4 for b in got): got.append(a)
    a = got[i]; c = env(x[int(a*SR):int((a+T)*SR)], (0, -8), (.045, 0), (.08, -2), (T, -16)); return ends(soft(shelf(c, 3000, -4), 3), .02, .05)

# a runner's throat: it shuts, three or four times and never evenly, and breath goes by between
SHUT = (((0, .07, 0), (.115, .05, -5), (.18, .08, -2), (.34, .06, -7)), ((0, .05, -3), (.09, .09, 0), (.27, .05, -6)), ((0, .08, 0), (.16, .05, -6), (.215, .07, -3)))
def throat(i):
    T = (.50, .46, .40)[i]; q = []
    for j, (t, L, g) in enumerate(SHUT[i]):
        s = (8.75, 15.9, 24.1)[i]+j*.31; q.append((env(band(piece('fs_437933', s, L+.03, 1.45), 110, 2600), (0, -18), (.008, 0), (L*.5, -3), (L, -16), (L+.03, -40)), t, g))
    return ends(mix(T, *q, (env(band(piece('fs_675517', (7.35, 7.75, 5.3)[i], T, 1.1, 8), 500, 5500), (0, -14), (.12, -2), (.25, -5), (T*.75, 0), (T, -24)), 0, -12)), .004, .08)

# a heavy glass, not full: it is tipped and the load runs, it stops, and it comes back as the glass turns
TIP = ((7.62, 11.28), (13.2, 16.68), (19.42, 22.88))
def slosh(i):
    a, b = TIP[i]; f = lambda t, L: calm(band(piece('fs_199450', t, L, .84, 20), 130, 5500), 5)
    return ends(soft(shelf(mix(1.05, (env(f(a, .78), (0, -6), (.06, 0), (.5, 0), (.78, -22)), 0, 0), (env(f(b, .5), (0, -10), (.08, 0), (.3, 0), (.5, -24)), .52, -5)), 2500, -4), 4), .012, .15)

SETS = {'wound': [(wound, ['wound0', 'wound1', 'more/wound0', 'more/wound1', 'more/wound2'])], 'step': [(step, [f'shore/runner-step{i}' for i in range(6)])], 'burn': [(burn, [f'more/burn{i}' for i in range(4)])],
        'look': [(look, [f'more/ui_look{i}' for i in range(6)])], 'throat': [(throat, [f'shore/runner-click{i}' for i in range(3)])], 'slosh': [(slosh, [f'hand/handslosh{i}' for i in range(3)])]}
if __name__ == '__main__':
    for s in _a[2:] or SETS:
        for f, L in SETS[s]:
            was = []
            for n in L:
                d, b = os.path.split(OUT+n); os.makedirs(d+'/heard', exist_ok=True); w = f'{d}/heard/{b}.wav'
                if not os.path.exists(w): shutil.copyfile(f'{d}/{b}.wav', w)
                x, r = sf.read(w, always_2d=True); was.append(k50(signal.resample_poly(x.mean(1), 160, 147)))
            X = [f(i) for i in range(len(L))]
            for i, (n, x) in enumerate(zip(L, X)):
                g = was[i] if s == 'wound' else np.mean(was); x = x*lin(g-k50(x)); top = abs(x).max(); x = np.where(abs(x) > .7, np.sign(x)*(.7+.25*np.tanh((abs(x)-.7)/.25)), x); sf.write(OUT+n+'.wav', signal.resample_poly(x, 147, 160), 44100, subtype='PCM_16')
                e = u(x**2, 480); print(f'{n:22s} {len(x)/SR:.2f} s  k50 {g:.1f}  top {top:.2f}  loudest at {np.argmax(e)/SR*1000:.0f} ms', flush=True)
