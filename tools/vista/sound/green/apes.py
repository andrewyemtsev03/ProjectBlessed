"""THE BOUGH APES: python apes.py <folder of the downloads>   ->  game/vista/snd/fight/shore/ape-<what>N.wav (js/ape-own-snd.js: LIST)
   The listener's third round (2027-01-02). Lean animals: of everything that strikes, the low end is thinned. Two hoots (there were four), each cut before the throat finds a pitch or answers; coughs a tenth slower with their rough front whole. The arms through the air (fifth round): a jacket, and a blanket when all of it comes down."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from watch import *
HO, CO, PA, CL, LE, ST, AI, LA = 'ape-hoot', 'ape-cough', 'ape-palms', 'ape-climb', 'ape-leaves', 'ape-stone', 'ape-air', 'ape-lands'
def throat(s, i, a, b, lo, hi, f, o, r=1, much=10): """a voice out of its cage: what hums on behind it let down"""; x = quiet(seg(s, i, 0, b), much)[int(a*SR):]; return fade(speed(band(x, lo, hi), r), f, o)
def hoot(): return [throat(HO, i, a, b, 150, 9000, f, o) for i, a, b, f, o in ((2, .31, .74, .035, .10), (5, .445, .85, .012, .10))]      # fifth round: two are left; 01 almost chuckled, 03 said something
def cough(): return [throat(CO, i, a, b, 75, 6500, .008, .08, r, 12) for i, a, b, r in ((4, .42, .67, .88), (3, .27, .44, .90), (2, .115, .33, .92), (1, .095, .29, .90))]
def hurt(): return [throat(CO, 6, a, b, 120, 8000, .012, .05, r) for a, b, r in ((.15, .40, 1), (.46, .70, 1), (.15, .385, .93), (.46, .69, 1.06))]
BAG = (2.39, 4.14, 6.23, 8.33, 10.26, 12.31, 14.42, 16.71, 18.80, 20.79, 23.07, 25.60)
def bag(p, L, lo, hi=9000, o=.07):
    """an open palm: the room behind it closes after a twentieth of a second"""
    t = front(PA, 1, p-.12, p+.25, 20); x = band(seg(PA, 1, t, t+L), lo, hi); return fade(shape(x, [(0, 0), (.045, 0), (.09, -7), (L, -20)]), .001, o)
def palm(): return [bag(p, .17, 75) for p in BAG]
def tread(): return [fade(shelf(soft(bag(p, .13, 190, 5000), 5), 2200, -5), .004, .06) for p in BAG[::2]+BAG[1:4:2]]      # he puts it down, he does not slap: no weight of a bag under it
WALL = (24.31, 24.91, 25.48, 26.0, 26.35, 26.65)
def on_stone(n, lo): return [add((bag(BAG[(k*5+1) % 12], .15, lo), 0, 0), (fade(band(seg(PA, 3, t-.004, t+.12), 220, 11000), .0008, .06), 0, -6)) for k, p in enumerate(WALL[:n]) for t in (front(PA, 3, p-.06, p+.08, 14),)]
def contacts(i, a, b, gap): return hits(CL, i, a, b, gap, 200, .010, 20)
def grab(i, p, L, lo, hi, r=1): t = front(CL, i, p-.09, p+.02, 12, 200); return fade(speed(band(quiet(seg(CL, i, t, t+L*r), 10), lo, hi), r), .004, .07)
def hand(): L = contacts(1, .7, 2.2, .3)+contacts(1, 3.7, 5.9, .3); return [grab(1, p, .20, 260, 9000, 1.06) for p in L[:5]+L[6:7]]      # the sixth was nothing but a hiss
def foot_(): return [grab(1, p, .22, 130, 5200, .86) for p in contacts(1, 7.6, 10.1, .3)][:5]
def catch(): return [grab(2, p, .30, 110, 7000) for p in contacts(2, 4.3, 6.7, .5)][:3]
AR = 'ape-arm-again'
def arm(): return [fade(shape(band(seg(AR, 2, a, b), 55, 5200), [(0, 0), (.17, 0), (.24, -9), (.33, -20)]), .035, .07) for a, b in ((2.890, 3.160), (4.052, 4.375), (5.182, 5.447), (6.279, 6.527))]      # a jacket: one short stroke of air, loudest as the fist arrives; the loose cloth after it is let down
def arms(): return [fade(band(quiet(seg(AR, 3, a-.3, b), 10)[int(.3*SR):], 50, 3200), .08, .10) for a, b in ((6.450, 6.810), (11.850, 12.170))]      # a thick blanket, for the whole animal that comes down: loudest .2 s in, where it lands
def push(): return [add((fade(band(quiet(seg(CL, 3, .10, .27), 10), 130, 7000), .02, .07), 0, 0), (fade(band(quiet(seg(AI, 4, .13, .40), 12), 500, 9000), .004, .08), .05, -3)), fade(band(quiet(seg(AI, 4, .13, .48), 12), 240, 9000), .004, .10)]
def leaves():    # cut branches with their leaves, dry ones behind them. The hard blow in the second is taken down
    o = []
    for (a, b, f), (c, d) in zip(((3.40, 4.27, .05), (5.04, 5.95, .03), (8.35, 9.10, .08)), ((2.95, 3.55), (5.35, 5.95), (2.95, 3.50))):
        x = soft(band(seg(LE, 1, a, b), 170, 10500), 6); x = shape(x, [(0, -5), (.10, -7), (.22, -5), (.30, 0), (b-a, -3)]) if a == 5.04 else x; o.append(add((fade(x, f, .28), 0, 0), (fade(soft(band(seg(LE, 4, c, d), 350, 10000), 7), .03, .2), .06, -9)))
    return o
def earth(): return [cut(ST, 2, .25, .67, .30, 48, 8000, o=.14), cut(ST, 1, .22, .62, .30, 48, 8000, o=.14)]
def stone(): return [cut(ST, 5, a, b, L, 120, 12000, o=.14) for a, b, L in ((.14, .72, .50), (1.65, 2.25, .55), (6.17, 6.85, .60))]
def body(): return [shape(cut(ST, 6, a-.05, a+.12, L, 55, 5000, o=.07), [(0, 0), (.06, -2), (.22, -12)]) for a, L in ((.16, .20), (1.41, .18), (2.70, .22), (4.73, .17))]
def fists():     # two of them, never the same one twice, and never quite together
    F = [cut(ST, 7, a, b, .28, 70, 6500, r, o=.13) for a, b, r in ((4.75, 5.10, 1), (6.27, 6.6, .96), (8.4, 8.75, 1.03))]; return [add((F[i], 0, 0), (F[j], d, g)) for i, j, d, g in ((0, 1, .022, -5), (1, 2, .031, -4), (2, 0, .018, -6))]
def land():      # a hand first, then the feet and the body
    o = []
    for k, p in enumerate((.13, 1.85, 3.45, 5.05, 6.76)):
        x = cut(LA, 7, p-.10, p+.10, .30, 75, 7500, o=.14); h = bag(BAG[(k*7+2) % 12], .11, 200, 4500); d = (.035, .045, .03, .04, .035)[k]; o.append(add((h, 0, -10), (x, d, 0)))
    return o
def dirt(): return [cut(LA, 3, .80, 1.12, .32, 75, 9000, r, o=.14) for r in (1, .93)]
def paving(): return [cut(LA, 6, .90, 1.24, .28, 85, 9000, r, o=.13) for r in (1, .93)]
def dead():      # all of it, one part after the other, its low end let down
    x = low_(band(seg(LA, 9, .345, 1.06), 60, 7000), 170, -6); return [fade(x, .012, .25), fade(shape(speed(x, 1.07), [(0, 0), (.2, 0), (.35, -4), (.66, -2)]), .012, .22)]      # from where it strikes; what rustles before that is not its fall yet
LIST = {'hoot': (hoot, -17), 'cough': (cough, -18), 'hurt': (hurt, -16), 'palm': (palm, -15), 'tread': (tread, -19), 'palm-stone': (lambda: on_stone(6, 90), -15), 'tread-stone': (lambda: on_stone(6, 240), -19), 'hand': (hand, -19), 'foot': (foot_, -20), 'arm': (arm, -17), 'arms': (arms, -17), 'catch': (catch, -17), 'push': (push, -18), 'leaves': (leaves, -17),
 'earth': (earth, -12), 'stone': (stone, -12), 'body': (body, -12), 'fists': (fists, -11.5), 'land': (land, -14), 'land-dirt': (dirt, -14), 'land-stone': (paving, -14), 'dead': (dead, -14)}
if __name__ == '__main__':
    USED.clear()
    for n, (f, loud) in LIST.items():
        for p in glob.glob(f'{SND}/fight/shore/ape-{n}[0-9]*.wav'): os.remove(p)
        L = f(); T = [wav(x, f'fight/shore/ape-{n}{i}', loud) for i, x in enumerate(L)]; print(f' \'ape-{n}\':{len(L)},   {min(T):.2f}-{max(T):.2f} s')
    used('apes')
