"""REAL RECORDINGS in place of sounds that sang or were cut from cloth: python tools/vista/sound/real/real.py <folder with the recordings> [sound ...]      (half a minute)
   The recordings are CC0 and not in the repository; sources.json here has page, author and licence of each. A key is a folder of its own: <folder>/fs_635045/a.ogg (freesound's public hearing copy), <folder>/jv_bigdrag/a.flac (archive.org), <folder>/g_win.wav.
   A key with a slash is a finished file of game/vista/snd/ as in ../../shore-snd/kit.py, whose knives these are. Nothing is synthesised; nothing may hold a note (check.py).
   What a file replaced stands in old/ beside it. The loudest twentieth of a second is that of the family it replaces, so the mix stays as it was."""
import os, sys, json, glob, shutil, concurrent.futures as cf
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
SLIP = [('fs_475443', t) for t in (4.62, 14.64, 21.18, 25.18, 28.49, 32.08, 34.16, 34.83, 44.30, 44.87, 47.48, 11.55)]   # pieces of a broken pane, pushed against each other
WINDOW = [('g_win', 12.62), ('g_big', 9.88), ('fs_686609', .95), ('g_big', 2.73), ('jv_panedull', 2.08), ('g_big', 11.68)]   # a whole window goes
LAND = [('fs_475443', t) for t in (18.17, 25.22, 34.86, 37.83, 4.65, 11.58, 14.67, 51.42)]           # one piece meets stone
SPLASH = [('jv_spillconc', t) for t in (.12, 2.25, 3.81, 5.32)]                       # water thrown on concrete
FLOW = [('jv_pourtub', t) for t in (1.8, 12.7, 15.8, 20.8, 6.9)]                      # and poured, a full stream
SLAB = [('jv_heavystone', t) for t in (.2, 2.63, 6.65, 8.52)]
def shards(T, rate, rng, L=.03, r=(.5, .8), lo=900, hi=11000, k_=75, level=lambda t: 0, fall=10): """broken glass that lies on itself: single dry ticks, none long enough to ring"""; return grains(BIT, T, rate, rng, L, r, lo, hi, k_, level, fall, 3)
def slips(T, rate, rng, L=.1, r=(.6, .95), lo=350, hi=9000, k_=22, level=lambda t: 0, fall=8): """pieces of a pane slip on each other: short scrapes, dry, each one another"""; return grains(SLIP, T, rate, rng, L, r, lo, hi, k_, level, fall, 3)
def lands(i, r=.9, wet=-7): """one piece comes down on a wet flagstone: the edge first, then the drop it throws up"""; return add((hit_(LAND[i % 8], .09, r, 350, 10000, 34, 3), 0, 0), (hit_(SPLASH[i % 4], .1, 1.2, 700, 7000, 34), .004, wet))
def pour(i, rng):
    """what filled her runs out through the broken panes: water, in a thick stream, over edges of glass, on to stone; it carries pieces with it"""
    T = 2.6; w = shape(run(FLOW[i % 5], T, .62, 250, 5200), [(0, -12), (.12, 0), (1.2, -3), (2., -11), (T, -32)]); s = shape(run(SPLASH[(i+1) % 3], 1.35, .8, 90, 6000), [(0, -6), (.08, 0), (.9, -8), (1.35, -30)])
    return cutto(add((w, 0, 0), (s, .02, 0), (s[:int(1.2*SR)]*np.linspace(1, 0, int(1.2*SR)), .95, -6), (shape(slips(T, ramp((0, 15), (.8, 8), (T, 1)), rng), [(0, 0), (T, -12)]), 0, 0), *[(lands(i*3+j, rng.uniform(.75, 1.)), .12+j*.31+rng.uniform(0, .12), -2-1.6*j) for j in range(7)]), T, .004, .7)
def turn(i, rng):
    """her whole skirt comes round: heavy cloth beats the air, the panes slip over each other in their leads"""
    T = .93; c = run(CLOTH[i], T, 1.15, 150, 9000); s = bend(rubs(STROKE[i][0], STROKE[i][1], STROKE[i][1]+1., 1., 70, 5000, 3), [.7, 1.2, .8], T); return cutto(add((shape(slips(T, ramp((0, 12), (.25, 48), (T, 8)), rng, .11, (.55, .85)), [(0, -10), (.22, 0), (.55, -4), (T, -22)]), 0, 0), (shape(run(SLIP[(i*2+3) % 12], T, .7, 300, 7000), [(0, -10), (.2, 0), (T, -22)]), 0, -3), (shape(s, [(0, -10), (.25, 0), (.55, -5), (T, -24)]), 0, -5), (shape(c, [(0, -8), (.16, 0), (.45, -4), (.7, -20), (T, -34)]), 0, 0), (hit_(CLOTH[(i+3) % 7], .3, .7, 60, 2500, 9), .1, -2)), T, .006, .3)
def drag(i, rng):
    """she has been set down a little further on: stone over wet stone, and the panes shift"""
    T = .5; return cutto(add((shape(run(STROKE[(i+2) % 6], T, .82, 90, 6000, 3), [(0, -10), (.12, 0), (.3, -4), (T, -22)]), 0, -2), (shape(slips(T, ramp((0, 26), (.2, 30), (T, 6)), rng, .09, (.6, .9)), [(0, -8), (.1, 0), (.3, -5), (T, -22)]), 0, -4), (hit_(('jv_flower', (17.38, 24.53, 6.61, 33.73)[i % 4]), .12, .6, 60, 900, 26), 0, -12)), T, .012, .16)
GRITS = [('jv_rockdirt', t) for t in (6.3, 11.2, 16.4, 21.5, 23.7, 19.9)]
def step(i, rng):
    """she sets a foot down: a stone foot on a wet flag, flat and dull, the water goes from under it, and what is loose on the floor crumbles. Nothing in it is hollow"""
    T = .42; return cutto(add((thump(('jv_flower', (6.61, 24.53, 29.23, 40.83, 17.38, 33.73)[i % 6]), .13, .62, 1100, 30, 60), 0, 2), (hit_(SLAB[i % 4], .08, .8, 250, 5000, 44, 3), .001, 0), (hit_(SPLASH[(i*3+1) % 4], .16, 1., 500, 6500, 22), .006, -5), (shape(run(STROKE[(i+1) % 6], .2, .95, 250, 5000, 3), [(0, -4), (.04, 0), (.2, -22)]), .012, -9), (shape(run(GRITS[i % 6], T-.05, 1.05, 700, 9000, 2), [(0, -10), (.05, 0), (.2, -8), (T-.05, -26)]), .03, -9), *[(hit_(GRITS[(i+j) % 6], .035, rng.uniform(.8, 1.2), 500, 8000, 70, 2), .07+j*.055+rng.uniform(0, .03), -9-3*j) for j in range(4)]), T, .0008, .12)
def glint(i, rng):
    """her light swings round: every pane turns in its lead towards him. Dry edges on lead, more and more of them, and nothing that slides long enough to squeak"""
    T = .62; up = [(0, -17), (.22, -8), (.44, 0), (.52, -3), (T, -15)]; return cutto(add((shape(shards(T, ramp((0, 26), (.45, 85), (T, 40)), rng, .026, (.6, .95), 900, 10000, 95), up), 0, 0), (shape(slips(T, ramp((0, 8), (.4, 34), (T, 14)), rng, .045, (.5, .7), 300, 6000, 40), up), 0, 2), (shape(run(CLOTH[(i+3) % 7], T, 1.1, 250, 7000), up), 0, -6), (shape(run(STROKE[(i+2) % 6], T, .7, 90, 2500, 3), up), 0, -5)), T, .015, .08)
def wind(i, rng):
    """she winds up: every pane shivers in its lead, more and more of them, and the stone under her strains. It ends where the blow begins"""
    T = .85; up = lambda a: [(0, a), (.5, a*.35), (.78, 0), (T, -16)]; return cutto(add((shape(shards(T, ramp((0, 24), (.8, 105)), rng, .028, (.62, 1.05), 1100, 13000, 90), up(-15)), 0, 0), (shape(run(SCRAPE[(i+4) % 7], T, 1.1, 500, 11000), up(-20)), 0, -2), (shape(run(STROKE[(i+3) % 6], T, .6, 80, 2500, 3), up(-9)), 0, -5), (shape(run(CLOTH[(i+2) % 7], T, 1.2, 300, 9000), up(-14)), 0, -5)), T, .02, .07)
def crack(i, rng):
    """a piece of her gives: one dry snap, and it lands on wet stone"""
    return cutto(add((hit_(BIT[i % 8], .06, .8, 600, 12000, 52, 2), 0, -3), (hit_(LAND[(i*3+1) % 8], .08, .8, 250, 8000, 38, 3), 0, 0), (hit_(('jv_flower', (12.32, 26.91, 31.52, 6.61, 36.09, 22.07)[i % 6]), .08, 1., 150, 3500, 40), 0, -3), (lands(i+2, 1.), .1+.02*(i % 3), -7), (shape(slips(.24, ramp((0, 22), (.24, 6)), rng, .06, (.8, 1.1)), [(0, -4), (.24, -18)]), .1, -9)), .36, .0008, .12)
def rush(i, rng):
    """she comes: three tons on a stone floor at seventeen metres a second, and every pane she has slides"""
    T = .74; g = bend(rubs(SCRAPE[(i*2) % 7][0], SCRAPE[(i*2) % 7][1], SCRAPE[(i*2) % 7][1]+2.2, 1., 90, 9000, 3.5), [1.1, 2.2, 2.3], T); s = bend(rubs(STROKE[(i+1) % 6][0], STROKE[(i+1) % 6][1], STROKE[(i+1) % 6][1]+1.1, 1., 60, 4000, 3), [.8, 1.6, 1.6], T)
    return cutto(add((shape(g, [(0, -6), (.12, 0), (.5, -2), (T, -18)]), 0, -2), (shape(s, [(0, -4), (.1, 0), (.5, -3), (T, -20)]), 0, 0), (hit_(('jv_flower', (6.61, 24.53, 29.23, 40.83)[i % 4]), .3, .42, 40, 700, 10), 0, -1), (shape(run(CLOTH[(i+1) % 7], T, 1.3, 200, 8000), [(0, -6), (.15, 0), (T, -20)]), 0, -3), (shape(slips(T, ramp((0, 55), (T, 25)), rng, .08, (.6, 1.)), [(0, 0), (T, -14)]), 0, -1)), T, .003, .2)
def waltz(i, rng):
    """five turns, one after another without setting down, each .52 s: cloth and sliding panes, and each of them another"""
    T = 2.75; o = []
    for j in range(5): o += [(turn(i+j, default_rng(5100+i*31+j))[:int(.8*SR)]*np.hanning(int(.8*SR)*2)[int(.8*SR):]**.35, j*.52, -1.2*(j == 0)), (lands(i*5+j, .85), j*.52+rng.uniform(.2, .34), -5)]
    return cutto(add(*o, (shape(run(('fs_844329', 6.75), T, .9, 45, 700, 3), [(0, -12), (.3, 0), (2.3, -2), (T, -24)]), 0, -7)), T, .006, .35)
def shat(i, rng):
    """a large window breaks, the lead it stood in with it: it bursts, it falls on wet flags, it slides together"""
    T = 1.5; a, b = WINDOW[i % 6], WINDOW[(i+2) % 6]; return cutto(add((dead(hit_(a, .9, .85, 200, 12000, 5, 3), 5), 0, 0), (dead(hit_(b, .6, .7, 200, 9000, 7, 3), 6), .014, -3), (thump(('jv_flower', (6.61, 24.53, 29.23, 40.83)[i % 4]), .3, .5, 900, 11), 0, 5), (shape(shards(T, ramp((0, 70), (.35, 40), (T, 2)), rng, .04, (.5, .85), 700, 10000, 55), [(0, 0), (.45, -5), (T, -20)]), .02, -4), (shape(slips(1.2, ramp((0, 30), (1.2, 3)), rng), [(0, -4), (.25, 0), (1.2, -16)]), .12, 1), *[(lands(i*2+j, rng.uniform(.75, 1.)), .22+.19*j+rng.uniform(0, .08), -4-2*j) for j in range(5)]), T, .0006, .4)
def shed(i, rng):
    """the panes work loose: they slip out of the leads, and the first are on the floor"""
    T = .62; return cutto(add((shape(slips(T, ramp((0, 60), (.2, 40), (T, 8)), rng, .08, (.6, .95)), [(0, 0), (T, -14)]), 0, 0), (dead(hit_(WINDOW[(i+1) % 6], .2, .8, 300, 10000, 18, 3), 8), 0, -4), (hit_(('jv_flower', (12.32, 31.52, 36.09, 4.05)[i % 4]), .12, .9, 120, 3000, 28), 0, -4), (lands(i+1, .9), .14, -2), (lands(i+4, .8), .3, -5), (shape(run(STROKE[(i+4) % 6], .5, .9, 200, 5000, 3), [(0, -8), (.1, 0), (.5, -26)]), .02, -8)), T, .0008, .2)
def fall(i, rng):
    """the end of her: every window she had, then everything that was stone, and the last pieces find their place in the wet"""
    T = 2.6; return cutto(add((under(shat(i, rng), 1.6), 0, -2), (dead(hit_(WINDOW[(i+3) % 6], 1., .7, 150, 9000, 4, 3), 4), .1, -1), (dead(hit_(WINDOW[(i+1) % 6], .8, .6, 150, 8000, 5, 3), 5), .5, -5), (run(('fs_844329', 6.75), 1.9, .75, 40, 900, 3)*np.linspace(1, 0, int(1.9*SR))**1.2, .06, 0), *[(hit_(('jv_flower', (24.53, 6.61, 40.83, 29.23, 17.38)[j]), .35, .36+.05*j, 38, 1400, 9), (.0, .34, .61, .98, 1.46)[j], (1, 0, 1, -3, -6)[j]) for j in range(5)], (hit_(SLAB[1], .5, .6, 60, 2500, 7), .34, -4), (shape(slips(T, ramp((0, 10), (.7, 34), (T, 2)), rng, .12, (.55, .85)), [(0, -8), (.6, 0), (T, -16)]), .1, 1), *[(lands(j, rng.uniform(.7, .95)), .8+.27*j+rng.uniform(0, .12), -5-1.8*j) for j in range(6)]), T, .0008, .7)

# ==== the blow that counts double, the Hand's palm, the Stomp ====
BONES = [('fs_211606', t) for t in (4.82, 5.60, 6.21, 7.36, 12.29)]                    # a fresh bone, broken
SPLIT_ = [('jv_stickbreak', t) for t in (.38, 3.18, 3.38)]+[('jv_axehits', t) for t in (2.06, 5.51)]   # hardwood
DROP = [('jv_bodydirt', t) for t in (.02, 6.39, 1.64, 8.93, 8.06)]                      # weight on packed earth
def crit(i, rng):
    """it goes to the bone: a dry fracture, the fibres after it, a short weight under them. What the blow hit is heard beside it, in its own material"""
    if i == 4: return cutto(add((hit_(BONES[0], .15, .6, 140, 6500, 20, 3), .002, 6), (hit_(('jv_treebreak', 1.0), .14, .62, 160, 5000, 24, 3), .004, 2), (hit_(BONES[3], .07, .72, 400, 7000, 42, 3), .036, 1), (thump(DROP[1], .18, .7, 420, 16), 0, 4)), .2, .0006, .08)   # the deep one: no hollow wood in it
    return cutto(add((hit_(BONES[i % 5], .1, .85, 250, 9000, 34, 3), .002, 6), (hit_(SPLIT_[i % 5], .12, .8, 500, 9000, 30, 3), 0, 5), (hit_(BONES[(i+2) % 5], .05, 1.05, 700, 9000, 55, 3), .03+.006*(i % 3), 0), (thump(DROP[i % 5], .16, .8, 380, 19), 0, 1)), .2, .0006, .08)
PALM = [('jv_skinslap', t) for t in (41.36, 4.23, 33.35, 6.27)]
def handshut(i, rng):
    """the palm closes: wet skin like old leather folds hard on itself, a slap with water in it, one small joint"""
    return cutto(add((hit_(('jv_leather1', (8.01, .32, 3.97, 8.18)[i % 4]), .24, .85, 150, 4500, 14, 3), 0, 0), (hit_(PALM[i % 4], .1, .62, 180, 3800, 26, 3), .012, 2), (hit_(('jv_gloveslap', .01), .16, .7+.05*i, 120, 3000, 18, 3), .01, 0), (hit_(SPLASH[(i+2) % 4], .22, .85, 300, 4200, 17), .02, -5), (thump(DROP[(i+1) % 5], .14, .9, 420, 20), .012, 0), (hit_(('fs_325316', (2.785, 5.575, 13.645, 1.885)[i % 4]), .03, .75, 500, 7000, 90), .085+.012*i, -5)), .42, .001, .16)
def stomp(i, rng):
    """a foot like a dropped beam: heavy timber flat on packed soil, a slab goes across, stones run outward, the grit settles late"""
    T = 2.4; o = [(thump(DROP[(i+3) % 5], .5, .55, 700, 7, 34), 0, 7), (hit_(('jv_barreldrop', (1.36, 18.57, 30.97)[i % 3]), .3, .62, 40, 1200, 10, 6), 0, 1), (hit_(('jv_woodthud', (8.76, 16.6, 18.88)[i % 3]), .22, .6, 60, 2500, 12, 5), .003, 0), (hit_(('jv_slabice', .03), .6, .62+.06*i, 120, 5000, 7, 3), .028, -1), (hit_(SLAB[(i+1) % 4], .4, .6, 90, 3500, 9, 4), .06, -3)]
    return cutto(add(*o, (shape(run(('jv_rockdirt', (5.92, 10.78, 15.96)[i % 3]), 1.4, .72, 150, 7000), [(0, -10), (.1, 0), (.5, -6), (1.4, -28)]), .08, -1), (shape(run(('jv_quake', (6.8, 11.6, 16.3)[i % 3]), .7, .6, 100, 3500), [(0, -4), (.1, 0), (.7, -26)]), .05, -4), (shape(run(('jv_rockdirt', (21.1, 23.3, 19.5)[i % 3]), 1.7, .9, 600, 9000), [(0, -30), (.5, -6), (.8, 0), (1.7, -26)]), .6, -12)), T, .0008, .8)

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
# A BLADE GOES IN. Three things in every one of them: the edge bites (it is on the blow), what it goes through resists it for a while, and the body behind it is dense and wet, no bag. Every take begins with another recording.
# Cut from the quiet stretches only: fs_539535 speaks until 5.4 s, fs_635045 at 21.7-23 s, jv_stabs until 2.5 s, jv_wringwet until 1.7 s, jv_swordwood until 3.5 s; fs_506314 holds a note and is not used
BITE = [('fs_411743', .47), ('fs_841318', 80.81), ('fs_411743', .70), ('fs_344404', .36), ('fs_841318', 74.18), ('fs_411743', 1.26), ('fs_841318', 69.44), ('fs_411743', .28), ('fs_841318', 87.42), ('fs_697398', 4.84)]     # a point through a rind
CHOPM = [('fs_539535', 8.75), ('fs_841318', 78.98), ('fs_539535', 7.58), ('fs_841318', 84.55), ('fs_539535', 11.), ('fs_841318', 56.81), ('fs_539535', 6.2), ('fs_841318', 52.1), ('fs_539535', 12.25), ('fs_539535', 9.8)]     # a melon under a broad blade
THRU = [('fs_752214', 12.14), ('fs_760374', 3.27), ('fs_594781', 6.77), ('fs_737310', 5.21), ('fs_760374', 4.74), ('fs_752214', 5.36), ('fs_737308', 6.1), ('fs_594781', 5.08), ('fs_760374', 2.47), ('fs_737308', 3.6)]     # a ripe melon, a cabbage, a pepper, wet leaves: the knife is pushed through and it holds against it. Grain, no hiss: a steady noise would make a gust of it
SOAK = [('jv_wringwet', t) for t in (7.02, 4.58, 14.04, 2.39, 11.37, 9.19, 16.37)]     # cloth full of water thrown down: dense, not splashing
RIP = [('fs_411683', t) for t in (10.43, .24, 18.15, 4.15, 9.79, 4.89, 17.8, 16.11)]+[('fs_704771', 2.96), ('fs_704771', .15)]     # fibres that give way one after the other
HARD = [('jv_swordwood', t) for t in (8.14, 27.98, 13.01, 35.91, 22.26, 32.02, 14.1, 21.19)]     # a blade on hard wood, dead at once: those that are there at once
SHELL = [('n_nuts', t) for t in (15.86, 27.88, 23.46, 6.24, 22.66, 14.76, 21.55, 7.74, 25.85, 22.46)]     # thick shells break
SCRAPES = [('jv_stabslide', t) for t in (14.35, 12.07, 3.11)]
def onblow(x, ms=13, top=.62):
    """the blow itself is the highest point: what comes after it (a fibre, a splinter) stays under it, or it would be heard late"""
    n = int(ms*SR/1000); return np.r_[x[:n], under(x, abs(x[:n]).max()*top)[n:]]
def holds(i, T, r, lo=160, hi=7000, up=.07, k=0):
    """what the edge has to go through: it is there with the bite, grows against it, and lets go"""
    return shape(run((THRU[i % 10][0], THRU[i % 10][1]-.01), T, r, lo, hi, 4), [(0, -9), (up*.4, -2), (up, 0), (T*.6, -7), (T, -28)])
def dagger_flesh(i, rng):
    """a narrow point, in to the hilt: quick, tight, wet"""
    return cutto(onblow(add((hit_(BITE[i % 10], .1, (1.12, 1.2, 1.05)[i % 3], 170, 11000, 22, 3), 0, 0), (thump(CHOPM[(i+3) % 10], .1, 1.3, 1500, 26, 90), 0, -2), (hit_(SOAK[(i*3) % 7], .13, 1.3, 600, 9000, 17, 3), .018, -3), (holds(i+1, .12, 1.45, 500, 9000, .035), .008, -6))), .2, .0006, .07)
def sword_flesh(i, rng):
    """a long edge: it bites, and is drawn through something dense that holds against it all the way"""
    return cutto(onblow(add((hit_(BITE[(i*3+1) % 10], .14, (.82, .9, .78)[i % 3], 130, 9000, 18, 3), 0, -1), (holds(i, .27, (.86, .94)[i % 2], 170, 7500, .075), .004, 0), (thump(CHOPM[i % 10], .26, .78, 2200, 11, 55), 0, 1), (hit_(SOAK[(i+1) % 7], .2, .9, 350, 6000, 14, 3), .03, -8))), .36, .0006, .13)
