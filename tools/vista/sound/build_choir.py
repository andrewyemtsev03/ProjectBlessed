"""Makes every sound of the Sunken Crypt Choir. Same kit and habits as build.py (which it borrows from).
   python build_choir.py <work folder with dl/> <repo root> [group ...]     'room_ir' is a group too"""
from build import *
import build as B
OUT = f'{ROOT}/game/vista/snd/choir'
R = lambda s: np.random.default_rng(s)
def clean(k, a, b, lo=150, w=.8): return unwhistle(hp(cut(k, a, b), lo, 3), w, 4096)
def swell(x, at, sharp=1.): n = len(x); t = np.linspace(0, 1, n); return x*np.where(t < at, np.sin(np.pi/2*np.minimum(t/at, 1))**2, np.cos(np.pi/2*np.clip((t-at)/(1-at), 0, 1))**(1.2*sharp))
def soften(x, ms): n = int(ms*SR/1000); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def flutter(n, rng, hz, depth): m = int(n/SR*hz)+4; v = rng.normal(0, depth, m); return 10**(np.interp(np.arange(n), np.linspace(0, n, m), v)/20)

# ---- the room: rays through a round vault -----------------------------------------------------------------------------
T60 = dict(zip((125, 250, 500, 1000, 2000, 4000, 8000), (3.0, 3.5, 3.6, 3.3, 2.7, 1.9, 1.1)))    # seconds; stone, water, wax and a stair and a window that let sound out
def room_ir(N=60000, secs=4.4, RW=12.5, spring=5.5, top=12.5):
    """round wall to `spring`, a spherical vault to `top`, still water for a floor, eight piers. A figure's splash heard from above his shoulder, without the direct sound."""
    rng = R(77); c = 343.; h = top-spring; Rs = (RW**2+h**2)/(2*h); cy = top-Rs; src = np.array([1.3, .15, 2.1]); mic = np.array([-.5, 1.7, .8]); rm = .8
    a = np.arange(8)*np.pi/4+.2; P = np.stack([np.sin(a)*10.9, np.cos(a)*10.9], 1); rp = .95
    d = rng.normal(size=(N, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; p = np.tile(src, (N, 1)); L = np.zeros(N); hits = []; free = 0.; nb = 0
    for bounce in range(260):
        f = np.full(N, 1e9); nrm = np.zeros((N, 3))
        def take(t, n): m = (t > 1e-4) & (t < f); f[m] = t[m]; nrm[m] = n[m] if n.ndim == 2 else n
        with np.errstate(all='ignore'):
            take(np.where(d[:, 1] < 0, -p[:, 1]/d[:, 1], 1e9), np.array([0, 1., 0]))
            A = d[:, 0]**2+d[:, 2]**2; b = p[:, 0]*d[:, 0]+p[:, 2]*d[:, 2]; t = (-b+np.sqrt(np.maximum(0, b*b-A*(p[:, 0]**2+p[:, 2]**2-RW**2))))/A; q = p+d*t[:, None]
            take(np.where(q[:, 1] <= spring, t, 1e9), np.stack([-q[:, 0]/RW, 0*t, -q[:, 2]/RW], 1))
            o = p-np.array([0, cy, 0]); b = (o*d).sum(1); t = -b+np.sqrt(np.maximum(0, b*b-(o*o).sum(1)+Rs**2)); q = p+d*t[:, None]; take(np.where(q[:, 1] > spring, t, 1e9), -(q-np.array([0, cy, 0]))/Rs)
            for x, z in P:
                ox, oz = p[:, 0]-x, p[:, 2]-z; b = ox*d[:, 0]+oz*d[:, 2]; D = b*b-A*(ox**2+oz**2-rp**2); t = np.where(D > 0, (-b-np.sqrt(np.maximum(D, 0)))/A, 1e9); q = p+d*t[:, None]
                take(np.where((q[:, 1] < 7) & (t > 1e-4), t, 1e9), np.stack([(q[:, 0]-x)/rp, 0*t, (q[:, 2]-z)/rp], 1))
        f = np.where(f > 1e8, .01, f); w = mic-p; along = (w*d).sum(1); near = (w*w).sum(1)-along**2 < rm**2; near &= (along > 0) & (along < f)
        if bounce: hits.append(np.stack([(L+along)[near], d[near, 0]], 1))        # bounce 0 is the direct sound
        free += f.sum(); nb += N; p = p+d*f[:, None]; L += f; nrm /= np.maximum(1e-9, np.linalg.norm(nrm, axis=1))[:, None]
        rough = (rng.random(N) < np.where(nrm[:, 1] > .99, .08, .45)); s = d-2*(d*nrm).sum(1)[:, None]*nrm; u = rng.normal(size=(N, 3)); u /= np.linalg.norm(u, axis=1)[:, None]; u = u+nrm*1.001; u /= np.linalg.norm(u, axis=1)[:, None]
        d = np.where(rough[:, None], u, s); d /= np.linalg.norm(d, axis=1)[:, None]; p += nrm*1e-4
        if L.min() > c*secs: break
    H = np.concatenate(hits); H = H[H[:, 0] < c*(secs-.05)]; t = H[:, 0]/c; n = int(secs*SR); sg = rng.choice([-1., 1.], len(H)); y = np.zeros((n, 2)); F = np.fft.rfftfreq(2*n, 1/SR); bands = list(T60)
    for ch, side in enumerate((-1, 1)):
        i = ((t-side*H[:, 1]*.00031)*SR).clip(0).astype(int); g = sg*np.sqrt(.5+side*.32*H[:, 1])
        for j, fb in enumerate(bands):
            z = np.bincount(i, g*10**(-3*t/T60[fb]), n); lo = 0 if j == 0 else fb/np.sqrt(2); hi = 1e6 if j == len(bands)-1 else fb*np.sqrt(2)
            W = np.sqrt((1/(1+(np.maximum(F, 1)/hi)**8))*(1/(1+(lo/np.maximum(F, 1))**8) if lo else 1)); y[:, ch] += np.fft.irfft(np.fft.rfft(z, 2*n)*W, 2*n)[:n]
    y = hp(lp(y, 11000, 1), 70); first = int(t.min()*SR); y *= np.minimum(1, np.linspace(secs*3, 0, n))[:, None]; y /= np.sqrt((y**2).sum(0).mean())
    print('room: mean free path %.1f m, first reflection %.1f ms, %d arrivals' % (free/nb, first/SR*1000, len(H))); return y

# ---- things that sound all the time --------------------------------------------------------------------------------------
def room_air():
    rng = R(101); n = 46*SR; d, p = unit(level_out(cut('w_dull', .8, 42.2))), unit(level_out(cut('w_prairie', 36, 70))); o = []; slow = drift(n, rng, 6, 2.5)
    for ch in range(2): y = unit(unwhistle(eq(quilt(46, [d, p], rng, 8, 3.5), lambda f: band(f, 60, 330, 1.2)), 1)); o.append(slow*(y*drift(n, rng, 5, 2)+.55*ring(n, rng, lambda f: band(f, 32, 95, 1)/f**.3)*drift(n, rng, 7, 3)+.022*ring(n, rng, lambda f: band(f, 700, 5000, 1)/f**.4)))
    return [np.stack(o, 1)]
def room_storm():
    rng = R(102); n = 38*SR; S = B.winds(rng); o = []; slow = drift(n, rng, 3.5, 5)
    for ch in range(2): o.append(unit(unwhistle(eq(quilt(38, [S[0], S[1]], rng, 7, 3), lambda f: band(f, 38, 170, 1.5)), 1))*slow*drift(n, rng, 2, 2))
    return [np.stack(o, 1)]
def water_lap():
    rng = R(103); n = 41*SR; s = unit(hp(speed(cut('x_slow', .1, 31.6), .72), 260)); l = unit(unwhistle(lp(hp(squash(unit(cut('x_lap', .5, 48))*.16)/.16, 160), 1500), 1)); o = []
    for ch in range(2): o.append(unit(lp(level_out(quilt(41, [s], rng, 7, 2), 1.5, .55, True), 3800))*.8+.55*unit(quilt(41, [l], rng, 7, 2.5)))
    return [np.stack(o, 1)*drift(n, rng, 4, 3)[:, None]]
def water_trickle():
    rng = R(104); g = unit(squash(unit(hp(cut('x_gutter', 4, 53), 700, 3))*.12)); s = unit(unwhistle(hp(cut('x_stream', .1, 7), 350, 3), 1)); y = quilt(33, [g], rng, 7, 2)*drift(33*SR, rng, .7, 6)+.22*quilt(33, [s], rng, 5, 2); return [lp(y*drift(33*SR, rng, 2.5, 5), 7000)]     # it comes and stops: a wall that weeps, no stream
def candle_bed():
    """hundreds of small flames: a breath of hiss, and each now and then shivers"""
    rng = R(105); n = 35*SR; h = unit(unwhistle(hp(cut('x_fuse2', .05, 7.8), 900), 1)); f = unit(unwhistle(hp(cut('f_rumble', .5, 42), 140), 1)); o = []
    for ch in range(2):
        y = .30*unit(lp(quilt(35, [h], rng, 5, 2), 7000)); fl = quilt(35, [f], rng, 6, 2)
        for lo, hi, g in ((150, 420, .8), (350, 900, .5), (700, 1800, .3)):
            e = np.abs(ring(n, rng, lambda q: 1/(1+(q/11)**4)*(q > 1.5)))**2.2; y = y+g*unit(eq(fl, lambda q: band(q, lo, hi, 2)))*e*.8
        o.append(y)
    return [np.stack(o, 1)*drift(n, rng, 3, 2)[:, None]]
def snow_sift():
    rng = R(106); n = 31*SR; o = []; sh = drift(n, rng, 2, 3.5)
    for ch in range(2):
        g = np.zeros(n); at = rng.integers(0, n, 31*700); g[at] = rng.lognormal(0, .5, len(at))*rng.choice([-1, 1], len(at)); o.append((unit(eq(g, lambda f: band(f, 1800, 6500, 2)))+.7*ring(n, rng, lambda f: band(f, 1200, 6000, 1)/f**.5))*sh*drift(n, rng, .8, 2))
    return [np.stack(o, 1)]

# ---- details -----------------------------------------------------------------------------------------------------------
def window_gust():
    rng = R(110); S = B.winds(rng); out = []
    for L, pk, two in [(5.5, .35, 0), (7, .3, .62), (4.6, .42, 0), (6.4, .5, 0), (8, .28, .58), (5.8, .3, .7)]:
        n = int(L*SR); t = np.linspace(0, 1, n); e = np.where(t < pk, np.sin(np.pi/2*np.minimum(t/pk, 1))**2, np.cos(np.pi/2*np.clip((t-pk)/(1-pk), 0, 1))**1.8)
        if two: e = np.maximum(.85*e, .9*np.exp(-((t-two)/.12)**2)*np.cos(np.pi/2*t)**.3)
        e = e*flutter(n, rng, 5, 2); o = []
        for ch in range(2):
            x = S[rng.integers(0, 3)]; a = rng.integers(0, len(x)-n); x = unit(x[a:a+n]); o.append(e*unit(lp(x, 300))*.9+e**2*unit(eq(x, lambda f: band(f, 350, 1500, 1.5)))*.5+e**3*.12*B.air(n, rng, 2500))
        out.append(fade(np.stack(o, 1), .3, .6))
    return out
def drip_water():
    """a drop into a hand of water. The bubble under a real drop rings like a plucked string; the ring is taken out, the plop stays"""
    T = [1.63, 3.18, 4.85, 6.46, 8.08, 9.59, 11.07, 12.82, 14.35, 15.89, 17.67, 19.12, 20.93, 22.55, 24.16, 25.02, 27.42, 30.67, 33.93, 35.55]; U_ = [7.16, 7.78, 9.54, 10.17, 10.70, 13.60, 14.33, 15.45, 16.70, 17.37, 18.46, 19.11, 20.23, 21.49, 22.02, 23.17, 26.01, 27.25, 28.52, 6.53]; rng = R(111); out = []
    for i, (a, b) in enumerate(zip(T, U_)):
        r = [.8, 1.05, .9, 1.2, .72][i % 5]; x = hit(fade(damp(unwhistle(hp(speed(cut('d_bath', a-.01, a+.26), r), 300), 1, 2048), 16), .003, .1)); y = hit(fade(damp(hp(speed(cut('s_puddle', b-.008, b+.2), r*1.25), 500), 22), .002, .08))
        p = [(x, 0, 0), (y, .003, -4)]
        for _ in range(i % 3): z = hit(fade(damp(hp(speed(cut('s_puddle', b+.05, b+.17), rng.uniform(1.5, 2)), 900), 40), .003, .04)); p.append((z, rng.uniform(.05, .16), -rng.uniform(12, 18)))
        out.append(prompt(fade(lp(add(*p), 8500), .002, .06), .009))
    return out
def drip_stone():
    rng = R(112); out = []; D = [1.60, 4.01, 7.23, 12.10, 17.82, 23.54, 29.31, 35.15, 39.31, 45.16, 9.66, 20.27]; U_ = [16.12, 25.18, 25.43, 6.53, 11.39, 28.52, 13.09, 19.67, 14.92, 22.52, 26.58, 31.67]
    for i, (a, b) in enumerate(zip(D, U_)): r = rng.uniform(.6, 1.05); x = hit(fade(damp(unwhistle(hp(cut('d_plate', a-.008, a+.1), 600, 4), 1, 2048), 30), .002, .05)); y = hit(fade(damp(hp(speed(cut('s_puddle', b-.004, b+.12), 1.5), 1300), 35), .002, .05)); out.append(prompt(add((speed(x, r), 0, 0), (y, .003, -6 if i % 2 else -11)), .009))
    return out
def candle_gutter():
    rng = R(113); f, h = unit(hp(cut('f_torch', 12.3, 13.3), 130)), unit(hp(cut('x_fuse2', .1, 7.7), 1100)); q = unit(hp(cut('f_torch', 9.7, 10.7), 130)); out = []
    for i in range(9):
        L = rng.uniform(.45, 1.3); n = int(L*SR); base = np.resize(np.concatenate([speed(f, 1.2), speed(q, 1.35)[::-1]]), n+4000); a = rng.integers(0, 4000); x = level_out(base[a:a+n], .15, .8); k = rng.integers(0, len(h)-n)
        # a flame shaken by the draught: uneven beats, never a steady rate
        e = np.zeros(n); t = .0
        while t < L: w = rng.uniform(.018, .05); g = np.exp(-((np.arange(n)/SR-t)/w)**2)*rng.uniform(.3, 1); e = np.maximum(e, g); t += rng.uniform(.045, .15)
        out.append(fade(swell(unit(lp(x, 1900))*e+.16*h[k:k+n]*(.4+e), rng.uniform(.2, .5)), .02, .12))
    return out
def wax_tick():
    x, ev = B.camp_events(); rng = R(114); out = []
    for i, (q, t) in enumerate(ev[4:16]): y = hit(fade(damp(lp(hp(x[int((t-.004)*SR):int((t+.07)*SR)], 500), 5200), 70), .0015, .03)); z = hit(fade(damp(lp(hp(speed(cut('a_crackle', .3+.05*i, .37+.05*i), 1.6), 700), 5000), 60), .002, .02)); out.append(add((y, 0, 0), (z, rng.uniform(.01, .09), -8)))
    return out
def candle_drown():
    rng = R(115); h, g = unit(hp(cut('x_fuse2', .1, 7.7), 1000)), unit(hp(cut('x_fuse', 1.3, 3.8), 900)); out = []
    for i in range(8):
        L = rng.uniform(.28, .75); n = int(L*SR); s = [h, g][i % 2]; k = rng.integers(0, len(s)-n); x = s[k:k+n]*np.exp(-np.arange(n)/SR*rng.uniform(5, 11))*flutter(n, rng, 40, 3); t = [7.16, 9.54, 10.70, 14.33, 17.37, 19.11, 22.02, 26.01][i]
        out.append(fade(add((hit(soften(lp(x, 8000), 8)), .012, 0), (hit(fade(damp(hp(speed(cut('s_puddle', t-.005, t+.15), 1.5), 400), 25), .002, .06)), 0, -7)), .002, .1))
    return out
def snow_clump():
    """a handful of snow lets go of the sill and falls into the water"""
    rng = R(116); D = [4.86, 10.62, 14.34, 19.06, 24.82, 28.57]; W_ = [2.45, 6.47, 10.85, 15.58, 18.48, 23.83]; out = []
    for a, b in zip(D, W_): x = hit(fade(lp(hp(cut('s_deep', a-.03, a+.5), 200), 2600), .02, .3)); y = hit(fade(lp(hp(speed(cut('x_wade', b-.02, b+.4), .85), 250), 3500), .005, .2)); n = int(.9*SR); f = ring(n, rng, lambda q: band(q, 1500, 6000)/q**.5); out.append(fade(add((x, .15, 0), (y, .17, -1), (hit(swell(f, .3)), 0, -14)), .02, .2))
    return out
def stone_settle():
    rng = R(117); out = []; C = lambda k, a, b, r, f: hit(fade(lp(hp(unwhistle(speed(cut(k, a, b), r), .8), 35), f), .012, .5))
    for p in [((C('a_stone', 2.6, 3.4, .33, 320), 0, 0), (C('a_debris', 1., 1.6, .7, 1500), .5, -13)), ((C('a_slab', .03, 1.2, .32, 260), 0, 0), (C('a_stone', 4.52, 5.2, .4, 420), 1.1, -8)), ((C('a_stone', 6.62, 7.5, .3, 280), 0, 0), (C('a_debris', 6., 6.8, .7, 1300), .9, -14)), ((C('a_large', .4, 1.9, .34, 300), 0, 0),), ((C('a_stone', .2, 1., .36, 350), 0, -2), (C('a_stone', 8.5, 9.3, .3, 260), .7, 0), (C('a_debris', 2.2, 3.2, .8, 1400), 1.3, -14))]: out.append(fade(add(*p), .01, .6))
    return out
def stone_grit():
    rng = R(118); out = []
    for i, a in enumerate([1.0, 2.2, 5.9, 10.8, 16.0, 18.5, 19.3, 21.0]):
        x = hit(fade(lp(hp(cut('a_debris', a, a+rng.uniform(.8, 1.5)), 350), 4500), .05, .5)); p = [(x, 0, 0)]
        for _ in range(rng.integers(4, 10)): b = [16.12, 25.43, 13.09, 19.67, 22.52, 9.54, 17.92][rng.integers(0, 7)]; p.append((hit(fade(damp(hp(speed(cut('s_puddle', b-.003, b+.09), rng.uniform(1.6, 2.3)), 1000), 45), .002, .03)), .35+rng.exponential(.35), -rng.uniform(8, 18)))
        out.append(fade(add(*p), .03, .1))
    return out

# ---- the hero in five to twelve centimetres of water --------------------------------------------------------------------
WADE = [1.21, 1.91, 2.45, 3.34, 4.20, 5.77, 6.47, 7.01, 7.90, 9.37, 9.89, 10.85, 11.36, 12.04, 12.77, 13.31, 14.88, 15.58, 16.12, 17.01, 18.48, 19.00, 19.94, 20.48, 21.16, 21.88, 22.42, 24.00, 24.69, 25.23, 26.12]
PUD = [6.53, 7.16, 7.78, 8.34, 8.92, 9.54, 10.17, 10.70, 11.39, 12.54, 13.09, 13.60, 14.33, 14.92, 15.45, 16.70, 17.37, 17.92, 18.46, 19.11, 19.67, 20.23, 20.84, 21.49, 22.02, 22.52, 23.17, 25.43, 26.01, 26.58, 27.25, 28.52]
HEEL = [.70, 1.45, 2.23, 2.97, 3.79, 5.31, 6.92, 7.68, 8.49, 9.26, 11.54, 12.24, 13.85, 14.60, 15.32, 16.08, 16.87, 18.36, 19.14, 19.87, 20.67, 21.44, 22.96, 25.25, 26.02, 27.54, 28.30, 29.84, 30.57, 31.37]
def heel(i, r, f): return hit(fade(lp(hp(speed(cut('s_slow', HEEL[i % 30]-.01, HEEL[i % 30]+.16), r), 55), f), .004, .09))      # the boot meets the flagstone, through water
def wade(i, r, L=.5): t = WADE[i % 31]; return hit(fade(unwhistle(hp(speed(cut('x_wade', t-.02, t+L), r), 170, 3), .7, 4096), .008, .16))
def pud(i, r, L=.34, lo=260): t = PUD[i % 32]; return hit(fade(hp(speed(cut('s_puddle', t-.012, t+L), r), lo), .003, .14))
def dull(x): return unwhistle(unwhistle(x, 1, 1024), .8, 4096)      # takes the hollow bubble out of a splash
def step_water():
    rng = R(120); return [prompt(fade(add((wade(i, rng.uniform(.82, 1.04)), 0, 0), (dull(pud(i*7+3, rng.uniform(.78, 1.12))), rng.uniform(.004, .03), -rng.uniform(5, 10)), (heel(i*11+2, rng.uniform(.7, 1.), rng.uniform(200, 340)), rng.uniform(.012, .03), -rng.uniform(7, 14)), (lp(pud(i*5+11, .95, .2, 700), 5000), rng.uniform(.16, .32), -rng.uniform(11, 18))), .005, .15), .014) for i in range(20)]
def step_water_run():
    rng = R(121); sp = [('x_sp3', 1.6), ('x_sp3', 3.35), ('x_sp3', 5.9), ('x_sp3', 6.9), ('x_sp3', 7.75), ('x_sp3', 9.7), ('x_sp3', 10.6), ('x_sp2', 2.0), ('x_sp2', 2.9), ('x_sp2', 3.7), ('x_sp2', 7.8), ('x_sp2', 8.94), ('x_man', 2.0), ('x_man', 3.7), ('x_man', 5.3)]; out = []
    for i in range(22):
        k, t = sp[i % 15]; big = [0, -4, 1, -7, -2][i % 5]; s = hit(fade(swell(unwhistle(hp(speed(cut(k, t, t+rng.uniform(.34, .5)), rng.uniform(1., 1.35)), 330, 3), .9, 4096), rng.uniform(.14, .32), 1.6), .01, .16))       # no two strides throw up the same: a full one, a flat one, a toe that only skims
        out.append(prompt(fade(add((dull(pud(i*5+1, rng.uniform(.8, 1.15), rng.uniform(.2, .3), 190)), 0, -4+big*.5), (wade(i*3+2, rng.uniform(.95, 1.3), rng.uniform(.28, .42)), rng.uniform(0, .02), -1), (heel(i*7+4, rng.uniform(.68, .95), rng.uniform(240, 420)), .006, -rng.uniform(3, 9)), (s, rng.uniform(.01, .04), -5+big), (lp(pud(i*11, rng.uniform(1., 1.5), .2, 800), 6000), rng.uniform(.12, .28), -rng.uniform(9, 17))), .004, .14), .012))
    return out
def rush(k, a, L, lo=220): return unit(level_out(clean(k, a, a+L, lo, .9), .25, .5))
def tub(t, L, r=1.): return hit(fade(speed(hp(cut('x_tub', t, t+L), 60), r), .006, L*.45))
def roll_water():
    rng = R(122); out = []
    for i, (k, a) in enumerate([('x_sp3', 5.6), ('x_sp3', 2.9), ('x_sp3', 7.2), ('x_man', 2.8), ('x_man', 5.1), ('x_sp3', 1.2)]):
        s = hit(fade(swell(rush(k, a, 1.05), .3), .02, .3)); out.append(prompt(fade(add((s, .03, 0), (tub([4.15, 18.05, 32.0, 53.7][i % 4], .55, .95), 0, -3), (wade(i*4+1, .8), .34+rng.uniform(0, .08), -3), (heel(i*3, .6, 260), .02, -3), (heel(i*3+1, .65, 300), .36, -5), (hit(fade(hp(cut('x_wring', 6.1, 6.9), 500), .05, .3)), .1, -14), (pud(i*6, .8), .62, -9)), .004, .25), .015))
    return out
def slide_water():
    rng = R(123); out = []
    for i, (k, a) in enumerate([('x_man', .9), ('x_heavy', 19.5), ('x_man', 4.9), ('x_heavy', 31.), ('x_man', 2.2)]):
        s = hit(fade(swell(speed(rush(k, a, 1.7), .92), .16, 1.3), .02, .5)); g = hit(fade(swell(lp(hp(cut('a_debris', 2.2, 3.5), 200), 1200), .2), .03, .5)); out.append(prompt(fade(add((s, 0, 0), (hit(fade(swell(rush('x_sp3', 5.8+i*.7, 1.3), .25), .02, .4)), .05, -5), (g, .02, -9), (pud(i*9+2, .7), .02, -5), (wade(i*5, .8), 1.25, -11)), .01, .35), .03))
    return out
def fall_water():
    rng = R(124); out = []
    for i, (t, j) in enumerate([(53.7, 1.02), (4.15, 4.62), (32.0, 7.06), (18.05, 1.02), (36.4, 4.62), (21.2, 7.06)]):
        body = hit(fade(lp(hp(cut('a_body', [5.02, 10.6, 16.55][i % 3], [5.02, 10.6, 16.55][i % 3]+.6), 45), 480), .004, .3)); s = hit(fade(damp(clean('x_jump', j, j+1.05, 130, .8), 2.6), .006, .4))
        p = [(damp(tub(t, 1.1, [.8, .88, .84][i % 3]), 2.4), .006, -2), (body, 0, 2), (pud(i*5+3, .5, .36, 90), 0, 1), (pud(i*3+8, .66, .3, 200), .008, -2), (s, .03, -6)]                 # what was thrown up comes down again
        for _ in range(9): p.append((pud(int(rng.integers(0, 32)), rng.uniform(.95, 1.6), .16, 700), .28+rng.exponential(.28), -rng.uniform(9, 19)))
        out.append(prompt(fade(add(*p), .003, .3), .008))
    return out
def rise_water():
    """water runs off him as he gets up, then drips"""
    rng = R(125); out = []
    for i, a in enumerate([22.3, 37.6, 24.0, 39.2, 23.1]):
        s = hit(fade(swell(level_out(clean('x_tub', a, a+2.2, 300, .8), .3, .5), .25, 1.2), .05, .9)); p = [(s, .1, 0), (wade(i*6+3, .8), 0, -2), (wade(i*6+5, .86), .75, -3), (hit(fade(hp(cut('x_wring', [3.8, 6.1, 11.4, 14.2, 4.6][i], [3.8, 6.1, 11.4, 14.2, 4.6][i]+.7), 500), .04, .3)), .2, -11)]
        for _ in range(13): p.append((pud(int(rng.integers(0, 32)), rng.uniform(1.3, 2.), .1, 900), .8+2.2*rng.random()**1.4, -rng.uniform(9, 17)))
        out.append(fade(add(*p), .01, .2))
    return out
def drag_water():
    """the hem of the coat follows through the water"""
    rng = R(126); out = []; s = unit(level_out(unwhistle(hp(cut('x_slow', .1, 31.5), 380), .8), .4, .6))
    for i in range(9): L = rng.uniform(.55, 1.05); n = int(L*SR); a = rng.integers(0, len(s)-n); w = [3.85, 6.06, 11.42, 14.29, 4.67, 6.5, 11.7, 18.05, 4.96][i]; out.append(fade(add((unit(swell(lp(s[a:a+n], 3200), .4)), 0, 0), (unit(swell(lp(hp(cut('x_wring', w, w+.5), 450), 5200), .3)), .05, -7)), .03, .2))
    return out

LOOPS = [room_air, room_storm, water_lap, water_trickle, candle_bed, snow_sift]
SHOTS = [window_gust, drip_water, drip_stone, candle_gutter, wax_tick, candle_drown, snow_clump, stone_settle, stone_grit, step_water, step_water_run, roll_water, slide_water, fall_water, rise_water, drag_water]
NAMES = [f.__name__ for f in LOOPS+SHOTS]+['room_ir']; IR = 'room_ir'      # build_field.py puts its own names, folder and echo here
def make(g):
    if g == IR: sf.write(f'{OUT}/{IR}.wav', .5*(y := room_ir())/abs(y).max(), SR, subtype='PCM_16'); F = abs(np.fft.rfft(y, axis=0))**2; b = slice(*(int(f*len(y)/SR) for f in (250, 4000))); return [dict(file=f'{IR}.wav', group=IR, ir=round(float(abs(y).max()/.5/np.sqrt(F[b].mean(0).sum())), 6))]    # `ir`: with it both sides together have unit gain where these sounds live
    i = NAMES.index(g); fn = (LOOPS+SHOTS)[i]; loop = i < len(LOOPS); info = []; xs = [np.asarray(x) if loop else tidy(np.asarray(x)) for x in fn()]
    xs = [x*lin(-24-loud(x, loop)) for x in xs]; room = 0 if loop else 1.5; G = min([-2.2+room-db(abs(x).max()) for x in xs]+[4 if loop else 8])
    for j, x in enumerate(xs):
        x = x*lin(G)
        if not loop:
            for _ in range(3): x = squash(x); x = x*lin(-24+G-loud(x, loop))
        x = np.clip(x, -.98, .98); stem = f'{g}_loop' if loop else f'{g}_{j+1:02d}'; T = len(x)/SR; y = np.concatenate([x[-int(PAD*SR):], x, x[:int(PAD*SR)]]) if loop else x; tmp = f'{W}/{stem}.tmp.wav'; sf.write(tmp, y, SR, subtype='PCM_24')
        subprocess.run([FF, '-v', 'error', '-y', '-i', tmp, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '3' if loop else '2', f'{OUT}/{stem}.mp3'], check=True); os.remove(tmp)
        d = dict(file=f'{stem}.mp3', group=g, lufs=round(loud(x, loop), 1)); info.append(d)
        if loop: d['loop'] = [PAD, PAD+T]
    return info
def main():
    os.makedirs(OUT, exist_ok=True); J = f'{OUT}/sounds.json'; todo = sys.argv[3:] or NAMES; old = json.load(open(J)) if os.path.exists(J) else []
    for g in todo:
        for f in glob.glob(f'{OUT}/{g}_*'):
            if os.path.basename(f)[len(g)+1:].split('.')[0].replace('loop', '0').isdigit(): os.remove(f)
    with cf.ProcessPoolExecutor(2) as ex: new = [d for l in ex.map(make, todo) for d in l]
    r = sorted([d for d in old if d['group'] not in todo]+new, key=lambda d: (NAMES.index(d['group']), d['file'])); open(J, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(d) for d in r)+'\n]\n'); print(len(r), 'files')
if __name__ == '__main__': main()
