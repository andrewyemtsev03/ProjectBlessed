"""Makes every sound of the Vista from the CC0 recordings. Nothing in game/ depends on this.
   python build.py <work folder with dl/> <repo root>     needs numpy scipy soundfile pyloudnorm imageio-ffmpeg
   dl/<key>.wav|mp3 are the recordings listed in sources.json (key -> archive.org item and file)."""
import os; os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")   # small footprint: other programs share this machine
import sys, json, glob, subprocess, concurrent.futures as cf
from math import gcd
import numpy as np, soundfile as sf, pyloudnorm, imageio_ffmpeg
from scipy import signal
W, ROOT = sys.argv[1], sys.argv[2]
SR = 48000; PAD = .4; FF = imageio_ffmpeg.get_ffmpeg_exe()
OGG = f'{ROOT}/game/vista/snd'; WAV = f'{ROOT}/unreal/Source/shrine/snd'
db = lambda v: 20*np.log10(max(float(v), 1e-9)); lin = lambda d: 10**(d/20); rms = lambda x: float(np.sqrt(np.mean(x**2)+1e-20))
_c = {}
def src(k):
    """a recording as mono at 48 kHz"""
    if k not in _c:
        x, r = sf.read(glob.glob(f'{W}/dl/{k}.*')[0], always_2d=True); x = x.mean(1); x -= x.mean()
        if r != SR: g = gcd(SR, r); x = signal.resample_poly(x, SR//g, r//g)
        _c[k] = x
    return _c[k]
def cut(k, a, b): return src(k)[int(a*SR):int(b*SR)].copy()
def hp(x, f, o=2): return signal.sosfiltfilt(signal.butter(o, f, 'hp', fs=SR, output='sos'), x, axis=0)
def lp(x, f, o=2): return signal.sosfiltfilt(signal.butter(o, f, 'lp', fs=SR, output='sos'), x, axis=0)
def speed(x, r): n = int(len(x)/r); return np.interp(np.arange(n)*r, np.arange(len(x)), lp(x, min(23000, 23000/r)) if r > 1 else x)
def fade(x, a=.004, b=.04):
    x = x.copy(); n, m = min(len(x), max(2, int(a*SR))), min(len(x), max(2, int(b*SR))); s = (slice(None),)+(None,)*(x.ndim-1)
    x[:n] *= (np.sin(np.linspace(0, np.pi/2, n))**2)[s]; x[-m:] *= (np.cos(np.linspace(0, np.pi/2, m))**2)[s]; return x
def add(*parts):
    """(sound, start seconds, dB) laid over each other"""
    n = max(int(t*SR)+len(x) for x, t, g in parts); o = np.zeros(n)
    for x, t, g in parts: i = int(t*SR); o[i:i+len(x)] += x*lin(g)
    return o
def unit(x): return x/max(1e-9, rms(x))
def hit(x): return x/max(1e-9, abs(x).max())
def ring(n, rng, shape, ch=None):
    """noise that is its own continuation (made in the frequency domain, so end meets start); shape(f) = level"""
    f = np.fft.rfftfreq(n, 1/SR); a = shape(np.maximum(f, 1)); y = np.fft.irfft(a*np.exp(2j*np.pi*rng.random(len(f))), n); return unit(y)
def drift(n, rng, slow, depth):
    """a slow random swell in dB that also closes on itself"""
    m = max(4, int(n/SR/slow)); k = np.arange(1, m); t = np.arange(n)/n*2*np.pi; y = sum(np.sin(j*t+rng.random()*6.283)*rng.random() for j in k); return 10**(depth*y/max(abs(y))/20)
def band(f, lo, hi, o=2): return 1/np.sqrt(1+(lo/f)**(2*o))/np.sqrt(1+(f/hi)**(2*o))
def eq(x, shape): f = np.fft.rfftfreq(len(x), 1/SR); return np.fft.irfft(np.fft.rfft(x)*shape(np.maximum(f, 1)), len(x))
def unwhistle(x, amount=1., nf=8192):
    """presses down any narrow line that stands over the octave around it, so nothing in the recording holds a note"""
    nf = min(nf, len(x)//2*2); F, P = signal.welch(x, SR, nperseg=nf); c = np.geomspace(60, 12000, 240); w = 2**(1/18)
    B = 10*np.log10(np.array([P[max(0, np.searchsorted(F, q/w)-1):np.searchsorted(F, q*w)+1].mean() for q in c])+1e-18); p = np.clip(B-signal.medfilt(np.pad(B, 20, mode='edge'), 31)[20:-20], 0, 24)
    return eq(x, lambda f: 10**(-amount*np.interp(np.log(f), np.log(c), p, 0, 0)/20))
def damp(x, k): return x*np.exp(-np.arange(len(x))/SR*k)
def prompt(x, lead=.012):
    """starts the sound just before its attack, so a step is heard when the foot lands"""
    e = np.sqrt(signal.fftconvolve(x**2, np.ones(480)/480, 'same').clip(0)); i = int(np.argmax(e > .4*e.max())); return fade(x[max(0, i-int(lead*SR)):], .005, .05)
def tidy(x):
    """drops the silence after the end"""
    e = np.abs(x).reshape(len(x), -1).max(1); k = np.nonzero(e > 10**(-58/20)*e.max())[0][-1]+1; return fade(x[:k], .001, .03)
def level_out(x, sec=1.2, amount=.65, closed=False):
    """evens out swells; closed: x is a ring, look across the seam"""
    n = int(sec*SR); p = np.pad(x**2, n, mode='wrap' if closed else 'reflect'); e = np.sqrt(signal.fftconvolve(p, np.hanning(n)/np.hanning(n).sum(), 'same')[n:-n].clip(0)+1e-12); return x*(rms(x)/np.maximum(e, 1e-5))**amount
def quilt(secs, spans, rng, piece=6., over=2.5):
    """a seamless ring of any length, sewn from random pieces of recordings with long equal-power overlaps"""
    n = secs*SR; k = max(3, round(secs/(piece-over))); hop = n/k; ov = int(over*SR); ln = int(hop)+ov; y = np.zeros(n)
    w = np.ones(ln); w[:ov] = np.sin(np.linspace(0, np.pi/2, ov)); w[-ov:] = np.cos(np.linspace(0, np.pi/2, ov)); lastp = {}
    for i in range(k):
        x = spans[i % len(spans)]; hi = len(x)-ln; assert hi > 0, (len(x)/SR, ln/SR)
        a = max((rng.integers(0, hi) for _ in range(6)), key=lambda a: min([abs(a-b) for b in lastp.get(id(x), [])[-2:]] or [1])); lastp.setdefault(id(x), []).append(a)
        idx = (int((i-.5)*hop)+np.arange(ln)) % n; y[idx] += x[a:a+ln]*w
    return y

# ---- loudness -------------------------------------------------------------------------------------------------------
_m = pyloudnorm.Meter(SR)
def moments(x, win=.4):
    x = x.reshape(len(x), -1); x = np.pad(x, ((int(win*SR),)*2, (0, 0)))
    for f in _m._filters.values(): x = f.apply_filter(x)
    n = int(win*SR); c = np.cumsum(np.vstack([np.zeros((1, x.shape[1])), x**2]), 0); p = ((c[n:]-c[:-n])/n).sum(1)[::480]; return -.691+10*np.log10(p+1e-12)
def loud(x, loop): v = moments(x); return float(-.691+10*np.log10(np.mean(10**((moments(np.concatenate([x, x[:SR]]))[80:-80]+.691)/10)))) if loop else float(v.max())
def squash(x, top=.8):
    """rounds off the tallest peaks only"""
    k = .6*top; a = abs(x); return np.where(a <= k, x, np.sign(x)*(k+(top-k)*np.tanh((a-k)/(top-k))))

# ---- the sounds -----------------------------------------------------------------------------------------------------
def winds(rng):
    a, b, c = level_out(cut('w_blust', 9.8, 47.2)), level_out(cut('w_ship', .8, 26.2)), level_out(cut('w_prairie', 7, 22)); return [unit(unwhistle(hp(v, 45))) for v in (a, b, c)]
def air(n, rng, lo=4200): return ring(n, rng, lambda f: band(f, lo, 9000, 2)*(lo/f)**.8)
def wind_base():
    rng = np.random.default_rng(11); S = winds(rng); n = 42*SR; o = []
    for ch in range(2):
        y = quilt(42, [S[0], S[1]], rng); y = level_out(y, 2, .4, True); e = np.sqrt(np.maximum(1e-9, signal.fftconvolve(np.pad(y**2, SR, mode='wrap'), np.hanning(9601)/4800, 'same')[SR:-SR]))
        o.append(y+.11*air(n, rng)*e+.35*ring(n, rng, lambda f: band(f, 38, 85))*drift(n, rng, 3, 4))
    return [np.stack(o, 1)]
def wind_spindrift():
    rng = np.random.default_rng(12); n = 31*SR; shared = drift(n, rng, 1.4, 5); o = []
    for ch in range(2):
        hiss = ring(n, rng, lambda f: band(f, 2000, 7000, 1.4)/f**.6)*shared*drift(n, rng, .35, 4)
        g = np.zeros(n); at = rng.integers(0, n, 31*1100); g[at] = rng.lognormal(0, .45, len(at))*rng.choice([-1, 1], len(at)); g = unit(eq(g, lambda f: band(f, 2200, 7000, 1.5)))*shared**1.6
        o.append(hiss+.25*g)
    return [np.stack(o, 1)]
def wind_crevasse():
    rng = np.random.default_rng(13); n = 37*SR; d, p, b = unit(level_out(cut('w_dull', .8, 42.2))), unit(level_out(cut('w_prairie', 36, 70))), unit(level_out(cut('w_blust', 9.8, 47.2))); o = []
    hollow = lambda f: band(f, 70, 520, 1.6)*(1+.9*np.exp(-(np.log2(f/170)/.7)**2)+.7*np.exp(-(np.log2(f/430)/.6)**2))
    for ch in range(2):
        y = unit(unwhistle(eq(quilt(37, [d, p, b], rng, 7, 3), hollow), .8))*drift(n, rng, 2.6, 3.5); o.append(y+.45*ring(n, rng, lambda f: band(f, 34, 75))*drift(n, rng, 4, 4)+.03*air(n, rng, 1500)*drift(n, rng, 2, 4))
    return [np.stack(o, 1)]
def wind_gust():
    rng = np.random.default_rng(14); S = winds(rng); out = []
    for secs, peak, second in [(5., .36, 0), (6.4, .3, .62), (7.6, .45, 0), (4.4, .3, 0), (8.2, .28, .6), (6., .5, .72), (7., .24, .5)]:
        n = int(secs*SR); t = np.linspace(0, 1, n); e = np.where(t < peak, np.sin(np.pi/2*np.minimum(t/peak, 1))**2.2, np.cos(np.pi/2*np.clip((t-peak)/(1-peak), 0, 1))**1.7)
        if second: e = np.maximum(e*.8, .92*np.exp(-((t-second)/.12)**2)*np.cos(np.pi/2*t)**.3)
        kn = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, int(secs*5)+2), rng.uniform(-3.2, 3.2, int(secs*5)+2)); e = signal.savgol_filter(e, 2401, 2).clip(0)*lin(0)*10**(kn/20); o = []
        for ch in range(2):
            x = S[rng.integers(0, 3)]; a = rng.integers(0, len(x)-n); x = unit(x[a:a+n]); x2 = S[rng.integers(0, 2)]; a = rng.integers(0, len(x2)-n); x2 = unit(x2[a:a+n])
            dark, bright = unit(lp(x, 420)), unit(hp(x2, 380)); o.append(e*(dark*.8+bright*e.clip(0, 1.4)**.8*.75+air(n, rng, 3500)*e**2*.16+.3*unit(lp(x2, 95))*e**2))
        out.append(fade(np.stack(o, 1), .25, .5))
    return out
