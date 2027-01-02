"""THE MASON, THE NIGHT HUNTER, THE DROWNED WATCHMEN, THE GLASS WINGS, THE GREEN MANTIS: python lostfolk.py <folder of the downloads> [what ..]   ->  game/vista/snd/fight/shore/ms-, nh-, wm-, gw-, mt-<what>N.wav (js/mason-, hunter-, watchman-, glasswing-, mantis-own-snd.js)
   The listener's ninth round (2027-01-02, design/SOUND-REVIEW.md: her choices for the fifth hand-over): only the seconds she gave, each folder and number as she heard it. No voice, nothing that rings, nothing that runs like a motor.
   Of hunter-shaft-leaves 03 the passes at 3.98 and 7.33 are the shell divers' (shellfolk.py): not here. Nothing is deleted: files that are in no list are named at the end."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from crabs import *
from ground import tame
from shellfolk import onset
def at_(s, i, t, L, lo, hi, r=1, line=5, o=.5, much=0, top=0, rel=12): """the contact at t, from its front, L seconds (o of them going out)"""; return onset(part_(s, i, max(0, t-.04), t+L*r+.02, lo, hi, r, much, line, top), L*o, L, rel)
def piece(s, i, a, b, lo, hi, r=1, f=.04, o=.1, much=0, line=0, top=0): return fade(part_(s, i, a, b, lo, hi, r, much, line, top), f, o)
def down(x, *P): return shape(x, [(0, 0), *P])
# ================ THE MASON: a hundredweight of stone on rock. Dull, short, and what it breaks off falls behind it
MM, MS, MD, MH = 'mason-maul', 'mason-splits', 'mason-drag', 'mason-shaft'
blow = lambda p, L, r, lo=36, hi=9000: down(at_(MM, 1, p-.01, L, lo, hi, r, 4, .6), (.12, -1), (L*.5, -7), (L, -18))
def work(): return [blow(p, .72, r) for p, r in ((.26, .9), (1.82, .86), (3.26, .92), (4.48, .84), (5.67, .88))]
def heavy(L, r): return down(at_(MM, 3, 6.655, L, 40, 5200, r, 4, .6, 0, -4), (.1, -1), (L, -14))      # a lot of ground at once
def ground_(): return [blow(6.72, .8, .84), add((blow(7.73, .8, .80), 0, 0), (heavy(.6, .9), .002, -7)), blow(8.68, .8, .78), add((blow(9.64, .8, .86), 0, 0), (heavy(.6, .82), .002, -8))]
def grains(a, b, r=.9): """what trickles down after it, each by itself"""; return piece(MS, 3, a, b, 300, 9000, r, .03, .4, 8, 6)
def third(): return [add((blow(p, 1.0, r), 0, 0), (heavy(.85, q), .002, -2), (at_(MM, 6, 4.02, .09, 60, 9000, .8, 5), 0, -6), (grains(a, a+1.2), .25, -15)) for p, r, q, a in ((12.75, .76, .8, 1.0), (13.85, .72, .74, 1.6), (15.02, .78, .7, 2.1))]
def split(r, L=.34): return down(at_(MS, 3, .16, L, 85, 10000, r, 5, .6), (.05, -1), (L, -14))
def crack_(): return [split(.92), add((split(.82), 0, 0), (at_(MS, 4, 20.56, .24, 120, 8000, .8, 5), .012, -8)), split(1.02)]
def carve(): return [add((at_(MS, 4, 20.56, .26, 90, 8000, r, 5), 0, 0), (split(q, .2), 0, -5), (grains(a, a+1.3), .10, -9)) for r, q, a in ((.84, .8, .58), (.76, .72, 1.75), (.92, .88, 2.45))]
def breaks_():   # one crack; then the large material gives way, and it runs out. (The two halves fall later: js)
    o = []
    for r, a, q in ((.72, 4.10, .8), (.66, 5.55, .74)): x = part_(MS, 1, a, a+1.9*q, 45, 6500, q, 0, 5, -4); n = len(x)/SR; o.append(add((split(r, .42), 0, 0), (fade(shape(x, [(0, -14), (.10, -3), (.35, 0), (.8, -7), (n, -24)]), .02, .5), .03, -3), (grains(.9, 2.6), .6, -12)))
    return o
def drag(): return [fade(even(part_(MD, 2, a, b, 55, 5200, .88, 0, 5, -4), .1, .4), .16, .22) for a, b in ((1.72, 2.36), (3.60, 4.28), (4.20, 4.92), (5.60, 6.28), (6.20, 6.86), (6.78, 7.48))]
def stuck(): return [down(at_(MD, 2, a, L, 60, 5200, r, 5, .6, 0, -3), (L*.4, 0), (L, -10)) for a, L, r in ((5.555, .42, .84), (2.70, .24, .72), (5.555, .34, .72))]
def shaft(): return [fade(part_(MH, i, a, b, 160, 4800, r, 8, 6, -4), .02, .12) for i, a, b, r in ((2, .20, .47, .7), (2, .78, 1.12, .72), (3, .15, .33, .62), (3, .85, 1.10, .7))]      # a few fibres, never their run
# ================ THE NIGHT HUNTER: one leaf over another. Then a shaft
HL, HT, HA, HK = 'hunter-leaf', 'hunter-through', 'hunter-shaft-leaves', 'hunter-sticks'
def leaf(): return [piece(HL, 5, a, b, 600, 11000, r, .03, .09, 10, 6, -2) for r in (1, .86) for a, b in ((.02, .24), (.35, .70), (.95, 1.30))]
def near(): return [piece(HL, 2, 17.50, 18.45, 900, 9500, .92, .35, .45, 6, 4, -3)]
def turns(): return [fade(shape(even(part_(HL, i, a, b, 250, 9000, r, 6, 6, -3), .08, .4), [(0, -15), ((b-a)/r*.55, -5), ((b-a)/r*.88, 0), ((b-a)/r, -3)]), .05, .07) for i, a, b, r in ((3, 2.00, 2.75, .9), (3, 3.12, 3.66, .8), (1, 5.75, 6.12, .55))]
def move(): return [at_(HT, 2, t, .36, 110, 9000, r, 6, .6, 0, -2) for t, r in ((.33, 1), (2.18, .95), (2.92, 1), (3.54, .92), (4.38, 1), (4.90, 1.05), (5.55, .95), (6.44, 1))]+[piece(HT, 3, a, b, 160, 9000, 1, .01, .3, 6, 6, -2) for a, b in ((.10, .65), (1.58, 2.15), (3.13, 3.70))]
def cut_through(): return [add((at_(HT, 5, a, L, 120, 9000, .92, 6, .5), 0, 0), (at_(HT, 6, 8.12, .16, 150, 8000, v, 5), t, -5), (piece(HT, 1, c, d, 120, 7000, .9, .04, .2), .09, -8)) for a, L, c, d, t, v in ((12.80, .75, 3.70, 4.10, .05, .85), (13.79, .5, 3.45, 3.67, .17, .95), (12.19, .55, 3.50, 3.68, .10, .76))]
def chaff(): return [fade(shape(part_(HT, 4, a, a+L, 350, 9000, 1, 8, 5, -4), [(0, -2), (.25, 0), (L*.5, -5), (L, -18)]), .04, .6) for a, L in ((2.38, 1.6), (3.55, 1.6), (4.78, 1.55))]
def passes(P): return [fade(part_(HA, 3, p-.055*r, p+.13*r, 130, 8000, r, 8, 6, -2), .02, .09) for p, r in P]
def throw(): return passes(((.52, 1), (1.29, .95), (3.07, 1), (3.46, 1.05)))
def thrust(): return [x[:int(.15*SR)]*np.r_[np.ones(int(.11*SR)), np.linspace(1, 0, int(.15*SR)-int(.11*SR))] for x in passes(((4.37, 1.1), (6.62, 1.1), (4.37, 1.25), (6.62, 1.22)))]
def sticks(): return [add((at_(HK, 1, .335, .36, 50, 7000, .86, 4, .6), 0, 0), (at_(HK, 7, .285, .30, 45, 3000, .9, 5), .003, -5)), add((at_(HK, 2, 5.79, .32, 40, 6500, .92, 5, .6), 0, 0), (at_(HK, 1, .335, .10, 200, 8000, .95, 4), 0, -5)), add((at_(HK, 1, .335, .30, 50, 5500, .74, 4, .6), 0, 0), (at_(HK, 7, .285, .30, 45, 3000, .78, 5), .002, -3), (at_(HK, 4, 31.45, .10, 200, 6000, .8, 5), .012, -12))]
def plucks(): return [add((piece(HK, 5, 1.68, 2.02, 90, 5000, .9, .08, .1, 6, 5), 0, -6), (piece(HK, 1, 1.72, 2.00, 90, 7000, .9, .05, .14, 0, 5), .22, 0)), add((piece(HK, 5, 1.62, 1.98, 90, 5000, .82, .08, .1, 6, 5), 0, -7), (at_(HK, 2, 7.355, .22, 80, 8000, .85, 5), .30, 0)), add((piece(HK, 1, 1.72, 2.00, 90, 7000, .8, .05, .14, 0, 5), 0, -1), (at_(HK, 4, 31.45, .13, 150, 7000, .8, 5), .17, -2))]
# ================ THE DROWNED WATCHMEN: water out of a soaked coat, and iron over wet stone
WR, WH = 'watchman-runs-off', 'watchman-hook'
def rises():     # 1.7 s: what he tears up with him, and then the threads, thinner and thinner. Her seconds as they are: the thinning is theirs
    f = lambda r: fade(part_(WR, 5, .06, .70, 110, 6000, r, 6, 0, -5), .008, .35); return [add((f(q), 0, g), (fade(tame(part_(WR, i, a, b, 230, 9500, r, 4, 0, -2), 9), .03, .7), .06, 0)) for q, g, i, a, b, r in ((.80, -1, 3, .05, 2.10, 1), (.72, 0, 3, 2.80, 4.70, .95), (.86, -1, 2, 7.00, 9.05, 1), (.76, -1, 2, 1.30, 3.15, 1))]
def threads(): return [fade(shape(tame(part_(WR, i, a, b, 300, 9000, r, 6, 0, -3), 9), [(0, 0), (b-a, -9)]), .12, .6) for i, a, b, r in ((3, .75, 2.10, 1), (3, 3.30, 4.70, 1), (2, 7.85, 9.05, 1), (2, 1.55, 2.60, .95))]
def hook():      # .7 s. The squeal is taken out of the iron, and its weight stays; water under it. It ends where he thrusts
    o = []
    for a, b, r, w in ((7.50, 8.20, 1, 3.90), (14.58, 15.20, .9, 1.25), (6.68, 7.20, .76, 4.0), (13.68, 14.14, .68, 3.4)):
        x = flat(part_(WH, 2, a, b, 210, 5200, r, 4, 3, -6), 3, 260)[:int(.7*SR)]; n = len(x)/SR; q = fade(tame(part_(WR, 3, w, w+.68, 350, 6500, 1, 6, 0, -4), 6), .08, .2); o.append(add((fade(shape(coarse(x, .5, .8), [(0, -7), (n*.3, -1), (n*.8, 0), (n, -2)]), .03, .05), .7-n, 0), (q, .01, -10))[:int(.7*SR)])
    return o
# ================ THE GLASS WINGS: paper that is stiff, and dry
GR, GS, GD, GB, GC = 'wing-rattle', 'wing-stroke', 'wing-dart', 'wing-breaks', 'wing-crawls'
def rattle():
    """THE WARNING OF THE DART, 1 s: it starts, breaks off, starts again, sooner each time and longer, then it does not break off any more; at its loudest it is over. Only beginnings: nothing of it runs long enough to become a motor, and its pitch stays where it is"""
    B = ((1, .145, .75), (1, 3.10, 3.53), (1, 8.10, 8.65), (1, 11.75, 12.31), (1, 29.90, 30.47)); o = []
    for k, J in enumerate((((0, .00, .10), (1, .24, .13), (2, .45, .16), (3, .66, .34)), ((3, .00, .08), (4, .19, .12), (0, .41, .18), (2, .64, .36)), ((2, .00, .13), (3, .27, .10), (4, .43, .17), (1, .65, .35)), ((4, .00, .09), (2, .22, .15), (1, .44, .14), (0, .63, .37)))):
        L = []
        for n, (b, t, d) in enumerate(J): i, a, _ = B[b]; x = part_(GR, i, a, a+d+.02, 420, 10000, 1, 6, 6); L.append((fade(coarse(x, .5, .9), .004, .02 if n < 3 else .01), t, (-13, -9, -5, 0)[n]))
        x = add(*L, (fade(part_(GR, 4, .40, .85, 900, 10000, .6, 6, 6), .1, .1), .2, -14)); o.append(ends(shape(x[:int(1.0*SR)], [(0, -3), (.66, -4), (1.0, 0)]), 1.0))
    return o
def jump(): return [x for x in ([add((fade(part_(GS, 3, p-.045, p+.10, 150, 9000, r, 6, 0, -2), .02, .07), 0, 0), *(((at_(GS, 1, 29.395, .09, 500, 9000, 1, 5), .03, -4),) if k % 3 == 0 else ())) for k, (p, r) in enumerate(((.22, 1.1), (.71, 1.15), (4.49, 1.1), (5.30, 1.15), (7.93, 1.1), (9.04, 1.2), (9.56, 1.12), (9.77, 1.15)))])]
def beat(): return [fade(part_(GS, 4, p-.06, p+.07, 260, 7000, 1.15, 8), .025, .05) for p in (1.46, 5.43, 6.25, 7.05, 7.86)]+[fade(part_(GS, 2, p-.03, p+.09, 500, 9000, 1, 8), .012, .06) for p in (14.66, 15.24, 15.77, 16.32)]
def passes_(): return [fade(shape(add((even(part_(GD, 2, .13, .50, 260, 7500, r, 0, 4, -2), .012, .8), 0, 0), *(((fade(part_(GD, 1, a, b, 300, 7000, 1, 0, 0, -5), .01, .08), t, -5),) if b else ())), [(0, -18), (.12, 0), (.20, -4), (.40, -22)]), .03, .08) for r, a, b, t in ((1, 1.30, 1.37, .07), (.9, 0, 0, 0), (1.06, .14, .25, .05))]      # one body, once
def breaks(): return [add((fade(part_(GB, 1, p-.09, p+.24, 420, 11000, r, 0, 6, -2), .004, .14), 0, 0), (f, t, -7)) for p, r, t, f in ((.82, .95, .12, piece(GB, 3, 2.71, 3.10, 350, 9000, .95, .004, .15, 0, 5, -3)), (1.90, 1, .16, piece(GB, 5, 13.55, 14.30, 500, 9000, 1, .03, .35, 8, 4, -4)), (2.89, .9, .10, piece(GB, 3, 2.71, 3.10, 350, 9000, .82, .004, .15, 0, 5, -3)), (3.94, 1, .14, piece(GB, 5, 13.78, 14.38, 500, 9000, .94, .03, .3, 8, 4, -4)), (5.18, .94, .2, piece(GB, 5, 13.02, 13.60, 500, 9000, 1, .01, .3, 8, 4, -4)), (6.06, .97, .09, piece(GB, 3, 2.71, 3.10, 350, 9000, .9, .004, .15, 0, 5, -3)))]
def pane():      # a thin dry tick, and as good as nothing of the glass in it
    g = at_(GB, 4, 10.185, .035, 700, 9000, .9, 4, .6); return [add((at_(GB, i, t, L, 400, 9000, r, 5, .7, 0, -3), 0, 0), (g, .002, -14)) for i, t, L, r in ((3, 2.715, .05, .9), (3, 2.855, .09, .95), (5, 13.455, .08, .9), (5, 14.20, .09, 1), (3, 2.77, .05, .8), (5, 13.90, .10, .85))]
def crawls():
    o = []
    for k, (i, a, b) in enumerate(((1, 15.05, 15.90), (2, .15, .75), (1, 16.70, 17.45), (2, 1.25, 1.90), (2, 2.35, 2.95), (2, 3.20, 3.80))): x = fade(part_(GC, i, a, b, 300, 8500, .92, 6, 6, -4), .06, .2); w = fade(part_(SG, 1, (7.75, 13.1, 20.3, 27.4, 34.6, 41.8)[k], (7.75, 13.1, 20.3, 27.4, 34.6, 41.8)[k]+.45, 150, 2600, .7, 8, 6, -5), .1, .2); o.append(add((x, 0, 0), (w, .05, -8)))
    return o
# ================ THE GREEN MANTIS: a reed among reeds, until it is still
TR, TC, TA_, TL, TS = 'mantis-reeds', 'mantis-click', 'mantis-arm', 'mantis-leaves-beat', 'mantis-stilts'
def reeds(): return [fade(part_(TR, 1, a, b, 180, 10000, 1, 0, 0, -3), .05, .012) for a, b in ((.06, .47), (2.16, 2.42), (4.03, 4.25), (6.24, 6.67), (7.30, 7.85), (9.02, 9.26))]      # each ends before the stalk that snaps behind it
def click(): return [down(at_(TC, i, t, L, 380, 11000, r, 5, .6, 10), (.008, -2), (L, -16)) for i, t, L, r in ((2, .488, .05, .9), (3, .562, .055, .9), (4, .494, .030, .85), (5, .170, .06, .9), (5, 1.715, .016, .95), (1, .336, .07, .9))]
def severed(): return [add((at_(TA_, i, a, L, 60, 8000, r, 5, .5), 0, 0), (piece(TA_, 4, 4.10, 4.50, 250, 8000, q, .004, .12, 8, 5), L*.6, -9)) for i, a, L, r, q in ((1, 16.045, .55, .9, .9), (3, 3.215, .34, .84, .8), (2, 2.165, .28, .85, 1))]
def hit_(): return [add((at_(TA_, 5, a, .2, 70, 5500, r, 5, .6, 0, -4), 0, 0), (at_(TA_, 2, s, .06, 300, 8000, .9, 5), .002, -7)) for a, r, s in ((3.915, .95, 4.265), (5.08, 1, 5.79), (3.915, .84, 7.16))]+[add((at_(TA_, 7, .35, .14, 110, 7000, r, 5, .6, 0, -3), 0, 0), (at_(TA_, 5, 5.08, .14, 70, 1800, r, 5), .001, -5)) for r in (.95, .82)]
def beats():
    """THE WARNING OF THE LEAF FALL, 1.2 s: single leaves, unequal, each sooner than the last; then none"""
    B = ((2, 3.50, .30), (2, 3.84, .28), (2, 4.10, .2), (2, 4.89, .30), (2, 9.47, .28), (2, 10.14, .24), (2, 13.50, .28), (2, 14.17, .22), (2, 5.22, .3), (2, 9.80, .28)); D_ = ((3, .47, .12), (3, .80, .16), (3, .96, .1)); T = (0, .31, .57, .76, .90, 1.00, 1.09); o = []
    for k in range(4):
        L = []; r = np.random.default_rng(40+k)
        for n, t in enumerate(T):
            t += 0 if n in (0, 6) else r.uniform(-.035, .035); nx = T[n+1] if n < 6 else 1.2; i, a, d = B[(k*3+n*(1+2*(k % 2))) % len(B)]; d = min(d, nx-t+.05); x = part_(TL, i, a-.01, a+d, 200, 8500, 1, 6, 5, -2); x = fade(shape(x, [(0, 0), (d, -9)]), .006, d*.4); L.append((x, t, -9+9*n/6-3*r.random()*(n < 6)))
            if n % 2 == k % 2: i, a, d = D_[(n+k) % 3]; L.append((fade(part_(TL, i, a, a+min(d, nx-t+.02), 600, 9500, 1, 6, 5), .004, .03), t, -12+6*n/6))
        x = add(*L)[:int(1.2*SR)]; o.append(fade(np.pad(x, (0, max(0, int(1.2*SR)-len(x)))), .004, .02))
    return o
point = lambda r, L=.11, g=5200: down(at_(TS, 3, .045, L, 110, g, r, 5, .6, 0, -4), (.03, -3), (L, -15))      # the hard tip, wet
water = lambda a, b, r, hi=7000: fade(tame(part_(TS, 5, a, b, 170, hi, r, 4, 0, -3), 8), .02, (b-a)*.55)
low = lambda a, r: at_(TS, 4, a, .26, 50, 1800, r, 4, .6)
def step(): return [add((point(r), 0, 0), (water(a, b, q), .02, -5), *(((fade(part_(TS, 2, .58, .76, 150, 3200, .9, 6, 5), .01, .1), .17, -11),) if k % 3 == 1 else ())) for k, (r, a, b, q) in enumerate(((1.1, 4.25, 4.55, 1), (1, 5.72, 6.02, 1), (1.2, 7.40, 7.50, .6), (1.05, 5.95, 6.25, .9), (1.15, 4.10, 4.42, 1.05), (.95, 6.66, 6.95, 1), (1.1, 5.60, 5.86, .95), (1.2, 4.32, 4.55, .85)))]
def lands(): return [add((point(.8, .16), 0, 0), (low(c, .85), .004, -2), (water(a, b, r), .012, -1)) for c, a, b, r in ((15.56, 3.59, 4.45, .95), (16.66, 7.07, 7.50, .8), (17.61, 5.05, 5.85, 1))]
def stamp(): return [add((point(.75, .18), 0, 0), (low(c, .7), .003, 0), (down(water(5.05, 6.25, r), (.5, -3), (1.2, -14)), .008, 1)) for c, r in ((17.61, .85), (15.56, .78))]
def falls_in(): return [add((low(16.66, .9), 0, -3), (down(water(a, b, r), (.3, -2), ((b-a)/r, -14)), .004, 0)) for a, b, r in ((7.06, 7.50, .85), (3.59, 4.35, 1.05))]
LIST = {'ms-work': (work, -10.5), 'ms-ground': (ground_, -10), 'ms-third': (third, -9), 'ms-crack': (crack_, -10.5), 'ms-carve': (carve, -12), 'ms-break': (breaks_, -9.5), 'ms-drag': (drag, -17), 'ms-stuck': (stuck, -15), 'ms-shaft': (shaft, -22),
 'nh-leaf': (leaf, -17), 'nh-near': (near, -20), 'nh-turn': (turns, -15), 'nh-move': (move, -18), 'nh-cut': (cut_through, -14), 'nh-chaff': (chaff, -20), 'nh-throw': (throw, -16), 'nh-thrust': (thrust, -17), 'nh-stick': (sticks, -12), 'nh-pluck': (plucks, -17),
 'wm-rise': (rises, -19), 'wm-runs': (threads, -22), 'wm-hook': (hook, -17.5),
 'gw-rattle': (rattle, -16), 'gw-jump': (jump, -19), 'gw-beat': (beat, -24), 'gw-pass': (passes_, -17), 'gw-break': (breaks, -16), 'gw-pane': (pane, -20), 'gw-crawl': (crawls, -20),
 'mt-reeds': (reeds, -18), 'mt-click': (click, -17), 'mt-arm': (severed, -12), 'mt-hit': (hit_, -13.5), 'mt-beat': (beats, -15), 'mt-step': (step, -21), 'mt-land': (lands, -11.5), 'mt-stamp': (stamp, -11), 'mt-falls': (falls_in, -14)}
def one_(n): f, loud = LIST[n]; L = f(); T = [wav(x, f'fight/shore/{n}{i}', loud) for i, x in enumerate(L)]; return n, len(L), f'{min(T):.2f}-{max(T):.2f} s', {k: sorted(v) for k, v in USED.items()}
if __name__ == '__main__':
    import concurrent.futures as cf, re; ask = sys.argv[2:] or [*LIST]; USED.clear()
    with cf.ProcessPoolExecutor(6) as ex: R_ = list(ex.map(one_, [n for n in LIST if n in ask]))
    for n, k, t, _ in R_: print(f" '{n}':{k},   {t}")
    print('files that are in no list:', sorted(os.path.basename(p) for n, k, _, _ in R_ for p in glob.glob(f'{SND}/fight/shore/{n}[0-9]*.wav') if int(re.search(r'(\d+)\.wav$', p)[1]) >= k))
    if len(ask) == len(LIST):
        for _, _, _, q in R_:
            for k, v in q.items(): USED.setdefault(k, set()).update(v)
        used('lostfolk')
