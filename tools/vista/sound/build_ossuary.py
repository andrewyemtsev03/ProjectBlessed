"""Makes every sound of the reliquary ossuary (the Bottled Hand's place): bone dry, close, dead air. Same kit and habits as the other places, which it borrows from.
   python build_ossuary.py <work folder with dl/> <repo root> [group ...]     'tomb_ir' is a group too"""
from build_glassworks import *
import build_choir as C
OUT = f'{ROOT}/game/vista/snd/ossuary'

# ---- the room: 22 m across, a low ceiling of earth and roots, walls of stacked bone. Almost nothing comes back ------------------
def tomb_ir(secs=.75):
    """the floor and ceiling answer within 20 ms, the bone walls break everything up, the earth swallows it: under half a second, dull, a little boxy"""
    rng = R(400); n = int(secs*SR); t = np.arange(n)/SR; T = dict(zip((125, 250, 500, 1000, 2000, 4000, 8000), (.50, .52, .46, .36, .27, .19, .12))); lev = dict(zip(T, (.7, 1.15, 1.2, 1., .7, .42, .2))); o = []; f = np.fft.rfftfreq(n, 1/SR)
    slaps = [(.009, .9), (.014, .7), (.021, .6), (.031, .7), (.043, .5), (.056, .55), (.07, .35), (.088, .28)]
    for ch in range(2):
        g = np.clip((t-.006)/.02, 0, 1)*.5
        for s, a in slaps: s += rng.uniform(-.002, .002); g = g+a*np.exp(-np.maximum(t-s, 0)/.006)*(t >= s)
        y = np.zeros(n)
        for q, d in T.items(): z = rng.standard_normal(n)*g*10**(-3*t/d); w = np.exp(-(np.log2(np.maximum(f, 1)/q)*(1 if 125 < q < 8000 else np.where((f < q) == (q == 125), 0, 1)))**2/2/.42**2); y += np.fft.irfft(np.fft.rfft(z)*w, n)*lev[q]
        o.append(hp(y, 70)*np.clip((secs-t)*8, 0, 1))
    return np.stack(o, 1)

