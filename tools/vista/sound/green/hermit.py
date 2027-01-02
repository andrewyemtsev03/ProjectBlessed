"""THE HERMIT: python hermit.py <folder of the downloads> [what ..]   ->  game/vista/snd/fight/shore/hm-<what>N.wav (js/hermit-own-snd.js: LIST)
   The listener's sixth round (2027-01-02, design/SOUND-REVIEW.md). No voice, and no froth: nothing she heard was it. What the Ford crabs have is not used again: of hermit-foot 04 (the same recording as crab-feet-in-water 01) only contacts they did not take.
   hermit-claw-strikes 02 from 22.95 on and hermit-falls 02 from 3.42 on are the same seconds of one recording: they are the legs that give way, and of the claw only one chip, which they do not have, is from there."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from crabs import *
from ground import tame
DR, SD, SW, CS, SP, FO, SH, BH, FL, WR, WV, TI = ('hermit-'+n for n in ('drag', 'sets-down', 'stone-into-water', 'claw-strikes', 'splits', 'foot', 'stone-hit', 'back-hit', 'falls', 'water-runs-off', 'wave', 'tide'))
DA, SA_ = 'hermit-drag-again', 'hermit-stone-into-water'
def now(s, i, t, L, lo, hi, r=1, o=None, line=6): """one blow whose front is at t: nothing of what lies before it"""; return fade(flat(part_(s, i, t-.003, t+L*r, lo, hi, r), line, 300), .0015, o or L*.7)
def tail(x, *P): """let down as it goes: (second, dB)"""; return shape(x, [(0, 0), *P])
def calm(x, top=3, lo=150):
    """no bubble in it: whatever stands out of its own pitch, and of what lies beside it, for a moment is let down. What is left is broad"""
    x = tame(x, top, .2); from_ = np.pad(x, (0, 1024)); f, t, S = signal.stft(from_, SR, nperseg=1024, noverlap=768); from scipy.ndimage import median_filter
    P = abs(S)+1e-9; m = median_filter(P, size=(17, 1)); g = np.minimum(1, m*lin(top)/P); g[f < lo] = 1; return signal.istft(S*g, SR, nperseg=1024, noverlap=768)[1][:len(x)]
# ---- the head over the ground. The grain is 02, the weight 03 (its low even part: none of its knocks, they would come round again). Every piece fades in and out over .22 s, so that one runs into the next
def grain(a, L, r=.9, hi=5200): return even(part_(DR, 2, a, a+L*r+.02, 70, hi, r, 0, 0, -5), .12, .5)[:int(L*SR)]
def weight(a, L, r=.9): return even(part_(DR, 3, a, a+L*r+.02, 38, 420, r), .2, .7)[:int(L*SR)]
# Second time (her verdict: a bassy rush like wind on a microphone, the grain behind it; in the wet hollow glugs). Coarse rock in front: hermit-drag-again 06 and 05, only the seconds she gave; the low rush 4 dB under what it was
def rock(a, b, L):
    """06 from a, 05 from b: what scrapes, not what rumbles"""
    n = int(L*SR); x = part_(DA, 6, a, min(2.60 if a < 3 else 5.30, a+L*.9), 190, 9000, .9); x = shelf(x, 1400, 7); y = flat(part_(DA, 5, b, min(14.34, b+L*.9), 330, 9000, .9), 5, 300); fit = lambda q: np.pad(q, (0, max(0, n-len(q))))[:n]
    return add((coarse(even(fit(x), .12, .5), .5, .5), 0, 0), (coarse(even(fit(y), .12, .5), .4, .4), 0, 0))
def drag(): return [fade(add((rock(a, c, .95), 0, 0), (weight(b, .95), 0, -8)), .22, .22) for a, c, b in ((.50, 12.52, 5.20), (.95, 13.42, 6.10), (1.35, 12.95, 5.60), (1.70, 13.20, 6.45), (4.26, 12.70, 5.35), (.70, 13.45, 6.30))]
# Third time (her verdict, eighth round: the glug is gone, but the broad rush of pushed water is wind on a microphone). No water that runs on any more and no even low rush: single low grains of the same rock that the slab has, and under them, quieter, single presses of wet sand at half their speed
PRESS = (5.05, 7.75, 9.55, 13.1, 16.7, 20.3, 23.9, 27.4, 34.6, 38.2, 41.8, 45.4)
def scrape(k, L=.95):
    y = np.zeros(int(L*SR))
    for q in range(4):
        a = PRESS[(k*3+q) % 12]; x = part_(SG, 1, a, a+.34, 150, 3200, .62, 8, 6, -5); x = fade(x, .14, .22)[:int(.55*SR)]; s = int((q*.2-.06)*SR) if q else 0; n = min(len(x), len(y)-s); y[s:s+n] += x[:n]*lin(-abs(q-1.5))
    return y
def wet():
    o = []
    for k, (a, c) in enumerate(((.55, 12.60), (1.30, 13.30), (4.26, 12.90), (1.65, 13.45))): g = coarse(shelf(band(rock(a, c, .95), 115, 1500), 800, -5), .7, .7); o.append(fade(add((g, 0, 0), (scrape(k), 0, -6)), .22, .22))
    return o
def first():     # it comes loose: 03 as it was recorded, its first movement
    return [fade(shape(add((part_(DR, 3, a, b, 40, 3600, r), 0, -4), (rock(c, d, (b-a)/r-.05), .03, 0)), [(0, -4), (.12, 0), (.9, -1), (1.7, -5)]), .02, .4) for a, b, c, d, r in ((.42, 1.76, .50, 12.52, .85), (.66, 2.20, .70, 12.52, .92))]
def rests(): return [fade(tail(add((weight(6.30, .8, .9), 0, 0), (fade(part_(DR, 2, a, a+.45, 120, 3000, .9, 0, 0, -5), .02, .4), 0, -6)), (.15, -2), (.5, -12), (.8, -24)), .03, .4) for a in (7.20, 13.85)]
def grate(): return [fade(add((part_(DR, 2, a, a+.62, 75, 4800, r, 0, 0, -5), 0, 0), (part_(DR, 3, b, b+.62, 40, 900, r), 0, 0)), .03, .25) for a, b, r in ((1.22, 1.42, .84), (6.90, 1.00, .8), (13.10, .70, .84))]      # short and hard: on its edge, or a claw that is stuck
# ---- it is set down; on its side with all its weight
def body(t, L=.45, r=.8): return fade(tail(part_(CS, 3, t, t+L*r, 34, 420, r), (.15, -2), (L, -14)), .002, L*.6)
def sets(): return [fade(tail(add((flat(cut(SD, 1, a, a+.25, L, 40, 5200, r, rel=14, o=.3), 3, 250), 0, 0), (body(w, .4), .002, -5)), (.35, -1), (L, -9)), .0008, .3) for a, L, r, w in ((2.55, .75, .88, 8.82), (4.47, .85, .84, 10.17), (6.58, .95, .9, 11.06))]
def slam(): return [fade(tail(add((flat(cut(SD, 1, a, a+.25, 1.15, 34, 5600, r, rel=14, o=.5), 3, 250), 0, 0), (body(8.82, .6, .68), .001, -1), (cut(SD, 1, b, b+.25, .8, 40, 3600, .62, rel=14, o=.4), .035, -6), (fade(part_(DR, 2, c, c+.6, 90, 4200, .8, 0, 0, -6), .05, .4), .16, -13)), (.4, -2), (1.15, -14)), .0008, .5) for a, r, b, c in ((6.58, .72, 2.55, 6.3), (2.55, .68, 6.58, 12.7))]
# ---- half a face into the shallows: first stone on stone, and only then the water
def half():
    hit = lambda a, r: fade(tail(flat(cut(SD, 1, a, a+.25, .5, 38, 4200, r, rel=14, o=.3), 3, 250), (.12, -2), (.4, -15)), .0008, .3)
    return [add((hit(2.55, .74), 0, 1), (body(8.82, .5, .7), .001, 0), (fade(part_(SW, 2, .02, 2.62, 60, 9000, .95), .03, .9), .05, -2)), add((hit(6.58, .78), 0, 1), (body(10.17, .5, .7), .001, -1), (fade(part_(SW, 4, .16, 2.3, 70, 8500, .88, 3), .03, 1.1), .05, -2))]
def splash(): return [fade(tail(part_(s, i, a, b, 110, 8500, r, 5, 0, -2), (.25, -1), ((b-a)/r, -12)), .012, .6) for s, i, a, b, r in ((SW, 3, .645, 1.25, .78), (SW, 1, 3.12, 3.88, .84), (SW, 4, .55, 1.6, .9))]      # what a blow throws up, without the stone in it
# ---- the great claw. On a slab: one front, the weight of it, and a few chips. On sand: a thud, and no front
def slab():
    chip = lambda a, L=.3: fade(part_(CS, 3, a, a+L, 500, 9000, .95, 3, 0, -3), .004, .2); F = lambda r: cut(CS, 1, .94, .99, .055, 120, 8000, r, rel=10, o=.045); C = fade(part_(CS, 2, 23.20, 23.45, 300, 9000, .9), .004, .1)
    hit = lambda a, r: now(CS, 3, a, .42, 40, 7000, r, .3)
    return [add((F(.9), 0, -2), (hit(8.822, .86), .001, 0), (chip(28.45), .07, -12)), add((F(.8), 0, -3), (tail(hit(10.172, .84), (.10, -2), (.15, -10), (.42, -18)), .001, 0), (C, .10, -13)), add((F(.98), 0, -3), (hit(28.445, .84), .001, 0), (body(8.82, .4), .001, -3), (chip(28.95, .4), .09, -12)), add((F(.85), 0, -3), (tail(hit(29.628, .8), (.2, -2), (.42, -14)), .001, 0), (chip(9.84), .08, -11))]
def sand(): return [add((fade(part_(CS, 5, a, .42, 34, 1500, r), .006, .16), 0, 0), (fade(tail(part_(FE, 5, w, w+.67, 200, 5200, q, 6, 0, -5), (.12, -3), (.6, -18)), .01, .35), .02, -8)) for a, r, q, w in ((.15, .9, .9, 5.18), (.155, .78, .8, 5.00), (.15, .84, 1.0, 5.36))]
def touch(): return [now(CS, 3, a, L, 60, 5200, r) for a, L, r in ((10.512, .22, .9), (11.402, .20, .88), (11.587, .2, .92))]      # it is only set down
def pull(): return [fade(shape(part_(JO, i, a, b, 110, 7000, r, m, 0, -5), [(0, -7), (.2, 0), ((b-a)/r, -3)]), .02, .12) for i, a, b, r, m in ((2, 15.62, 16.05, .78, 8), (2, 16.02, 16.45, .74, 8), (2, 16.45, 16.90, .78, 8), (3, 2.95, 3.35, .8, 3))]      # a tug at the slab
# ---- joints, as of something as large as a man
def joint(): return [fade(shape(part_(JO, i, a, b, 90, 6000, r, 4, 0, -5), [(0, -9), ((b-a)/r*.6, 0), ((b-a)/r, -3)]), .05, .14) for i, a, b, r in ((3, 1.64, 2.44, .82), (3, 9.16, 9.86, .8), (2, 15.70, 16.55, .8), (3, 9.55, 10.20, .76))]
def air(): return [fade(part_(AI, 2, a, b, 70, 6500, r), .05, .07) for a, b, r in ((.21, .455, 1.05), (4.08, 4.36, 1.15), (.23, .455, .9), (4.12, 4.36, 1))]      # loudest at its end, and there the blow is
def meet(): return [add((now(HI, 2, 9.790, .09, 160, 7000, r, line=5), 0, 0), (now(CS, 3, t, .12, 60, 1200, .9), .001, -2)) for r, t in ((.72, 10.512), (.64, 11.402))]      # both claws close
# ---- the face splits: one blow, and that is all
def split(): return [fade(tail(add((cut(SP, 3, .08, .17, .5, 45, 11000, .84, rel=14, o=.3), 0, 0), (cut(SP, 5, 1.01, 1.05, .12, 40, 900, .8, rel=12, o=.09), .0005, -2), (cut(SP, 2, .15, .19, .06, 400, 10000, .9, rel=12, o=.05), 0, -4)), (.10, -1), (.24, -10), (.5, -26)), .0005, .2)]
# ---- ten feet, as thick as an arm. Under water the same foot, dull, and then what it stirs
STONE = (.243, 1.629, 2.971, 4.217, 5.420, 10.151, 11.228, 12.022, 12.867, 15.994)
def tap(t, L=.18, r=.92, hi=5200): return fade(flat(cut(FO, 1, t-.03, t+.03, L, 60, hi, r, rel=14, o=L*.7), 6, 300), .0008, L*.7)
def step(): return [tap(t, .2 if k % 3 else .16, (.92, .86, .96)[k % 3]) for k, t in enumerate(STONE)]
# Fourth time (her ninth round: the steps on a film of water were one explosive slap, always the same). Only the first is left. Under the others lies real uneven water out of crab-feet-in-water 01, at her seconds and no two alike; the hard foot in front of it is 4 dB softer and has no edge
STIR = ((8.00, .46, .92), (12.02, .38, .84), (8.56, .50, .86), (15.16, .44, .90), (9.98, .29, .74), (24.17, .40, .82), (15.60, .32, .78), (9.62, .36, .88))
def wade():
    o = [add((tap(STONE[9], .14, .8, 620), 0, -7), (fade(part_(FE, 5, 4.96, 5.24, 230, 8000, .9, 8, 0, -4), .015, .28*.55), .012, 0))]
    for k, (a, L, r) in enumerate(STIR):
        x = tame(part_(FE, 1, a, a+L, 240, 7000, r, 8, 0, -4), 9); n = len(x)/SR; x = fade(shape(x, [(0, -5), (.05, 0), (n*.5, -2), (n, -14)]), .02, n*.45); t = fade(tap(STONE[(k*3+1) % 10], .13, (.84, .78, .9)[k % 3], 1500), .004, .08); o.append(add((t, 0, -4), (x, .014+.006*(k % 3), 0)))
    return o
# ---- a blade on him: on the stone, which is hollow and dead; on shell; in the back, which is soft
def stone():
    E = lambda i, a, L, r=1: cut(SH, i, a, a+.06, L, 110, 8500, r, rel=14, o=L*.7); B = lambda r, L=.2: fade(tail(cut(SH, 2, 1.85, 1.90, L, 70, 3600, r, rel=12, o=L*.6), (.06, -3), (L, -14)), .0008, .1)
    return [add((E(2, 1.78, .06), 0, -3), (B(1), .002, 0)), add((E(2, 1.05, .045, .95), 0, -2), (B(.92), .002, 0)), add((E(2, 4.03, .05), 0, -2), (B(1.07, .16), .002, 0)), add((E(2, 4.58, .05, .94), 0, -2), (B(.96, .18), .002, 0), (E(3, 4.18, .05, .9), .001, -7))]
def horn():
    H_ = lambda t, L, r=1: now(HI, 1, t, L, 55, 6500, r); C = lambda r: now(HI, 2, 9.790, .07, 400, 8000, r, line=5)
    return [H_(11.434, .16, .9), add((H_(55.614, .15, .92), 0, 0), (C(1), 0, -8)), H_(56.820, .15, .9), add((H_(11.434, .13, .82), 0, 0), (C(.88), .001, -6)), add((H_(56.820, .14, 1.0), 0, 0), (H_(55.614, .1, .8), .006, -6))]
def back():      # no edge in front. What pours behind it is taken down
    S = lambda i, a, b, r=1, L=.26: fade(tail(part_(BH, i, a, b, 48, 4200, r, 0, 0, -4), (.09, -1), (L, -16)), .003, .12); low = fade(part_(BH, 5, 43.82, 44.0, 40, 500, .9), .008, .1)
    return [S(1, .06, .32), S(2, 9.715, 9.98, .94), add((S(3, 0, .125), 0, 0), (low, .01, -6)), add((S(4, .03, .29, .95), 0, 0), (low, .0, -7)), S(1, .062, .30, .86), add((S(2, 9.715, 9.95, .84), 0, 0), (S(4, .09, .28, 1.05), .012, -6))]
# ---- the legs give way, .7 s, as long as he takes to come down; then stone, and the water he lies in
def legs(): return [fade(add((shape(quiet(band(seg(FL, 1, 4.145, 4.87), 60, 6500), 6), [(0, -3), (.5, 0), (.71, 0)]), 0, 0), (fade(part_(FL, 2, 3.495, 3.80, 70, 6000, .9, 6), .002, .08), .15, -4))[:int(.74*SR)], .002, .03)]
def fall(): return [add((flat(cut(SD, 1, 4.47, 4.72, .8, 40, 4600, .8, rel=14, o=.5), 3, 250), 0, 0), (body(8.82, .5, .75), 0, -2), (fade(part_(CS, 3, 28.95, 29.45, 90, 6500, .86), .002, .2), .05, -8), (fade(tail(part_(SW, 3, .32, 1.35, 120, 8000, .8, 5, 0, -3), (.5, -6), (1.2, -16)), .02, .5), .06, -5))]
# ---- water: off a claw that comes up (.9 s), and out of the hollow head (2.3 s)
def lifts():     # the two she kept; and between them fine threads that fall each by itself, nothing poured
    keep = [fade(tail(part_(WR, i, a, b, 200, 9000, r, 6, 0, -4), (.35, -2), ((b-a)/r, -16)), .03, .6) for i, a, b, r in ((2, .30, 1.55, .95), (4, 2.66, 3.85, .88))]
    fine = lambda P, r: [fade(tail(calm(add(*((coarse(part_(WR, i, a, a+1.3, lo, 11000, r, 6), .5, .5), t, g) for i, a, lo, t, g in P)), 4), (.3, -2), (1.3, -17)), .11, .6)[:int(1.4*SR)]][0]
    return [keep[0], fine(((2, 2.70, 650, 0, 0), (1, 3.90, 900, .07, -4)), 1), fine(((2, 4.20, 600, 0, 0), (1, 4.60, 900, .11, -3)), .92), keep[1]]
def pours(): return [fade(tail(part_(WR, i, a, b, lo, 7500, r, m, 0, -5), (.5, 0), (1.4, -5), ((b-a)/r, -15)), .05, .9) for i, a, b, lo, r, m in ((2, .27, 2.85, 90, .9, 3), (4, 7.68, 9.9, 200, .84, 4), (6, .52, 3.3, 230, .86, 3))]
# ---- the wave: 1.5 s in which the sea is drawn up, low, and then it breaks, comes, and runs out. He throws it in .8 s
def draws(): return [fade(shape(even(part_(WV, 1, a, a+1.55, 50, 2400, .86), .25, .6)[:int(1.62*SR)], [(0, -24), (.5, -13), (1.1, -4), (1.45, 0), (1.62, -2)]), .15, .14) for a in (9.05, 9.40)]
def wave(): return [fade(shape(add((part_(WV, 3, a, a+3.1, 45, 9000, r), 0, 0), (fade(tail(part_(SW, 2, .02, 1.5, 120, 9000, .8), (.4, -3), (1.6, -18)), .02, .8), 0, -6)), [(0, -5), (.12, 0), (.8, 0), (1.4, -7), (2.3, -17), (3.3, -30)])[:int(3.1*SR)], .03, 1) for a, r in ((.42, .95), (2.1, .88))]
def came(): return [fade(shape(band(seg(TI, i, a, b), 90, 6000), P), .9, 1.6) for i, a, b, P in ((1, .25, 7.9, [(0, -6), (2.4, 0), (4.5, -3), (7.6, -12)]), (5, 17.0, 23.6, [(0, -4), (2.2, 0), (4.5, -4), (6.6, -12)]))]
def goes(): return [fade(shape(band(seg(TI, i, a, b), 120, 5000), P), .9, 1.8) for i, a, b, P in ((4, 10.2, 14.0, [(0, -5), (1.2, 0), (3.8, -8)]), (5, 22.6, 26.0, [(0, -4), (1.2, 0), (3.4, -9)]))]
LESS = {('lifts', 1): -4, ('lifts', 2): -4}      # dB, by her word
LIST = {'drag': (drag, -18), 'wet': (wet, -20), 'first': (first, -16), 'rests': (rests, -22), 'grate': (grate, -18), 'sets': (sets, -12), 'slam': (slam, -7.5), 'half': (half, -8.5), 'splash': (splash, -15), 'slab': (slab, -9), 'sand': (sand, -11), 'touch': (touch, -17), 'pull': (pull, -18), 'joint': (joint, -19), 'air': (air, -17), 'meet': (meet, -14), 'split': (split, -6), 'step': (step, -20), 'wade': (wade, -21), 'stone': (stone, -14), 'horn': (horn, -13.5), 'back': (back, -14), 'legs': (legs, -14), 'fall': (fall, -11), 'lifts': (lifts, -19), 'pours': (pours, -18), 'draws': (draws, -15), 'wave': (wave, -10), 'came': (came, -24), 'goes': (goes, -26)}
if __name__ == '__main__':
    ask = sys.argv[2:]; USED.clear()
    for n, (f, loud) in LIST.items():
        if ask and n not in ask: continue
        L = f(); T = [wav(x, f'fight/shore/hm-{n}{i}', loud+LESS.get((n, i), 0)) for i, x in enumerate(L)]; print(f' \'hm-{n}\':{len(L)},   {min(T):.2f}-{max(T):.2f} s', '' if len(glob.glob(f'{SND}/fight/shore/hm-{n}[0-9]*.wav')) == len(L) else 'FILES LEFT OVER')
    if not ask: used('hermit')