def thorn_flesh(i, rng):
    """the great iron: a cleaver as long as a man. Dark, slow, through everything, and wet at the end of it"""
    return cutto(shape(onblow(add((thump(CHOPM[(i+2) % 10], .5, .46, 1500, 6, 36), 0, 4), (hit_(BITE[(i*7+2) % 10], .24, .5, 90, 5200, 12, 3), 0, -3), (holds(i+4, .44, .56, 110, 4200, .11), .006, -1), (hit_(SOAK[(i+3) % 7], .36, .52, 150, 3600, 9, 3), .05, -4), (hit_(BONE_[i % 6], .12, .5, 300, 4200, 28), .035, -11))), [(0, 0), (.07, 0), (.2, -5), (.58, -14)]), .58, .0008, .24)
# HIDE: as thick as a thumb, tough, half dry. It stands against the edge and then gives with a rip; less water
def dagger_hide(i, rng):
    """the point has to be driven in: a tight pop, and the hide closes round it"""
    return cutto(onblow(add((hit_(BITE[(i*3+2) % 10], .1, (.9, .84, .96)[i % 3], 150, 7000, 24, 3), 0, 0), (hit_(RIP[i % 10], .1, 1.05, 400, 7000, 24, 3), .01, -4), (thump(CHOPM[(i*3) % 10], .12, 1.05, 1100, 22, 70), 0, 0), (holds(i+5, .11, 1.1, 300, 5000, .035), .01, -7))), .2, .0006, .07)
def sword_hide(i, rng):
    """the edge catches in thick hide, tears a way through it, and finds the meat"""
    return cutto(onblow(add((hit_(BITE[(i*7+4) % 10], .14, .7, 110, 6000, 18, 3), 0, -1), (shape(run((RIP[i % 10][0], RIP[i % 10][1]-.012), .24, .72, 220, 6500, 3), [(0, -6), (.04, 0), (.11, -4), (.24, -26)]), .012, -4), (holds(i+3, .26, .72, 140, 5000, .09), .008, -3), (thump(CHOPM[(i+5) % 10], .28, .66, 1500, 10, 48), 0, 2))), .36, .0006, .13)
def thorn_hide(i, rng):
    """no hide stops this one: it goes in like an axe into a wet trunk, and the hide tears after it"""
    return cutto(onblow(add((thump(CHOPM[(i*3+1) % 10], .5, .42, 1100, 6, 34), 0, 5), (hit_(BITE[(i+6) % 10], .24, .44, 80, 4000, 12, 3), 0, -3), (shape(run((RIP[(i+3) % 10][0], RIP[(i+3) % 10][1]-.012), .44, .46, 140, 4200, 3), [(0, -8), (.07, 0), (.2, -5), (.44, -28)]), .02, -6), (holds(i+7, .42, .5, 100, 3200, .13), .01, -3), (hit_(BONE_[(i+3) % 6], .14, .46, 220, 3600, 24), .03, -10))), .58, .0008, .24)
# HORN and SHELL: the edge does not go in. It knocks, splits a little off and slides away; nothing rings
def slides(i, T, r, lo, hi): return shape(dead(run((SCRAPES[i % 3][0], SCRAPES[i % 3][1]+.012), T, r, lo, hi, 7), 9), [(0, -6), (.02, 0), (T, -26)])
def dagger_horn(i, rng):
    """a point on horn: a tick, a chip, it skids off"""
    return cutto(add((hit_(SHELL[i % 10], .08, 1.15, 400, 10000, 32, 3), 0, 0), (hit_(HARD[(i*3) % 8], .08, 1.6, 180, 6000, 40, 4), 0, 0), (slides(i, .08, 1.25, 1500, 9000), .012, -10)), .15, .0005, .05)
def sword_horn(i, rng):
    """the edge stops dead in a plate as thick as a hand, a splinter goes, the blade slides off it"""
    return cutto(onblow(add((hit_(HARD[i % 8], .2, (.92, 1., .86)[i % 3], 70, 5200, 22, 4), 0, 1), (hit_(SHELL[(i+4) % 10], .14, .72, 260, 8000, 22, 3), .001, 0), (hit_(BONE_[i % 6], .07, .8, 500, 7000, 44), .014, -5), (slides(i+1, .15, .85, 900, 6500), .02, -11))), .28, .0006, .1)
def thorn_horn(i, rng):
    """the iron breaks into it: a trunk that splits, and what comes off falls away"""
    return cutto(onblow(add((hit_(HARD[(i+3) % 8], .42, .48, 38, 2600, 9, 4), 0, 3), (hit_(SHELL[(i*3+1) % 10], .3, .46, 160, 5200, 12, 3), .002, 0), (hit_(CHOP[(i+1) % 6], .24, .5, 60, 2200, 15), 0, -1), (hit_(BONE_[(i+2) % 6], .14, .5, 260, 5000, 24), .03, -5), (hit_(SHELL[(i+7) % 10], .14, .6, 300, 6000, 24, 3), .11+.012*(i % 4), -9))), .56, .0008, .22)
# AND IT COMES OUT AGAIN: one gesture of one recording, a pull that ends when the point is free. What it was in closes behind it
PULL = [('fs_635045', 37.4, .12), ('fs_635045', 4.1, .1), ('fs_411742', 1.78, .2), ('fs_635045', 49.77, .12), ('fs_635049', 18.21, .12), ('fs_637641', 3.22, .18), ('fs_635045', 42.84, .17), ('fs_635045', 34.79, .18), ('fs_635045', 26.16, .15), ('fs_635045', 7.04, .3)]
def pull(i, T, r, lo, hi, wet, rng): k, t, L = PULL[i % 10]; x = run((k, t-.015), min(T, L/r+.05), r, lo, hi, 3); n = len(x)/SR; return add((shape(x, [(0, -8), (n*.3, -1), (n*.55, 0), (n, -22)]), 0, 0), (hit_(SOAK[(i*2+1) % 7], T*.6, r*1.1, lo*1.2, hi*.7, 16, 3), n*.45, wet))
def dagger_out(i, rng): """a short wet slip"""; return cutto(pull(i, .16, 1.1, 300, 7500, -7, rng), .18, .008, .06)
def sword_out(i, rng): """the whole length of it is drawn out"""; return cutto(pull(i, .27, .8, 220, 8000, -6, rng), .3, .012, .1)
def thorn_out(i, rng): """it has to be torn free, and leaves a hole"""; return cutto(add((pull(i, .46, .5, 120, 5200, -3, rng), 0, 0), (thump(CHOPM[(i+4) % 10], .2, .6, 700, 16, 45), .12, -7)), .5, .015, .18)
def torch_flesh(i, rng):
    """a burning club: a dull slap, and what it leaves on the hide spits"""
    return cutto(meat(add((hit_(at(FIST, i*2), .22, .7, 60, 1700, 14), 0, -2), (thump(at(BLUNT, i*3), .22, .8, 900, 13), 0, 3), (hit_(at(CHOP, i), .1, .7, 100, 1800, 34), 0, -6), (shape(run(at(FIREBIT, i), .36, 1., 900, 12000), [(0, -8), (.04, 0), (.36, -24)]), .012, -9)), 9, 420), .4, .001, .16)
def beast_hit(i, rng):
    """a hairless hide over ribs, struck"""
    return cutto(meat(add((hit_(at(FIST, i+3), .2, .75, 70, 2600, 15), 0, -2), (hit_(at(STAB, i*2+5), .18, .85, 300, 9000, 18), .001, -2), (thump(at(BLUNT, i+4), .2, .75, 900, 14), 0, 3), (hit_(at(BONE_, i+2), .05, .7, 400, 7000, 44), .006, -11)), 9, 420), .24, .0008, .1)
def beast_wound(i, rng):
    """it lies open: deeper, wetter"""
    return cutto(meat(add((hit_(at(STAB, i*2+4), .44, .66, 110, 6500, 8), 0, 0), (thump(at(BLUNT, i*2+3), .4, .62, 800, 9), 0, 3), (hit_(at(WET_, i), .4, .7, 300, 5000, 9), .02, -5), (hit_(at(SLASH, i+1), .3, .68, 250, 6000, 11), .006, -5)), 4, 600), .46, .0008, .18)

# Many of the archive's recordings begin with somebody reading out a number, and some have a voice in the middle: look at the picture of a stretch before it is cut (q_wcreak .8-2.3 s, jv_boarfight 5.4-6.9, jv_leather4 .2-1.7, jv_saddle 0-1.7, 11.4-14.8, 29-31.4, fs_437933 1 s, fs_437961 .5-1 s)
# ==== VOICES. One throat stands in front and the rest stays behind it, or it is a wall of noise; never slower than about half; only what stands still like a tone is pressed down (tune), and every take begins with another animal ====
def say_(q, T, r=1., lo=40, hi=15000, tune=7):
    """T seconds of an animal from second q[1] on. q[2]: how long it gives voice there; where that is over, it is over"""
    n = min(T, q[2]/r) if len(q) > 2 else T; return fade(run(q, n, r, lo, hi, tune), .004, min(.12, n*.3))
def mouth(x, g=5, f=450): """the mouth is open and turned to him: the chest steps back by g dB"""; y = B.lp(np.pad(x, 2000), f, 1)[2000:-2000]; return even((x-y)+y*lin(-g))
def sinks(x, rates): """the strength leaves it: slower and lower towards the end"""; return warp(x, rates)
def one_(q, r, lo=45, hi=9000, T=9., g=6, f=600, tune=7):
    """ONE gesture of ONE animal, whole, as it was made: nothing else is laid over it. Slowed to the size of the beast, what is sharp in it let down (g dB above f)"""; return meat(say_(q, min(T, q[2]/r), r, lo, hi, tune), g, f)
def fails(x, rng, at, depth=16, w=(.05, .12)):
    """the breath catches: at these seconds it breaks off for a moment, never at an even beat, and comes back a little weaker"""
    t = np.arange(len(x))/SR; g = np.zeros(len(x)); [np.minimum(g, -depth*np.exp(-.5*((t-a-rng.uniform(-.03, .03))/rng.uniform(*w)*1.6)**2), out=g) for a in at]; return x*10**(g/20)
def level(x, much=.7, sec=.2):
    """where the animal draws breath between two blows there is no hole and no second start: it is one long going out"""; return even(steady(x, sec, much))
def ends(T, *p):
    """the loudness of a breath: up, and then only down. p: (second, dB)"""; return [*p, (T, -38)]
CAT = [('jv_liongrowl', 5.72, 1.45), ('jv_lionclose', 7.86, 2.2), ('fs_439280', 11.1, 1.1), ('jv_lionshort', .07, 2.5), ('jv_liongrowl', 28.3, 1.3), ('fs_439280', 52.5, 2.5), ('jv_lionclose', .42, 2.4), ('jv_liongrowl', 22.08, 1.25), ('fs_439280', 59.5, 1.3), ('jv_lionclose', 3.62, 2.2)]    # lions and an angry tiger with the mouth open
LOW = [('jv_liongrowl', 8.06, 2.3), ('fs_439280', 26.1, 2.2), ('jv_liongrowl', 2.92, 2.6), ('jv_lionclose', 9.4, 2.6), ('jv_liongrowl', 11.38, 1.9), ('fs_439280', 18.74, 2.1), ('jv_liongrowl', 13.86, 1.8), ('fs_439280', 47.08, 1.6), ('jv_liongrowl', 16.76, 1.5), ('fs_439280', 36.2, 1.3)]   # the same with it shut
CROC = [('fs_437933', 15.0, 2.6), ('fs_527844', .86, 2.2), ('fs_437933', 8.36, 2.3), ('fs_527844', 7.6, 2.1), ('fs_437933', 25.48, 2.8), ('fs_527844', 4.6, 2.2), ('fs_437933', 32.5, 3.), ('fs_437933', 23.2, 2.)]   # alligators, bellowing
ELE = [('jv_eletrump', 7.44, 2.0), ('jv_elesnort', 4.98, .85), ('jv_eletrump', 5.3, .95), ('jv_elesnort', 11.08, .85), ('jv_eletrump', 31.3, 1.4), ('jv_elesnort', 17.2, .85)]                         # an elephant empties its lungs
SPIT = [('jv_horsesnort2', .95, .8), ('jv_horsesnort2', 5.64, .8), ('jv_horsesnort', .65, .5), ('jv_horsesnort', 4.75, .5), ('fs_365134', 2.1, .3), ('jv_horsesnort', 11.5, .5)]                         # lips and nostrils that flutter
def troar(i, rng):
    """the Tyrant's roar: a cat's rough throat wide open, slowed to the size of him; an alligator's chest under it; the lungs of an elephant through it. It tears toward the end, stops and starts, and the last air flutters out"""
    T = 1.95+.07*(i*3 % 5); a, b = CAT[i], CAT[(i+3) % 10]; r = (.7, .68, .72, .78, .66, .74, .68, .72, .7, .66)[i]; o = [(mouth(say_(a, T, r, 70, 11000)), 0, 0), (say_(CROC[i % 8], T, .85, 40, 900), 0, -9), (say_(ELE[i % 6], min(T, 1.4), .72, 260, 7500), .03+.02*(i % 3), -14)]
    L = a[2]/r
    if L < T-.35: o.append((mouth(say_(b, T-L+.12, r*.96, 70, 8000)), L-.08+.05*(i % 2), -4-(i % 3)))
    o.append((say_(SPIT[i % 6], .8, .62, 120, 6000), T-.62-.05*(i % 3), -7)); return cutto(shape(add(*o)[:int(T*SR)], [(0, -9), (.09+.02*(i % 3), -1), (.34, 0), (1.1, -1-(i % 2)), (1.45, -5-(i % 3)), (T, -30)]), T, .008, .4)
def tgrowl(i, rng):
    """the Tyrant with its jaws shut: a big cat's growl from close by, beat after beat, the chest of an alligator under it, air through the nose. No two swell alike"""
    a = LOW[i]; r = (.7, .72, .66, .7, .68, .74, .7, .72, .66, .7)[i]; T = min(2.25, a[2]/r); e = ([(0, -12), (T*.35, -2), (T*.6, 0), (T, -24)], [(0, -6), (.15, 0), (T*.4, -5), (T*.7, -1), (T, -24)], [(0, -16), (T*.7, 0), (T, -20)], [(0, -8), (.25, 0), (T*.5, -3), (T, -26)])[i % 4]
    return cutto(shape(add((meat(say_(a, T, r, 45, 9000), 4, 700), 0, 0), (say_(CROC[(i+3) % 8], T, .9, 40, 600), .03, -10), (say_(SPIT[(i*2+1) % 6], .8, .7, 200, 5000), T*(.3+.12*(i % 3)), -15))[:int(T*SR)], e), T, .04, .4)
COW = [('fs_233146', .46, 1.24), ('jv_camel1', 1.72, 2.4), ('fs_513560', 8.76, .9), ('jv_bull', 2.0, 1.9), ('jv_camel1', 9.6, 1.45), ('fs_233141', .38, .62), ('jv_camel1', 14.65, 3.), ('jv_camel1', 12.66, 1.0), ('jv_camel1', 23.1, 1.5), ('jv_bull', .4, .95)]    # cattle and a camel, moaning with the mouth shut
NOSE = [('fs_163727', 3.3, .5), ('fs_233137', 2.74, .42), ('fs_163727', 6.1, .5), ('fs_365134', 2.02, .68), ('fs_233137', .3, .45), ('fs_163727', 9.0, .5), ('jv_horsebreath2', .32, 1.), ('fs_163727', 10.4, .5), ('fs_365134', 3.88, .45), ('fs_233138', .33, .33)]    # they breathe out
PUSH = [('fs_513560', 17.88, .4), ('fs_233147', .37, .3), ('fs_513560', 16.62, .33), ('fs_233148', .02, .66), ('fs_513560', 19.02, .54), ('fs_233143', 2.18, .35), ('fs_513560', 13.5, .45), ('fs_513560', 12.25, .45), ('fs_513560', 15.3, .42), ('fs_233144', 1.23, .2)]   # and grunt
BEND = [(1.06, 1.12, .96, .88), (.9, 1.08, 1.1, .86), (1.1, .94, 1.1, .84), (1.14, 1., .92, .9), (.88, .98, 1.12, .92)]
def bends(x, i): """no beast moans on one height: it goes up, over and down, each time another way"""; n = len(x); return np.r_[warp(x, BEND[i % 5]), np.zeros(n)][:n]
# Astra on the moans below: worse than the wind before them (a horn, a drone, an engine that starts and stops). No moan any more: a big animal that snorts, coughs and presses air through its nostrils. Every line is one gesture of one animal, alone
BLOWS = [('jv_hsnortloud', 9.4, 1.2, .72), ('jv_horsesnort2', .88, .94, .6), ('fs_233131', .74, 1.1, .7), ('jv_horsebreath2', 1.42, 1.08, .7), ('jv_horsebreath', 22.38, .64, .46), ('jv_boarfight', 19.13, 1.08, .74), ('jv_horsebreath3', 20.14, .84, .58), ('jv_hsnortman', 19.55, .88, .62), ('jv_elesnort', 31.48, .5, .44), ('jv_horsebreath', 27.48, .92, .64), ('jv_horsesnort', 4.68, .75, .52), ('jv_boarfight', 14.68, 1.15, .78), ('fs_561726', 4.2, .5, .42), ('jv_horsebreath', 24.07, .66, .5)]
def cwarn(i, rng):
    """the Club-tail warns: it blows through its nose at him, wet and rough, and that is all"""
    k, a, L, r = BLOWS[i]; T = min(1.6, L/r); return cutto(shape(one_((k, a, L), r, 45 if k != 'fs_561726' else 110, 8000, T, 5, 700), [(0, -3), (.05, 0), (T*.6, -1), (T, -14)]), T, .012, .28)
def cgroan(i, rng):
    if i >= 10: return cwarn(i-10, rng)
    return cmoan(i, rng)
def cmoan(i, rng):
    """the Club-tail warns: a moan behind shut jaws, out of a barrel of a chest, and its breath. Five ways of it: pushed out and let go; the breath first; twice, the second time meant; a grunt that runs on; slow and late"""
    a = COW[i]; r = (.7, .62, .64, .8, .6, .56, .58, .72, .6, .66)[i]; T = min((1.5, 1.3, 1.65, 1.4, 1.55)[i % 5], a[2]/r+.3); L = min(T, a[2]/r); w = i % 5; t0 = .28 if w == 1 else 0; L = min(L, T-t0)
    e = ([(0, -12), (.1, 0), (L*.5, -4), (L, -24)], [(0, -10), (.2, 0), (L*.6, -3), (L, -24)], [(0, -10), (.14, -3), (L*.34, -16), (L*.5, 0), (L*.75, -5), (L, -26)], [(0, -3), (.07, 0), (L*.3, -7), (L*.7, -9), (L, -26)], [(0, -18), (L*.35, -8), (L*.72, 0), (L, -22)])[w]
    o = [(shape(meat(bends(say_(a, L, r, 45, 6000, 5), i), 6, 600), e), t0, 0), (shape(say_(COW[(i+4) % 10], L, .6, 45, 900), e), t0+.02, -13), (say_(NOSE[i], .85, .66, 130, 6500), (T-.75, 0, T*.3, .1, T-.6)[w], (-8, -4, -9, -10, -6)[w])]
    if w in (2, 3): o.append((say_(PUSH[i], .5, .62, 60, 3500), T*.48 if w == 2 else 0, -4))
    return cutto(add(*o)[:int(T*SR)], T, .02, .3)
PUFFS = [('fs_561726', 7.29, .42, .6), ('jv_horsebreath', 11.4, .5, .78), ('fs_561726', 2.18, .43, .45), ('jv_horsebreath', 15.3, .44, .72), ('jv_elesnort', 13.94, .47, .78), ('jv_horsebreath', 13.2, .5, .74), ('fs_561726', 14.28, .42, .62), ('jv_horsebreath', 19.12, .44, .7), ('jv_bull', 16.82, .5, .7)]
def cpush(i, rng):
    """the blow knocks the breath out of it: a cough, or one hard puff through the nose"""
    k, a, L, r = PUFFS[i]; T = min(.58, L/r); return cutto(shape(one_((k, a, L), r, 60 if k != 'fs_561726' else 130, 8000, T, 5, 700), [(0, -2), (.04, 0), (T*.5, -3), (T, -20)]), T, .004, .16)
def cgrunt(i, rng):
    if i >= 10: return cpush(i-10, rng)
    """effort: a grunt from the chest that knocks the breath out of the nose. Short, thick, and each of another beast"""
    T = (.44, .38, .5, .42, .55, .4, .48, .52, .46, .36)[i]; return cutto(shape(add((meat(say_(PUSH[i], T, (.66, .6, .64, .62, .7, .66, .62, .64, .6, .56)[i], 55, 6000), 5, 700), 0, 0), (meat(say_(COW[(i*3+2) % 10], T, .72, 50, 2500), 8, 500), .008, -7), (say_(NOSE[(i*3+1) % 10], T, .8, 200, 7000), .05+.02*(i % 3), -7))[:int(T*SR)], [(0, -8), (.035+.01*(i % 3), 0), (T*.45, -4-(i % 4)), (T, -26)]), T, .005, .13)
def cfail(i, rng):
    """the last of the Club-tail: one breath that goes out of it and fails. The lips flap slower and slower, it catches, and at the end there is only air"""
    T = 2.9; o = lambda q, rates, T, e, at=(), **k: fails(shape(level(sinks(one_(q, 1., 45, 8000, 9., 5, 700, **k), rates)[:int(T*SR)]), ends(T, *e)), rng, at, 9); D = [(0, -4), (.06, 0), (.7, -4), (1.5, -11), (2.2, -20)]
    if i == 0: x = o(('fs_233131', .74, 1.12), (.8, .5, .34, .24), 2.8, D, (1.5, 2.05))
    if i == 1: x = o(('jv_horsebreath2', 1.42, 1.1), (.62, .46, .36, .28), 2.7, [(0, -5), (.1, 0), (.9, -5), (1.6, -11), (2.2, -20)], (1.4, 2.))
    if i == 2: x = o(('jv_hsnortloud', 9.4, .96), (.7, .46, .34, .26), 2.6, D, (1.25, 1.75, 2.1))
    if i == 3: x = o(('jv_horsebreath3', 20.14, .84), (.6, .42, .3, .24), 2.6, D, (1.3, 1.95))
    if i == 4: x = add(*[(shape(one_(('fs_163727', a, L), r, 110, 2600, 9., 5, 700), [(0, -8), (.18, 0), (L/r, -16)]), t, g) for a, L, r, t, g in ((3.18, .75, .5, 0, 0), (4.9, .6, .4, 1.15, -6))])   # she liked this breath: the end of the third of the first deaths
    if i == 5: x = o(('jv_horsesnort2', .88, .96), (.8, .46, .32, .24), 2.6, D, (1.4, 1.95))
    if i == 6: x = shape(one_(('jv_bull', 16.82, .5), .3, 80, 6000, 9., 5, 700), [(0, -8), (.12, 0), (.8, -7), (1.6, -26)])   # the bull whose growl she liked, but his breath: the growl itself holds a note
    if i == 7: x = o(('jv_boarfight', 11.62, 1.25), (.72, .52, .4, .3), 2.75, [(0, -9), (.2, 0), (.8, -4), (1.5, -11), (2.2, -20)], (1.1, 1.6, 2.))
    if i == 8: x = o(('jv_boarfight', 19.13, 1.08), (.62, .46, .36, .28), 2.6, [(0, -5), (.1, 0), (.9, -4), (1.6, -10), (2.2, -20)], (1.3, 2.))
    e = env50(x); x = x[max(0, int(np.argmax(e > .3*e.max()))-int(.03*SR)):]; return cutto(x, min(T, len(x)/SR), .006, .5)   # it is there on the blow