def camp_events():
    x = hp(src('f_camp'), 350); h = 240; e = 20*np.log10(np.sqrt((x[:len(x)//h*h].reshape(-1, h)**2).mean(1))+1e-7); fl = np.median(e); out = []; i = 0
    while i < len(e)-60:
        if e[i] > fl+24: j = i+int(np.argmax(e[i:i+12])); out.append((e[j]-fl, j*h/SR)); i = j+70
        else: i += 1
    return x, sorted(out, reverse=True)
def fire():
    rng = np.random.default_rng(21); a, b, c = unit(hp(cut('f_close', 13, 48.5), 90)), unit(hp(cut('f_kind', 17, 43), 200)), unit(hp(cut('f_small', 3, 27), 110))
    y = quilt(39, [a, c], rng, 7, 1.6)+.4*quilt(39, [b], rng, 7, 2); n = len(y); x, ev = camp_events(); s = np.zeros(n)
    for q, t in ev[14:60]:                       # real single cracks from the camp fire, for the top end the old film recordings lack
        p = hit(fade(x[int((t-.012)*SR):int((t+.16)*SR)], .003, .08)); i = rng.integers(0, n); s[(i+np.arange(len(p))) % n] += p*rng.uniform(.4, 1.7)
    return [y+s+.05*ring(n, rng, lambda f: band(f, 6000, 14000)/f**.3)]
def fire_roar():
    rng = np.random.default_rng(22); r, c = unit(cut('f_rumble', .5, 42.8)), unit(cut('f_close', 1, 48)); y = unit(eq(quilt(29, [r, r, c], rng, 6, 2), lambda f: band(f, 48, 380, 1.5))); return [y*drift(len(y), rng, .8, 2.5)]
def fire_pop():
    x, ev = camp_events(); out = []
    for q, t in ev[:12]: out.append(fade(add((hit(x[int((t-.012)*SR):int((t+.24)*SR)]), 0, 0)), .003, .16))
    return out
def fire_flare():
    out = []; c = unit(hp(cut('f_small', 3, 27), 900)); rng = np.random.default_rng(23)
    for i, (a, b, r) in enumerate([(1.55, 2.75, .8), (3.75, 4.5, .62), (5.95, 7.35, .8), (9.45, 11.2, .9), (12.15, 13.45, .72), (15.3, 17.1, .85)]):
        x = unit(fade(speed(hp(cut('f_torch', a, b), 60), r), .08, .35)); n = len(x); e = np.sqrt(signal.fftconvolve(x**2, np.hanning(4801)/2400, 'same').clip(0)); k = rng.integers(0, len(c)-n)
        out.append(fade(x+.3*c[k:k+n]*np.minimum(e, 1.5), .05, .3))
    return out
def chain_creak():
    out = []; low = lambda x, r, f: fade(lp(hp(speed(x, r), 90), f), .03, .18)       # slowed and dulled: thick links under ice, not a dog's chain
    J = lambda a, b, r, f=2600: hit(low(unwhistle(cut('m_jail', a, b), .8, 4096), r, f)); D = lambda a, b, r, f=3800: hit(low(cut('c_drag', a, b), r, f))
    for p in [((J(5.0, 6.35, .62), 0, 0), (D(.3, 1.2, .6), .35, -9)), ((D(3.2, 4.3, .6), 0, -2), (J(9.0, 9.5, .6), .5, -6)), ((J(9.7, 11.05, .7), 0, 0), (D(16.6, 17.05, .55), 1.1, -5)), ((D(12.55, 13.2, .55), 0, 0), (J(13.6, 14.25, .6), .45, -6)),
              ((J(15.7, 16.9, .6), 0, 0), (D(14.4, 15.1, .6), .8, -7)), ((D(7.2, 8.0, .52), 0, -1), (J(4.05, 4.42, .5), .8, -5)), ((J(2.1, 3.4, .66), 0, 0), (D(4.4, 5.5, .6), .4, -6)), ((D(17.65, 19.0, .62), 0, 0), (J(14.85, 15.2, .55), 1.2, -8))]: out.append(fade(add(*p), .03, .2))
    return out
def chain_clink():
    # Struck links, slowed, their ring cut off by ice, under the rub of a heavy chain being shifted. No link may ring like a chime.
    out = []; rng = np.random.default_rng(31); T = [1.12, 2.84, 4.31, 9.09, 30.56, 33.71, 35.35, 38.54, 44.53, 47.66]; pk = hp(src('c_pick'), 350)
    H = lambda t, r, f=3600: hit(fade(damp(lp(hp(unwhistle(speed(cut('c_hit', t-.006, t+.4), r), .95, 4096), 110), f), 20), .002, .1))
    def rub(r, L):
        a = int(rng.uniform(1, 66)*SR); a += int(np.argmax(signal.fftconvolve(pk[a:a+2*SR]**2, np.ones(2400), 'valid'))); return hit(fade(damp(lp(unwhistle(speed(pk[a:a+int(L*r*SR)], r), .9, 2048), 3000), 6), .004, L*.6))
    for i in range(9):
        r = rng.uniform(.42, .74); p = [(H(T[i], r), 0, 0), (rub(r, rng.uniform(.2, .45)), .01, -5)]
        for j in range(rng.integers(1, 3)): p.append((H(T[(i+3+2*j) % 10], rng.uniform(.4, .8), 2800), rng.uniform(.08, .3)*(j+1), -rng.uniform(3, 9)))
        out.append(fade(add(*p), .002, .1))
    return out
def ribbon_flutter():
    out = []; f = hp(src('k_flag'), 170); rng = np.random.default_rng(41)
    for i, (a, L) in enumerate([(70.2, 3.4), (73.2, 3.), (75.0, 3.2), (15.2, 3.4), (24.4, 3.2), (30.3, 3.6), (57.5, 3.4)]):
        x = level_out(speed(f[int(a*SR):int((a+L)*SR)], 1.45), .5, .5); y = level_out(speed(f[int((a-6)*SR):int((a-6+L)*SR)], 1.7), .5, .5); m = min(len(x), len(y)); x = unit(x[:m])+.6*unit(y[:m])
        t = np.linspace(0, 1, m); out.append(fade(hp(x, 220)*np.sin(np.pi*t**.8)**.6, .12, .4))
    return out
def ribbon_snap():
    f = hp(src('k_flag'), 170); return [fade(hit(speed(f[int((t-.02)*SR):int((t+L)*SR)], r)), .004, .12) for t, L, r in [(6.74, .3, 1.3), (12.78, .36, 1.4), (15.75, .5, 1.45), (16.77, .24, 1.25), (32.79, .42, 1.4), (11.35, .3, 1.35), (20.18, .42, 1.5), (4.05, .3, 1.35)]]
def steps(k, times, a, b, f, r=1, out=.12): return [prompt(hit(fade(hp(speed(cut(k, t-a, t+b), r), f), .006, out))) for t in times]
def step_snow(): return steps('s_crunch', [1.97, 3.33, 4.59, 5.95, 6.45, 7.69, 8.40, 9.59, 10.93, 15.97], .03, .5, 110, .95, .16)
def step_deepsnow():
    d = steps('s_deep', [4.86, 10.62, 14.34, 19.06, 24.82, 28.57, 33.33, 37.89, 41.76], .06, .72, 90, .86, .25); c = steps('s_crunch', [2.72, 7.17, 12.04, 13.42, 14.78, 17.28, 17.84, 18.46, 5.28], .03, .45, 160, .7, .2)
    for i in (0, 1): n = len(d[i]); d[i] = hit(fade(lp(damp(d[i], 5.5), 3200)*np.minimum(1, .35+np.arange(n)/SR/.05), .015, .2))       # these two went off like a bang and kept caving in
    return [add((a, 0, 0), (lp(b, 5000), .05, -9)) for a, b in zip(d, c)]
def step_stone():
    s = steps('s_stone', [.12, .84, 1.49, 2.89, 4.30, 5.03, 7.53, 13.82, 14.60], .02, .3, 90, .92, .2); g = [hit(fade(hp(cut('a_debris', t, t+.32), 900), .03, .2)) for t in (3.2, 5.9, 6.2, 10.8, 11.0, 18.6, 19.4, 20.0, 20.8)]
    return [add((lp(a, 7500), 0, 0), (b, .03, -15)) for a, b in zip(s, g)]
def step_wetstone():
    s = steps('s_slow', [.70, 1.45, 2.23, 2.97, 5.31, 6.92, 8.49, 11.54, 13.85], .02, .34, 90, .9, .2); p = steps('s_puddle', [7.16, 7.78, 10.17, 13.60, 16.70, 17.37, 21.49, 22.52, 26.58], .015, .4, 650, .9, .25)
    return [add((lp(a, 5000), 0, 0), (b, .012, -7.5), (lp(b[::1], 3000), .09, -17)) for a, b in zip(s, p)]
def drip():
    a = [fade(unwhistle(hp(cut('d_plate', t-.012, t+.1), 700, 4), .9, 2048), .003, .06) for t in (1.60, 4.01, 7.23, 12.10, 17.82, 23.54, 29.31, 35.15, 39.31)]; b = steps('s_puddle', [16.12, 7.16, 25.43, 6.53, 11.39, 28.52, 13.09, 19.67, 14.92], .01, .16, 1500, 1.35, .1)
    rs = [.8, 1, .7, .9, 1.15, .75, .95, 1.05, .85]; return [fade(damp(add((speed(hit(x), r), 0, 0), (y, .004, -9)), 0 if i % 3 == 0 else 28), .003, .05) for i, (x, y, r) in enumerate(zip(a, b, rs))]
def snowslide():
    out = []; rng = np.random.default_rng(51); ice, sl = unit(hp(cut('a_ice', .1, 7.2), 150)), unit(hp(cut('a_slide', 3, 22), 130)); T = [(5.02, 1.), (10.6, 1.), (16.55, 1.), (22.45, .9), (10.6, .8)]
    for i, L in enumerate([2.6, 3.4, 2.2, 4.2, 3.]):
        n = int(L*SR); t = np.linspace(0, 1, n); e = np.sin(np.pi*t**.65)**1.3*10**(np.interp(t, np.linspace(0, 1, int(L*7)), rng.uniform(-4, 3, int(L*7)))/20); a = rng.integers(0, len(sl)-n); b = rng.integers(0, len(ice)-n)
        x = lp(sl[a:a+n], 3600)*.8+lp(ice[b:b+n], 1800)*.35+unit(ring(n, rng, lambda f: band(f, 900, 5200)/f**.5))*.5; th, r = T[i]
        out.append(fade(add((unit(x*e)*.2, 0, 0), (lp(hit(fade(speed(hp(cut('a_body', th, th+.9), 50), .8*r), .03, .5)), 1400), L*.62, -3), (lp(hit(fade(speed(hp(cut('a_body', 16.5, 17.2), 60), .95), .02, .3)), 1100), L*.8, -10)), .1, .5))
    return out
def gorge(rng, secs=3.4):
    """echo of the crevasse: a few far slaps and a dark tail, made from noise"""
    n = int(secs*SR); t = np.arange(n)/SR; w = rng.standard_normal(n); y = .10*lp(w, 900)*np.exp(-t*1.7)*np.clip(t/.15, 0, 1)*3
    for s in (.21, .38, .66, 1.05): s += rng.uniform(0, .05); m = t >= s; y[m] += (lp(w, 1700-900*s)*2)[m]*np.exp(-(t[m]-s)*38)*.55*np.exp(-s*1.3)
    return y
def crack():
    out = []; rng = np.random.default_rng(61); C = lambda k, a, b, r, f: hit(fade(lp(hp(speed(cut(k, a, b), r), 45), f), .002, .35))
    for p in [((C('a_brk', .035, .7, .5, 3800), 0, 0), (C('a_stone', 2.6, 3.6, .5, 900), .02, -5)), ((C('a_crackle', .55, .9, .45, 3500), 0, 0), (C('a_slab', .03, 1.4, .55, 1300), .03, -6)), ((C('a_stone', 4.52, 5.7, .5, 1800), 0, 0), (C('a_brk', 1.4, 1.9, .45, 3000), 0, -4)),
              ((C('a_brk', 1.4, 2.0, .4, 3200), 0, 0), (C('a_large', .38, 2.2, .5, 1100), .05, -4)), ((C('a_crackle', 1.66, 2.0, .4, 3000), 0, 0), (C('a_stone', 6.62, 7.7, .45, 1000), .02, -4), (C('a_crackle', 4.2, 4.8, .5, 2500), .7, -9))]:
        x = add(*p); L = 3.2; k = rng.uniform(5, 36); tail = lp(fade(speed(cut('a_rocks', k, k+L), .7), .5, 3.), 1000); x = add((x, 0, 0), (hit(tail), .35, -17)); wet = signal.fftconvolve(x, gorge(rng)); wet = hit(wet)
        out.append(fade(add((x, 0, 0), (wet, 0, -4)), .002, 1.2))
    return out
def crow():
    out = []; R = lambda a, b: hit(fade(hp(cut('b_raven', a, b), 300), .012, .06))
    for ts, r in [([(25.0, 25.75)], .88), ([(17.45, 17.76), (17.95, 18.32)], .84), ([(16.0, 16.36), (16.5, 16.84), (17.0, 17.3)], .86), ([(15.04, 15.44)], .8), ([(21.5, 21.88), (22.1, 22.5)], .82), ([(26.2, 26.6), (26.74, 27.0)], .85), ([(23.8, 24.08), (24.32, 24.56), (25.0, 25.72)], .9)]:
        t = 0; p = []
        for i, (a, b) in enumerate(ts): x = speed(R(a, b), r*(1-.015*i)); p.append((x, t, -1.5*i)); t += len(x)/SR+[.3, .42, .2][i]
        x = add(*p); out.append(fade(lp(x, 5200), .01, .08))
    return out
def wings():
    away = lambda x: x*np.linspace(1, .45, len(x))
    return [fade(away(unit(level_out(hp(lp(speed(cut(k, a, b), r), 5200), 120), .7, .3))), .04, .5) for k, a, b, r in [('b_wings', 1.0, 2.7, .82), ('b_wings', 12.55, 14.3, .8), ('b_wings', 18.3, 20.2, .85), ('b_pigeon', .25, 2.0, .7), ('b_wings', 9.05, 10.9, .84)]]
def lantern_creak():
    return [hit(fade(lp(hp(unwhistle(speed(cut('m_jail', a, a+L), r), .8, 2048), 260), 4200), .02, .1)) for a, L, r in [(4.03, .42, .95), (2.08, .55, 1.1), (13.6, .5, 1.05), (14.85, .32, .9), (9., .42, 1.), (3.0, .5, .9)]]
LOOPS = [wind_base, wind_spindrift, wind_crevasse, fire, fire_roar]
SHOTS = [wind_gust, fire_flare, fire_pop, chain_creak, chain_clink, ribbon_flutter, ribbon_snap, step_snow, step_deepsnow, step_wetstone, step_stone, drip, snowslide, crack, crow, wings, lantern_creak]
def make(i):
    fn = (LOOPS+SHOTS)[i]; name = fn.__name__; loop = i < len(LOOPS); xs = [np.asarray(x) if loop else tidy(np.asarray(x)) for x in fn()]; info = []
    # Bring every variation of a group to one loudness: as loud as the spikiest of them allows, with a little rounding of peaks.
    xs = [x*lin(-24-loud(x, loop)) for x in xs]; room = 0 if loop else 1.5; G = min([-2.2+room-db(abs(x).max()) for x in xs]+[8 if not loop else 4])
    for j, x in enumerate(xs):
        x = x*lin(G)
        if not loop:
            for _ in range(3): x = squash(x); x = x*lin(-24+G-loud(x, loop))
        x = np.clip(x, -.98, .98); stem = f'{name}_loop' if loop else f'{name}_{j+1:02d}'; T = len(x)/SR
        sf.write(f'{WAV}/{stem}.wav', x, SR, subtype='PCM_16')
        # Loops carry a little of their own other end on both sides, so whatever padding an mp3 decoder adds, the loop points sit in clean sound.
        y = np.concatenate([x[-int(PAD*SR):], x, x[:int(PAD*SR)]]) if loop else x
        tmp = f'{W}/{stem}.tmp.wav'; sf.write(tmp, y, SR, subtype='PCM_24')
        subprocess.run([FF, '-v', 'error', '-y', '-i', tmp, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '3' if loop else '2', f'{OGG}/{stem}.mp3'], check=True); os.remove(tmp)
        d = dict(file=f'{stem}.mp3', group=name, lufs=round(loud(x, loop), 1))
        if loop: d['loop'] = [PAD, PAD+T]
        info.append(d)
    return info
if __name__ == '__main__':
    os.makedirs(OGG, exist_ok=True); os.makedirs(WAV, exist_ok=True); J = f'{OGG}/sounds.json'
    names = [f.__name__ for f in LOOPS+SHOTS]; todo = sys.argv[3:] or names                    # or only the groups named after the folders
    old = json.load(open(J)) if os.path.exists(J) else []
    for g in todo:
        for f in glob.glob(f'{OGG}/{g}_*')+glob.glob(f'{WAV}/{g}_*'):
            if os.path.basename(f)[len(g)+1:].split('.')[0].replace('loop', '0').isdigit(): os.remove(f)
    with cf.ProcessPoolExecutor(2) as ex: new = [d for l in ex.map(make, [names.index(g) for g in todo]) for d in l]
    r = sorted([d for d in old if d['group'] not in todo]+new, key=lambda d: (names.index(d['group']), d['file']))
    open(J, 'w', newline='\n').write('[\n'+',\n'.join(' '+json.dumps(d) for d in r)+'\n]\n'); print(len(r), 'files')
