"""THE FORD CRABS: python crabs.py <folder of the downloads> [what ..]   ->  game/vista/snd/fight/shore/fc-<what>N.wav (js/fordcrab-own-snd.js: LIST)
   The listener's sixth round (2027-01-02, design/SOUND-REVIEW.md). No voice. What is kept for the Hermit: of crab-shell-hit the heavy blows 01 11.43, 55.52, 56.75 and the shortest cracks 02 9.79; crab-claws-air 02; crab-feet-in-water 04 and 05; shell-joints 02 from 15.22 on and 03.
   The melon at 19.64 (crab-shell-breaks 02, the same seconds as crab-shell-hit 04) is used once: here, where the shell breaks."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from watch import *
SA, BU, PE, CL, HI, BR, AI, FE, FA, JO, SG = 'crab-sand-sucks', 'crab-bursts-up', 'crab-shell-on-pebbles', 'crab-claws-meet', 'crab-shell-hit', 'crab-shell-breaks', 'crab-claws-air', 'crab-feet-in-water', 'crab-falls-on-its-back', 'shell-joints', 'crab-sand-again'
def part_(s, i, a, b, lo, hi, r=1, much=0, line=0, top=0):
    p = min(a, .35); x = seg(s, i, a-p, b); x = quiet(x, much) if much else x; x = flat(x, line, 260) if line else x; x = band(x, lo, hi); x = shelf(x, 4200, top) if top else x; return speed(x, r)[int(p*SR/r):]
def knock(s, i, a, b, L, lo, hi, r=1, line=5, o=None): """one contact, from its front, for L seconds"""; return fade(flat(cut(s, i, a, b, L, lo, hi, r, rel=16, o=.004), line, 300), .0008, o or L*.7)
# ---- the warning out of the sand: .9 s. Grains that move deep down, then something broad and flat that the sand does not let go; the strongest pull right before it is out, and there it ends (js: untell)
def ends(x, T=.9): n = int(T*SR); return fade(x[-n:] if len(x) >= n else np.pad(x, (n-len(x), 0)), .05, .035)
# Second time (her verdict: a gurgle in a cavity, a rounded woop before the splash, the bubble gives away the bucket). Of the thing under water only its low beginning is left and its last tenth of a second; between them broad wet sand that shifts under pressure, drawn out to half its speed and so ever coarser, pressed into one rise
def rise(x, P, sec=.07, much=.8):
    """its slow swells are taken out and one rise put in their place; the grains, which are quicker, stay"""
    n = int(sec*SR); e = np.sqrt(np.maximum(u(x**2, n, mode='nearest'), 1e-12)); q, g = zip(*P); w = lin(np.interp(np.arange(len(x))/SR, q, g)); return x*w*u((e.max()/np.maximum(e, .03*e.max()))**much, n//2, mode='nearest')
def coarse(x, a, b, w=.004):
    """the grains stand further out of what lies between them, by a at its beginning and by b at its end"""
    e = np.sqrt(np.maximum(u(x**2, int(w*SR), mode='nearest'), 1e-12)); m = np.sqrt(np.maximum(u(x**2, int(.06*SR), mode='nearest'), 1e-12)); return x*u(np.clip(e/m, .15, 3)**np.linspace(a, b, len(x)), 48, mode='nearest')
def suck():
    low = lambda a, b, r: even(band(part_(SA, 1, a, b, 55, 300, r), 0, 340), .12, .8); o = []      # never from 17.32 or 21.95: plops lie there; and nothing above 300 Hz: near 600 the bubbles begin
    for (a, q), (s, i, c, d), (e, f), (g, h), (j, k, l, m, v) in zip(((17.38, 1), (17.42, .84), (17.46, .92), (17.38, .88)), ((SA, 4, 16.25, 17.15), (SG, 2, 3.05, 3.95), (SG, 2, 7.36, 8.30), (SA, 4, 14.75, 15.60)),
            ((3.158, 3.40), (7.92, 8.165), (3.158, 3.36), (7.96, 8.165)), ((2.40, 2.62), (6.54, 6.82), (9.49, 9.72), (7.67, 7.94)), ((SA, 1, 17.58, 17.70, 1), (SA, 4, 22.44, 22.53, .8), (SA, 1, 17.59, 17.70, .9), (SA, 4, 22.45, 22.55, .88))):
        bed = low(a, 18.34, q)[:int(.9*SR)]; fine = part_(s, i, c, d, 260, 5200, .9, 0, 5, -4)[:int(.9*SR)]; one = part_(SG, 1, e, f, 170, 9000, .5, 0, 5, -3); two = part_(SA, 3, g, h, 200, 9000, .5, 0, 5, -6); end = part_(j, k, l, m, 110, 3400, v, 0, 5, -5); T1, T2, T3 = len(one)/SR, len(two)/SR, len(end)/SR
        sand = add((fade(fine, .1, .1), 0, -4), (fade(one, .14, .18), .70-T1, -3), (fade(shape(two, [(0, -4), (T2, 0)]), .18, .03), .9-T2, 0))[:int(.9*SR)]; sand = coarse(rise(np.pad(sand, (0, int(.9*SR)-len(sand))), [(0, -22), (.25, -14), (.55, -8), (.8, -1), (.9, 0)]), .2, 1.8)
        o.append(ends(add((shape(bed, [(0, -3), (.25, 0), (.5, -5), (.9, -14)]), 0, -11), (sand, 0, 0), (fade(end, .05, .02), .9-T3, -1))))
    return o
# ---- it is out: water and wet sand thrown up at once, and what falls back
def burst():
    W = lambda a, r=1: fade(part_(BU, 3, a, 6.47, 90, 9000, r), .012, .45); T = lambda a, b, r=1: fade(part_(BU, 1, a, b, 55, 9000, r), .006, .5); edge = lambda i, a, L, r=1: cut(BU, i, a, a+.06, L, 45, 7500, r, rel=14, o=L*.7)
    return [add((W(5.14), 0, 0), (edge(4, 6.21, .20), 0, -3)), add((T(1.16, 2.53), 0, 0), (edge(2, .47, .10), 0, -9), (edge(4, 6.21, .16, .85), .004, -5)),
            add((W(5.18, .86), 0, 0), (T(1.34, 2.40, .94), .05, -5), (edge(4, 6.21, .18, .92), 0, -4)), add((T(1.22, 2.53, .88), 0, 0), (W(5.28, 1.05), .08, -5), (edge(4, 6.21, .20, .78), 0, -3))]
def dig(): return [fade(part_(SA, i, a, b, 90, 4200, r, 5, 0, -5), .15, .3) for i, a, b, r in ((2, 3.95, 4.73, .8),)]      # one is left: the other two were a container tipped under water
def close(): return [fade(part_(BU, i, a, b, 200, 7000, r, 4, 0, -4), .05, .3) for i, a, b, r in ((3, 5.62, 6.47, 1), (3, 5.75, 6.47, .88))]
# ---- eight feet: never eight clicks. Small groups, each another length, some only a foot or two
# out: 6.02 (squeak), 9.70 (whistle), 10.05 (yelp), 12.02 (glug), 02 1.28 (hollow plop)
def wade(): return [fade(part_(FE, i, a, b, 260, 9500, r, 10, 0, -3), .012, min(.14, (b-a)*.5)) for i, a, b, r in ((1, 5.38, 5.60, 1), (1, 5.89, 6.12, .94), (1, 6.70, 7.10, 1), (1, 8.03, 8.34, .92), (1, 8.53, 8.86, 1), (1, 11.41, 11.74, 1), (1, 14.10, 14.41, 1), (2, .95, 1.10, .95), (2, 2.86, 3.35, 1))]
def rush(): return [fade(part_(FE, 2, a, b, 260, 9000, r, 8, 0, -4), .05, .2) for a, b, r in ((5.30, 5.95, .95), (6.95, 7.55, .95), (2.05, 2.57, .9))]      # several of its feet together, when it runs
def shell(): return [fade(part_(PE, i, a, b, 200, 9000, r, 8, 7, t), .004, min(.10, (b-a)*.55)) for i, a, b, r, t in ((1, 38.79, 38.96, .9, 0), (2, 25.38, 25.62, .8, -7), (2, 25.58, 25.86, .8, -7), (2, 25.84, 26.14, .76, -7), (4, 2.505, 2.62, .78, -5), (3, 15.78, 16.02, .88, -3), (3, 16.02, 16.24, .88, -3))]
# ---- the two claws meet: ONE hard closure, then nothing. In front only the edge of a real contact (without its rounded body, which was the 'pock'), on the same instant a short dry shell, thick on thick
def clap():
    edge = lambda p, r: knock(CL, 1, p-.02, p+.02, .016, 1300, 12000, r, 4, .011); shell_ = lambda i, p, L, r: fade(shape(cut(HI, i, p-.02, p+.02, L, 420, 7000, r, rel=14, o=L*.6), [(0, 0), (.012, 0), (L, -16)]), .0005, L*.6)
    return [add((flat(shell_(i, p, L, r), 3, 250), 0, 0), (edge(e, q), 0, -5), (knock(CL, 4, 7.12, 7.16, .03, 70, 5000, v, 4, .024), 0, -2)) for i, p, L, r, e, q, v in ((1, 54.87, .060, .80, 3.57, .95, 1), (1, 7.61, .055, .78, 9.10, 1, .9), (1, 6.855, .060, .76, .76, .9, .95), (1, 54.87, .055, .72, 3.93, 1, .86), (1, 7.235, .050, .80, 3.57, 1.06, .9), (1, 7.61, .060, .70, 9.10, .92, 1.05))]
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
LIST = {'suck': (suck, -14), 'burst': (burst, -9), 'dig': (dig, -22), 'close': (close, -22), 'wade': (wade, -22), 'rush': (rush, -21), 'shell': (shell, -22), 'clap': (clap, -12), 'joint': (joint, -19), 'air': (air, -18), 'hit': (hit, -14), 'break': (breaks, -12), 'fall': (falls, -13)}
if __name__ == '__main__':
    ask = sys.argv[2:]; USED.clear()
    for n, (f, loud) in LIST.items():
        if ask and n not in ask: continue
        for p in glob.glob(f'{SND}/fight/shore/fc-{n}[0-9]*.wav'): os.remove(p)
        L = f(); T = [wav(x, f'fight/shore/fc-{n}{i}', loud) for i, x in enumerate(L)]; print(f' \'fc-{n}\':{len(L)},   {min(T):.2f}-{max(T):.2f} s')
    if not ask: used('fordcrabs')
