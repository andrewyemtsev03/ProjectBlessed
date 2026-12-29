"""Makes every sound of the ringers' gallery (the Bellwraith's place): a dry timber room at night, a great clock, the dead on their ropes. Same kit and habits as the other places, which it borrows from.
   python build_ringers.py <work folder with dl/> <repo root> [group ...]     'gallery_ir' is a group too.     Recordings: sources_ringers.json, all CC0
   Nothing in here may hold a note: the Bellwraith alone sounds like bell and metal. The clock's iron and brass are choked at once, wood carries it."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fight'))
from build_ossuary import *
from build_fight import untune, rubs, shape, fit, even, env50
from build_fight import strike as blow
OUT = f'{ROOT}/game/vista/snd/ringers'
def cap(x, T, a=.0015, b=.08): return fade(x[:int(T*SR)], a, b)

# ---- the room: 21 m across, 7.6 m high, oak on every side ------------------------------------------------------------------------
def gallery_ir(secs=.95):
    """boards answer early and unevenly, floor and ceiling first (15-40 ms), the far walls after 60-110 ms; panels swallow the deep, dust and rope the top. About .6 s, warm, no tail to notice"""
    rng = R(600); n = int(secs*SR); t = np.arange(n)/SR; T = dict(zip((125, 250, 500, 1000, 2000, 4000, 8000), (.50, .62, .66, .60, .50, .36, .22))); lev = dict(zip(T, (.55, .95, 1.15, 1., .72, .42, .18))); o = []; f = np.fft.rfftfreq(n, 1/SR)
    slaps = [(.013, .55), (.021, .5), (.034, .6), (.047, .45), (.062, .6), (.079, .4), (.098, .38), (.121, .25), (.15, .18)]
    for ch in range(2):
        g = np.clip((t-.010)/.035, 0, 1)*.45
        for s, a in slaps: s += rng.uniform(-.004, .004); g = g+a*np.exp(-np.maximum(t-s, 0)/.008)*(t >= s)
        y = np.zeros(n)
        for q, d in T.items(): z = rng.standard_normal(n)*g*10**(-3*t/d); w = np.exp(-(np.log2(np.maximum(f, 1)/q)*(1 if 125 < q < 8000 else np.where((f < q) == (q == 125), 0, 1)))**2/2/.42**2); y += np.fft.irfft(np.fft.rfft(z)*w, n)*lev[q]
        o.append(hp(y, 90)*np.clip((secs-t)*8, 0, 1))
    return np.stack(o, 1)

# ---- what is always there: next to nothing ---------------------------------------------------------------------------------------
def gallery_air():
    """the closed air of a big wooden room: only felt"""
    rng = R(601); n = 41*SR; d = unit(level_out(cut('w_dull', .8, 42.2))); o = []; slow = drift(n, rng, 7, 1.5)
    for ch in range(2): o.append(slow*(unit(unwhistle(eq(quilt(41, [d], rng, 8, 3.5), lambda f: band(f, 90, 340, 1.2)), 1))+.35*ring(n, rng, lambda f: band(f, 45, 130, 1)/f**.3)*drift(n, rng, 6, 2)+.05*ring(n, rng, lambda f: band(f, 400, 2000, 1)/f**.6)))
    return [np.stack(o, 1)]
def shutter_wind():
    """the night on the other side of shut boards: wind with its top taken off, that finds a crack now and then. It never whistles"""
    rng = R(602); n = 47*SR; d = unit(level_out(unwhistle(cut('w_dull', .8, 42.2)))); s = unit(level_out(unwhistle(unwhistle(hp(cut('w_prairie', 2, 68), 120), 1), 1, 2048)))
    far = eq(quilt(47, [d, s], rng, 9, 4), lambda f: band(f, 110, 420, 1.3)); y = quilt(47, [s], rng, 7, 3); e = np.abs(ring(n, rng, lambda v: 1/(1+(v/.22)**6)*(v > .02)))**1.6; e /= e.max()
    return [calm_seam(unit(far)*drift(n, rng, 5, 4)+.55*unit(eq(y, lambda f: band(f, 500, 1500, 1.5)))*(.12+e))]

# ---- the clock ---------------------------------------------------------------------------------------------------------------------
BEAT = [.55, .95, 1.46, 1.85, 2.35, 2.75, 3.25, 3.65, 4.15, 4.55, 5.1, 5.5]          # rg_slow: a big old clock, close, both beats
def case(i, r, L=.34, lo=52, hi=900, k=16): return blow('rg_gf', [.0, .815][i % 2]+.005, L, r, lo, hi, k, 3)           # what the oak frame gives back: a grandfather clock's own body, slowed until it weighs a ton
def pallet(i, r, hi=5200, k=42): return blow('rg_slow', BEAT[i % 12], .14, r, 260, hi, k, 3)
def iron(i, r, hi=2600, k=60): return blow('mg_dull', onsets('mg_dull')[i % len(onsets('mg_dull'))], .09, r, 240, hi, k, 0)
_o = {}
def onsets(k, a=0, b=1e9, n=10, lo=200, gap=.2):
    if (k, a, b, n) not in _o:
        x = hp(src(k), lo); w = 480; e = np.sqrt(np.add.reduceat(x**2, np.arange(0, len(x)-w, w))/w)+1e-7; f = np.r_[0, np.diff(np.log(e))].clip(0)*e; t = np.arange(len(e))*w/SR; f[(t < a) | (t > b)] = 0; o = []
        while len(o) < n and f.max() > 0: i = int(f.argmax()); o.append(round(float(t[i]), 3)); f[max(0, i-int(gap*100)):i+int(gap*100)] = 0
        _o[k, a, b, n] = sorted(o)
    return _o[k, a, b, n]
def beat(i, rng, deep):
    """the pallet lets one tooth go (a small dry click), the wheel drops on the other pallet (the blow), all that hangs on it shivers to a stop"""
    r = (.50 if deep else .60)*rng.uniform(.985, 1.015); g = .032 if deep else .026; p = [(pallet(i*2+deep, r*1.35, 4200), 0, -11), (pallet(i*2+deep, r, 3000 if deep else 3800), g, -2.5), (case(i+deep, r*.92 if deep else r*1.08, .36, 48 if deep else 62, 620 if deep else 820), g, 0 if deep else -1.5), (iron(i, r*1.1, 1700 if deep else 2300), g+.001, -9)]
    for j, (t, a) in enumerate([(.075, -17), (.128, -22), (.19, -27)]): p.append((pallet(i+j*3+deep, r*1.2, 2600, 60), g+t*rng.uniform(.9, 1.1), a+rng.uniform(-1.5, 1.5)))
    return prompt(cap(untune(add(*p), 5), .48, b=.14), .012)
def clock_tick(): rng = R(610); return [beat(i, rng, 0) for i in range(7)]
def clock_tock(): rng = R(611); return [beat(i, rng, 1) for i in range(7)]
def clock_ratchet():
    """twice a minute the drum has let down a hand of rope: the click falls over a tooth as long as a finger, the weight takes up, the frame creaks under it"""
    rng = R(612); out = []
    for i in range(6):
        r = rng.uniform(.42, .5); p = [(blow('mg_ratchet', onsets('mg_ratchet', n=12)[i*2 % 12], .12, r, 180, 3000, 40, 3), .12, -7), (blow('mg_gear1', onsets('mg_gear1', n=8)[i % 8], .16, .55, 130, 2400, 34, 2), .26+rng.uniform(0, .05), -3), (blow('wo_beam', onsets('wo_beam', n=6)[i % 6], .4, .7, 45, 700, 13, 3), .27, 0)]
        c = [5.5, 3.5, 7.3, 1.8, 5.75, 11.2][i]; p.append((shape(rubs('rg_floors', c, c+.6, .62, 110, 1500, 3), [(0, -8), (.25, 0), (.95, -26)]), .34, -13)); p.append((shape(rubs('sr_leath', 7.1+i*.3, 7.9+i*.3, .8, 160, 1800, 4), [(0, -12), (.4, 0), (1., -28)]), .3, -15)); out.append(fade(add(*p), .004, .25))
    return out

# ---- the dead ----------------------------------------------------------------------------------------------------------------------
HEMP = [('rg_floor2', 4.0, 4.65), ('rg_floor2', 5.98, 6.72), ('rg_floor2', 7.85, 8.95), ('rg_floors', 3.5, 4.2), ('rg_floors', 5.45, 6.4), ('rg_floors', 7.25, 8.4), ('rg_floors', 1.7, 2.2), ('rg_floors', 11.1, 11.75), ('rg_shipjudy', 20.4, 21.9), ('rg_shipjudy', 22.3, 24.6), ('rg_shipjudy', 9.1, 11.6), ('rg_shipjudy', 39., 41.4)]
def rope_creak():
    """dry hemp as thick as a wrist, bent round the edge of its hole with a man on it: it sticks and slips, slower as the swing dies"""
    rng = R(620); out = []
    for i, (k, a, b) in enumerate(HEMP):
        j = k == 'rg_shipjudy'; r = rng.uniform(.62, .8) if not j else rng.uniform(.72, .9); x = hp(cut(k, a, b), 260 if j else 150); x = untune(sparse(untune(x, 4), 1.1, 1.2, 9), 4); L = min(1.7, (b-a)/r); y = lp(hp(speed(x, r), 170), 3200)[:int(L*SR)]; n = len(y); T = n/SR
        fibre = fit(rubs('sr_leath', 7.0+(i % 4)*.35, 8.3+(i % 4)*.35, .9, 700, 5200, 4), n); out.append(fade(add((even(y)*np.interp(np.arange(n)/n, [0, .12, .45, 1], [.35, 1, .8, .12]), 0, 0), (even(fibre)*np.interp(np.arange(n)/n, [0, .3, 1], [.2, 1, .1]), 0, -13)), .02, min(.35, T*.4)))
    return out
CLOTH = [('rg_coat', 8.1), ('rg_coat', 14.45), ('rg_coat', 15.2), ('rg_coat', 17.6), ('rg_coat', 21.0), ('rg_coat', 23.1), ('rg_cloth1', 19.2), ('rg_cloth1', 27.9), ('rg_cloth1', 23.0), ('rg_cloth1', 15.6)]
def wool(i, L, r=.85, lo=260, hi=4200): k, t = CLOTH[i % 10]; return rubs(k, t, t+L*r+.02, r, lo, hi, 4)[:int(L*SR)]
def body_brushed():
    """a shoulder goes along a stiff habit; the rope gives one small tick"""
    rng = R(621); out = []
    for i in range(10): L = rng.uniform(.42, .7); q = HEMP[i % 8]; out.append(fade(add((swell(wool(i, L), rng.uniform(.25, .4)), 0, 0), (swell(wool(i+3, L*.8, .7, 160, 1500), .3), .03, -5), (shape(rubs(q[0], q[1], q[1]+.16, .8, 240, 2200, 3), [(0, 0), (.18, -14)]), L*.35, -14)), .02, .2))
    return out
SACK = [6.44, 6.6, 7.12, 7.73, 8.05, 8.78, 10.62, 10.95, 11.28, 12.17]; SLAP = [.45, 2.15, 3.98, 5.52, 7.05, 8.6, 10.2, 11.7, 13.2, 14.85]
def flesh(i, r, k=11, hi=900): return blow('rg_sand', SACK[i % 10], .42, r, 48, hi, k, 3)
def body_struck():
    """steel or a chain in cloth with a dead weight under it, and the rope takes the jerk"""
    rng = R(622); out = []
    for i in range(9): q = HEMP[(i*5+2) % 8]; out.append(prompt(fade(add((flesh(i, rng.uniform(.72, .85)), 0, 0), (blow('rg_clhit', SLAP[i], .16, rng.uniform(.62, .75), 160, 2800, 26, 3), 0, -4), (swell(wool(i, .3, .9, 500, 5000), .15), .015, -11), (shape(rubs(q[0], q[1], q[1]+.28, .72, 200, 2600, 3), [(0, -4), (.05, 0), (.36, -18)]), .11, -11)), .001, .16), .008))
    return out
def body_knocks():
    """he swings against oak: the weight first, then a heel or an elbow on the panel, and the panel answers"""
    rng = R(623); out = []; K = onsets('wo_beam', n=6); H = onsets('rg_boots', 0, 14, 12)
    for i in range(9): r = rng.uniform(.68, .82); out.append(prompt(fade(add((blow('wo_beam', K[i % 6], .4, r, 60, 1500, 13, 3), 0, 0), (flesh(i+4, r, 13, 700), 0, -2), (blow('rg_boots', H[i], .22, rng.uniform(.8, .95), 110, 2600, 20, 3), .012, -6), (blow('rg_boots', H[(i+5) % 12], .16, 1., 160, 2400, 28, 3), rng.uniform(.12, .22), -14), (swell(wool(i+2, .4, .8), .2), .02, -14)), .001, .16), .008))
    return out

# ---- his boots ---------------------------------------------------------------------------------------------------------------------
STEP = lambda: onsets('rg_boots', .2, 21.6, 24, 90, .3)
def step_plank():
    """waxed oak over deep beams: heel, sole, and the hollow under it"""
    rng = R(630); T = STEP(); H = [1.27, 2.6, 4.0, 5.55, 7.35]; out = []
    for i in range(22): out.append(prompt(fade(add((blow('rg_boots', T[i], .3, rng.uniform(.9, 1.02), 62, 5200, 9, 3.5), 0, 0), (damp(prompt(heel(i*7+2, .72, 260), .004), 16), .002, -5), (blow('rg_fwood', H[i % 5], .2, .85, 300, 6000, 18, 4), .004, -7), (grit(rng, .16, 4200), .02, -18)), .002, .1), .012))
    return out
def plank_creak():
    """a board that gives under him: short, dry, a moment after the heel"""
    rng = R(631); S = [('rg_floors', 3.52, .36), ('rg_floors', 5.55, .4), ('rg_floors', 7.33, .45), ('rg_floors', 8.6, .3), ('rg_floors', 11.25, .4), ('rg_floor2', 4.08, .3), ('rg_floor2', 6.42, .26), ('rg_fcreak', 9.3, .36), ('rg_fcreak', 15.12, .4), ('rg_fcreak', 17.85, .36)]
    return [fade(swell(lp(hp(untune(speed(cut(k, a, a+L), r := rng.uniform(.72, .92)), 4), 190), 2600), .25), .012, .12) for k, a, L in S]

# ---- the house at night --------------------------------------------------------------------------------------------------------------
def timber_settle():
    """an old beam finds a new place: one dry tick, or a short push with a tick at the end. Slow, soft, far up"""
    rng = R(640); C_ = onsets('rg_creaky', .4, 8.6, 5)+[2.88, 3.85]; out = []
    for i in range(12):
        if i % 3 < 2: k, t = [('rg_creaky', C_[i % 7]), ('rg_fcreak', [2.5, 5.48, 7.35, 10.5, 16.6, 20.65][i % 6])][i % 2]; p = [(blow(k, t, .3, rng.uniform(.48, .66), 90, 2200, 18, 3), 0, 0)]+[(blow('rg_boots', STEP()[(i*3) % 24], .16, .6, 120, 900, 24, 3), rng.uniform(.004, .3), -9)]
        else: k, a, b = HEMP[(i*2+1) % 8]; x = lp(hp(untune(speed(cut(k, a, b), .46), 4), 80), 1300); p = [(even(x)*np.interp(np.linspace(0, 1, len(x)), [0, .5, .8, 1], [.1, .7, 1, .1]), 0, 0), (blow('rg_creaky', C_[i % 7], .24, .55, 120, 1800, 22, 3), len(x)/SR*.86, 2)]
        out.append(fade(add(*p), .004, .2))
    return out

LOOPS = [gallery_air, shutter_wind]
SHOTS = [lead(f) for f in (clock_tick, clock_tock, clock_ratchet, rope_creak, body_brushed, body_struck, body_knocks, step_plank, plank_creak, timber_settle)]
C.OUT, C.LOOPS, C.SHOTS, C.NAMES, C.room_ir, C.IR = OUT, LOOPS, SHOTS, [f.__name__ for f in LOOPS+SHOTS]+['gallery_ir'], gallery_ir, 'gallery_ir'     # build_choir.make() and main() do the rest
if __name__ == '__main__': C.main()
