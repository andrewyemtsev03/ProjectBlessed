"""The place itself: a bright, calm beach under a high sun. Small waves on clean sand, a shallow river, a wall of leaves, a cave, rocks. Everything that runs on is a stereo ring without an end; what happens once is mono and is put where it happens (game/vista/js/shore-place-snd.js).
   The sea here is water that splashed, ran and rained: no wave was ever recorded for this project and none could be fetched. A wave on sand is ten thousand small drops and bubbles, and that is what dense rain on water is, slowed and drawn into the shape of a wave."""
from kit import *
nm = lambda k, *n: [f'{k}_{i:02d}' for i in n]
# ---- rings: (n, 2), closed; every step on them is closed as well -----------------------------------------------------------------
def spans(k, r=1., lo=60, hi=14000, tune=5., L=24): """a stretch of a recording that runs on, to sew a ring from"""; return unit(level_out(whole(k, r, lo, hi, tune, L=L), 1.5, .5))
def wide(secs, S, rng, common=.5, piece=5., over=2.):
    """a ring as wide as the place: part of it is in the middle, the rest is another stretch of the same water left and right"""
    m, a, b = [unit(B.quilt(secs, S, rng, piece, over)) for _ in range(3)]; c, s = np.sqrt(common), np.sqrt(1-common); return np.stack([c*m+s*a, c*m+s*b], 1)
def tint(x, f): """colours a ring, closed"""; q = np.fft.rfftfreq(len(x), 1/SR); return np.fft.irfft(np.fft.rfft(x, axis=0)*f(np.maximum(q, 1))[:, None], len(x), axis=0)
def lohi(lo, hi, o=2): return lambda f: 1/np.sqrt(1+(lo/f)**(2*o))/np.sqrt(1+(f/hi)**(2*o))
def lay(o, x, t, g=0., pan=0.):
    """lays a sound into a ring at second t, over its end if need be. pan -1..1"""
    i = (int(t*SR)+np.arange(len(x))) % len(o); a = (pan+1)*np.pi/4; np.add.at(o[:, 0], i, x*np.cos(a)*lin(g)*1.41); np.add.at(o[:, 1], i, x*np.sin(a)*lin(g)*1.41)
def swell(n, rng, waves, up=1.4, down=3., floor=.18):
    """the loudness of small waves coming in, one after another, never at an even beat; closed"""
    e = np.full(n, floor**2); t = 0; T = n/SR; k = []
    gaps = rng.uniform(.65, 1.5, waves); gaps *= T/gaps.sum(); tt = np.arange(n)/SR
    for g in gaps:
        u, d, h = up*rng.uniform(.8, 1.3), down*rng.uniform(.75, 1.3), rng.uniform(.45, 1); s = (tt-t) % T; e += (h*np.where(s < u, np.sin(s/u*np.pi/2)**2, np.exp(-(s-u)/d*2.2)))**2*(s < u+d*2.5); k.append((t, h)); t += g
    return np.sqrt(e), k
def opens_(x, pts, o=2):
    """a wave gets brighter as it spreads and duller as it sinks: a roof on the treble that moves. pts: (second, Hz)"""
    f, t, Z = signal.stft(x, SR, nperseg=2048, noverlap=1536); c = np.exp(np.interp(t, [p[0] for p in pts], [np.log(p[1]) for p in pts])); Z = Z/np.sqrt(1+(f[:, None]/c)**(2*o)); return signal.istft(Z, SR, nperseg=2048, noverlap=1536)[1][:len(x)]
def room(x, ir, wet, tail=1.6):
    """heard in a cave: the answer of a room of this project, its treble taken off"""
    h, r = sf.read(f'{SND}/{ir}', always_2d=True); h = h.mean(1); h = signal.resample_poly(h, SR, r) if r != SR else h; h = fade(lp(h[:int(tail*SR)], 2600), .0005, .5); y = signal.fftconvolve(np.pad(x, (0, len(h))), h)[:len(x)+len(h)]; k = rms(x)/max(1e-9, rms(y[:len(x)])); return np.pad(x, (0, len(h)))+y*k*wet
