"""Makes every sound of the red canyon court (the Broken Wheels' place): dry heat, sand, torn cloth, vultures. Same kit and habits as the other places, which it borrows from.
   python build_court.py <work folder with dl/> <repo root> [group ...]     the two echoes, 'canyon_ir' and 'arcade_ir', are groups too"""
from build_ossuary import *
import build_choir as C
OUT = f'{ROOT}/game/vista/snd/court'

# ---- two echoes: the far wall of the canyon, and the arcades round the court ---------------------------------------------------------
def canyon_ir(secs=2.2):
    """no room, only walls far away: the cliff behind the court, then one long slap off the far wall, a weak second trip and a little dust of scatter between. Rock swallows the top"""
    rng = R(500); n = int(secs*SR); t = np.arange(n)/SR; o = []
    for ch in range(2):
        y = .05*lp(rng.standard_normal(n), 1400)*np.exp(-t*2.6)*np.clip((t-.05)/.2, 0, 1)
        for s, a, wide, f in ((.118, .36, .010, 2600), (.415, 1., .016, 2100), (.505, .42, .022, 1500), (.86, .30, .035, 1000), (1.31, .11, .05, 700)): s += rng.uniform(0, .009); y = y+a*unit(hp(lp(rng.standard_normal(n), f), 140))*np.exp(-np.maximum(0, t-s)/wide)*(t >= s-.004)*.3
        o.append(hp(y, 90)*np.clip((secs-t)*5, 0, 1))
    return np.stack(o, 1)
def arcade_ir(secs=.5):
    """under and beside the arches: stone close by on three sides and the open sky. Six quick answers, over in a quarter of a second"""
    rng = R(501); n = int(secs*SR); t = np.arange(n)/SR; o = []
    for ch in range(2):
        y = np.zeros(n)
        for s, a, f in ((.011, 1., 5200), (.017, .7, 4600), (.026, .75, 4200), (.037, .5, 3600), (.052, .5, 3000), (.074, .34, 2400), (.101, .22, 2000), (.14, .13, 1500)): s += rng.uniform(-.0015, .0015); y = y+a*unit(lp(rng.standard_normal(n), f))*np.exp(-np.maximum(0, t-s)/.006)*(t >= s)
        o.append(hp(y+.05*lp(rng.standard_normal(n), 2600)*np.exp(-t*20)*(t > .01), 110)*np.clip((secs-t)*8, 0, 1))
    return np.stack(o, 1)

# ---- single grains and stones ----------------------------------------------------------------------------------------------------------
def grains_(rng, m=30, f=5200): return [strike(rng, ('a_debris', 1., 27.), rng.uniform(.010, .02), rng.uniform(1.3, 2.6), 1000, f, 230) for _ in range(m)]
def pour(rng, L, per, K, even=.5):
    """sand running: grain on grain, in uneven little rushes, never a steady hiss"""
    n = int(L*SR); y = np.zeros(n); q = flutter(n, rng, 3, 4*even)*flutter(n, rng, 13, 3); t = 0.
    while t < L-.05: i = int(t*SR); c = K[rng.integers(0, len(K))]; m = min(len(c), n-i); y[i:i+m] += c[:m]*lin(-min(22, rng.exponential(6))); t += rng.exponential(1/(per*min(4, q[i])))
    return y
STONES = [('c_brick', .0, 15.5), ('a_debris', 1., 27.), ('a_rocks', 1., 38.)]
def pebble(rng, r=None, hi=3400, k=40, L=.12): return strike(rng, STONES[rng.choice(3, p=[.35, .4, .25])], L, r or rng.uniform(.7, 1.3), 170, hi, k)

# ---- what is always there ----------------------------------------------------------------------------------------------------------------
def court_air():
    """the canyon standing still: only the size of it"""
    rng = R(510); n = 43*SR; d = unit(level_out(cut('w_dull', .8, 42.2))); p = unit(hp(level_out(cut('q_desert', 2.6, 21.4), 1.5, .8), 50)); o = []; slow = drift(n, rng, 8, 2.5)
    for ch in range(2): o.append(slow*(unit(unwhistle(eq(quilt(43, [d, p], rng, 8, 3.5), lambda f: band(f, 70, 420, 1.1)), 1))+.4*ring(n, rng, lambda f: band(f, 32, 85, 1)/f**.3)*drift(n, rng, 6, 3)))
    return [np.stack(o, 1)]
def canyon_wind():
    """hot wind coming down the canyon: low and dry, with hardly any top"""
    rng = R(511); n = 42*SR; S = dry_winds(rng); o = []; slow = drift(n, rng, 2.6, 3)
    for ch in range(2): y = unit(unwhistle(quilt(42, [S[0], S[2], S[0], S[1]], rng, 7, 2.5), 1)); o.append(lp(y*slow*drift(n, rng, 1.2, 2.5)+.35*ring(n, rng, lambda f: band(f, 38, 90))*drift(n, rng, 3, 5), 3800))
    return [np.stack(o, 1)]
