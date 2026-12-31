"""Makes the sounds of the two-headed serpent (game/vista/snd/fight/serpent/) from CC0 recordings. Kit: ../fight/build_fight.py and what that borrows.
   python build_serpent.py <work folder with dl/> <repo root> [group ...]      dl/<key>.wav: sources.json (key -> archive.org item and file)
   ICE is brittle: cracks, bones, nuts, sherds, a freezing hiss; most of it above 1.5 kHz. FIRE is dry coal: boulders, gravel, a furnace, a flame thrower, embers; most of it below 1.2 kHz. That is how one hears which head it is.
   Nothing is synthesised and nothing may hold a note (untune). Writes sounds.json: file, group, seconds, loop."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fight'))
from build_fight import *; import json
OUT = f'{ROOT}/game/vista/snd/fight/serpent'; E2 = ('ice', 'fire')
FLOOR = {'sr_horse': 2.6, 'sr_horse2': 3, 'n_nuts': 2, 'c_brick': 0}
# ---- kit -------------------------------------------------------------------------------------------------------------------
_h = {}
def onsets(k, a=0, b=1e9, n=12, lo=300, gap=.16):
    """where something strikes in a recording: its n clearest blows between a and b"""
    key = (k, a, b, n, lo)
    if key not in _h:
        x = hp(src(k), lo); w = 480; e = np.sqrt(np.add.reduceat(x**2, np.arange(0, len(x)-w, w))/w)+1e-7; f = np.r_[0, np.diff(np.log(e))].clip(0)*e; t = np.arange(len(e))*w/SR; f[(t < a) | (t > b)] = 0; o = []
        while len(o) < n and f.max() > 0: i = int(f.argmax()); o.append(round(t[i], 3)); f[max(0, i-int(gap*100)):i+int(gap*100)] = 0
        _h[key] = sorted(o)
    return _h[key]
def loudest(k, L, n, a=0, b=1e9, lo=100, hi=12000):
    """the n loudest stretches of L seconds between a and b that do not overlap"""
    key = (k, 'L', L, n, a, b, lo)
    if key not in _h:
        x = band(src(k), lo, hi) if callable(band) else src(k); c = np.cumsum(np.r_[0, x**2]); w = int(L*SR); i = np.arange(int(a*SR), int(min(b*SR, len(x)))-w, 480); e = (c[i+w]-c[i]).copy(); o = []
        while len(o) < n and len(e) and e.max() > 0: j = int(e.argmax()); o.append(i[j]/SR); e[max(0, j-int(L*100)):j+int(L*100)] = 0
        _h[key] = o
    return _h[key]
def band(x, lo, hi): return lp(hp(x, lo), hi)
def grains(pool, T, rate, rng, L=.04, r=(.8, 1.2), lo=500, hi=15000, k_=45, level=lambda t: 0, fall=9, tune=4):
    """a rattle: single small blows out of many recordings, at a rate that goes with time. Uneven, so that it never hums"""
    o = np.zeros(int((T+.3)*SR)); t = rng.exponential(1/rate(0))*.4; bank = [strike(k, q, L, rr, lo, hi, k_, tune) for k, q in pool for rr in (rng.uniform(*r), rng.uniform(*r))]
    while t < T:
        x = bank[int(rng.integers(0, len(bank)))]; i = int(t*SR); o[i:i+len(x)] += x*lin(level(t)-rng.uniform(0, fall)); t += rng.gamma(1.7, 1/max(.5, rate(t))/1.7)+.002
    return even(o[:int(T*SR)])
def ramp(*p): return lambda t: float(np.interp(t, [a for a, _ in p], [b for _, b in p]))
def air(k, a, L, r=1., lo=80, hi=14000, tune=4.5): return fit(rubs(k, a, a+L*r+.05, r, lo, hi, tune), int(L*SR))
def cutto(x, T, a=.004, b=.05): return fade(x[:int(T*SR)], a, b)
def rough(n, rng, lo=9, hi=26, depth=9):
    """the uneven flutter of a very large throat: gain that shakes, never at one speed"""
    t = np.cumsum(1/rng.uniform(lo, hi, 4000)); g = rng.uniform(-depth, 0, 4000); g[::2] = 0; return 10**(np.interp(np.arange(n)/SR, t, g)/20)
BONE = lambda n=14: [('n_bones', t) for t in onsets('n_bones', 5, 200, n, 1200)]
ICETICK = lambda: [('a_crackle', t) for t in (.1, .6, 1.7, 4.38, 5.7, 6.35, 6.74)]+[('n_snap', t) for t in (1.43, 1.8, 3.07, 4.03)]+[('a_brk', 1.42), ('a_brk', .04)]
SHERD = lambda: [('c_pot', t) for t in onsets('c_pot', 0, 17, 10, 1500)]
NUT = lambda: [('n_nuts', t) for t in onsets('n_nuts', 80, 90.5, 14, 1500, .1)]
COAL = lambda: [('c_brick', t) for t in onsets('c_brick', 0, 16.5, 8, 250)]+[('a_stone', .6), ('a_stone', 5.1)]+[('v_gravel', t) for t in onsets('v_gravel', 1, 11, 8, 300)]+[('sr_rocks', t) for t in onsets('sr_rocks', 20, 27, 6, 300)]
EMB = lambda: [('q_corn', t) for t in onsets('q_corn', 2, 33, 16, 1500)]+[('fi_wood', t) for t in onsets('fi_wood', 6, 70, 16, 1500)]
def cracks(T, rng, a, b, g=0): return grains(ICETICK()+SHERD()[:5], T, ramp((0, a), (T, b)), rng, .05, (.75, 1.25), 900, 15000, 42, lambda t: g, 10)
def iceair(T, rng, i=0, r=.8, lo=1400): return air('sr_exting', 20.9+i*.9, T, r, lo, 14000)*rough(int(T*SR), rng, 14, 40, 5)
def grind(T, rng, i=0, r=.7, hi=1800):
    n = int(T*SR); a = [29.2, 31.0, 32.8, 30.1][i % 4]; return add((air('sr_rocks', a, T, r, 90, hi), 0, 0), (air('sr_bould', [13.2, 14.9, 16.3, 24.6][i % 4], T, r, 60, hi*.7)*jolt(n, rng, 9, 9, .05), 0, -2), (air('sr_gravdrag', [19.2, 28.0, 33.0, 23.2][i % 4], T, r, 250, hi*1.6)*jolt(n, rng, 16, 12, .03), 0, -4))
def roar(T, i=0, r=.8, hi=1600): return add((air('sr_thrower', 40+i*7, T, r, 60, hi), 0, 0), (air('h_furn', 1+i%4*2.2, T, r, 45, 600), 0, -3))
def throat(T, rng, i=0, r=.5, hi=1500): n = int(T*SR); return air('sr_lion', [8.0, 4.1, 11.4, 8.66][i % 4], T, r, 60, hi, 3.5)*rough(n, rng, 11, 24, 8)
def snort(i, L, r=.45, lo=60, hi=5000): return cutto(speed(untune(cut('sr_elsnort', [7.12, 7.95, 5.42, 1.0][i % 4]-.03, [7.12, 7.95, 5.42, 1.0][i % 4]+L*r), 6), r), L, .02, L*.4)
def earth(L, i=0, r=.6): return add((strike('sr_mine', [14.28, 11.0, 21.6, 25.28][i % 4], L, r, 30, 900, 5), 0, 0), (strike('sr_thumps', [.52, 2.68, 3.4, 12.1][i % 4], L, r*.9, 28, 700, 5), 0, -2), (strike('a_body', [5.07, 10.65, 22.42, 5.07][i % 4], L, r, 60, 5000, 6), 0, -4))
def soil(T, i=0, r=.75, hi=6000): return add((air('q_strug', [3.8, 5.0, 10.5, 12.0][i % 4], T, r, 90, hi), 0, 0), (air('q_mdirt', [3, 5.5, 8.2, 1][i % 4], T, r, 90, hi), 0, -4))
def stalks(T, i=0, r=.85): return add((air('q_straw', [6.8, 7.8, 11.6, 21][i % 4], T, r, 500, 11000), 0, 0), (air('sr_grass', [4, 9, 14, 18][i % 4], T, r, 700, 9000), 0, -3))
def pick(e, ice, fire): return ice() if e == 'ice' else fire()
two = lambda f, n: {e: (lambda e=e: [f(e, i, R(7000+sum(map(ord, f.__name__))*7+i*13+(e == 'fire')*101)) for i in range(n)]) for e in E2}
one = lambda f, n: lambda: [f(i, R(9000+sum(map(ord, f.__name__))*7+i*13)) for i in range(n)]
# ---- asleep -------------------------------------------------------------------------------------------------------------------
def sleep_in(i, rng):
    """a slow draught into some forty metres of her; the coils lift and the scales shift on each other"""
    T = 4.7; x = add((air('sr_resp', [2.85, 7.2][i], T, .23, 90, 2600, 3.5), 0, 0), (air('w_dull', 5+i*9, T, .8, 60, 420), 0, -4), (air('sr_leath', [7.2, 7.9][i], T, .35, 90, 1500), 0, -9), (grains(BONE(8), T, ramp((0, 1), (3.5, 5), (T, 2)), rng, .05, (.5, .7), 250, 5000, 35), 0, -14)); return cutto(shape(x, [(0, -24), (1.2, -8), (3.2, 0), (4.2, -7), (T, -26)]), T, .4, .6)
def sleep_out(e, i, rng):
    T = 5.2; b = air('sr_elsnort', [7.1, 7.93][i], T, .135, 50, 1800, 4)
    x = pick(e, lambda: add((b, 0, -6), (iceair(T, rng, i, .7, 1800), 0, -3), (cracks(T, rng, 5, 2), 0, -12)), lambda: add((b, 0, 0), (roar(T, i, .6, 700), 0, -3), (throat(T, rng, 2, .34, 700), 0, -8), (grains(EMB(), T, ramp((0, 4), (T, 1.5)), rng, .05, (.8, 1.1), 900, 14000, 40, tune=0), 0, -15)))
    return cutto(shape(x, [(0, -22), (.6, -3), (1.3, 0), (3, -7), (T, -30)]), T, .15, .9)
def settle(i, rng):
    """asleep: a few heavy scales slip down on each other"""
    T = .9; return cutto(add((grains(BONE(10)+COAL()[:6], .55, ramp((0, 14), (.55, 4)), rng, .07, (.45, .65), 160, 4500, 26, lambda t: -14*t), 0, 0), (shape(air('sr_leath', [7.3, 8.2, 3.2, 11.4, 6.5][i], T, .5, 100, 1400), [(0, -8), (.15, 0), (T, -22)]), 0, -5), (shape(soil(T, i, .6, 2500), [(0, -6), (T, -20)]), 0, -7)), T, .01, .3)
def sleeps(i, rng):
    """she lets herself down into her own coils and breathes out"""
    T = 4.4; return cutto(add((shape(soil(T, 1, .55, 2500), [(0, -8), (.5, 0), (2.2, -14), (T, -36)]), 0, -2), (earth(1.2, 1, .5), .5, -3), (earth(1.2, 2, .55), 1.25, -7), (shape(grains(BONE(12)+COAL()[:6], 2.4, ramp((0, 16), (2.4, 3)), rng, .07, (.45, .7), 160, 5000, 26), [(0, 0), (2.4, -16)]), .3, -6), (shape(air('sr_elsnort', 7.1, 3.2, .15, 50, 1600, 4), [(0, -20), (.4, 0), (1.4, -4), (3.2, -28)]), 1.2, -3)), T, .05, .8)
# ---- waking -----------------------------------------------------------------------------------------------------------------------
def tremble(i, rng):
    """1.7 s: the coils draw together like a fist, the ground shakes, crumbs jump"""
    T = 2.1; n = int(T*SR); return cutto(shape(add((air('sr_land2', 30, T, .55, 28, 700)*rough(n, rng, 8, 19, 8), 0, 0), (air('t_lfe', 6, T, .8, 28, 160), 0, -3), (grains(COAL(), T, ramp((0, 8), (1.5, 30), (T, 6)), rng, .05, (.7, 1.1), 250, 7000, 35), 0, -8), (air('sr_leath', 7.1, T, .4, 80, 1200), 0, -6)), [(0, -20), (.9, -5), (1.45, 0), (T, -26)]), T, .05, .4)
def up(e, i, rng):
    def ice():
        T = 3.0; return cutto(add((strike('sr_icelarge', .4, 1.4, .72, 90, 14000, 2.5, 5), .06, -1), (strike('sr_iceslab', 1.42, .9, .7, 90, 12000, 4, 5), .82, -4), (cracks(1.9, rng, 34, 6), .05, -5), (shape(air('a_ice', 1, T, .6, 60, 2200), [(0, -6), (.5, 0), (1.8, -8), (T, -30)]), 0, -5), (shape(iceair(1.7, rng, 1, .7), [(0, -26), (.7, 0), (1.7, -24)]), 1.1, -7), (shape(soil(1.6, 0, .6, 3000), [(0, 0), (1.6, -24)]), 0, -6)), T, .003, .6)
    def fire():
        T = 2.6; return cutto(add((earth(1.6, 0, .5), 0, 0), (strike('sr_volc2', 7.45, 1.6, .75, 35, 3500, 2, 5), 0, 0), (strike('sr_quake', onsets('sr_quake', 11, 33, 6, 200)[2], 1.1, .7, 70, 6000, 3), .03, -2), (shape(roar(2.2, 3, .75, 2600), [(0, -14), (.35, 0), (1.1, -5), (2.2, -28)]), .05, -1), (shape(throat(1.6, rng, 0, .5, 1800), [(0, -12), (.4, 0), (1.6, -22)]), .25, -3), (grains(COAL(), 1.7, ramp((0, 40), (1.7, 5)), rng, .06, (.55, .9), 180, 7000, 28, lambda t: -9*t), .05, -4), (grains(EMB(), 2.2, ramp((0, 34), (2.2, 6)), rng, .05, (.8, 1.2), 1200, 15000, 40, lambda t: -6*t, tune=0), .1, -10)), T, .002, .6)
    return pick(e, ice, fire)
def lid(e, i, rng): return pick(e, lambda: cutto(add((strike('a_brk', 1.42, .3, .8, 900, 15000, 12, 5), 0, 0), (cracks(.5, rng, 30, 6), .03, -7)), .6, .001, .2), lambda: cutto(add((strike('f_flare', .25, .7, .8, 70, 3500, 5), 0, 0), (grains(COAL(), .4, ramp((0, 26), (.4, 6)), rng, .05, (.6, .9), 250, 5000, 35), 0, -4), (grains(EMB(), .6, ramp((0, 26), (.6, 6)), rng, .04, (.9, 1.2), 1500, 15000, 45, tune=0), 0, -9)), .8, .003, .3))
def scream(e, i, rng):
    """the scream has no voice: 1.75 s of everything a throat of a metre can push out"""
    T = 2.3; sh = [(0, -18), (.26, -6), (.34, 0), (1.2, -1), (1.72, -4), (T, -34)]; n = int(T*SR)
    return cutto(shape(pick(e, lambda: add((iceair(T, rng, 2, .62, 900), 0, 0), (air('sr_hiss', 14.4, T, .42, 900, 12000), 0, -2), (strike('sr_icelarge', .4, 1.7, .85, 200, 14000, 2, 5), .3, 0), (cracks(T, rng, 30, 45), 0, -5), (air('sr_iceav', 2, T, .8, 200, 5000)*rough(n, rng, 10, 28, 9), 0, -5)),
     lambda: add((roar(T, 5, .7, 2600), 0, 0), (throat(T, rng, 0, .42, 2200), 0, -1), (air('sr_snarl', 5.75, T, .4, 60, 1800, 3)*rough(n, rng, 9, 22, 9), 0, -3), (grind(T, rng, 2, .8, 2600), 0, -3), (grains(EMB(), T, ramp((0, 10), (.5, 30)), rng, .05, (.8, 1.2), 1200, 15000, 40, tune=0), 0, -13)))[:n], sh), T, .02, .45)
# ---- warnings: what tells him which head it is -----------------------------------------------------------------------------------------
def ICEW(T, rng, i, to=60, air_=-5): return add((grains(ICETICK()+NUT(), T, ramp((0, 14), (T*.6, to*.55), (T, to)), rng, .035, (.9, 1.4), 1600, 15000, 60, ramp((0, -6), (T, 0)), 6), 0, 0), (strike('a_brk', [1.42, .04, 1.42][i % 3], .3, [1.15, .95, 1.0][i % 3], 1500, 15000, 16, 5), 0, -1), (shape(air('sr_exting', 21+i*.7, T, .95, 2200, 14500), [(0, -22), (T*.7, -4), (T, 0)]), 0, air_))
def FIREW(T, rng, i, thr=-6, hi=2600): return add((hp(grind(T, rng, i, .72, hi), 180), 0, 2), (throat(T, rng, i, .42, 900), 0, thr), (grains(COAL(), T, ramp((0, 12), (T, 26)), rng, .06, (.55, .85), 220, 3400, 26), 0, 1), (grains(COAL(), T, ramp((0, 24), (T, 42)), rng, .05, (.8, 1.1), 480, 2900, 34, ramp((0, -4), (T, 0)), 6), 0, 5), (roar(T, i, .65, 800), 0, -8))
def warnbite(e, i, rng):
    """.66 s until the head goes. Ice: ticking that runs together. Fire: coal turned over once, hard"""
    T = .68; return cutto(shape(pick(e, lambda: ICEW(T, rng, i, 75), lambda: FIREW(T, rng, i))[:int(T*SR)], [(0, -3), (.06, 0), (.3, -4), (.6, 0), (T, -14)]), T, .002, .05)
def warnslam(e, i, rng):
    """1.08 s: the whole neck stands up and hangs. Two heaves"""
    T = 1.1; return cutto(shape(add((pick(e, lambda: add((ICEW(T, rng, i, 40, -8), 0, 0), (strike('sr_iceslab', .04, .6, .9, 700, 14000, 7, 5), .42, 0)), lambda: add((FIREW(T, rng, i+1), 0, 0), (strike('sr_quake', onsets('sr_quake', 11, 33, 6, 200)[i], .6, .6, 60, 2200, 6), .42, 0))), 0, 0), (air('sr_leath', [7.2, 7.8][i], T, .4, 90, 1400), 0, -8))[:int(T*SR)], [(0, -4), (.08, -2), (.34, -10), (.44, 0), (.8, -5), (1.02, -1), (T, -14)]), T, .002, .06)
def warnbreath(e, i, rng):
    """.95 s of breath drawn in. Ice: thin freezing air sucked past teeth, frost growing. Fire: a furnace door opens and draws"""
    T = .97; n = int(T*SR); return cutto(shape(pick(e, lambda: add((air('sr_hiss', [21, 33][i], T, .7, 2600, 14000)*rough(n, rng, 18, 45, 5), 0, 0), (grains(ICETICK(), T, ramp((0, 8), (T, 50)), rng, .03, (1., 1.5), 2200, 15000, 65), 0, -4)), lambda: add((air('sr_volc2', 3.75, T, 1.2, 90, 3600)*rough(n, rng, 10, 22, 7), 0, 1), (hp(grind(T, rng, i, .7, 2600), 250), 0, -3), (roar(T, i+2, .7, 900), 0, -2), (throat(T, rng, 1, .4, 700), 0, -6), (grains(EMB(), T, ramp((0, 4), (T, 20)), rng, .05, (.8, 1.1), 900, 14000, 40, tune=0), 0, -11))), [(0, -14), (.12, -7), (.6, -1), (.9, 0), (T, -20)]), T, .02, .05)
def warnsweep(e, i, rng):
    """.85 s: she winds sixteen metres of herself up"""
    T = .88; return cutto(shape(add((soil(T, i, .6, 3000), 0, -8 if e == 'ice' else -5), (air('sr_leath', [7.3, 8.0][i], T, .38, 80, 1500), 0, -7), (pick(e, lambda: ICEW(T, rng, i, 34, -7), lambda: FIREW(T, rng, i+2, -8)), 0, 1)), [(0, -9), (.5, 0), (.8, -4), (T, -16)]), T, .01, .08)
def warnloop(e, i, rng):
    """.55 s: the head goes down for the run"""
    T = .58; return cutto(shape(add((soil(T, i+1, .7, 4000), 0, -8 if e == 'ice' else -4), (pick(e, lambda: ICEW(T, rng, i, 50, -4), lambda: FIREW(T, rng, i+1)), 0, 0)), [(0, -6), (.2, 0), (.5, -2), (T, -10)]), T, .004, .06)
def draw(e, i, rng): T = .5; return cutto(shape(pick(e, lambda: add((air('sr_hiss', [8.5, 12][i], T, .75, 2200, 14000), 0, 0), (cracks(T, rng, 14, 40), 0, -3)), lambda: add((snort(i, T, .5), 0, 0), (grind(T, rng, i, .7, 1200), 0, -3))), [(0, -12), (.35, 0), (T, -18)]), T, .02, .08)
def hiss(e, i, rng):
    """the open mouth is thrust at him: .9 s, and a tail"""
    T = 1.25; return cutto(shape(pick(e, lambda: add((air('sr_hiss', [14.35, 27.0][i], T, .62, 1200, 13500), 0, 0), (iceair(T, rng, i, .7, 900), 0, -3), (cracks(T, rng, 34, 12), 0, -4)), lambda: add((roar(T, i+3, .85, 2200), 0, 0), (throat(T, rng, i, .5, 1600), 0, -1), (grind(T, rng, i, .8, 1500), 0, -4), (grains(EMB(), T, ramp((0, 24), (T, 6)), rng, .05, (.8, 1.2), 1200, 15000, 40, tune=0), 0, -11))), [(0, -9), (.06, 0), (.7, -3), (T, -30)]), T, .006, .3)
def rattle(e, i, rng):
    """the angry scales of a neck. A loop: it lasts as long as she shakes them"""
    T = 3.4; n = int(T*SR); g = lambda pool, *a: grains(pool, T, ramp((0, 34), (.7, 46), (1.5, 30), (2.3, 48), (T, 34)), rng, *a)
    return pick(e, lambda: hp(add((g(BONE(14)+NUT(), .035, (1.1, 1.7), 1300, 15000, 60), 0, 0), (g(SHERD(), .03, (.9, 1.3), 2200, 15000, 70), 0, -4)), 900, 4), lambda: add((g(COAL(), .05, (.65, 1.0), 200, 3200, 38), 0, 0), (g(COAL()[:6], .07, (.45, .6), 110, 1200, 28), 0, -3)))
def brace(i, rng): T = .75; return cutto(shape(add((air('sr_leath', [7.1, 8.3][i], T, .35, 80, 1500), 0, 0), (soil(T, i, .55, 2200), 0, -2), (strike('sr_quake', onsets('sr_quake', 11, 33, 6, 200)[i+3], .5, .6, 60, 1800, 7), .05, -3)), [(0, -5), (.1, 0), (T, -18)]), T, .006, .2)
# ---- strikes ----------------------------------------------------------------------------------------------------------------------------
def lunge(e, i, rng):
    """tons of neck thrown forward in a fifth of a second: loudest .12 s in"""
    T = .5; n = int(T*SR); w = air('f_torch', [12.4, 9.9, 15.5][i], T, .75, 60, 2200)*10**(np.interp(np.arange(n)/SR, [0, .12, .22, T], [-14, 0, -7, -34])/20); return cutto(add((w, 0, 0), (shape(air('sr_flutter', [28.3, 11.2, 17.1][i], T, .7, 45, 700), [(0, -10), (.11, 0), (T, -28)]), 0, -1), (shape(stalks(T, i), [(0, -8), (.1, 0), (T, -26)]), 0, -9), (shape(pick(e, lambda: add((cracks(T, rng, 60, 15), 0, 0), (iceair(T, rng, i, .9), 0, -1)), lambda: add((roar(T, i, .9, 2400), 0, 0), (grains(COAL(), T, ramp((0, 40), (T, 10)), rng, .05, (.6, .9), 200, 5000, 34), 0, -2))), [(0, -6), (.1, 0), (T, -26)]), 0, -3)), T, .003, .15)
def snap(e, i, rng):
    """jaws two metres long shut on nothing, or on him"""
    c = COAL(); return pick(e, lambda: cutto(add((strike('n_snap', [2.17, 5.0, 2.26][i], .22, [.62, .55, .7][i], 180, 14000, 10, 6), 0, 0), (strike('sr_iceslab', [.04, 1.42, .04][i], .7, [.95, .85, 1.1][i], 250, 14000, 6, 5), .002, -1), (strike('a_brk', [.04, 1.42, .04][i], .4, .8, 700, 15000, 9, 5), .004, -2), (strike('wo_chop' if i % 2 else 'wo_axe', [1.25, 7.0, 11.58][i], .3, .6, 45, 900, 12), 0, -2), (cracks(.6, rng, 40, 6), .03, -8)), .85, .0008, .3),
     lambda: cutto(add((strike('wo_axe', [1.25, 11.58, 19.8][i], .4, [.55, .5, .6][i], 45, 3500, 9), 0, 0), (strike(*c[i], .4, .5, 60, 3500, 10, 4), .001, -1), (strike(*c[i+3], .3, .6, 90, 4500, 12, 4), .012, -3), (strike('sr_volc2', 7.45, .7, 1., 45, 2600, 6, 5), .004, -3), (grains(EMB(), .7, ramp((0, 60), (.7, 8)), rng, .05, (.8, 1.2), 1000, 15000, 40, lambda t: -10*t, tune=0), .01, -9), (grains(c, .4, ramp((0, 34), (.4, 6)), rng, .05, (.6, .9), 200, 5000, 32, lambda t: -14*t), .02, -7)), .85, .0008, .3))
def thud(i, rng):
    """a skull of three metres meets the ground"""
    T = 1.3; return cutto(add((earth(1.2, i, .52), 0, 0), (strike('sr_bould', onsets('sr_bould', 12, 29, 5, 100)[i], .8, .6, 35, 1500, 5), .002, -3), (strike('t_lfe', 6.2+i*3, .9, 1., 26, 140, 5, 0), 0, -3), (shape(soil(1., i, .8, 7000), [(0, 0), (.2, -8), (1., -30)]), .01, -7), (shape(stalks(.8, i), [(0, 0), (.8, -28)]), .02, -13), (shape(hp(cut('a_debris', [5.9, 10.8, 18.5][i], [7.0, 11.9, 19.6][i]), 300), [(0, -8), (.15, 0), (1.05, -26)])/.05, .1, -36)), T, .001, .4)
def drop(i, rng): T = .42; return cutto(shape(add((air('f_torch', [12.5, 10.0][i], T, .55, 40, 1200), 0, 0), (air('sr_flutter', [28.35, 11.3][i], T, .55, 40, 600), 0, 0), (stalks(T, i), 0, -13)), [(0, -16), (.24, 0), (T, -20)]), T, .01, .1)
def slam(i, rng):
    """ten metres of neck fall flat: it lands from the root to the chin, plate after plate"""
    T = 1.9; p = [(earth(1.3, i+1, .45), 0, 0), (strike('sr_quake', onsets('sr_quake', 11, 33, 6, 200)[i*2+1], 1., .65, 45, 7000, 4), .004, -1), (strike('sr_volc2', 7.45, 1.2, .8, 32, 700, 4, 5), 0, -2)]
    for j in range(7): k, t = pieces(BONE(10)+COAL(), rng); p.append((strike(k, t, .12, rng.uniform(.4, .6), 90, 5000, 20, 4), .015+j*rng.uniform(.018, .032), -5-j)); p.append((earth(.4, j, .7), .02+j*.028, -8-j))
    p += [(shape(soil(1.4, i, .7, 7000), [(0, 0), (.3, -7), (1.4, -30)]), .02, -4), (shape(stalks(1.2, i), [(0, 0), (1.2, -26)]), .03, -10), (shape(hp(cut('a_debris', [2.0, 5.9][i], [3.4, 7.3][i]), 250), [(0, -6), (.25, 0), (1.4, -26)])/.05, .12, -34)]; return cutto(add(*p), T, .001, .6)
def lies(e, i, rng):
    """the head lies there and cannot get up yet: it is open. A heavy gasp through earth, teeth tugging at the ground"""
    T = 1.5; return cutto(add((shape(snort(i, 1.2, .3), [(0, -10), (.2, 0), (1.2, -20)]), .12, 0), (shape(soil(T, i, .5, 2600)*jolt(int(T*SR), rng, 4, 16, .1), [(0, -6), (.5, 0), (T, -18)]), 0, -4), (shape(pick(e, lambda: add((iceair(T, rng, i, .7, 1600), 0, 0), (cracks(T, rng, 9, 9), 0, 0)), lambda: add((roar(T, i, .6, 900), 0, 0), (grind(T, rng, i, .5, 1100)*jolt(int(T*SR), rng, 4, 14, .1), 0, 0))), [(0, -14), (.35, 0), (T, -22)]), 0, -4)), T, .03, .4)
def rise(e, i, rng):
    T = 1.1; return cutto(add((shape(soil(T, i+1, .7, 6000), [(0, -6), (.18, 0), (.5, -8), (T, -28)]), 0, 0), (strike('sr_leath', [7.15, 8.55][i], .5, .5, 70, 2500, 6), .1, -3), (shape(pick(e, lambda: cracks(T, rng, 45, 5), lambda: grains(COAL(), T, ramp((0, 36), (T, 5)), rng, .06, (.5, .8), 160, 5000, 28)), [(0, -5), (.2, 0), (T, -22)]), 0, -2), (shape(hp(cut('a_debris', 18.4+i, 19.5+i), 300), [(0, -10), (.3, 0), (1., -24)])/.05, .1, -38)), T, .006, .35)
def sweep(i, rng):
    """sixteen metres of her go round like a flail, close over the ground"""
    T = 1.35; sh = [(0, -12), (.22, -2), (.42, 0), (.75, -5), (T, -32)]; return cutto(shape(add((air('sr_dragob', [18.8, 26.2][i], T, .75, 70, 7000), 0, -1), (air('sr_land', [12.4, 14.0][i], T, .8, 45, 4500), 0, 0), (stalks(T, i, 1.05), 0, -2), (air('f_torch', [12.4, 9.7][i], T, .7, 45, 1200), 0, -3), (grains(BONE(10)+COAL(), T, ramp((0, 20), (.4, 50), (T, 8)), rng, .05, (.5, .9), 200, 7000, 32), 0, -7)), sh), T, .015, .4)
def rush(i, rng):
    """the whole of her starts to run"""
    T = 1.7; return cutto(shape(add((air('sr_land', [11.9, 13.5][i], T, .75, 40, 4000), 0, 0), (soil(T, i, .8, 6000), 0, -2), (air('sr_elrun', [2.2, 11.9][i], T, .7, 40, 700), 0, -3), (stalks(T, i+1), 0, -7), (grains(BONE(10)+COAL(), T, ramp((0, 14), (.6, 44), (T, 14)), rng, .05, (.5, .9), 200, 7000, 32), 0, -8)), [(0, -14), (.35, 0), (.8, -3), (T, -34)]), T, .02, .6)
def crush(i, rng):
    """the coils shut: hide against hide, tons against tons"""
    T = 1.5; return cutto(add((earth(1.1, i, .5), 0, 0), (earth(.9, i+2, .6), .045, -3), (strike('sr_quake', onsets('sr_quake', 11, 33, 6, 200)[i*3], .9, .6, 50, 6000, 5), .002, -1), (shape(air('sr_rocks', [30, 32][i], 1.3, .7, 90, 3500), [(0, 0), (.3, -5), (1.3, -28)]), .01, -2), (shape(grains(BONE(12)+COAL(), 1., ramp((0, 60), (1., 6)), rng, .05, (.5, .9), 200, 8000, 30), [(0, 0), (1., -20)]), .01, -4), (shape(air('sr_leath', [7.1, 8.0][i], T, .35, 80, 1300), [(0, -10), (.4, 0), (T, -24)]), 0, -7)), T, .001, .5)
def uncoil(i, rng): T = 1.4; return cutto(shape(add((soil(T, i, .75, 5000), 0, 0), (air('sr_dragob', [19.5, 25.4][i], T, .7, 70, 5000), 0, -2), (grains(BONE(12)+COAL(), T, ramp((0, 40), (T, 6)), rng, .05, (.5, .9), 200, 7000, 32), 0, -5), (snort(i, 1., .33), .15, -5)), [(0, -6), (.2, 0), (T, -30)]), T, .01, .5)
def turn(i, rng): T = 1.3; return cutto(shape(add((air('sr_gravdrag', [27.9, 19.1][i], T, .65, 130, 6000), 0, 0), (soil(T, i, .7, 5000), 0, -1), (air('sr_land', [12.6, 15.2][i], T, .7, 45, 1500), 0, -1), (earth(.8, i, .6), .28, -4)), [(0, -10), (.25, 0), (.5, -4), (T, -30)]), T, .01, .5)
# ---- breath --------------------------------------------------------------------------------------------------------------------------------------
def breathon(e, i, rng): return pick(e, lambda: cutto(add((strike('sr_exting', 9.98, .9, .8, 200, 14500, 3, 4), 0, 0), (strike('sr_burst', .4, 1., 1., 150, 12000, 3, 4), .0, -2), (cracks(.9, rng, 60, 15), 0, -4), (strike('sr_iceslab', .04, .8, .9, 200, 14000, 5, 5), .01, -4)), 1.1, .003, .5), lambda: cutto(add((strike('sr_jets', 2.3, 1., .8, 45, 6000, 3, 4), 0, 0), (strike('sr_thrower', 6.7, 1., .9, 40, 6000, 3, 4), 0, 0), (strike('sr_volc2', 7.45, 1., .9, 35, 1500, 4, 4), 0, -2), (grains(EMB(), .9, ramp((0, 40), (.9, 14)), rng, .05, (.8, 1.2), 1000, 15000, 40, tune=0), 0, -10)), 1.2, .003, .5))
def breath(e, i, rng):
    """a loop. Ice: a gale of needles. Fire: a flame thrower with coal in it"""
    T = 6.; n = int((T+.8)*SR); t = T+.8; g = 10**(signal.savgol_filter(np.interp(np.arange(n)/SR, np.arange(0, t+.2, .11), rng.uniform(-5, 0, len(np.arange(0, t+.2, .11)))), 2001, 2)/20)
    return pick(e, lambda: add((air('sr_exting', 20.85, t, .62, 700, 14500)*g, 0, 0), (air('sr_steam', 3, t, .7, 400, 9000), 0, -5), (air('w_winter', 20, t, .9, 90, 700), 0, -6), (cracks(t, rng, 30, 30), 0, -8)), lambda: add((air('sr_thrower', 42, t, .9, 50, 6500)*g, 0, 0), (air('sr_furn', 4, t, .8, 40, 700), 0, -3), (air('sr_flutter', 14, t, .8, 60, 900), 0, -5), (grains(EMB(), t, lambda q: 22, rng, .05, (.8, 1.2), 1000, 15000, 40, tune=0), 0, -11), (grains(COAL(), t, lambda q: 9, rng, .06, (.5, .8), 160, 3500, 30), 0, -11)))
def breathoff(e, i, rng): return pick(e, lambda: cutto(add((shape(iceair(1.6, rng, 1, .7, 800), [(0, 0), (.3, -8), (1.6, -34)]), 0, 0), (cracks(1.8, rng, 34, 3), .1, -5)), 2.0, .01, .7), lambda: cutto(add((shape(roar(1.5, 2, .7, 1800), [(0, 0), (.25, -7), (1.5, -34)]), 0, 0), (strike('sr_thrower', 20.35, .4, .8, 45, 1500, 8, 4), 0, -8), (grains(EMB(), 1.8, ramp((0, 30), (1.8, 3)), rng, .05, (.8, 1.2), 900, 15000, 40, tune=0), .05, -8), (grains(COAL(), 1.2, ramp((0, 12), (1.2, 3)), rng, .05, (.6, .9), 200, 4000, 32), .2, -9)), 2.0, .01, .7))
def steam(i, rng):
    """frost meets fire: it goes off, and hangs"""
    T = 2.6; return cutto(add((strike('sr_exting', [2.45, 9.98, 14.45][i], .5, .6, 150, 13000, 5, 4), 0, 0), (strike('sr_jets', 2.3, .4, 1., 50, 1200, 9, 4), 0, -2), (shape(air('sr_burst', [1., 2.4, 3.6][i], 2.6, .85, 250, 11000), [(0, -3), (.1, 0), (.7, -9), (2.6, -36)]), 0, 0), (shape(air('sr_sizz', [2, 5, 8][i], 2.2, .9, 900, 14000), [(0, -10), (.4, 0), (2.2, -26)]), .1, -7), (strike('sr_iceslab', [.04, 1.42, .04][i], .5, 1., 300, 14000, 9, 5), .02, -5)), T, .002, .9)
# ---- tired, hurt ----------------------------------------------------------------------------------------------------------------------------------
def pant(e, i, rng):
    """one breath out, between blows. Quiet when she waits, loud when she is spent"""
    T = .95; return cutto(add((snort(i, .8, [.42, .38, .46, .4][i]), 0, 0 if e == 'fire' else -6), (shape(pick(e, lambda: add((iceair(.8, rng, i, .8, 1500), 0, 0), (cracks(.8, rng, 9, 4), 0, -5)), lambda: add((roar(.8, i, .7, 900), 0, -1), (throat(.8, rng, i, .4, 800), 0, -4), (grind(.8, rng, i, .5, 900), 0, -8))), [(0, -12), (.16, 0), (.8, -24)]), 0, 0)), T, .03, .3)
def tire(e, i, rng): T = 2.5; return cutto(shape(add((snort(1, 2.0, .2), .05, 0 if e == 'fire' else -4), (pick(e, lambda: add((iceair(T, rng, 1, .6, 1000), 0, 0), (cracks(T, rng, 16, 3), 0, -4)), lambda: add((roar(T, 4, .55, 1000), 0, 0), (throat(T, rng, 2, .3, 700), 0, -3), (grains(COAL(), T, ramp((0, 14), (T, 2)), rng, .06, (.45, .7), 140, 3000, 28), 0, -6))), 0, -1), (soil(T, 0, .5, 1800), 0, -8)), [(0, -14), (.35, 0), (1.1, -4), (T, -32)]), T, .05, .8)
def recover(e, i, rng): T = 1.25; return cutto(shape(add((pick(e, lambda: add((air('sr_hiss', 20.6, T, .6, 1600, 13000), 0, 0), (ICEW(T, rng, i, 40, -10), 0, -2)), lambda: add((air('sr_volc2', 3.7, T, .8, 50, 1500), 0, 0), (grind(T, rng, 3, .6, 1200), 0, -1))), 0, 0), (grains(BONE(10)+COAL(), T, ramp((0, 8), (T, 44)), rng, .05, (.5, .9), 200, 7000, 32), 0, -6)), [(0, -16), (.7, -2), (1., 0), (T, -14)]), T, .04, .15)
def hurt(e, i, rng):
    """a blow that she feels: plates burst, the breath is knocked out of her"""
    c = COAL(); T = .95; return pick(e, lambda: cutto(add((strike('sr_icelarge', .4, .8, [1.1, .95, 1.25][i], 250, 14000, 6, 5), 0, 0), (strike('n_snap', [5.0, 2.17, 5.0][i], .2, .7, 200, 14000, 14, 5), 0, -2), (shape(air('sr_hiss', [14.5, 27.1, 15.2][i], .8, .8, 1500, 14000), [(0, -14), (.08, 0), (.8, -28)]), .03, -2), (cracks(.7, rng, 60, 8), .02, -5)), T, .001, .35), lambda: cutto(add((strike(*c[i+1], .6, .55, 60, 5000, 7, 4), 0, 0), (strike('sr_quake', onsets('sr_quake', 11, 33, 6, 200)[i], .6, .8, 80, 6000, 7), 0, -2), (shape(throat(.85, rng, [0, 1, 3][i], .55, 2200), [(0, -10), (.07, 0), (.85, -24)]), .03, 0), (shape(roar(.8, i, .9, 2200), [(0, -8), (.08, 0), (.8, -26)]), .02, -3), (grains(EMB(), .7, ramp((0, 60), (.7, 8)), rng, .05, (.8, 1.2), 1000, 15000, 40, tune=0), 0, -10)), T, .001, .35))
def stun(e, i, rng): T = 1.6; return cutto(add((hurt(e, i, rng), 0, 0), (shape(pick(e, lambda: add((iceair(1.4, rng, 2, .5, 900), 0, 0), (cracks(1.4, rng, 24, 3), 0, -2)), lambda: add((throat(1.4, rng, 2, .32, 900), 0, 0), (roar(1.4, 6, .5, 900), 0, -1))), [(0, -8), (.2, 0), (1.4, -26)]), .15, -3), (shape(snort(0, 1.2, .26), [(0, 0), (1.2, -16)]), .2, -4)), T, .001, .5)
def hide(e, i, rng):
    """steel on a plate as thick as a hand: it glances off"""
    c = COAL(); return pick(e, lambda: cutto(add((strike('mg_foley', [5.14, 10.42, 12.83][i], .16, .95, 350, 13000, 26, 4), 0, 0), (strike('sr_iceslab', [.04, 1.42, .04][i], .3, 1.3, 500, 14000, 14, 5), 0, -1), (strike(*SHERD()[i], .15, .7, 300, 14000, 22, 4), .001, -2), (cracks(.35, rng, 50, 8), .01, -8)), .42, .0006, .16), lambda: cutto(add((strike('mg_shovel', SHOV[i+2], .16, .75, 200, 9000, 22, 4), 0, 0), (strike(*c[i], .25, .7, 100, 5000, 16, 4), 0, 0), (strike(*c[i+4], .2, .8, 150, 6000, 18, 4), .008, -4), (grains(EMB(), .35, ramp((0, 60), (.35, 10)), rng, .04, (.9, 1.2), 1500, 15000, 50, tune=0), 0, -10)), .42, .0006, .16))
def wound(e, i, rng):
    """steel in the head that lies there: it goes in"""
    c = COAL(); return pick(e, lambda: cutto(add((strike('wo_axe', [1.25, 11.58, 19.8][i], .35, .85, 60, 9000, 12), 0, -2), (strike('a_brk', [.04, 1.42, .04][i], .35, .9, 500, 15000, 11, 5), 0, 0), (strike('n_crunch', [4.95, 5.05, 9.1][i], .3, .8, 200, 12000, 10), .005, -1), (strike('li_mud', [23.0, 28.35, 29.0][i], .3, .6, 80, 2500, 10, 4), .02, -3), (cracks(.5, rng, 50, 6), .02, -7)), .65, .0008, .25), lambda: cutto(add((strike('wo_axe', [11.58, 1.25, 19.8][i], .4, .7, 50, 7000, 10), 0, 0), (strike(*c[i+2], .4, .6, 80, 5000, 10, 4), 0, -1), (strike('li_mud', [28.35, 23.0, 29.0][i], .3, .5, 70, 2200, 10, 4), .02, -3), (strike('sr_sizz', .7, .5, 1., 900, 12000, 6, 3), .03, -9), (grains(EMB(), .5, ramp((0, 70), (.5, 8)), rng, .05, (.8, 1.2), 1000, 15000, 40, tune=0), 0, -9)), .65, .0008, .25))
# ---- gives up, dies ------------------------------------------------------------------------------------------------------------------------------------
def giveup(i, rng):
    """he is not worth it: one long breath through the nose, and she turns"""
    T = 3.0; return cutto(add((shape(air('sr_elsnort', 7.95, 2.2, .2, 50, 2200, 4), [(0, -8), (.2, 0), (.9, -5), (2.2, -30)]), 0, 0), (shape(iceair(1.8, rng, 0, .6, 1500), [(0, -14), (.3, 0), (1.8, -28)]), 0, -9), (shape(roar(1.8, 0, .6, 900), [(0, -14), (.3, 0), (1.8, -28)]), 0, -4), (shape(soil(2.2, 2, .6, 3500), [(0, -22), (.8, 0), (2.2, -26)]), .8, -5), (shape(grains(BONE(12)+COAL(), 1.8, ramp((0, 10), (.8, 26), (1.8, 4)), rng, .06, (.5, .8), 180, 6000, 30), [(0, -8), (.7, 0), (1.8, -20)]), 1., -8)), T, .02, .8)
def die(e, i, rng): T = 1.7; return cutto(add((hurt(e, 1, rng), 0, 0), (cutto(speed(scream(e, 0, rng), 1.15), 1.6, .02, .4), .0, 0), (hurt(e, 2, rng), .62, -4)), T, .002, .5)
def freeze(i, rng):
    """from 3.5 to 12 s of her death: it runs up through her. Cracking that gets slower and heavier, creaks, one last great crack, and nothing"""
    T = 8.8; p = [(shape(cracks(T, rng, 40, 1.5), [(0, -4), (.8, 0), (5, -6), (T, -14)]), 0, 0), (shape(iceair(5, rng, 0, .5, 1200), [(0, -8), (.8, 0), (5, -34)]), 0, -7), (shape(air('a_ice', .5, 6.5, .5, 60, 1500), [(0, -12), (1.5, 0), (6.5, -26)]), 0, -7)]
    for t, g, k, q, r in [(.05, -2, 'sr_icelarge', .4, .9), (1.1, -7, 'a_brk', .04, .7), (1.9, -4, 'sr_iceslab', .04, .7), (3.2, -6, 'sr_iceslab', 1.42, .55), (4.6, -5, 'a_brk', 1.42, .55), (6.1, -4, 'sr_icelarge', .4, .55), (8.0, -8, 'a_brk', .04, .5)]: p.append((strike(k, q, 1.1, r, 90, 13000, 4, 5), t, g))
    for t, a in [(1.4, 1.02), (3.7, 1.4), (5.3, 29.8)]: p.append((shape(air('wo_vlarge', a, 1.1, .55, 90, 2600, 3), [(0, -12), (.4, 0), (1.1, -20)]), t, -9))
    return cutto(add(*p), T, .003, .8)
def burnout(i, rng):
    """the other end: the furnace has nothing left. A last great flame, then coal falling in on itself, ticking"""
    T = 9.; return cutto(add((strike('sr_thrower', 17.7, 1.5, .8, 40, 5000, 2, 4), 0, 0), (shape(roar(6, 1, .75, 2200), [(0, 0), (1.2, -3), (3.2, -12), (6, -38)]), 0, -1), (shape(grains(EMB(), T, ramp((0, 34), (3, 16), (T, 2)), rng, .05, (.8, 1.2), 900, 15000, 40, tune=0), [(0, 0), (4, -6), (T, -14)]), 0, -8), (shape(grains(COAL(), T, ramp((0, 14), (4, 8), (T, 1.2)), rng, .07, (.45, .8), 120, 4000, 26), [(0, 0), (T, -9)]), 0, -5), *[(shape(grind(.8, rng, j, .55, 1500), [(0, -4), (.15, 0), (.8, -26)]), t, -7) for j, t in enumerate((1.6, 3.3, 5.6))]), T, .003, .9)
def falls(i, rng):
    T = 2.2; p = [(shape(soil(T, 0, .6, 5000), [(0, -10), (.5, 0), (T, -26)]), 0, -4), (shape(air('sr_land', 12.2, T, .65, 40, 3000), [(0, -12), (.5, 0), (T, -28)]), 0, -2)]
    for j, t in enumerate((.08, .34, .55, .82, 1.05)): p.append((earth(1., j, .5), t, -2-1.5*abs(j-2)))
    return cutto(add(*p, (grains(BONE(12)+COAL(), 1.7, ramp((0, 18), (.7, 46), (1.7, 6)), rng, .06, (.45, .8), 150, 6500, 28), .05, -6)), T, .01, .8)
def last(i, rng): T = 3.4; return cutto(add((shape(air('sr_elsnort', 7.95, 2.6, .16, 50, 1500, 4), [(0, -16), (.4, 0), (2.6, -34)]), 0, 0), (shape(air('sr_steam', 6, T, .7, 1200, 9000), [(0, -10), (.5, 0), (T, -34)]), 0, -9), (cracks(T, rng, 5, 1), 0, -9), (grains(EMB(), T, ramp((0, 6), (T, 1)), rng, .05, (.8, 1.1), 900, 14000, 40, tune=0), 0, -11)), T, .08, 1.)
# ---- over the ground: loops ---------------------------------------------------------------------------------------------------------------------------------
def slide_slow(i, rng): t = 11.8; n = int(t*SR); return add((air('sr_land2', 18, t, .55, 32, 1400), 0, 0), (air('sr_dragob', 14, t, .7, 80, 3500), 0, -2), (air('q_strug', .7, t, .6, 100, 3500), 0, -5), (air('sr_leath', .6, t, .6, 80, 1500), 0, -8), (grains(BONE(12)+COAL(), t, lambda q: 9, rng, .07, (.4, .7), 140, 5000, 26), 0, -8))
def slide_fast(i, rng): t = 9.8; return add((air('sr_land', 11.8, t, .62, 45, 6000, 4), 0, 0), (air('sr_land2', 34, t, .95, 40, 5000), 0, -1), (air('sr_dragob', 24.8, t, .5, 120, 8000), 0, -3), (grains(BONE(14)+COAL(), t, lambda q: 38, rng, .05, (.5, .95), 200, 8000, 32), 0, -4), (air('sr_flutter', 3, t, .9, 45, 500), 0, -6))
def slide_wheat(i, rng): t = 9.8; return add((stalks(t, 0, .95), 0, 0), (air('q_bush', 4, t, .9, 500, 12000), 0, -3), (air('sr_grass', 2, t, .8, 420, 6000), 0, -3), (grains([('n_snap', 1.43), ('n_snap', 1.8), ('n_snap', 3.07)]+[('q_crush', q) for q in onsets('q_crush', 1, 17, 10, 1200)], t, lambda q: 26, rng, .05, (.9, 1.5), 700, 14000, 45), 0, -4))
def skin(e, i, rng):
    """what a neck does to the air beside it. Ice: frost ticks and creeps. Fire: seams of ember breathe, crumbs drop"""
    t = 8.8; return pick(e, lambda: add((cracks(t, rng, 13, 13), 0, 0), (air('sr_hiss', 20, t, .55, 3000, 13000), 0, -9), (grains(SHERD(), t, lambda q: 4, rng, .06, (.7, 1.), 1200, 14000, 35), 0, -4)), lambda: add((roar(t, 1, .7, 700), 0, 0), (grains(EMB(), t, lambda q: 12, rng, .05, (.75, 1.1), 800, 14000, 40, tune=0), 0, -5), (grains(COAL(), t, lambda q: 5, rng, .07, (.5, .8), 160, 3500, 28), 0, -4)))
# ---- the list: recipe, loudness (loudest 50 ms through the ear's filter; loops: the same, typical), kind ---------------------------------------------------------
G = {'sleep_in': (one(sleep_in, 2), -20.5), 'settle': (one(settle, 5), -20), 'sleeps': (one(sleeps, 1), -16), 'tremble': (one(tremble, 1), -18), 'rush': (one(rush, 2), -16), 'brace': (one(brace, 2), -19), 'thud': (one(thud, 3), -11), 'drop': (one(drop, 2), -17), 'slam': (one(slam, 2), -11), 'sweep': (one(sweep, 2), -13), 'crush': (one(crush, 2), -11), 'uncoil': (one(uncoil, 2), -17), 'turn': (one(turn, 2), -17), 'steam': (one(steam, 3), -14), 'giveup': (one(giveup, 1), -17), 'freeze': (one(freeze, 1), -14), 'burnout': (one(burnout, 1), -14), 'falls': (one(falls, 1), -12), 'last': (one(last, 1), -15), 'slide_slow': (one(slide_slow, 1), -20, 'loop'), 'slide_fast': (one(slide_fast, 1), -16, 'loop'), 'slide_wheat': (one(slide_wheat, 1), -18, 'loop')}
for f, n, l, *k in [(sleep_out, 2, -18.5), (up, 1, -13), (lid, 1, -23), (scream, 1, -12), (warnbite, 3, -12), (warnslam, 2, -12), (warnbreath, 2, -13), (warnsweep, 2, -12.5), (warnloop, 2, -12.5), (draw, 2, -20), (hiss, 2, -14), (rattle, 1, -19, 'loop'), (lunge, 3, -16), (snap, 3, -12), (lies, 2, -18), (rise, 2, -18), (breathon, 1, -12), (breath, 1, -14, 'loop'), (breathoff, 1, -16), (pant, 4, -20), (tire, 1, -17), (recover, 1, -17), (hurt, 3, -14), (stun, 1, -13), (hide, 3, -16), (wound, 3, -14), (die, 1, -12), (skin, 1, -24, 'loop')]:
    for e, m in two(f, n).items(): G[f'{f.__name__}_{e}'] = (m, l, *k)
REAL = ('scream', 'die', 'last')   # throats of real animals since: ../real/real.py makes them, with what the recipes above gave (old/) lying under them
WAV = ('snap', 'thud', 'hide', 'wound', 'hurt', 'slam', 'crush', 'lunge', 'warnbite', 'steam')
def seam(x):
    """end runs into start: the last .4 s are laid over the first. Written with .4 s of itself before and behind, so that no coder's edge is ever heard"""
    m = int(.4*SR); n = len(x)-m; y = x[:n].copy(); a = np.linspace(0, np.pi/2, m); y[:m] = x[:m]*np.sin(a)+x[n:]*np.cos(a); return np.r_[y[-m:], y, y[:m]], n/SR
