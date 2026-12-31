"""What one hears of the hero as he opens the gold chest (game/vista/snd/fight/chest/, played by js/hero-open.js): his gear and his knee in the snow, a weapon put down into it, gloves on frozen iron, the strain, the ice giving at the hinge. Nothing holds a note; he has no voice.
   python build_hero.py <work folder with dl/> <repo root> [name ...]
   dl/<key>.wav: recordings of ../fight/sources.json, and for the ice a_brk, sr_iceslab, n_snap, a_crackle of ../serpent/sources.json. All CC0, all used by the game before"""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "fight"))
from build_fight import *
import build_fight as BF
OUT = f'{ROOT}/game/vista/snd/fight/chest'
def gear():
    """leather and buckles as he goes down"""
    return [fade(add((shape(rubs('mg_saddle', .55, 1.35, .85, 120, 7000, 5), [(0, -10), (.12, 0), (.45, -8), (.8, -24)]), 0, 0), (shape(rubs('bo_heavy', 27.6, 28.5, .9, 90, 4500), [(0, -8), (.15, 0), (.7, -22)]), 0, -4), (shape(rubs('mg_gear1', 1.3, 1.9, .9, 400, 7000), [(0, -14), (.2, -4), (.6, -26)]), .06, -12))[:int(.75*SR)], .01, .2)]
def knee():
    """his knee into the snow, and what hangs on him after it"""
    return [fade(add((strike('a_body', 22.42, .32, .82, 50, 3800, 9), 0, 0), (strike('q_sand', 7.12, .3, .8, 40, 800, 10), 0, -3), (shape(rubs('mg_saddle', 1.25, 1.7, .9, 200, 6000), [(0, 0), (.4, -22)]), .03, -13))[:int(.45*SR)], .001, .15)]
def plant():
    """a point or a shaft driven into frozen snow"""
    return [fade(add((strike('mg_shovel', t, .22, r, 90, 7000, 14, 5), 0, 0), (strike('a_body', b, .22, .95, 60, 3000, 13), .004, -4), (strike('mg_hits', h, .10, .9, 250, 6000, 30), .002, -12))[:int(.32*SR)], .001, .12) for t, r, b, h in ((3.22, .8, 5.04, 1.42), (4.46, .75, 10.66, 11.92))]
def hands():
    """two gloves on iron that is stiff with frost: a dull pat, another, and the grip taking hold"""
    return [fade(add((strike('mg_hits', .84, .12, .8, 90, 3500, 26), 0, 0), (strike('mg_hits', 1.42, .12, .74, 90, 3200, 26), .055, -2), (strike('mg_foley', 12.83, .08, .7, 180, 3500, 45, 4), .057, -12), (shape(rubs('m_fric', 5.3, 5.75, .7, 200, 3200, 4), [(0, -12), (.12, 0), (.35, -22)]), .10, -12))[:int(.5*SR)], .001, .15)]
def strain():
    """he pulls and it does not come: straps and oak take the load, in catches"""
    n = int(.50*SR); rng = R(611); a = fit(warp(rubs('wo_vlarge', 1.0, 1.7, .8, 70, 5000, 4), [.35, .55, .3, .6]), n); g = fit(rubs('mg_saddle', .6, 1.3, .7, 120, 4000, 5), n)
    return [fade(shape(add((a*jolt(n, rng, 18, 12, .02), 0, 0), (g, 0, -6))[:n], [(0, -20), (.12, -6), (.38, 0), (.50, -12)]), .02, .06)]
def frost():
    """ice on the hinge gives: one crack that warns, one that is through, and the crumbs of it"""
    rng = R(612); o = []
    for k, t, r, L in (('n_snap', 1.8, .8, .22), ('sr_iceslab', .04, 1.05, .42)): o.append(fade(add((strike(k, t, .2, r, 200, 13000, 18, 5), 0, 0), (strike('a_brk', 1.42, .16, 1.1, 500, 14000, 26, 5), .003, -5), *[(strike('a_crackle', pieces([.1, .6, 1.7, 4.38, 5.7], rng), .04, rng.uniform(.8, 1.2), 1200, k_=55), .02+rng.exponential(L*.3), -9-rng.uniform(0, 10)) for _ in range(9)])[:int(L*SR)], .0008, .12))
    return o
SETS = {'gear': (gear, -27, 0), 'knee': (knee, -20, 0), 'plant': (plant, -20, 0), 'hands': (hands, -23, 0), 'strain': (strain, -23, 0), 'frost': (frost, -18, 0)}
for n in ('gear', 'knee', 'hands', 'strain'): SETS.pop(n)   # made by ../real/real.py since: the seconds of mg_saddle they were cut from are the recordist reading out his number
BF.SETS = SETS; BF.OUT = OUT
if __name__ == '__main__':
    for n in sys.argv[3:] or SETS: print('; '.join(BF.make(n)), flush=True)