def arcade_wind():
    """the same wind going round pillars and through arches: hollow, breathing, never a whistle"""
    rng = R(512); n = 37*SR; S = dry_winds(rng); g = unit(unwhistle(hp(level_out(lp(cut('q_ghost', .1, 10.6), 1200), 1, .5), 90), 1)); o = []; slow = drift(n, rng, 1.8, 7)
    hollow = lambda f: band(f, 130, 760, 1.7)*(1+1.1*np.exp(-(np.log2(f/210)/.6)**2)+.8*np.exp(-(np.log2(f/480)/.5)**2))
    for ch in range(2): o.append(unit(unwhistle(unwhistle(eq(quilt(37, [S[0], g, S[1], S[0]], rng, 6, 2.2), hollow), 1), .8, 4096))*slow*drift(n, rng, .7, 3.5))
    return [np.stack(o, 1)]
def sand_blown():
    """sand driven over flagstones: it comes in puffs and lies still between them"""
    rng = R(513); n = 34*SR; o = []; slow = drift(n, rng, 1.1, 9)
    for ch in range(2):
        K = grains_(rng, 40, 5000); y = np.zeros(n); e = (slow*drift(n, rng, .4, 5))**1.5; top = e.max(); t = 0.
        while t < 34: i = int(t*SR) % n; c = K[rng.integers(0, 40)]; y[(i+np.arange(len(c))) % n] += c*lin(-min(24, rng.exponential(7)))*(e[i]/top)**.5; t += rng.exponential(1/(12+250*e[i]/top))
        o.append(y+.03*unit(eq(quilt(34, [rub('q_mdirt', 9.6, 21.2, 700, .6)], rng, 5, 2), lambda f: band(f, 700, 3400, 2)))*(e/top)**.8)
    return [np.stack(o, 1)]
def sand_fall():
    """a thin stream of sand off a ledge onto the heap below: patter and a soft body, thinner and thicker"""
    rng = R(514); n = 39*SR; y = np.zeros(n); K = grains_(rng, 40, 4600); q = drift(n, rng, .5, 5)*drift(n, rng, 2.2, 4); q = q/q.max(); t = 0.
    while t < 39: i = int(t*SR) % n; c = K[rng.integers(0, 40)]; y[(i+np.arange(len(c))) % n] += c*lin(-min(24, rng.exponential(6))); t += rng.exponential(1/(40+420*q[i]))
    return [calm_seam(unit(y)+.55*unit(eq(quilt(39, [rub('q_mdirt', 9.6, 21.2, 300, .8), rub('q_strug', 3.6, 16.6, 300, .8)], rng, 5, 2), lambda f: band(f, 260, 1500, 1.6)))*(.15+q))]
def cloth_luff():
    """heavy awnings filling and falling slack"""
    rng = R(515); n = 29*SR; a = unit(unwhistle(hp(cut('v_flut', .5, 27.8), 60), .8)); b = unit(hp(cut('v_cloth', 30., 34.6), 80)); y = lp(quilt(29, [level_out(a, 1.5, .5)], rng, 6, 2), 2600)*drift(n, rng, .9, 7)*drift(n, rng, 2.5, 5); return [calm_seam(y)]

# ---- gusts -------------------------------------------------------------------------------------------------------------------------------
def canyon_gust():
    rng = R(520); S = dry_winds(rng); out = []
    for L, pk, two in [(5.2, .36, 0), (7., .3, .62), (6., .44, 0), (4.4, .3, 0), (8., .28, .58), (5.6, .24, .56), (6.8, .5, 0)]:
        e = blow(L, pk, two); n = len(e); e = e*flutter(n, rng, 4, 2.2); o = []
        for ch in range(2): x, z = piece(S[0], L, rng), piece(S[2 if ch else 0], L, rng); o.append(e*unit(lp(x, 420))*.9+e**1.8*unit(lp(hp(z, 420), 2300))*.5+.3*e**2*unit(lp(x, 95)))
        out.append(fade(np.stack(o, 1), .3, .6))
    return out
def sand_gust():
    """what the gust carries: a scatter of grains running over the stones"""
    rng = R(521); K = grains_(R(522), 60, 5400); out = []
    for i, (L, pk) in enumerate([(2.6, .4), (3.4, .35), (2.2, .5), (4., .4), (3., .3), (3.6, .5), (2.8, .42), (2.4, .3)]):
        e = blow(L, pk); n = len(e); f = e*flutter(n, rng, 9, 4); y = np.zeros(n); t = .02
        while t < L-.06: j = int(t*SR); c = K[rng.integers(0, 60)]; m = min(len(c), n-j); y[j:j+m] += c[:m]*lin(-min(22, rng.exponential(6)))*min(1.2, f[j])**.6; t += rng.exponential(1/(8+210*min(1.5, f[j])))
        out.append(fade(y, .05, .2))
    return out