def cdie(i, rng):
    if i >= 8: return cfail(i-8, rng)
    """the last of the Club-tail: the moan sinks and breaks; then breath alone, long; and once more, less"""
    T = 2.9; a = COW[(0, 4, 3, 6, 1, 7, 8, 2)[i]]; r = (.72, .64, .82, .62, .66, .76, .64, .68)[i]; L = min(1.55, a[2]/r); m = sinks(meat(say_(a, L, r, 45, 6000, 4), 5, 600), (1.02, 1.12, .92, .74)); q = NOSE[(3, 8, 6, 0, 3, 8, 6, 2)[i]]; L2 = min(1.2, q[2]/.55)
    return cutto(add((shape(m, [(0, -8), (.1, 0), (.7, -4), (1.3, -14), (1.9, -30)]), 0, 0), (shape(say_(COW[(i*3+1) % 10], .8, .6, 45, 1500), [(0, -6), (.15, 0), (.8, -24)]), .01, -10), (say_(PUSH[(i*2) % 10], .5, .6, 60, 3000), 0, -4), (shape(say_(q, L2, .55, 110, 4500), [(0, -8), (.15, 0), (L2, -20)]), 1.05+.06*(i % 4), -5), (shape(say_(SPIT[i % 6], .7, .6, 130, 3500), [(0, -4), (.1, 0), (.7, -20)]), 1.25+.1*(i % 3), -13), (shape(say_(NOSE[(i*3+2) % 10], .8, .52, 110, 3000), [(0, -10), (.12, 0), (.8, -22)]), 2.12+.05*(i % 3), -14)), T, .008, .5)
# What both great beasts do besides warning, roaring and dying. Astra: fluttering lips, gobbling, bubbling and small coughs are comic or small; deep pressed breath and a rough, broken throat are large. Every take is one gesture of one animal: lions and an angry tiger for the Tyrant, cattle, a boar and a horse for the Club-tail
def lone(q, T, e, rng, at=(), open_=0, shake=0, sharp=1, hi=8000, lo=45, g=5, f=700):
    """q: recording, second, length, speed (or speeds: how it sinks). e: its loudness over T. open_: the mouth is open (chest down by so many dB), shake: how torn the throat is, sharp: it is there on the blow"""
    k, a, L, v = q; v = v if isinstance(v, tuple) else (v, v); x = sinks(one_((k, a, L), 1., lo, hi, 9., g, f), v); x = mouth(x, open_) if open_ else x
    if sharp: s = env50(x); x = x[max(0, int(np.argmax(s > .35*s.max()))-int(.02*SR)):]
    x = x[:int(T*SR)]; T = len(x)/SR; x = x*rough(len(x), rng, 12, 27, shake) if shake else x
    return cutto(fails(shape(x, e(T)), rng, at, 9) if at else shape(x, e(T)), T, .006 if sharp else .05, .3*min(1, T))
BLOW = lambda T: [(0, -2), (.04, 0), (T*.45, -3), (T, -24)]
SLOW = lambda T: [(0, -14), (T*.3, -1), (T*.45, 0), (T, -26)]
TIG = 'fs_439280'
TPAIN = [('jv_lionclose', .4, .74, (.7, .6)), (TIG, 33.8, .44, (.58, .48)), ('jv_lionroar3', 9.99, .66, (.66, .56)), (TIG, 9.12, .46, (.6, .5)), (TIG, 15.46, .56, (.68, .58)), ('jv_lionclose', 3.9, .75, (.72, .6)), ('jv_lionclose', 7.88, .75, (.74, .62)), (TIG, 52.6, .46, (.6, .5)), (TIG, 59.53, .48, (.62, .54)), (TIG, 1.61, .56, (.7, .58)), ('jv_lionroar1', 12.6, .75, (.74, .6)), ('jv_liongrowl', 19.17, .6, (.72, .6))]
def tpain(i, rng):
    """steel has reached him: it is knocked out of his throat, short, torn, before he can shape it"""; return lone(TPAIN[i], (.78, .72, .86)[i % 3], BLOW, rng, open_=3, shake=6 if TPAIN[i][0] == TIG else 3)
TGRUNT = [(TIG, 7.21, .34, .62), (TIG, 10.11, .46, .72), (TIG, 18.71, .36, .64), (TIG, 24.76, .36, .64), (TIG, 39.35, .45, .74), (TIG, 40.97, .44, .74), (TIG, 49.68, .5, .76), (TIG, 36.15, .5, .78)]
def tgrunt(i, rng):
    """the weight comes down and presses a grunt out of him"""; return lone(TGRUNT[i], (.5, .56, .46)[i % 3], BLOW, rng, shake=5)
TLUNGE = [(TIG, 31.83, .9, (.86, .74)), (TIG, 29.31, .9, (.86, .74)), (TIG, 44.74, .9, (.84, .72)), (TIG, 36.15, .9, (.88, .74)), (TIG, 63.35, .9, (.84, .74)), (TIG, 34.31, 1., (.9, .76)), (TIG, 53.04, 1., (.88, .74))]
def tlunge(i, rng):
    """he throws himself forward: everything in his lungs goes out through a tight throat"""; return lone(TLUNGE[i], (.9, .95)[i % 2], lambda T: [(0, -5), (.1, 0), (T*.5, -2), (T, -24)], rng, open_=3, shake=5)
TBREATH = [('jv_lionclose', 2.24, .68, .5), (TIG, 4.0, .95, .56), ('jv_lionroar3', 2.42, 1.13, .6), (TIG, 63.35, 1.2, .66), (TIG, 30.75, .92, .52), (TIG, 61.8, 1.02, .56), ('jv_lionclose', 6.29, .5, .42), (TIG, 56.4, 1.3, .7)]
def tbreath(i, rng):
    """he breathes: slow, out of the depth of him, a little rough at the edge"""; return lone(TBREATH[i], (1.8, 2.05, 1.65)[i % 3], SLOW, rng, sharp=0, hi=5000, g=6)
TIN = [('jv_lionroar3', 1.93, .47, (.56, .64)), ('jv_lionclose', 10.8, .5, (.6, .68)), ('jv_lionroar3', 10.86, .52, (.62, .7)), ('jv_lionclose', 5.69, .54, (.64, .74)), (TIG, 4.0, .95, (1.1, 1.3)), (TIG, 1.61, .56, (.68, .78))]
def tinhale(i, rng):
    """before the roar he drags the air in, through a throat that is already tight"""; return lone(TIN[i], .76, lambda T: [(0, -16), (T*.5, -5), (T*.85, 0), (T, -16)], rng, sharp=0, shake=4)
TSTAG = [(TIG, 47.04, 1.05, (.8, .66)), (TIG, 16.5, 1.1, (.86, .7)), ('jv_lionclose', 3.64, 1.1, (.84, .68)), (TIG, 42.49, 1.1, (.84, .68)), (TIG, 21.96, 1.12, (.86, .7)), (TIG, 19.06, 1.1, (.84, .66))]
def tstag(i, rng):
    """he is shaken: his breath is knocked out, and it goes out of him unevenly"""; return lone(TSTAG[i], 1.4, lambda T: [(0, -3), (.05, 0), (T*.4, -4), (T, -26)], rng, (.55, .95), open_=2, shake=6)
TDAZE = [('jv_lionclose', 5.2, 1.08, .56), ('jv_lionroar3', 1.93, 1.62, .84), (TIG, 9.12, 1.48, .78), ('jv_lionclose', 1.23, 1.7, .88), (TIG, 1.61, 1.8, .92), (TIG, 39.3, 2.1, 1.05)]
def tdaze(i, rng):
    """he does not know where he is: breath that comes when it comes, each another length"""; return lone(TDAZE[i], 1.95, lambda T: [(0, -5), (.2, 0), (T*.6, -3), (T, -24)], rng, sharp=0, hi=6000, shake=3)
TDIE = [(TIG, 42.49, 2.1, (.86, .68, .54, .44)), (TIG, 56.4, 2.02, (.84, .66, .52, .42)), (TIG, 19.06, 1.5, (.7, .5, .4, .32)), (TIG, 53.04, 1.95, (.84, .64, .5, .4)), (TIG, 63.35, 1.7, (.78, .56, .44, .36)), (TIG, 29.3, 1.25, (.62, .42, .33, .27)), ('jv_lionclose', 3.64, 1.5, (.72, .5, .38, .3)), (TIG, 34.31, 1.6, (.74, .54, .42, .34)), (TIG, 16.5, 1.42, (.68, .5, .4, .32)), (TIG, 36.15, 1.38, (.68, .48, .38, .31))]
def tdie(i, rng):
    """the last of him: the throat gives way, what is left in those lungs goes out through it, lower and slower, it catches, and at the end nobody pushes any more"""; return lone(TDIE[i], 3.5, lambda T: [(0, -3), (.06, 0), (.9, -3), (1.8, -10), (2.7, -20), (T, -38)], rng, (1.25+.1*(i % 3), 1.95, 2.55), open_=2, shake=6, hi=7000)
CPAIN = [('fs_513560', 15.05, .7, (.84, .7)), ('fs_513560', 12.2, .48, (.64, .54)), ('fs_513560', 13.49, .56, (.7, .58)), ('fs_513560', 16.56, .45, (.62, .52)), ('fs_513560', 26.28, .43, (.6, .5)), ('jv_horsebreath', 15.15, .57, (.6, .5)), ('jv_boarfight', 11.95, .85, (1., .8)), ('jv_horsebreath', 24.07, .66, (.78, .64)), ('fs_513560', 17.88, .38, (.54, .46))]
def cpain(i, rng):
    """it has been reached: the throat shuts on it and the breath is forced through"""; return lone(CPAIN[i], (.74, .66, .82)[i % 3], BLOW, rng, shake=6, **(dict(lo=95, g=0, hi=2800) if CPAIN[i][0][0] == 'f' else {}))
CHEAVE = [('jv_horsebreath', 24.07, .66, .74), ('jv_horsebreath', 28.4, .8, .84), ('jv_horsebreath', 17.04, .5, .5), ('jv_boarfight', 14.9, .85, .94), ('jv_horsebreath2', 1.46, .9, .96), ('jv_boarfight', 19.3, .85, .92), ('jv_elesnort', 19.25, .5, .56), ('fs_513560', 15.05, .7, .76)]
def cheave(i, rng):
    """everything it has goes into the tail: the breath held, then pressed out through the nose as long as the strain lasts"""; return lone(CHEAVE[i], (.82, .92)[i % 2], lambda T: [(0, -7), (.12, 0), (T*.6, -1), (T, -24)], rng, shake=4, g=7, f=500)
CDAZE = [('jv_horsebreath', 7.97, 1., .6), ('jv_horsebreath', 6.23, .86, .5), ('jv_horsebreath', 9.69, 1.34, .78), ('jv_horsebreath', 14.41, 1.35, .8), ('fs_233137', .24, 1.2, .68), ('jv_horsebreath', 27.46, 1.72, .98), ('fs_513560', 12.18, 1.9, 1.05)]
def cdaze(i, rng):
    """it does not know where it is: one breath, and another that does not match it"""; return lone(CDAZE[i], (1.65, 1.75)[i % 2], lambda T: [(0, -4), (.2, 0), (T*.6, -3), (T, -24)], rng, sharp=0, hi=5000, g=7, f=500)
# the serpent. ICE: a thin, torn throat, high in the nose, hiss through the teeth. FIRE: wet and wide, an alligator and a camel gargling over coals. What she was before (ice that breaks, a furnace and embers) lies under it
ICEV = [('jv_lionroar1', .78, 1.9), ('jv_lionroar1', 7.86, 1.15), ('jv_lionroar1', 13.74, 3.2), ('fs_439280', 3.06, .8), ('fs_439280', 34.4, 1.45), ('jv_lionroar1', 17.7, 2.2), ('jv_liongrowl', 30.04, 1.2), ('jv_lionroar1', 9.36, 3.)]
FIREV = [('jv_camel1', 14.62, 3.1), ('fs_437933', 15.0, 2.6), ('jv_camel1', 8.25, 2.8), ('fs_527844', 7.5, 2.2), ('jv_camel1', 1.7, 2.4), ('fs_437933', 25.5, 2.7), ('jv_camel1', 19.6, 1.25), ('fs_437933', 32.5, 3.)]
HISS_ = [('jv_snakehiss', t, 3.) for t in (.6, 7.6, 14.4, 19.6, 22.3, 2.8)]
HER = 'fight/serpent/'
def throat_(e, i, T, r=1.):
    if e == 'ice':
        a, b = ICEV[i % 8], ICEV[(i+3) % 8]; q = (.98, .94, .9, 1.02, .96, .9, 1., .94)[i % 8]*r; L = a[2]/q; o = [(say_(a, T, q, 260, 14000), 0, 0), (say_(HISS_[i % 6], T, .8, 1500, 13000), 0, -15), (say_(ELE[(i+1) % 6], min(T, 1.5), 1.05, 700, 12000), .06, -7)]
        if L < T-.2: o.append((say_(b, T-L+.12, q*1.04, 260, 14000), L-.1, -2))
        return add(*o)[:int(T*SR)]
    a, b = FIREV[i % 8], FIREV[(i+3) % 8]; q = .66*r; o = [(mouth(say_(a, T, q, 50, 6000), 3, 300), 0, 0), (say_(b, T, q*.95, 50, 2500), .03, -9), (say_(ELE[i % 6], min(T, 1.6), .6, 120, 3500), .05, -10)]; return add(*o)[:int(T*SR)]
def her(k, T): return even(run((HER+k, 0), T, 1., 40, 16000, 0))
# the fire head: alligators only. Her best three were those; the camels turned into engines
GATOR = [('fs_437933', 8.32, 2.4), ('fs_527844', .84, 2.3), ('fs_437933', 14.95, 2.8), ('fs_527844', 4.6, 2.25), ('fs_437933', 32.4, 3.3), ('fs_437933', 25.5, 2.8), ('fs_527844', 7.3, 2.4), ('fs_437933', 23.12, 2.2)]
def gargle(i, T, rng, r=.68, per=2.4, rates=None, late=0):
    """an alligator with its throat full: it breaks off and catches again and again, never evenly, and never holds"""
    k, a, L = GATOR[i % 8]; q = (k, a+late, L-late); x = mouth(say_(q, 9., r, 55, 8000, 5), 5, 300); x = sinks(x, rates or ((1.04, .92, 1.1, .96, .84), (.94, 1.1, .9, 1.04, .82), (1.12, .98, .9, 1.06, .86))[i % 3])[:int(T*SR)]; x = np.r_[x, np.zeros(int(T*SR)-len(x))]; at = [.42]
    while at[-1] < T: at.append(at[-1]+rng.uniform(.55, 1.6)/per)
    return even(fails(x*rough(len(x), rng, 8, 21, 8), rng, at, 15, (.05, .1)))
def wscream(e):
    def f(i, rng):
        if i >= 8: T = 2.3; return cutto(add((shape(gargle(i-8, T, rng), [(0, -14), (.22, -4), (.34, 0), (1.2, -2), (1.7, -6), (T, -32)]), 0, 0), (her(f'scream_{e}0', T-.02), 0, -10)), T, .02, .45)
        """she wakes and screams. The throat comes first, and it is a hurt one; ice breaks under it, or coals burst"""
        T = 2.3; return cutto(add((shape(throat_(e, i, T), [(0, -16), (.24, -6), (.34, 0), (1.15, -1-(i % 3)), (1.7, -4), (T, -32)]), 0, 0), (her(f'scream_{e}0', T-.02), 0, -8)), T, .02, .45)
    return f
def hdie(e):
    def f(i, rng):
        if i >= 8:   # fire: the throat and the fall of it are two things. First the air goes out of the head, gargling, by itself; then the weight comes down
            T = 2.45; at = 1.+.05*(i % 3); x = shape(gargle(i-8, 1.75, rng, .74, 3.4, (1.12, 1., .8, .58), .75), [(0, 0), (.6, -2), (1.1, -7), (1.75, -32)]); y = shape(one_((BLOWS[(0, 5, 2, 11, 3, 6, 1, 7)[i-8]])[:3], .62, 200, 7000, 1.5, 3, 900), [(0, -12), (.25, -3), (.7, 0), (1.5, -26)])
            return cutto(add((x, 0, 0), (y, .06, -5), (B.lp(her(f'die_{e}0', 1.4), 3200), at, -8)), T, .003, .5)
        """one head goes: the scream is cut off by what killed it, sinks, and gargles out"""
        T = 1.7; x = sinks(throat_(e, i+4, 1.7, 1.06), (1.08, 1.02, .9, .7)); return cutto(add((shape(x, [(0, -3), (.05, 0), (.5, -3), (.95, -9), (T, -30)]), .01, 0), (shape(say_(SPIT[i % 6], .7, .85 if e == 'ice' else .55, 200, 8000 if e == 'ice' else 3500), [(0, -6), (.1, 0), (.7, -22)]), .75+.05*(i % 4), -8), (her(f'die_{e}0', 1.58), 0, -9)), T, .002, .5)
    return f
AWAY = [('jv_horsebreath', 24.07, .66, (.46, .34, .26, .2)), ('jv_horsebreath', 28.4, .8, (.5, .36, .28, .22)), ('jv_boarfight', 11.62, 1.25, (.6, .46, .36, .28)), ('jv_boarfight', 19.13, 1.08, (.46, .38, .32, .26)), ('jv_boarfight', 14.68, 1.17, (.52, .42, .33, .26)), (TIG, 56.4, 1.7, (.76, .6, .48, .38)), (TIG, 63.35, 1.5, (.7, .54, .42, .33)), ('jv_lionroar3', 2.42, 1.13, (.52, .4, .32, .25))]
def haway(i, rng):
    """in the manner of the one she chose (15): one deep breath out of forty metres, less and less of it. No gargle, no lips, and nothing after it"""
    k, a, L, v = AWAY[i]; x = sinks(one_((k, a, L), 1., 50, 8000, 9., 5, 700), v)[:int(3.2*SR)]; L = len(x)/SR
    return cutto(add((fails(shape(level(x), ends(L, (0, -14), (.25, 0), (L*.35, -4), (L*.6, -11), (L*.85, -22))), rng, (1.3, 2.), 6), 0, 0), (shape(her('last0', 1.8), [(0, 0), (.9, -6), (1.8, -34)]), 0, -13)), L, .05, .8)
def hlast(i, rng):
    if i >= 16: return haway(i-16, rng)
    if i >= 8: return hout(i-8, rng)
    """what is left in some forty metres of her comes out: one long breath that fails, catches, and a second one that does not get far. The rest is embers and ice"""
    T = 3.4; q = [ELE[0], ('jv_horsebreath2', 3.86, 2.1), ('jv_elesnort', 11.08, .85), ELE[4], ('jv_horsebreath2', .32, 2.1), ('fs_365134', 2.02, .68), ('jv_horsebreath2', 7.42, 2.1), ('fs_163727', 3.2, .65)][i]; r = (.8, .85, .52, .72, .9, .5, .8, .5)[i]; L = min(2.1, q[2]/r); c = CROC[(i*3) % 8]
    return cutto(add((shape(sinks(say_(q, L, r, 70, 6000, 4), (1.05, .95, .8)), [(0, -14), (.3, 0), (L*.6, -5), (L, -20), (L*1.2, -30)]), .02, 0), (shape(say_(c, 1.9, .72, 45, 1400), [(0, -16), (.35, 0), (1.1, -8), (1.9, -24)]), .05, -3), (shape(say_(SPIT[(i+2) % 6], .6, .6, 100, 4000), [(0, -10), (.1, 0), (.6, -20)]), 1.1+.1*(i % 3), -10), (shape(say_(NOSE[(i*3) % 10], .9, .5, 80, 3500), [(0, -14), (.18, 0), (.9, -24)]), 2.25+.07*(i % 3), -9), (her('last0', T-.02), 0, -7)), T, .06, .9)

def hout(i, rng):
    """her last breath: one, from one chest. Wet, it catches, each time there is less of it, and it ends as air that nobody pushes any more. Nothing answers"""
    T = 3.4; q, rates = [(('jv_horsebreath2', 1.42, 1.1), (.56, .42, .32, .25)), (('fs_233131', .74, 1.12), (.62, .4, .28, .2)), (('jv_horsebreath3', 20.14, .84), (.5, .34, .26, .2)), (('jv_boarfight', 14.68, 1.2), (.6, .42, .32, .24)), (('jv_hsnortloud', 9.4, .96), (.5, .36, .27, .21)), (('jv_horsesnort2', .88, .94), (.5, .36, .27, .21)), (('jv_horsebreath', 14.42, 1.4), (.6, .48, .38, .3)), (('jv_boarfight', 19.13, 1.08), (.54, .4, .32, .25))][i]
    x = sinks(one_(q, 1., 60, 9000, 9., 4, 800), rates)[:int(T*SR)]; L = len(x)/SR; wet = shape(gargle((i*3+1) % 8, 1.9, rng, .62, 3.2, (1., .9, .74, .6)), [(0, -18), (.3, 0), (.9, -6), (1.9, -34)])
    return cutto(add((fails(shape(level(x), ends(L, (0, -14), (.28, 0), (L*.35, -4), (L*.6, -11), (L*.85, -21))), rng, (.8, 1.35, 1.75, 2.1, 2.4), 8), 0, 0), (wet, .04, -5), (shape(her('last0', 1.8), [(0, 0), (.9, -6), (1.8, -34)]), 0, -12)), 2.4 if i == 3 else T, .05, .5 if i == 3 else .8)   # 3: behind 2.4 s there was a faint sound more

