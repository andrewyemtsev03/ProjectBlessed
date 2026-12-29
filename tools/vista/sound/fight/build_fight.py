"""Makes the fight sounds that were replaced after the first listening (see README.md). Same kit as ../build.py, which it borrows from.
   python build_fight.py <work folder with dl/> <repo root> [name ...]      name as in SETS: fallen, wheel/strain, weapon/thornwood ...
   dl/<key>.wav are the recordings listed in sources.json (key -> archive.org item and file). Every sound starts on its attack: the game plays it at the moment of the blow."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from build_field import *                      # src cut hp lp speed fade add unit hit damp eq band unwhistle level_out squash crisp ...
import build as B, soundfile as sf, subprocess
from scipy.ndimage import median_filter, uniform_filter1d
OUT = f'{ROOT}/game/vista/snd/fight'; OLD = f'{ROOT}/tools/vista/sound/fight/old'; HZ = 44100

# ---- kit ------------------------------------------------------------------------------------------------------------------
def env50(x, sec=.05):
    n = int(sec*SR); c = np.cumsum(np.r_[0, np.pad(x, n)**2]); return np.sqrt(((c[n:]-c[:-n])/n).clip(0))
def even(x): return x/max(1e-9, env50(x).max())                       # loudest twentieth of a second = 1, so the dB in add() mean what the ear gets
def untune(x, over=5., n=2048, wide=41, slow=5):
    """nothing in it may hold a note: whatever stands more than `over` dB above the octave around it for longer than a moment is pressed down to that, frame by frame, so sliding squeaks go too"""
    h = n//4; w = np.sqrt(np.hanning(n+1)[:n]); y = np.pad(x, (n, n+h)); F = np.fft.rfft(np.lib.stride_tricks.sliding_window_view(y, n)[::h]*w, axis=1); P = 20*np.log10(np.abs(F)+1e-9)
    for _ in range(2):
        S = 10*np.log10(uniform_filter1d(10**(P/10), slow, axis=0).clip(0)+1e-12); f = np.arange(F.shape[1]); m = median_filter(S, size=(1, wide), mode='nearest')
        low = np.array([np.median(S[:, max(0, i-max(2, i//3)):i+max(3, i//2)+1], 1) for i in range(1, 40)]).T; m[:, 1:40] = low; cutdb = (S-m-over).clip(0); P = P-cutdb; F = F*10**(-cutdb/20)
    o = np.zeros(len(y)); q = np.fft.irfft(F, n, axis=1)*w
    for i, r in enumerate(q): o[i*h:i*h+n] += r
    return o[n:n+len(x)]/2
LIVE = ('mg_woodclang', 'mg_foley', 'mg_sledge', 'mg_clank', 'mg_knives', 'mg_misc', 'mg_metdoor', 'g_', 'gl_', 'c_pot')      # iron and glass may keep some of their own life, or nobody would know them; only the single long note goes
def strike(k, t, L=.35, r=1., lo=45, hi=16000, k_=0, tune=6., pre=.0015, a=.0012):
    """one blow out of a recording, near second t, from its attack on. r: speed, k_: how fast it is choked"""
    x = src(k); i0 = int((t-.07)*SR); w = np.abs(x[max(0, i0):i0+int(.22*SR)]); e = np.convolve(w, np.ones(48)/48, 'same'); j = max(0, i0)+int(np.argmax(e > .32*e.max())); y = x[max(0, j-int(pre*SR)):j+int(L*r*SR)+400]
    if tune: y = untune(y, tune+(5.5 if k.startswith(LIVE) else 2))
    y = speed(y, r); y = hp(y, lo); y = lp(y, hi) if hi < 15000 else y; return even(fade(damp(y, k_), a, min(.12, L*.45)))
def rubs(k, a, b, r=1., lo=60, hi=16000, tune=5., over=0): y = speed(untune(cut(k, a, b), tune+1.5) if tune else cut(k, a, b), r); y = hp(y, lo); y = lp(y, hi) if hi < 15000 else y; return even(level_out(y, .25, over) if over else y)
def shape(x, pts):
    """draws the loudness: (second, dB) joined by straight lines in dB"""
    t = np.arange(len(x))/SR; return x*10**(np.interp(t, [p[0] for p in pts], [p[1] for p in pts])/20)
def warp(x, rates, rng=None):
    """plays it at a speed that keeps changing: a great weight sticks, gives, sticks"""
    n = len(x); pos, i, o = 0., 0, []; r = np.interp(np.linspace(0, 1, 512), np.linspace(0, 1, len(rates)), rates); step = np.interp(np.arange(n*3)/(n/np.mean(r)), np.linspace(0, 1, 512), r); p = np.cumsum(step); p = p[p < n-1]; return np.interp(p, np.arange(n), x)
def fit(x, n):
    """exactly n long: cut, or sewn on to itself with a soft overlap"""
    m = int(.03*SR)
    while len(x) < n: x = np.r_[x[:-m], x[-m:]*np.cos(np.linspace(0, np.pi/2, m))+x[:m]*np.sin(np.linspace(0, np.pi/2, m)), x[m:]]
    return x[:n].copy()
def jolt(n, rng, per_s, depth=14, width=.02):
    """an irregular catching: gain that jumps about, never at an even beat"""
    e = np.full(n, 10**(-depth/20)); t = rng.exponential(1/per_s)*.4
    while t*SR < n:
        i = int(t*SR); L = int(rng.uniform(.6, 2.2)*width*SR); g = 10**(-rng.uniform(0, depth*.6)/20); k = np.exp(-np.arange(min(5*L, n-i))/L); e[i:i+len(k)] = np.maximum(e[i:i+len(k)], g*k); t += max(.012, rng.gamma(1.6, 1/per_s/1.6))
    return signal.savgol_filter(e, 61, 2).clip(0)
def pieces(l, rng): return l[int(rng.integers(0, len(l)))]
def bits(k, times, rng, n, t0, spread, g, lo=900, L=.05, r=(.8, 1.3), fall=9): return [(strike(k, pieces(times, rng), L, rng.uniform(*r), lo, k_=40), t0+rng.exponential(spread), g-rng.uniform(0, fall)) for _ in range(n)]
def heavy(x, f=140, g=3.): return x+lp(x, f)*(lin(g)-1)
def old(f): x, r = sf.read(f'{OLD}/{f}', always_2d=True); return signal.resample_poly(x.mean(1), 160, 147) if r == HZ else x.mean(1)

# ---- the hero goes down ------------------------------------------------------------------------------------------------------
def fallen():
    """0 s the blow, 1.38 s his knees, 1.92 s the body and what he carries (his clip death: hips fall at 1.33, body_down 1.87, and the blow holds time still for .06). Then nothing"""
    p = [(strike('a_body', 5.07, .5, .92, 45, 5000, 5), 0, -4), (strike('mg_hits', 4.6, .3, .85, 45, 6000, 8), .0, -7), (strike('mg_clank1', 1.79, .22, .9, 200, 9000, 14), .004, -13), (shape(rubs('mg_gear1', 1.3, 1.9, .95, 500, 9000), [(0, -3), (.12, 0), (.6, -26)]), .03, -20),
         (shape(rubs('mg_gear2', 5.0, 6.15, .95, 500, 8000), [(0, -22), (.3, -8), (.5, -12), (.9, 0), (1.15, -14)]), .32, -25),
         (strike('q_sand', 7.12, .3, .85, 45, 1500, 9), 1.38, -8), (strike('a_body', 22.42, .35, 1.05, 60, 4500, 9), 1.385, -11), (strike('mg_clank1', 3.7, .16, 1., 300, 9000, 18), 1.392, -19), (shape(rubs('mg_gear2', 11.1, 11.7, 1., 600, 8000), [(0, 0), (.6, -22)]), 1.40, -23),
         (strike('a_body', 10.65, .6, .86, 45, 5500, 4), 1.92, 0), (strike('q_sand', 6.41, .35, .75, 40, 900, 8), 1.92, -1), (strike('mg_hits', 11.95, .3, .9, 50, 7000, 9), 1.935, -7),
         (strike('mg_fallobj', 1.66, .3, .85, 120, 9000, 9), 1.95, -8), (strike('mg_foley', 10.42, .3, .8, 150, 8000, 12), 2.055, -11), (strike('mg_clank1', 20.35, .2, .85, 200, 8000, 16), 2.21, -17), (strike('mg_clank1', 22.2, .16, .95, 250, 8000, 20), 2.33, -23),
         (shape(rubs('mg_slide', 1.0, 1.5, .8, 250, 5000), [(0, -8), (.08, 0), (.4, -24)]), 2.08, -21), (shape(rubs('bo_heavy', 27.6, 28.6, 1., 120, 5000), [(0, 0), (.3, -7), (.9, -30)]), 1.95, -17)]
    x = add(*p); return [fade(np.concatenate([x[:int(2.86*SR)], np.zeros(1)]), .001, .3)]

# ---- the Broken Wheel -----------------------------------------------------------------------------------------------------------
def strain():
    """dry timber on a dry axle, iron tyre dragged over stone. Sticks and lets go, never at an even beat"""
    rng = R(301); out = []
    a = warp(rubs('wo_boat', 1.24, 3.02, 1, 90, 9000, 4), [.5, .95, .62, 1.1, .8, .55, 1.0, 1.25]); n = int(1.72*SR); a = fit(a, n)
    k = [(strike('wo_vlarge', t, .16, r, 90, 7000, 12), at, g) for t, r, at, g in [(5.95, .8, .06, -9), (6.15, .75, .31, -7), (6.52, .7, .52, -3), (6.76, .9, .69, -8), (10.75, .7, .97, -4), (10.85, .85, 1.08, -7), (7.36, .65, 1.30, -1), (11.1, .8, 1.47, -8)]]
    x = add((a*jolt(n, rng, 13, 12, .03), 0, 0), (fit(rubs("mg_rdrag", 9.2, 10.95, 1, 160, 6500, 4), n)*jolt(n, rng, 9, 9, .05), 0, -5), (rubs('wo_giant', 46, 47.72, 1, 70, 500, 4), 0, -8), *k); out.append(fade(shape(x[:n], [(0, -7), (.22, -1), (.45, -8), (.62, 0), (.9, -6), (1.1, -2), (1.32, 0), (1.72, -16)]), .012, .2))
    b = warp(rubs('wo_vlarge', 1.02, 1.95, 1, 80, 9000, 4), [1.3, .8, 1.1, .7, 1.3, 1.6]); n = int(.80*SR); b = fit(b, n); out.append(fade(shape(add((b*jolt(n, rng, 15, 8, .03), 0, 0), (fit(rubs("mg_slide", 6.0, 6.9, 1, 220, 5500, 4), n)*jolt(n, rng, 11, 12, .03), 0, -6), (strike('wo_smash', 9.35, .2, .8, 70, 6000, 10), .02, -6), (strike('wo_vlarge', 10.5, .2, .7, 80, 6000, 10), .44, -2))[:n], [(0, -2), (.1, 0), (.3, -7), (.45, 0), (.8, -14)]), .006, .14))
    c = warp(rubs('mg_girder', 7.0, 8.1, 1, 130, 6500, 3.5), [.9, 1.3, .7, 1.2, .8]); n = int(.86*SR); c = fit(c, n); s = fit(rubs('wo_splint', 48.32, 48.93, .72, 100, 7000, 4), n)
    out.append(fade(shape(add((c*jolt(n, rng, 14, 12, .025), 0, -2), (s, 0, -3), (strike('wo_limb', 9.8, .25, .7, 70, 7000, 9), .30, -3), (strike('wo_brl', 1.36, .2, .9, 60, 900, 12), .31, -6))[:n], [(0, -9), (.28, -3), (.34, 0), (.55, -6), (.86, -18)]), .008, .16)); return out
SHOV = [.1, 1.33, 2.9, 3.22, 4.0, 4.46]
def stud():
    """an iron stud comes down on stone under a cart's weight: a bite, a dull knock of wood behind it, grit"""
    rng = R(302); W = [8.7, 14.75, 17.05, 25.3, 26.4, 33.55]; o = []
    for i in range(6): o.append(fade(add((strike('mg_shovel', SHOV[i], .10, [.8, .9, .72, .85, .95, .7][i], 260, 9000, 26, 5), 0, 0), (strike('wg_wm', W[i], .16, .85, 60, 1500, 18, 5), .0, -1), (strike('a_stone', [.6, 5.1][i % 2], .09, 1.25+.08*i, 200, 7000, 30, 5), .001, -5), (strike('mg_axel', [1.63, 2.43, 4.06, 5.66, 7.24, 9.9][i], .05, .75, 500, 6000, 45, 3), 0, -9), *bits('mg_shovel', SHOV, rng, 2, .03, .03, -17, 1800, .03))[:int(.165*SR)], .0008, .05))
    return o