# ---- cloth, poles, wood -------------------------------------------------------------------------------------------------------------------
SNAP = [.68, 2.12, 2.48, 3.9, 5., 6.12, 7.32, 7.92, 9.1, 10.48, 11.5, 13.66, 14.3, 14.9]
def crack_(i, r, f=4200, k=6): t = SNAP[i % 14]; return hit(fade(damp(lp(hp(speed(cut('v_cloth', t-.16, t+.36), r), 90), f), k), .02, .14))
def cloth_snap():
    """the edge of an awning goes taut and cracks"""
    rng = R(530); out = []
    for i in range(14):
        p = [(crack_(i, rng.uniform(.72, .95)), 0, 0)]
        if i % 3 == 0: p.append((crack_(i+5, rng.uniform(.85, 1.1)), rng.uniform(.16, .34), -rng.uniform(4, 8)))
        if i % 4 == 1: p.append((hit(fade(swell(lp(hp(piece(src('v_flut')[int(.5*SR):int(27*SR)], .7, rng), 90), 1800), .3), .05, .3)), .12, -10))
        out.append(prompt(fade(add(*p), .01, .1), .03))
    return out
def cloth_flap():
    """a whole sheet lifts, beats a few times and sinks back"""
    rng = R(531); T = [(4.36, 5.75), (8.25, 9.55), (12.4, 14.)]; out = []
    for i in range(10):
        a, b = T[i % 3]; p = [(hit(fade(lp(hp(speed(cut('v_tarp', a, b), rng.uniform(.68, .92)), 70), 3000), .06, .3)), 0, 0)]; t = rng.uniform(.4, .7)
        for j in range(int(rng.integers(1, 5))): p.append((crack_(i*3+j, rng.uniform(.6, .85), 2600), t, -rng.uniform(4, 9)-1.5*j)); t += rng.uniform(.17, .42)
        L = t+.6; p.append((hit(fade(swell(lp(hp(piece(src('v_flut')[int(.5*SR):int(27*SR)], L, rng), 80), 1500), .4), .1, .4)), .1, -8)); out.append(fade(add(*p), .04, .3))
    return out
def pole_creak():
    """a leaning pole and the rope round it take the pull"""
    rng = R(532); K = lambda k, a, L, r, f=2100: hit(fade(damp(sparse(lp(hp(unwhistle(unwhistle(speed(cut(k, a, a+L), r), 1, 4096), .8, 2048), 130), f), .9, 1.3, 4), .8), .04, .2)); T = [('q_wcreak2', 2.9, .8, .62), ('q_wcreak2', 3.85, .6, .56), ('v_boat', 2.65, .7, .72), ('q_wcreak2', 4.5, .9, .66), ('v_boat', 3.3, .8, .64), ('q_wcreak2', 5.25, .8, .58), ('q_wcreak2', 5.95, .8, .64), ('v_boat', .6, .8, .7), ('q_wcreak2', 6.4, .7, .7), ('v_boat', 3.75, .7, .8)]; out = []
    for i, q in enumerate(T):
        p = [(K(*q), 0, 0)]
        if i % 2: p.append((K(*T[(i*3+2) % 10][:3], rng.uniform(.6, .8), 1700), rng.uniform(.6, 1.1), -6))
        if i % 3 == 0: t = pick(rng, TAP); p.append((hit(fade(damp(lp(hp(unwhistle(speed(cut('q_wcreak', t-.004, t+.1), .6), .9, 2048), 140), 1500), 45), .003, .05)), rng.uniform(.3, .8), -5))
        out.append(fade(add(*p), .03, .2))
    return out
def wood_tick():
    """old boards drying out in the heat: one dry tick deep in the wood"""
    rng = R(533); out = []; S = [32.42, 32.9, 33.22, 33.42, 39.45, 40.05, 45.12, 47.22, 47.8, 56.25, 56.72, 57.05]
    for i in range(16):
        t = S[i % 12]; s = src('v_splint'); j = int((t-.06)*SR); j += int(np.argmax(np.abs(s[j:j+int(.12*SR)]))); a = hit(fade(damp(lp(hp(unwhistle(speed(s[j-90:j+int(.08*SR)], rng.uniform(.5, .8)), .8, 1024), 260), 3600), 70), .001, .03)); q = pick(rng, TAP); body = hit(fade(damp(lp(hp(unwhistle(speed(cut('q_wcreak', q-.004, q+.09), rng.uniform(.65, .9)), .9, 2048), 160), 1300), 60), .002, .04))
        p = [(a, 0, 0), (body, .001, -3)]
        if i % 4 == 0: p.append((a[::1]*.6, rng.uniform(.05, .22), -6))
        out.append(fade(add(*p), .001, .03))
    return out
