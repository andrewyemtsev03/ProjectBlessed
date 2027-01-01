"""THE TUSK HOGS: python -I hogs.py <folder of the downloads>   ->  game/vista/snd/fight/shore/hog-<what>N.wav (js/hog-own-snd.js: LIST)
   The listener's picks (2027-01-02): more rooting and breathing than grunting; the warning always begins the same; every squeal is cut off before it climbs; hooves are single contacts, so that nothing of the horse's gait is left; two that meet are ONE immense collision."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from knife import *
F, Q, S, ST, M, K = 'hog-feeding', 'hog-snort', 'hog-squeal', 'hog-hooves-stone', 'hog-hooves-mud', 'hog-collide'
# how loud each set is: that of the borrowed animal it takes the place of, as hog-snd.js plays that one
def grunt():     # 09: the low ones, one by one
    return [fade(band(quiet(seg(F, 9, a, b)), 60, 6500), .008, .06) for a, b in ((.72, 1.02), (1.23, 1.56), (3.25, 3.52), (3.96, 4.27), (4.94, 5.30), (11.58, 11.78), (12.58, 12.90), (14.66, 15.0), (15.36, 15.68))]
def breath():    # 01: a low start and the long breath out behind it; and the breath alone. 09: sniffs
    o = [fade(shape(band(quiet(seg(F, 1, a, b), 8), 70, 7000), [(0, -3), (.16, -3), (.24, 0)]), .02, .09) for a, b in ((40.98, 41.50), (43.30, 43.86), (44.85, 45.23), (46.0, 46.46))]
    o += [fade(band(quiet(seg(F, 1, a, b), 8), 90, 7000), .05, .12) for a, b in ((41.16, 41.50), (43.47, 43.86))]
    return o+[fade(band(quiet(seg(F, 9, a, b), 8), 120, 8000), .03, .06) for a, b in ((.28, .52), (1.78, 2.06), (4.42, 4.78))]
def snort():     # 07 to .40, gone before the throat finds its note; far under it the sniffing warthog, another bit of it each time. The first .2 s are the same in all three
    o = []
    for g, r in ((0, 1.), (-2, 1.03), (2, .97)):
        x = shape(fade(seg(Q, 7, .02, .40), .003, .12), [(0, 0), (.16, 0), (.30, -5), (.38, -16)]); w = speed(seg(Q, 4, .35, .70), r); w = shape(fade(w, .02, .08), [(0, -8), (.1, -3), (.35, g)]); y = add((band(x, 70, 9000), 0, 0), (band(w, 300, 9000), .03, -15)); o.append(y)
    return o
def squeal():    # 08, and two of them a little lower: a wild hog is no farm pig
    return [fade(band(speed(seg(S, 8, a, b), r), 150, 8000), .006, .035) for a, b, r in ((.84, 1.10, .92), (2.80, 3.10, .90), (2.94, 3.14, .95), (.90, 1.12, .84), (2.80, 2.99, .86), (3.37, 3.50, .88))]      # the one out of the reserve 05 is gone: it answered through its nose (the listener, 2027-01-02)
def die():       # the last one is long, breaks off, and the breath goes out
    return [add((fade(shape(band(speed(seg(S, 8, a, a+.34), r), 120, 7000), [(0, -2), (.1, 0), (.34, -3)]), .006, .03), 0, 0), (fade(band(speed(seg(F, 1, *b), q), 60, 5000), .05, .25), .30/r, -9)) for a, r, b, q in ((2.79, .74, (43.45, 43.86), .7), (.83, .70, (41.14, 41.52), .66), (2.72, .68, (44.97, 45.23), .6))]
def one(s, i, t, L, r, lo, hi, over=7, out=.03): """one hoof comes down: from its first contact on"""; x = speed(seg(s, i, t-.006, t+L*r), r); return fade(soft(band(quiet(np.pad(x, 2000), 16)[2000:-2000], lo, hi), over), .0015, out)
def stone():     # 02: single contacts, without the second clack of the iron; shorter and lighter than the horse they are of
    return [one(ST, 2, t, L, r, 130, 5200, 9) for t, L, r in ((4.865, .060, 1.22), (5.275, .055, 1.26), (5.705, .055, 1.2), (6.505, .055, 1.24), (6.845, .030, 1.18), (7.31, .045, 1.25), (10.43, .050, 1.2), (11.69, .045, 1.24), (12.505, .035, 1.16))]
LAND = (34.095, 35.735, 37.42, 38.095, 38.80, 43.05, 43.205, 44.055); DULL = (7.325, 8.405, 8.63, 10.365, 10.955, 11.335, 7.575, 8.735)
def mud():       # 02: the landing and its short wet end, dull; 04 under it, the weight
    return [fade(add((one(M, 2, t, .085, 1.12, 110, 3600, 6, .04), 0, 0), (one(M, 4, d, .09, 1.1, 45, 420, 6, .05), .002, -1)), .0015, .04) for t, d in zip(LAND, DULL)]
def rake(r, t): """02 40.78 to 41.2: the hoof is set, and drawn back once"""; x = speed(seg(M, 2, 40.965, 41.215), r); return add((one(M, 2, 40.79, .07, r, 70, 2600, 6), 0, -4), (fade(shape(band(x, 140, 4600), [(0, -10), (.06, 0), (.13, -1), (.25, -16)]), .012, .09), .035, 0), (one(M, 4, t, .1, .95, 45, 380, 6, .06), 0, -5))
def scrape(): return [rake(.96, 7.325), rake(1.06, 8.63), rake(.88, 10.365)]
def skid():      # all four brake: four landings that run into one another, and what they push before them
    return [add(*[(one(M, 2, LAND[(i*3+j) % 8], .1, .95, 90, 3200, 6, .05), (0, .05, .085, .15)[j], (-2, 0, -1, -5)[j]) for j in range(4)], (fade(shape(band(speed(seg(M, 2, 40.965, 41.215), q), 110, 3800), [(0, -6), (.05, 0), (.36, -14)]), .01, .12), .04, 1), (one(M, 4, DULL[i], .14, .8, 40, 360, 6, .08), 0, -1)) for i, q in ((0, .70), (1, .76))]
def brake():     # the same on stone: hooves that slip, short, and nothing that rings
    return [add(*[(one(ST, 2, (4.865, 5.275, 6.505, 11.69, 7.31)[(i+j) % 5], .05, 1.15, 120, 4600, 8), (0, .045, .10, .17)[j], (-1, 0, -2, -5)[j]) for j in range(4)], (fade(shape(band(speed(seg(M, 2, 40.965, 41.215), .85), 500, 4200), [(0, -6), (.05, 0), (.28, -14)]), .01, .1), .03, -5)) for i in (0, 2)]
# ONE BLOW: the goats' skulls, and both bodies within .03 s of it. 06 stands under it without anything loose
def knock(r, hi=7000, end=.20): x = speed(seg(K, 1, .068, .068+end*r), r); return fade(shape(soft(band(x, 90, hi), 11), [(0, 0), (.09, -3), (.2, -14)]), .0012, .08)
def body(i, r=1.): a, b = ((3.088, 3.235), (8.935, 9.20), (3.088, 3.235))[i]; return fade(shape(band(speed(seg(K, 5, a, b), r), 38, 1900), [(0, 0), (.10, -2), (.3, -14)]), .002, .10)
def mass(r=1.): return fade(shape(band(speed(seg(K, 6, .405, .85), r), 32, 700), [(0, 0), (.11, -2), (.17, -13), (.45, -24)]), .002, .2)      # its second bump is let down: one blow
def clash(): return [add((knock(r), 0, 1), (body(i, q), d, 1), (mass(m), d+.004, 3)) for r, i, q, d, m in ((.82, 1, .84, .012, .80), (.76, 0, .78, .016, .74), (.88, 1, .74, .010, .70))]
def crash(): return [add((knock(r, 9000, .16), 0, 4), (body(i, .9), .010, -1), (mass(m), .012, 2)) for r, i, m in ((.95, 0, .86), (.88, 1, .8))]      # into stone: the skull alone, harder
def fall(): return [add((body(i, q), 0, 0), (mass(m), .01, 0), (one(M, 2, LAND[i+3], .1, .9, 90, 2200, 6, .05), .03, -9)) for i, q, m in ((1, .9, .92), (0, .84, .86), (1, .8, .8))]
def dazed():     # the third is gone before the two bubbles at its end (.54 and .60 s)
    o = [fade(shape(band(speed(seg(F, 1, a, b), r), 60, 4200), [(0, -6), (.25, 0), (.5, -2), (.8, -10)]), .05, .25) for a, b, r in ((43.32, 43.86, .68), (41.0, 41.52, .64), (46.02, 46.46, .62))]; o[2] = fade(o[2][:int(.555*SR)], .001, .2); return o
LIST = dict(grunt=(grunt, -20.5), breath=(breath, -27), snort=(snort, -15.5), squeal=(squeal, -16), die=(die, -15.5), stone=(stone, -25.8), mud=(mud, -25.8), scrape=(scrape, -16.5), skid=(skid, -18.5), brake=(brake, -18.5), clash=(clash, -7.9), crash=(crash, -8.5), fall=(fall, -14), dazed=(dazed, -20.5))
if __name__ == '__main__':
    for n, (f, loud) in LIST.items():
        for p in glob.glob(f'{SND}/fight/shore/hog-{n}[0-9].wav'): os.remove(p)
        L = f(); T = [wav(x, f'fight/shore/hog-{n}{i}', loud) for i, x in enumerate(L)]; print(f' \'hog-{n}\':{len(L)},   {min(T):.2f}-{max(T):.2f} s')
    used('hogs')