def closedroom(x, ir, wet):
    h, r = sf.read(f'{SND}/{ir}', always_2d=True); h = signal.resample_poly(h, SR, r, axis=0) if r != SR else h; h = h if h.shape[1] == 2 else np.repeat(h, 2, 1); n = len(x); H = np.zeros((n, 2)); m = min(n, len(h)); H[:m] = h[:m]; y = np.fft.irfft(np.fft.rfft(x, axis=0)*np.fft.rfft(H, axis=0), n, axis=0); return x*(1-wet)+y*rms(x)/max(1e-9, rms(y))*wet
# ---- what water is made of ---------------------------------------------------------------------------------------------------------
FOAM = lambda: [spans('glassworks/rain_puddle_loop', .62, 180, 9000), spans('glassworks/rain_open_loop', .58, 180, 9000), spans('glassworks/rain_puddle_loop', .74, 200, 11000)]
LOW = lambda: [spans('choir/water_lap_loop', .5, 50, 900), spans('glassworks/rain_brick_loop', .42, 60, 1200), spans('choir/water_lap_loop', .62, 50, 1100)]
def surf():
    """the open beach: far wash all along the shore, and out of it one small wave after another, left, right, near and farther. Calm: it breathes, it does not roar"""
    rng = R(501); T = 48; n = T*SR; e, k = swell(n, rng, 9); foam = tint(wide(T, FOAM(), rng, .35), lambda f: lohi(230, 5200, 1)(f)); low = tint(wide(T, LOW(), rng, .6), lohi(70, 700)); far = tint(wide(T, FOAM(), rng, .4), lohi(160, 1500, 1))
    e2, _ = swell(n, rng, 7, 1.8, 3.6, .3); sway = np.stack([np.cos(.35*np.sin(2*np.pi*3*np.arange(n)/n)+np.pi/4), np.sin(.35*np.sin(2*np.pi*3*np.arange(n)/n)+np.pi/4)], 1)*1.41
    return unit(foam)*(e[:, None]*sway)*.85+unit(far)*e2[:, None]*.75+unit(low)*np.roll(e, -int(.35*SR))[:, None]*.6
def edge():
    """at the waterline: thin water over sand, bubbles that burst, a lap at the feet"""
    rng = R(502); T = 37; n = T*SR; e, _ = swell(n, rng, 9, .9, 2., .35); x = unit(tint(wide(T, [spans('glassworks/rain_puddle_loop', .95, 600, 13000), spans('choir/water_trickle_loop', .6, 400, 10000)], rng, .3), lohi(700, 8500, 1)))*e[:, None]*.8+unit(tint(wide(T, [spans('choir/water_lap_loop', .85, 110, 5000), spans('choir/water_lap_loop', 1.05, 120, 6000)], rng, .4), lohi(140, 3600)))*.8
    for i in range(26): lay(x, bubble(rng), rng.uniform(0, T), rng.uniform(-9, -1), rng.uniform(-.8, .8))
    return x
def bubble(rng): """a handful of foam goes"""; return unit(pulses(nm('choir/drip_water', 1, 2, 3, 4, 9, 13, 14, 19), rng.uniform(.25, .7), ramp((0, 34), (.7, 9)), rng, .03, (1.3, 2.1), 1500, 14000, 90, .6, ramp((0, 0), (.7, -14))))*.5
def slosh():
    """up to the knees in it: heavy water that goes round the legs and comes back"""
    rng = R(503); T = 29; n = T*SR; e, _ = swell(n, rng, 13, .6, 1.2, .4); x = unit(tint(wide(T, [spans('choir/water_lap_loop', .55, 60, 2600), spans('choir/water_lap_loop', .68, 60, 3000)], rng, .5), lohi(80, 1500)))*e[:, None]
    for i in range(15): k = nm('choir/roll_water', 1, 2, 3, 4, 5, 6)[i % 6]; y = whole(k, rng.uniform(.45, .62), 70, 2400); lay(x, fade(unit(y), .25, .7)*.6, (i+rng.uniform(.1, .9))*T/15, rng.uniform(-7, -2), rng.uniform(-.6, .6))
    return x