def pebble_fall():
    """a stone lets go somewhere on the wall and comes down by steps"""
    rng = R(534); out = []
    for i in range(12):
        t, gap, p = 0., rng.uniform(.2, .5), []
        for j in range(int(rng.integers(2, 8))): p.append((pebble(rng, rng.uniform(.6, 1.1), 3000), t, -rng.uniform(0, 4)-1.2*j)); t += gap*rng.uniform(.5, 1.2); gap *= rng.uniform(.6, .95)
        p.append((hit(trickle(rng, rng.uniform(.5, 1.2), 3400, 26)), rng.uniform(.05, .3), -15)); out.append(fade(add(*p), .002, .08))
    return out
def rock_far():
    """rock coming down far up the canyon: only the dull part of it gets here"""
    rng = R(535); out = []
    for i, a in enumerate([2., 9., 15.5, 22., 27.5, 33.]):
        L = rng.uniform(2.2, 3.4); x = hit(fade(swell(lp(hp(speed(cut('a_rocks', a, a+L*.7), .7), 60), 700), .25), .1, 1.)); out.append(fade(add((x, 0, 0), *[(pebble(rng, rng.uniform(.4, .6), 900, 22, .2), rng.uniform(.1, L*.7), -rng.uniform(2, 9)) for _ in range(5)]), .05, .6))
    return out

# ---- the vultures: they have no voice, only hisses, grunts and a great deal of wing -------------------------------------------------------
PUFF = [(4.72, 1.), (12.02, .7), (14.27, 1.), (.08, 1.)]
def vulture_hiss():
    """a throat full of air, let out at somebody who came too near"""
    rng = R(540); out = []
    for i in range(8):
        a, L = PUFF[i % 4]; x = unwhistle(speed(cut('v_porc', a, a+L), rng.uniform(.62, .84)), .7, 2048); n = len(x); y = lp(hp(x, 420), 4200)*np.clip(flutter(n, rng, 34, 4), 0, 3)
        if i % 3 == 2: y = add((y, 0, 0), (lp(hp(speed(cut('b_goose', 8.58, 8.95), .6), 400), 3200)*.5, len(y)/SR*.7, -4))
        out.append(fade(swell(hit(soften(y, 25)), .22), .02, .25))
    return out
def vulture_grunt():
    """a short wet-less snort from low in the neck, rough as a saw"""
    rng = R(541); out = []; V = [(17.45, 17.76), (17.95, 18.32), (16., 16.36), (15.04, 15.44), (21.5, 21.88), (24.32, 24.56), (26.2, 26.6)]
    for i in range(10):
        def one(j):
            a, b = V[(i*3+j) % 7]; c = unwhistle(unwhistle(unring(lp(hp(speed(cut('b_raven', a, b), rng.uniform(.36, .46)), 110), 1500), 1024, 150, 1.1), 1, 2048), 1, 4096); m = len(c); k = np.arange(m)/SR; hz = np.interp(k, np.linspace(0, m/SR, 9), rng.uniform(26, 48, 9)); saw = .55+(.5+.5*np.sin(2*np.pi*np.cumsum(hz)/SR))**1.5*flutter(m, rng, 30, 3)*.8; p = PUFF[(i+j) % 4][0]; d = hit(lp(hp(speed(cut('v_porc', p, p+m/SR*.5+.01), .5), 200), 1700))[:m]; d = np.pad(d, (0, m-len(d)))
            q = int(min(m, rng.uniform(.28, .5)*SR)); return hit(fade((hit(c)+.8*d)[:q]*saw[:q], .02, .12))
        p = [(one(0), 0, 0)]
        if i % 2: p.append((one(1), rng.uniform(.4, .75), -4))
        if i % 5 == 4: p.append((one(2), 1.2, -7))
        out.append(fade(add(*p), .01, .1))
    return out
def beat(rng, i, r=.62, f=1900):
    """one stroke of a wing longer than a man's arm: air pushed down, the feathers' edge behind it"""
    a = crack_(i, r*rng.uniform(.94, 1.06), f, 3); b = [4.5, 8.4, 12.9][i % 3]; return hit(fade(swell(add((soften(a, 40), 0, 0), (hit(lp(hp(speed(cut('v_tarp', b, b+.32), .9), 90), 1300)), .03, -4), (hit(lp(hp(piece(src('b_wings')[int(1.*SR):int(2.7*SR)], .24, rng), 700), 4200)), .10, -13)), .38), .04, .16))