def smallskid():
    """a small one throws its weight across: iron tyre on sandy flagstone"""
    rng = R(303); o = []
    for i, (a, k, b) in enumerate([(3.35, 'bo_drag', 4.0), (8.8, 'st_slide', 28.2), (13.6, 'bo_drag', 10.6)]):
        n = int([.46, .40, .52][i]*SR); x = add((fit(rubs('mg_slide', a, a+.8, 1.12, 420, 9000, 4), n)*jolt(n, rng, 22, 9, .02), 0, 0), (fit(rubs(k, b, b+.6, 1, 500, 9000, 4), n), 0, -4), (strike('mg_shovel', SHOV[i+2], .1, 1.05, 300, 9000, 22), 0, -3), (fit(rubs('a_debris', 5.9+i*4.9, 6.5+i*4.9, 1.1, 700, 8000), n), .02, -12))[:n]; o.append(fade(shape(x, [(0, -3), (.05, 0), (n/SR*.55, -5), (n/SR, -24)]), .002, .12))
    return o
def smallhop():
    """off the ground at 0, down again at .27 s (its clip hop)"""
    rng = R(304); o = []
    for i in range(3): o.append(fade(add((strike('mg_shovel', SHOV[i+3], .09, 1.1, 350, 9000, 28), 0, -9), (strike('wo_vlarge', [6.15, 10.8, 10.98][i], .12, 1.2, 150, 7000, 16), .02, -12), (strike('wg_bumps', [31.0, 38.4, 47.0][i], .2, 1.25, 90, 9000, 12), .27, 0), (strike('mg_foley', [5.14, 10.42, 12.83][i], .12, 1.05, 260, 9000, 24, 4), .271, -7), (strike('q_sand', [6.41, 8.78, 11.2][i], .15, 1.2, 60, 700, 16), .27, -3), (strike('wg_wm', [8.7, 17.05, 26.4][i], .14, 1.2, 100, 5000, 18), .27+.075+.012*i, -9), *bits('mg_shovel', SHOV, rng, 4, .30, .05, -20, 1500, .04))[:int(.55*SR)], .001, .1))
    return o