# ==== the Bellwraith hauls his mallet up: iron only ====
LINKS = [('jv_chaindrop', t) for t in (.2, 2.92, 6.13, 9.13, 12.17, 15.0, 18.27, 20.78)]    # a heavy chain, let down link by link
DRAGGED = [('jv_chaindrag', t) for t in (7.3, 3.3, 8.1, .5, 16.3)]                           # pulled over the ground
IRON = [('jv_metslide', t) for t in (.7, 5.95, 8.65, 3.15, 11.0, 15.8)]                     # one rusty iron over another
def haul(i, rng):
    """an iron chain takes up a load: the slack rattles out of it, the links bite one after another and settle, rusty iron drags on iron. No link rings, no edge whistles"""
    T = (.55, .8, .5, .7, .62, .9)[i % 6]; o = []; t = .0; j = 0
    while t < T-.16: o.append((hit_(LINKS[(i*3+j) % 8], .09, rng.uniform(.5, .66), 120, 4200, 38, 5), t, -9+7*min(1, t/(T*.6))-rng.uniform(0, 3))); t += (.05+.045*j)*rng.uniform(.8, 1.3); j += 1
    return cutto(add(*o, (shape(run(DRAGGED[i % 5], T, .6, 90, 3800, 5), [(0, -8), (T*.35, 0), (T*.75, -5), (T, -24)]), 0, -1), (shape(run(IRON[i % 6], T*.7, .5, 90, 2600, 5), [(0, -14), (T*.45, 0), (T*.7, -22)]), .03, -3), (dead(hit_(('jv_chainhit', (13.4, 95.14)[i % 2]), .16, .6, 70, 2600, 20, 5), 6), T-.2, -1)), T, .004, .12)

# ==== the hero at the chest: his straps, his gloves, the hinge. The old ones were cut from a recording (mg_saddle) in whose first seconds the recordist reads out his number: somebody did speak in them ====
CREAK = [('fs_611460', t) for t in (4.35, 8.3, 9.75, 2.4, 14.2)]                        # a leather strap bends
LOADED = [('fs_559079', t) for t in (9.4, 2.7, 13.0, 6.7)]                              # and one that takes a weight, fibre by fibre
JACKET = [('fs_483943', t) for t in (8.35, 12.3, 14.7)]
def cgear(i, rng):
    """he goes down on his knee: the harness bends, a flap of it folds, one buckle shifts"""
    T = .75; return cutto(add((shape(run(CREAK[i], T, .72, 120, 5500, 3), [(0, -14), (.13, 0), (.4, -6), (T, -26)]), 0, 0), (shape(run(JACKET[i], T, .8, 150, 6000, 3), [(0, -8), (.18, 0), (T, -24)]), 0, -5), (hit_(('jv_leather3', (7.4, 12.4, 16.75)[i]), .07, .8, 300, 5000, 45, 3), .24+.05*i, -9)), T, .012, .2)
def chands(i, rng):
    """two gloves close on iron stiff with frost: one, the other, and the leather takes hold"""
    T = .5; return cutto(add((hit_(('jv_gloveslap', .01), .12, .72+.06*i, 90, 2600, 26, 3), 0, 0), (hit_(FIST[i*2+1], .1, .8, 80, 2200, 30), .055, -2), (dead(hit_(('jv_chainhit', (13.4, 95.14, 13.4)[i]), .06, .62, 160, 2800, 50, 4), 30), .056, -12), (shape(run(CREAK[(i+2) % 5], .36, .62, 200, 4500, 3), [(0, -14), (.12, 0), (.36, -20)]), .11, -5)), T, .001, .15)
def cstrain(i, rng):
    """he pulls and it does not come: the strap over his shoulder takes the load, the oak of the hinge resists, in catches"""
    n = int(.5*SR); return cutto(shape(add((run(LOADED[i], .5, .7, 90, 5000, 3), 0, 0), (fit(warp(run(('q_wcreak', (3.3, 5.05, 5.6)[i]), .5, .8, 90, 3200, 2), [.5, .8, .45, .8]), n)*jolt(n, rng, 18, 11, .02), 0, -2), (run(('fs_501015', .5+.12*i), .5, .8, 60, 2500, 3), 0, -5))[:n], [(0, -20), (.12, -6), (.38, 0), (.5, -12)]), .5, .02, .06)
def cknee(i, rng):
    """his knee into the snow, and what hangs on him after it"""
    return cutto(add((hit_(('a_body', 22.42), .32, (.82, .78, .86)[i], 50, 3800, 9), 0, 0), (hit_(('q_sand', 7.12), .3, (.8, .76, .84)[i], 40, 800, 10), 0, -3), (shape(run(CREAK[(i+1) % 5], .34, .75, 200, 5000, 3), [(0, -6), (.05, 0), (.34, -20)]), .05, -14)), .45, .001, .15)

# THREE THINGS NO BLADE LIKES: thick glass (it cracks and does not go), seasoned oak (it bites a little, and splits), bound straw and rope (it gives, crushes and parts). The heavier the weapon, the lower and the longer; the Thorn-iron on oak is the darkest of all. Nothing rings: what holds a line in the recording is taken out and the rest dies at once.
# Left out: fs_706978 (birds behind every blow), jv_axedoor between 6 and 9.6 s (somebody speaks), fs_658607 after 6 s (the pane rings), fs_538531 at 13 and 18 s (rubbing)
TAP = [('fs_658607', t) for t in (.66, 2.11, 3.45, 4.70)]     # something hard on a window that is held fast
THICK = [('fs_538531', t) for t in (.66, 7.51, 9.68, 11.26, 13.88)]     # a pane as thick as a finger, struck: dull
CRACKS = [('jv_panedull', 5.51), ('g_sm2', 3.66), ('g_big', 2.74), ('jv_panedull', 4.70), ('g_win', 12.62), ('g_sm2', 13.72), ('g_big', 9.88), ('g_big', 13.66)]     # it gives
HATCH = [('fs_767325', t) for t in (.38, 1.39, 2.39, 4.43, 9.39, 11.35, 13.62)]     # a hatchet in a log
AXE = [('fs_767326', t) for t in (.34, 3.19, 4.43, 7.64)]     # a felling axe in the same
LOG = [('fs_753925', t) for t in (.27, 1.84, 4.44, 5.86, 7.97, 8.74, 9.61, 11.75)]     # the log itself: dry, low, over at once
MACH = [('jv_machete', t) for t in (.49, 4.52, 8.65, 12.33, 15.53, 18.92)]     # a long knife in wood
THUD_ = [('jv_axethuds', t) for t in (4.78, 7.54, 9.26, 10.84)]     # an axe that goes deep
DOOR_ = [('jv_axedoor', t) for t in (1.26, 11.61, 19.81)]     # an axe in a wooden door
FIBRE = [('jv_stickbreak', t) for t in (.38, 3.18, 3.38)]+[('fs_249158', 1.67), ('fs_177045', .06)]     # wood splits
STRAW = [('q_straw', t) for t in (5.86, 21.41, 3.50, 19.55, 21.10, 13.57, 1.31, 4.10)]     # dry straw, trodden
HUSK = [('fs_161231', t) for t in (8.60, 9.28, 8.10, 18.86, 9.10, 7.66)]     # dry leaves torn off a cob
ROPE = [('fs_349847', t) for t in (.60, 1.05, 2.08, 3.15, 1.74, 1.40)]     # an edge through the lay of a rope
PART = [('fs_540266', .02), ('fs_853124', 17.95), ('fs_540266', .23), ('fs_853124', 15.80)]     # and it parts
CANE = [('fs_514103', t) for t in (7.79, 14.55, 10.32, 5.97)]     # a willow rod snaps
def spits(i, T): return shape(run(at(FIREBIT, i), T, 1., 900, 12000), [(0, -8), (.04, 0), (T, -24)])
def crush(i, T, r, lo, hi, up=.012): """straw gives way under it: there with the blow, and quickly less"""; return shape(run(at(STRAW, i), T, r, lo, hi, 2), [(0, -8), (up, 0), (T*.45, -9), (T, -30)])
def dagger_glass(i, rng):
    """a point on a thick pane: a hard tick, a grain of it goes"""
    return cutto(onblow(add((dead(hit_(TAP[i % 4], .08, (1.3, 1.18, 1.42)[i % 3], 500, 12000, 60, 8), 14), 0, 0), (hit_(BIT[(i*3+1) % 8], .05, (.8, .95)[i % 2], 900, 11000, 75, 3), .001, -3), (thump(THICK[i % 5], .07, 1.35, 1800, 40, 120), 0, -4), (hit_(LAND[(i*5+2) % 8], .06, 1.05, 700, 9000, 44, 3), .045+.011*(i % 4), -13))), .15, .0004, .05)
def shaken(x, rng, rate, deep=14):
    """it does not run smoothly: it catches and jumps, never twice after the same time. `deep` dB between two catches"""
    n = len(x); g = np.zeros(n); t = 0
    while t < n: L = int(SR*max(.007, rng.normal(1, .45)/rate)); g[t:t+L] = (np.linspace(0, -deep*rng.uniform(.5, 1), L)+rng.uniform(-4, 0))[:n-t]; t += L
    return x*B.lp(np.pad(lin(g), 400, mode='edge'), 900, 1)[400:-400]
def torch_glass(i, rng):
    """a burning club: a dull knock on a thick pane, it cracks across, and five or six small pieces come off and are heard one by one. Of the fire only a breath, each time another"""
    f = [.05+.014*(i % 4)]; [f.append(f[-1]+rng.uniform(.026, .062)) for _ in range(4+i % 2)]
    return cutto(onblow(add((thump(THICK[(i+2) % 5], .16, (.82, .74, .9)[i % 3], 1500, 20), 0, 0), (hit_(('jv_woodthud', (3.53, 12.55, .98, 13.20)[i % 4]), .07, .95, 160, 2200, 40), 0, -6), (dead(hit_(CRACKS[(i*3+1) % 8], .2, (.88, .96, .8)[i % 3], 450, 10000, 20, 7), 14), .002, 4), (dead(hit_(TAP[i % 4], .1, .86, 300, 8000, 34), 8), 0, -1),
        *[(dead(hit_((LAND if q % 3 else BIT)[(i*3+q*5+1) % 8], .06, rng.uniform(.75, 1.05), 600, 9500, 52, 8), 16), t, -4-1.3*q+rng.uniform(-1.5, 1.5)) for q, t in enumerate(f)], (shape(slips(.2, ramp((0, 34), (.2, 6)), rng, .05, (.6, .85), 500, 7000, 40), [(0, -3), (.03, 0), (.2, -18)]), .02, -7), (spits(i*3+1, .18+.04*(i % 4)), .015+.02*(i % 3), -15.7)), 13, .7), .36, .0006, .1)
def sword_glass(i, rng):
    """the edge meets it flat: it cracks away from the blow, does not fall, and one piece is on the floor"""
    return cutto(onblow(add((thump(THICK[(i*2+1) % 5], .2, .74, 1500, 18), 0, -2), (dead(hit_(TAP[(i+1) % 4], .1, .74, 220, 9000, 34), 6), 0, -1), (dead(hit_(CRACKS[i % 8], .17, .78, 350, 9500, 22, 7), 14), .003, 3), (shape(slips(.2, ramp((0, 40), (.2, 6)), rng, .06, (.6, .9), 400, 7000, 34), [(0, 0), (.2, -18)]), .03, -8), (hit_(LAND[(i*3+1) % 8], .08, .85, 350, 8000, 36, 3), .13+.02*(i % 3), -10))), .29, .0005, .1)
def first(x, ms=30, f=1300, g=6):
    """its first moment is duller: above f it is let down by g dB, and that is over after ms"""
    y = B.lp(np.pad(x, 2000), f, 1)[2000:-2000]; n = int(ms*SR/500); m = np.zeros(len(x)); m[:n] = np.minimum(1, np.linspace(2, 0, n))[:len(x)]; return x-(x-y)*(1-lin(-g))*m
def thorn_glass(i, rng):
    """iron as long as a man: the whole thickness of it goes, low and dull, and lies down in lumps"""
    return cutto(onblow(add((thump(THICK[(i*3) % 5], .44, .42, 900, 8, 36), 0, 2), (first(dead(hit_(CRACKS[(i*3+2) % 8], .34, .5, 160, 6500, 13, 7), 14)), .003, 4), (hit_(SLAB[i % 4], .14, .6, 120, 2600, 24, 3), .012, -5), (shape(slips(.38, ramp((0, 26), (.12, 34), (.38, 5)), rng, .1, (.4, .6), 200, 5500, 22), [(0, -4), (.07, 0), (.38, -20)]), .03, -1), *[(hit_(LAND[(i*3+j*5) % 8], .12, .5+.05*j, 180, 5000, 24, 3), .15+.085*j+rng.uniform(0, .03), -8-2*j) for j in range(3)])), .56, .0008, .2)
def dagger_wood(i, rng):
    """the point goes a finger deep into oak and stays a moment: short and tight"""
    return cutto(onblow(add((hit_(HATCH[i % 7], .1, (.95, .86, 1.05)[i % 3], 200, 9000, 26, 4), 0, 0), (thump(THUD_[i % 4], .1, 1.5, 2000, 26, 120), 0, -1), (thump(LOG[(i*3) % 8], .07, 1.3, 1500, 30, 110), 0, -2), (hit_(FIBRE[(i*2) % 5], .08, 1.2, 600, 9000, 34, 3), .014, -3))), .16, .0004, .06)
def torch_wood(i, rng):
    """a club on a plank: a broad dry knock, no edge, and the timber shudders under it. Of the fire only a breath"""
    a = shaken(dead(hit_(DOOR_[i % 3], .34, (.86, .78, .94, .82)[i % 4], 70, 900, 7, 5), 4), rng, 24, 10)
    return cutto(onblow(add((hit_(('jv_woodthud', (3.53, 9.80, 12.55, .98, 13.20, 14.50, 4.56, 1.48)[i % 8]), .12, (.98, .88, 1.06)[i % 3], 110, 4200, 28, 4), 0, 1), (thump(LOG[(i+3) % 8], .12, (.8, .9)[i % 2], 1100, 22), 0, 0), (hit_(HATCH[(i*2+1) % 7], .06, .7, 250, 5000, 44, 4), 0, -6), (shape(a, [(0, -9), (.03, 0), (.16, -3), (.34, -22)]), .006, 7), (hit_(FIBRE[(i*3+2) % 5], .09, .8, 300, 4500, 30, 3), .05+.013*(i % 4), -13), (spits(i*3+2, .18+.04*((i+2) % 4)), .015+.02*((i+1) % 3), -15.7)), 13, .66), .38, .0008, .13)
def sword_wood(i, rng):
    """a long edge bites across the grain, the plank answers from inside, and a splinter lets go"""
    return cutto(onblow(add((hit_(MACH[i % 6], .16, (.8, .88)[i % 2], 130, 7500, 18, 4), 0, 0), (hit_(AXE[(i*3) % 4], .08, .78, 200, 6000, 34, 4), 0, -3), (thump(THUD_[i % 4], .2, .86, 1100, 15, 60), 0, 1), (hit_(FIBRE[(i*3+1) % 5], .17, .72, 300, 6500, 15, 3), .022+.008*(i % 3), 0))), .3, .0005, .1)
def thorn_wood(i, rng):
    """it goes in like a felling axe, the whole beam groans open under it: the darkest there is"""
    return cutto(onblow(add((hit_(DOOR_[i % 3], .46, (.46, .5, .43)[i % 3], 38, 1700, 8, 4), 0, 1), (thump(LOG[(i*5+1) % 8], .3, .44, 600, 10, 34), 0, 5), (thump(THUD_[(i+1) % 4], .4, .5, 700, 9, 38), .001, 2), (hit_(MACH[(i+2) % 6], .16, .46, 90, 2600, 20, 4), 0, -4), (hit_(FIBRE[i % 5], .24, .42, 140, 3000, 13, 3), .035+.01*(i % 3), -4), (hit_(FIBRE[(i+2) % 5], .16, .5, 200, 3000, 20, 3), .12+.02*(i % 3), -10))), .58, .0008, .22)
def dagger_straw(i, rng):
    """in to the hilt, and nothing stops it but the binding: a dry crisp rip"""
    return cutto(onblow(add((hit_(HUSK[i % 6], .09, 1.25, 700, 11000, 26, 2), 0, 0), (crush(i, .13, 1.25, 450, 9000, .004), 0, -1), (thump(DROP[i % 5], .09, 1.35, 700, 26, 90), 0, 1), (hit_(ROPE[(i+2) % 6], .07, 1.2, 700, 9000, 28, 2), .014, -5))), .17, .0008, .07)
def torch_straw(i, rng):
    """a club into a bale: all of it gives, nothing knocks, and it wants to burn"""
    return cutto(onblow(add((thump(DROP[(i+1) % 5], .24, .92, 750, 15, 55), 0, 5), (crush(i+2, .24, .88, 250, 5500, .01), 0, 0), (spits(i+2, .4), .03, -7))), .44, .0012, .18)
def sword_straw(i, rng):
    """the edge draws through a bound sheaf: a rope parts, the straw shears, and far inside is a pole"""
    return cutto(onblow(add((hit_(PART[i % 4], .09, .85, 350, 8500, 26, 2), 0, 0), (crush(i+1, .27, (.86, .94)[i % 2], 280, 7500, .03), 0, 1), (hit_(HUSK[(i+3) % 6], .18, .8, 350, 7500, 15, 2), .012, -3), (thump(DROP[(i+2) % 5], .2, .85, 700, 16, 55), 0, 3), (thump(LOG[(i*3+2) % 8], .06, .95, 900, 36, 90), .03, -8))), .32, .0008, .12)
def thorn_straw(i, rng):
    """it goes through sheaf, rope and pole: a heavy soft weight, everything tears, and a rod breaks in it"""
    return cutto(onblow(add((thump(DROP[(i+3) % 5], .44, .52, 480, 8, 36), 0, 7), (crush(i+3, .5, .52, 130, 4200, .04), 0, 2), (hit_(PART[(i+1) % 4], .2, .5, 160, 4200, 13, 2), .004, 0), (hit_(ROPE[i % 6], .3, .55, 200, 4500, 9, 2), .05, -1), (thump(LOG[(i*3+1) % 8], .12, .5, 700, 20, 50), .035, 0), (hit_(CANE[i % 4], .1, .5, 300, 5000, 28, 3), .04+.012*(i % 3), -8))), .6, .0012, .24)
def crowhit(i, rng):
    """he is shaken on his pole: straw settles, sacking, a dull give. The blade itself is heard beside it"""
    return cutto(add((crush(i+4, .28, .72, 220, 5000, .012), 0, 0), (thump(DROP[(i+4) % 5], .2, .8, 500, 14, 45), 0, 4), (shape(run(CLOTH[i % 7], .26, .85, 200, 3500), [(0, -8), (.03, 0), (.26, -26)]), .015, -5)), .3, .0015, .13)
def crowsnap(i, rng):
    """he is shaken harder: dry stalks snap one after the other, and the sacking swings after"""
    f = [.004]; [f.append(f[-1]+rng.uniform(.016, .05)) for _ in range(5+i % 3)]
    return cutto(onblow(add((crush(i+2, .3, .7, 200, 5000, .008), 0, 0), (thump(DROP[(i+1) % 5], .2, .8, 500, 14, 45), 0, 5), *[(hit_(((HUSK, CANE, FIBRE)[(i+q) % 3])[(i*2+q) % 4], .045, rng.uniform(.8, 1.2), 350, 6000, 60, 3), t, (-6 if i < 2 else -3)-1.2*q+rng.uniform(-2, 1)) for q, t in enumerate(f)], (shape(run(CLOTH[(i*2+1) % 7], .36, .85, 180, 3800), [(0, -10), (.07, 0), (.17, -4), (.36, -26)]), .03, -2)), 14, .75), .38, .0012, .15)
def oak(i, rng):
    """a relic or a stone on a wooden foe: a short knock from inside the wood"""
    return cutto(onblow(add((thump(THUD_[(i+2) % 4], .18, .95, 1300, 17, 60), 0, 1), (hit_(AXE[(i+1) % 4], .07, .9, 220, 6000, 36, 4), 0, -3), (hit_(FIBRE[(i+3) % 5], .1, .85, 350, 6500, 30, 3), .02, -8))), .24, .0006, .09)
# on dense bone and horn the edge does not knock, it SCRAPES off. The later takes (from 10) of the horn family
SKULL = [('fs_880107', t) for t in (3.02, .33, 3.45, 2.80, 4.05, 1.10, 3.75, 2.25)]     # metal drawn over a skull
CLACK = [('n_bones', t) for t in (4.55, 8.38, 3.26, 5.91, 8.11, 9.68)]     # one bone against another
CARVE = [('fs_743230', t) for t in (.02, .21)]
def scrapes(i, T, r, lo, hi, up=.012): """catches, runs, and is off"""; return shape(dead(run(at(SKULL, i), T, r, lo, hi, 7), 5), [(0, -12), (up, 0), (T*.5, -4), (T*.8, -12), (T, -30)])
def dagger_scrape(i, rng):
    """a point skids over it"""
    return cutto(onblow(add((hit_(CLACK[i % 6], .05, 1., 500, 10000, 50, 3), 0, 0), (thump(BONE_[i % 6], .06, 1.1, 2500, 40, 200), 0, 0), (scrapes(i, .11, 1.75, 700, 9500, .008), .006, -3), (hit_(CARVE[i % 2], .06, 1.3, 600, 9000, 36, 3), .02, -8)), 9, .75), .16, .0005, .05)
RASP = [('fs_473526', t) for t in (1.30, 1.98, 2.40, .52, 2.72, 1.70, 1.05, 3.20)]     # bones rubbed against each other
def softer(x, g, f=2000): """what lies above f is let down by g dB, over the half octave round it"""; n = len(x)+4000; F = np.fft.rfft(x, n); q = np.fft.rfftfreq(n, 1/SR); return np.fft.irfft(F*lin(-g/(1+(f/np.maximum(q, 1))**6)), n)[:len(x)]
def sword_scrape(i, rng):
    """hard on hard, and then the edge drags over rough bone: it catches, jumps, catches again. Nothing under 700 Hz goes on after the contact, for that was the hollow of the skull"""
    T = (.2, .24, .18, .22)[i % 4]; w = lambda up: [(0, -6), (up, 0), (T*.55, -3), (T*.85, -11), (T, -26)]
    return softer(cutto(onblow(add((hit_(CLACK[(i+2) % 6], .035, .9, 400, 8000, 90, 3), 0, 4), (hit_(HARD[(i*2+1) % 8], .05, .95, 250, 8000, 70, 4), 0, 0), (thump(BONE_[(i+1) % 6], .05, .8, 1600, 60, 120), 0, -2), (shape(shaken(dead(run(at(RASP, i), T, (.86, .78, .94, .82)[i % 4], 700, 7000, 7), 5), rng, 38, 16), w(.012)), .006, 8), (shape(shaken(dead(run(at(SKULL, i*3+1), T, (1.7, 1.45, 1.9, 1.6)[i % 4], 900, 7000, 9), 8), rng, 30, 16), w(.02)), .008, 0)), 9, .62), T+.05, .0005, .06), (3, 3, 5, 5)[i % 4])
