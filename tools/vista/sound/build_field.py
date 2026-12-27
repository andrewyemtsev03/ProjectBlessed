"""Makes every sound of the burning field (the Scythecrow's place). Same kit and habits as build.py and build_choir.py, which it borrows from.
   python build_field.py <work folder with dl/> <repo root> [group ...]     'field_ir' is a group too"""
from build_choir import *
import build_choir as C
OUT = f'{ROOT}/game/vista/snd/field'
pick = lambda rng, l: l[rng.integers(0, len(l))]
def piece(s, L, rng): n = int(L*SR); a = rng.integers(0, len(s)-n); return s[a:a+n]
def rub(k, a, b, lo, even=.3): return unit(level_out(clean(k, a, b, lo, .8), even, .6))
def grains(n, rng, per_s, lo, hi, spread=.5): g = np.zeros(n); at = rng.integers(0, n, int(n/SR*per_s)); g[at] = rng.lognormal(0, spread, len(at))*rng.choice([-1, 1], len(at)); return unit(eq(g, lambda f: band(f, lo, hi, 2)))

def calm_seam(y):
    """turns the ring so that the loop closes where the level changes least, not on a crack"""
    z = np.concatenate([y[-SR:], y, y[:SR]]); J = lambda i, n: abs(db(rms(z[i-n:i]))-db(rms(z[i:i+n]))); k = min(range(SR, SR+len(y), 4801), key=lambda i: J(i, 1024)+J(i, 24000)); return np.roll(y, SR-k)
def crisp(x, rng, g=-4):
    """the film reels end at 8 kHz. Gives each crackle its missing top: noise that follows the crackle's own upper band, moment by moment (closes on itself, so loops stay whole)"""
    m = eq(x, lambda f: band(f, 4500, 7600, 4)); e = eq(np.abs(m), lambda f: 1/(1+(f/700)**2)).clip(0); h = eq(rng.standard_normal(len(x))*e, lambda f: band(f, 7600, 13500, 4)); return x+h*rms(m)/max(1e-9, rms(h))*lin(g)

# ---- the open field: no walls. The ground scatters a little, the far rise gives one soft slap back --------------------------
def field_ir(secs=1.5):
    rng = R(200); n = int(secs*SR); t = np.arange(n)/SR; o = []
    for ch in range(2):
        w = rng.standard_normal(n); y = .16*lp(w, 3000)*np.exp(-t*60)*(t > .006)
        for s, a, wide, f in ((.44, 1., .035, 1300), (.71, .42, .06, 800)): s += rng.uniform(0, .012); y = y+a*unit(lp(rng.standard_normal(n), f))*np.exp(-((t-s)/wide)**2/2)*.5
        o.append(y*np.clip((secs-t)*6, 0, 1))
    return np.stack(o, 1)

# ---- things that sound all the time --------------------------------------------------------------------------------------
def dry_winds(rng): S = B.winds(rng); return [unit(unwhistle(hp(level_out(cut('q_desert', 2.6, 21.4), 1.5, .5), 60))), S[0], S[2]]
def field_wind():
    rng = R(201); n = 42*SR; S = dry_winds(rng); o = []; slow = drift(n, rng, 2.4, 5)
    for ch in range(2): y = unit(unwhistle(quilt(42, [S[0], S[1], S[0], S[2]], rng, 7, 2.5), 1)); o.append(lp(y*slow*drift(n, rng, 1.1, 2.5)+.3*ring(n, rng, lambda f: band(f, 40, 95))*drift(n, rng, 3, 5), 6500))
    return [np.stack(o, 1)]
def wheat_spans(): return [rub('q_trees', 1.5, 33.5, 500, 1.2), rub('q_hgrass2', .4, 19.3, 650), rub('q_bush', .5, 21.5, 1100)]
def rattle_spans(): return [rub('q_straw', 2.2, 24.2, 900, .25), rub('q_shake', .3, 15.6, 1700)]
def wheat_rush():
    """the whole field leaning over: dry stalks and leaves by the hundred thousand"""
    rng = R(202); n = 41*SR; S = wheat_spans(); o = []; slow = drift(n, rng, 2, 4)
    for ch in range(2): o.append(unit(eq(.8*quilt(41, [S[0], S[1]], rng, 6, 2)+.55*quilt(41, [S[1], S[2]], rng, 6, 2), lambda f: band(f, 420, 7500, 1.2)))*slow*drift(n, rng, .6, 3))
    return [np.stack(o, 1)]
