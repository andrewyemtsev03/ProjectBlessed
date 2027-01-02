"""THE SLOW WATER AND THE FOUR ROADS OUT OF THE TOWN: python roads.py <folder of the downloads> [group ..]   ->  game/vista/snd/place/road/*.mp3, sounds.json (js/road-snd.js)
   The listener's seventh and eighth rounds (2027-01-02, design/SOUND-REVIEW.md): only the seconds she gave, each folder and number as she heard it. What is her second choice stands 2 dB lower (the last number of a line).
   Nothing in here is stereo: every one of these stands somewhere, and the page says where. Nothing is deleted: files that are in no list are named at the end.
   STEPS: feet() finds every contact in a passage of one walker and cuts it out whole, with the small movement of the sole that belongs to it; the two feet are every second one, _a and _b."""
from ground import *
from steps import contacts
OUT_ = 'place/road/'
def cut_(s, P, lo, hi, much=0, line=0, top=0):
    """P: (file, from, to, comes in, goes out, how fast, dB); much: the room behind it let down so many dB; line: what would hold a note let down to so many dB over its neighbours; top: treble from 4.2 kHz on"""
    o = []
    for i, a, b, f, e, *r in P:
        q = r[0] if r else 1; g = r[1] if len(r) > 1 else 0; p = min(a, .35); x = seg(s, i, a-p, b+.05); x = quiet(x, much) if much else x; x = flat(x, line, 260) if line else x; x = band(x, lo, hi); x = shelf(x, 4200, top) if top else x; x = speed(x, q)[int(p*SR/q):]; o.append((fade(x[:int((b-a)*SR/q)], f, e), g))
    return o
def steps_in(s, P, lo, hi, L, gap, much, top, out=()):
    """every contact of the passages: (sound, which foot). out: seconds of contacts that are left out"""
    o = []
    for i, a, b in P:
        k, off, x = whole(s, i); USED.setdefault(k, set()).add(f'{s} {i:02d}'); A = max(0, off+a-.5); x = x[int(A*SR):int((off+b+1.2)*SR)]; x = shelf(band(quiet(x, much) if much else x, lo, hi), 4200, top); T = [t+A-off for t in contacts(x[:int((off+b-A)*SR)], gap)]; T = [t for t in T if a-.03 <= t <= b-.12]
        for n, t in enumerate(T):
            if any(abs(t-q) < .1 and i == j for j, q in out): continue
            z = min([L, b+.15-t]+[u_-t-.03 for u_ in T[n+1:n+2]]); y = x[int((t+off-A-.010)*SR):int((t+off-A+z)*SR)]; o.append((fade(soft(y, 6), .006, min(.12, z*.4)), n % 2, (i, t)))
    return o
def feet(s, P, lo, hi, L=.36, gap=.3, much=10, top=0, n=7, out=(), under=None, tail=0, line=0):
    """under: (folder, passages, dB, lowest, highest Hz, later): another contact lies under each, so many dB softer"""
    R = steps_in(s, P, lo, hi, L, gap, much, top, out); K = np.array([k50(x) for x, _, _ in R]); m = np.median(K); U_ = steps_in(under[0], under[1], under[3], under[4], L, gap, 10, 0) if under else []; o = {0: [], 1: []}; keep = sorted(range(len(R)), key=lambda j: abs(K[j]-m))
    for q in (0, 1): o[q] = sorted(j for j in [j for j in keep if R[j][1] == q][:n] if K[j] > m-9)
    d = []
    for q in (0, 1):
        for c, j in enumerate(o[q]):
            x = R[j][0]; x = flat(x, line, 260) if line else x; x = at(shape(x, [(0, 0), (.22, 0), (.70, -tail)]) if tail else x, -20)
            if U_: x = add((x, 0, 0), (U_[(c*2+q) % len(U_)][0], under[5], under[2]))
            d.append((x, 'ab'[q], float(np.clip((K[j]-m)*.5, -1.5, 1.5))))
    print(f'   {s}: {len(R)} contacts, {[len(o[q]) for q in (0, 1)]} kept:', *['ab'[q]+' '+' '.join(f'{R[j][2][0]}:{R[j][2][1]:.2f}' for j in o[q]) for q in (0, 1)]); return d