def thorn_scrape(i, rng):
    """it grinds a furrow into it, and the plate gives a crack"""
    return cutto(onblow(add((thump(BONE_[(i+2) % 6], .34, .42, 900, 10, 38), 0, 5), (thump(DROP[i % 5], .36, .5, 420, 10, 36), 0, 5), (hit_(CLACK[(i+4) % 6], .14, .42, 140, 4200, 22, 3), 0, -1), (scrapes(i+4, .42, .74, 170, 4200, .03), .012, -1), (hit_(BONE_[(i+4) % 6], .16, .48, 200, 4000, 20), .09+.015*(i % 3), -7)), 13, .72), .54, .0008, .2)
def thorn_rips(i, rng):
    """the iron catches in thick hide, drags it, and it comes apart: two tears, one after the other, no water"""
    a, b = RIP[(i*3+1) % 10], RIP[(i*3+4) % 10]; return cutto(onblow(add((thump(CHOPM[(i*3+2) % 10], .3, .46, 700, 9, 38), 0, 4), (hit_(BITE[(i+3) % 10], .16, .42, 90, 3000, 18, 3), 0, -3), (shape(run((a[0], a[1]-.012), .2, .56, 170, 5200, 3), [(0, -10), (.045, 0), (.1, -3), (.2, -18)]), .015, 1), (shape(run((b[0], b[1]-.012), .32, .44, 130, 4600, 3), [(0, -8), (.05, 0), (.14, -5), (.32, -26)]), .08+.012*(i % 3), -3), (hit_(ROPE[i % 6], .2, .5, 200, 3600, 14, 2), .05, -5)), 14, .64), .5, .0008, .22)
late = lambda f, g: lambda i, rng: f(i, rng) if i < 10 else g(i-10, rng)
# ---- the hero himself: what his weapons do to the air, how he rolls, what he wears and carries
PASS = [('jv_whoosh1', t) for t in (5.53, 8.19, 10.14, 11.93, 13.95, 16.37, 19.38)]+[('jv_whoosh4', t) for t in (5.63, 7.14, 8.96, 10.77, 12.61, 14.66, 16.86, 18.82)]     # a sword's length of steel through the air
LIGHT = [('jv_whoosh3', t) for t in (2.48, 4.68, 8.90, 11.55, 14.47, 17.24, 19.98, 22.94)]     # a short blade
SWEEP = [('jv_whoosh2', t) for t in (3.98, 5.94, 7.89, 9.96, 11.92, 13.84, 15.69, 17.79)]     # a broad heavy thing
CUDGEL = [('fs_427979', t) for t in (.30, 1.34, 2.34, 3.48, 4.71, 5.82, 6.91, 8.03, 9.21, 10.30, 11.47, 12.51, 13.59)]     # a round stick as thick as an arm
SWITCH = [('fs_855840', t) for t in (18.88, 21.63, 23.63, 25.45, 27.56, 32.93, 34.07, 36.18, 38.06, 39.86, 42.98)]     # a thin one
SLEEVE = [('fs_349863', t) for t in (2.29, 4.06, 6.23, 8.20, 11.5, 13.68, 15.35, 16.76, 21.32)]     # the arm of a leather jacket
SHAKE = [('v_cloth', t) for t in (.64, 4.92, 6.07, 7.24, 7.83, 9.04, 11.45, 13.6)]     # a heavy cloth, shaken once
PEAK = .1     # every pass is loudest here, in every file: js/fight-snd.js lays this moment on the fastest part of the cut
def top_(x, w=.012): """second of its loudest moment"""; e = np.sqrt(uniform_filter1d(x**2, int(w*SR), mode='constant')); return int(np.argmax(e))/SR
def passes(q, T, r, lo, hi, up, down, tune=3.5, at=PEAK):
    """one pass through the air out of a recording, its loudest moment at second `at`: `up` dB quieter at the start, `down` at the end"""
    x = run((q[0], q[1]-.4*r), .8, r, lo, hi, tune); w = x[int(.2*SR):int(.6*SR)]; j = .2+top_(w); y = x[max(0, int((j-at)*SR)):]; y = np.r_[np.zeros(max(0, int((at-j)*SR))), y][:int(T*SR)]; n = len(y)/SR
    return even(shape(y, [(0, -up), (at*.55, -up*.38), (at, 0), (at+(n-at)*.45, -down*.42), (n, -down)]))
def arm_(i, T, r, lo=130, hi=6500, back=.03):
    """his sleeve goes before the blade, and the wrist turns over behind it"""
    a = passes(at(SLEEVE, i), T, r, lo, hi, 14, 26, 3.5, PEAK-back); return add((a, 0, 0), (hit_(at(SHAKE, i*3+1), .07, 1.25, 400, 6000, 34, 3), PEAK+.055, -7))
def sweep_(parts, T, sleeve):
    """peaks laid on one another, and the whole moved until its own loudest moment is at PEAK"""
    x = add(*parts, sleeve); d = int((PEAK-top_(x[:int(.2*SR)]))*SR); x = np.r_[np.zeros(d), x] if d > 0 else x[-d:]; return fade(x[:int(T*SR)], .006, .05)
def knife_pass(i, rng):
    """0-3 a flick of the wrist, 4-7 the arm goes with it. Thin, near, over at once"""
    long_ = i > 3; T = .26 if long_ else .2; r = (1.3, 1.42, 1.2, 1.36, 1.02, 1.12, .96, 1.07)[i % 8]
    return sweep_([(passes(at(LIGHT, i), T, r*1.1, 1000, 11000, 20, 30), 0, 0), (passes(at(SWITCH, i*3+1), T, r, 1200, 9000, 22, 34, 3), 0, -7)], T, (arm_(i, T, 1.2 if long_ else 1.4, 300), 0, -9))
def blade_pass(i, rng):
    """an arm's length of steel: it opens, is there, and is gone"""
    T = .32; r = (.94, 1., .88, .97, .91, 1.04)[i % 6]; return sweep_([(passes(at(PASS, i*2+1), T, r, 190, 9000, 20, 28), 0, 0), (passes(at(SWEEP, i+2), T, r*1.1, 90, 1500, 16, 24), 0, -8)], T, (arm_(i+2, T, 1.), 0, -8))
def quick_pass(i, rng):
    """the same blade, turned over from the wrist"""
    T = .24; r = (1.16, 1.24, 1.1, 1.2)[i % 4]; return sweep_([(passes(at(PASS, i*2+2), T, r, 300, 9500, 22, 32), 0, 0)], T, (arm_(i+5, T, 1.25, 200), 0, -8))
def heavy_pass(i, rng):
    """both shoulders behind it: the air is pushed aside before the edge arrives, and closes late"""
    T = .46; r = (.74, .68, .8, .71, .77, .65)[i % 6]; return sweep_([(passes(at(SWEEP, i), T, r, 60, 5200, 13, 26), 0, 0), (passes(at(PASS, i*2+3), T, r*1.05, 240, 7000, 20, 28), 0, -5)], T, (arm_(i+1, T, .82, 90, 4800, .04), 0, -9))
def club_pass(i, rng):
    """a round stick with a burning head: no edge in it, broad and blunt"""
    T = .36; r = (.84, .78, .9, .81, .87, .75)[i % 6]; return sweep_([(passes(at(CUDGEL, i*2+1), T, r, 260, 5200, 16, 26, 1.5), 0, -3), (passes(at(SWEEP, i+4), T, r*1.15, 90, 3600, 15, 26), 0, 0)], T, (arm_(i+6, T, .95), 0, -9))

# one roll, one file: the coat goes first, the shoulder takes the ground, the back goes over it with the belt under it, the hip, and both boots stand. What lies under him is a recording of its own.
#   ground: what he falls on (a blow), what rubs under the back (a run), what the boots come down on
BUCKLE = [('fs_734599', t) for t in (1.42, 4.63, 9.10, 9.44)]
UNDER = {'dirt': ([('jv_bodydirt', t) for t in (4.6, 1.64, 8.93, 10.3, 6.39, 3.1)], [('q_mdirt2', t) for t in (4.1, 5.0, 6.4, 1.65, 4.7, 5.6)], [('jv_dirtuneven', None)]),
         'stone': ([('jv_bodydirt', t) for t in (.02, 6.39, 8.06, 8.93, 1.64, 4.6)], [('jv_rockdirt', t) for t in (6.3, 11.2, 16.4, 21.5, 23.7, 19.9)], [('jv_hardstone', None)]),
         'wood': ([('q_sand', t) for t in (6.41, 7.72, 8.84, 10.62, 12.6, 7.12)], [('jv_rockdirt', t) for t in (11.2, 16.4, 21.5, 23.7, 19.9, 6.3)], [('jv_bootwood', None)]),
         'sand': ([('jv_bodydirt', t) for t in (4.6, 1.64, 8.93, 10.3, 6.39, 3.1)], [('q_strug', t) for t in (1.45, 2.3, 3.7, 5.0, 8.0, 11.3)], [('jv_dirtuneven', None)]),
         'snow': ([('a_body', t) for t in (5.04, 10.66, 16.64, 22.53, 5.04, 16.64)], [('s_snow', t) for t in (4., 9.3, 15.2, 21.1, 27.4, 33.6)], [('s_snow', None)])}
def boots(k, i): """the i-th clear step in it"""; L = onsets(k, .3, 60, 12, 120); return k, L[(i*5+1) % len(L)]
def rolls_(g):
    hit, rub, foot = UNDER[g]; soft = g in ('sand', 'snow'); lo, gr = {'dirt': (170, (-3, 4200)), 'stone': (1100, (-9, 7000)), 'wood': (700, (-15, 4200)), 'sand': (900, (1, 9000)), 'snow': (420, (2, 7500))}[g]
    def f(i, rng):
        w = lambda a: a+rng.uniform(-.012, .012); k = foot[0][0]; r = (.92, 1., .86, .96, .9, 1.04)[i % 6]; s1, s2, s3 = w(.1), w(.3), w(.4)
        coat = shape(run(at(SHAKE, i*3) if i % 2 else at(SLEEVE, i+1), .3, r*.85, 90, 5600, 4), [(0, -12), (.06, 0), (.16, -8), (.3, -26)])
        cloth = shape(shaken(run(at(CLOTH, i), .5, r*.9, 110, 5200, 4), rng, 9, 9), [(0, -16), (.07, -5), (.15, 0), (.27, -3), (.34, -1), (.5, -24)])
        floor = shape(run(at(rub, i), .46, r, lo, gr[1], 4), [(0, -20), (.05, -3), (.14, 0), (.27, -4), (.33, -1), (.46, -24)])
        parts = [(coat, 0, -3), (cloth, .03, 0), (floor, .07, gr[0]),
                 (thump(at(hit, i), .2, .85*r, {'sand': 420, 'snow': 520, 'wood': 620}.get(g, 760), 20 if g == 'wood' else 15, 38), s1, -1 if g != 'wood' else 0), (hit_(at(hit, i+2), .12, r, 160, 3200, 24, 3), s1+.004, {'stone': -4, 'wood': -4, 'dirt': -7}.get(g, -11)),
                 (thump(at(hit, i+3), .16, r, 460, 18, 42), s2, -5), (hit_(boots(k, i), .16, .9, 60, 3600 if not soft else 5200, 16, 3), s3, -7 if soft else -4), (hit_(boots(k, i+3), .15, .94, 70, 3200 if not soft else 4800, 20, 3), s3+.045, -8),
                 (shape(run(at(CREAK, i), .16, .8, 240, 2600, 3), [(0, -14), (.05, 0), (.16, -24)]), w(.2), -13)]
        if i % 3 == 1: parts.append((hit_(at(BUCKLE, i), .06, .72, 300, 2600, 60, 3), w(.24), -13))     # two of six: the buckle touches once, held by the belt
        return fade(add(*parts)[:int(.64*SR)], .006, .09)
    return f
# the Widow's Hook: one chain, heavy, and iron that is never let ring: every link is choked by the next
WHIP = [('fs_733608', t) for t in (6.0, 3.95, 6.45, 4.15)]     # a chain whipped out
REEL = [('fs_663921', t) for t in (1.3, 11.1, 8.2, 5.9, 3.9)]     # pulled through the hand and over the ground
DROPC = [('fs_663921', t) for t in (2.47, 7.1, 4.84, 9.84, 12.43)]     # and let fall on it
LINK = [('fs_791469', t) for t in (.5, 2.82, 5.7, 6.12)]+[('fs_733608', t) for t in (11.4, 16.3, 13.76, 14.27)]     # two links meet hard
TRAIL = [('fs_663920', t) for t in (11.1, 18.45, 8.5, 13.5, 20.3, 23.2)]     # its whole weight dragged over stone
GRIP = [('jv_leather1', t) for t in (7.16, 8.07, 7.78, 8.54, 3.3, 3.96)]     # a glove closes on it
def links_(x, rng, k=0, rate=26, deep=12): """no link may sing on: what holds is broken up"""; return shaken(dead(x, k) if k else x, rng, rate, deep)
def grip_(i, L=.14, g=0): return shape(run(at(GRIP, i), L, .85, 260, 4200, 4), [(0, -12), (.03, 0), (L*.5, -6), (L, -24)])
quiet_ = lambda f: lambda i, rng: B.lp(np.pad(f(i, rng), (0, 400)), 8000, 4)[:-400]     # the recorder of REEL and DROPC whistles at 13 kHz
def hook_gather(i, rng):
    """he takes up the slack: glove, and a few links over each other"""
    return cutto(add((grip_(i, .2), 0, -4), (shape(links_(run(at(REEL, i), .3, .62, 180, 5200, 3), rng), [(0, -14), (.07, 0), (.16, -5), (.3, -26)]), .02, 0), (hit_(at(LINK, i), .05, .5, 160, 2600, 60, 3), .1+.02*(i % 3), -5)), .34, .008, .1)
def hook_throw(i, rng):
    """it goes out of his hand: the air first, the links run after the iron, faster and then past"""
    T = .42; air_ = passes(at(SWEEP, i*2), T, .8, 80, 4200, 14, 24, 3.5, .09); run_ = shape(links_(warp(run(at(WHIP, i), T, .62, 240, 6500, 3), (.8, 1.15, .9)), rng, 0, 34), [(0, -18), (.05, -5), (.13, 0), (.24, -6), (T, -28)])
    return cutto(add((air_, 0, -3), (run_, .01, 2), (shape(run(at(SLEEVE, i+3), .2, 1., 150, 5000), [(0, -10), (.05, 0), (.2, -24)]), 0, -6), (shape(run(at(REEL, i+1), .3, .7, 130, 3600, 3), [(0, -18), (.1, 0), (.3, -24)]), .04, -5)), .44, .006, .12)
def hook_taut(i, rng):
    """a length of it jerked straight: the first links meet, the rest of them run into each other within forty thousandths of a second, each another size, and all of it stands still. Iron on iron and nothing else: no thump under it, or it is a door"""
    t, L = .0, []
    for j in range(8):     # the hardest first, then ever closer to each other
        q = (LINK[(i*3+j) % 8], DROPC[(i+j) % 5], LINK[(i*5+j*3+1) % 8])[j % 3]; L.append((hit_(q, .04, (.62, .5, .78, .55, .9, .7, .6, .82)[j]*rng.uniform(.93, 1.07), (300, 220, 420)[j % 3], (7500, 5200, 9000)[j % 3], 150, 2), t, (0, -1, -3, -2, -4, -3, -6, -7)[j]+rng.uniform(-1, 1))); t += rng.uniform(.004, .0095)
    clump = [(hit_(at(DROPC, i+q), .07, r, 180, 5200, 70, 2), d, g) for q, r, d, g in ((1, .6, 0, -4), (3, .74, .018, -7))]
    return softer(cutto(onblow(add(*L, *clump, (shape(links_(run(at(WHIP, i), .085, .7, 400, 7000, 2), rng, 0, 90, 16), [(0, -3), (.02, 0), (.045, -4), (.085, -30)]), .002, -9)), 10, .72), .13, .0008, .035), 2, 5000)
def hook_drag(i, rng):
    """its weight comes back over the stone, in pulls"""
    T = .46; return cutto(add((shape(links_(run(at(TRAIL, i+1), T, (.9, .84, .96, .8)[i % 4], 140, 4200, 3), rng, 4, 16, 12), [(0, -14), (.06, -1), (.2, 0), (.34, -4), (T, -26)]), 0, 0), (shape(links_(run(at(REEL, i+2), T, .6, 300, 5200, 3), rng, 0, 22, 14), [(0, -16), (.1, 0), (T, -24)]), .02, -6)), .5, .008, .12)
def hook_fall(i, rng):
    """the iron and what hangs on it come down on stone, all in one heap"""
    return cutto(onblow(add((shape(hit_(at(DROPC, i), .32, .72, 90, 5200, 11, 3), [(0, 0), (.03, -2), (.12, -8), (.32, -20)]), 0, -2), (hit_(at(LINK, i+2), .06, .45, 120, 3000, 50, 3), 0, 2), (thump(DROP[(i+2) % 5], .16, .8, 500, 22, 42), 0, 1), (hit_(at(DROPC, i+2), .22, .8, 180, 4200, 15, 3), .055+.012*(i % 3), -10)), 11, .68), .42, .0008, .16)
def hook_home(i, rng):
    """the last of it runs into his hand, and the fist shuts on it"""
    return cutto(add((shape(links_(run(at(REEL, i+3), .18, .8, 260, 5200, 3), rng, 0, 30), [(0, -18), (.09, -4), (.13, 0), (.18, -12)]), 0, -4), (grip_(i+2, .16), .1, -4), (hit_(at(LINK, i+1), .06, .5, 120, 2400, 55, 3), .12, 0), (thump(FIST[i % 8], .1, .8, 700, 30, 60), .12, -4)), .32, .01, .1)
def hook_no(i, rng):
    """he tugs at it, and it does not come: one short dull pull"""
    return cutto(add((grip_(i+1, .12), 0, -3), (hit_(at(LINK, i+3), .05, .42, 110, 1900, 60, 3), .03, 0), (hit_(at(LINK, i), .04, .48, 130, 2200, 70, 3), .085, -6)), .2, .004, .08)
# what he takes up and puts away: the glove on a wrapped handle, the weight of the thing, and its iron touched once through leather
WRAP = [('fs_731606', t) for t in (2.42, 6.45, 9.9, 12.8, 16.15, 19.1)]     # a strap drawn through a loop
def gear_(i, rng, T, r, hi, heavy):
    g = (.04, .05, .035, .045)[i % 4]; L = [(grip_(i, .18), 0, -2), (shape(run(at(WRAP, i), .2, r, 200, hi, 4), [(0, -16), (.06, 0), (.2, -24)]), .015, -3), (thump(FIST[(i+2) % 8], .1, .7*r, 620, 26, 50), g, -2 if heavy else -6), (hit_(at(LINK, i+4), .05, .42*r, 130, 1700 if heavy else 2400, 60, 3), g+.004, -3 if heavy else -8), (shape(run(at(SLEEVE, i+2), .24, .9, 160, 4200), [(0, -14), (.08, 0), (.24, -24)]), .04, -8)]
    if heavy: L += [(shape(run(IRON[i % 6], .22, .5, 150, 1900, 7), [(0, -16), (.07, 0), (.22, -26)]), .03, -6), (shape(run(at(LOADED, i), .24, .7, 150, 2000, 3), [(0, -16), (.1, 0), (.24, -24)]), .08, -7)]
    return cutto(add(*L), T, .005, .12)
def gear_take(i, rng): """a blade or a hilt, into his hand"""; return gear_(i, rng, .3, 1., 4800, False)
def gear_heavy(i, rng): """two hands, and it is heavier than it looked"""; return gear_(i, rng, .42, .78, 3200, True)
def gear_lay(i, rng):
    """laid down, not dropped: the iron touches once, then the handle"""
    return cutto(add((hit_(at(LINK, i+5), .06, .4, 110, 1800, 48, 3), 0, -2), (thump(DROP[(i+1) % 5], .14, .9, 520, 26, 45), .003, 0), (hit_(at(LOG, i), .09, .8, 120, 1800, 40, 3), .07+.01*(i % 3), -6), (grip_(i+3, .12), 0, -8)), .28, .002, .1)
def gear_stow(i, rng): """into the coat: cloth, strap, no metal to speak of"""; return cutto(add((shape(run(at(CLOTH, i), .3, 1., 160, 4200), [(0, -14), (.08, 0), (.3, -24)]), 0, 0), (shape(run(at(WRAP, i+2), .2, .9, 200, 3600, 4), [(0, -16), (.06, 0), (.2, -24)]), .06, -4), (thump(FIST[(i+4) % 8], .08, .7, 500, 30, 50), .15, -5)), .34, .006, .1)
# now and then over a dry step: the leather of the boot (js/sound.js, snd/sounds.json: boot_leather). The weight that lay under every step is gone: on every ground the same padded knock (Astra)
BOOT = [('fs_751281', t) for t in (17.1, 20.3, 23.2, 36.4, 40.6, 44.8, 51.9, 57.2)]+CREAK
def boot_(i, rng):
    """the shaft bends at the ankle: leather, short and low, never a squeak"""
    T = (.14, .18, .12, .2)[i % 4]; return fade(shape(shaken(run(at(BOOT, i), T, (.8, .72, .86)[i % 3], 240, 2600, 2.5), rng, 30, 10), [(0, -14), (T*.35, 0), (T, -22)]), .008, .05)

# ==== the smaller creatures of the shore, the tailed beast and three warnings of the serpent (Astra, group 5). One animal to a voice, one gesture to a take; every cut was looked at first: fs_832436 runs out into the yards behind it (cut before that), jv_z_whales has birds and a reader, fs_825417 whistles, jv_lionjungle birds: not used ====
def opened(x, g=5, f=300): """a small loudspeaker has to hear it too: what is above f comes up by g dB"""; y = B.lp(np.pad(x, 2000), f, 1)[2000:-2000]; return even(y+(x-y)*lin(g))
def stark(x, much=.7, w=.008): """what stands between two strokes of it is let down, the strokes stay"""; e = np.sqrt(uniform_filter1d(x**2, int(w*SR), mode='nearest').clip(0)); return even(x*(e/e.max()+1e-4)**much)
def torn(x, rng, over=4., deep=12, lo=38, hi=90, n=1):
    """a hoarse throat: no height in it stands still (over), and it shakes too fast to be counted"""
    for _ in range(n): x = untune(x, over)
    return even(x*rough(len(x), rng, lo, hi, deep))
