"""THE TWIN BLADES: python -I twins.py <folder of the downloads>   ->  game/vista/snd/fight/twin/<what>N.wav (js/unique/twinblade-snd.js: TAKES)
   The listener's picks (2027-01-02). The eight passes of one great sword ARE the weapon: the turn is built from nothing else. No layer runs on."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from knife import *
UP = .085      # every pass is loudest so many seconds after it begins
def pass_():
    o = []
    for t, b in ((.53, .125), (2.49, .115), (4.445, .12), (6.52, .12), (8.475, .068), (10.40, .13), (12.25, .13), (14.345, .125)):      # the fifth ends before the click at 8.55, the second before the one at 2.63
        x = band(seg('twin-pass', 12, t-UP, t+b), 45, 11000); o.append(fade(soft(x, 9), .03, .055 if b > .1 else .045))
    return o
def start(): return [fade(band(seg('twin-start', 4, a, b), 45, 7000), .05, .16) for a, b in ((.52, 1.10), (4.42, 5.12))]
def last(): return [fade(band(seg('twin-runout', 1, a, b), 60, 9000), .02, .12) for a, b in ((3.22, 3.48), (5.895, 6.14), (8.84, 9.11))]      # its voices and its second knock stay out
def boot(): return [fade(shape(band(seg('twin-runout', 7, a, b), 70, 4200), [(0, -9), (.13, 0), (.24, -4), (.5, -20)]), .04, .16) for a, b in ((20.17, 20.58), (27.75, 28.20))]
def in_():      # the point bites stone; the weight of a great stone far below it
    return [add((fade(soft(band(speed(seg('twin-stone-in', 6, t-.006, e), r), 60, 8000), 11), .001, .12), 0, 0), (fade(band(speed(seg('twin-stone-in', 7, 5.6, 6.1), .8), 35, 260), .005, .3), .004, -13)) for t, e, r in ((1.272, 1.65, .94), (7.822, 8.15, .9), (1.272, 1.62, .82))]
def grind(): return [fade(shape(band(speed(seg('twin-stone-torn', 2, .03, .62), r), 50, 6000), [(0, -8), (.3, -3), (.6, 0)]), .05, .05) for r in (1., .93)]      # before it breaks
def torn(): return [add((fade(shape(band(speed(seg('twin-stone-torn', 1, 0, 1.1), r), 45, 7500), [(0, 0), (.25, -3), (1.1, -10)]), .001, .25), 0, 0), (fade(band(seg('twin-stone-torn', 2, .55, .80), 50, 3500), .004, .1), 0, -6)) for r in (.92, 1., .85)]
def drag(): return [fade(band(seg('twin-drag', 7, a, a+.62), 70, 6500), .06, .2) for a in (20.15, 20.68, 29.60, 30.55)]
def soil(): return [fade(shelf(band(seg('twin-drag', 9, a, a+.56), 70, 6500), 2200, -7), .06, .18) for a in (1.10, 1.62, 3.38, 3.84)]
def thrust():   # the fast front of the three plunges; white as they are, the highest part is let down
    return [fade(shelf(band(seg('twin-thrust', 1, a, b), 70, 10500), 3800, -5), .012, .12) for a, b in ((38.655, 38.93), (43.40, 43.70), (46.24, 46.50))]
def body():     # in, and through
    o = [add((fade(band(seg('twin-body', 1, .375, .62), 60, 7000), .002, .1), 0, 0), (fade(shelf(band(seg('twin-body', 1, *b), 90, 6000), 2500, -5), .02, .05), .07, -9)) for b in ((1.72, 1.835),)]
    return o+[add((fade(shelf(band(seg('twin-body', 5, a, a+L), 45, 5000), 2500, -5), .002, .06), 0, 0), (fade(shelf(band(seg('twin-body', 1, 1.72, 1.835), 90, 5000), 2500, -5), .02, .05), .05, g-3)) for a, L, g in ((.175, .12, -6), (2.745, .11, -8), (5.795, .13, -7))]
def flesh():    # a blade that goes by through somebody: a wet slide, no more
    return [fade(soft(band(seg('twin-flesh', 7, a, a+L), 110, 6500), 5), .008, .05) for a, L in ((.015, .13), (.34, .15), (.555, .13), (1.045, .12), (1.36, .16), (3.67, .14), (4.13, .14))]+[fade(soft(band(seg('twin-flesh', 3, 15.575, 15.715), 80, 6000), 5), .01, .05)]
def fire():     # the torch swung past, and the ragged flutter without what buffets in it
    return [fade(shape(band(seg('twin-fire', 2, t-.19, t+.24), 130, 6500), [(0, -4), (.19, 0), (.43, -6)]), .09, .16) for t in (.30, 1.05, 4.50, 5.38, 6.15)]+[fade(band(seg('twin-fire', 6, a, a+.40), 330, 6500), .08, .16) for a in (5.35, 6.35, 12.3, 14.1)]
def cloth(): return [fade(band(soft(seg('twin-air', 3, a, a+.34), 6), 120, 5000), .07, .14) for a in (7.25, 8.15, 9.05, 12.55, 14.25, 15.85)]
TAKES = dict(**{'pass': (pass_, 0)}, start=(start, -1), last=(last, -3), boot=(boot, -9), **{'in': (in_, 0)}, grind=(grind, -5), torn=(torn, 1), drag=(drag, -8), soil=(soil, -8), thrust=(thrust, 0), body=(body, 0), flesh=(flesh, -1), fire=(fire, -6), cloth=(cloth, -16.5))
# against those of Thorn-iron that they take the place of
REF = {'pass': -22, 'start': -22, 'last': -22, 'boot': -22, 'in': -14, 'grind': -14, 'torn': -19, 'drag': -14, 'soil': -14, 'thrust': -20, 'body': -14, 'flesh': -16, 'fire': -22, 'cloth': -22}
if __name__ == '__main__':
    for n, (f, g) in TAKES.items():
        for p in glob.glob(f'{SND}/fight/twin/{n}[0-9].wav'): os.remove(p)
        L = f(); T = [wav(x, f'fight/twin/{n}{i}', REF[n]+g) for i, x in enumerate(L)]; print(f'{n}:{len(L)}  {min(T):.2f}-{max(T):.2f} s')
    used('twins')
