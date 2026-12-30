"""The gold chest's sounds (game/vista/snd/fight/chest/, played by js/shrine-chest-show.js). Same kit as ../fight/build_fight.py, which it borrows from. Nothing in them is musical: iron, oak, air, and coins that are choked before they can hold a note.
   python build_chest.py <work folder with dl/> <repo root> [name ...]
   dl/<key>.wav: the recordings of ../fight/sources.json and those of sources.json here (key -> archive.org item and file; all CC0). big is a flac there: turn it into wav first"""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "fight"))
from build_fight import *
import build_fight as BF
OUT = f'{ROOT}/game/vista/snd/fight/chest'
def latch():
    """a heavy iron hasp snaps up off its staple and drops against the plate: bite, clack, a short rattle"""
    return [fade(add((strike('mg_metdoor', .45, .3, 1.25, 120, 9000, 16, 4), 0, -2), (strike('mg_foley', 5.14, .2, .8, 200, 11000, 22, 4), 0, 0), (strike('latch', .01, .2, .7, 150, 12000, 14, 4), .004, 0),
        (strike('mg_clank1', 1.79, .2, .8, 160, 9000, 18, 4), .085, -3), (strike('wg_wm', 14.75, .16, .8, 60, 1500, 18), .087, -4), (strike('mg_foley', 12.83, .14, .95, 300, 10000, 28, 4), .15, -10), (strike('latch', .33, .2, .8, 200, 12000, 14, 4), .19, -8))[:int(.5*SR)], .0008, .14)]
def lid():
    """old oak and iron straps heaved up: it sticks, gives, groans, lets go. .55 s, then the slam has it"""
    n = int(.56*SR); rng = R(601); a = fit(warp(rubs('wo_vlarge', 1.02, 1.95, 1, 70, 9000, 4), [.6, 1.0, .7, 1.2, 1.5]), n); g = fit(rubs('mg_gear2', 5.0, 6.15, .8, 250, 7000, 4), n)
    return [fade(shape(add((a*jolt(n, rng, 15, 9, .03), 0, 0), (g*jolt(n, rng, 16, 10, .02), 0, -8), (strike('wo_brl', 1.36, .3, .7, 45, 900, 10), 0, -3), (rubs('wo_giant', 46, 46.6, 1, 50, 400, 4), 0, -6))[:n], [(0, -4), (.12, -6), (.38, 0), (.50, -3), (.56, -14)]), .004, .07)]
def slam():
    """thrown right back: oak and iron hit the stops, the whole coffer answers, a second lighter knock when it settles"""
    return [fade(add((strike('wo_brl', 18.55, .6, .68, 38, 4000, 6), 0, 0), (strike('mg_metdoor', .45, .5, .78, 60, 7000, 8, 4), 0, -3), (strike('im_hollow', 9.17, .4, .6, 45, 3000, 8), .002, -2), (strike('mg_foley', 8.05, .3, .75, 150, 9000, 13, 4), .004, -5), (strike('q_sand', 7.73, .35, .6, 34, 300, 7), 0, -2),
        (strike('wo_brl', 1.36, .35, .85, 55, 3000, 10), .20, -7), (strike('mg_clank1', 3.17, .25, .8, 150, 8000, 14, 4), .205, -10), (strike('wo_brl', 30.95, .3, .95, 60, 2500, 12), .36, -15))[:int(.9*SR)], .0008, .25)]
def gust():
    """a deep breath of air let go: low, wide, no fire in it. Rises in .18 s and is a long time leaving"""
    o = []; n = int(2.3*SR); rng = R(603)
    a = lp(fit(rubs('f_torch', 2.0, 4.6, .42, 40, 1500, 4), n), 900); w = lp(hp(rng.standard_normal(n), 60), 420); w = even(w); hiss = even(lp(hp(rng.standard_normal(n), 900), 4200)); t = np.arange(n)/SR
    up = lambda r, d: np.clip(t/r, 0, 1)**1.6*np.exp(-np.clip(t-r, 0, None)*d)
    return [fade(add((a*up(.16, 1.6), 0, 0), (w*up(.20, 2.1), 0, -1), (hiss*up(.12, 3.2), 0, -15))[:n], .004, .5)]
BIG = [.02, .57, 1.98, 4.13, 24.14, 33.74, 44.34, 54.41, 62.92, 64.51, 85.2, 89.03, 95.28, 111.94]
def coin():
    """one thick coin on stone, twice or three times and still: short, dull at the edges, never a ping that sings"""
    rng = R(604); o = []
    for i in range(6):
        p = []; t, g, d = 0., 0., rng.uniform(.10, .15)
        for k in range(3+i % 2): p.append((strike('big', BIG[(i*3+k) % len(BIG)], .14, rng.uniform(.62, .8), 500, 9500, 26+6*k, 7), t, g)); p.append((strike('mg_shovel', SHOV[(i+k) % len(SHOV)], .05, rng.uniform(1.1, 1.4), 700, 9000, 50, 5), t, g-7)); t += d; d *= rng.uniform(.5, .66); g -= rng.uniform(4, 6)
        o.append(fade(add(*p), .0005, .06))
    return o
def spill():
    """a handful of them shaken loose inside, all at once"""
    rng = R(605); o = []
    for i in range(2): o.append(fade(add((shape(rubs('coins', .25+1.4*i, 1.2+1.4*i, .72, 350, 9000, 6, .5), [(0, -4), (.1, 0), (.7, -14), (1.2, -30)]), 0, 0), *[(strike('big', pieces(BIG, rng), .10, rng.uniform(.7, 1.), 500, 9000, 34, 7), rng.exponential(.16), -5-rng.uniform(0, 9)) for _ in range(9)])[:int(1.0*SR)], .002, .3))
    return o
SETS = {'latch': (latch, -17, 0), 'lid': (lid, -19, 0), 'slam': (slam, -14.5, 0), 'gust': (gust, -18, 0), 'coin': (coin, -23, 0), 'spill': (spill, -21, 0)}
BF.SETS = SETS; BF.OUT = OUT
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for n in sys.argv[3:] or SETS: print('; '.join(BF.make(n)), flush=True)