def smalldeath():
    """breaks at once, then what is left spins down like a dropped plate: uneven knocks that hurry and stop. .8 s and out"""
    rng = R(305); o = []
    for i in range(2):
        p = [(strike('wo_smash', [2.62, 8.2][i], .3, 1.1, 60, 12000, 8), 0, 0), (strike('wo_limb', [3.3, 13.15][i], .2, 1.15, 120, 14000, 12), .004, -2), (strike('mg_clank1', [1.79, 3.17][i], .25, 1., 120, 9000, 12, 4), .01, -7), (strike('q_sand', 7.12, .2, 1.1, 50, 700, 12), 0, -4)]; t, d, g = .17, .135, -5
        while t < .72: p.append((strike('mg_shovel', pieces(SHOV, rng), .07, rng.uniform(.9, 1.15), 300, 9000, 30, 5), t, g)); p.append((strike('wg_wm', pieces([8.7, 14.75, 17.05, 25.3, 26.4], rng), .09, rng.uniform(1.1, 1.4), 120, 5000, 26), t+.002, g-1)); t += d*rng.uniform(.82, 1.18); d *= .86; g -= rng.uniform(.4, 2.2)
        p.append((shape(rubs('wo_smash', 6.2+i*7.2, 6.9+i*7.2, 1.1, 250, 12000), [(0, 0), (.3, -8), (.6, -24)]), .06, -11)); p += bits('wo_splint', [28.2, 28.5, 28.75, 28.9, 32.2], rng, 5, .1, .16, -14, 700, .05); o.append(fade(add(*p)[:int(.82*SR)], .001, .09))
    return o
def smallclash():
    """two of them run into each other: timber against timber, tyre against tyre"""
    rng = R(306); o = []
    for i in range(3): o.append(fade(add((strike('wo_brl', [1.36, 18.55, 30.95][i], .3, 1.12, 80, 3500, 12, 4), 0, -1), (strike('wo_chop', [7.0, 21.3, 26.5][i], .3, .95, 90, 10000, 9), .001, 0), (strike('mg_foley', [.55, 8.05, 15.3][i], .3, .95, 200, 9000, 12, 4), .003, -3), (strike('wg_bumps', [34.6, 41.4, 69.5][i], .4, 1.1, 90, 9000, 7), .045+.02*i, -5), (shape(rubs('mg_slide', 16+i*2.6, 16.35+i*2.6, 1.1, 500, 8000), [(0, -6), (.06, 0), (.35, -20)]), .05, -12), *bits('wo_splint', [28.2, 28.5, 28.75, 32.2], rng, 3, .08, .06, -13, 700, .05))[:int(.6*SR)], .001, .16))
    return o

# ---- the Bottled Hand: a heavy bottle of something thick --------------------------------------------------------------------------
def vessel(x, g=.5):
    """how it sounds from inside a big thick jar: dull, close walls, no note (the walls answer at uneven times)"""
    rng = R(310); y = x.copy()
    for d in (.0017, .0031, .0044, .0072, .0103, .0151): i = int(d*SR*rng.uniform(.95, 1.05)); y[i:] += g*rng.choice([-1, 1])*lp(x, 1500)[:-i]*np.exp(-d*60)
    return y
def handslosh():
    """a thick load swings over to one side of the jar, and back"""
    rng = R(311); o = []
    for i in range(3):
        n = int(.70*SR); m = fit(rubs('li_hmud', [15.0, 16.4, 18.0][i], [16.0, 17.4, 19.0][i], .62, 70, 2600, 3.5), n); w = fit(rubs('x_tub', [4.2, 32.0, 53.8][i], [4.7, 32.5, 54.2][i], .42, 60, 1100, 3.5), n); s = [.17, .22, .14][i]; b = [.47, .52, .42][i]
        e = lambda c, a, d: 10**(np.interp(np.arange(n)/SR, [0, c-a, c, c+d, .7], [-22, -14, 0, -13, -24])/20); x = add((m*(e(s, .1, .16)+.6*e(b, .1, .15)), 0, 0), (w*(e(s-.02, .08, .1)+.5*e(b, .08, .1)), 0, -1), (lp(fit(rubs('li_oil', 2+i, 3+i, .8, 45, 600, 0), n), 300)*(e(s, .12, .2)+.7*e(b, .1, .2)), 0, -3), (strike('gl_clink', [.94, 4.24, .94][i], .22, [.8, .72, .9][i], 60, 1600, 14, 5), s-.02, -8), (strike('li_mud', [23.0, 28.35, 29.0][i], .2, .55, 90, 1800, 12, 4), b-.03, -6))[:n]; o.append(fade(vessel(x), .012, .2))
    return o
def handhit():
    """a blow on thick glass with bone behind it: a dead knock, a crack that runs, a grain of splinters. It does not ring"""
    rng = R(312); o = []
    for i in range(3): o.append(fade(add((strike('gl_clink', [.94, 4.24, 4.17][i], .2, [1., .9, 1.1][i], 60, 2500, 16, 4), 0, -6), (strike('gl_wall', [3.7, 11.45, 24.05][i], .16, .85, 90, 12000, 20, 4), 0, 0), (strike('g_coke', .07, .3, [.72, .8, .66][i], 500, 15000, 14, 4), .001, 0), (strike('g_many', [2.33, 6.2, 9.27][i], .3, .8, 700, 14000, 13, 3), .003, -3), (strike('wo_bones', [2.13, 4.98, 2.25][i], .14, [.8, .85, .72][i], 120, 12000, 18, 4), .012, -3), (strike('q_sand', 7.12+i*1.04, .14, .95, 55, 500, 16), 0, -9), *[(strike(*pieces([('g_sm2', 3.66), ('g_sm2', 4.05), ('g_sm2', 11.57), ('g_many', 13.68), ('g_sm2', 8.3)], rng), .045, rng.uniform(.6, .95), 1200, 15000, 60, 3), .03+rng.exponential(.06), -8-rng.uniform(0, 9)) for _ in range(12)], (strike('x_tub', [4.2, 32., 53.8][i], .2, .45, 70, 900, 12, 4), .03, -9))[:int(.42*SR)], .0008, .12))
    return o
