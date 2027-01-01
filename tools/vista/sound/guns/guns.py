"""THE GUNS, from real discharges of black powder (Astra: a violent crack in front, the ragged tear of powder and gas behind it, little bass, and soon over: the place gives the tail, js/fight-snd.js: w).
   python -I guns.py <folder of the downloads> [name ...]   ->  game/vista/snd/fight/weapon/<name><n>.wav
   Two recordings make a shot: a musket in the open field, close and dry (its crack), and another gun close by (its powder). Every take has a crack and a powder of its own. Nothing is synthesised, nothing may hold a note.
   mawshot: the Cinder Maw, a scattergun. sevshot: Severance, six chambers of one .44 black-powder gun. gunpress: either of them let off against somebody, or into the ground (js/hero-chain.js). mawbreak, mawfeed, pistolset: breech open, charge in, breech shut; an old flintlock's lock and a break-open gun."""
import sys, os, glob, json, numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import uniform_filter1d as u, median_filter
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; OUT = H+'/../../../../game/vista/snd/fight/weapon'; DL = sys.argv[1]; CUT = {}; lin = lambda d: 10**(d/20)
def load(k):
    if k not in CUT: x, s = sf.read(glob.glob(f'{DL}/{k}/a.*')[0], always_2d=True); x = x.mean(1); g = np.gcd(s, SR); CUT[k] = signal.resample_poly(x, SR//g, s//g) if s != SR else x
    return CUT[k]
def run(k, t, T, r=1.):
    """T seconds of it, from second t on, at r of its speed"""
    x = load(k)[max(0, int((t-.01)*SR)):int((t+T*r+.05)*SR)]; n = int(len(x)/r); y = np.interp(np.arange(n)*r, np.arange(len(x)), signal.sosfiltfilt(signal.butter(4, min(.49, .46*min(1, 1/r)), output='sos'), x) if r > 1 else x); return y[int(.01*SR/r):][:int(T*SR)]
def onset(k, t, w=.06):
    """the instant it goes off, near second t"""
    w = min(w, t); x = abs(load(k)[int((t-w)*SR):int((t+w+.01)*SR)]); return t-w+int(np.argmax(x > x.max()*.3))/SR
def band(x, lo=0, hi=0, n=2):
    x = np.pad(x, 4800)
    if lo: x = signal.sosfilt(signal.butter(n, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = signal.sosfilt(signal.butter(n, hi, 'low', fs=SR, output='sos'), x)
    return x[4800:-4800]
def env(x, *p): t, d = zip(*p); return x*lin(np.interp(np.arange(len(x))/SR, t, d))
def add(T, *q):
    o = np.zeros(int(T*SR))
    for x, t, g in q: i = int(t*SR); x = x[:len(o)-i]; o[i:i+len(x)] += x*lin(g)
    return o
def k50(x): y = signal.lfilter([1., -2., 1.], [1., -1.99004745483398, .99007225036621], signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1., -1.69065929318241, .73248077421585], np.pad(x, (0, 2400)))); return 10*np.log10(u(y**2, 2400).max()+1e-12)
def one(x): return x/(np.sqrt(u(x**2, 480).max())+1e-9)
def voice(x, T, much=.8):
    """different guns, one barrel: each is brought most of the way to the same colour. T: (Hz, dB) ..; what rings in the place it was shot in goes with it"""
    n = 2**16; F = np.fft.rfft(x, n); f = np.fft.rfftfreq(n, 1/SR); g = np.geomspace(60, 16000, 64); P = abs(F)**2; Q = 10*np.log10([P[(f >= q*.95) & (f < q*1.05)].mean()+1e-12 for q in g]); w = np.interp(np.log(g), np.log([a for a, _ in T]), [b for _, b in T])
    d = w-Q; d -= np.median(d); d = np.clip(d*much, -16, 12); return np.fft.irfft(F*lin(np.interp(np.log(np.maximum(f, 1)), np.log(g), u(d, 3))), n)[:len(x)]
def ragged(x, much=.7):
    """what comes and goes in the powder's roar stands out more"""
    a = np.sqrt(u(x**2, 144)+1e-12); b = np.sqrt(u(x**2, 1920)+1e-12); return x*np.clip(a/b, .25, 2.5)**much
FIELD = 'fs_125932'
# the powder of other guns: (recording, second it goes off in)
POWDER = [('fs_234869', .71), ('fs_257963', .034), ('fs_826688', 1.245), ('fs_662875', 1.12), ('fs_675617', .115), ('jv_gr1148', .23), ('fs_538795', .29)]
# what goes on rushing out behind it: seven more guns, each only for its gas
GAS = [('jv_gr1157', .27), ('jv_gr1148', .33), ('fs_675624', 4.2), ('jv_gr2327', .42), ('jv_gr1208', 1.78), ('fs_675624', 20.6), ('jv_gr1157', 4.22)]
def gas(i, T, r, *p): k, t = GAS[i % 7]; return one(env(ragged(voice(run(k, t, T, r), [(60, -24), (150, -6), (300, 0), (800, -1), (2000, -6), (5000, -13), (16000, -30)])), *p))
CRACK = [39.65, 95.88, 77.59, 115.90, 30.71, 186.01, 83.60]
def mawshot(i):
    k, t = POWDER[i]; r = .88; p = voice(run(k, t, .6, r), [(60, -14), (110, -2), (170, 2), (260, 2), (500, -1), (1200, -6), (3000, -12), (8000, -20), (16000, -32)]); p = one(env(ragged(p), (0, -3), (.012, 0), (.07, -2), (.14, -10), (.24, -21), (.38, -36), (.6, -70)))
    c = one(band(run(FIELD, onset(FIELD, CRACK[i])-.0006, .07), 110)); c = env(c, (0, 0), (.03, 0), (.07, -40)); d = one(band(run(FIELD, onset(FIELD, CRACK[(i+3) % 7])-.0006, .05, 1.25), 900)); return add(.6, (c, 0, 1), (env(d, (0, 0), (.02, 0), (.05, -40)), .0, -3), (p, .002, 0), (gas(i, .5, .9, (0, -30), (.02, -3), (.05, 0), (.12, -5), (.22, -16), (.34, -32), (.5, -60)), 0, -7))
SEV = [4.13, 8.03, 11.43, 14.75, 17.62, 20.15]; BRIGHT = [21.63, 48.45, 48.66, 325.40, 115.47, 21.77]
def sevshot(i):
    p = voice(run('fs_34708', onset('fs_34708', SEV[i], .03), .45, 1.1), [(60, -24), (160, -9), (350, -1), (900, 0), (2500, -4), (6000, -11), (16000, -26)], .7); p = one(env(ragged(p, .8), (0, -2), (.01, 0), (.05, -2), (.11, -10), (.2, -22), (.3, -38), (.45, -70)))
    c = one(band(run(FIELD, onset(FIELD, BRIGHT[i], .03)-.0006, .05, 1.08), 260)); return add(.45, (env(c, (0, 0), (.022, 0), (.05, -40)), 0, 2), (p, .0015, 0))
DEEP = [35.27, 156.62, 186.01, 8.37, 90.65, 73.93]
def gunpress(i):
    k, t = POWDER[(i+2) % 7]; p = voice(run(k, t, .6, .72), [(60, -14), (120, -2), (260, 0), (700, -7), (2000, -18), (6000, -34), (16000, -50)]); p = one(env(ragged(p), (0, -4), (.015, 0), (.07, -4), (.14, -14), (.26, -28), (.42, -46), (.6, -70)))
    c = one(band(run(FIELD, onset(FIELD, DEEP[i])-.0006, .09, .9), 70, 3800)); return add(.6, (env(c, (0, 0), (.05, 0), (.09, -40)), 0, 3), (p, .002, 0), (band(gas(i+3, .5, .66, (0, -30), (.03, -2), (.07, 0), (.15, -8), (.26, -22), (.4, -45), (.5, -60)), 0, 1600), 0, -6))
# the lock of an old flintlock pistol: single strokes of it; a break-open gun: its latch, its hinge, its closing; a single shotgun: the same and the thud of the stock
LOCK = [4.945, 6.575, 17.515, 18.235, 21.79, 22.755, 12.76, 12.87]; SHUT = [('fs_741068', 3.235), ('fs_52202', 2.69), ('fs_52202', .375), ('fs_52202', 8.27), ('fs_52202', 5.395)]; THUD = [('fs_52202', 14.2), ('fs_52202', 14.73), ('fs_741068', .30)]; SLIDE = [('jv_gr1226', 2.36), ('jv_gr1226', 2.72), ('jv_gr1224', 2.14), ('jv_gr1226', 3.9)]; ROD = [('fs_817931', .38), ('fs_817931', .5), ('fs_817931', .62)]
def still(x, k=14):
    """iron, but it does not sing: whatever goes on after the stroke is choked, and what stands alone in pitch is let down"""
    n = 2**15; F = np.fft.rfft(x, n); m = 20*np.log10(abs(F)+1e-9); s = median_filter(m, 301); F *= lin(-np.clip(m-s-7, 0, 24)); x = np.fft.irfft(F, n)[:len(x)]; return x*np.exp(-np.arange(len(x))/SR*k)
def iron(q, T, r, lo=140, hi=6500, k=14):
    if q[0] == 'fs_656397': q = q[0], onset(q[0], q[1], .05)-.002
    return one(still(band(run(*q, T, r), lo, hi), k))
def mawbreak(i):
    L = lambda j, r=.6: iron(('fs_656397', LOCK[j % 8]-.004), .13, r, 180, 5200, 22); s = one(env(band(run(*SLIDE[i % 4], .16, .7), 250, 3600), (0, -14), (.05, 0), (.12, -5), (.16, -40)))
    return add(.42, (L(i), 0, 0), (s, .015, -9), (iron(SHUT[i % 5], .2, .55, 110, 4200, 15), .135+.012*(i % 3), 1), (iron(THUD[i % 2], .2, .85, 70, 900, 14), .14+.012*(i % 3), -3), (L(i+3, .8), .215+.01*(i % 2), -12))
def mawfeed(i):
    s = one(env(still(band(run(*ROD[i % 3], .15, .8), 300, 4200), 0), (0, -16), (.08, 0), (.12, -6), (.15, -40)))
    return add(.34, (s, 0, -7), (iron(THUD[(i+1) % 3], .2, .8, 80, 1300, 16), .095, 0), (iron(('fs_656397', LOCK[(i*3+1) % 8]-.004), .12, .5, 160, 2600, 26), .097, -3))
def pistolset(i):
    return add(.4, (iron(('fs_656397', LOCK[(i*2+1) % 8]-.004), .1, .7, 220, 5600, 30), 0, -5), (iron(SHUT[(i*2+1) % 5], .22, .5, 100, 5200, 15), .06+.008*(i % 3), 0), (iron(THUD[i % 3], .18, .8, 70, 1000, 18), .062+.008*(i % 3), -4), (iron(('fs_656397', LOCK[(i+5) % 8]-.004), .09, .9, 400, 7000, 34), .15+.012*(i % 2), -9))
OLD = -9.3     # k50 of the three shots both guns had (pistol0-2). None of these is louder
LIST = {'mawshot': (mawshot, 7, OLD-2), 'sevshot': (sevshot, 6, OLD-3), 'gunpress': (gunpress, 6, OLD-1.5), 'mawbreak': (mawbreak, 3, -15), 'mawfeed': (mawfeed, 3, -17), 'pistolset': (pistolset, 3, -15.5)}
def make(n):
    f, c, want = LIST[n]; o = []
    for i in range(c):
        x = f(i); x = x-x.mean(); m = int(.0012*SR); x[:m] *= np.linspace(0, 1, m); x[-960:] *= np.linspace(1, 0, 960); over = 0
        for _ in range(4): x = x*lin(want-k50(x)); p = abs(x); over = max(over, 20*np.log10(p.max()/.94)); x = np.where(p > .7, np.sign(x)*(.7+.24*np.tanh((p-.7)/.24)), x)
        sf.write(f'{OUT}/{n}{i}.wav', x, SR, subtype='PCM_16'); o.append(f'{over:.1f}')
    return n, sorted(CUT), o
if __name__ == '__main__':
    import concurrent.futures as cf; todo = sys.argv[2:] or list(LIST)
    with cf.ProcessPoolExecutor(6) as ex: R = list(ex.map(make, todo))
    S = json.load(open(H+'/../real/sources.json', encoding='utf8')); q = H+'/used.json'; U = json.load(open(q)) if os.path.exists(q) else {}; U.update({n: k for n, k, _ in R}); open(q, 'w', newline='\n').write(json.dumps(U, indent=1)+'\n'); ks = sorted({k for v in U.values() for k in v}); open(OUT+'/GUNS.md', 'w', encoding='utf8', newline='\n').write('# The guns\n\nMade by `tools/vista/sound/guns/guns.py`. All recordings are Creative Commons Zero 1.0 (public domain), said so on their own pages when they were fetched (2027-01-01). Nothing is synthesised. What mawbreak, mawfeed and pistolset were before, and the one shot both guns had (pistol0-2), lies in `old/`.\n\n| sound | recordings |\n|---|---|\n'+''.join(f'| {n} | {", ".join(k)} |\n' for n, k in U.items())+'\n| recording | title | author |\n|---|---|---|\n'+''.join(f"| {k} | [{S[k].get('title') or S[k]['file'].split('/')[-1]}]({S[k].get('page') or 'https://archive.org/details/'+S[k]['item']}) | {S[k].get('by') or 'the archive named on its page'} |\n" for k in ks if k in S)); print('over the top by, dB:', {n: o for n, _, o in R}, 'missing in sources.json:', [k for v in U.values() for k in v if k not in S])
