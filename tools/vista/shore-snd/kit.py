"""What the dinosaurs of the Lost Shore are cut with. The knives are the ones every other animal here was made with (../sound/serpent/build_serpent.py and what that borrows: strike, untune, grains, rough, shape ...).
   One thing differs: the recordings are not fetched. A key is a file of game/vista/snd/ without its ending ('court/vulture_hiss_01'), so everything can be made again from the repository alone. All of those were cut from recordings marked CC0 (the CREDITS.md in their folders); SOURCES says which folders may be used."""
import os, sys, glob; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE+'/../../..'); _argv = sys.argv; sys.argv = [_argv[0], HERE, ROOT]; sys.path[:0] = [HERE+'/../sound/serpent', HERE+'/../sound/fight', HERE+'/../sound']
import build as B
from scipy.ndimage import minimum_filter1d
from build_serpent import *
from build_serpent import sf_k
sys.argv = _argv; SND = ROOT+'/game/vista/snd'; OUT = SND+'/fight/shore'
# folders whose CREDITS.md names nothing but CC0. Not fight/ itself, fight/wheel, fight/crow and fight/door: other licences are among those
SOURCES = ('', 'court', 'choir', 'field', 'ossuary', 'glassworks', 'scorpion')
class Repo(dict):
    """hands build.src() the repository's own files, and remembers which were used"""
    def __init__(s): super().__init__(); s.used = set()
    def __contains__(s, k):
        s.used.add(k)
        if not dict.__contains__(s, k):
            assert os.path.dirname(k) in SOURCES, k; f = glob.glob(f'{SND}/{os.path.dirname(k)}/old/{os.path.basename(k)}.*')+glob.glob(f'{SND}/{k}.*'); assert f, 'no recording '+k; x, r = sf.read(f[0], always_2d=True); x = x.mean(1); x = x-x.mean()
            s[k] = signal.resample_poly(x, 160, 147) if r == 44100 else x if r == SR else signal.resample_poly(x, SR, r)
        return True
CUTS = B.src.__globals__['_c'] = Repo()
N = lambda k, *n: [f'{k}_{i:02d}' for i in n]
def whole(k, r=1., lo=60, hi=16000, tune=5., at=0, L=9.): """a recording from second `at` on, at speed r, nothing in it holding a note"""; x = src(k); return rubs(k, at, min(at+L*r, len(x)/SR), r, lo, hi, tune)
def bed(k, T, r=1., lo=80, hi=14000, tune=4.5, at=0): """T seconds of it, sewn on to itself where it is too short"""; return fit(whole(k, r, lo, hi, tune, at), int(T*SR))
def blow(k, L=.3, r=1., lo=45, hi=16000, k_=0, tune=5.): """the loudest blow in it, from its attack on"""; x = src(k); w = 480; e = np.add.reduceat(x**2, np.arange(0, len(x)-w, w)); return strike(k, float(np.argmax(e))*w/SR, L, r, lo, hi, k_, tune)
def throat(x, *formants, floor=-15):
    """the shape of a mouth: broad resonances (Hz, width as a part of it, dB) over a floor. Broad, so that they colour a noise and never sing"""
    return even(eq(x, lambda f: lin(floor)+sum(lin(g)*np.exp(-.5*(np.log(f/c)/w)**2) for c, w, g in formants)))
def bend(x, rates, T): """played at a speed that follows `rates`, T seconds of it"""; y = warp(x, rates); return fit(y, int(T*SR))
def pulses(ks, T, rate, rng, L=.05, r=(.8, 1.1), lo=80, hi=6000, k_=40, jitter=.3, level=lambda t: 0):
    """a throat that opens and shuts: single small blows, each another one, at a rate that wanders. Never even enough to become a tone"""
    o = np.zeros(int((T+.3)*SR)); bank = [blow(k, L, rng.uniform(*r), lo, hi, k_) for k in ks for _ in (0, 1)]; t = .004; last = -1
    while t < T:
        j = int(rng.integers(0, len(bank))); j = (j+1) % len(bank) if j == last else j; last = j; i = int(t*SR); o[i:i+len(bank[j])] += bank[j]*lin(level(t)-rng.uniform(0, 5)); t += max(.012, rng.normal(1, jitter)/rate(t))
    return even(o[:int(T*SR)])
def opens(k, r=1.): """second at which a voice is there: it may not come in late behind a blow"""; e = env50(hp(src(k), 200), .02); return max(0, int(np.argmax(e > .55*e.max()))/SR-.022)
def steady(x, sec=.14, much=.8): """a voice that holds on: its slow swells and holes are evened out, its roughness stays"""; e = np.sqrt(uniform_filter1d(x**2, int(sec*SR), mode='nearest').clip(0)); return even(x/(e+.08*e.max())**much)
def under(x, top):
    """no point of it higher than top: the gain goes down 4 ms before a peak and comes back after it. Nothing is bent, so a voice stays a voice"""
    w = int(.004*SR)|1; return x*uniform_filter1d(minimum_filter1d(np.minimum(1, top/np.maximum(abs(x), 1e-9)), 2*w+1), w)
def make(fn, name, n, want, seed, top=.92):
    """n of them, all as loud as each other: the loudest twentieth of a second through the ear's filter, dB (the measure of every other fight sound)"""
    out = []; os.makedirs(OUT, exist_ok=True)
    for i, t in enumerate(range(n) if isinstance(n, int) else n):   # n: how many, or which takes of the recipe (the others were thrown out); a word is a file from old/, not made here
        if isinstance(t, str): continue
        CUTS.used.clear(); x = hp(fn(t, R(seed+t*13)), 35); x = x*lin(want-loud(x))
        cap = (lambda x: squash(x, .92)) if top == .92 else (lambda x: under(x, top*.985))
        for _ in range(5 if top == .92 else 14): y = cap(x); x = x*lin(want-loud(y))
        x = np.clip(cap(x), -.95, .95); y = fade(signal.resample_poly(x, 147, 160), .0004, .006); sf.write(f'{OUT}/{name}{i}.wav', y, HZ, subtype='PCM_16'); out.append((f'{name}{i}.wav', name, round(len(y)/HZ, 2), sorted(CUTS.used)))
    return out