def river():
    """clear water a hand deep runs over sand and small stones into the sea: even, light, close"""
    rng = R(504); T = 41; x = unit(tint(wide(T, [spans('choir/water_trickle_loop', .58, 250, 9000), spans('choir/water_trickle_loop', .7, 250, 10000)], rng, .35), lohi(330, 4200, 1)))*.8+unit(tint(wide(T, [spans('choir/water_lap_loop', 1.15, 160, 5000)], rng, .4, 5, 2), lohi(200, 2600)))*.75
    for i in range(46): y = blow(nm('choir/drip_water', 6, 11, 13, 17, 18, 20)[i % 6], .16, rng.uniform(.7, 1.3), 220, 5000, 20, 3); lay(x, y*.5, rng.uniform(0, T), rng.uniform(-14, -5), rng.uniform(-.9, .9))
    return x
def pools():
    """between the rocks: water sucks in and out of cracks, drips off weed, small things let go"""
    rng = R(505); T = 31; e, _ = swell(T*SR, rng, 8, .7, 1.5, .25); x = unit(tint(wide(T, [spans('choir/water_lap_loop', .8, 100, 4000)], rng, .45), lohi(170, 2200)))*e[:, None]
    for i in range(30): lay(x, blow(nm('choir/drip_water', 1, 2, 3, 5, 8, 9, 13, 15)[i % 8], .2, rng.uniform(.8, 1.3), 400, 12000, 16, 3)*.7, rng.uniform(0, T), rng.uniform(-14, -3), rng.uniform(-.9, .9))
    for i in range(12): lay(x, bubble(rng), rng.uniform(0, T), rng.uniform(-10, -3), rng.uniform(-.9, .9))
    return x
def jungle():
    """the edge of the trees: leaves as long as a man slide on each other, high up it is never quite still"""
    rng = R(506); T = 43; n = T*SR; e, _ = swell(n, rng, 6, 2.6, 4., .5); e2 = np.roll(e, int(1.1*SR)); x = unit(tint(wide(T, [spans('field/wheat_rush_loop', .62, 160, 8000), spans('field/wheat_rush_loop', .74, 160, 8000)], rng, .3), lohi(260, 3600, 1)))*np.stack([e, e2], 1)+unit(tint(wide(T, [spans('field/wheat_rattle_loop', .55, 400, 6000)], rng, .25), lohi(700, 4200, 1)))*np.stack([e2, e], 1)**2*.4
    for i in range(12): lay(x, fade(unit(bed(nm('field/straw_skitter', 1, 3, 5, 7, 9, 11)[i % 6], rng.uniform(.5, 1.1), .55, 250, 4500)), .1, .3)*.4, rng.uniform(0, T), rng.uniform(-9, -2), rng.uniform(-.9, .9))
    return x
def insects():
    """by day: dry wings against leaves, a rasp here, a tick there, and long nothing. Never a chirp that keeps a beat"""
    rng = R(507); T = 53; x = unit(tint(wide(T, [spans('field/wheat_rattle_loop', 1.5, 3000, 15000)], rng, .2), lohi(4200, 9500)))*.05; t = 0
    while t < T-1.5:
        p, g = rng.uniform(-.95, .95), rng.uniform(-10, 0)
        if rng.random() < .5: L = rng.uniform(.18, .5); y = pulses(nm('field/rope_tap', 1, 4, 7, 10)+nm('choir/wax_tick', 1, 4, 7, 10), L, lambda s: rng.uniform(26, 48), rng, .012, (1.7, 2.6), 2600, 14000, 220, .4, ramp((0, -10), (L*.6, 0), (L, -8))); lay(x, unit(y)*.8, t, g, p); (rng.random() < .4) and lay(x, unit(y)*.8, t+L+rng.uniform(.12, .4), g-3, p)
        else: L = rng.uniform(.4, 1.); y = opens_(fade(unit(bed(nm('ossuary/moth_jar', 1, 2, 3, 5, 6, 8)[int(rng.integers(6))], L, 1.35, 1400, 9000)), .12, .25), [(0, 9000), (L, 3000)]); lay(x, y*.7, t, g-2, p)
        t += rng.uniform(.8, 1)*rng.gamma(2.2, 1.35)+.4
    return x