def claws(rng, m, over): return [(strike(rng, ('a_debris', 1., 27.), .035, rng.uniform(.9, 1.5), 700, 4200, 90), rng.uniform(0, over), -rng.uniform(9, 17)) for _ in range(m)]
def vulture_up():
    """startled: claws scrape, the first strokes are the hardest, 2.4 of them a second as in the picture, then it is above him and gone"""
    rng = R(542); out = []
    for i in range(7):
        p = claws(rng, 6, .25)+[(vh := hit(fade(lp(hp(speed(cut('v_porc', 12.04, 12.5), .7), 380), 3000), .03, .2)), .04, -13)] if i % 2 else claws(rng, 6, .25); t = .05
        for j in range(9): g = 0 if j < 3 else -2.6*(j-2); p.append((lp(beat(rng, i*2+j), 2600-190*j), t, g-rng.uniform(0, 1.5))); t += .415*rng.uniform(.95, 1.05)*(1+.012*j)
        p.append((hit(fade(swell(lp(hp(piece(src('b_wings')[int(12.55*SR):int(14.3*SR)], .8, rng), 900), 4200), .3), .05, .3)), .05, -15)); out.append(fade(add(*p), .01, .3))
    return out
def vulture_land():
    """two braking strokes, the weight comes down, the wings are folded away"""
    rng = R(543); out = []
    for i in range(6):
        p = [(beat(rng, i*3, .7), 0, -1), (beat(rng, i*3+1, .75), .33, -3), (hit(fade(lp(thud(i, 1.35), 700), .003, .1)), .42, -3)]+[(a, .42+b, g) for a, b, g in claws(rng, 7, .3)]+[(hit(fade(swell(lp(hp(piece(rub('v_heavy', 8., 18.2, 200, .4), .7, rng), 260), 2600), .35), .06, .3)), .75+rng.uniform(0, .2), -9)]; out.append(fade(add(*p), .02, .2))
    return out
def vulture_shake():
    """feathers thrown straight"""
    rng = R(544); out = []; f = hp(src('v_heavy')[int(7.8*SR):int(18.3*SR)], 240)
    for i in range(8):
        L = rng.uniform(.55, 1.05); n = int(L*SR); k = np.arange(n)/SR; x = unit(level_out(piece(f, L, rng), .1, .7)); hz = np.linspace(rng.uniform(13, 17), rng.uniform(8, 11), n); out.append(fade(swell(lp(x, 3400)*(.15+np.clip(np.sin(2*np.pi*np.cumsum(hz)/SR), 0, 1)**1.6), .3), .03, .15))
    return out

# ---- the hero -----------------------------------------------------------------------------------------------------------------------------
def step_drift():
    """deep dry sand: it gives, it is pushed aside, a little runs back. No crackle in it"""
    rng = R(550); K = grains_(R(551), 40, 4200); out = []
    for i in range(20):
        push = hit(fade(swell(lp(hp(piece(rub(*[('q_mdirt', 9.6, 21.2, 260, .2), ('q_strug', 3.6, 16.6, 260, .3)][i % 2]), rng.uniform(.26, .38), rng), 260), 2700), .22), .015, .14)); out.append(prompt(fade(add((soften(sole(i*3+1, rng.uniform(.52, .64), 260), 8), 0, 0), (damp(soften(soil(i*5+2, rng.uniform(.6, .74), 900, .2), 10), 9), 0, -3), (push, .005, -5), (hit(fade(pour(rng, .38, 110, K)*np.linspace(1, .1, int(.38*SR)), .03, .15)), .12, -19)), .008, .14), .018))
    return out
def step_paving():
    """a skin of sand on stone: the heel is dull, the sole grinds"""
    rng = R(552); out = []
    for i in range(20): out.append(prompt(fade(add((boot(i*3, rng.uniform(.78, .92), 2600, .15, 170, 24), 0, 0), (damp(prompt(heel(i*7+2, .68, 240), .004), 14), .002, -2), (hit(fade(swell(lp(hp(piece(rub('q_trail', 1, 15.5, 500, .3), rng.uniform(.15, .25), rng), 600), 4200), .28), .01, .08)), .012, -8), (grit(rng, .14, 4600), .09, -17)), .004, .1), .012))
    return out
def step_slab():
    rng = R(553); return [prompt(fade(add((boot(i*5+1, rng.uniform(.84, 1.), 4400, .15, 260, 26), 0, 0), (damp(prompt(heel(i*3+1, .74, 270), .004), 15), .002, -4), (grit(rng, .1, 3600), .03, -21)), .003, .08), .012) for i in range(20)]
def clack(rng, m, over, top, floor=-11, r=(.6, 1.1), hi=2600): return [(pebble(rng, rng.uniform(*r), hi, 48), min(over*3.5, rng.exponential(over)), top+rng.uniform(floor, 0)) for _ in range(m)]
def step_rubble():
    """broken stone that mostly holds: pressed together, a knock or two. Most steps on it are these"""
    rng = R(554); return [prompt(fade(add((boot(i*5, .8, 1900, .14, 110, 26), 0, -1), (damp(prompt(heel(i*5+2, .7, 250), .004), 14), .002, -4), (hit(damp(lp(hp(piece(rub('v_gravel', .4, 11.3, 260, .1), .2, rng), 260), 2600), 9)), .004, -8), *[(a, .012+b, g) for a, b, g in clack(rng, int(rng.integers(2, 5)), .05, -6)]), .003, .08), .01) for i in range(24)]