LOOPS = {
 # ---- South: the potters' kiln: a fire behind brick, heard at its mouth
 'south_kiln': lambda: mono([('south-kiln-fire', 1, 7.5, 10.2), ('south-kiln-fire', 1, 9.9, 12.6), ('south-kiln-fire', 1, 56.01, 58.2), ('south-kiln-fire', 1, 57.8, 60.01)], 17, .6, lambda x: tame(band(even(x, .5, .4), 70, 7000), 8), 21),
 # ---- North: behind the wall of stacked wood the wind has dropped; the lamp in its niche
 'north_stack': lambda: mono([('north-stack-wind', 3, 6, 10), ('north-stack-wind', 3, 13.66, 16.3), ('north-stack-wind', 3, 15.9, 18.66)], 19, 1, lambda x: band(even(x, .6, .4), 50, 3200), 23),
 'north_lamp': lambda: mono([('north-lamp-flame', 1, 45.5, 48), ('north-lamp-flame', 1, 47.6, 50.5)], 11, .7, lambda x: tame(band(x, 90, 6000), 8), 25),
}
S_ = {
 # ==== THE SLOW WATER ====
 'slow_reeds': lambda: cut_('slow-reeds-wind', ((4, 7.86, 10.92, .7, 1.2), (4, 22, 25, .8, 1.3), (2, 8.58, 11.67, .8, 1.3, 1, -2), (2, 16.03, 18.83, .8, 1.2, 1, -2)), 160, 9000, 0, 0, -5),
 'slow_touch': lambda: cut_('slow-reeds-touch', ((1, 1.70, 3.40, .08, .4), (1, 4.20, 5.90, .08, .4), (1, 6.09, 7.70, .08, .4), (3, 3.46, 6.25, .2, .8), (2, 9.30, 10.65, .08, .3, 1, -2), (2, 12, 13.30, .08, .3, 1, -2), (4, 5.15, 6.30, .08, .3, 1, -2), (5, 10.30, 11.45, .08, .3, 1, -2)), 220, 9000, 8, 0, -3),
 # the one she passed for the jungle, thinner: short swells with nothing between them, each from another side
 'slow_hum': lambda: [(fade(quiet(x, 6), .7, 1.1), 0) for x, _ in cut_('green-insects', ((3, 6, 8.6, .1, .1), (3, 8.9, 11.1, .1, .1), (3, 11.4, 14.4, .1, .1), (3, 14.8, 16.9, .1, .1), (3, 17.1, 20, .1, .1)), 2600, 12000)],
 'slow_near': lambda: cut_('slow-insects', ((4, 6.80, 9.41, .25, .7),), 900, 12000, 10),
 'slow_lap': lambda: cut_('slow-lapping', ((2, .25, 1.20, .05, .3), (2, 2.70, 4.15, .08, .4), (2, 9.30, 11.50, .2, .6), (2, 30, 32.2, .25, .6), (2, 32, 34.3, .25, .6), (2, 39.10, 42.80, .3, .9), (4, 1.10, 3.30, .2, .6), (4, 6, 8.3, .2, .6), (4, 8.1, 10.5, .2, .6)), 110, 7500, 6, 0, -3),
 'slow_under': lambda: cut_('slow-under-floor', ((1, 4.40, 6.37, .15, .5), (1, 11, 13.3, .2, .6), (1, 13.1, 15.5, .2, .6), (1, 26.8, 29.1, .2, .6)), 70, 3600, 6, 0, -4),
 # (02 13.20-13.65, in her second choice, is silence in the recording)
 'slow_creak': lambda: cut_('slow-plank-creak', ((4, 29.62, 30.23, .02, .15), (2, 4, 4.20, .01, .06, 1, -2), (3, 16.90, 17.29, .02, .1, 1, -2)), 110, 6500, 10, 6),
 'slow_cord': lambda: cut_('slow-cord-knock', ((2, 15.69, 16.31, .004, .2), (2, 17.03, 17.25, .004, .08), (2, 19.16, 19.88, .004, .2), (2, 20.27, 20.84, .004, .2)), 120, 7000, 10, 6),
 'slow_planks': lambda: feet('slow-planks', ((1, .40, 6.10), (1, 8.20, 13.40), (1, 14.64, 18.76), (1, 21.30, 26.80), (4, 16, 18.10), (4, 18.55, 19.29)), 60, 9000, .42, .34, 10, -2, out=((4, 17.52),)),
 # the lanes of sand under a hand or two of water: the boot arrives before the water moves
 'slow_wade': lambda: feet('slow-mud-wade', ((1, 27, 28.5), (2, .10, 2.40), (2, 5.10, 6.20), (2, 11.86, 12.55), (2, 13.20, 15.60)), 80, 8000, .60, .34, 6, -3, tail=26),
 # ==== WEST, THE CITY ROAD ====
 'west_rib': lambda: cut_('west-ark-timbers', ((3, 34.15, 35.52, .03, .4), (3, 11.30, 13.70, .15, .6), (3, 26.90, 29.58, .15, .6), (3, 38.15, 39.49, .04, .35)), 50, 5000, 8, 5),
 'west_trestle': lambda: cut_('west-ark-timbers', ((1, 21.28, 22.60, .03, .3), (1, 2.73, 3.92, .03, .3)), 70, 6000, 8, 5),
 'west_cloth': lambda: cut_('west-ark-cloth', ((4, 5.31, 6.45, .06, .25), (4, 6.3, 7.35, .06, .25), (4, 5.31, 7.35, .06, .3, .9)), 90, 8000, 8, 0, -2),
 'west_boat': lambda: cut_('west-boat-knocks', ((2, 1.53, 2.62, .01, .35), (2, 1.53, 2.62, .01, .35, .88)), 55, 4200, 6, 6),
 'west_reeds': lambda: cut_('west-reeds-wind', ((2, 6.20, 10, .9, 1.4), (2, 26.19, 28.73, .7, 1.1)), 160, 9000, 0, 0, -5),
 'west_trickle': lambda: cut_('west-trickle', ((2, 40.15, 42.43, .5, .8), (2, 40.15, 41.6, .35, .6, .95), (2, 41.1, 42.43, .35, .6, 1.05)), 250, 9000, 0, 0, -2),
 'west_creek': lambda: feet('west-creek-wade', ((4, 7.04, 8.78), (4, 9.10, 11.04)), 90, 9000, .62, .34, 6, -2, out=((4, 9.90),), tail=14, line=6),
 'west_turf': lambda: feet('west-turf-steps', ((1, 6, 15.9), (3, .75, 1.24), (3, 2.10, 3.80)), 70, 8000, .40, .34, 10, -2),
 # ==== SOUTH, THE CARAVAN ROAD ====
 'south_cloth': lambda: cut_('south-cloth-lines', ((3, 16.20, 18.80, .1, .5), (3, 19.50, 20.62, .06, .3), (3, 22, 24.45, .1, .5), (4, .40, 1.60, .05, .3)), 70, 7500, 8, 0, -3),
 'south_drip': lambda: cut_('south-dye-drips', ((1, 35.27, 35.57, .003, .1), (1, 37.19, 37.65, .003, .15)), 200, 8000, 10, 6),
 'south_well': lambda: cut_('south-well-drains', ((1, 15.31, 16.41, .1, .4), (1, 15.31, 16.41, .1, .4, .86)), 70, 2600, 6, 6),
 'south_pit': lambda: cut_('south-pit-drip', ((3, 25.65, 25.79, .002, .08), (3, 28.71, 28.85, .002, .08)), 320, 6500, 10, 4),
 'south_drymud': lambda: feet('south-dry-mud-steps', ((2, .10, 3.15), (2, 5.15, 6.61), (2, 8.25, 11.90)), 70, 9000, .36, .32, 10, -2, under=('south-dry-mud-steps', ((5, 3.53, 4.70), (5, 8.94, 10.34), (5, 13.20, 15.80)), -8, 500, 9000, .012)),
 'south_clay': lambda: feet('south-clay-steps', ((1, 1.10, 4.95), (2, 11.98, 12.56)), 70, 7500, .42, .36, 10, -3),
 # ==== EAST, THE LONG GOLD ====
 'gold_sail': lambda: cut_('gold-mill-sails', ((3, 11.29, 11.94, .12, .25), (5, 13.44, 14.58, .25, .5), (1, .0, .99, .15, .4, 1, -2)), 50, 3800, 0, 0, -6),
 'gold_corn': lambda: cut_('gold-corn-wind', ((1, 23, 26.6, 1, 1.5), (1, 25.6, 29, 1, 1.5), (1, 55.35, 60.20, 1.3, 1.8), (3, 16, 19, .9, 1.3), (3, 18, 21, .9, 1.3)), 220, 9000, 0, 0, -7),
 'gold_chalk': lambda: feet('gold-chalk-steps', ((4, .13, 4.91), (4, 5.25, 10.25)), 65, 9000, .36, .32, 10, -1, under=('gold-chalk-steps', ((2, 12.01, 15.12),), -11, 900, 9000, .010)),
 'gold_straw': lambda: feet('gold-straw-steps', ((1, 25.96, 30.96), (2, 29.60, 34.60)), 90, 9000, .40, .34, 8, -3, out=((2, 32.59),)),
 # ==== NORTH, THE LANTERN ROAD ====
 'north_firs': lambda: cut_('north-fir-wind', ((1, 19.92, 23.4, 1, 1.5), (1, 21.4, 24.92, 1, 1.5), (2, 10.82, 14.3, 1, 1.5, 1, -2), (2, 12.3, 15.82, 1, 1.5, 1, -2)), 90, 6000, 0, 0, -5),
 'north_slide': lambda: cut_('north-log-slides', ((3, 6.30, 8.20, .05, .4), (1, 12.40, 13.35, .03, .25), (2, 0, 1.20, .01, .3, 1, -2), (4, 2.90, 3.35, .01, .15, 1, -2)), 50, 6500, 8, 6),
 'north_tick': lambda: ticks(),
 'north_rope': lambda: cut_('north-rope-pegs', ((1, .10, 1.03, .03, .25), (2, 0, .412, .02, .12)), 130, 6500, 8, 6),
 'north_gravel': lambda: feet('north-gravel-steps', ((2, .10, 4.80), (3, 6.47, 11.47)), 70, 9500, .38, .32, 8, -2),
 'north_bark': lambda: feet('north-bark-steps', ((2, 0, 5), (1, 7.43, 12.43)), 80, 9000, .40, .34, 8, -2),
 'north_barkrun': lambda: feet('north-bark-steps', ((3, 11.07, 16.07),), 80, 9000, .30, .24, 8, -2),
 'north_logs': lambda: logs(),
}
def logs():
    """a real sole on low wood. The five knocks of 03 are nearly one and the same: each comes at another speed, and with them stand the two of 02 and, 2 dB lower, the one of 01"""
    L = feet('north-log-steps', ((3, .30, 4.60), (2, 10.85, 11.55), (1, 3.00, 3.59)), 55, 7500, .36, .34, 10, -2); return [(speed(x, r), f, g) for (x, f, g), r in zip(L, (1, .92, 1.05, .97, 1.08, .95, 1.02, .9, 1.04, .94))]
