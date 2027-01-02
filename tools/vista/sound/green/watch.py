"""THE WATCH: python watch.py <folder of the downloads> [ropemen|haulers]   ->  game/vista/snd/fight/shore/hl-<what>N.wav (the Haulers, js/hauler-own-snd.js), rm-<what>N.wav (the Rope men, js/ropeman-own-snd.js)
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
HA, SA, DA, FA = 'rope-hit-again', 'rope-shove-again', 'rope-drag-again', 'rope-soft-again'      # second time: what she sent back
G, H_, D, T, V, W, B = 'rope-sling', 'rope-stone-hit', 'rope-hook-drag', 'rope-cord-tight', 'rope-shove', 'rope-steps', 'rope-man-falls'
def turn(P, before, after): return [fade(band(seg(G, 1, p-before, p+after), 130, 9000), before*.7, after*.75) for p in P]      # one crossing each, loudest `before` seconds in
def slow(): return turn(spread(hits(G, 1, .12, 3.0, .24, 300, .02), 6), .10, .14)
def quick(): return turn(spread(hits(G, 1, 5.1, 9.75, .13, 300, .02), 8), .075, .085)
def away(x, t0, hi, lo):
    """it goes from him: after t0 the top is lost little by little, from hi down to lo, so nothing in it can rise"""
    F = np.geomspace(hi, lo, 6); Y = [band(x, 0, f, 1) for f in F]; n = np.arange(len(x))/SR; q = np.clip((n-t0)/(n[-1]-t0), 0, 1)*5; o = np.zeros(len(x))
    for k in range(6): o += Y[k]*np.clip(1-abs(q-k), 0, 1)
    return o
def loose():     # fourth time. ONE crossing of the quick sling, no more: it comes as the turn before it came, and only its going is drawn out (time, not pitch), until nothing is left. Whatever stood in front of it was an explosion to her, every second pulse a discharge. How much louder it is than the last turn stands in LIST (2.5 dB, as the game plays them)
    P = spread(hits(G, 1, 5.1, 9.75, .13, 300, .02), 8); o = []
    for k, L in ((6, .17), (4, .19), (5, .155)):
        x = band(seg(G, 1, P[k]-.085, P[k]+.085), 190, 9000); y = longer(x, [(0, 0), (.088, .085), (.088+L, .085+.062)]); n = len(y)/SR; e = np.sqrt(u(y**2, 480)); m = np.interp(np.arange(len(y))/SR, [0, .088, .088+L*.35, n], np.array([0, 0, -7, -30])); e0 = e[int(.088*SR)]
        t = np.arange(len(y))/SR > .088; y = np.where(t, y*np.minimum(2.5, e0*lin(m)/np.maximum(e, e0*.02)), y); o.append(fade(away(y, .088, 9000, 1500), .045, .06))
    return o
def strike(hi=12000, L=.05): return cut(H_, 3, .17, .30, L, 300, hi, o=.02)
def stone():     # beside him: one blow on the ground, and its own small jumps
    a, b, c = cut(H_, 1, 22.9, 23.7, .50, 160, 12000, o=.12), cut(H_, 1, 24.6, 25.2, .52, 160, 12000, o=.12), cut(H_, 6, 20.15, 20.95, .46, 160, 11000, o=.12); return [a, b, c, strike(L=.07), add((strike(), 0, 0), (cut(H_, 1, 24.80, 25.2, .34, 200, 11000, o=.10), .15, -11)), cut(H_, 1, 22.9, 23.7, .50, 160, 12000, .9, o=.12)]
def struck():    # in him: small and hard for an instant, then something densely stuffed gives way under it. Nothing in it sounds on
    return [add((fade(shape(cut(HA, 1, a, a+.16, .15, 110, 7000, r, o=.07), [(0, 0), (.03, -1), (.08, -9), (.15, -18)]), .0006, .06), 0, 0), (fade(shape(cut(HA, 2, .15, .40, .17, 45, 520, q, o=.10), [(0, 0), (.06, -1), (.17, -12)]), .003, .09), .004, -3), (strike(5000, .018), 0, -15)) for a, r, q in ((1.35, .96, 1), (3.67, 1.04, .92), (7.0, .92, 1.06))]
def rub(a, b, r=1, lo=260, hi=7500): """small stones drawn over one another: dry, no growl in it"""; return band(quiet(speed(seg(DA, 5, a, b), r), 10), lo, hi)
I_ = 'rope-hook-again'      # iron over dry paving: 01 a crowbar drawn over concrete, 02 a piece of metal scraped over it
def rasp(i, a, b, r=.92, lo=170, hi=5200): """iron with its weight on it: what would ring in it is let down"""; return band(speed(flat(quiet(seg(I_, i, a, b), 8), 4, 300), r), lo, hi)
def home(a, L, lo=200): """how the iron takes hold"""; return cut(I_, 1, a, a+.10, L, lo, 5200, .92, rel=14, o=L*.6)
def drag():      # fourth time. No small stones any more: they were a wet rattle. The dry catch of before, then one long uneven rasp of iron, which catches once on its way
    o = []
    for t, (a, b) in ((1.53, (7.56, 8.42)), (5.45, (14.38, 15.12))):
        x = rasp(1, a, b); n = len(x)/SR; w = np.zeros(len(x)); q = shelf(rasp(2, 6.78, 7.36, .8), 2200, -6); q = q[:len(w)]; w[:len(q)] += fade(q, .05, .3); o.append(add((cut(DA, 5, t, t+.10, .05, 300, 7000, rel=14, o=.04), 0, -2), (fade(shape(x, [(0, -3), (.06, 0), (n*.7, 0), (n, -12)]), .012, .13), .012, 0), (w, .02, -9)))
    return o+[third()]
def third():     # fifth round: the third pull was a door that slams. The crowbar alone: a rough pull, which catches, and comes on with more weight
    x = rasp(1, 7.13, 7.60); c = rasp(1, 13.74, 14.05, lo=340); y = rasp(1, 16.92, 17.40, lo=340); n = len(y)/SR
    return add((fade(shape(x, [(0, -2), (.05, 0), (len(x)/SR, -3)]), .012, .07), 0, 0), (fade(c, .004, .12), len(x)/SR-.07, -2), (fade(shape(y, [(0, -3), (.08, 0), (n*.6, 0), (n, -12)]), .03, .16), len(x)/SR-.02, -1))
def back(): return [fade(shape(rasp(1, a, b, r), [(0, 0), ((b-a)/r*.6, -1), ((b-a)/r, -10)]), .006, .10) for a, b, r in ((5.815, 6.03, .84), (8.385, 8.69, .96))]      # home: it takes hold at once and slides a third of a second
def cord(): return [fade(band(quiet(seg(T, 3, a-.3, b+.3), 20)[int(.3*SR):-int(.3*SR)], 240, 2600), .03, .18) for a, b in ((3.55, 4.05), (5.20, 5.66))]      # it runs out through his hand
def jerk(): return [cut(T, 2, a, b, .20, 100, 6500, r, o=.10) for a, b, r in ((4.30, 4.52, 1), (6.77, 7.0, 1), (4.30, 4.52, 1.1))]
def creak(): return [fade(band(seg(s, i, a, b), 250, 3600), .006, .07) for s, i, a, b in ((T, 4, .25, .65), (T, 6, .25, .65))]
def shove():     # two open hands on thick cloth with something heavy and yielding behind it: one push, no slap. What follows is the cloth that shifts under them
    P = (1.33, 2.38, .29); J = (40.18, 21.0, 24.42); o = []
    for k, r in enumerate((.90, .84, .95)):
        a = cut(SA, 1, P[k], P[k]+.16, .26, 42, 900, r, rel=12, o=.15); b = cut(SA, 1, P[(k+1) % 3], P[(k+1) % 3]+.16, .24, 42, 700, r*.94, rel=12, o=.14); c = fade(soft(cut(SA, 3, .40, .62, .22, 160, 2600, r, rel=14, o=.13), 3), .012, .12)
        d = fade(soft(band(seg(SA, 2, J[k], J[k]+.26), 350, 5500), 4), .05, .16); o.append(add((fade(a, .014, .12), 0, 0), (fade(b, .014, .12), .009, -2), (c, .002, -6), (d, .035, -15)))
    return o
def puff(s, i, t, L, lo, hi, r=1): """one breath out, from where it begins"""; a = front(s, i, t, t+.5, 13, 300, .012); x = seg(s, i, a-.2, a+L*r, 0); return fade(shape(speed(band(quiet(x, 10), lo, hi), r)[int(.2*SR/r):], [(0, 0), (L*.5, 0), (L, -8)]), .018, L*.45)
def effort(): return [puff(V, 4, t, L, 220, 7000) for t, L in ((.40, .40), (2.33, .36), (4.52, .42), (6.67, .34), (8.78, .40), (10.90, .38))]
def step(n, hi, lo=80): L = hits(W, 3, 5.0, 8.1, .2)+hits(W, 3, 10.0, 13.7, .2)+hits(W, 3, 15.5, 20.5, .2); return plain([foot(W, 3, p, .15, lo, hi) for p in L])[:n]      # the cleanest of them
def earth(n): return [fade(x, .004, .07) for x in plain([foot(FA, 1, p, .16, 75, 3400) for p in hits(FA, 1, .6, 10.4, .25, 120, .010, 12)])[:n]]      # a light sole on packed dirt, with the little grit that is under it
def scuff(): return [fade(band(quiet(seg(W, 1, a, b), 8), 500, 9000), .02, .035) for a, b in ((.57, .66), (.72, .81), (2.51, 2.60), (14.64, 14.73), (14.78, 14.87))]      # the sole is drawn back, before it is set down
def fall():      # the body without the wooden ring behind it, the cord on it, then one little heap of stones
    o = []
    for (a, b), (ci, q), r, d in zip(((14.1, 14.85), (17.20, 17.8), (19.4, 20.0)), ((4, .06), (5, .05), (4, .06)), (1, 1, .95), (.27, 0, .33)):      # what knocks after it is 4 dB quieter than at first
        x = cut(B, 1, a, b, .19, 45, 3000, r, rel=12, o=.09); L = [(x, 0, 0), (cut(B, ci, q, .32, .26, 300, 8000, o=.16), .018, -8)]; o.append(add(*L, (cut(B, 3, 21.22, 21.7, .22, 220, 8000, .9 if d < .3 else 1.06, o=.12), d, -13)) if d else add(*L))      # the second one without stones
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
def along(): return [fade(band(quiet(seg(C, 1, a-.3, b+.3), 20)[int(.3*SR):-int(.3*SR)], 300, 6000), .07, .25) for a, b in ((2.4, 3.15), (4.8, 5.55), (20.1, 20.8))]      # not 8.1-8.8: it squeaks
def coil(): return [fade(band(seg(C, 3, a, b), 200, 6000), .05, .07) for a, b in ((.67, .84), (1.67, 1.90))]
def bare(n, hard):   # bare soles, round; on stone with their weight under them
    L = spread(hits(P, 1, 2.5, 6.9, .2)+hits(P, 1, 9.4, 14.5, .2), n); M = hits(S, 5, .15, 3.7, .22); o = []
    for i, p in enumerate(L):
        x = foot(P, 1, p, .17, 60, 4200 if hard else 1500); m = M[i % len(M)]; q = fade(band(seg(S, 5, m-.006, m+.13), 42, 420), .004, .07); o.append(add((x, 0, 0), (q, .001, -11 if hard else -6)))
    return o
def rope_cut(): return [add((cut(X, 1, 0, .1, .18, 90, 14000, r, o=.10), 0, 0), (fade(band(seg(X, 4, a, .62), 300, 10000), .01, .16), .012, -7), (cut(X, 2, 2.72, 3.12, .30, 110, 2600, q, o=.18), .016, -17)) for r, a, q in ((1, .20, .9), (.92, .26, 1), (1.06, .17, .84))]      # the blade cuts once
def shoulder(): return [add((cut(K, 1, a, b, .30, 45, 4200, o=.14), 0, 0), (cut(K, 3, 30.24, 30.5, .16, 36, 900, q, o=.09), .003, -8)) for a, b, q in ((.26, .65, .9), (9.55, 9.95, 1), (11.5, 11.9, .84))]
def leaf(): return [fade(soft(band(seg(Y, 2, a, b), 400, 8000), 7), i, .12) for a, b, i in ((28.82, 29.14, .04), (30.17, 30.45, .04), (31.38, 31.92, .06), (32.05, 32.40, .03))]
def down():      # 0-5 on stone, one man has the even ones, the other the odd ones; 6 is earth. No clear knocks behind it
    f = lambda i, a, b, L, r=1: shape(cut(F, i, a, b, L, 38, 2600, r, rel=12, o=.16), [(0, 0), (.14, 0), (.22, -7), (L, -16)]); B_ = [f(1, 14.85, 15.55, .40), f(1, 16.93, 17.58, .42), f(5, 1.52, 2.2, .46), f(5, 12.56, 12.9, .34, .92), f(1, 19.3, 20.0, .42, .92), f(1, 21.45, 22.15, .42, .95), fade(shape(band(seg(F, 6, .405, .95), 36, 2200), [(0, 0), (.3, -2), (.5, -12)]), .006, .2)]; return B_
def dry(): return [np.pad(fade(band(seg(Y, 1, 19+k*.45, 19.5+k*.45), 900, 8000), .05, .3), (int(.03*SR), 0)) for k in (0, 1, 2, 3, 4, 5, 0)]      # the skirt under each of them, by itself: when two fall together, one of the two rustles less
# how loud each set is: that of the borrowed sound it takes the place of
LIST = {'rm-slow': (slow, -16), 'rm-quick': (quick, -17), 'rm-loose': (loose, -17.7), 'rm-stone': (stone, -14.5), 'rm-hit': (struck, -12), 'rm-drag': (drag, -18), 'rm-back': (back, -18), 'rm-cord': (cord, -20), 'rm-jerk': (jerk, -14.5), 'rm-creak': (creak, -22), 'rm-shove': (shove, -12.5), 'rm-effort': (effort, -23), 'rm-step': (lambda: step(12, 6500), -22), 'rm-soft': (lambda: earth(8), -25), 'rm-scuff': (scuff, -30), 'rm-fall': (fall, -14.5),
 'hl-breath': (breath, -22), 'hl-driven': (driven, -23), 'hl-stamp': (stamp, -11), 'hl-tight': (tight, -11.5), 'hl-strain': (strain, -24), 'hl-along': (along, -25), 'hl-coil': (coil, -22), 'hl-step': (lambda: bare(12, True), -17), 'hl-soft': (lambda: bare(8, False), -20), 'hl-cut': (rope_cut, -12), 'hl-shoulder': (shoulder, -11.5), 'hl-leaf': (leaf, -23), 'hl-down': (down, -14), 'hl-dry': (dry, -31)}
# what she changed in finished takes (2027-01-02): it is done after the level is set, so the rest of the take stays as loud as it was
_tail = lambda e: (lambda x: fade(shape(x, [(0, 0), (.045, 0), (.085, -5.5), (e-.05, -6.5)])[:int(e*SR)], .0001, .05))      # the end of the rope's break closed like a latch
AFTER = {**{f'hl-step{i}': lambda x: shape(x, [(0, -3), (.024, -3), (.045, 0)]) for i in (2, 5, 9)}, 'hl-cut0': _tail(.165), 'hl-cut1': _tail(.115), 'hl-cut2': _tail(.19), **{f'hl-dry{i}': lambda x: x*lin(-4) for i in (0, 1, 2, 4, 5)}}
def put(x, n, loud):
    x = limit(AFTER.get(n, lambda x: x)(at(x, loud))); sf.write(f'{SND}/fight/shore/{n}.wav', x, SR, subtype='PCM_16'); return len(x)/SR
if __name__ == '__main__':
    for who, name in (('rm', 'ropemen'), ('hl', 'haulers')):
        if sys.argv[2:] and name not in sys.argv[2:]: continue
        USED.clear()
        for n, (f, loud) in LIST.items():
            if n[:2] != who: continue
            for p in glob.glob(f'{SND}/fight/shore/{n}[0-9]*.wav'): os.remove(p)
            L = f(); Z = [put(x, f'{n}{i}', loud) for i, x in enumerate(L)]; print(f' \'{n}\':{len(L)},   {min(Z):.2f}-{max(Z):.2f} s')
        used(name)