def wheat_rattle():
    """the ears knocking together"""
    rng = R(203); n = 34*SR; S = rattle_spans(); o = []; slow = drift(n, rng, 1.2, 4.5)
    for ch in range(2): o.append((.9*quilt(34, [S[0]], rng, 5, 1.6)+.35*quilt(34, [S[1]], rng, 5, 1.6)+.5*grains(n, rng, 420, 2200, 7000, .7)*drift(n, rng, .3, 6))*slow*drift(n, rng, .5, 3))
    return [np.stack(o, 1)]
def stubble_fire():
    rng = R(204); a = unit(hp(cut('q_corn', .2, 34.5), 160)); b = unit(hp(cut('f_small', 3, 27), 300)); y = quilt(37, [a], rng, 6, 1.4)+.3*quilt(37, [b], rng, 7, 2); n = len(y); y = crisp(y, rng); x, ev = B.camp_events(); s = np.zeros(n)
    for q, t in ev[20:90]: p = hit(fade(x[int((t-.012)*SR):int((t+.14)*SR)], .003, .07)); i = rng.integers(0, n); s[(i+np.arange(len(p))) % n] += p*rng.uniform(.4, 1.5)
    return [calm_seam((y+s+.05*ring(n, rng, lambda f: band(f, 6000, 13000)/f**.3))*drift(n, rng, .9, 2.5))]
def stubble_roar():
    rng = R(205); r, c = unit(cut('f_rumble', .5, 42.8)), unit(lp(cut('q_corn', .2, 34.5), 500)); y = unit(unwhistle(eq(quilt(29, [r, c], rng, 5, 1.6), lambda f: band(f, 50, 360, 1.5)))); return [y*drift(len(y), rng, .6, 3.5)]

# ---- gusts ---------------------------------------------------------------------------------------------------------------
def blow(L, pk, two=0):
    n = int(L*SR); t = np.linspace(0, 1, n); e = np.where(t < pk, np.sin(np.pi/2*np.minimum(t/pk, 1))**2.2, np.cos(np.pi/2*np.clip((t-pk)/(1-pk), 0, 1))**1.7)
    return np.maximum(.82*e, .92*np.exp(-((t-two)/.11)**2)*np.cos(np.pi/2*t)**.3) if two else e
def field_gust():
    rng = R(210); S = dry_winds(rng); out = []
    for L, pk, two in [(4.6, .34, 0), (6.2, .28, .6), (5.4, .45, 0), (3.8, .3, 0), (7.2, .3, .58), (5., .22, .55), (6.6, .42, 0)]:
        e = blow(L, pk, two); n = len(e); e = e*flutter(n, rng, 5, 2.2); o = []
        for ch in range(2): x, z = piece(S[0], L, rng) if ch else piece(S[1], L, rng), piece(S[1+ch], L, rng); o.append(e*unit(lp(x, 480))*.8+e**1.7*unit(lp(hp(z, 420), 3800))*.75+.25*e**2*unit(lp(x, 100)))
        out.append(fade(np.stack(o, 1), .25, .5))
    return out
def wheat_wave():
    """a gust runs through the wheat: the rush first, the rattle on its crest"""
    rng = R(211); S, T = wheat_spans(), rattle_spans(); out = []
    for i, (L, pk) in enumerate([(3.4, .42), (4.4, .36), (3., .5), (5., .4), (3.8, .3), (4.6, .52), (3.6, .38)]):
        e = blow(L, pk); n = len(e); f = flutter(n, rng, 9, 2.5); out.append(fade(unit(lp(piece(S[i % 3], L, rng)+.6*piece(S[(i+1) % 3], L, rng), 6500))*e*f+.8*e**2.5*(piece(T[0], L, rng)+.4*piece(T[1], L, rng)+.4*grains(n, rng, 380, 2300, 7000, .8))*flutter(n, rng, 14, 3), .1, .3))
    return out

