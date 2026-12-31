"""REAL RECORDINGS in place of sounds that sang or were cut from cloth: python tools/vista/sound/real/real.py <folder with the recordings> [sound ...]      (half a minute)
   The recordings are CC0 and not in the repository; sources.json here has page, author and licence of each. A key is a folder of its own: <folder>/fs_635045/a.ogg (freesound's public hearing copy), <folder>/jv_bigdrag/a.flac (archive.org), <folder>/g_win.wav.
   A key with a slash is a finished file of game/vista/snd/ as in ../../shore-snd/kit.py, whose knives these are. Nothing is synthesised; nothing may hold a note (check.py).
   What a file replaced stands in old/ beside it. The loudest twentieth of a second is that of the family it replaces, so the mix stays as it was."""
import os, sys, json, glob, concurrent.futures as cf
H = os.path.dirname(os.path.abspath(__file__)); _a = sys.argv; sys.argv = _a[:1]; sys.path.insert(0, H+'/../../shore-snd'); import kit; from kit import *
sys.argv = _a; DL = _a[1] if len(_a) > 1 else ''; from numpy.random import default_rng
class Real(type(CUTS)):
    def __contains__(s, k):
        if '/' in k or not DL: return super().__contains__(k)
        s.used.add(k)
        if not dict.__contains__(s, k):
            f = glob.glob(f'{DL}/{k}/a.*')+glob.glob(f'{DL}/{k}.*'); assert f, 'no recording '+k; x, r = sf.read(f[0], always_2d=True); x = x.mean(1); g = int(np.gcd(SR, r)); s[k] = signal.resample_poly(x-x.mean(), SR//g, r//g)
        return True
CUTS = kit.CUTS = B.src.__globals__['_c'] = Real()
P = lambda k, i, n: N(k, 1+i % n)[0]
def hit_(q, L, r=1., lo=45, hi=16000, k_=0, tune=5.): """one blow: q = (recording, second)"""; return strike(q[0], q[1], L, r, lo, hi, k_, tune)
def thump(q, L, r=1., hi=900, k_=12, lo=40): """the weight of a blow. A thump is no note: it is left as it was recorded"""; return hit_(q, L, r, lo, hi, k_, 0)
def meat(x, g, f=420): """the recordists stood close, with bright microphones; the hero stands four metres off and hears the body behind the cut. All above f is let down by g dB"""; y = B.lp(np.pad(x, 2000), f, 1)[2000:-2000]; return y+(x-y)*lin(-g)
def run(q, T, r=1., lo=60, hi=14000, tune=4.): """T seconds that run on, from second q[1]"""; return air(q[0], q[1], T, r, lo, hi, tune)
def dead(x, k): """what rings in it is choked"""; return even(damp(x, k))

# ==== OUR LADY: a stone saint in a skirt of leaded glass. Stone on stone, heavy cloth, glass that is dead the moment it breaks ====
STROKE = [('fs_370715', t) for t in (18.0, 13.05, 15.7, 20.75, 24.2, 27.2)]      # a block of stone pulled over concrete, one pull each
SCRAPE = [('jv_bigdrag', t) for t in (4.8, 8.6, 18.3, 30.2, 33.9, 39.2, 45.4)]   # something heavy pulled over gritty ground
CLOTH = [('jv_clothes1', t) for t in (4.05, 7.85, 18.75, 23.2, 34.5)]+[('jv_clothes2', t) for t in (17.3, 21.85)]
PANE = [('g_big', 2.74), ('g_big', 9.89), ('g_win', 12.63), ('g_big', 11.69), ('g_big', 13.66), ('g_big', 7.28)]
BIT = [('g_small', t) for t in (8.95, 11.24, 23.14, 25.86, 30.12, 30.29, 3.26, 11.83)]+[('g_sm2', t) for t in (3.66, 13.72, 9.91)]+[('g_big', t) for t in (12.43, 13.66)]
SAUCE = [('fs_628595', t) for t in (19.0, 21.9, 14.5, 17.6)]                       # something thick, boiling: it plops and spits
LUMP = [('fs_607589', .11), ('fs_607590', .07), ('fs_607591', .15), ('fs_607592', .03), ('fs_607593', .06)]
def shards(T, rate, rng, L=.03, r=(.5, .8), lo=900, hi=11000, k_=75, level=lambda t: 0, fall=10): """broken glass that lies on itself: single dry ticks, none long enough to ring"""; return grains(BIT, T, rate, rng, L, r, lo, hi, k_, level, fall, 3)
def pour(i, rng):
    """what held her together runs out of her: hot wax in a thick stream, crumbs of glass and lead in it"""
    T = 2.6; wax = shape(run(SAUCE[i % 4], T, .62, 90, 5200), [(0, -9), (.15, 0), (1.1, -2), (1.9, -8), (T, -30)]); low = shape(run(('jv_oilwell', 23.4+4.1*i), T, .8, 70, 1100), [(0, -12), (.2, 0), (1.3, -5), (T, -32)])
    drops = [(hit_(LUMP[(i+j) % 5], .3, rng.uniform(.55, .85), 120, 5000, 9), .1+j*.27+rng.uniform(0, .12), -5-1.3*j) for j in range(8)]
    fall_ = shape(shards(T, ramp((0, 46), (.7, 30), (T, 3)), rng, .035, (.5, .8), 700, 9000, 60), [(0, 0), (.8, -3), (T, -14)]); return cutto(add((wax, 0, 0), (low, 0, -3), (fall_, .01, -3), (shape(run(SCRAPE[i], T, .7, 150, 4000), [(0, 0), (.5, -8), (T, -34)]), 0, -7), *drops), T, .004, .7)
def turn(i, rng):
    """her whole skirt comes round: cloth and lead beat the air, the hem grinds over the stone and stops"""
    T = .93; g = bend(rubs(SCRAPE[i][0], SCRAPE[i][1], SCRAPE[i][1]+1.9, 1., 120, 8000, 3.5), [.8, 1.7, 1.2, .7], T); s = bend(rubs(STROKE[i][0], STROKE[i][1], STROKE[i][1]+1., 1., 70, 5000, 3), [.7, 1.2, .8], T)
    c = run(CLOTH[i], T, 1.15, 150, 9000); return cutto(add((shape(g, [(0, -14), (.2, 0), (.5, -4), (T, -26)]), 0, 0), (shape(s, [(0, -10), (.25, 0), (.55, -5), (T, -24)]), 0, -2), (shape(c, [(0, -8), (.16, 0), (.45, -4), (.7, -20), (T, -34)]), 0, 0), (hit_(CLOTH[(i+3) % 7], .3, .7, 60, 2500, 9), .1, -3), (shards(.6, ramp((0, 16), (.25, 50), (.6, 10)), rng), .08, -9)), T, .006, .3)
def drag(i, rng):
    """she has been set down a little further on: stone over wet stone, short"""
    T = .5; return cutto(add((shape(run(STROKE[(i+2) % 6], T, .82, 90, 6000, 3), [(0, -10), (.12, 0), (.3, -4), (T, -22)]), 0, 0), (shape(run(SCRAPE[(i+3) % 7], T, .8, 300, 9000), [(0, -14), (.1, 0), (.35, -5), (T, -24)]), 0, -2), (hit_(('jv_flower', (17.38, 24.53, 6.61, 33.73)[i % 4]), .12, .6, 60, 900, 26), 0, -12)), T, .012, .16)
def wind(i, rng):
    """she winds up: every pane shivers in its lead, more and more of them, and the stone under her strains. It ends where the blow begins"""
    T = .85; up = lambda a: [(0, a), (.5, a*.35), (.78, 0), (T, -16)]; return cutto(add((shape(shards(T, ramp((0, 24), (.8, 105)), rng, .028, (.62, 1.05), 1100, 13000, 90), up(-15)), 0, 0), (shape(run(SCRAPE[(i+4) % 7], T, 1.1, 500, 11000), up(-20)), 0, -2), (shape(run(STROKE[(i+3) % 6], T, .6, 80, 2500, 3), up(-9)), 0, -5), (shape(run(CLOTH[(i+2) % 7], T, 1.2, 300, 9000), up(-14)), 0, -5)), T, .02, .07)
def crack(i, rng):
    """a piece of her comes down or gives: one dry snap, and crumbs"""
    a = BIT[i % 8]; return cutto(add((hit_(a, .07, .85, 700, 14000, 48, 2), 0, 0), (hit_(('fs_264465', (24.71, 12.65, 18.18, .78, 14.47, 16.36)[i % 6]), .05, .7, 300, 9000, 50), .001, -4), (hit_(('jv_flower', (12.32, 26.91, 31.52, 6.61, 36.09, 22.07)[i % 6]), .08, 1.2, 250, 5000, 46), 0, -5), (shape(shards(.32, ramp((0, 34), (.32, 6)), rng, .025, (.7, 1.1), 1300, 13000, 100), [(0, -6), (.32, -20)]), .02, -4)), .36, .0008, .12)
def rush(i, rng):
    """she comes: three tons on a stone floor at seventeen metres a second"""
    T = .74; g = bend(rubs(SCRAPE[(i*2) % 7][0], SCRAPE[(i*2) % 7][1], SCRAPE[(i*2) % 7][1]+2.2, 1., 90, 9000, 3.5), [1.1, 2.2, 2.3], T); s = bend(rubs(STROKE[(i+1) % 6][0], STROKE[(i+1) % 6][1], STROKE[(i+1) % 6][1]+1.1, 1., 60, 4000, 3), [.8, 1.6, 1.6], T)
    return cutto(add((shape(g, [(0, -6), (.12, 0), (.5, -2), (T, -18)]), 0, 0), (shape(s, [(0, -4), (.1, 0), (.5, -3), (T, -20)]), 0, 0), (hit_(('jv_flower', (6.61, 24.53, 29.23, 40.83)[i % 4]), .3, .42, 40, 700, 10), 0, -1), (shape(run(CLOTH[(i+1) % 7], T, 1.3, 200, 8000), [(0, -6), (.15, 0), (T, -20)]), 0, -3), (shape(shards(T, ramp((0, 60), (T, 25)), rng), [(0, 0), (T, -14)]), 0, -7)), T, .003, .2)
def waltz(i, rng):
    """five turns, one after another without setting down, each .52 s"""
    T = 2.75; o = []
    for j in range(5): o += [(turn(i+j, default_rng(5100+i*31+j))[:int(.8*SR)]*np.hanning(int(.8*SR)*2)[int(.8*SR):]**.35, j*.52, -1.2*(j == 0))]
    return cutto(add(*o, (shape(run(('fs_844329', 6.75), T, .9, 45, 700, 3), [(0, -12), (.3, 0), (2.3, -2), (T, -24)]), 0, -7)), T, .006, .35)
def shat(i, rng):
    """her glass goes, and the lead it stood in: it bursts, it falls, it is rubble"""
    T = 1.5; a, b = PANE[i % 6], PANE[(i+2) % 6]; return cutto(add((dead(hit_(a, .34, .72, 200, 13000, 9, 2), 6), 0, 0), (dead(hit_(b, .3, .6, 300, 9000, 11, 2), 6), .012, -2), (thump(('jv_flower', (6.61, 24.53, 29.23, 40.83)[i % 4]), .3, .5, 900, 11), 0, 9), (shape(shards(T, ramp((0, 130), (.35, 70), (T, 5)), rng, .04, (.5, .85), 700, 11000, 55), [(0, 0), (.45, -4), (T, -20)]), .02, 1), (shape(run(SCRAPE[i % 7], .9, .8, 200, 6000), [(0, -6), (.1, 0), (.9, -28)]), .05, -4)), T, .0006, .4)
def shed(i, rng):
    """the panes work loose in their leads"""
    T = .62; return cutto(add((shape(shards(T, ramp((0, 90), (.2, 60), (T, 14)), rng, .035, (.55, .95), 800, 12000, 65), [(0, 0), (T, -14)]), 0, 0), (dead(hit_(PANE[(i+1) % 6], .16, .8, 400, 12000, 22, 2), 10), 0, -4), (hit_(('jv_flower', (12.32, 31.52, 36.09, 4.05)[i % 4]), .12, .9, 120, 3000, 28), 0, -4), (shape(run(STROKE[(i+4) % 6], .5, .9, 200, 5000, 3), [(0, -8), (.1, 0), (.5, -26)]), .02, -8)), T, .0008, .2)
def fall(i, rng):
    """the end of her: everything that was glass, and then everything that was stone"""
    T = 2.6; return cutto(add((under(shat(i, rng), 1.6), 0, -3), (dead(hit_(PANE[(i+4) % 6], .5, .55, 150, 9000, 6, 2), 4), .1, -2), (run(('fs_844329', 6.75), 1.9, .75, 40, 900, 3)*np.linspace(1, 0, int(1.9*SR))**1.2, .06, 2), *[(hit_(('jv_flower', (24.53, 6.61, 40.83, 29.23, 17.38)[j]), .35, .36+.05*j, 38, 1400, 9), (.0, .34, .61, .98, 1.46)[j], (1, 0, 1, -3, -6)[j]) for j in range(5)], (shape(shards(T, ramp((0, 20), (.5, 60), (T, 3)), rng, .04, (.4, .7), 500, 9000, 50), [(0, -8), (.5, 0), (T, -18)]), .1, 1)), T, .0008, .7)

# ==== steel, iron and burning wood in living meat: the dinosaurs, the scorpion ====
STAB = [('fs_635045', t) for t in (4.10, 9.73, 29.41, 37.05, 42.60, 51.22)]+[('fs_635049', t) for t in (15.29, 17.44, 19.90, 37.18, 53.37, 66.55)]     # a blade into flesh, wet and close
SLASH = [('fs_635049', t) for t in (20.62, 15.58, 27.49, 29.51)]+[('fs_635045', 73.35)]
JAB = [('fs_403532', t) for t in (1.73, 5.48, 12.02, 4.60, 8.19, 16.05, 30.22, 54.92)]                                                                 # a knife, short and hard
BLUNT = [('fs_365574', t) for t in (.17, .87, 3.65, 4.98, 5.61, 7.24, 14.20, 15.26, 16.27, 4.35)]                                                       # a heavy thing on a body
FIST = [('jv_boxing', t) for t in (.24, 3.51, 4.46, 6.51, 8.06, 16.46, 22.34, 25.31)]
BONE_ = [('fs_211606', t) for t in (4.82, 5.60, 6.21, 7.36, 3.88, 12.29)]
WET_ = [('fs_877025', .13), ('fs_877026', .04), ('fs_877027', .04), ('fs_528834', .02), ('fs_396133', 7.69), ('fs_396133', 13.22)]
CHOP = [('jv_axehits', t) for t in (2.06, 4.51, 5.51, 7.91, 8.93, 9.64)]
FIREBIT = [('fs_870180', t) for t in (1.2, 2.6, 4.1, 5.5)]
at = lambda L, i: L[i % len(L)]
def dagger_flesh(i, rng):
    """in to the hilt and out: thin, quick, wet"""
    return cutto(meat(add((hit_(at(JAB, i), .1, 1., 400, 6500, 30), 0, -2), (hit_(at(STAB, i*3), .12, 1.15, 200, 6000, 24), .002, 1), (thump(at(BLUNT, i*3), .09, 1.3, 1600, 28), 0, -1), (hit_(at(WET_, i), .1, 1.2, 900, 9000, 30), .012, -8)), 5, 900), .17, .0008, .06)
def sword_flesh(i, rng):
    """a long edge drawn through hide, and the meat under it takes the weight"""
    return cutto(meat(add((hit_(at(STAB, i*3+1), .28, .9, 140, 8000, 12), 0, 0), (hit_(at(SLASH, i), .2, .9, 400, 9000, 17), .004, -5), (thump(at(BLUNT, i*2+1), .24, .85, 1100, 13), 0, 3), (hit_(at(FIST, i*2+1), .2, .75, 90, 2600, 16), .001, -4)), 8, 420), .32, .0008, .12)
def torch_flesh(i, rng):
    """a burning club: a dull slap, and what it leaves on the hide spits"""
    return cutto(meat(add((hit_(at(FIST, i*2), .22, .7, 60, 1700, 14), 0, -2), (thump(at(BLUNT, i*3), .22, .8, 900, 13), 0, 3), (hit_(at(CHOP, i), .1, .7, 100, 1800, 34), 0, -6), (shape(run(at(FIREBIT, i), .36, 1., 900, 12000), [(0, -8), (.04, 0), (.36, -24)]), .012, -9)), 9, 420), .4, .001, .16)
def thorn_flesh(i, rng):
    """the great iron: it goes through to the bone"""
    return cutto(add((thump(at(BLUNT, i*2), .44, .55, 700, 7, 34), 0, 5), (hit_(at(STAB, i*3+2), .36, .58, 90, 5000, 9), .002, -1), (hit_(at(CHOP, i+2), .2, .5, 50, 1600, 16), 0, -3), (hit_(at(BONE_, i), .12, .5, 250, 5000, 26), .016, -9), (hit_(at(WET_, i+2), .26, .6, 300, 5000, 13), .03, -10)), .5, .001, .2)
def beast_hit(i, rng):
    """a hairless hide over ribs, struck"""
    return cutto(meat(add((hit_(at(FIST, i+3), .2, .75, 70, 2600, 15), 0, -2), (hit_(at(STAB, i*2+5), .18, .85, 300, 9000, 18), .001, -2), (thump(at(BLUNT, i+4), .2, .75, 900, 14), 0, 3), (hit_(at(BONE_, i+2), .05, .7, 400, 7000, 44), .006, -11)), 9, 420), .24, .0008, .1)
def beast_wound(i, rng):
    """it lies open: deeper, wetter"""
    return cutto(meat(add((hit_(at(STAB, i*2+4), .44, .66, 110, 6500, 8), 0, 0), (thump(at(BLUNT, i*2+3), .4, .62, 800, 9), 0, 3), (hit_(at(WET_, i), .4, .7, 300, 5000, 9), .02, -5), (hit_(at(SLASH, i+1), .3, .68, 250, 6000, 11), .006, -5)), 4, 600), .46, .0008, .18)

L_, S_, C_ = 'fight/lady/', 'fight/shore/', 'scorpion/'
# where, name, recipe, how many, loudest twentieth of a second (../audit/measure.py: k50) of the family it replaces, highest point
LIST = [(L_, 'ladypour', pour, 4, -17.4), (L_, 'ladyturn', turn, 4, -16.1), (L_, 'ladydrag', drag, 4, -27.1), (L_, 'ladywind', wind, 4, -22.0), (L_, 'ladycrack', crack, 6, -18.1), (L_, 'ladyrush', rush, 4, -15.3), (L_, 'ladywaltz', waltz, 2, -15.8), (L_, 'ladyshat', shat, 4, -16.4), (L_, 'ladyshed', shed, 4, -15.8), (L_, 'ladyfall', fall, 1, -16.6),
        (S_, 'dagger-flesh', dagger_flesh, 4, -20.7), (S_, 'sword-flesh', sword_flesh, 6, -17.7), (S_, 'torch-flesh', torch_flesh, 4, -18.7), (S_, 'thorn-flesh', thorn_flesh, 4, -15.2), (C_, 'hit', beast_hit, 6, -16.7), (C_, 'wound', beast_wound, 4, None)]
def work(a):
    global DL; j, DL = a; d, n, f, c, want = LIST[j]; kit.OUT = kit.SND+'/'+d[:-1]; import sys as _s; _s.path.insert(0, H+'/../audit'); import measure as M
    if want is None: o = sorted(glob.glob(f'{kit.OUT}/old/{n}[0-9].wav')); want = float(np.mean([M.one(os.path.relpath(p, M.SND).replace('\\', '/'))[1]['k50'] for p in o]))
    return [(d+a, u) for a, _, _, u in kit.make(f, n, c, want+.7, 41000+sum(map(ord, n))*7, .92 if d == L_ else .8)]
def keep(d, n):
    """what was there before goes to old/, once"""
    o = f'{kit.SND}/{d}old'; os.makedirs(o, exist_ok=True)
    if not glob.glob(f'{o}/{n}[0-9].wav'): [os.replace(p, o+'/'+os.path.basename(p)) for p in glob.glob(f'{kit.SND}/{d}{n}[0-9].wav')]
def readme(U, S):
    """who recorded what, beside the files"""
    line = lambda k: f'`{k}` (finished sound of this project, credits beside it)' if '/' in k else (lambda s: f"[{s.get('title') or s['file'].split('/')[-1]}]({s.get('page') or 'https://archive.org/details/'+s['item']}), by {s.get('by') or 'the archive named on its page'}, CC0")(S[k])
    for d in sorted({f.rsplit('/', 1)[0] for f in U}):
        fs = [f for f in U if f.rsplit('/', 1)[0] == d]; ks = sorted({k for f in fs for k in U[f]}); t = '# Real recordings in this folder\n\nMade by `tools/vista/sound/real/real.py` from the recordings below, cut, slowed, filtered and layered; nothing is synthesised. All are Creative Commons Zero 1.0 (public domain), said so on their own pages when they were fetched (2027-01-01). No credit is asked for; they earned it. What they replaced is in `old/`. The other files here: `CREDITS.md`, here or one folder up.\n\n| file | made of |\n|---|---|\n'
        t += ''.join(f"| {f.rsplit('/', 1)[1]} | {', '.join(U[f])} |\n" for f in fs)+'\n| recording | title, author, licence |\n|---|---|\n'+''.join(f'| {k} | {line(k)} |\n' for k in ks); open(f'{kit.SND}/{d}/README.md', 'w', encoding='utf8', newline='\n').write(t)
if __name__ == '__main__':
    ask = _a[2:]; todo = [j for j, l in enumerate(LIST) if not ask or l[1] in ask]; [keep(*LIST[j][:2]) for j in todo]
    with cf.ProcessPoolExecutor(min(8, os.cpu_count())) as ex: made = dict(q for r in ex.map(work, [(j, DL) for j in todo]) for q in r)
    p = H+'/used.json'; old = json.load(open(p)) if os.path.exists(p) else {}; old.update(made); U = {f: old[f] for l in LIST for f in [f'{l[0]}{l[1]}{i}.wav' for i in range(l[3])] if f in old}; open(p, 'w', newline='\n').write('{\n'+',\n'.join(f' {json.dumps(f)}: {json.dumps(u)}' for f, u in U.items())+'\n}\n'); readme(U, json.load(open(H+'/sources.json', encoding='utf8'))); print(len(made), 'files made')