def step_rubble_slip():
    """now and then a stone turns under him"""
    rng = R(555); return [prompt(fade(add((boot(i*5+3, .8, 1900, .14, 110, 26), 0, -3), (pebble(rng, .5, 1700, 26, .2), .004, 0), (hit(fade(swell(lp(hp(piece(rub('a_debris', 1, 27, 300, .15), .35, rng), 300), 2800), .3), .02, .15)), .04, -7), *[(a, .05+b, g) for a, b, g in clack(rng, 7, .1, -4)], (grit(rng, .3), .12, -16)), .003, .1), .01) for i in range(12)]
def roll_court():
    rng = R(556); return [prompt(fade(add((thud(i, 1.08), .015, 0), (boot(i*3, .7, 1500, .15, 100, 20), .01, -5), (cloth(rng, .7), .03, -7), (grit(rng, .7, 4200), .04, -9), (thud(i+2, 1.22), .3+rng.uniform(0, .07), -4), (boot(i*3+1, .82, 3000, .15, 150, 24), .6+rng.uniform(0, .05), -5), (mail(rng, .5), .62, -15)), .003, .15), .012) for i in range(7)]
def slide_court():
    rng = R(557); return [prompt(fade(add((scuff(rng, 1.05, 260, 3600), 0, 0), (hit(fade(swell(lp(hp(cut('v_slide', [8.9, 10.1, 24.6, 32.2, 34.6, 35.8][i], [8.9, 10.1, 24.6, 32.2, 34.6, 35.8][i]+1.), 320), 3600), .2), .02, .4)), .01, -4), (boot(i, .74, 1600, .15, 100, 20), 0, -4), (cloth(rng, .8), .1, -9), (mail(rng, .5), .7, -16)), .006, .3), .02) for i in range(6)]
def fall_court():
    rng = R(558); return [prompt(fade(add((thud(i, .86), 0, 0), (bk(i, .5, .25, 650, 16), .002, -5), (boot(i*2, .65, 1500, .15, 90, 18), .002, -5), (cloth(rng, .5), .01, -9), (hit(trickle(rng, .9, 3400, 45)), .15, -17), *settle(rng, i)), .002, .2), .008) for i in range(7)]
def soft_thud(i, r): return hit(fade(soften(lp(thud(i, r), 330), 10), .008, .2))
def roll_drift():
    rng = R(559); return [prompt(fade(add((soft_thud(i, .95), .02, 0), (scuff(rng, .85, 240, 2700), 0, -4), (soft_thud(i+3, 1.1), .32+rng.uniform(0, .07), -4), (cloth(rng, .75), .06, -8), (hit(fade(swell(lp(hp(piece(rub('q_mdirt', 9.6, 21.2, 260, .2), .5, rng), 260), 2500), .3), .03, .2)), .56, -7), (mail(rng, .5), .64, -15)), .006, .2), .016) for i in range(7)]
def slide_drift():
    rng = R(560); K = grains_(R(561), 40, 4400); return [prompt(fade(add((scuff(rng, 1.3, 220, 2600), 0, 0), (scuff(rng, 1.1, 300, 3200), .05, -5), (soft_thud(i, 1.), 0, -5), (hit(fade(pour(rng, 1.3, 170, K)*np.linspace(1, .1, int(1.3*SR)), .1, .4)), .1, -13), (cloth(rng, .9), .1, -10)), .012, .35), .03) for i in range(6)]
def fall_drift():
    rng = R(562); K = grains_(R(563), 40, 4400); return [prompt(fade(add((soft_thud(i, .78), 0, 0), (soften(sole(i*3, .5, 220), 6), .004, -3), (scuff(rng, .6, 240, 2500), .01, -7), (cloth(rng, .5), .01, -9), (hit(fade(pour(rng, 1.1, 150, K)*np.linspace(1, .05, int(1.1*SR)), .03, .4)), .12, -15), (soft_thud(i+4, .95), .4+rng.uniform(0, .1), -7), (mail(rng, .5), .42, -14), (soft_thud(i+1, 1.3), .78+rng.uniform(0, .15), -13)), .005, .25), .012) for i in range(7)]
def rise_court():
    rng = R(564); return [fade(add((cloth(rng, .8), 0, -3), (scuff(rng, .7, 280, 2800), .05, -5), (boot(i*4, .8, 1900, .15, 130, 22), .42, -5), (boot(i*4+1, .84, 2500, .15, 150, 22), 1.02+rng.uniform(0, .1), -3), (mail(rng, .5), .5, -15), (hit(trickle(rng, .8, 3600, 60)), .5, -16)), .02, .15) for i in range(6)]