OWL = [('fs_397690', 52.32, .84, (.6, .86, .72, .46)), ('fs_397690', 34.32, .9, (.56, .74, .9, .5)), ('fs_397690', 115.47, .88, (.9, .74, .66, .4)), ('fs_397690', 12.96, .92, (.58, .9, .62, .5)), ('fs_397690', 52.5, .84, (.52, .7, .88, .5))]
# 5 to 9: the big parrots (none is in use: one kind of animal). 10 and on: the owl's one hoarse cry, low
PARROT = [('jv_macaw', .17, .9, (.66, .74, .62, .5)), ('fs_231303', 9.14, .52, (.42, .48, .4, .32)), ('jv_macaw', 2.64, .9, (.56, .68, .56, .44)), ('jv_cockatoo', 4.94, .5, (.42, .46, .38, .3)), ('fs_231303', 10.36, .48, (.36, .44, .38, .3))]
HOARSE = [('fs_397690', 74.9, .66, (.5, .62, .55, .36)), ('fs_397690', 74.9, .66, (.62, .8, .6, .42)), ('fs_397690', 52.32, .84, (.44, .6, .5, .34))]
def fscream(i, rng):
    """the flyer: a barn owl's shriek out of a throat as long as an arm. Dry, torn, it goes up, over and drops"""
    if i > 9: k, a, L, v = HOARSE[i-10]; return torn(lone((k, a, L, v), 1.32, lambda T: [(0, -6), (.07, -1), (.3, 0), (T*.65, -3), (T, -26)], rng, shake=7, lo=800, hi=12000, g=3, f=3000), rng, 4, 15)
    if i > 4: k, a, L, v = PARROT[i-5]; return torn(lone((k, a, L, v), 1.32, lambda T: [(0, -7), (.09, -1), (.32, 0), (T*.6, -4), (T, -26)], rng, shake=6, lo=380, hi=8000, g=0), rng, 2.5, 9, n=2)
    k, a, L, v = OWL[i]; return torn(lone((k, a, L, v), 1.32, lambda T: [(0, -6), (.07, -1), (.3, 0), (T*.65, -3), (T, -26)], rng, shake=7, lo=1150, hi=12000, g=3, f=3500), rng, 4, 15)
WING = [('fs_572216', .96, .8), ('fs_711122', 22.25, .86), ('fs_572216', 5.72, .74), ('fs_711122', 32.07, .8), ('fs_572216', 2.45, .88), ('fs_572216', 8.97, .7), ('fs_711122', 25.99, .78), ('fs_572216', 13.79, .84)]
def fbeat(i, rng):
    """one stroke of a wing of three metres: the skin fills, and the air under it is pressed down. Loudest .17 s after its start, in every file: js/flyer-snd.js lays that on the moment the wing presses hardest"""
    k, a, r = WING[i]; x = opened(passes((k, a), .74, r, 78, 6000, 14, 28, 3.5, .17), 11, 260); return cutto(untune(untune(x, 1), 1), .74, .01, .2)
SNAPS = [('fs_483943', 1.98, .74), ('k_flag', 6.85, .6), ('fs_349863', 2.29, .58), ('fs_483943', 5.34, .7), ('k_flag', 16.82, .66), ('fs_483943', 3.25, .66), ('k_flag', 12.96, .56)]
def fsnap(i, rng):
    """the skin of the wing opens: leather pulled tight in one jerk, and the air it catches"""
    k, a, r = SNAPS[i]; return cutto(add((passes((k, a), .46, r, 120, 7000, 15, 30, 4, .06), 0, 0), (thump((('fs_711122', 4.68), ('fs_711122', 32.07))[i % 2], .2, .9, 420, 14), .045, -11)), .46, .003, .14)
# a fox: the cries of one night. How each begins is hers; how it stops is another thing every time: bitten off, falling, torn, broken in two, drawn out
FOX, FOX2 = 'fs_832436', 'fs_397655'
HOWLS = [((FOX, 1.03, .3, (.86, .8)), .3, 4, ()), ((FOX2, 5.7, .36, (.94, .7)), .42, 6, ()), ((FOX, 3.62, .34, (.78, .84)), .36, 8, (.16,)), ((FOX2, 8.52, .3, (.8, .92)), .32, 3, ()), ((FOX, 24.08, .38, (.9, .66)), .46, 9, ()), ((FOX2, 15.52, .3, (1., .84)), .28, 5, ()), ((FOX, 30.38, .34, (.72, .68)), .44, 6, (.2,)), ((FOX2, 10.8, .36, (.88, .76)), .4, 8, ())]
OFF = [lambda T: [(0, -3), (.03, 0), (T*.7, -2), (T, -18)], lambda T: [(0, -5), (.05, 0), (T*.4, -5), (T, -26)], lambda T: [(0, -2), (.03, 0), (T*.5, -6), (T*.7, -3), (T, -24)], lambda T: [(0, -12), (T*.5, 0), (T*.8, -3), (T, -24)]]
HERON = [(('fs_825293', 5.07, .27, (.74, .62)), .38, 7), (('fs_834209', 15.08, .36, (.68, .56)), .44, 5), (('fs_825293', 5.99, .28, (.66, .54)), .42, 8), (('fs_834209', 15.96, .42, (.62, .5)), .48, 7)]     # an egret's croak beats twenty times a second: not used
def rbark(i, rng):
    """one of them warns the others"""
    if i > 7: q, T, s = HERON[i-8]; return torn(B.lp(lone(q, T, OFF[(i*3+1) % 4], rng, shake=s, lo=1000 if q[0] == 'fs_834209' else 430, hi=5500, g=0), 5000), rng, 1.5, 8, n=2)     # a heron, hoarse as a saw
    q, T, s, br = HOWLS[i]; return torn(lone(q, T, OFF[i % 4], rng, br, shake=s, lo=420, hi=9000, g=0), rng, 1.5, n=2)
CRIES = [((FOX, 25.88, .24, (1.06, .74)), .26, 5), (('fs_561726', 7.27, .34, (1.02, .86)), .36, 6), ((FOX, 26.9, .2, (.94, 1.02)), .2, 3), (('fs_561726', 2.16, .34, (1.1, .8)), .34, 8), ((FOX, 9.46, .26, (1.1, .66)), .34, 9), ((FOX2, 19.0, .28, (1.12, .9)), .24, 4), (('fs_561726', 14.26, .34, (.92, 1.04)), .3, 7), ((FOX, 41.6, .24, (1., .7)), .3, 7), (('fs_561726', 4.22, .34, (.98, .8)), .36, 8), (('fs_561726', 10.78, .36, (1.14, .78)), .32, 5), (('fs_561726', 17.9, .34, (.84, 1.)), .34, 9), (('fs_825293', 7.13, .3, (1.04, .7)), .3, 9)]
def ryelp(i, rng):
    """struck: a cry that is cut short, or only the air that is knocked out of it"""
    q, T, s = CRIES[i]; f = q[0] == 'fs_561726'; return torn(lone(q, T, OFF[(i*3+1) % 3], rng, shake=s, lo=700 if f else 480, hi=9000, g=2 if f else 0, f=3000), rng, 4, 7)
WADE = [('s_puddle', t) for t in (1.74, 3.47, 6.53, 8.92, 11.39, 15.45, 20.83, 27.25)]
def rwade(i, rng):
    """a quick clawed foot in water over the ankle: in, and what it throws up"""
    return cutto(add((hit_(WADE[i], .1, .84, 260, 8000, 22, 3), 0, 0), (shape(run(('x_run', (3.5, 4.4, 4.98, 5.18, 8.2, 8.97, 9.79, 4.17)[i]), .26, .96, 500, 8000), [(0, -14), (.03, -2), (.1, -6), (.26, -28)]), .012, -4)), .27, .001, .1)
# the tailed beast: one lion, open-mouthed, smaller and drier than the Tyrant's
MAW, RASP, TG = 'jv_lionroar2', 'jv_lionroar1', 'fs_437978'     # its pain and its death: a tiger close to the microphone
TEETH = [('fs_437978', t) for t in (6.36, 4.78, 8.24, 11.8)]      # the same tiger, breathing out through its teeth
def pressed(x, rng, lo=.09, hi=.24, deep=7):
    """a chest that is hurt does not push evenly: the pressure rises and gives, each time another length and another depth"""
    t, g, p = 0., [], [(0, 0)]; T = len(x)/SR
    while t < T: t += rng.uniform(lo, hi); p += [(t, -rng.uniform(.3, 1)*deep), (t+rng.uniform(.02, .05), -rng.uniform(0, .25)*deep)]; t = p[-1][0]
    return shape(x, p)
def teeth(i, T, r, rng): return pressed(run(TEETH[i % 4], T, r, 900, 12000, 3), rng)
SHURT = [((TG, 28.84, .9, (.96, .8)), 1.05), ((TG, 27.3, 1.1, (1., .82)), 1.15), ((TG, 50.02, 1., (.94, .78)), 1.1), ((TG, 31.9, 1.1, (1.08, .86)), .95), ((TG, 37.52, 1., (1.02, .8)), 1.1), ((TG, 35.1, 1.1, (1.1, .84)), 1.)]
def shurt(i, rng):
    """it is shaken: a snarl pressed out through a throat that shuts on it, close and dry, and the air goes on through its teeth when the voice is over. No blow in it: the blade has its own"""
    q, T = SHURT[i]; v = level(lone(q, T, lambda T: [(0, 0), (T, 0)], rng, open_=6, shake=2, lo=130, hi=10000, g=0), .8, .07)[:int(T*SR)]; v = pressed(shape(v, [(0, -3), (.03, 0), (T*.4, -4), (T*.7, -13), (T, -34)]), rng)
    return cutto(add((v, 0, 0), (shape(teeth(i, T, .9, rng), [(0, -18), (T*.2, -8), (T*.45, -2), (T*.75, -6), (T, -30)]), 0, -6)), T, .01, .25)
# none of them begins where a cry of pain begins (SHURT)
SDIE = [(TG, 30.3, 2., (.98, .84, .68, .5)), (TG, 34.03, 2., (1., .86, .7, .54)), (TG, 38.62, 2., (1., .82, .66, .5))]
def sdie(i, rng):
    """the last of it: it begins in the throat, falters, each time there is less voice in it and more air, and then nobody pushes any more. 2.1 s"""
    T = 2.1; c = (.62+.08*i, 1.06+.05*(i*2 % 3), 1.5+.04*i); v = level(lone(SDIE[i], T, lambda T: [(0, 0), (T, 0)], rng, open_=5, shake=3, lo=120, hi=9000, g=0), .7, .09)[:int(T*SR)]; v = fails(pressed(shape(v, [(0, -3), (.05, 0), (.5, -3), (1., -9), (1.5, -19), (T, -40)]), rng, .12, .3, 6), rng, c, 14, (.05, .09))
    a = fails(shape(sinks(pressed(run(TEETH[i], 1.9, .9, 700, 10000, 3), rng, .12, .3, 5), (1., .85, .7))[:int(T*SR)], [(0, -20), (.3, -9), (.7, -3), (1.15, -3), (1.6, -7), (T, -30)]), rng, c, 13, (.05, .09)); return cutto(add((v, 0, 0), (a, 0, -6)), T, .01, .5)
SGROWL = [((MAW, 9.72, 2.0, (.94, .88)), lambda T: [(0, -10), (.14, -2), (T*.45, 0), (T*.7, -4), (T, -26)]), ((RASP, 4.85, 1.9, (.84, .9)), lambda T: [(0, -14), (.3, -4), (T*.7, 0), (T, -22)]), ((MAW, 12.9, 1.5, (1., .9)), lambda T: [(0, -8), (.12, 0), (T*.4, -5), (T*.65, -1), (T, -24)]), ((MAW, 18.46, 1.3, (.86, .78)), lambda T: [(0, -12), (.2, -1), (T*.5, 0), (T, -26)])]
def sgrowl(i, rng):
    """lips off the teeth, the jaws still shut"""; q, e = SGROWL[i]; return opened(torn(lone(q, (1.7, 1.9, 1.5, 1.6)[i], e, rng, sharp=0, shake=3, lo=60, hi=8000, g=3, f=900), rng, 2, 6, 24, 50, 2), 6, 400)
CRAB = [('fs_770031', t) for t in (9.1, 10.04, 7.8, 8.43, .76, 7.14, 2.25, 6.25, 8.7, 10.48, 1.34, 5.27)]
def stail(i, rng):
    """steel on the shell of its tail: it cracks through, splinters after it, and the wet thing under it takes the rest"""
    return cutto(onblow(add((hit_(CRAB[i], .09, .46, 220, 9000, 26, 3), 0, 2), (hit_(at(SHELL, i*2+1), .1, .6, 260, 8000, 26, 3), .002, 0), *[(hit_(CRAB[(i*3+j*2+1) % 12], .04, .7+.1*j, 500, 9000, 60, 3), .032+.027*j+rng.uniform(0, .012), -5-3*j) for j in range(3)], (thump(at(BLUNT, i*3+2), .2, .72, 600, 16), 0, 1)), 14, .6), .32, .0006, .1)
# the alligator again, but only its breath: where it bellows it beats like an engine (fs_675513 at 13.2: twenty even strokes a second)
SIGH = [('fs_675513', t) for t in (15.2, 2.1, 16.4, 3.3, 14.9, 2.7, 15.8, 3.9)]
def catches(T, rng, lo=.13, hi=.42):
    """the moments at which a throat shuts: never evenly"""
    o = [rng.uniform(.28, .4)]
    while o[-1] < T-.2: o.append(o[-1]+rng.uniform(lo, hi))
    return o[:-1]
def gator(i, T, rng, c, r=.62, wet=-17):
    """one breath out of a wet throat: the air, the chest under it, and at each catch the spittle it breaks through. All three open and shut together"""
    k, a, L = GATOR[(2, 5, 4, 0, 6, 2, 5, 4)[i % 8]]; v = (.9, 1.2, .8, 1.1, .7) if i % 2 else (1.15, .8, 1.05, .75, .95); g = B.lp(opened(level(sinks(say_((k, a+.1, L-.2), 9., .74, 70, 2600, 4), v), .8, .05), 8, 260), 1400, 2); g = np.r_[g, np.zeros(int(T*SR))][:int(T*SR)]
    x = add((B.lp(run(SIGH[i % 8], T, r, 200, 7000, 3), 2200, 1), 0, -5), (torn(g, rng, 1, 10, 30, 70, 3), 0, 0)); x = fails(pressed(x, rng, .07, .3, 8), rng, c, 11, (.05, .115))     # it narrows, it does not slam: she heard knocks at 17 dB
    return add((x, 0, 0), *[(shape(hit_(at(SOAK, i+j*2), .07, rng.uniform(1.1, 1.7), 500, 3200, 40, 3), [(0, -16), (.014, 0), (.07, -24)]), t+rng.uniform(.01, .05), wet-rng.uniform(0, 7)) for j, t in enumerate(c)])
def srattle(i, rng):
    """the stalker lets its breath go through a throat that will not stay open. Nothing in it keeps time"""
    T = (1.6, 1.75, 1.85, 1.65, 1.7, 1.55, 1.9, 1.65)[i]; return opened(cutto(shape(gator(i, T, rng, catches(T, rng))[:int(T*SR)], [(0, -10), (.16, -1), (.5, 0), (T*.55, -2), (T*.8, -7), (T, -28)]), T, .02, .3), 4, 330)
SNORT = [('jv_horsebreath', 24.07, .5, .86), ('jv_horsebreath', 27.48, .6, .9), ('jv_horsebreath', 11.4, .44, .8), ('jv_horsebreath', 13.2, .5, .82), ('jv_horsebreath', 19.12, .42, .78)]
def schoke(i, rng):
    """it is struck with its throat shut: the throat catches, and the breath goes out through the nostrils and takes the water with it"""
    if i > 4:     # only the throat that shuts and the air that gets past it: no blow, no lips, no nostrils
        T = (.78, .9, .7, .84, .74)[i-5]; c = [(.15, .41), (.2, .36, .62), (.17,), (.13, .33, .5), (.24, .43)][i-5]; return opened(cutto(shape(level(gator(i-2, T, rng, c, .74, -18), .45, .06)[:int(T*SR)], [(0, -4), (.03, 2), (c[0]-.05, 1), (c[0]+.06, -6), (T*.7, -11), (T, -32)]), T, .01, .2), 4, 330)
    k, a, L = GATOR[(1, 6, 2, 7, 3)[i]]; T = (.72, .84, .66, .78, .7)[i]; h, t, l, v = SNORT[i]
    return cutto(add((opened(torn(lone((k, a+.5, .5, (1.25, .96)), .34, lambda T: [(0, -2), (.03, 0), (T*.5, -4), (T, -26)], rng, open_=6, shake=6, lo=70, hi=5000, g=0), rng, 1, 8, 30, 60, 2), 6, 330), 0, 0), (shape(one_((h, t, l), v, 260, 7000, T-.1, 0), [(0, -10), (.07, 0), (.22, -6), (T-.1, -26)]), .09, -1), (hit_(SPLASH[i % 4], .3, .9, 500, 7000, 10), .12, -7)), T, .003, .22)
# three warnings of hers that are told apart by what moves: her LUNGS (the bite: air is torn in, faster and faster, and stops), her SKIN (the coil: scales catch on each other, stroke on stroke, closer and closer), her WEIGHT (the sweep: one broad unbroken scrape). The head is told by the height, as before: ice above 1.5 kHz, fire below 1.2
def band_(e, x): return even(hp(hp(x, 1500), 1500)) if e == 'ice' else even(B.lp(opened(hp(x, 90), 8, 330), 1250, 3))
GASPS = [('jv_lionclose', 10.8, .5), ('jv_lionroar3', 10.86, .52), ('jv_lionclose', 5.69, .54)]
def wbite(e):
    def f(i, rng):
        T = .68; up = ((.7, .8, 1., 1.35), (.66, .9, 1.05, 1.3), (.76, .8, .95, 1.4))[i]; 
        k = GASPS[i][2]/.66 if e == 'ice' else .5; g = sinks(one_(GASPS[i], 1., 60, 14000, 9., 0), tuple(u*k for u in up)); g = np.r_[g, np.zeros(SR)][:int(T*SR)]; o = [(steady(g, .1, .6), 0, 0)]
        o.append((warp(run(HISS_[i*2], 1.1, 1., 1200, 15000), up)[:int(T*SR)], 0, -3) if e == 'ice' else (warp(run((('jv_horsebreath2', 1.42), ('jv_hsnortloud', 9.45), ('jv_horsebreath', 28.4))[i], .8, .7, 90, 3000), tuple(u*.8 for u in up))[:int(T*SR)], 0, -3))
        x = steady(band_(e, add(*o))[:int(T*SR)], .12, .9)   # a warning has to be there from its first moment: it rises, but not out of nothing
        return cutto(shape(x, [(0, -12), (.05, -9), (.25, -6), (.45, -1), (.56, 0), (.61, -3), (.65, -26), (T, -50)]), T, .004, .02)
    return f
STRESS = [('fs_559079', t) for t in (7.3, 14.3, 10.6, 4.9, 11.2)]
def wloop(e):
    def f(i, rng):
        T = .58; r = 1.05 if e == 'ice' else .56; x = warp(run(STRESS[i], 1., r, 60, 14000), (.62, .9, 1.25, 1.5)); x = stark(steady(band_(e, x), .13, .95), .9)
        y = band_(e, run(at(GRITS, i+1), T, r, 60, 14000)); return cutto(shape(add((x[:int(T*SR)], 0, 0), (y, 0, -13)), [(0, -8), (.1, -7), (.3, -4), (.48, 0), (T, -14)]), T, .004, .05)
    return f
def wsweep(e):
    def f(i, rng):
        T = .88; r = .95 if e == 'ice' else .5; x = steady(band_(e, run(at(SCRAPE, i*2+1), T, r, 50, 14000)), .05, .75); y = steady(band_(e, run(('fs_844329', (5.3, 6.6, 7.9)[i]), T, r*.9, 50, 12000)), .06, .6)
        return cutto(shape(add((x, 0, 0), (y, 0, -3)), [(0, -8), (.1, -5), (.5, 0), (.66, -1), (T, -24)]), T, .006, .1)
    return f

# ==== THE THINGS (Report B, first half): Mjolnir's plain blows, his flight and the hand that takes him; the Hanged Man's Hand; what the relics do. Nothing hums, rings, bubbles or keeps time
SLEDGE = [('fs_706979', t) for t in (.99, 3.07, 5.05, 7.1)]     # a sledgehammer on a brick: short, dry, dull
KETTLE = [('fs_545562', t) for t in (32.08, 33.02, 34.07, 38.39, 41.31, 42.37, 43.27, 45.15, 46.08, 47.89)]     # an iron weight set down on stone
RAMS = [('jv_ram', t) for t in (.47, 2.23, 3.99, 7.51, 9.3, 10.96, 12.83, 14.31)]     # a beam against a heavy door
GLOVE = [('fs_649084', t) for t in (.25, 4.25, 8.3, 12.3, 16.3, 20.3)]+[('fs_432502', t) for t in (.5, 1.47, 3.52, 5.6, 8.58)]     # a ball into a thick glove
def head_(i, L=.15, r=.66, hi=2600): """the iron head itself: as broad as two fists, short, and it does not ring"""; return add((hit_(SLEDGE[i % 4], L, r, 60, hi, 24, 3), 0, 0), (hit_(KETTLE[(i*3+1) % 10], L*.8, r*.9, 120, hi*.8, 38, 8), .001, -6))
def weight_of(i, L=.34, r=.48, hi=520):
    """and what stands behind it: as heavy as a door, and it takes a tenth of a second to be over. Dull air, no boom"""
    x = thump(RAMS[(i*3+2) % 8], L+.06, r*1.05, hi, 2, 38); return even(add((thump(BLUNT[i % 10], L, r, hi, 8, 36), 0, 0), (shape(x, [(0, -5), (.02, 0), (.11, -3), (.2, -12), (L+.06, -34)]), .002, 1)))
