"""THE GREEN REGION'S THREE GROUNDS: python -I ground.py <folder of the downloads> [group ..]   ->  game/vista/snd/place/green/*.mp3, sounds.json (js/green-snd.js)
   and THE WATERFALL (fall), which the glade on the Lost Shore plays as well (js/shore-place-snd.js).
   The listener's picks (2027-01-02). A bed is sewn out of the clean stretches of its recording, in another order on the left than on the right, so that it is wide and its seams never lie together; nothing that could be counted comes back before half a minute is over."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from knife import *
PAD = .2; OUT = 'place/green/'; RNG = np.random.default_rng(1173)
def mono(P, T, x_=1.6, prep=lambda x: x, seed=0):
    """T seconds that end where they begin: the pieces one after the other in an order of their own, each x_ seconds over the next, all equally loud"""
    rng = np.random.default_rng(seed); n = int(T*SR); y = np.zeros(n); w = np.zeros(n); S = [at_loud(prep(seg(*p))) for p in P]; t = rng.uniform(0, T); end = t+T; last = -1; k = int(x_*SR); order = []
    L = []
    while True:
        if not order: order = list(rng.permutation(len(S))); order = order[1:]+order[:1] if order[0] == last and len(S) > 1 else order
        last = order.pop(0); x = S[last]; left = end-t; d = len(x)/SR-x_
        if d >= left-.3: L.append((t, x, left)); break
        L.append((t, x, d)); t += d
    for t, x, d in L:       # each goes on for d seconds, and x_ more in which the next one rises
        m = int(d*SR)+k; x = x[:m] if len(x) >= m else np.pad(x, (0, m-len(x))); e = np.ones(m); r = np.arange(k)/k*np.pi/2; e[:k] = np.sin(r); e[-k:] = np.cos(r); i = (int(t*SR)+np.arange(m)) % n; np.add.at(y, i, x*e)
    return y
def at_loud(x): return x*lin(-24-lufs(x))
def wide(P, T, x_=1.6, prep=lambda x: x, seed=1): return np.stack([mono(P, T, x_, prep, seed), mono(P, T, x_, prep, seed+77)], 1)
def tame(x, top=5, wait=.5):
    """a single bubble, a chirp: what stands out of its own pitch for a moment is let down to `top` dB above what that pitch does all the time"""
    f, t, S = signal.stft(x, SR, nperseg=1024, noverlap=768); P = abs(S)+1e-9; m = np.median(P, axis=1, keepdims=True); g = np.minimum(1, m*lin(top)/P); y = signal.istft(S*g, SR, nperseg=1024, noverlap=768)[1]; return np.pad(y, (0, max(0, len(x)-len(y))))[:len(x)]
def dip(x, f, w, g):
    """a broad hollow round f: w of its height either way, g dB"""
    n = len(x); F = np.fft.rfft(x, axis=0); q = np.maximum(np.fft.rfftfreq(n, 1/SR), 1); G = lin(g*np.exp(-.5*(np.log(q/f)/w)**2)); return np.fft.irfft(F*(G[:, None] if x.ndim > 1 else G), n, axis=0)
A = 'green-air'
BEDS = {
 # the trail in the forest: without the knock at 16.9 and what moves near 20 and 52
 'air': lambda: wide([(A, 1, 6, 10), (A, 1, 17.1, 19), (A, 1, 29, 31.6), (A, 1, 55, 59.1), (A, 1, 59.7, 64)], 38, 1.3, lambda x: tame(band(even(x, .4, .6), 60, 13000), 7)),
 'insects': lambda: wide([('green-insects', 3, 6, 13.5), ('green-insects', 3, 12.5, 20)], 24, 2.5, lambda x: band(x, 1800, 13000)),
 # leaves that rub: what hisses evenly above 5 kHz is what makes rain of it, so that is let down, and the swells stay
 'ferns': lambda: wide([('green-ferns', 2, 2, 7.5), ('green-ferns', 2, 7, 13), ('green-ferns', 2, 16, 20)], 32, 1.4, lambda x: shelf(band(x, 180, 12000), 4200, -8)),
 'stream': lambda: wide([('green-stream', 1, 20, 27), ('green-stream', 1, 26, 33), ('green-stream', 1, 32, 39)], 34, 1.5, lambda x: tame(band(x, 90, 11000), 3.5)),
 'sea_above': lambda: wide([('green-sea-above', 3, 12, 20), ('green-sea-above', 3, 19, 27)], 26, 3, lambda x: shelf(band(x, 35, 6000), 1500, -7)),
 'beach': lambda: wide([('green-sea-beach', 4, 16, 24), ('green-sea-beach', 4, 23, 31), ('green-sea-beach', 4, 36, 45)], 36, 1.6, lambda x: band(even(x, .5, .85), 60, 9000)),      # what lies under the single waves: evened out
 'shallows': lambda: wide([('wet-water', 2, 23.1, 23.75), ('wet-water', 2, 24.3, 26), ('wet-water', 2, 29, 29.9), ('wet-water', 2, 31.5, 32.9)], 22, .35, lambda x: tame(band(x, 90, 4800), 6)),
}
def dips(s, i, a, b, n=.6):
    """the lowest moments of a passage: a wave begins and ends there"""
    x = seg(s, i, a, b); e = db(np.sqrt(u(x**2, int(.25*SR))+1e-12))[::480]; m = [k for k in range(20, len(e)-20) if e[k] == e[max(0, k-int(n*50)):k+int(n*50)].min()]; return [a+k*.01 for k in m]
def waves():
    D = dips('green-sea-beach', 4, 15.5, 31.5)+dips('green-sea-beach', 4, 35.2, 45.5); o = []
    for t in (17, 21, 25, 29, 37, 42):
        a = max([d for d in D if d <= t+.25], default=t-.8); b = min([d for d in D if d > a+1.1], default=a+2.2); o.append(fade(band(seg('green-sea-beach', 4, a-.1, min(b+.25, a+3)), 60, 9000), .25, .5)); print(f'   wave near {t}: {a:.2f} to {b:.2f}')
    return o
def gusts(): return [fade(shelf(band(seg('green-ferns', 1, a, b), 200, 11000), 4200, -6), i, o) for a, b, i, o in ((19, 22.4, 1.1, 1.8), (21.2, 24, .8, 1.6), (27, 30.2, 1.3, 1.5), (28.2, 31, .7, 1.7))]
def far(x, hz, T=1.4):
    """behind a kilometre of leaves: nothing sharp is left, and the wood answers late and dull"""
    x = band(x, 45, hz); n = int(T*SR); ir = RNG.standard_normal(n)*np.exp(-np.arange(n)/SR*5.5)*np.clip(np.arange(n)/SR/.05, 0, 1); ir = band(ir, 120, hz); ir /= np.sqrt((ir**2).sum()); return np.pad(x, (0, n-1))*.75+signal.fftconvolve(x, ir)*.9
def calls():     # out before the growl finds a pitch
    return [far(fade(seg('green-calls', 6, 6.7, 8.45), .5, .5), 750), far(fade(seg('green-calls', 6, 15.2, 16.45), .35, .4), 700), far(fade(seg('green-calls', 8, 18.15, 18.75), .1, .2), 1100), far(fade(seg('green-calls', 8, 20.6, 21.15), .1, .2), 1000)]
def rope():      # a strand that gives, and gives again; whatever snaps stays under it
    return [fade(soft(band(seg('works-rope', 7, a, b), 70, 6500), 5), .03, .12) for a, b in ((5.24, 6.05), (5.95, 6.66), (6.80, 7.42), (16.18, 16.62), (16.66, 17.22), (17.3, 17.95), (18.0, 18.5), (21.36, 21.72), (22.24, 22.58))]
def chisel():    # single blows, the dullest: the iron behind each 4 dB less
    T = [.26, .72, 1.22, 1.68, 2.15, 2.62, 3.08, 3.54, 5.85, 6.33, 6.8, 7.25, 7.7, 8.17, 8.63]; o = []
    for t in T:
        x = seg('works-chisel', 2, t-.03, t+.44); p = np.argmax(rms(x, 3) > .4*rms(x, 3).max()); x = x[max(0, p-int(.004*SR)):]; F = abs(np.fft.rfft(x[:int(.05*SR)], 4096))**2; f = np.fft.rfftfreq(4096, 1/SR); o.append((float((F*f).sum()/F.sum()), x))
    o.sort(key=lambda q: q[0]); print('   chisel, how bright (Hz):', [round(c) for c, _ in o]); return [fade(shape(shelf(x, 3000, -5), [(0, 0), (.025, 0), (.05, -4), (.4, -12)]), .001, .15) for _, x in o[:7]]
def snaps():
    """every click of the passage: where it begins, how far it stands out"""
    x = band(seg('wet-clicking', 1, 20, 32), 700, 12000); e = db(rms(x, 1.5)); m = np.median(e); I, q = signal.find_peaks(e[240:-24000], height=m+9, distance=int(.011*SR), prominence=5); return x, I+240, q['peak_heights']-m
def clicks():    # one alone: the clearest twelve
    x, I, h = snaps(); k = [i for i in np.argsort(-np.array(h)) if min([abs(I[i]-j) for j in I if j != I[i]], default=1e9) > .028*SR][:12]; print('   clicks found', len(I)); return [fade(x[I[i]-int(.004*SR):I[i]+int(.034*SR)], .001, .02) for i in sorted(k)]
def handful():   # .1 to .45 s with three or more in it
    x, I, h = snaps(); I = I[h > 13]; o = []; last = -1; want = (.14, .31, .20, .45, .11, .26, .38, .17)
    for i in I:
        L = want[len(o) % 8]; n = ((I >= i) & (I < i+L*SR)).sum()
        if i > last and n >= (2 if L < .18 else 3 if L < .3 else 4): o.append(fade(x[i-int(.005*SR):i+int(L*SR)], .002, .03)); last = i+L*SR
    print('   handfuls', len(o), [round(len(q)/SR, 2) for q in o]); return o[:12]
def laps(): return [fade(tame(band(seg('wet-water', 2, a, b), 140, 4600), 14), .04, .1) for a, b in ((19.48, 19.86), (23.80, 24.16), (29.98, 30.50), (33.82, 34.16), (34.66, 35.16))]
# THE MEADOW outside the Shore Gate (the listener's third round, 2027-01-02). No rain in it: 01, 04, 05, 07 hissed
BEDS.update({
 # stalks that touch, far below the strokes close by. Its own small waterfall lies under 400 Hz and is cut: the falls come from one side only. What hisses evenly above 4 kHz is let down
 'meadow_grass': lambda: wide([('meadow-grass', 2, 8.2, 15.5), ('meadow-grass', 2, 18.2, 23.7)], 30, 1.5, lambda x: shelf(tame(band(x, 420, 11000), 9), 4200, -4)),
 'meadow_air': lambda: wide([('meadow-air', 4, 4, 13), ('meadow-air', 4, 20, 29)], 32, 2.5, lambda x: band(even(x, .5, .5), 90, 5200)),
 'meadow_far': lambda: wide([('meadow-far', 1, 5, 15.5), ('meadow-far', 1, 14, 25)], 34, 3, lambda x: band(even(x, .6, .5), 55, 1500))})
def strokes(s, i, P, lo, hi, much=10, top=0): return [fade(soft(shelf(band(quiet(seg(s, i, a, b), much) if much else seg(s, i, a, b), lo, hi), 4200, top), 9), f, o) for a, b, f, o in P]
def meadow_gust(): return strokes('meadow-grass', 3, ((4.3, 7.6, 1.2, 1.5), (12.8, 17.8, 1.8, 2.2), (23.6, 27.8, 1.5, 1.9)), 220, 9000, 0, -7)      # a swell goes through it: less on top than it had
def meadow_touch(): return strokes('meadow-touch', 2, ((4.6, 5.45, .12, .30), (6.05, 6.9, .12, .30), (9.15, 9.95, .10, .28)), 700, 8500, 14, -2)      # not the knock near 11 s
def meadow_brush(): return strokes('meadow-touch', 1, ((1.95, 2.83, .10, .35), (5.5, 6.25, .10, .30), (13.06, 13.75, .10, .30)), 260, 9000, 0, -3)      # he goes through it: it stands behind the boot
def meadow_big(): return strokes('meadow-touch', 4, ((.12, .87, .05, .35),), 260, 9000, 0, -4)
def meadow_tick():      # one insect, dry, above everything that is talked behind it: below 4.5 kHz nothing is left, and what hisses on behind it goes too
    return [fade(band(quiet(seg('meadow-insects', 2, a-.3, b+.3), 26)[int(.3*SR):-int(.3*SR)], 4500, 14000, 4), .03, .08) for a, b in ((.53, .87), (1.84, 2.18), (7.87, 8.25), (10.61, 10.90))]      # the second and the last lie .6 and .25 s before where she has them
SHOTS = dict(wave=waves, fern_gust=gusts, call=calls, rope=rope, chisel=chisel, click=clicks, handful=handful, lap=laps,
 meadow_gust=meadow_gust, meadow_touch=meadow_touch, meadow_brush=meadow_brush, meadow_big=meadow_big, meadow_tick=meadow_tick)
# WHAT THE LISTENER SENT BACK (2027-01-02), done to the finished file, so that all others of its group stay as she heard them. None: it is gone
def short(a, b, o, g): return lambda x: at(fade(x[int(a*SR):int(b*SR)], .03, o), k50(x)+g)
AFTER = {('meadow_touch', 0): None, ('meadow_touch', 1): None,                                   # fifth round: a squeak and a pop, a chirp and a click
 ('call', 0): None, ('call', 1): None,                                                   # a hollow that rises and is held: a ghost, not an animal
 ('rope', 5): lambda x: x*lin(-3), ('rope', 6): lambda x: x*lin(-3),                              # many quick ones together, like a ratchet
 ('lap', 2): short(0, .27, .11, -4), ('lap', 3): short(0, .21, .10, -4), ('lap', 4): short(.06, .27, .11, -4)}   # less of the hollow gulp
def fall():
    """the glade's: 06 from close by; a hollow where the warnings of the animals lie (1 to 4 kHz). How it dulls with the distance is the page's work"""
    return dip(wide([('glade-fall', 6, 4, 12), ('glade-fall', 6, 11, 19), ('glade-fall', 6, 18, 26)], 36, 2, lambda x: band(even(x, .5, .5), 45, 14000)), 2100, .55, -4)
def one(j):
    n, k = j; U0 = set(USED)
    if k == 'bed':
        x = BEDS.get(n, fall)(); x = x*lin(-22-10*np.log10(np.mean([10**(lufs(c)/10) for c in x.T])*2)); x = np.stack([limit(c, .8) for c in x.T], 1); p = int(PAD*SR); mp3(np.concatenate([x[-p:], x, x[:p]]), OUT+n+'_loop', '4'); return [dict(file=n+'_loop.mp3', group=n, lufs=-22.0, loop=[PAD, round(PAD+len(x)/SR, 4)])], {k: sorted(v) for k, v in USED.items()}
    L = SHOTS[n](); [os.remove(p) for p in glob.glob(f'{SND}/{OUT}{n}_[0-9]*.mp3')]; lv = [k50(x) for x in L]; md = np.median(lv); o = []
    for i, x in enumerate(L):
        w = -20+np.clip((lv[i]-md)*.5, -2, 2); z = AFTER.get((n, i), lambda x: x)
        if z is None: continue
        x = z(limit(at(x, w), .9)); f = f'{n}_{i+1:02d}'; mp3(x, OUT+f); o.append(dict(file=f+'.mp3', group=n, lufs=-20.0))
    if n == 'call': [v.discard('green-calls 06') for v in USED.values()]
    return o, {k: sorted(v) for k, v in USED.items() if v}
if __name__ == '__main__':
    import concurrent.futures as cf; J = [(n, 'bed') for n in [*BEDS, 'fall']]+[(n, 'shot') for n in SHOTS]; ask = sys.argv[2:] or [n for n, _ in J]; J = [j for j in J if j[0] in ask]; p = f'{SND}/{OUT}sounds.json'; old = json.load(open(p)) if os.path.exists(p) else []; names = [*BEDS, 'fall', *SHOTS]
    with cf.ThreadPoolExecutor(1) if len(J) < 2 else cf.ProcessPoolExecutor(6) as ex: R = list(ex.map(one, J))
    L = sorted([l for l in old if l['group'] not in ask and l['group'] in names]+[l for r, _ in R for l in r], key=lambda l: (names.index(l['group']), l['file'])); open(p, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(l) for l in L)+'\n]\n'); print(len(L), 'in the list')
    for _, q in R:
        for k, v in q.items(): USED.setdefault(k, set()).update(v)
    if set(ask) == set(names): used('ground')
    elif all(n.startswith('meadow') for n in ask): used('meadow')      # python ground.py <downloads> meadow_grass meadow_air meadow_far meadow_gust meadow_touch meadow_brush meadow_big meadow_tick