def handclink():
    """the crack in the jar goes a little further"""
    rng = R(313); o = []
    for i in range(3): o.append(fade(add((strike('g_sm2', [3.66, 13.72, 1.5][i], .08, [.62, .55, .68][i], 350, 14000, 40, 3), 0, 0), (strike('wo_bones', [1.79, 4.03, 1.43][i], .06, .9, 500, 14000, 40, 4), .004, -4), *[(strike('g_many', pieces([2.35, 6.22, 9.27, 13.7], rng), .03, rng.uniform(.6, .9), 1000, 14000, 80, 3), .015+j*rng.uniform(.012, .028), -8-1.6*j) for j in range(5)], (strike('gl_clink', .94, .08, 1.1, 90, 1500, 30, 4), 0, -8))[:int(.2*SR)], .0006, .07))
    return o
def handsmash():
    """the jar goes: thick glass, what was in it, and the heavy pieces after"""
    rng = R(314); G = [('g_many', 13.72), ('g_many', 14.3), ('g_many', 14.75), ('g_sm2', 4.05), ('g_sm2', 4.33), ('g_sm2', 12.0), ('c_pot', 12.55), ('c_pot', 7.25)]
    p = [(strike('g_many', 13.72, .7, .82, 60, 14000, 5, 4), 0, 0), (strike('g_many', 2.33, 1., .8, 250, 14000, 4, 4), .004, -1), (strike('g_many', 6.2, .9, .72, 250, 14000, 5, 4), .03, -4), (strike('g_sm2', 3.66, .5, .7, 70, 14000, 7, 3), .002, -1), (strike('g_big', 11.68, .6, .8, 250, 12000, 5, 4), .008, -1), (strike('c_pot', 3.95, .5, .78, 80, 9000, 7, 4), .0, -3), (strike('q_sand', 6.41, .3, .75, 45, 700, 9), 0, -7), (strike('x_tub', 32.0, .6, .5, 60, 1800, 5, 4), .045, -7), (shape(rubs('li_hmud', 19, 19.5, .6, 80, 2400, 4), [(0, -10), (.12, 0), (.8, -26)]), .06, -10)]
    for j in range(26): t = .09+1.0*rng.random()**1.6; k, T = pieces(G, rng); p.append((strike(k, T, .10, rng.uniform(.6, .95), 300, 13000, 26, 3), t, -3-8*t-rng.uniform(0, 7)))
    for j, t in enumerate((.31, .52, .83)): p.append((strike('gl_mov', [12.95, 18.1, 31.5][j], .14, .8, 90, 6000, 18, 4), t, -10-3*j))
    return [fade(add(*p)[:int(1.25*SR)], .0008, .35)]

# ---- the Bellwraith: iron, chain, clapper -------------------------------------------------------------------------------------------
TONGUE = [('mg_woodclang', 6.4), ('mg_woodclang', 8.27), ('mg_woodclang', 9.98), ('mg_woodclang', 11.36), ('mg_woodclang', 15.0), ('mg_woodclang', 17.35), ('mg_woodclang', 18.8)]
def raise_():
    """he lifts the bell: the chain takes the weight, link after link, the yoke groans, the clapper knocks inside. The blow falls at 1.00 s, where the file stops"""
    rng = R(320); o = []
    for i in range(3):
        n = int(1.0*SR); g = fit(warp(rubs('mg_girder', [.05, 14.2, 30.0][i], [1.75, 15.9, 31.6][i], 1, 110, 7000, 3.5), [[.6, 1.2, .8, 1.3], [.8, .6, 1.3, .9], [.7, 1.3, .7, 1.1]][i]), n)*jolt(n, rng, 12, 12, .03); c = fit(rubs('c_drag', [7.3, 7.9, 4.0][i], [8.4, 9.0, 5.1][i], 1, 350, 9000, 4), n)*jolt(n, rng, 10+3*i, 15, .02)
        k = [(strike(*TONGUE[(i*2+j) % 7], .2, [.62, .7, .58, .66][j], 90, 3800, 16, 3), t, v) for j, (t, v) in enumerate([[(.12, -11), (.43, -5), (.55, -9), (.80, -1)], [(.21, -9), (.36, -10), (.66, -2), (.87, -6)], [(.08, -10), (.31, -4), (.70, -7), (.79, -1)]][i])]
        x = add((g, 0, -2), (c, 0, -3), (fit(rubs('mg_metdoor', .6+i*.6, 1.7+i*.6, .8, 60, 380, 4), n), 0, -7), *k)[:n]; o.append(fade(shape(x, [[(0, -22), (.3, -12), (.42, -4), (.5, -11), (.78, -5), (.93, 0), (1, 0)], [(0, -20), (.2, -8), (.32, -14), (.64, -4), (.75, -7), (.95, 0), (1, 0)], [(0, -18), (.28, -5), (.45, -10), (.68, -3), (.76, -6), (.92, 0), (1, 0)]][i]), .02, .012))
    return o
def clank():
    """the clapper falls against the wall of the bell as he walks: thick, dirty, choked"""
    rng = R(321); o = []
    for i in range(5): k, t = TONGUE[(i*3+1) % 7]; o.append(fade(add((strike(k, t, .5, [.72, .64, .8, .68, .75][i], 90, 7000, 9, 3), 0, 0), (strike('mg_foley', [.55, 5.14, 8.05, 10.42, 15.3][i], .25, [.8, .9, .72, .85, .76][i], 130, 8000, 14, 4), .001, -3), (strike('mg_sledge', [17.25, 28.05, 12.8, 31.4, 22.0][i], .3, [.5, .56, .46, .6, .52][i], 300, 9000, 14, 3), .001, -5), (strike('mg_barrel', [1.42, 4.15, 6.85, 9.55, 23.8][i], .2, .7, 80, 1200, 18, 3), 0, -8), (strike(*TONGUE[(i*3+4) % 7], .25, .7, 120, 5000, 18, 3), [.085, .13, .1, .16, .11][i], [-10, -13, -9, -12, -14][i]), (shape(rubs('c_drag', 7.4+.3*i, 7.75+.3*i, 1, 600, 9000, 4), [(0, -8), (.05, 0), (.33, -22)]), .02, -13))[:int(.55*SR)], .0008, .2))
    return o
def dent():
    """the longsword on the bell: steel bites into thick cast bronze. Five blows, five places"""
    rng = R(322); o = []; F = [2.88, 5.14, 8.05, 12.83, 15.3]
    for i in range(5): k, t = TONGUE[(i*2) % 7]; o.append(fade(add((strike('mg_foley', F[i], .4, [1.0, .92, 1.08, .86, .96][i], 110, 12000, 9, 5), 0, 0), (strike(k, t, .5, [.85, .95, .78, .9, .7][i], 80, 6000, 8, 4), .001, -2), (strike('mg_sledge', [12.8, 17.25, 22.0, 28.05, 31.4][i], .34, [.8, .7, .9, .75, .85][i], 500, 15000, 13, 4), 0, -3), (strike('mg_misc', [12.68, 10.25, 17.5, 6.98, 19.4][i], .34, [.5, .58, .46, .54, .62][i], 400, 12000, 11, 3), .002, -5), (strike('mg_clank1', [1.34, 3.17, 5.0, 8.5, 20.95][i], .2, .9, 150, 9000, 16, 4), .012, -8), (strike('q_sand', 8.78, .15, .9, 45, 420, 16), 0, -5), (shape(rubs('mg_slide', 1+2.55*i, 1.25+2.55*i, 1.1, 900, 9000, 4), [(0, -4), (.03, 0), (.25, -24)]), .012, -14))[:int(.56*SR)], .0006, .22))
    return o

