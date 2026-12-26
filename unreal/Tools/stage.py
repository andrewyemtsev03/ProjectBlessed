"""What stands where in the storm-night shrine (metres, glTF axes, like layout.py). Posts, waymarkers, braziers follow the terrain artist's anchors.json; lamps, candles and small things are set by hand here."""
import math, numpy as np, layout as L
br, near, al = L.br, L.near, L.al
A32 = -.5585
_g = None
def ground(x, z):
    """height of the walkable plan at a place"""
    p = np.array([x, z])
    if abs(p @ L.A) < 4.6 and abs(p @ L.N) < 1.75: return 0.0
    if L.polydist(L.LANDING, np.array([[x]]), np.array([[z]]))[0, 0] > -.15: return 0.0
    import blockout as B; return float(np.ravel(B.ground(x, z))[0])
def P(x, z, r=0.0, y=None, s=1.0): return dict(pos=(x, ground(x, z) if y is None else y, z), rot=r, s=s)
# ---- posts: runs of chain, in order. rot = glTF rotation about y
RUNS = dict(far=[P(-5.0, -6.45, -.892), P(-3.75, -4.9, -1.053), P(-3.392, -3.629, -.7635), P(-.668, -1.95, -.5553, .0), P(2.046, -.255, -.5616, .0), P(4.749, 1.458, -.4674), P(8.0, 2.75, -.164), P(11.35, 2.55, .06)],
            path=[P(3.392, 3.629, -.7107), P(5.977, 5.854, -.6745), P(7.623, 7.012, -.6131)],
            deck=[P(-4.749, -1.458, -.6713), P(-1.9 * L.A[0] - 1.30 * L.N[0], -1.9 * L.A[1] - 1.30 * L.N[1], A32, .0), P(1.6 * L.A[0] - 1.30 * L.N[0], 1.6 * L.A[1] - 1.30 * L.N[1], A32, .0), P(3.392, 3.629, -.7107)],
            stair=[P(-13.401, -3.786, .3), P(-11.2, -1.75, -.5)])
POSTS = [p for k in ('far', 'path', 'stair') for p in RUNS[k]] + RUNS['deck'][:3]
ALCOVE = dict(pos=(*(L.ALC - L.F * 1.25)[:1], 0.0, (L.ALC - L.F * 1.25)[1]), rot=math.radians(L.FAC), s=1.0)
def inside(x, y, z):                                  # a point given in the alcove's own axes
    c, s = math.cos(ALCOVE['rot']), math.sin(ALCOVE['rot']); a = ALCOVE['pos']; return (a[0] + c * x + s * z, a[1] + y, a[2] - s * x + c * z)
STATUE = dict(pos=inside(0, .2, .15), rot=ALCOVE['rot'], s=1.0)
FIRE = P(-7.45, -4.95, .4, -.002); COLD = P(12.35, 5.45, -.349)
WAY = [P(4.9, 7.75, .314, s=1.15), P(13.75, 1.75, -.419, s=1.2), P(14.05, 4.55, -.489, s=1.1)]
# ---- lanterns on the prop artist's tall crook: pole .33 m from the post, hook 2.4 m up and .6 m further out. arm = glTF rotation of the crook (it reaches along +Z)
def toward(dx, dz): return math.atan2(dx, dz)
_A, _N = L.A, L.N
LAMPS = [dict(post=RUNS['far'][2], arm=toward(*(-_A - .75 * _N))), dict(post=RUNS['far'][5], arm=toward(*(_A * .85 - _N))), dict(post=RUNS['path'][1], arm=toward(*(_N * .8 + _A * .5)))]
LS = 1.25                                              # the lantern itself a little larger than life, it must read from 17 m
def lamp(l):
    x, y, z = l['post']['pos']; a = l['arm']; s, c = math.sin(a), math.cos(a); l['post']['rot'] = a + math.pi; return dict(pole=(x + .33 * s, y, z + .33 * c), hook=(x + .93 * s, y + 2.4, z + .93 * c), arm=a)