def ticks():
    """single splinters: what lies between them is not in it. And the one of 02, which stays rare (js)"""
    x = band(quiet(seg('north-wood-ticks', 3, 8.0, 13.3), 12), 300, 9000); e = db(rms(x, 3)); I, q = signal.find_peaks(e, height=np.median(e)+12, distance=int(.18*SR), prominence=9); I = [i for i in I if .15*SR < i < len(x)-.2*SR]; I = sorted(sorted(I, key=lambda i: -e[i])[:6]); print('   splinters at', [round(8+i/SR, 2) for i in I]); return [(fade(flat(x[i-int(.006*SR):i+int(.11*SR)], 6, 300), .002, .07), 0) for i in I]+cut_('north-wood-ticks', ((2, 32.95, 33.20, .004, .1, 1, -1),), 200, 8000, 10)
def one(j):
    n, k = j
    if k == 'loop': x = LOOPS[n](); x = limit(x*lin(-22-lufs(x)), .8); p = int(PAD*SR); mp3(np.concatenate([x[-p:], x, x[:p]]), OUT_+n+'_loop', '4'); return [dict(file=n+'_loop.mp3', group=n, lufs=-22.0, loop=[PAD, round(PAD+len(x)/SR, 4)])], {k: sorted(v) for k, v in USED.items()}
    return takes(n, S_[n](), OUT_), {k: sorted(v) for k, v in USED.items()}