# ---- the fire ring ---------------------------------------------------------------------------------------------------------
def snap(rng, L=.05):
    """one real crack out of the burning cornfield"""
    s = src('q_corn'); a = int(rng.uniform(.5, 33)*SR); a += int(np.argmax(np.abs(s[a:a+SR]))); return hit(fade(hp(s[a-int(.002*SR):a+int(L*SR)], 500), .0015, L*.7))
def stubble_spit():
    x, ev = B.camp_events(); rng = R(212); out = []
    for i in range(16):
        q, t = ev[8+2*i]; p = [(hit(fade(damp(hp(x[int((t-.006)*SR):int((t+.16)*SR)], 450), 12), .002, .1)), 0, 0)]
        for _ in range(rng.integers(0, 5)): p.append((snap(rng), .015+rng.exponential(.07), -rng.uniform(4, 13)))
        out.append(fade(add(*p), .002, .04))
    return out
def stubble_flare():
    """wind gets under the line of fire: a dry whoof, then a burst of crackle"""
    rng = R(213); c = unit(hp(cut('q_corn', .2, 34.5), 420)); out = []
    for a, b, r in [(1.55, 2.75, .9), (3.75, 4.5, .7), (5.95, 7.35, .95), (9.45, 11.2, 1.), (12.15, 13.45, .85), (15.3, 17.1, .95), (9.9, 11.2, .8), (6.1, 7.35, .75)]:
        w = unit(fade(speed(hp(cut('f_torch', a, b), 60), r), .06, .4)); L = len(w)/SR*rng.uniform(1.4, 1.9); e = blow(L, .3)*1.; y = squash(unit(crisp(piece(c, L, rng), rng))*.2, .7)/.2*e**1.3; out.append(fade(add((lp(w, 2600), 0, 0), (y, .04, -2.5)), .04, .35))
    return out

# ---- sparse things -----------------------------------------------------------------------------------------------------------
def post_creak():
    out = []; K = lambda k, a, L, r, f=2400: hit(fade(lp(hp(unwhistle(speed(cut(k, a, a+L), r), .95, 4096), 130), f), .03, .2))
    for p in [((K('q_wcreak2', 2.85, .95, .7), 0, 0),), ((K('q_wcreak2', 3.82, .7, .62), 0, 0), (K('q_wcreak2', .55, .3, .8), .9, -9)), ((K('q_wcreak2', 4.48, 1.1, .75), 0, 0),), ((K('q_wcreak2', 5.2, .9, .66), 0, 0), (K('q_wcreak2', 2.2, .3, .7), 1.1, -4)), ((K('q_wslam', 1.95, .85, .8, 1900), 0, 0),),
              ((K('q_wcreak2', 5.9, 1., .7), 0, 0), (K('q_wcreak2', 3.3, .5, .6), .7, -5)), ((K('q_wslam', 1.38, .5, .7, 1900), 0, 0), (K('q_wcreak2', 4.1, .5, .6), .5, -3)), ((K('q_wcreak2', 6.4, .8, .8), 0, 0), (K('q_wslam', 1.75, .5, .75, 1900), .8, -4))]: out.append(fade(add(*p), .02, .2))
    return out
TAP = [3.42, 3.77, 5.14, 5.71, 6.18, 7.56, 8.18, 9.20, 11.02, 12.84, 15.12, 17.18]
def rope_tap():
    """a knotted end of rope knocks on the post: the knock dull, the fibres dry"""
    rng = R(215); f = rub('q_straw', 2.2, 24.2, 700); out = []
    for i in range(12):
        def tap(r): t = pick(rng, TAP); return hit(fade(damp(lp(hp(unwhistle(speed(cut('q_wcreak', t-.004, t+.1), r), .9, 2048), 140), 1500), 45), .003, .05))
        p = [(tap(rng.uniform(.5, .68)), .02, 0), (hit(fade(swell(lp(piece(f, rng.uniform(.1, .2), rng), 4200), .3), .01, .06)), 0, -11)]
        if i % 3: p.append((tap(rng.uniform(.5, .7)), rng.uniform(.11, .34), -rng.uniform(4, 9)))
        out.append(fade(add(*p), .003, .05))
    return out