# ---- single dry strikes, the stuff everything here is made of ---------------------------------------------------------------------
BONE = [('n_bones', 2., 12.), ('n_bones', 45., 49.), ('n_nuts', 2., 30.), ('n_nuts', 39.2, 51.), ('n_pops', .2, 57.)]      # not beyond 60 s in the nuts: somebody speaks there
def strike(rng, src_, L=.09, r=1., lo=250, hi=5000, k=45):
    """the loudest knock near a random place in a recording: slowed, dulled, over at once, no note left in it"""
    q, a, b = src_; s = src(q); i = int(rng.uniform(a, b-.6)*SR); i += int(np.argmax(np.abs(hp(s[i:i+SR//2], 300)))); x = speed(s[max(0, i-120):i+int(L*r*SR)], r)
    return hit(fade(damp(lp(hp(unwhistle(unwhistle(x, .9, 1024), .8, 2048), lo), hi), k), .001, L*.4))
def bone(rng, r=None, hi=4200, k=45, L=.1): return strike(rng, BONE[rng.choice(5, p=[.34, .1, .12, .1, .34])], L, r or rng.uniform(.42, .75), 220, hi, k)
def snap_(rng, r=None):
    t = [1.43, 1.79, 2.18, 2.76, 4.03, 5.03][rng.integers(0, 6)]; return hit(fade(damp(lp(hp(unwhistle(speed(cut('n_snap', t-.01, t+.14), r or rng.uniform(.75, 1.1)), .8, 2048), 260), 6000), 22), .0015, .06))
def crunch(rng, L, r=.8, f=3600): return hit(fade(damp(lp(sparse(unwhistle(speed(cut('n_nuts', a := [4.9, 14.9, 21.5, 23.5, 27.8, 39.4, 41.4, 45.7, 56.9][rng.integers(0, 9)], a+L*r+.05), r), .8, 2048), .8), f), 7), .003, L*.4))
def rattle(rng, m, over, top, floor=-12, r=(.42, .75), hi=4200): return [(bone(rng, rng.uniform(*r), hi), min(over*3.5, rng.exponential(over)), top+rng.uniform(floor, 0)) for _ in range(m)]
def trickle(rng, L, f=4200, per=90):
    """grit running off a root: many small dry grains, thinning out"""
    n = int(L*SR); y = np.zeros(n); K = [strike(rng, ('a_debris', 1., 27.), .02, rng.uniform(1.2, 2.2), 900, f, 180) for _ in range(24)]; t = 0.
    while t < L-.05: u = t/L; c = K[rng.integers(0, 24)]; i = int(t*SR); m = min(len(c), n-i); y[i:i+m] += c[:m]*lin(-min(24, rng.exponential(7)))*min(1, u*12)*(1-u)**.7; t += rng.exponential(1/per/(1.05-u)**1.2)
    return y

# ---- what is always there: nearly nothing ------------------------------------------------------------------------------------------
def tomb_air():
    """the weight of the earth overhead: only felt, and a breath of closed air"""
    rng = R(401); n = 43*SR; d = unit(level_out(cut('w_dull', .8, 42.2))); o = []; slow = drift(n, rng, 7, 2)
    for ch in range(2): o.append(slow*(unit(unwhistle(eq(quilt(43, [d], rng, 8, 3.5), lambda f: band(f, 55, 210, 1.3)), 1))+.6*ring(n, rng, lambda f: band(f, 30, 90, 1)/f**.3)*drift(n, rng, 6, 3)+.03*ring(n, rng, lambda f: band(f, 300, 1500, 1)/f**.6)))
    return [np.stack(o, 1)]
def lamp_bed():
    """dozens of small oil flames behind glass, all round: soft uneven breaths and now and then the tick of a wick"""
    rng = R(402); n = 37*SR; f = unit(unwhistle(hp(cut('f_rumble', .5, 42), 150), 1)); o = []
    for ch in range(2):
        y = np.zeros(n); q = quilt(37, [f], rng, 6, 2)
        for lo, hi, g in ((180, 480, .8), (380, 950, .55), (750, 1700, .3)): e = np.abs(ring(n, rng, lambda v: 1/(1+(v/8)**4)*(v > 1)))**2.6; y += g*unit(eq(q, lambda v: band(v, lo, hi, 2)))*e
        o.append(y*.6+sow(n, rng, .9, [lp(x, 3000) for x in ticks(rng, 14)], -14, 0))
    return [np.stack(o, 1)*drift(n, rng, 3, 2)[:, None]]
def ticks(rng, m): x, ev = B.camp_events(); return [hit(fade(damp(lp(hp(x[int((t-.003)*SR):int((t+.05)*SR)], 600), 3800), 95), .001, .02)) for q, t in ev[30:30+m]]
def lamp_near():
    """one lamp, close: a small fat flame that leans and stands up again"""
    rng = R(403); n = 31*SR; a = unit(hp(cut('f_torch', 12.3, 13.3), 140)); base = quilt(31, [unit(unwhistle(hp(cut('f_rumble', .5, 42), 200), 1))], rng, 5, 2); e = np.abs(ring(n, rng, lambda v: 1/(1+(v/6)**4)*(v > .4)))**1.8; return [calm_seam(unit(lp(base, 1500))*(.15+e)*drift(n, rng, 1.5, 3)*.5+sow(n, rng, .7, ticks(rng, 12), -12, 2))]
def root_sift():
    """under the roots: grit that never quite stops"""
    rng = R(404); n = 39*SR; y = np.zeros(n)
    for _ in range(26): c = trickle(rng, rng.uniform(.8, 3.5), 3600, rng.uniform(12, 45))*lin(-rng.uniform(0, 10)); y[(rng.integers(0, n)+np.arange(len(c))) % n] += c
    return [calm_seam(y+.01*unit(quilt(39, [rub('a_debris', 1, 27, 700, .4)], rng, 6, 2)))]

# ---- rare things --------------------------------------------------------------------------------------------------------------------
def earth_settle():
    """the ground overhead shifts its weight: a dull push, then crumbs"""
    rng = R(410); out = []; S = [('a_stone', 2.6, .8, .33), ('a_stone', 6.62, .9, .3), ('a_slab', .03, 1.2, .3), ('a_stone', 8.5, .8, .3), ('a_large', .4, 1.4, .32), ('a_stone', .2, .8, .34)]
    for i, (k, a, L, r) in enumerate(S): out.append(fade(add((hit(fade(lp(hp(unwhistle(speed(cut(k, a, a+L), r), .9), 34), 190), .04, .7)), 0, 0), (hit(trickle(rng, rng.uniform(1.2, 2.2), 2600, 30)), rng.uniform(.2, .6), -17), (bone(rng, .5, 1800), rng.uniform(.5, 1.2), -20)), .02, .5))
    return out
def grit_fall(): rng = R(411); return [fade(hit(trickle(rng, rng.uniform(.6, 2.6), rng.uniform(3200, 5200), rng.uniform(25, 95))), .004, .1) for _ in range(14)]
def bone_shift():
    """one bone gives way in a stack and its neighbours lean in"""
    rng = R(412); out = []
    for i in range(14):
        p = [(bone(rng, rng.uniform(.4, .6), 2800, 35), .02, 0)]; t = .02
        for _ in range(int(rng.integers(1, 6))): t += rng.exponential(.11)+.02; p.append((bone(rng, rng.uniform(.45, .8), 3200), t, -rng.uniform(3, 13)))
        if i % 3 == 0: p.append((hit(fade(swell(lp(hp(piece(rub('a_debris', 1, 27, 500, .3), .4, rng), 400), 2400), .4), .05, .15)), 0, -15))
        out.append(fade(add(*p), .002, .06))
    return out
def lamp_tick(): rng = R(413); T = ticks(rng, 16); return [np.pad(fade(add((T[i], 0, 0), *([(T[(i+5) % 16], rng.uniform(.03, .16), -8)] if i % 3 == 0 else [])), .001, .02), (240, 0)) for i in range(16)]
def lamp_breath():
    """a flame leans over in its glass and recovers"""
    rng = R(414); f = unit(hp(cut('f_torch', 12.3, 13.3), 130)); q = unit(hp(cut('f_torch', 9.7, 10.7), 130)); base = np.concatenate([speed(f, 1.1), speed(q, 1.2)[::-1], speed(f, .95)[::-1], speed(q, 1.3)]); out = []
    for i in range(10): L = rng.uniform(.4, 1.1); n = int(L*SR); a = rng.integers(0, len(base)-n); x = level_out(base[a:a+n], .15, .8); out.append(fade(swell(unit(lp(x, 1300))*np.clip(flutter(n, rng, 11, 5), 0, 3), rng.uniform(.25, .5)), .03, .15))
    return out
def glass_tick():
    """a jar warming beside its lamp: a tight dry tick, no ring"""
    rng = R(415); return [np.pad(fade(hp(add((hit(damp(lp(unring(gl(i, rng.uniform(.6, .9), .06, 110, 700), 256, 700), 4800), 90)), 0, 0), *([(hit(damp(lp(gl(i+9, .8, .04, 160, 900), 4000), 120)), rng.uniform(.05, .3), -7)] if i % 4 == 0 else [])), 500), .001, .015), (240, 0)) for i in range(16)]
def moth_jar():
    """a moth at a jar: soft wings in short tries, a body bumping the glass"""
    rng = R(416); f = hp(src('k_flag'), 300); out = []
    for i in range(10):
        L = rng.uniform(.9, 2.3); n = int(L*SR); a = int(rng.uniform(5, 60)*SR); x = level_out(unwhistle(speed(f[a:a+int(n*1.6)+9], 1.6), .8)[:n], .08, .8); e = np.zeros(n); t = .05
        while t < L-.1:
            stop = t+rng.uniform(.12, .5)
            while t < min(stop, L-.05): w = rng.uniform(.006, .011); e = np.maximum(e, np.exp(-((np.arange(n)/SR-t)/w)**2)*rng.uniform(.35, 1)); t += rng.uniform(.021, .044)
            t += rng.uniform(.05, .35)
        p = [(hit(lp(x, 2400)*e), 0, 0)]
        for _ in range(int(rng.integers(2, 6))): p.append((hit(damp(lp(hp(gl(int(rng.integers(0, 24)), .5, .05, 120, 300), 250), 1900), 110)), rng.uniform(.1, L-.1), -rng.uniform(5, 12)))
        out.append(fade(add(*p), .02, .1))
    return out
def root_creak():
    """a root takes the strain: dry wood, short"""
    rng = R(417); K = lambda a, L, r: hit(fade(damp(lp(hp(unwhistle(unwhistle(speed(cut('q_wcreak2', a, a+L), r), 1, 2048), .9, 4096), 160), 1700), 1.5), .04, .2)); return [fade(add((K(a, L, r), 0, 0), (hit(trickle(rng, .8, 3200, 24)), L*.8, -12)), .02, .15) for a, L, r in [(2.9, .5, .6), (3.85, .5, .55), (4.55, .6, .62), (5.3, .5, .55), (6., .5, .6), (4.2, .45, .5), (.6, .3, .6)]]

# ---- the hero -------------------------------------------------------------------------------------------------------------------------
def grit(rng, L, f=3400): return hit(swell(lp(hp(piece(rub('q_trail', 1, 15.5, 500, .4), L, rng), 500), f), .3))
def step_tile():
    rng = R(430); return [prompt(fade(add((boot([0, 1, 3, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22][i], rng.uniform(.78, .92), 3600, .15, 240, 26), 0, 0), (damp(prompt(heel(i*3+1, .72, 260), .004), 14), .002, -4), (grit(rng, .16), .02, -19)), .003, .08), .012) for i in range(20)]
def step_dust():
    """a finger of dust on the tiles: the step is swallowed, then a small sigh as it settles"""
    rng = R(431); D = [4.86, 10.62, 14.34, 19.06, 24.82, 28.57, 33.33, 37.89, 41.76]; out = []
    for i in range(18): t = D[i*4 % 9]; w = unwhistle(hp(speed(cut('s_deep', t-.05, t+.5), rng.uniform(.95, 1.2)), 280), .6, 4096); out.append(prompt(fade(add((boot(i*3+1, .74, 900, .15, 90, 24), 0, -1), (damp(prompt(heel(i*7, .66, 220), .004), 14), .002, -2), (hit(fade(damp(soften(lp(w, 1800), 12), 8), .012, .2)), .004, -4), (hit(fade(swell(lp(hp(piece(w, .3, rng), 900), 3000), .3), .05, .15)), .1, -17)), .006, .14), .016))
    return out
def step_bone():
    """splinters pressed down, rolling and grinding under the sole. Most steps on bone are these"""
    rng = R(432); out = []
    for i in range(24):
        p = [(boot(i*5, .8, 1500, .14, 110, 26), 0, -4), (crunch(rng, rng.uniform(.14, .26), rng.uniform(.6, .85), 2800), rng.uniform(.004, .03), -5)]; p += [(a, .01+b, g) for a, b, g in rattle(rng, int(rng.integers(3, 7)), .06, -5, -10, (.5, .85), 3200)]
        if i % 3 == 1: L = rng.uniform(.16, .26); p.append((hit(fade(swell(lp(hp(piece(rub('n_nuts', 39.2, 51, 400, .06), L, rng), 400), 2600), .4), .02, .08)), .03, -9))
        out.append(prompt(fade(add(*p), .003, .08), .01))
    return out
def step_bone_snap():
    """one that was still whole"""
    rng = R(433); return [prompt(fade(add((boot(i*5+2, .8, 1600, .14, 110, 26), 0, -5), (snap_(rng), .004, 0), (bone(rng, .5, 2600), .006, -3), (crunch(rng, .24, .8, 3800), .02, -7), *[(a, .03+b, g) for a, b, g in rattle(rng, 6, .08, -8)]), .002, .08), .008) for i in range(12)]
def step_glass():
    """pieces of a broken jar on tile, mostly already small"""
    rng = R(434); H = [unring(h, 512, 700) for h in heap()]; out = []
    for i in range(24):
        q = lambda L, f, r: lp(unring(speed(piece(H[rng.integers(0, 4)], L*r+.01, rng), r), 512, 700)[:int(L*SR)], f); p = [(boot(i*3+2, .84, 2800, .14, 160, 26), 0, -2), (damp(prompt(heel(i*5+2, .7, 250), .004), 14), .002, -5)]
        if i % 2: L = rng.uniform(.12, .24); p.append((hit(fade(swell(sparse(q(L, 3800, .65), .7), .35), .01, .07)), .015, -6))
        else: p += [(hit(damp(q(.13, 4200, .75), 16)), .003, -6), *[(damp(lp(a, 4200), 60), .03+b, g-7) for a, b, g in bits(rng, 4, .07, 0, -9, 1000)]]
        out.append(prompt(fade(add(*p), .003, .08), .01))
    return out
def step_glass_crack():
    rng = R(435); return [prompt(fade(unring(add((boot(i*3, .84, 2800, .14, 160, 26), 0, -4), (hit(damp(piece(heap()[i % 4], .16, rng), 20)), .003, 0), (gl(i*2, .75, .12, 45, 500), .004, -4), *[(a, .02+b, g-3) for a, b, g in bits(rng, 7, .05, 0, -10, 1200)]), 512, 700, 1.1), .002, .08), .008) for i in range(12)]
def cloth(rng, L): return hit(swell(lp(hp(piece(rub('q_strug', 3.6, 16.6, 400, .3), L, rng), 300), 2600), .35))
def roll_tile():
    rng = R(436); return [prompt(fade(add((thud(i, 1.1), .015, 0), (boot(i*3, .7, 1400, .15, 100, 20), .01, -5), (cloth(rng, .7), .03, -7), (thud(i+2, 1.25), .3+rng.uniform(0, .07), -4), (boot(i*3+1, .82, 3000, .15, 150, 24), .6+rng.uniform(0, .05), -5), (mail(rng, .5), .62, -15), (grit(rng, .6), .1, -15)), .003, .15), .012) for i in range(7)]
def slide_tile():
    rng = R(437); return [prompt(fade(add((scuff(rng, 1.05, 260, 3200), 0, 0), (grit(rng, .95, 4200), .02, -5), (boot(i, .74, 1600, .15, 100, 20), 0, -4), (cloth(rng, .8), .1, -9), (mail(rng, .5), .7, -16)), .006, .3), .02) for i in range(6)]
def fall_tile():
    rng = R(438); out = []
    for i in range(7): out.append(prompt(fade(add((thud(i, .88), 0, 0), (bk(i, .5, .25, 600, 16), .002, -5), (boot(i*2, .65, 1400, .15, 90, 18), .002, -5), (cloth(rng, .5), .01, -9), (hit(trickle(rng, .9, 3200, 40)), .15, -17), *settle(rng, i)), .002, .2), .008))
    return out
def rise_tile():
    rng = R(439); return [fade(add((cloth(rng, .8), 0, -3), (scuff(rng, .6, 280, 2800), .05, -5), (boot(i*4, .8, 2200, .15, 130, 22), .42, -4), (boot(i*4+1, .84, 2800, .15, 150, 22), 1.02+rng.uniform(0, .1), -2), (mail(rng, .5), .5, -15), (grit(rng, .5), .5, -14)), .02, .15) for i in range(6)]
def drag_dry(): rng = R(440); return [fade(cloth(rng, rng.uniform(.35, .65)), .03, .12) for i in range(9)]

# ---- for the fight: nothing in the place plays these by itself. Glass here breaks dry: the ring is taken out of every piece ---------------
def dead(x, k=1.05): return hush(unring(unring(x, 512, 450, k), 1536, 450, k), 2600, 5200, -2)
def shards_down(rng, m, start, over, top): return [(damp(lp(a, 6000), 45), start+b, g) for a, b, g in bits(rng, m, over, top, -13, 700)]
def glass_belljar():
    """a big dome bursts: one dull crack, curved plates, crumbs on tile"""
    rng = R(450); T = [('g_win', 8.56), ('g_sm2', 1.49), ('g_win', 12.63), ('g_sm2', 9.91), ('g_wood', 5.57), ('g_sm2', 13.72), ('g_win', .4), ('g_sm2', 3.66)]
    return [prompt(fade(crisp(dead(add((smash(k, t, .8, rng.uniform(.68, .8), 5), 0, 0), (hit(damp(lp(belly(i, .36, 22, 1100), 1100), 18)), 0, -3), (smash('g_sm2', [5.74, 7.28, 11.56][i % 3], .5, .75, 9), .01, -4), *shards_down(rng, 16, .07, .17, -5))), rng, -9), .0015, .2), .006) for i, (k, t) in enumerate(T)]
def tin(rng, i, r, f=3000, k=16): t = [1.85, 4.75, 7.78, 10.5, 13.4, 16.1, 18.65, 22.05, 25.15, 28.25, 30.9, 33.85][i % 12]; return hit(fade(damp(lp(hp(unwhistle(unring(dead(speed(cut('n_lid', t-.02, t+.3), r)), 2048, 120, 1.), 1, 4096), 170), f), k), .002, .1))      # thin gilded metal, bent rather than struck
def reliquary_break():
    """glass in a thin gilded cage: the cage buckles with it, then rolls over and lies still"""
    rng = R(451); T = [('g_sm2', 7.28), ('g_win', .4), ('g_sm2', .12), ('g_sm2', 13.72), ('g_win', 12.63), ('g_sm2', 5.74), ('g_sm2', 11.56)]; out = []
    for i, (k, t) in enumerate(T):
        p = [(dead(smash(k, t, .6, .78, 7)), 0, 0), (tin(rng, i, rng.uniform(.62, .8)), .004, -1), (tin(rng, i+5, .55, 2200), .05, -5), *[(dead(a), b, g) for a, b, g in shards_down(rng, 10, .06, .15, -6)]]; q = .22
        for j in range(int(rng.integers(2, 5))): q += rng.uniform(.07, .2); p.append((tin(rng, i+j*3+1, rng.uniform(.6, .95), 2600, 30), q, -7-2.5*j))
        out.append(prompt(fade(add(*p), .0015, .12), .006))
    return out
def bone_collapse():
    """a stack comes down: something at the bottom gives, then all of it at once, then the stragglers"""
    rng = R(452); K = [bone(rng, rng.uniform(.36, .8), rng.uniform(2200, 4600), 36) for _ in range(90)]; out = []
    for i in range(6):
        L = rng.uniform(1.7, 2.5); p = [(snap_(rng, .7), .02, -8)]
        for _ in range(170): u = rng.beta(1.6, 3.4); p.append((K[rng.integers(0, 90)], .06+u*L, -min(20, rng.exponential(6))-10*max(0, u-.55)))
        for _ in range(9): p.append((K[rng.integers(0, 90)], L*.85+rng.exponential(.35), -rng.uniform(11, 20)))
        p += [(thud(i+j, rng.uniform(.8, 1.1)), .12+L*[.12, .24, .4][j], -3-2*j) for j in range(3)]; p += [(hit(fade(swell(lp(hp(piece(rub('a_debris', 1, 27, 200, .4), L, rng), 180), 2200), .3), .05, .5)), .08, -10), (hit(trickle(rng, 1.6, 3400, 45)), L*.7, -18)]; out.append(fade(add(*p), .003, .3))
    return out
def bone_scatter():
    rng = R(453); return [prompt(fade(add((snap_(rng) if i % 2 else bone(rng, .5), 0, 0), *[(a, .02+b, g) for a, b, g in rattle(rng, int(rng.integers(9, 18)), .17, -1, -13, (.5, .95))]), .0015, .1), .008) for i in range(12)]
def glass_scatter(): rng = R(454); return [prompt(fade(dead(add((hit(damp(piece(heap()[i % 4], .3, rng), 14)), 0, -6), *shards_down(rng, int(rng.integers(12, 22)), .0, .16, 0))), .0015, .1), .008) for i in range(9)]

LOOPS = [tomb_air, lamp_bed, lamp_near, root_sift]
SHOTS = [lead(f) for f in (earth_settle, grit_fall, bone_shift, lamp_tick, lamp_breath, glass_tick, moth_jar, root_creak, step_tile, step_dust, step_bone, step_bone_snap, step_glass, step_glass_crack, roll_tile, slide_tile, fall_tile, rise_tile, drag_dry, glass_belljar, reliquary_break, bone_collapse, bone_scatter, glass_scatter)]
C.OUT, C.LOOPS, C.SHOTS, C.NAMES, C.room_ir, C.IR = OUT, LOOPS, SHOTS, [f.__name__ for f in LOOPS+SHOTS]+['tomb_ir'], tomb_ir, 'tomb_ir'     # build_choir.make() and main() do the rest
if __name__ == '__main__': C.main()
