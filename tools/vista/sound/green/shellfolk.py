"""THE PALM THIEVES AND THE SHELL DIVERS: python shellfolk.py <folder of the downloads> [what ..]   ->  game/vista/snd/fight/shore/pt-<what>N.wav (js/palmthief-own-snd.js) and sd-<what>N.wav (js/shelldiver-own-snd.js)
   The listener's seventh round (2027-01-02, design/SOUND-REVIEW.md): only the seconds she gave. What is her second choice stands last in its row. No voice, nothing that sings, no tail of a bubble.
   Nothing is deleted: files that are in no list are named at the end."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from crabs import *
from ground import tame
def crest(x, t=.105, lo=0):
    """loudest t seconds in, as the blow wants it (the herd says it .12 s before)"""
    p = int(np.argmax(u(band(x, lo)**2 if lo else x**2, 480))); n = int(t*SR); return fade(x[p-n:] if p > n else np.pad(x, (n-p, 0)), min(.05, t*.6), .05)
def onset(x, o=.05, L=9, rel=16):
    """from its front on: a landing does not wait"""
    e = env(x, 60); k = max(0, int(np.argmax(e > e.max()-rel))-144); return fade(x[k:k+int(L*SR)], .003, o)
def many(s, P, lo, hi, L, gap, much=8, line=0, top=0, least=16, o=.5, n=99):
    """every contact of a passage by itself, L seconds or until the next one comes"""
    R_ = []
    for i, a, b in P:
        T = hits(s, i, a, b, gap, 250, .005, least)
        for k, t in enumerate(T): z = min(L, (T[k+1]-t-.012) if k+1 < len(T) else L); x = part_(s, i, max(0, t-.012), t+z, lo, hi, 1, much, line, top); R_.append(fade(x, .004, z*o))
    return spread(R_, n) if len(R_) > n else R_
# ================ THE PALM THIEVES: small, dry, hard. The silence before the pinch is theirs, not ours
TA, CS, SH, SR_, CR, AR, FL, CC, FW = 'thief-tapping', 'thief-claw-shuts', 'thief-shell-hit', 'thief-shell-rocks', 'thief-shell-cracks', 'thief-claw-air', 'thief-shell-falls', 'thief-claw-creaks', 'thief-feet-in-water'
def tap():
    """a foot or two at a time, now and then three. Ninth round: continuous castanets. No doubled click any more: never two closer than a fourteenth of a second, the second always much softer, and duller"""
    T = hits(TA, 2, 7.39, 10.90, .035, 300, .004, 20); C = [fade(part_(TA, 2, t-.006, t+.034, 260, 8000, 1, 12, 5, -5), .002, .026) for t in T]+[fade(part_(TA, 3, 10.22, 10.27, 260, 8000, 1, 12, 5, -5), .002, .03)]; r = np.random.default_rng(61); o = []
    for k in range(10):
        t = .004; L = []
        for j in range((1, 2, 1, 3, 1, 2, 1, 2, 1, 2)[k]): L.append((speed(C[int(r.integers(len(C)))], r.uniform(.72, .98)), t, float(-5*(j > 0)-8*r.random()))); t += r.uniform(.07, .17)
        o.append(add(*L))
    return o
def knock_():    # THE WARNING OF THE RUN: one foot knocks, once: a hard contact with something low under it
    # ninth round: three equal bouncing balls. Now one hard contact of a shell with its own unevenness behind it (the claw of 03 shuts in two or three stages, .78 to .93), over the blow of 03; the game says it once for the three times the foot comes down
    A = lambda a, L, r: fade(part_(CS, 3, a, a+L, 240, 8500, r, 6, 5), .001, L*.5); B = lambda L, r: knock(SH, 3, 11.40, 11.45, L, 55, 3200, r, 5); return [add((A(.768, .162, .86), 0, 0), (B(.14, .9), .002, -1)), add((B(.13, .82), 0, 0), (A(.842, .088, .78), .004, -1), (A(.768, .05, .7), .058, -9)), add((A(.768, .09, .94), 0, 0), (B(.15, .96), .0, -2), (A(.93, .05, .8), .083, -7))]
def pwade(): return many(FW, ((1, 4.08, 8.08), (3, 11, 14.8)), 260, 9500, .16, .11, 8, 0, -3, n=8)
def shut(): return [onset(knock(CS, i, a, b, L, 260, 10000, r, 5), .02, l) for i, a, b, L, r, l in ((1, 7.49, 7.60, .10, 1, .052), (2, 16.78, 16.90, .09, .95, .07), (1, 7.49, 7.60, .10, .88, .058), (2, 16.78, 16.90, .09, 1.06, .065), (4, 7.12, 7.20, .08, .95, .07), (3, .78, .86, .09, 1.05, .06))]
def rock(): return [onset(part_(SR_, i, a, b, 90, 7000, r, 8, 6, -3), .12) for i, a, b, r in ((2, 38.75, 39.06, 1), (2, 38.75, 39.06, .88), (3, 3.55, 3.90, 1), (3, 3.55, 3.90, .9))]
def phit(): return [add((knock(SH, 3, 11.36, 11.44, .15, 60, 6500, r, 6), 0, 0), (knock(SH, 1, 5.42, 5.50, .10, 400, 8500, q, 5), .001, -8)) for r, q in ((1, 1), (.93, .95), (1.06, .9), (.97, 1.05))]+[knock(SH, 2, 11.70, 11.80, .16, 60, 6500, r, 6) for r in (1, .93)]
def crack(): return [fade(part_(CR, 4, 8.39, 8.86, 110, 9000, .88, 4, 0, -2), .002, .2)]      # ninth round: the two others were plainly pottery
def pair(): return [shape(crest(part_(AR, i, a, b, 200, 8000, r, 6, 0, -2)), [(0, -14), (.105, 0), (.16, -3), (.32, -18)]) for i, a, b, r in ((1, .85, 1.25, 1), (1, 3.90, 4.35, 1), (1, 5.85, 6.30, 1), (1, 11.13, 11.45, 1), (3, 1.93, 2.20, 1), (3, 8.15, 8.45, 1))]
def pfall(): return [onset(part_(FL, i, a, b, 45, 7000, r, 5, 0, -3), .14, .26) for i, a, b, r in ((1, .10, .62, .92), (1, .10, .62, .82), (3, 2.70, 3.30, .9))]      # one landing and no second. (01 3.10-3.65 only begins to land where her seconds end)
def creak(): return [fade(part_(CC, 2, 0, .412, 180, 7500, r, 0, 7, -3), .02, .06) for r in (1, .84, .92, 1.08)]
# ================ THE SHELL DIVERS
SU, RO, BU_, BR_, RG, SB, BK, PF, BA, IM, WA, BF, WF = 'diver-surfaces', 'diver-shell-runs-out', 'diver-bubbles', 'diver-breath', 'diver-rim-grinds', 'diver-shell-hit', 'diver-shell-breaks', 'diver-pieces-fall', 'diver-blade-air', 'diver-shell-into-man', 'diver-wades', 'diver-body-falls', 'diver-wet-feet'
def up(): return [onset(part_(SU, i, a, b, 60, 9000, 1, 4, 0, -2), f) for i, a, b, f in ((1, .10, 1.15, .35), (1, 1.72, 2.85, .4), (2, .15, 1.55, .5), (3, 1.60, 3.10, .5))]
def runs(): return [fade(part_(RO, i, a, b, 140, 9000, 1, 4, 0, -2), .08, f) for i, a, b, f in ((2, .65, 2.3, .6), (2, 2.1, 3.9, .7), (1, .25, 1.45, .5), (3, 1.20, 2.15, .4))]      # each fades before its last round bubble
def rise_():
    """THE WARNING OF THE RISE, .85 s: a few bubbles, then more, then all of them, and he is out. What sings in one of them is let down"""
    P = ((5.75, 6.60), (8.35, 9.20), (10.80, 11.65)); o = []
    for a, b, c, r in ((0, 1, 2, 1), (1, 2, 0, .94), (2, 0, 1, 1.05), (1, 0, 2, .9)):
        X = [tame(flat(part_(BU_, 3, *P[k], 150, 7500, r, 0), 5, 260), 9)[:int(.85*SR)] for k in (a, b, c)]; X = [np.pad(x, (0, int(.85*SR)-len(x))) for x in X]; y = add((fade(X[0], .03, .1), 0, -7), (shape(X[1], [(0, -40), (.20, -30), (.42, -4), (.85, 0)]), 0, -3), (shape(X[2], [(0, -40), (.42, -34), (.62, -3), (.85, 0)]), 0, 0)); o.append(ends(rise(y, [(0, -17), (.3, -11), (.6, -4), (.82, 0), (.85, 0)], .09, .7), .85))
    return o
def breath(): return [fade(part_(BR_, i, a, b, 120, 8000, r, 6, 6, -3), .06, .12) for i, a, b, r in ((4, 4.60, 5.52, 1), (4, 8.25, 9.21, 1), (1, 5.66, 6.51, 1))]
def rim(): return [fade(part_(RG, i, a, b, 70, 7000, r, 4, 6, -3), .03, .08) for i, a, b, r in ((3, 37.92, 38.62, 1), (4, 1.07, 1.77, 1), (3, 37.92, 38.62, .9), (4, 1.07, 1.77, .92))]
def block():     # single dull knocks, and no second one behind any of them
    L = [x for x in many(SB, ((3, .70, 3.90), (3, 4.65, 6.85)), 55, 5500, .20, .30, 6, 6, -3, 12, .7)]; return L[:6]+[fade(speed(L[0], .9), .001, .1), fade(speed(L[3], .93), .001, .1)]
def breaks_():
    # ninth round: three equal crashes of pottery. The leading fracture of 01, and then single fragments of 02, each by itself, other ones each time and never at the same distance
    C = lambda r: onset(part_(BK, 1, 3.10, 3.28, 50, 7000, r, 4, 5, -4), .07, rel=10); F = lambda t, r, L=.13: fade(part_(BK, 2, t-.012, t-.012+L, 90, 6500, r, 6, 5, -4), .003, L*.6); E = {1: .90, 2: 1.05, 3: 1.20, 4: 1.37, 5: 1.53, 6: .78}
    return [add((C(r), 0, 0), *((F(E[n], q), t, g) for n, t, g, q in P)) for r, P in ((.82, ((1, .17, -6, .86), (4, .36, -10, .9), (3, .62, -14, .96))), (.74, ((5, .11, -7, .8), (2, .31, -8, .78), (6, .43, -13, .9), (1, .79, -16, 1))), (.9, ((3, .24, -5, .82), (5, .55, -12, .94))))]
def piece(i, a, b, n, o, L=9): return [onset(part_(PF, i, a, b, 80, 8000, r, 4, 6, -3), o, L) for r in n]
def bair():
    # ninth round: five sweeps of a machine. All gone: two thrusts out of the night hunter's air (these two are theirs alone), the loudest moment .105 s in
    o = []
    for p, r in ((4.00, 1), (7.37, 1), (4.00, .84), (7.37, .88)): x = part_('hunter-shaft-leaves', 3, p-.06*r, p+.095*r, 160, 7000, r, 8, 6, -4); n = len(x)/SR; o.append(fade(np.pad(fade(x, .03, .06), (int(.045*SR), 0)), .01, .04))
    return o
def ram(): return [onset(part_(IM, i, a, b, 45, 5000, r, 4, 0, -4), .15) for i, a, b, r in ((1, .30, .65, .95), (1, 2.95, 3.36, .95), (2, 11.90, 12.30, .95))]
def dwade(): return [fade(shape(tame(part_(WA, i, a, a+L*r, 130, 7000, r, 6, 0, -4), 8, .2), [(0, -5), (.07, 0), (L*.5, -2), (L, -13)]), .03, L*.45) for i, a, L, r in ((2, 52.72, .50, 1), (1, 3.66, .46, .95), (2, 53.70, .52, .92), (1, 5.00, .48, 1), (2, 51.30, .44, .96), (1, 5.50, .50, .9), (2, 54.20, .46, 1.04), (1, 4.10, .42, 1.02))]      # ninth round: it glugged like a bucket. Short turbulent pushes, and no single bubble stands out of them
def dfall(): return [onset(part_(BF, 2, .10, .55, 45, 6500, .95, 4, 0, -3), .2), onset(part_(BF, 1, .30, .95, 45, 6500, .95, 4, 0, -3), .25, rel=12), onset(part_(BF, 2, .10, .55, 45, 6500, .84, 4, 0, -3), .22)]
def dsplash(): return [fade(part_(BF, 3, .15, 2.45, 55, 8500, r, 3, 0, -3), .006, .9) for r in (1, .9)]
LIST = {'pt-tap': (tap, -24), 'pt-knock': (knock_, -13), 'pt-wade': (pwade, -23), 'pt-shut': (shut, -14), 'pt-rock': (rock, -19), 'pt-hit': (phit, -15), 'pt-crack': (crack, -14), 'pt-air': (pair, -19), 'pt-fall': (pfall, -14), 'pt-joint': (creak, -18),
 'sd-up': (up, -12), 'sd-runs': (runs, -19), 'sd-rise': (rise_, -14), 'sd-breath': (breath, -18), 'sd-rim': (rim, -15), 'sd-block': (block, -12), 'sd-break': (breaks_, -10), 'sd-stone': (lambda: piece(1, 3.72, 4.27, (1, .9), .2), -19), 'sd-sand': (lambda: piece(2, 2.70, 3.30, (1, .9), .12, .24), -20), 'sd-drops': (lambda: piece(3, .10, 1.45, (1, .92), .6), -19),
 'sd-air': (bair, -17), 'sd-ram': (ram, -11), 'sd-wade': (dwade, -19), 'sd-fall': (dfall, -13), 'sd-splash': (dsplash, -13)}
def one_(n): f, loud = LIST[n]; L = f(); T = [wav(x, f'fight/shore/{n}{i}', loud) for i, x in enumerate(L)]; return n, len(L), f'{min(T):.2f}-{max(T):.2f} s', {k: sorted(v) for k, v in USED.items()}
if __name__ == '__main__':
    import concurrent.futures as cf, re; ask = sys.argv[2:] or [*LIST]; USED.clear()
    with cf.ProcessPoolExecutor(6) as ex: R_ = list(ex.map(one_, [n for n in LIST if n in ask]))
    for n, k, t, _ in R_: print(f" '{n}':{k},   {t}")
    print('files that are in no list:', sorted(os.path.basename(p) for n, k, _, _ in R_ for p in glob.glob(f'{SND}/fight/shore/{n}[0-9]*.wav') if int(re.search(r'(\d+)\.wav$', p)[1]) >= k))
    if len(ask) == len(LIST):
        for _, _, _, q in R_:
            for k, v in q.items(): USED.setdefault(k, set()).update(v)
        used('shellfolk')