def cavesurf():
    """the same sea from inside the rock: the top is gone, each wave arrives as a push of air and runs along the walls"""
    rng = R(508); T = 44; n = T*SR; e, _ = swell(n, rng, 7, 1.1, 3.4, .22); x = unit(tint(wide(T, LOW(), rng, .5), lohi(60, 420)))*e[:, None]+unit(tint(wide(T, FOAM(), rng, .3), lohi(180, 1000, 1)))*np.roll(e, int(.5*SR))[:, None]*.55; return tint(closedroom(x, 'ossuary/tomb_ir.wav', .45), lohi(55, 1900, 1))
def caveair():
    """low hollow air that hardly moves"""
    rng = R(509); T = 39; e, _ = swell(T*SR, rng, 4, 3.5, 5., .6); return unit(tint(wide(T, [spans('ossuary/tomb_air_loop', .8, 50, 1500, 3), spans('choir/room_air_loop', .7, 50, 1500, 3)], rng, .35), lohi(70, 480, 1)))*e[:, None]
def wind():
    """a sea breeze past the ears, warm and even, no howl in it"""
    rng = R(510); T = 46; e, _ = swell(T*SR, rng, 6, 2.6, 4.2, .55); return unit(tint(wide(T, [spans('court/court_air_loop', 1., 60, 5000, 3.5), spans('field/field_wind_loop', .9, 60, 5000, 3.5), spans('wind_base_loop', .8, 60, 4000, 3.5)], rng, .3), lohi(95, 1100, 1)))*e[:, None]
# ---- once --------------------------------------------------------------------------------------------------------------------------
def foam(T, i, r=.7, lo=200, hi=12000): return add((bed('glassworks/rain_puddle_loop', T, r, lo, hi, 4.5, (2+i*3.1) % 34), 0, 0), (bed('glassworks/rain_open_loop', T, r*.9, lo, hi, 4.5, (3+i*3.7) % 38), 0, -2), (bed(nm('choir/slide_water', 1+i % 5)[0], T, r*.85, lo, hi*.7), 0, -4))
def runup(i, rng):
    """a small wave has broken and runs up the sand: a soft lump of water, then a sheet that spreads, thins out and fizzes"""
    T = [3.0, 3.6, 2.6, 3.9, 3.2, 2.8, 4.2, 3.4][i]; u = T*[.26, .3, .22, .32, .24, .3, .28, .26][i]; x = opens_(shape(foam(T, i, .66), [(0, -26), (u*.5, -7), (u, 0), (T*.55, -7), (T, -34)]), [(0, 700), (u, 5200), (T*.6, 7500), (T, 3800)], 1)
    return cutto(add((x, 0, 0), (shape(bed(nm('choir/roll_water', 1+i % 6)[0], T*.7, .5, 60, 1300), [(0, -16), (u*.7, 0), (T*.7, -30)]), 0, -5), (shape(bubble(rng), [(0, -6), (.7, 0)]), T*.55, -13), (bubble(rng), T*.68, -17)), T, .15, .8)
def draw(i, rng):
    """and it goes back: the sheet slides off, sand and grains of shell with it, a hiss that sinks and stops"""
    T = [2.6, 3.1, 2.3, 3.4, 2.8, 2.5, 3.2, 2.9][i]; x = opens_(shape(add((foam(T, i+8, .8, 500), 0, 0), (bed('court/sand_fall_loop', T, .8, 700, 11000, 4.5, 1+i*4), 0, -5), (bed(nm('glassworks/drag_wet', 1+i)[0], T, .5, 300, 6000), 0, -9)), [(0, -20), (T*.28, 0), (T*.6, -6), (T, -34)]), [(0, 5500), (T*.3, 6500), (T, 1300)], 1)
    return cutto(add((x, 0, 0), (shape(pulses(nm('court/pebble_fall', 2, 5, 8, 11), T*.6, ramp((0, 10), (T*.3, 26), (T*.6, 6)), rng, .03, (1.1, 1.6), 1200, 12000, 80), [(0, -10), (T*.3, 0), (T*.6, -12)]), T*.1, -19)), T, .2, .7)