LANTERNS = [lamp(l) for l in LAMPS]
# ---- candles: kind a (15), b (9), c (5 flames); at feet of posts and stones and in the alcove
def by(p, dx, dz, k, r=0.0): x, y, z = p['pos']; return dict(kind=k, **P(x + dx, z + dz, r, None if y != 0 else 0.0))
CANDLES = [by(RUNS['far'][2], .10, .42, 'b', -.4), by(RUNS['far'][3], -.12, .42, 'b', -.6), by(RUNS['far'][4], -.10, .43, 'c', .4), by(RUNS['far'][5], -.36, .28, 'b', -.3), by(RUNS['deck'][0], -.10, -.42, 'c', 2.4), by(RUNS['far'][0], -.30, .36, 'c', .2),
           by(RUNS['path'][1], .42, .05, 'c', 1.2), by(WAY[0], .10, .38, 'b', .3), by(WAY[1], -.18, .42, 'a', -.4), by(WAY[2], -.30, .36, 'b', -.5), by(RUNS['far'][6], -.05, .42, 'c', .1),
           dict(kind='a', pos=inside(-1.02, .2, .98), rot=ALCOVE['rot'] + .1, s=1.15), dict(kind='b', pos=inside(1.05, .2, .92), rot=ALCOVE['rot'] - .2, s=1.15), dict(kind='c', pos=inside(-1.75, 0, 1.55), rot=ALCOVE['rot'], s=1.1), dict(kind='b', pos=inside(1.8, 0, 1.6), rot=ALCOVE['rot'] + .5, s=1.1)]
OFFER = [dict(kind='offerings', pos=inside(.25, 0, 1.75), rot=ALCOVE['rot'] + .15, s=1.0)]
SWORDS = [dict(kind='sword_a', pos=inside(-2.25, .02, 1.95), rot=ALCOVE['rot'] + .3, s=1.12), dict(kind='sword_b', pos=inside(-2.75, .02, 2.45), rot=ALCOVE['rot'] - .5, s=1.1), dict(kind='sword_c', pos=inside(-1.75, .0, 2.55), rot=ALCOVE['rot'] + .9, s=1.05), dict(kind='sword_b', **P(12.9, 2.6, .5)), dict(kind='sword_a', **P(5.6, 7.2, -.6))]
CROWS = [dict(pos=(RUNS['path'][2]['pos'][0], RUNS['path'][2]['pos'][1] + 1.2, RUNS['path'][2]['pos'][2]), rot=-.9, s=1.0), dict(pos=(RUNS['far'][4]['pos'][0], 1.2, RUNS['far'][4]['pos'][2]), rot=2.2, s=1.0), dict(pos=inside(1.35, 3.9, .7), rot=.6, s=1.0)]
TUFTS = [(9.9, 3.6, 'shrub', .7), (10.9, 3.3, 'grass_a', 1.3), (12.9, 3.7, 'grass_b', 1.4), (13.1, 6.3, 'shrub', .8), (13.6, 7.6, 'grass_a', 1.5), (6.8, 7.6, 'grass_b', 1.3), (5.9, 8.4, 'shrub', .75), (4.1, 6.9, 'grass_a', 1.3), (8.7, 8.9, 'grass_a', 1.4), (9.4, 10.6, 'shrub', .7), (13.1, 9.6, 'grass_b', 1.4), (12.9, 11.6, 'shrub', .8), (6.7, 2.4, 'grass_b', 1.3), (9.3, 2.1, 'grass_a', 1.3), (14.7, 3.0, 'shrub', .85), (9.7, 12.6, 'grass_a', 1.4), (13.6, 13.4, 'grass_a', 1.5), (4.0, 5.0, 'grass_b', 1.1)]
PLANTS = [dict(kind=k, **P(x, z, x * 2.7 + z, s=s)) for x, z, k, s in TUFTS]
# ---- warm spots that melt the snow: x, y, z in Unreal cm, radius. 0 is the brazier; then lanterns (the spot under them), then candles
U = lambda p: (p[0] * 100, p[2] * 100, p[1] * 100)
HEAT0 = (*U(FIRE['pos'])[:2], 30, 500)
HEATS = [(U(l['hook'])[0], U(l['hook'])[1], U(l['pole'])[2], 135) for l in LANTERNS] + [(*U(c['pos']), dict(a=74, b=62, c=50)[c['kind']]) for c in CANDLES[:13]]
if __name__ == '__main__':
    for k in ('LANTERNS', 'CANDLES', 'POSTS', 'HEATS'): print(k); [print('  ', x) for x in globals()[k]]
