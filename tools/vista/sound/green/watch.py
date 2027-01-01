"""THE WATCH: python watch.py <folder of the downloads>   ->  game/vista/snd/fight/shore/hl-<what>N.wav (the Haulers, js/hauler-own-snd.js), rm-<what>N.wav (the Rope men, js/ropeman-own-snd.js)
   The listener's picks (2027-01-02, design/SOUND-REVIEW.md: Her picks for the Watch). No take serves both kinds. No voice, and no breath in; nothing that holds a note; what belongs on a frame begins with its front."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from knife import *
def env(x, lo=150, w=.003): return 10*np.log10(u(band(x, lo)**2, int(w*SR))+1e-12)
def front(s, i, a, b, rel=18, lo=150, pre=.003):
    """where the first sound between a and b begins"""
    e = env(seg(s, i, a, b), lo); return a+max(0, int(np.argmax(e > e.max()-rel))/SR-pre)
def hits(s, i, a, b, gap, lo=150, w=.006, least=14):
    """every contact between a and b, at its loudest"""
    e = env(seg(s, i, a, b), lo, w); p, _ = signal.find_peaks(e, height=e.max()-least, distance=int(gap*SR)); return [a+q/SR for q in p]
def cut(s, i, a, b, L, lo, hi, r=1, rel=18, o=.05, db_=0, clean=0):
    """from the front of what lies between a and b, for L seconds"""
    t = front(s, i, a, b, rel); x = seg(s, i, t, t+L*r, .1); x = quiet(x, clean) if clean else x; x = x[int(min(t, .1)*SR):][:int(L*r*SR)] if t < .1 else x[int(.1*SR):-int(.1*SR)]; x = fade(speed(band(x, lo, hi), r), .0015, o); return x*lin(db_)
def foot(s, i, p, L, lo, hi, r=1, o=.06): """one contact that is loudest at p"""; t = front(s, i, p-.035, p+.012, 9, pre=.004); x = speed(band(quiet(seg(s, i, t-.1, t+L*r, 0), 14), lo, hi), r)[int(.1*SR/r):]; e = 10*np.log10(u(x**2, 144)+1e-12)[:int(.05*SR)]; return fade(x[max(0, int(np.argmax(e > e.max()-9))-96):], .0015, o)
def plain(L):
    """one contact and no second one behind it, no long scrape"""
    o = []
    for x in L: e = 10*np.log10(u(x**2, 480)+1e-9); o.append(e[int(.035*SR):].max()-e[:int(.03*SR)].max())
    return [L[k] for k in sorted(range(len(L)), key=lambda k: o[k])]
def spread(L, n): return [L[int(round(k))] for k in np.linspace(0, len(L)-1, n)]
# ---------------- THE ROPE MEN: lean, light, and everything about them is thin
G, H_, D, T, V, W, B = 'rope-sling', 'rope-stone-hit', 'rope-hook-drag', 'rope-cord-tight', 'rope-shove', 'rope-steps', 'rope-man-falls'
def turn(P, before, after): return [fade(band(seg(G, 1, p-before, p+after), 130, 9000), before*.7, after*.75) for p in P]      # one crossing each, loudest `before` seconds in
def slow(): return turn(spread(hits(G, 1, .12, 3.0, .24, 300, .02), 6), .10, .14)
def quick(): return turn(spread(hits(G, 1, 5.1, 9.75, .13, 300, .02), 8), .075, .085)
def loose(): return [fade(band(seg(G, 5, a, b), 110, 9500), .02, .09) for a, b in ((.02, .30), (2.07, 2.38), (3.99, 4.27))]
def strike(hi=12000, L=.05): return cut(H_, 3, .17, .30, L, 300, hi, o=.02)
def stone():     # beside him: one blow on the ground, and its own small jumps
    a, b, c = cut(H_, 1, 22.9, 23.7, .50, 160, 12000, o=.12), cut(H_, 1, 24.6, 25.2, .52, 160, 12000, o=.12), cut(H_, 6, 20.15, 20.95, .46, 160, 11000, o=.12); return [a, b, c, strike(L=.07), add((strike(), 0, 0), (cut(H_, 1, 24.80, 25.2, .34, 200, 11000, o=.10), .15, -11)), cut(H_, 1, 22.9, 23.7, .50, 160, 12000, .9, o=.12)]
def struck():    # in him: dull; the hard front of the clean strike lies over its first .035 s, 10 dB down
    return [add((fade(shape(band(cut(H_, 8, a, b, .24, 60, 5200, r, o=.10), 0, 3600), [(0, 0), (.10, -2), (.22, -10)]), .001, .08), 0, 0), (strike(8000, .035), 0, -10)) for a, b, r in ((10.72, 10.98, 1), (11.99, 12.25, .94), (13.15, 13.4, 1.05))]
def small(a, b): return band(seg(D, 2, a, b), 560, 7500, 4)+.03*band(seg(D, 2, a, b), 220, 560)
def drag():      # a small hook: the rolling under it is taken out. Two of them begin in the middle of a stroke, so the hook catches there first
    o = []
    for i, (a, b) in enumerate(((.52, 1.45), (2.1, 3.15), (4.4, 5.45))):
        x = fade(small(a, b), (.10, .03, .03)[i], .22); o.append(x if i == 0 else add((x, .01, 0), (cut(D, 3, .1, .35, .09, 400, 8000, o=.05), 0, -5)))
    return o
def back(): return [fade(small(a, b), .012, .13) for a, b in ((5.79, 6.25), (6.7, 7.15))]
def cord(): return [fade(band(quiet(seg(T, 3, a-.3, b+.3), 20)[int(.3*SR):-int(.3*SR)], 240, 2600), .03, .18) for a, b in ((3.55, 4.05), (5.20, 5.66), (7.50, 7.98))]      # it runs out through his hand
def jerk(): return [cut(T, 2, a, b, .20, 100, 6500, r, o=.10) for a, b, r in ((4.30, 4.52, 1), (6.77, 7.0, 1), (4.30, 4.52, 1.1))]
def creak(): return [fade(band(seg(s, i, a, b), 250, 3600), .006, .07) for s, i, a, b in ((T, 4, .25, .65), (T, 4, .97, 1.25), (T, 6, .25, .65), ('works-rope', 3, .98, 1.44), ('works-rope', 5, .87, 1.08))]
def shove():     # two hands at once: two of the contacts .004 s apart, the slap of the fingers 4 dB down, his weight under them
    P = ((5.52, 5.85), (8.23, 8.56), (10.5, 10.85), (12.48, 12.85)); hand = lambda k: (lambda x: band(x, 0, 1400)+lin(-4)*(x-band(x, 0, 1400)))(cut(V, 1, *P[k], .17, 70, 7000, o=.09))
    return [add((hand(a), 0, 0), (hand(b), .004, -2), (cut(V, 2, 6.78, 7.12, .22, 45, 900, r, o=.10), .002, -8)) for a, b, r in ((0, 3, 1), (1, 2, .95), (3, 1, 1.05))]
def puff(s, i, t, L, lo, hi, r=1): """one breath out, from where it begins"""; a = front(s, i, t, t+.5, 13, 300, .012); x = seg(s, i, a-.2, a+L*r, 0); return fade(shape(speed(band(quiet(x, 10), lo, hi), r)[int(.2*SR/r):], [(0, 0), (L*.5, 0), (L, -8)]), .018, L*.45)
def effort(): return [puff(V, 4, t, L, 220, 7000) for t, L in ((.40, .40), (2.33, .36), (4.52, .42), (6.67, .34), (8.78, .40), (10.90, .38))]
def step(n, hi, lo=80): L = hits(W, 3, 5.0, 8.1, .2)+hits(W, 3, 10.0, 13.7, .2)+hits(W, 3, 15.5, 20.5, .2); return plain([foot(W, 3, p, .15, lo, hi) for p in L])[:n]      # the cleanest of them
def scuff(): return [fade(band(quiet(seg(W, 1, a, b), 8), 500, 9000), .02, .035) for a, b in ((.57, .66), (.72, .81), (2.51, 2.60), (14.64, 14.73), (14.78, 14.87))]      # the sole is drawn back, before it is set down
def fall():      # the body without the wooden ring behind it, the cord on it, then one little heap of stones
    o = []
    for (a, b), (ci, q), r, d in zip(((14.1, 14.85), (17.20, 17.8), (19.4, 20.0)), ((4, .06), (5, .05), (4, .06)), (1, 1, .95), (.27, 0, .33)):
        x = cut(B, 1, a, b, .19, 45, 3000, r, rel=12, o=.09); L = [(x, 0, 0), (cut(B, ci, q, .32, .26, 300, 8000, o=.16), .018, -8)]; o.append(add(*L, (cut(B, 3, 21.22, 21.7, .22, 220, 8000, .9 if d < .3 else 1.06, o=.12), d, -9)) if d else add(*L))      # the second one without stones
    return o
# ---------------- THE HAULERS: bent, heavy, two with one rope
N, S, R, C, P, X, K, F, Y = 'hauler-breath', 'hauler-stamp', 'hauler-rope-tight', 'hauler-cord-on-stone', 'hauler-steps', 'hauler-rope-cut', 'hauler-shoulder', 'hauler-fall', 'hauler-leaves'
def breath(): return [puff(N, 3, t-.16, .34+.03*(i % 3), 260, 6500, (.93, 1.05)[i % 2]) for i, t in enumerate((.28, 1.55, 2.85, 4.16, 5.45, 6.79, 8.14, 9.58, 11.0, 12.36))]      # even ones are the one man, odd ones the other
def driven(): return [puff(N, 7, t-.20, L, 200, 6500) for t, L in ((.97, .42), (3.62, .40), (5.12, .40), (7.61, .36), (9.20, .42))]
def stamp():     # the heel on its frame and the weight under it: one blow, for both of them
    return [add((fade(shape(cut(S, 6, a, b, .22, 50, 5500, rel=14), [(0, 0), (.09, -3), (.13, -12), (.22, -20)]), .001, .08), 0, 0), (fade(shape(cut(S, 2, c, d, .30, 34, 700), [(0, 0), (.3, -8)]), .001, .12), 0, -6)) for a, b, c, d in ((2.74, 3.05, .46, .8), (4.45, 4.75, 3.0, 3.35), (6.73, 7.05, 7.74, 8.05))]
def load(): return [fade(band(speed(seg(R, 7, a, b), .86), 150, 6000), .03, .20) for a, b in ((8.55, 9.15), (10.25, 10.85), (11.5, 12.15))]      # fibres under load
def tight():     # the whole bundle takes the weight at once
    L = load(); return [add((cut(R, 1, a, b, .22, 50, 6000, r, o=.12), 0, 0), (L[k], .045, -9)) for a, b, r, k in ((9.30, 9.55, .84, 0), (12.28, 12.55, .88, 2), (9.30, 9.55, .92, 1))]
def strain(): return [fade(band(speed(seg(R, 4, a, b), .84), 180, 3600), .04, .14) for a, b in ((9.90, 10.35), (12.55, 12.95), (12.75, 13.15))]
def along(): return [fade(band(quiet(seg(C, 1, a-.3, b+.3), 20)[int(.3*SR):-int(.3*SR)], 300, 6000), .07, .25) for a, b in ((2.4, 3.15), (4.8, 5.55), (8.1, 8.8), (20.1, 20.8))]
def coil(): return [fade(band(seg(C, 3, a, b), 200, 6000), .05, .07) for a, b in ((.67, .84), (1.67, 1.90))]
def bare(n, hard):   # bare soles, round; on stone with their weight under them
    L = spread(hits(P, 1, 2.5, 6.9, .2)+hits(P, 1, 9.4, 14.5, .2), n); M = hits(S, 5, .15, 3.7, .22); o = []
    for i, p in enumerate(L):
        x = foot(P, 1, p, .17, 60, 4200 if hard else 1500); m = M[i % len(M)]; q = fade(band(seg(S, 5, m-.006, m+.13), 42, 420), .004, .07); o.append(add((x, 0, 0), (q, .001, -11 if hard else -6)))
    return o
def rope_cut(): return [add((cut(X, 1, 0, .1, .18, 90, 14000, r, o=.10), 0, 0), (fade(band(seg(X, 4, a, .62), 300, 10000), .01, .16), .012, -7), (cut(X, 2, 2.72, 3.12, .30, 110, 2600, q, o=.18), .016, -17)) for r, a, q in ((1, .20, .9), (.92, .26, 1), (1.06, .17, .84))]      # the blade cuts once
def shoulder(): return [add((cut(K, 1, a, b, .30, 45, 4200, o=.14), 0, 0), (cut(K, 3, 30.24, 30.5, .16, 36, 900, q, o=.09), .003, -8)) for a, b, q in ((.26, .65, .9), (9.55, 9.95, 1), (11.5, 11.9, .84))]
def leaf(): return [fade(soft(band(seg(Y, 2, a, b), 400, 8000), 7), i, .12) for a, b, i in ((28.82, 29.14, .04), (30.17, 30.45, .04), (31.38, 31.92, .06), (32.05, 32.40, .03))]
def down():      # 0-5 on stone, one man has the even ones, the other the odd ones; 6 is earth. No clear knocks behind it, and the dry skirt very quiet
    f = lambda i, a, b, L, r=1: shape(cut(F, i, a, b, L, 38, 2600, r, rel=12, o=.16), [(0, 0), (.14, 0), (.22, -7), (L, -16)]); under = lambda k: fade(band(seg(Y, 1, 19+k*.45, 19.5+k*.45), 900, 8000), .05, .3)
    B_ = [f(1, 14.85, 15.55, .40), f(1, 16.93, 17.58, .42), f(5, 1.52, 2.2, .46), f(5, 12.56, 12.9, .34, .92), f(1, 19.3, 20.0, .42, .92), f(1, 21.45, 22.15, .42, .95), fade(shape(band(seg(F, 6, .405, .95), 36, 2200), [(0, 0), (.3, -2), (.5, -12)]), .006, .2)]; return [add((x, 0, 0), (under(k % 6), .03, -17)) for k, x in enumerate(B_)]
# how loud each set is: that of the borrowed sound it takes the place of
LIST = {'rm-slow': (slow, -18), 'rm-quick': (quick, -17), 'rm-loose': (loose, -15.4), 'rm-stone': (stone, -14.5), 'rm-hit': (struck, -12), 'rm-drag': (drag, -18), 'rm-back': (back, -18), 'rm-cord': (cord, -20), 'rm-jerk': (jerk, -14.5), 'rm-creak': (creak, -22), 'rm-shove': (shove, -12.5), 'rm-effort': (effort, -21), 'rm-step': (lambda: step(12, 6500), -19), 'rm-soft': (lambda: step(8, 1700, 60), -20), 'rm-scuff': (scuff, -26), 'rm-fall': (fall, -14.5),
 'hl-breath': (breath, -22), 'hl-driven': (driven, -21), 'hl-stamp': (stamp, -11), 'hl-tight': (tight, -11.5), 'hl-strain': (strain, -24), 'hl-along': (along, -22), 'hl-coil': (coil, -22), 'hl-step': (lambda: bare(12, True), -17), 'hl-soft': (lambda: bare(8, False), -18), 'hl-cut': (rope_cut, -12), 'hl-shoulder': (shoulder, -11.5), 'hl-leaf': (leaf, -20), 'hl-down': (down, -14)}
if __name__ == '__main__':
    for who, name in (('rm', 'ropemen'), ('hl', 'haulers')):
        USED.clear()
        for n, (f, loud) in LIST.items():
            if n[:2] != who: continue
            for p in glob.glob(f'{SND}/fight/shore/{n}[0-9]*.wav'): os.remove(p)
            L = f(); Z = [wav(x, f'fight/shore/{n}{i}', loud) for i, x in enumerate(L)]; print(f' \'{n}\':{len(L)},   {min(Z):.2f}-{max(Z):.2f} s')
        used(name)