def wheel_turn():
    """the cart's free wheel: the wind gives it a push, the spokes tick past the rim's loose nail, slower and slower"""
    rng = R(216); T = [(8.80, .16), (9.58, .15), (10.39, .1), (10.75, .1), (10.93, .13), (19.38, .16), (19.98, .15), (20.95, .12), (21.33, .1), (21.51, .12)]; g = rub('q_wagon', 1, 50, 120, .6); out = []
    for i in range(8):
        t, gap, p = .15, rng.uniform(.13, .2), []; r = rng.uniform(.75, .95)
        while gap < rng.uniform(.5, .75): a, L = pick(rng, T); p.append((hit(fade(damp(lp(hp(unwhistle(speed(cut('q_wrat', a-.006, a+L), r), .9, 2048), 150), 2600), 14), .003, .06)), t, -rng.uniform(0, 5)-6*gap)); t += gap*rng.uniform(.88, 1.14); gap *= rng.uniform(1.08, 1.24)
        L = t+.25; x = lp(piece(g, L, rng), 900)*np.linspace(1, .1, int(L*SR)); p.append((hit(fade(x, .15, .3)), 0, -14)); k = [5.6, 4.6, 6.3, 5.2][i % 4]; p.append((hit(fade(lp(hp(unwhistle(speed(cut('q_wcreak2', k, k+.6), .6), .95, 4096), 150), 1900), .08, .3)), rng.uniform(.3, max(.4, t-1.2)), -7)); out.append(fade(add(*p), .05, .15))
    return out
def straw_skitter():
    rng = R(217); S = [rub('q_drag', .5, 8.7, 1600), rub('q_straw', 2.2, 24.2, 1000), rub('q_crush', 5.7, 7., 900)]; out = []
    for i in range(12):
        L = rng.uniform(.55, 1.15) if i % 3 == 2 else rng.uniform(.7, 1.7); n = int(L*SR); e = np.zeros(n); t = .03
        while t < L-.05: w = rng.uniform(.015, .05); e = np.maximum(e, np.exp(-((np.arange(n)/SR-t)/w)**2)*rng.uniform(.25, 1)); t += rng.uniform(.04, .16)      # it hops
        out.append(fade(swell(lp(piece(S[i % 3], L, rng), 7500)*e+.25*grains(n, rng, 220, 2500, 7500, .9)*e, rng.uniform(.25, .5)), .02, .15))
    return out
def shutter_bang():
    """a loose shutter at the farmhouse: swings, hits, bounces. The air between takes its edge off in the game"""
    rng = R(218); H = lambda k, a, L, r, f=2600: hit(fade(damp(lp(hp(unwhistle(speed(cut(k, a-.01, a+L), r), .8, 4096), 60), f), 7), .003, .15)); out = []
    A = [('q_rattle', 2.52, .4, .8), ('q_wslam', 3.67, .45, .8), ('q_rattle', 5.76, .6, .85), ('q_wslam', 2.97, .22, .75), ('q_wcreak2', 2.87, .3, .6), ('q_wrat', 20.33, .3, .7)]
    for i, l in enumerate([(0,), (1, 3), (2, 0), (3, 1), (0, 4, 3), (5, 2), (4, 0), (1, 0, 3)]):
        t, p = .25, [(hit(fade(lp(hp(unwhistle(speed(cut('q_wcreak2', 6.3-.3*i, 6.9-.3*i), .75), .95, 4096), 200), 1800), .08, .1)), 0, -15)]
        for j, k in enumerate(l): p.append((add((H(*A[k]), 0, 0), (hit(fade(lp(speed(cut('q_wslam', 3.66, 3.95), .6), 260), .004, .2)), 0, -3)), t, -5*j)); t += rng.uniform(.22, .6)
        out.append(fade(add(*p), .03, .2))
    return out
def far_crow():
    """crows a field away. Everything between the calls is taken out, so no summer insects come along"""
    out = []; s = lp(hp(src('q_crow2'), 650, 3), 3800, 3)
    for i, l in enumerate([(.97, 1.67), (9.81, 10.14), (15.89, 16.55, 17.25), (22.43, 22.75, 23.22, 23.75), (31.73, 32.40, 33.06), (43.44, 44.07), (56.15, 56.85, 57.53), (77.03, 77.75)]):
        x = s[int((l[0]-.08)*SR):int((l[-1]+.45)*SR)]; e = np.sqrt(signal.fftconvolve(x**2, np.hanning(1441)/720, 'same').clip(0)); out.append(fade(speed(x*np.clip(e/(.16*e.max()), 0, 1)**2, [.82, .78, .86, .8, .84, .76, .8, .88][i]), .03, .15))
    return out

