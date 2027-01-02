"""THE FORD CRABS: python crabs.py <folder of the downloads> [what ..]   ->  game/vista/snd/fight/shore/fc-<what>N.wav (js/fordcrab-own-snd.js: LIST)
   The listener's sixth round (2027-01-02, design/SOUND-REVIEW.md). No voice. What is kept for the Hermit: of crab-shell-hit the heavy blows 01 11.43, 55.52, 56.75 and the shortest cracks 02 9.79; crab-claws-air 02; crab-feet-in-water 04 and 05; shell-joints 02 from 15.22 on and 03.
   The melon at 19.64 (crab-shell-breaks 02, the same seconds as crab-shell-hit 04) is used once: here, where the shell breaks."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from watch import *
SA, BU, PE, CL, HI, BR, AI, FE, FA, JO, FR = 'crab-sand-sucks', 'crab-bursts-up', 'crab-shell-on-pebbles', 'crab-claws-meet', 'crab-shell-hit', 'crab-shell-breaks', 'crab-claws-air', 'crab-feet-in-water', 'crab-falls-on-its-back', 'shell-joints', 'shell-froth'
def part_(s, i, a, b, lo, hi, r=1, much=0, line=0, top=0):
    p = min(a, .35); x = seg(s, i, a-p, b); x = quiet(x, much) if much else x; x = flat(x, line, 260) if line else x; x = band(x, lo, hi); x = shelf(x, 4200, top) if top else x; return speed(x, r)[int(p*SR/r):]
def knock(s, i, a, b, L, lo, hi, r=1, line=5, o=None): """one contact, from its front, for L seconds"""; return fade(flat(cut(s, i, a, b, L, lo, hi, r, rel=16, o=.004), line, 300), .0008, o or L*.7)
# ---- the warning out of the sand: .9 s. Grains that move deep down, then something broad and flat that the sand does not let go; the strongest pull right before it is out, and there it ends (js: untell)
def ends(x, T=.9): n = int(T*SR); return fade(x[-n:] if len(x) >= n else np.pad(x, (n-len(x), 0)), .05, .035)
def suck():
    low = lambda a, b, r=1: even(part_(SA, 1, a, b, 55, 620, r), .12, .8)      # without the plop at 17.32 that lies between her two passages' beginnings: it would be a step in the rise
    BED = ((17.38, 18.29, 1), (21.91, 22.64, .8), (17.40, 18.24, .92), (21.93, 22.62, .76))
    PULL = ((1, 21.90, 22.20, .9), (1, 17.22, 17.70, 1), (1, 21.90, 22.24, .78), (1, 17.34, 17.70, .84)); MORE = ((2, 3.95, 4.32, .85), (4, 22.33, 22.52, .8), (4, 22.36, 22.53, .72), (2, 4.05, 4.33, .75)); o = []
    for k, ((i, a, b, r), (j, c, e, q)) in enumerate(zip(PULL, MORE)):
        bed = shape(low(*BED[k])[:int(.9*SR)], [(0, -15), (.35, -9), (.7, -2), (.9, 0)]); p = part_(SA, i, a, b, 70, 3400, r, 0, 6, -5); m = part_(SA, j, c, e, 90, 2600, q, 6, 6, -6); Lp, Lm = len(p)/SR, len(m)/SR
        o.append(ends(add((bed, .9-len(bed)/SR, -4), (fade(shape(p, [(0, -12), (Lp*.75, 0), (Lp, 0)]), .06, .02), .9-Lp, 0), (fade(shape(m, [(0, -10), (Lm*.8, 0), (Lm, 0)]), .05, .02), .9-Lm, -8))))
    return o
# ---- it is out: water and wet sand thrown up at once, and what falls back
def burst():
    W = lambda a, r=1: fade(part_(BU, 3, a, 6.47, 90, 9000, r), .012, .45); T = lambda a, b, r=1: fade(part_(BU, 1, a, b, 55, 9000, r), .006, .5); edge = lambda i, a, L, r=1: cut(BU, i, a, a+.06, L, 45, 7500, r, rel=14, o=L*.7)
    return [add((W(5.14), 0, 0), (edge(4, 6.21, .20), 0, -3)), add((T(1.16, 2.53), 0, 0), (edge(2, .47, .10), 0, -9), (edge(4, 6.21, .16, .85), .004, -5)),
            add((W(5.18, .86), 0, 0), (T(1.34, 2.40, .94), .05, -5), (edge(4, 6.21, .18, .92), 0, -4)), add((T(1.22, 2.53, .88), 0, 0), (W(5.28, 1.05), .08, -5), (edge(4, 6.21, .20, .78), 0, -3))]
def dig(): return [fade(part_(SA, i, a, b, 90, 4200, r, 5, 0, -5), .15, .3) for i, a, b, r in ((1, 16.84, 18.05, .9), (1, 21.95, 22.64, .8), (2, 3.95, 4.73, .8))]
def close(): return [fade(part_(BU, i, a, b, 200, 7000, r, 4, 0, -4), .05, .3) for i, a, b, r in ((3, 5.62, 6.47, 1), (1, 1.72, 2.45, 1), (3, 5.75, 6.47, .88))]
# ---- eight feet: never eight clicks. Small groups, each another length, some only a foot or two
def wade(): return [fade(part_(FE, i, a, b, 260, 9500, r, 10, 0, -3), .012, min(.14, (b-a)*.5)) for i, a, b, r in ((1, 5.38, 5.60, 1), (1, 5.89, 6.12, .94), (1, 6.02, 6.26, 1), (1, 6.70, 7.10, 1), (1, 8.03, 8.34, .92), (1, 8.53, 8.86, 1), (1, 9.70, 9.86, 1), (1, 10.05, 10.27, .95), (1, 11.41, 11.74, 1), (1, 12.02, 12.40, .9), (1, 14.10, 14.41, 1), (2, .95, 1.10, .95), (2, 1.28, 1.60, .9), (2, 2.86, 3.35, 1))]
def rush(): return [fade(part_(FE, 2, a, b, 260, 9000, r, 8, 0, -4), .05, .2) for a, b, r in ((5.30, 5.95, .95), (6.95, 7.55, .95), (2.05, 2.57, .9))]      # several of its feet together, when it runs
def shell(): return [fade(part_(PE, i, a, b, 200, 9000, r, 8, 7, t), .004, min(.10, (b-a)*.55)) for i, a, b, r, t in ((1, 38.79, 38.96, .9, 0), (2, 25.38, 25.62, .8, -7), (2, 25.58, 25.86, .8, -7), (2, 25.84, 26.14, .76, -7), (4, 2.505, 2.62, .78, -5), (3, 15.78, 16.02, .88, -3), (3, 16.02, 16.24, .88, -3))]
# ---- the two claws meet: one dry contact of a real crab's leg, the other claw a moment later, and under both a low dull knock
def clap():
    A = (.76, 3.57, 8.925, 9.10, 3.93, .985); o = []
    low = lambda k: knock(*((CL, 4, 7.12, 7.16, .09, 50, 900, .8), (CL, 2, .70, .74, .11, 60, 900, .9))[k % 2])
    for k, t in enumerate(A): o.append(add((knock(CL, 1, t-.02, t+.02, .075, 180, 9000, .86, 4), 0, 0), (knock(CL, 1, A[(k+2) % 6]-.02, A[(k+2) % 6]+.02, .06, 200, 9000, .95, 4), .017+.004*(k % 3), -5), (low(k), .001, -1)))
    return o
def joint(): return [fade(shape(part_(JO, 2, a, b, 300, 8000, .8, 8, 0, -4), [(0, -9), (.45, -1), (.625, 0)]), .03, .05) for a, b in ((2.94, 3.44), (4.85, 5.35), (7.67, 8.17), (10.39, 10.89), (12.82, 13.32))]
def air(): return [fade(part_(AI, 1, a, b, 90, 8000, 1.1), .045, .09) for a, b in ((1.985, 2.20), (8.20, 8.44), (10.475, 10.70))]      # loudest about .1 s in
# ---- a blade on a thick small shell: the rind that gives a little, a short dry crack on it
def hit():
    B = (6.855, 7.61, 54.87, 7.235, 6.855, 7.61); C = (4.92, 5.25, 4.14, 6.40, 4.46, 4.14); return [add((knock(HI, 1, b-.02, b+.025, .062 if b == 7.235 else .12, 55, 6500, r, 6), 0, 0), (knock(HI, 2, c-.03, c+.03, .05, 500, 7500, .9, 4), .001, -6)) for b, c, r in zip(B, C, (1, 1, .94, .96, .88, .9))]
def breaks():    # dull and wet; the small pieces after it
    S = lambda a, b, r=1: fade(part_(BR, 1, a, b, 60, 7000, r, 5, 0, -3), .004, .16); M = lambda r=1: knock(BR, 2, 19.68, 19.73, .2, 45, 6500, r); E = lambda a, b: fade(part_(BR, 3, a, b, 300, 8000, .8, 0, 0, -6), .02, .2)
    return [add((M(.9), 0, 0), (S(8.47, 8.86), .012, -2), (E(10.95, 11.45), .16, -14)), add((S(8.49, 8.86, .88), 0, 0), (fade(part_(BR, 4, .96, 1.65, 50, 3500, .95), .003, .3), .004, -2), (E(11.30, 11.71), .2, -14)), add((M(.78), 0, 0), (fade(part_(BR, 4, 1.30, 1.65, 50, 3500, .9), .003, .2), .02, -3), (S(8.50, 8.80, .8), .03, -5))]
def falls():     # one landing: the weight, and the wet slap of it in the same moment. Never a second bounce
    B = lambda r: fade(shape(part_(FA, 1, .375, .95, 40, 4500, r), [(0, 0), (.12, -1), (.2, -8), (.45, -18)]), .006, .2); S = lambda r: fade(part_(FA, 2, 2.855, 3.20, 120, 8000, r, 8), .002, .2)
    return [add((B(1), 0, 0), (S(.9), .03, -2)), add((B(.9), 0, 0), (S(.8), .035, -3)), add((fade(part_(FA, 4, 1.83, 2.02, 45, 1500, .95), .003, .1), 0, 0), (S(.85), .004, -1), (B(1.08), .01, -5))]
def froth(): return [fade(part_(FR, 1, a, b, 450, 9000, 1, 6, 0, -3), .25, .4) for a, b in ((14.53, 15.60), (15.45, 16.60), (16.40, 17.53))]
LIST = {'suck': (suck, -14), 'burst': (burst, -9), 'dig': (dig, -22), 'close': (close, -22), 'wade': (wade, -22), 'rush': (rush, -21), 'shell': (shell, -22), 'clap': (clap, -12), 'joint': (joint, -17), 'air': (air, -18), 'hit': (hit, -14), 'break': (breaks, -12), 'fall': (falls, -13), 'froth': (froth, -30)}
if __name__ == '__main__':
    ask = sys.argv[2:]; USED.clear()
    for n, (f, loud) in LIST.items():
        if ask and n not in ask: continue
        for p in glob.glob(f'{SND}/fight/shore/fc-{n}[0-9]*.wav'): os.remove(p)
        L = f(); T = [wav(x, f'fight/shore/fc-{n}{i}', loud) for i, x in enumerate(L)]; print(f' \'fc-{n}\':{len(L)},   {min(T):.2f}-{max(T):.2f} s')
    if not ask: used('fordcrabs')