def takes(n, L, out):
    """a shot (sound, dB) or a step (sound, 'a' or 'b', dB)"""
    o = []; c = {}
    for x, *q in L: g = n+'_'+q[0] if len(q) > 1 else n; c[g] = c.get(g, 0)+1; f = f'{g}_{c[g]:02d}'; mp3(limit(at(x, -20+q[-1]), .9), out+f); o.append(dict(file=f+'.mp3', group=g, lufs=-20.0))
    return o
def run(names, ask, out, part, loops):
    """cuts what is asked for, keeps the rest of the list; a whole run writes down whose recordings they are"""
    import concurrent.futures as cf; J = [(n, 'loop' if n in loops else 'shot') for n in names if n in ask]; os.makedirs(f'{SND}/{out}', exist_ok=True); p = f'{SND}/{out}sounds.json'; old = json.load(open(p)) if os.path.exists(p) else []; of = lambda g: g if g in names else g[:-2]
    with cf.ProcessPoolExecutor(6) as ex: R = list(ex.map(one if part == 'roads' else sys.modules['__main__'].one, J))
    L = sorted([l for l in old if of(l['group']) not in ask and of(l['group']) in names]+[l for r, _ in R for l in r], key=lambda l: (names.index(of(l['group'])), l['file'])); open(p, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(l) for l in L)+'\n]\n'); print(len(L), 'in the list; files that are in no list:', sorted({os.path.basename(f) for f in glob.glob(f'{SND}/{out}*.mp3')}-{l['file'] for l in L}))
    if set(ask) == set(names):
        USED.clear()
        for _, q in R:
            for k, v in q.items(): USED.setdefault(k, set()).update(v)
        used(part)
if __name__ == '__main__': names = [*LOOPS, *S_]; run(names, sys.argv[2:] or names, OUT_, 'roads', LOOPS)