# ---- the hero on dry ground ---------------------------------------------------------------------------------------------------
SOIL = [.88, 1.52, 2.50, 3.54, 4.63, 5.69, 6.67, 7.64, 8.90, 9.77, 15.17, 16.35, 17.37, 18.13, 19.06, 19.67]      # the steps between 11 and 14 s creak
RUN = [.63, 1.06, 1.50, 5.27, 5.80, 6.07, 6.33, 6.59, 6.86, 7.12, 9.4, 9.75, 10.03]
DRY = [8.55, 9.52, 12.24, 13.42, 14.12, 14.54, 16.16, 16.95, 17.28, 17.82, 19.70, 20.70, 21.23, 21.60, 22.12, 23.70, 24.37, 25.95, 26.39, 26.89, 33.05, 33.75]
def soil(i, r, f=3400, L=.4): t = SOIL[i % 16]; return hit(fade(damp(lp(hp(speed(cut('q_ddirt', t-.02, t+L), r), 110), f), 3), .006, .16))
def sole(i, r, f=420): t = RUN[i % 13]; return hit(fade(lp(hp(speed(cut('q_rdirt', t-.008, t+.14), r), 55), f), .003, .08))       # the weight behind it
def dry(i, r, lo=650, L=.32): t = DRY[i % 22]; return hit(fade(damp(unwhistle(hp(speed(cut('q_leaves', t-.015, t+L), r), lo, 3), .6, 2048), 6), .003, .16))
def stalks(rng, n, over, g):
    """cut straw, stiff as twigs, breaking under the boot"""
    s = src('q_crush'); p = []
    for _ in range(n):
        a = int(pick(rng, [5.8, 6.1, 6.4, 6.7, 9.7, 10.1, 14.6, 14.9, 15.2, 15.5])*SR); a += int(np.argmax(np.abs(s[a:a+int(.25*SR)]))); p.append((hit(fade(hp(speed(s[a-60:a+int(.035*SR)], rng.uniform(1., 1.6)), 700), .001, .02)), rng.uniform(.0, over), g-rng.uniform(0, 9)))
    return p
def step_earth():
    rng = R(220); return [prompt(fade(add((soil(i, rng.uniform(.85, 1.02)), 0, -1), (sole(i*5+2, rng.uniform(.72, .85)), .008, 0), (heel(i*7+1, .7, 230), .006, -3), (soil(i*3+4, 1.15, 2600, .25), rng.uniform(.09, .16), -12)), .004, .14), .012) for i in range(18)]
def step_stubble():
    rng = R(221); return [prompt(fade(crisp(add((dry(i, rng.uniform(.9, 1.08)), .004, 0), (sole(i*3+1, .75), .006, -2), (soil(i*5+2, .95, 2600, .3), 0, -5), *stalks(rng, int(rng.integers(4, 9)), .17, -1)), rng, -5), .003, .14), .012) for i in range(20)]
def step_straw():
    rng = R(222); f = rub('q_straw', 2.2, 24.2, 480); return [np.pad(prompt(fade(crisp(add((dry(i*7+3, rng.uniform(.72, .88), 420, .4), 0, 0), (hit(swell(damp(lp(piece(f, .42, rng), 5200), 4), .12)), 0, -3), (sole(i*5+3, .65, 300), .015, -5)), rng, -7), .006, .18), .024), (240, 0)) for i in range(16)]
def step_ash():
    """powder over baked ground: a soft crump, a little char"""
    rng = R(223); out = []
    for i in range(15): n = int(.22*SR); p = hit(swell(ring(n, rng, lambda f: band(f, 300, 2300, 1.5)/f**.4), .2, 1.6)); out.append(prompt(fade(add((soil(i*3+1, rng.uniform(.66, .78), 1500, .32), 0, 0), (p, 0, -9), (sole(i*7, .62, 260), .01, -2), *stalks(rng, int(rng.integers(1, 4)), .14, -13)), .008, .15), .016))
    return out