def drag_court(): rng = R(565); return [fade(lp(cloth(rng, rng.uniform(.35, .65)), 2200), .03, .12) for i in range(9)]

# ---- for the fight: nothing in the place plays these by itself ---------------------------------------------------------------------------
POT = [(.1, .55), (1.56, 1.1), (3.95, 1.3), (7.18, 1.3), (10.03, 1.2), (12.5, 1.5)]
def pot(i, r, k, L=9., f=5200): t, l = POT[i % 6]; return hit(fade(damp(lp(hp(dead(speed(cut('c_pot', t-.006, t+min(l, L)), r)), 90), f), k), .0015, .15))
def clay(rng, r=None, hi=4200): return strike(rng, ('c_pot', *[(.1, .75), (4., 5.4), (7.3, 8.7), (10.1, 11.3), (12.6, 14.2)][rng.integers(0, 5)]), .07, r or rng.uniform(.75, 1.4), 420, hi, 60)
def sherds(rng, m, start, over, top): return [(clay(rng), start+rng.exponential(over), top-rng.uniform(0, 12)) for _ in range(m)]
def jar_small():
    rng = R(570); return [prompt(fade(add((pot(i, rng.uniform(.82, 1.), 9, .6), 0, 0), (bk(i, 1.2, .1, 1500, 34), 0, -5), *sherds(rng, 11, .05, .13, -5)), .0015, .12), .006) for i in range(9)]
def jar_big():
    """a jar as high as his hip: a hollow burst, thick plates, sand running out of it"""
    rng = R(571); K = grains_(R(572), 40, 4200); out = []
    for i in range(8):
        p = [(pot(i, rng.uniform(.56, .68), 5), 0, 0), (pot(i+2, .5, 11, .5, 1800), .004, -3), (bk(i, .62, .22, 900, 15), 0, -3), *sherds(rng, 20, .07, .2, -6)]; p += [(speed(clay(rng, .55, 2600), .8), .1+rng.exponential(.18), -rng.uniform(5, 11)) for _ in range(5)]; p.append((hit(fade(pour(rng, 1.2, 220, K)*np.linspace(1, .05, int(1.2*SR)), .05, .5)), .15, -17)); out.append(prompt(fade(add(*p), .0015, .25), .006))
    return out
def clay_scatter(): rng = R(573); return [prompt(fade(add(*sherds(rng, int(rng.integers(10, 18)), 0, .14, 0), (grit(rng, .5), .02, -14)), .0015, .1), .008) for i in range(10)]
def chip(rng, r=None, hi=5200):
    """one splinter tearing off a board"""
    s = src('v_splint'); a, b = [(28.1, 29.4), (31.9, 33.5), (42., 43.), (48.3, 49.7), (57.6, 59.3), (59.9, 61.2)][rng.integers(0, 6)]; i = int(rng.uniform(a, b-.2)*SR); i += int(np.argmax(np.abs(s[i:i+int(.12*SR)]))); return hit(fade(damp(lp(hp(unwhistle(speed(s[i-100:i+int(.13*SR)], r or rng.uniform(.6, .95)), .7, 1024), 190), hi), 26), .001, .05))
def tear(rng, L, r=.7): a, b = [(28.1, 29.4), (48.3, 49.7), (57.6, 59.3), (59.9, 61.2)][rng.integers(0, 4)]; m = min(L*r, b-a-.05); a = rng.uniform(a, b-m); return hit(fade(lp(hp(unwhistle(speed(cut('v_splint', a, a+m), r), .7, 2048), 150), 5000), .004, L*.4))
def timber(i, r, f=1500, k=9): return hit(fade(damp(lp(hp(speed(cut('q_wslam', [3.67, 2.97][i % 2]-.01, [3.67, 2.97][i % 2]+.4), r), 55), f), k), .002, .15))
def wood_splinter():
    """a board struck through"""
    rng = R(574); return [prompt(fade(add((timber(i, rng.uniform(.8, 1.05), 2400, 13), 0, 0), (chip(rng, .6), .002, 0), (tear(rng, .3), .01, -3), *[(chip(rng), .03+rng.exponential(.07), -rng.uniform(4, 13)) for _ in range(7)]), .001, .1), .006) for i in range(10)]
