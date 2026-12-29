"""Makes the sounds of The Still Heart (game/vista/snd/frost/) from CC0 recordings of real ice, snow and air. Kit: ../serpent/build_serpent.py and what that borrows.
   python build_frost.py <work folder with dl/> <repo root> [name ...]      dl/<key>.wav: ../serpent/sources.json (key -> archive.org item and file)
   Nothing is synthesised and nothing may hold a note (untune). No glass, pottery or metal: they ring. Every sound but `rush` starts on its attack."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'serpent'))
from build_serpent import *
OUT = f'{ROOT}/game/vista/snd/frost'
TICK = lambda: [('a_crackle', t) for t in (.1, .6, 1.7, 4.38, 5.7, 6.35, 6.74)]+[('n_snap', t) for t in (1.43, 1.8, 3.07, 4.03)]+[('a_brk', 1.42), ('a_brk', .04)]
SHARD = lambda: [('a_brk', t) for t in onsets('a_brk', 0, 2.1, 6, 1500, .1)]+[('sr_iceslab', t) for t in onsets('sr_iceslab', 0, 2.6, 8, 1500, .1)]+[('sr_icelarge', t) for t in onsets('sr_icelarge', 0, 2.8, 8, 1500, .1)]
def ticks(T, rng, *p, lo=1400, r=(.8, 1.3)): return grains(TICK(), T, ramp(*p), rng, .035, r, lo, 15000, 60, fall=11)
def fall(T, rng, *p, r=(.7, 1.15), lo=700): return grains(SHARD(), T, ramp(*p), rng, .07, r, lo, 15000, 34, fall=12)

def rush(i, rng):
    """the cold leaves his hand: a dull shove of air, a hiss that opens and runs out ahead, frost creeping after it"""
    T = 1.0; a = [21.2, 23.4][i]
    return cutto(add((shape(air('sr_exting', a, T, .8, 700, 9000), [(0, -26), (.05, -8), (.13, 0), (.26, -4), (.55, -17), (T, -40)]), 0, 0),
        (shape(air('w_dull', [6, 19][i], T, 1.6, 50, 700), [(0, -20), (.06, -3), (.14, 0), (.32, -8), (T, -36)]), 0, 0),
        (strike('a_body', [5.07, 10.65][i], .4, .7, 45, 1200, 8), .03, -5),
        (shape(ticks(.8, rng, (0, 10), (.15, 55), (.8, 8)), [(0, -14), (.15, 0), (.8, -20)]), .08, -9)), T, .012, .3)
def freeze(i, rng):
    """he stands still: one hard dry crack, and the ice settling on him"""
    k, q, r = [('a_brk', 1.42, 1.0), ('sr_iceslab', .04, 1.25), ('a_brk', .04, 1.1), ('sr_icelarge', .4, 1.3)][i]
    return cutto(add((strike(k, q, .16, r, 350, 15000, 26, 5), 0, 0), (strike('n_snap', [1.43, 1.8, 3.07, 4.03][i], .08, .85, 250, 9000, 40), .001, -4),
        (shape(ticks(.3, rng, (0, 90), (.12, 45), (.3, 8)), [(0, 0), (.3, -18)]), .015, -8)), .36, .0008, .12)
BRK = [('sr_iceslab', .04, .95, 'a_brk', 1.42), ('sr_icelarge', .4, 1.05, 'a_brk', .04), ('sr_iceslab', 1.42, 1.05, 'a_brk', 1.42), ('sr_icelarge', .4, .9, 'a_brk', 1.42)]
def shatter(i, rng):
    """one of them breaks: a crack, the body of it going to pieces, pieces on the ground"""
    k, q, r, k2, q2 = BRK[i]
    return cutto(add((strike(k, q, .6, r, 90, 15000, 7, 5), 0, 0), (strike(k2, q2, .3, .85, 500, 15000, 14, 5), .002, -1), (strike('n_snap', [1.43, 3.07, 1.8, 4.03][i], .12, .6, 120, 9000, 22), 0, -4),
        (strike('a_body', [10.65, 5.07, 22.42, 5.07][i], .25, .8, 60, 900, 14), .002, -6), (shape(fall(.7, rng, (0, 80), (.2, 45), (.7, 5)), [(0, 0), (.2, -4), (.7, -20)]), .03, -6)), .8, .0008, .22)
def many(i, rng):
    """several at once: not louder but larger. Lower, twice broken within a few hundredths, and a longer fall of pieces"""
    return cutto(add((strike('sr_iceslab', [.04, 1.42][i], 1.0, .68, 60, 14000, 4.5, 5), 0, 0), (strike('sr_icelarge', .4, .8, [.8, .72][i], 80, 15000, 6, 5), .035, -1), (strike('a_brk', [1.42, .04][i], .3, .8, 500, 15000, 13, 5), .001, 0), (strike('a_brk', [.04, 1.42][i], .3, .95, 700, 15000, 14, 5), .075, -4),
        (strike('sr_mine', [14.28, 21.6][i], .4, .6, 40, 500, 10), .002, -4), (shape(fall(1.05, rng, (0, 110), (.3, 70), (1.05, 6)), [(0, 0), (.3, -4), (1.05, -22)]), .04, -4)), 1.2, .0008, .35)
def shard(i, rng):
    """a second body going, beside the main break: only pieces, no weight"""
    p = SHARD(); k, q = p[[0, 7, 14, 3][i] % len(p)]
    return cutto(add((strike(k, q, .2, [1.15, 1.3, 1.2, 1.4][i], 900, 15000, 18, 5), 0, 0), (shape(fall(.35, rng, (0, 60), (.35, 8), lo=1100, r=(.9, 1.4)), [(0, 0), (.35, -16)]), .02, -5)), .42, .0008, .15)
def thaw(i, rng):
    """it lets go of him: a breath of loose snow and two or three dull ticks"""
    return cutto(add((shape(air('a_body', [5.2, 10.8, 22.6][i], .34, .8, 300, 3500), [(0, -14), (.07, 0), (.34, -24)]), 0, 0), (ticks(.24, rng, (0, 14), (.24, 6), lo=900, r=(.6, .85)), .02, -7)), .36, .02, .16)

# recipe, how many, loudest 50 ms through the ear's filter
SET = {'rush': (rush, 2, -15), 'freeze': (freeze, 4, -17), 'shatter': (shatter, 4, -12.5), 'many': (many, 2, -11), 'shard': (shard, 4, -18), 'thaw': (thaw, 3, -36)}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name, (fn, n, want) in SET.items():
        if sys.argv[3:] and name not in sys.argv[3:]: continue
        for i in range(n):
            x = hp(fn(i, R(4100+sum(map(ord, name))*7+i*13)), 35); x = x*lin(want-loud(x))
            for _ in range(4): y = squash(x, .8); x = x*lin(want-loud(y))
            y = signal.resample_poly(np.clip(squash(x, .8), -.88, .88), 147, 160); sf.write(f'{OUT}/{name}{i}.wav', y, HZ, subtype='PCM_16'); print(name, i, len(y)/HZ, round(db(abs(y).max()), 1), round(loud(signal.resample_poly(y, 160, 147)), 1))