def wadeslow(i, rng):
    """a leg is drawn through water to the knee and set down: pushed water, a swirl behind it, drops off the coat"""
    T = 1.05; k = 1+i*2; return cutto(add((shape(bed(nm('choir/slide_water', 1+i % 5)[0], .8, .8+.03*(i % 3), 130, 6500, 5, .1*(i % 4)), [(0, -14), (.24, 0), (.5, -9), (.8, -26)]), 0, 0), (blow(nm('choir/step_water', k)[0], .5, .68+.02*(i % 4), 70, 6000, 8), .2, -1), (shape(bed(nm('choir/roll_water', 1+i % 6)[0], .7, .6, 60, 1300), [(0, -12), (.3, 0), (.7, -24)]), .1, -4), (pulses(nm('choir/drip_water', 1, 2, 4, 9, 14), .6, ramp((0, 16), (.6, 5)), rng, .05, (.9, 1.3), 600, 12000, 45, .6), .4, -17)), T, .012, .3)
def wadefast(i, rng):
    """running in it: the foot breaks in, water stands up on both sides and comes down"""
    k = nm('choir/step_water_run', *(1+(i*5+q*11) % 22 for q in (0, 1))); return cutto(add((blow(k[0], .5, .72, 60, 10000, 7), 0, 0), (blow(k[1], .4, .85, 150, 11000, 9), .05, -4), (blow(nm('choir/fall_water', 1+i % 6)[0], .5, .95, 60, 4000, 9), .004, -6), (shape(foam(.6, i, .95, 500), [(0, -16), (.12, 0), (.6, -26)]), .06, -9), (pulses(nm('choir/drip_water', 3, 5, 8, 15), .45, ramp((0, 40), (.45, 9)), rng, .04, (.9, 1.5), 800, 13000, 55, .6), .2, -14)), .85, .001, .25)
def surge(i, rng):
    """something big goes through the shallows: a hill of water before it, and all of it has to go somewhere"""
    T = [2.7, 3.1, 2.4, 2.9][i]; return cutto(add((shape(bed(nm('choir/roll_water', 2+i)[0], T, .42, 45, 1800), [(0, -18), (T*.3, 0), (T*.55, -4), (T, -30)]), 0, 0), (opens_(shape(foam(T, i+4, .55, 150), [(0, -22), (T*.36, 0), (T*.6, -5), (T, -32)]), [(0, 900), (T*.35, 6000), (T, 1500)], 1), 0, -1), (blow(nm('choir/fall_water', 1+i)[0], 1.1, .6, 40, 5000, 4), T*.26, -5), (blow(nm('choir/fall_water', 4+i % 3)[0], .9, .75, 50, 7000, 5), T*.42, -8), (pulses(nm('choir/drip_water', 1, 2, 3, 5, 9, 15), 1.1, ramp((0, 34), (1.1, 5)), rng, .06, (.7, 1.2), 500, 12000, 35, .6), T*.48, -15)), T, .08, .7)
def slap(i, rng):
    """a wave meets rock: a flat slap, water goes up, falls back and runs down the cracks"""
    T = [1.9, 2.3, 1.7, 2.1, 2.5, 1.8, 2.2][i]; return cutto(add((shape(bed(nm('choir/roll_water', 1+i % 6)[0], .5, .55, 50, 900), [(0, -20), (.22, 0), (.5, -14)]), 0, -4), (blow(nm('choir/fall_water', 1+i % 6)[0], .7, .85+.03*i, 55, 8000, 7), .2, 0), (blow(nm('choir/step_water_run', 4+i*2)[0], .4, .7, 120, 10000, 9), .205, -3), (shape(foam(T-.25, i+2, .85, 350), [(0, -12), (.2, 0), (.6, -9), (T-.25, -32)]), .22, -3), (shape(bed('choir/water_trickle_loop', T-.6, .8, 400, 9000, 4.5, 2+i*3), [(0, -14), (.3, 0), (T-.6, -24)]), .55, -12)), T, .03, .5)