# ---- the Last Door: a great weight of oak on dry iron ------------------------------------------------------------------------------------
def leaf(a, b, rates, lo=60, hi=5200): return even(warp(rubs('wo_vlarge', a, b, 1, lo, hi, 4), rates))
def hinge():
    rng = R(330); o = []; I = lambda a, L, f=(180, 3800): fit(rubs('mg_rdrag', a, a+L, .8, *f, 3.5), int(L*SR)); G = lambda a, L: fit(rubs('wo_giant', a, a+L, .75, 45, 420, 4), int(L*SR))
    n = int(1.28*SR); x = add((leaf(1.0, 2.2, [.95, .6, .9, .55, .8, .5]), 0, 0), (I(9.5, 1.28)*jolt(n, rng, 8, 14, .05), 0, -8), (G(46, 1.28), 0, -7), (strike('wo_vlarge', 7.36, .2, .6, 60, 5000, 10), .02, -2), (strike('wo_giant', 73.05, .3, .7, 50, 3000, 8), 1.0, -5))[:n]; o.append(fade(shape(x, [(0, -3), (.12, 0), (.42, -9), (.56, -1), (.86, -8), (1.02, 0), (1.28, -20)]), .006, .2))
    n = int(1.52*SR); x = add((leaf(56.25, 57.95, [.8, 1.0, .6, .95, .7, 1.1, .8]), 0, 0), (I(31, 1.52)*jolt(n, rng, 7, 14, .06), 0, -9), (G(47.5, 1.52), 0, -7), (strike('wo_vlarge', 11.11, .2, .55, 60, 4000, 10), 1.12, -3), (strike('wo_vlarge', 11.27, .2, .6, 60, 4000, 10), 1.33, -7))[:n]; o.append(fade(shape(x, [(0, -14), (.25, -4), (.5, 0), (.72, -9), (.95, -2), (1.3, -8), (1.52, -22)]), .03, .25))
    n = int(1.78*SR); x = add((leaf(29.72, 31.45, [.7, .95, .55, .8, 1.05, .6, .9]), 0, 0), (I(24, 1.78, (130, 3000))*jolt(n, rng, 9, 12, .06), 0, -6), (G(48.8, 1.78), 0, -5), (strike('wo_vlarge', 6.52, .2, .55, 60, 4000, 10), .05, -3), (strike('wo_vlarge', 6.76, .2, .6, 60, 4000, 10), .84, -2), (strike('wo_castle', 11.2, .3, .8, 45, 2500, 8), 1.45, -4))[:n]; o.append(fade(shape(x, [(0, -5), (.3, 0), (.62, -11), (.86, -1), (1.18, -6), (1.46, 0), (1.78, -20)]), .008, .25)); return o
def gate():
    """the leaves let go: the blow as it was (its timber was good), and behind it, instead of the squeak, the weight running out on its hinges"""
    rng = R(331); o = []
    for i, (f, T, L, a, b, rt) in enumerate([('door/gate0.wav', .33, 1.28, 1.2, 2.1, [1., .7, .9, .5, .4]), ('door/gate1.wav', .36, 1.70, 30.35, 31.55, [1.1, .8, 1., .65, .8, .45])]):
        x = old(f); s = env50(x).max(); x = x[:int((T+.10)*SR)]/s; m = int(.10*SR); x[-m:] *= np.cos(np.linspace(0, np.pi/2, m))**2; n = int(L*SR); y = add((leaf(a, b, rt), 0, 0), (fit(rubs('wo_giant', 47+i, 48+i, .7, 45, 380, 4), n), 0, -4), (fit(rubs('mg_rdrag', 26+i*5, 27+i*5, .75, 150, 2800, 3.5), n)*jolt(n, rng, 8, 14, .05), 0, -8), (strike('wo_giant', 73.05, .3, .65, 45, 2500, 8), L-T-.45, -3)); y = fit(np.pad(y, (0, max(0, n-len(y)))), n)[:int((L-T)*SR)]; D = L-T
        o.append(fade(add((x, 0, 0), (fade(shape(y, [(0, -5), (D*.25, 0), (D*.45, -9), (D*.62, -5), (D, -20)]), .08, .2), T, -11)), .001, .2))
    return o
def light_out():
    """the leaves burst and the furnace behind them has a way out: the air takes fire with a slap, a torn blast comes through the gap and shakes the oak on its iron, splinters spit. At 1.18 s it is choked"""
    rng = R(332); n = int(1.75*SR); t = np.arange(n)/SR; N = lambda k, a, r, lo, hi: fit(rubs(k, a, a+1.75*r+.02, r, lo, hi, 5), n)
    kn = np.interp(t, np.cumsum(rng.uniform(.035, .11, 40)), rng.uniform(-9, 0, 40)); gust = 10**(signal.savgol_filter(kn, 601, 2)/20)                     # it does not blow evenly: it tears
    body = add((N('h_furn', 3, .85, 50, 900), 0, 0), (N('f_rumble', 12, .8, 45, 420), 0, -3)); jet = add((N('ai_blast', 1.35, .9, 500, 7000)*gust**1.6, 0, 0), (N('fi_wood', 50, .9, 300, 9000), 0, -5)); f = np.where(t < 1.18, 1, 10**(-(t-1.18)*62/20))
    shake = [(strike(*[('wg_bumps', 31.0), ('wg_bumps', 34.7), ('wg_bumps', 38.5), ('q_rattle', 2.52), ('q_rattle', 5.76), ('wo_ram', 14.4)][int(rng.integers(0, 6))], .12, rng.uniform(.65, .85), 70, 3500, 16), s, -9-rng.uniform(0, 5)) for s in np.cumsum(rng.uniform(.055, .15, 11))+.05]
    spit = [(strike('q_corn', rng.uniform(2, 33), .05, rng.uniform(.8, 1.1), 900, 15000, 40, 0), .06+rng.random()*1.35, -11-rng.uniform(0, 9)) for _ in range(20)]
    x = add((even(body)*f, 0, -2), (even(jet)*f, 0, -1), (strike('gl_wood', 4.16, .4, .75, 45, 3000, 6), 0, 0), (shape(rubs('f_torch', 9.75, 10.6, 1.1, 50, 5000), [(0, 0), (.25, -6), (.7, -20)]), .0, -1), (strike('q_sand', 6.41, .4, .6, 35, 300, 6), .0, -3), *shake, *spit, (leaf(2.0, 2.45, [.7, .5]), 1.27, -13)); return [fade(shape(x[:n], [(0, 0), (.2, 0), (.4, -3), (.8, -1), (1.15, 0), (1.75, 0)]), .004, .3)]

