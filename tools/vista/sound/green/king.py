"""THE QUARRY KING: python king.py <folder of the downloads>   ->  game/vista/snd/fight/shore/king-<what>N.wav (js/quarryking-own-snd.js: LIST)
   The listener's third round (2027-01-02). Breaths are single slow movements, with silence between them; one roar in the whole fight; stone comes down with all its weight at once, and what breaks off it comes after. NO loop is made here: every long drag resonated or growled, every rope that goes round held a note. Where her seconds lay beside the sound, they were taken where it is heard (said at each)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from watch import *
BR, CO, DR, AI, ST, SL, FI, SP, RO, VO, FA = 'king-breath', 'king-cough', 'king-block-drag', 'king-rope-air', 'king-block-strikes', 'king-slab', 'king-fists-and-chest', 'king-steps', 'king-rope-breaks', 'king-roar', 'king-fall'
def flat(x, top=5, lo=230):
    """nothing rings on: a line that stands `top` dB out of what lies beside it, above lo Hz, is let down to that"""
    from scipy.ndimage import median_filter
    f, t, S = signal.stft(np.pad(x, (0, 2048)), SR, nperseg=2048, noverlap=1536); P = abs(S)+1e-9; m = median_filter(P, size=(23, 1)); g = np.minimum(1, m*lin(top)/P); g[f < lo] = 1; return signal.istft(S*g, SR, nperseg=2048, noverlap=1536)[1][:len(x)]
def air(s, i, a, b, lo, hi, f, o, r=1, much=12): """air out of a big chest: what hums behind it let down"""; p = min(a, .4); x = quiet(seg(s, i, a-p, b), much)[int(p*SR):]; return fade(speed(band(x, lo, hi), r), f, o)
def breath(): return [air(BR, 2, .98, 1.95, 55, 5500, .10, .35, r) for r in (1, .92, 1.07)]
def pant(): return [air(BR, 4, a, b, 90, 6500, .03, .09, .9) for a, b in ((.32, .50), (.66, .96), (1.55, 1.80), (2.12, 2.56))]      # 03 and 04 begin .12 s before her seconds
def effort(): return [air(BR, 5, a, b, 130, 6500, .02, .10, .86) for a, b in ((1.86, 2.36), (3.70, 4.14), (6.02, 6.42), (7.14, 7.60))]      # the breath alone: out before the nostril rolls
def cough(): return [air(CO, i, t-.10, t+L, 60, 4200, .012, .07, r) for i, t, L, r in ((1, 1.97, .13, .92), (1, 2.74, .16, .92), (1, 4.15, .14, .95), (1, 5.55, .09, .92), (2, 1.64, .15, .94), (2, 3.10, .17, .92))]
def warn(): return [fade(shape(band(quiet(seg(CO, 3, .30, .95), 10)[int(.34*SR):], 90, 4800), [(0, 0), (.2, 0), (.31, -9)]), .02, .10)]      # only how it begins
def foot_(): return [add((cut(SP, 1, a, b, .24, 40, 3200, rel=8, o=.13), 0, 0), (cut(SP, 4, *q, .26, 42, 900, .92, o=.16), .004, -5)) for a, b, q in ((.08, .32, (.44, .73)), (1.55, 1.83, (7.73, 8.06)), (2.84, 3.16, (.44, .73)), (4.10, 4.40, (7.73, 8.06)), (6.10, 6.43, (.44, .73)))]
def knuckle(): return [fade(shape(x, [(0, 0), (.05, -1), (.13, -12)]), .001, .05) for x in (cut(SP, 5, t-.07, t+.05, .15, 65, 7000, rel=11, o=.05) for t in (.49, 1.36, 2.20, 2.76, 3.32, 3.84))]
OWN = (5.40, 5.85, 6.85, 7.50, 7.80, 9.30)      # his own chest, struck
def slap(t, L, lo, hi, r=1, o=.08): return cut(FI, 1, t-.10, t+.14, L, lo, hi, r, rel=14, o=o)
def bag(t, L=.26, r=1): return cut(FI, 5, t-.08, t+.12, L, 48, 5200, r, rel=16, o=.14)
def chest(): return [add((slap(OWN[i], .18, 60, 3800, .88), 0, 0), (slap(OWN[j], .18, 60, 3800, .82), d, -2)) for i, j, d in ((0, 2, .13), (1, 3, .15), (4, 5, .12))]
def pound(): return [add((bag(t, .24, r), 0, 0), (slap(OWN[k], .14, 90, 4200, .9), .003, -6), (shape(strike_(j, .16, 90, 2600), [(0, 0), (.03, -3), (.16, -16)]), .010, -9)) for t, r, k, j in ((1.38, .94, 0, 0), (2.38, .9, 2, 1), (4.35, .96, 5, 2), (1.38, .86, 3, 2))]
BLOW = (2.62, 4.52, 6.64)      # heavy stone on stone: .5 s before her seconds, which begin in what it leaves behind
def strike_(k, L, lo=45, hi=9000, r=1, o=.2): x = flat(cut(ST, 1, BLOW[k]-.06, BLOW[k]+.10, L, lo, hi, r, rel=20, o=.01)); return fade(x, .0008, min(o, L*.6))
def fists():     # flesh first, then the stone under it
    return [add((bag(a, .28, .9), 0, 0), (bag(b, .28, .84), d, -3), (shape(strike_(k, .36, 55, 4500, .9), [(0, 0), (.08, -3), (.36, -14)]), .014, -5)) for a, b, k, d in ((1.38, 4.35, 0, .016), (2.38, 1.38, 1, .024), (4.35, 2.38, 2, .012))]
def down():      # the fracture in front, all of the weight with it; only then what has come loose
    o = []
    for k, (r, d) in enumerate(((.80, .30), (.86, .26), (.76, .34))):
        x = strike_(k, .85, 32, 8000, r, .5); w = cut(ST, 7, *((3.90, 4.5), (7.28, 7.9), (3.90, 4.5))[k], .34, 32, 260, .9, o=.2); c = cut(ST, 4, .07, .40, .30, 160, 11000, (1, .92, 1.06)[k], o=.16); q = fade(band(seg(SL, 3, *((8.20, 8.65), (9.80, 10.40), (11.55, 11.95))[k]), 260, 7000), .06, .22); o.append(add((fade(shape(x, [(0, 0), (.30, -3), (.85, -14)]), .0008, .3), 0, 0), (w, .002, -1), (c, 0, -4), (q, d, -15)))
    return o
def touch_():    # set down, without the scrape of the wood
    T = ((.09, .42), (2.12, 2.46), (3.80, 4.15)); return [add((flat(cut(ST, 6, *T[i], .26, 60, 6500, r, o=.14), 4), 0, 0), (cut(ST, 7, *q, .28, 34, 240, .92, o=.18), .003, 0)) for i, r, q in ((0, .86, (3.90, 4.5)), (1, .9, (7.28, 7.9)), (2, .84, (3.90, 4.5)), (1, .8, (7.28, 7.9)))]
def grind(): return [cut(DR, 1, a, b, L, 60, 5500, o=.07) for a, b, L in ((.12, .32, .20), (3.94, 4.18, .24), (8.08, 8.32, .24))]      # three catches, as the block begins to move; the third .25 s later than she has it
def slab(): return [add((cut(SL, 3, a, b, L, 55, 9000, .9, o=.2), 0, 0), (fade(band(seg(SL, 6, c, c+.45), 120, 5000), .03, .25), .06, -9)) for a, b, L, c in ((8.16, 8.40, .45, 28.10), (9.74, 9.98, .60, 28.45), (11.48, 11.72, .40, 28.10))]
def burst(): return [add((fade(shape(band(speed(seg(SL, 5, .0, 1.4), r), 50, 9000), [(0, 0), (.25, -2), (1.0, -10), (1.4, -18)]), .002, .5), 0, 0), (strike_(k, .5, 40, 3000, .85), 0, 1), (fade(band(seg(SL, 6, 28.1, 29.25), 90, 6000), .02, .5), .22, -10)) for k, r in ((0, 1), (1, .9), (2, 1.08))]
def sweep(): return [fade(shelf(band(speed(seg(AI, 1, .04, .53), r), 45, 6000), 350, 7), .03, .22) for r in (1, .92, 1.08)]      # once, as it crosses him; loudest about .18 s in
def whip(): X = [band(speed(seg(AI, 4, .06, .40), r), 45, 6500) for r in (1, .93)]; return [fade(flat(x-.7*band(x, 480, 1150), 3), .03, .14) for x in X]      # the rope leaves the ground
def load_(): return [fade(band(speed(seg(AI, 5, 3.5+d, 4.25), r), 70, 3800), .04, .18) for d, r in ((0, .9), (.12, .82))]
def tight(): return [fade(band(speed(seg(RO, 3, a, b), .88), 75, 7000), .02, .20) for a, b in ((5.55, 6.48), (8.79, 9.70))]
def fray(): return [fade(soft(band(seg(RO, 4, a, b), 320, 11000), 9), .006, .10) for a, b in ((11.03, 11.58), (12.9, 13.3), (13.47, 13.88), (14.0, 14.48))]
def part(): return [add((cut(RO, 5, 0, .05, .19, 45, 14000, .9, o=.08), 0, 0), (fade(shape(band(quiet(seg(RO, 6, 2.765, 3.03), 10), 50, 6500), [(0, 0), (.1, -3), (.26, -14)]), .002, .10), .006, -3))]      # and then nothing, until he lets go of what is in him
def roar():      # the gorilla at two thirds of its speed. Its own breaks stay, nothing is drawn out; the hall it stood in falls away behind it
    x = speed(quiet(seg(VO, 1, 0, 1.44), 14)[int(.172*SR):], .667); x = band(x, 65, 7000); return [fade(shape(x, [(0, 0), (.95, 0), (1.35, -3), (1.9, -12)]), .012, .45)]
def stagger(): return [air(VO, 4, 6.8, 7.36, 60, 600, .08, .22, r) for r in (.92, .84)]      # out before a bird begins behind it
def guardian(): return [add((cut(FA, 4, 1.16, 1.36, .62, 55, 6000, r, rel=6, o=.35), 0, 0), (bag(t, .28, .8), .002, 1), (strike_(k, .6, 45, 4000, .85), .010, -3)) for t, k, r in ((1.38, 0, 1), (4.35, 2, .92))]      # the blow itself stands at 1.24
def knees(): return [fade(shape(band(seg(FA, 2, .47, .97), 42, 4000), [(0, 0), (.3, -4), (.5, -12)]), .008, .25), fade(band(seg(FA, 3, 4.855, 5.45), 45, 2300), .002, .25)]      # the second lies .6 s before her seconds
def fall():      # all of him, a second part of him, then it settles
    return [add((fade(band(seg(FA, 2, a, b), 36, 5000), .006, .3), 0, 0), (cut(FA, 3, c, c+.1, .5, 48, 3800, .9, o=.3), .10, -5), (fade(band(seg(FA, 1, .36, 1.0), 45, 3500), .03, .3), .42, -9)) for a, b, c in ((7.88, 8.58, 8.72), (.48, .97, 4.80))]
def last(): return [air(FA, 6, 1.74, 2.90, 60, 4200, .10, .5, r, 10) for r in (.92,)]
LIST = {'breath': (breath, -21), 'pant': (pant, -20), 'effort': (effort, -18), 'cough': (cough, -17), 'warn': (warn, -18), 'foot': (foot_, -16), 'knuckle': (knuckle, -18), 'chest': (chest, -12), 'pound': (pound, -11.5), 'fists': (fists, -9.5), 'down': (down, -8.5), 'touch': (touch_, -12), 'grind': (grind, -17), 'slab': (slab, -12), 'burst': (burst, -9.5),
 'sweep': (sweep, -14), 'whip': (whip, -16), 'load': (load_, -18), 'tight': (tight, -16), 'fray': (fray, -16), 'part': (part, -8.5), 'roar': (roar, -11.5), 'stagger': (stagger, -21), 'guardian': (guardian, -9.5), 'knees': (knees, -14), 'fall': (fall, -10.5), 'last': (last, -20)}
if __name__ == '__main__':
    USED.clear()
    for n, (f, loud) in LIST.items():
        for p in glob.glob(f'{SND}/fight/shore/king-{n}[0-9]*.wav'): os.remove(p)
        L = f(); T = [wav(x, f'fight/shore/king-{n}{i}', loud) for i, x in enumerate(L)]; print(f' \'king-{n}\':{len(L)},   {min(T):.2f}-{max(T):.2f} s')
    used('quarry king')
