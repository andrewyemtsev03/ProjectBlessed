"""THE REAL SEA of the Lost Shore: python -I tools/vista/shore-snd/sea.py <folder with the recordings> [group ...]      (seconds) Writes the files, sounds.json and used-place.json; CREDITS.md is kept by hand.
   Five CC0 recordings (pages and licence: game/vista/snd/place/shore/CREDITS.md), not in the repository. Each in a folder of its own: <folder>/fs542120/a.ogg. They are freesound's public hearing copies (Ogg, about 200 kbit/s), no login:
     https://cdn.freesound.org/previews/542/542120_11519060-hq.ogg      https://cdn.freesound.org/previews/542/542121_11519060-hq.ogg      https://cdn.freesound.org/previews/401/401161_2076119-hq.ogg
     https://cdn.freesound.org/previews/654/654444_11519060-hq.ogg      https://cdn.freesound.org/previews/808/808214_6298027-hq.ogg
   Same names, lengths, channels, loudness and loop points as the made ones before (kept in snd/place/shore/old/), so nothing that plays them changes. Nothing is added to the recordings: cut, a rumble taken off below, one end laid into the other."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); _a = sys.argv; SRC = _a[1] if __name__ == '__main__' else ''; sys.argv = _a[:1]
import json, concurrent.futures as cf; import build_place as BP; from place import *
sys.argv = _a; GROUPS = BP.SEA
K_ = os.path.dirname(os.path.abspath(__file__)); FROM = {'surf': ['freesound/542121'], 'surf_edge': ['freesound/542120'], 'cave_surf': ['freesound/401161', 'freesound/808214'], 'run_up': ['freesound/542120'], 'draw_back': ['freesound/542120'], 'rock_slap': ['freesound/654444']}
def take(src, k, a, L):
    """L seconds from second a, stereo, 48 kHz, only that piece read"""
    f = f'{src}/{k}/a.ogg'; r = sf.info(f).samplerate; g = np.gcd(SR, r); x, _ = sf.read(f, start=int(a*r), frames=int((L+.1)*r), always_2d=True); x = signal.resample_poly(x, SR//g, r//g, axis=0); return (x-x.mean(0))[:int(L*SR)]
def ring(x, T):
    """what runs on past the end is laid over the beginning, at equal power: the windows were chosen where the sea is alike at both"""
    n = int(T*SR); o = len(x)-n; w = np.linspace(0, np.pi/2, o)[:, None]; y = x[:n].copy(); y[:o] = y[:o]*np.sin(w)+x[n:]*np.cos(w); return y
def shelf(f0, d): """d dB less below f0, softly"""; return lambda f: lin(-d/(1+(f/f0)**4))
def calmer(x, much, sec=1.6): """its slow swells made smaller by the share `much`, closed; the water in them stays as it is"""; e = np.sqrt(uniform_filter1d((x**2).mean(1), int(sec*SR), mode="wrap")); return x*(uniform_filter1d((rms(x)/e)**much, int(.5*SR), mode="wrap"))[:, None]
both = lambda *F: (lambda f: np.prod([g(f) for g in F], 0))
def surf(s): """ten metres up the beach, waves of 30 cm on sand"""; return tint(ring(take(s, 'fs542121', 177.75, 53), 48), both(lohi(70, 16000), shelf(260, 4)))
def edge(s): """the same waves with the microphones at the water. Half as uneven as it was: the waves he sees are run_up and draw_back, this runs under them"""; return calmer(tint(ring(take(s, 'fs542120', 23, 41), 37), both(lohi(110, 17000), shelf(300, 3))), .5)
def cave(s):
    """each wave from a recording in the mouth of a cave on a beach; under it, far down, the hollow roll of a sea heard from inside another. Two stretches of that one, for it is as good as mono"""
    a = tint(ring(take(s, 'fs401161', .4, 49), 44), lohi(60, 3200, 1)); u, v = [ring(take(s, 'fs808214', t, 49), 44).mean(1) for t in (12.5, 178)]; b = tint(np.stack([.8*u+.6*v, .8*u-.6*v], 1), both(lohi(55, 600), lambda f: lin(-6*np.exp(-.5*(np.log(f/101)/.12)**2)))); return unit(a)+unit(b)*.45
def one(s, k, t, u, T, lo, r=1.):
    """one wave whose loudest is at second t of the recording and at second u here. One microphone of the two: both together would hollow each other out"""
    x = take(s, k, t-u*r, T*r+.05); x = x[:, np.argmax((x**2).sum(0))]; return hp(x if r == 1 else speed(x, r), lo)[:int(T*SR)]
def runup(s, i): T = [3.0, 3.6, 2.6, 3.9, 3.2, 2.8, 4.2, 3.4][i]; u = T*[.26, .3, .22, .32, .24, .3, .28, .26][i]; return fade(one(s, 'fs542120', [136.3, 77.9, 147.9, 9.8, 128.8, 121.8, 97.0, 104.3][i], u, T, 90), u, T*.6)
def draw(s, i):
    """what is left of a wave after its loudest: it begins inside the falling hiss, and grows a little duller than it did there, for here he may stand beside it"""
    T = [2.6, 3.1, 2.3, 3.4, 2.8, 2.5, 3.2, 2.9][i]; t = [199.3, 192.6, 161.9, 203.2, 6.5, 171.7, 155.1, 1.4][i]; x = one(s, 'fs542120', t+.35, 0, T, 160); return fade(opens_(np.pad(x, (0, 2048)), [(0, 14000), (T*.4, 11000), (T, 2600)], 1)[:len(x)], T*.25, T*.7)
def slap(s, i): """small waves on rock, close: a fifth slower, for these rocks are bigger"""; T = [1.9, 2.3, 1.7, 2.1, 2.5, 1.8, 2.2][i]; return fade(one(s, 'fs654444', [3.4, 35.5, 40.6, 65.1, 69.5, 77.8, 89.2][i], .38, T, 90, .8), .16, .8)
HOW = {'surf': (surf, 1), 'surf_edge': (edge, 1), 'cave_surf': (cave, 1), 'run_up': (runup, 8), 'draw_back': (draw, 8), 'rock_slap': (slap, 7)}
def make(j):
    """levels exactly as build_place.make: a ring -22 LUFS, a single sound -20 at its loudest .4 s, no peak over -2.5 dB"""
    s, g, i = j; loop = HOW[g][1] == 1; x = BP.calm(HOW[g][0](s)) if loop else HOW[g][0](s, i)
    for _ in range(10):
        x = x*lin((-22 if loop else -20)-BP.loud(x, loop)); p = abs(x).reshape(len(x), -1).max(1)
        if p.max() <= .75: break
        w = int(.004*SR)|1; m = 'wrap' if loop else 'nearest'; q = uniform_filter1d(minimum_filter1d(np.minimum(1, .74/np.maximum(p, 1e-9)), 2*w+1, mode=m), w, mode=m); x = (x.T*q).T
    stem = f'{g}_loop' if loop else f'{g}_{i+1:02d}'; BP.save(x, stem, loop); d = {'file': stem+'.mp3', 'group': g, 'lufs': round(BP.loud(x, loop), 1)}
    if loop: d['loop'] = [BP.PAD, BP.PAD+len(x)/SR]
    return d
if __name__ == '__main__':
    ask = [g for g in GROUPS if g in _a[2:]] or GROUPS; jobs = [(SRC, g, i) for g in ask for i in range(HOW[g][1])]
    with cf.ProcessPoolExecutor(min(6, os.cpu_count())) as ex: made = {d['file']: d for d in ex.map(make, jobs)}
    J = BP.OUT+'/sounds.json'; L = [made.get(d['file'], d) for d in json.load(open(J))]; open(J, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(d) for d in L)+'\n]\n'); U = K_+'/used-place.json'; use = json.load(open(U)); use.update({f: FROM[d['group']] for f, d in made.items()}); open(U, 'w', newline='\n').write('{\n'+',\n'.join(f' {json.dumps(f)}: {json.dumps(u)}' for f, u in use.items())+'\n}\n'); print(len(made), 'files made'); [print(d) for d in made.values() if 'loop' in d]