def wagon_break():
    """the side of a wagon goes: the frame groans, beams break one after the other, boards drop"""
    rng = R(575); out = []
    for i in range(6):
        g = lambda k, a, L, r: hit(fade(lp(hp(unwhistle(speed(cut(k, a, a+L), r), 1, 4096), 80), 2000), .03, .25)); p = [(g('q_wcreak2', [2.85, 3.82, 4.48, 5.2, 5.9, 3.3][i], .7, .6), 0, -9)]; t = rng.uniform(.3, .45)
        for j in range(int(rng.integers(3, 5))): p += [(timber(i+j, rng.uniform(.5, .72), 1700, 7), t, -2*j), (chip(rng, .45, 4200), t, -1-2*j), (tear(rng, rng.uniform(.4, .7), .55), t+.01, -3-2*j)]; t += rng.uniform(.14, .38)
        p += [(chip(rng, rng.uniform(.6, 1.1)), .4+rng.exponential(.35), -rng.uniform(6, 15)) for _ in range(16)]
        for j in range(6): q = pick(rng, TAP); p.append((hit(fade(damp(lp(hp(unwhistle(speed(cut('q_wcreak', q-.004, q+.14), rng.uniform(.45, .7)), .9, 2048), 90), 1700), 22), .002, .06)), t+.05+rng.exponential(.28), -rng.uniform(4, 11)))
        p += [(thud(i, .7), t, -4), (hit(trickle(rng, 1.4, 3400, 40)), t, -19)]; out.append(fade(add(*p), .01, .35))
    return out
def awning_fall():
    """a pole gives, and a big heavy cloth comes down with the air under it"""
    rng = R(576); K = grains_(R(577), 40, 4400); out = []
    for i in range(6):
        t = rng.uniform(.28, .42); a, b = [(4.36, 5.75), (8.25, 9.55), (12.4, 14.)][i % 3]; p = [(chip(rng, .5, 3600), 0, -3), (timber(i, .85, 1500, 14), .002, -6), (hit(fade(lp(hp(speed(cut('v_tarp', a, b), .66), 55), 2600), .08, .4)), t-.2, 0), (crack_(i*3, .55, 2200, 3), t+.35, -3), (soft_thud(i, .72), t+.75, -2), (hit(fade(swell(lp(hp(piece(rub('v_cloth', 43.2, 47.4, 90, .4), 1., rng), 100), 1900), .2), .05, .5)), t+.8, -8)]
        for j in range(3): q = pick(rng, TAP); p.append((hit(fade(damp(lp(hp(unwhistle(speed(cut('q_wcreak', q-.004, q+.16), rng.uniform(.42, .6)), .9, 2048), 90), 1500), 18), .002, .07)), t+.7+rng.exponential(.25), -4-3*j))
        p.append((hit(fade(pour(rng, 1.2, 150, K)*np.linspace(1, .05, int(1.2*SR)), .1, .5)), t+.85, -18)); out.append(fade(add(*p), .003, .4))
    return out
def stall_break():
    """a stall goes over with everything on it"""
    rng = R(578); out = []
    for i in range(5):
        t = rng.uniform(.4, .55); a, b = [(4.36, 5.75), (8.25, 9.55), (12.4, 14.)][i % 3]; p = [(tear(rng, .5, .55), 0, -5), (timber(i, .8, 1500, 12), 0, -6), (hit(fade(lp(hp(speed(cut('v_tarp', a, b), .72), 60), 2200), .08, .4)), .15, -5), (timber(i+1, .55, 1700, 6), t, 0), (chip(rng, .45, 4200), t, -2), (thud(i, .72), t, -2), (pot(i, .66, 5), t+.03, -2), (pot(i+3, .85, 7), t+.03+rng.uniform(.08, .25), -5), (timber(i, .68, 1500, 9), t+rng.uniform(.25, .4), -5)]
        p += sherds(rng, 26, t+.1, .3, -8)+[(chip(rng, rng.uniform(.6, 1.)), t+rng.exponential(.3), -rng.uniform(7, 15)) for _ in range(9)]
        for j in range(5): q = pick(rng, TAP); p.append((hit(fade(damp(lp(hp(unwhistle(speed(cut('q_wcreak', q-.004, q+.15), rng.uniform(.5, .75)), .9, 2048), 90), 1700), 20), .002, .06)), t+.15+rng.exponential(.35), -rng.uniform(5, 11)))
        out.append(fade(add(*p), .003, .35))
    return out

LOOPS = [court_air, canyon_wind, arcade_wind, sand_blown, sand_fall, cloth_luff]
SHOTS = [lead(f) for f in (canyon_gust, sand_gust, cloth_snap, cloth_flap, pole_creak, wood_tick, pebble_fall, rock_far, vulture_hiss, vulture_grunt, vulture_up, vulture_land, vulture_shake, step_drift, step_paving, step_slab, step_rubble, step_rubble_slip, roll_court, slide_court, fall_court, roll_drift, slide_drift, fall_drift, rise_court, drag_court, jar_small, jar_big, clay_scatter, wood_splinter, wagon_break, awning_fall, stall_break)]
C.OUT, C.LOOPS, C.SHOTS, C.NAMES = OUT, LOOPS, SHOTS, [f.__name__ for f in LOOPS+SHOTS]+['canyon_ir', 'arcade_ir']
_make = C.make
def make(g):
    """two echoes instead of one; everything else as build_choir.make() does it"""
    if g.endswith('_ir'): C.IR, C.room_ir = g, globals()[g]
    return _make(g)
C.make = make
if __name__ == '__main__': C.main()