def struck_(x, ms=5):
    """the iron is there at once: whatever a recording has before its blow is cut off, and the blow is not so much higher than what follows that only a tick is heard"""
    n = int(.01*SR); e = np.sqrt(uniform_filter1d(x**2, n, mode='constant').clip(0)); j = int(np.argmax(e > .5*e.max()))+n//4; x = x[max(0, j-int(ms*SR/1000)):]; w = np.sqrt(uniform_filter1d(x**2, int(.012*SR), mode='nearest').clip(0)); return fade(even(x/(w/w.max()+.12)**.35), .0008, .05)
def grit(i, T, g=0): """a little dust and grit it throws up: gone at once"""; return shape(run(at(GRITS, i), T, .9, 500, 7000, 2), [(0, -12), (.03, 0), (T*.5, -10), (T, -32)])*lin(g)
def iron_flesh(i, rng):
    """a broad iron head into something soft: no edge, nothing tears. The body gives, its water goes, a bone underneath breaks dull"""
    return struck_(cutto(onblow(add((weight_of(i, .36, .5, 620), 0, 6), (head_(i, .1, .6, 1500), 0, -3), (hit_(WET_[i % 6], .16, .6, 140, 3600, 20, 3), .001, -3), (hit_(SOAK[(i*3+1) % 7], .16, .7, 200, 3200, 18, 3), .02, -6), (hit_(BONE_[(i*2+1) % 6], .1, .6, 250, 4200, 34), .016, -7), (hit_(FIST[i % 8], .12, .6, 90, 1800, 24, 3), 0, -3))), .42, .0008, .18))
HIDE = [(2.456, .145), (4.618, .15), (7.030, .12), (9.203, .15), (16.394, .13)]     # the listener's moments (Agent 178): a foley blow on leather, one contact each; what is loose rattles right after them
def iron_hide(i, rng):
    """one blow into thick leather, as it was recorded: short, tight, and over before anything loose is heard"""
    t, T = HIDE[i]; return asis('jv_leather4', t, T, [(0, 0), (.04, 0), (.065, -6), (T*.75, -14), (T, -28)], .002, .03)
def iron_horn(i, rng):
    """iron on a plate as thick as a hand: it stands for one moment, then it cracks through"""
    return struck_(cutto(onblow(add((head_(i+2, .16, .7, 4200), 0, 4), (weight_of(i+2, .3, .5, 480), 0, 4), (hit_(SHELL[(i*2+1) % 10], .16, .5, 180, 5200, 20, 3), .008, 0), (hit_(BONE_[(i*2) % 6], .12, .6, 300, 6000, 30), .024+.01*(i % 3), -4), (hit_(SHELL[(i*3+4) % 10], .1, .62, 300, 6000, 34, 3), .085+rng.uniform(0, .03), -11), (grit(i, .26), .02, -13))), .44, .0006, .16))
def iron_wood(i, rng):
    """a hammer against a beam: the whole beam takes it, and its fibres start to go"""
    return struck_(cutto(onblow(add((hit_(RAMS[i % 8], .3, .62, 42, 1500, 13, 4), 0, 3), (head_(i, .13, .62, 2600), 0, 1), (thump(LOG[(i*5+2) % 8], .24, .5, 600, 13, 36), 0, 4), (hit_(FIBRE[i % 5], .2, .5, 160, 3600, 17, 3), .02+.01*(i % 3), -4), (hit_(FIBRE[(i+2) % 5], .12, .62, 240, 4000, 26, 3), .11+rng.uniform(0, .04), -11))), .48, .0008, .2))
def iron_straw(i, rng):
    """it does not cut him, it caves him in: sheaf and sacking fold round the iron, the pole behind them cracks"""
    return struck_(cutto(onblow(add((thump(DROP[(i+1) % 5], .42, .5, 520, 9, 36), 0, 7), (weight_of(i+5, .3, .5, 500), 0, 3), (crush(i+1, .42, .5, 120, 3800, .01), 0, 1), (hit_(SOAK[(i+2) % 7], .14, .6, 130, 2000, 20, 3), 0, -4), (thump(LOG[(i*3+2) % 8], .14, .48, 900, 20, 50), .03, 0), (hit_(CANE[i % 4], .12, .45, 250, 4200, 24, 3), .035+.012*(i % 3), -7))), .5, .001, .2))
def iron_glass(i, rng):
    """a blunt weight through a thick pane: a dull burst, then lumps, no splinters that sing"""
    return struck_(cutto(onblow(add((thump(THICK[(i*3+1) % 5], .4, .42, 900, 9, 36), 0, 3), (head_(i+3, .12, .62, 3000), 0, 1), (first(dead(hit_(CRACKS[(i*3+1) % 8], .3, .5, 160, 6000, 15, 7), 14)), .003, 2), (hit_(SLAB[(i+1) % 4], .14, .6, 120, 2400, 24, 3), .01, -4), (shape(slips(.34, ramp((0, 28), (.1, 30), (.34, 4)), rng, .1, (.4, .6), 200, 5000, 24), [(0, -4), (.06, 0), (.34, -22)]), .03, -3), *[(hit_(LAND[(i*3+j*5+2) % 8], .11, .5+.05*j, 180, 4600, 26, 3), .14+.08*j+rng.uniform(0, .04), -9-3*j) for j in range(2)])), .52, .0008, .2))
def iron_bone(i, rng):
    """dry old bones under an iron head: they do not split, they are crushed, one after the other in the same moment"""
    return struck_(cutto(onblow(add((head_(i, .14, .68, 3600), 0, 3), (weight_of(i+1, .26, .54, 480), 0, 2), (hit_(SHELL[(i*3) % 10], .14, .56, 220, 6000, 22, 3), .002, 0), (hit_(BONE_[i % 6], .12, .72, 300, 7000, 30), .012, -1), (hit_(SHELL[(i*3+5) % 10], .11, .7, 320, 7000, 30, 3), .035+.01*(i % 3), -5), (hit_(BONE_[(i*2+3) % 6], .1, .85, 400, 7000, 36), .08+rng.uniform(0, .04), -9), (grit(i+2, .24), .03, -13))), .44, .0006, .16))
STAKE = [17.834, 19.510, 20.080, 20.625]; PLATE = [13.842, 16.248, 17.701, 13.842]     # the listener's moments: iron stakes struck, those that ring least; and the first instant of a heavier blow on iron
def iron_bare(i, rng):
    """the head alone, for whatever has no sound of its own under it: iron on iron, hard, and no note left after it"""
    T = .3; return add((asis('jv_stakes', STAKE[i]-.001, T, [(0, 0), (.05, 0), (.085, -4), (.2, -10), (T, -26)], .0006, .06), 0, 0), (level(asis('fs_569555', PLATE[i], .055, [(0, 0), (.02, -2), (.055, -24)], .0006, .02), asis('jv_stakes', STAKE[i], .055), -5), .001, 0))
NEAR = [((.09, 0), (.27, -9), (.45, -3)), ((.10, -5), (.25, 0), (.50, -10)), ((.07, -2), (.33, -11), (.44, 0)), ((.13, 0), (.38, -5), (.53, -13)), ((.08, -10), (.21, 0), (.47, -6))]
def iron_spin(i, rng):
    """he turns over as he flies: the head comes past near, then far, then somewhere between, and never after the same time. What is farther off is duller, not only softer"""
    T = .68; o = []
    for j, (t, g) in enumerate(NEAR[i]):
        r = (.62, .52, .58, .48, .66)[(i+j*2) % 5]; x = passes(at(SWEEP, i*3+j*2+1), .34, r, 46, 5200*lin(1.3*g), 13, 20); o.append((x, max(0, t-PEAK), g))
        if g > -4: o.append((passes(at(CUDGEL, i*2+j*3), .22, .55, 150, 2600, 15, 22, 1.5), max(0, t-PEAK), g-7))
    return cutto(add((shape(run(at(SHAKE, i*2+1), T, .8, 120, 2200), [(0, -18), (.2, -14), (T, -26)]), 0, 0), *o), T, .01, .16)
def iron_catch(i, rng):
    """an iron head stopped dead by one arm: the haft goes into the glove, the leather is crushed, the weight pulls shoulder and harness back with it"""
    T = .46; return struck_(cutto(onblow(add((hit_(GLOVE[(i*3+1) % 11], .16, .56, 80, 3400, 18, 3), 0, 4), (hit_(PALM[i % 4], .08, .6, 200, 2600, 36, 3), 0, -6), (weight_of(i*2+1, .3, .5, 520), .002, 4), (hit_(KETTLE[(i*2) % 10], .08, .55, 150, 1700, 44, 8), .004, -6), (shape(run(at(STRESS, i), .3, .7, 160, 3800), [(0, -6), (.05, 0), (.14, -5), (.3, -24)]), .05, -6), (hit_(at(SHAKE, i*3+2), .16, .8, 120, 2600, 16, 3), .05, -7))), T, .0008, .18))

# ---- the Hanged Man's Hand: dead arms as thick as trees out of water a hand deep
POURS = [('fs_770033', t) for t in (21.3, 24.55, 28.15, 30.5)]     # water running off and dripping into water
DROPS_ = [('fs_770033', t) for t in (22.05, 22.8, 23.0, 25.13, 25.58, 28.66)]+[('fs_249929', t) for t in (3.74, 9.18, 11.53)]
MUDS = [('fs_447928', .09, .32), ('fs_670850', 27.45, .5), ('fs_670850', 24.45, .3), ('fs_447929', .30, .5), ('fs_670850', 45.0, .4), ('fs_670850', 51.45, .4)]     # a boot comes out of mud
HIDE_ = [('fs_677288', t) for t in (1.45, 2.4, 3.5, 4.3, 5.45, 6.3)]     # wet leather pressed and rubbed
def falls(i, T, rng, r=.62, rate=(26, 5)): """water falls from it in heavy drops, fewer and fewer"""; return B.lp(grains(DROPS_, T, ramp((0, rate[0]), (T*.35, rate[0]*.6), (T, rate[1])), rng, .05, (r*.8, r*1.25), 260, 4200, 46, lambda t: -12*t/T, 9, 7), 3600, 1)
LIFTS = [('fs_390006', .42, .60), ('fs_390006', 3.73, .98), ('fs_390006', 7.085, .98), ('fs_637948', 2.34, .99)]     # the listener's moments; the last is a whole body coming out of a pool: the first and biggest arm (relic-hand-snd.js). Each stops before a round bubble or a gulp
def hand_breaks(i, rng):
    """something as big as an arm moves up through shallow water, and the water runs off it: one sweep, as it was recorded"""
    k, t, T = LIFTS[i]; return asis(k, t, T, [(0, 0), (T*.6, 0), (T, -16)], .02, T*.3)
def hand_shuts(i, rng):
    """the fingers close: wet hide as thick as a saddle is drawn tight over its own knuckles, and holds"""
    T = .48; x = warp(run(at(STRESS, i+1), 1., .56, 90, 3200), (1.2, 1., .66, .5))[:int(T*SR)]; w = warp(run(HIDE_[(i*2+1) % 6], 1., .6, 120, 3000), (1.3, 1., .7))[:int(T*SR)]
    return cutto(add((shape(stark(steady(x, .12, .6), .3), [(0, -9), (.07, -1), (.17, 0), (.3, -7), (T, -26)]), 0, 0), (shape(w, [(0, -8), (.1, 0), (.24, -5), (T, -28)]), 0, -1), (hit_(SOAK[(i*2) % 7], .2, .55, 110, 1800, 15, 3), .1+.015*(i % 3), -3), (hit_(BONE_[i % 6], .06, .5, 180, 1800, 40), .15+.02*(i % 3), -13)), T, .008, .2)
LETGO = [(6.17, .74), (6.86, .69), (9.06, .86), (14.84, .7), (15.5, .76)]     # the listener's moments in one recording of leather stretched; its loud crack at 12.5 stays out, and the thud at 7.6
SHEDS = [23.95, 25.90, 7.75, 26.35, 15.95]     # and the water it sheds: a sponge pressed, thin, no pops; 11 dB under the leather, the fourth 15 (the listener)
def hand_lets(i, rng):
    """it opens: leather drawn tight gives, little by little. And far under it thin water runs off"""
    t, T = LETGO[i]; x = calm_(asis('fs_174638', t, T, [(0, -4), (.1, 0), (T*.6, -2), (T, -22)], .015, T*.35, 70), 5); w = calm_(asis('fs_391121', SHEDS[i], T, [(0, -24), (.12, -4), (.3, 0), (T*.8, -3), (T, -24)], .03, T*.3, 700), 5); return x+level(w, x, -15 if i == 3 else -11)
def hand_sinks(i, rng):
    """and goes down: the water closes over it, slow and heavy, and is shut"""
    T = 1.; return cutto(add((shape(run(SPLASH[(i+1) % 4], .8, .46, 60, 1700), [(0, -14), (.2, -2), (.34, 0), (.8, -24)]), .04, 0), (shape(run(FLOW[i % 5], T, .5, 120, 1900), [(0, -12), (.3, 0), (.55, -6), (T, -32)]), 0, -4), (hit_(SOAK[(i*2+2) % 7], .24, .45, 80, 1100, 12, 3), .36, -5), (falls(i, .5, rng, .6, (9, 2)), .44, -10)), T, .05, .34)
def hand_flood(i, rng):
    """his shadow runs out over the ground as water: dark, flat, fast at first, and then it only spreads"""
    T = 1.5; f = [(0, -16), (.06, 0), (.4, -3), (.9, -10), (T, -34)]; return cutto(add((shape(run(SPLASH[i % 4], .55, .5, 60, 1500), [(0, -8), (.05, 0), (.55, -26)]), 0, 0), (shape(run(FLOW[(i*2+1) % 5], T, .52, 110, 2400), f), 0, 0), (shape(run(('jv_waterby', .1+.2*i), T, .62, 200, 2600), f), .02, -3), (shape(run(at(GRITS, i+2), .9, .8, 300, 4200, 2), [(0, -10), (.1, 0), (.9, -30)]), .03, -9)), T, .01, .5)

# ---- the other relics
CREAKS_ = [('jv_bigcreaks', t) for t in (11.19, 15.03, 16.87, 19.28, 24.23)]+[('fs_724073', t) for t in (.05, 5.52)]     # a big beam bends
def bone_grow(i, rng):
    """bone grows out of his arms: the straps are stretched to the last hole, old wood is pressed together until it speaks, joints find their sockets. It gets more until the weight is there (.60 s in the clip)"""
    T = .98; e = [(0, -10), (.12, -4), (.4, -1), (.56, 0), (.68, -9), (T, -34)]; x = warp(run(at(STRESS, i), 1.3, .62, 70, 3600), (.7, .9, 1.2, 1.5))[:int(T*SR)]; y = warp(run(at(LOADED, i), 1.3, .5, 60, 2600), (.7, 1., 1.3))[:int(T*SR)]
    j = ((.17, .31, .36, .53), (.13, .24, .42, .55), (.2, .27, .46, .51))[i]; return cutto(add((shape(stark(steady(x, .15, .6), .5), e), 0, 0), (shape(steady(y, .15, .5), e), 0, -2), *[(shape(run(at(CREAKS_, i*2+k), .34, .52, 80, 2600, 7), [(0, -8), (.05, 0), (.34, -24)]), (.08, .36)[k]+.03*i, (-6, -3)[k]) for k in (0, 1)], *[(hit_(BONE_[(i+k) % 6], .1, (.62, .55, .7, .46)[k], 130, 3600, 26), t, (-11, -10, -12, -8)[k]) for k, t in enumerate(j)], (thump(DROP[i % 5], .3, .46, 480, 9, 36), .585, -7)), T, .02, .3)
BREATHS = [('fs_389998', .36, 1.9, .86), ('jv_exhale', 1.63, 1.15, .84), ('fs_146769', 2.27, 1.3, .74)]
def frost_breath(i, rng):
    """a man presses the cold out of himself: one long breath through a throat he holds half shut, with all of his chest behind it, until there is nothing left. No voice in it"""
    k, a, L, r = BREATHS[i]; T = 1.12; x = one_((k, a, L), r, 150, 6500, T, 0, 600, 6); x = pressed(steady(x, .2, .5), rng, .06, .17, 5); n = len(x)/SR; return cutto(shape(opened(x, 4, 420), [(0, -8), (.04, 0), (n*.45, -2), (n*.75, -6), (n, -26)]), n, .008, .28)
HOT = [('jv_flarewhoosh', .245), ('fs_683179', .0), ('fs_412558', .38)]     # a flare catches, a ball of fire, a pan of spirit goes up
def ember_step(i, rng):
    """he is gone, and hot air falls into the place where he stood: one dull clap of it, then a few embers"""
    T = .6; k, a = HOT[i]; x = shape(run((k, a), .5, (.8, .86, .9)[i], 50, 5200, 3), [(0, -3), (.03, 0), (.14, -7), (.5, -32)]); s = passes(at(SWEEP, i*2+1), .3, .7, 60, 2600, 16, 12)
    return cutto(add((s, 0, -4), (x, .07, 1), (weight_of(i+2, .24, .6, 420), .07, 2), (shape(run(at(FIREBIT, i), .45, .95, 900, 8000), [(0, -8), (.06, 0), (.45, -26)]), .12, -13)), T, .004, .2)
def stagger_(i, rng):
    """the iron ring goes into the ground, and the ground hands it on: a hard blow, then earth and grit thrown outward, farther and farther from him"""
    T = .78; return struck_(cutto(onblow(add((head_(i+1, .18, .6, 3400), 0, 4), (thump(DROP[(i*2) % 5], .46, .44, 420, 7, 32), 0, 8), (hit_(SLAB[(i+1) % 4], .2, .5, 70, 2200, 16, 3), .001, 2), (B.lp(shape(run(at(SCRAPE, i*2), .6, .7, 110, 4200, 3), [(0, -14), (.07, 0), (.25, -7), (.6, -30)]), 2600, 1), .02, -3), (shape(run(at(GRITS, i+1), .66, .85, 400, 6000, 2), [(0, -12), (.1, 0), (.3, -8), (.66, -30)]), .04, -6))), T, .0008, .3))

# ---- Report B, second half: places and enemies
DRIPS = [('fs_770033', 20.43), ('fs_249929', 1.185), ('fs_770033', 54.09), ('fs_670850', 34.65), ('fs_770033', 35.96), ('fs_670850', 55.84), ('fs_770033', 56.085), ('fs_249929', 11.535), ('fs_770033', 28.84), ('fs_770033', 33.7)]     # those that hold no note: most drops do
CAVE = [(7.47, .30), (5.29, .42), (3.06, .46), (12.40, .34), (13.24, .36), (11.20, .40), (35.92, .42), (35.40, .29), (16.18, .32), (19.40, .42)]; FAR = [(7.72, 1.9), (11.45, .78), (33.80, 1.2), (37.60, 1.1)]
def cave_drop(i, rng):
    """a few drops as they fell in a real cave, each with the little the stone gives back of them; the aeroplane far behind is under 900 Hz and gone with it. The last four are far off, in a cave as big as a church, with its own answer and nothing added. The listener's moments (Agent 178)"""
    if i >= len(CAVE): t, T = FAR[i-len(CAVE)]; return asis('fs_870748', t, T, [(0, 0), (T*.5, 0), (T, -18)], .01, T*.35, 90)
    t, T = CAVE[i]; x = asis('fs_843936', t, T, None, .03, T*.4, 900); x = hp(x, 900); e = np.sqrt(uniform_filter1d(x**2, 288, mode='nearest')+1e-14); return fade(x*np.minimum(1, uniform_filter1d((e/(np.median(e)*3))**1.2, 384, mode='nearest')), .01, T*.4)
GROAN = [('fs_467014', t) for t in (45.02, 58.05, 52.39, 38.76)]     # a plank bent until it breaks: its fibres go by the hundred
GIRD = [('jv_girders', t) for t in (23.2, 2.3, 18.1, 30.3)]     # steel beams wrench
OAKS = [('jv_bigcreaks', t) for t in (11.19, 15.03, 16.87, 19.28, 24.23, 32.22)]
def up_(T, a=-15): """a warning is there at once, gets more until the blow, and the blow cuts it off"""; return [(0, a), (.06, a+5), (T*.5, a+8), (T*.86, 0), (T-.03, -1), (T, -24)]
def door_pull(i, rng):
    """the whole leaf bows inward: heavy timber on a loaded hinge, its catches as uneven as they were recorded and never faster. The warning is 1.2 s long; where he winds up quicker it begins later (door-sound.js)"""
    T = 1.2; W = lambda a, L, e: asis('jv_slowfloor', a, L, e, .006, .03)
    return fit((W(5.415, T, [(0, 0), (.95, 0), (T, -14)]), W(7.315, T, [(0, 0), (1.05, 0), (T, -14)]), add((asis('jv_largedoor', 13.72, .7, [(0, -4), (.1, 0), (.45, -3), (.7, -22)], .03, .2), 0, -7), (W(1.44, .92, [(0, 3), (.25, 2), (.5, 0), (.92, -8)]), .28, 0)))[i], int(T*SR))
def door_clap(i, rng):
    """the hinge pin is torn through the post: it holds, gives a hand's breadth, holds, gives. Splinters and rusty iron, in jerks that never keep time"""
    T = 1.2; J = ((.0, .31, .52, .86), (.03, .24, .63, .9), (.0, .38, .71, .93))[i]; G = (-8, -5, -3, 0); o = []
    for k, t in enumerate(J): L = (.24, .2, .26, .27)[k]; o += [(shape(stark(run(at(GROAN, i*2+k), L, .78, 130, 5200, 4), .6), [(0, -2), (.02, 0), (L*.5, -7), (L, -28)]), t, G[k]), (shape(run(at(IRON, i+k*2), L, .6, 160, 3600, 9), [(0, -6), (.03, 0), (L*.6, -6), (L, -28)]), t+.008, G[k]-5), (hit_(FIBRE[(i+k) % 5], .14, .56, 90, 3200, 22, 3), t, G[k]+1), (thump(DROP[(i+k) % 5], .2, .5, 420, 14, 40), t, G[k]-4)]
    return cutto(add((shape(run(at(GROAN, i+2), T, .6, 100, 2400, 5), up_(T)), 0, -13), *o), T, .002, .025)