def leaves(i, rng):
    """a gust goes through the crowns: it comes, the long leaves clap and slide, it is over there now"""
    T = [3.6, 4.4, 3.2, 4.8, 4., 3.8][i]; u = T*[.4, .45, .35, .42, .5, .38][i]; return cutto(shape(add((bed(nm('field/wheat_wave', 1+i)[0], T, .6, 160, 7000), 0, 0), (bed('field/wheat_rush_loop', T, .66, 180, 7000, 4.5, 3+i*4), 0, -2), (bed('field/wheat_rattle_loop', T, .5, 350, 5500, 4.5, 2+i*4), 0, -7), *[(blow(nm('court/cloth_snap', 1+(i*3+j) % 14)[0], .14, rng.uniform(.8, 1.1), 250, 4200, 24), u*rng.uniform(.6, 1.5), -13-rng.uniform(0, 7)) for j in range(5)]), [(0, -26), (u*.6, -6), (u, 0), (u*1.4, -5), (T, -34)]), T, .3, .9)
def hiss(i, rng):
    """sand runs over sand in a gust, ankle high"""
    T = [2.2, 2.8, 1.9, 2.5, 3., 2.3][i]; return cutto(shape(add((bed(nm('court/sand_gust', 1+i)[0], T, .9, 900, 13000), 0, 0), (bed('court/sand_blown_loop', T, 1., 700, 12000, 4.5, 2+i*4), 0, -4)), [(0, -26), (T*.4, 0), (T*.6, -4), (T, -32)]), T, .2, .7)
def call(i, rng):
    """something large and far away, behind the trees, once. One does not know what. No bird, no tune: breath and distance"""
    k, r, T, hi, w = [('court/vulture_grunt_05', .34, 1.6, 900, (.9, 1.1, .8)), ('scorpion/hurt1', .4, 1.5, 1000, (1.1, .9, .7)), ('court/vulture_grunt_10', .42, 1.3, 1100, (1., 1.2, .9)), ('scorpion/growl2', .42, 2.0, 700, (.8, 1., .8)), ('crow_07', .3, 1.7, 1100, (1., .8, .7)), ('scorpion/leaves0', .5, 1.8, 900, (1., .9, .8)), ('court/vulture_grunt_08', .3, 1.9, 800, (.8, 1.1, .9))][i]
    n = int(T*SR); x = bend(whole(k, r, 90, 3000, 2.5), w, T)*rough(n, rng, 9, 24, 5); x = shape(unit(x), [(0, -16), (T*.25, 0), (T*.6, -4), (T, -28)]); y = lp(room(x, 'field/field_ir.wav', 1.1, 1.4), hi); return cutto(unit(y), T+1.1, .06, .9)
def drip(i, rng):
    """in the cave: one drop from high up, into a pool or on stone, and the walls know it"""
    x = add((blow((nm('choir/drip_stone', 1, 3, 5, 7, 9)+nm('choir/drip_water', 1, 3, 9, 14, 17))[i], .22, [.9, .8, 1., .85, .75, .8, .9, .7, .85, .95][i], 250, 9000, 16, 2.5), 0, 0)); return cutto(room(x, 'ossuary/tomb_ir.wav', .9, 1.0), 1.15, .0008, .6)
# group: recipe, loop?, how many
LOOPS = [('surf', surf), ('surf_edge', edge), ('slosh', slosh), ('river', river), ('pools', pools), ('jungle', jungle), ('insects', insects), ('cave_surf', cavesurf), ('cave_air', caveair), ('beach_wind', wind)]
SHOTS = [('run_up', runup, 8), ('draw_back', draw, 8), ('wade_slow', wadeslow, 10), ('wade_fast', wadefast, 10), ('surge', surge, 4), ('rock_slap', slap, 7), ('leaf_gust', leaves, 6), ('sand_hiss', hiss, 6), ('far_call', call, 7), ('cave_drip', drip, 10)]