# ---- the Scythecrow ------------------------------------------------------------------------------------------------------------------------
def crowopen():
    """two old blades turn out of their wooden sleeves: a rusty drag, the pivot gives, both lock"""
    rng = R(340); o = []
    for i in range(2): n = int(.70*SR); a = [11.1, 16.0][i]; x = add((fit(warp(rubs('mg_slide', a, a+.75, 1, 170, 5200, 4), [.55, .8, 1.05, .8]), n)*jolt(n, rng, 20, 7, .03), 0, 0), (shape(leaf(57.0, 57.7, [1.2, .9, 1.3], 110, 6000), [(0, 0), (.25, -4), (.5, -12)]), .0, -5), (strike('wo_vlarge', [6.15, 10.76][i], .16, .85, 90, 6000, 12), .05, -4), (strike('mg_foley', [10.42, 12.83][i], .22, [.8, .72][i], 120, 8000, 12, 4), .36, 0), (strike('wo_put', [15.2, 19.0][i], .2, .8, 60, 1500, 14), .36, -3), (strike('mg_foley', [15.3, 8.05][i], .16, .9, 160, 8000, 16, 4), .45, -5))[:n]; o.append(fade(shape(x, [(0, -8), (.12, -2), (.3, 0), (.5, -3), (.7, -20)]), .006, .14))
    return o
def crowhit():
    """the blow goes through sacking and straw into an old pole: the wood gives, the straw is crushed"""
    rng = R(341); st = src('q_straw'); o = []
    for i in range(3): o.append(fade(add((strike('wo_chop', [6.98, 11.12, 26.5][i], .35, [.85, .8, .9][i], 60, 9000, 9), 0, 0), (strike('wo_limb', [.36, 9.8, 13.15][i], .22, .85, 110, 13000, 12), .008, -3), (strike('q_sand', [6.41, 8.78, 11.2][i], .2, .85, 45, 600, 12), 0, -2), (shape(rubs('q_straw', 5+4*i, 5.4+4*i, .95, 350, 9000, 0), [(0, -4), (.03, 0), (.35, -20)]), .004, -5), (strike('q_crush', [5.8, 10.1, 14.9][i], .2, .8, 250, 9000, 12), .01, -5), (strike('sw_cloth', [.6, 5.0, 7.9][i], .2, .9, 80, 3000, 12), .02, -8), *bits('wo_splint', [28.2, 28.5, 28.75, 32.2], rng, 3, .06, .06, -14, 600, .05))[:int(.42*SR)], .001, .13))
    return o
FLAP = [.62, 2.1, 3.9, 5.0, 6.15, 7.3, 7.9, 9.2, 10.5, 11.6]
def wings():
    """big wings, few beats: each one a push of air with stiff feathers in it"""
    rng = R(342); o = []; q = rubs('b_wings', 13.1, 16.4, .85, 900, 8000, 4, .5); H = [4.52, 5.62, 9.58, 9.80, 8.0, 2.30]
    for i in range(4):
        p, t = [], .0
        for j in range(4):
            r = rng.uniform(.62, .74); c = even(swell(rubs('sw_cloth', (T := FLAP[(i*3+j*2) % 10])-.16, T+.12, .95*r/.68, 70, 3200, 5), .42)); f = piece(q, .17, rng); p += [(c, t, -1.6*j), (even(swell(f, .5)), t+.02, -7-1.6*j), (strike('wi_bat', H[(i+j) % 6], .13, .7, 45, 2200, 14), t+.12, -5-1.6*j)]; t += rng.uniform(.205, .25)*(1+.05*j)
        o.append(fade(add(*p)[:int(.98*SR)], .006, .12))
    return o

# ---- weapons ----------------------------------------------------------------------------------------------------------------------------------
EMBER = lambda rng, n, t, g: [(strike('q_corn', rng.uniform(2, 33), .05, rng.uniform(.9, 1.3), 900, 15000, 40, 0), t+rng.exponential(.08), g-rng.uniform(0, 8)) for _ in range(n)]
whuff = lambda a, r, L: shape(rubs('f_torch', a, a+L*r, r, 60, 6000), [(0, -3), (.05, 0), (L, -22)])
rip = lambda a, L, r=.85, lo=280, hi=7500: shape(rubs('mg_slide', a, a+L*r, r, lo, hi, 4), [(0, -8), (.04, 0), (L*.6, -5), (L, -24)])
def thornswing():
    """the game starts it .115 s before the blow. Barbs dragged through the air: a wide low push, and on top a torn rasp of iron that is nothing like a clean edge. 0-2 from his right, 3-5 from his left"""
    rng = R(350); o = []
    for i in range(6):
        n = int(.62*SR); pk = [.125, .135, .12, .14, .125, .13][i]; e = lambda a, w1, w2, d: np.interp(np.arange(n)/SR, [0, a-w1, a, a+w2, .62], [-d, -d*.6, 0, -d*.55, -d-8]); A = [4.45, 8.4, 12.8, 4.7, 8.55, 13.1][i]
        air = fit(rubs('sw_tent', A, A+.62*.72, .72, 45, 900, 4), n)*10**(e(pk, .10, .20, 20)/20); thr = fit(rubs('f_torch', [12.4, 15.5, 10.0, 12.8, 9.9, 15.6][i], [12.95, 16.05, 10.55, 13.35, 10.45, 16.15][i], .85, 90, 1500, 4), n)*10**(e(pk+.03, .10, .16, 22)/20)
        s = rubs('mg_slide', [1.0, 3.4, 6.3, 8.9, 11.2, 13.7][i], [1.6, 4.0, 6.9, 9.5, 11.8, 14.3][i], .9, 700, 6500, 4); s = fit(s, n)*jolt(n, rng, 38, 13, .009)*10**(e(pk+.005, .09, .11, 26)/20)
        x = add((air, 0, 0), (thr, 0, -3), (s, 0, -1), (strike('mg_girder', [.10, .5, 1.19, 5.64, 6.03, 8.6][i], .12, .7, 150, 3500, 16, 4), .0, -13), *[(strike('mg_clank1', pieces([1.34, 3.7, 20.35, 21.6], rng), .06, rng.uniform(.6, .8), 250, 5000, 34, 3), pk+.14+j*rng.uniform(.05, .08), -19-3*j) for j in range(2)])[:n]; o.append(fade(x, .006, .2))
    return o
def thornheave():
    """he gets it moving: roots of iron grate against each other, leather takes the weight. For the start of a strike, before the swing"""
    rng = R(351); o = []
    for i in range(3): n = int(.34*SR); g = fit(warp(rubs('mg_girder', [2.3, 14.4, 33.8][i], [2.9, 15.0, 34.4][i], 1, 160, 4800, 3.5), [.6, .9, .7]), n)*jolt(n, rng, 20, 12, .018); o.append(fade(shape(add((g, 0, 0), (fit(rubs('mg_saddle', [2.6, 7.0, 16.7][i], [3.0, 7.4, 17.1][i], .85, 120, 5000, 4), n), 0, -5), (fit(rubs('mg_slide', 19+i*2.6, 19.3+i*2.6, .7, 250, 3500, 4), n), .0, -8))[:n], [(0, -14), (.12, -2), (.22, 0), (.34, -18)]), .015, .12))
    return o