def door_brace(i, rng):
    """the iron brace takes the load: bar on bar, grating, ground between rust and stone until it can no more. Nothing of it sings: what would is broken up"""
    T = 1.35; g = warp(run(at(GIRD, i), 1.8, .62, 70, 2600, 12), (.7, .85, 1.1, 1.3))[:int(T*SR)]; g = torn(shaken(steady(g, .08, .7), rng, 21, 9), rng, 2.5, 8, 24, 60, 2); m = warp(run(at(IRON, i*2+1), 1.5, .5, 140, 3800, 11), (.6, .9, 1.25))[:int(T*SR)]; c = run(at(SCRAPE, i*2+1), T, .55, 70, 2600, 4)
    return cutto(add((shape(g[:int(T*SR)], up_(T, -13)), 0, 0), (shape(torn(steady(m, .06, .5), rng, 3, 7, 30, 70, 1), up_(T, -16)), 0, -1), (shape(steady(c, .1, .5), up_(T, -14)), 0, -3), *[(hit_(KETTLE[(i*3+k) % 10], .1, .6, 120, 2200, 36, 9), t, -8+2*k) for k, t in enumerate(((.11, .58, .97), (.2, .5, 1.05), (.07, .71, 1.02))[i])]), T, .008, .025)
def wheel_dig(i, rng):
    """the iron-shod rim is pressed into packed earth and ploughs through it: turf and stones are pushed up before it, and it comes to rest"""
    T = 1.15; e = [(0, -3), (.04, 0), (.35, -3), (.75, -11), (T, -32)]; return cutto(add((thump(DROP[i % 5], .3, .46, 420, 9, 36), 0, 0), (shape(steady(run(at(SCRAPE, i*2+2), T, .62, 60, 3400, 3), .09, .5), e), 0, 0), (shape(run(at(GRITS, i+1), T, .72, 180, 5200, 2), e), .01, -2), (shape(run(('q_mdirt2', (2.2, 6.4, 9.1)[i]), T, .7, 90, 3800, 3), e), 0, -3), (shape(run(at(OAKS, i*2+1), .4, .5, 80, 1500, 9), [(0, -6), (.06, 0), (.4, -24)]), .06, -9)), T, .002, .35)
POPS = [('jv_campcrackle', t) for t in (.38, 1.43, 2.06, 2.38, 3.38, 12.61, 14.51, 15.92, 16.69, 25.09, 28.69, 48.81)]     # wood pops in an open fire
BLOOM = [.36, 4.90, 8.50, 11.72, 15.47]     # the listener's moments: a match's flare once the strike is over
def tick_fire(i, rng):
    """an ember on him catches: a soft bloom of flame that is there, and gone into the fire round it. No crack, no strike"""
    T = .42; return calm_(asis('fs_734243', BLOOM[i], T, [(0, -16), (.07, 0), (.16, -2), (.3, -12), (T, -34)], .02, .12, 130), 5)
FROSTS = [('fs_168712', t) for t in (1.67, 4.43, 5.25, 5.79, 6.39, 8.86, 12.32, 14.33, 17.2, 17.54)]+[('jv_icecreak', t) for t in (.56, 1.7, 4.23, 5.7)]
def tick_ice(i, rng):
    """the ice on him cracks: one fracture that runs, small ones after it, each at another place. No chime"""
    T = .36; t = np.r_[0, np.sort(rng.uniform(.03, .24, 3+i % 2))]; return cutto(add((hit_(FROSTS[(i*2+10) % 14], .12, .66, 110, 3200, 24, 5), 0, 0), *[(hit_(FROSTS[(i*3+k*2) % 14], (.1, .06, .05, .05, .04)[k], rng.uniform(.75, 1.2), 320, 8000, (28, 50, 60, 60, 70)[k], 5), q, (0, -4, -6, -9, -11)[k]) for k, q in enumerate(t)], (shape(run(FROSTS[(i*2+1) % 10], T, .8, 400, 7000, 4), [(0, -14), (.03, -6), (.15, -9), (T, -30)]), .01, -5)), T, .0008, .1)

G_ = 'fight/chest/'; E_ = HER; L_, S_, C_, F_, H_, M_ = 'fight/lady/', 'fight/shore/', 'scorpion/', 'fight/', 'fight/hand/', 'fight/stomp/'; W_ = 'fight/weapon/'; J_, R_, D_ = 'mjolnir/', 'fight/relic/', 'fight/door/'; TICKS = -26.4, -20.5     # as loud as the noise they replace was
# the blades: which takes of ten stay (her cull: design/SOUND-REVIEW.md)
BLADES = {'dagger-flesh': [0, 1, 2, 3, 5, 6, 7, 8, 9], 'dagger-hide': [0, 1, 2, 3, 4, 5, 6, 8, 9], 'dagger-horn': [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 12], 'dagger-out': [0, 1, 3, 4, 5, 6, 7, 8, 9], 'sword-flesh': [0, 1, 2, 3, 4, 6, 7, 8, 9], 'sword-hide': [0, 1, 3, 4, 5, 6, 7, 8, 9], 'sword-horn': [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13], 'sword-out': [0, 1, 3, 4, 6, 7, 8, 9], 'thorn-flesh': [0, 2, 3, 4, 5, 6, 7, 8], 'thorn-hide': [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13], 'thorn-horn': [0, 1, 2, 4, 6, 7, 8, 9, 11, 12], 'thorn-out': [0, 1, 3, 4, 6, 7, 8]}
# sword-horn 10-13 are sword_scrape, softened above 2 kHz as she asked
# and on glass, oak and straw, of eight; the torch on glass and oak was made anew after it
KEPT = {'daggerglass': [0, 1, 2, 3, 4, 6, 7], 'daggerwood': [0, 1, 2, 3, 4, 5, 6], 'swordwood': [0, 2, 3, 4, 5, 7], 'thornwood': [0, 1, 3, 4, 5, 6], 'daggerstraw': [0, 1, 2, 3, 5, 6, 7], 'torchstraw': [0, 1, 2, 4, 5, 6, 7], 'swordstraw': [0, 1, 3, 4, 5, 6, 7], 'thornstraw': [0, 2, 3, 4, 5, 7]}
# where, name, recipe, how many, loudest twentieth of a second (../audit/measure.py: k50) of the family it replaces, highest point
# folder, name, recipe, how many (or which takes of it: the others Astra threw out; a word is that file from old/), loudness, top
def asis(k, t, T, e=None, a=.002, z=.02, lo=35):
    """T seconds of a recording from second t on, as they are: no other speed, nothing under them, only how they begin, go down and end"""
    assert k in CUTS; x = CUTS[k][int(t*SR):int((t+T)*SR)].copy(); x = hp(x, lo); return fade(shape(x, e) if e else x, a, z)
def level(x, y, g): """x, g dB from how loud y is"""; return x*np.sqrt((y**2).mean()/(x**2).mean())*lin(g)
def calm_(x, top): """nothing in it may stand more than `top` dB over what is round it"""; p = np.sqrt(uniform_filter1d(x**2, 96, mode='nearest')+1e-14); s = np.sqrt(uniform_filter1d(x**2, 2400, mode='nearest')+1e-14); return x*uniform_filter1d(np.minimum(1, s*lin(top)/p), 96, mode='nearest')
LIST = [(L_, 'ladystep', step, 6, -21.7), (L_, 'ladyglint', glint, 3, -18.6), (L_, 'ladypour', pour, 4, -17.4), (L_, 'ladyturn', turn, 4, -16.1), (L_, 'ladydrag', drag, 4, -27.1), (L_, 'ladywind', wind, 4, -22.0), (L_, 'ladycrack', crack, 6, -18.1), (L_, 'ladyrush', rush, 4, -15.3), (L_, 'ladywaltz', waltz, 2, -15.8), (L_, 'ladyshat', shat, 4, -16.4), (L_, 'ladyshed', shed, 4, -15.8), (L_, 'ladyfall', fall, 1, -16.6),
        (S_, 'torch-flesh', torch_flesh, 4, -18.7),
        *[(S_, f'{w}-{m}', f, BLADES[f'{w}-{m}'], k) for w, F, k in (('dagger', (dagger_flesh, dagger_hide, late(dagger_horn, dagger_scrape)), -20.7), ('sword', (sword_flesh, sword_hide, late(sword_horn, sword_scrape)), -17.7), ('thorn', (thorn_flesh, late(thorn_hide, thorn_rips), late(thorn_horn, thorn_scrape)), -15.2)) for m, f in zip(('flesh', 'hide', 'horn'), F)], (S_, 'dagger-out', dagger_out, BLADES['dagger-out'], -32.2), (S_, 'sword-out', sword_out, BLADES['sword-out'], -29.2), (S_, 'thorn-out', thorn_out, BLADES['thorn-out'], -26.2),
        *[(W_, w+m, globals()[f'{w}_{m}'], KEPT.get(w+m, 8), k+d) for w, k in (('dagger', -21.5), ('torch', -19.5), ('sword', -18.2), ('thorn', -15.7)) for m, d in (('glass', -1.2), ('wood', 0), ('straw', -.6))], ('fight/crow/', 'crowhit', late(crowhit, crowsnap), [1, 2, 3, 4, 10, 11, 12, 13], None), ('fight/wheel/', 'oak', oak, [0, 2, 3], None),
        (C_, 'hit', beast_hit, 6, -16.7), (C_, 'wound', beast_wound, 4, None), (F_, 'crit', crit, 5, -17.7), (F_, 'haul', haul, 6, -28.6), (S_, 'tyrant-roar', troar, [0, 2, 3, 7, 9], -13.4, .5), (S_, 'tyrant-growl', tgrowl, [0, 3, 4, 6, 8], -20.2, .33), (S_, 'club-groan', cgroan, [4, 10, 11, 14, 15, 17, 21], -17.7, .48), (S_, 'club-grunt', cgrunt, [0, 1, 3, 5, 6, 8, 9, 14], -19.2, .33), (S_, 'club-die', cdie, [8, 9, 10, 12, 13, 15, 16], -15.7, .48),
        (S_, 'tyrant-pain', tpain, [0, 1, 3, 6, 7, 8], -16.2, .48), (S_, 'tyrant-grunt', tgrunt, [0, 1, 3, 6, 7], -19.2, .33), (S_, 'tyrant-lunge', tlunge, [0, 1, 2, 3], -15.7, .48), (S_, 'tyrant-breath', tbreath, [0, 1, 3, 4, 5], -21.7, .33), (S_, 'tyrant-inhale', tinhale, [0, 2, 3], -19.2, .33), (S_, 'tyrant-stagger', tstag, [0, 1, 3, 4], -16.7, .48), (S_, 'tyrant-dazed', tdaze, [0, 1, 3], -19.7, .33), (S_, 'tyrant-die', tdie, [0, 2, 3, 4, 8], -15.7, .48),
        (S_, 'club-pain', cpain, [0, 1, 2, 3, 5, 7], -16.2, .48), (S_, 'club-heave', cheave, [0, 1, 2, 5, 7], -16.2, .48), (S_, 'club-dazed', cdaze, [0, 1, 2], -19.2, .33),
        (S_, 'flyer-scream', fscream, [1, 2, 3, 10, 11], None, .62), (S_, 'flyer-beat', fbeat, [0, 2, 3, 4, 5, 6, 7], None, .4), (S_, 'flyer-snap', fsnap, [0, 1, 3, 5], None, .7), (S_, 'runner-bark', rbark, [0, 1, 3, 5, 7, 8, 10], None, .7), (S_, 'runner-yelp', ryelp, [1, 3, 5, 6, 8, 9, 10], None, .7), (S_, 'runner-wade', rwade, [0, 1, 2, 3, 5, 6, 7], -25.5, .3), (C_, 'hurt', shurt, [0, 1, 2, 4], None), (C_, 'die', sdie, [0, 2], None, .9), (C_, 'growl', sgrowl, [0, 2, 3], None, .4), (C_, 'hit_tail', stail, 6, None), (S_, 'surf-rattle', srattle, [0, 2, 4], None, .9), (S_, 'surf-choke', schoke, [1, 5, 6, 7, 9], None, .7), *[(E_, f'{n}_{e}', f(e), 3, None, .9) for n, f in (('warnbite', wbite), ('warnloop', wloop), ('warnsweep', wsweep)) for e in ('ice', 'fire')],
        (G_, 'gear', cgear, 3, -27.7), (G_, 'hands', chands, 3, -23.7), (G_, 'strain', cstrain, 3, -23.7), (G_, 'knee', cknee, 3, -20.7),
        (E_, 'scream_ice', wscream('ice'), [0, 1, 3, 6], -12.7, .9), (E_, 'scream_fire', wscream('fire'), [1, 3, 7, 9, 10, 12, 13, 14], -12.7, .9), (E_, 'die_ice', hdie('ice'), [0, 3, 6, 7], -12.7, .9), (E_, 'die_fire', hdie('fire'), [8, 9, 10, 11, 14], -12.7, .9), (E_, 'last', hlast, [11, 15, 19], -15.8, .9), (H_, 'handshut', handshut, 4, -20.9), (F_, 'swing', blade_pass, 6, -22.9), *[(F_+'swing/', n, f, c, -22.9) for n, f, c in (('knife', knife_pass, [2, 3, 4, 5, 6, 7]), ('quick', quick_pass, 4), ('heavy', heavy_pass, 6), ('club', club_pass, [0, 1, 2, 4, 5]))], *[(F_+'roll/', g, rolls_(g), [0, 1, 3, 4, 5] if g == 'dirt' else 6, -23.4) for g in UNDER], *[(F_+'hook/', n, quiet_(g), c, k, .8 if n in ('taut', 'fall') else .5) for n, g, c, k in (('gather', hook_gather, 4, -21.5), ('throw', hook_throw, 4, -18), ('taut', hook_taut, 4, -14), ('drag', hook_drag, [1, 2, 3], -19.5), ('fall', hook_fall, 4, -16), ('home', hook_home, 4, -19), ('no', hook_no, 3, -21.5))], *[(F_+'gear/', n, f, [0, 1, 2] if n == 'lay' else 4, k, .4) for n, f, k in (('take', gear_take, -20), ('heavy', gear_heavy, -18.5), ('lay', gear_lay, -19.5), ('stow', gear_stow, -22.5))], (F_+'step/', 'boot', boot_, [0, 1, 2, 3, 4, 5, 6, 7, 8], -28), (M_, 'slam', stomp, 3, -11.7),
        *[(J_, 'mjolnir-'+n, f, c, k, t) for n, f, c, k, t in (('flesh', iron_flesh, 5, -13.7, .8), ('hide', iron_hide, 5, -13.7, .8), ('horn', iron_horn, 5, -13.7, .8), ('wood', iron_wood, [0, 3], -14, .8), ('straw', iron_straw, 5, -14.4, .8), ('glass', iron_glass, [0, 1, 3, 4], -14.4, .8), ('bone', iron_bone, 5, -13.9, .8), ('hit', iron_bare, 4, None, .8), ('catch', iron_catch, 4, None, .8), ('spin', iron_spin, 5, None, .4))],
        *[(R_, n, f, c, k, .8) for n, f, c, k in (('handflood', hand_flood, 2, -19.5), ('handbreaks', hand_breaks, [0, 1, 2, 3], -22.5), ('handshuts', hand_shuts, 6, -18.5), ('handlets', hand_lets, [0, 1, 2, 3, 4], -23.5), ('handsinks', hand_sinks, 3, -22.5), ('bonegrow', bone_grow, 3, -18.5), ('emberstep', ember_step, 3, -18), ('ring', stagger_, 3, -14.7))], ('frost/', 'breath', frost_breath, 3, -19.5),
        ('place/shore/', 'cave_drop', cave_drop, 14, -11.8), *[(D_, 'dr_warn_'+n, f, c, -14.2, .8) for n, f, c in (('pull', door_pull, [0, 1]), ('clap', door_clap, 3), ('brace', door_brace, 3))], ('fight/wheel/', 'dig', wheel_dig, 1, None), (E_, 'tick_fire', tick_fire, 5, TICKS[0]-1), (E_, 'tick_ice', tick_ice, 5, TICKS[1])]
MP3 = lambda d, n: d == HER and n[:8] != 'warnbite' and n[:5] != 'tick_' or d in (D_, 'place/shore/') or d == C_ and n in ('die', 'growl')     # what has to be there on the instant is wav
def her_mp3(q, d=HER):
    """the serpent's player, and the scorpion's, read mp3 (sounds.json is their list)"""
    import imageio_ffmpeg, subprocess; f, n, T, u = q; w = f'{kit.OUT}/{f}'; subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-y', '-i', w, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '2', w[:-3]+'mp3'], check=True); os.remove(w); return d+f[:-3]+'mp3', u, T
def her_list(made, d=HER):
    p = f'{kit.SND}/{d}sounds.json'; L = json.load(open(p)); by = {}; o = []
    for f, _, T in sorted(made): f = f.split('/')[-1]; by.setdefault(f[:-5], []).append({'file': f, 'group': f[:-5], 'secs': T})
    for l in L: o.extend([l] if l['group'] not in by else by[l['group']] if not any(q['group'] == l['group'] for q in o) else [])
    open(p, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(l) for l in o)+'\n]\n')
# what the listener wanted of a finished take, after its loudness is set: [(second, dB) ..], and it ends with the last of them
AFTER = {'handbreaks1': [(0, 0), (.46, 0), (.56, -50)], 'handlets2': [(0, 0), (.40, 0), (.46, -50)], 'handlets4': [(0, 0), (.163, 0), (.172, -6), (.195, -6), (.212, 0), (9, 0)], **{f'tick_fire{i}': [(0, g), (9, g)] for i, g in enumerate((-4, -4, -4, -6, -4))}, 'cave_drop3': [(0, -4), (9, -4)], 'cave_drop8': [(0, -3), (9, -3)], 'cave_drop9': [(0, -3), (9, -3)]}
def after(f):
    e = AFTER.get(os.path.basename(f)[:-4])
    if e: x, r = sf.read(f); t, d = zip(*e); x = x[:int(t[-1]*r)]; sf.write(f, x*B.lin(np.interp(np.arange(len(x))/r, t, d)), r, subtype='PCM_16')
def work(a):
    global DL; j, DL = a; d, n, f, c, want, *top = LIST[j]; kit.SOURCES = (*kit.SOURCES, HER[:-1]); kit.OUT = kit.SND+'/'+d[:-1]; import sys as _s; _s.path.insert(0, H+'/../audit'); import measure as M
    if want is None: o = sorted(glob.glob(f'{kit.OUT}/old/{n}[0-9].*')); want = float(np.mean([M.one(os.path.relpath(p, M.SND).replace('\\', '/'))[1]['k50'] for p in o]))
    if not isinstance(c, int):
        for p in glob.glob(f'{kit.OUT}/{n}[0-9].*')+glob.glob(f'{kit.OUT}/{n}[0-9][0-9].*'): os.remove(p)
        ext = 'mp3' if MP3(d, n) else 'wav'; back = [(i, t) for i, t in enumerate(c) if isinstance(t, str)]; [shutil.copy(f'{kit.OUT}/old/{n}{t}.{ext}', f'{kit.OUT}/{n}{i}.{ext}') for i, t in back]
        back = [(f'{d}{n}{i}.{ext}', [f'{d}old/{n}{t}'], *([round(sf.info(f'{kit.OUT}/{n}{i}.{ext}').duration, 2)] if d in (HER, C_) else [])) for i, t in back]
    else: back = []
    made = kit.make(f, n, c, want+.7, 41000+sum(map(ord, n))*7, *(top or [.8])); [after(f'{kit.OUT}/{q[0]}') for q in made]; return back+([her_mp3(q, d) for q in made] if MP3(d, n) else [(d+a, u, T) for a, _, T, u in made] if d in (HER, C_) else [(d+a, u) for a, _, _, u in made])
def keep(d, n):
    """what was there before goes to old/, once"""
    o = f'{kit.SND}/{d}old'; L = [] if glob.glob(f'{o}/{n}[0-9].*') or d in ('fight/stomp/', 'fight/swing/', 'fight/roll/', 'fight/hook/', 'fight/gear/', 'fight/step/') else glob.glob(f'{kit.SND}/{d}{n}[0-9].*')
    if L: os.makedirs(o, exist_ok=True); [os.replace(p, o+'/'+os.path.basename(p)) for p in L]
def readme(U, S):
    """who recorded what, beside the files"""
    line = lambda k: f'`{k}` (finished sound of this project, credits beside it)' if '/' in k else (lambda s: f"[{s.get('title') or s['file'].split('/')[-1]}]({s.get('page') or 'https://archive.org/details/'+s['item']}), by {s.get('by') or 'the archive named on its page'}, CC0")(S[k])
    for d in sorted({f.rsplit('/', 1)[0] for f in U}):
        p = f'{kit.SND}/{d}/README.md'; own = open(p, encoding='utf8').read() if os.path.exists(p) else ''; own = own[own.index('\n## '):] if '\n## ' in own else ''     # what others wrote under it stays
        fs = [f for f in U if f.rsplit('/', 1)[0] == d]; ks = sorted({k for f in fs for k in U[f]}); t = '# Real recordings in this folder\n\nMade by `tools/vista/sound/real/real.py` from the recordings below, cut, slowed, filtered and layered; nothing is synthesised. All are Creative Commons Zero 1.0 (public domain), said so on their own pages when they were fetched (2027-01-01). No credit is asked for; they earned it. '+('What they replaced is in `old/`. ' if os.path.isdir(f'{kit.SND}/{d}/old') else 'They replace nothing. ')+'The other files here: `CREDITS.md`, here or one folder up.\n\n| file | made of |\n|---|---|\n'
        t += ''.join(f"| {f.rsplit('/', 1)[1]} | {', '.join(U[f])} |\n" for f in fs)+'\n| recording | title, author, licence |\n|---|---|\n'+''.join(f'| {k} | {line(k)} |\n' for k in ks)+own; open(p, 'w', encoding='utf8', newline='\n').write(t)
if __name__ == '__main__':
    ask = _a[2:]; todo = [j for j, l in enumerate(LIST) if not ask or l[1] in ask]; [keep(*LIST[j][:2]) for j in todo]
    with cf.ProcessPoolExecutor(min(8, os.cpu_count())) as ex: made = [q for r in ex.map(work, [(j, DL) for j in todo]) for q in r]; h = [q for q in made if len(q) > 2]; made = {q[0]: q[1] for q in made}
    for d in (HER, C_):
        if any(q[0].startswith(d) for q in h): her_list([q for q in h if q[0].startswith(d)], d)
    p = H+'/used.json'; old = json.load(open(p)) if os.path.exists(p) else {}; old.update(made); U = {f: old[f] for l in LIST for f in [f'{l[0]}{l[1]}{i}.{"mp3" if MP3(l[0], l[1]) else "wav"}' for i in range(l[3] if isinstance(l[3], int) else len(l[3]))] if f in old}; open(p, 'w', newline='\n').write('{\n'+',\n'.join(f' {json.dumps(f)}: {json.dumps(u)}' for f, u in U.items())+'\n}\n'); readme(U, json.load(open(H+'/sources.json', encoding='utf8'))); print(len(made), 'files made')