def make(name):
    fn, want, *k = G[name]; loop = bool(k); out = []
    for i, x in enumerate(fn()):
        x = hp(x, 30)
        if loop: x, L = seam(x); c = env50(sf_k(x)); now = db(np.percentile(c[2400:-2400], 75)); x = x*lin(want-now); x = np.clip(squash(x, .92), -.95, .95)
        else:
            x = x*lin(want-loud(x))
            for _ in range(3): y = squash(x, .92); x = x*lin(want-loud(y))
            x = np.clip(squash(x, .92), -.95, .95)
        ext = 'wav' if name.split('_')[0] in WAV else 'mp3'; f = f'{name}{"" if loop else i}.{ext}'; y = signal.resample_poly(x, 147, 160); os.makedirs(OUT, exist_ok=True)
        if ext == 'wav': sf.write(f'{OUT}/{f}', y, HZ, subtype='PCM_16')
        else: t = f'{W}/{name}{i}.tmp.wav'; sf.write(t, y, HZ, subtype='PCM_24'); subprocess.run([FF, '-v', 'error', '-y', '-i', t, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '2', f'{OUT}/{f}'], check=True); os.remove(t)
        out.append({'file': f, 'group': name, 'secs': round(len(x)/SR, 2), **({'loop': [.4, round(.4+L, 4)]} if loop else {})})
    return out
def sf_k(x):
    for f in B._m._filters.values(): x = f.apply_filter(x)
    return x
if __name__ == '__main__':
    todo = [n for n in G if n.split('_')[0] not in REAL and (not sys.argv[3:] or any(n == a or n.startswith(a+'_') for a in sys.argv[3:]))]; p = f'{OUT}/sounds.json'; old = json.load(open(p)) if os.path.exists(p) else []
    with cf.ProcessPoolExecutor(8) as ex: new = [l for r in ex.map(make, todo) for l in r]
    keep = [l for l in old if l['group'] in G and l['group'] not in todo]; order = list(G); L = sorted(keep+new, key=lambda l: (order.index(l['group']), l['file'])); open(p, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(l) for l in L)+'\n]\n'); print(len(new), 'files made,', len(L), 'in the list')
