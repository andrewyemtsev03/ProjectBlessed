"""Makes every sound of the abandoned glassworks (the Last Door's place). Same kit and habits as the other places, which it borrows from.
   python build_glassworks.py <work folder with dl/> <repo root> [group ...]     'hall_ir' is a group too"""
from build_field import *
import functools, build_choir as C
OUT = f'{ROOT}/game/vista/snd/glassworks'

# ---- the hall: 24 x 20 m of brick, 7 m high, most of the roof gone -----------------------------------------------------------
def hall_ir(secs=1.2):
    """mirror images of a splash at his feet in the walls, the floor and what is left of the roof. Broken walls never mirror cleanly: every image is shifted a little, so no two walls can hum between them, and half of what reaches a wall goes out through windows, gaps and racks"""
    rng = R(300); n = int(secs*SR); X, Y, Z = 24., 7., 20.; s, m = np.array([13.3, .2, 11.]), np.array([11.6, 1.9, 9.4]); bands = [(125, .64, .96), (250, .62, .95), (500, .60, .94), (1000, .58, .93), (2000, .57, .91), (4000, .54, .88), (8000, .46, .82)]; roof = .3; air = dict(zip((125, 250, 500, 1000, 2000, 4000, 8000), (0, .0003, .0006, .0012, .0025, .007, .025)))
    i, j, k = np.meshgrid(np.arange(-24, 25), np.arange(-5, 6), np.arange(-28, 29), indexing='ij'); i, j, k = i.ravel(), j.ravel(), k.ravel(); at = lambda q, a, L: np.where(q % 2 == 0, q*L+a, (q+1)*L-a)
    d = np.stack([at(i, s[0], X)-m[0], at(j, s[1], Y)-m[1], at(k, s[2], Z)-m[2]], 1); r = np.linalg.norm(d, axis=1); w = abs(i)+abs(k); up = np.where(j > 0, (j+1)//2, -j//2); down = abs(j)-up; keep = (w+abs(j) > 0); r = r+rng.normal(0, .12, len(r))*np.sqrt(w+abs(j)); t = (r/343*SR).astype(int); keep &= (t > 40) & (t < n-400)
    out = np.zeros((n, 2)); side = d[:, 0]/np.maximum(r, .1); sg = np.where(w+abs(j) > 2, rng.choice([-1, 1], len(r)), 1); f = np.fft.rfftfreq(n, 1/SR)
    for q, wall, floor in bands:
        a = sg*wall**(w/2)*floor**(down/2)*roof**up/np.maximum(r, 1)*np.exp(-air[q]*r); g = np.exp(-(np.log2(np.maximum(f, 1)/q)*(1 if 125 < q < 8000 else np.where((f < q) == (q == 125), 0, 1)))**2/2/.42**2)
        for ch in (0, 1): y = np.zeros(n); np.add.at(y, t[keep], (a*np.sqrt(.5*(1+(2*ch-1)*.8*side)))[keep]); out[:, ch] += np.fft.irfft(np.fft.rfft(y)*g, n)
    b = rng.standard_normal((180, 2))*np.exp(-np.arange(180)/45)[:, None]; late = np.stack([signal.fftconvolve(out[:, c], b[:, c]/np.sqrt((b[:, c]**2).sum()))[:n] for c in (0, 1)], 1); x = np.clip((np.arange(n)/SR-.03)/.07, 0, 1)[:, None]; return (out*(1-x)+late*x)*np.clip((secs-np.arange(n)/SR)*8, 0, 1)[:, None]

# ---- rain ----------------------------------------------------------------------------------------------------------------------
def sow(n, rng, per_s, clips, lo, hi, ch=None):
    """scatters single sounds over a ring; what runs over the end goes on at the start"""
    y = np.zeros(n)
    for _ in range(int(n/SR*per_s)): c = clips[rng.integers(0, len(clips))]; i = rng.integers(0, n); y[(i+np.arange(len(c))) % n] += c*lin(rng.uniform(lo, hi))
    return y
def rain_open():
    """the night above the missing roof"""
    rng = R(301); S = [rub('r_rain', .5, 50, 180, 2), rub('r_heavy', 1, 80, 180, 2)]; n = 47*SR; o = []; slow = drift(n, rng, 5, 1.5)
    for ch in range(2): o.append(unit(eq(quilt(47, S, rng, 8, 3), lambda f: band(f, 330, 12000, 1)))*slow*drift(n, rng, 3, 1))
    return [np.stack(o, 1)]
def rain_brick():
    rng = R(302); n = 37*SR; S = [rub('r_hard', 2, 27.8, 380, 1), rub('r_hard2', 3, 24.3, 380, 1)]; o = []; plip = [hit(fade(damp(hp(speed(cut('s_puddle', PUD[i]-.004, PUD[i]+.06), 1.9+.05*i), 1300), 70), .001, .03)) for i in range(14)]
    for ch in range(2): o.append(crisp(quilt(37, S, rng, 6, 2), rng, -2)+sow(n, rng, 16, plip, -6, 9))
    return [np.stack(o, 1)*drift(n, rng, 3, 1.5)[:, None]]
def rain_puddle():
    rng = R(303); n = 41*SR; s = rub('r_water', 1, 59.5, 260, 1); c = [hit(fade(damp(unwhistle(hp(speed(cut('d_bath' if i % 3 == 0 else 's_puddle', PUD[i]-.004, PUD[i]+.12), 1.2+.06*i), 420), .9, 2048), 34), .0015, .05)) for i in range(20)]
    return [crisp(quilt(41, [s], rng, 6, 2), rng, -5)+sow(n, rng, 11, c, -4, 12)]
ROLL = [.02, .22, .47, .64, .75, .86, 1.05, 1.14, 1.27, 1.50, 1.79]; KNOCK = [12.87, 19.46, 21.38, 27.00, 28.23, 31.36, 17.0, 15.74]
def belly(i, r, k=26, f=1900):
    """a drop or a knuckle on a big empty bottle: a dull bonk that dies at once"""
    k_, T = ('g_broll', ROLL) if i % 3 else ('g_move', KNOCK); t = T[i % len(T)]; return hit(fade(damp(lp(hp(unwhistle(speed(cut(k_, max(0, t-.004), t+.17), r), .8, 2048), 110), f), k), .0015, .08))
def rain_glass():
    rng = R(304); n = 35*SR; c = [belly(i, .5+.045*(i*7 % 19)) for i in range(26)]; d = [hit(fade(damp(unwhistle(hp(speed(cut('g_small', t-.003, t+.05), r), 1500), 1, 1024), 90), .001, .03)) for t, r in zip([.36, 8.94, 17.38, 25.72, 28.0, 30.11, 51.78, 53.10, 62.28, 73.69], [.8, .95, .7, .85, .75, .9, .8, .7, .95, .85])]
    s = unit(level_out(unwhistle(hp(cut('r_car', .3, 32), 700), .9), .4, .5)); return [calm_seam(.6*quilt(35, [s], rng, 6, 2)+sow(n, rng, 9, c, -10, 7)+sow(n, rng, 5, d, -16, 0))]
def rain_timber():
    rng = R(305); return [unit(lp(quilt(33, [rub('r_wood', .5, 42, 170, .8)], rng, 6, 2), 7000))+.5*unit(quilt(33, [rub('r_roof', 2, 84, 220, 1)], rng, 6, 2))]
def sizzle(rng, L, k, lo=1100): s = unit(hp(cut(*[('x_fuse2', .1, 7.7), ('h_hiss', .3, 8.3), ('x_fuse', 1.3, 3.8)][rng.integers(0, 3)]), lo)); n = int(L*SR); return hit(fade(soften(lp(piece(s, L, rng), 9000), 6)*np.exp(-np.arange(n)/SR*k)*flutter(n, rng, 45, 4), .001, .05))
def rain_kiln():
    """rain on hot brick: every drop goes up at once"""
    rng = R(306); n = 31*SR; c = [sizzle(rng, rng.uniform(.12, .5), rng.uniform(7, 22)) for _ in range(40)]; s = unit(unwhistle(hp(cut('h_steam', .8, 16.3), 1500), 1)); return [crisp(sow(n, rng, 15, c, -12, 4)+.10*quilt(31, [s], rng, 5, 2)*drift(n, rng, 1.2, 3), rng, -5)]

def unring(x, n=1024, lo=1100, k=1.3):
    """takes out squeals and ringing, also ones that slide: what stays at one pitch from moment to moment is pressed down to the level of the noise around it. Knocks and debris pass"""
    from scipy.ndimage import median_filter as med
    if len(x) < 3*n: return unring(np.pad(x, (0, 3*n-len(x))), n, lo, k)[:len(x)]
    f, t, S = signal.stft(x, SR, nperseg=n, noverlap=n*3//4); A = np.abs(S); H = med(A, (1, 9)); P = med(A, (max(9, int(1400/f[1])) | 1, 1)); g = np.minimum(1, k*P/np.maximum(H, 1e-12))**1.4; g[f < lo] = 1
    y = signal.istft(S*g, SR, nperseg=n, noverlap=n*3//4)[1]; return np.pad(y, (0, max(0, len(x)-len(y))))[:len(x)]
def hush(x, a, b, d): m = eq(x, lambda f: band(f, a, b, 3)); return x-m*(1-lin(d))      # a dip between two frequencies

# ---- the kilns -------------------------------------------------------------------------------------------------------------------
def kiln_roar():
    rng = R(307); a, b = unit(level_out(cut('h_furn', .3, 14.6), 1, .5)), unit(cut('f_rumble', .5, 42.8)); y = unit(unwhistle(eq(quilt(43, [a, b, a], rng, 6, 2), lambda f: band(f, 45, 420, 1.3)), 1)); n = len(y); return [y*drift(n, rng, 3.2, 3.5)*drift(n, rng, .7, 1.5)]      # it breathes, slowly and never evenly
def kiln_mouth():
    rng = R(308); a, b = unit(hp(cut('h_furn', .3, 14.6), 350)), unit(hp(cut('f_close', 13, 48.5), 500)); y = .8*unit(quilt(29, [a], rng, 5, 1.6))+.35*quilt(29, [b], rng, 6, 2); x, ev = B.camp_events(); c = [hit(fade(lp(x[int((t-.01)*SR):int((t+.1)*SR)], 5000), .003, .06)) for q, t in ev[30:60]]; n = len(y)
    # it draws breath and lets go, never twice alike: a quick swell that brightens, a slow release, sometimes two running into each other, sometimes nothing for a while
    e, t = np.zeros(n), .5
    while t < 29:
        up, down, h = rng.uniform(.18, .7), rng.uniform(.5, 1.7), rng.uniform(.35, 1); m = int((up+down)*SR); u = np.arange(m)/SR; v = np.where(u < up, np.sin(np.pi/2*np.minimum(u/up, 1))**2, np.cos(np.pi/2*np.clip((u-up)/down, 0, 1))**2)*h; i = (int(t*SR)+np.arange(m)) % n; e[i] = np.maximum(e[i], v); t += up+down*rng.uniform(.5, 1.)+(rng.uniform(.6, 2.) if rng.random() < .35 else 0)
    e = e*flutter(n, rng, 9, 1.5); return [calm_seam(.32*lp(y, 1500)+1.5*e*lp(y, 2600)+.9*e**2*hp(y, 700)+sow(n, rng, 1.5, c, -8, 6)*(.5+e))]
def bk(i, r, L=.35, f=2600, k=9): t = [.02, 3.59, 5.59, 7.88, 9.70, 11.58, 13.40, 15.26][i % 8]; return hit(fade(damp(lp(hp(unwhistle(speed(cut('c_brick', max(0, t-.004), t+L), r), .9, 4096), 70), f), k), .002, L*.4))
def kiln_tick():
    x, ev = B.camp_events(); rng = R(310); out = []
    for i in range(14):
        q, t = ev[20+i]; p = [(hit(fade(damp(lp(hp(x[int((t-.004)*SR):int((t+.09)*SR)], 380), 4200), 55), .0015, .03)), 0, 0), (bk(i, 1.7, .06, 3200, 50), .001, -4)]
        if i % 3 == 0: p.append((bk(i+3, 1.5, .06, 3000, 50), rng.uniform(.05, .2), -7))
        out.append(np.pad(fade(hp(add(*p), 120), .0015, .03), (240, 0)))
    return out
def kiln_settle():
    rng = R(311); out = []
    for i in range(7):
        g = hit(fade(lp(hp(cut('a_debris', [1., 5.9, 10.8, 16., 18.5, 19.3, 21.][i], [1., 5.9, 10.8, 16., 18.5, 19.3, 21.][i]+1.1), 260), 2600), .08, .5)); p = [(bk(i, .5, .4, 900, 7), 0, 0), (g, .08, -12)]
        if i % 2: p.append((bk(i+2, .6, .35, 1100, 9), rng.uniform(.25, .6), -6))
        out.append(fade(add(*p), .004, .3))
    return out
def drop_sizzle():
    rng = R(312); return [fade(add((hit(fade(damp(lp(hp(speed(cut('s_puddle', PUD[i*2]-.004, PUD[i*2]+.12), 1.4), 380), 5000), 35), .0015, .05)), 0, -5), (crisp(sizzle(rng, rng.uniform(.4, 1.1), rng.uniform(4, 9), 900), rng), .012, 0), (sizzle(rng, .2, 20), rng.uniform(.12, .35), -6)), .0015, .1) for i in range(14)]
def steam_puff():
    rng = R(313); s = [unit(unwhistle(hp(cut('h_burst', .9, 9), 420), 1)), unit(unwhistle(hp(cut('h_steam', .8, 16.3), 600), 1))]; out = []
    for i in range(6): L = rng.uniform(1.4, 2.8); x = lp(piece(s[i % 2], L, rng), 5200); out.append(fade(swell(x, rng.uniform(.18, .35), 1.3)*flutter(len(x), rng, 8, 2), .08, .4))
    return out

# ---- loose things ----------------------------------------------------------------------------------------------------------------
def beam_drip():
    rng = R(314); return [prompt(fade(add((hit(fade(damp(unwhistle(hp(speed(cut('s_puddle', PUD[(i*5+2) % 32]-.006, PUD[(i*5+2) % 32]+.2), rng.uniform(.85, 1.35)), 330), 1, 2048), 16), .002, .08)), 0, 0), (hit(fade(damp(hp(speed(cut('s_puddle', PUD[(i*7) % 32]-.003, PUD[(i*7) % 32]+.06), 2.), 1400), 60), .001, .03)), rng.uniform(.03, .1), -11)), .002, .05), .006) for i in range(18)]
def glass_drop():
    """a fat drop on a carboy"""
    rng = R(315); return [prompt(fade(add((belly(i, rng.uniform(.42, .8), 17, 1700), 0, 0), (hit(fade(damp(hp(speed(cut('s_puddle', PUD[i]-.003, PUD[i]+.05), 2.1), 1500), 80), .001, .02)), 0, -9)), .0015, .08), .006) for i in range(14)]
GL = [.36, 3.25, 6.39, 8.94, 11.23, 17.38, 19.74, 23.13, 25.72, 28.0, 30.11, 32.43, 43.39, 44.65, 46.03, 47.67, 48.34, 51.78, 53.10, 55.14, 59.74, 62.28, 67.56, 73.69]
def gl(i, r, L=.4, k=9, lo=500): t = GL[i % 24]; return hit(fade(damp(unwhistle(hp(speed(cut('g_small', t-.006, t+L), r), lo), 1, 2048), k), .0015, L*.35))
def bits(rng, m, over, top, floor=-16, lo=1300): return [(gl(int(rng.integers(0, 24)), rng.uniform(.75, 1.6), rng.uniform(.03, .12), rng.uniform(25, 60), lo), rng.exponential(over), top+rng.uniform(floor, 0)) for _ in range(m)]
def note_free(x): return unwhistle(unwhistle(x, 1, 1024), 1, 2048)
def heap(): return [rub('g_big', 8.3, 11.6, 700, .15), rub('g_big', 1.5, 4.6, 700, .15), rub('g_many', 13.6, 15.2, 700, .15), rub('g_many', 2.4, 3.9, 700, .15)]
def shard_slide():
    rng = R(316); H = heap(); out = []
    for i in range(9):
        L = rng.uniform(.5, 1.1); n = int(L*SR); e = np.zeros(n); t = .03
        while t < L-.08: w = rng.uniform(.012, .05); e = np.maximum(e, np.exp(-((np.arange(n)/SR-t)/w)**2)*rng.uniform(.3, 1)); t += rng.uniform(.03, .13)
        out.append(fade(add((unit(swell(note_free(piece(H[i % 4], L, rng))*e, .35)), 0, -12), *[(a, b+L*.35, g-6) for a, b, g in bits(rng, int(rng.integers(3, 8)), .16, -2)]), .01, .1))
    return out
def bottle_roll():
    rng = R(317); g = rub('g_roll', 1, 9.8, 160, .5); out = []
    for i in range(7):
        r = [.7, .82, .6, .9, .75, .66, .85][i]; a = [0, .4, 0, .6, .2, 0, .5][i]; x = damp(lp(unwhistle(speed(cut('g_broll', a, 2.25), r), .9, 4096), 3200), .5); p = [(hit(fade(hp(x, 110), .05, .5)), 0, 0), (hit(fade(swell(lp(piece(g, len(x)/SR, rng), 1700), .3), .1, .4)), 0, -14)]
        if i % 2 == 0: p.append((belly(i, .85, 14, 2600), len(x)/SR-.25, -3))
        out.append(fade(add(*p), .02, .15))
    return out
def slate_shift():
    rng = R(318); T = [(1.58, .3), (4.55, .4), (7.75, .35), (10.05, .35), (10.75, .4), (12.9, .4), (5.0, .35)]; s = rub('a_debris', 1, 27, 500, .3); out = []
    for i, (t, L) in enumerate(T): scrape = hit(fade(swell(lp(piece(s, .5, rng), 3000), .6), .05, .12)); out.append(fade(add((scrape, 0, -9), (hit(fade(damp(lp(hp(unwhistle(speed(cut('c_pot', t-.005, t+L), .72), 1, 2048), 200), 3300), 8), .002, .12)), .42, 0), (bk(i, 1.1, .12, 2400, 25), .42+rng.uniform(.12, .3), -8)), .02, .1))
    return out
def pipe_shift():
    """iron blowpipes leaning together. Struck pipe is as near to a bell as this place gets: so slowed, dulled, cut short and robbed of its tone"""
    rng = R(319); T = [3.55, 7.15, 11.26, 14.73, 18.01, 21.4, 24.6, 27.12, 29.77, 32.6, 35.4]; P_ = lambda i, r: hit(fade(damp(lp(hp(unwhistle(unwhistle(speed(cut('m_pipe', T[i % 11]-.004, T[i % 11]+.25), r), 1, 2048), 1, 4096), 150), 2300), 20), .002, .1)); out = []
    for i in range(8):
        p = [(P_(i, rng.uniform(.5, .72)), .05, 0), (bk(i, .9, .15, 1500, 22), .05, -4)]; t = .05
        for j in range(rng.integers(2, 5)): t += rng.uniform(.07, .26); p.append((P_(i*3+j, rng.uniform(.5, .85)), t, -rng.uniform(3, 10)))
        out.append(fade(add(*p), .004, .1))
    return out
def far_thunder():
    rng = R(320); out = []
    for k, a, L, r in [('t_lfe', 7.6, 13, .85), ('t_muf', .3, 16, .9), ('t_far', .2, 9.5, .7), ('t_muf', 21.5, 13, .85), ('t_roll', 8.6, 9, .72), ('t_roll', .1, 7, .65)]:
        x = lp(unwhistle(speed(squash(unit(hp(cut(k, a, a+L), 32))*.2, .7), r), 1), 330, 2); n = len(x); d = int(.021*SR); x = x*np.interp(np.linspace(0, 1, n), [0, .06, .2, 1], [0, 1, .85, .0])**1.2; out.append(fade(np.stack([x, .8*np.roll(x, d)+.2*lp(x, 120)], 1), .3, 1.5))
    return out
def roof_gust():
    rng = R(321); S = B.winds(rng); w = rub('r_heavy', 1, 80, 600, 1); out = []
    for L, pk, two in [(4.8, .35, 0), (6.4, .3, .62), (4.2, .42, 0), (5.8, .5, 0), (7., .28, .58), (5.2, .33, 0)]:
        e = blow(L, pk, two); n = len(e); e = e*flutter(n, rng, 5, 2); o = []
        for ch in range(2): x = piece(S[ch], L, rng); o.append(e*unit(lp(x, 420))*.8+e**1.8*unit(lp(hp(x, 420), 2600))*.4+.22*e**2*lp(piece(w, L, rng), 7000))
        out.append(fade(np.stack(o, 1), .25, .6))
    return out

# ---- the hero on brick, in puddles, on glass, in sand ----------------------------------------------------------------------------
TILE = [1.57, 2.42, 3.19, 4.04, 4.75, 5.56, 6.31, 7.05, 7.77, 9.20, 9.91, 10.46, 11.38, 13.46, 14.80, 21.53, 22.30, 23.07, 23.69, 24.54, 25.26, 26.02, 26.74]
def boot(i, r, f=3800, L=.24, lo=80, k=9): t = TILE[i % 23]; return hit(fade(damp(lp(hp(unwhistle(speed(cut('s_tile', t-.01, t+L), r), .7, 2048), lo), f), k), .003, .12))
def step_brick():
    rng = R(330); return [prompt(fade(add((boot(i, rng.uniform(.8, .94), 4600, .16, 300, 24), 0, 0), (damp(prompt(heel(i*3+1, .72, 260), .004), 12), .002, -5), (pud(i*5+1, rng.uniform(1., 1.25), .16, 900), .008, -11), (hit(fade(lp(hp(cut('a_debris', 3.2+.8*i, 3.4+.8*i), 1100), 5000), .03, .12)), .04, -19)), .003, .1), .012) for i in range(20)]
def step_puddle():
    rng = R(331); return [prompt(fade(crisp(add((pud(i*7+2, rng.uniform(.74, .92), .32, 230), 0, 0), (boot(i*3+1, .75, 900, .16), .004, -3), (wade(i*3, rng.uniform(1.05, 1.25), .3), .01, -8), (pud(i*11+4, rng.uniform(1.3, 1.7), .14, 900), rng.uniform(.09, .2), -12), (pud(i*13+7, 1.7, .1, 1100), rng.uniform(.16, .3), -16)), rng, -8), .003, .12), .012) for i in range(20)]
def step_shards():
    """glass under a boot: it breaks, then the sole turns on it and grinds the pieces into the brick"""
    rng = R(332); H = heap(); out = []
    for i in range(22):
        c = hit(damp(note_free(piece(H[i % 4], .2, rng)), 16)); n = int(rng.uniform(.16, .27)*SR); q = piece(H[(i+1) % 4], n/SR+.001, rng)[:n]; g = hit(fade(swell(note_free(hp(speed(q, .8), 1500)[:n]), .35), .01, .08)); g = g*np.clip(flutter(len(g), rng, 55, 7), 0, 4)
        p = [(boot(i*5, .8, 2200, .14, 120, 24), 0, -4), (c, .003, -1), (hit(g), rng.uniform(.07, .13), -5), (damp(prompt(heel(i*7, .7, 240), .004), 12), .002, -5), *[(a, .002+min(b, .3), g_) for a, b, g_ in bits(rng, int(rng.integers(10, 18)), .06, 0, -12, 1500)]]; out.append(prompt(fade(crisp(add(*p), rng, -4), .0015, .1), .01))
    return out
def step_grind():
    """most steps on a heap already trodden: no fresh break. Crushed flat under the sole, ground in as he turns on it, or a few pieces pushed aside"""
    rng = R(345); H = [unring(h) for h in heap()]; out = []
    for i in range(27):
        q = lambda L, f, r=.7: lp(note_free(speed(piece(H[rng.integers(0, 4)], L*r+.01, rng), r))[:int(L*SR)], f); p = [(boot(i*5+1, .82, 2000, .14, 120, 24), 0, -3), (damp(prompt(heel(i*7+2, .7, 260), .004), 12), .002, -4)]
        if i % 3 == 0: p += [(hit(damp(sparse(q(.2, 3800, .6), .8), 11)), .004, -5), (hit(fade(swell(q(.16, 2600, .5), .3), .01, .06)), .05, -11)]
        elif i % 3 == 1: L = rng.uniform(.2, .34); g = q(L, 4200); p.append((hit(fade(swell(g*np.clip(flutter(len(g), rng, 38, 6), 0, 3), .4), .02, .1)), .02, -7))
        else: p += [(hit(damp(q(.12, 3000, .6), 20)), .003, -9), *[(lp(a, 4500), .05+b, g-8) for a, b, g in bits(rng, int(rng.integers(3, 6)), .1, 0, -8, 1100)]]
        out.append(prompt(fade(add(*p), .003, .1), .01))
    return out
def step_sand():
    rng = R(333); s = rub('q_strug', 3.6, 16.6, 900); return [prompt(fade(add((soil(i, rng.uniform(1., 1.2), 5200, .34), 0, 0), (hit(swell(damp(piece(s, .3, rng), 5), .12)), .004, -6), (heel(i*5+2, .66, 240), .008, -4)), .005, .14), .014) for i in range(14)]
def slap(i): return hit(fade(lp(hp(speed(cut('x_wring', [3.8, 6.1, 11.4, 14.2, 4.6, 18.05, 11.7][i % 7], [3.8, 6.1, 11.4, 14.2, 4.6, 18.05, 11.7][i % 7]+.35), .9), 300), 4200), .01, .2))       # wet cloth
def roll_brick():
    rng = R(334); return [prompt(fade(add((thud(i, 1.15), .015, 0), (boot(i*3, .7, 1500), .01, -4), (slap(i), .05, -9), (scuff(rng, .7, 320, 3600), .03, -6), (thud(i+2, 1.3), .3+rng.uniform(0, .07), -4), (pud(i*4, .8, .3, 400), .12, -10), (boot(i*3+1, .85), .6+rng.uniform(0, .05), -4)), .003, .15), .012) for i in range(7)]
def slide_brick():
    rng = R(335); out = []
    for i in range(6): g = hit(fade(swell(lp(hp(cut('a_debris', [2.2, 5.9, 10.8, 16., 18.5, 21.][i], [2.2, 5.9, 10.8, 16., 18.5, 21.][i]+1.1), 350), 3800), .18), .02, .4)); w = hit(fade(swell(rush('x_sp3', 5.8+i*.6, .9), .2), .02, .4)); out.append(prompt(fade(add((scuff(rng, 1.1, 300, 4200), 0, 0), (g, .02, -5), (w, .02, -9), (boot(i, .75, 1800), 0, -3), (slap(i), .15, -12)), .006, .3), .02))
    return out
def fall_brick():
    rng = R(336); out = []
    for i in range(7):
        p = [(thud(i, .9), 0, 0), (bk(i, .55, .3, 700, 12), .002, -4), (boot(i*2, .65, 1600), .002, -5), (slap(i), .015, -7), (pud(i*5+3, .6, .3, 200), .004, -6), (thud(i+1, 1.2), .1+rng.uniform(0, .06), -7)]
        for _ in range(6): p.append((pud(int(rng.integers(0, 32)), rng.uniform(1.2, 1.9), .1, 900), .2+rng.exponential(.18), -rng.uniform(14, 22)))
        out.append(prompt(fade(add(*p), .002, .2), .008))
    return out
def rise_brick():
    rng = R(337); return [fade(add((scuff(rng, .7, 350, 3400), 0, -4), (slap(i), .1, -6), (boot(i*4, .8, 2400), .4, -3), (boot(i*4+1, .85), 1.0+rng.uniform(0, .12), -1), *[(pud(int(rng.integers(0, 32)), rng.uniform(1.5, 2.1), .09, 1000), .5+rng.uniform(0, .9), -rng.uniform(13, 20)) for _ in range(7)]), .02, .15) for i in range(6)]
def drag_wet():
    rng = R(338); return [fade(add((hit(swell(lp(piece(rub('q_strug', 3.6, 16.6, 700, .3), L, rng), 3600), .35)), 0, 0), (slap(i), .05, -7)), .02, .12) for i, L in enumerate(rng.uniform(.35, .65, 9))]

# ---- for the fight: glass that breaks. Nothing in the place plays these by itself ---------------------------------------------------
def calm(x, n=1024, k=1.1): return hush(unring(unring(x, n, 500, k), 2*n, 500, k), 2600, 5200, -3)       # for the takes in which glass squeals along glass
def tail(rng, m, start, over, top): return [(a, start+b, g) for a, b, g in bits(rng, m, over, top, -14, 900)]
def glass_flask():
    rng = R(340); return [prompt(fade(unwhistle(crisp(add((gl(i*2, rng.uniform(.85, 1.05), .55, 7, 350), 0, 0), (gl(i*2+1, .8, .3, 14, 500), .004, -4), *tail(rng, 7, .04, .12, -5)), rng, -6), .8, 4096), .0015, .2), .006) for i in range(9)]
def smash(k, t, L, r, damp_=3.): return hit(fade(damp(unwhistle(hp(speed(cut(k, t-.008, t+L), r), 130), .9, 4096), damp_), .002, L*.4))
def glass_bottle():
    rng = R(341); T = [('g_sm2', .12), ('g_sm2', 1.49), ('g_sm2', 3.66), ('g_sm2', 7.28), ('g_sm2', 9.91), ('g_sm2', 13.72), ('g_coke', .08), ('g_coke', .22), ('g_sm2', 11.56), ('g_sm2', 5.74)]
    return [prompt(fade(unwhistle(crisp(add((smash(k, t, .9, rng.uniform(.8, .95)), 0, 0), (gl(i*3, .8, .4, 8), .002, -4), (belly(i, .8, 20), 0, -5), *tail(rng, 12, .06, .22, -7)), rng, -6), .8, 4096), .0015, .25), .006) for i, (k, t) in enumerate(T)]
def glass_carboy():
    """fifty litres of glass: the dull burst of the belly, the heavy plates, then the small stuff"""
    rng = R(342); out = []
    for i, (k, t, L) in enumerate([('g_win', 8.56, 1.2), ('g_win', 12.63, 1.2), ('g_win', .4, 1.), ('g_many', 6.19, 1.5), ('g_many', 9.19, 1.7), ('g_wood', 5.57, 1.1), ('g_many', 2.33, 1.5)]):
        p = [(smash(k, t, L, .78, 1.6), 0, 0), (hit(fade(damp(lp(belly(i, .3, 9, 900), 900), 5), .002, .2)), 0, -1), (thud(i, .8), 0, -6), (smash('g_sm2', [3.66, 13.72, 1.49][i % 3], 1., .62, 2), .012, -4)]
        for _ in range(5): p.append((smash('g_sm2', [5.74, 7.28, 9.91, 11.56][rng.integers(0, 4)], .35, rng.uniform(.6, .8), 9), .12+rng.exponential(.18), -rng.uniform(8, 14)))
        out.append(prompt(fade(unwhistle(crisp(add(*p, *tail(rng, 26, .1, .4, -9)), rng, -6), .8, 4096), .0015, .35), .006)); out[-1] = calm(out[-1]) if i in (3, 4, 6) else out[-1]
    return out
def glass_rack():
    """a whole rack goes over: timber gives, bottles slide, everything arrives at once, the last ones roll out"""
    rng = R(343); out = []
    for i in range(5):
        t = rng.uniform(.75, 1.); wood = lambda k, a, L, r: hit(fade(lp(hp(unwhistle(speed(cut(k, a, a+L), r), .9, 4096), 90), 2800), .03, .25))
        p = [(wood('q_wcreak2', [2.85, 3.82, 4.48, 5.2, 3.3][i], .8, .7), 0, -7), (hit(fade(swell(piece(rub('g_roll', 1, 9.8, 200, .3), t, rng), .85), .05, .05)), .1, -8), (smash('g_wood', [2.2, 4.17, 2.2, 5.57, 4.17][i], [.9, .4, .9, 1., .4][i], .8, 1.2), t, 0), (smash('g_many', [12.6, 13.6, 2.33, 6.19, 9.19][i], [2.4, 1.6, 1.6, 1.5, 1.8][i], .88, .8), t+.03, 0), (thud(i, .7), t, -2), (smash('g_big', [8.2, 1.9, 8.9, 2.3, 9.4][i], 2., .9, 1.2), t+.08, -5), (H_(i), t+.02, -4)]
        for j in range(9): p.append((smash('g_sm2', [.12, 1.49, 3.66, 7.28, 9.91, 13.72][rng.integers(0, 6)], .6, rng.uniform(.7, .95), 5), t+.1+rng.exponential(.35), -rng.uniform(4, 12)))
        p.append((hit(fade(lp(speed(cut('g_broll', 0, 2.2), .8), 2600), .1, .5)), t+1.1, -13)); out.append(fade(unwhistle(crisp(add(*p, *tail(rng, 45, t+.15, .6, -9)), rng, -6), .8, 4096), .02, .5)); out[-1] = calm(out[-1]) if i in (0, 1, 4) else out[-1]
    return out
def H_(i): return hit(fade(damp(lp(hp(speed(cut('q_wslam', [3.67, 2.97][i % 2]-.01, [3.67, 2.97][i % 2]+.4), .7), 60), 1800), 5), .003, .15))      # the frame hits the floor
def shard_scatter():
    """pieces skittering over brick after a blow"""
    rng = R(344); H = heap(); out = []
    for i in range(10): L = rng.uniform(.5, 1.); out.append(prompt(fade(crisp(add((hit(damp(note_free(piece(H[i % 4], L, rng)), 5)), 0, -5), *bits(rng, int(rng.integers(16, 30)), .2, 0, -13, 1100)), rng, -5), .0015, .2), .008)); out[-1] = calm(out[-1], 512, .5) if i in (2, 3, 6) else out[-1]
    return out

def lead(fn):
    """5 ms of silence in front: these attacks are so sharp that an mp3 would smear them into its very first sample"""
    @functools.wraps(fn)
    def led(): return [np.pad(x, ((240, 0),)+((0, 0),)*(x.ndim-1)) for x in fn()]
    return led
LOOPS = [rain_open, rain_brick, rain_puddle, rain_glass, rain_timber, rain_kiln, kiln_roar, kiln_mouth]
SHOTS = [lead(f) for f in (roof_gust, far_thunder, kiln_tick, kiln_settle, drop_sizzle, steam_puff, beam_drip, glass_drop, shard_slide, bottle_roll, slate_shift, pipe_shift, step_brick, step_puddle, step_shards, step_grind, step_sand, roll_brick, slide_brick, fall_brick, rise_brick, drag_wet, glass_flask, glass_bottle, glass_carboy, glass_rack, shard_scatter)]
C.OUT, C.LOOPS, C.SHOTS, C.NAMES, C.room_ir, C.IR = OUT, LOOPS, SHOTS, [f.__name__ for f in LOOPS+SHOTS]+['hall_ir'], hall_ir, 'hall_ir'     # build_choir.make() and main() do the rest
if __name__ == '__main__': C.main()