def thornbury():
    """driven into stone, .11 s after the blow: the slab breaks, the barbs jam"""
    rng = R(352); o = []
    for i in range(3): o.append(fade(add((strike('a_slab', [.05, 1.42, .05][i], .5, [.8, .85, .7][i], 40, 9000, 7), 0, 0), (strike('mg_shovel', [2.9, .1, 4.46][i], .2, .6, 120, 9000, 12, 4), 0, -2), (strike('mg_metdoor', .45, .4, [.8, .72, .88][i], 60, 3500, 10, 4), .002, -5), (strike('q_sand', 6.41, .35, .65, 35, 420, 8), 0, -1), (rip([1.0, 6.2, 11.3][i], .22, .6, 200, 4500), .015, -8), (shape(hp(cut('a_debris', [5.9, 10.8, 18.5][i], [6.7, 11.6, 19.3][i]), 400), [(0, -6), (.1, 0), (.8, -28)])/.05, .06, -34), *bits('a_stone', [.6, 5.1], rng, 5, .1, .12, -14, 500, .08))[:int(.85*SR)], .0008, .3))
    return o
def thornfree():
    """torn out again: every barb scrapes on the way, then it is loose and the crumbs fall"""
    rng = R(353); o = []
    for i in range(3): n = int(.30*SR); d = fit(rubs('mg_slide', [8.7, 14.0, 21.2][i], [9.1, 14.4, 21.6][i], .62, 180, 5000, 4), n)*jolt(n, rng, 26, 14, .012); o.append(fade(add((shape(d, [(0, -4), (.1, -1), (.2, 0), (.24, -4), (.30, -20)]), 0, 0), (shape(fit(rubs('wg_drag', 5+i*7, 5.4+i*7, .8, 70, 1600, 4), n), [(0, 0), (.2, -2), (.3, -22)]), 0, -2), (strike('mg_shovel', SHOV[i+2], .16, .7, 160, 9000, 16, 4), .205, -1), (strike('mg_foley', [2.88, 12.83, 5.14][i], .2, .7, 130, 6000, 14, 3), .215, -7), *bits('a_stone', [.6, 5.1], rng, 7, .22, .11, -13, 500, .08), *bits('mg_shovel', SHOV, rng, 5, .24, .1, -16, 1500, .04))[:int(.62*SR)], .003, .2))
    return o
def thornbell(): rng = R(354); return [fade(add((strike('mg_metdoor', .45, .6, [.85, .75, .95][i], 45, 6000, 6, 4), 0, 0), (strike(*TONGUE[[0, 3, 5][i]], .6, [.6, .54, .66][i], 60, 5000, 6, 4), .001, -1), (strike('mg_foley', [.55, 8.05, 2.88][i], .4, .74, 90, 9000, 9, 4), .002, 0), (strike('mg_sledge', [17.25, 28.05, 12.8][i], .4, [.5, .44, .56][i], 250, 12000, 9, 4), .001, -2), (strike('q_sand', 6.41, .3, .65, 35, 350, 9), 0, -4), (rip([3.3, 8.9, 16.1][i], .36, .75, 250, 7000), .02, -2), (strike('mg_clank1', [1.79, 5.0, 17.05][i], .25, .7, 100, 7000, 12, 4), .07+.02*i, -8))[:int(.75*SR)], .0006, .28) for i in range(3)]
def thornwood(): rng = R(355); return [fade(add((strike('wo_axe', [1.25, 11.58, 19.8][i], .5, [.85, .8, .9][i], 45, 13000, 6), 0, 0), (strike('wo_smash', [2.62, 15.75, 23.65][i], .4, .8, 60, 13000, 8), .002, -2), (strike('q_sand', 7.73, .3, .7, 38, 400, 9), 0, -1), (strike('wo_limb', [6.6, 3.3, 15.8][i], .3, .75, 90, 13000, 9), .03, -4), (rip([1.1, 13.7, 21.3][i], .3, .7, 200, 5000), .025, -6), *bits('wo_splint', [28.2, 28.5, 28.75, 28.9, 32.2], rng, 6, .08, .1, -11, 500, .06))[:int(.68*SR)], .0008, .25) for i in range(3)]
def thornglass(): rng = R(356); return [fade(add((strike('g_many', [13.72, 6.22, 13.72][i], .4, [.7, .75, .62][i], 60, 14000, 8, 3), 0, 0), (strike('g_many', [2.33, 6.2, 9.27][i], .5, .66, 200, 14000, 7, 4), .002, 0), (strike('gl_clink', [.94, 4.24, 4.17][i], .25, .75, 45, 2000, 12, 4), 0, -4), (strike('gl_wall', [55.7, 46.2, 62.0][i], .3, .8, 70, 12000, 10), .001, -2), (strike('wo_bones', [2.13, 4.98, 2.25][i], .2, .7, 100, 12000, 14, 4), .02, -4), (rip([6.4, 11.2, 18.7][i], .24, .7, 300, 6500), .02, -8), (strike('q_sand', 6.41, .25, .7, 40, 400, 10), 0, -5), *[(strike('g_sm2', pieces([3.66, 4.05, 4.33, 12.0], rng), .05, rng.uniform(.6, .9), 900, 14000, 50, 3), .05+rng.exponential(.09), -7-rng.uniform(0, 8)) for _ in range(12)])[:int(.6*SR)], .0008, .22) for i in range(3)]
def swordwood(): rng = R(357); return [fade(add((strike('wo_knife', [4.52, 8.63, 15.52][i], .3, [.92, .86, .98][i], 60, 14000, 10), 0, 0), (strike('wo_chop', [7.0, 16.15, 21.3][i], .3, 1., 80, 10000, 11), .001, -2), (strike('mg_knives', [8.6, 17.1, 30.15][i], .08, .7, 1200, 14000, 40, 4), 0, -11), (strike('q_sand', 8.78, .15, 1., 50, 500, 16), 0, -4), *bits('wo_splint', [28.2, 28.5, 32.2], rng, 3, .05, .05, -15, 700, .05))[:int(.42*SR)], .0008, .14) for i in range(3)]
def swordglass(): rng = R(358); return [fade(add((strike('g_sm2', [3.66, 11.57, 13.72][i], .3, [.9, .95, .82][i], 250, 14000, 14, 3), 0, 0), (strike('gl_clink', [4.17, .94, 4.24][i], .16, 1., 60, 2500, 18, 4), 0, -7), (strike('g_many', [9.27, 2.33, 6.2][i], .3, .95, 600, 14000, 13, 3), .003, -3), (strike('wo_bones', [4.98, 2.13, 2.25][i], .14, .9, 200, 13000, 20, 4), .008, -4), (strike('mg_knives', [8.6, 17.1, 30.15][i], .07, .75, 1200, 14000, 45, 4), 0, -10), *[(strike('g_many', pieces([2.35, 6.22, 9.27, 13.7], rng), .04, rng.uniform(.7, 1.), 1000, 14000, 60, 3), .03+rng.exponential(.05), -7-rng.uniform(0, 8)) for _ in range(9)])[:int(.42*SR)], .0006, .14) for i in range(3)]
def daggerbell(): return [fade(add((strike('mg_knives', [1.55, 24.6, 40.35][i], .14, [.72, .8, .66][i], 700, 14000, 26, 4), 0, 0), (strike(*TONGUE[[1, 4, 6][i]], .2, 1.1, 200, 5000, 20, 3), 0, -3), (strike('mg_foley', [5.14, 12.83, 10.42][i], .1, 1.2, 350, 10000, 34, 4), 0, -4), (shape(rubs('mg_slide', 4+4.9*i, 4.14+4.9*i, 1.3, 1200, 9000, 4), [(0, -3), (.02, 0), (.13, -22)]), .008, -9))[:int(.26*SR)], .0005, .12) for i in range(3)]
def daggerwood(): return [fade(add((strike('wo_knife', [12.33, 18.9, .48][i], .16, [1.25, 1.35, 1.15][i], 140, 14000, 22), 0, 0), (strike('mg_shovel', [3.22, 4.0, 1.33][i], .08, 1.2, 500, 9000, 34), .001, -7), (strike('wo_limb', [5.35, 5.35, 3.3][i], .07, 1.3, 500, 14000, 40), .03, -11), (strike('wg_wm', [17.05, 26.4, 8.7][i], .1, 1.3, 90, 1500, 26), 0, -4))[:int(.24*SR)], .0005, .1) for i in range(3)]
def daggerglass(): rng = R(359); return [fade(add((strike('g_coke', .07, .18, 1.1, 900, 15000, 24, 4), 0, -3), (strike('g_sm2', [1.5, 9.9, .13][i], .1, [.8, .72, .85][i], 500, 14000, 32, 3), 0, 0), (strike('gl_clink', .94, .1, 1.3, 90, 2500, 28, 4), 0, -10), (strike('wo_bones', [1.79, 4.03, 1.43][i], .05, 1.1, 500, 14000, 40, 4), .006, -5), *[(strike('g_many', pieces([2.35, 6.22, 9.27], rng), .03, rng.uniform(.8, 1.1), 1200, 14000, 70, 3), .02+rng.exponential(.04), -7-rng.uniform(0, 7)) for _ in range(8)])[:int(.24*SR)], .0005, .1) for i in range(3)]
def torchbell(): rng = R(360); return [fade(add((strike('mg_woodmetal', [3.32, 5.65, 16.38][i], .3, [.85, .8, .9][i], 70, 6000, 12, 3), 0, 0), (strike(*TONGUE[[2, 5, 0][i]], .3, .8, 90, 3500, 14, 3), 0, -4), (whuff([1.9, 6.2, 9.9][i], 1.1, .42), .004, -3), *EMBER(rng, 8, .02, -10))[:int(.5*SR)], .0008, .2) for i in range(3)]
def torchwood(): rng = R(361); return [fade(add((strike('im_hollow', [.5, 9.17, 14.88][i], .25, [1.1, 1.2, 1.][i], 60, 4000, 12), 0, 0), (strike('wo_put', [3.6, 26.2, 50.0][i], .2, 1.05, 80, 9000, 14), 0, -2), (whuff([3.95, 12.4, 15.5][i], 1.1, .42), .004, -3), *EMBER(rng, 9, .02, -9))[:int(.5*SR)], .0008, .2) for i in range(3)]
def torchglass(): rng = R(362); return [fade(add((strike('gl_mov', [12.95, 19.55, 25.5][i], .22, [.85, .8, .9][i], 60, 9000, 13, 3), 0, 0), (strike('gl_clink', [.94, 4.24, 4.17][i], .2, .9, 60, 1800, 14, 4), 0, -6), (strike('g_sm2', [1.5, 9.9, 11.57][i], .08, .7, 700, 13000, 24, 3), .004, -2), (whuff([2.0, 10.1, 12.6][i], 1.1, .42), .004, -4), *EMBER(rng, 8, .02, -10))[:int(.5*SR)], .0008, .2) for i in range(3)]