def thud(i, r=1.):
    a = [6.41, 7.12, 7.73, 8.78, 10.62, 11.2, 12.15][i % 7]; b = [5.02, 10.6, 16.55][i % 3]; return add((hit(fade(damp(lp(hp(speed(cut('q_sand', a-.008, a+.32), .8*r), 48), 900), 11), .003, .2)), 0, 0), (hit(fade(damp(lp(hp(cut('a_body', b, b+.5), 45), 420), 6), .004, .28)), 0, -2))
def scuff(rng, L, lo=220, f=4200): k, a, b = pick(rng, [('q_mdirt', .3, 9.2), ('q_mdirt', 9.6, 21.2), ('q_strug', 3.6, 16.6), ('q_mdirt2', .3, 7.3)]); return hit(swell(lp(piece(rub(k, a, b, lo, .2), L, rng), f), .3))
def brush_by(rng, L): return hit(swell(lp(piece(rub('q_straw', 2.2, 24.2, 700), L, rng), 6000), .35))
def roll_earth():
    rng = R(224); return [prompt(fade(add((thud(i, 1.05), .02, 0), (scuff(rng, .8), .0, -2), (thud(i+3, 1.2), .3+rng.uniform(0, .07), -4), (brush_by(rng, .75), .08, -8), (soil(i*3, .9), .58+rng.uniform(0, .06), -5), (sole(i, .8), .59, -4)), .004, .2), .014) for i in range(7)]
def slide_earth():
    rng = R(225); out = []
    for i in range(6): g = hit(fade(swell(lp(hp(cut('a_debris', [2.2, 5.9, 10.8, 16., 18.5, 21.][i], [2.2, 5.9, 10.8, 16., 18.5, 21.][i]+1.3), 260), 3200), .2), .03, .4)); out.append(prompt(fade(add((scuff(rng, 1.25, 180, 3600), 0, 0), (scuff(rng, 1., 300, 4600), .06, -4), (g, .03, -8), (sole(i*2, .7, 320), .01, -3), (brush_by(rng, 1.), .1, -10)), .008, .35), .025))
    return out
def fall_earth():
    """a body on hard dry ground: the hit, the air out of the straw, clods that come down after"""
    rng = R(226); out = []
    for i in range(7):
        p = [(thud(i, .85), 0, 0), (thud(i+2, 1.1), .09+rng.uniform(0, .07), -6), (sole(i*3, .6, 260), 0, -1), (soil(i*5+1, .75, 2600), .004, -4), (damp(scuff(rng, .7, 250), 4), .03, -9), (dry(i*3, .8, 500), .004, -5)]
        for _ in range(8): p.append((soil(int(rng.integers(0, 16)), rng.uniform(1.5, 2.2), 4500, .16), .22+rng.exponential(.16), -rng.uniform(15, 24)))
        out.append(prompt(fade(add(*p), .003, .25), .008))
    return out
def rise_earth():
    rng = R(227); return [fade(add((scuff(rng, .8), 0, -1), (scuff(rng, .7), .55+rng.uniform(0, .15), -3), (soil(i*3+2, .9), .35, -3), (sole(i*4, .75), .36, -5), (soil(i*5, .95), 1.05, -2), (sole(i*3+1, .75), 1.06, -4), (brush_by(rng, .9), .1, -9)), .02, .2) for i in range(6)]
def drag_straw():
    """the hem of the coat over cut straw"""
    rng = R(228); return [fade(brush_by(rng, rng.uniform(.4, .8)), .03, .15) for i in range(9)]

LOOPS = [field_wind, wheat_rush, wheat_rattle, stubble_fire, stubble_roar]
SHOTS = [field_gust, wheat_wave, stubble_spit, stubble_flare, post_creak, rope_tap, wheel_turn, straw_skitter, shutter_bang, far_crow, step_earth, step_stubble, step_straw, step_ash, roll_earth, slide_earth, fall_earth, rise_earth, drag_straw]
C.OUT, C.LOOPS, C.SHOTS, C.NAMES, C.room_ir, C.IR = OUT, LOOPS, SHOTS, [f.__name__ for f in LOOPS+SHOTS]+['field_ir'], field_ir, 'field_ir'     # build_choir.make() and main() do the rest
if __name__ == '__main__': C.main()