# name -> (recipe, loudness: a number, or None for as loud as the old file of the same name, dB on top of that)
SETS = {'fallen': (fallen, None, 0), 'raise': (raise_, None, 0), 'clank': (clank, None, 0), 'dent': (dent, None, 0),
 'wheel/strain': (strain, None, 0), 'wheel/stud': (stud, None, 1), 'wheel/smallskid': (smallskid, -26, 0), 'wheel/smallhop': (smallhop, -22, 0), 'wheel/smalldeath': (smalldeath, -18, 0), 'wheel/smallclash': (smallclash, -18, 0),
 'hand/handslosh': (handslosh, None, 0), 'hand/handhit': (handhit, None, 1), 'hand/handclink': (handclink, None, 0), 'hand/handsmash': (handsmash, None, 0),
 'door/hinge': (hinge, None, 0), 'door/gate': (gate, None, 0), 'door/light_out': (light_out, None, 0), 'crow/crowopen': (crowopen, None, 0), 'crow/crowhit': (crowhit, None, 3), 'crow/wings': (wings, None, 1),
 'weapon/thornswing': (thornswing, -23, 0), 'weapon/thornheave': (thornheave, -30, 0), 'weapon/thornbury': (thornbury, -14.5, 0), 'weapon/thornfree': (thornfree, -19, 0), 'weapon/thornbell': (thornbell, -15, 0), 'weapon/thornwood': (thornwood, -14.5, 0), 'weapon/thornglass': (thornglass, -17, 0),
 'weapon/swordwood': (swordwood, -17, 0), 'weapon/swordglass': (swordglass, -19.5, 0), 'weapon/daggerbell': (daggerbell, -21, 0), 'weapon/daggerwood': (daggerwood, -20.5, 0), 'weapon/daggerglass': (daggerglass, -22, 0), 'weapon/torchbell': (torchbell, -19, 0), 'weapon/torchwood': (torchwood, -18.5, 0), 'weapon/torchglass': (torchglass, -20.5, 0)}
def loud(x):
    """loudest twentieth of a second, through the ear's filter (K weighting)"""
    y = np.pad(x, 2400)
    for f in B._m._filters.values(): y = f.apply_filter(y)
    return db(env50(y).max())
def make(name):
    fn, want, plus = SETS[name]; info = []
    for i, x in enumerate(fn()):
        ext = 'mp3' if name == 'fallen' else 'wav'; f = f'{name}{i}.{ext}'; aim = (loud(old(f)) if want is None else want)+plus; x = hp(x, 32); x = x*lin(aim-loud(x))
        for _ in range(3): y = squash(x, .92); x = x*lin(aim-loud(y)); 
        y = np.clip(squash(x, .92), -.95, .95); y = signal.resample_poly(y, 147, 160); os.makedirs(os.path.dirname(f'{OUT}/{f}'), exist_ok=True)
        if ext == 'wav': sf.write(f'{OUT}/{f}', y, HZ, subtype='PCM_16')
        else: t = f'{W}/{name}.tmp.wav'; sf.write(t, y, HZ, subtype='PCM_24'); subprocess.run([FF, '-v', 'error', '-y', '-i', t, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '2', f'{OUT}/{f}'], check=True); os.remove(t)
        info.append(f'{f} {len(y)/HZ:.2f}s {loud(x):.1f}')
    return info
if __name__ == '__main__':
    with cf.ProcessPoolExecutor(4) as ex:
        for l in ex.map(make, sys.argv[3:] or list(SETS)): print('; '.join(l), flush=True)
